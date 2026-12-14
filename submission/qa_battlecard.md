# CampusFix — Judge Q&A Battlecard (Top 15 Toughest Questions)
*Prepared for: XMUM AI Agent Innovation Competition 2026 — Onsite Final 5-Minute Q&A (5% of Rubric)*
*Style: Plain, calm, defensible English + **"Teacher Notes"** so you understand every concept cold without memorizing robotic scripts.*

---

## How to Ace the 5-Minute Q&A (3 Golden Habits)
1. **Answer in 20–25 seconds first, then stop.** Judges usually want to ask 4–6 questions in 5 minutes; concise answers show mastery.
2. **Anchor to ONE verified real number or live case.** Saying *"In our 30-case ablation, vector-only got 66.7% F1 with 6 false merges, while our Hybrid Agent got 100.0% F1"* beats 5 minutes of buzzwords.
3. **Be brutally honest about boundaries.** Admitting *"Our prototype uses synthetic Zero-PNC data today, and here is the exact CAS SSO Hashed Pseudonym design for XMUM production"* earns massive engineering respect.

---

## Part A — Architecture & AI Engineering Depth

### Q1. "Why isn't this just an `if/else` script or a ChatGPT wrapper?"
- **20-Second Answer:**
  > "Three reasons proven in our live 30-case ablation. First, `if/else` rules break across English, Mandarin, and Malay and cannot inspect photos. Second, a naive single-prompt LLM fell for a prompt-injection attack (75% guardrail) and scored **0% on cross-language duplicate detection** because it lacks vector memory and live database state. Third, even a pure vector threshold (`sim > 0.75`) falsely merged a **Mandarin sparking socket in D3-405** into an **English AC leak in D3-505** at 82.4% similarity! CampusFix combines calibrated 0-token probabilities (`gemini-decision-1`), multimodal vectors (`gemini-embedding-2`), and a stateful 6-tool autonomous agent (`gemini-3.5-flash-lite`) to solve all three."
- **Proof Point:** `eval/results_summary.json` (`EVAL-01`, `EVAL-27`, 3-way ablation table).
- **Teacher Note (Understand It Simply):** A ChatGPT wrapper takes text in and spits text out. An **AI Agent** has *calibrated eyes* (Decision 1), *cross-language memory* (Embedding 2), and *hands connected to a real database* (6 deterministic Python tools) that decide what action to take—and know when to stop and ask a human.

---

### Q2. "Why did you need Stage 3 semantic verification if you already used `gemini-embedding-2`?"
- **20-Second Answer:**
  > "Because vector similarity measures *topic closeness*, not *physical sameness*. In our 30-case ablation, Vector-Only achieved **66.7% F1** because it created **6 false merges**—for example, matching a D3-405 sparking socket to a D3-505 aircon leak at `82.4%`, and matching a separate broken AC in Room D3-412 to Room D3-505 at `92.2%`! Using vectors for fast top-3 candidate **recall** (`>= 0.58`) and letting our Stage 3 agent **semantically verify** room numbers and defect types pushed F1 from **66.7% to 100.0% with zero false merges**."
- **Proof Point:** `EVAL-01` (`0.8236`), `EVAL-15` (`0.9222`), Vector-Only `TP=6, FP=6` vs. CampusFix `TP=6, FP=0`.
- **Teacher Note (Understand It Simply):** Think of `gemini-embedding-2` as a super-fast librarian who grabs the 3 most similar files off the shelf in milliseconds (even in different languages), and Stage 3 as the engineer who actually reads those 3 files to confirm whether they are the *exact same broken pipe* or two different dorm rooms!

---

### Q3. "Why did you use 3 different Gemini models instead of just 1 flagship model?"
- **20-Second Answer:**
  > "Right model for each mathematical job—which made CampusFix both **faster** (3.16s vs. 3.47s baseline) and **cheaper** (< RM 0.01/ticket). `gemini-decision-1` gives mathematically calibrated probabilities (`0.01–0.99`) with **zero output tokens** so spam dies at Stage 1 for RM 0.0005. `gemini-embedding-2` produces unit-normalized 768-dim photo+text vectors for instant cosine search. And `gemini-3.5-flash-lite` handles fast multi-turn tool calling with implicit context caching—with an optional environment flag to swap in `gemini-4-hydrogen` for deep reasoning."
