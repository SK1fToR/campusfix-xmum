"""6 Deterministic Pydantic-Validated Operational Tools + Watchdog & HITL Engine.

CRITICAL DESIGN RULE:
`search_similar_tickets` NEVER asks the LLM to pass a 768-float embedding vector.
The backend injects `ToolContext.query_embedding` server-side from Stage 2 (`gemini-embedding-2`).
"""

from __future__ import annotations

import json
import math
import re
from dataclasses import dataclass, field
from datetime import timedelta
from typing import Any, Literal

import numpy as np
from pydantic import BaseModel, Field

from backend.app.config import (
    DOMAIN_OPERATIONAL_POLICIES,
    FIELD_SOP_CHECKLISTS,
    SLA_POLICY_MINUTES,
    XMUM_DEPARTMENTS,
    settings,
)
from backend.app.db import MYT, Database, iso_utc, parse_iso, utc_now

VALID_DEPARTMENTS = ("OMD", "ACCOMMODATION", "IT_OFFICE", "SECURITY")
VALID_SEVERITIES = ("LOW", "MEDIUM", "HIGH", "EMERGENCY")
VALID_CATEGORIES = (
    "ELECTRICAL",
    "PLUMBING",
    "HVAC",
    "IT_NETWORK",
    "HOSTEL_ACCESS",
    "STRUCTURAL",
    "FURNITURE",
    "LIFT_ELEVATOR",
    "GYM_SPORTS",
    "SAFETY",
    "GENERAL",
)


def get_field_sop_checklist(category: str | None, severity: str = "MEDIUM") -> list[str]:
    """Return deterministic Field Technician SOP safety checklist for category x severity."""
    cat = _normalize_category(category)
    sev = (severity or "MEDIUM").strip().upper()
    cat_map = FIELD_SOP_CHECKLISTS.get(cat, FIELD_SOP_CHECKLISTS["DEFAULT"])

    if cat == "LIFT_ELEVATOR":
        key = "EMERGENCY" if sev == "EMERGENCY" else "DEFAULT"
        return list(cat_map[key])

    if cat == "GYM_SPORTS":
        key = "HIGH_HAZARD" if sev in ("HIGH", "EMERGENCY") else "DEFAULT"
        steps = list(cat_map[key])
        if sev == "EMERGENCY":
            steps.insert(
                0,
                "Confirm immediate student/staff safety perimeter & notify 24h OMD (+60 17-313 5947) / Security Desk.",
            )
        return steps

    steps = list(cat_map.get("DEFAULT", FIELD_SOP_CHECKLISTS["DEFAULT"]["DEFAULT"]))
    if sev == "EMERGENCY" and cat != "ELECTRICAL":
        steps.insert(
            0,
            "Confirm immediate student/staff safety perimeter & notify 24h OMD / Security Desk.",
        )
    return steps


def get_domain_policy_guidance(category: str | None, severity: str = "MEDIUM") -> dict[str, Any]:
    """Return domain operational policy & safety guidance for specialized XMUM categories."""
    cat = _normalize_category(category)
    sev = (severity or "MEDIUM").strip().upper()
    policy = DOMAIN_OPERATIONAL_POLICIES.get(cat)
    result: dict[str, Any] = {
        "category": cat,
        "severity": sev,
        "field_sop_checklist": get_field_sop_checklist(cat, sev),
    }
    if not policy:
        return result

    result["policy_label"] = policy["label"]
    result["owner_department"] = policy["owner_department"]
    if cat == "LIFT_ELEVATOR":
        result["mandatory_hitl_for_entrapment"] = True
        result["recurring_overhaul_threshold"] = policy["recurring_overhaul_threshold"]
        result["safety_guidance"] = (
            policy["emergency_safety_guidance"]
            if sev == "EMERGENCY"
            else policy["out_of_service_guidance"]
        )
    elif cat == "GYM_SPORTS":
        result["safety_tagout_required"] = sev in ("HIGH", "EMERGENCY")
        result["safety_guidance"] = (
            policy["hazard_safety_guidance"]
            if sev in ("HIGH", "EMERGENCY")
            else "Route to OMD Facilities under 24-hour MEDIUM SLA for gymnasium/sports complex servicing."
        )
    return result


@dataclass
class ToolContext:
    """Server-side per-request context injected into deterministic tools."""

    database: Database
    session_id: str = "local-session"
    query_text: str = ""
    query_embedding: list[float] | None = None
    safety_probability: float = 0.0
    routing_confidence: float = 1.0
    created_or_merged_ticket_id: str | None = None
    merged_into_existing: bool = False
    hitl_requested: bool = False
    hitl_payload: dict[str, Any] = field(default_factory=dict)


# ---------------------------------------------------------------------------
# Pydantic Input Schemas (strict validation of LLM tool arguments)
# ---------------------------------------------------------------------------


