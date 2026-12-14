"""Precompute real 768-dim gemini-embedding-2 vectors for the 12 seeded XMUM tickets.

Saves them to `backend/app/seed_embeddings.json` so the app boots with instant,
zero-cold-start multimodal semantic duplicate search.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))

from google import genai
from google.genai import types

from backend.app.config import settings
from backend.app.db import Database


def main() -> None:
    if not settings.GEMINI_API_KEY or settings.GEMINI_API_KEY == "your_gemini_api_key_here":
        print("ERROR: GEMINI_API_KEY not set in .env")
        sys.exit(1)

    db = Database()
    db.init_and_seed(force_reset=True)
    tickets = db.list_tickets()

    client = genai.Client(api_key=settings.GEMINI_API_KEY)
    vectors: dict[str, list[float]] = {}

    print(f"Generating {settings.EMBEDDING_DIM}-dim {settings.EMBEDDING_MODEL} vectors for {len(tickets)} XMUM tickets...")
    for t in tickets:
        text = (
            f"XMUM Block {t['block']} Floor {t['floor']} Room {t['room']} "
            f"[{t['category']}]: {t['title']}. {t['description']}"
        )
        resp = client.models.embed_content(
            model=settings.EMBEDDING_MODEL,
            contents=types.Content(parts=[types.Part.from_text(text=text)]),
            config=types.EmbedContentConfig(output_dimensionality=settings.EMBEDDING_DIM),
        )
        vec = [round(float(v), 6) for v in resp.embeddings[0].values]
        vectors[t["id"]] = vec
        print(f"  [OK] {t['id']} ({t['block']} {t['category']}) -> {len(vec)} dims")

    out_path = settings.SEED_EMBEDDINGS_PATH
    out_path.write_text(json.dumps(vectors), encoding="utf-8")
    print(f"\nSaved {len(vectors)} seed vectors to {out_path}")

    # Re-seed local SQLite DB so all tickets immediately carry their real vectors
    db.init_and_seed(force_reset=True)
    print("Re-seeded local SQLite database with precomputed embeddings.")


if __name__ == "__main__":
    main()