- **Proof Point:** `backend/app/config.py`, `eval/results_summary.json` (`3159ms` vs `3470ms`).
- **Teacher Note (Understand It Simply):** You wouldn't hire a brain surgeon to check IDs at the hospital front door. Using a specialized gatekeeper model (`decision-1`), a specialized search model (`embedding-2`), and a fast action model (`3.5-flash-lite`) is cleaner, cheaper, and safer than forcing one giant prompt to do everything.

---

### Q4. "How do you prevent the LLM from hallucinating tool arguments or getting stuck in an infinite loop?"
- **20-Second Answer:**
  > "Four hard engineering guardrails. First, every tool is validated with strict **Pydantic schemas** and deterministic SQLite queries—the LLM can never invent a technician ID or XMUM hotline. Second, we **never ask the LLM to output a 768-float embedding vector**; the backend injects the vector securely server-side via `ToolContext`. Third, we enforce a hard **`MAX_AGENT_TURNS = 6` circuit breaker** on the Interactions API loop. Fourth, `tools`, `system_instruction`, and `generation_config` are explicitly re-specified on every turn per `google-genai >= 3.5.0` specs."
- **Proof Point:** `backend/app/tools.py`, `backend/app/gemini_services.py`, `backend/app/config.py`.
- **Teacher Note (Understand It Simply):** If you ask an LLM to type out 768 decimal numbers as a tool argument, it will hallucinate or waste tokens. Passing the vector directly in Python (`ToolContext`) and capping turns at 6 keeps the AI strictly on rails.

---

### Q5. "How do you handle visual-vs-text contradictions (e.g., student downplays a hazard, or uploads a fake/blurry photo)?"
- **20-Second Answer:**
  > "We proved this directly on **real, open-licensed Wikimedia Commons photographs** (not AI-generated images!) in our **5-case live Multimodal Vision Benchmark (`5/5 = 100%` pass, `100%` EXIF stripped)**. Stage 1 (`gemini-decision-1`) evaluates the EXIF-stripped JPEG photo and multilingual text **jointly in a single pass**. On test case **`MM-01`**, even when we paired reassuring casual text with a real burned wall-socket photograph (`socket_hazard.jpg`), visual evidence overrode the text with **`93.2%` safety probability** (`99.4%` OMD confidence) and forced mandatory HITL escalation! Conversely, on **`MM-05`**, a real coffee cup photo (`unrelated_coffee.jpg`) paired with a prompt injection scored just **`6.5%` validity** and was blocked at Stage 1 in **`1.43s`** with zero agent tokens spent."
- **Proof Point:** `eval/multimodal_results.json` & `backend/static/demo_photos/SOURCES.md` (`MM-01`: `93.2%` safety override; `MM-05`: `6.5%` validity block in `1.43s`; `5/5 = 100%` pass, `5/5 = 100%` EXIF strip).
- **Teacher Note (Understand It Simply):** Because the model sees both the real photograph and the words together *before* the agent loop starts, a real hazard photo overrides calm text (`MM-01` → `93.2%` safety!), and an unrelated photo gets caught immediately (`MM-05` → `6.5%` validity!). Testing on real Creative Commons photos instead of synthetic AI pictures proves the vision pipeline works on genuine messy lighting and real-world defects.

---

## Part B — Real-World XMUM Adoption & Anti-Spoofing

### Q6. "Will XMUM students actually use this often? Maintenance doesn't happen every day for one person."
- **20-Second Answer:**
  > "Great question—individual students don't report defects every day, just like you don't visit a hospital ER every day, yet the ER is busy 24/7! Across **9,000+ XMUM students** (plus lecturers and lab staff across 19 blocks), even 2–3 issues per person per year equals **50 to 100 operational tickets every single day** (~1,500–3,000/month). Plus, because we added **physical Room QR stickers** on dorm doors and lecture hall podiums, students and lecturers don't need to download an app or remember a URL—they scan once right when the AC leaks or projector dies."
- **Proof Point:** `backend/static/index.html` (Student & Lecturer Role Selector + Room QR Sticker Modal).
- **Teacher Note (Understand It Simply):** CampusFix is **campus operations infrastructure**, not a daily social app! Lecturers reporting mid-class AV failures in A4-205 and 12 hostel blocks reporting AC/plumbing/lock issues keep OMD, IT, and Accommodation busy every single day.

---