class SearchSimilarTicketsArgs(BaseModel):
    block: str = Field(..., description="XMUM building block code, e.g. D2, D3, A4, B1, LY4.")
    floor: str | None = Field(default=None, description="Optional floor label, e.g. L3.")
    category: str | None = Field(default=None, description="Optional maintenance category.")
    window_hours: int = Field(default=72, ge=1, le=720)


class GetBuildingSlaArgs(BaseModel):
    block: str = Field(..., description="XMUM building block code.")
    severity: Literal["LOW", "MEDIUM", "HIGH", "EMERGENCY"]
    category: str | None = Field(
        default=None,
        description="Optional defect category (e.g. LIFT_ELEVATOR, GYM_SPORTS, ELECTRICAL) to include domain policy & Field SOP checklist.",
    )


class FindTechnicianArgs(BaseModel):
    department: Literal["OMD", "ACCOMMODATION", "IT_OFFICE", "SECURITY"]
    specialty: str = Field(
        ...,
        description="Defect specialty, e.g. ELECTRICAL, PLUMBING, HVAC, IT_NETWORK, HOSTEL_ACCESS, LIFT_ELEVATOR, GYM_SPORTS, SAFETY, GENERAL.",
    )
    block: str = Field(..., description="XMUM building block code.")
    current_hour_myt: int | None = Field(
        default=None,
        ge=0,
        le=23,
        description="Optional MYT hour (0-23) override for deterministic shift-window evaluation.",
    )


class DetectRecurringFaultArgs(BaseModel):
    block: str
    category: str
    lookback_days: int = Field(default=30, ge=1, le=365)


class CreateOrMergeTicketArgs(BaseModel):
    action: Literal["create", "merge"]
    title: str = Field(..., min_length=3, max_length=160)
    description: str = Field(..., min_length=3, max_length=2000)
    block: str
    room: str = Field(default="Common Area")
    floor: str = Field(default="L1")
    category: str = Field(default="GENERAL")
    department: Literal["OMD", "ACCOMMODATION", "IT_OFFICE", "SECURITY"]
    severity: Literal["LOW", "MEDIUM", "HIGH", "EMERGENCY"]
    language: str = Field(default="en")
    assigned_tech_id: str | None = None
    duplicate_of_id: str | None = None
    preventive_flag: bool = False


class RequestEscalationArgs(BaseModel):
    ticket_id: str
    reason: str = Field(..., min_length=5, max_length=600)
    immediate_safety_instructions: str = Field(..., min_length=5, max_length=1000)


# ---------------------------------------------------------------------------
# Helper utilities
# ---------------------------------------------------------------------------


def _cosine_similarity(vec_a: list[float], vec_b: list[float]) -> float:
    a = np.asarray(vec_a, dtype=np.float32)
    b = np.asarray(vec_b, dtype=np.float32)
    if a.shape != b.shape or a.size == 0:
        return 0.0
    denom = float(np.linalg.norm(a) * np.linalg.norm(b))
    if denom <= 1e-12:
        return 0.0
    return float(np.dot(a, b) / denom)


def _lexical_similarity(text_a: str, text_b: str) -> float:
    tokens_a = set(re.findall(r"[a-z0-9\u4e00-\u9fff]+", (text_a or "").lower()))
    tokens_b = set(re.findall(r"[a-z0-9\u4e00-\u9fff]+", (text_b or "").lower()))
    if not tokens_a or not tokens_b:
        return 0.0
    inter = len(tokens_a & tokens_b)
    union = len(tokens_a | tokens_b)
    return inter / math.sqrt(len(tokens_a) * len(tokens_b)) if union else 0.0


def _normalize_block(block: str, database: Database) -> str:
    code = (block or "B1").strip().upper()
    with database.connect() as conn:
        row = conn.execute("SELECT code FROM buildings WHERE code = ?;", (code,)).fetchone()
        if row:
            return str(row["code"])
    return "B1"


def _normalize_category(category: str | None) -> str:
    cat = (category or "GENERAL").strip().upper()
    return cat if cat in VALID_CATEGORIES else "GENERAL"


# ---------------------------------------------------------------------------
# The 6 Deterministic Tools
# ---------------------------------------------------------------------------


