from datetime import date

import pytest

from planner import build_week, validate_plan
from planner.rules import phase_for
from planner.sections import LAYOUTS, LEVELS, SECTIONS

MONDAY = date(2026, 11, 30)
LONGHORN_RUN = date(2027, 4, 17)  # a Saturday

ALL_COMBOS = [
    (sid, event, level, days)
    for sid, s in SECTIONS.items()
    for event in s["events"]
    for level in LEVELS
    for days in LAYOUTS
]


@pytest.mark.parametrize("section,event,level,days", ALL_COMBOS)
def test_every_plan_passes_safety_checks(section, event, level, days):
    for race in (None, date(2027, 2, 1), LONGHORN_RUN):
        plan = build_week(section, event, level, days, recent_time_s=300, race_date=race, start_date=MONDAY)
        assert validate_plan(plan) == []
        assert all("{" not in d["details"] for d in plan["days"])  # every placeholder was filled


def test_phase_by_weeks_to_race():
    assert [phase_for(w) for w in (None, 12, 6, 3, 1, 0)] == ["base", "base", "build", "peak", "taper", "taper"]


def test_race_week_tapers_around_race_day():
    plan = build_week("5k_mile", "5k", "intermediate", 5, race_date=LONGHORN_RUN, start_date=date(2027, 4, 12))
    by_day = {d["day"]: d for d in plan["days"]}
    assert by_day["Sat"]["slot"] == "RACE"
    assert by_day["Fri"]["slot"] == "REST" and by_day["Sun"]["slot"] == "REST"
    assert plan["phase"] == "taper"


def test_beginners_get_one_hard_day():
    plan = build_week("middle", "800", "beginner", 5, start_date=MONDAY)
    assert sum(d["hard"] for d in plan["days"]) == 1


def test_paces_from_recent_5k_time():
    # 25:00 5K -> 5:00/km -> 800m in 4:00
    plan = build_week("5k_mile", "5k", "intermediate", 4, recent_time_s=1500,
                      race_date=date(2027, 1, 18), start_date=MONDAY)  # 7 weeks out = build
    assert "800m at 5K pace (about 4:00)" in plan["days"][1]["details"]


def test_100m_sprinters_get_shorter_special_endurance():
    plan = build_week("sprints", "100", "advanced", 4, race_date=date(2026, 12, 21), start_date=MONDAY)
    assert plan["phase"] == "peak"
    assert "150m" in plan["days"][4]["details"]


def test_validator_catches_back_to_back_hard_days():
    plan = build_week("sprints", "400", "advanced", 4, start_date=MONDAY)
    plan["days"][2]["hard"] = True  # Wed hard right after Tue workout
    assert any("back to back" in p for p in validate_plan(plan))


def test_weekend_requests_plan_next_week():
    saturday = date(2026, 11, 28)
    assert build_week("middle", "800", "advanced", 5, start_date=saturday)["week_start"] == "2026-11-30"
    wednesday = date(2026, 12, 2)
    assert build_week("middle", "800", "advanced", 5, start_date=wednesday)["week_start"] == "2026-11-30"
