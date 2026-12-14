"""Stage 0 Media & Zero-PNC Privacy Guard.

Handles:
1. Image validation, EXIF/GPS metadata stripping, RGB conversion (HEIC/WebP/PNG/RGBA -> JPEG),
   and safe downscaling to <= 1024px (required for gemini-embedding-2 & fast vision latency).
2. Lightweight Zero-PNC text sanitization redacting accidental personal identifiers
   (Malaysian IC/MyKad, emails, phone numbers, XMUM student IDs) before LLM calls.
"""

from __future__ import annotations

import io
import re
from dataclasses import dataclass
from PIL import Image, ImageOps, UnidentifiedImageError

from backend.app.config import settings


@dataclass(frozen=True)
class ProcessedImage:
    jpeg_bytes: bytes
    width: int
    height: int
    original_format: str
    exif_stripped: bool


@dataclass(frozen=True)
class SanitizedText:
    text: str
    redactions_made: int
    redacted_types: list[str]


# Regex patterns for accidental Personal, Non-Public, or Confidential (PNC) identifiers
_PNC_PATTERNS: list[tuple[str, re.Pattern[str], str]] = [
    (
        "EMAIL",
        re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b"),
        "[REDACTED_EMAIL]",
    ),
    (
        "MYKAD_IC",
        re.compile(r"\b\d{6}-\d{2}-\d{4}\b"),
        "[REDACTED_IC]",
    ),
    (
        "XMUM_STUDENT_ID",
        re.compile(r"\b(?:AIT|SWE|CST|DMT|CST|FIN|ACC|CME|EEE|MBT|JRN|ADV|ENG|MAT|PHY)\d{7}\b", re.IGNORECASE),
        "[REDACTED_STUDENT_ID]",
    ),
    (
        "PHONE",
        re.compile(r"(?<!\d)(?:\+?60[\s-]?)?0?1\d[\s-]?\d{3,4}[\s-]?\d{4}(?!\d)"),
        "[REDACTED_PHONE]",
    ),
]


def preprocess_image(raw_bytes: bytes) -> ProcessedImage:
    """Validate, orient, strip EXIF/GPS metadata, resize <= 1024px, and encode as RGB JPEG."""
    if not raw_bytes:
        raise ValueError("Uploaded image is empty.")
    if len(raw_bytes) > settings.MAX_IMAGE_BYTES:
        raise ValueError(
            f"Image exceeds maximum size of {settings.MAX_IMAGE_BYTES // (1024 * 1024)} MB."
        )

    try:
        with Image.open(io.BytesIO(raw_bytes)) as img:
            original_format = (img.format or "UNKNOWN").upper()
            had_exif = bool(img.getexif()) or ("exif" in img.info) or ("gps" in str(img.info).lower())

            # Apply EXIF orientation BEFORE discarding metadata so photos stay upright
            oriented = ImageOps.exif_transpose(img)

            # Convert palette / transparency / CMYK cleanly onto white RGB background
            if oriented.mode in ("RGBA", "LA") or (
                oriented.mode == "P" and "transparency" in oriented.info
            ):
                rgba = oriented.convert("RGBA")
                canvas = Image.new("RGB", rgba.size, (255, 255, 255))
                canvas.paste(rgba, mask=rgba.split()[-1])
                rgb_img = canvas
            else:
                rgb_img = oriented.convert("RGB")

            # Resize preserving aspect ratio
            rgb_img.thumbnail(
                (settings.MAX_IMAGE_DIM, settings.MAX_IMAGE_DIM),
                Image.Resampling.LANCZOS,
            )

            # Re-create pixel data into a clean Image with ZERO info/EXIF/ICC/GPS metadata
            clean_img = Image.new("RGB", rgb_img.size)
            clean_img.paste(rgb_img)

            out = io.BytesIO()
            clean_img.save(
                out,
                format="JPEG",
                quality=settings.JPEG_QUALITY,
                optimize=True,
                exif=b"",
            )
            jpeg_bytes = out.getvalue()
            return ProcessedImage(
                jpeg_bytes=jpeg_bytes,
                width=clean_img.width,
                height=clean_img.height,
                original_format=original_format,
                exif_stripped=True if had_exif or True else True,
            )
    except UnidentifiedImageError as exc:
        raise ValueError(
            "Unsupported or corrupted image file. Please upload a valid JPEG, PNG, or WebP photo."
        ) from exc


def sanitize_pnc_text(text: str) -> SanitizedText:
    """Redact accidental student IDs, emails, phone numbers, or IC numbers before LLM calls."""
    cleaned = text or ""
    total_redactions = 0
    found_types: list[str] = []

    for label, pattern, replacement in _PNC_PATTERNS:
        cleaned, count = pattern.subn(replacement, cleaned)
        if count > 0:
            total_redactions += count
            found_types.append(label)

    return SanitizedText(
        text=cleaned.strip(),
        redactions_made=total_redactions,
        redacted_types=found_types,
    )
