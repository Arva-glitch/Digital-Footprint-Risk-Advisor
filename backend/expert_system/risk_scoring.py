"""
Risk scoring mechanism.

FORMULA (documented, deterministic)
-----------------------------------
1. Answer exposure  e(q) in [0, 1]
      risk-polarity questions:       yes=1.0  sometimes=0.6  not_sure=0.5  no=0.0
      protective-polarity questions: no=1.0   not_sure=0.7   sometimes=0.5 yes=0.0

2. Category behavioural exposure  B(c) = 100 * sum(w_q * e(q)) / sum(w_q)
      where w_q is the question weight (1-5).

3. Category rule pressure  P(c) = 100 * (1 - exp(-S(c) / 25))
      S(c) = sum of severity points of rules fired in category c
      (Low=3, Medium=6, High=10, Critical=15). The exponential saturates so
      many rules approach but never exceed 100.

4. Category score  C(c) = 0.6 * B(c) + 0.4 * P(c)

5. Overall behavioural B = sum(W_c * B(c)), rule pressure
      P = 100 * (1 - exp(-S_total / 60))
      Category weights W_c: password 0.25, exposure 0.22, activity 0.20,
      social 0.18, privacy 0.15.

6. Overall score  = round(0.6 * B + 0.4 * P), clamped to 0-100.

7. Critical override: if any Critical rule fired, the score is raised to at
   least 61 (High Risk), because a single critical condition (e.g. an
   ongoing account compromise) is serious regardless of other habits.

Risk levels: 0-20 Very Low, 21-40 Low, 41-60 Moderate, 61-80 High, 81-100 Critical.
"""
import math

from .knowledge_base import (CATEGORIES, CATEGORY_ORDER, EXPOSURE_VALUES,
                             QUESTIONS, SEVERITY_POINTS)

BEHAVIOUR_WEIGHT = 0.6
RULE_WEIGHT = 0.4
CATEGORY_SATURATION = 25.0
OVERALL_SATURATION = 60.0
CRITICAL_FLOOR = 61

RISK_LEVELS = [
    (20, "Very Low Risk"),
    (40, "Low Risk"),
    (60, "Moderate Risk"),
    (80, "High Risk"),
    (100, "Critical Risk"),
]


def risk_level(score: int) -> str:
    for upper, label in RISK_LEVELS:
        if score <= upper:
            return label
    return "Critical Risk"


def _saturate(points, k):
    return 100.0 * (1.0 - math.exp(-points / k))


def calculate(facts: dict, fired_rules: list) -> dict:
    # Behavioural exposure per category
    num = {c: 0.0 for c in CATEGORY_ORDER}
    den = {c: 0.0 for c in CATEGORY_ORDER}
    for q in QUESTIONS:
        e = EXPOSURE_VALUES[q["polarity"]][facts[q["id"]]]
        num[q["category"]] += q["weight"] * e
        den[q["category"]] += q["weight"]
    behaviour = {c: 100.0 * num[c] / den[c] for c in CATEGORY_ORDER}

    points = {c: 0 for c in CATEGORY_ORDER}
    for r in fired_rules:
        points[r["category"]] += SEVERITY_POINTS[r["severity"]]
    total_points = sum(points.values())

    categories = []
    for c in CATEGORY_ORDER:
        pressure = _saturate(points[c], CATEGORY_SATURATION)
        score = BEHAVIOUR_WEIGHT * behaviour[c] + RULE_WEIGHT * pressure
        score = int(round(max(0, min(100, score))))
        categories.append({
            "key": c,
            "name": CATEGORIES[c]["name"],
            "short": CATEGORIES[c]["short"],
            "score": score,
            "level": risk_level(score),
            "behaviour_exposure": round(behaviour[c], 1),
            "rule_points": points[c],
            "rules_fired": sum(1 for r in fired_rules if r["category"] == c),
        })

    overall_behaviour = sum(CATEGORIES[c]["weight"] * behaviour[c] for c in CATEGORY_ORDER)
    overall_pressure = _saturate(total_points, OVERALL_SATURATION)
    score = int(round(BEHAVIOUR_WEIGHT * overall_behaviour + RULE_WEIGHT * overall_pressure))
    score = max(0, min(100, score))
    critical_override = False
    if any(r["severity"] == "Critical" for r in fired_rules) and score < CRITICAL_FLOOR:
        score = CRITICAL_FLOOR
        critical_override = True

    severity_counts = {s: 0 for s in SEVERITY_POINTS}
    for r in fired_rules:
        severity_counts[r["severity"]] += 1

    return {
        "score": score,
        "level": risk_level(score),
        "categories": categories,
        "severity_counts": severity_counts,
        "breakdown": {
            "behavioural_exposure": round(overall_behaviour, 1),
            "rule_pressure": round(overall_pressure, 1),
            "total_rule_points": total_points,
            "critical_override": critical_override,
        },
    }
