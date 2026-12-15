# CampusFix — Creative Presentation Design Brief & Dual-Output Blueprint
*Competition: XMUM AI Agent Innovation Competition 2026 (IEC) — Onsite Final (20 Dec 2026)*  
*Owner: Creative Presentation Designer & Template Researcher | Target: 1st Place (RM 800)*  
*Golden Rule: **Every slide must communicate its core message to a judge in ≤ 3 seconds from row 10 of a university auditorium.***

> **Data Integrity Handoff Rule for the Deck Builder:**  
> This brief owns **visual architecture, template system, layout hierarchy, word budgets, and dual-output rendering specs**. For all empirical metrics, model names, survey counts, cost figures, and rubric weights, treat `submission/rubric_audit_report.md` (verified by `@auditor`) as the **single source of truth** so that code, evals, proposal, and slides match 100%.

---

## 1. Curated Template Research: Top 5 Presentation Archetypes

We researched top-performing presentation templates across **Canva**, **Pitch.com**, **Slidesgo**, **Figma Community**, and winning **YC / Sequoia / Apple Keynote AI Demo-Day decks** and evaluated each specifically against the realities of an **AI Agent Competition in a brightly lit university hall**.

| # | Platform & Searchable Template Name / Style | Visual Archetype | Pros for an AI Agent Competition | Cons / Risks for CampusFix | Fit Score |
|---|---|---|---|---|---|
| **1** | **Canva — *"Bento Grid / Modular Tech Presentation"*** *(also searchable as `"White Blue and Grey Modern Startup Pitch Deck Presentation"` & `"Tech Startup Pitch Deck Minimal"`)* | **Editorial Light Bento Grid** — crisp off-white canvas, modular rounded cards, thin hairlines, single bold brand accent | Effortlessly chunks complex multi-model pipelines & survey stats into scannable tiles; razor-sharp on bright auditorium projectors; matches CampusFix's actual Light-Mode Ops Portal (`#F4F6FA` / `#FFFFFF`) | If every slide stays light white/grey, the opening hook and live demo bridge can feel too "corporate" and lack keynote drama | **9.5 / 10** |
| **2** | **Canva — *"Dark Mode SaaS Pitch"*** *(also searchable as `"Gradient Tech Pitch - Dark Mode"` & `"Navy Gold Minimalist Pitch Deck"`)* | **Dark Mission-Control / Cyber-Minimalism** — deep navy/obsidian canvas, glowing metric pills, mono telemetry tags | Screams "AI builder & developer credibility"; makes live SSE probability gauges, safety alerts, and photo callouts pop dramatically | Pure dark decks wash out in bright university lecture halls with ambient lighting; small muted-slate text becomes unreadable past row 6 | **8.5 / 10** |
| **3** | **Pitch.com — *"AI / SaaS Product Deck"* & *"Minimal Mono"*** | **Typography-First Swiss Grid** — extreme whitespace, oversized metric callouts (`64pt+`), 1 chart = 1 insight, clean UI frames | Zero visual noise; forces strict 1-idea-per-slide discipline; makes quantitative ablation tables and unit economics effortless to digest | Less expressive for multi-stage technical agent diagrams unless paired with custom modular SVG flowcharts | **9.0 / 10** |
| **4** | **Figma Community — *"Figma Slides Pitch Deck Template"* & *"AI SaaS Presentation Template"*** | **Product-First Interactive UI Showcase** — high-fidelity browser/mobile frames occupying 60%+ of slide area | Best-in-class framing for Dual-View software interfaces (Student Reporter + OMD Supervisor Control Center) and photo-evidence overlays | High custom-design overhead; Figma exports often lose clean editability when imported into PowerPoint or Canva | **8.2 / 10** |
| **5** | **Slidesgo — *"Artificial Intelligence App Pitch Deck"* & *"Minimalist Startup Pitch Deck"*** | **Geometric Tech Narrative** — structured chevron workflows, ready-made Google Slides/PPTX slide masters | Fast to edit natively in PowerPoint; clear step-by-step process diagrams | Default futuristic neon-purple/cyan gradients look generic ("AI clipart vibe") and clash directly with XMUM's institutional Navy & Heritage Gold identity | **6.8 / 10** |

