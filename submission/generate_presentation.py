"""Generate CampusFix Native PowerPoint & Canva-Ready Presentation Deck.

Outputs:
  - submission/CampusFix_Presentation.pptx (14 slides: 11 Core + 3 Q&A Appendix)
  - submission/charts/qr_room_d3_405.png   (Offline ISO/IEC 18004 scannable Room QR)
  - submission/charts/qr_live_app.png      (Offline ISO/IEC 18004 scannable Live App QR)

Design System: "XMUM Institutional Bento x Dark Mission-Control Contrast"
Single Source of Truth for Metrics: submission/rubric_audit_report.md (Section 4)
Canva/PowerPoint Compatibility: 100% native editable shapes, universal fonts
(Arial / Calibri / Consolas / Microsoft YaHei), zero SmartArt, zero Chart XML.
"""

from __future__ import annotations

import re
import sys
from pathlib import Path
from typing import Iterable

from PIL import Image, ImageDraw
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.util import Inches, Pt

# Ensure workspace root is importable for backend.app.qr
REPO_ROOT = Path(__file__).resolve().parent.parent
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from backend.app.qr import encode_qr_matrix  # noqa: E402

SUBMISSION_DIR = REPO_ROOT / "submission"
CHARTS_DIR = SUBMISSION_DIR / "charts"
PHOTOS_DIR = REPO_ROOT / "backend" / "static" / "demo_photos"
SURVEY_CHART_PATH = SUBMISSION_DIR / "survey_pain_points_chart.png"
OUTPUT_PPTX_PATH = SUBMISSION_DIR / "CampusFix_Presentation.pptx"

# ---------------------------------------------------------------------------
# 16:9 Widescreen Canvas & Design Tokens (harmonized with styles.css & Brief #4)
# ---------------------------------------------------------------------------
SLIDE_W = 13.333
SLIDE_H = 7.500
MARGIN_X = 0.55
USABLE_W = SLIDE_W - 2 * MARGIN_X  # 12.233"

C_NAVY = RGBColor(0x12, 0x2E, 0x66)         # #122E66 Institutional Hero Navy
C_OBSIDIAN = RGBColor(0x0B, 0x12, 0x20)     # #0B1220 Mission-Control Obsidian
C_DARK_CARD = RGBColor(0x11, 0x1C, 0x33)    # #111C33 Dark Bento Card
C_DARK_BORDER = RGBColor(0x24, 0x34, 0x56)  # #243456 Dark Card Hairline
C_BLUE = RGBColor(0x1C, 0x44, 0x9C)         # #1C449C XMUM Royal Blue
C_GOLD = RGBColor(0xF6, 0xB6, 0x18)         # #F6B618 Heritage Gold
C_BG_LIGHT = RGBColor(0xF4, 0xF6, 0xFA)     # #F4F6FA Light Slide Canvas
C_WHITE = RGBColor(0xFF, 0xFF, 0xFF)        # #FFFFFF Pure Card Surface
C_BORDER = RGBColor(0xCB, 0xD5, 0xE1)       # #CBD5E1 Light Card Border
C_INK = RGBColor(0x0F, 0x17, 0x2A)          # #0F172A Primary Ink
C_MUTED = RGBColor(0x47, 0x55, 0x69)        # #475569 Secondary Ink (WCAG AA)
C_SLATE = RGBColor(0x94, 0xA3, 0xB8)        # #94A3B8 Neutral Baseline Bar
C_DARK_TEXT = RGBColor(0xF8, 0xFA, 0xFC)    # #F8FAFC Primary Dark-Slide Text
C_DARK_MUTED = RGBColor(0xCB, 0xD5, 0xE1)   # #CBD5E1 Secondary Dark-Slide Text

C_RED = RGBColor(0xDC, 0x26, 0x26)          # #DC2626 Safety Red
C_RED_BG = RGBColor(0xFE, 0xF2, 0xF2)       # #FEF2F2 Soft Red Tint
C_RED_BORDER = RGBColor(0xFC, 0xA5, 0xA5)   # #FCA5A5 Red Border

C_GREEN = RGBColor(0x05, 0x96, 0x69)        # #059669 Verified Emerald
C_GREEN_BG = RGBColor(0xEC, 0xFD, 0xF5)     # #ECFDF5 Soft Emerald Tint
C_GREEN_BORDER = RGBColor(0x6E, 0xE7, 0xB7) # #6EE7B7 Emerald Border

C_AMBER = RGBColor(0xD9, 0x77, 0x06)        # #D97706 Caution Amber
C_AMBER_BG = RGBColor(0xFF, 0xFB, 0xEB)     # #FFFBEB Soft Amber/Gold Tint
C_AMBER_BORDER = RGBColor(0xFC, 0xD3, 0x4D) # #FCD34D Amber Border

C_BLUE_BG = RGBColor(0xEF, 0xF6, 0xFF)      # #EFF6FF Soft Blue Tint
C_BLUE_BORDER = RGBColor(0x93, 0xC5, 0xFD)  # #93C5FD Blue Border
C_ROW_ALT = RGBColor(0xF8, 0xFA, 0xFC)      # #F8FAFC Subtle Table Zebra

FONT_HEAD = "Arial"
FONT_BODY = "Calibri"
FONT_MONO = "Consolas"
FONT_CJK = "Microsoft YaHei"

CJK_PATTERN = re.compile(r"([\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]+)")


# ---------------------------------------------------------------------------
# Offline Scannable QR PNG Asset Generator (Pure-Python ISO/IEC 18004)
# ---------------------------------------------------------------------------
def generate_qr_png(
    data: str,
    out_path: Path,
    *,
    module_rgb: tuple[int, int, int] = (18, 46, 102),
    bg_rgb: tuple[int, int, int] = (255, 255, 255),
    scale: int = 12,
    quiet_zone: int = 3,
) -> Path:
    """Render a crisp, scannable QR PNG using CampusFix's offline qr.py encoder."""
    out_path.parent.mkdir(parents=True, exist_ok=True)
    matrix = encode_qr_matrix(data)
    dim = len(matrix)
    total = dim + quiet_zone * 2
    img_px = total * scale
    img = Image.new("RGB", (img_px, img_px), bg_rgb)
    draw = ImageDraw.Draw(img)
    for r, row in enumerate(matrix):
        for c, bit in enumerate(row):
            if bit:
                x0 = (c + quiet_zone) * scale
                y0 = (r + quiet_zone) * scale
                draw.rectangle([x0, y0, x0 + scale - 1, y0 + scale - 1], fill=module_rgb)
    img.save(out_path, format="PNG")
    return out_path


# ---------------------------------------------------------------------------
# Modular Native python-pptx Helper Primitives (100% Canva-Safe)
# ---------------------------------------------------------------------------
def set_slide_bg(slide, color: RGBColor) -> None:
    fill = slide.background.fill
    fill.solid()
    fill.fore_color.rgb = color


def add_cjk_safe_runs(
    paragraph,
    text: str,
    *,
    font_name: str = FONT_BODY,
    size_pt: float = 14,
    bold: bool = False,
    italic: bool = False,
    color: RGBColor = C_INK,
) -> None:
    """Split Latin vs CJK runs so Mandarin uses Microsoft YaHei with zero missing glyphs."""
    parts = CJK_PATTERN.split(text)
    for part in parts:
        if not part:
            continue
        run = paragraph.add_run()
        run.text = part
        run.font.name = FONT_CJK if CJK_PATTERN.fullmatch(part) else font_name
        run.font.size = Pt(size_pt)
        run.font.bold = bold
        run.font.italic = italic
        run.font.color.rgb = color


def add_textbox(
    slide,
    x: float,
    y: float,
    w: float,
    h: float,
    text: str = "",
    *,
    font_name: str = FONT_BODY,
    size_pt: float = 14,
    bold: bool = False,
    italic: bool = False,
    color: RGBColor = C_INK,
    align: PP_ALIGN = PP_ALIGN.LEFT,
    valign: MSO_ANCHOR = MSO_ANCHOR.TOP,
    margin_lr: float = 0.04,
    margin_tb: float = 0.02,
    line_spacing: float = 1.15,
):
    tb = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = valign
    tf.margin_left = Inches(margin_lr)
    tf.margin_right = Inches(margin_lr)
    tf.margin_top = Inches(margin_tb)
    tf.margin_bottom = Inches(margin_tb)
    if text:
        lines = text.split("\n")
        for idx, line in enumerate(lines):
            p = tf.paragraphs[0] if idx == 0 else tf.add_paragraph()
            p.alignment = align
            p.line_spacing = line_spacing
            add_cjk_safe_runs(
                p,
                line,
                font_name=font_name,
                size_pt=size_pt,
                bold=bold,
                italic=italic,
                color=color,
            )
    return tb


def add_rect(
    slide,
    x: float,
    y: float,
    w: float,
    h: float,
    *,
    fill: RGBColor | None = C_WHITE,
    border: RGBColor | None = None,
    border_pt: float = 1.0,
    rounded: bool = False,
    radius: float = 0.06,
):
    shape_type = MSO_SHAPE.ROUNDED_RECTANGLE if rounded else MSO_SHAPE.RECTANGLE
    shp = slide.shapes.add_shape(shape_type, Inches(x), Inches(y), Inches(w), Inches(h))
    if rounded and len(shp.adjustments) > 0:
        shp.adjustments[0] = radius
    if fill is not None:
        shp.fill.solid()
        shp.fill.fore_color.rgb = fill
    else:
        shp.fill.background()
    if border is not None:
        shp.line.color.rgb = border
        shp.line.width = Pt(border_pt)
    else:
        shp.line.fill.background()
    shp.shadow.inherit = False
    return shp


def add_pill(
    slide,
    x: float,
    y: float,
    w: float,
    h: float,
    text: str,
    *,
    fill: RGBColor,
    text_color: RGBColor,
    border: RGBColor | None = None,
    font_name: str = FONT_HEAD,
    size_pt: float = 12,
    bold: bool = True,
    align: PP_ALIGN = PP_ALIGN.CENTER,
):
    shp = add_rect(
        slide, x, y, w, h, fill=fill, border=border, border_pt=1.0, rounded=True, radius=0.35
    )
    tf = shp.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    tf.margin_left = Inches(0.08)
    tf.margin_right = Inches(0.08)
    tf.margin_top = Inches(0.02)
    tf.margin_bottom = Inches(0.02)
    p = tf.paragraphs[0]
    p.alignment = align
    add_cjk_safe_runs(p, text, font_name=font_name, size_pt=size_pt, bold=bold, color=text_color)
    return shp


def add_arrow(
    slide,
    x: float,
    y: float,
    w: float,
    h: float,
    *,
    direction: str = "right",
    fill: RGBColor = C_BLUE,
):
    shape_map = {
        "right": MSO_SHAPE.RIGHT_ARROW,
        "down": MSO_SHAPE.DOWN_ARROW,
    }
    shp = slide.shapes.add_shape(shape_map[direction], Inches(x), Inches(y), Inches(w), Inches(h))
    shp.fill.solid()
    shp.fill.fore_color.rgb = fill
    shp.line.fill.background()
    shp.shadow.inherit = False
    return shp


def add_bento_card(
    slide,
    x: float,
    y: float,
    w: float,
    h: float,
    *,
    fill: RGBColor = C_WHITE,
    border: RGBColor = C_BORDER,
    top_accent: RGBColor | None = None,
    left_accent: RGBColor | None = None,
    radius: float = 0.05,
):
    card = add_rect(
        slide, x, y, w, h, fill=fill, border=border, border_pt=1.0, rounded=True, radius=radius
    )
    if top_accent is not None:
        add_rect(slide, x + 0.08, y + 0.01, w - 0.16, 0.07, fill=top_accent, border=None)
    if left_accent is not None:
        add_rect(slide, x + 0.01, y + 0.08, 0.07, h - 0.16, fill=left_accent, border=None)
    return card


def add_fitted_picture(
    slide,
    img_path: Path,
    x: float,
    y: float,
    max_w: float,
    max_h: float,
    *,
    center: bool = True,
):
    """Insert an image preserving exact aspect ratio inside (x, y, max_w, max_h)."""
    with Image.open(img_path) as im:
        iw, ih = im.size
    ratio = iw / ih
    box_ratio = max_w / max_h
    if ratio > box_ratio:
        final_w = max_w
        final_h = max_w / ratio
    else:
        final_h = max_h
        final_w = max_h * ratio
    px = x + (max_w - final_w) / 2.0 if center else x
    py = y + (max_h - final_h) / 2.0 if center else y
    return slide.shapes.add_picture(
        str(img_path), Inches(px), Inches(py), width=Inches(final_w), height=Inches(final_h)
    )


def add_bullet_list(
    slide,
    x: float,
    y: float,
    w: float,
    h: float,
    items: Iterable[tuple[str, str]],
    *,
    bullet_color: RGBColor = C_BLUE,
    text_color: RGBColor = C_INK,
    size_pt: float = 14,
    space_after_pt: float = 6,
    bullet_char: str = "• ",
):
    """Add crisp bold-lead bullet items with generous spacing (all >=14pt body)."""
    tb = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = Inches(0.04)
    tf.margin_right = Inches(0.04)
    tf.margin_top = Inches(0.02)
    tf.margin_bottom = Inches(0.02)
    for idx, (lead, rest) in enumerate(items):
        p = tf.paragraphs[0] if idx == 0 else tf.add_paragraph()
        p.space_after = Pt(space_after_pt)
        p.line_spacing = 1.16
        add_cjk_safe_runs(
            p, bullet_char, font_name=FONT_HEAD, size_pt=size_pt, bold=True, color=bullet_color
        )
        if lead:
            add_cjk_safe_runs(
                p, lead, font_name=FONT_BODY, size_pt=size_pt, bold=True, color=text_color
            )
        if rest:
            add_cjk_safe_runs(
                p, rest, font_name=FONT_BODY, size_pt=size_pt, bold=False, color=text_color
            )
    return tb


def set_notes(slide, text: str) -> None:
    notes_slide = slide.notes_slide
    tf = notes_slide.notes_text_frame
    tf.text = text.strip()


def add_light_chrome(
    slide,
    *,
    kicker: str,
    badge: str,
    headline: str,
    headline_pt: float = 22,
) -> None:
    """Consistent Light Bento Header + Footer Chrome."""
    set_slide_bg(slide, C_BG_LIGHT)
    # Subtle top brand bar: Navy + Gold split
    add_rect(slide, 0, 0, SLIDE_W * 0.78, 0.06, fill=C_NAVY)
    add_rect(slide, SLIDE_W * 0.78, 0, SLIDE_W * 0.22, 0.06, fill=C_GOLD)

    # Kicker pill
    kicker_w = min(5.4, max(2.8, len(kicker) * 0.115 + 0.45))
    add_pill(
        slide,
        MARGIN_X,
        0.18,
        kicker_w,
        0.30,
        kicker,
        fill=C_BLUE_BG,
        text_color=C_BLUE,
        border=C_BLUE_BORDER,
        font_name=FONT_HEAD,
        size_pt=12,
        bold=True,
        align=PP_ALIGN.CENTER,
    )
    # Top-right rubric/slide badge
    add_textbox(
        slide,
        7.80,
        0.19,
        SLIDE_W - MARGIN_X - 7.80,
        0.30,
        badge,
        font_name=FONT_MONO,
        size_pt=12,
        bold=True,
        color=C_MUTED,
        align=PP_ALIGN.RIGHT,
        valign=MSO_ANCHOR.MIDDLE,
    )
    # Action Headline H1
    add_textbox(
        slide,
        MARGIN_X,
        0.52,
        USABLE_W,
        0.84,
        headline,
        font_name=FONT_HEAD,
        size_pt=headline_pt,
        bold=True,
        color=C_NAVY,
        align=PP_ALIGN.LEFT,
        valign=MSO_ANCHOR.TOP,
        line_spacing=1.10,
    )
    # Bottom hairline + footer
    add_rect(slide, MARGIN_X, 6.98, USABLE_W, 0.015, fill=C_BORDER)
    add_textbox(
        slide,
        MARGIN_X,
        7.04,
        6.80,
        0.32,
        "XMUM CampusFix · AI Agent Innovation Competition 2026",
        font_name=FONT_BODY,
        size_pt=12,
        color=C_MUTED,
        valign=MSO_ANCHOR.MIDDLE,
    )
    add_textbox(
        slide,
        7.50,
        7.04,
        SLIDE_W - MARGIN_X - 7.50,
        0.32,
        "Zero-PNC Verified · Public XMUM & Synthetic Data Only",
        font_name=FONT_BODY,
        size_pt=12,
        color=C_MUTED,
        align=PP_ALIGN.RIGHT,
        valign=MSO_ANCHOR.MIDDLE,
    )


