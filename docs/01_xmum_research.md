# XMUM Operations & Student Life Research Brief
*Competition: XMUM AI Agent Innovation Competition 2026 (IEC)*
*Submission Deadline: 16 December 2026 | Final Pitch: 20 December 2026*
*Data Compliance: 100% Publicly Sourced Information (Zero PNC Data)*

---

## 1. How XMUM Operates (Digital Systems & Key Offices)

Xiamen University Malaysia (Bandar Sunsuria, Sepang) runs across **10 academic schools**, **20+ administrative offices** (many physically clustered in **Block B1 #103 and #107**), and **6+ separate web portals**:

| Portal / Office | URL / Contact | Core Function |
|---|---|---|
| **Moodle (LMS)** | `l.xmu.edu.my` | Course materials, assignments, announcements |
| **XMUM E-Services** | `eservices.xmu.edu.my` | Campus user services, meetings, internal workflows |
| **AskA Helpdesk** | `app.xmu.edu.my/aska` | IT, Library, and general campus enquiries |
| **OMD Maintenance Portal** | `app.xmu.edu.my/Maintenance` / `xmum.omd@xmu.edu.my` | Facility defects, dorm/classroom repairs (24h hotline: `+6017-313 5947`) |
| **Library & Book Transfer** | `linc.xmu.edu.my` / `app.xmu.edu.my/BookTransfer` | Library resources, IT/Wi-Fi info, book requests |
| **Academic Affairs & Exam Unit** | `xmumac@xmu.edu.my` / `xmumexam.degree@xmu.edu.my` | Course add/drop, programme transfer, deferment, exam appeals, graduation (min CGPA 2.0) |
| **ECA Unit (60+ Clubs)** | `ECA@xmu.edu.my` (Block B1 #103) | Club registration, event proposals, activity funding, venue approval |
| **Student Accommodation (AO)** | `studentaccommodation@xmu.edu.my` (Block B1 #107) | Hostel assignments, strict hostel rules, key/lockout fines, room changes |
| **International Student Affairs (ISAO)** | `internationaloffice@xmu.edu.my` (Block B1 #107) | EMGS student pass/eVAL, medical screening, i-Kad, insurance, visa renewal/cancellation |
| **Career Services (CSO)** | `careerservices@xmu.edu.my` (Block B1 #107) | Career fairs, mock interviews, internship & recruitment prep |

---

## 2. Real Student & Operational Pain Points (Public Sources)

1. **Fragmented Bureaucracy & Strict Procedural Rules**
   - Students bounce between Academic Affairs, Finance, Accommodation, ECA, and ISAO with strict forms and hard deadlines.
   - Example: **Course add/drop** is restricted to 2 weeks (long sem) / 1 week (short sem); **programme transfer** requires approval 2 weeks before semester end.
2. **Heavy Club Event Compliance Burden (ECA — 60+ Active Clubs)**
   - Every student club event requires a **12-section formal Event Proposal** (theme, intro/speaker profiles, objectives, date/venue, attendees, itinerary/layout, VVIP list, committee, budget breakdown, publicity, timeline, president + advisor signatures) plus funding forms and poster designs.
   - Hard deadlines: **1 month prior** for Major Events (200+ attendees or external collaboration) and **2 weeks prior** for Minor Events. Venue/equipment booking happens across separate departments only *after* approval.
3. **Facility Maintenance, Hostel Rules & Campus Safety Responsiveness**
   - Hostel policies are strict (visitor rules, room changes, lockout fines), and students/parents care deeply about fast, reliable campus maintenance and emergency/safety triage.
4. **Multilingual & Integration Friction**
   - XMUM has a unique mix of Malaysian local students, Mainland Chinese students, and non-Mandarin international students. Non-Mandarin speakers frequently report friction navigating campus life, notices, and services.
5. **High Academic & Curriculum Complexity**
   - Example (B.Eng. AI): **141 total credits**, **10 MPU credits (U1–U4)**, **12-credit mandatory Industrial Training**, minimum **CGPA 2.0** to graduate, plus **top 10–13% cohort ranking** pressure to maintain scholarships.

---

## 3. Top 4 Candidate AI Agent Concepts (Scored Against Competition Rubric)

### Option A: **ECA-Flow** — Autonomous Student Club Event Proposal & Compliance Agent
- **Target Users:** XMUM's 60+ student clubs/societies & ECA Unit (B1 #103)
- **What the Agent Actually Does:**
  1. Accepts rough event notes / draft / budget / poster from a club committee member.
  2. Plans & executes deterministic verification tools: classifies Major vs. Minor event, validates the 1-month / 2-week XMUM lead-time rule, checks academic calendar & mock venue availability, audits all **12 mandatory XMUM proposal sections**, and checks budget math/policy anomalies.
  3. Iteratively self-corrects missing sections and proposes compliant alternative dates/venues if a rule is violated.
  4. Pauses at a **Human-in-the-Loop Approval Gate** (President/Advisor review of flagged risks).
  5. Generates a ready-to-submit **formatted Word (`.docx`) Proposal + Budget Sheet + Pre-routed ECA/OMD emails**.
- **Rubric Strengths:** Extreme XMUM relevance, zero PNC risk, unmistakable agentic autonomy, easy to validate with real XMUM club members.

### Option B: **CampusFix / OMD-Pulse** — Multimodal & Multilingual Campus Maintenance Triage Agent
- **Target Users:** XMUM hostel/campus residents, OMD (`app.xmu.edu.my/Maintenance`), and Accommodation Office (B1 #107)
- **What the Agent Actually Does:**
  1. Accepts a **photo + short report in English, Mandarin, or Bahasa Melayu**.
  2. Vision + Reasoning Agent classifies defect type & safety severity (Emergency Safety Hazard vs. Urgent vs. Routine).
  3. Queries open-ticket database to detect & merge duplicates in the same block/floor (preventing OMD ticket spam).
  4. Determines the right department (OMD vs. Accommodation vs. IT vs. Security), checks technician shift availability & SLA targets, and schedules a repair slot.
  5. Pauses at a **Human-in-the-Loop Supervisor Gate** for high-severity safety escalations or dispatches routine work orders + sends bilingual resident updates + auto-escalates overdue SLAs.
- **Rubric Strengths:** Stunning visual multimodal live demo, solves XMUM's multilingual reality, massive commercial scalability to condos/campuses/offices.

### Option C: **GradPath AI** — Academic Credit, MPU & Graduation Audit Agent
- **Target Users:** XMUM undergraduates (piloted on B.Eng. AI — 141 credits, MPU U1–U4, 12-credit internship) & Academic Advisors
- **What the Agent Actually Does:**
  1. Takes an anonymous checklist of completed course codes (zero PNC / no student IDs).
  2. Runs deterministic prerequisite-graph & credit-audit tools (141 credits, MPU U1–U4, Industrial Training eligibility, add/drop & transfer deadlines).
  3. Simulates semester-by-semester plans to prevent delayed graduation and flags scholarship/CGPA risks.
  4. Generates a verified study plan & pre-drafted Academic Affairs / Advisor email after student approval.
- **Rubric Strengths:** Personal to your own major (B.Eng. AI!), strong deterministic tool verification. *Risk:* Narrower visual "wow" than Options A or B unless paired with rich interactive timetable/graph visualization.

### Option D: **XMU-Bridge** — Multilingual Multi-Office Student Workflow & Triage Agent
- **Target Users:** International & new XMUM students navigating ISAO/EMGS, Accommodation, Finance, and Academic Affairs
- **What the Agent Actually Does:**
  1. Accepts a complex multi-office student situation in EN/CN/BM (e.g., "I need to defer next semester, cancel my hostel room, and check what happens to my EMGS visa").
  2. Breaks the single request into a **cross-office dependency plan** (Academic Affairs → ISAO/EMGS → Accommodation → Finance).
  3. Verifies official handbook rules, deadlines, required forms, and fine/visa traps for each office.
  4. Generates a sequenced checklist + tailored draft emails to each exact XMUM office after human review.
- **Rubric Strengths:** Directly attacks XMUM's #1 student complaint (fragmented offices + Mandarin/English barrier). *Risk:* Needs clear tool/state actions so judges don't mistake it for a smart FAQ chatbot.
