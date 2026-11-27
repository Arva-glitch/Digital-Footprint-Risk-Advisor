from routes.assessment import assessment_bp
from routes.auth import auth_bp
from routes.knowledge import knowledge_bp
from routes.report import report_bp

ALL_BLUEPRINTS = [auth_bp, assessment_bp, knowledge_bp, report_bp]
