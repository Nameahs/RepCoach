from desktop import CLOSE_GRACE, IDLE_LIMIT, STARTUP_GRACE, should_quit


def test_waits_for_first_ping_then_gives_up():
    assert not should_quit(now=STARTUP_GRACE - 1, started=0, last_ping=None, closed_at=None)
    assert should_quit(now=STARTUP_GRACE + 1, started=0, last_ping=None, closed_at=None)


def test_quits_after_window_closes_but_not_on_reload():
    assert not should_quit(now=105, started=0, last_ping=100, closed_at=101)  # just closed
    assert should_quit(now=101 + CLOSE_GRACE + 1, started=0, last_ping=100, closed_at=101)
    assert not should_quit(now=120, started=0, last_ping=115, closed_at=101)  # reload pinged again


def test_quits_when_pings_stop():
    assert not should_quit(now=100 + IDLE_LIMIT - 1, started=0, last_ping=100, closed_at=None)
    assert should_quit(now=100 + IDLE_LIMIT + 1, started=0, last_ping=100, closed_at=None)


def test_ping_bye_and_desktop_flag(app, client):
    assert client.get("/api/health").get_json()["desktop"] is False
    assert client.post("/api/ping").status_code == 204
    assert client.post("/api/bye").status_code == 204
    hb = app.extensions["heartbeat"]
    assert hb["last_ping"] and hb["closed_at"]


def test_serves_frontend_when_built(client):
    from app import DIST
    if (DIST / "index.html").exists():
        res = client.get("/some/app/route")
        assert res.status_code == 200 and b'<div id="root">' in res.data
        assert client.get("/api/sections").is_json  # API still wins over the catch-all
