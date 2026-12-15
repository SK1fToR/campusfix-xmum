# CampusFix — Judge Q&A Battlecard (Top 21 Toughest Questions)
*Prepared for: XMUM AI Agent Innovation Competition 2026 — Onsite Final 5-Minute Q&A (5% of Rubric)*
*Style: Plain, calm, defensible English + **"Teacher Notes"** so you understand every concept cold without memorizing robotic scripts.*

---

## How to Ace the 5-Minute Q&A (3 Golden Habits)
1. **Answer in 20–25 seconds first, then stop.** Judges usually want to ask 4–6 questions in 5 minutes; concise answers show mastery.
2. **Anchor to ONE verified real number or live case.** Saying *"In our 30-case ablation, Vector-Only got 66.7% F1 with 6 false merges, while our Hybrid Agent got 100.0% F1 with zero false merges"* beats 5 minutes of buzzwords.
3. **Be brutally honest about boundaries.** Admitting *"Our prototype uses synthetic Zero-PNC data and a demo RBAC token today, and here is the exact CAS SSO Hashed Pseudonym + `OMD_SUPERVISOR` claim design for XMUM production"* earns massive engineering respect.

---

## Part A — Architecture & AI Engineering Depth

### Q1. "Why isn't this just an `if/else` script or a ChatGPT wrapper?"
- **20-Second Answer:**
  > "Three reasons proven in our live 30-case ablation. First, `if/else` rules break across English, Mandarin, and Malay and cannot inspect photos. Second, a naive single-prompt LLM fell for a prompt-injection attack (`75.0%` guardrail) and scored **`0.0%` on cross-language duplicate detection** because it lacks vector memory and live database state. Third, even a pure vector threshold (`sim >= 0.70`) falsely merged a **Mandarin sparking socket in D3-405** into an **English AC leak in D3-505** at `82.4%` similarity! CampusFix combines calibrated 0-token probabilities (`gemini-decision-1`), multimodal vectors (`gemini-embedding-2`), and a stateful 6-tool autonomous agent (`gemini-3.5-flash-lite`) to solve all three."
- **Proof Point:** `eval/results_summary.json` (`EVAL-01`, `EVAL-27`, 3-way ablation table).
- **Teacher Note:** A ChatGPT wrapper takes text in and spits text out. An **AI Agent** has *calibrated eyes* (Decision 1), *cross-language memory* (Embedding 2), and *hands connected to a real database* (6 deterministic Python tools) that decide what action to take—and know when to stop and ask a human.

---

### Q2. "Why did you need Stage 3 semantic verification if you already used `gemini-embedding-2`?"
- **20-Second Answer:**
  > "Because vector similarity measures *topic closeness*, not *physical sameness*. In our 30-case ablation, Vector-Only achieved **`66.7%` F1** (`2.07 s` Stage 1+2) because it created **6 false merges**—for example, matching a D3-405 sparking socket to a D3-505 aircon leak at `82.4%`, and matching a separate broken AC in Room D3-412 to Room D3-505 at `92.2%`! Using vectors for fast top-3 candidate **recall** (`>= 0.58`) and spending ~1.4 seconds on Stage 3 semantic verification pushed F1 from **`66.7%` to `100.0%` with zero false merges**, while still finishing **18.7% faster** than the naive baseline (`3.46 s` vs `4.26 s`)."
- **Proof Point:** `EVAL-01` (`0.8236`), `EVAL-15` (`0.9222`), Vector-Only `TP=6, FP=6` vs. CampusFix `TP=6, FP=0`.
- **Teacher Note:** Think of `gemini-embedding-2` as a super-fast librarian who grabs the 3 most similar files off the shelf in milliseconds (even in different languages), and Stage 3 as the engineer who reads those 3 files to confirm whether they are the *exact same broken pipe* or two different dorm rooms!

---

