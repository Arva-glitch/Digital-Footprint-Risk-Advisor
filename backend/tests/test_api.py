from conftest import RISKY, SAFE

PW = "Secure123"


def register(client, email="alice@example.com", name="Alice"):
    return client.post("/api/register", json={"name": name, "email": email, "password": PW})


def test_register_validation(client):
    r = client.post("/api/register", json={"name": "A", "email": "bad", "password": "short"})
    assert r.status_code == 400 and set(r.json["fields"]) == {"name", "email", "password"}


def test_register_login_logout(client):
    assert register(client).status_code == 201
    assert register(client).status_code == 409
    assert client.get("/api/me").status_code == 200
    assert client.post("/api/logout").status_code == 200
    assert client.get("/api/me").status_code == 401
    assert client.post("/api/login", json={"email": "alice@example.com", "password": "wrong999"}).status_code == 401
    r = client.post("/api/login", json={"email": "ALICE@example.com", "password": PW})
    assert r.status_code == 200 and r.json["user"]["name"] == "Alice"


def test_password_is_hashed(app, client):
    register(client)
    from models import User
    with app.app_context():
        u = User.query.first()
        assert PW not in u.password_hash and u.password_hash.startswith(("scrypt", "pbkdf2"))


def test_protected_endpoints_require_auth(client):
    for url in ["/api/dashboard", "/api/assessment/history", "/api/assessment/1",
                "/api/report/1", "/api/assessment/questions"]:
        assert client.get(url).status_code == 401
    assert client.post("/api/assessment", json={"answers": SAFE}).status_code == 401


def test_full_flow(client):
    register(client)
    q = client.get("/api/assessment/questions").json
    assert sum(len(c["questions"]) for c in q["categories"]) == 25

    bad = client.post("/api/assessment", json={"answers": {"public_profile": "yes"}})
    assert bad.status_code == 400

    r1 = client.post("/api/assessment", json={"answers": RISKY})
    assert r1.status_code == 201
    a1 = r1.json
    assert a1["score"] >= 81 and a1["triggered_rules"] and a1["recommendations"]
    assert a1["comparison"] is None

    r2 = client.post("/api/assessment", json={"answers": SAFE}).json
    assert r2["score"] < a1["score"]
    assert r2["comparison"]["delta"] == r2["score"] - a1["score"]

    hist = client.get("/api/assessment/history").json["assessments"]
    assert [h["id"] for h in hist] == [r2["id"], a1["id"]]
    assert hist[0]["delta"] < 0

    detail = client.get(f"/api/assessment/{a1['id']}").json
    assert detail["score"] == a1["score"] and len(detail["answers"]) == 25

    dash = client.get("/api/dashboard").json
    assert dash["total_assessments"] == 2 and dash["latest"]["id"] == r2["id"]

    pdf = client.get(f"/api/report/{a1['id']}")
    assert pdf.status_code == 200 and pdf.mimetype == "application/pdf"
    assert pdf.data[:4] == b"%PDF" and len(pdf.data) > 3000


def test_users_cannot_see_each_other(client, app):
    register(client)
    aid = client.post("/api/assessment", json={"answers": RISKY}).json["id"]
    client.post("/api/logout")
    other = app.test_client()
    register(other, email="bob@example.com", name="Bob")
    assert other.get(f"/api/assessment/{aid}").status_code == 404
    assert other.get(f"/api/report/{aid}").status_code == 404
    assert other.get("/api/assessment/history").json["assessments"] == []


def test_knowledge_base_public(client):
    r = client.get("/api/knowledge-base")
    assert r.status_code == 200 and r.json["total_rules"] >= 20
    assert any(rule["chained"] for rule in r.json["rules"])


def test_unknown_route_json(client):
    r = client.get("/api/nope")
    assert r.status_code == 404 and r.json["error"]
