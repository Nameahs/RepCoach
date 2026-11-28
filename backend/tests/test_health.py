import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app import create_app  # noqa: E402
from config import Config  # noqa: E402


class NoKeysConfig(Config):
    OPENAI_API_KEY = ""
    STRAVA_CLIENT_ID = ""
    FEATURE_VOICE_CUES = False


def test_health_without_keys_uses_fallbacks():
    client = create_app(NoKeysConfig).test_client()
    data = client.get("/api/health").get_json()
    assert data["status"] == "ok"
    assert data["planner_mode"] == "rule_based"
    assert data["strava_mode"] == "demo"
    assert data["features"]["voice_cues"] is False


def test_sections_lists_all_three():
    client = create_app(NoKeysConfig).test_client()
    ids = [s["id"] for s in client.get("/api/sections").get_json()["sections"]]
    assert ids == ["5k_mile", "middle", "sprints"]