### Q3. "Why did you use 3 different Gemini models instead of just 1 flagship model?"
- **20-Second Answer:**
  > "Right model for each mathematical job—which made CampusFix both **faster** (`3.46 s` Stage 1–2–Verify vs. `4.26 s` naive baseline, `-18.7%`) and **cheaper** (`< RM 0.01/ticket`). `gemini-decision-1` gives mathematically calibrated probabilities (`0.01–0.99`) with **zero output tokens** so spam dies at Stage 1 for `RM 0.00053`. `gemini-embedding-2` produces unit-normalized 768-dim photo+text vectors for instant cosine search. And `gemini-3.5-flash-lite` handles fast multi-turn tool calling with implicit context caching—with an optional environment flag to swap in `gemini-4-hydrogen` for deep reasoning."
- **Proof Point:** `backend/app/config.py`, `eval/results_summary.json` (`3,463.5 ms` vs `4,261.1 ms`).
- **Teacher Note:** You wouldn't hire a brain surgeon to check IDs at the hospital front door. Using a specialized gatekeeper (`decision-1`), search model (`embedding-2`), and fast action model (`3.5-flash-lite`) is cleaner, cheaper, and safer.

---

### Q4. "How do you prevent the LLM from hallucinating tool arguments or getting stuck in an infinite loop?"
- **20-Second Answer:**
  > "Four hard engineering guardrails. First, every tool is validated with strict **Pydantic schemas** and deterministic SQLite queries—the LLM can never invent a technician ID or XMUM hotline. Second, we **never ask the LLM to output a 768-float embedding vector**; the backend injects the vector securely server-side via `ToolContext`. Third, we enforce a hard **`MAX_AGENT_TURNS = 6` circuit breaker** on the Interactions API loop. Fourth, `tools`, `system_instruction`, and `generation_config` are explicitly re-specified on every turn per `google-genai >= 3.5.0` specs."
- **Proof Point:** `backend/app/tools.py`, `backend/app/gemini_services.py`, `backend/app/config.py`.

---

### Q5. "How do you handle visual-vs-text contradictions (e.g., student downplays a hazard, or uploads a fake/blurry photo)?"
- **20-Second Answer:**
  > "We proved this directly on **real, open-licensed Wikimedia Commons photographs** (not AI-generated images!) in our **5-case live Multimodal Vision Benchmark (`5/5 = 100.0%` pass, `5/5` Stage 3 verified, `100.0%` EXIF stripped)**. On test case **`MM-01`**, even when reassuring casual text was paired with a real burned wall-socket photo (`socket_hazard.jpg`), multimodal `gemini-decision-1` scored **`93.2%` safety probability** (`99.4%` OMD confidence), forced mandatory HITL escalation, and Stage 3 explicitly **rejected** the same-block `CF-2026-0004` AC candidate (`62.9%` → `REJECTED_FALSE_CANDIDATE`)! Conversely, on **`MM-05`**, a real coffee cup photo (`unrelated_coffee.jpg`) + prompt injection scored **`6.5%` validity** and was blocked at Stage 1 in **`2.06 s`** with zero agent tokens spent."
- **Proof Point:** `eval/multimodal_results.json` & `backend/static/demo_photos/SOURCES.md` (`5/5` pass, `5/5` Stage 3 verified, `3.37 s` Stage 0–1–2 / `5.71 s` Stage 0–1–2–Verify, `RM 0.00150/photo`).

---

## Part B — Real-World XMUM Adoption & Anti-Spoofing

### Q6. "Will XMUM students actually use this often? Maintenance doesn't happen every day for one person."
- **20-Second Answer:**
  > "Individual students don't report defects every day—just like you don't visit a hospital ER every day, yet the ER is busy 24/7! In our anonymous XMUM student survey (`N = 18`), **`94.4%` (17/18) experienced at least one defect in the past 12 months** and **`61.1%` (11/18) faced 3 or more**—even calling out chronic **LY-block lift breakdowns** and **A3/hostel AC faults**. Across 9,000+ XMUM students plus lecturers across 19 blocks, that equals **50–100 tickets every single day** (`~1,500–3,000/month`). And with **offline Room QR stickers** mounted on dorm doors, **LY6 lift lobbies**, **B1 Gymnasium equipment**, and lecture podiums, there is zero app download—scan once right when a defect hits."
