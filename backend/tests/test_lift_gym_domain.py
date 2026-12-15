"""Deterministic tests for LIFT_ELEVATOR & GYM_SPORTS domain policies, SOPs, QR & UI integrity."""

from __future__ import annotations

import xml.etree.ElementTree as ET
from pathlib import Path

from fastapi.testclient import TestClient

from backend.app.config import PRIMARY_ISSUE_CATEGORIES
from backend.app.db import Database
from backend.app.gemini_services import detect_language_hint
from backend.app.main import create_app, rate_limiter
from backend.app.tools import (
    VALID_CATEGORIES,
    ToolContext,
    execute_tool,
    get_field_sop_checklist,
)


def _make_db_and_client(tmp_path: Path) -> tuple[Database, TestClient]:
    test_db = Database(tmp_path / "lift_gym_test.db")
    test_db.init_and_seed(force_reset=True)
    rate_limiter.reset()
    client = TestClient(create_app(database=test_db))
    return test_db, client


def test_lift_entrapment_emergency_policy_hitl_and_sop(tmp_path: Path) -> None:
    """Passenger trapped in lift = EMERGENCY (15m SLA), mandatory HITL, intercom/do-not-pry guidance & rescue SOP."""
    db, _ = _make_db_and_client(tmp_path)
    ctx = ToolContext(database=db, safety_probability=0.96, routing_confidence=0.95)

    assert "LIFT_ELEVATOR" in PRIMARY_ISSUE_CATEGORIES
    assert "LIFT_ELEVATOR" in VALID_CATEGORIES

    policy = execute_tool(
        ctx,
        "get_xmum_building_and_sla_policy",
        {"block": "LY6", "severity": "EMERGENCY", "category": "LIFT_ELEVATOR"},
    )
    assert policy["sla_minutes"] == 15
    assert policy["mandatory_hitl"] is True
    assert "313 5947" in policy["emergency_contacts"]["omd_24h_hotline"]
    assert policy["category"] == "LIFT_ELEVATOR"

    guidance = policy["domain_policy"]["safety_guidance"].lower()
    assert "intercom" in guidance or "alarm" in guidance
    assert "not" in guidance and "pry" in guidance

    sop = policy["field_sop_checklist"]
    assert len(sop) == 4
    assert any("RESCUE PROTOCOL" in s and "313 5947" in s for s in sop)

    created = execute_tool(
        ctx,
        "create_or_merge_ticket",
        {
            "action": "create",
            "title": "Student trapped inside LY6 Lift A",
            "description": "Passenger stuck inside Block LY6 Lift A between L3 and L4; intercom pressed.",
            "block": "LY6",
            "floor": "L4",
            "room": "LY6-LIFT-A",
            "category": "LIFT_ELEVATOR",
            "department": "OMD",
            "severity": "EMERGENCY",
            "language": "en",
        },
    )
    assert created["action"] == "created"
    assert created["status"] == "PENDING_SUPERVISOR_APPROVAL"

    esc = execute_tool(
        ctx,
        "request_supervisor_escalation",
        {
            "ticket_id": created["ticket_id"],
            "reason": "Lift entrapment emergency in Block LY6.",
            "immediate_safety_instructions": policy["domain_policy"]["safety_guidance"],
        },
    )
    assert esc["escalated"] is True
    assert "313 5947" in esc["safety_instructions"]
    assert "pry" in esc["safety_instructions"].lower()


