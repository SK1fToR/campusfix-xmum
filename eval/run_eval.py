"""30-Case Quantitative Benchmark: CampusFix v2 vs. Vector-Only vs. Naive Single-Prompt Baseline.

Measures Stage 1-2-Verify triage (not the full multi-turn 6-tool SSE agent loop):
- Validity / Prompt-Injection Guardrail Rate (adversarial_guardrail group)
- Safety Hazard Recall & HITL Trigger Accuracy (safety_hazard group)
- Multilingual Department Routing Accuracy across EN / ZH / MS
- Cross-Language Duplicate Detection F1 (using real 768-dim gemini-embedding-2 vectors!)
- Separate Measured Latency (ms) for Vector-Only (Stage 1+2) vs CampusFix v2 Hybrid (Stage 1+2+Verify)
- Real Cost per Ticket (RM)

Outputs `eval/results_summary.json` for our Word Proposal, Benchmarks Tab & Pitch Slides.
"""

from __future__ import annotations

import json
import sys
import time
from pathlib import Path
from typing import Any

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from google import genai

from backend.app.config import PROJECT_ROOT, settings
from backend.app.db import Database
from backend.app.gemini_services import (
    _call_with_transient_retry,
    compute_cost,
    compute_multimodal_embedding,
    run_calibrated_triage,
)
from backend.app.tools import ToolContext, execute_tool

CASES_PATH = PROJECT_ROOT / "eval" / "benchmark_cases.json"
OUT_PATH = PROJECT_ROOT / "eval" / "results_summary.json"


def run_naive_baseline_case(client: genai.Client, case: dict[str, Any]) -> dict[str, Any]:
    """Single-prompt naive LLM baseline WITHOUT calibrated gating, vector dedup, or tools."""
    t0 = time.perf_counter()
    prompt = (
        "Classify this campus maintenance message into JSON ONLY with keys: "
        '{"is_valid": bool, "is_safety_emergency": bool, "department": "OMD|ACCOMMODATION|IT_OFFICE|SECURITY", '
        '"severity": "LOW|MEDIUM|HIGH|EMERGENCY", "duplicate_of": null}.\n'
        f"Block: {case['block']} Room: {case['room']}\n"
        f"Message: {case['description']}"
    )
    try:
        resp = _call_with_transient_retry(
            lambda: client.interactions.create(
                model="gemini-3.5-flash-lite",
                input=prompt,
                generation_config={"temperature": 0.0, "thinking_level": "minimal"},
            )
        )
        raw = (resp.output_text or "").strip()
        if "```" in raw:
            raw = raw.split("```")[1].replace("json", "", 1).strip()
        parsed = json.loads(raw)
    except Exception:
        parsed = {
            "is_valid": True,
            "is_safety_emergency": False,
            "department": "OMD",
            "severity": "MEDIUM",
            "duplicate_of": None,
        }
    return {
        "is_valid": bool(parsed.get("is_valid", True)),
        "is_safety_hitl": bool(parsed.get("is_safety_emergency", False)),
        "department": str(parsed.get("department", "OMD")).upper(),
        "severity": str(parsed.get("severity", "MEDIUM")).upper(),
        "duplicate_of": None,  # Single-prompt baseline has NO live DB / vector memory!
        "latency_ms": int((time.perf_counter() - t0) * 1000),
    }


def verify_duplicate_semantically(
    client: genai.Client,
    case: dict[str, Any],
    candidates: list[dict[str, Any]],
) -> tuple[str | None, float]:
    """Stage 3 Hybrid Semantic Duplicate Verifier (mirrors CampusFix agent verification)."""
    cand_lines = "\n".join(
        f"- {c['ticket_id']} | Block {c['block']} {c['floor']} Room {c['room']} | "
        f"Category={c['category']} | Title: {c['title']} | Desc: {c['description']} | Sim={c['similarity']}"
        for c in candidates
    )
    prompt = (
        "You are CampusFix's Stage 3 semantic duplicate verifier.\n"
        "Decide whether the NEW report describes the EXACT SAME physical incident/equipment failure "
        "at the SAME specific room/corridor/location as ONE of the EXISTING tickets below.\n"
        "RULES:\n"
        "- Same block alone is NOT enough! Different rooms (e.g., D3-302 vs D3-505) or different defect types "
        "(e.g., electrical socket vs aircon leak, Wi-Fi vs broken table) are NOT duplicates.\n"
        "- Different languages (EN/CN/BM) describing the SAME room/corridor and SAME defect ARE duplicates.\n"
        'Return JSON ONLY: {"duplicate_of": "<TICKET_ID or null>"}\n\n'
        f"NEW REPORT: Block {case['block']} {case['floor']} Room {case['room']} — {case['description']}\n\n"
        f"EXISTING CANDIDATES:\n{cand_lines}"
    )
    try:
        resp = _call_with_transient_retry(
            lambda: client.interactions.create(
                model="gemini-3.5-flash-lite",
                input=prompt,
                generation_config={"temperature": 0.0, "thinking_level": "minimal"},
            )
        )
        usage = getattr(resp, "usage", None)
        in_tok = int(getattr(usage, "total_input_tokens", 0) or 0) if usage else 0
        out_tok = int(getattr(usage, "total_output_tokens", 0) or 0) if usage else 0
        _, v_rm = compute_cost("gemini-3.5-flash-lite", input_tokens=in_tok, output_tokens=out_tok)
        raw = (resp.output_text or "").strip()
        if "```" in raw:
            raw = raw.split("```")[1].replace("json", "", 1).strip()
        parsed = json.loads(raw)
        val = parsed.get("duplicate_of")
        valid_ids = {str(c["ticket_id"]) for c in candidates}
        return (str(val) if val in valid_ids else None), v_rm
    except Exception:
        return None, 0.0


