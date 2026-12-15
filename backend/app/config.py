"""Central configuration, XMUM operational rules, and safety thresholds."""

from __future__ import annotations

import os
from pathlib import Path
from dotenv import load_dotenv

# Resolve project root: .../XMUM Hackcaton
PROJECT_ROOT = Path(__file__).resolve().parents[2]
load_dotenv(PROJECT_ROOT / ".env")


class Settings:
    """Application settings loaded from environment with safe defaults."""

    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "").strip()

    # Verified 2026 Google GenAI models (google-genai >= 3.5.0)
    AGENT_MODEL: str = os.getenv("CAMPUSFIX_AGENT_MODEL", "gemini-3.5-flash-lite")
    DECISION_MODEL: str = os.getenv("CAMPUSFIX_DECISION_MODEL", "gemini-decision-1")
    EMBEDDING_MODEL: str = os.getenv("CAMPUSFIX_EMBEDDING_MODEL", "gemini-embedding-2")
    EMBEDDING_DIM: int = 768

    # Agentic safety & reliability guardrails
    MAX_AGENT_TURNS: int = int(os.getenv("CAMPUSFIX_MAX_AGENT_TURNS", "6"))
    RATE_LIMIT_PER_MIN: int = int(os.getenv("CAMPUSFIX_RATE_LIMIT_PER_MIN", "12"))
    DAILY_BUDGET_RM: float = float(os.getenv("CAMPUSFIX_DAILY_BUDGET_RM", "15.0"))
    USD_TO_MYR_RATE: float = float(os.getenv("USD_TO_MYR_RATE", "4.45"))

    # Calibrated thresholds for gemini-decision-1 (always inside 0.01..0.99)
    VALIDITY_MIN_PROB: float = 0.50
    SAFETY_HITL_THRESHOLD: float = 0.65
    DEPT_CONFIDENCE_HITL_THRESHOLD: float = 0.75
    SEVERITY_CONFIDENCE_HITL_THRESHOLD: float = 0.55

    # Continuous Stage 4 SLA Watchdog background interval (seconds; 0 disables background loop)
    WATCHDOG_INTERVAL_SECONDS: int = int(os.getenv("CAMPUSFIX_WATCHDOG_INTERVAL_SECONDS", "300"))

    # Optional outbound webhook URL (OMD Slack/Discord/Teams/n8n/REST receiver) for live alerts
    WEBHOOK_URL: str = os.getenv("CAMPUSFIX_WEBHOOK_URL", "").strip()

    # Demo-friendly Staff RBAC token (production enforces XMUM CAS SSO OMD_SUPERVISOR role)
    OMD_STAFF_DEMO_TOKEN: str = (
        os.getenv("CAMPUSFIX_STAFF_TOKEN", "XMUM-OMD-DEMO-2026").strip()
        or "XMUM-OMD-DEMO-2026"
    )

    # Hybrid semantic deduplication candidate recall threshold
    DEDUP_CANDIDATE_MIN_SIM: float = 0.58
    DEDUP_TOP_K: int = 3
    RECURRING_FAULT_THRESHOLD: int = 3

    # Storage paths
    DB_PATH: Path = (
        Path(os.getenv("CAMPUSFIX_DB_PATH"))
        if os.getenv("CAMPUSFIX_DB_PATH")
        else PROJECT_ROOT / "backend" / "data" / "campusfix.db"
    )
    SEED_EMBEDDINGS_PATH: Path = (
        PROJECT_ROOT / "backend" / "app" / "seed_embeddings.json"
    )

    # Media preprocessing limits (Zero-PNC + Gemini Embedding 2 JPEG requirement)
    MAX_IMAGE_BYTES: int = 10 * 1024 * 1024  # 10 MB upload cap
    MAX_IMAGE_DIM: int = 1024
    JPEG_QUALITY: int = 85


settings = Settings()

# Official Public XMUM Operational Directory (Zero-PNC)
XMUM_DEPARTMENTS: dict[str, dict[str, str]] = {
    "OMD": {
        "name": "Operation & Maintenance Division (OMD)",
        "office": "Block B1-G13",
        "email": "xmum.omd@xmu.edu.my",
        "hotline": "+60 17-313 5947 (24h Maintenance Hotline)",
        "portal": "https://app.xmu.edu.my/Maintenance",
    },
    "ACCOMMODATION": {
        "name": "Student Accommodation Office (AO)",
        "office": "Block B1-107",
        "email": "studentaccommodation@xmu.edu.my",
        "hotline": "+60 13-517 6801 / +60 13-917 6801 (Assistant Warden)",
        "portal": "https://www.xmu.edu.my",
    },
    "IT_OFFICE": {
        "name": "IT Office & Campus Network Support",
        "office": "Block B1-G09 / Block A3 (Levels 1-3)",
        "email": "it@xmu.edu.my",
        "hotline": "AskA Portal (app.xmu.edu.my/aska)",
        "portal": "https://app.xmu.edu.my/aska",
    },
    "SECURITY": {
        "name": "XMUM Campus Security & Emergency Response",
        "office": "Main Guardhouse / Campus Patrol",
        "email": "xmum.omd@xmu.edu.my",
        "hotline": "+60 17-313 5947 (24h Emergency / OMD Dispatch)",
        "portal": "https://app.xmu.edu.my/Maintenance",
    },
}

