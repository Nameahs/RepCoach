"""Ask-the-coach endpoint: answers open questions in 1 to 3 spoken sentences.

Order of answers:
  1. Safety first: anything about pain or injury gets a fixed reply, never AI.
  2. If OPENAI_API_KEY is set, ask the model (with the runner's latest plan as context).
  3. Otherwise, or if AI fails, answer from the rule-based playbook below.

The device handles "today's workout", "pace me", and "log a run" itself (frontend/src/coach).
"""
import json
import re
from datetime import date

from flask import Blueprint, current_app, g, jsonify, request

from auth import login_required
from config import planner_mode
from db import get_db
from planner.rules import phase_for

coach_bp = Blueprint("coach", __name__)

LONGHORN_RUN = date(2027, 4, 17)
MAX_REPLY_CHARS = 600

SAFETY_REPLY = ("Stop the workout if something hurts, not just sore. I can't diagnose pain, "
                "so check in with a clinician or athletic trainer before your next hard session.")

PHASE_ADVICE = {
    "base": "Right now it's about consistency: easy runs, hills or fartlek, and a long run. Race-pace work comes later.",
    "build": "This is the build phase: two workouts a week, like 800s at 5K pace and a tempo run. Keep easy days easy.",
    "peak": "You're in the peak phase: race-pace work and short, sharp reps. Sleep matters as much as mileage now.",
    "taper": "It's taper time: cut volume, keep a little speed, and rest the day before. The work is done.",
}

# (keywords, reply). First match wins, so specific topics go first.
PLAYBOOK = [
    (("warm up", "warmup", "warm-up"),
     "Ten minutes easy jogging, then leg swings, A-skips and high knees, then 3 or 4 strides building to race speed."),
    (("taper",), PHASE_ADVICE["taper"]),
    (("race day", "race morning", "night before"),
     "Eat a familiar breakfast 2 to 3 hours out, warm up 15 minutes, and start a little slower than you want to. "
     "Negative splits beat heroic first miles."),
    (("start", "blocks", "acceleration"),
     "Push the ground back, not down. Stay low for the first 10 to 15 meters and let your body rise on its own."),
    (("800",),
     "Run the 800 close to even. Go out controlled through 200, hold position on the back straight, "
     "and save your kick for the last 150."),
    (("mile", "1600", "1500"),
     "Even splits win the mile. The third lap is where races are lost, so focus there, then kick from 300 out."),
    (("5k", "pace"),
     "For a 5K, run the first mile at goal pace, not faster. Settle in mile two, and push the last 800."),
    (("rest", "recovery", "sore", "tired"),
     "Easy days should feel easy enough to talk. If you're wiped for two days in a row, take an extra rest day; "
     "fitness shows up after recovery."),
    (("eat", "food", "fuel", "hydrate", "water"),
     "Eat normally and drink to thirst. Before hard sessions, have something light with carbs 1 to 2 hours out."),
]

FALLBACK = ("I can tell you today's workout, pace your reps, log a run, or help you prep for a race. "
            "Try asking about the Longhorn Run, warm-ups, or race-day pacing.")


def rule_based_answer(message, today=None):
    text = message.lower()
    today = today or date.today()

    if re.search(r"\b(pain|hurts?|injur\w*|sprain|shin splint\w*)\b", text):
        return SAFETY_REPLY

    if "longhorn" in text or ("race" in text and "prep" in text):
        days = (LONGHORN_RUN - today).days
        if days < 0:
            return "The 2027 Longhorn Run is done. Pick your next race and I'll build toward it."
        weeks = days // 7
        return (f"The Longhorn Run is Saturday, April 17: {weeks} weeks out. "
                + PHASE_ADVICE[phase_for(weeks)]
                + " Set it as your race date on the 5K tab and your plan will follow the phases.")

    for keywords, reply in PLAYBOOK:
        if any(k in text for k in keywords):
            return reply
    return FALLBACK


def ai_answer(message, plan):
    """Short spoken answer from OpenAI. Gets only the question and the user's own plan, never Strava data."""
    from openai import OpenAI

    client = OpenAI(api_key=current_app.config["OPENAI_API_KEY"], timeout=15)
    response = client.chat.completions.create(
        model=current_app.config["OPENAI_MODEL"],
        messages=[
            {"role": "system", "content": (
                "You are RepCoach, a running coach for college students training for the 5K, mile, 800 to 1600, "
                "and sprints. Answer in 1 to 3 short sentences meant to be spoken aloud. No lists, no markdown. "
                "Only coach running. Never diagnose injuries. The Longhorn Run 5K is April 17, 2027. "
                f"The runner's current plan: {json.dumps(plan) if plan else 'none yet'}")},
            {"role": "user", "content": message},
        ],
    )
    return response.choices[0].message.content.strip()


@coach_bp.post("")
@login_required
def ask():
    message = ((request.get_json(silent=True) or {}).get("message") or "").strip()[:500]
    if not message:
        return jsonify(error="Ask me something."), 400

    safety = rule_based_answer(message)
    if safety == SAFETY_REPLY:
        return jsonify(reply=SAFETY_REPLY, source="rule_based")

    if planner_mode(current_app.config) == "openai":
        row = get_db().execute(
            "SELECT plan_json FROM plans WHERE user_id = ? ORDER BY id DESC LIMIT 1", (g.user_id,)
        ).fetchone()
        try:
            reply = ai_answer(message, json.loads(row["plan_json"]) if row else None)
            if reply and len(reply) <= MAX_REPLY_CHARS:
                return jsonify(reply=reply, source="openai")
        except Exception:  # network, quota, missing package: fall through to rules
            pass

    return jsonify(reply=safety, source="rule_based")
