"""SQLAlchemy ORM models (SQLite)."""
from datetime import datetime, timezone

from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import check_password_hash, generate_password_hash

db = SQLAlchemy()


def utcnow():
    return datetime.now(timezone.utc).replace(tzinfo=None)


class User(db.Model):
    __tablename__ = "users"
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(255), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    is_admin = db.Column(db.Boolean, default=False, nullable=False)
    created_at = db.Column(db.DateTime, default=utcnow, nullable=False)

    assessments = db.relationship("Assessment", back_populates="user",
                                  cascade="all, delete-orphan", order_by="Assessment.created_at")

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {"id": self.id, "name": self.name, "email": self.email,
                "is_admin": self.is_admin, "created_at": self.created_at.isoformat()}


class Assessment(db.Model):
    __tablename__ = "assessments"
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    created_at = db.Column(db.DateTime, default=utcnow, nullable=False)

    user = db.relationship("User", back_populates="assessments")
    answers = db.relationship("AssessmentAnswer", back_populates="assessment", cascade="all, delete-orphan")
    result = db.relationship("RiskResult", back_populates="assessment", uselist=False, cascade="all, delete-orphan")
    triggered_rules = db.relationship("TriggeredRule", back_populates="assessment",
                                      cascade="all, delete-orphan", order_by="TriggeredRule.id")
    recommendations = db.relationship("Recommendation", back_populates="assessment",
                                      cascade="all, delete-orphan", order_by="Recommendation.rank")


class AssessmentAnswer(db.Model):
    __tablename__ = "assessment_answers"
    id = db.Column(db.Integer, primary_key=True)
    assessment_id = db.Column(db.Integer, db.ForeignKey("assessments.id"), nullable=False, index=True)
    question_id = db.Column(db.String(64), nullable=False)
    category = db.Column(db.String(32), nullable=False)
    answer = db.Column(db.String(16), nullable=False)

    assessment = db.relationship("Assessment", back_populates="answers")


class RiskResult(db.Model):
    __tablename__ = "risk_results"
    id = db.Column(db.Integer, primary_key=True)
    assessment_id = db.Column(db.Integer, db.ForeignKey("assessments.id"), nullable=False, unique=True)
    overall_score = db.Column(db.Integer, nullable=False)
    risk_level = db.Column(db.String(32), nullable=False)
    social_score = db.Column(db.Integer, nullable=False)
    password_score = db.Column(db.Integer, nullable=False)
    privacy_score = db.Column(db.Integer, nullable=False)
    activity_score = db.Column(db.Integer, nullable=False)
    exposure_score = db.Column(db.Integer, nullable=False)
    details_json = db.Column(db.Text, nullable=False)  # breakdown, categories, trace, derived facts

    assessment = db.relationship("Assessment", back_populates="result")


class TriggeredRule(db.Model):
    __tablename__ = "triggered_rules"
    id = db.Column(db.Integer, primary_key=True)
    assessment_id = db.Column(db.Integer, db.ForeignKey("assessments.id"), nullable=False, index=True)
    rule_id = db.Column(db.String(8), nullable=False)
    rule_name = db.Column(db.String(120), nullable=False)
    category = db.Column(db.String(32), nullable=False)
    severity = db.Column(db.String(16), nullable=False)
    explanation = db.Column(db.Text, nullable=False)
    matched_conditions = db.Column(db.Text, nullable=False)  # JSON list
    cycle = db.Column(db.Integer, nullable=False)

    assessment = db.relationship("Assessment", back_populates="triggered_rules")


class Recommendation(db.Model):
    __tablename__ = "recommendations"
    id = db.Column(db.Integer, primary_key=True)
    assessment_id = db.Column(db.Integer, db.ForeignKey("assessments.id"), nullable=False, index=True)
    rank = db.Column(db.Integer, nullable=False)
    key = db.Column(db.String(64), nullable=False)
    title = db.Column(db.String(160), nullable=False)
    text = db.Column(db.Text, nullable=False)
    steps = db.Column(db.Text, nullable=False)          # JSON list
    priority = db.Column(db.String(16), nullable=False)
    triggered_by = db.Column(db.Text, nullable=False)   # JSON list of rule ids

    assessment = db.relationship("Assessment", back_populates="recommendations")