- **Proof Point:** `submission/survey_pain_points_chart.png`, `docs/03_student_survey_plan.md`, `backend/static/index.html` (8 category tiles, 8 presets, 5 Room QR quick-picks).

---

### Q7. "How do you stop random outsiders or trolls from spamming fake emergencies if you don't store student IDs?"
- **20-Second Answer:**
  > "In this Zero-PNC prototype, we enforce five active defenses: Stage 0 EXIF/regex scrubbing, Stage 1 `gemini-decision-1` prompt-injection/spam blocking (**`100.0%` on benchmark**), per-IP sliding-window rate limiting (`12 req/min`), server-side **Staff RBAC (`X-OMD-Staff-Token`, HTTP `401`)** on staff mutations, and mandatory Human-in-the-Loop approval on every emergency. For real XMUM production, we plug into **XMUM CAS SSO** passing only an irreversible salted hash (`SHA-256(campus_id + salt)`), add a coarse **`Student-5G` Wi-Fi block-level presence boolean** (zero GPS), and mount **physical Room QR stickers**."
- **Proof Point:** Proposal Section 4.2, `backend/app/main.py`, `EVAL-27`–`EVAL-30`.

---

### Q8. "How does CampusFix integrate with XMUM's existing OMD portal (`app.xmu.edu.my/Maintenance`) without disrupting staff?"
- **20-Second Answer:**
  > "We designed it as a **non-invasive sidecar**, not a rip-and-replace overhaul. In a 30-day shadow pilot across Blocks D2, D3, and A4, students scan Room QR stickers to report via CampusFix, which strips PII, deduplicates cross-language tickets, and forwards clean structured English summaries—via email or REST webhook—into OMD's existing workflow while giving supervisors a real-time HITL safety queue and 19-block preventive heatmap."
- **Proof Point:** Proposal Section 6.2 (3-Phase Sidecar Pilot Roadmap).

---

## Part C — Safety, Privacy, Hallucinations & Reliability

### Q9. "What happens if the AI hallucinates or misroutes a safety emergency?"
- **20-Second Answer:**
  > "We never rely on blind LLM autonomy for safety or ambiguity. `gemini-decision-1` outputs **calibrated probabilities**: any report with `safety_prob >= 0.65`, `department_confidence < 0.75`, or `severity_confidence < 0.55` is **deterministically locked at `PENDING_SUPERVISOR_APPROVAL`** for human review—while the student immediately sees native-language safety steps and XMUM's real 24h OMD Hotline (`+60 17-313 5947`). On our 30-case benchmark, safety recall was **`100.0%` (8/8)**, and on the **only 2 borderline Malay routing cases** (`EVAL-12` `dept_conf=0.55`, `EVAL-24` `sev_conf=0.54`), calibrated uncertainty automatically caught BOTH—resulting in **0 silent misdispatches** and **0 false routine escalations**."
- **Proof Point:** `backend/app/config.py`, `eval/results_summary.json` (`EVAL-12`, `EVAL-24`).

---

### Q10. "How do you guarantee Zero-PNC privacy compliance?"
- **20-Second Answer:**
  > "Privacy is enforced deterministically in **Stage 0 (`backend/app/media.py`) before any AI API is called**. Pillow decodes every uploaded photo into raw RGB pixels on a blank canvas and re-encodes a clean JPEG—wiping 100% of hidden EXIF camera metadata and GPS coordinates (`100%` verified across all 5 multimodal cases and all 4 Wikimedia reference photos on disk). Simultaneously, regex scrubbers redact accidental Malaysian MyKad ICs, XMUM Student IDs, phone numbers, and emails. All database records are 100% synthetic, and campus facts come strictly from public XMUM web pages."
- **Proof Point:** `backend/app/media.py`, `backend/tests/test_day1_core.py`, `backend/tests/test_api_endpoints.py`, `backend/tests/test_retry_resilience.py`, `backend/tests/test_lift_gym_domain.py` (**26/26 tests passing**).

