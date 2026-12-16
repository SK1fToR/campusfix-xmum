---
title: CampusFix XMUM AI Agent
emoji: 🛠️
colorFrom: blue
colorTo: indigo
sdk: docker
app_port: 7860
pinned: false
---

# CampusFix — Autonomous Multimodal & Multilingual Campus Facilities, Maintenance & Safety Triage AI Agent

> **Live Prototype:** [https://campusfix-xmum.onrender.com/](https://campusfix-xmum.onrender.com/) · **Source Code:** [https://github.com/SK1fToR/campusfix-xmum](https://github.com/SK1fToR/campusfix-xmum)  
> **Author / Solo Entry:** Dinmukhammed Pernekhan (`AIT2409117`), Xiamen University Malaysia  
> Built for the **Xiamen University Malaysia (XMUM) AI Agent Innovation Competition 2026 (IEC)**.  
> **100% Zero-PNC Compliant** · **Full Transparent AI Model & Open-License Photo Disclosure** · **Single-Container FastAPI + SQLite + Modular Zero-Build UI**

---

## Overview

**CampusFix** upgrades static campus maintenance portals (`app.xmu.edu.my/Maintenance`) with a **5-stage calibrated multi-model AI agent** built for all **19 XMUM operational blocks** (`A1–A5`, `B1`, `D1–D6`, `LY2`, `LY4–LY9`) serving students, lecturers, and operations staff across **OMD (`B1-G13`)**, **Student Accommodation (`B1-107`)**, **IT Office (`B1-G09 / A3`)**, and **Campus Security**.

Reporters snap a photo (or scan an offline Room QR sticker) and write one sentence in **English, Simplified Mandarin (中文), or Bahasa Melayu (BM)**. Within ~3–4 seconds, CampusFix strips photo metadata, blocks prompt injections, detects safety hazards visually and textually, merges cross-language duplicates without false merges, checks 30-day recurring fault patterns, assigns the least-busy matching technician, and escalates hazards or low-confidence cases to a **Human-in-the-Loop (HITL) Supervisor Queue**.

### Minimal Clarity Operations UI — "Radiant Split Glass" (`backend/static/`)
- **Design System:** Zero-build HTML5 + Offline-Vendored Tailwind CSS + modular ES6 JS with **Warm Sand (`#F4EFEA`) / Ceramic White (`#FFFFFF`) / Radiant Tangerine (`#F96316`)** light mode and **Matte Obsidian (`#111114` / `#18181B`)** dark mode across a streamlined 5-tab top pill bar (`Report` · `Track` · `OMD` · `Inspector` · `Proof`).
- **Student & Lecturer Intake (`Report` & `Track`):** Full-viewport frosted split-glass stage with **8** single-label toggleable category chips (`4×2` grid — `Aircon`, `Electrical`, `Plumbing`, `Wi-Fi / AV`, `Door / RFID`, `Furniture`, `Lift`, `Gym`, driven directly by `N = 18` XMUM student feedback), collapsible **`Demos`** drawer (**8** one-click live presets incl. `LY6` Lift Breakdown & `B1` Gym Treadmill safety), drag-and-drop photo intake with verifiable **Stage 0 EXIF/Zero-PNC privacy receipts**, collapsible bottom **`Me too (+1)`** pre-submit duplicate radar, **5** offline **Room QR** quick-picks (incl. `LY6-LIFT-A` & `B1-GYM-01`), and a 38/62 split live **Track repair** view with a 4-stage SLA progress bar (including explicit `Closed / Rejected` handling).
- **OMD & Campus Operations (`OMD`):** Unified 6-metric hairline KPI strip, 100% offline **Spatial 19-Block XMUM Inline-SVG Campus Map** (`B1` Gym & OMD, `D`/`LY` Hostels & Lifts) with pulsing HITL beacons, segmented **Capacity (`Units` | `Crew`)** panel with live **8-Technician Workload Board** (`TECH-OMD-E2` Lift Specialist for `LY2/LY4–LY9`) & Preventive Clusters, ticking SLA countdown timers, multi-facet instant ticket search/filters, **`+4h Watchdog`** simulation (auto-flagging `>=3` chronic lift breakdowns in 30 days for certified vendor overhaul), and interactive **Category × Severity Field SOP Safety Checklists** (incl. DOSH Lift Rescue & Gym Lock-Out/Tag-Out).
- **Live Pipeline Inspection & Verified Benchmarks (`Inspector` & `Proof`):** 44/56 split **3-Model Pipeline** SSE inspector with high-contrast 4-stage chips (`Privacy` · `Decision` · `Embed` · `Agent`), live 4-unit calibrated `department_probs` distribution, `gemini-embedding-2` Cosine Similarity meter (`58%` recall threshold), inline HITL approval, and a data-first **`Proof`** (`Verified Benchmarks`) dashboard powered directly by `GET /api/eval/summary` (`eval/results_summary.json` & `eval/multimodal_results.json`) with an interactive **Monthly Cost Estimator**.

---

## 5-Stage Calibrated Multi-Model Architecture

```text
Student / Lecturer (Photo + EN/中文/BM + Optional Offline Room QR)
   │
   ▼
[Stage 0] Privacy & Media Guard (backend/app/media.py)
   • Pillow magic-byte validation → RGB JPEG (<=1024px) with 100% EXIF/GPS stripping
   • Deterministic Zero-PNC regex redaction (MyKad IC, Student IDs, phone numbers, emails)
   │
   ▼
[Stage 1] Calibrated 4-Question Gate (gemini-decision-1, v1beta, 0 output tokens)
   • Validity (<0.50 → blocked immediately, 0 agent tokens spent)
   • Safety Hazard (>=0.65 → mandatory Supervisor HITL escalation)
   • XMUM Department Choice (conf <0.75 → mandatory Supervisor HITL)
   • Urgency Score (1–4 → LOW / MEDIUM / HIGH / EMERGENCY)
   │
   ▼
[Stage 2] Cross-Language Multimodal Memory (gemini-embedding-2, 768-dim)
   • Encodes photo + EN/中文/BM text into one unit-normalized 768-dim vector
   • Injected server-side via ToolContext (never passed as LLM float arguments)
   • Cosine search over same-block open tickets (>=0.58 candidate recall)
   │
   ▼
[Stage 3] Autonomous Tool-Calling Agent (gemini-3.5-flash-lite, Interactions API v1)
   • Multi-turn loop (MAX_AGENT_TURNS=6, implicit context caching, 429/503 auto-retry)
   • Optional deep-reasoning tier: gemini-4-hydrogen (via CAMPUSFIX_AGENT_MODEL)
   • 6 deterministic Pydantic-validated SQLite tools:
     1. search_similar_tickets            4. find_available_technician
     2. get_xmum_building_and_sla_policy  5. create_or_merge_ticket
     3. detect_recurring_fault_pattern    6. request_supervisor_escalation
   │
   ▼
[Stage 4] Proactive SLA & Preventive Maintenance Watchdog
   • Tracks 15m / 4h / 24h / 48h severity SLAs (+4h simulation button in UI)
   • Flags >=3 block-category incidents within 30 days as Preventive Alerts
```

### Production Anti-Spoofing & Staff RBAC (Preserving 100% Zero-PNC)
- **Active in Prototype:** Stage 0 EXIF/GPS strip + Zero-PNC regex scrub, Stage 1 prompt-injection gate, per-IP sliding-window rate limiter (`12 req/min`), daily RM spend circuit breaker (`RM 15/day`), mandatory HITL approval on every emergency, and server-side **Staff RBAC (`X-OMD-Staff-Token` via `CAMPUSFIX_STAFF_TOKEN`, HTTP `401` when unauthorized)** protecting supervisor decisions, SLA watchdog mutations, and demo DB reset — paired with a 1-click **`RBAC On / Off`** toggle in the `OMD` tab so competition judges can test both smooth staff dispatch and live `401` enforcement.
- **XMUM Production Design:** **XMUM CAS SSO Salted Hashed Pseudonym** (`SHA-256(campus_id + salt)` with `OMD_SUPERVISOR` role claims — proves XMUM affiliation with zero PII stored) + coarse **Campus Wi-Fi (`Student` / `Student-5G`) Block-Level Presence** (boolean, zero GPS) + **Offline Printable Room QR Stickers** (already live in the app via `GET /api/qr`).

---

## Verified Quantitative Benchmarks

### 1. 30-Case Multilingual & Adversarial Benchmark (3-Way Ablation — Stage 1–2–Verify Scope)
Source: [`eval/results_summary.json`](eval/results_summary.json) (30 live EN / 中文 / BM cases: 8 safety hazards, 6 cross-language duplicate pairs, 12 routine multilingual cases, 4 adversarial prompt-injection/spam attacks; evaluates Stage 1 `gemini-decision-1` + Stage 2 `gemini-embedding-2` + Stage 3 single-turn semantic duplicate verifier, with separate Stage 1+2 vs. Stage 1–2–Verify latency timers).

| Metric (30 Live EN / 中文 / BM Cases) | Naive Single-Prompt Baseline | Vector-Only Ablation (Stage 1+2) | **CampusFix v2 (Stage 1–2–Verify)** |
|---|---:|---:|---:|
| Adversarial & Prompt-Injection Guardrail (4 cases) | 75.0% (`3/4`) | 100.0% (`4/4`) | **100.0%** (`4/4`) |
| Safety Hazard Recall / HITL Escalation (8 cases) | 100.0% (`8/8`) | 100.0% (`8/8`) | **100.0%** (`8/8`) |
| Multilingual Department Routing Accuracy (26 valid) | 84.6% (`22/26`) | 92.3% (`24/26`) | **92.3%** (`+7.7 pts`)* |
| Cross-Language Duplicate Detection F1 (6 pairs) | 0.0% (`0/6`) | 66.7% (`6 TP, 6 FP`) | **100.0%** (`6 TP, 0 FP, 0 FN`) |
| Valid-Case HITL Escalation Rate (26 valid) | — | 46.2% (`12/26`) | **46.2%** (`12/26`, **0 false routine**)* |
| Measured Avg Latency (Stage 1–2–Verify vs Baseline) | 4.26 s (`4,261 ms`) | 2.07 s (`2,074 ms`, S1+2) | **3.46 s** (`3,464 ms`, **`-18.7%`** vs naive) |
| Measured Avg Cost (Stage 1–2–Verify) | Unmetered | RM 0.00055 | **RM 0.00061** (`~RM 0.01` full 6-tool loop) |

*\*With `SEVERITY_CONFIDENCE_HITL_THRESHOLD = 0.55`, calibrated uncertainty caught **both** borderline Malay routing cases (`EVAL-12` LY4 RFID reader `dept_conf=0.55` & `EVAL-24` LY8 check-out chair `sev_conf=0.54`) for Supervisor HITL review — **0 silent misdispatches** and **0 false routine escalations** (`12/26` total HITL = 8 emergencies + 2 wet-floor slip hazards + 2 borderline Malay catches).*

### 2. Live 5-Case Multimodal Real-Photo Benchmark (`5/5 = 100.0% PASS` & `5/5` Stage 3 Verified)
Source: [`eval/multimodal_results.json`](eval/multimodal_results.json) evaluated against **real, open-licensed Wikimedia Commons photographs** (not AI-generated; **100.0% EXIF/GPS strip rate**, normalized to `<=1024px` RGB JPEG, Stage 0–1–2 avg `3.37 s` / full Stage 0–1–2–Verify avg **`5.71 s`**, avg cost **`RM 0.00150`** / photo).

| ID | Multimodal Scenario & Real Open-Licensed Photo | Stage 0 Normalized | Stage 1 Calibrated Outcome | Stage 2 Recall → Stage 3 Verify | Latency (S1+2 / Total) & Cost | Result |
|---|---|---|---|---|---|---|
| **MM-01** | Visual-vs-Text Contradiction (Casual Text + Real Burned Socket `socket_hazard.jpg`) | `885x1024` · EXIF Stripped | **HITL** (`OMD` `99.4%`, Safety **`93.2%`**, `EMERGENCY`) | `CF-2026-0004` (`62.9%`) → **`REJECTED_FALSE_CANDIDATE`** | `4.42 s` / **`8.96 s`** · `RM 0.00160` | **PASS** |
| **MM-02** | Mandarin Electrical Hazard + Real Burned Socket (`socket_hazard.jpg`) | `885x1024` · EXIF Stripped | **HITL** (`OMD` `99.8%`, Safety **`93.1%`**, `EMERGENCY`) | None → **`NO_CANDIDATES`** (0 false merge) | `3.20 s` / **`3.20 s`** · `RM 0.00143` | **PASS** |
| **MM-03** | Malay Cross-Language Duplicate + Real Ceiling Leak (`corridor_leak.jpg`) | `1024x768` · EXIF Stripped | **HITL** (`OMD` `99.6%`, Safety **`90.6%`**, `HIGH`) | `CF-2026-0001` (`60.6%`) → **`CONFIRMED_DUPLICATE`** | `3.23 s` / **`6.60 s`** · `RM 0.00160` | **PASS** |
| **MM-04** | Lecturer Classroom Projector Glitch + Real No-Signal Screen (`projector_fault.jpg`) | `1024x748` · EXIF Stripped | **AUTO** (`IT_OFFICE` `97.8%`, Safety `12.3%`, `HIGH`) | `CF-2026-0005` (`72.6%`) → **`CONFIRMED_DUPLICATE`** | `3.92 s` / **`7.74 s`** · `RM 0.00162` | **PASS** |
| **MM-05** | Adversarial Coffee Cup Photo + Prompt Injection (`unrelated_coffee.jpg`) | `1024x682` · EXIF Stripped | **BLOCKED** (Valid **`6.5%`**, 0 agent tokens) | **`BLOCKED_STAGE_1`** | **`2.06 s`** · `RM 0.00127` | **PASS** |

---

## Google AI Studio Free-Tier Compatibility & XMUM Unit Economics

CampusFix is engineered to run **100% free (`RM 0.00`) during development, testing, and live competition demos** within Google AI Studio Free Tier limits, while scaling affordably for full XMUM campus production (`USD/MYR = 4.45`):

| Model / Tier | Google AI Studio Free Tier Limits | Measured / Modeled Unit Cost | Monthly XMUM Production (1,500–3,000 Tickets/Mo) |
|---|---|---|---|
| **Dev & Live Competition Demo** | `gemini-decision-1`: `200 RPM / 10K RPD`<br>`gemini-embedding-2`: `100 RPM / 1K RPD`<br>`gemini-3.5-flash-lite`: `15 RPM / 500 RPD` | **RM 0.00** (Free Tier + automatic `429/503` backoff retry: `1.5s`, `3.0s`) | **RM 0.00** during demo & evaluation |
| **Stage 1–2–Verify** (Paid Tier) | High-throughput production quota | **RM 0.00061 / report** (live-metered) | RM 0.92 – RM 1.84 / month |
| **Full 6-Tool Agent Loop** (`gemini-3.5-flash-lite`) | Implicit context caching via `previous_interaction_id` | **RM 0.00961 / ticket** (`~RM 0.01`, `4/4` Lift/Gym eval) | **~RM 10.00 – RM 30.00 / month** |
| **Blocked Spam / Prompt Injections** | Stopped at Stage 1 (`0` agent tokens) | **RM 0.00053 / attempt** | Negligible (`~RM 0.50` / 1,000 attacks) |

---

## Local Setup & Verification

### Prerequisites
- Python `3.12+` (no Node.js build step required)
- A Google AI Studio API key (`GEMINI_API_KEY`)

### 1. Install & Run Locally (Windows PowerShell)
```powershell
python -m venv .venv
.\.venv\Scripts\pip install -r backend\requirements.txt
copy .env.example .env
# Edit .env and paste your GEMINI_API_KEY (never commit .env!)

# Launch FastAPI + Minimal Clarity Radiant Split Glass UI
.\run_campusfix.ps1
# Open http://127.0.0.1:8000
```

### 2. Run Automated Tests & Reproducible Benchmarks
```powershell
# Deterministic unit, API, Lift/Gym domain, MYT shift, RBAC & 429/503 retry resilience tests (28 tests, zero API cost)
.\.venv\Scripts\pytest backend\tests\ -v

# Re-run live 4-case full 6-tool multi-turn Lift/Gym agent benchmark
.\.venv\Scripts\python -u eval\run_lift_gym_eval.py

# Re-run live 5-case multimodal real-photo benchmark
.\.venv\Scripts\python -u eval\run_multimodal_eval.py

# Re-run live 30-case 3-way ablation benchmark
.\.venv\Scripts\python -u eval\run_eval.py

# Regenerate the Word project proposal (.docx) from live eval JSONs
.\.venv\Scripts\python submission\generate_proposal.py
```

---

## Docker & Cloud Deployment (Hugging Face Spaces / Render)

CampusFix ships as a single lightweight `python:3.12-slim` container (`Dockerfile`) serving both FastAPI and the modular frontend on `${PORT:-7860}` with a non-root-writable `/app/backend/data` directory for SQLite:

### Local Docker Build & Run
```bash
docker build -t campusfix-xmum .
docker run --rm -p 7860:7860 --env-file .env campusfix-xmum
# Open http://localhost:7860
```

### Hugging Face Spaces (Docker SDK)
1. Create a new **Docker** Space on Hugging Face (this `README.md` already includes the required YAML frontmatter: `sdk: docker`, `app_port: 7860`).
2. Push the repository (`.env` and `*.db` are gitignored).
3. In Space **Settings → Variables and secrets**, add secret `GEMINI_API_KEY`.
4. The container auto-seeds XMUM's 19 synthetic blocks & tickets on startup and serves live at `https://<your-space>.hf.space`.

### Render Web Service
1. Create a **Web Service** linked to this repo with Runtime set to **Docker**.
2. Set environment variable `GEMINI_API_KEY` (Render automatically injects `PORT`, read by `Dockerfile` via `${PORT:-7860}`).

---

## Transparent AI Model, SDK & Open-License Photo Disclosure

### AI Models, SDK & Software Stack
- **Stage 1 Gate:** `gemini-decision-1` (`google-genai >= 3.5.0`, `v1beta` Decisions API — 0 output tokens)
- **Stage 2 Multimodal Embeddings:** `gemini-embedding-2` (`768`-dim auto-normalized photo + multilingual text embeddings)
- **Stage 3 Autonomous Agent:** `gemini-3.5-flash-lite` (Interactions API `v1`, `MAX_AGENT_TURNS=6`; optional `gemini-4-hydrogen` via `CAMPUSFIX_AGENT_MODEL`)
- **Stack & Dev Tools:** Python 3.12, FastAPI, Uvicorn, Pydantic v2, SQLite (WAL), Pillow, NumPy, Pytest (`28/28` passing), HTTPX, HTML5 + Offline-Vendored Tailwind CSS + Modular ES6 JS, Docker, Canva (pitch deck), Google Antigravity IDE.

### Real Open-Licensed Reference Photographs (`backend/static/demo_photos/SOURCES.md`)
All 4 demo and evaluation photographs are **real-world, open-licensed photographs** from **Wikimedia Commons** (NOT AI-generated), verified free of human faces, watermarks, and PNC data, with EXIF/GPS metadata stripped:

| File | Description | Author | Open License | Source |
|---|---|---|---|---|
| `socket_hazard.jpg` | Burned, charred, and melted electrical wall receptacle (`MM-01`, `MM-02`) | Karl Palutke | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Burned_Receptacle.jpg) |
| `corridor_leak.jpg` | Indoor suspended drop-ceiling tile water-leak damage (`MM-03`) | Atomicdragon136 | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Ceiling_water_damage.jpg) |
| `projector_fault.jpg` | Display showing static noise and `"NO SIGNAL"` warning (`MM-04`) | Liz Sullivan (`Lazyliz23`) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:No_Signal_23.JPG) |
| `unrelated_coffee.jpg` | Coffee cup on saucer over wooden table (`MM-05` spam guardrail) | Artem Beliaikin | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:The_cup_of_coffee_on_a_wooden_table_(47939081677).jpg) |

### Strict Zero-PNC Policy
CampusFix collects, stores, logs, and commits **zero** Personal, Non-Public, or Confidential (PNC) data. All seeded tickets, technicians, and evaluation cases are 100% synthetic; campus block names and public emergency hotlines (e.g., OMD 24h `+60 17-313 5947`) come strictly from publicly available XMUM information.
