"""Safety checks every plan must pass, whether written by rules or by AI."""

MAX_HARD_DAYS = 3  # two workouts plus a race, at most


def validate_plan(plan):
    """Return a list of problems. An empty list means the plan is safe to show."""
    problems = []
    days = plan.get("days")
    if not isinstance(days, list) or len(days) != 7:
        return ["Plan must have exactly 7 days."]

    for d in days:
        if not d.get("title") or not d.get("details") or not isinstance(d.get("hard"), bool):
            problems.append(f"{d.get('day', '?')}: missing title, details, or hard flag.")

    hard = [bool(d.get("hard")) for d in days]
    if sum(hard) > MAX_HARD_DAYS:
        problems.append(f"Too many hard days ({sum(hard)}).")
    for i in range(6):
        if hard[i] and hard[i + 1]:
            problems.append(f"Hard days back to back: {days[i].get('day')} and {days[i + 1].get('day')}.")
    return problems
