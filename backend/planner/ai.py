"""Optional AI planner (OpenAI). Used only when OPENAI_API_KEY is set.

The AI rewrites the rule-based week in a more personal voice; the rule-based
week is the starting point and the safety net:
  - it only sees the runner's profile, never Strava data (Strava's API terms
    prohibit using their data in AI models; see docs/01-product-brief.md)
  - its output must pass validate_plan, or we return the rule-based plan
"""
import json

from .validate import validate_plan

PROMPT = """You are a running coach for college students training without a coach.
Here is this week's plan as JSON. Improve the "details" text so it is specific and encouraging,
in 1 to 2 sentences per day. Keep the same 7 days, dates, slots, titles, and hard flags.
Do not add hard days. Return only JSON with the same shape.

Runner: {profile}
Plan: {plan}"""


def personalize(base_plan, profile, api_key, model):
    """Return (plan, note). Falls back to base_plan on any error or failed check."""
    try:
        from openai import OpenAI  # imported here so the app runs without the package

        client = OpenAI(api_key=api_key, timeout=20)
        response = client.chat.completions.create(
            model=model,
            response_format={"type": "json_object"},
            messages=[{"role": "user", "content": PROMPT.format(
                profile=json.dumps(profile), plan=json.dumps(base_plan))}],
        )
        plan = json.loads(response.choices[0].message.content)
    except Exception as exc:  # network, quota, bad JSON: never break the app
        return base_plan, f"AI unavailable ({type(exc).__name__}); showing rule-based plan."

    if validate_plan(plan):
        return base_plan, "AI plan failed safety checks; showing rule-based plan."
    plan["source"] = "openai"
    return plan, None