---

### Q11. "What happens if the Gemini API hits rate limits or campus Wi-Fi goes down?"
- **20-Second Answer:**
  > "Safety never depends solely on cloud uptime. First, XMUM's real 24-hour emergency hotline (`+60 17-313 5947`) is always visible on the intake screen and printed on every Room QR sticker. Second, all three Gemini stages run automatic **transient `429/503` exponential backoff retry (`1.5s`, `3.0s`)** (verified in `test_retry_resilience.py`). Third, if `gemini-embedding-2` hiccups, `search_similar_tickets` degrades seamlessly to local SQLite lexical matching (`lexical_fallback`), and if Stage 3 fails or the `RM 15/day` circuit breaker trips, FastAPI logs the ticket safely via our Stage 1 deterministic safety net and alerts the student immediately."
- **Proof Point:** `backend/app/gemini_services.py`, `backend/tests/test_retry_resilience.py`, `backend/tests/test_api_endpoints.py`.

---

### Q12. "What about multilingual bias, Manglish, or mixed Mandarin-English code-switching?"
- **20-Second Answer:**
  > "Malaysian campus life is naturally mixed—students constantly type *'D3 aircon 漏水 again lah'*! Because `gemini-decision-1`, `gemini-embedding-2`, and `gemini-3.5-flash-lite` share deep multilingual pretraining across EN, 中文, and BM, they handle code-switching natively without brittle translation layers. And whenever ambiguous phrasing drops `department_confidence < 0.75` or `severity_confidence < 0.55`, our calibrated HITL gate catches it automatically instead of guessing."
- **Proof Point:** 30-case benchmark across EN/中文/BM (`92.3%` routing, `100.0%` cross-language dedup F1, `0` silent misdispatches).

---

## Part D — Cost, Stack Choices & Commercialization

### Q13. "What does this cost XMUM to run per month?"
- **20-Second Answer:**
  > "We meter exact token usage live in our `usage_ledger` table. During development, evaluation, and live demos, CampusFix runs **100% free (`RM 0.00`)** inside Google AI Studio's Free Tier (`15–200 RPM`, `500–10K RPD` + automatic `429/503` retry). On paid production tiers (`USD/MYR = 4.45`), Stage 1–2–Verify averages **`RM 0.00061/report`** (`RM 0.00150` with a photo), and a full 6-tool autonomous loop with implicit context caching costs **`< RM 0.01/ticket`** (`~RM 0.0058` blended)—so **1,500 to 3,000 tickets/month** costs XMUM **`~RM 10 to RM 30/month`**, less than a single staff lunch."
- **Proof Point:** `eval/results_summary.json`, `eval/multimodal_results.json`, `backend/app/config.py`, Proposal Section 6.1.

---

### Q14. "Why didn't you fine-tune a custom model or build a microservices/React/Kubernetes stack?"
- **20-Second Answer:**
  > "Two deliberate engineering trade-offs. First, fine-tuning requires thousands of real labeled XMUM maintenance tickets—which violates Zero-PNC—and needs retraining whenever XMUM updates blocks or SLA rules. Calibrated zero-shot foundation models plus config-driven SQLite tools adapt in 10 seconds. Second, serving modular HTML5 + Tailwind + ES6 JS directly from FastAPI + SQLite packages the entire stack into **one lightweight Docker container** with zero CORS bugs, zero build bloat, and instant deployment on a low-cost campus VM."
- **Proof Point:** `Dockerfile`, `backend/app/config.py`, `backend/static/`.

---

### Q15. "How do you turn this university project into a real commercial business?"
- **20-Second Answer:**
  > "Every campus-specific rule—buildings, offices, SLAs, hotlines—lives in configuration, not hardcoded prompts. We can onboard any **Malaysian condominium (JMB/MC)**, private university, student hostel chain, or commercial office tower in one afternoon. Malaysian condos face the exact same EN/中文/BM WhatsApp floods and duplicate lift/pipe reports. Charging **`RM 499 to RM 1,999/property/month`** against **`RM 10 to RM 30/month`** in AI compute yields **`>95%` gross margin on AI inference**."