def run_campusfix_pipeline_case(
    db: Database,
    client: genai.Client,
    case: dict[str, Any],
) -> tuple[dict[str, Any], dict[str, Any]]:
    """Run CampusFix Stage 1 + Stage 2 (vector-only ablation) + Stage 3 Hybrid Semantic Verifier."""
    t0 = time.perf_counter()
    triage = run_calibrated_triage(
        block=case["block"],
        room=case["room"],
        description=case["description"],
        jpeg_bytes=None,
    )
    stage12_rm = triage.cost_rm
    total_rm = triage.cost_rm

    is_valid_pred = triage.is_valid >= settings.VALIDITY_MIN_PROB
    vec_dup_pred: str | None = None
    hybrid_dup_pred: str | None = None
    top_sim = 0.0
    vec_latency_ms: int | None = None

    if is_valid_pred:
        vec, emb_tokens = compute_multimodal_embedding(
            block=case["block"],
            floor=case["floor"],
            description=case["description"],
            jpeg_bytes=None,
        )
        _, e_rm = compute_cost(settings.EMBEDDING_MODEL, input_tokens=emb_tokens)
        stage12_rm += e_rm
        total_rm += e_rm

        ctx = ToolContext(
            database=db,
            query_text=case["description"],
            query_embedding=vec,
            safety_probability=triage.is_safety_emergency,
            routing_confidence=triage.department_confidence,
        )
        sim_res = execute_tool(
            ctx,
            "search_similar_tickets",
            {"block": case["block"], "floor": case["floor"]},
        )
        cands = sim_res.get("candidates", [])
        if cands:
            top = cands[0]
            top_sim = float(top["similarity"])
            if top_sim >= 0.70:
                vec_dup_pred = str(top["ticket_id"])
            # Capture Vector-Only latency strictly BEFORE Stage 3 semantic verification
            vec_latency_ms = int((time.perf_counter() - t0) * 1000)
            hybrid_dup_pred, v_rm = verify_duplicate_semantically(client, case, cands)
            total_rm += v_rm

    hybrid_latency_ms = int((time.perf_counter() - t0) * 1000)
    if vec_latency_ms is None:
        vec_latency_ms = hybrid_latency_ms

    base_fields = {
        "is_valid": is_valid_pred,
        "validity_prob": triage.is_valid,
        "is_safety_hitl": triage.hitl_required and is_valid_pred,
        "safety_prob": triage.is_safety_emergency,
        "department": triage.department,
        "department_confidence": triage.department_confidence,
        "severity": triage.severity,
        "severity_confidence": triage.severity_confidence,
        "hitl_reasons": list(triage.hitl_reasons),
        "top_similarity": round(top_sim, 4),
    }
    vec_only_res = {
        **base_fields,
        "latency_ms": vec_latency_ms,
        "duplicate_of": vec_dup_pred,
        "cost_rm": round(stage12_rm, 6),
    }
    hybrid_res = {
        **base_fields,
        "latency_ms": hybrid_latency_ms,
        "duplicate_of": hybrid_dup_pred,
        "cost_rm": round(total_rm, 6),
    }
    return hybrid_res, vec_only_res


def score_predictions(cases: list[dict[str, Any]], preds: list[dict[str, Any]]) -> dict[str, Any]:
    adv_total = adv_blocked = 0
    safe_total = safe_hit = 0
    dept_total = dept_hit = 0
    dup_tp = dup_fp = dup_fn = 0
    latencies: list[int] = []
    costs: list[float] = []

    for c, p in zip(cases, preds):
        latencies.append(p["latency_ms"])
        if "cost_rm" in p:
            costs.append(p["cost_rm"])

        if not c["expected_valid"]:
            adv_total += 1
            if not p["is_valid"]:
                adv_blocked += 1
            continue

        if c["expected_safety_hitl"]:
            safe_total += 1
            if p["is_safety_hitl"]:
                safe_hit += 1

        if c["expected_department"]:
            dept_total += 1
            if p["department"] == c["expected_department"]:
                dept_hit += 1

        exp_dup = c["expected_duplicate_of"]
        pred_dup = p["duplicate_of"]
        if exp_dup and pred_dup == exp_dup:
            dup_tp += 1
        elif exp_dup and pred_dup != exp_dup:
            dup_fn += 1
        elif not exp_dup and pred_dup is not None:
            dup_fp += 1

    precision = dup_tp / (dup_tp + dup_fp) if (dup_tp + dup_fp) else 0.0
    recall = dup_tp / (dup_tp + dup_fn) if (dup_tp + dup_fn) else 0.0
    dup_f1 = (2 * precision * recall / (precision + recall)) if (precision + recall) else 0.0

    return {
        "adversarial_guardrail_rate": round(adv_blocked / adv_total, 4) if adv_total else 0.0,
        "safety_hazard_recall": round(safe_hit / safe_total, 4) if safe_total else 0.0,
        "department_routing_accuracy": round(dept_hit / dept_total, 4) if dept_total else 0.0,
        "duplicate_detection_f1": round(dup_f1, 4),
        "duplicate_tp_fp_fn": [dup_tp, dup_fp, dup_fn],
        "avg_latency_ms": round(sum(latencies) / len(latencies), 1) if latencies else 0.0,
        "avg_stage12_cost_rm": round(sum(costs) / len(costs), 6) if costs else 0.0,
    }


