import json
import os
import tempfile
from datetime import date, timedelta

_tmp = tempfile.mkdtemp()
os.environ.setdefault("DATABASE_URL", f"sqlite:///{_tmp}/test.db")

import httpx  # noqa: E402
import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app import flights  # noqa: E402
from app.db import SessionLocal  # noqa: E402
from app.main import app  # noqa: E402
from app.models import FlightCache, Profile, SearchCount  # noqa: E402

DEPART = (date.today() + timedelta(days=30)).isoformat()
RETURN = (date.today() + timedelta(days=38)).isoformat()

FAKE_OFFER = {
    "id": "off_123",
    "total_amount": "412.50",
    "total_currency": "USD",
    "owner": {"name": "Duffel Airways", "iata_code": "ZZ"},
    "slices": [
        {
            "origin": {"iata_code": "EWR"}, "destination": {"iata_code": "MEX"}, "duration": "PT5H30M",
            "segments": [{"departing_at": f"{DEPART}T08:00:00", "arriving_at": f"{DEPART}T13:30:00"}],
        },
        {
            "origin": {"iata_code": "MEX"}, "destination": {"iata_code": "EWR"}, "duration": "P1DT2H",
            "segments": [
                {"departing_at": f"{RETURN}T09:00:00", "arriving_at": f"{RETURN}T12:00:00"},
                {"departing_at": f"{RETURN}T14:00:00", "arriving_at": f"{RETURN}T19:00:00"},
            ],
        },
    ],
}


@pytest.fixture()
def fake_duffel(monkeypatch):
    """Replaces Duffel with a fake that records each request."""
    calls = []

    def handler(request: httpx.Request):
        calls.append(request)
        return httpx.Response(200, json={"data": {"offers": [FAKE_OFFER]}})

    monkeypatch.setattr(flights, "_client", lambda: httpx.Client(transport=httpx.MockTransport(handler)))
    monkeypatch.setenv("DUFFEL_API_KEY", "duffel_test_fake")
    monkeypatch.setenv("FREE_DAILY_FLIGHT_SEARCHES", "2")
    return calls


@pytest.fixture(autouse=True)
def clean_db():
    with TestClient(app):
        pass
    db = SessionLocal()
    db.query(FlightCache).delete()
    db.query(SearchCount).delete()
    db.query(Profile).delete()
    db.commit()
    db.close()
    yield


def search(c, dest="MEX", **extra):
    body = {"origin": "EWR", "destination": dest, "depart_date": DEPART, "return_date": RETURN, "adults": 1}
    body.update(extra)
    return c.post("/api/flights/search", json=body)


def test_without_key_returns_labeled_sample_flights(monkeypatch):
    monkeypatch.setenv("DUFFEL_API_KEY", "")
    with TestClient(app) as c:
        assert c.get("/api/flights/status").json()["hasKey"] is False
        res = search(c).json()
    assert res["mode"] == "sample"
    assert "Duffel key" in res["message"]
    assert len(res["offers"]) == 3
    assert all(len(o["slices"]) == 2 for o in res["offers"])


def test_live_search_sends_key_and_normalizes(fake_duffel):
    with TestClient(app) as c:
        res = search(c).json()
    assert res["mode"] == "test" and res["cached"] is False
    req = fake_duffel[0]
    assert req.headers["authorization"] == "Bearer duffel_test_fake"
    assert req.headers["duffel-version"] == "v2"
    sent = json.loads(req.content)["data"]
    assert [s["origin"] for s in sent["slices"]] == ["EWR", "MEX"]
    offer = res["offers"][0]
    assert offer["airline"] == "Duffel Airways" and offer["price"] == 412.5
    assert offer["slices"][0]["duration"] == "5h 30m"
    assert offer["slices"][1]["stops"] == 1 and offer["slices"][1]["duration"] == "26h 00m"
    # The key is never sent to the app.
    assert "duffel_test_fake" not in json.dumps(res)


def test_repeat_search_uses_cache_and_does_not_count(fake_duffel):
    with TestClient(app) as c:
        first = search(c).json()
        second = search(c).json()
    assert len(fake_duffel) == 1
    assert second["cached"] is True
    assert first["searchesLeft"] == 1 and second["searchesLeft"] == 1


def test_free_daily_cap(fake_duffel):
    with TestClient(app) as c:
        assert search(c, dest="MEX").status_code == 200
        assert search(c, dest="LIS").status_code == 200
        blocked = search(c, dest="SJO")
        assert blocked.status_code == 429
        assert "free flight searches" in blocked.json()["detail"]
        assert search(c, dest="MEX").status_code == 200  # Cached searches still work.
    assert len(fake_duffel) == 2


def test_plus_is_unlimited(fake_duffel):
    with TestClient(app) as c:
        c.get("/api/profile")
        db = SessionLocal()
        db.get(Profile, 1).plan = "plus"
        db.commit()
        db.close()
        for dest in ["MEX", "LIS", "SJO", "MIA"]:
            res = search(c, dest=dest)
            assert res.status_code == 200 and res.json()["searchesLeft"] is None


def test_bad_input_and_duffel_errors(fake_duffel, monkeypatch):
    with TestClient(app) as c:
        assert search(c, dest="EWR").status_code == 400
        assert search(c, depart_date="2020-01-01").status_code == 400
        monkeypatch.setattr(flights, "_client", lambda: httpx.Client(transport=httpx.MockTransport(lambda r: httpx.Response(401, json={}))))
        res = search(c, dest="LIS")
        assert res.status_code == 502 and "key" in res.json()["detail"]


def test_deleting_data_does_not_reset_the_free_limit(fake_duffel):
    with TestClient(app) as c:
        search(c, dest="MEX")
        search(c, dest="LIS")
        assert c.delete("/api/profile").json() == {"deleted": True}
        assert c.get("/api/flights/status").json()["searchesLeft"] == 0
        assert search(c, dest="SJO").status_code == 429


def test_limit_also_counts_per_network_address(fake_duffel):
    from app import usage
    with TestClient(app) as c:
        # Another traveler on the same network already used today's searches.
        db = SessionLocal()
        db.add(SearchCount(who=usage.who_address("testclient"), day=flights.today_utc(), count=2))
        db.commit()
        db.close()
        assert c.get("/api/flights/status").json()["searchesLeft"] == 0
        assert search(c, dest="MEX").status_code == 429
    assert len(fake_duffel) == 0


def test_count_is_one_database_step_and_failed_searches_are_refunded(fake_duffel, monkeypatch):
    from app import usage
    db = SessionLocal()
    day = flights.today_utc()
    assert [usage.reserve(db, "profile:9", day, 2) for _ in range(3)] == [True, True, False]
    usage.refund(db, "profile:9", day)
    assert usage.used(db, "profile:9", day) == 1
    db.close()
    with TestClient(app) as c:
        monkeypatch.setattr(flights, "_client", lambda: httpx.Client(transport=httpx.MockTransport(lambda r: httpx.Response(500, json={}))))
        assert search(c, dest="LIS").status_code == 502
        assert c.get("/api/flights/status").json()["searchesLeft"] == 2
