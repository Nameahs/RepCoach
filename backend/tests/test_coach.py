from datetime import date

import coach
from coach import FALLBACK, SAFETY_REPLY, rule_based_answer


def test_pain_always_gets_safety_reply():
    assert rule_based_answer("my shin hurts after 400s") == SAFETY_REPLY
    assert rule_based_answer("is this an injury?") == SAFETY_REPLY


def test_longhorn_run_countdown_uses_phase():
    reply = rule_based_answer("how do I prep for the Longhorn Run 5K", today=date(2027, 3, 1))
    assert "6 weeks out" in reply and "build phase" in reply


def test_playbook_and_fallback():
    assert "Push the ground back" in rule_based_answer("tips for sprint starts?")
    assert rule_based_answer("what's the capital of France") == FALLBACK


def test_coach_endpoint_rule_based(client, auth_headers):
    res = client.post("/api/coach", headers=auth_headers, json={"message": "how should I warm up"})
    assert res.status_code == 200
    assert res.get_json()["source"] == "rule_based"
    assert client.post("/api/coach", headers=auth_headers, json={"message": " "}).status_code == 400
    assert client.post("/api/coach", json={"message": "hi"}).status_code == 401


def test_ai_is_skipped_for_pain_and_falls_back_on_error(app, client, auth_headers, monkeypatch):
    app.config["OPENAI_API_KEY"] = "test-key"
    calls = []

    def broken(message, plan):
        calls.append(message)
        raise RuntimeError("network down")

    monkeypatch.setattr(coach, "ai_answer", broken)
    pain = client.post("/api/coach", headers=auth_headers, json={"message": "my knee hurts"}).get_json()
    assert pain["reply"] == SAFETY_REPLY and calls == []

    res = client.post("/api/coach", headers=auth_headers, json={"message": "how do I warm up"}).get_json()
    assert res["source"] == "rule_based" and len(calls) == 1