def search_similar_tickets(ctx: ToolContext, **kwargs: Any) -> dict[str, Any]:
    """Find top-3 open/active candidate tickets in the same XMUM block using server-side vector."""
    args = SearchSimilarTicketsArgs(**kwargs)
    block = _normalize_block(args.block, ctx.database)
    cutoff = utc_now() - timedelta(hours=args.window_hours)

    with ctx.database.connect() as conn:
        rows = conn.execute(
            """
            SELECT id, title, description, block, floor, room, category, department,
                   severity, status, reporter_count, embedding_json, created_at
            FROM tickets
            WHERE block = ?
              AND status IN ('OPEN', 'DISPATCHED', 'PENDING_SUPERVISOR_APPROVAL', 'ESCALATED')
              AND created_at >= ?
            ORDER BY created_at DESC;
            """,
            (block, iso_utc(cutoff)),
        ).fetchall()

    candidates: list[dict[str, Any]] = []
    used_vector = False

    for r in rows:
        sim: float = 0.0
        if ctx.query_embedding and r["embedding_json"]:
            try:
                stored_vec = json.loads(r["embedding_json"])
                sim = _cosine_similarity(ctx.query_embedding, stored_vec)
                used_vector = True
            except Exception:
                sim = 0.0
        else:
            # Deterministic lexical + structured fallback (when embeddings absent in unit tests)
            lex = _lexical_similarity(
                ctx.query_text or f"{args.block} {args.floor or ''} {args.category or ''}",
                f"{r['title']} {r['description']} {r['floor']} {r['category']}",
            )
            cat_boost = 0.25 if args.category and r["category"] == _normalize_category(args.category) else 0.0
            floor_boost = 0.20 if args.floor and str(r["floor"]).upper() == args.floor.strip().upper() else 0.0
            sim = min(0.99, lex + cat_boost + floor_boost)

        if sim >= settings.DEDUP_CANDIDATE_MIN_SIM:
            candidates.append(
                {
                    "ticket_id": r["id"],
                    "title": r["title"],
                    "description": r["description"],
                    "block": r["block"],
                    "floor": r["floor"],
                    "room": r["room"],
                    "category": r["category"],
                    "department": r["department"],
                    "severity": r["severity"],
                    "status": r["status"],
                    "reporter_count": r["reporter_count"],
                    "similarity": round(sim, 4),
                }
            )

    candidates.sort(key=lambda x: x["similarity"], reverse=True)
    top_candidates = candidates[: settings.DEDUP_TOP_K]

    return {
        "block": block,
        "search_mode": "vector" if used_vector else "lexical_fallback",
        "recall_threshold": settings.DEDUP_CANDIDATE_MIN_SIM,
        "candidate_count": len(top_candidates),
        "candidates": top_candidates,
        "guidance": (
            "Verify semantically whether any candidate is the exact same physical incident before calling create_or_merge_ticket(action='merge')."
            if top_candidates
            else "No open similar tickets found in this block within the lookback window."
        ),
    }


def get_xmum_building_and_sla_policy(ctx: ToolContext, **kwargs: Any) -> dict[str, Any]:
    """Retrieve official XMUM building metadata, SLA deadline, and public hotline contacts."""
    args = GetBuildingSlaArgs(**kwargs)
    block = _normalize_block(args.block, ctx.database)
    policy = SLA_POLICY_MINUTES[args.severity]
    sla_minutes = int(policy["sla_minutes"])
    due_dt = utc_now() + timedelta(minutes=sla_minutes)

    with ctx.database.connect() as conn:
        b = conn.execute("SELECT * FROM buildings WHERE code = ?;", (block,)).fetchone()

    building_info = dict(b) if b else {"code": block, "name": f"XMUM Block {block}", "zone_type": "CAMPUS"}
    dept_key = building_info.get("default_department", "OMD")
    hotlines = {
        "omd_24h_hotline": XMUM_DEPARTMENTS["OMD"]["hotline"],
        "accommodation_warden": XMUM_DEPARTMENTS["ACCOMMODATION"]["hotline"],
    }

    response: dict[str, Any] = {
        "building": building_info,
        "severity": args.severity,
        "severity_level": policy["level"],
        "sla_minutes": sla_minutes,
        "sla_label": policy["label"],
        "sla_due_at": iso_utc(due_dt),
        "mandatory_hitl": bool(policy["auto_hitl"]),
        "default_office": XMUM_DEPARTMENTS.get(dept_key, XMUM_DEPARTMENTS["OMD"]),
        "emergency_contacts": hotlines,
    }
    if args.category:
        domain_info = get_domain_policy_guidance(args.category, args.severity)
        response["category"] = domain_info["category"]
        response["field_sop_checklist"] = domain_info["field_sop_checklist"]
        if "safety_guidance" in domain_info:
            response["domain_policy"] = {
                k: v for k, v in domain_info.items() if k != "field_sop_checklist"
            }
    return response


def _is_on_shift(shift_start: int, shift_end: int, hour_myt: int) -> bool:
    """Return True if hour_myt (0..23) falls inside technician's [shift_start, shift_end) MYT window."""
    if shift_start == 0 and shift_end >= 24:
        return True
    if shift_start <= shift_end:
        return shift_start <= hour_myt < shift_end
    return hour_myt >= shift_start or hour_myt < shift_end


