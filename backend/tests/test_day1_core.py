"""Day 1 Deterministic Core Unit Tests (Privacy Guard, DB Seeding, 6 Tools, HITL & Watchdog)."""

from __future__ import annotations

import io
from pathlib import Path

from PIL import Image

from backend.app.db import Database
from backend.app.media import preprocess_image, sanitize_pnc_text
from backend.app.tools import (
    ToolContext,
    apply_supervisor_decision,
    execute_tool,
    run_sla_watchdog,
)


def _make_test_db(tmp_path: Path) -> Database:
    db = Database(tmp_path / "test_campusfix.db")
    db.init_and_seed(force_reset=True)
    return db


def test_media_strips_exif_and_resizes_to_jpeg() -> None:
    """Uploaded RGBA PNG with EXIF/GPS metadata must become a clean <=1024px RGB JPEG."""
    img = Image.new("RGBA", (2048, 1536), (220, 40, 40, 200))
    exif = Image.Exif()
    exif[271] = "TestPhoneMaker"
    exif[272] = "SensitiveGPSCamera"

    buf = io.BytesIO()
    img.save(buf, format="PNG", exif=exif.tobytes())

    processed = preprocess_image(buf.getvalue())
    assert processed.exif_stripped is True
    assert processed.width <= 1024
    assert processed.height <= 1024

    with Image.open(io.BytesIO(processed.jpeg_bytes)) as clean:
        assert clean.format == "JPEG"
        assert clean.mode == "RGB"
        assert len(clean.getexif()) == 0


def test_zero_pnc_text_redaction() -> None:
    """Accidental emails, phone numbers, MyKad ICs, and XMUM student IDs are redacted."""
    raw = (
        "AC broken in D3-405. Call me at +60 12-345 6789 or ait2409123@xmu.edu.my, "
        "my ID is AIT2409123 and IC 040101-10-1234."
    )
    sanitized = sanitize_pnc_text(raw)
    assert sanitized.redactions_made == 4
    assert "012" not in sanitized.text and "345 6789" not in sanitized.text
    assert "ait2409123" not in sanitized.text.lower()
    assert "040101-10-1234" not in sanitized.text
    assert "[REDACTED_EMAIL]" in sanitized.text
    assert "[REDACTED_IC]" in sanitized.text
    assert "[REDACTED_STUDENT_ID]" in sanitized.text
    assert "[REDACTED_PHONE]" in sanitized.text


def test_idempotent_xmum_auto_seeding(tmp_path: Path) -> None:
    """Running init_and_seed twice must keep exact XMUM building, tech, and ticket counts."""
    db = _make_test_db(tmp_path)
    db.init_and_seed(force_reset=False)

    with db.connect() as conn:
        b_cnt = conn.execute("SELECT COUNT(*) AS c FROM buildings;").fetchone()["c"]
        t_cnt = conn.execute("SELECT COUNT(*) AS c FROM technicians;").fetchone()["c"]
        k_cnt = conn.execute("SELECT COUNT(*) AS c FROM tickets;").fetchone()["c"]

    assert b_cnt == 19  # A1-A5, B1, D1-D6, LY2, LY4-LY9
    assert t_cnt == 8
    assert k_cnt == 12


def test_hybrid_vector_dedup_and_merge(tmp_path: Path) -> None:
    """Server-side vector search retrieves matching D2 ticket and merges without duplicate spam."""
    db = _make_test_db(tmp_path)
    # Seed a unit vector on CF-2026-0001 (D2 L3 Water Leak)
    unit_vec = [0.0] * 768
    unit_vec[0] = 0.8
    unit_vec[1] = 0.6
    with db.connect() as conn:
        import json

        conn.execute(
            "UPDATE tickets SET embedding_json = ? WHERE id = 'CF-2026-0001';",
            (json.dumps(unit_vec),),
        )

    # Simulate a Bahasa Melayu duplicate report with a closely aligned multimodal vector
    bm_vec = [0.0] * 768
    bm_vec[0] = 0.78
    bm_vec[1] = 0.6257
    ctx = ToolContext(
        database=db,
        query_text="Paip air bocor di koridor tingkat 3 Blok D2",
        query_embedding=bm_vec,
    )

    search_res = execute_tool(
        ctx,
        "search_similar_tickets",
        {"block": "D2", "floor": "L3", "category": "PLUMBING"},
    )
    assert search_res["search_mode"] == "vector"
    assert search_res["candidate_count"] >= 1
    assert search_res["candidates"][0]["ticket_id"] == "CF-2026-0001"
    assert search_res["candidates"][0]["similarity"] > 0.99

    merge_res = execute_tool(
        ctx,
        "create_or_merge_ticket",
        {
            "action": "merge",
            "title": "Water leak in Block D2 Level 3 corridor",
            "description": "Second student reporting same pipe leak in Malay.",
            "block": "D2",
            "floor": "L3",
            "room": "Level 3 Corridor",
            "category": "PLUMBING",
            "department": "OMD",
            "severity": "HIGH",
            "language": "ms",
            "duplicate_of_id": "CF-2026-0001",
        },
    )
    assert merge_res["action"] == "merged"
    assert merge_res["reporter_count"] == 3
    assert ctx.merged_into_existing is True