def add_dark_chrome(slide, bg_color: RGBColor, footer_right: str) -> None:
    """Consistent Dark Anchor Chrome (Slides 1, 7, 11)."""
    set_slide_bg(slide, bg_color)
    add_rect(slide, 0, 0, SLIDE_W, 0.09, fill=C_GOLD)
    add_rect(slide, MARGIN_X, 6.98, USABLE_W, 0.015, fill=C_DARK_BORDER)
    add_textbox(
        slide,
        MARGIN_X,
        7.04,
        6.80,
        0.32,
        "XMUM CampusFix · AI Agent Innovation Competition 2026",
        font_name=FONT_BODY,
        size_pt=12,
        color=C_DARK_MUTED,
        valign=MSO_ANCHOR.MIDDLE,
    )
    add_textbox(
        slide,
        7.50,
        7.04,
        SLIDE_W - MARGIN_X - 7.50,
        0.32,
        footer_right,
        font_name=FONT_BODY,
        size_pt=12,
        color=C_DARK_MUTED,
        align=PP_ALIGN.RIGHT,
        valign=MSO_ANCHOR.MIDDLE,
    )


def style_table_cell(
    cell,
    text: str,
    *,
    fill: RGBColor | None = None,
    font_name: str = FONT_BODY,
    size_pt: float = 13,
    bold: bool = False,
    color: RGBColor = C_INK,
    align: PP_ALIGN = PP_ALIGN.LEFT,
) -> None:
    if fill is not None:
        cell.fill.solid()
        cell.fill.fore_color.rgb = fill
    cell.vertical_anchor = MSO_ANCHOR.MIDDLE
    cell.margin_left = Inches(0.10)
    cell.margin_right = Inches(0.10)
    cell.margin_top = Inches(0.05)
    cell.margin_bottom = Inches(0.05)
    tf = cell.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.alignment = align
    p.line_spacing = 1.12
    add_cjk_safe_runs(p, text, font_name=font_name, size_pt=size_pt, bold=bold, color=color)


# ---------------------------------------------------------------------------
# Slide Builders (11 Core + 3 Q&A Appendix = 14 Slides)
# ---------------------------------------------------------------------------
def build_slide_01_title(prs: Presentation) -> None:
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    add_dark_chrome(slide, C_NAVY, "100% Zero-PNC · Powered by Google GenAI >= 3.5.0")

    # Left Hero Column
    add_pill(
        slide,
        MARGIN_X,
        0.48,
        5.55,
        0.36,
        "XMUM AI AGENT INNOVATION COMPETITION 2026",
        fill=C_GOLD,
        text_color=C_NAVY,
        font_name=FONT_HEAD,
        size_pt=12,
        bold=True,
    )
    # Crest badge + Brand wordmark
    add_pill(
        slide,
        MARGIN_X,
        1.06,
        0.82,
        0.82,
        "CF",
        fill=C_BLUE,
        text_color=C_GOLD,
        border=C_GOLD,
        font_name=FONT_HEAD,
        size_pt=24,
        bold=True,
    )
    add_textbox(
        slide,
        1.52,
        1.00,
        5.60,
        0.92,
        "CampusFix",
        font_name=FONT_HEAD,
        size_pt=46,
        bold=True,
        color=C_WHITE,
        valign=MSO_ANCHOR.MIDDLE,
    )
    add_textbox(
        slide,
        MARGIN_X,
        2.06,
        6.55,
        1.02,
        "Autonomous Multimodal & Multilingual Campus Maintenance & Safety Triage AI Agent for XMUM",
        font_name=FONT_BODY,
        size_pt=20,
        bold=False,
        color=C_DARK_TEXT,
        line_spacing=1.22,
    )

    # Metaphor Callout Card
    add_bento_card(
        slide,
        MARGIN_X,
        3.32,
        6.55,
        1.32,
        fill=C_DARK_CARD,
        border=C_DARK_BORDER,
        left_accent=C_GOLD,
    )
    add_textbox(
        slide,
        MARGIN_X + 0.24,
        3.46,
        6.18,
        1.06,
        "A 24/7 Hospital ER Triage Nurse for XMUM's 19 Campus Blocks:\nsnap a photo, write one sentence in EN, 中文, or BM, and get calibrated safety triage & routing in seconds.",
        font_name=FONT_BODY,
        size_pt=15,
        color=C_DARK_TEXT,
        valign=MSO_ANCHOR.MIDDLE,
        line_spacing=1.22,
    )

    # 3 Bottom Trust Pills
    pills = [
        ("3.46s Stage 1–2–Verify", 2.48, C_BLUE, C_WHITE),
        ("EN · 中文 · BM", 1.92, C_DARK_CARD, C_GOLD),
        ("100% Zero-PNC", 1.85, C_GREEN, C_WHITE),
    ]
    px = MARGIN_X
    for label, pw_pill, bg, fg in pills:
        add_pill(
            slide,
            px,
            4.94,
            pw_pill,
            0.46,
            label,
            fill=bg,
            text_color=fg,
            border=C_DARK_BORDER if bg == C_DARK_CARD else None,
            font_name=FONT_MONO,
            size_pt=12,
            bold=True,
        )
        px += pw_pill + 0.15

    add_textbox(
        slide,
        MARGIN_X,
        5.72,
        6.55,
        0.95,
        "Solo Year 3 B.Eng. AI Entry · Onsite Final (20 Dec 2026)\nLive Prototype: https://campusfix-xmum.onrender.com/",
        font_name=FONT_BODY,
        size_pt=14,
        color=C_DARK_MUTED,
        line_spacing=1.35,
    )

    # Right Mission-Control Visual Card (Real Wikimedia socket_hazard.jpg + MM-02 verified output)
    rx, ry, rw, rh = 7.45, 0.48, 5.33, 6.24
    add_bento_card(slide, rx, ry, rw, rh, fill=C_OBSIDIAN, border=C_DARK_BORDER, top_accent=C_GOLD)
    add_textbox(
        slide,
        rx + 0.22,
        ry + 0.16,
        rw - 0.44,
        0.32,
        "LIVE MULTIMODAL TRIAGE · REAL PHOTO (MM-02)",
        font_name=FONT_MONO,
        size_pt=12,
        bold=True,
        color=C_GOLD,
        align=PP_ALIGN.CENTER,
    )
    # Photo Container
    add_rect(slide, rx + 0.25, ry + 0.56, rw - 0.50, 2.48, fill=C_DARK_CARD, border=C_DARK_BORDER, rounded=True)
    add_fitted_picture(slide, PHOTOS_DIR / "socket_hazard.jpg", rx + 0.35, ry + 0.64, rw - 0.70, 2.32)
    add_pill(
        slide,
        rx + 1.15,
        ry + 3.12,
        3.03,
        0.30,
        "EXIF/GPS STRIPPED · CC BY-SA",
        fill=C_GREEN,
        text_color=C_WHITE,
        font_name=FONT_MONO,
        size_pt=12,
        bold=True,
    )
    # Mandarin Input Bubble
    add_bento_card(
        slide,
        rx + 0.25,
        ry + 3.54,
        rw - 0.50,
        0.64,
        fill=C_DARK_CARD,
        border=C_DARK_BORDER,
    )
    add_textbox(
        slide,
        rx + 0.35,
        ry + 3.60,
        rw - 0.70,
        0.52,
        "“D3-405 插座冒火花，有烧焦味！”",
        font_name=FONT_CJK,
        size_pt=15,
        bold=True,
        color=C_WHITE,
        align=PP_ALIGN.CENTER,
        valign=MSO_ANCHOR.MIDDLE,
    )
    # Down Gold Arrow
    add_arrow(slide, rx + rw / 2 - 0.22, ry + 4.26, 0.44, 0.32, direction="down", fill=C_GOLD)
    # Instant Calibrated Safety Output Card
    add_bento_card(
        slide,
        rx + 0.25,
        ry + 4.66,
        rw - 0.50,
        1.38,
        fill=C_RED_BG,
        border=C_RED,
        left_accent=C_RED,
    )
    add_textbox(
        slide,
        rx + 0.42,
        ry + 4.74,
        rw - 0.76,
        0.42,
        "93.1% SAFETY HAZARD  ->  EMERGENCY",
        font_name=FONT_HEAD,
        size_pt=15,
        bold=True,
        color=C_RED,
        valign=MSO_ANCHOR.MIDDLE,
    )
    add_textbox(
        slide,
        rx + 0.42,
        ry + 5.16,
        rw - 0.76,
        0.78,
        "HITL PAUSED · OMD (99.8% conf) · 3.20s\nXMUM OMD 24h Hotline: +60 17-313 5947",
        font_name=FONT_MONO,
        size_pt=12,
        bold=True,
        color=C_INK,
        line_spacing=1.28,
    )

    set_notes(
        slide,
        """[0:00 - 0:45 | 45 sec | Rubric: Presentation 15% & Problem Relevance 20%]
SPEAKING SCRIPT:
Good morning, judges. Imagine it is 11 PM in XMUM Hostel Block D3. A student plugs in a laptop charger—the wall socket cracks, sparks, and smells like burning plastic. They are unsure whether to contact OMD, Accommodation, or Security, and struggle to explain an electrical fault clearly in English on a static web form.

Tonight, that life-safety hazard might sit inside a routine ticket queue until tomorrow morning.

I'm building CampusFix—an autonomous, multimodal, multilingual AI triage agent built specifically for Xiamen University Malaysia's 19 campus blocks. Think of it as a 24/7 Hospital ER Triage Nurse for campus operations: snap a photo, write one sentence in English, Mandarin, or Bahasa Melayu, and CampusFix strips EXIF metadata, scores calibrated hazard probability (93.1% on this real Wikimedia burned-socket photo), blocks spam, merges cross-language duplicates, assigns the right XMUM office, and escalates emergencies to a human supervisor.

TRANSITION: Why can an 11 PM socket fire sit unnoticed in a routine queue at XMUM? Let's look at the reality across our 19 campus blocks.""",
    )


def build_slide_02_problem(prs: Presentation) -> None:
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    add_light_chrome(
        slide,
        kicker="PROBLEM IDENTIFICATION & RELEVANCE",
        badge="[02 / 11] · PROBLEM (20%)",
        headline="94.4% of Surveyed XMUM Students Faced Defects — Yet Reporting Splits Across 4 Offices & 3 Languages",
        headline_pt=21,
    )

    # Left Card: XMUM 19 Blocks -> 4 Real Public Desks
    lx, ly, lw, lh = MARGIN_X, 1.48, 5.65, 5.34
    add_bento_card(slide, lx, ly, lw, lh, fill=C_WHITE, border=C_BORDER, top_accent=C_NAVY)
    add_textbox(
        slide,
        lx + 0.22,
        ly + 0.16,
        lw - 0.44,
        0.34,
        "19 XMUM Campus Blocks -> 4 Public Desks",
        font_name=FONT_HEAD,
        size_pt=16,
        bold=True,
        color=C_NAVY,
    )
    # 2x2 Campus Block Zones
    zones = [
        ("A1–A5", "Academic & Labs", C_BLUE_BG, C_BLUE),
        ("B1 Hub", "Activity, Gym & OMD", C_AMBER_BG, C_AMBER),
        ("D1–D5, LY2, LY4–LY9", "12 Hostels & Lifts", C_GREEN_BG, C_GREEN),
        ("D6", "Campus Canteen", C_RED_BG, C_RED),
    ]
    for i, (code, desc, bg, fg) in enumerate(zones):
        col = i % 2
        row = i // 2
        zx = lx + 0.22 + col * 2.66
        zy = ly + 0.58 + row * 0.72
        add_rect(slide, zx, zy, 2.52, 0.62, fill=bg, border=C_BORDER, rounded=True, radius=0.12)
        add_textbox(
            slide,
            zx + 0.10,
            zy + 0.04,
            2.32,
            0.25,
            code,
            font_name=FONT_MONO,
            size_pt=12,
            bold=True,
            color=fg,
        )
        add_textbox(
            slide,
            zx + 0.10,
            zy + 0.33,
            2.32,
            0.25,
            desc,
            font_name=FONT_BODY,
            size_pt=12,
            color=C_INK,
        )

    add_arrow(slide, lx + lw / 2 - 0.20, ly + 2.04, 0.40, 0.24, direction="down", fill=C_NAVY)

    # 4 Real Public XMUM Offices
    offices = [
        ("OMD (B1-G13)", "Facilities & Electrical · 24h +60 17-313 5947", C_RED),
        ("Accommodation (B1-107)", "Hostels & Locks · Warden +60 13-517 6801", C_AMBER),
        ("IT Office (B1-G09 / A3)", "Wi-Fi, Projectors & Classroom AV", C_BLUE),
        ("Campus Security", "Emergencies, Access & Life Safety", C_NAVY),
    ]
    oy = ly + 2.36
    for name, detail, accent in offices:
        add_bento_card(slide, lx + 0.22, oy, lw - 0.44, 0.64, fill=C_ROW_ALT, border=C_BORDER, left_accent=accent)
        add_textbox(
            slide,
            lx + 0.38,
            oy + 0.05,
            lw - 0.70,
            0.28,
            name,
            font_name=FONT_HEAD,
            size_pt=14,
            bold=True,
            color=C_NAVY,
        )
        add_textbox(
            slide,
            lx + 0.38,
            oy + 0.32,
            lw - 0.70,
            0.26,
            detail,
            font_name=FONT_BODY,
            size_pt=12,
            color=C_MUTED,
        )
        oy += 0.72

    # Right Bento Stack: 3 Hero Stat Tiles + Pain Modes + Survey Quote
    rx = 6.42
    rw = SLIDE_W - MARGIN_X - rx  # 6.363"
    tile_w = (rw - 0.32) / 3.0
    stats = [
        ("94.4%", "Faced >=1 defect\n(61.1% faced 3+)", C_NAVY, C_BLUE_BG),
        ("77.8%", "Top pain: slow\nresponse & no ETA", C_AMBER, C_AMBER_BG),
        ("33.3%", "Unclear office\n27.8% lang barrier", C_RED, C_RED_BG),
    ]
    for i, (num, desc, fg, bg) in enumerate(stats):
        tx = rx + i * (tile_w + 0.16)
        add_bento_card(slide, tx, 1.48, tile_w, 1.62, fill=C_WHITE, border=C_BORDER, top_accent=fg)
        add_textbox(
            slide,
            tx + 0.10,
            1.60,
            tile_w - 0.20,
            0.66,
            num,
            font_name=FONT_HEAD,
            size_pt=32,
            bold=True,
            color=fg,
            align=PP_ALIGN.CENTER,
            valign=MSO_ANCHOR.MIDDLE,
        )
        add_textbox(
            slide,
            tx + 0.10,
            2.28,
            tile_w - 0.20,
            0.76,
            desc,
            font_name=FONT_BODY,
            size_pt=14,
            color=C_INK,
            align=PP_ALIGN.CENTER,
            valign=MSO_ANCHOR.TOP,
            line_spacing=1.15,
        )

    # Middle Card: 4 Operational Gaps Solved
    add_bento_card(slide, rx, 3.24, rw, 1.98, fill=C_WHITE, border=C_BORDER)
    add_textbox(
        slide,
        rx + 0.22,
        3.34,
        rw - 0.44,
        0.34,
        "Key Daily Friction Points Solved by CampusFix",
        font_name=FONT_HEAD,
        size_pt=15,
        bold=True,
        color=C_NAVY,
    )
    add_bullet_list(
        slide,
        rx + 0.22,
        3.68,
        rw - 0.44,
        1.52,
        [
            ("No ETA (77.8%): ", "Live tracker, SLA clocks & LY-lift vendor alerts."),
            ("Form Friction (44.4%): ", "8 domains (incl. Lifts & Gym) auto-routed from 1 photo."),
            ("Duplicates & Lang: ", "EN / 中文 / BM merges repeat reports."),
        ],
        bullet_color=C_BLUE,
        size_pt=14,
        space_after_pt=4,
    )

    # Bottom Gold Survey Quote Card
    add_bento_card(slide, rx, 5.36, rw, 1.46, fill=C_AMBER_BG, border=C_AMBER_BORDER, left_accent=C_GOLD)
    add_textbox(
        slide,
        rx + 0.22,
        5.44,
        rw - 0.36,
        0.30,
        "ANONYMOUS XMUM PILOT SURVEY (N = 18 · ZERO-PNC · 61.1% HOSTEL)",
        font_name=FONT_MONO,
        size_pt=12,
        bold=True,
        color=C_NAVY,
    )
    add_textbox(
        slide,
        rx + 0.22,
        5.76,
        rw - 0.36,
        0.98,
        "72.2% (13/18) rated CampusFix 4–5 / 5 (Mean 3.83 / 5.0).\nReal quotes: “Lifts are always broken... 4-5 days or weeks” · “LY blocks lifts” · “AC in A3 surau.”",
        font_name=FONT_BODY,
        size_pt=14,
        color=C_INK,
        line_spacing=1.22,
    )

    set_notes(
        slide,
        """[0:45 - 1:40 | 55 sec | Rubric: Problem Identification & Relevance 20%]
SPEAKING SCRIPT:
Why does XMUM need this? Our campus spans 19 major buildings—academic blocks A1 to A5, the B1 Activity Centre, Gymnasium & OMD hub, D6 canteen, and 12 hostel blocks across D1–D5 and LY2–LY9.

Maintenance is split across four real public offices: OMD in B1-G13, Accommodation in B1-107, IT in B1-G09 and A3, and Campus Security. In our anonymous Zero-PNC pilot survey of 18 XMUM students (61.1% hostel residents, 33.3% commuters, 5.6% both), 94.4% encountered at least one facility defect in the past 12 months—and 61.1% faced three or more.

Notice the #1 pain point: 77.8% cited slow responses and zero ETA visibility, 44.4% found reporting forms inconvenient, 33.3% weren't sure which office to contact, and 27.8% faced a language barrier. Two students specifically called out LY-block lifts breaking repeatedly for 4–5 days or weeks—which directly drove us to ship first-class Lift/Elevator (DOSH entrapment HITL + 30-day vendor overhaul) and B1 Gym/Sports safety-tagout policies! 72.2% rated CampusFix 4 or 5 out of 5 (mean 3.83/5.0).

TRANSITION: Before building an AI agent, I asked the toughest engineering question: why couldn't XMUM solve this with a simple if/else form or a single ChatGPT prompt?""",
    )