def find_available_technician(ctx: ToolContext, **kwargs: Any) -> dict[str, Any]:
    """Find best available shift technician ranked by specialty, active MYT shift window, campus zone, and lowest load."""
    args = FindTechnicianArgs(**kwargs)
    block = _normalize_block(args.block, ctx.database)
    specialty = _normalize_category(args.specialty)
    hour_myt = (
        int(args.current_hour_myt)
        if args.current_hour_myt is not None
        else utc_now().astimezone(MYT).hour
    )

    with ctx.database.connect() as conn:
        rows = conn.execute(
            "SELECT * FROM technicians WHERE department = ? AND status = 'AVAILABLE';",
            (args.department,),
        ).fetchall()
        if not rows:
            rows = conn.execute(
                "SELECT * FROM technicians WHERE status = 'AVAILABLE';"
            ).fetchall()

    ranked: list[tuple[tuple[int, int, int, int], dict[str, Any]]] = []
    for r in rows:
        zones = json.loads(r["primary_zones"]) if r["primary_zones"] else []
        tech_spec = str(r["specialty"]).upper()
        tech_name_low = str(r["name"]).lower()
        if specialty == "LIFT_ELEVATOR":
            if tech_spec == "LIFT_ELEVATOR" or "lift" in tech_name_low:
                spec_match = 2
            elif tech_spec == "ELECTRICAL":
                spec_match = 1
            else:
                spec_match = 0
        elif specialty == "GYM_SPORTS":
            if tech_spec == "GYM_SPORTS" or "gym" in tech_name_low:
                spec_match = 2
            elif tech_spec == "GENERAL":
                spec_match = 1
            else:
                spec_match = 0
        else:
            spec_match = 1 if tech_spec == specialty else 0
        shift_start = int(r["shift_start"])
        shift_end = int(r["shift_end"])
        on_shift = 1 if _is_on_shift(shift_start, shift_end, hour_myt) else 0
        zone_match = 1 if block in zones else 0
        load = int(r["active_tickets"])
        score_key = (-spec_match, -on_shift, -zone_match, load)
        ranked.append(
            (
                score_key,
                {
                    "tech_id": r["id"],
                    "name": r["name"],
                    "department": r["department"],
                    "specialty": r["specialty"],
                    "active_tickets": load,
                    "on_shift": bool(on_shift),
                    "shift_window": f"{shift_start:02d}:00-{shift_end:02d}:00 MYT",
                    "covers_block": bool(zone_match),
                    "exact_specialty_match": bool(spec_match),
                },
            )
        )

    ranked.sort(key=lambda item: item[0])
    ordered = [item[1] for item in ranked]

    return {
        "department": args.department,
        "requested_specialty": specialty,
        "block": block,
        "evaluated_hour_myt": hour_myt,
        "recommended": ordered[0] if ordered else None,
        "alternatives": ordered[1:3],
    }


def detect_recurring_fault_pattern(ctx: ToolContext, **kwargs: Any) -> dict[str, Any]:
    """Detect systemic building faults (>=3 matching tickets in same block & category within N days)."""
    args = DetectRecurringFaultArgs(**kwargs)
    block = _normalize_block(args.block, ctx.database)
    category = _normalize_category(args.category)
    cutoff = utc_now() - timedelta(days=args.lookback_days)

    with ctx.database.connect() as conn:
        rows = conn.execute(
            """
            SELECT id, title, room, status, created_at
            FROM tickets
            WHERE block = ? AND category = ? AND created_at >= ? AND status != 'MERGED'
            ORDER BY created_at DESC;
            """,
            (block, category, iso_utc(cutoff)),
        ).fetchall()

    count = len(rows)
    # Including the incoming incident if it's about to be created
    projected_count = count + 1
    alert = projected_count >= settings.RECURRING_FAULT_THRESHOLD

    if alert and category == "LIFT_ELEVATOR":
        recommendation = (
            f"PREVENTIVE LIFT OVERHAUL ALERT: {projected_count} LIFT_ELEVATOR faults in Block {block} "
            f"within {args.lookback_days} days. Escalate to OMD & certified lift vendor for full "
            f"traction/door-controller overhaul to eliminate chronic multi-day breakdowns."
        )
    elif alert:
        recommendation = (
            f"PREVENTIVE MAINTENANCE ALERT: {projected_count} {category} faults in Block {block} "
            f"within {args.lookback_days} days. Recommend block-wide inspection."
        )
    else:
        recommendation = "No systemic recurring fault pattern detected."

    return {
        "block": block,
        "category": category,
        "lookback_days": args.lookback_days,
        "historical_count": count,
        "projected_count_with_current": projected_count,
        "threshold": settings.RECURRING_FAULT_THRESHOLD,
        "preventive_alert": alert,
        "recent_ticket_ids": [r["id"] for r in rows[:5]],
        "recommendation": recommendation,
    }