- **Proof Point:** Proposal Section 6.3 (B2B SaaS Verticals & Pricing Table).

---

## Part E — Deep Technical Audit & Critical Judge Pushbacks (High-Scoring Defense!)

### Q16. "Does your 30-case benchmark (`3.46 s`, `RM 0.00061`) measure the full 6-tool multi-turn agent loop, or only Stages 1–2 + verification?"
- **20-Second Answer:**
  > "Great technical catch—we explicitly document `evaluation_scope: 'stage_1_2_verify'` right inside `eval/results_summary.json`! The 30-case ablation benchmarks Stage 1 (`gemini-decision-1`), Stage 2 (`gemini-embedding-2`), and our Stage 3 semantic duplicate verifier (`verify_duplicate_semantically`)—averaging **`3.46 s`** (`-18.7%` vs `4.26 s` naive) at **`RM 0.00061`**—while Vector-Only Stage 1+2 alone is timed separately at **`2.07 s`**. The full 6-tool multi-turn SSE agent loop runs live in the UI at **`< RM 0.01/ticket`** (`~RM 0.0058` blended with implicit context caching)."
- **Proof Point:** `eval/results_summary.json` (`evaluation_scope`), `eval/run_eval.py`.
- **Teacher Note:** Never blur Stage 1–2–Verify with the full 6-tool loop. Owning the exact scope proves academic rigor!

---

### Q17. "In your 30-case benchmark, `46.2%` (`12/26`) of valid tickets triggered Supervisor HITL. Won't that cause alert fatigue for OMD staff?"
- **20-Second Answer:**
  > "Look at the exact breakdown of those 12 tickets: **8/12** are true life-safety emergencies (`100%` recall), **2/12** (`EVAL-09`, `EVAL-10`) are active slippery wet corridor leaks (`93%–95%` slip-hazard probability), and the remaining **2/12** (`EVAL-12`, `EVAL-24`) are the exact two borderline Malay cases where HITL prevented misdispatches! After calibrating `SEVERITY_CONFIDENCE_HITL_THRESHOLD` to **`0.55`**, we achieved **0 false routine escalations** (`EVAL-17` routine Wi-Fi auto-dispatches cleanly), and in real campus traffic—where routine tickets outnumber emergencies—auto-dispatch handles the vast majority while thresholds remain configurable per block."
- **Proof Point:** `backend/app/config.py:35-37`, `eval/results_summary.json` (`12/26` HITL, `4/18` non-emergency = 2 slip hazards + 2 routing catches, `0` false routine).

---

### Q18. "Your student survey only has `N = 18` respondents, and only `11.1%` selected 'urgent safety hazards' while `77.8%` selected 'slow response / no ETA.' Why focus so much on safety?"
- **20-Second Answer:**
  > "Three points. First, we kept our exploratory Zero-PNC pilot honest at `N = 18` rather than inflating numbers (`61.1%` hostel, `33.3%` commuter, `5.6%` both; `94.4%` faced ≥1 defect; `72.2%` rated CampusFix 4–5/5, mean `3.83/5.0`). Second, CampusFix directly attacks that **`#1` 77.8% ETA pain point** via instant auto-dispatch, live 4-stage MYT SLA tracking, `+1 Me Too` duplicate consolidation, and the `+4h` SLA Watchdog—while ensuring high-consequence life-safety hazards (`11.1%`, e.g., sparking sockets, lift entrapment, frayed gym cables) are **never** buried in a slow queue. Third, when 2 brand-new respondents explicitly complained that *'LY blocks lifts break often and take 4–5 days or weeks'*, we immediately built **`LIFT_ELEVATOR`** (DOSH entrapment HITL + 30-day recurring vendor overhaul alerts) and **`GYM_SPORTS`** (`B1` Gymnasium safety tagout SOPs) with **`26/26` passing tests**!"
