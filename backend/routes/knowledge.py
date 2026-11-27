from flask import Blueprint, jsonify

from expert_system import risk_scoring
from expert_system.knowledge_base import (CATEGORIES, CATEGORY_ORDER,
                                          EXPOSURE_VALUES, QUESTION_MAP, RULES,
                                          SEVERITY_POINTS)

knowledge_bp = Blueprint("knowledge", __name__)


def _fmt_condition(cond):
    fact, op, value = cond
    if op == "is":
        return f"{fact[2:]} = TRUE"
    if op == "in":
        vals = " OR ".join(v.replace("_", " ").title() for v in value)
        return f"{fact} = {vals}"
    return f"{fact} = {value}"


@knowledge_bp.get("/knowledge-base")
def knowledge_base():
    rules = []
    for r in RULES:
        rules.append({
            "id": r["id"], "name": r["name"], "category": r["category"],
            "category_name": CATEGORIES[r["category"]]["name"], "severity": r["severity"],
            "if": [_fmt_condition(c) for c in r["conditions"]],
            "then": [f"risk_category = {r['severity']}", f"risk_type = {r['name']}"]
                    + [f"assert {f[2:]} = TRUE" for f in r["asserts"]],
            "chained": any(c[1] == "is" for c in r["conditions"]),
            "explanation": r["explanation"],
        })
    return jsonify({
        "rules": rules,
        "total_rules": len(rules),
        "categories": [{"key": c, **CATEGORIES[c],
                        "questions": sum(1 for q in QUESTION_MAP.values() if q["category"] == c)}
                       for c in CATEGORY_ORDER],
        "severity_points": SEVERITY_POINTS,
        "exposure_values": EXPOSURE_VALUES,
        "scoring": {
            "behaviour_weight": risk_scoring.BEHAVIOUR_WEIGHT,
            "rule_weight": risk_scoring.RULE_WEIGHT,
            "category_saturation": risk_scoring.CATEGORY_SATURATION,
            "overall_saturation": risk_scoring.OVERALL_SATURATION,
            "critical_floor": risk_scoring.CRITICAL_FLOOR,
            "levels": [{"max": m, "label": l} for m, l in risk_scoring.RISK_LEVELS],
        },
    })
