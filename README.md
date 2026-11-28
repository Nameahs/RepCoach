# Splits

An AI running coach for short-distance runners, built for UT Austin students training on their own or for the Longhorn Run 5K. Three sections: 5K and mile, middle distance (800 to 1600), and sprints (100 to 400).

Status: Phase 1 of 5 (scaffold + discovery). Full setup and API docs come in Phase 5.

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

Without `OPENAI_API_KEY` the planner is rule-based. Without Strava credentials, runs come from labeled demo data. Both modes show as badges at the top of the page.

## Repo layout

```
backend/    Flask API
frontend/   React (Vite) app, one tab per section
docs/       Product brief and research plan
```
