"""Flask entry point. Run locally with: python app.py"""
from flask import Flask, jsonify
from flask_cors import CORS

from auth import auth_bp
from coach import coach_bp
from config import Config, planner_mode, strava_mode
from db import init_db
from planner.sections import SECTIONS
from plans import plans_bp
from runs import runs_bp


def create_app(config_object=Config):
    app = Flask(__name__)
    app.config.from_object(config_object)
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
        )

    @app.get("/api/sections")
    def sections():
        return jsonify(sections=[
            {"id": sid, "name": s["name"], "events": list(s["events"])}
            for sid, s in SECTIONS.items()
        ])

    return app


if __name__ == "__main__":
    create_app().run(port=5000, debug=True)
