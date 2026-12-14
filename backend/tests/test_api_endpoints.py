"""FastAPI REST, Offline QR SVG, Public Tracker, Full Lifecycle, Resilience & Watchdog Tests."""

from __future__ import annotations

import json
import re
import xml.etree.ElementTree as ET
from pathlib import Path

from fastapi.testclient import TestClient

from backend.app import gemini_services
from backend.app.db import Database
from backend.app.main import create_app, rate_limiter
from backend.app.qr import encode_qr_matrix, generate_qr_svg


def _client(tmp_path: Path) -> TestClient:
    test_db = Database(tmp_path / "api_test.db")
    test_db.init_and_seed(force_reset=True)
    rate_limiter.reset()
    app = create_app(database=test_db)
    return TestClient(app)


def test_health_and_reference_endpoints(tmp_path: Path) -> None:
    client = _client(tmp_path)

    r = client.get("/health")
    assert r.status_code == 200
    body = r.json()
    assert body["status"] == "ok"
    assert body["db_tickets"] == 12
    assert body["models"]["stage_1_decision"] == "gemini-decision-1"

    b = client.get("/api/buildings")
    assert b.status_code == 200
    assert len(b.json()) == 19

    t = client.get("/api/technicians")
    assert t.status_code == 200
    assert len(t.json()) == 8

    p = client.get("/api/demo/presets")
    assert p.status_code == 200
    presets = p.json()
    assert len(presets) == 6
    by_id = {item["id"]: item for item in presets}
    assert by_id["mandarin_electrical_hazard"]["sample_photo_url"] == "/static/demo_photos/socket_hazard.jpg"
    assert by_id["malay_duplicate_leak"]["sample_photo_url"] == "/static/demo_photos/corridor_leak.jpg"
    assert by_id["lecturer_classroom_av"]["sample_photo_url"] == "/static/demo_photos/projector_fault.jpg"
    assert by_id["visual_contradiction_hazard"]["sample_photo_url"] == "/static/demo_photos/socket_hazard.jpg"
    assert "cosmetic mark" in by_id["visual_contradiction_hazard"]["description"]
    assert by_id["d3_recurring_ac"]["sample_photo_url"] is None
    assert by_id["adversarial_injection"]["sample_photo_url"] == "/static/demo_photos/unrelated_coffee.jpg"


def test_offline_qr_svg_generator_and_endpoint(tmp_path: Path) -> None:
    client = _client(tmp_path)

    # 1. Parameterized campus location QR
    r = client.get("/api/qr?block=D3&floor=L4&room=D3-405&role=student")
    assert r.status_code == 200
    assert r.headers["content-type"].startswith("image/svg+xml")
    svg = r.text
    assert len(svg) > 200
    assert "<svg" in svg
    assert "<rect" in svg
    assert "<path" in svg
    assert "#122E66" in svg
    root = ET.fromstring(svg)
    assert root.tag.endswith("svg")

    # 2. Long URL (Version 6+, ~105 bytes)
    long_url = (
        "https://campusfix-xmum.hf.space/?block=D3&floor=L4&room=D3-405"
        "&role=student&src=hostel-door-poster-2026"
    )
    assert len(long_url.encode("utf-8")) >= 100
    r_long = client.get("/api/qr", params={"url": long_url})
    assert r_long.status_code == 200
    assert r_long.headers["content-type"].startswith("image/svg+xml")
    assert "<svg" in r_long.text and "<path" in r_long.text
    ET.fromstring(r_long.text)

    # 3. Direct matrix sanity: 7x7 finder outer ring + 3x3 center in top-left corner
    mat = encode_qr_matrix(long_url)
    assert len(mat) >= 41
    assert mat[0][0] is True and mat[3][3] is True and mat[1][1] is False
    svg_direct = generate_qr_svg("https://xmu.edu.my")
    assert "<svg" in svg_direct and "<rect" in svg_direct and "<path" in svg_direct