# SLA Target Minutes by Severity
SLA_POLICY_MINUTES: dict[str, dict[str, object]] = {
    "EMERGENCY": {
        "level": 4,
        "sla_minutes": 15,
        "label": "15 minutes (Immediate Safety Containment)",
        "auto_hitl": True,
    },
    "HIGH": {
        "level": 3,
        "sla_minutes": 240,
        "label": "4 hours (Urgent Operational Disruption)",
        "auto_hitl": False,
    },
    "MEDIUM": {
        "level": 2,
        "sla_minutes": 1440,
        "label": "24 hours (Standard Functional Repair)",
        "auto_hitl": False,
    },
    "LOW": {
        "level": 1,
        "sla_minutes": 2880,
        "label": "48 hours (Routine / Cosmetic Maintenance)",
        "auto_hitl": False,
    },
}

# First-Class Supported Issue Categories (8 Student Quick-Select Domains)
PRIMARY_ISSUE_CATEGORIES: tuple[str, ...] = (
    "HVAC",
    "ELECTRICAL",
    "PLUMBING",
    "IT_NETWORK",
    "HOSTEL_ACCESS",
    "FURNITURE",
    "LIFT_ELEVATOR",
    "GYM_SPORTS",
)

# Domain-Specific Operational Policies & Safety Guidance (Lift/Elevator + Gym/Sports)
DOMAIN_OPERATIONAL_POLICIES: dict[str, dict[str, object]] = {
    "LIFT_ELEVATOR": {
        "label": "Lift / Elevator Systems",
        "owner_department": "OMD",
        "emergency_departments": ["OMD", "SECURITY"],
        "emergency_sla_minutes": 15,
        "out_of_service_sla_minutes": 240,
        "recurring_overhaul_threshold": 3,
        "recurring_lookback_days": 30,
        "emergency_triggers": [
            "Passenger trapped inside lift cabin",
            "Lift door closing on riders or faulty door safety sensor",
            "Sudden drop, abrupt jolt, or erratic cabin movement",
            "Smoke, sparks, or burning odor in lift cabin or shaft",
        ],
        "emergency_safety_guidance": (
            "Stay calm, press the lift emergency intercom/alarm button immediately, "
            "and call XMUM 24h OMD Hotline (+60 17-313 5947) / Campus Security. "
            "Do NOT attempt to pry lift doors open or climb out of the cabin."
        ),
        "out_of_service_guidance": (
            "Use the adjacent lift or staircase. OMD Mechanical & certified lift vendor "
            "have been dispatched under a 4-hour HIGH SLA, and 30-day recurring faults (>=3) "
            "automatically trigger a vendor overhaul alert."
        ),
    },
    "GYM_SPORTS": {
        "label": "Gymnasium & Sports Complex (Block B1)",
        "owner_department": "OMD",
        "hazard_sla_minutes": 240,
        "emergency_sla_minutes": 15,
        "routine_sla_minutes": 1440,
        "hazard_triggers": [
            "Broken steel cable or frayed pulley wire",
            "Sparking, smoking, or overheating motorized treadmill",
            "Loose or unstable heavy weight rack / barbell rack",
            "Shattered gym mirror or sharp broken metal frame",
        ],
        "hazard_safety_guidance": (
            "Do NOT use or test the damaged equipment. Clear the immediate area around "
            "the machine, warn nearby students, and wait for OMD Facilities safety lock-out/tag-out."
        ),
        "routine_triggers": [
            "Broken cardio display console or speed buttons",
            "Damaged gym locker latch or door",
            "Gym air-conditioning / ventilation or lighting fault",
        ],
    },
}

