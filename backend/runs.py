"""Run logger: save a run and list your recent runs."""
from datetime import date

from flask import Blueprint, g, jsonify, request

from auth import login_required
from db import get_db

runs_bp = Blueprint("runs", __name__)
SECTION_IDS = {"5k_mile", "middle", "sprints"}


def _optional_int(value, low, high):
    """Turn a form value into an int in [low, high], or None if blank. Raises ValueError if invalid."""
    if value in (None, ""):
        return None
    number = int(value)
    if not low <= number <= high:
        raise ValueError
    return number


@runs_bp.post("")
@login_required
def log_run():
    body = request.get_json(silent=True) or {}
    section = body.get("section")
    if section not in SECTION_IDS:
        return jsonify(error="Pick a section."), 400
    try:
        run_date = date.fromisoformat(body.get("run_date") or date.today().isoformat())
        distance_m = _optional_int(body.get("distance_m"), 1, 100_000)
        duration_s = _optional_int(body.get("duration_s"), 1, 24 * 3600)
        effort = _optional_int(body.get("effort"), 1, 10)
        plan_day = _optional_int(body.get("plan_day"), 0, 6)
        plan_id = _optional_int(body.get("plan_id"), 1, 10**9)
    except ValueError:
        return jsonify(error="Check the date, distance, time, and effort (1 to 10)."), 400
    if distance_m is None and duration_s is None:
        return jsonify(error="Enter a distance or a time."), 400

    db = get_db()
    cur = db.execute(
        """INSERT INTO runs (user_id, section, run_date, distance_m, duration_s, effort,
                             notes, plan_id, plan_day, source)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'manual')""",
        (g.user_id, section, run_date.isoformat(), distance_m, duration_s, effort,
         (body.get("notes") or "")[:500], plan_id, plan_day),
    )
    db.commit()
    row = db.execute("SELECT * FROM runs WHERE id = ?", (cur.lastrowid,)).fetchone()
    return jsonify(run=dict(row)), 201


@runs_bp.get("")
@login_required
def list_runs():
    rows = get_db().execute(
        "SELECT * FROM runs WHERE user_id = ? ORDER BY run_date DESC, id DESC LIMIT 50",
        (g.user_id,),
    ).fetchall()
    return jsonify(runs=[dict(r) for r in rows])
