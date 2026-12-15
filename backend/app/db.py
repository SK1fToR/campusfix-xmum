"""SQLite operational database and idempotent XMUM seed data (100% Public + Synthetic)."""

from __future__ import annotations

import json
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Iterator

from backend.app.config import XMUM_DEPARTMENTS, settings

MYT = timezone(timedelta(hours=8))


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


def iso_utc(dt: datetime) -> str:
    return dt.astimezone(timezone.utc).replace(microsecond=0).isoformat()


def parse_iso(ts: str) -> datetime:
    dt = datetime.fromisoformat(ts)
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def format_myt(ts: str | None) -> str | None:
    """Format an ISO-8601 timestamp into Malaysia Time (UTC+8), e.g. '14 Dec 2026, 17:45 MYT'."""
    if not ts:
        return None
    try:
        dt = parse_iso(ts).astimezone(MYT)
    except Exception:
        return ts
    return f"{dt.day} {dt.strftime('%b %Y, %H:%M')} MYT"


def compute_stage_index(status: str | None) -> int:
    """Map ticket status to student-facing 4-stage tracker index (1..4), or -1 for REJECTED."""
    st = (status or "").upper()
    if st == "REJECTED":
        return -1
    if st in ("RESOLVED", "MERGED"):
        return 4
    if st in ("DISPATCHED", "ESCALATED"):
        return 3
    if st == "PENDING_SUPERVISOR_APPROVAL":
        return 2
    return 1


def compute_stage_label(status: str | None) -> str:
    """Map ticket status to a clear human-readable tracker stage label."""
    st = (status or "").upper()
    if st == "REJECTED":
        return "Closed / Rejected"
    if st == "RESOLVED":
        return "Resolved"
    if st == "MERGED":
        return "Merged into Parent Ticket"
    if st == "ESCALATED":
        return "Escalated (SLA)"
    if st == "DISPATCHED":
        return "Technician Dispatched"
    if st == "PENDING_SUPERVISOR_APPROVAL":
        return "Pending Supervisor Review"
    return "Reported & Logged"