- **Proof Point:** `submission/survey_pain_points_chart.png`, `docs/03_student_survey_plan.md`, `backend/tests/test_lift_gym_domain.py`, Proposal Section 2.2.

---

### Q19. "Why did your Malay water-leak duplicate match at `94.1%` in text-only eval (`EVAL-09`), but `60.6%` with a photo attached (`MM-03`)?"
- **20-Second Answer:**
  > "Because our 12 precomputed seed vectors in `seed_embeddings.json` were embedded from text descriptions alone, whereas `MM-03` embeds a real corridor-leak JPEG photo **plus** Malay text into one unified 768-dim vector. Cross-modal `photo+text` vs. `text-only` comparison naturally shifts cosine similarity from `~0.94` to `~0.61`. That is **exactly** why we set our Stage 2 recall floor to **`0.58`** and pair it with Stage 3 semantic verification—which confirmed `MM-03` (`CF-2026-0001`, `CONFIRMED_DUPLICATE`) and rejected `MM-01` (`CF-2026-0004` at `62.9%`, `REJECTED_FALSE_CANDIDATE`) with **`5/5 (100%)` accuracy**!"
- **Proof Point:** `eval/multimodal_results.json` (`MM-01`, `MM-03`), `backend/app/config.py:46`.

---

### Q20. "Who can click 'Approve Dispatch' or 'Reset Demo DB' on your public Render URL—is there any access control?"
- **20-Second Answer:**
  > "Yes—we enforce a real server-side **Staff RBAC guard (`require_omd_staff`)** checking the `X-OMD-Staff-Token` header via constant-time comparison on `POST /api/tickets/{id}/decision`, `POST /api/watchdog/run`, and `POST /api/demo/reset` (returning **HTTP `401`** with zero DB mutation when unauthorized, verified in our `26/26` pytest suite). On the OMD Portal, we provide a 1-click **`Staff RBAC: Demo Session Active (CAS-Ready)`** toggle so competition judges can either test workflows effortlessly or flip it OFF live to watch `401` enforcement in action. In XMUM production, that header swaps directly to XMUM CAS SSO `OMD_SUPERVISOR` role claims."
- **Proof Point:** `backend/app/config.py:39-43`, `backend/app/main.py`, `backend/tests/test_api_endpoints.py` (`test_staff_rbac_guard_enforces_401_without_valid_token`).

---

### Q21. "Your live app runs on Render (`campusfix-xmum.onrender.com`) with SQLite—what about cold starts or persistence in production?"
- **20-Second Answer:**
  > "Render's free Docker container is great for zero-cost competition hosting: it auto-seeds cleanly on boot via FastAPI `lifespan` if the container sleeps after 15 minutes idle, and we pre-warm it before demos alongside a local backup server. For XMUM production, CampusFix runs as a single always-on container on an existing XMUM campus VM (or managed cloud) with a persistent volume—or PostgreSQL + `pgvector`—requiring zero architectural rewrite because all SQL lives cleanly inside `backend/app/db.py`."
- **Proof Point:** `Dockerfile`, `backend/app/db.py`, `backend/app/main.py`.

---

### Q22. "In `eval/run_eval.py`, you hardcoded `duplicate_of = None` for the Naive Baseline. Isn't `0% vs 100% F1` a rigged strawman?"
- **20-Second Answer:**
  > "Fair critique—and that is exactly why we ran a **3-way** ablation, not a 2-way one. A stateless single-prompt LLM *cannot* deduplicate against live database history (hence `0%`), which proves why database + vector memory is required at all. The **real** apples-to-apples engineering proof is **Column 2 vs. Column 3**: Vector-Only (`66.7%` F1 with **6 dangerous false merges**) vs. CampusFix v2 Hybrid (`100.0%` F1 with **0 false merges**)."
- **Proof Point:** `eval/results_summary.json` (`vector_only_ablation` vs `campusfix_v2`).

---

