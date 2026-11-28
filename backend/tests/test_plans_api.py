import plans as plans_module

FORM = {"section": "sprints", "event": "200", "level": "intermediate", "days_per_week": 4, "recent_time_s": 27}


def test_generate_and_fetch_latest_plan(client, auth_headers):
    res = client.post("/api/plans", headers=auth_headers, json=FORM)
    assert res.status_code == 201
    plan = res.get_json()["plan"]
    assert plan["source"] == "rule_based" and len(plan["days"]) == 7

    latest = client.get("/api/plans/latest?section=sprints", headers=auth_headers).get_json()["plan"]
    assert latest["id"] == plan["id"]
    assert client.get("/api/plans/latest?section=middle", headers=auth_headers).get_json()["plan"] is None


def test_plan_form_validation(client, auth_headers):
    bad_event = dict(FORM, event="5k")
    assert client.post("/api/plans", headers=auth_headers, json=bad_event).status_code == 400
    bad_days = dict(FORM, days_per_week=7)
    assert client.post("/api/plans", headers=auth_headers, json=bad_days).status_code == 400
    past_race = dict(FORM, race_date="2020-01-01")
    assert client.post("/api/plans", headers=auth_headers, json=past_race).status_code == 400


def test_ai_failure_falls_back_to_rule_based(app, client, auth_headers, monkeypatch):
    app.config["OPENAI_API_KEY"] = "test-key"

    def broken_ai(base_plan, profile, api_key, model):
        return base_plan, "AI plan failed safety checks; showing rule-based plan."

    monkeypatch.setattr(plans_module, "personalize", broken_ai)
    plan = client.post("/api/plans", headers=auth_headers, json=FORM).get_json()["plan"]
    assert plan["source"] == "rule_based"
    assert any("safety checks" in n for n in plan["notes"])


def test_ai_output_is_rejected_if_unsafe(monkeypatch):
    from planner import build_week
    from planner import ai

    base = build_week("5k_mile", "5k", "advanced", 6)
    unsafe = {**base, "days": [dict(d, hard=True) for d in base["days"]]}

    class FakeClient:
        def __init__(self, **_):
            self.chat = self
            self.completions = self

        def create(self, **_):
            import json
            msg = type("M", (), {"content": json.dumps(unsafe)})
            return type("R", (), {"choices": [type("C", (), {"message": msg})]})

    import types
    monkeypatch.setitem(__import__("sys").modules, "openai", types.SimpleNamespace(OpenAI=FakeClient))
    plan, note = ai.personalize(base, {}, "key", "model")
    assert plan is base and "safety checks" in note
