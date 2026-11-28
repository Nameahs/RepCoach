"""Email + password login.

Passwords are stored hashed (werkzeug). On login the API returns a signed
token (itsdangerous, both ship with Flask). The frontend sends it back as
"Authorization: Bearer <token>".
"""
from functools import wraps

from flask import Blueprint, current_app, g, jsonify, request
from itsdangerous import BadSignature, SignatureExpired, URLSafeTimedSerializer
from werkzeug.security import check_password_hash, generate_password_hash

from db import get_db

auth_bp = Blueprint("auth", __name__)
TOKEN_MAX_AGE = 60 * 60 * 24 * 30  # 30 days


def _serializer():
    return URLSafeTimedSerializer(current_app.config["SECRET_KEY"], salt="auth")


def make_token(user_id):
    return _serializer().dumps({"user_id": user_id})


def login_required(view):
    """Decorator: rejects the request unless it carries a valid token."""
    @wraps(view)
    def wrapper(*args, **kwargs):
        header = request.headers.get("Authorization", "")
        token = header.removeprefix("Bearer ").strip()
        try:
            data = _serializer().loads(token, max_age=TOKEN_MAX_AGE)
        except (BadSignature, SignatureExpired):
            return jsonify(error="Please log in."), 401
        g.user_id = data["user_id"]
        return view(*args, **kwargs)
    return wrapper


def _read_credentials():
    body = request.get_json(silent=True) or {}
    email = (body.get("email") or "").strip().lower()
    password = body.get("password") or ""
    return email, password


@auth_bp.post("/signup")
def signup():
    email, password = _read_credentials()
    if "@" not in email or "." not in email:
        return jsonify(error="Enter a valid email."), 400
    if len(password) < 8:
        return jsonify(error="Password must be at least 8 characters."), 400

    db = get_db()
    if db.execute("SELECT 1 FROM users WHERE email = ?", (email,)).fetchone():
        return jsonify(error="That email already has an account. Log in instead."), 409
    cur = db.execute(
        "INSERT INTO users (email, password_hash) VALUES (?, ?)",
        (email, generate_password_hash(password)),
    )
    db.commit()
    return jsonify(token=make_token(cur.lastrowid), email=email), 201


@auth_bp.post("/login")
def login():
    email, password = _read_credentials()
    user = get_db().execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()
    if not user or not check_password_hash(user["password_hash"], password):
        return jsonify(error="Wrong email or password."), 401
    return jsonify(token=make_token(user["id"]), email=email)