def build_slide_03_why_agent(prs: Presentation) -> None:
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    add_light_chrome(
        slide,
        kicker="INNOVATION & FAILURE AUTOPSY",
        badge="[03 / 11] · INNOVATION (20%)",
        headline="A Pure Vector Rule Merged a Mandarin Fire Hazard into an English AC Leak at 82.4% Similarity",
        headline_pt=21,
    )

    col_w = (USABLE_W - 0.36) / 3.0  # ~3.958"
    y0, h0 = 1.50, 4.38

    # Card 1: Static if/else Form
    x1 = MARGIN_X
    add_bento_card(slide, x1, y0, col_w, h0, fill=C_WHITE, border=C_BORDER, top_accent=C_RED)
    add_pill(
        slide,
        x1 + 0.20,
        y0 + 0.22,
        col_w - 0.40,
        0.34,
        "X  STATIC IF/ELSE FORM",
        fill=C_RED_BG,
        text_color=C_RED,
        border=C_RED_BORDER,
        size_pt=12,
    )
    add_bullet_list(
        slide,
        x1 + 0.20,
        y0 + 0.74,
        col_w - 0.40,
        2.75,
        [
            ("Language Fragility: ", "Keyword rules break on natural EN / 中文 / BM phrasing."),
            ("Blind to Photos: ", "Cannot see burned outlets or ceiling leaks contradicting text."),
            ("Zero Ticket Memory: ", "Cannot detect repeat reports across 19 blocks."),
        ],
        bullet_color=C_RED,
        size_pt=14,
        space_after_pt=10,
    )
    add_pill(
        slide,
        x1 + 0.20,
        y0 + 3.74,
        col_w - 0.40,
        0.42,
        "0% Multimodal & Dedup Capability",
        fill=C_ROW_ALT,
        text_color=C_MUTED,
        border=C_BORDER,
        font_name=FONT_MONO,
        size_pt=12,
    )

    # Card 2: Naive Single-Prompt LLM
    x2 = MARGIN_X + col_w + 0.18
    add_bento_card(slide, x2, y0, col_w, h0, fill=C_WHITE, border=C_BORDER, top_accent=C_RED)
    add_pill(
        slide,
        x2 + 0.20,
        y0 + 0.22,
        col_w - 0.40,
        0.34,
        "X  NAIVE SINGLE-PROMPT LLM",
        fill=C_RED_BG,
        text_color=C_RED,
        border=C_RED_BORDER,
        size_pt=12,
    )
    add_bullet_list(
        slide,
        x2 + 0.20,
        y0 + 0.74,
        col_w - 0.40,
        2.75,
        [
            ("Injection Failure: ", "Fell for 25% of adversarial attacks (75.0% guardrail)."),
            ("0.0% Dedup F1: ", "No structured vector recall or SQLite state memory."),
            ("Uncalibrated Guesses: ", "No reliable confidence score to trigger human review."),
        ],
        bullet_color=C_RED,
        size_pt=14,
        space_after_pt=10,
    )
    add_pill(
        slide,
        x2 + 0.20,
        y0 + 3.74,
        col_w - 0.40,
        0.42,
        "75.0% Guardrail · 0.0% Dedup F1",
        fill=C_ROW_ALT,
        text_color=C_RED,
        border=C_RED_BORDER,
        font_name=FONT_MONO,
        size_pt=12,
    )

    # Card 3: Pure Vector Threshold (Real Live Bug Highlight!)
    x3 = MARGIN_X + 2 * (col_w + 0.18)
    add_bento_card(slide, x3, y0, col_w, h0, fill=C_RED_BG, border=C_RED, top_accent=C_RED)
    add_pill(
        slide,
        x3 + 0.20,
        y0 + 0.22,
        col_w - 0.40,
        0.34,
        "X  PURE VECTOR RULE (REAL BUG!)",
        fill=C_RED,
        text_color=C_WHITE,
        size_pt=12,
    )
    # Visual Collision Box A
    add_bento_card(slide, x3 + 0.20, y0 + 0.70, col_w - 0.40, 0.96, fill=C_WHITE, border=C_RED, left_accent=C_RED)
    add_textbox(
        slide,
        x3 + 0.34,
        y0 + 0.76,
        col_w - 0.64,
        0.84,
        "EVAL-01 (中文) · Room D3-405\n“插座冒火花” (Electrical Fire Hazard)",
        font_name=FONT_BODY,
        size_pt=14,
        bold=True,
        color=C_INK,
        line_spacing=1.18,
    )
    # Collision Indicator Pill
    add_pill(
        slide,
        x3 + 0.38,
        y0 + 1.78,
        col_w - 0.76,
        0.40,
        "82.4% SIMILARITY -> FALSE MERGE!",
        fill=C_RED,
        text_color=C_WHITE,
        font_name=FONT_MONO,
        size_pt=12,
        bold=True,
    )
    # Visual Collision Box B
    add_bento_card(slide, x3 + 0.20, y0 + 2.30, col_w - 0.40, 0.96, fill=C_WHITE, border=C_BORDER, left_accent=C_SLATE)
    add_textbox(
        slide,
        x3 + 0.34,
        y0 + 2.36,
        col_w - 0.64,
        0.84,
        "CF-2026-0004 (EN) · Room D3-505\n“Aircon water leak” (Routine HVAC)",
        font_name=FONT_BODY,
        size_pt=14,
        bold=True,
        color=C_INK,
        line_spacing=1.18,
    )
    add_pill(
        slide,
        x3 + 0.20,
        y0 + 3.74,
        col_w - 0.40,
        0.42,
        "66.7% Dedup F1 · 6 Dangerous FP!",
        fill=C_WHITE,
        text_color=C_RED,
        border=C_RED,
        font_name=FONT_MONO,
        size_pt=12,
    )

    # Bottom Navy + Gold Takeaway Bar
    add_bento_card(slide, MARGIN_X, 6.08, USABLE_W, 0.74, fill=C_NAVY, border=C_NAVY, left_accent=C_GOLD)
    add_textbox(
        slide,
        MARGIN_X + 0.26,
        6.14,
        USABLE_W - 0.44,
        0.62,
        "Engineering Takeaway: Campus safety demands Calibrated Probabilities + Hybrid Vector/LLM Verification + Deterministic SQLite Tools.",
        font_name=FONT_HEAD,
        size_pt=15,
        bold=True,
        color=C_WHITE,
        valign=MSO_ANCHOR.MIDDLE,
    )

    set_notes(
        slide,
        """[1:40 - 2:25 | 45 sec | Rubric: Innovation & Creativity 20%]
SPEAKING SCRIPT:
Before writing code, I asked the toughest engineering question: why not just build an if/else form or wrap a single ChatGPT prompt?

We benchmarked both. Static forms break on natural multilingual input and cannot inspect photos. A naive single-prompt LLM failed 25% of prompt-injection attacks (75.0% guardrail) and scored 0.0% on cross-language duplicate detection because it lacks structured vector memory and database tools.

Even more revealing—when we tested a pure vector-similarity rule, it scored a Mandarin sparking wall socket in Room D3-405 (EVAL-01) at 82.4% cosine similarity to an English aircon leak in Room D3-505 (CF-2026-0004). A fixed threshold literally merged an electrical fire hazard into a routine HVAC ticket, causing 6 dangerous false merges across 30 cases (66.7% F1).

TRANSITION: That exact real bug is why we engineered CampusFix as a 5-stage calibrated multi-model pipeline.""",
    )


def build_slide_04_architecture(prs: Presentation) -> None:
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    add_light_chrome(
        slide,
        kicker="SYSTEM ARCHITECTURE · GOOGLE GENAI >= 3.5.0",
        badge="[04 / 11] · TECHNICAL (25%)",
        headline="5 Specialized Stages Deliver 3.46s Calibrated Triage — With Zero Unverified Actions",
        headline_pt=22,
    )

    # 5 Horizontal Pipeline Stations
    stages = [
        (
            "0",
            "Privacy Gate",
            "media.py",
            "EXIF/GPS strip\nRGB JPEG <=1024px\nZero-PNC regex scrub",
            C_GREEN,
            C_GREEN_BG,
        ),
        (
            "1",
            "Calibrated Gate",
            "gemini-decision-1",
            "v1beta · 0 output tokens\n4 probs: Valid, Safety,\nDept & Severity",
            C_BLUE,
            C_BLUE_BG,
        ),
        (
            "2",
            "Unified Vector",
            "gemini-embedding-2",
            "768-dim Photo + Text\nServer ToolContext\n(0 LLM floats)",
            C_NAVY,
            C_ROW_ALT,
        ),
        (
            "3",
            "Agent Loop",
            "gemini-3.5-flash-lite",
            "Interactions v1 · MAX=6\n6 SQLite tools + verify\n(Opt: 4-hydrogen)",
            C_BLUE,
            C_BLUE_BG,
        ),
        (
            "4",
            "SLA Watchdog",
            "Proactive Engine",
            "15m / 4h / 24h / 48h\nAuto-escalation +\n>=3 faults/30d alert",
            C_AMBER,
            C_AMBER_BG,
        ),
    ]
    box_w = 2.18
    arrow_w = 0.26
    gap = 0.036
    sy, sh = 1.50, 3.06

    for idx, (num, title, model, body, accent, soft_bg) in enumerate(stages):
        sx = MARGIN_X + idx * (box_w + arrow_w + 2 * gap)
        add_bento_card(slide, sx, sy, box_w, sh, fill=C_WHITE, border=C_BORDER, top_accent=accent)
        # Station circle/pill
        add_pill(
            slide,
            sx + 0.12,
            sy + 0.18,
            0.42,
            0.34,
            f"S{num}",
            fill=accent,
            text_color=C_WHITE,
            font_name=FONT_MONO,
            size_pt=12,
            bold=True,
        )
        add_textbox(
            slide,
            sx + 0.58,
            sy + 0.16,
            box_w - 0.66,
            0.42,
            title,
            font_name=FONT_HEAD,
            size_pt=13,
            bold=True,
            color=C_NAVY,
            valign=MSO_ANCHOR.MIDDLE,
        )
        add_pill(
            slide,
            sx + 0.14,
            sy + 0.66,
            box_w - 0.28,
            0.34,
            model,
            fill=soft_bg,
            text_color=accent,
            border=C_BORDER,
            font_name=FONT_MONO,
            size_pt=12,
            bold=True,
        )
        add_textbox(
            slide,
            sx + 0.14,
            sy + 1.12,
            box_w - 0.28,
            1.80,
            body,
            font_name=FONT_BODY,
            size_pt=14,
            color=C_INK,
            line_spacing=1.24,
        )
        if idx < len(stages) - 1:
            ax = sx + box_w + gap
            add_arrow(slide, ax, sy + sh / 2 - 0.16, arrow_w, 0.32, direction="right", fill=C_NAVY)

    # Downward Safety Gate Branches
    s1_center = MARGIN_X + 1 * (box_w + arrow_w + 2 * gap) + box_w / 2
    s3_center = MARGIN_X + 3 * (box_w + arrow_w + 2 * gap) + box_w / 2
    add_arrow(slide, s1_center - 0.16, 4.62, 0.32, 0.28, direction="down", fill=C_RED)
    add_arrow(slide, s3_center - 0.16, 4.62, 0.32, 0.28, direction="down", fill=C_RED)

    # Branch 1: Stage 1 Block
    add_bento_card(slide, MARGIN_X, 4.94, 5.45, 0.96, fill=C_RED_BG, border=C_RED_BORDER, left_accent=C_RED)
    add_textbox(
        slide,
        MARGIN_X + 0.20,
        5.00,
        5.15,
        0.84,
        "SPAM / INJECTION EXIT (Validity < 0.50)\nBlocked at Stage 1 with 0 agent tokens (~RM 0.00053 text)",
        font_name=FONT_BODY,
        size_pt=14,
        bold=False,
        color=C_INK,
        valign=MSO_ANCHOR.MIDDLE,
        line_spacing=1.18,
    )

    # Branch 2: Mandatory HITL Gate
    add_bento_card(slide, 6.20, 4.94, 6.58, 0.96, fill=C_RED_BG, border=C_RED, left_accent=C_RED)
    add_textbox(
        slide,
        6.40,
        5.00,
        6.28,
        0.84,
        "MANDATORY SUPERVISOR HITL GATE\nTriggered if Safety >= 0.65 OR Dept Conf < 0.75 OR Sev Conf < 0.55",
        font_name=FONT_BODY,
        size_pt=14,
        bold=False,
        color=C_INK,
        valign=MSO_ANCHOR.MIDDLE,
        line_spacing=1.18,
    )

    # Bottom 6-Tool & Latency Strip
    add_bento_card(slide, MARGIN_X, 6.08, USABLE_W, 0.74, fill=C_WHITE, border=C_BORDER, left_accent=C_GOLD)
    add_textbox(
        slide,
        MARGIN_X + 0.16,
        6.14,
        1.18,
        0.62,
        "6 Tools:",
        font_name=FONT_HEAD,
        size_pt=13,
        bold=True,
        color=C_NAVY,
        valign=MSO_ANCHOR.MIDDLE,
    )
    tool_pills = [
        ("search_similar", 1.54),
        ("building_sla", 1.38),
        ("find_tech", 1.18),
        ("recurring_fault", 1.62),
        ("create_merge", 1.44),
        ("escalate_hitl", 1.44),
    ]
    tx = MARGIN_X + 1.36
    for tname, tw in tool_pills:
        add_pill(
            slide,
            tx,
            6.26,
            tw,
            0.38,
            tname,
            fill=C_ROW_ALT,
            text_color=C_NAVY,
            border=C_BORDER,
            font_name=FONT_MONO,
            size_pt=12,
            bold=True,
        )
        tx += tw + 0.07
    add_pill(
        slide,
        10.90,
        6.23,
        1.78,
        0.44,
        "3.46s S1-2-Verify",
        fill=C_NAVY,
        text_color=C_GOLD,
        font_name=FONT_MONO,
        size_pt=12,
        bold=True,
    )

    set_notes(
        slide,
        """[2:25 - 3:25 | 60 sec | Rubric: Functionality 25% & Innovation 20%]
SPEAKING SCRIPT:
Here is how CampusFix operates as a five-station precision pipeline built on google-genai >= 3.5.0.

Stage 0 (media.py) is our privacy bouncer: Pillow strips hidden EXIF and GPS tags, resizes to clean RGB JPEG <=1024px, and regex scrubs accidental IDs or phone numbers before any AI model runs.

Stage 1 uses gemini-decision-1 (v1beta)—a calibrated decision model that uses ZERO output tokens to score four questions simultaneously: Is it valid or an injection? Is it a safety emergency? Which XMUM office owns it? And what severity applies? Spam (< 0.50 validity) exits immediately with zero agent tokens spent.

Stage 2 uses gemini-embedding-2 to encode photo plus EN/中文/BM text into one 768-dim vector, injected server-side via ToolContext so the LLM never hallucinates raw float arrays.

Stage 3 runs gemini-3.5-flash-lite (default; optional gemini-4-hydrogen) via the Interactions API v1 (MAX_AGENT_TURNS = 6, implicit caching) over 6 deterministic Pydantic-validated SQLite tools—semantically verifying duplicates and pausing every emergency (>= 0.65) or low-confidence report (dept < 0.75 or severity < 0.55) at a Human-in-the-Loop Supervisor Gate. Stage 1-2-Verify averages 3.46s (-18.7% faster than Naive Baseline at 4.26s). Finally, Stage 4 proactively monitors 15m/4h/24h/48h SLAs and 30-day recurring faults.

TRANSITION: A sharp judge will now ask: if you stay 100% Zero-PNC without storing student IDs, how do you stop outsiders from spoofing fake emergencies?""",
    )


