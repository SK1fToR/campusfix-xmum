"""FastAPI REST, Offline QR SVG, Public Tracker, Full Lifecycle, Resilience & Watchdog Tests."""

from __future__ import annotations

import json
import re
import xml.etree.ElementTree as ET
from datetime import timedelta
from pathlib import Path

from fastapi.testclient import TestClient

from backend.app import gemini_services, main as main_module
from backend.app.config import settings
from backend.app.db import Database, iso_utc, utc_now
from backend.app.main import create_app, rate_limiter
from backend.app.qr import encode_qr_matrix, generate_qr_svg

STAFF_HEADERS = {"X-OMD-Staff-Token": settings.OMD_STAFF_DEMO_TOKEN}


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
    assert len(presets) == 8
    by_id = {item["id"]: item for item in presets}
    assert by_id["mandarin_electrical_hazard"]["sample_photo_url"] == "/static/demo_photos/socket_hazard.jpg"
    assert by_id["malay_duplicate_leak"]["sample_photo_url"] == "/static/demo_photos/corridor_leak.jpg"
    assert by_id["lecturer_classroom_av"]["sample_photo_url"] == "/static/demo_photos/projector_fault.jpg"
    assert by_id["visual_contradiction_hazard"]["sample_photo_url"] == "/static/demo_photos/socket_hazard.jpg"
    assert "cosmetic mark" in by_id["visual_contradiction_hazard"]["description"]
    assert by_id["d3_recurring_ac"]["sample_photo_url"] is None
    assert by_id["adversarial_injection"]["sample_photo_url"] == "/static/demo_photos/unrelated_coffee.jpg"
    assert by_id["ly6_lift_breakdown"]["block"] == "LY6"
    assert by_id["ly6_lift_breakdown"]["room"] == "LY6-LIFT-A"
    assert by_id["b1_gym_treadmill_safety"]["block"] == "B1"
    assert by_id["b1_gym_treadmill_safety"]["room"] == "B1-GYM-01"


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
    assert isinstance(tr["sla_due_at"], str) and "T" in tr["sla_due_at"]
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
        headers=STAFF_HEADERS,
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
        headers=STAFF_HEADERS,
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
    assert an["kpis"]["avg_cost_rm_per_ticket"] == 0.0058
    assert len(an["block_heatmap"]) == 19

    # Watchdog +4h simulation escalates overdue tickets & surfaces D3 HVAC cluster
    wd = client.post(
        "/api/watchdog/run",
        headers=STAFF_HEADERS,
        json={"simulate_hours_forward": 4},
    ).json()
    assert wd["escalated_count"] >= 2
    assert any(a["block"] == "D3" and a["category"] == "HVAC" for a in wd["preventive_alerts"])

    # Supervisor marks escalated ticket contained
    dec = client.post(
        "/api/tickets/CF-2026-0005/decision",
        headers=STAFF_HEADERS,
        json={"action": "MARK_CONTAINED", "note": "Replaced faulty HDMI cable."},
    )
    assert dec.status_code == 200
    assert dec.json()["status"] == "RESOLVED"

    # Reset restores clean 12-ticket seeded state
    rst = client.post("/api/demo/reset", headers=STAFF_HEADERS)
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


def test_eval_summary_endpoint_and_missing_file_fallback(tmp_path: Path, monkeypatch) -> None:
    """GET /api/eval/summary returns real eval JSON dicts and gracefully returns null if missing."""
    client = _client(tmp_path)

    r = client.get("/api/eval/summary")
    assert r.status_code == 200
    data = r.json()
    assert set(data.keys()) == {"ablation", "multimodal", "lift_gym_full_loop"}
    assert isinstance(data["ablation"], dict)
    assert data["ablation"]["total_cases"] == 30
    assert isinstance(data["multimodal"], dict)
    assert data["multimodal"]["total_cases"] == 5

    # Missing directory -> graceful null fallback
    empty_eval_dir = tmp_path / "missing_eval"
    monkeypatch.setattr(main_module, "EVAL_DIR", empty_eval_dir)
    r_missing = client.get("/api/eval/summary")
    assert r_missing.status_code == 200
    assert r_missing.json() == {"ablation": None, "multimodal": None, "lift_gym_full_loop": None}


