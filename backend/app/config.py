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
    SEVERITY_CONFIDENCE_HITL_THRESHOLD: float = 0.60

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