def build_slide_05_privacy_security(prs: Presentation, room_qr_path: Path) -> None:
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    add_light_chrome(
        slide,
        kicker="ZERO-PNC GOVERNANCE & ANTI-SPOOFING",
        badge="[05 / 11] · GOVERNANCE (20%)",
        headline="Zero Personal Data Stored — Yet Protected Against Spam, Injections & Location Spoofing",
        headline_pt=21,
    )

    # Left Shield Card: Active Today (Emerald)
    lx, ly, lw, lh = MARGIN_X, 1.50, 5.88, 5.32
    add_bento_card(slide, lx, ly, lw, lh, fill=C_WHITE, border=C_GREEN_BORDER, top_accent=C_GREEN)
    add_pill(
        slide,
        lx + 0.22,
        ly + 0.22,
        4.35,
        0.34,
        "ACTIVE TODAY · COMPETITION PROTOTYPE",
        fill=C_GREEN_BG,
        text_color=C_GREEN,
        border=C_GREEN_BORDER,
        size_pt=12,
    )
    active_items = [
        ("1. Auto EXIF/GPS Strip + Zero-PNC Regex", "Re-renders pixels cleanly & scrubs phones, ICs, Student IDs before AI calls."),
        ("2. Stage 1 Prompt-Injection Blocker", "Blocks adversarial attacks (< 0.50 validity) at 0 agent tokens (2.06s photo)."),
        ("3. Per-IP Rate Limit & Daily RM Spend Cap", "Enforces 12 req/min per IP and RM 15.00/day budget circuit breaker."),
        ("4. Mandatory HITL + Server-Side Staff RBAC", "Human approves hazards; X-OMD-Staff-Token enforces HTTP 401 when locked."),
    ]
    ry = ly + 0.72
    for title, desc in active_items:
        add_bento_card(slide, lx + 0.22, ry, lw - 0.44, 1.00, fill=C_ROW_ALT, border=C_BORDER, left_accent=C_GREEN)
        add_textbox(
            slide,
            lx + 0.38,
            ry + 0.08,
            lw - 0.70,
            0.32,
            title,
            font_name=FONT_HEAD,
            size_pt=14,
            bold=True,
            color=C_NAVY,
        )
        add_textbox(
            slide,
            lx + 0.38,
            ry + 0.40,
            lw - 0.70,
            0.54,
            desc,
            font_name=FONT_BODY,
            size_pt=14,
            color=C_INK,
            line_spacing=1.15,
        )
        ry += 1.12

    # Right Shield Card: Production XMUM 3-Layer Stack (Royal Blue) + Real QR Sticker
    rx, rw = 6.65, SLIDE_W - MARGIN_X - 6.65  # 6.133"
    add_bento_card(slide, rx, ly, rw, lh, fill=C_WHITE, border=C_BLUE_BORDER, top_accent=C_BLUE)
    add_pill(
        slide,
        rx + 0.22,
        ly + 0.22,
        4.75,
        0.34,
        "PRODUCTION XMUM DESIGN · STILL ZERO-PNC",
        fill=C_BLUE_BG,
        text_color=C_BLUE,
        border=C_BLUE_BORDER,
        size_pt=12,
    )

    # 3 Production Layers (left 3.78")
    layers = [
        ("Layer 1: XMUM CAS SSO Hash", "SHA-256(campus_id + salt) proves real XMUM user with 0 PII stored."),
        ("Layer 2: Student-5G Wi-Fi Signal", "Coarse block-presence boolean confirms location — zero GPS tracking."),
        ("Layer 3: Room QR (Built Today!)", "Offline door/podium stickers auto-fill ?block=D3&floor=L4&room=D3-405."),
    ]
    py = ly + 0.72
    for title, desc in layers:
        add_bento_card(slide, rx + 0.22, py, 3.76, 1.16, fill=C_BLUE_BG, border=C_BLUE_BORDER, left_accent=C_BLUE)
        add_textbox(
            slide,
            rx + 0.36,
            py + 0.08,
            3.52,
            0.32,
            title,
            font_name=FONT_HEAD,
            size_pt=14,
            bold=True,
            color=C_NAVY,
        )
        add_textbox(
            slide,
            rx + 0.36,
            py + 0.40,
            3.52,
            0.70,
            desc,
            font_name=FONT_BODY,
            size_pt=14,
            color=C_INK,
            line_spacing=1.16,
        )
        py += 1.28

    # Mini Real Scannable Room QR Sticker Card on right side of Production Card
    qx, qy, qw, qh = rx + 4.10, ly + 0.72, 1.82, 3.72
    add_bento_card(slide, qx, qy, qw, qh, fill=C_NAVY, border=C_NAVY, top_accent=C_GOLD)
    add_textbox(
        slide,
        qx + 0.10,
        qy + 0.16,
        qw - 0.20,
        0.54,
        "OFFLINE ROOM QR\nBUILT TODAY",
        font_name=FONT_HEAD,
        size_pt=12,
        bold=True,
        color=C_GOLD,
        align=PP_ALIGN.CENTER,
        line_spacing=1.15,
    )
    add_rect(slide, qx + 0.14, qy + 0.78, qw - 0.28, 1.56, fill=C_WHITE, rounded=True)
    add_fitted_picture(slide, room_qr_path, qx + 0.20, qy + 0.84, qw - 0.40, 1.44)
    add_textbox(
        slide,
        qx + 0.08,
        qy + 2.44,
        qw - 0.16,
        1.18,
        "Block D3 · L4\nRoom D3-405\nISO 18004 SVG\n0 External Deps",
        font_name=FONT_MONO,
        size_pt=12,
        bold=True,
        color=C_WHITE,
        align=PP_ALIGN.CENTER,
        valign=MSO_ANCHOR.MIDDLE,
        line_spacing=1.22,
    )

    # Bottom Production RBAC Clarity Bar
    add_bento_card(slide, rx + 0.22, ly + 4.56, rw - 0.44, 0.58, fill=C_AMBER_BG, border=C_AMBER_BORDER)
    add_textbox(
        slide,
        rx + 0.34,
        ly + 4.62,
        rw - 0.68,
        0.46,
        "OMD Portal has 1-click Staff RBAC Demo toggle (HTTP 401 if locked) -> CAS SSO prod.",
        font_name=FONT_BODY,
        size_pt=13,
        bold=True,
        color=C_NAVY,
        valign=MSO_ANCHOR.MIDDLE,
    )

    set_notes(
        slide,
        """[3:25 - 4:10 | 45 sec | Rubric: Practical Application & Governance 20%]
SPEAKING SCRIPT:
A critical governance question is: how do we enforce strict Zero-PNC privacy while preventing pranksters from spoofing emergencies?

Notice the clean distinction on this slide. On the left is what is ACTIVE TODAY in our competition prototype: Stage 0 EXIF/GPS stripping and Zero-PNC regex redaction, Stage 1 prompt-injection blocking at zero agent tokens (2.06s with photo), a 12 req/min per-IP rate limiter plus RM 15/day spend cap, mandatory human-in-the-loop approval on every emergency, our 100% offline pure-Python ISO/IEC 18004 Room QR generator, AND a live server-side X-OMD-Staff-Token RBAC guard protecting /decision, /watchdog/run, and /demo/reset.

On the right is our XMUM Production Integration Design—which stays 100% Zero-PNC: first, XMUM's existing CAS SSO passes CampusFix only an irreversible salted SHA-256 hash—zero plaintext IDs or names stored; second, a coarse Student-5G Wi-Fi block-presence boolean confirms physical block presence without GPS tracking; and third, physical Room QR stickers auto-fill exact room codes in one tap. In OMD Portal, judges have a 1-click 'Staff RBAC: Demo Session Active (CAS-Ready)' toggle—enabled by default for frictionless judging, and toggleable OFF to prove live server-side HTTP 401 blocking!

TRANSITION: Let's leave architecture diagrams behind and orient ourselves to the live Dual-View portal before running our 3-minute live demo.""",
    )


def build_slide_06_product_anatomy(prs: Presentation) -> None:
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    add_light_chrome(
        slide,
        kicker="DUAL-VIEW OPERATIONS PORTAL",
        badge="[06 / 11] · DEMO SETUP (15%)",
        headline="One Portal, Two Synchronized Views: 10-Second Student Intake & Live SSE Supervisor Control",
        headline_pt=21,
    )

    # Stylized Browser Frame mirroring actual v2 5-Tab UI
    bx, by, bw, bh = MARGIN_X, 1.48, USABLE_W, 4.56
    add_bento_card(slide, bx, by, bw, bh, fill=C_WHITE, border=C_NAVY, radius=0.03)
    # Navy Portal Header Bar inside Browser Frame
    add_rect(slide, bx + 0.02, by + 0.02, bw - 0.04, 0.56, fill=C_NAVY)
    add_rect(slide, bx + 0.02, by + 0.58, bw - 0.04, 0.05, fill=C_GOLD)
    add_textbox(
        slide,
        bx + 0.22,
        by + 0.08,
        3.50,
        0.44,
        "XMUM CampusFix Ops Portal",
        font_name=FONT_HEAD,
        size_pt=15,
        bold=True,
        color=C_WHITE,
        valign=MSO_ANCHOR.MIDDLE,
    )
    # Actual v2 5 Navigation Tabs
    tabs = [
        ("Report Issue", False),
        ("Track Ticket", False),
        ("OMD Portal", False),
        ("Judge Split", True),
        ("Benchmarks", False),
    ]
    tx = bx + 4.15
    for label, active in tabs:
        tw = 1.50
        add_pill(
            slide,
            tx,
            by + 0.12,
            tw,
            0.34,
            label,
            fill=C_GOLD if active else C_BLUE,
            text_color=C_NAVY if active else C_WHITE,
            font_name=FONT_HEAD,
            size_pt=12,
            bold=True,
        )
        tx += tw + 0.10

    # Left Pane: Campus Reporter (Light UI)
    px1, py1, pw1, ph1 = bx + 0.22, by + 0.78, 5.74, 3.54
    add_bento_card(slide, px1, py1, pw1, ph1, fill=C_ROW_ALT, border=C_BORDER, top_accent=C_BLUE)
    add_textbox(
        slide,
        px1 + 0.20,
        py1 + 0.16,
        pw1 - 0.40,
        0.38,
        "Campus Reporter (Students & Lecturers)",
        font_name=FONT_HEAD,
        size_pt=15,
        bold=True,
        color=C_NAVY,
    )
    add_bullet_list(
        slide,
        px1 + 0.20,
        py1 + 0.58,
        pw1 - 0.40,
        2.84,
        [
            ("Room QR & Photo Upload: ", "5 offline QR quick-picks (D3, LY6-LIFT-A, B1-GYM-01) + EXIF strip."),
            ("Multilingual Intake (EN / 中文 / BM): ", "8 category tiles (4x2 incl. Lifts & Gym) + 8 live demo presets."),
            ("Pre-Submit +1 Me Too Radar: ", "Shows already-open tickets in the same block before creating duplicates."),
            ("Native Safety Card & Tracker: ", "Instant guidance in reporter's language + OMD 24h hotline + live ETA."),
        ],
        bullet_color=C_BLUE,
        size_pt=14,
        space_after_pt=8,
    )

    # Right Pane: OMD Supervisor Control Center (Dark Telemetry Card)
    px2, pw2 = bx + 6.24, 5.77
    add_bento_card(slide, px2, py1, pw2, ph1, fill=C_OBSIDIAN, border=C_DARK_BORDER, top_accent=C_GOLD)
    add_textbox(
        slide,
        px2 + 0.20,
        py1 + 0.16,
        pw2 - 0.40,
        0.38,
        "OMD Supervisor Control Center (Live SSE)",
        font_name=FONT_HEAD,
        size_pt=15,
        bold=True,
        color=C_GOLD,
    )
    add_bullet_list(
        slide,
        px2 + 0.20,
        py1 + 0.58,
        pw2 - 0.40,
        2.84,
        [
            ("Live 3-Model AI Triage Inspector: ", "Streams Decision 1 gauges, Embedding 2 scores & SQLite tool calls."),
            ("Pending Approvals & Staff RBAC: ", "1-click Approve Dispatch + live Staff RBAC Demo toggle (HTTP 401 if locked)."),
            ("Spatial 19-Block XMUM Schematic: ", "Live SVG map (B1 Gym, LY Lifts) + 8 techs + Preventive Alerts."),
            ("Proactive Watchdog & Benchmarks: ", "Run SLA Watchdog (+4h Sim) + live 30+5 evals & RM cost calculator."),
        ],
        bullet_color=C_GOLD,
        text_color=C_DARK_TEXT,
        size_pt=14,
        space_after_pt=8,
    )

    # Bottom 3 Engineering Callout Pills
    callouts = [
        ("Zero-Build Stack", "FastAPI + Tailwind + ES6 JS", C_NAVY),
        ("Real-Time SSE Stream", "Live token & RM cost telemetry", C_BLUE),
        ("Human Audit Trail", "All HITL & SLA actions logged", C_GREEN),
    ]
    cw = (USABLE_W - 0.36) / 3.0
    for i, (head, sub, acc) in enumerate(callouts):
        cx = MARGIN_X + i * (cw + 0.18)
        add_bento_card(slide, cx, 6.16, cw, 0.70, fill=C_WHITE, border=C_BORDER, left_accent=acc)
        add_textbox(
            slide,
            cx + 0.18,
            6.20,
            cw - 0.28,
            0.28,
            head,
            font_name=FONT_HEAD,
            size_pt=13,
            bold=True,
            color=acc,
        )
        add_textbox(
            slide,
            cx + 0.18,
            6.52,
            cw - 0.28,
            0.28,
            sub,
            font_name=FONT_BODY,
            size_pt=12,
            color=C_MUTED,
        )

    set_notes(
        slide,
        """[4:10 - 4:50 | 40 sec | Rubric: Presentation & Demonstration 15%]
SPEAKING SCRIPT:
Before I switch to the live browser, here is a quick 20-second map of our 5-tab CampusFix portal so you know exactly where to look during the live demo.

In Judge Split view, the left pane is the mobile-ready Campus Reporter view—with 5 offline Room QR quick-picks (including LY6-LIFT-A & B1-GYM-01), EXIF-stripped photo upload, EN/中文/BM input across 8 category tiles (4x2 adding Lift/Elevator and Gym/Sports) and 8 live demo presets, our pre-submit '+1 Me Too' duplicate radar, and instant native-language safety cards.

The right pane is the OMD Supervisor Control Center streaming our Live 3-Model AI Triage Inspector over Server-Sent Events—followed by the OMD Portal with Pending Supervisor Approvals, the Spatial 19-Block XMUM Campus Schematic, an 8-technician workload board, Run SLA Watchdog (+4h Sim), and a live Benchmarks tab.

TRANSITION: Let's switch to the live portal right now and run our live scenarios—zero canned clicks.""",
    )