def create_or_merge_ticket(ctx: ToolContext, **kwargs: Any) -> dict[str, Any]:
    """Create a new operational ticket or merge into a verified duplicate parent ticket."""
    args = CreateOrMergeTicketArgs(**kwargs)
    block = _normalize_block(args.block, ctx.database)
    category = _normalize_category(args.category)
    now = utc_now()
    now_iso = iso_utc(now)

    with ctx.database.connect() as conn:
        if args.action == "merge" and args.duplicate_of_id:
            parent = conn.execute(
                "SELECT * FROM tickets WHERE id = ?;", (args.duplicate_of_id,)
            ).fetchone()
            if parent:
                new_count = int(parent["reporter_count"]) + 1
                conn.execute(
                    """
                    UPDATE tickets
                    SET reporter_count = ?, updated_at = ?
                    WHERE id = ?;
                    """,
                    (new_count, now_iso, parent["id"]),
                )
                conn.execute(
                    """
                    INSERT INTO ticket_events (ticket_id, actor, event_type, payload_json, created_at)
                    VALUES (?, 'AGENT', 'DUPLICATE_MERGED', ?, ?);
                    """,
                    (
                        parent["id"],
                        json.dumps(
                            {
                                "merged_report_title": args.title,
                                "merged_language": args.language,
                                "new_reporter_count": new_count,
                            },
                            ensure_ascii=False,
                        ),
                        now_iso,
                    ),
                )
                ctx.created_or_merged_ticket_id = parent["id"]
                ctx.merged_into_existing = True
                return {
                    "action": "merged",
                    "ticket_id": parent["id"],
                    "status": parent["status"],
                    "department": parent["department"],
                    "assigned_tech_id": parent["assigned_tech_id"],
                    "reporter_count": new_count,
                    "sla_due_at": parent["sla_due_at"],
                }

        # Create a brand new ticket
        policy = SLA_POLICY_MINUTES[args.severity]
        sla_due = iso_utc(now + timedelta(minutes=int(policy["sla_minutes"])))
        ticket_id = ctx.database.next_ticket_id(conn)

        # Validate assigned_tech_id if provided
        valid_tech_id = None
        if args.assigned_tech_id:
            t_row = conn.execute(
                "SELECT id FROM technicians WHERE id = ?;", (args.assigned_tech_id,)
            ).fetchone()
            if t_row:
                valid_tech_id = t_row["id"]

        initial_status = (
            "PENDING_SUPERVISOR_APPROVAL"
            if args.severity == "EMERGENCY"
            else ("DISPATCHED" if valid_tech_id else "OPEN")
        )

        emb_json = json.dumps(ctx.query_embedding) if ctx.query_embedding else None

        conn.execute(
            """
            INSERT INTO tickets (
                id, title, description, language, block, floor, room, category, department,
                severity, severity_score, status, assigned_tech_id, duplicate_of_id,
                reporter_count, preventive_flag, safety_probability, routing_confidence,
                embedding_json, sla_due_at, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, 1, ?, ?, ?, ?, ?, ?, ?);
            """,
            (
                ticket_id,
                args.title,
                args.description,
                args.language,
                block,
                args.floor,
                args.room,
                category,
                args.department,
                args.severity,
                int(policy["level"]),
                initial_status,
                valid_tech_id,
                1 if args.preventive_flag else 0,
                round(ctx.safety_probability, 4),
                round(ctx.routing_confidence, 4),
                emb_json,
                sla_due,
                now_iso,
                now_iso,
            ),
        )

        if valid_tech_id and initial_status == "DISPATCHED":
            conn.execute(
                "UPDATE technicians SET active_tickets = active_tickets + 1 WHERE id = ?;",
                (valid_tech_id,),
            )

        conn.execute(
            """
            INSERT INTO ticket_events (ticket_id, actor, event_type, payload_json, created_at)
            VALUES (?, 'AGENT', 'TICKET_CREATED', ?, ?);
            """,
            (
                ticket_id,
                json.dumps(
                    {
                        "department": args.department,
                        "severity": args.severity,
                        "status": initial_status,
                        "assigned_tech_id": valid_tech_id,
                        "preventive_flag": args.preventive_flag,
                    }
                ),
                now_iso,
            ),
        )

        ctx.created_or_merged_ticket_id = ticket_id
        ctx.merged_into_existing = False
        return {
            "action": "created",
            "ticket_id": ticket_id,
            "status": initial_status,
            "department": args.department,
            "severity": args.severity,
            "assigned_tech_id": valid_tech_id,
            "preventive_flag": args.preventive_flag,
            "sla_due_at": sla_due,
        }


