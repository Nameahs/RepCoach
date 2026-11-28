"""Flask entry point. Run locally with: python app.py"""
from flask import Flask, jsonify
from flask_cors import CORS

from config import Config, planner_mode, strava_mode

# The three training sections. Phase 2 adds a plan generator for each.
SECTIONS = [
    {"id": "5k_mile", "name": "5K and Mile", "events": ["mile", "5k"]},
    {"id": "middle", "name": "Middle Distance", "events": ["800", "1500", "1600"]},
    {"id": "sprints", "name": "Sprints", "events": ["100", "200", "400"]},
]


def create_app(config_object=Config):
    app = Flask(__name__)
    app.config.from_object(config_object)
    CORS(app, origins=app.config["CORS_ORIGINS"])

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
        return jsonify(sections=SECTIONS)

    return app


if __name__ == "__main__":
    create_app().run(port=5000, debug=True)