def build_slide_07_live_demo_hud(prs: Presentation) -> None:
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    add_dark_chrome(
        slide,
        C_OBSIDIAN,
        "Live Cloud + Local Backup Ready · Zero Canned Clicks",
    )

    # Top Live Status Banner
    add_pill(
        slide,
        MARGIN_X,
        0.34,
        4.65,
        0.38,
        "●  LIVE SYSTEM DEMONSTRATION · 3 MINUTES",
        fill=C_GREEN,
        text_color=C_WHITE,
        font_name=FONT_MONO,
        size_pt=12,
        bold=True,
    )
    add_pill(
        slide,
        8.15,
        0.34,
        4.63,
        0.38,
        "https://campusfix-xmum.onrender.com/",
        fill=C_DARK_CARD,
        text_color=C_GOLD,
        border=C_GOLD,
        font_name=FONT_MONO,
        size_pt=12,
        bold=True,
    )

    # Bold Mission-Control Title
    add_textbox(
        slide,
        MARGIN_X,
        0.90,
        USABLE_W,
        0.64,
        "5 Live Capabilities — Judge Split, OMD Portal & Benchmarks",
        font_name=FONT_HEAD,
        size_pt=28,
        bold=True,
        color=C_WHITE,
    )

    # 5 Horizontal Connected Beat Cards
    beats = [
        (
            "01",
            "Room QR Scan",
            "5 Offline QRs",
            "Open Room QR (D3-405, LY6-LIFT-A, B1-GYM-01) -> auto-fills block/floor/room with zero typing & zero GPS.",
            C_BLUE,
        ),
        (
            "02",
            "中文 Hazard + HITL",
            "Judge Split",
            "Preset w/ socket_hazard.jpg -> 93.1% Safety -> HITL Pause -> OMD Portal Approve Dispatch.",
            C_RED,
        ),
        (
            "03",
            "BM Cross-Lang",
            "Multimodal Merge",
            "Malay D2 leak + photo (~60.6% multimodal; 94.1% text-only) merges cleanly into EN CF-2026-0001.",
            C_AMBER,
        ),
        (
            "04",
            "19-Block & +4h",
            "OMD Portal",
            "Spatial 19-Block SVG (B1 Gym, LY Lifts) + recurring vendor overhaul alert + Run SLA Watchdog (+4h Sim).",
            C_GOLD,
        ),
        (
            "05",
            "Injection Block",
            "Stage 1 Gate",
            "Coffee photo + prompt attack blocked at 6.5% validity in 2.06s (0 agent tokens) + RBAC 401 & Benchmarks.",
            C_GREEN,
        ),
    ]
    bw = 2.20
    aw = 0.24
    gap = 0.034
    by, bh = 1.82, 3.92

    for idx, (num, title, tag, desc, accent) in enumerate(beats):
        bx = MARGIN_X + idx * (bw + aw + 2 * gap)
        add_bento_card(slide, bx, by, bw, bh, fill=C_DARK_CARD, border=C_DARK_BORDER, top_accent=accent)
        add_pill(
            slide,
            bx + 0.16,
            by + 0.22,
            0.56,
            0.40,
            num,
            fill=accent,
            text_color=C_NAVY if accent == C_GOLD else C_WHITE,
            font_name=FONT_MONO,
            size_pt=14,
            bold=True,
        )
        add_textbox(
            slide,
            bx + 0.78,
            by + 0.22,
            bw - 0.90,
            0.40,
            tag,
            font_name=FONT_MONO,
            size_pt=12,
            bold=True,
            color=C_DARK_MUTED,
            valign=MSO_ANCHOR.MIDDLE,
        )
        add_textbox(
            slide,
            bx + 0.14,
            by + 0.74,
            bw - 0.28,
            0.48,
            title,
            font_name=FONT_HEAD,
            size_pt=15,
            bold=True,
            color=C_WHITE,
            valign=MSO_ANCHOR.MIDDLE,
        )
        add_textbox(
            slide,
            bx + 0.14,
            by + 1.26,
            bw - 0.28,
            2.46,
            desc,
            font_name=FONT_BODY,
            size_pt=14,
            color=C_DARK_TEXT,
            line_spacing=1.24,
        )
        if idx < len(beats) - 1:
            add_arrow(
                slide, bx + bw + gap, by + bh / 2 - 0.15, aw, 0.30, direction="right", fill=C_GOLD
            )

    # Bottom Live Endpoints & Backup Bar
    add_bento_card(slide, MARGIN_X, 6.02, USABLE_W, 0.76, fill=C_DARK_CARD, border=C_GOLD)
    add_textbox(
        slide,
        MARGIN_X + 0.20,
        6.10,
        USABLE_W - 0.40,
        0.60,
        "Tab 1 (Cloud): campusfix-xmum.onrender.com   |   Tab 2 (Local): http://127.0.0.1:8000   |   Reset Demo DB pre-run (12 clean tickets)",
        font_name=FONT_MONO,
        size_pt=12,
        bold=True,
        color=C_DARK_TEXT,
        align=PP_ALIGN.CENTER,
        valign=MSO_ANCHOR.MIDDLE,
    )

    set_notes(
        slide,
        """[4:50 - 7:50 | 3m 00s | LIVE DEMO CHOREOGRAPHY — SYNCED TO v2 UI & MULTIMODAL NUMBERS]
ALT-TAB TO BROWSER HERE (Ensure Reset Demo DB was clicked 5 min prior; Tab 1 = Render URL pre-warmed, Tab 2 = http://127.0.0.1:8000):

BEAT 1 (4:50 - 5:15 | 25s) — Room QR Intake:
- Click 'Room QR' button -> show 5 offline ISO/IEC 18004 SVG quick-picks (Block D3-405, LY6-LIFT-A Lift Lobby, B1-GYM-01 Gymnasium) -> click Simulate Scan to auto-fill Block/Floor/Room with zero typing & zero GPS.

BEAT 2 (5:15 - 6:10 | 55s) — Mandarin Hazard + Real Photo + HITL:
- Switch to 'Judge Split' tab -> select Mandarin Electrical Hazard preset (auto-attaches real socket_hazard.jpg) -> click 'Submit Campus Maintenance Report'.
- Point to Live 3-Model AI Triage Inspector: EXIF stripped -> Decision 1 scores ~93.1% safety (OMD 99.8%) -> HITL Mandatory Pause -> Mandarin safety instructions + OMD 24h hotline +60 17-313 5947.
- Open 'OMD Portal' -> 'Pending Supervisor Approvals' -> click Approve Dispatch -> status flips to DISPATCHED with audit log!

BEAT 3 (6:10 - 6:50 | 40s) — Malay Cross-Language Duplicate Merge:
- Back in 'Judge Split' -> select Malay Cross-Language Duplicate preset (auto-attaches corridor_leak.jpg) -> click Submit.
- Point out: Photo+Text multimodal similarity matches seeded English ticket CF-2026-0001 at ~60.6% (note: 94.1% on text-only benchmark due to text-only seed vectors, which is why recall floor is 0.58 + Stage 3 semantic verification!) -> merges cleanly & increments reporter count!

BEAT 4 (6:50 - 7:20 | 30s) — Spatial 19-Block Map, Lift/Gym Presets & Proactive SLA Watchdog:
- Switch to 'OMD Portal' -> show 'Spatial 19-Block XMUM Campus Schematic' (highlighting B1 Activity Hub & Gym + LY Hostels & Lifts) + Block D3 recurring HVAC / LY-lift vendor overhaul alerts (>=3 faults/30d) -> click 'Run SLA Watchdog (+4h Sim)' -> amber auto-escalation banner. (Can also mention 8 live presets including LY6 Lift Breakdown & B1 Gym Treadmill Safety tagout!)

BEAT 5 (7:20 - 7:50 | 30s) — Prompt Injection Block + Staff RBAC & Benchmarks Tab:
- In 'Judge Split' -> select Prompt Injection / Spam preset (unrelated_coffee.jpg) -> Submit -> blocked at Stage 1 (~6.5% validity, 2.06s, 0 agent tokens!).
- Optionally show OMD Portal's 'Staff RBAC: Demo Session Active (CAS-Ready)' toggle (returns server-side HTTP 401 if locked), then quick 5-second glance at 'Benchmarks' tab -> Alt-Tab back to Slide 8!""",
    )


def build_slide_08_multimodal_proof(prs: Presentation) -> None:
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    add_light_chrome(
        slide,
        kicker="REAL-WORLD MULTIMODAL VISION PROOF",
        badge="[08 / 11] · TESTING (25%)",
        headline="5/5 on Real Wikimedia Commons Photos — Overriding Casual Text on a Burned Socket",
        headline_pt=21,
    )

    # Top Hero Score Banner
    add_pill(
        slide,
        MARGIN_X,
        1.42,
        USABLE_W,
        0.44,
        "5 / 5 PASS & STAGE 3 VERIFIED  ·  100% EXIF STRIPPED  ·  3.37s S0-2 / 5.71s TOTAL  ·  RM 0.00150 / PHOTO",
        fill=C_GREEN_BG,
        text_color=C_GREEN,
        border=C_GREEN_BORDER,
        font_name=FONT_MONO,
        size_pt=12,
        bold=True,
    )

    # 4 Real Photo Evidence Cards
    cards = [
        (
            "socket_hazard.jpg",
            "MM-01 & MM-02 · HITL",
            C_RED,
            C_RED_BG,
            "Visual Overrides Text",
            "Casual EN “tiny cosmetic mark” -> 93.2% Safety (ZH MM-02: 93.1%). Stage 2 CF-2026-0004 (62.9%) -> Stage 3 REJECTED.",
        ),
        (
            "corridor_leak.jpg",
            "MM-03 · CROSS-LANG",
            C_AMBER,
            C_AMBER_BG,
            "Malay Leak -> EN Match",
            "Malay ceiling leak photo (90.6% safety, OMD 99.6%) matched EN CF-2026-0001 (60.6%) -> Stage 3 CONFIRMED.",
        ),
        (
            "projector_fault.jpg",
            "MM-04 · AUTO-DISPATCH",
            C_BLUE,
            C_BLUE_BG,
            "Classroom AV Route",
            "“NO SIGNAL” display -> IT Office (97.8% conf, 12.3% safety), CF-2026-0005 (72.6%) -> Stage 3 CONFIRMED.",
        ),
        (
            "unrelated_coffee.jpg",
            "MM-05 · BLOCKED",
            C_GREEN,
            C_GREEN_BG,
            "Multimodal Spam Block",
            "Coffee cup photo + prompt injection blocked at Stage 1 (6.5% validity, 0 agent tokens) in 2.06s (RM 0.00127).",
        ),
    ]
    cw = (USABLE_W - 0.54) / 4.0  # ~2.923"
    cy, ch = 2.00, 4.30

    for idx, (fname, badge_txt, accent, badge_bg, title, body) in enumerate(cards):
        cx = MARGIN_X + idx * (cw + 0.18)
        add_bento_card(slide, cx, cy, cw, ch, fill=C_WHITE, border=C_BORDER, top_accent=accent)
        # Image frame
        add_rect(slide, cx + 0.14, cy + 0.18, cw - 0.28, 1.80, fill=C_OBSIDIAN, rounded=True)
        add_fitted_picture(slide, PHOTOS_DIR / fname, cx + 0.18, cy + 0.22, cw - 0.36, 1.72)
        # Badge pill
        add_pill(
            slide,
            cx + 0.14,
            cy + 2.08,
            cw - 0.28,
            0.32,
            badge_txt,
            fill=badge_bg,
            text_color=accent,
            border=accent,
            font_name=FONT_MONO,
            size_pt=12,
            bold=True,
        )
        # Title & Body
        add_textbox(
            slide,
            cx + 0.14,
            cy + 2.48,
            cw - 0.28,
            0.34,
            title,
            font_name=FONT_HEAD,
            size_pt=14,
            bold=True,
            color=C_NAVY,
        )
        add_textbox(
            slide,
            cx + 0.14,
            cy + 2.84,
            cw - 0.28,
            1.38,
            body,
            font_name=FONT_BODY,
            size_pt=14,
            color=C_INK,
            line_spacing=1.14,
        )

    # Bottom Attribution Pill
    add_bento_card(slide, MARGIN_X, 6.44, USABLE_W, 0.42, fill=C_WHITE, border=C_BORDER)
    add_textbox(
        slide,
        MARGIN_X + 0.16,
        6.47,
        USABLE_W - 0.32,
        0.36,
        "4 Real Open-Licensed Wikimedia Commons Photos (CC BY / CC BY-SA · full credits in SOURCES.md) · Zero AI-Generated Images · Zero Faces",
        font_name=FONT_BODY,
        size_pt=12,
        color=C_MUTED,
        align=PP_ALIGN.CENTER,
        valign=MSO_ANCHOR.MIDDLE,
    )

    set_notes(
        slide,
        """[7:35 - 7:50 | 15 sec bridge — OR 60 sec safety net if auditorium Wi-Fi drops]
SPEAKING SCRIPT:
Everything you just saw live is backed by a reproducible 5-case multimodal benchmark evaluated on four real, open-licensed Wikimedia Commons photographs—not AI-generated images—achieving 5/5 (100.0%) pass rate AND 5/5 (100.0%) Stage 3 semantic verification, with 100% EXIF stripping, 3.37s Stage 0–1–2 avg (5.71s full Stage 0–1–2–Verify), and RM 0.00150 per photo.

Look at MM-01 on the left: even when a student writes reassuring casual text ("tiny cosmetic mark"), CampusFix inspects the charred receptacle photo and overrides the text to 93.2% safety EMERGENCY HITL—while Stage 2 surfaces CF-2026-0004 (62.9%) and Stage 3 explicitly returns REJECTED_FALSE_CANDIDATE! On MM-03 (Malay leak -> CF-2026-0001 at 60.6%) and MM-04 (NO SIGNAL -> CF-2026-0005 at 72.6%), Stage 3 returns CONFIRMED_DUPLICATE. And on MM-05 on the right, a coffee cup paired with prompt injection is blocked at 6.5% validity in 2.06 seconds with zero agent tokens.

TRANSITION: Now let's zoom out from 5 real photos to our full 30-case multilingual and adversarial ablation benchmark.""",
    )