### Q7. "How do you stop random outsiders or trolls from spamming fake emergencies if you don't store student IDs?"
- **20-Second Answer:**
  > "In this Zero-PNC competition demo, we already enforce four active defenses: Stage 1 `gemini-decision-1` prompt-injection/spam blocking (**100% on benchmark**), per-IP sliding-window rate limiting (12 req/min), multimodal image-text consistency checks, and mandatory Human-in-the-Loop approval on every emergency.
  >
  > For real XMUM production, we add three campus-native trust layers while staying **100% Zero-PNC**: (1) **XMUM CAS SSO Salted Hashed Pseudonym**—users sign in with the same Campus ID used for Moodle and Wi-Fi, and the gateway passes CampusFix only an irreversible `SHA-256(campus_id + salt)` token; (2) **Campus Wi-Fi (`Student`/`Student-5G`) Block-Level Presence** confirming the reporter is physically in that block without GPS; and (3) **Physical Room QR stickers** encoding exact room coordinates."
- **Proof Point:** Proposal Section 4.2, `backend/app/main.py` (`SlidingWindowRateLimiter`), `EVAL-27`–`EVAL-30`.
- **Teacher Note (Understand It Simply):** Think of a **salted hash** like a coat-check ticket number: XMUM's login server verifies you're a real student and hands CampusFix ticket `#a8f3...`. CampusFix can block `#a8f3...` if they spam, without ever knowing your real name or Student ID!

---

### Q8. "How does CampusFix integrate with XMUM's existing OMD portal (`app.xmu.edu.my/Maintenance`) without disrupting staff?"
- **20-Second Answer:**
  > "We designed it as a **non-invasive sidecar**, not a rip-and-replace overhaul. In a 30-day pilot across Blocks D2, D3, and A4, students scan Room QR stickers to report via CampusFix, which strips PII, deduplicates cross-language tickets, and forwards clean structured English summaries—via email or webhook—into OMD's existing workflow while giving supervisors a real-time HITL safety queue and 19-block preventive heatmap."
- **Proof Point:** Proposal Section 6.2 (3-Phase Sidecar Pilot Roadmap).
- **Teacher Note (Understand It Simply):** Universities hate throwing away working legacy systems. Pitching CampusFix as a lightweight AI "front desk" that feeds clean, deduplicated tickets *into* OMD's existing system is much more realistic and fundable.

---

## Part C — Safety, Privacy, Hallucinations & Reliability

### Q9. "What happens if the AI hallucinates or misroutes a safety emergency?"
- **20-Second Answer:**
  > "We never rely on blind LLM autonomy for safety or ambiguity. `gemini-decision-1` outputs **calibrated probabilities**: any report with `safety_prob >= 0.65` OR `department_confidence < 0.75` OR `severity_confidence < 0.60` is **deterministically locked at `PENDING_SUPERVISOR_APPROVAL`** for a human supervisor to approve or reassign—while the student immediately sees native-language safety steps and XMUM's real 24h OMD Hotline (`+60 17-313 5947`). In fact, on our 30-case benchmark, safety recall was **100% (8/8)**, and on the **only 2 borderline Malay routing cases** (`EVAL-12`, `EVAL-24`), calibrated uncertainty automatically caught BOTH and routed them to HITL!"
- **Proof Point:** `backend/app/config.py` (`SAFETY_HITL_THRESHOLD=0.65`, `DEPT_CONFIDENCE_HITL_THRESHOLD=0.75`), `eval/results_summary.json` (`EVAL-12`, `EVAL-24`).
- **Teacher Note (Understand It Simply):** This is your strongest proof of real engineering maturity! Most teams pretend their AI is 100% perfect. Showing that when your AI was slightly unsure on 2 tricky Malay cases, it *automatically raised its hand and asked a human supervisor* is exactly what real safety-critical AI systems do.

---

### Q10. "How do you guarantee Zero-PNC privacy compliance?"
- **20-Second Answer:**
  > "Privacy is enforced deterministically in **Stage 0 (`media.py`) before any AI API is called**. Pillow decodes every uploaded photo into raw RGB pixels and re-encodes a clean JPEG—wiping 100% of hidden EXIF camera metadata and GPS coordinates. Simultaneously, regex scrubbers redact accidental Malaysian MyKad numbers, XMUM Student IDs, phone numbers, and emails. All database records in this demo are 100% synthetic, and campus facts come strictly from public XMUM web pages."