def request_supervisor_escalation(ctx: ToolContext, **kwargs: Any) -> dict[str, Any]:
    """Pause ticket in PENDING_SUPERVISOR_APPROVAL for Human-in-the-Loop oversight."""
    args = RequestEscalationArgs(**kwargs)
    now_iso = iso_utc(utc_now())
    hotline = XMUM_DEPARTMENTS["OMD"]["hotline"]
    instructions = args.immediate_safety_instructions.strip()
    if "313 5947" not in instructions:
        instructions = f"{instructions} | XMUM 24h Emergency/OMD Hotline: {hotline}"

    with ctx.database.connect() as conn:
        row = conn.execute(
            "SELECT id, status FROM tickets WHERE id = ?;", (args.ticket_id,)
        ).fetchone()
        if not row:
            return {"error": f"Ticket {args.ticket_id} not found."}

        conn.execute(
            """
            UPDATE tickets
            SET status = 'PENDING_SUPERVISOR_APPROVAL',
                safety_instructions = ?,
                updated_at = ?
            WHERE id = ?;
            """,
            (instructions, now_iso, args.ticket_id),
        )
        conn.execute(
            """
            INSERT INTO ticket_events (ticket_id, actor, event_type, payload_json, created_at)
            VALUES (?, 'AGENT', 'HITL_ESCALATION_REQUESTED', ?, ?);
            """,
            (
                args.ticket_id,
                json.dumps(
                    {
                        "reason": args.reason,
                        "safety_probability": round(ctx.safety_probability, 4),
                        "routing_confidence": round(ctx.routing_confidence, 4),
                        "safety_instructions": instructions,
                    },
                    ensure_ascii=False,
                ),
                now_iso,
            ),
        )

    ctx.hitl_requested = True
    ctx.hitl_payload = {
        "ticket_id": args.ticket_id,
        "reason": args.reason,
        "safety_instructions": instructions,
    }
    return {
        "escalated": True,
        "ticket_id": args.ticket_id,
        "status": "PENDING_SUPERVISOR_APPROVAL",
        "reason": args.reason,
        "safety_instructions": instructions,
    }


# ---------------------------------------------------------------------------
# Tool Registry & Gemini Interactions API Tool Declarations
# ---------------------------------------------------------------------------

TOOL_REGISTRY = {
    "search_similar_tickets": search_similar_tickets,
    "get_xmum_building_and_sla_policy": get_xmum_building_and_sla_policy,
    "find_available_technician": find_available_technician,
    "detect_recurring_fault_pattern": detect_recurring_fault_pattern,
    "create_or_merge_ticket": create_or_merge_ticket,
    "request_supervisor_escalation": request_supervisor_escalation,
}


def execute_tool(ctx: ToolContext, name: str, arguments: dict[str, Any]) -> dict[str, Any]:
    """Safely validate and dispatch a tool call by name."""
    fn = TOOL_REGISTRY.get(name)
    if not fn:
        return {"error": f"Unknown tool: {name}"}
    try:
        return fn(ctx, **(arguments or {}))
    except Exception as exc:
        return {"error": f"Tool {name} validation/execution failed: {exc}"}


GEMINI_TOOL_DECLARATIONS: list[dict[str, Any]] = [
    {
        "type": "function",
        "name": "search_similar_tickets",
        "description": "Search open tickets in the same XMUM building block using the server-side multimodal embedding vector to detect potential duplicates.",
        "parameters": {
            "type": "object",
            "properties": {
                "block": {"type": "string", "description": "XMUM building block code (e.g., D2, D3, A4, B1, LY4)."},
                "floor": {"type": "string", "description": "Optional floor label (e.g., L3)."},
                "category": {"type": "string", "description": "Optional defect category (ELECTRICAL, PLUMBING, HVAC, IT_NETWORK, HOSTEL_ACCESS, STRUCTURAL, FURNITURE, LIFT_ELEVATOR, GYM_SPORTS, SAFETY, GENERAL)."},
                "window_hours": {"type": "integer", "description": "Lookback window in hours (default 72)."},
            },
            "required": ["block"],
        },
    },
    {
        "type": "function",
        "name": "get_xmum_building_and_sla_policy",
        "description": "Retrieve official XMUM building metadata, target SLA deadline, default department office, emergency hotlines, and optional category-specific Field SOP & domain policy.",
        "parameters": {
            "type": "object",
            "properties": {
                "block": {"type": "string", "description": "XMUM building block code."},
                "severity": {"type": "string", "enum": ["LOW", "MEDIUM", "HIGH", "EMERGENCY"]},
                "category": {"type": "string", "description": "Optional defect category (e.g. LIFT_ELEVATOR, GYM_SPORTS, ELECTRICAL) to retrieve domain policy & Field SOP checklist."},
            },
            "required": ["block", "severity"],
        },
    },
    {
        "type": "function",
        "name": "find_available_technician",
        "description": "Find the best available shift technician ranked by specialty match, campus block coverage, and lowest active ticket load.",
        "parameters": {
            "type": "object",
            "properties": {
                "department": {"type": "string", "enum": ["OMD", "ACCOMMODATION", "IT_OFFICE", "SECURITY"]},
                "specialty": {"type": "string", "description": "Defect specialty (ELECTRICAL, PLUMBING, HVAC, IT_NETWORK, HOSTEL_ACCESS, LIFT_ELEVATOR, GYM_SPORTS, SAFETY, GENERAL)."},
                "block": {"type": "string", "description": "XMUM building block code."},
            },
            "required": ["department", "specialty", "block"],
        },
    },
    {
        "type": "function",
        "name": "detect_recurring_fault_pattern",
        "description": "Check whether the XMUM block has >=3 matching faults in the same category within recent days to flag preventive maintenance.",
        "parameters": {
            "type": "object",
            "properties": {
                "block": {"type": "string"},
                "category": {"type": "string"},
                "lookback_days": {"type": "integer", "description": "Lookback window in days (default 30)."},
            },
            "required": ["block", "category"],
        },
    },
    {
        "type": "function",
        "name": "create_or_merge_ticket",
        "description": "Create a new maintenance ticket in SQLite or merge into an existing verified duplicate ticket ID.",
        "parameters": {
            "type": "object",
            "properties": {
                "action": {"type": "string", "enum": ["create", "merge"]},
                "title": {"type": "string", "description": "Concise English operational title for OMD staff."},
                "description": {"type": "string", "description": "Normalized English summary of defect and visual evidence."},
                "block": {"type": "string"},
                "room": {"type": "string"},
                "floor": {"type": "string"},
                "category": {"type": "string", "enum": list(VALID_CATEGORIES)},
                "department": {"type": "string", "enum": list(VALID_DEPARTMENTS)},
                "severity": {"type": "string", "enum": list(VALID_SEVERITIES)},
                "language": {"type": "string", "description": "Detected student language code: en, zh, or ms."},
                "assigned_tech_id": {"type": "string", "description": "Recommended technician ID from find_available_technician."},
                "duplicate_of_id": {"type": "string", "description": "Required when action='merge': existing parent ticket ID."},
                "preventive_flag": {"type": "boolean", "description": "True if detect_recurring_fault_pattern returned preventive_alert=true."},
            },
            "required": ["action", "title", "description", "block", "room", "floor", "category", "department", "severity"],
        },
    },
    {
        "type": "function",
        "name": "request_supervisor_escalation",
        "description": "Pause a ticket at PENDING_SUPERVISOR_APPROVAL for Human-in-the-Loop review and attach immediate student safety instructions.",
        "parameters": {
            "type": "object",
            "properties": {
                "ticket_id": {"type": "string"},
                "reason": {"type": "string", "description": "Why supervisor approval is required (safety hazard or low routing confidence)."},
                "immediate_safety_instructions": {"type": "string", "description": "Clear safety actions for the student in their own language while waiting."},
            },
            "required": ["ticket_id", "reason", "immediate_safety_instructions"],
        },
    },
]


