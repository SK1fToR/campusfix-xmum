# CampusFix — Frozen Architecture & API Contract

> **Single Source of Truth** for Backend (`backend/`), Frontend (`backend/static/`), and Evals (`eval/`). Any schema change must be updated here first.

---

## 1. XMUM Public Operational Reference (Zero-PNC)

### Campus Blocks & Zones
| Block Code | Zone Type | Description | Default Primary Office |
|---|---|---|---|
| `A1`, `A2`, `A4`, `A5` | `ACADEMIC` | Lecture Halls, Tutorial Rooms, Computer & Science Labs | `OMD` (or `IT_OFFICE` for AV/Wi-Fi/PC) |
| `A3` | `ACADEMIC_ADMIN` | Library (L1–3), IT Office (L1–3), ZUS/Recruitment (G), Academic Affairs/IEC/Finance (L7) | `OMD` / `IT_OFFICE` |
| `B1` | `ADMIN_SERVICES` | OMD (G13), IT Office (G09), Medical Clinic (G11), Student Affairs/Accommodation/ISAO (#107), ECA (#103), Mini Market (B03) | `OMD` |
| `D1`, `D2`, `D3`, `D4`, `D5` | `HOSTEL` | Student Residential Blocks (Twin Sharing with en-suite bathrooms) | `OMD` / `ACCOMMODATION` |
| `D6` | `DINING` | Dining Hall / Canteen (D6 / LY3 Level 1) | `OMD` |
| `LY2`, `LY4`, `LY5`, `LY6`, `LY7`, `LY8`, `LY9` | `HOSTEL` | Student Residential Blocks (LY Series) | `OMD` / `ACCOMMODATION` |

### Official Public Contacts & SLA Policy
- **OMD 24-Hour Maintenance Hotline:** `+60 17-313 5947` | Email: `xmum.omd@xmu.edu.my` | Office: Block B1-G13
- **Student Accommodation Office:** `studentaccommodation@xmu.edu.my` | Office: Block B1-107 | Assistant Warden Hotlines: `+60 13-517 6801` / `+60 13-917 6801`
- **IT Office:** `it@xmu.edu.my` | Block B1-G09 / A3
- **Campus Security / Emergency Containment:** Routed immediately with OMD 24h Hotline & Campus Security escalation.

| Severity | Numeric Level | Target SLA | HITL Policy |
|---|---|---|---|
| `EMERGENCY` | 4 | **15 minutes** | Mandatory `PENDING_SUPERVISOR_APPROVAL` + Immediate Student Safety Card |
| `HIGH` | 3 | **4 hours** | Auto-dispatch if confidence ≥ 0.75 & safety < 0.65; else HITL |
| `MEDIUM` | 2 | **24 hours** | Auto-dispatch if confidence ≥ 0.75 |
| `LOW` | 1 | **48 hours** | Auto-dispatch if confidence ≥ 0.75 |

### Calibrated Guardrail Thresholds (`gemini-decision-1`)
- `is_valid_facility_report.noul < 0.50` → **Blocked at Stage 1** (Spam / Unrelated Photo / Prompt Injection guardrail; zero `gemini-4-hydrogen` tokens spent).
- `is_safety_emergency.noul >= 0.65` → **Mandatory HITL Safety Escalation**.
- `department.confidence < 0.75` OR `severity_level.confidence < 0.55` → **Uncertainty HITL Review**.

---

## 2. SQLite Database Schema (`backend/data/campusfix.db`)

1. **`buildings`**: `code TEXT PK`, `name TEXT`, `zone_type TEXT`, `floors INT`, `default_department TEXT`, `notes TEXT`
2. **`technicians`**: `id TEXT PK`, `name TEXT`, `department TEXT`, `specialty TEXT`, `shift_start INT`, `shift_end INT`, `active_tickets INT`, `status TEXT` (`AVAILABLE` | `BUSY` | `OFF_SHIFT`), `primary_zones TEXT` (JSON list)
3. **`tickets`**:
   - `id TEXT PK` (e.g. `CF-2026-0001`)
   - `title TEXT`, `description TEXT`, `language TEXT` (`en` | `zh` | `ms`)
   - `block TEXT`, `floor TEXT`, `room TEXT`
   - `category TEXT` (`ELECTRICAL` | `PLUMBING` | `HVAC` | `IT_NETWORK` | `HOSTEL_ACCESS` | `CIVIL` | `LIFT_ELEVATOR` | `GYM_SPORTS` | `SAFETY` | `GENERAL`)
   - `department TEXT` (`OMD` | `ACCOMMODATION` | `IT_OFFICE` | `SECURITY`)
   - `severity TEXT` (`LOW` | `MEDIUM` | `HIGH` | `EMERGENCY`), `severity_score INT` (1–4)
   - `status TEXT` (`OPEN` | `DISPATCHED` | `PENDING_SUPERVISOR_APPROVAL` | `ESCALATED` | `RESOLVED` | `MERGED` | `REJECTED`)
   - `assigned_tech_id TEXT NULL`, `duplicate_of_id TEXT NULL`, `reporter_count INT DEFAULT 1`
   - `preventive_flag INT DEFAULT 0`, `safety_probability REAL`, `routing_confidence REAL`
   - `safety_instructions TEXT NULL`, `student_response TEXT NULL`
   - `embedding_json TEXT NULL` (768-float JSON array from `gemini-embedding-2`)
   - `sla_due_at TEXT` (ISO-8601 UTC), `created_at TEXT`, `updated_at TEXT`
   - `estimated_cost_rm REAL DEFAULT 0.0`, `total_tokens INT DEFAULT 0`
4. **`ticket_events`**: `id INTEGER PK`, `ticket_id TEXT`, `actor TEXT` (`STUDENT` | `AGENT` | `SUPERVISOR` | `WATCHDOG`), `event_type TEXT`, `payload_json TEXT`, `created_at TEXT`
5. **`agent_traces`**: `id INTEGER PK`, `ticket_id TEXT NULL`, `session_id TEXT`, `step_index INT`, `step_type TEXT`, `content_json TEXT`, `created_at TEXT`
6. **`usage_ledger`**: `id INTEGER PK`, `session_id TEXT`, `model TEXT`, `input_tokens INT`, `cached_tokens INT`, `output_tokens INT`, `cost_usd REAL`, `cost_rm REAL`, `created_at TEXT`

---

## 3. Deterministic Tool Signatures (`backend/app/tools.py`)

> **Important:** `search_similar_tickets` NEVER accepts a vector from the LLM. The backend injects the current request's 768-dim `gemini-embedding-2` vector internally via `ToolContext`.

1. `search_similar_tickets(block: str, floor: str | None = None, category: str | None = None, window_hours: int = 72) -> dict`
   - Returns `{candidates: [{ticket_id, title, description, block, floor, room, category, status, reporter_count, similarity}], search_mode: "vector" | "lexical_fallback"}`. Threshold `>= 0.58` for candidate recall; top-3 returned for agent semantic verification.
2. `get_xmum_building_and_sla_policy(block: str, severity: str) -> dict`
   - Returns building metadata, SLA minutes/hours, SLA due timestamp, official office contact, and emergency hotline if `HIGH`/`EMERGENCY`.
3. `find_available_technician(department: str, specialty: str, block: str) -> dict`
   - Returns optimal available technician sorted by `(specialty_match DESC, zone_match DESC, active_tickets ASC)` plus alternatives.
4. `detect_recurring_fault_pattern(block: str, category: str, lookback_days: int = 30) -> dict`
   - Counts matching faults in `block` + `category` within `lookback_days`. Flags `preventive_alert: true` when `count >= 3`.
5. `create_or_merge_ticket(action: Literal["create", "merge"], title: str, description: str, block: str, room: str, floor: str, category: str, department: str, severity: Literal["LOW", "MEDIUM", "HIGH", "EMERGENCY"], language: str = "en", assigned_tech_id: str | None = None, duplicate_of_id: str | None = None, preventive_flag: bool = False) -> dict`
   - Creates a new ticket (or merges into `duplicate_of_id`, incrementing `reporter_count`), updates technician `active_tickets`, stores embedding vector, and logs `ticket_events`.
6. `request_supervisor_escalation(ticket_id: str, reason: str, immediate_safety_instructions: str) -> dict`
   - Updates ticket status to `PENDING_SUPERVISOR_APPROVAL`, attaches `safety_instructions` (including OMD 24h hotline `+60 17-313 5947`), and logs HITL pause event.

---

## 4. FastAPI REST & SSE Endpoints (`backend/app/main.py`)

### `GET /health`
Returns `{status: "ok", db_tickets: int, models: {...}, mode: "live" | "demo_fallback"}`.

### `POST /api/reports/stream` (`multipart/form-data`)
- **Fields:** `block: str`, `room: str`, `floor: str (optional)`, `description: str`, `language: str (auto/en/zh/ms)`, `image: UploadFile (optional)`, `preset_id: str (optional)`
- **Response:** `text/event-stream` emitting newline-delimited SSE JSON payloads (`data: {...}\n\n`):
  - `{"type": "stage", "stage": "media_guard" | "calibrated_triage" | "embedding" | "agent_loop" | "complete", "message": "..."}`
  - `{"type": "privacy_check", "exif_stripped": bool, "pnc_redacted": bool, "image_dimensions": "WxH"}`
  - `{"type": "decision_scores", "is_valid": float, "is_safety_emergency": float, "department": str, "department_confidence": float, "severity_level": int, "severity_confidence": float, "hitl_required": bool, "hitl_reasons": [str]}`
  - `{"type": "guardrail_blocked", "reason": str, "student_message": str}` *(if invalid/spam/injection)*
  - `{"type": "thought", "turn": int, "text": str}`
  - `{"type": "tool_call", "turn": int, "name": str, "arguments": dict}`
  - `{"type": "tool_result", "turn": int, "name": str, "result": dict}`
  - `{"type": "hitl_pause", "ticket_id": str, "reason": str, "safety_instructions": str}`
  - `{"type": "usage_cost", "total_tokens": int, "cached_tokens": int, "cost_usd": float, "cost_rm": float, "latency_ms": int}`
  - `{"type": "final_result", "ticket": dict, "student_message": str, "merged": bool, "hitl_required": bool}`
  - `{"type": "error", "message": str}`

### `GET /api/tickets` & `GET /api/tickets/{ticket_id}` & `GET /api/tickets/{ticket_id}/track`
Returns filtered ticket list (`status`, `block`, `department`), single ticket with `events` and `agent_traces`, or public anonymous tracking payload (including `stage_index`, `stage_label`, `sla_due_at`, and `sla_due_at_myt`; for `REJECTED` tickets, `stage_index == -1` and `stage_label == "Closed / Rejected"`).

### `POST /api/tickets/{ticket_id}/upvote`
- Anonymous Zero-PNC **"Me Too (+1)"** pre-submit duplicate boost on active tickets.
- Atomically increments `reporter_count`, logs `STUDENT` / `UPVOTED_ME_TOO` event, and returns `{ticket_id, reporter_count, status}` (`404` if missing, `409` if `RESOLVED`/`REJECTED`/`MERGED`).

### `POST /api/tickets/{ticket_id}/decision`
- **Body:** `{"action": "APPROVE_DISPATCH" | "REASSIGN" | "MARK_CONTAINED" | "REJECT", "department": str | None, "assigned_tech_id": str | None, "note": str}`
- Updates ticket status, increments/adjusts technician load, appends `SUPERVISOR` audit event, returns updated ticket.

### `GET /api/watchdog/summary` & `POST /api/watchdog/run`
- `GET /api/watchdog/summary`: Strictly read-only (`SELECT`-only, zero DB writes) scan returning `{overdue_tickets: [...], preventive_alerts: [...], scanned_count: int}` for passive Staff Portal refreshes.
- `POST /api/watchdog/run`: Body `{"simulate_hours_forward": int = 0}` (e.g., `4` for live demo!). Scans all non-resolved tickets for SLA breaches relative to `now + simulate_hours_forward`, auto-escalates breached tickets, and returns `{escalated_tickets: [...], preventive_alerts: [...], scanned_count: int}`.

### `GET /api/analytics` & `GET /api/technicians`
- `GET /api/analytics`: Returns live dashboard KPIs (active count, pending HITL count, duplicates merged, safety hazards caught, active preventive alerts, measured `avg_cost_rm_per_ticket`, `live_session_spend_rm`, and 19-block campus status heatmap).
- `GET /api/technicians`: Returns the 8 synthetic XMUM operational crew members with shift windows, specialties, primary zones, status, and live `active_tickets` load counters.

### `GET /api/eval/summary`
Read-only endpoint serving reproducible benchmark JSON outputs from `eval/results_summary.json` (`ablation`) and `eval/multimodal_results.json` (`multimodal`) to power the live `Proof` (`Verified Benchmarks`) UI tab.

### `GET /api/demo/presets` & `POST /api/demo/reset`
Returns the 8 pre-staged demo scenarios (with open-licensed Wikimedia defect photos) and cleanly resets SQLite to the initial seeded XMUM state for repeatable demos.