def test_ticket_upvote_success_404_and_409_closed_states(tmp_path: Path) -> None:
    """POST /api/tickets/{id}/upvote atomically increments active tickets and rejects missing/closed ones."""
    test_db = Database(tmp_path / "upvote_test.db")
    test_db.init_and_seed(force_reset=True)
    rate_limiter.reset()
    client = TestClient(create_app(database=test_db))

    # 1. Active ticket upvote (case-insensitive ID)
    before = client.get("/api/tickets/CF-2026-0001").json()
    assert before["reporter_count"] == 2

    up = client.post("/api/tickets/cf-2026-0001/upvote")
    assert up.status_code == 200
    assert up.json() == {
        "ticket_id": "CF-2026-0001",
        "reporter_count": 3,
        "status": "DISPATCHED",
    }

    after = client.get("/api/tickets/CF-2026-0001").json()
    assert after["reporter_count"] == 3
    upvote_events = [e for e in after["events"] if e["event_type"] == "UPVOTED_ME_TOO"]
    assert len(upvote_events) == 1
    assert upvote_events[0]["actor"] == "STUDENT"
    assert upvote_events[0]["payload"] == {"reporter_count": 3}
    assert any("Me Too" in item["label"] and "3 reporters" in item["summary"] for item in after["timeline"])

    # 2. Missing ticket -> 404
    missing = client.post("/api/tickets/CF-9999-9999/upvote")
    assert missing.status_code == 404

    # 3. RESOLVED ticket -> 409
    resolved_up = client.post("/api/tickets/CF-2026-0002/upvote")
    assert resolved_up.status_code == 409

    # 4. REJECTED ticket -> 409
    rej = client.post(
        "/api/tickets/CF-2026-0009/decision",
        headers=STAFF_HEADERS,
        json={"action": "REJECT", "note": "Closed as duplicate test."},
    )
    assert rej.status_code == 200
    rejected_up = client.post("/api/tickets/CF-2026-0009/upvote")
    assert rejected_up.status_code == 409

    # 5. MERGED ticket -> 409
    with test_db.connect() as conn:
        conn.execute("UPDATE tickets SET status = 'MERGED' WHERE id = 'CF-2026-0011';")
    merged_up = client.post("/api/tickets/CF-2026-0011/upvote")
    assert merged_up.status_code == 409


def test_watchdog_summary_is_strictly_read_only(tmp_path: Path) -> None:
    """GET /api/watchdog/summary detects overdue & preventive clusters with ZERO DB mutations."""
    test_db = Database(tmp_path / "watchdog_ro_test.db")
    test_db.init_and_seed(force_reset=True)
    rate_limiter.reset()
    client = TestClient(create_app(database=test_db))

    # Backdate CF-2026-0005 SLA due time by 2 hours so it is genuinely overdue
    past_due = iso_utc(utc_now() - timedelta(hours=2))
    with test_db.connect() as conn:
        conn.execute(
            "UPDATE tickets SET sla_due_at = ? WHERE id = 'CF-2026-0005';",
            (past_due,),
        )
        events_before = conn.execute("SELECT COUNT(*) AS c FROM ticket_events;").fetchone()["c"]
        status_before = conn.execute(
            "SELECT status, updated_at FROM tickets WHERE id = 'CF-2026-0005';"
        ).fetchone()

    res = client.get("/api/watchdog/summary")
    assert res.status_code == 200
    body = res.json()
    assert set(body.keys()) == {"overdue_tickets", "preventive_alerts", "scanned_count"}
    assert body["scanned_count"] == 7  # 7 active seeded tickets
    overdue_ids = [t["ticket_id"] for t in body["overdue_tickets"]]
    assert "CF-2026-0005" in overdue_ids
    ov_item = next(t for t in body["overdue_tickets"] if t["ticket_id"] == "CF-2026-0005")
    assert ov_item["overdue_minutes"] >= 115
    assert any(a["block"] == "D3" and a["category"] == "HVAC" for a in body["preventive_alerts"])

    # Prove ZERO DB writes occurred
    with test_db.connect() as conn:
        events_after = conn.execute("SELECT COUNT(*) AS c FROM ticket_events;").fetchone()["c"]
        status_after = conn.execute(
            "SELECT status, updated_at FROM tickets WHERE id = 'CF-2026-0005';"
        ).fetchone()
    assert events_after == events_before
    assert status_after["status"] == status_before["status"] == "DISPATCHED"
    assert status_after["updated_at"] == status_before["updated_at"]


