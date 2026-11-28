"""Training content for the three sections.

All three sections use the same engine (rules.py). Each section is data:
  - events: race distances in meters
  - easy / long: what fills the EASY and LONG slots in the week
  - quality: the two key workouts (Q1, Q2) for each training phase

A session's "amounts" are per level: (beginner, intermediate, advanced).
"{n}" in the text is replaced with the amount for the runner's level.
"{pace_xxx}" is replaced with a target pace if the runner gave a recent time.
"""

LEVELS = ("beginner", "intermediate", "advanced")
PHASES = ("base", "build", "peak", "taper")


def session(title, text, amounts, hard):
    return {"title": title, "text": text, "amounts": amounts, "hard": hard}


SECTIONS = {
    "5k_mile": {
        "name": "5K and Mile",
        "events": {"mile": 1609, "5k": 5000},
        "easy": session("Easy run", "{n} min at a pace you could talk at. Finish with 4 x 20s strides.", (25, 35, 45), False),
        "long": session("Long run", "{n} min easy and steady.", (40, 55, 70), False),
        "quality": {
            "base": (
                session("Hills", "{n} x 45s uphill at hard effort, jog back down.", (5, 8, 10), True),
                session("Fartlek", "{n} x 1 min fast / 1 min easy.", (6, 8, 10), True),
            ),
            "build": (
                session("5K intervals", "{n} x 800m at 5K pace{pace_800_at_5k}, 2 min jog between.", (3, 5, 6), True),
                session("Tempo", "{n} min at comfortably hard pace, after a 10 min warm-up.", (12, 20, 25), True),
            ),
            "peak": (
                session("Mile-pace 400s", "{n} x 400m at mile pace{pace_400_at_mile}, 90s rest.", (4, 6, 8), True),
                session("Race-pace 1Ks", "{n} x 1K at goal 5K pace{pace_1k_at_5k}, 90s jog.", (3, 4, 5), True),
            ),
            "taper": (
                session("Sharpener", "{n} x 200m quick and relaxed, full recovery.", (4, 4, 6), True),
                None,
            ),
        },
    },
    "middle": {
        "name": "Middle Distance",
        "events": {"800": 800, "1500": 1500, "1600": 1600},
        "easy": session("Easy run", "{n} min easy. Finish with 4 x 20s strides.", (20, 30, 40), False),
        "long": session("Long run", "{n} min easy and steady.", (35, 45, 60), False),
        "quality": {
            "base": (
                session("Hill sprints", "{n} x 10s steep hill sprints, walk back down.", (6, 8, 10), True),
                session("Fartlek", "{n} x 2 min at 3K effort / 1 min jog.", (4, 6, 8), True),
            ),
            "build": (
                session("1500-pace 400s", "{n} x 400m at 1500 pace{pace_400_at_1500}, 60 to 90s rest.", (5, 6, 8), True),
                session("Tempo", "{n} min at comfortably hard pace, after a 10 min warm-up.", (10, 15, 20), True),
            ),
            "peak": (
                session("800-pace 300s", "{n} x 300m at 800 pace{pace_300_at_800}, 3 min rest.", (3, 4, 6), True),
                session("Fast 200s", "{n} x 200m at 800 pace{pace_200_at_800}, 200m jog between.", (4, 6, 8), True),
            ),
            "taper": (
                session("Sharpener", "{n} x 150m fast and relaxed, full recovery.", (3, 4, 4), True),
                None,
            ),
        },
    },
    "sprints": {
        "name": "Sprints",
        "events": {"100": 100, "200": 200, "400": 400},
        # Sprinters don't do easy mileage. Easy days are low-intensity tempo; the long slot is strength.
        "easy": session("Tempo 100s", "{n} x 100m at 65 to 70% effort{pace_tempo_100}, walk 100m between.", (6, 8, 10), False),
        "long": session("Strength + core", "{n} rounds: squats, lunges, bounds, plank.", (2, 3, 4), False),
        "quality": {
            "base": (
                session("Acceleration", "{n} x 20m from a 3-point start at 95%, walk back (full recovery).", (6, 8, 10), True),
                session("Speed endurance", "{n} x 150m at 85%, 5 min rest.", (2, 3, 4), True),
            ),
            "build": (
                session("Max velocity", "{n} x flying 20m (30m build-up) at 95%, 3 min rest.", (4, 5, 6), True),
                session("Speed endurance", "{n} x 200m at 90%{pace_200_at_90}, 6 min rest.", (2, 3, 3), True),
            ),
            "peak": (
                session("Starts", "{n} x 30m starts at race effort, full rest.", (4, 6, 6), True),
                session("Special endurance", "{n} x 300m at 95%, 10 min rest.", (1, 2, 2), True),
            ),
            "taper": (
                session("Sharpener", "{n} x flying 30m at 95%, full rest.", (3, 3, 4), True),
                None,
            ),
        },
        # 100m runners need shorter special endurance than 200/400 runners.
        "event_overrides": {
            "100": {"peak": (None, session("Special endurance", "{n} x 150m at 95%, 8 min rest.", (2, 2, 3), True))},
        },
    },
}

# Weekly layouts by days per week, Monday to Sunday. Q1 and Q2 are the key workouts.
# Hard days are never back to back.
LAYOUTS = {
    3: ["REST", "Q1", "REST", "EASY", "REST", "LONG", "REST"],
    4: ["REST", "Q1", "EASY", "REST", "Q2", "REST", "LONG"],
    5: ["EASY", "Q1", "EASY", "REST", "Q2", "REST", "LONG"],
    6: ["EASY", "Q1", "EASY", "REST", "Q2", "EASY", "LONG"],
}
