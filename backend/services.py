"""Persistence and serialization helpers shared by the routes."""
import json

from expert_system import evaluate
from expert_system.knowledge_base import QUESTION_MAP
from models import (Assessment, AssessmentAnswer, Recommendation, RiskResult,
                    TriggeredRule, db)


def run_and_save_assessment(user, answers: dict) -> Assessment:
    result = evaluate(answers)  # raises InvalidAssessmentError on bad input
    assessment = Assessment(user=user)
    db.session.add(assessment)

    for qid, value in result["facts"].items():
        assessment.answers.append(AssessmentAnswer(
            question_id=qid, category=QUESTION_MAP[qid]["category"], answer=value))

    cat = {c["key"]: c["score"] for c in result["categories"]}
    assessment.result = RiskResult(
        overall_score=result["score"], risk_level=result["level"],
        social_score=cat["social"], password_score=cat["password"],
        privacy_score=cat["privacy"], activity_score=cat["activity"],
        exposure_score=cat["exposure"],
        details_json=json.dumps({
            "categories": result["categories"],
            "severity_counts": result["severity_counts"],
            "breakdown": result["breakdown"],
            "derived_facts": result["derived_facts"],
            "trace": result["trace"],
            "cycles": result["cycles"],
        }))

    for r in result["fired_rules"]:
        assessment.triggered_rules.append(TriggeredRule(
            rule_id=r["rule_id"], rule_name=r["name"], category=r["category"],
            severity=r["severity"], explanation=r["explanation"],
            matched_conditions=json.dumps(r["matched_conditions"]), cycle=r["cycle"]))

    for i, rec in enumerate(result["recommendations"], start=1):
        assessment.recommendations.append(Recommendation(
            rank=i, key=rec["key"], title=rec["title"], text=rec["text"],
            steps=json.dumps(rec["steps"]), priority=rec["priority"],
            triggered_by=json.dumps(rec["triggered_by"])))

    db.session.commit()
    return assessment


def summary(a: Assessment) -> dict:
    return {"id": a.id, "created_at": a.created_at.isoformat() + "Z",
            "score": a.result.overall_score, "level": a.result.risk_level,
            "rules_fired": len(a.triggered_rules)}


def serialize_assessment(a: Assessment, previous: Assessment = None) -> dict:
    details = json.loads(a.result.details_json)
    data = {
        **summary(a),
        "user": {"name": a.user.name, "email": a.user.email},
        "categories": details["categories"],
        "severity_counts": details["severity_counts"],
        "breakdown": details["breakdown"],
        "derived_facts": details["derived_facts"],
        "trace": details["trace"],
        "cycles": details["cycles"],
        "answers": [{"question_id": x.question_id, "category": x.category, "answer": x.answer,
                     "question": QUESTION_MAP[x.question_id]["text"]} for x in a.answers],
        "triggered_rules": [{
            "rule_id": t.rule_id, "name": t.rule_name, "category": t.category,
            "severity": t.severity, "explanation": t.explanation,
            "matched_conditions": json.loads(t.matched_conditions), "cycle": t.cycle,
        } for t in a.triggered_rules],
        "recommendations": [{
            "rank": r.rank, "key": r.key, "title": r.title, "text": r.text,
            "steps": json.loads(r.steps), "priority": r.priority,
            "triggered_by": json.loads(r.triggered_by),
        } for r in a.recommendations],
        "comparison": None,
    }
    if previous is not None:
        prev_cats = {c["key"]: c["score"] for c in json.loads(previous.result.details_json)["categories"]}
        data["comparison"] = {
            "previous_id": previous.id,
            "previous_date": previous.created_at.isoformat() + "Z",
            "previous_score": previous.result.overall_score,
            "delta": a.result.overall_score - previous.result.overall_score,
            "categories": [{"key": c["key"], "short": c["short"], "current": c["score"],
                            "previous": prev_cats.get(c["key"], 0),
                            "delta": c["score"] - prev_cats.get(c["key"], 0)}
                           for c in details["categories"]],
        }
    return data


def previous_of(a: Assessment):
    return (Assessment.query.filter(Assessment.user_id == a.user_id, Assessment.id < a.id)
            .order_by(Assessment.id.desc()).first())