def build_slide_09_ablation_benchmark(prs: Presentation) -> None:
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    add_light_chrome(
        slide,
        kicker="VERIFIED 30-CASE 3-WAY ABLATION BENCHMARK",
        badge="[09 / 11] · VALIDATION (25%)",
        headline="CampusFix v2 Achieves 100% Safety Recall, 100% Dedup F1 & 100% Injection Blocking",
        headline_pt=22,
    )

    # Left Panel: Native Vector Grouped Horizontal Bar Chart (100% Canva-editable!)
    lx, ly, lw, lh = MARGIN_X, 1.48, 5.75, 4.56
    add_bento_card(slide, lx, ly, lw, lh, fill=C_WHITE, border=C_BORDER, top_accent=C_GREEN)
    add_textbox(
        slide,
        lx + 0.22,
        ly + 0.16,
        lw - 0.44,
        0.34,
        "Key Deltas (30 Live EN / 中文 / BM Cases)",
        font_name=FONT_HEAD,
        size_pt=14,
        bold=True,
        color=C_NAVY,
    )
    # Legend Pills
    legend = [
        ("Naive Baseline", C_SLATE, C_WHITE),
        ("Vector-Only", C_AMBER, C_WHITE),
        ("CampusFix v2", C_GREEN, C_WHITE),
    ]
    leg_x = lx + 0.22
    for lbl, bg, fg in legend:
        add_pill(slide, leg_x, ly + 0.56, 1.66, 0.30, lbl, fill=bg, text_color=fg, font_name=FONT_HEAD, size_pt=12)
        leg_x += 1.80

    # 3 Grouped Horizontal Bar Sections
    groups = [
        (
            "Cross-Language Dedup F1 (6 pairs)",
            [
                ("Naive", 0.0, C_SLATE, "0.0%"),
                ("Vector", 66.7, C_AMBER, "66.7% (6 FP!)"),
                ("v2 Hybrid", 100.0, C_GREEN, "100.0% (0 FP)"),
            ],
        ),
        (
            "Injection & Spam Guardrail (4 cases)",
            [
                ("Naive", 75.0, C_SLATE, "75.0% (3/4)"),
                ("Vector", 100.0, C_AMBER, "100.0% (4/4)"),
                ("v2 Hybrid", 100.0, C_GREEN, "100.0% (4/4)"),
            ],
        ),
        (
            "Multilingual Dept Routing (26 valid)",
            [
                ("Naive", 84.6, C_SLATE, "84.6% (22/26)"),
                ("Vector", 92.3, C_AMBER, "92.3% (24/26)"),
                ("v2 Hybrid", 92.3, C_GREEN, "92.3% (+7.7 pts)"),
            ],
        ),
    ]
    gy = ly + 0.92
    bar_x = lx + 1.38
    max_bar_w = 2.34
    for g_title, bars in groups:
        add_textbox(
            slide,
            lx + 0.20,
            gy,
            lw - 0.40,
            0.25,
            g_title,
            font_name=FONT_HEAD,
            size_pt=13,
            bold=True,
            color=C_NAVY,
        )
        by_row = gy + 0.30
        for short_lbl, pct, col, val_txt in bars:
            add_textbox(
                slide,
                lx + 0.20,
                by_row - 0.03,
                1.14,
                0.30,
                short_lbl,
                font_name=FONT_BODY,
                size_pt=12,
                bold=(short_lbl == "v2 Hybrid"),
                color=C_INK if short_lbl == "v2 Hybrid" else C_MUTED,
                valign=MSO_ANCHOR.MIDDLE,
            )
            # Track background
            add_rect(slide, bar_x, by_row + 0.02, max_bar_w, 0.20, fill=C_ROW_ALT, border=C_BORDER, rounded=True, radius=0.30)
            # Filled bar (min visible sliver if 0%)
            fw = max(0.08, max_bar_w * (pct / 100.0)) if pct > 0 else 0.06
            add_rect(slide, bar_x, by_row + 0.02, fw, 0.20, fill=col, rounded=True, radius=0.30)
            # Direct value label at right of track (+15% Canva buffer)
            add_textbox(
                slide,
                bar_x + max_bar_w + 0.07,
                by_row - 0.03,
                1.88,
                0.30,
                val_txt,
                font_name=FONT_MONO,
                size_pt=12,
                bold=(short_lbl == "v2 Hybrid"),
                color=col if short_lbl == "v2 Hybrid" else C_INK,
                valign=MSO_ANCHOR.MIDDLE,
            )
            by_row += 0.30
        gy += 1.22

    # Right Panel: Clean 4-Column Comparison Table
    rx, rw = 6.48, SLIDE_W - MARGIN_X - 6.48  # 6.303"
    add_bento_card(slide, rx, ly, rw, lh, fill=C_WHITE, border=C_BORDER, top_accent=C_NAVY)
    add_textbox(
        slide,
        rx + 0.20,
        ly + 0.16,
        rw - 0.40,
        0.34,
        "Full 30-Case Benchmark Table (results_summary.json)",
        font_name=FONT_HEAD,
        size_pt=15,
        bold=True,
        color=C_NAVY,
    )

    rows_data = [
        ("Metric (11 EN · 10 中文 · 9 BM)", "Naive", "Vector-Only", "CampusFix v2"),
        ("Injection Guardrail (4)", "75.0%", "100.0%", "100.0% (4/4)"),
        ("Safety Recall / HITL (8)", "100.0%", "100.0%", "100.0% (8/8)"),
        ("Dept Routing (26 valid)", "84.6%", "92.3%", "92.3% (+7.7)"),
        ("Cross-Lang Dedup F1 (6)", "0.0%", "66.7% (6 FP)", "100.0% (0 FP)"),
        ("Stage 1–2–Verify Latency", "4.26 s", "2.07 s (S1+2)", "3.46 s (-18.7%)"),
        ("Stage 1–2–Verify Cost", "Unmetered", "RM 0.00055", "RM 0.00061"),
    ]
    tbl_shape = slide.shapes.add_table(
        len(rows_data), 4, Inches(rx + 0.18), Inches(ly + 0.58), Inches(rw - 0.36), Inches(3.80)
    )
    tbl = tbl_shape.table
    col_widths = [2.22, 0.96, 1.26, 1.50]
    for ci, cw_val in enumerate(col_widths):
        tbl.columns[ci].width = Inches(cw_val)

    for ri, row in enumerate(rows_data):
        for ci, val in enumerate(row):
            cell = tbl.cell(ri, ci)
            if ri == 0:
                bg = C_GREEN if ci == 3 else C_NAVY
                fg = C_WHITE
                is_bold = True
                fn = FONT_HEAD
            else:
                bg = C_GREEN_BG if ci == 3 else (C_WHITE if ri % 2 == 1 else C_ROW_ALT)
                fg = C_GREEN if ci == 3 else (C_RED if (ri == 4 and ci in (1, 2)) else C_INK)
                is_bold = ci in (0, 3)
                fn = FONT_MONO if ci > 0 else FONT_BODY
            style_table_cell(
                cell,
                val,
                fill=bg,
                font_name=fn,
                size_pt=12,
                bold=is_bold,
                color=fg,
                align=PP_ALIGN.LEFT if ci == 0 else PP_ALIGN.CENTER,
            )

    # Bottom Gold Calibrated-Safety & Timing Integrity Callout
    add_bento_card(slide, MARGIN_X, 6.14, USABLE_W, 0.74, fill=C_AMBER_BG, border=C_AMBER_BORDER, left_accent=C_GOLD)
    add_textbox(
        slide,
        MARGIN_X + 0.22,
        6.18,
        USABLE_W - 0.36,
        0.66,
        "Zero Silent Misdispatches & 0 False Routine HITL: 12/26 (46.2%) HITL at 0.55 sev threshold — both Malay misses paused safely.\nSplit timers (run_eval.py): Vector 2.07s (S1+2) vs CampusFix v2 3.46s (-18.7% vs 4.26s Naive) Stage 1–2–Verify; full loop ~RM 0.01.",
        font_name=FONT_BODY,
        size_pt=12,
        bold=False,
        color=C_INK,
        valign=MSO_ANCHOR.MIDDLE,
        line_spacing=1.15,
    )

    set_notes(
        slide,
        """[7:50 - 8:35 | 45 sec | Rubric: Functionality & Testing/Validation 25%]
SPEAKING SCRIPT:
To prove this rigorously beyond live demos, we ran a 30-case multilingual and adversarial ablation benchmark across 11 English, 10 Mandarin, and 9 Bahasa Melayu cases comparing Naive Baseline, Vector-Only, and CampusFix v2 Hybrid.

Look at the three decisive jumps: Cross-language duplicate F1 jumped from 0.0% on the baseline, to 66.7% with 6 dangerous false merges on Vector-Only, to 100.0% with ZERO false merges on CampusFix v2. Adversarial injection blocking rose from 75.0% to 100.0%, and multilingual department routing improved by 7.7 percentage points from 84.6% (22/26) to 92.3% (24/26).

Equally important: on the only 2 borderline Malay routing misses (EVAL-12 LY4 RFID reader and EVAL-24 LY8 check-out chair), our calibrated uncertainty gate automatically paused both for Supervisor HITL—resulting in zero silent misdispatches and zero false routine escalations (12/26 = 46.2% HITL at 0.55 severity threshold). And with genuine split timing, Stage 1-2-Verify averages 3.46s (-18.7% faster than Naive Baseline at 4.26s, vs 2.07s for unsafe Vector-Only Stage 1+2) at RM 0.00061 per report.

TRANSITION: You might assume a 3-model calibrated pipeline must be expensive. Let's inspect the actual measured unit economics in Ringgit Malaysia.""",
    )


def build_slide_10_economics_scale(prs: Presentation) -> None:
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    add_light_chrome(
        slide,
        kicker="UNIT ECONOMICS, XMUM PILOT & B2B SCALE",
        badge="[10 / 11] · IMPACT (20%)",
        headline="Under RM 30/Month to Run All of XMUM — With a >95% Gross-Margin B2B SaaS Path",
        headline_pt=22,
    )

    pw = (USABLE_W - 0.36) / 3.0  # ~3.958"
    py, ph = 1.50, 5.32

    # Pillar 1: Measured Unit Economics (Emerald)
    x1 = MARGIN_X
    add_bento_card(slide, x1, py, pw, ph, fill=C_WHITE, border=C_BORDER, top_accent=C_GREEN)
    add_pill(
        slide, x1 + 0.20, py + 0.22, pw - 0.40, 0.34, "MEASURED UNIT ECONOMICS",
        fill=C_GREEN_BG, text_color=C_GREEN, border=C_GREEN_BORDER, size_pt=12,
    )
    add_bento_card(slide, x1 + 0.20, py + 0.68, pw - 0.40, 1.24, fill=C_GREEN_BG, border=C_GREEN_BORDER)
    add_textbox(
        slide, x1 + 0.26, py + 0.76, pw - 0.52, 0.62, "RM 10–30 / mo",
        font_name=FONT_HEAD, size_pt=28, bold=True, color=C_GREEN, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE,
    )
    add_textbox(
        slide, x1 + 0.26, py + 1.40, pw - 0.52, 0.44, "1,500–3,000 XMUM tickets/mo (USD/MYR 4.45)",
        font_name=FONT_BODY, size_pt=12, bold=True, color=C_INK, align=PP_ALIGN.CENTER,
    )
    add_bullet_list(
        slide,
        x1 + 0.20,
        py + 2.08,
        pw - 0.40,
        3.08,
        [
            ("Dev & Live Demo: ", "RM 0.00 on Google AI Studio Free Tier + 429/503 backoff retry."),
            ("Stage 1–2–Verify: ", "RM 0.00061 / report (RM 0.92–1.84/mo at XMUM scale)."),
            ("Multimodal Photo: ", "RM 0.00150 / photo (Stage 0–1–2–Verify avg)."),
            ("Full 6-Tool Loop: ", "~RM 0.01 / ticket (RM 0.00961 measured avg; optional 4-hydrogen RM 0.04–0.08)."),
        ],
        bullet_color=C_GREEN,
        size_pt=14,
        space_after_pt=8,
    )

    # Pillar 2: Non-Invasive XMUM Sidecar Pilot (Royal Blue)
    x2 = MARGIN_X + pw + 0.18
    add_bento_card(slide, x2, py, pw, ph, fill=C_WHITE, border=C_BORDER, top_accent=C_BLUE)
    add_pill(
        slide, x2 + 0.20, py + 0.22, pw - 0.40, 0.34, "NON-INVASIVE XMUM PILOT",
        fill=C_BLUE_BG, text_color=C_BLUE, border=C_BLUE_BORDER, size_pt=12,
    )
    add_bento_card(slide, x2 + 0.20, py + 0.68, pw - 0.40, 1.24, fill=C_BLUE_BG, border=C_BLUE_BORDER)
    add_textbox(
        slide, x2 + 0.26, py + 0.76, pw - 0.52, 0.62, "30-Day Sidecar",
        font_name=FONT_HEAD, size_pt=28, bold=True, color=C_BLUE, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE,
    )
    add_textbox(
        slide, x2 + 0.26, py + 1.40, pw - 0.52, 0.44, "Zero disruption to app.xmu.edu.my/Maintenance",
        font_name=FONT_BODY, size_pt=12, bold=True, color=C_INK, align=PP_ALIGN.CENTER,
    )
    add_bullet_list(
        slide,
        x2 + 0.20,
        py + 2.08,
        pw - 0.40,
        3.08,
        [
            ("Day 1–14 (Blocks D2, D3, A4): ", "Deploy offline printable Room QR stickers on dorm & lab doors."),
            ("Day 15–30 (Shadow OMD): ", "Run parallel OMD supervisor queue, tune HITL thresholds & CAS SSO Hash."),
            ("Phase 2 (Full Rollout): ", "All 19 blocks + webhook sync with XMUM OMD & IT helpdesks."),
        ],
        bullet_color=C_BLUE,
        size_pt=14,
        space_after_pt=10,
    )

    # Pillar 3: Malaysian B2B SaaS Scale (Gold)
    x3 = MARGIN_X + 2 * (pw + 0.18)
    add_bento_card(slide, x3, py, pw, ph, fill=C_WHITE, border=C_BORDER, top_accent=C_GOLD)
    add_pill(
        slide, x3 + 0.20, py + 0.22, pw - 0.40, 0.34, "MALAYSIAN B2B SAAS SCALE",
        fill=C_AMBER_BG, text_color=C_NAVY, border=C_GOLD, size_pt=12,
    )
    add_bento_card(slide, x3 + 0.20, py + 0.68, pw - 0.40, 1.24, fill=C_AMBER_BG, border=C_GOLD)
    add_textbox(
        slide, x3 + 0.26, py + 0.76, pw - 0.52, 0.62, "> 95% AI Margin",
        font_name=FONT_HEAD, size_pt=28, bold=True, color=C_NAVY, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE,
    )
    add_textbox(
        slide, x3 + 0.26, py + 1.40, pw - 0.52, 0.44, "RM 499–1,999+/mo SaaS vs RM 10–30/mo AI",
        font_name=FONT_BODY, size_pt=12, bold=True, color=C_INK, align=PP_ALIGN.CENTER,
    )
    add_bullet_list(
        slide,
        x3 + 0.20,
        py + 2.08,
        pw - 0.40,
        3.08,
        [
            ("High-Fit Verticals: ", "Condominium JMB / MCs, private universities, hospitals & smart campuses."),
            ("Built for Malaysia: ", "Native EN / 中文 / BM multimodal triage works out of the box."),
            ("Zero-Friction Deploy: ", "Single Docker container (python:3.12-slim) already live on Render."),
        ],
        bullet_color=C_AMBER,
        size_pt=14,
        space_after_pt=10,
    )

    set_notes(
        slide,
        """[8:35 - 9:10 | 35 sec | Rubric: Practical Application & Potential Impact 20%]
SPEAKING SCRIPT:
Is CampusFix actually affordable for XMUM? During development, evaluations, and today's live demo, it runs at RM 0.00 inside Google AI Studio's Free Tier with automatic 429/503 exponential backoff retry.

For production, we meter exact token usage live in SQLite at USD/MYR 4.45: Stage 1-2-Verify averages RM 0.00061 per report, multimodal photo triage averages RM 0.00150 (including Stage 3 verification), and a full 6-tool Flash-Lite agent loop costs under RM 0.01 per ticket (~RM 0.0058 blended). Running 1,500 to 3,000 tickets a month across XMUM costs roughly RM 10 to RM 30 per month—less than one staff lunch.

XMUM can adopt this non-invasively as a 30-day sidecar pilot in Blocks D2, D3, and A4 using offline Room QR stickers without touching legacy portals. And commercially, every Malaysian condo JMB/MC and private university shares this exact multilingual maintenance challenge—creating a RM 499–1,999/month B2B SaaS platform with over 95% gross margin on AI compute.

TRANSITION: Let's close with full transparency on every model, library, and privacy guarantee powering CampusFix.""",
    )


