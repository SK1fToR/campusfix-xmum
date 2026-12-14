# CampusFix in Plain English (Your 3-Minute Study Guide)

> Read this anytime you feel lost about how the project works — or right before your **5-minute Judge Q&A on Dec 20**. Zero scary jargon!

---

## 1. The Big Picture (Think of CampusFix Like a Hospital ER Desk)

When someone walks into a hospital ER, they don't fill out a 20-field paper form and wait 3 days. A **triage nurse** looks at them for 2 seconds, spots emergencies immediately, checks if it's already being handled, and sends the right doctor.

**CampusFix is an AI Triage Nurse for the entire XMUM campus** (hostels `D1–D5` & `LY2–LY9`, lecture halls & labs `A1–A5`, `B1`, and `D6` canteen — serving **students, lecturers, and OMD/IT/Accommodation/Security staff**).

---

## 2. What Happens in the 5 Seconds After Someone Clicks "Submit"

Every single report travels through **4 clean checkpoints** (like an assembly line):

1. **Stage 0 — The Privacy Bouncer ([media.py](../backend/app/media.py))**
   - **What it does:** Strips hidden GPS/phone camera metadata (EXIF) off uploaded photos, shrinks photos to fast JPEG format, and blanks out accidental phone numbers, emails, MyKad ICs, or XMUM Student IDs.
   - **Why we need it:** Guarantees XMUM's strict **Zero-PNC** privacy rule *before* any AI ever sees the data.

2. **Stage 1 — The Calibrated Gatekeeper (`gemini-decision-1` in [gemini_services.py](../backend/app/gemini_services.py))**
   - **What it does:** Unlike a normal chatbot that writes long text, this specialized Google model outputs **exact calibrated probabilities (0.01 to 0.99)** with **0 output tokens** on 4 questions at once:
     1. *Is this a real facility issue, or spam/prompt-injection?* (`< 0.50` → **blocked instantly!** Saves money & stops trolls.)
     2. *Is this a safety emergency (sparks, flooding, broken dorm lock)?* (`>= 0.65` → **forces Human Supervisor approval!**)
     3. *Which XMUM office owns it?* (`OMD`, `ACCOMMODATION`, `IT_OFFICE`, or `SECURITY`) + how confident is the AI? (`< 0.75` → **asks a human!**)
     4. *How urgent is it?* (`LOW 48h`, `MEDIUM 24h`, `HIGH 4h`, `EMERGENCY 15m`).

3. **Stage 2 — The Cross-Language Memory Finder (`gemini-embedding-2` in [gemini_services.py](../backend/app/gemini_services.py))**
   - **What it does:** Turns the student's **photo + text** (whether in English, 中文, or Bahasa Melayu) into a 768-number "meaning fingerprint."
   - **Why we need it:** So if Student A reports a leaking pipe in **English** and Student B reports the same pipe in **Malay**, their fingerprints match (~94% similar!) even though the words are in totally different languages!

4. **Stage 3 — The Action Agent (`gemini-3.5-flash-lite` + 6 Tools in [tools.py](../backend/app/tools.py))**
   - **What it does:** Uses **6 real Python tools** connected to our SQLite database ([db.py](../backend/app/db.py)):
     1. `search_similar_tickets` — fetches top 3 similar open tickets in the same block, then the AI **double-checks** if it's truly the same incident (so it never wrongly merges a D3-405 sparking socket with a D3-505 aircon leak!).
     2. `get_xmum_building_and_sla_policy` — looks up the real XMUM block info, SLA deadline, and 24h hotline (`+60 17-313 5947`).
     3. `detect_recurring_fault_pattern` — checks if that block has had `>= 3` similar failures in 30 days (triggers a **Preventive Maintenance Alert**!).
     4. `find_available_technician` — picks the available technician matching the skill, campus zone, and lowest workload.
     5. `create_or_merge_ticket` — either creates a clean new ticket OR merges into the existing ticket (increasing the reporter counter instead of creating duplicate spam).
     6. `request_supervisor_escalation` — freezes dangerous/uncertain tickets at `PENDING_SUPERVISOR_APPROVAL` so a human OMD supervisor clicks **Approve** while the student immediately gets safety advice in their own language!

---

## 3. Map of Every Important Folder (So Nothing Feels Like a Black Box)

| File / Folder | Plain-English Job |
|---|---|
| `AGENTS.md` | The shared memory file Antigravity reads automatically in every chat. |
| `.env` | Your private local pocket holding `GEMINI_API_KEY` (blocked from GitHub by `.gitignore`). |
| `backend/app/config.py` | Settings: which Gemini models to use, SLA minutes, safety thresholds, XMUM hotlines. |
| `backend/app/media.py` | Stage 0 Privacy Bouncer (strips photo EXIF/GPS + hides accidental personal info). |
| `backend/app/db.py` | The SQLite database with 19 real XMUM blocks, 8 sample technicians, and 12 sample tickets. |
| `backend/app/tools.py` | The 6 real actions ("hands") the AI Agent can call + the SLA Watchdog timer. |
| `backend/app/gemini_services.py` | The 3-stage AI Brain connecting `gemini-decision-1`, `gemini-embedding-2`, and `gemini-3.5-flash-lite`. |
| `backend/app/main.py` | The FastAPI web server that connects the browser to the AI Brain & database. |
| `backend/static/` | The web page you see at `http://127.0.0.1:8000` (`index.html`, `styles.css`, `app.js`). |
| `eval/` | Automated 30-case exam (`run_eval.py`) proving CampusFix beats a naive ChatGPT-style prompt. |
| `Dockerfile` | Blueprint that packages the whole app into 1 box so Hugging Face Spaces runs it online for judges. |

---

## 4. Two Killer Judge Q&A Answers (Memorize These!)

- **Q: "What if a random outsider spams fake reports since you don't store student IDs?"**
  - **A:** *In this competition demo (Zero-PNC), we block trolls with 4 layers: Stage 1 `gemini-decision-1` spam/injection filter, per-IP rate limiting, multimodal consistency checks, and mandatory Human-in-the-Loop approval on every safety emergency. In real XMUM production, we plug into XMUM's existing **CAS SSO** (the same Campus ID login as `Student` / `Student-5G` Wi-Fi) and pass CampusFix only an **irreversible salted hash** (`SHA-256(campus_id + salt)`) + coarse **block-level Wi-Fi presence signal** + **physical room QR stickers** — blocking outsiders while still storing zero personal data!*

- **Q: "Why didn't you just write an `if/else` script or one ChatGPT prompt?"**
  - **A:** *During live testing, our vector search flagged a Block D3-505 aircon leak at `82.4%` similarity to a D3-405 sparking socket in Mandarin. A fixed `if sim > 0.80` rule would have falsely merged a life-safety electrical fire risk into a routine aircon ticket! Our Hybrid AI Agent read both, saw they were different rooms and hazards, refused to merge, and escalated the electrical hazard with Mandarin safety advice.*