### Why Our Winning Archetype Beats Every Single Stock Template
**Winning Concept: `"XMUM Institutional Bento × Dark Mission-Control Contrast"`** *(Synthesizing #1 Canva Editorial Light Bento + #2 Dark Navy Mission-Control + #3 Pitch.com Swiss Typography)*.

1. **Solves the University Auditorium Projector Trap:** Most hackathon teams make an all-dark neon deck that turns muddy under fluorescent lecture-hall lights, OR an all-white corporate deck that looks like a boring class report. Our **hybrid rhythm** uses:
   - **Dark XMUM Navy / Obsidian (`#122E66` / `#0B1220`)** for **3 High-Drama Anchor Slides** only: **Slide 1 (Hook)**, **Slide 7 (Live Demo Launch HUD)**, and **Slide 11 (Institutional Closing)**.
   - **Crisp Editorial Light Bento (`#F4F6FA` canvas + `#FFFFFF` elevated cards)** for **all 8 content, architecture, benchmark, and economics slides** — guaranteeing maximum projector readability, razor-sharp SVG diagrams, and effortless scanning of tables & numbers.
2. **100% Brand Cohesion With the Live App:** CampusFix's actual web app (`backend/static/styles.css`) already runs **Light Mode Default (`#F4F6FA` / `#FFFFFF`)** + **XMUM Institutional Navy Header (`#122E66`)** + **Heritage Gold Accent Bar (`#F6B618`)** + **Dark Mode (`#0B1220`)**. When the presenter Alt-Tabs from Slide 7 into the live web portal, it feels like **one unified Apple-grade product ecosystem**, not a disconnected slide deck.
3. **Zero "AI Slop" Visuals:** No generic glowing robot brains, no stock handshakes, no purple gradients. Every visual anchor is either a **real Wikimedia Commons defect photo**, a **crisp vector architecture diagram**, a **real XMUM 19-block spatial badge**, or a **verified empirical chart**.

---

## 2. Recommended Visual Design System for CampusFix

### 2.1 Exact Color Palette (Harmonized with `backend/static/styles.css`)

| Role | Token Name | Hex Code | Usage Rule | Contrast / Projector Note |
|---|---|---|---|---|
| **Institutional Hero Navy** | `--xmum-navy` | `#122E66` | Dark anchor slide backgrounds (S1, S11), primary headings on light slides, table headers | 12.6:1 contrast vs. `#FFFFFF` |
| **Mission-Control Obsidian** | `--dark-canvas` | `#0B1220` | Live Demo Bridge background (S7), dark UI mockups, terminal/trace pills | 18.4:1 contrast vs. `#F8FAFC`; never pure `#000000` (reduces halation) |
| **Dark Bento Card** | `--dark-surface` | `#111C33` | Elevated cards on Dark Anchor slides (paired with `1px solid #243456` border) | Subtle depth without muddying on projectors |
| **XMUM Royal Blue** | `--xmum-blue` | `#1C449C` | Primary AI-pipeline highlights, active badges, Stage 1–3 accents, CTAs | High-trust institutional tech tone |
| **Heritage Gold** | `--xmum-gold` | `#F6B618` | Top 4px institutional ribbon, key takeaway bars, "Secret Sauce" callouts, star ratings | Use as **accent/fill with dark `#122E66` text** (never gold text on white!) |
| **Light Slide Canvas** | `--bg-page` | `#F4F6FA` | Background for all Light Bento slides (S2–S6, S8–S10, A1–A3) | Reduces harsh projector glare vs. `#FFFFFF` while letting `#FFFFFF` cards pop |
| **Pure Card Surface** | `--bg-surface` | `#FFFFFF` | All Bento cards, diagram nodes, tables (paired with `1px solid #CBD5E1` border) | Crisp edge separation even on washed-out projectors |
| **Primary Ink** | `--text-main` | `#0F172A` | Primary body text, metric numerals, card headers on light slides | 17.8:1 contrast on `#FFFFFF` |
| **Secondary / Muted Ink** | `--text-muted` | `#475569` | Captions, axis labels, metadata footers on light slides (**never lighter than `#475569`!**) | Passes WCAG AA (6.8:1) on projectors |
| **Semantic Safety Red** | `--signal-red` | `#DC2626` | Electrical hazards, HITL mandatory pause, failures (`✗`), OMD 24h hotline callout | Soft tint fill: `#FEF2F2` / border `#FCA5A5` |
| **Semantic Verified Emerald** | `--signal-green` | `#059669` | Zero-PNC badge, 100% pass metrics, CampusFix v2 winning column, EXIF-stripped stamp | Soft tint fill: `#ECFDF5` / border `#6EE7B7` |
| **Semantic Caution Amber** | `--signal-amber` | `#D97706` | SLA Watchdog (`+4h`), Preventive Maintenance (`>=3` faults/30d), HITL uncertainty | Soft tint fill: `#FFFBEB` / border `#FCD34D` |

> **Color Discipline Rule:** Every slide uses at most **1 canvas color + 1 primary brand color + 1–2 semantic signals** (Red for danger/failure, Emerald for verified success, Gold for XMUM takeaway).

### 2.2 Typography Pairing (HTML5 + Safe PowerPoint/Canva Fallbacks)

| Text Role | HTML5 Font Stack (Google Fonts) | PPTX / Canva Safe Fallback | Size (HTML 1280×720 / PPTX pt) | Weight & Tracking |
|---|---|---|---|---|
| **Hero / Display Stat** | `'Plus Jakarta Sans', 'Inter', sans-serif` | `Arial` or `Calibri` (Bold) | `52–64px` / `40–48pt` | `800 ExtraBold`, `-0.03em` |
| **Slide Action Headline (H1)** | `'Plus Jakarta Sans', 'Inter', sans-serif` | `Arial` or `Calibri` (Bold) | `30–34px` / `24–28pt` | `800 ExtraBold`, `-0.02em`, max 1–2 lines |
| **Kicker / Section Eyebrow** | `'Inter', sans-serif` | `Arial` (Bold) | `12px` / `11pt` | `700 Bold`, `UPPERCASE`, `+0.08em` |
| **Card / Component Title (H2)** | `'Plus Jakarta Sans', 'Inter', sans-serif` | `Calibri` (Bold) | `18–20px` / `16–18pt` | `700 Bold` |
| **Body / Bullet Copy** | `'Inter', 'Noto Sans SC', sans-serif` | `Calibri` + `Microsoft YaHei` (for 中文) | `15–17px` / `14–16pt` *(hard floor: 14pt!)* | `400–500 Regular/Medium`, line-height `1.45` |
| **Technical Badges / Metrics / IDs** | `'JetBrains Mono', monospace` | `Consolas` or `Courier New` | `12–14px` / `11–13pt` | `600 SemiBold` (for `CF-2026-0001`, `0.99`, `RM 0.00061`, `D3-405`) |

> **Multilingual Typography Rule:** CampusFix showcases real English, **中文 (Mandarin)**, and **Bahasa Melayu** examples (e.g., `D3-405 插座冒火花`, `Bocor siling koridor D2`). Always include `'Noto Sans SC'` in HTML5 and explicitly set CJK fallback to `Microsoft YaHei` in `python-pptx` so Mandarin characters never render as misaligned fallback boxes.

### 2.3 Spacing, Grid System & The 3-Second Glance Rule
- **Canvas Dimensions:** Strict 16:9 widescreen — `1280 × 720px` logical coordinate frame in HTML5 (auto-scaled smoothly to any monitor/projector) and `13.333" × 7.5"` in PowerPoint/Canva.
- **Outer Safe Margins:** `48px` left/right, `36px` top/bottom (`0.55"` in PPTX). Nothing critical within the outer 4% edge (prevents projector overscan clipping).
- **12-Column Bento Grid:** `16px` (`0.18"`) uniform card gutter; rounded corners `16px` (`rx="16"` / `adjustments[0] = 0.06` in PPTX).
- **Consistent Top Header Zone (Height ~84px on all content slides):**
  - Top 4px Heritage Gold bar (`#F6B618`) on Dark Anchor slides; crisp thin kicker pill + Action Headline on Light Bento slides.
  - Top-right quiet slide badge: `[02 / 11] · PROBLEM & RELEVANCE` (tells judges subtly which rubric section they are scoring!).
- **Consistent Bottom Footer Strip (Height ~28px):**
  - Left: `XMUM CampusFix · AI Agent Innovation Competition 2026`
  - Right: `🔒 100% Zero-PNC · Live Demo Ready`
- **Whitespace Target:** At least **35% uncluttered breathing room** per slide.
- **The 3-Second Glance Test (Mandatory for Every Slide):**
  1. **Second 1:** Judge reads the **Action Headline** (states the conclusion, NOT a generic label — e.g., *"Pure Vector Matching Merged a Fire Hazard into an AC Leak"* instead of *"Comparison"*).
  2. **Second 2:** Eye locks onto **1 Dominant Visual Anchor** (a 5-node pipeline, a big stat tile, a real burned socket photo, or a color-highlighted bar chart).
  3. **Second 3:** Judge confirms **2–4 compact Bento proof points** (≤ 10 words per bullet; zero paragraphs).

### 2.4 Icon, Diagram & Data Visualization Style
- **Icons:** Uniform **2px stroke outline vectors** (Lucide-style, matching `backend/static/index.html`) inside subtle `36×36px` tinted rounded-square badges — never mix 3D clipart, filled cartoon icons, and emojis chaotically. *(Keep emojis strictly out of body paragraphs; use crisp SVG icons in HTML5 and clean vector badges/minimal symbols in PPTX.)*
- **Pipeline Diagrams:** Strictly **left-to-right horizontal flow** with numbered station pills (`0`, `1`, `2`, `3`, `4`), directional arrows, model tags in monospace (`gemini-decision-1`, `gemini-embedding-2`, `gemini-3.5-flash-lite`), and a distinct **Red HITL Gate branch** dropping downward so judges visually *see* the safety pause.
- **Charts & Tables:** Remove heavy gridlines and borders; direct-label every bar at its tip; mute competitor/baseline columns in neutral slate (`#94A3B8`) and spotlight **CampusFix v2 Hybrid** in high-contrast Emerald (`#059669`) or XMUM Royal Blue (`#1C449C`).

---

## 3. Creative Slide-by-Slide Architecture Blueprint (11 Core + 3 Appendix)

> **Pacing Alignment:** Core Slides **1–11** map 1-to-1 to `submission/pitch_deck_script.md` (**9m 30s total** with 30s safety buffer before the 10:00 buzzer). Slides **A1–A3** sit cleanly behind Slide 11 as instant visual ammunition for the **5-Minute Judge Q&A**.

### Visual Rhythm Map (Light vs. Dark Alternation)
`S1 [DARK NAVY]` → `S2 [LIGHT]` → `S3 [LIGHT]` → `S4 [LIGHT]` → `S5 [LIGHT]` → `S6 [LIGHT]` → `S7 [DARK OBSIDIAN DEMO HUD]` → `S8 [LIGHT]` → `S9 [LIGHT]` → `S10 [LIGHT]` → `S11 [DARK NAVY]` → `A1–A3 [LIGHT APPENDIX]`

---

### Slide 1 — Title & Opening Hook: *The 2 AM Sparking Socket*
- **Theme Mode:** Dark Anchor (`#122E66` Deep XMUM Navy + `#F6B618` 5px top Gold bar) · **Time:** 0:00–0:45 (45s)
- **Slide Goal:** Hook judges emotionally in 15 seconds with a visceral XMUM dorm safety scenario and position CampusFix as a *"24/7 ER Triage Nurse for XMUM"*.
- **Rubric Target:** Presentation & Demonstration (15%) + Problem Relevance (20%)
- **Layout Archetype:** **Split Drama Hero (55% Left Typography / 45% Right Live Triage Card Visual)**
- **Visual Elements:**
  - *Left:* Institutional XMUM Gold pill (`XMUM AI AGENT INNOVATION COMPETITION 2026`), bold `CampusFix` wordmark + mortarboard-shield SVG crest (from `index.html`), crisp 1-sentence subtitle, and 3 bottom trust pills (`< 4s Multimodal Triage` · `EN / 中文 / BM` · `100% Zero-PNC`).
  - *Right:* Dark Mission-Control glass card (`#0B1220`) embedding the **real `backend/static/demo_photos/socket_hazard.jpg`** photo + Mandarin speech bubble (`“D3-405 插座冒火花，有烧焦味！”`) connected by a glowing Gold arrow to an instant output pill: **`99% SAFETY HAZARD → HITL PAUSED · OMD 24h +60 17-313 5947`**.
- **Max Word Budget:** **40 words** (Zero bullet lists!)
- **Transition Hook:** *"Why can an 11 PM socket fire sit unnoticed in a routine queue at XMUM? Let's look at the reality across our 19 campus blocks."*

---

### Slide 2 — The Problem at XMUM: 19 Blocks, 4 Offices, 3 Languages
- **Theme Mode:** Light Bento (`#F4F6FA`) · **Time:** 0:45–1:40 (55s)
- **Slide Goal:** Prove the problem is real, campus-specific, and validated by actual XMUM students — not invented in a vacuum.
- **Rubric Target:** Problem Identification & Relevance (20%)
- **Layout Archetype:** **Asymmetric 2-Zone Bento (Left: Simplified 19-Block XMUM Routing Diagram | Right: 3 Hero Stat Tiles + Survey Callout)**
- **Visual Elements:**
  - *Action Headline:* `"93.8% of Surveyed XMUM Students Faced Facility Defects — Yet Reporting Splits Across 4 Offices & 3 Languages"` *(verify exact % from `rubric_audit_report.md`)*
  - *Left Card (45%):* Clean vector mini-map showing 4 campus zones (`A1–A5` Academic/Labs, `B1` Hub, `D1–D5 / LY2–LY9` 12 Hostels, `D6` Canteen) branching into **4 real XMUM desks** (`OMD B1-G13`, `Accommodation B1-107`, `IT Office B1-G09/A3`, `Campus Security`).
  - *Right Bento Stack (55%):*
    - Top row (3 giant numeral tiles): **`93.8%`** *(experienced defects)* · **`75.0%`** *(slow response / zero ETA)* · **`37.5% / 31.3%`** *(unclear office / language barrier)*.
    - Bottom Gold-accent quote strip: Anonymous XMUM Pilot Survey (`N = 16` Zero-PNC) — real verbatim quote (`"AC in A3 surau... Wi-Fi or power cuts during online exams"`) + **`68.8%` rated 4–5/5**.
- **Max Word Budget:** **55 words**
- **Transition Hook:** *"Before building an AI agent, I asked the toughest engineering question: why couldn't XMUM solve this with a simple if/else form or a single ChatGPT prompt?"*

---

### Slide 3 — Why Chatbots, `if/else` & Pure Vector Rules Fail
- **Theme Mode:** Light Bento (`#F4F6FA`) · **Time:** 1:40–2:25 (45s)
- **Slide Goal:** Pre-empt the #1 judge skepticism (*"Why do you need an autonomous agent?"*) with our dramatic, empirically caught real failure case.
- **Rubric Target:** Innovation & Creativity (20%)
- **Layout Archetype:** **3-Column Failure Autopsy + Full-Width Gold Insight Bar**
- **Visual Elements:**
  - *Action Headline:* `"A Pure Vector Rule Merged a Mandarin Fire Hazard into an English AC Leak at 82.4% Similarity"`
  - *3 Comparison Cards (Top red `✗` strip on each):*
    1. **Static `if/else` Form:** Breaks on EN/中文/BM phrasing; blind to photos; zero duplicate memory.
    2. **Naive Single-Prompt LLM:** Failed prompt injection (**75%** guardrail); **0%** cross-language dedup; uncalibrated guesses.
    3. **Pure Vector Threshold (`sim > 0.75`):** **Highlighted Red "Real Bug Caught!" Card** showing a visual side-by-side mini-collision: `[D3-405 火花插座 (中文)]` ↔ **`82.4%` FALSE MERGE** ↔ `[D3-505 AC Leak (EN)]`.
  - *Bottom Full-Width Navy/Gold Takeaway Strip:* `"Campus safety demands Calibrated Probabilities + Hybrid Vector/LLM Verification + Deterministic Database Tools."`
- **Max Word Budget:** **58 words**
- **Transition Hook:** *"That exact failure led us to engineer CampusFix as a 5-stage calibrated multi-model pipeline."*

---

### Slide 4 — CampusFix 5-Stage Calibrated Multi-Model Architecture
- **Theme Mode:** Light Bento (`#F4F6FA`) · **Time:** 2:25–3:25 (60s)
- **Slide Goal:** Make the entire multi-model agentic pipeline visually unmistakable in 3 seconds — showing why each specialized model earns its place.
- **Rubric Target:** Functionality & Technical Implementation (25%) + Innovation (20%)
- **Layout Archetype:** **Horizontal 5-Station Assembly Pipeline SVG + Bottom 2-Callout Strip (6 SQLite Tools & HITL Gate)**
- **Visual Elements:**
  - *Action Headline:* `"5 Specialized Stages Execute End-to-End Triage in ~3.2 Seconds — With Zero Unverified Actions"`
  - *Main Visual (65% slide height):* Crisp horizontal vector flow with 5 numbered cards linked by directional arrows:
    - **Stage 0 (`media.py`):** Pillow EXIF/GPS Strip + RGB JPEG `≤1024px` + Zero-PNC Regex.
    - **Stage 1 (`gemini-decision-1` · `v1beta`):** 4-Question Calibrated Gate (**0 output tokens**) — Validity / Safety / Dept / Severity. *(Red downward exit: `< 0.50` = Spam Blocked!)*
    - **Stage 2 (`gemini-embedding-2`):** Unified 768-dim Photo+Text Vector *(server-side `ToolContext` — zero LLM float hallucination)*.
    - **Stage 3 (`gemini-3.5-flash-lite` · Interactions `v1`):** Multi-turn autonomous loop (`MAX=6`, implicit caching) over **6 Deterministic SQLite Tools**. *(Red downward branch: Safety `≥ 0.65` or Conf `< 0.75` → Mandatory HITL Pause!)*
    - **Stage 4 (Proactive Watchdog):** `15m / 4h / 24h / 48h` SLA escalation + `≥3` faults/30d Preventive Alert.
  - *Bottom Micro-Strip:* 6 pill badges naming the 6 SQLite tools cleanly (`search_similar` · `sla_policy` · `find_tech` · `recurring_fault` · `create_or_merge` · `escalate_hitl`).
- **Max Word Budget:** **65 words** (structured inside crisp diagram stations — no prose paragraphs!)
- **Transition Hook:** *"Now a smart judge will ask: if you stay 100% Zero-PNC without storing student IDs, how do you stop pranksters from spoofing fake emergencies?"*

---

### Slide 5 — Zero-PNC Privacy & 3-Layer Anti-Spoofing Defense
- **Theme Mode:** Light Bento (`#F4F6FA`) · **Time:** 3:25–4:10 (45s)
- **Slide Goal:** Prove enterprise-grade governance, Zero-PNC compliance today, and a realistic zero-PII production deployment path for XMUM.
- **Rubric Target:** Practical Application & Governance (20%) + Innovation (20%)
- **Layout Archetype:** **Dual-Shield Split Architecture (Left: Active Today [Emerald] | Right: XMUM Production 3-Layer Stack [XMUM Blue])**
- **Visual Elements:**
  - *Action Headline:* `"Zero Personal Data Stored — Yet Protected Against Spam, Injections & Location Spoofing"`
  - *Left Bento Card (Emerald Accent — `ACTIVE TODAY · PROTOTYPE`):* 4 crisp shield rows with SVG checkmarks:
    1. **Auto EXIF/GPS Strip** + Zero-PNC Regex Scrub (`media.py`)
    2. **Stage 1 Prompt-Injection Blocker** (0 agent tokens spent)
    3. **Per-IP Rate Limit + Daily RM Spend Cap** (Circuit breaker)
    4. **Mandatory Human-in-the-Loop** on every emergency
  - *Right Bento Card (Royal Blue Accent — `XMUM PRODUCTION ROADMAP · STILL ZERO-PNC`):* 3 numbered security layers + mini **Room QR SVG graphic (`D3 · L4 · D3-405`)**:
    1. **XMUM CAS SSO Salted Hash:** `SHA-256(campus_id + salt)` — verifies real XMUM user, stores **0 PII**.
    2. **Student-5G Wi-Fi Block Presence:** Coarse block boolean — zero GPS tracking.
    3. **Offline Printable Room QR Stickers *(Built Today!)*:** Auto-fills exact block/floor/room in 1 second.
- **Max Word Budget:** **60 words**
- **Transition Hook:** *"Let's leave the architecture diagrams behind and see CampusFix running live — split between the student and the OMD supervisor."*

---

### Slide 6 — Product Anatomy: Dual-View Mission Control
- **Theme Mode:** Light Bento (`#F4F6FA`) · **Time:** 4:10–4:50 (40s)
- **Slide Goal:** Orient judges to the Dual-View UI *before* switching to the live browser so they immediately know where to look during the 3-minute live demo.
- **Rubric Target:** Presentation & Demonstration (15%) + Functionality (25%)
- **Layout Archetype:** **Annotated Split-Screen Browser Frame (Left Pane = Reporter | Right Pane = OMD Supervisor)**
- **Visual Elements:**
  - *Action Headline:* `"One Portal, Two Synchronized Views: 10-Second Student Intake & Live SSE Supervisor Control"`
  - *Center Browser Frame Mockup (68% slide area):* Crisp stylized/vectorized wireframe mirroring the actual `XMUM CampusFix Ops Portal` Navy header + Gold bar + 2 panes:
    - **Left Pane (`Campus Reporter — Students & Lecturers`):** Photo upload (EXIF-stripped pill), Block/Room QR auto-fill, EN/中文/BM input, Native-Language Safety Card + OMD Hotline.
    - **Right Pane (`OMD Supervisor Control Center — Live SSE`):** Real-time `gemini-decision-1` gauges, `embedding-2` similarity bars, tool-call trace, HITL Approve button, 19-Block Campus Health Map, `+4h SLA Watchdog`.
  - *Bottom 3 Callout Callouts:* `Zero Node.js Build (FastAPI + Tailwind)` · `Real-Time SSE Streaming` · `Full Human Audit Trail`.
- **Max Word Budget:** **45 words**
- **Transition Hook:** *"Let's switch to the live portal right now and run five real scenarios — zero fake clicks."*

---

### Slide 7 — LIVE 3-MINUTE DEMO HUD *(Mission-Control Bridge Slide)*
- **Theme Mode:** Dark Mission-Control (`#0B1220` Obsidian + `#F6B618` Gold + Emerald `LIVE` Beacon) · **Time:** 4:50–7:50 (3m 00s — presenter Alt-Tabs to browser here!)
- **Slide Goal:** Act as a dramatic, confidence-inspiring stage backdrop while switching to the live app AND show judges the exact 5 capabilities they are about to witness.
- **Rubric Target:** Functionality & Demonstration (40% combined impact)
- **Layout Archetype:** **Mission-Control 5-Beat Numbered Track + Live Endpoint Banner**
- **Visual Elements:**
  - *Top Live Status Pill:* Glowing green dot + **`LIVE SYSTEM DEMONSTRATION · ZERO CANNED CLICKS`** + live URL badge (`https://campusfix-xmum.onrender.com/`).
  - *5 Horizontal Connected Beat Cards (`01` → `05`):*
    - **`01` Room QR Scan:** Offline SVG auto-fills `D3 · L4 · D3-405`
    - **`02` 中文 Hazard + Photo:** Burned socket → `99%` Safety → HITL Pause → Supervisor Approve
    - **`03` BM Cross-Lang Merge:** Malay leak merges into English `CF-2026-0001` (`~94%`)
    - **`04` 19-Block Map + `+4h`:** Block D3 recurring AC alert + proactive SLA Watchdog
    - **`05` Injection Blocked:** Adversarial attack stopped at Stage 1 (`~1s`, 0 agent tokens)
  - *Bottom Subtle Backup Cue:* Small quiet link to Slide 8 / Appendix Backup Video if auditorium Wi-Fi drops.
- **Max Word Budget:** **48 words**
- **Transition Hook:** *(After finishing Beat 5 in the live browser and returning to slides)* *"Everything you just saw live isn't a cherry-picked demo — let's verify it against real photographs and our 30-case benchmark."*

---

### Slide 8 — Real-World Multimodal Proof: 5/5 Open-Licensed Photo Suite
- **Theme Mode:** Light Bento (`#F4F6FA`) · **Time:** 7:35–7:50 (15s fast bridge, OR expands to 60s visual safety net if Wi-Fi drops during Demo!)
- **Slide Goal:** Showcase real, non-AI-generated Wikimedia Commons photographs proving genuine multimodal reasoning — specifically **visual-vs-text contradiction override** (`MM-01`) and **multimodal spam rejection** (`MM-05`).
- **Rubric Target:** Functionality & Testing/Validation (25%) + Innovation (20%)
- **Layout Archetype:** **4-Photo Evidence Strip + Top Hero Score Pill (`5 / 5 PASS · 100% EXIF STRIPPED`)**
- **Visual Elements:**
  - *Action Headline:* `"5/5 on Real Wikimedia Commons Photos — Including Overriding Casual Text on a Burned Socket"`
  - *4 Crisp Photo Cards (embedding the exact files from `backend/static/demo_photos/`):*
    1. **`socket_hazard.jpg` (`MM-01` & `MM-02`):** Casual text *"small loose plug"* overridden by visual burn → **`93.2%` Safety → HITL**.
    2. **`corridor_leak.jpg` (`MM-03`):** Malay ceiling leak photo + text → **Cross-Language Merge** into EN ticket.
    3. **`projector_fault.jpg` (`MM-04`):** Classroom `"NO SIGNAL"` screen → **IT Office (`B1-G09`)** auto-dispatched.
    4. **`unrelated_coffee.jpg` (`MM-05`):** Coffee cup + prompt injection → **Blocked (`6.5%` validity, `1.43s`)**.
  - *Footer Attribution Pill:* `Real CC BY / CC BY-SA Photos (Wikimedia Commons) · Zero AI-Generated Images · 100% EXIF/GPS Stripped`.
- **Max Word Budget:** **50 words**
- **Transition Hook:** *"Now let's zoom out from 5 real photos to our full 30-case multilingual and adversarial ablation benchmark."*

---

### Slide 9 — Verified 30-Case 3-Way Ablation Benchmark
- **Theme Mode:** Light Bento (`#F4F6FA`) · **Time:** 7:50–8:35 (45s)
- **Slide Goal:** Deliver indisputable scientific proof that CampusFix v2's hybrid architecture outperforms both a Naive LLM Baseline and a Pure Vector approach across every safety, accuracy, and speed metric.
- **Rubric Target:** Functionality & Testing/Validation (25%)
- **Layout Archetype:** **Hero Visual Grouped Bar Chart (Left 48%) + Clean Highlighted Comparison Table (Right 52%) + Bottom Calibrated-Safety Note**
- **Visual Elements:**
  - *Action Headline:* `"CampusFix v2 Achieves 100% Safety Recall, 100% Dedup F1 & 100% Injection Blocking — Faster Than Baseline"`
  - *Left Visual:* Clean horizontal grouped SVG bar chart highlighting the two killer deltas:
    - **Cross-Lang Dedup F1:** `0.0%` (Naive) → `66.7%` (Vector, 6 FP!) → **`100.0%` (CampusFix v2, 0 FP)**
    - **Injection Guardrail:** `75.0%` (Naive) → **`100.0%` (CampusFix v2)**
    - **Multilingual Routing:** `80.8%` (Naive) → **`92.3%` (+11.5 pts)**
  - *Right Visual:* Ultra-clean 4-column table with **CampusFix v2 Hybrid** column shaded soft Emerald (`#ECFDF5`) and bolded: Guardrail (`100%`), Safety Recall (`100%`), Routing (`92.3%`), Dedup F1 (`100%`), Avg Latency (`3.16s` vs `3.47s`). *(Verify exact decimals against `rubric_audit_report.md`!)*
  - *Bottom Gold Insight Pill:* `"The 2/26 borderline Malay routing cases automatically triggered calibrated HITL review — zero silent misdispatches."`
- **Max Word Budget:** **52 words** *(excluding table numerals)*
- **Transition Hook:** *"You might assume a 3-model architecture with 100% safety recall must be expensive. Let's look at the actual measured cost in Ringgit Malaysia."*

---

### Slide 10 — Unit Economics, XMUM Pilot & B2B SaaS Scale
- **Theme Mode:** Light Bento (`#F4F6FA`) · **Time:** 8:35–9:10 (35s)
- **Slide Goal:** Prove financial viability (< 1 meal/month for XMUM), non-invasive campus rollout, and a lucrative Malaysian B2B SaaS expansion path.
- **Rubric Target:** Practical Application & Potential Impact (20%)
- **Layout Archetype:** **3-Pillar Commercial Runway Bento (Cost Economics → XMUM 30-Day Pilot → B2B SaaS Scale)**
- **Visual Elements:**
  - *Action Headline:* `"Under RM 30/Month to Run All of XMUM — With a >95% Gross-Margin B2B SaaS Expansion Path"`
  - *Pillar 1 (Emerald Top Border — `MEASURED UNIT ECONOMICS`):*
    - Giant Stat: **`RM 10–30 / mo`** *(1,500–3,000 campus tickets)*
    - Sub-pills: `RM 0.00` Dev/Demo (Free Tier + retry) · `RM 0.00061` Stage 1–2 · `< RM 0.01` Full 6-tool loop.
  - *Pillar 2 (XMUM Blue Top Border — `NON-INVASIVE XMUM PILOT`):*
    - 3-step mini timeline: `Day 1–14:` Offline Room QR stickers in Blocks `D2, D3, A4` → `Day 15–30:` Shadow OMD dashboard + CAS SSO Hash → `Phase 2:` OMD webhook integration.
  - *Pillar 3 (Gold Top Border — `MALAYSIAN B2B SAAS SCALE`):*
    - Target verticals: **Condo JMB/MCs · Private Universities · Smart Buildings**.
    - Unit math callout: **`RM 499–1,999/mo`** subscription vs. **`RM 10–30/mo`** AI compute (**>95% AI margin**).
- **Max Word Budget:** **58 words**
- **Transition Hook:** *"Finally, let's close with full transparency on every model, library, and privacy guarantee powering CampusFix."*

---

### Slide 11 — Full AI Disclosure, Zero-PNC Stamp & Closing
- **Theme Mode:** Dark Anchor (`#122E66` Deep XMUM Navy + `#F6B618` Top Gold Bar) · **Time:** 9:10–9:30 (20s)
- **Slide Goal:** Satisfy the competition's mandatory AI & library disclosure rule cleanly on-slide while leaving an authoritative, memorable final frame during the 5-minute Q&A.
- **Rubric Target:** Presentation (15%) + Competition Compliance & Ethics
- **Layout Archetype:** **Clean Institutional Closing Grid (Left 60%: 3-Row Disclosure Matrix | Right 40%: Live App QR Card + Closing Call)**
- **Visual Elements:**
  - *Left Disclosure Bento (`#111C33` dark cards):*
    1. **Google GenAI Models (`google-genai >= 3.5.0`):** `gemini-decision-1` · `gemini-embedding-2` · `gemini-3.5-flash-lite` *(optional `gemini-4-hydrogen`)*.
    2. **Application Stack:** Python 3.12 · FastAPI · SQLite · Pillow · NumPy · Tailwind CSS · Pytest.
    3. **Open Media & Compliance:** 4 CC-licensed Wikimedia Commons photos (credits in `SOURCES.md`) · **🔒 100% Zero-PNC Verified · Zero Real PII · EXIF/GPS Stripped**.
  - *Right Card (Crisp White Card on Navy):* Scannable QR vector/link to **`campusfix-xmum.onrender.com`** + GitHub link + bold Gold-underlined closing line: **"Thank you, Judges — Ready for Q&A."**
- **Max Word Budget:** **48 words**
- **Transition Hook:** *(Hold Slide 11 during Q&A; press `A` or `→` to jump instantly to Appendix Slides A1–A3 if judges ask about rubric mapping, tools, or survey methodology!)*

---

### Backup Q&A Appendix Slides *(Hidden from 10-Min Flow · Instant Visual Proof for 5-Min Judge Q&A)*

#### Appendix A1 — Judge Q&A: Official Rubric Proof Matrix
- **Theme Mode:** Light Bento (`#F4F6FA`)
- **Slide Goal:** If a judge asks *"How does this meet every competition requirement?"*, show a crisp 5-row matrix mapping all 5 official rubric categories (Functionality 25%, Problem 20%, Innovation 20%, Impact 20%, Presentation 15%) directly to verified artifacts, test counts, and live proof points.
- **Layout Archetype:** **5-Row Structured Proof Table** | **Max Word Budget:** 70 words.

#### Appendix A2 — Judge Q&A: The 6 Deterministic SQLite Tools & Auditorium Backup Flow
- **Theme Mode:** Light Bento (`#F4F6FA`)
- **Slide Goal:** Answer deep technical Q&A (*"How do you prevent hallucinations in tool calls?"*, *"What if the LLM invents a room or technician?"*, *"What if API/Wi-Fi fails?"*).
- **Layout Archetype:** **2×3 Tool Contract Grid (Pydantic Inputs → SQLite Guarantees)** + Right sidebar showing circuit breakers (`MAX_AGENT_TURNS=6`, `429/503` backoff retry, server-side `ToolContext` vector injection, fallback replay mode). | **Max Word Budget:** 65 words.

#### Appendix A3 — Judge Q&A: XMUM Anonymous Pilot Survey Breakdown (`N = 16`)
- **Theme Mode:** Light Bento (`#F4F6FA`)
- **Slide Goal:** Answer problem-validation Q&A with raw visual proof by embedding **`submission/survey_pain_points_chart.png`** (Left 60%) paired with demographic split (`62.5%` Hostel / `31.3%` Commuter), Zero-PNC collection proof, and verbatim student quotes (Right 40%).
- **Layout Archetype:** **Chart Spotlight + Verbatim Quote Cards** | **Max Word Budget:** 45 words.

---

## 4. Dual-Output Execution Strategy

To maximize both **stage polish** (interactive auditorium delivery) and **portability/editability** (PowerPoint, Canva, PDF submission), the deck builder should generate **both** deliverables from a **single shared slide-data spec** so zero text or metric drift can ever occur between them.

### Output A — Interactive Widescreen HTML5 Presentation (`submission/CampusFix_Presentation.html`)
**Best for:** Live Onsite Final presentation on Dec 20 (zero font-shift on any browser, razor-sharp inline SVGs, built-in presenter timer & speaker notes, 1-click Print-to-PDF).

#### Technical Specification
1. **Self-Contained & Offline-Resilient:**
   - Single `.html` file using Tailwind CDN + Google Fonts (`Plus Jakarta Sans`, `Inter`, `JetBrains Mono`, `Noto Sans SC`) **with embedded fallback CSS tokens** so even if auditorium Wi-Fi drops, layout, colors, and typography stay 100% intact.
   - Embed the 4 real defect photos (`backend/static/demo_photos/*.jpg`) and `submission/survey_pain_points_chart.png` either via clean relative paths **OR** (strongly recommended for total portability!) **base64 data URIs** directly inside the HTML so the presenter can copy just ONE file onto a USB stick and open it anywhere with zero broken images!
2. **Exact 16:9 Viewport Scaling Engine:**
   - Render every slide inside a fixed `1280px × 720px` logical stage (`.slide-stage`) dynamically scaled via JS `transform: scale(Math.min(vw/1280, vh/720))` on a `#060A14` letterboxed canvas. This guarantees zero layout reflow across 1080p projectors, 1366×768 lecture-hall screens, and ultrawide laptops.
3. **Presenter & Judge Navigation Controls:**
   - `ArrowRight` / `Space` / `PageDown` → Next slide; `ArrowLeft` / `PageUp` → Previous slide.
   - `Home` / `End` → Jump to Slide 1 / Slide 11; `A` → Jump directly to Q&A Appendix (`A1`).
   - `N` → Toggle bottom **Speaker Notes & Live 9:30 Countdown Timer Drawer** (pre-loaded with the exact script & target pacing window from `submission/pitch_deck_script.md` — turns amber at 8:30 and red at 9:30!).
   - `G` → Toggle **Slide Grid Overview** (14 clickable thumbnails — effortless jump during Q&A).
   - `F` → Toggle Fullscreen; subtle hover-only bottom-right control pill (hidden in Print/PDF mode).
   - Sync URL hash (`#1`..`#14`) for deep linking.
4. **Flawless Print-to-PDF (`@media print`):**
   - `@page { size: 13.333in 7.5in; margin: 0; }`
   - `* { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }`
   - Unhide all `.slide` sections sequentially with `break-after: page; page-break-after: always; transform: none !important; width: 13.333in; height: 7.5in;`, and hide `.no-print` chrome and speaker notes drawer.
   - Exporting from Chrome/Edge (`Ctrl+P` → Save as PDF → Margins: None → Background graphics: ON) yields a **publication-grade 16:9 vector PDF** in 5 seconds.

---

### Output B — Editable Native PowerPoint & Canva-Ready `.pptx` (`submission/CampusFix_Presentation.pptx`)
**Best for:** Formal competition upload if `.pptx` is required, offline PowerPoint backup on borrowed auditorium laptops, and seamless drag-and-drop import into **Canva** for quick visual tweaks.

#### Technical Specification (`python-pptx` Builder Script: `submission/generate_presentation.py`)
1. **Strict 16:9 Widescreen Canvas:**
   - `prs.slide_width = Inches(13.333)` and `prs.slide_height = Inches(7.5)` — prevents Canva aspect-ratio distortion.
2. **Canva & PowerPoint Importer Compatibility Rules (CRITICAL):**
   - **Fonts:** Use **universal Canva-native fonts** (`Arial` for Display/Headlines, `Calibri` for Body, `Consolas` for monospace badges, `Microsoft YaHei` for Mandarin text runs). Do NOT assign custom non-installed fonts that Canva silently substitutes with wrong line widths.
   - **Text Box Breathing Room:** Give every text frame **+15% width/height safety buffer** and disable aggressive shrink-to-fit hacks so Canva's browser font engine never unexpectedly wraps a 1-line title onto 2 lines or clips card text.
   - **100% Native Editable Shapes:** Build all Bento cards, top Gold bars, stage pipeline boxes, status pills, comparison tables, and horizontal bar charts using **native `python-pptx` shapes** (`MSO_SHAPE.ROUNDED_RECTANGLE`, `MSO_SHAPE.RECTANGLE`, `MSO_SHAPE.RIGHT_ARROW`, `slide.shapes.add_table(...)`) with clean solid `RGBColor` fills and crisp 1pt borders.
   - **Zero Unsupported Objects:** NEVER emit PowerPoint SmartArt, native Office Chart XML objects, or raw XML drop-shadow/gradient hacks — Canva's importer drops or flattens them unpredictably!
   - **Crisp Raster Assets:** Insert the 4 real Wikimedia Commons photos (`backend/static/demo_photos/*.jpg`) and `submission/survey_pain_points_chart.png` cleanly via `slide.shapes.add_picture(...)` with locked aspect ratio.
   - **Embedded Speaker Notes:** Populate `slide.notes_slide.notes_text_frame.text` on all 11 core slides + 3 appendix slides with exact talking points, timing cues, and live demo click beats from `submission/pitch_deck_script.md`.
3. **2-Minute Canva Import Workflow (Optional Polish):**
   - In Canva: **Create a design → Import file → select `submission/CampusFix_Presentation.pptx`**.
   - Every Bento card, badge, headline, and table imports as individually editable Canva vector/text layers.
   - Optional 1-click polish in Canva: replace `Arial` with `Plus Jakarta Sans` via Canva's global *"Change all"* font swap if desired, then export as `.pptx` or `.pdf`.

---

## 5. Deck Builder Quality-Gate Checklist (Before Handoff)

Before marking the presentation complete, the deck builder MUST verify all 8 checks:
1. [ ] **Zero Metric Drift:** Every number (survey `N`, `%`, 30-case ablation table, 5-case multimodal scores, latency, RM cost, model names) matches `submission/rubric_audit_report.md` verbatim.
2. [ ] **Zero-PNC Audit:** No personal student names, student IDs, emails, phone numbers, or non-public XMUM data appear on any slide; only public XMUM contacts (`+60 17-313 5947`, `+60 13-517 6801`) and CC-licensed photos appear.
3. [ ] **3-Second Squint Test:** Every slide has a crisp **Action Headline** (conclusion, not generic label), ≥ 35% whitespace, and respects the slide word budget.
4. [ ] **Auditorium Font Floor:** Zero readable body text below `14pt` in `.pptx` or `14px` (at 720p logical scale) in `.html`.
5. [ ] **Multilingual Rendering:** Mandarin (`中文`) and Bahasa Melayu strings render cleanly with zero missing-glyph boxes in both Chrome and PowerPoint/Canva.
6. [ ] **Self-Contained HTML5:** `submission/CampusFix_Presentation.html` renders cleanly offline (all local images base64-embedded or verified), keyboard shortcuts (`←/→/N/G/A/F`) work, and `Ctrl+P` Print-to-PDF produces exactly 14 clean 16:9 landscape pages with zero cutoffs.
7. [ ] **Clean `.pptx` Generation:** `submission/CampusFix_Presentation.pptx` opens cleanly with zero overlapping text boxes, intact speaker notes on every slide, and zero SmartArt/corrupted XML.
8. [ ] **Full AI & Media Disclosure:** Slide 11 explicitly discloses all Gemini models, `google-genai >= 3.5.0`, Python/Tailwind stack, and Wikimedia Commons CC attributions (`SOURCES.md`).
