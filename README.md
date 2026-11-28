# RepCoach

A running coach for short-distance runners, built for UT Austin students who train without a coach. Three equal sections: 5K and mile, middle distance (800 to 1600), and sprints (100 to 400).

Status: Phase 2 of 5. Sign up, get a weekly plan for any section, and log runs. Full setup and API docs come in Phase 5.

## Run locally (no API keys needed)

Backend (Python 3.11+):
```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python app.py                    # http://localhost:5000/api/health
pytest -q
```

Frontend (Node 18+), in a second terminal:
```bash
cd frontend
npm install
npm run dev                      # http://localhost:5173
```

Without `OPENAI_API_KEY` the planner is rule-based. Without Strava credentials, Strava runs in labeled demo mode. Both modes show as badges at the top of the page.

## Repo layout

```
backend/
  app.py            Flask app, registers the API blueprints
  auth.py           Email signup/login, token check
  plans.py          POST /api/plans, GET /api/plans/latest
  runs.py           POST /api/runs, GET /api/runs
  db.py             SQLite schema and connection
  planner/
    sections.py     Workouts for 5K/mile, middle distance, sprints (data)
    rules.py        Rule-based weekly planner (one engine for all sections)
    validate.py     Safety checks every plan must pass
    ai.py           Optional OpenAI rewrite, falls back to rules
  tests/
frontend/src/
  App.jsx           Login gate and section tabs
  components/       AuthForm, SectionPanel, PlanForm, PlanView, RunLogger
  api.js, utils.js
docs/               Brief, research plan, metrics, RICE and roadmap
```
