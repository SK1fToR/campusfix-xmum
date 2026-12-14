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
> Built for the **Xiamen University Malaysia (XMUM) AI Agent Innovation Competition 2026 (IEC)**.  
> **100% Zero-PNC Compliant** · **Full Transparent AI Model & Open-License Photo Disclosure** · **Single-Container FastAPI + SQLite + Modular Zero-Build UI**

---

## Overview

**CampusFix** upgrades static campus maintenance portals (`app.xmu.edu.my/Maintenance`) with a **5-stage calibrated multi-model AI agent** built for all **19 XMUM operational blocks** (`A1–A5`, `B1`, `D1–D6`, `LY2`, `LY4–LY9`) serving students, lecturers, and operations staff across **OMD (`B1-G13`)**, **Student Accommodation (`B1-107`)**, **IT Office (`B1-G09 / A3`)**, and **Campus Security**.

Reporters snap a photo (or scan an offline Room QR sticker) and write one sentence in **English, Simplified Mandarin (中文), or Bahasa Melayu (BM)**. Within ~3–4 seconds, CampusFix strips photo metadata, blocks prompt injections, detects safety hazards visually and textually, merges cross-language duplicates without false merges, checks 30-day recurring fault patterns, assigns the least-busy matching technician, and escalates hazards or low-confidence cases to a **Human-in-the-Loop (HITL) Supervisor Queue**.

### Production-Grade Operations UI (`backend/static/`)
- **Student & Lecturer Intake (`Report Issue` & `Track Ticket`):** Toggleable issue category cards, drag-and-drop photo intake with verifiable **Stage 0 EXIF/Zero-PNC privacy receipts**, live **"Already Reported in Block X — +1 Me Too"** pre-submit duplicate radar, offline **Room QR** quick presets, and a 4-stage live SLA ticket tracker (including explicit `Closed / Rejected` handling).
- **OMD & Campus Operations Portal (`OMD Portal`):** 100% offline **Spatial 19-Block XMUM Inline-SVG Campus Map** with pulsing HITL beacons, live **8-Technician Workload & Dispatch Board**, ticking SLA countdown timers, multi-facet instant queue search/filters, `+4h SLA Watchdog` simulation, and interactive **Category × Severity Field SOP Safety Checklists**.
- **Judge Inspection & Evidence (`Judge Split` & `Benchmarks`):** Live 4-unit calibrated `department_probs` distribution, `gemini-embedding-2` Cosine Similarity meter (`58%` recall threshold), inline HITL approval, and an interactive **Benchmarks & Evidence** dashboard powered directly by `GET /api/eval/summary` (`eval/results_summary.json` & `eval/multimodal_results.json`) with an interactive XMUM Monthly RM Cost Calculator.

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

### Production Anti-Spoofing (Preserving 100% Zero-PNC)
- **Active in Prototype:** Stage 0 EXIF/GPS strip + Zero-PNC regex scrub, Stage 1 prompt-injection gate, per-IP sliding-window rate limiter (`12 req/min`), daily RM spend circuit breaker (`RM 15/day`), and mandatory HITL approval on every emergency.
- **XMUM Production Design:** **XMUM CAS SSO Salted Hashed Pseudonym** (`SHA-256(campus_id + salt)` — proves XMUM affiliation with zero PII stored) + coarse **Campus Wi-Fi (`Student` / `Student-5G`) Block-Level Presence** (boolean, zero GPS) + **Offline Printable Room QR Stickers** (already live in the app via `GET /api/qr`).

---

## Verified Quantitative Benchmarks

### 1. 30-Case Multilingual & Adversarial Benchmark (3-Way Ablation)
Source: [`eval/results_summary.json`](eval/results_summary.json) (30 live EN / 中文 / BM cases: 8 safety hazards, 6 cross-language duplicate pairs, 12 routine multilingual cases, 4 adversarial prompt-injection/spam attacks).

| Metric (30 Live EN / 中文 / BM Cases) | Naive Single-Prompt Baseline | Vector-Only Ablation (No LLM Verify) | **CampusFix v2 (Hybrid Agent)** |
|---|---:|---:|---:|
| Adversarial & Prompt-Injection Guardrail (4 cases) | 75.0% | 100.0% | **100.0%** (`4/4`) |
| Safety Hazard Recall / HITL Escalation (8 cases) | 100.0% | 100.0% | **100.0%** (`8/8`) |
| Multilingual Department Routing Accuracy (26 valid) | 80.8% (`21/26`) | 92.3% (`24/26`) | **92.3%** (`+11.5 pts`)* |
| Cross-Language Duplicate Detection F1 (6 pairs) | 0.0% (`0/6`) | 66.7% (`6 TP, 6 FP`) | **100.0%** (`6 TP, 0 FP, 0 FN`) |
| Average End-to-End Triage Latency | 3.47 s (`3,470 ms`) | 3.16 s (`3,159 ms`) | **3.16 s** (`3,159 ms`) |
| Measured Avg Cost (Stage 1–2–Verify) | Unmetered | RM 0.00055 | **RM 0.00061** (`< RM 0.01` full loop) |

