"""Day 1 Smoke Test — Verifies GEMINI_API_KEY across all 3 CampusFix models:
1. gemini-decision-1 (v1beta calibrated triage)
2. gemini-embedding-2 (768-dim multimodal embedding)
3. gemini-4-hydrogen (v1 Interactions API)
"""

from __future__ import annotations

import sys
from pathlib import Path

# Allow running directly as `python backend/scripts/smoke_test_gemini.py`
sys.path.insert(0, str(Path(__file__).resolve().parents[2]))

from google import genai
from google.genai import types

from backend.app.config import settings


def main() -> None:
    if not settings.GEMINI_API_KEY or settings.GEMINI_API_KEY == "your_gemini_api_key_here":
        print("ERROR: GEMINI_API_KEY is not set in .env or environment variables.")
        print("Copy .env.example to .env and paste your key, then re-run this script.")
        sys.exit(1)

    print("Testing CampusFix 3-model Gemini stack...")

    # 1. Calibrated Decisions API (v1beta)
    decision_client = genai.Client(
        api_key=settings.GEMINI_API_KEY,
        http_options={"api_version": "v1beta"},
    )
    dec = decision_client.decisions.create(
        model=settings.DECISION_MODEL,
        input=[
            {
                "type": "text",
                "text": "XMUM Block D3 Room 405: Wall power socket is sparking and smells burnt.",
            }
        ],
        questions={
            "is_safety_emergency": {
                "type": "noul",
                "instructions": "Does this pose an immediate electrical or safety hazard?",
            }
        },
    )
    ans = dec.answers["is_safety_emergency"]
    print(f"[OK] {settings.DECISION_MODEL}: P(safety_emergency)={ans.noul:.2f}, confidence={ans.confidence:.2f}")

    # 2. Multimodal Embedding (768-dim)
    client = genai.Client(api_key=settings.GEMINI_API_KEY)
    emb = client.models.embed_content(
        model=settings.EMBEDDING_MODEL,
        contents=types.Content(
            parts=[types.Part.from_text(text="Block D2 L3 water pipe leak in corridor")]
        ),
        config=types.EmbedContentConfig(output_dimensionality=settings.EMBEDDING_DIM),
    )
    vec = emb.embeddings[0].values
    print(f"[OK] {settings.EMBEDDING_MODEL}: vector_len={len(vec)}, norm={sum(v*v for v in vec)**0.5:.4f}")

    # 3. Gemini 4 Hydrogen (Interactions API v1)
    inter = client.interactions.create(
        model=settings.AGENT_MODEL,
        input="Reply with exactly: CAMPUSFIX_READY",
    )
    print(f"[OK] {settings.AGENT_MODEL}: output={inter.output_text!r}")
    print("\nALL 3 CAMPUSFIX MODELS VERIFIED SUCCESSFULLY!")


if __name__ == "__main__":
    main()
