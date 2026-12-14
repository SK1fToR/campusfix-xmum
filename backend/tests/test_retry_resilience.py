"""Unit tests for Stage 1/2/3 transient 429/503 exponential backoff retry logic."""

from __future__ import annotations

from types import SimpleNamespace
from typing import Any

import pytest

from backend.app import gemini_services


class _FakeApiError(Exception):
    def __init__(self, message: str, *, code: int | None = None, status: str | None = None) -> None:
        super().__init__(message)
        self.code = code
        self.status = status


def test_transient_retry_recovers_on_429_and_503_with_exponential_backoff() -> None:
    """Retry helper must recover after transient 429 and 503 errors using 1.5s -> 3.0s backoff."""
    attempts = 0
    slept: list[float] = []

    def flaky_call() -> str:
        nonlocal attempts
        attempts += 1
        if attempts == 1:
            raise _FakeApiError("429 RESOURCE_EXHAUSTED: RPM burst", code=429, status="RESOURCE_EXHAUSTED")
        if attempts == 2:
            raise _FakeApiError("503 Service Unavailable", code=503, status="UNAVAILABLE")
        return "recovered-ok"

    result = gemini_services._call_with_transient_retry(flaky_call, sleep_fn=slept.append)

    assert result == "recovered-ok"
    assert attempts == 3
    assert slept == [1.5, 3.0]


def test_transient_retry_does_not_retry_non_transient_errors() -> None:
    """Auth/client errors (401/403/400/ValueError) must fail immediately with zero retries."""
    for exc in (
        _FakeApiError("401 UNAUTHENTICATED invalid API key", code=401, status="UNAUTHENTICATED"),
        _FakeApiError("403 PERMISSION_DENIED", code=403, status="PERMISSION_DENIED"),
        ValueError("Invalid request payload"),
    ):
        attempts = 0
        slept: list[float] = []

        def failing_call() -> None:
            nonlocal attempts
            attempts += 1
            raise exc

        with pytest.raises(type(exc)):
            gemini_services._call_with_transient_retry(failing_call, sleep_fn=slept.append)

        assert attempts == 1
        assert slept == []


def test_transient_retry_exhausts_and_raises_for_fallback() -> None:
    """When quota remains exhausted after max retries, the exception propagates to fallback handlers."""
    attempts = 0
    slept: list[float] = []

    def always_429() -> None:
        nonlocal attempts
        attempts += 1
        raise RuntimeError("429 RESOURCE_EXHAUSTED quota exceeded")

    with pytest.raises(RuntimeError, match="429 RESOURCE_EXHAUSTED"):
        gemini_services._call_with_transient_retry(always_429, sleep_fn=slept.append)

    assert attempts == 3
    assert slept == [1.5, 3.0]


def test_stage1_stage2_stage3_recover_from_transient_429_and_503(monkeypatch: pytest.MonkeyPatch) -> None:
    """Verify Stage 1, Stage 2, and Stage 3 SDK wrappers recover from transient 429/503 bursts."""
    slept: list[float] = []
    monkeypatch.setattr(gemini_services.time, "sleep", slept.append)

    # --- Stage 1: gemini-decision-1 ---
    s1_calls = 0

    class _FakeDecisions:
        def create(self, **_kwargs: Any) -> Any:
            nonlocal s1_calls
            s1_calls += 1
            if s1_calls == 1:
                raise _FakeApiError("429 Too Many Requests", code=429, status="RESOURCE_EXHAUSTED")
            return SimpleNamespace(
                answers={
                    "is_valid_facility_report": SimpleNamespace(noul=0.97, confidence=0.97),
                    "is_safety_emergency": SimpleNamespace(noul=0.12, confidence=0.92),
                    "department": SimpleNamespace(
                        choice="OMD",
                        confidence=0.95,
                        probabilities={"OMD": 0.95, "IT_OFFICE": 0.03, "ACCOMMODATION": 0.01, "SECURITY": 0.01},
                    ),
                    "severity_level": SimpleNamespace(
                        score=1.0,
                        confidence=0.88,
                        probabilities={"0": 0.05, "1": 0.85, "2": 0.08, "3": 0.02},
                    ),
                },
                usage=SimpleNamespace(total_input_tokens=120),
            )

    # --- Stage 2: gemini-embedding-2 ---
    s2_calls = 0

    class _FakeModels:
        def embed_content(self, **_kwargs: Any) -> Any:
            nonlocal s2_calls
            s2_calls += 1
            if s2_calls == 1:
                raise _FakeApiError("503 UNAVAILABLE", code=503, status="UNAVAILABLE")
            return SimpleNamespace(embeddings=[SimpleNamespace(values=[0.1] * 768)])

    # --- Stage 3: Interactions API turn ---
    s3_calls = 0

    class _FakeInteractions:
        def create(self, **_kwargs: Any) -> Any:
            nonlocal s3_calls
            s3_calls += 1
            if s3_calls == 1:
                raise _FakeApiError("429 RESOURCE_EXHAUSTED", code=429, status="RESOURCE_EXHAUSTED")
            completed_inter = SimpleNamespace(
                id="inter_recovered_1",
                usage=SimpleNamespace(total_input_tokens=200, total_cached_tokens=0, total_output_tokens=45),
                steps=[],
                output_text="Ticket logged and dispatched to OMD.",
            )
            return iter(
                [
                    SimpleNamespace(event_type="interaction.created", interaction=SimpleNamespace(id="inter_recovered_1")),
                    SimpleNamespace(event_type="interaction.completed", interaction=completed_inter),
                ]
            )

    fake_v1 = SimpleNamespace(models=_FakeModels(), interactions=_FakeInteractions())
    fake_beta = SimpleNamespace(decisions=_FakeDecisions())
    monkeypatch.setattr(gemini_services, "_get_clients", lambda: (fake_v1, fake_beta))

    triage = gemini_services.run_calibrated_triage("D3", "D3-412", "Air conditioner not cooling.")
    assert s1_calls == 2
    assert triage.department == "OMD"
    assert triage.severity == "MEDIUM"

    vec, est_tokens = gemini_services.compute_multimodal_embedding("D3", "L4", "Air conditioner not cooling.")
    assert s2_calls == 2
    assert len(vec) == 768
    assert est_tokens >= 32

    turn_res = gemini_services._run_single_agent_turn_sync(
        fake_v1,
        [{"type": "text", "text": "Triage report"}],
        previous_interaction_id=None,
        thinking_level="low",
    )
    assert s3_calls == 2
    assert turn_res["interaction_id"] == "inter_recovered_1"
    assert turn_res["text"] == "Ticket logged and dispatched to OMD."
    assert slept == [1.5, 1.5, 1.5]