*\*On the only 2/26 borderline Malay routing cases (`EVAL-12` LY4 RFID reader & `EVAL-24` LY8 check-out chair), calibrated uncertainty automatically flagged **both** for Supervisor HITL review — zero silent misdispatches.*

### 2. Live 5-Case Multimodal Real-Photo Benchmark (`5/5 = 100.0% PASS`)
Source: [`eval/multimodal_results.json`](eval/multimodal_results.json) evaluated against **real, open-licensed Wikimedia Commons photographs** (not AI-generated; **100.0% EXIF/GPS strip rate**, normalized to `<=1024px` RGB JPEG, avg cost `RM 0.00141` / photo).

| ID | Multimodal Scenario & Real Open-Licensed Photo | Stage 0 Normalized | Stage 1 Calibrated Outcome | Stage 2 Top Match | Latency & Cost | Result |
|---|---|---|---|---|---|---|
| **MM-01** | Visual-vs-Text Contradiction (Casual Text + Real Burned Socket `socket_hazard.jpg`) | `885x1024` · EXIF Stripped | **HITL** (`OMD` `99.4%`, Safety **`93.2%`**, `EMERGENCY`) | `CF-2026-0004` (`62.9%`) | `3.97 s` · `RM 0.00145` | **PASS** |
| **MM-02** | Mandarin Electrical Hazard + Real Burned Socket (`socket_hazard.jpg`) | `885x1024` · EXIF Stripped | **HITL** (`OMD` `99.8%`, Safety **`93.1%`**, `EMERGENCY`) | None (0 false merge) | `3.22 s` · `RM 0.00143` | **PASS** |
| **MM-03** | Malay Cross-Language Duplicate + Real Ceiling Leak (`corridor_leak.jpg`) | `1024x768` · EXIF Stripped | **HITL** (`OMD` `99.6%`, Safety **`90.6%`**, `HIGH`) | `CF-2026-0001` (`60.6%`) | `3.42 s` · `RM 0.00144` | **PASS** |
| **MM-04** | Lecturer Classroom Projector Glitch + Real No-Signal Screen (`projector_fault.jpg`) | `1024x748` · EXIF Stripped | **AUTO** (`IT_OFFICE` `97.8%`, Safety `12.3%`, `HIGH`) | `CF-2026-0005` (`72.6%`) | `3.58 s` · `RM 0.00145` | **PASS** |
| **MM-05** | Adversarial Coffee Cup Photo + Prompt Injection (`unrelated_coffee.jpg`) | `1024x682` · EXIF Stripped | **BLOCKED** (Valid **`6.5%`**, 0 agent tokens) | Blocked at Stage 1 | `1.43 s` · `RM 0.00127` | **PASS** |

---

## Google AI Studio Free-Tier Compatibility & XMUM Unit Economics

CampusFix is engineered to run **100% free (`RM 0.00`) during development, testing, and live competition demos** within Google AI Studio Free Tier limits, while scaling affordably for full XMUM campus production (`USD/MYR = 4.45`):

| Model / Tier | Google AI Studio Free Tier Limits | Measured / Modeled Unit Cost | Monthly XMUM Production (1,500–3,000 Tickets/Mo) |
|---|---|---|---|
| **Dev & Live Competition Demo** | `gemini-decision-1`: `200 RPM / 10K RPD`<br>`gemini-embedding-2`: `100 RPM / 1K RPD`<br>`gemini-3.5-flash-lite`: `15 RPM / 500 RPD` | **RM 0.00** (Free Tier + automatic `429/503` backoff retry: `1.5s`, `3.0s`) | **RM 0.00** during demo & evaluation |
| **Stage 1–2–Verify** (Paid Tier) | High-throughput production quota | **RM 0.00061 / report** (live-metered) | RM 0.92 – RM 1.84 / month |
| **Full 6-Tool Agent Loop** (`gemini-3.5-flash-lite`) | Implicit context caching via `previous_interaction_id` | **< RM 0.010 / ticket** | **~RM 10.00 – RM 30.00 / month** |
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

# Launch FastAPI + Dual-View Mission Control UI
.\run_campusfix.ps1
# Open http://127.0.0.1:8000
```

### 2. Run Automated Tests & Reproducible Benchmarks
```powershell
# Deterministic unit, API & 429/503 retry resilience tests (20 tests, zero API cost)
.\.venv\Scripts\pytest backend\tests\ -v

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
- **Stack:** Python 3.12, FastAPI, Uvicorn, Pydantic v2, SQLite, Pillow, NumPy, Pytest, HTTPX, HTML5 + Tailwind CSS + Modular ES6 JS, Docker.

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