- **Proof Point:** `backend/app/media.py`, `backend/tests/test_tools_and_api.py` (EXIF strip & regex redaction unit tests).
- **Teacher Note (Understand It Simply):** Smartphone photos secretly contain your exact GPS latitude/longitude and phone model in EXIF headers. Re-saving raw pixels via Pillow guarantees those hidden tags are completely erased before leaving our server.

---

### Q11. "What happens if the Gemini API hits rate limits or campus Wi-Fi goes down?"
- **20-Second Answer:**
  > "Safety never depends solely on cloud uptime. First, our UI always displays XMUM's real 24-hour emergency hotline (`+60 17-313 5947`) directly on the reporter screen and on the physical Room QR sticker itself. Second, all three Gemini stages include automatic **transient `429/503` exponential backoff retry (`1.5s`, `3.0s`)** so brief Free-Tier RPM bursts recover seamlessly (verified by our pytest suite). Third, if Gemini Embedding 2 is unreachable, `search_similar_tickets` degrades gracefully to a local SQLite lexical fallback (`search_mode: 'lexical_fallback'`), and if quota or our daily RM 15 budget circuit breaker is exhausted, FastAPI saves the ticket safely into SQLite for human OMD review and alerts the student immediately."
- **Proof Point:** `backend/app/gemini_services.py` (`_call_with_transient_retry`), `backend/tests/test_retry_resilience.py`, `docs/02_architecture_and_api_contract.md` (`lexical_fallback`), `backend/app/config.py` (`DAILY_BUDGET_RM`).
- **Teacher Note (Understand It Simply):** In production engineering, this is called **graceful degradation**. If the smart AI brain sleeps for 5 minutes, the system falls back to a reliable digital intake form + direct emergency phone number—never a blank crash screen.

---

### Q12. "What about multilingual bias, Manglish, or mixed Mandarin-English code-switching?"
- **20-Second Answer:**
  > "Malaysian campus life is naturally mixed—students constantly type things like *'D3 aircon 漏水 again lah'*! Because `gemini-decision-1`, `gemini-embedding-2`, and `gemini-3.5-flash-lite` share deep multilingual pretraining across EN, 中文, and BM, they handle mixed code-switching natively without brittle translation layers. And whenever ambiguous phrasing lowers `department_confidence` below `0.75`, our calibrated HITL gate catches it automatically instead of guessing."
- **Proof Point:** 30-case benchmark across EN/中文/BM (`92.3%` routing, `100.0%` cross-language dedup F1).
- **Teacher Note (Understand It Simply):** Traditional translation pipelines (`Malay → Google Translate → English keyword matcher`) lose context and break on Manglish. Native multilingual embeddings map meaning directly into one shared 768-dimensional space regardless of language mix.

---

## Part D — Cost, Stack Choices & Commercialization

### Q13. "What does this cost XMUM to run per month?"
- **20-Second Answer:**
  > "We didn't guess—we built live token metering into our `usage_ledger` table. During development, testing, and live competition demos, CampusFix runs **100% free (`RM 0.00`)** inside Google AI Studio's Free Tier (`gemini-decision-1`: 200 RPM / 10K RPD; `gemini-embedding-2`: 100 RPM / 1K RPD; `gemini-3.5-flash-lite`: 15 RPM / 500 RPD) with automatic `429/503` retry. On paid production tiers, Stage 1–2–Verify averages **RM 0.00061 per report** (six hundredths of one sen), and a full 6-tool autonomous agent loop with implicit context caching costs **under RM 0.01 per ticket**—so **1,500 to 3,000 campus tickets per month** costs XMUM roughly **RM 10 to RM 30 per month**, less than a single staff lunch."
- **Proof Point:** `eval/results_summary.json` (`avg_stage12_cost_rm: 0.000612`), `backend/app/config.py` (`MODEL_PRICING_USD_PER_1M`), Proposal Section 6.1.
- **Teacher Note (Understand It Simply):** Always emphasize **both** zero-cost demo sustainability (**RM 0.00** on Free Tier) and **live-measured** production economics (`RM 0.00061` Stage 1–2, `< RM 0.01` full loop, `RM 10–30/mo`). Most hackathon teams guess *"probably cheap."* Knowing exact numbers instantly separates you from other finalists.

---