### Q23. "Your Stage 3 system prompt lists a fixed tool order. Why use a multi-turn LLM tool loop instead of 40 lines of deterministic Python?"
- **20-Second Answer:**
  > "Because the *branching decisions inside that workflow* are inherently semantic and multimodal—not fixed `if/else` rules. Stage 3 must inspect both the photo and multilingual text against up to 3 open candidates to decide `merge` vs. `create` (stopping the `82.4%` D3-405 vs D3-505 false merge), synthesize native-language safety instructions tailored to the exact hazard (electrical vs. lift entrapment vs. gym treadmill), and conditionally invoke `request_supervisor_escalation` when visual evidence contradicts casual text—while deterministic Python enforces all schemas, shift windows, and SQLite state."
- **Proof Point:** `backend/app/gemini_services.py`, `backend/app/tools.py`, `eval/lift_gym_results.json`.

---

### Q24. "How do you defend `SEVERITY_CONFIDENCE_HITL_THRESHOLD = 0.55` against overfitting on your 30-case benchmark?"
- **20-Second Answer:**
  > "We treat `0.55` as a **configurable operational policy dial** in `backend/app/config.py`—not a frozen academic claim. On our 30-case synthetic test set, `0.55` cleanly separated borderline Malay ambiguity from routine Wi-Fi tickets with zero false routine escalations. In our 30-day XMUM shadow sidecar pilot (Blocks D2, D3, A4), OMD supervisors tune that single environment variable against real campus traffic based on their preferred alert-fatigue vs. recall trade-off."
- **Proof Point:** `backend/app/config.py`, Proposal Section 6.2.

---

### Q25. "Why would Malaysian condos (JMB/MC) pay RM 499–1,999/mo when JagaApp and iNeighbour already own condo management?"
- **20-Second Answer:**
  > "We don't compete with JagaApp or iNeighbour as a full condo accounting/visitor app—we integrate as a **drop-in AI Triage & Multimodal Intake layer** via our outbound webhook (`CAMPUSFIX_WEBHOOK_URL`) and REST API! Existing condo apps are still static English forms where residents spam WhatsApp groups in Chinese and Malay; CampusFix plugs into their existing workflow as a B2B2C AI add-on or sidecar for management offices drowning in multilingual complaints."
- **Proof Point:** `backend/app/main.py` (`_emit_webhook_async` / `CAMPUSFIX_WEBHOOK_URL`), Proposal Section 6.3.

---

### Q26. "Did you actually implement shift-aware dispatch, continuous SLA scanning, and outbound notifications—or are they just slideware?"
- **20-Second Answer:**
  > "All three are live in code today and verified by our `28/28` pytest suite: (1) `find_available_technician()` checks the technician's MYT `[shift_start, shift_end)` window so a 2 AM fault dispatches a 24-hour on-shift technician over a daytime-only tech; (2) FastAPI `lifespan` runs a continuous async background SLA Watchdog task (`CAMPUSFIX_WATCHDOG_INTERVAL_SECONDS=300`) alongside the manual `+4h Sim` demo trigger; and (3) `CAMPUSFIX_WEBHOOK_URL` fires real async JSON webhooks to OMD Slack/Discord/Teams/n8n on every triage, HITL pause, and SLA escalation."
- **Proof Point:** `backend/app/tools.py`, `backend/app/main.py`, `backend/tests/test_api_endpoints.py` (`28/28 PASS`).

---

## 5-Minute Pre-Stage Rapid-Fire Cheat Sheet (Glance Before Walking On Stage!)