def translate_event_to_timeline(
    event: dict[str, Any],
    tech_lookup: dict[str, str] | None = None,
) -> dict[str, str]:
    """Translate a raw ticket_events row into a clean human-readable timeline item (zero raw JSON)."""
    actor = str(event.get("actor", "SYSTEM")).upper()
    etype = str(event.get("event_type", "UPDATE")).upper()
    payload = event.get("payload")
    if isinstance(payload, str):
        try:
            payload = json.loads(payload)
        except Exception:
            payload = {}
    if not isinstance(payload, dict):
        payload = {}

    tech_map = tech_lookup or {}

    def dept_label(code: str | None) -> str:
        if not code:
            return "XMUM Operations"
        info = XMUM_DEPARTMENTS.get(code.upper())
        return info["name"] if info else code.upper()

    def tech_label(tid: str | None) -> str | None:
        if not tid:
            return None
        return tech_map.get(tid, tid)

    if etype == "SEEDED_TICKET":
        sev = str(payload.get("severity", "STANDARD")).upper()
        st = str(payload.get("status", "OPEN")).replace("_", " ").title()
        dept = dept_label(payload.get("department"))
        label = "Incident Logged"
        summary = f"Logged as {sev} priority under {dept} (current state: {st})."
    elif etype == "TICKET_CREATED":
        sev = str(payload.get("severity", "STANDARD")).upper()
        dept = dept_label(payload.get("department"))
        tname = tech_label(payload.get("assigned_tech_id"))
        prev = bool(payload.get("preventive_flag"))
        label = "Ticket Created & Triaged"
        parts = [f"Triaged as {sev} priority and routed to {dept}."]
        if tname:
            parts.append(f"Assigned to {tname}.")
        if prev:
            parts.append("Flagged for preventive block-wide inspection.")
        summary = " ".join(parts)
    elif etype == "DUPLICATE_MERGED":
        cnt = payload.get("new_reporter_count", 2)
        lang = str(payload.get("merged_language", "")).upper()
        lang_note = f" ({lang})" if lang else ""
        label = "Duplicate Report Merged"
        summary = f"Additional campus report{lang_note} verified as the same incident and merged (now {cnt} reporters)."
    elif etype == "HITL_ESCALATION_REQUESTED":
        reason = str(payload.get("reason") or "Safety or routing confidence threshold triggered.").strip()
        label = "Supervisor Safety Review (HITL)"
        summary = f"Held for human supervisor verification: {reason}"
    elif etype == "SUPERVISOR_APPROVE_DISPATCH":
        dept = dept_label(payload.get("department"))
        tname = tech_label(payload.get("assigned_tech_id"))
        note = str(payload.get("note") or "").strip()
        label = "Supervisor Approved Dispatch"
        base = f"Dispatch approved for {dept}" + (f" — {tname}" if tname else "")
        summary = f"{base}. {note}".strip() if note else f"{base}."
    elif etype == "SUPERVISOR_REASSIGN":
        dept = dept_label(payload.get("department"))
        tname = tech_label(payload.get("assigned_tech_id"))
        note = str(payload.get("note") or "").strip()
        label = "Supervisor Reassigned Ticket"
        base = f"Reassigned to {dept}" + (f" ({tname})" if tname else "")
        summary = f"{base}. {note}".strip() if note else f"{base}."
    elif etype == "SUPERVISOR_MARK_CONTAINED":
        note = str(payload.get("note") or "").strip()
        label = "Hazard Contained & Resolved"
        summary = note or "Supervisor confirmed hazard containment and closed the incident."
    elif etype == "SUPERVISOR_RESOLVE":
        note = str(payload.get("note") or "").strip()
        label = "Marked Resolved"
        summary = note or "Supervisor verified repair completion and resolved the ticket."
    elif etype == "SUPERVISOR_REJECT":
        note = str(payload.get("note") or "").strip()
        label = "Ticket Closed / Rejected"
        summary = note or "Supervisor closed this ticket as invalid or superseded."
    elif etype == "UPVOTED_ME_TOO":
        cnt = payload.get("reporter_count", 2)
        label = "Additional Reporter Confirmed (+1 Me Too)"
        summary = f"Another campus reporter confirmed this ongoing issue anonymously (now {cnt} reporters)."
    elif etype == "SLA_BREACH_ESCALATED":
        overdue = payload.get("overdue_minutes")
        label = "Proactive SLA Watchdog Escalation"
        if overdue is not None:
            summary = f"Automatically escalated by SLA Watchdog after exceeding target response window by {overdue} min."
        else:
            summary = "Automatically escalated by SLA Watchdog after exceeding target response window."
    else:
        label = etype.replace("_", " ").title()
        note = str(payload.get("note") or payload.get("reason") or "").strip()
        summary = note or f"Status updated by {actor.title()}."

    return {
        "actor": actor,
        "label": label,
        "summary": summary,
        "timestamp_myt": format_myt(event.get("created_at")) or "",
    }


