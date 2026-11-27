import re
from functools import wraps

from flask import Blueprint, g, jsonify, request, session

from models import User, db

auth_bp = Blueprint("auth", __name__)

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$")


def error(message, status, fields=None):
    body = {"error": message}
    if fields:
        body["fields"] = fields
    return jsonify(body), status


def login_required(view):
    @wraps(view)
    def wrapper(*args, **kwargs):
        uid = session.get("user_id")
        user = db.session.get(User, uid) if uid else None
        if user is None:
            session.clear()
            return error("Authentication required.", 401)
        g.user = user
        return view(*args, **kwargs)
    return wrapper


def _json():
    data = request.get_json(silent=True)
    return data if isinstance(data, dict) else None


@auth_bp.post("/register")
def register():
    data = _json()
    if data is None:
        return error("Request body must be JSON.", 400)
    name = str(data.get("name", "")).strip()
    email = str(data.get("email", "")).strip().lower()
    password = str(data.get("password", ""))

    fields = {}
    if not (2 <= len(name) <= 100):
        fields["name"] = "Name must be 2-100 characters."
    if not EMAIL_RE.match(email) or len(email) > 255:
        fields["email"] = "Enter a valid email address."
    if len(password) < 8 or not re.search(r"[A-Za-z]", password) or not re.search(r"\d", password):
        fields["password"] = "Password must be at least 8 characters and include a letter and a number."
    if len(password) > 128:
        fields["password"] = "Password must be at most 128 characters."
    if fields:
        return error("Validation failed.", 400, fields)
    if User.query.filter_by(email=email).first():
        return error("An account with this email already exists.", 409, {"email": "Email already registered."})

    user = User(name=name, email=email)
    user.set_password(password)
    db.session.add(user)
    db.session.commit()
    session.clear()
    session["user_id"] = user.id
    session.permanent = True
    return jsonify({"user": user.to_dict()}), 201


@auth_bp.post("/login")
def login():
    data = _json()
    if data is None:
        return error("Request body must be JSON.", 400)
    email = str(data.get("email", "")).strip().lower()
    password = str(data.get("password", ""))
    if not email or not password:
        return error("Email and password are required.", 400)
    user = User.query.filter_by(email=email).first()
    if user is None or not user.check_password(password):
        return error("Invalid email or password.", 401)
    session.clear()
    session["user_id"] = user.id
    session.permanent = True
    return jsonify({"user": user.to_dict()})


@auth_bp.post("/logout")
def logout():
    session.clear()
    return jsonify({"message": "Logged out."})


@auth_bp.get("/me")
@login_required
def me():
    return jsonify({"user": g.user.to_dict()})