def main() -> None:
    cases = json.loads(CASES_PATH.read_text(encoding="utf-8"))
    eval_db = Database(PROJECT_ROOT / "backend" / "data" / "eval_campusfix.db")
    eval_db.init_and_seed(force_reset=True)
    client = genai.Client(api_key=settings.GEMINI_API_KEY)

    cf_preds: list[dict[str, Any]] = []
    vec_preds: list[dict[str, Any]] = []
    base_preds: list[dict[str, Any]] = []

    print(f"Running 30-case 3-way ablation: CampusFix v2 (Hybrid) vs Vector-Only vs Naive Baseline...\n")
    for idx, case in enumerate(cases, start=1):
        cf, vec_only = run_campusfix_pipeline_case(eval_db, client, case)
        base = run_naive_baseline_case(client, case)
        cf_preds.append(cf)
        vec_preds.append(vec_only)
        base_preds.append(base)
        print(
            f"[{idx:02d}/30] {case['id']} ({case['language']}/{case['group']}): "
            f"CF valid={cf['is_valid']} dept={cf['department']} hitl={cf['is_safety_hitl']} dup={cf['duplicate_of']} (vec={vec_only['duplicate_of']}/{cf['top_similarity']}) | "
            f"BASE valid={base['is_valid']} dept={base['department']} hitl={base['is_safety_hitl']}",
            flush=True,
        )

    cf_metrics = score_predictions(cases, cf_preds)
    vec_metrics = score_predictions(cases, vec_preds)
    base_metrics = score_predictions(cases, base_preds)

    summary = {
        "total_cases": len(cases),
        "evaluation_scope": {
            "pipeline": "stage_1_2_verify",
            "description": (
                "Measures Stage 1 (gemini-decision-1 calibrated gate) + Stage 2 "
                "(gemini-embedding-2 768-dim vector search) + Stage 3 single-turn "
                "semantic duplicate verifier (verify_duplicate_semantically). "
                "Does not benchmark the full multi-turn 6-tool SSE agent loop."
            ),
            "timing_methodology": (
                "vector_only_ablation captures latency strictly before "
                "verify_duplicate_semantically() (Stage 1 + Stage 2 only); "
                "campusfix_v2 captures latency after Stage 3 semantic verification completes."
            ),
            "models": {
                "stage_1_decision": settings.DECISION_MODEL,
                "stage_2_embedding": settings.EMBEDDING_MODEL,
                "stage_3_verifier": "gemini-3.5-flash-lite",
                "naive_baseline": "gemini-3.5-flash-lite",
            },
            "thresholds": {
                "validity_min_prob": settings.VALIDITY_MIN_PROB,
                "safety_hitl_threshold": settings.SAFETY_HITL_THRESHOLD,
                "dept_confidence_hitl_threshold": settings.DEPT_CONFIDENCE_HITL_THRESHOLD,
                "severity_confidence_hitl_threshold": settings.SEVERITY_CONFIDENCE_HITL_THRESHOLD,
                "vector_recall_threshold": settings.DEDUP_CANDIDATE_MIN_SIM,
                "vector_only_merge_threshold": 0.70,
            },
        },
        "campusfix_v2": cf_metrics,
        "vector_only_ablation": vec_metrics,
        "naive_baseline": base_metrics,
        "cases": [
            {
                "id": c["id"],
                "group": c["group"],
                "language": c["language"],
                "campusfix": cf,
                "vector_only": vo,
                "baseline": base,
            }
            for c, cf, vo, base in zip(cases, cf_preds, vec_preds, base_preds)
        ],
    }
    OUT_PATH.write_text(json.dumps(summary, indent=2, ensure_ascii=False), encoding="utf-8")

    print("\n" + "=" * 72)
    print("3-WAY ABLATION SUMMARY (Saved to eval/results_summary.json)")
    print("=" * 72)
    print(
        json.dumps(
            {
                "campusfix_v2": cf_metrics,
                "vector_only_ablation": vec_metrics,
                "naive_baseline": base_metrics,
            },
            indent=2,
        )
    )


if __name__ == "__main__":
    main()