# Deterministic Field Technician SOP Safety Checklists (Category x Severity)
FIELD_SOP_CHECKLISTS: dict[str, dict[str, list[str]]] = {
    "ELECTRICAL": {
        "DEFAULT": [
            "Isolate local DB sub-circuit breaker & apply lock-out tag before inspection.",
            "Verify zero live voltage with calibrated tester & secure 2m dry perimeter.",
            "Inspect wall outlet termination, scorched insulation, and ELCB trip sensitivity.",
            "Restore power, load-test socket, and log closeout verification.",
        ],
    },
    "PLUMBING": {
        "DEFAULT": [
            "Place wet-floor caution signage and isolate branch water shutoff valve.",
            "Inspect ceiling/corridor pipe joints, riser valves, and pressure seals.",
            "Clear standing water near walkways/elevators to prevent slip hazard.",
            "Re-pressurize line for 5 minutes and confirm zero active drip.",
        ],
    },
    "HVAC": {
        "DEFAULT": [
            "Switch off FCU isolator and inspect condensate drain line & drip tray.",
            "Clean air filter mesh and verify chilled water / compressor delta-T.",
            "Check thermostat sensor reading and condensate pump float switch.",
            "Run cooling cycle test for 10 minutes and confirm dry floor below unit.",
        ],
    },
    "IT_NETWORK": {
        "DEFAULT": [
            "Verify HDMI/VGA matrix switcher, wall plate cable, and projector lamp status.",
            "Test classroom PoE uplink port and campus Wi-Fi AP signal telemetry.",
            "Run live projection & audio output check with test laptop.",
            "Confirm classroom readiness and update IT Office asset log.",
        ],
    },
    "HOSTEL_ACCESS": {
        "DEFAULT": [
            "Verify resident access authorization and test RFID reader battery/voltage.",
            "Inspect magnetic strike plate alignment and mechanical mortise latch.",
            "Re-sync room door controller and verify clean card unlock/relock cycle.",
            "Confirm door secures properly without jamming.",
        ],
    },
    "LIFT_ELEVATOR": {
        "EMERGENCY": [
            "IMMEDIATE RESCUE PROTOCOL: Establish two-way voice contact via lift intercom, instruct riders NOT to pry doors open, and summon OMD 24h (+60 17-313 5947) + Campus Security + DOSH-certified lift rescue vendor.",
            "Isolate lift traction power ONLY after verifying cabin landing zone and brake engagement per DOSH rescue procedure.",
            "Keep lift locked out of service with lobby barricades after evacuation until certified lift vendor clears brake/door-sensor fault.",
            "Log incident for 30-day recurring lift overhaul audit and mandatory supervisor safety sign-off.",
        ],
        "DEFAULT": [
            "Post 'Out of Service' barricades at affected lift lobby floors and record controller fault code.",
            "Inspect cabin landing alignment, infrared door safety edge sensors, and emergency intercom continuity.",
            "Dispatch DOSH-certified lift vendor with fault log and check 30-day recurring breakdown count (>=3 triggers overhaul escalation).",
            "Complete multi-floor load and door-reopen sensor cycle tests before returning lift to student service.",
        ],
    },
    "GYM_SPORTS": {
        "HIGH_HAZARD": [
            "IMMEDIATE SAFETY TAG-OUT: Attach physical 'DO NOT USE — UNSAFE EQUIPMENT' lock-out tag and clear a 2m safety perimeter around the machine.",
            "For sparking, smoking, or motorized cardio units (treadmills), disconnect wall power plug or isolate DB circuit breaker immediately.",
            "Inspect steel cables, pulley sheaves, weight-stack pins, or heavy rack anchor bolts for structural fatigue and secure loose parts.",
            "Keep equipment locked out until OMD Facilities / certified gym vendor replaces damaged components and passes load safety verification.",
        ],
        "DEFAULT": [
            "Inspect reported Block B1 Gymnasium / Sports Complex fixture (cardio console, locker, gym AC, or lighting) and cordon off if needed.",
            "Check electrical power supply, mounting fasteners, and controls for secondary wear or safety risks.",
            "Repair or log replacement part order with OMD Facilities and verify safe normal operation.",
            "Clear work area and record maintenance closeout note for OMD audit trail.",
        ],
    },
    "DEFAULT": {
        "DEFAULT": [
            "Establish safe working perimeter and inspect affected campus fixture.",
            "Verify structural/mechanical integrity and replace damaged hardware.",
            "Clear debris and test normal operation in the room/corridor.",
            "Record maintenance closeout note for OMD audit trail.",
        ],
    },
}

# Transparent Pricing Table (USD per 1M tokens) for live RM cost metering
MODEL_PRICING_USD_PER_1M: dict[str, dict[str, float]] = {
    "gemini-3.5-flash-lite": {
        "input": 0.10,
        "cached_input": 0.025,
        "output": 0.40,
    },
    "gemini-4-hydrogen": {
        "input": 0.30,
        "cached_input": 0.075,
        "output": 2.50,
    },
    "gemini-decision-1": {
        "input": 0.15,
        "cached_input": 0.0375,
        "output": 0.0,
    },
    "gemini-embedding-2": {
        "input": 0.15,
        "cached_input": 0.0,
        "output": 0.0,
    },
}