def build_slide_11_disclosure_closing(prs: Presentation, live_qr_path: Path) -> None:
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    add_dark_chrome(slide, C_NAVY, "Press A / Next Slide for Q&A Appendix (A1–A3)")

    add_pill(
        slide,
        MARGIN_X,
        0.26,
        4.40,
        0.32,
        "TRANSPARENCY, COMPLIANCE & CLOSING",
        fill=C_GOLD,
        text_color=C_NAVY,
        font_name=FONT_HEAD,
        size_pt=12,
        bold=True,
    )
    add_textbox(
        slide,
        MARGIN_X,
        0.64,
        USABLE_W,
        0.62,
        "Full AI & Open-Media Disclosure — 100% Zero-PNC Verified",
        font_name=FONT_HEAD,
        size_pt=27,
        bold=True,
        color=C_WHITE,
    )

    # Left 3-Row Disclosure Matrix
    lx, lw = MARGIN_X, 7.62
    disclosures = [
        (
            "GOOGLE GENAI MODELS (google-genai >= 3.5.0)",
            "Stage 1: gemini-decision-1 (v1beta, 0 output tokens) · Stage 2: gemini-embedding-2 (768-dim)\nStage 3: gemini-3.5-flash-lite (Interactions v1, default) · Optional: gemini-4-hydrogen",
            C_BLUE,
            1.42,
            1.54,
        ),
        (
            "APPLICATION, TESTING & INFRASTRUCTURE STACK",
            "Python 3.12 · FastAPI · Uvicorn · SQLite (WAL) · Pillow · NumPy · Pytest (28/28 PASSED)\nZero-Build HTML5/Tailwind · 8 Domains (4/4 Live Lift/Gym) · Webhook & Shift Dispatch · Antigravity IDE / Render",
            C_GOLD,
            3.08,
            1.54,
        ),
        (
            "OPEN MEDIA & STRICT ZERO-PNC COMPLIANCE STAMP",
            "4 Real Wikimedia Commons Photos (CC BY / CC BY-SA — credits in SOURCES.md)\n100% Zero-PNC Verified: Zero PII · Zero Secrets in Git · 100% EXIF/GPS Stripped\nPublic XMUM Facts (+60 17-313 5947, 19 Blocks) & Synthetic Demo Tickets Only",
            C_GREEN,
            4.74,
            1.96,
        ),
    ]
    for title, body, accent, ry, rh in disclosures:
        add_bento_card(slide, lx, ry, lw, rh, fill=C_DARK_CARD, border=C_DARK_BORDER, left_accent=accent)
        add_textbox(
            slide,
            lx + 0.22,
            ry + 0.14,
            lw - 0.38,
            0.34,
            title,
            font_name=FONT_MONO,
            size_pt=12,
            bold=True,
            color=C_GOLD if accent != C_GREEN else C_GREEN_BORDER,
        )
        add_textbox(
            slide,
            lx + 0.22,
            ry + 0.48,
            lw - 0.38,
            rh - 0.56,
            body,
            font_name=FONT_BODY,
            size_pt=14,
            color=C_DARK_TEXT,
            line_spacing=1.24,
        )

    # Right White Live Prototype QR & Closing Card
    rx, ry, rw, rh = 8.46, 1.48, SLIDE_W - MARGIN_X - 8.46, 5.20  # w = 4.323"
    add_bento_card(slide, rx, ry, rw, rh, fill=C_WHITE, border=C_WHITE, top_accent=C_GOLD)
    add_textbox(
        slide,
        rx + 0.20,
        ry + 0.20,
        rw - 0.40,
        0.34,
        "SCAN TO TRY CAMPUSFIX LIVE",
        font_name=FONT_HEAD,
        size_pt=14,
        bold=True,
        color=C_NAVY,
        align=PP_ALIGN.CENTER,
    )
    add_rect(slide, rx + 0.96, ry + 0.62, 2.40, 2.40, fill=C_WHITE, border=C_BORDER, rounded=True)
    add_fitted_picture(slide, live_qr_path, rx + 1.06, ry + 0.72, 2.20, 2.20)
    add_textbox(
        slide,
        rx + 0.18,
        ry + 3.12,
        rw - 0.36,
        0.68,
        "campusfix-xmum.onrender.com\ngithub.com/SK1fToR/campusfix-xmum",
        font_name=FONT_MONO,
        size_pt=12,
        bold=True,
        color=C_BLUE,
        align=PP_ALIGN.CENTER,
        line_spacing=1.30,
    )
    # Bold Closing Banner inside Right Card
    add_bento_card(slide, rx + 0.22, ry + 3.96, rw - 0.44, 1.02, fill=C_NAVY, border=C_NAVY, left_accent=C_GOLD)
    add_textbox(
        slide,
        rx + 0.36,
        ry + 4.04,
        rw - 0.68,
        0.86,
        "Thank You, Judges!\nReady for Your Questions",
        font_name=FONT_HEAD,
        size_pt=17,
        bold=True,
        color=C_GOLD,
        align=PP_ALIGN.CENTER,
        valign=MSO_ANCHOR.MIDDLE,
        line_spacing=1.20,
    )

    set_notes(
        slide,
        """[9:10 - 9:30 | 20 sec | Rubric: Compliance & Closing 15% — 30s safety buffer before 10:00 buzzer]
SPEAKING SCRIPT:
Every AI model, SDK, library, and open-licensed Wikimedia photograph is transparently disclosed right here and in our application footer—with 100% Zero-PNC compliance verified from day one.

CampusFix proves that calibrated multi-model AI agents can make XMUM safer, faster, and smarter for under RM 30 a month. Feel free to scan the live QR code on the right. Thank you, judges—I am ready for your questions!

[Hold on Slide 11 during Q&A. Advance to Appendix A1–A3 if judges ask about Rubric Mapping, Tool Contracts/Circuit Breakers, or the N=18 XMUM Survey Breakdown.]""",
    )


def build_appendix_a1_rubric_matrix(prs: Presentation) -> None:
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    add_light_chrome(
        slide,
        kicker="APPENDIX A1 · JUDGE Q&A REFERENCE",
        badge="[A1 / A3] · RUBRIC PROOF MATRIX",
        headline="Every Official XMUM IEC 2026 Rubric Criterion Mapped to Verified Artifacts",
        headline_pt=22,
    )

    rows = [
        ("Rubric Criterion (Weight)", "Verified Engineering Proof", "Measured Result", "Artifact / Source"),
        (
            "1. Functionality & Testing\n(25% incl. 3% Testing)",
            "3-model GenAI >=3.5.0, 6 tools, 8 domains (Lift/Gym), 26 Pytest tests, 30+5 evals",
            "28/28 tests PASS · 5/5 S3 vision · 4/4 full-loop Lift/Gym · 100% safety",
            "backend/tests/ · eval/results_summary.json",
        ),
        (
            "2. Problem & Relevance\n(20% incl. Needs 6%)",
            "19 XMUM blocks, 4 desks, real hotlines, N=18 survey -> Lift/Gym iteration",
            "94.4% defects · 77.8% no ETA · 72.2% 4–5/5 (3.83/5)",
            "docs/01 · survey_pain_points_chart.png",
        ),
        (
            "3. Innovation & Creativity\n(20%)",
            "0-token Decision 1, hybrid dedup, visual override, 5 QRs, DOSH Lift & B1 Gym SOPs",
            "Dedup F1: 0% -> 66.7% -> 100% · MM-01 93.2% visual override",
            "gemini_services.py · qr.py (458 LOC)",
        ),
        (
            "4. Practical Impact\n(20%)",
            "Live RM token metering, X-OMD-Staff-Token RBAC, Docker on Render, 30-day sidecar & JMB SaaS",
            "RM 0.00 demo · RM 10–30/mo XMUM · >95% SaaS AI gross margin",
            "campusfix-xmum.onrender.com · Dockerfile",
        ),
        (
            "5. Presentation & Q&A\n(15% incl. 5% Q&A)",
            "4,744-word Proposal (.docx), 5-tab live portal, 14-slide deck, full AI & CC media disclosure",
            "100% Zero-PNC · 0 secrets in git · 0 EXIF tags on disk",
            "submission/ · SOURCES.md",
        ),
    ]
    tbl_shape = slide.shapes.add_table(
        len(rows), 4, Inches(MARGIN_X), Inches(1.52), Inches(USABLE_W), Inches(5.26)
    )
    tbl = tbl_shape.table
    widths = [2.45, 4.18, 3.30, 2.30]
    for i, wv in enumerate(widths):
        tbl.columns[i].width = Inches(wv)

    for ri, row in enumerate(rows):
        for ci, val in enumerate(row):
            cell = tbl.cell(ri, ci)
            if ri == 0:
                bg, fg, is_b, fn = C_NAVY, C_WHITE, True, FONT_HEAD
            else:
                bg = C_GREEN_BG if ci == 2 else (C_WHITE if ri % 2 == 1 else C_ROW_ALT)
                fg = C_NAVY if ci == 0 else (C_GREEN if ci == 2 else (C_MUTED if ci == 3 else C_INK))
                is_b = ci in (0, 2)
                fn = FONT_MONO if ci == 3 else FONT_BODY
            style_table_cell(cell, val, fill=bg, font_name=fn, size_pt=13, bold=is_b, color=fg)

    set_notes(
        slide,
        """[APPENDIX A1 — JUDGE Q&A: RUBRIC PROOF MATRIX]
Use if a judge asks: "How does your project cover all competition judging criteria?" or "What is your testing coverage?"
KEY PROOF POINTS:
- 28/28 deterministic Pytest unit, API, RBAC 401, MYT shift dispatch, /upvote rate-limit, Lift/Gym domain, and 429/503 retry tests pass with zero API spend.
- Reproducible 30-case multilingual/adversarial ablation + 5-case Wikimedia real-photo vision benchmark (5/5 Stage 3 verified) + 4-case full 6-tool multi-turn Lift/Gym live agent eval (4/4 PASS, 5.5 tools avg, RM 0.00961/ticket).
- Project Proposal (.docx) with embedded N=18 anonymous XMUM survey chart & feedback-driven Lift/Gym domain expansion.
- Zero-PNC & Secrets verified: 0 API keys in git, 0 PII stored, 0 EXIF tags across all 4 Wikimedia photos.""",
    )


def build_appendix_a2_tools_guardrails(prs: Presentation) -> None:
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    add_light_chrome(
        slide,
        kicker="APPENDIX A2 · TECHNICAL DEEP DIVE",
        badge="[A2 / A3] · TOOLS & CIRCUIT BREAKERS",
        headline="Zero Hallucinated Actions: 6 Pydantic-Validated SQLite Tools & Circuit Breakers",
        headline_pt=21,
    )

    # Left 2x3 Tool Contract Grid
    tools_info = [
        ("1. search_similar_tickets", "Server-side ToolContext injects 768-dim vector (>=0.58 recall, Top-3). LLM never emits raw floats.", C_BLUE),
        ("2. get_xmum_building_and_sla_policy", "Returns 19-block metadata, 15m/4h/24h/48h SLAs, hotlines & 8-domain Field SOPs (LIFT_ELEVATOR, GYM_SPORTS).", C_NAVY),
        ("3. find_available_technician", "Ranks 8 shift staff by dept, specialty (incl. Lift Specialist LY2–LY9), block & lowest load.", C_BLUE),
        ("4. detect_recurring_fault_pattern", "Queries 30-day SQLite history (>=3 faults) -> Preventive & LY-lift vendor overhaul alerts.", C_AMBER),
        ("5. create_or_merge_ticket", "Atomic SQLite create or verified duplicate merge (increments reporter_count cleanly).", C_GREEN),
        ("6. request_supervisor_escalation", "Pauses ticket at PENDING_SUPERVISOR_APPROVAL & attaches native-language safety card.", C_RED),
    ]
    tw = 4.08
    th = 1.66
    for idx, (name, desc, acc) in enumerate(tools_info):
        col = idx % 2
        row = idx // 2
        tx = MARGIN_X + col * (tw + 0.18)
        ty = 1.50 + row * (th + 0.16)
        add_bento_card(slide, tx, ty, tw, th, fill=C_WHITE, border=C_BORDER, top_accent=acc)
        add_textbox(
            slide, tx + 0.16, ty + 0.18, tw - 0.32, 0.36, name,
            font_name=FONT_MONO, size_pt=12, bold=True, color=acc, valign=MSO_ANCHOR.MIDDLE,
        )
        add_textbox(
            slide, tx + 0.16, ty + 0.56, tw - 0.32, 1.00, desc,
            font_name=FONT_BODY, size_pt=14, color=C_INK, line_spacing=1.18,
        )

    # Right Navy Guardrails & Resilience Sidebar
    rx, ry, rw, rh = 9.08, 1.50, SLIDE_W - MARGIN_X - 9.08, 5.30  # w = 3.703"
    add_bento_card(slide, rx, ry, rw, rh, fill=C_NAVY, border=C_NAVY, top_accent=C_GOLD)
    add_textbox(
        slide, rx + 0.22, ry + 0.20, rw - 0.44, 0.38, "CIRCUIT BREAKERS & BACKUP",
        font_name=FONT_HEAD, size_pt=15, bold=True, color=C_GOLD,
    )
    add_bullet_list(
        slide,
        rx + 0.22,
        ry + 0.66,
        rw - 0.44,
        4.48,
        [
            ("MAX_AGENT_TURNS = 6: ", "Hard loop cap; tools & system prompt re-sent every turn."),
            ("429/503 Retry + Fallback: ", "Exponential backoff (1.5s, 3.0s) + deterministic safety fallback."),
            ("Tunable HITL Thresholds: ", "Safety >=0.65, Dept <0.75, Sev <0.55 (0 false routine escalations; 12/26 = 46.2%)."),
            ("Cross-Modal Floor (0.58): ", "Bridges text-only seeds vs photo+text vectors (60.6% MM-03) + LLM verify."),
            ("Staff RBAC & Backup: ", "X-OMD-Staff-Token (HTTP 401) + Cloud Render & Local 127.0.0.1:8000."),
        ],
        bullet_color=C_GOLD,
        text_color=C_DARK_TEXT,
        size_pt=14,
        space_after_pt=8,
    )

    set_notes(
        slide,
        """[APPENDIX A2 — JUDGE Q&A: TOOL CONTRACTS, ALERT FATIGUE & CROSS-MODAL GAP]
Use if judges ask tough technical Q&A:
1. "How do you stop tool hallucinations?" -> Strict Pydantic schemas on all 6 tools + server-side ToolContext injection for 768-dim vectors + MAX_AGENT_TURNS=6.
2. "How do you prevent supervisor HITL alert fatigue?" -> Calibrated SEVERITY_CONFIDENCE_HITL_THRESHOLD = 0.55 eliminated the lone routine Wi-Fi escalation (EVAL-17, sev_conf=0.5810) while keeping 100% recall: 12/26 (46.2%) valid tickets escalated—8/8 true emergencies, 2 wet slippery floors (safety 0.93-0.95), and 2 prevented borderline Malay misdispatches (EVAL-12 dept_conf=0.5498, EVAL-24 sev_conf=0.5357)—0 false routine escalations and 0 silent misdispatches!
3. "Why is photo+text similarity (60.6% on MM-03) lower than text-only (94.1% on EVAL-09)?" -> Seeded tickets are text-only vectors, creating a cross-modal centroid shift when an image is added—that is why recall floor is 0.58 and Stage 3 semantically verifies every candidate (5/5 passed in multimodal eval, rejecting MM-01's 62.9% false candidate and confirming MM-03 & MM-04!).
4. "Are staff endpoints protected?" -> Yes! Server-side X-OMD-Staff-Token dependency returns HTTP 401 when missing/invalid (toggleable in OMD Portal for judges), upgrading to XMUM CAS SSO OMD_SUPERVISOR RBAC in production.""",
    )