def test_lift_out_of_service_high_sla_specialist_and_recurring_overhaul(tmp_path: Path) -> None:
    """Out-of-service LY6 lift = HIGH (4h SLA), OMD Lift Specialist routing, and >=3 30d vendor overhaul alert."""
    db, client = _make_db_and_client(tmp_path)
    ctx = ToolContext(database=db, safety_probability=0.22, routing_confidence=0.94)

    policy = execute_tool(
        ctx,
        "get_xmum_building_and_sla_policy",
        {"block": "LY6", "severity": "HIGH", "category": "LIFT_ELEVATOR"},
    )
    assert policy["sla_minutes"] == 240
    assert policy["mandatory_hitl"] is False
    assert any("Out of Service" in step for step in policy["field_sop_checklist"])

    tech = execute_tool(
        ctx,
        "find_available_technician",
        {"department": "OMD", "specialty": "LIFT_ELEVATOR", "block": "LY6"},
    )
    assert tech["recommended"]["tech_id"] == "TECH-OMD-E2"
    assert "Lifts" in tech["recommended"]["name"]
    assert tech["recommended"]["covers_block"] is True

    # Log 2 prior LY6 LIFT_ELEVATOR breakdowns in the past 30 days
    for i in (1, 2):
        res = execute_tool(
            ctx,
            "create_or_merge_ticket",
            {
                "action": "create",
                "title": f"LY6 Lift A breakdown #{i}",
                "description": f"Hostel LY6 Lift A door fault incident #{i}.",
                "block": "LY6",
                "floor": "L4",
                "room": "LY6-LIFT-A",
                "category": "LIFT_ELEVATOR",
                "department": "OMD",
                "severity": "HIGH",
                "assigned_tech_id": "TECH-OMD-E2",
            },
        )
        assert res["action"] == "created"

    # Before logging the 3rd incident, recurring fault detector must flag preventive vendor overhaul
    pattern = execute_tool(
        ctx,
        "detect_recurring_fault_pattern",
        {"block": "LY6", "category": "LIFT_ELEVATOR", "lookback_days": 30},
    )
    assert pattern["historical_count"] == 2
    assert pattern["projected_count_with_current"] == 3
    assert pattern["preventive_alert"] is True
    assert "overhaul" in pattern["recommendation"].lower()

    # Log 3rd ticket and confirm read-only watchdog summary surfaces LY6 LIFT_ELEVATOR overhaul alert
    execute_tool(
        ctx,
        "create_or_merge_ticket",
        {
            "action": "create",
            "title": "LY6 Lift A breakdown #3 (chronic)",
            "description": "Third lift breakdown in Block LY6 this month.",
            "block": "LY6",
            "floor": "L4",
            "room": "LY6-LIFT-A",
            "category": "LIFT_ELEVATOR",
            "department": "OMD",
            "severity": "HIGH",
            "assigned_tech_id": "TECH-OMD-E2",
            "preventive_flag": True,
        },
    )

    wd = client.get("/api/watchdog/summary").json()
    lift_alerts = [
        a for a in wd["preventive_alerts"]
        if a["block"] == "LY6" and a["category"] == "LIFT_ELEVATOR"
    ]
    assert len(lift_alerts) == 1
    assert lift_alerts[0]["fault_count_30d"] == 3
    assert "overhaul" in lift_alerts[0]["recommendation"].lower()