def test_technician_ranking_recurring_faults_and_hitl(tmp_path: Path) -> None:
    """Verify load-balanced tech lookup, Block D3 HVAC recurring alert, and HITL approve flow."""
    db = _make_test_db(tmp_path)
    ctx = ToolContext(database=db, safety_probability=0.92, routing_confidence=0.95)

    # 1. SLA policy check
    sla = execute_tool(
        ctx,
        "get_xmum_building_and_sla_policy",
        {"block": "D3", "severity": "EMERGENCY"},
    )
    assert sla["sla_minutes"] == 15
    assert sla["mandatory_hitl"] is True
    assert "313 5947" in sla["emergency_contacts"]["omd_24h_hotline"]

    # 2. Recurring HVAC pattern in D3 (3 seeded HVAC faults -> alert = True!)
    pattern = execute_tool(
        ctx,
        "detect_recurring_fault_pattern",
        {"block": "D3", "category": "HVAC", "lookback_days": 30},
    )
    assert pattern["preventive_alert"] is True
    assert pattern["historical_count"] == 3

    # 3. Technician selection prefers exact specialty + block coverage
    tech = execute_tool(
        ctx,
        "find_available_technician",
        {"department": "OMD", "specialty": "ELECTRICAL", "block": "D3"},
    )
    assert tech["recommended"]["tech_id"] == "TECH-OMD-E1"

    # 4. Create emergency ticket + request HITL escalation
    created = execute_tool(
        ctx,
        "create_or_merge_ticket",
        {
            "action": "create",
            "title": "Exposed sparking wall socket in D3-405",
            "description": "Sparks coming from cracked hostel wall outlet.",
            "block": "D3",
            "floor": "L4",
            "room": "D3-405",
            "category": "ELECTRICAL",
            "department": "OMD",
            "severity": "EMERGENCY",
            "language": "zh",
            "assigned_tech_id": tech["recommended"]["tech_id"],
        },
    )
    tid = created["ticket_id"]
    assert created["status"] == "PENDING_SUPERVISOR_APPROVAL"

    esc = execute_tool(
        ctx,
        "request_supervisor_escalation",
        {
            "ticket_id": tid,
            "reason": "Calibrated safety probability 0.92 (electrical spark hazard).",
            "immediate_safety_instructions": "Do not touch the socket and keep water away.",
        },
    )
    assert esc["escalated"] is True
    assert "313 5947" in esc["safety_instructions"]

    # 5. Supervisor approves dispatch
    updated = apply_supervisor_decision(
        db,
        ticket_id=tid,
        action="APPROVE_DISPATCH",
        note="Verified photo; dispatching Encik Hafiz immediately.",
    )
    assert updated["status"] == "DISPATCHED"
    assert any(e["event_type"] == "SUPERVISOR_APPROVE_DISPATCH" for e in updated["events"])


def test_sla_watchdog_simulation(tmp_path: Path) -> None:
    """Simulating +4h forward must escalate overdue tickets and surface D3 HVAC cluster."""
    db = _make_test_db(tmp_path)
    result = run_sla_watchdog(db, simulate_hours_forward=4)
    assert result["escalated_count"] >= 2  # e.g. CF-2026-0001, CF-2026-0004, CF-2026-0005
    assert any(
        a["block"] == "D3" and a["category"] == "HVAC"
        for a in result["preventive_alerts"]
    )