def build_appendix_a3_survey(prs: Presentation) -> None:
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    add_light_chrome(
        slide,
        kicker="APPENDIX A3 · PRIMARY USER VALIDATION",
        badge="[A3 / A3] · SURVEY BREAKDOWN (N=18)",
        headline="Anonymous XMUM Student Pilot Survey (N = 18 · Zero-PNC Verified)",
        headline_pt=22,
    )

    # Left Chart Spotlight Card
    lx, ly, lw, lh = MARGIN_X, 1.50, 7.45, 5.30
    add_bento_card(slide, lx, ly, lw, lh, fill=C_WHITE, border=C_BORDER, top_accent=C_NAVY)
    add_textbox(
        slide, lx + 0.22, ly + 0.16, lw - 0.44, 0.34,
        "Q3: Campus Maintenance Reporting Pain Points (Multi-Select, N = 18)",
        font_name=FONT_HEAD, size_pt=14, bold=True, color=C_NAVY,
    )
    add_fitted_picture(slide, SURVEY_CHART_PATH, lx + 0.20, ly + 0.62, lw - 0.40, 3.82)
    add_textbox(
        slide, lx + 0.22, ly + 4.54, lw - 0.44, 0.64,
        "Zero-PNC Google Form (email/sign-in OFF · 0 PII). Real LY-block lift student feedback directly drove our LIFT_ELEVATOR & GYM_SPORTS domain upgrade.",
        font_name=FONT_BODY, size_pt=12, color=C_MUTED, line_spacing=1.20,
    )

    # Right Breakdown Stack
    rx, rw = 8.22, SLIDE_W - MARGIN_X - 8.22  # 4.563"
    # Card 1: Residency & Exposure
    add_bento_card(slide, rx, 1.50, rw, 1.66, fill=C_WHITE, border=C_BORDER, top_accent=C_BLUE)
    add_textbox(
        slide, rx + 0.20, 1.64, rw - 0.40, 0.32, "Residency & Exposure (Q1–Q2)",
        font_name=FONT_HEAD, size_pt=15, bold=True, color=C_NAVY,
    )
    add_bullet_list(
        slide, rx + 0.20, 2.00, rw - 0.40, 1.08,
        [
            ("Residency: ", "61.1% Hostel · 33.3% Commuter · 5.6% Both."),
            ("Defect Rate: ", "94.4% (17/18) >=1 defect; 61.1% (11/18) >=3."),
        ],
        bullet_color=C_BLUE, size_pt=14, space_after_pt=6,
    )

    # Card 2: Solution Helpfulness
    add_bento_card(slide, rx, 3.32, rw, 1.44, fill=C_GREEN_BG, border=C_GREEN_BORDER, left_accent=C_GREEN)
    add_textbox(
        slide, rx + 0.22, 3.44, rw - 0.38, 0.32, "Solution Helpfulness Rating (Q4)",
        font_name=FONT_HEAD, size_pt=15, bold=True, color=C_GREEN,
    )
    add_textbox(
        slide, rx + 0.22, 3.80, rw - 0.38, 0.86,
        "72.2% (13/18) rated CampusFix 4–5 / 5\nMean Score: 3.83 / 5.0 · 8 Domains Live",
        font_name=FONT_BODY, size_pt=14, bold=True, color=C_INK, line_spacing=1.28,
    )

    # Card 3: Verbatim Student Quotes
    add_bento_card(slide, rx, 4.92, rw, 1.88, fill=C_AMBER_BG, border=C_AMBER_BORDER, left_accent=C_GOLD)
    add_textbox(
        slide, rx + 0.22, 5.04, rw - 0.38, 0.32, "Verbatim XMUM Student Quotes (Q5)",
        font_name=FONT_HEAD, size_pt=15, bold=True, color=C_NAVY,
    )
    add_textbox(
        slide, rx + 0.22, 5.38, rw - 0.38, 1.36,
        "• “Lifts are always or often broken and to repair it takes 4-5 days or weeks”\n• “LY blocks lifts” · “AC in A3 surau” · “Wi-Fi or power cuts during exams”",
        font_name=FONT_BODY, size_pt=14, italic=True, color=C_INK, line_spacing=1.18,
    )

    set_notes(
        slide,
        """[APPENDIX A3 — JUDGE Q&A: ANONYMOUS XMUM PILOT SURVEY (N = 18)]
Use if judges ask about primary user validation or product iteration:
- Honest exploratory Zero-PNC pilot cohort (N = 18: 61.1% hostel [11], 33.3% commuter [6], 5.6% both [1]) validating real campus pain points before our 30-day Phase 1 OMD shadow pilot.
- Notice 77.8% (14/18) flagged slow response/no ETA as #1 pain point (44.4% inconvenient form, 33.3% unsure office, 27.8% language barrier, 16.7% duplicates, 11.1% urgent safety): CampusFix solves BOTH everyday ETA/routing friction AND high-consequence life safety.
- Best product-iteration story for judges: 2 respondents explicitly called out chronic LY-block lift breakdowns taking 4–5 days or weeks—so we shipped first-class LIFT_ELEVATOR (DOSH entrapment 15m HITL + 30-day LY vendor overhaul alert) and GYM_SPORTS (B1 Gymnasium safety tagout) policies, 8 category tiles, 8 presets, 5 Room QR quick-picks, and 26/26 passing Pytest tests!""",
    )


# ---------------------------------------------------------------------------
# Programmatic QA Audit Suite
# ---------------------------------------------------------------------------
def run_qa_audit(pptx_path: Path) -> None:
    prs = Presentation(str(pptx_path))
    errors: list[str] = []

    slide_count = len(prs.slides)
    if slide_count != 14:
        errors.append(f"Expected 14 slides, got {slide_count}")

    w_in = prs.slide_width / 914400.0
    h_in = prs.slide_height / 914400.0
    if abs(w_in - SLIDE_W) > 0.01 or abs(h_in - SLIDE_H) > 0.01:
        errors.append(f"Canvas size mismatch: {w_in:.3f} x {h_in:.3f}")

    all_text_parts: list[str] = []
    all_notes_parts: list[str] = []
    min_font_seen = 999.0
    image_count = 0
    notes_ok = 0

    for idx, slide in enumerate(prs.slides, start=1):
        # 1. Speaker notes check
        note_txt = ""
        if slide.has_notes_slide:
            note_txt = slide.notes_slide.notes_text_frame.text.strip()
        all_notes_parts.append(note_txt)
        if len(note_txt) >= 100:
            notes_ok += 1
        else:
            errors.append(f"Slide {idx}: speaker notes missing or too short ({len(note_txt)} chars)")

        # 2. Bounds, Fonts, and Images
        for shp in slide.shapes:
            left = shp.left / 914400.0
            top = shp.top / 914400.0
            right = (shp.left + shp.width) / 914400.0
            bottom = (shp.top + shp.height) / 914400.0
            if left < -0.01 or top < -0.01 or right > SLIDE_W + 0.01 or bottom > SLIDE_H + 0.01:
                errors.append(
                    f"Slide {idx} shape '{shp.name}' out of bounds: "
                    f"[{left:.2f}, {top:.2f}, {right:.2f}, {bottom:.2f}]"
                )

            if shp.shape_type == 13:  # PICTURE
                blob_len = len(shp.image.blob)
                if blob_len == 0:
                    errors.append(f"Slide {idx}: zero-byte image '{shp.name}'")
                image_count += 1

            if shp.has_text_frame:
                for p in shp.text_frame.paragraphs:
                    for r in p.runs:
                        all_text_parts.append(r.text)
                        if r.font.size is not None:
                            pt = r.font.size.pt
                            if pt < min_font_seen:
                                min_font_seen = pt
                            if pt < 12.0:
                                errors.append(
                                    f"Slide {idx}: font < 12pt ({pt:.1f}pt) in '{r.text[:35]}'"
                                )

            if shp.has_table:
                for row in shp.table.rows:
                    for cell in row.cells:
                        for p in cell.text_frame.paragraphs:
                            for r in p.runs:
                                all_text_parts.append(r.text)
                                if r.font.size is not None:
                                    pt = r.font.size.pt
                                    if pt < min_font_seen:
                                        min_font_seen = pt
                                    if pt < 12.0:
                                        errors.append(
                                            f"Slide {idx} table: font < 12pt ({pt:.1f}pt) in '{r.text[:35]}'"
                                        )

    full_text = "\n".join(all_text_parts)
    full_text_and_notes = full_text + "\n" + "\n".join(all_notes_parts)

    # 3. Single Source of Truth Metric Assertions (Wave 2: Board #21, #24, #38, #39)
    required_strings = [
        "94.4%",
        "61.1%",
        "77.8%",
        "44.4%",
        "33.3%",
        "27.8%",
        "72.2%",
        "3.83 / 5.0",
        "N = 18",
        "LIFT_ELEVATOR",
        "GYM_SPORTS",
        "LY6-LIFT-A",
        "B1-GYM-01",
        "82.4%",
        "93.1%",
        "93.2%",
        "60.6%",
        "6.5%",
        "2.06s",
        "3.37s",
        "5.71s",
        "3.46 s",
        "2.07 s",
        "4.26 s",
        "-18.7%",
        "84.6%",
        "+7.7",
        "12/26",
        "46.2%",
        "0.55",
        "100.0%",
        "92.3%",
        "66.7%",
        "RM 0.00061",
        "RM 0.00150",
        "~RM 0.01",
        "RM 10–30 / mo",
        "RM 499–1,999",
        "+60 17-313 5947",
        "+60 13-517 6801",
        "gemini-decision-1",
        "gemini-embedding-2",
        "gemini-3.5-flash-lite",
        "gemini-4-hydrogen",
        "campusfix-xmum.onrender.com",
        "28/28",
        "X-OMD-Staff-Token",
        "401",
    ]
    for req in required_strings:
        if req not in full_text:
            errors.append(f"Missing required verified metric/fact: '{req}'")

    # 4. Forbidden / Stale Legacy Claims Check (slides + speaker notes!)
    forbidden_strings = [
        "gemini-2.5",
        "gemini-2.0",
        "gemini-1.5",
        "HF Spaces",
        "Submit to CampusFix AI Agent",
        "Live Agent Trace",
        "HITL Queue & Tickets",
        "XMUM Campus Health",
        "test_tools_and_api.py",
        "3.16",
        "3.12s",
        "3.12 s",
        "0.00141",
        "11.5",
        "80.8",
        "20/20",
        "21/21",
        "21 Pytest",
        "2.35s",
        "1.43s",
        "13/26",
        "50%",
        "50.0%",
        "0.60",
        "3.22s",
        "3.42s",
        "3.58s",
        "3.47 s",
        "N = 16",
        "N=16",
        "93.8%",
        "68.8%",
        "3.81",
        "56.3%",
        "43.8%",
        "37.5%",
        "31.3%",
        "62.5%",
        "11/16",
        "15/16",
    ]
    for forb in forbidden_strings:
        if forb in full_text_and_notes:
            errors.append(f"Forbidden/stale string found in deck or notes: '{forb}'")

    print("=== CampusFix PPTX Programmatic QA Audit ===")
    print(f"File: {pptx_path} ({pptx_path.stat().st_size:,} bytes)")
    print(f"Slides: {slide_count}/14 | Speaker Notes: {notes_ok}/14")
    print(f"Canvas: {w_in:.3f}\" x {h_in:.3f}\" | Min Font Size: {min_font_seen:.1f}pt | Embedded Images: {image_count}")

    if errors:
        print(f"FAILED with {len(errors)} error(s):")
        for e in errors:
            print(f"  - {e}")
        sys.exit(1)
    print("ALL QA CHECKS PASSED (0 errors).")


def build_presentation() -> Path:
    CHARTS_DIR.mkdir(parents=True, exist_ok=True)
    room_qr_path = generate_qr_png(
        "https://campusfix-xmum.onrender.com/?block=D3&floor=L4&room=D3-405",
        CHARTS_DIR / "qr_room_d3_405.png",
    )
    live_qr_path = generate_qr_png(
        "https://campusfix-xmum.onrender.com/",
        CHARTS_DIR / "qr_live_app.png",
    )

    prs = Presentation()
    prs.slide_width = Inches(SLIDE_W)
    prs.slide_height = Inches(SLIDE_H)

    # 11 Core Pitch Slides
    build_slide_01_title(prs)
    build_slide_02_problem(prs)
    build_slide_03_why_agent(prs)
    build_slide_04_architecture(prs)
    build_slide_05_privacy_security(prs, room_qr_path)
    build_slide_06_product_anatomy(prs)
    build_slide_07_live_demo_hud(prs)
    build_slide_08_multimodal_proof(prs)
    build_slide_09_ablation_benchmark(prs)
    build_slide_10_economics_scale(prs)
    build_slide_11_disclosure_closing(prs, live_qr_path)

    # 3 Backup Judge Q&A Appendix Slides
    build_appendix_a1_rubric_matrix(prs)
    build_appendix_a2_tools_guardrails(prs)
    build_appendix_a3_survey(prs)

    prs.save(str(OUTPUT_PPTX_PATH))
    run_qa_audit(OUTPUT_PPTX_PATH)
    return OUTPUT_PPTX_PATH


if __name__ == "__main__":
    build_presentation()
