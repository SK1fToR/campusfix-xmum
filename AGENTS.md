# CampusFix — Shared Project Brain (`AGENTS.md`)

> Auto-loaded in every Antigravity chat for this workspace. Always read `docs/00_master_implementation_plan.md` and `docs/02_architecture_and_api_contract.md` before modifying backend, frontend, or evaluation code.

## 1. Project Identity & Competition Guardrails
- **Project:** **CampusFix** — Autonomous Multimodal & Multilingual Campus Facilities, Maintenance & Safety Triage AI Agent for **Xiamen University Malaysia (XMUM)**.
- **Competition:** XMUM AI Agent Innovation Competition 2026 (IEC). Target: 1st Place (RM 800).
- **Hard Deadlines:** Code freeze **15 Dec 2026** → Hard submission **16 Dec 2026** (NO edits allowed after submit) → Onsite Final **20 Dec 2026**.
- **STRICT ZERO-PNC RULE:** Never collect, store, log, commit, or display Personal, Non-Public, or Confidential data (no real student names, student IDs, IC/passport numbers, personal emails/phones, or non-public XMUM internal files). All photos are EXIF/GPS-stripped before processing; text is sanitized with Zero-PNC regexes before LLM calls.
- **Full Disclosure:** Every AI model, SDK, and library used must be transparently disclosed in `submission/` and the UI footer.
- **Never commit secrets:** Keep `GEMINI_API_KEY` only in `.env` (gitignored).

## 2. Teammate Collaboration Rules
- **Be brutally honest and unbiased.** Flag flaws, judge weak points, over-engineering, or scope creep immediately.
- **Teach as we build.** The user is a solo Year 3 B.Eng. AI student who must defend every architectural choice during the 5-minute Judge Q&A (5% of rubric). Explain *why* each component works clearly and concisely.

## 3. Verified Tech Stack & SDK Rules (CRITICAL)
- **Runtime:** Python 3.12+ (`.venv`), FastAPI + Uvicorn, SQLite (`backend/data/campusfix.db`), Pillow, NumPy, Pytest.
- **Frontend:** Option A (LOCKED) — Zero-build **HTML5 + Tailwind CSS + modular ES6 JS** served directly from FastAPI (`backend/static/`). No Node.js required.
- **Google GenAI SDK (`google-genai >= 3.5.0`):**
  - NEVER use deprecated SDKs (`google-generativeai`) or deprecated models (`gemini-2.5-*`, `gemini-2.0-*`, `gemini-1.5-*`).
  - **Stage 1 — Calibrated Gate:** `gemini-decision-1` via `genai.Client(http_options={"api_version": "v1beta"}).decisions.create(...)`. `input` MUST be typed `DecisionInputContentParam` dicts (`{"type": "image", "data": b64, "mime_type": "image/jpeg"}`, `{"type": "text", "text": "..."}`). Returns calibrated probabilities (`0.01`–`0.99`) and `confidence` with 0 output tokens.
  - **Stage 2 — Multimodal Deduplication:** `gemini-embedding-2` via `client.models.embed_content(..., config=types.EmbedContentConfig(output_dimensionality=768))` with a single `types.Content(parts=[...])` (auto-normalized 768-dim vector). Only accepts JPEG/PNG — always preprocess via `backend/app/media.py`.
  - **Stage 3 — Autonomous Agent Loop:** `gemini-3.5-flash-lite` (default live fast path ~2-3s/turn; optional `gemini-4-hydrogen` via `CAMPUSFIX_AGENT_MODEL`) via `client.interactions.create(...)` (`v1`, `steps` schema: `thought`, `function_call`, `function_result`, `model_output`).
    - **ALWAYS re-specify `tools`, `system_instruction`, and `generation_config` on EVERY turn** (they are interaction-scoped).
    - Use `previous_interaction_id` for implicit context caching.
    - Enforce `MAX_AGENT_TURNS = 6`.
    - NEVER ask the LLM to pass raw float embeddings as tool arguments; inject the 768-dim vector server-side via request context.

## 4. Frozen Workspace Layout
```text
XMUM Hackcaton/
├── AGENTS.md                           # This file
├── .env / .env.example                 # GEMINI_API_KEY & app config
├── Dockerfile                          # Single-container HF Spaces / Render deploy
├── docs/
│   ├── 00_master_implementation_plan.md
│   ├── 01_xmum_research.md
│   ├── 02_architecture_and_api_contract.md
│   └── 03_student_survey_plan.md
├── backend/
│   ├── requirements.txt
│   ├── app/
│   │   ├── config.py                   # Models, SLA rules, HITL thresholds, XMUM hotlines
│   │   ├── media.py                    # EXIF/GPS strip, RGB JPEG <=1024px, Zero-PNC redaction
│   │   ├── db.py                       # SQLite schema + idempotent XMUM auto-seeding
│   │   ├── seed_embeddings.json        # Precomputed 768-dim gemini-embedding-2 seed vectors
│   │   ├── tools.py                    # 6 deterministic Pydantic-validated operational tools
│   │   ├── gemini_services.py          # Decision 1 + Embedding 2 + Hydrogen streaming loop
│   │   └── main.py                     # FastAPI REST + SSE + rate limit + static UI mount
│   ├── static/                         # Dual-View Frontend (HTML5 + Tailwind + ES6 JS)
│   ├── scripts/                        # Smoke tests & seed embedding generator
│   └── tests/                          # Pytest deterministic unit & API tests
├── eval/
│   ├── benchmark_cases.json            # 30-case multilingual/multimodal/adversarial benchmark
│   ├── run_eval.py                     # CampusFix v2 vs Naive Single-Prompt Baseline ablation
│   └── results_summary.json
└── submission/
    ├── generate_proposal.py            # Generates CampusFix_Project_Proposal.docx
    ├── pitch_deck_script.md
    └── qa_battlecard.md
```
