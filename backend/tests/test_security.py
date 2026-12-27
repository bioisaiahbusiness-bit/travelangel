import os
import subprocess
import sys
import tempfile
from pathlib import Path

_tmp = tempfile.mkdtemp()
os.environ.setdefault("DATABASE_URL", f"sqlite:///{_tmp}/test.db")

from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402

BACKEND = Path(__file__).resolve().parent.parent


def test_security_headers():
    with TestClient(app) as c:
        h = c.get("/api/health").headers
    assert h["x-frame-options"] == "DENY"
    assert "frame-ancestors 'none'" in h["content-security-policy"]
    assert h["x-content-type-options"] == "nosniff"
    assert h["cache-control"] == "no-store"


def test_rate_limit(monkeypatch):
    monkeypatch.setenv("RATE_LIMIT_PER_MINUTE", "5")
    with TestClient(app) as c:
        codes = [c.get("/api/health").status_code for _ in range(6)]
    assert codes == [200] * 5 + [429]


def test_cors_only_allows_configured_origins():
    with TestClient(app) as c:
        ok = c.get("/api/health", headers={"Origin": "http://localhost:5173"})
        bad = c.get("/api/health", headers={"Origin": "https://evil.example"})
    assert ok.headers.get("access-control-allow-origin") == "http://localhost:5173"
    assert "access-control-allow-origin" not in bad.headers


def test_production_turns_off_docs_and_reads_origins():
    code = (
        "from fastapi.testclient import TestClient\n"
        "from app.main import app\n"
        "c = TestClient(app)\n"
        "assert 'swagger' not in c.get('/docs').text.lower()\n"
        "assert 'openapi' not in c.get('/openapi.json').text.lower()\n"
        "r = c.get('/api/health', headers={'Origin': 'https://travelangel.example'})\n"
        "assert r.headers['access-control-allow-origin'] == 'https://travelangel.example'\n"
        "assert 'strict-transport-security' in r.headers\n"
    )
    env = dict(os.environ, APP_ENV="production", ALLOWED_ORIGINS="https://travelangel.example",
               DATABASE_URL=f"sqlite:///{_tmp}/prod.db")
    subprocess.run([sys.executable, "-c", code], cwd=BACKEND, env=env, check=True)


def test_airport_suggestions_are_cached(monkeypatch):
    from app import flights
    calls = []

    def fake(q, limit=8):
        calls.append(q)
        return [{"code": "LIS", "city": "Lisbon", "name": "Lisbon Airport", "country": "PT"}]

    monkeypatch.setenv("DUFFEL_API_KEY", "duffel_test_fake")
    monkeypatch.setattr(flights, "suggest_airports", fake)
    with TestClient(app) as c:
        a = c.get("/api/airports/search", params={"q": "Lisbon"}).json()
        b = c.get("/api/airports/search", params={"q": " lisbon "}).json()
    assert a == b and a["source"] == "duffel"
    assert len(calls) == 1