def test_public_ticket_track_endpoint_and_enrichment(tmp_path: Path) -> None:
    client = _client(tmp_path)
    myt_pattern = re.compile(r"^\d{1,2} [A-Z][a-z]{2} \d{4}, \d{2}:\d{2} MYT$")

    # Case-insensitive lookup (lowercase -> canonical CF-2026-0001)
    r = client.get("/api/tickets/cf-2026-0001/track")
    assert r.status_code == 200
    tr = r.json()
    assert tr["ticket_id"] == "CF-2026-0001"
    assert tr["block"] == "D2"
    assert tr["department"] == "OMD"
    assert "B1-G13" in tr["department_office"]
    assert "313 5947" in tr["department_office"]
    assert tr["assigned_tech_name"] == "Mr. Ravi (OMD Plumbing & Civil)"
    assert tr["stage_index"] == 3  # DISPATCHED -> stage 3
    assert myt_pattern.match(tr["created_at_myt"])
    assert myt_pattern.match(tr["sla_due_at_myt"])
    assert myt_pattern.match(tr["updated_at_myt"])
    assert len(tr["timeline"]) >= 1
    first_evt = tr["timeline"][0]
    assert set(first_evt.keys()) == {"actor", "label", "summary", "timestamp_myt"}
    assert "{" not in first_evt["summary"]
    assert myt_pattern.match(first_evt["timestamp_myt"])

    # Unknown ticket returns 404
    missing = client.get("/api/tickets/CF-9999-0000/track")
    assert missing.status_code == 404

    # Enriched GET /api/tickets & GET /api/tickets/{id}
    tickets = client.get("/api/tickets").json()
    assert len(tickets) == 12
    d2 = next(t for t in tickets if t["id"] == "CF-2026-0001")
    assert d2["assigned_tech_name"] == "Mr. Ravi (OMD Plumbing & Civil)"
    assert myt_pattern.match(d2["created_at_myt"])
    assert myt_pattern.match(d2["sla_due_at_myt"])
    assert len(d2["timeline"]) >= 1

    detail = client.get("/api/tickets/cf-2026-0001").json()
    assert detail["id"] == "CF-2026-0001"
    assert detail["assigned_tech_name"] == "Mr. Ravi (OMD Plumbing & Civil)"
    assert len(detail["events"]) >= 1
    assert len(detail["timeline"]) >= 1


def test_resolve_lifecycle_decrements_technician_load(tmp_path: Path) -> None:
    client = _client(tmp_path)

    # Initial workload for Mr. Ravi (TECH-OMD-P1), assigned to active CF-2026-0001
    techs_before = {t["id"]: t["active_tickets"] for t in client.get("/api/technicians").json()}
    initial_load = techs_before["TECH-OMD-P1"]
    assert initial_load >= 1

    res = client.post(
        "/api/tickets/cf-2026-0001/decision",
        json={"action": "RESOLVE", "note": "Overhead pipe joint sealed and corridor dried."},
    )
    assert res.status_code == 200
    updated = res.json()
    assert updated["status"] == "RESOLVED"
    assert updated["stage_index"] == 4
    assert any(e["event_type"] == "SUPERVISOR_RESOLVE" for e in updated["events"])
    assert any(
        item["label"] == "Marked Resolved" and "Pipe joint" in item["summary"] or "sealed" in item["summary"]
        for item in updated["timeline"]
    )

    techs_after = {t["id"]: t["active_tickets"] for t in client.get("/api/technicians").json()}
    assert techs_after["TECH-OMD-P1"] == initial_load - 1

    # Re-resolving an already resolved ticket must NOT decrement below previous value
    res2 = client.post(
        "/api/tickets/CF-2026-0001/decision",
        json={"action": "RESOLVE", "note": "Double-checked repair."},
    )
    assert res2.status_code == 200
    techs_after2 = {t["id"]: t["active_tickets"] for t in client.get("/api/technicians").json()}
    assert techs_after2["TECH-OMD-P1"] == initial_load - 1

    # Public tracker reflects Stage 4 (Resolved)
    tr = client.get("/api/tickets/CF-2026-0001/track").json()
    assert tr["status"] == "RESOLVED"
    assert tr["stage_index"] == 4


def test_tickets_analytics_and_watchdog_flow(tmp_path: Path) -> None:
    client = _client(tmp_path)

    tickets = client.get("/api/tickets").json()
    assert len(tickets) == 12

    d2 = client.get("/api/tickets?block=D2").json()
    assert len(d2) == 1
    assert d2[0]["id"] == "CF-2026-0001"

    detail = client.get("/api/tickets/CF-2026-0001").json()
    assert detail["id"] == "CF-2026-0001"
    assert len(detail["events"]) >= 1

    # Analytics KPIs & campus heatmap
    an = client.get("/api/analytics").json()
    assert an["kpis"]["total_tickets"] == 12
    assert an["kpis"]["duplicates_prevented"] >= 1
    assert len(an["block_heatmap"]) == 19

    # Watchdog +4h simulation escalates overdue tickets & surfaces D3 HVAC cluster
    wd = client.post("/api/watchdog/run", json={"simulate_hours_forward": 4}).json()
    assert wd["escalated_count"] >= 2
    assert any(a["block"] == "D3" and a["category"] == "HVAC" for a in wd["preventive_alerts"])

    # Supervisor marks escalated ticket contained
    dec = client.post(
        "/api/tickets/CF-2026-0005/decision",
        json={"action": "MARK_CONTAINED", "note": "Replaced faulty HDMI cable."},
    )
    assert dec.status_code == 200
    assert dec.json()["status"] == "RESOLVED"

    # Reset restores clean 12-ticket seeded state
    rst = client.post("/api/demo/reset")
    assert rst.status_code == 200
    assert rst.json()["tickets"] == 12