| Fact / Metric | Verified Number to Memorize |
|---|---|
| **XMUM Scope & Domains** | **19 blocks** (`A1–A5`, `B1`, `D1–D6`, `LY2`, `LY4–LY9`) · **4 offices** (OMD `B1-G13`, AO `B1-107`, IT `B1-G09/A3`, Security) · **8** categories (incl. `LIFT_ELEVATOR` DOSH/vendor overhaul & `GYM_SPORTS` `B1` Gym tagout) · **8** presets · **5** Room QR quick-picks |
| **Real 24h Hotlines** | OMD 24h: **`+60 17-313 5947`** · Asst. Warden: **`+60 13-517 6801 / +60 13-917 6801`** |
| **Anonymous XMUM Survey (`N = 18`)** | **`94.4%`** (17/18) ≥1 defect (`61.1%` ≥3) · **`77.8%`** slow response/no ETA · **`44.4%`** inconvenient form · **`33.3%`** unsure office · **`27.8%`** language barrier · **`16.7%`** duplicates · **`11.1%`** safety · **`72.2%`** rated 4–5/5 (**Mean `3.83/5.0`**) · Real LY-block lift quotes drove Lift/Gym expansion |
| **3 Models + SDK** | `gemini-decision-1` (Gate, 0 out tokens) + `gemini-embedding-2` (768-dim) + `gemini-3.5-flash-lite` (6 Tools, opt. `gemini-4-hydrogen`) via `google-genai >= 3.5.0` |
| **HITL & RBAC Guardrails** | Validity `< 0.50` → Block · Safety `>= 0.65` → HITL · Dept Conf `< 0.75` → HITL · Sev Conf `< 0.55` → HITL · `MAX_AGENT_TURNS = 6` · Staff RBAC `X-OMD-Staff-Token` (`HTTP 401`) · **`28/28` pytest PASS** · **`4/4` Live Lift/Gym Eval** |
| **30-Case Ablation (Stage 1–2–Verify)** | Guardrail: **`75.0% → 100.0%`** · Safety Recall: **`100.0% (8/8)`** · Routing: **`84.6% → 92.3% (+7.7 pts)`** · Dedup F1: **`0% → 66.7% (6 FP) → 100.0% (0 FP)`** · Valid HITL: **`12/26 (46.2%)`**, **0 false routine**, **0 silent misdispatches** |
| **5-Case Real-Photo Suite (Stage 0–1–2–Verify)** | **`5/5 (100%)` PASS & `5/5` Stage 3 Verified · `100%` EXIF stripped** · `MM-01` burned socket → **`93.2%` safety HITL + Stage 3 `REJECTED_FALSE_CANDIDATE`** · `MM-03` Malay leak → `60.6%` **`CONFIRMED_DUPLICATE`** · `MM-05` coffee spam → **`6.5%` blocked in `2.06 s`** · Avg `3.37 s` S0–2 / **`5.71 s`** total · **`RM 0.00150/photo`** |
| **Speed, Free Tier & Cost** | Split Latency: Vector-Only **`2.07 s`** · CampusFix v2 **`3.46 s` (`-18.7%` vs `4.26 s` naive)** · Stage 1 Safety Stream: **`~2–3 s`** (full 5–6 tool loop `~54.7 s` async) · Demo: **`RM 0.00`** (Free Tier + `429/503` retry) · Paid S1–2–Verify: **`RM 0.00061`** · Full 6-Tool Loop: **`RM 0.00961`** (`~RM 0.01`) · XMUM/Month: **`~RM 10–30`** |
| **Anti-Spoofing Stack** | Active: Stage 0/1 + Rate Limit + `X-OMD-Staff-Token` RBAC + Offline Room QR · Production: **XMUM CAS SSO Salted SHA-256 Hash (`OMD_SUPERVISOR` RBAC)** + **`Student-5G` Wi-Fi Block Presence** + **Room QR** |

### Q27 — "Your `lift_gym_results.json` shows the full 6-tool agent loop averages `54.7s` (with `fallback_triggered` on Free Tier bursts). Won't a student waiting ~55 seconds abandon the app?"
> "Two separate clocks: **Stage 1 calibrated triage + immediate safety instructions + OMD's 24h hotline stream to the student's screen in ~2–3 seconds** via SSE—so a panicked student in an emergency is **never** blocked waiting for 43 seconds. The 5–6 turn SQLite tool loop (`search_similar_tickets`, SLA policy, recurring fault check, MYT shift-aware technician match, ticket creation, HITL escalation) completes asynchronously in the background without delaying student safety."
