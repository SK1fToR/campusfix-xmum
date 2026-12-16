# CampusFix — Locked Production Design System ("Minimal Clarity · Radiant Split Glass")

> **Status:** Locked & Implemented in `backend/static/` (`index.html`, `styles.css`, `app.js`)  
> **Architecture:** Full-viewport **Radiant Split Glass** (frosted warm acrylic over radiant tangerine orb, ceramic white right plane, pinched CTA pill + orb) paired with hairline architectural data surfaces for `OMD` and `Proof`.  
> **Navigation (5-Tab Top Pill Track):** `Report` · `Track` · `OMD` · `Inspector` · `Proof`

---

## 1. Psychological & Architectural Rationale

| Psychological Principle | How "Minimal Clarity · Radiant Split Glass" Implements It |
|---|---|
| **Visceral Calm & Physical Grounding** *(Don Norman)* | Warm Sand (`#F4EFEA`) & Ceramic White (`#FFFFFF`) mirror physical campus stone/architecture instead of sterile hospital white or cold bureaucratic navy, cutting UI chrome and copy by ~85%. |
| **Zero-Friction Triage Under Stress** *(Hick's Law)* | The 50/50 split-glass `Report` stage leads with a single frosted location pill, 8 single-label category chips (`Aircon`, `Electrical`, `Plumbing`, `Wi-Fi / AV`, `Door / RFID`, `Furniture`, `Lift`, `Gym`), a unified composer/photo dropzone, and a collapsed bottom `Me too (+1)` duplicate radar. |
| **Operational Transparency & Labor Illusion** *(Buell & Norton)* | The `Inspector` (44/56 split) pairs the student receipt with the Matte Obsidian **3-Model Pipeline** header, high-contrast 4-stage chips (`Privacy`, `Decision`, `Embed`, `Agent`), calibrated `Decision 1` probability bars, and live SSE reasoning/tool trace. |
| **Anti-Black-Hole Chronological Proof** *(GOV.UK / FixMyStreet)* | The 38/62 split `Track` view pairs a Matte Obsidian ticket header with a connected 4-step hairline track (`Logged` · `Verified` · `Dispatched` · `Resolved`) and left-rail chronological timeline showing real crew ownership. |
| **Calibrated Figure-Ground Segregation** *(OMD Staff & Judges)* | Action surfaces stay light Warm Sand/Ceramic; high-signal headers and active HITL alert cells use Matte Obsidian (`#18181B`); Signal Tangerine (`#F96316`) marks primary actions and active dispatch; Safety Crimson (`#DC2626`) is strictly reserved for Level 4 Emergencies. |

---

## 2. Locked Typography (Strict 2-Font Ceiling + 3-Size Body Scale)

- **Display / Headings / KPIs:** `Plus Jakarta Sans` (`500`, `600`, `700`, `800`; `-0.025em` tracking)
- **UI / Body / Tables / Numerals:** `Inter` (`400`, `500`, `600`, `700`; `font-variant-numeric: tabular-nums`)
- **Trilingual Fallback:** `Noto Sans SC` appended silently for Mandarin (`中文`) reports alongside English and Bahasa Melayu (`BM`).
- **Body Scale:** `--text-heading: 1.125rem`, `--text-body: 0.9375rem`, `--text-sm: 0.8125rem`.

---

## 3. Locked Color Palette (Warm Sand & Radiant Tangerine / Matte Obsidian)

### Light Mode (`html.theme-light` — Default)
- **Canvas:** `#F4EFEA` (`--bg-page` Warm Sand)
- **Primary Surface:** `#FFFFFF` (`--bg-surface` Ceramic White)
- **Recessed Well:** `#EAE3DA` (`--bg-subtle` Travertine)
- **Hairline / Strong Border:** `#DCD3C8` / `#C7BCB0`
- **Frosted Acrylic:** `rgba(244, 239, 234, 0.74)` + `backdrop-filter: blur(48px)`
- **Matte Obsidian:** `#18181B` (`--obsidian`, well `#242429`)
- **Primary / Secondary / Muted Ink:** `#18181B` / `#4B4845` / `#706B65`
- **Primary Dispatch Action:** `#F96316` (`--accent` Radiant Tangerine, hover `#D84E08`, orb `#FF6B1A`)
- **Verified / Stage Done:** `#E5EAE0` (`--sage`) + `#15803D` ink (WCAG AA+ contrast on Ceramic White)
- **Active Stage / Apricot Wash:** `#FFF3EB` (`--apricot-bg`, border `#FDBA74`, ink `#9A3412`)
- **L4 Emergency Crimson (Strict Semantic Reserve):** `#DC2626`

### Dark Mode (`html.theme-dark` — Matte Obsidian Studio)
- **Canvas:** `#111114` | **Primary Surface:** `#18181B` | **Recessed Well:** `#242429`
- **Borders:** `#2E2E36` / `#3F3F49` | **Ink:** `#F4EFEA` / `#D6CFC7` / `#A19B93`
- **Accent:** `#F96316` | **Stage Active:** `#FDBA74` on `rgba(249, 99, 22, 0.16)` | **Stage Done:** `#86EFAC` on `rgba(16, 185, 129, 0.16)`