def test_sse_resilience_fallback_on_transient_api_errors(tmp_path: Path, monkeypatch) -> None:
    """Verify transient Stage 1 and Stage 3 API failures degrade cleanly with zero server crash."""
    client = _client(tmp_path)

    # Case A: Stage 1 timeout -> clean resilience_notice + error event with OMD 24h hotline
    def _boom_stage1(*_args, **_kwargs):
        raise TimeoutError("Upstream Gemini request timed out")

    monkeypatch.setattr(gemini_services, "run_calibrated_triage", _boom_stage1)

    r1 = client.post(
        "/api/reports/stream",
        data={
            "block": "D3",
            "floor": "L4",
            "room": "D3-405",
            "description": "Wall socket cracked and sparking in hostel room.",
            "language": "en",
        },
    )
    assert r1.status_code == 200
    events1 = [
        json.loads(line[6:])
        for line in r1.text.splitlines()
        if line.startswith("data: ")
    ]
    assert any(e["type"] == "resilience_notice" and e["stage"] == "calibrated_triage" for e in events1)
    err_evts = [e for e in events1 if e["type"] == "error"]
    assert len(err_evts) == 1
    assert "313 5947" in err_evts[0]["message"]

    # Case B: Stage 1 succeeds (safety hazard), Stage 3 throws 429 -> deterministic safety-net logs ticket + HITL
    fake_triage = gemini_services.CalibratedTriageResult(
        is_valid=0.98,
        is_valid_confidence=0.98,
        is_safety_emergency=0.93,
        safety_confidence=0.94,
        department="OMD",
        department_confidence=0.92,
        department_probs={"OMD": 0.92, "SECURITY": 0.05, "ACCOMMODATION": 0.02, "IT_OFFICE": 0.01},
        severity="EMERGENCY",
        severity_score=4,
        severity_expected=3.0,
        severity_confidence=0.91,
        hitl_required=True,
        hitl_reasons=["Calibrated safety hazard probability 0.93 >= 0.65"],
        input_tokens=180,
        cost_usd=0.000027,
        cost_rm=0.00012,
    )

    def _ok_stage1(*_args, **_kwargs):
        return fake_triage

    def _boom_embed(*_args, **_kwargs):
        raise ConnectionError("Temporary network blip")

    def _boom_stage3(*_args, **_kwargs):
        raise RuntimeError("429 RESOURCE_EXHAUSTED quota exceeded")

    monkeypatch.setattr(gemini_services, "run_calibrated_triage", _ok_stage1)
    monkeypatch.setattr(gemini_services, "compute_multimodal_embedding", _boom_embed)
    monkeypatch.setattr(gemini_services, "_get_clients", lambda: (object(), object()))
    monkeypatch.setattr(gemini_services, "_run_single_agent_turn_sync", _boom_stage3)

    r2 = client.post(
        "/api/reports/stream",
        data={
            "block": "D3",
            "floor": "L4",
            "room": "D3-405",
            "description": "Scorched wall outlet sparking near study desk.",
            "language": "en",
        },
    )
    assert r2.status_code == 200
    events2 = [
        json.loads(line[6:])
        for line in r2.text.splitlines()
        if line.startswith("data: ")
    ]
    assert any(e["type"] == "resilience_notice" and e["stage"] == "embedding" for e in events2)
    assert any(e["type"] == "resilience_notice" and e["stage"] == "agent_loop" for e in events2)
    assert any(e["type"] == "hitl_pause" for e in events2)
    finals = [e for e in events2 if e["type"] == "final_result"]
    assert len(finals) == 1
    assert finals[0]["hitl_required"] is True
    assert finals[0]["ticket"]["status"] == "PENDING_SUPERVISOR_APPROVAL"
    assert finals[0]["ticket"]["assigned_tech_name"] is not None
