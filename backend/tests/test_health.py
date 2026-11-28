def test_health_without_keys_uses_fallbacks(client):
    data = client.get("/api/health").get_json()
    assert data["status"] == "ok"
    assert data["planner_mode"] == "rule_based"
    assert data["strava_mode"] == "demo"
    assert data["features"]["voice_cues"] is False


def test_sections_lists_all_three(client):
    sections = client.get("/api/sections").get_json()["sections"]
    assert [s["id"] for s in sections] == ["5k_mile", "middle", "sprints"]
    assert sections[2]["events"] == ["100", "200", "400"]