def test_rejected_ticket_track_stage_index_and_analytics_preventive_flag(tmp_path: Path) -> None:
    """REJECTED tickets report stage_index=-1 / 'Closed / Rejected', and resolved preventive tickets clear heatmap."""
    client = _client(tmp_path)

    # 1. Reject an open ticket and inspect /track
    rej = client.post(
        "/api/tickets/CF-2026-0009/decision",
        headers=STAFF_HEADERS,
        json={"action": "REJECT", "note": "Invalid non-campus item."},
    )
    assert rej.status_code == 200
    assert rej.json()["status"] == "REJECTED"
    assert rej.json()["stage_index"] == -1
    assert rej.json()["stage_label"] == "Closed / Rejected"

    tr_rej = client.get("/api/tickets/cf-2026-0009/track")
    assert tr_rej.status_code == 200
    tr_body = tr_rej.json()
    assert tr_body["status"] == "REJECTED"
    assert tr_body["stage_index"] == -1
    assert tr_body["stage_label"] == "Closed / Rejected"

    # Non-rejected ticket retains normal positive stage_index and label
    tr_ok = client.get("/api/tickets/CF-2026-0001/track").json()
    assert tr_ok["stage_index"] == 3
    assert tr_ok["stage_label"] == "Technician Dispatched"

    # 2. Block D3 heatmap preventive_flag clears once active preventive ticket CF-2026-0004 is resolved
    an_before = client.get("/api/analytics").json()
    d3_before = next(b for b in an_before["block_heatmap"] if b["code"] == "D3")
    assert d3_before["active_tickets"] == 1
    assert d3_before["preventive_flag"] is True
    assert an_before["kpis"]["preventive_alerts"] == 1

    res = client.post(
        "/api/tickets/CF-2026-0004/decision",
        headers=STAFF_HEADERS,
        json={"action": "RESOLVE", "note": "HVAC drainage line cleared and tested."},
    )
    assert res.status_code == 200

    an_after = client.get("/api/analytics").json()
    d3_after = next(b for b in an_after["block_heatmap"] if b["code"] == "D3")
    assert d3_after["active_tickets"] == 0
    assert d3_after["preventive_flag"] is False
    assert an_after["kpis"]["preventive_alerts"] == 0