# ---------------------------------------------------------------------------
# Supervisor HITL Decision & Proactive SLA Watchdog
# ---------------------------------------------------------------------------


def apply_supervisor_decision(
    database: Database,
    ticket_id: str,
    action: Literal["APPROVE_DISPATCH", "REASSIGN", "MARK_CONTAINED", "RESOLVE", "REJECT"],
    department: str | None = None,
    assigned_tech_id: str | None = None,
    note: str = "",
) -> dict[str, Any]:
    """Apply a human supervisor's lifecycle decision and safely update technician workload."""
    now_iso = iso_utc(utc_now())

    with database.connect() as conn:
        row = conn.execute(
            "SELECT * FROM tickets WHERE UPPER(id) = UPPER(?);",
            ((ticket_id or "").strip(),),
        ).fetchone()
        if not row:
            raise ValueError(f"Ticket {ticket_id} not found.")

        canonical_id = str(row["id"])
        old_status = str(row["status"])
        old_tech = row["assigned_tech_id"]
        old_dept = str(row["department"])

        new_dept = (department or old_dept).upper()
        if new_dept not in VALID_DEPARTMENTS:
            new_dept = old_dept

        if assigned_tech_id:
            t_check = conn.execute(
                "SELECT id FROM technicians WHERE id = ?;", (assigned_tech_id,)
            ).fetchone()
            new_tech = t_check["id"] if t_check else old_tech
        elif action == "REASSIGN" and new_dept != old_dept:
            t_row = conn.execute(
                "SELECT id FROM technicians WHERE department = ? AND status = 'AVAILABLE' ORDER BY active_tickets ASC LIMIT 1;",
                (new_dept,),
            ).fetchone()
            new_tech = t_row["id"] if t_row else old_tech
        else:
            new_tech = old_tech

        if action in ("APPROVE_DISPATCH", "REASSIGN") and not new_tech:
            t_row = conn.execute(
                "SELECT id FROM technicians WHERE department = ? AND status = 'AVAILABLE' ORDER BY active_tickets ASC LIMIT 1;",
                (new_dept,),
            ).fetchone()
            new_tech = t_row["id"] if t_row else None

        status_map = {
            "APPROVE_DISPATCH": "DISPATCHED",
            "REASSIGN": "DISPATCHED",
            "MARK_CONTAINED": "RESOLVED",
            "RESOLVE": "RESOLVED",
            "REJECT": "REJECTED",
        }
        new_status = status_map[action]

        # Safely maintain technician active_tickets counters across full lifecycle transitions
        active_states = ("DISPATCHED", "ESCALATED")
        was_active = bool(old_tech and old_status in active_states)
        is_now_active = bool(new_tech and new_status in active_states)

        if was_active and not is_now_active:
            conn.execute(
                "UPDATE technicians SET active_tickets = MAX(0, active_tickets - 1) WHERE id = ?;",
                (old_tech,),
            )
        elif not was_active and is_now_active:
            conn.execute(
                "UPDATE technicians SET active_tickets = active_tickets + 1 WHERE id = ?;",
                (new_tech,),
            )
        elif was_active and is_now_active and old_tech != new_tech:
            conn.execute(
                "UPDATE technicians SET active_tickets = MAX(0, active_tickets - 1) WHERE id = ?;",
                (old_tech,),
            )
            conn.execute(
                "UPDATE technicians SET active_tickets = active_tickets + 1 WHERE id = ?;",
                (new_tech,),
            )

        conn.execute(
            """
            UPDATE tickets
            SET status = ?, department = ?, assigned_tech_id = ?, updated_at = ?
            WHERE id = ?;
            """,
            (new_status, new_dept, new_tech, now_iso, canonical_id),
        )
        conn.execute(
            """
            INSERT INTO ticket_events (ticket_id, actor, event_type, payload_json, created_at)
            VALUES (?, 'SUPERVISOR', ?, ?, ?);
            """,
            (
                canonical_id,
                f"SUPERVISOR_{action}",
                json.dumps(
                    {
                        "previous_status": old_status,
                        "new_status": new_status,
                        "department": new_dept,
                        "assigned_tech_id": new_tech,
                        "note": note,
                    },
                    ensure_ascii=False,
                ),
                now_iso,
            ),
        )

    return database.get_ticket(canonical_id) or {}


