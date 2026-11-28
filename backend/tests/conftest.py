import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app import create_app  # noqa: E402
from config import Config  # noqa: E402


@pytest.fixture
def app(tmp_path):
    class TestConfig(Config):
        TESTING = True
        DATABASE_PATH = str(tmp_path / "test.db")
        OPENAI_API_KEY = ""
        STRAVA_CLIENT_ID = ""
        FEATURE_VOICE_CUES = False

    return create_app(TestConfig)


@pytest.fixture
def client(app):
    return app.test_client()


@pytest.fixture
def auth_headers(client):
    res = client.post("/api/auth/signup", json={"email": "runner@utexas.edu", "password": "longhorns1"})
    return {"Authorization": f"Bearer {res.get_json()['token']}"}