def test_staff_rbac_guard_enforces_401_without_valid_token(tmp_path: Path) -> None:
    """Mutating staff/admin endpoints reject missing or invalid X-OMD-Staff-Token with HTTP 401."""
    client = _client(tmp_path)
    bad_headers = {"X-OMD-Staff-Token": "INVALID-TOKEN"}

    # 1. POST /api/tickets/{id}/decision blocked without valid token
    for hdrs in ({}, bad_headers):
        r_dec = client.post(
            "/api/tickets/CF-2026-0001/decision",
            headers=hdrs,
            json={"action": "RESOLVE", "note": "Unauthorized attempt."},
        )
        assert r_dec.status_code == 401
        detail = r_dec.json()["detail"]
        assert "X-OMD-Staff-Token" in detail
        assert "CAS SSO" in detail

    # Confirm zero mutation occurred on CF-2026-0001
    assert client.get("/api/tickets/CF-2026-0001").json()["status"] == "DISPATCHED"

    # 2. POST /api/watchdog/run blocked without valid token
    for hdrs in ({}, bad_headers):
        r_wd = client.post(
            "/api/watchdog/run",
            headers=hdrs,
            json={"simulate_hours_forward": 4},
        )
        assert r_wd.status_code == 401
        assert "X-OMD-Staff-Token" in r_wd.json()["detail"]

    # 3. POST /api/demo/reset blocked without valid token
    for hdrs in ({}, bad_headers):
        r_rst = client.post("/api/demo/reset", headers=hdrs)
        assert r_rst.status_code == 401
        assert "X-OMD-Staff-Token" in r_rst.json()["detail"]

    # 4. Valid staff token succeeds on all 3 protected endpoints
    assert (
        client.post(
            "/api/tickets/CF-2026-0001/decision",
            headers=STAFF_HEADERS,
            json={"action": "RESOLVE", "note": "Authorized resolution."},
        ).status_code
        == 200
    )
    assert (
        client.post(
            "/api/watchdog/run",
            headers=STAFF_HEADERS,
            json={"simulate_hours_forward": 4},
        ).status_code
        == 200
    )
    assert client.post("/api/demo/reset", headers=STAFF_HEADERS).status_code == 200


def test_shift_aware_technician_dispatch_prefers_on_shift_at_2am_myt(tmp_path: Path) -> None:
    """At 02:00 MYT, 24h on-shift electrical tech (TECH-OMD-E1) beats daytime-only TECH-OMD-E2 even in A4."""
    from backend.app.tools import ToolContext, execute_tool

    test_db = Database(tmp_path / "shift_test.db")
    test_db.init_and_seed(force_reset=True)
    ctx = ToolContext(database=test_db)

    # At 02:00 MYT in Block A4: TECH-OMD-E2 covers A4 (08:00-20:00) but is OFF-SHIFT;
    # TECH-OMD-E1 is 00:00-24:00 ON-SHIFT and MUST be preferred!
    night_res = execute_tool(
        ctx,
        "find_available_technician",
        {"department": "OMD", "specialty": "ELECTRICAL", "block": "A4", "current_hour_myt": 2},
    )
    assert night_res["evaluated_hour_myt"] == 2
    assert night_res["recommended"]["tech_id"] == "TECH-OMD-E1"
    assert night_res["recommended"]["on_shift"] is True

    # At 10:00 MYT in Block A4: both are ON-SHIFT, so A4 zone specialist TECH-OMD-E2 wins!
    day_res = execute_tool(
        ctx,
        "find_available_technician",
        {"department": "OMD", "specialty": "ELECTRICAL", "block": "A4", "current_hour_myt": 10},
    )
    assert day_res["evaluated_hour_myt"] == 10
    assert day_res["recommended"]["tech_id"] == "TECH-OMD-E2"
    assert day_res["recommended"]["on_shift"] is True


def test_upvote_endpoint_enforces_rate_limit_and_health_exposes_watchdog_status(tmp_path: Path) -> None:
    """POST /upvote enforces sliding-window 429 rate limiting, and /health reports continuous watchdog config."""
    client = _client(tmp_path)
    health = client.get("/health").json()
    assert "background_watchdog_interval_sec" in health
    assert health["background_watchdog_interval_sec"] >= 0
    assert "outbound_webhook_configured" in health

    # Exhaust sliding window (settings.RATE_LIMIT_PER_MIN = 12)
    for _ in range(settings.RATE_LIMIT_PER_MIN):
        ok = client.post("/api/tickets/CF-2026-0001/upvote")
        assert ok.status_code == 200
    blocked = client.post("/api/tickets/CF-2026-0001/upvote")
    assert blocked.status_code == 429
    rate_limiter.reset()