def run_sla_watchdog(database: Database, simulate_hours_forward: int = 0) -> dict[str, Any]:
    """Proactively scan active tickets for SLA breaches and recurring building fault clusters."""
    eval_time = utc_now() + timedelta(hours=max(0, simulate_hours_forward))
    now_iso = iso_utc(utc_now())
    escalated: list[dict[str, Any]] = []
    preventive_alerts: list[dict[str, Any]] = []

    with database.connect() as conn:
        active = conn.execute(
            """
            SELECT id, title, block, room, category, department, severity, status, sla_due_at
            FROM tickets
            WHERE status IN ('OPEN', 'DISPATCHED', 'PENDING_SUPERVISOR_APPROVAL');
            """
        ).fetchall()

        for r in active:
            due_dt = parse_iso(r["sla_due_at"])
            if eval_time > due_dt:
                overdue_mins = int((eval_time - due_dt).total_seconds() // 60)
                conn.execute(
                    "UPDATE tickets SET status = 'ESCALATED', updated_at = ? WHERE id = ?;",
                    (now_iso, r["id"]),
                )
                conn.execute(
                    """
                    INSERT INTO ticket_events (ticket_id, actor, event_type, payload_json, created_at)
                    VALUES (?, 'WATCHDOG', 'SLA_BREACH_ESCALATED', ?, ?);
                    """,
                    (
                        r["id"],
                        json.dumps(
                            {
                                "overdue_minutes": overdue_mins,
                                "simulated_hours_forward": simulate_hours_forward,
                                "previous_status": r["status"],
                            }
                        ),
                        now_iso,
                    ),
                )
                escalated.append(
                    {
                        "ticket_id": r["id"],
                        "title": r["title"],
                        "block": r["block"],
                        "department": r["department"],
                        "severity": r["severity"],
                        "overdue_minutes": overdue_mins,
                    }
                )

        # Scan recurring 30-day building fault clusters (>=3 faults)
        cutoff = iso_utc(utc_now() - timedelta(days=30))
        clusters = conn.execute(
            """
            SELECT block, category, COUNT(*) AS fault_count
            FROM tickets
            WHERE created_at >= ? AND status != 'MERGED'
            GROUP BY block, category
            HAVING COUNT(*) >= ?
            ORDER BY fault_count DESC;
            """,
            (cutoff, settings.RECURRING_FAULT_THRESHOLD),
        ).fetchall()

        for c in clusters:
            is_lift = str(c["category"]).upper() == "LIFT_ELEVATOR"
            rec_text = (
                f"Chronic LIFT_ELEVATOR breakdown cluster in Block {c['block']} "
                f"({c['fault_count']} incidents in 30 days) — escalate to OMD & certified lift vendor for overhaul."
                if is_lift
                else (
                    f"Systemic {c['category']} pattern in Block {c['block']} "
                    f"({c['fault_count']} incidents in 30 days) — schedule preventive audit."
                )
            )
            preventive_alerts.append(
                {
                    "block": c["block"],
                    "category": c["category"],
                    "fault_count_30d": c["fault_count"],
                    "recommendation": rec_text,
                }
            )

    return {
        "scanned_active_tickets": len(active),
        "simulated_hours_forward": simulate_hours_forward,
        "escalated_count": len(escalated),
        "escalated_tickets": escalated,
        "preventive_alerts": preventive_alerts,
    }