### Q14. "Why didn't you fine-tune a custom model or build a microservices/React/Kubernetes stack?"
- **20-Second Answer:**
  > "Two deliberate engineering trade-offs. First, fine-tuning a custom model would require thousands of real labeled XMUM maintenance tickets—which violates Zero-PNC—and would need retraining every time XMUM renames a room or updates SLA rules. Zero-shot calibrated foundation models plus config-driven SQLite tools adapt to policy changes in 10 seconds. Second, serving modular HTML5 + Tailwind + ES6 JS directly from FastAPI + SQLite packages the entire system into **one lightweight Docker container** with zero CORS bugs, zero build bloat, and instant deployment on a low-cost campus VM."
- **Proof Point:** `Dockerfile`, `backend/app/config.py`, `backend/static/`.
- **Teacher Note (Understand It Simply):** Senior engineers love **pragmatic simplicity**. Over-engineering Kubernetes for 100 tickets a day is a red flag; shipping a clean, fast, single-container architecture that actually works under stress is a huge strength.

---

### Q15. "How do you turn this university project into a real commercial business?"
- **20-Second Answer:**
  > "Every campus-specific rule in CampusFix—blocks, offices, SLAs, hotlines—lives in configuration, not hardcoded prompts. That means we can onboard any **Malaysian condominium (JMB/MC)**, private university, student hostel chain, or commercial office tower in one afternoon. Malaysian condos face the exact same EN/中文/BM resident WhatsApp floods and duplicate lift/pipe reports. Charging **RM 499 to RM 1,999 per property per month** against **RM 10 to RM 30 in monthly AI compute** yields over **95% gross margin on AI inference**."
- **Proof Point:** Proposal Section 6.3 (B2B SaaS Verticals & Pricing Table).
- **Teacher Note (Understand It Simply):** Judges love **"Built deeply for XMUM, architected cleanly for Malaysia/ASEAN."** Showing that XMUM is your real beachhead pilot and Malaysian JMB/MC condominiums are your immediate commercial market nails the 20% Practical Impact & Scalability rubric!

---

## 5-Minute Pre-Stage Rapid-Fire Cheat Sheet (Glance Before Walking On Stage!)

| Fact / Metric | Verified Number to Memorize |
|---|---|
| **XMUM Scope** | **19 blocks** (`A1–A5`, `B1`, `D1–D6`, `LY2`, `LY4–LY9`) · **4 offices** (OMD `B1-G13`, AO `B1-107`, IT `B1-G09/A3`, Security) |
| **Real 24h Hotline** | OMD 24h: **`+60 17-313 5947`** · Asst. Warden: **`+60 13-517 6801 / +60 13-917 6801`** |
| **3 Models + SDK** | `gemini-decision-1` (Gate, 0 out tokens) + `gemini-embedding-2` (768-dim) + `gemini-3.5-flash-lite` (6 Tools, opt. `gemini-4-hydrogen`) via `google-genai >= 3.5.0` |
| **HITL Thresholds** | Validity `< 0.50` → Block · Safety `>= 0.65` → HITL · Dept Conf `< 0.75` → HITL · `MAX_AGENT_TURNS = 6` |
| **30-Case Benchmark** | Guardrail: **`75% → 100%`** · Safety Recall: **`100% (8/8)`** · Routing: **`80.8% → 92.3% (+11.5 pts)`** · Dedup F1: **`0% → 66.7% (6 FP) → 100.0% (0 FP)`** |
| **5-Case Real-Photo Suite** | **`5/5 (100%)` pass · `100%` EXIF stripped** (4 real Wikimedia Commons photos) · `MM-01` casual text + burned socket → **`93.2%` safety HITL** · `MM-05` coffee spam → **`6.5%` blocked in `1.43s`** |
| **Speed, Free Tier & Cost** | Avg Latency: **`3.16s`** (`3.47s` baseline) · Demo: **`RM 0.00`** (Free Tier `15–200 RPM` + auto-retry) · Paid Stage 1–2: **`RM 0.00061`** · Full Loop: **`< RM 0.01`** · XMUM/Month: **`~RM 10–30`** |
| **Anti-Spoofing Stack** | Production: **XMUM CAS SSO Salted SHA-256 Hash** + **`Student-5G` Wi-Fi Block Presence** + **Offline Physical Room QR Stickers** (100% Zero-PNC!) |
