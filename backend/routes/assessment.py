from flask import Blueprint, g, jsonify, request

from expert_system import InvalidAssessmentError
from expert_system.knowledge_base import (ANSWER_OPTIONS, CATEGORIES,
                                          CATEGORY_ORDER, QUESTIONS)
from models import Assessment
from routes.auth import error, login_required
from services import (previous_of, run_and_save_assessment,
                      serialize_assessment, summary)

assessment_bp = Blueprint("assessment", __name__)


def owned_assessment(assessment_id):
    """Return the assessment only if it belongs to the current user."""
    return Assessment.query.filter_by(id=assessment_id, user_id=g.user.id).first()


@assessment_bp.get("/assessment/questions")
@login_required
def questions():
    return jsonify({
        "options": ANSWER_OPTIONS,
        "categories": [{"key": c, **CATEGORIES[c],
                        "questions": [{"id": q["id"], "text": q["text"], "hint": q["hint"]}
                                      for q in QUESTIONS if q["category"] == c]}
                       for c in CATEGORY_ORDER],
    })


@assessment_bp.post("/assessment")
@login_required
def submit():
    data = request.get_json(silent=True)
    if not isinstance(data, dict) or not isinstance(data.get("answers"), dict):
        return error("Body must be JSON with an 'answers' object.", 400)
    try:
        assessment = run_and_save_assessment(g.user, data["answers"])
    except InvalidAssessmentError as exc:
        return error(str(exc), 400)
    return jsonify(serialize_assessment(assessment, previous_of(assessment))), 201


@assessment_bp.get("/assessment/history")
@login_required
def history():
    items = (Assessment.query.filter_by(user_id=g.user.id)
             .order_by(Assessment.created_at.desc(), Assessment.id.desc()).all())
    out = []
    for i, a in enumerate(items):
        s = summary(a)
        prev = items[i + 1] if i + 1 < len(items) else None
        s["delta"] = (a.result.overall_score - prev.result.overall_score) if prev else None
        s["categories"] = {"social": a.result.social_score, "password": a.result.password_score,
                           "privacy": a.result.privacy_score, "activity": a.result.activity_score,
                           "exposure": a.result.exposure_score}
        out.append(s)
    return jsonify({"assessments": out})


@assessment_bp.get("/assessment/<int:assessment_id>")
@login_required
def detail(assessment_id):
    a = owned_assessment(assessment_id)
    if a is None:
        return error("Assessment not found.", 404)
    return jsonify(serialize_assessment(a, previous_of(a)))


@assessment_bp.get("/dashboard")
@login_required
def dashboard():
    items = (Assessment.query.filter_by(user_id=g.user.id)
             .order_by(Assessment.id.desc()).all())
    latest = serialize_assessment(items[0], items[1] if len(items) > 1 else None) if items else None
    scores = [a.result.overall_score for a in items]
    return jsonify({
        "user": g.user.to_dict(),
        "total_assessments": len(items),
        "latest": latest,
        "average_score": round(sum(scores) / len(scores), 1) if scores else None,
        "best_score": min(scores) if scores else None,
        "trend": [summary(a) for a in reversed(items[:10])],
    })
