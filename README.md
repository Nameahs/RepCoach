# RepCoach

A voice running coach for short-distance runners, built for UT Austin students who train without a coach. Three equal sections: 5K and mile, middle distance (800 to 1600), and sprints (100 to 400).

Status: Phase 2 of 5, plus the voice-first redesign. Talk to the coach (or type), get a weekly plan for any section, get paced through reps out loud, and log runs. Full setup and API docs come in Phase 5.

## Voice coach

The home screen is a voice coach. Tap the orb and ask:

- "What's my workout today?" reads your plan.
- "Six 400s at 75 seconds with 60 seconds rest, pace me" starts a spoken interval session. Tap the orb when you cross the line to record each split.
- "I ran 3 miles in 26 minutes" logs the run.
- Anything else ("How do I prep for the Longhorn Run 5K?") goes to `POST /api/coach`, which answers from a rule-based playbook, or from OpenAI when a key is set.

Speech uses the browser's Web Speech API, so no keys are needed. It works in Chrome and Safari (including iOS); Firefox users get the text box. `frontend/src/voice/speak.js` keeps text-to-speech behind one `speak()` function, so a better voice can be swapped in later. Set `FEATURE_VOICE_CUES=false` for a typing-only coach (the A/B control).

## Run locally (no API keys needed)

**Windows app:** double-click `install-windows.bat` once. It builds RepCoach and adds one **RepCoach** icon to your desktop and Start menu. The icon opens RepCoach in its own window (Chrome app mode, so voice works) with no terminals; closing the window stops it. Run the installer again after pulling updates. Needs Node.js, Python, and Chrome. Code: `backend/desktop.py`.

Backend (Python 3.11+):
```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python app.py                    # http://localhost:5000/api/health
pytest -q
```

Frontend tests: `cd frontend && npm test`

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
  coach.py          POST /api/coach: safety reply, playbook, optional OpenAI
  desktop.py        One-window Windows app: serves everything on :8765, quits when closed
  runs.py           POST /api/runs, GET /api/runs
  db.py             SQLite schema and connection
  planner/
    sections.py     Workouts for 5K/mile, middle distance, sprints (data)
    rules.py        Rule-based weekly planner (one engine for all sections)
    validate.py     Safety checks every plan must pass
    ai.py           Optional OpenAI rewrite, falls back to rules
  tests/
frontend/src/
  App.jsx           Login gate, top bar, views, tab bar
  voice/            listen.js (speech-to-text), speak.js (swappable TTS), wakeLock.js
  coach/            parse.js (intents and workout parsing), pacer.js (spoken intervals),
                    useCoach.js (decides what to do with each request); unit tests
  components/       CoachHome, Orb, TodayBib, PacerBoard, TabBar, SectionPanel,
                    PlanForm, PlanView, RunLogger, LogPage, AuthForm, Lanes
  styles/app.css    Design tokens, grain, and every component style
  api.js, utils.js
docs/               Brief, research plan, metrics, RICE and roadmap
```