def test_gym_sports_safety_tagout_and_routine_policy_sop(tmp_path: Path) -> None:
    """Gym hazards trigger tag-out SOP & OMD routing; routine gym faults use 24h MEDIUM SLA."""
    db, _ = _make_db_and_client(tmp_path)
    ctx = ToolContext(database=db, safety_probability=0.72, routing_confidence=0.93)

    assert "GYM_SPORTS" in PRIMARY_ISSUE_CATEGORIES
    assert "GYM_SPORTS" in VALID_CATEGORIES

    # 1. HIGH hazard (broken cable / sparking treadmill safety tag-out)
    high_policy = execute_tool(
        ctx,
        "get_xmum_building_and_sla_policy",
        {"block": "B1", "severity": "HIGH", "category": "GYM_SPORTS"},
    )
    assert high_policy["sla_minutes"] == 240
    assert high_policy["domain_policy"]["safety_tagout_required"] is True
    assert "do not use" in high_policy["domain_policy"]["safety_guidance"].lower()
    assert any("DO NOT USE" in step for step in high_policy["field_sop_checklist"])

    # 2. EMERGENCY gym hazard (sparking treadmill) prepends immediate perimeter/hotline check
    emerg_sop = get_field_sop_checklist("GYM_SPORTS", "EMERGENCY")
    assert len(emerg_sop) == 5
    assert "313 5947" in emerg_sop[0]
    assert any("disconnect wall power" in step.lower() for step in emerg_sop)

    # 3. Routine MEDIUM gym fault (display/locker/AC/lighting) -> 24h SLA, no tag-out
    med_policy = execute_tool(
        ctx,
        "get_xmum_building_and_sla_policy",
        {"block": "B1", "severity": "MEDIUM", "category": "GYM_SPORTS"},
    )
    assert med_policy["sla_minutes"] == 1440
    assert med_policy["domain_policy"]["safety_tagout_required"] is False
    assert any("Gymnasium" in step for step in med_policy["field_sop_checklist"])

    # 4. OMD technician routing for B1 Gym selects Encik Amir covering B1
    tech = execute_tool(
        ctx,
        "find_available_technician",
        {"department": "OMD", "specialty": "GYM_SPORTS", "block": "B1"},
    )
    assert tech["recommended"]["tech_id"] == "TECH-OMD-G1"
    assert tech["recommended"]["covers_block"] is True

    created = execute_tool(
        ctx,
        "create_or_merge_ticket",
        {
            "action": "create",
            "title": "Frayed pulley cable on B1 Gym cable machine",
            "description": "Steel cable on B1 Gymnasium pulldown machine is frayed and unsafe.",
            "block": "B1",
            "floor": "L2",
            "room": "B1-GYM-01",
            "category": "GYM_SPORTS",
            "department": "OMD",
            "severity": "HIGH",
            "assigned_tech_id": tech["recommended"]["tech_id"],
        },
    )
    assert created["action"] == "created"
    saved = db.get_ticket(created["ticket_id"])
    assert saved is not None
    assert saved["category"] == "GYM_SPORTS"
    assert saved["department"] == "OMD"


def test_multilingual_lift_gym_detection_and_seed_integrity(tmp_path: Path) -> None:
    """EN/ZH/BM lift & gym reports auto-detect accurately while all 19 blocks and 12 seeded tickets stay intact."""
    _, client = _make_db_and_client(tmp_path)

    assert detect_language_hint("宿舍LY6电梯又坏了，门关不上", "auto") == "zh"
    assert detect_language_hint("Lif di blok LY6 rosak dan ada pelajar terperangkap di dalam", "auto") == "ms"
    assert detect_language_hint("Alatan gim di gimnasium B1 rosak dan tidak selamat", "auto") == "ms"
    assert detect_language_hint("Treadmill belt snapped in Block B1 Gymnasium", "auto") == "en"

    buildings = client.get("/api/buildings").json()
    assert len(buildings) == 19
    by_code = {b["code"]: b for b in buildings}
    assert "Gymnasium" in by_code["B1"]["name"]
    assert "Sports Complex" in by_code["B1"]["notes"]
    assert "Lifts" in by_code["LY6"]["notes"]
    assert "Lifts" in by_code["D3"]["notes"]

    tickets = client.get("/api/tickets").json()
    assert len(tickets) == 12
    expected_ids = {f"CF-2026-{i:04d}" for i in range(1, 13)}
    assert {t["id"] for t in tickets} == expected_ids


def test_lift_gym_qr_endpoints_and_ui_assets_integrity(tmp_path: Path) -> None:
    """New LY6-LIFT-A and B1-GYM-01 QR endpoints return valid SVGs and index.html exposes 8 category tiles + QR picks."""
    _, client = _make_db_and_client(tmp_path)

    for qs in (
        "block=LY6&floor=L1&room=LY6-LIFT-A&role=student",
        "block=B1&floor=L2&room=B1-GYM-01&role=student",
    ):
        r = client.get(f"/api/qr?{qs}")
        assert r.status_code == 200
        assert r.headers["content-type"].startswith("image/svg+xml")
        root = ET.fromstring(r.text)
        assert root.tag.endswith("svg")

    html = client.get("/").text
    assert 'data-cat="LIFT_ELEVATOR"' in html
    assert 'data-cat="GYM_SPORTS"' in html
    assert html.count("data-cat=") == 8
    assert "md:grid-cols-4" in html
    assert "LY6|L1|LY6-LIFT-A|student" in html
    assert "B1|L2|B1-GYM-01|student" in html
