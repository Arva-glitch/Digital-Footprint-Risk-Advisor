from flask import Blueprint, g, send_file

from reports.pdf_generator import build_report
from routes.assessment import owned_assessment
from routes.auth import error, login_required
from services import previous_of, serialize_assessment

report_bp = Blueprint("report", __name__)


@report_bp.get("/report/<int:assessment_id>")
@login_required
def report(assessment_id):
    a = owned_assessment(assessment_id)
    if a is None:
        return error("Assessment not found.", 404)
    data = serialize_assessment(a, previous_of(a))
    pdf = build_report(data)
    filename = f"digital-footprint-report-{a.id}-{a.created_at:%Y%m%d}.pdf"
    return send_file(pdf, mimetype="application/pdf", as_attachment=True, download_name=filename)
