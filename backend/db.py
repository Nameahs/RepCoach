"""SQLite storage using Python's built-in sqlite3. One file, three tables."""
import sqlite3

from flask import current_app, g

SCHEMA = """
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS plans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id),
    section TEXT NOT NULL,
    plan_json TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS runs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id),
    section TEXT NOT NULL,
    run_date TEXT NOT NULL,
    distance_m INTEGER,
    duration_s INTEGER,
    effort INTEGER,            -- 1 (very easy) to 10 (all out)
    notes TEXT,
    plan_id INTEGER REFERENCES plans(id),
    plan_day INTEGER,          -- 0 = Monday ... 6 = Sunday, if the run matches a planned day
    source TEXT NOT NULL DEFAULT 'manual',  -- manual | strava | demo
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
"""


def get_db():
    """One connection per request, closed automatically at the end."""
    if "db" not in g:
        g.db = sqlite3.connect(current_app.config["DATABASE_PATH"])
        g.db.row_factory = sqlite3.Row
    return g.db


def close_db(_error=None):
    db = g.pop("db", None)
    if db is not None:
        db.close()


def init_db(app):
    with sqlite3.connect(app.config["DATABASE_PATH"]) as conn:
        conn.executescript(SCHEMA)
    app.teardown_appcontext(close_db)