class Database:
    """Thread-safe lightweight SQLite manager for CampusFix."""

    def __init__(self, db_path: Path | str | None = None) -> None:
        self.db_path = Path(db_path) if db_path else settings.DB_PATH
        self.db_path.parent.mkdir(parents=True, exist_ok=True)

    @contextmanager
    def connect(self) -> Iterator[sqlite3.Connection]:
        conn = sqlite3.connect(str(self.db_path), timeout=15.0)
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA foreign_keys = ON;")
        conn.execute("PRAGMA journal_mode = WAL;")
        try:
            yield conn
            conn.commit()
        except Exception:
            conn.rollback()
            raise
        finally:
            conn.close()

    def init_and_seed(self, force_reset: bool = False) -> None:
        """Create schema if missing and idempotently seed authentic XMUM data."""
        with self.connect() as conn:
            if force_reset:
                for table in (
                    "usage_ledger",
                    "agent_traces",
                    "ticket_events",
                    "tickets",
                    "technicians",
                    "buildings",
                ):
                    conn.execute(f"DROP TABLE IF EXISTS {table};")

            conn.executescript(
                """
                CREATE TABLE IF NOT EXISTS buildings (
                    code TEXT PRIMARY KEY,
                    name TEXT NOT NULL,
                    zone_type TEXT NOT NULL,
                    floors INTEGER NOT NULL,
                    default_department TEXT NOT NULL,
                    notes TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS technicians (
                    id TEXT PRIMARY KEY,
                    name TEXT NOT NULL,
                    department TEXT NOT NULL,
                    specialty TEXT NOT NULL,
                    shift_start INTEGER NOT NULL,
                    shift_end INTEGER NOT NULL,
                    active_tickets INTEGER NOT NULL DEFAULT 0,
                    status TEXT NOT NULL DEFAULT 'AVAILABLE',
                    primary_zones TEXT NOT NULL DEFAULT '[]'
                );

                CREATE TABLE IF NOT EXISTS tickets (
                    id TEXT PRIMARY KEY,
                    title TEXT NOT NULL,
                    description TEXT NOT NULL,
                    language TEXT NOT NULL DEFAULT 'en',
                    block TEXT NOT NULL,
                    floor TEXT NOT NULL DEFAULT 'L1',
                    room TEXT NOT NULL DEFAULT 'Common Area',
                    category TEXT NOT NULL,
                    department TEXT NOT NULL,
                    severity TEXT NOT NULL,
                    severity_score INTEGER NOT NULL,
                    status TEXT NOT NULL,
                    assigned_tech_id TEXT NULL,
                    duplicate_of_id TEXT NULL,
                    reporter_count INTEGER NOT NULL DEFAULT 1,
                    preventive_flag INTEGER NOT NULL DEFAULT 0,
                    safety_probability REAL NOT NULL DEFAULT 0.0,
                    routing_confidence REAL NOT NULL DEFAULT 1.0,
                    safety_instructions TEXT NULL,
                    student_response TEXT NULL,
                    embedding_json TEXT NULL,
                    sla_due_at TEXT NOT NULL,
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL,
                    estimated_cost_rm REAL NOT NULL DEFAULT 0.0,
                    total_tokens INTEGER NOT NULL DEFAULT 0,
                    FOREIGN KEY (block) REFERENCES buildings(code),
                    FOREIGN KEY (assigned_tech_id) REFERENCES technicians(id)
                );

                CREATE TABLE IF NOT EXISTS ticket_events (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    ticket_id TEXT NOT NULL,
                    actor TEXT NOT NULL,
                    event_type TEXT NOT NULL,
                    payload_json TEXT NOT NULL,
                    created_at TEXT NOT NULL,
                    FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE
                );

                CREATE TABLE IF NOT EXISTS agent_traces (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    ticket_id TEXT NULL,
                    session_id TEXT NOT NULL,
                    step_index INTEGER NOT NULL,
                    step_type TEXT NOT NULL,
                    content_json TEXT NOT NULL,
                    created_at TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS usage_ledger (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    session_id TEXT NOT NULL,
                    model TEXT NOT NULL,
                    input_tokens INTEGER NOT NULL DEFAULT 0,
                    cached_tokens INTEGER NOT NULL DEFAULT 0,
                    output_tokens INTEGER NOT NULL DEFAULT 0,
                    cost_usd REAL NOT NULL DEFAULT 0.0,
                    cost_rm REAL NOT NULL DEFAULT 0.0,
                    created_at TEXT NOT NULL
                );

                CREATE INDEX IF NOT EXISTS idx_tickets_block_status
                    ON tickets(block, status);
                CREATE INDEX IF NOT EXISTS idx_tickets_block_cat_created
                    ON tickets(block, category, created_at);
                """
            )

            existing = conn.execute("SELECT COUNT(*) AS cnt FROM buildings;").fetchone()["cnt"]
            if existing == 0:
                self._seed_data(conn)
            else:
                self._sync_reference_metadata(conn)

    def _sync_reference_metadata(self, conn: sqlite3.Connection) -> None:
        """Idempotently refresh enriched XMUM building notes & lift/gym tech zones without altering tickets."""
        conn.execute(
            """
            UPDATE buildings
            SET name = ?, notes = ?
            WHERE code = 'B1';
            """,
            (
                "Block B1 (Activity Centre, Gymnasium & OMD Hub)",
                "OMD Office (G13), Medical Clinic (G11), IT Office (G09), SAO/Accommodation/ISAO (#107), ECA (#103), Gymnasium & Sports Complex (Cardio, Weights, Lockers, Indoor Courts)",
            ),
        )
        conn.execute(
            """
            UPDATE buildings
            SET notes = 'On-campus Twin-Sharing Student Hostel (Hostel Lifts A & B)'
            WHERE code IN ('D1', 'D2', 'D3', 'D4', 'D5');
            """
        )
        conn.execute(
            """
            UPDATE buildings
            SET notes = 'On-campus Residential Block (LY Series · Hostel Lifts)'
            WHERE code IN ('LY2', 'LY4', 'LY5', 'LY6', 'LY7', 'LY8', 'LY9');
            """
        )
        conn.execute(
            """
            UPDATE technicians
            SET primary_zones = ?
            WHERE id = 'TECH-OMD-E2';
            """,
            (json.dumps(["A1", "A2", "A3", "A4", "A5", "LY2", "LY4", "LY5", "LY6", "LY7", "LY8", "LY9"]),),
        )
        conn.execute(
            """
            UPDATE technicians
            SET name = 'Encik Amir (OMD General, Furniture & Gym)'
            WHERE id = 'TECH-OMD-G1';
            """
        )

    def _load_seed_embeddings(self) -> dict[str, list[float]]:
        path = settings.SEED_EMBEDDINGS_PATH
        if path.exists():
            try:
                data = json.loads(path.read_text(encoding="utf-8"))
                if isinstance(data, dict):
                    return data
            except Exception:
                return {}
        return {}

    def _seed_data(self, conn: sqlite3.Connection) -> None:
        now = utc_now()
        seed_vectors = self._load_seed_embeddings()

        # 1. Authentic Public XMUM Campus Buildings
        buildings = [
            ("A1", "Academic Block A1", "ACADEMIC", 5, "OMD", "Lecture Halls, Tutorial Rooms & Labs"),
            ("A2", "Academic Block A2", "ACADEMIC", 5, "OMD", "Lecture Halls, Tutorial Rooms & Science Labs"),
            ("A3", "Block A3 (Library & Admin Tower)", "ACADEMIC_ADMIN", 7, "OMD", "Library & IT (L1-3), Academic Affairs / IEC / Finance (L7), ZUS Coffee (G)"),
            ("A4", "Academic Block A4", "ACADEMIC", 5, "OMD", "Engineering & Computing Labs, Lecture Rooms"),
            ("A5", "Academic Block A5", "ACADEMIC", 5, "OMD", "Lecture Halls & Tutorial Rooms"),
            ("B1", "Block B1 (Activity Centre, Gymnasium & OMD Hub)", "ADMIN_SERVICES", 3, "OMD", "OMD Office (G13), Medical Clinic (G11), IT Office (G09), SAO/Accommodation/ISAO (#107), ECA (#103), Gymnasium & Sports Complex (Cardio, Weights, Lockers, Indoor Courts)"),
            ("D1", "Hostel Block D1", "HOSTEL", 7, "OMD", "On-campus Twin-Sharing Student Hostel (Hostel Lifts A & B)"),
            ("D2", "Hostel Block D2", "HOSTEL", 7, "OMD", "On-campus Twin-Sharing Student Hostel (Hostel Lifts A & B)"),
            ("D3", "Hostel Block D3", "HOSTEL", 7, "OMD", "On-campus Twin-Sharing Student Hostel (Hostel Lifts A & B)"),
            ("D4", "Hostel Block D4", "HOSTEL", 7, "OMD", "On-campus Twin-Sharing Student Hostel (Hostel Lifts A & B)"),
            ("D5", "Hostel Block D5", "HOSTEL", 7, "OMD", "On-campus Twin-Sharing Student Hostel (Hostel Lifts A & B)"),
            ("D6", "Block D6 / LY3 Canteen", "DINING", 2, "OMD", "Campus Dining Hall & Food Court"),
            ("LY2", "Hostel Block LY2", "HOSTEL", 7, "OMD", "On-campus Residential Block (LY Series · Hostel Lifts)"),
            ("LY4", "Hostel Block LY4", "HOSTEL", 7, "OMD", "On-campus Residential Block (LY Series · Hostel Lifts)"),
            ("LY5", "Hostel Block LY5", "HOSTEL", 7, "OMD", "On-campus Residential Block (LY Series · Hostel Lifts)"),
            ("LY6", "Hostel Block LY6", "HOSTEL", 7, "OMD", "On-campus Residential Block (LY Series · Hostel Lifts)"),
            ("LY7", "Hostel Block LY7", "HOSTEL", 7, "OMD", "On-campus Residential Block (LY Series · Hostel Lifts)"),
            ("LY8", "Hostel Block LY8", "HOSTEL", 7, "OMD", "On-campus Residential Block (LY Series · Hostel Lifts)"),
            ("LY9", "Hostel Block LY9", "HOSTEL", 7, "OMD", "On-campus Residential Block (LY Series · Hostel Lifts)"),
        ]
        conn.executemany(
            "INSERT INTO buildings (code, name, zone_type, floors, default_department, notes) VALUES (?, ?, ?, ?, ?, ?);",
            buildings,
        )

        # 2. Synthetic Campus Technicians & Duty Officers (Zero-PNC)
        technicians = [
            ("TECH-OMD-E1", "Encik Hafiz (OMD Electrical)", "OMD", "ELECTRICAL", 0, 24, 1, "AVAILABLE", json.dumps(["D1", "D2", "D3", "D4", "D5", "B1"])),
            ("TECH-OMD-E2", "Mr. Lim (OMD Electrical & Lifts)", "OMD", "ELECTRICAL", 8, 20, 2, "AVAILABLE", json.dumps(["A1", "A2", "A3", "A4", "A5", "LY2", "LY4", "LY5", "LY6", "LY7", "LY8", "LY9"])),
            ("TECH-OMD-H1", "Encik Faizal (OMD HVAC & Aircon)", "OMD", "HVAC", 8, 22, 1, "AVAILABLE", json.dumps(["D1", "D2", "D3", "D4", "D5", "D6"])),
            ("TECH-OMD-P1", "Mr. Ravi (OMD Plumbing & Civil)", "OMD", "PLUMBING", 0, 24, 1, "AVAILABLE", json.dumps(["D1", "D2", "D3", "D4", "D5", "LY2", "LY4", "LY5", "LY6", "LY7", "LY8", "LY9"])),
            ("TECH-OMD-G1", "Encik Amir (OMD General, Furniture & Gym)", "OMD", "GENERAL", 8, 18, 0, "AVAILABLE", json.dumps(["A1", "A2", "A3", "A4", "A5", "B1", "D6"])),
            ("TECH-AO-01", "Ms. Nurul (Hostel Warden Ops)", "ACCOMMODATION", "HOSTEL_ACCESS", 0, 24, 1, "AVAILABLE", json.dumps(["D1", "D2", "D3", "D4", "D5", "LY2", "LY4", "LY5", "LY6", "LY7", "LY8", "LY9"])),
            ("TECH-IT-01", "Mr. Tan (IT Network & AV)", "IT_OFFICE", "IT_NETWORK", 8, 21, 1, "AVAILABLE", json.dumps(["A1", "A2", "A3", "A4", "A5", "B1"])),
            ("TECH-SEC-01", "Sgt. Azman (Campus Security Duty)", "SECURITY", "SAFETY", 0, 24, 0, "AVAILABLE", json.dumps(["A1", "A2", "A3", "A4", "A5", "B1", "D1", "D2", "D3", "D4", "D5", "D6", "LY2", "LY4", "LY5", "LY6", "LY7", "LY8", "LY9"])),
        ]
        conn.executemany(
            """
            INSERT INTO technicians (id, name, department, specialty, shift_start, shift_end, active_tickets, status, primary_zones)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);
            """,
            technicians,
        )

        # 3. 12 Realistic Synthetic Tickets (engineered for Dedup, Recurring Faults, & Watchdog demos)
        def mk_ticket(
            tid: str,
            title: str,
            desc: str,
            lang: str,
            block: str,
            floor: str,
            room: str,
            cat: str,
            dept: str,
            sev: str,
            sev_score: int,
            status: str,
            tech_id: str | None,
            hours_ago: float,
            sla_hours: float,
            reporters: int = 1,
            prev_flag: int = 0,
            safety_prob: float = 0.08,
            conf: float = 0.94,
        ) -> tuple[Any, ...]:
            created = now - timedelta(hours=hours_ago)
            due = created + timedelta(hours=sla_hours)
            emb = seed_vectors.get(tid)
            return (
                tid, title, desc, lang, block, floor, room, cat, dept, sev, sev_score,
                status, tech_id, None, reporters, prev_flag, safety_prob, conf,
                None, None, json.dumps(emb) if emb else None,
                iso_utc(due), iso_utc(created), iso_utc(created), 0.0058, 1450,
            )

        seed_tickets = [
            # ACTIVE OPEN TICKET FOR FLOW 2 (Cross-Language Duplicate Merge Demo!)
            mk_ticket(
                "CF-2026-0001",
                "Water pipe leaking along Block D2 Level 3 corridor",
                "Overhead water pipe near the Block D2 Level 3 pantry and lift lobby is dripping continuously onto the tiled corridor floor, making it slippery.",
                "en", "D2", "L3", "Level 3 Corridor", "PLUMBING", "OMD", "HIGH", 3,
                "DISPATCHED", "TECH-OMD-P1", hours_ago=1.5, sla_hours=4.0, reporters=2, safety_prob=0.42,
            ),
            # 3 RECENT BLOCK D3 HVAC FAULTS (Triggers Preventive Maintenance Alert!)
            mk_ticket(
                "CF-2026-0002",
                "Air conditioner compressor leaking condensation in D3-402",
                "Split-unit air conditioner in hostel room D3-402 stopped cooling and drips water down the wall.",
                "en", "D3", "L4", "D3-402", "HVAC", "OMD", "HIGH", 3,
                "RESOLVED", "TECH-OMD-H1", hours_ago=240.0, sla_hours=4.0, safety_prob=0.15,
            ),
            mk_ticket(
                "CF-2026-0003",
                "D3-408 aircon blowing warm air with loud rattling noise",
                "Hostel room aircon in D3-408 has been blowing warm air since last night and making compressor rattling sounds.",
                "en", "D3", "L4", "D3-408", "HVAC", "OMD", "MEDIUM", 2,
                "RESOLVED", "TECH-OMD-H1", hours_ago=144.0, sla_hours=24.0, safety_prob=0.10,
            ),
            mk_ticket(
                "CF-2026-0004",
                "Block D3 Level 5 aircon condensation overflow",
                "Air conditioning unit in D3-505 is leaking water onto the study desk and failing to cool.",
                "en", "D3", "L5", "D3-505", "HVAC", "OMD", "HIGH", 3,
                "DISPATCHED", "TECH-OMD-H1", hours_ago=2.5, sla_hours=4.0, prev_flag=1, safety_prob=0.22,
            ),
            # NEAR-SLA TICKET FOR FLOW 4 (SLA Watchdog +4h Simulation!)
            mk_ticket(
                "CF-2026-0005",
                "Classroom projector HDMI signal dropping in A4-205",
                "Lecture hall projector in A4-205 flickers and disconnects every few minutes during tutorials.",
                "en", "A4", "L2", "A4-205", "IT_NETWORK", "IT_OFFICE", "HIGH", 3,
                "DISPATCHED", "TECH-IT-01", hours_ago=3.0, sla_hours=4.0, safety_prob=0.05,
            ),
            # OTHER REALISTIC CAMPUS TICKETS ACROSS XMUM BLOCKS
            mk_ticket(
                "CF-2026-0006",
                "Hostel access card reader unresponsive at LY4 entrance",
                "Side entrance RFID access card reader at Block LY4 intermittently fails to unlock the door.",
                "en", "LY4", "L1", "Main Entrance", "HOSTEL_ACCESS", "ACCOMMODATION", "HIGH", 3,
                "DISPATCHED", "TECH-AO-01", hours_ago=2.0, sla_hours=4.0, safety_prob=0.35,
            ),
            mk_ticket(
                "CF-2026-0007",
                "Flickering ceiling LED tube in A3 Library Level 2 study zone",
                "Overhead LED light above study table row C on A3 Level 2 flickers constantly.",
                "en", "A3", "L2", "Library Study Zone C", "ELECTRICAL", "OMD", "LOW", 1,
                "DISPATCHED", "TECH-OMD-E2", hours_ago=5.0, sla_hours=48.0, safety_prob=0.06,
            ),
            mk_ticket(
                "CF-2026-0008",
                "Wi-Fi access point offline in A2 Computer Lab 302",
                "XMUM campus Wi-Fi drops completely in A2-302 lab; wired Ethernet ports still work.",
                "en", "A2", "L3", "A2-302", "IT_NETWORK", "IT_OFFICE", "MEDIUM", 2,
                "RESOLVED", "TECH-IT-01", hours_ago=48.0, sla_hours=24.0, safety_prob=0.03,
            ),
            mk_ticket(
                "CF-2026-0009",
                "Broken wooden study chair hinge in A1-104",
                "Two folding tablet chairs in row 4 of tutorial room A1-104 have loose screws and wobbly hinges.",
                "en", "A1", "L1", "A1-104", "FURNITURE", "OMD", "LOW", 1,
                "OPEN", None, hours_ago=6.0, sla_hours=48.0, safety_prob=0.09,
            ),
            mk_ticket(
                "CF-2026-0010",
                "Canteen washbasin tap stuck open at D6 Level 1",
                "One hand-washing basin tap at Block D6 canteen cannot shut off completely and wastes water.",
                "en", "D6", "L1", "Canteen Washbasin", "PLUMBING", "OMD", "MEDIUM", 2,
                "RESOLVED", "TECH-OMD-P1", hours_ago=72.0, sla_hours=24.0, safety_prob=0.07,
            ),
            mk_ticket(
                "CF-2026-0011",
                "Lift B button panel dim in Hostel D5",
                "Level 5 floor indicator LED inside Hostel D5 Lift B is dim; lift operates normally.",
                "en", "D5", "L5", "Lift B", "ELECTRICAL", "OMD", "LOW", 1,
                "DISPATCHED", "TECH-OMD-E1", hours_ago=10.0, sla_hours=48.0, safety_prob=0.12,
            ),
            mk_ticket(
                "CF-2026-0012",
                "B1 corridor glass door closer slamming loudly",
                "Hydraulic door closer near Block B1 Level 1 corridor closes too fast and slams.",
                "en", "B1", "L1", "B1-107 Corridor", "STRUCTURAL", "OMD", "MEDIUM", 2,
                "RESOLVED", "TECH-OMD-G1", hours_ago=96.0, sla_hours=24.0, safety_prob=0.18,
            ),
        ]

        conn.executemany(
            """
            INSERT INTO tickets (
                id, title, description, language, block, floor, room, category, department,
                severity, severity_score, status, assigned_tech_id, duplicate_of_id,
                reporter_count, preventive_flag, safety_probability, routing_confidence,
                safety_instructions, student_response, embedding_json, sla_due_at,
                created_at, updated_at, estimated_cost_rm, total_tokens
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
            """,
            seed_tickets,
        )

        # Initial seed audit events
        for row in seed_tickets:
            tid = row[0]
            created_at = row[22]
            conn.execute(
                """
                INSERT INTO ticket_events (ticket_id, actor, event_type, payload_json, created_at)
                VALUES (?, ?, ?, ?, ?);
                """,
                (
                    tid,
                    "AGENT",
                    "SEEDED_TICKET",
                    json.dumps({"status": row[11], "department": row[8], "severity": row[9]}),
                    created_at,
                ),
            )

    def next_ticket_id(self, conn: sqlite3.Connection) -> str:
        row = conn.execute("SELECT COUNT(*) AS cnt FROM tickets;").fetchone()
        seq = int(row["cnt"]) + 1
        while True:
            candidate = f"CF-2026-{seq:04d}"
            exists = conn.execute(
                "SELECT 1 FROM tickets WHERE id = ?;", (candidate,)
            ).fetchone()
            if not exists:
                return candidate
            seq += 1

    def _load_tech_lookup(self, conn: sqlite3.Connection) -> dict[str, str]:
        rows = conn.execute("SELECT id, name FROM technicians;").fetchall()
        return {str(r["id"]): str(r["name"]) for r in rows}

    def get_ticket(self, ticket_id: str) -> dict[str, Any] | None:
        clean_id = (ticket_id or "").strip()
        if not clean_id:
            return None
        with self.connect() as conn:
            row = conn.execute(
                """
                SELECT t.*, tech.name AS assigned_tech_name
                FROM tickets t
                LEFT JOIN technicians tech ON t.assigned_tech_id = tech.id
                WHERE UPPER(t.id) = UPPER(?);
                """,
                (clean_id,),
            ).fetchone()
            if not row:
                return None
            ticket = dict(row)
            canonical_id = str(ticket["id"])
            ticket.pop("embedding_json", None)
            ticket["created_at_myt"] = format_myt(ticket.get("created_at"))
            ticket["sla_due_at_myt"] = format_myt(ticket.get("sla_due_at"))
            ticket["updated_at_myt"] = format_myt(ticket.get("updated_at"))
            ticket["stage_index"] = compute_stage_index(ticket.get("status"))
            ticket["stage_label"] = compute_stage_label(ticket.get("status"))

            tech_lookup = self._load_tech_lookup(conn)
            events = conn.execute(
                "SELECT id, actor, event_type, payload_json, created_at FROM ticket_events WHERE ticket_id = ? ORDER BY id ASC;",
                (canonical_id,),
            ).fetchall()
            parsed_events = [
                {
                    "id": e["id"],
                    "actor": e["actor"],
                    "event_type": e["event_type"],
                    "payload": json.loads(e["payload_json"]),
                    "created_at": e["created_at"],
                    "created_at_myt": format_myt(e["created_at"]),
                }
                for e in events
            ]
            ticket["events"] = parsed_events
            ticket["timeline"] = [
                translate_event_to_timeline(e, tech_lookup) for e in parsed_events
            ]

            traces = conn.execute(
                "SELECT step_index, step_type, content_json, created_at FROM agent_traces WHERE ticket_id = ? ORDER BY step_index ASC;",
                (canonical_id,),
            ).fetchall()
            ticket["traces"] = [
                {
                    "step_index": t["step_index"],
                    "step_type": t["step_type"],
                    "content": json.loads(t["content_json"]),
                    "created_at": t["created_at"],
                }
                for t in traces
            ]
            return ticket

    def list_tickets(
        self,
        status: str | None = None,
        block: str | None = None,
        department: str | None = None,
    ) -> list[dict[str, Any]]:
        query = """
            SELECT t.*, tech.name AS assigned_tech_name
            FROM tickets t
            LEFT JOIN technicians tech ON t.assigned_tech_id = tech.id
            WHERE 1=1
        """
        params: list[Any] = []
        if status:
            query += " AND t.status = ?"
            params.append(status)
        if block:
            query += " AND t.block = ?"
            params.append(block.upper())
        if department:
            query += " AND t.department = ?"
            params.append(department.upper())
        query += " ORDER BY t.created_at DESC;"

        with self.connect() as conn:
            rows = conn.execute(query, params).fetchall()
            tech_lookup = self._load_tech_lookup(conn)
            all_events = conn.execute(
                "SELECT ticket_id, actor, event_type, payload_json, created_at FROM ticket_events ORDER BY id ASC;"
            ).fetchall()
            events_by_tid: dict[str, list[dict[str, Any]]] = {}
            for e in all_events:
                tid = str(e["ticket_id"])
                events_by_tid.setdefault(tid, []).append(
                    {
                        "actor": e["actor"],
                        "event_type": e["event_type"],
                        "payload": json.loads(e["payload_json"]),
                        "created_at": e["created_at"],
                    }
                )

            results = []
            for r in rows:
                d = dict(r)
                d.pop("embedding_json", None)
                d["created_at_myt"] = format_myt(d.get("created_at"))
                d["sla_due_at_myt"] = format_myt(d.get("sla_due_at"))
                d["updated_at_myt"] = format_myt(d.get("updated_at"))
                d["stage_index"] = compute_stage_index(d.get("status"))
                d["stage_label"] = compute_stage_label(d.get("status"))
                d["timeline"] = [
                    translate_event_to_timeline(e, tech_lookup)
                    for e in events_by_tid.get(str(d["id"]), [])
                ]
                results.append(d)
            return results

    def save_trace_step(
        self,
        session_id: str,
        step_index: int,
        step_type: str,
        content: dict[str, Any],
        ticket_id: str | None = None,
    ) -> None:
        with self.connect() as conn:
            conn.execute(
                """
                INSERT INTO agent_traces (ticket_id, session_id, step_index, step_type, content_json, created_at)
                VALUES (?, ?, ?, ?, ?, ?);
                """,
                (
                    ticket_id,
                    session_id,
                    step_index,
                    step_type,
                    json.dumps(content, ensure_ascii=False),
                    iso_utc(utc_now()),
                ),
            )

    def link_session_traces_to_ticket(self, session_id: str, ticket_id: str) -> None:
        with self.connect() as conn:
            conn.execute(
                "UPDATE agent_traces SET ticket_id = ? WHERE session_id = ? AND ticket_id IS NULL;",
                (ticket_id, session_id),
            )

    def record_usage(
        self,
        session_id: str,
        model: str,
        input_tokens: int,
        cached_tokens: int,
        output_tokens: int,
        cost_usd: float,
        cost_rm: float,
    ) -> None:
        with self.connect() as conn:
            conn.execute(
                """
                INSERT INTO usage_ledger (session_id, model, input_tokens, cached_tokens, output_tokens, cost_usd, cost_rm, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?);
                """,
                (
                    session_id,
                    model,
                    input_tokens,
                    cached_tokens,
                    output_tokens,
                    cost_usd,
                    cost_rm,
                    iso_utc(utc_now()),
                ),
            )

    def get_today_spend_rm(self) -> float:
        day_prefix = utc_now().strftime("%Y-%m-%d")
        with self.connect() as conn:
            row = conn.execute(
                "SELECT COALESCE(SUM(cost_rm), 0.0) AS total FROM usage_ledger WHERE created_at LIKE ?;",
                (f"{day_prefix}%",),
            ).fetchone()
            return float(row["total"])


db = Database()
