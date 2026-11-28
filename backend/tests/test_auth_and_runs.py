def test_signup_rejects_duplicates_and_short_passwords(client):
    ok = client.post("/api/auth/signup", json={"email": "a@utexas.edu", "password": "12345678"})
    assert ok.status_code == 201
    dup = client.post("/api/auth/signup", json={"email": "A@utexas.edu", "password": "12345678"})
    assert dup.status_code == 409
    short = client.post("/api/auth/signup", json={"email": "b@utexas.edu", "password": "123"})
    assert short.status_code == 400


def test_login(client):
    client.post("/api/auth/signup", json={"email": "a@utexas.edu", "password": "12345678"})
    assert client.post("/api/auth/login", json={"email": "a@utexas.edu", "password": "wrongpass"}).status_code == 401
    assert "token" in client.post("/api/auth/login", json={"email": "a@utexas.edu", "password": "12345678"}).get_json()


def test_runs_require_login(client):
    assert client.get("/api/runs").status_code == 401
    assert client.get("/api/runs", headers={"Authorization": "Bearer fake"}).status_code == 401


def test_log_and_list_runs(client, auth_headers):
    res = client.post("/api/runs", headers=auth_headers, json={
        "section": "5k_mile", "run_date": "2026-11-28", "distance_m": 5000,
        "duration_s": 1500, "effort": 6, "notes": "Felt good"})
    assert res.status_code == 201
    run = res.get_json()["run"]
    assert run["source"] == "manual" and run["distance_m"] == 5000

    runs = client.get("/api/runs", headers=auth_headers).get_json()["runs"]
    assert len(runs) == 1


def test_log_run_validation(client, auth_headers):
    no_data = client.post("/api/runs", headers=auth_headers, json={"section": "sprints"})
    assert no_data.status_code == 400
    bad_effort = client.post("/api/runs", headers=auth_headers,
                             json={"section": "sprints", "distance_m": 400, "effort": 11})
    assert bad_effort.status_code == 400


def test_users_only_see_their_own_runs(client, auth_headers):
    client.post("/api/runs", headers=auth_headers, json={"section": "middle", "distance_m": 800})
    other = client.post("/api/auth/signup", json={"email": "b@utexas.edu", "password": "12345678"}).get_json()
    other_headers = {"Authorization": f"Bearer {other['token']}"}
    assert client.get("/api/runs", headers=other_headers).get_json()["runs"] == []
