"""Rule-based weekly planner. Works with no API keys.

Steps:
  1. Pick the training phase from weeks until race day.
  2. Lay out the week from LAYOUTS (days per week).
  3. Fill each slot with the section's session for that phase and level.
  4. Add target paces if the runner gave a recent race time.
  5. If race day falls in this week, taper around it.
"""
from datetime import date, timedelta

from .sections import LAYOUTS, LEVELS, SECTIONS

DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
SAFETY_NOTE = "Not medical advice. If something hurts (not just sore), stop and see a clinician."


def phase_for(weeks_to_race):
    if weeks_to_race is None or weeks_to_race > 8:
        return "base"
    if weeks_to_race >= 4:
        return "build"
    if weeks_to_race >= 2:
        return "peak"
    return "taper"


def riegel(time_s, from_m, to_m):
    """Predict a time at another distance (Riegel formula). Rough for sprints, fine for 800m to 5K."""
    return time_s * (to_m / from_m) ** 1.06


def fmt_time(seconds):
    seconds = round(seconds)
    return f"{seconds}s" if seconds < 90 else f"{seconds // 60}:{seconds % 60:02d}"


def target_paces(section_id, event_m, recent_time_s):
    """Return {placeholder: ' (about 3:12)'} for every pace this section uses. Blank if no time given."""
    keys = ["pace_800_at_5k", "pace_400_at_mile", "pace_1k_at_5k", "pace_400_at_1500",
            "pace_300_at_800", "pace_200_at_800", "pace_tempo_100", "pace_200_at_90"]
    paces = {k: "" for k in keys}
    if not recent_time_s:
        return paces

    def about(seconds):
        return f" (about {fmt_time(seconds)})"

    if section_id == "5k_mile":
        t5k = riegel(recent_time_s, event_m, 5000)
        tmile = riegel(recent_time_s, event_m, 1609)
        paces["pace_800_at_5k"] = about(t5k * 800 / 5000)
        paces["pace_1k_at_5k"] = about(t5k * 1000 / 5000)
        paces["pace_400_at_mile"] = about(tmile * 400 / 1609)
    elif section_id == "middle":
        t1500 = riegel(recent_time_s, event_m, 1500)
        t800 = riegel(recent_time_s, event_m, 800)
        paces["pace_400_at_1500"] = about(t1500 * 400 / 1500)
        paces["pace_300_at_800"] = about(t800 * 300 / 800)
        paces["pace_200_at_800"] = about(t800 * 200 / 800)
    elif section_id == "sprints":
        # Sprint targets use percent of best time: 90% effort = best time / 0.90.
        per_100 = recent_time_s * 100 / event_m
        paces["pace_tempo_100"] = about(per_100 / 0.70)
        if event_m == 200:
            paces["pace_200_at_90"] = about(recent_time_s / 0.90)
    return paces


def _amount(session, level, phase):
    n = session["amounts"][LEVELS.index(level)]
    if phase == "taper" and not session["hard"]:
        n = max(1, round(n * 0.6))  # cut easy volume in taper week
    return n


def _fill(session, level, phase, paces, slot):
    return {
        "slot": slot,
        "title": session["title"],
        "details": session["text"].format(n=_amount(session, level, phase), **paces),
        "hard": session["hard"],
    }


REST_DAY = {"slot": "REST", "title": "Rest", "details": "Off, or an easy walk.", "hard": False}


def build_week(section, event, level, days_per_week, recent_time_s=None,
               race_date=None, start_date=None):
    content = SECTIONS[section]  # this section's events and sessions
    week_start = (start_date or date.today())
    if week_start.weekday() >= 5:  # on a weekend, plan next week instead of one that's almost over
        week_start += timedelta(days=7)
    week_start -= timedelta(days=week_start.weekday())  # back up to Monday

    weeks_to_race = None
    if race_date:
        weeks_to_race = max(0, (race_date - week_start).days // 7)
    phase = phase_for(weeks_to_race)

    q1, q2 = content["quality"][phase]
    override = content.get("event_overrides", {}).get(event, {}).get(phase)
    if override:
        q1, q2 = override[0] or q1, override[1] or q2
    if level == "beginner" or q2 is None:
        q2 = content["easy"]  # beginners and taper weeks get one hard day

    slots = {"Q1": q1, "Q2": q2, "EASY": content["easy"], "LONG": content["long"]}
    paces = target_paces(section, content["events"][event], recent_time_s)

    days = []
    for i, slot in enumerate(LAYOUTS[days_per_week]):
        day = dict(REST_DAY) if slot == "REST" else _fill(slots[slot], level, phase, paces, slot)
        day.update(day=DAY_NAMES[i], date=(week_start + timedelta(days=i)).isoformat())
        days.append(day)

    _fit_race_day(days, race_date, week_start, content, level, phase, paces)

    return {
        "section": section,
        "event": event,
        "level": level,
        "days_per_week": days_per_week,
        "phase": phase,
        "week_start": week_start.isoformat(),
        "race_date": race_date.isoformat() if race_date else None,
        "weeks_to_race": weeks_to_race,
        "days": days,
        "notes": [f"Phase: {phase}.", SAFETY_NOTE],
        "source": "rule_based",
    }


def _fit_race_day(days, race_date, week_start, content, level, phase, paces):
    """If the race is this week: race that day, rest the day before and after, no hard days in the 2 days before."""
    if not race_date:
        return
    i = (race_date - week_start).days
    if not 0 <= i <= 6:
        return
    days[i].update(slot="RACE", title="Race day", details="Warm up 15 min, then race. Good luck!", hard=True)
    for j in (i - 2, i - 1):
        if j >= 0 and days[j]["hard"]:
            days[j].update(_fill(content["easy"], level, phase, paces, "EASY"))
    for j in (i - 1, i + 1):
        if 0 <= j <= 6:
            days[j].update(REST_DAY)
