import os
import tempfile

os.environ.setdefault("DATABASE_URL", f"sqlite:///{tempfile.mkdtemp()}/test.db")

import httpx  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app import airports, flights  # noqa: E402
from app.main import app  # noqa: E402


def test_bundled_airport_search(monkeypatch):
    monkeypatch.setenv("DUFFEL_API_KEY", "")
    with TestClient(app) as c:
        res = c.get("/api/airports/search", params={"q": "new york"}).json()
        assert res["source"] == "bundled"
        assert {a["code"] for a in res["airports"]} == {"JFK", "LGA"}
        assert c.get("/api/airports/search", params={"q": "ewr"}).json()["airports"][0]["code"] == "EWR"
        assert c.get("/api/airports/search", params={"q": "x"}).json()["airports"] == []


def test_duffel_airport_search_and_fallback(monkeypatch):
    monkeypatch.setenv("DUFFEL_API_KEY", "duffel_test_fake")
    payload = {"data": [
        {"type": "city", "name": "London", "iata_country_code": "GB", "airports": [
            {"type": "airport", "iata_code": "LHR", "name": "Heathrow", "city_name": "London",
             "iata_country_code": "GB", "latitude": 51.47, "longitude": -0.45},
            {"type": "airport", "iata_code": "LCY", "name": "London City", "iata_country_code": "GB",
             "latitude": 51.5, "longitude": 0.05},
        ]},
        {"type": "airport", "iata_code": "LHR", "name": "Heathrow", "city_name": "London", "iata_country_code": "GB"},
    ]}
    seen = []

    def handler(req):
        seen.append(req)
        return httpx.Response(200, json=payload)

    monkeypatch.setattr(flights, "_client", lambda: httpx.Client(transport=httpx.MockTransport(handler)))
    with TestClient(app) as c:
        res = c.get("/api/airports/search", params={"q": "london"}).json()
    assert res["source"] == "duffel"
    assert [a["code"] for a in res["airports"]] == ["LHR", "LCY"]
    assert res["airports"][1]["city"] == "London"
    assert seen[0].url.params["query"] == "london"

    flights._AIRPORT_CACHE.clear()  # Forget the saved answer so Duffel is asked again.
    monkeypatch.setattr(flights, "_client", lambda: httpx.Client(transport=httpx.MockTransport(lambda r: httpx.Response(500))))
    with TestClient(app) as c:
        assert c.get("/api/airports/search", params={"q": "london"}).json()["source"] == "bundled"


def test_sample_alerts():
    with TestClient(app) as c:
        q = {"origin": "ewr", "destination": "MEX", "depart_date": "2027-01-16", "return_date": "2027-01-24"}
        a = c.get("/api/trip/alerts", params=q).json()
        b = c.get("/api/trip/alerts", params=q).json()
    assert a["source"] == "sample"
    alert = a["alerts"][0]
    assert alert["sample"] is True and "MEX" in alert["message"] and "EWR" in alert["message"]
    assert alert["id"] == b["alerts"][0]["id"]  # Same trip, same id (so dismissing sticks).


def test_every_destination_has_coordinates_and_fare():
    with TestClient(app) as c:
        ref = c.get("/api/reference").json()
    regions = {d["region"] for d in ref["destinations"]}
    assert regions == {"domestic", "international"}
    for d in ref["destinations"]:
        assert d["lat"] is not None and airports.estimate_fare("EWR", d["airport"]) > 100


def test_alerts_mention_booked_flight_number():
    with TestClient(app) as c:
        q = {"origin": "EWR", "destination": "LIS", "depart_date": "2027-03-01", "return_date": "2027-03-08",
             "outbound_flight": "tp 202", "return_flight": "tp 201"}
        alert = c.get("/api/trip/alerts", params=q).json()["alerts"][0]
        plain = c.get("/api/trip/alerts", params={k: v for k, v in q.items() if "flight" not in k}).json()["alerts"][0]
    assert "TP 201 from LIS to EWR" in alert["message"]
    assert alert["id"] != plain["id"]
