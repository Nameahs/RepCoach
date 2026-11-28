"""Flask entry point. Run locally with: python app.py (or desktop.py for the one-window app)."""
import time
from pathlib import Path

from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS

from auth import auth_bp
from coach import coach_bp
from config import Config, planner_mode, strava_mode
from db import init_db
from planner.sections import SECTIONS
from plans import plans_bp
from runs import runs_bp


# The built frontend (npm run build). When it exists, Flask serves the whole app from one port.
DIST = Path(__file__).resolve().parent.parent / "frontend" / "dist"


def create_app(config_object=Config):
    app = Flask(__name__, static_folder=None)
    app.config.from_object(config_object)
    app.config.setdefault("DESKTOP", False)
    CORS(app, origins=app.config["CORS_ORIGINS"])
    init_db(app)

    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(plans_bp, url_prefix="/api/plans")
    app.register_blueprint(runs_bp, url_prefix="/api/runs")
    app.register_blueprint(coach_bp, url_prefix="/api/coach")

    @app.get("/api/health")
    def health():
        # The frontend reads these modes to show "demo" and "rule-based" labels.
        return jsonify(
            status="ok",
            planner_mode=planner_mode(app.config),
            strava_mode=strava_mode(app.config),
            features={"voice_cues": app.config["FEATURE_VOICE_CUES"]},
            desktop=app.config["DESKTOP"],
        )

    # Desktop mode heartbeat: the app window pings while open and says bye when closed,
    # so desktop.py can shut the server down by itself. Harmless when not in desktop mode.
    heartbeat = {"last_ping": None, "closed_at": None}
    app.extensions["heartbeat"] = heartbeat

    @app.post("/api/ping")
    def ping():
        heartbeat["last_ping"] = time.time()
        return "", 204

    @app.post("/api/bye")
    def bye():
        heartbeat["closed_at"] = time.time()
        return "", 204

    @app.get("/api/sections")
    def sections():
        return jsonify(sections=[
            {"id": sid, "name": s["name"], "events": list(s["events"])}
            for sid, s in SECTIONS.items()
        ])

    if DIST.exists():
        @app.get("/")
        @app.get("/<path:path>")
        def frontend(path="index.html"):
            if (DIST / path).is_file():
                return send_from_directory(DIST, path)
            return send_from_directory(DIST, "index.html")

    return app


if __name__ == "__main__":
    create_app().run(port=5000, debug=True)
