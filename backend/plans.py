"""Plan endpoints: generate this week's plan, or fetch the latest one."""
import json
from datetime import date

from flask import Blueprint, current_app, g, jsonify, request

from auth import login_required
from config import planner_mode
from db import get_db
from planner import build_week, validate_plan
from planner.ai import personalize
from planner.sections import LAYOUTS, LEVELS, SECTIONS

plans_bp = Blueprint("plans", __name__)


def _parse_request(body):
    """Validate the plan form. Returns (inputs, error_message)."""
    section = body.get("section")
    if section not in SECTIONS:
        return None, "Pick a section."
    event = str(body.get("event", ""))
    if event not in SECTIONS[section]["events"]:
        return None, "Pick an event for this section."
    level = body.get("level")
    if level not in LEVELS:
        return None, "Pick a level."
    try:
        days_per_week = int(body.get("days_per_week", 4))
        recent = body.get("recent_time_s")
        recent_time_s = float(recent) if recent not in (None, "") else None
        race = body.get("race_date")
        race_date = date.fromisoformat(race) if race else None
    except ValueError:
        return None, "Check days per week, recent time, and race date."
    if days_per_week not in LAYOUTS:
        return None, "Days per week must be 3 to 6."
    if recent_time_s is not None and recent_time_s <= 0:
        return None, "Recent time must be positive."
    if race_date and race_date < date.today():
        return None, "Race date is in the past."
    return dict(section=section, event=event, level=level, days_per_week=days_per_week,
                recent_time_s=recent_time_s, race_date=race_date), None


@plans_bp.post("")
@login_required
def generate_plan():
    inputs, error = _parse_request(request.get_json(silent=True) or {})
    if error:
        return jsonify(error=error), 400

    plan = build_week(**inputs)
    assert not validate_plan(plan), "rule-based plan must always pass its own checks"

    note = None
    if planner_mode(current_app.config) == "openai":
        profile = {k: str(v) for k, v in inputs.items() if v is not None}
        plan, note = personalize(plan, profile, current_app.config["OPENAI_API_KEY"],
                                 current_app.config["OPENAI_MODEL"])
    if note:
        plan["notes"].append(note)

    db = get_db()
    cur = db.execute("INSERT INTO plans (user_id, section, plan_json) VALUES (?, ?, ?)",
                     (g.user_id, inputs["section"], json.dumps(plan)))
    db.commit()
    plan["id"] = cur.lastrowid
    return jsonify(plan=plan), 201


@plans_bp.get("/latest")
@login_required
def latest_plan():
    row = get_db().execute(
        "SELECT id, plan_json FROM plans WHERE user_id = ? AND section = ? ORDER BY id DESC LIMIT 1",
        (g.user_id, request.args.get("section")),
    ).fetchone()
    if not row:
        return jsonify(plan=None)
    plan = json.loads(row["plan_json"])
    plan["id"] = row["id"]
    return jsonify(plan=plan)
