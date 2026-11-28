"""App settings, read from environment variables.

Every key is optional. Missing keys switch the app into a fallback mode
so it always runs locally:
  - no OPENAI_API_KEY  -> rule-based planner
  - no STRAVA_CLIENT_ID -> demo run data, clearly labeled
"""
import os

from dotenv import load_dotenv

load_dotenv()


class Config:
    SECRET_KEY = os.getenv("SECRET_KEY", "dev-only-change-me")
    DATABASE_PATH = os.getenv("DATABASE_PATH", "repcoach.db")
    OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
    OPENAI_MODEL = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
    STRAVA_CLIENT_ID = os.getenv("STRAVA_CLIENT_ID", "")
    STRAVA_CLIENT_SECRET = os.getenv("STRAVA_CLIENT_SECRET", "")
    # Comma-separated list of frontend origins allowed to call the API.
    CORS_ORIGINS = os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")
    # Feature flag for the voice coach (speech in and out). On by default: voice-first is a
    # deliberate bet, tested against a typing-only home (see docs/04-rice-and-roadmap.md).
    FEATURE_VOICE_CUES = os.getenv("FEATURE_VOICE_CUES", "true").lower() == "true"


def planner_mode(config):
    return "openai" if config["OPENAI_API_KEY"] else "rule_based"


def strava_mode(config):
    return "live" if config["STRAVA_CLIENT_ID"] else "demo"
