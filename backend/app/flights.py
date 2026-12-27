"""Flight search through Duffel (https://duffel.com).

The Duffel key stays here on the backend and is never sent to the app.
- Results are cached, so repeating a search reuses them and costs nothing.
- Free travelers get a few live searches a day; Angel Plus is unlimited.
- Without a key, the app gets made-up sample flights, clearly labeled.
"""
import hashlib
import os
import time
from datetime import date, datetime, timedelta, timezone
from typing import Optional

import httpx

from .db import BACKEND_DIR  # noqa: F401  (importing db loads backend/.env)

DUFFEL_URL = "https://api.duffel.com/air/offer_requests"
DUFFEL_PLACES_URL = "https://api.duffel.com/places/suggestions"
DUFFEL_VERSION = "v2"
MAX_OFFERS = 10


def api_key() -> str:
    return os.getenv("DUFFEL_API_KEY", "").strip()


def free_daily_limit() -> int:
    return int(os.getenv("FREE_DAILY_FLIGHT_SEARCHES", "3"))


def cache_hours() -> float:
    return float(os.getenv("FLIGHT_CACHE_HOURS", "6"))


def cache_key(origin, destination, depart, ret, adults) -> str:
    return f"{origin}|{destination}|{depart}|{ret or ''}|{adults}"


def today_utc() -> str:
    return datetime.now(timezone.utc).date().isoformat()


class DuffelError(Exception):
    pass


# Some HTTP client to use; tests swap in a fake Duffel.
def _client() -> httpx.Client:
    return httpx.Client(timeout=40)


def _headers() -> dict:
    return {
        "Authorization": f"Bearer {api_key()}",
        "Duffel-Version": DUFFEL_VERSION,
        "Accept": "application/json",
        "Content-Type": "application/json",
    }


# Airport suggestions rarely change, so each search is remembered for a day.
_AIRPORT_CACHE = {}
AIRPORT_CACHE_SECONDS = 24 * 3600
AIRPORT_CACHE_MAX = 2000


def cached_suggest_airports(query: str) -> list:
    key = " ".join(query.lower().split())
    now = time.monotonic()
    hit = _AIRPORT_CACHE.get(key)
    if hit and now - hit[0] < AIRPORT_CACHE_SECONDS:
        return hit[1]
    result = suggest_airports(query)
    if len(_AIRPORT_CACHE) >= AIRPORT_CACHE_MAX:
        _AIRPORT_CACHE.clear()
    _AIRPORT_CACHE[key] = (now, result)
    return result


def suggest_airports(query: str, limit: int = 8) -> list:
    """Airports matching a city or code, from Duffel's place suggestions."""
    try:
        with _client() as client:
            res = client.get(DUFFEL_PLACES_URL, params={"query": query}, headers=_headers())
    except httpx.HTTPError as exc:
        raise DuffelError("Couldn't reach Duffel.") from exc
    if res.status_code >= 400:
        raise DuffelError("Duffel airport search failed.")
    out, seen = [], set()

    def add(p, city_name=""):
        code = p.get("iata_code")
        if not code or code in seen:
            return
        seen.add(code)
        out.append({
            "code": code,
            "city": p.get("city_name") or city_name or p.get("name", ""),
            "name": p.get("name", ""),
            "country": p.get("iata_country_code", ""),
            "lat": p.get("latitude"),
            "lon": p.get("longitude"),
        })

    for place in res.json().get("data") or []:
        if place.get("type") == "airport":
            add(place)
        else:  # A city: list its airports.
            for ap in place.get("airports") or []:
                add(ap, place.get("name", ""))
    return out[:limit]


def search_duffel(origin, destination, depart, ret, adults) -> list[dict]:
    slices = [{"origin": origin, "destination": destination, "departure_date": depart}]
    if ret:
        slices.append({"origin": destination, "destination": origin, "departure_date": ret})
    body = {
        "data": {
            "slices": slices,
            "passengers": [{"type": "adult"} for _ in range(adults)],
            "cabin_class": "economy",
        }
    }
    headers = _headers()
    try:
        with _client() as client:
            res = client.post(DUFFEL_URL, params={"return_offers": "true"}, json=body, headers=headers)
    except httpx.HTTPError as exc:
        raise DuffelError("Couldn't reach Duffel. Check your internet connection.") from exc
    if res.status_code == 401:
        raise DuffelError("Duffel didn't accept the key. Check DUFFEL_API_KEY in backend/.env.")
    if res.status_code >= 400:
        detail = ""
        try:
            errs = res.json().get("errors") or []
            detail = errs[0].get("message", "") if errs else ""
        except ValueError:
            pass
        raise DuffelError(f"Duffel couldn't search these flights. {detail}".strip())
    offers = (res.json().get("data") or {}).get("offers") or []
    normalized = [_normalize(o) for o in offers]
    normalized.sort(key=lambda o: o["price"])
    return normalized[:MAX_OFFERS]


def _iso_duration_label(value: Optional[str]) -> str:
    """Turns Duffel's "PT5H30M" (or "P1DT2H") into "5h 30m"."""
    if not value:
        return ""
    days = hours = minutes = 0
    num = ""
    for ch in value:
        if ch.isdigit():
            num += ch
        elif ch in "DHM" and num:
            if ch == "D":
                days = int(num)
            elif ch == "H":
                hours = int(num)
            else:
                minutes = int(num)
            num = ""
        else:
            num = ""
    hours += days * 24
    return f"{hours}h {minutes:02d}m" if hours else f"{minutes}m"


def _slice(s: dict) -> dict:
    segs = s.get("segments") or []
    first, last = (segs[0], segs[-1]) if segs else ({}, {})
    return {
        "from": (s.get("origin") or {}).get("iata_code", ""),
        "to": (s.get("destination") or {}).get("iata_code", ""),
        "departAt": first.get("departing_at", ""),
        "arriveAt": last.get("arriving_at", ""),
        "stops": max(len(segs) - 1, 0),
        "duration": _iso_duration_label(s.get("duration")),
    }


def _normalize(o: dict) -> dict:
    return {
        "id": o.get("id", ""),
        "airline": (o.get("owner") or {}).get("name", "Airline"),
        "price": float(o.get("total_amount") or 0),
        "currency": o.get("total_currency", "USD"),
        "slices": [_slice(s) for s in (o.get("slices") or [])],
    }


def sample_offers(origin, destination, depart, ret, adults, base_price) -> list[dict]:
    """Made-up flights so the app works before a Duffel key is added."""
    seed = int(hashlib.sha256(cache_key(origin, destination, depart, ret, adults).encode()).hexdigest(), 16)
    airlines = ["Sample Air", "Plushie Airways", "Cloud Nine Air"]
    offers = []
    for i, (dep_h, length_h, stops, factor) in enumerate([(7, 5, 0, 1.0), (11, 7, 1, 0.85), (16, 6, 0, 1.15)]):
        price = round(base_price * factor * adults + (seed >> (i * 8)) % 40)
        slices = []
        for (a, b, day) in [(origin, destination, depart)] + ([(destination, origin, ret)] if ret else []):
            dep = datetime.fromisoformat(day) + timedelta(hours=dep_h)
            slices.append({
                "from": a, "to": b,
                "departAt": dep.isoformat(), "arriveAt": (dep + timedelta(hours=length_h)).isoformat(),
                "stops": stops, "duration": f"{length_h}h 00m",
            })
        offers.append({"id": f"sample_{i}", "airline": airlines[i], "price": float(price), "currency": "USD", "slices": slices})
    return sorted(offers, key=lambda o: o["price"])


def validate(origin: str, destination: str, depart: str, ret: Optional[str], adults: int) -> Optional[str]:
    """Returns a plain-English problem, or None if the search looks fine."""
    for code in (origin, destination):
        if len(code) != 3 or not code.isalpha():
            return "Airport codes must be 3 letters, like EWR."
    if origin == destination:
        return "Pick a destination different from your home airport."
    try:
        d1 = date.fromisoformat(depart)
        d2 = date.fromisoformat(ret) if ret else None
    except ValueError:
        return "Dates must look like 2027-01-16."
    if d1 < datetime.now(timezone.utc).date():
        return "The departure date is in the past."
    if d2 and d2 < d1:
        return "The return date is before the departure date."
    if d1 > datetime.now(timezone.utc).date() + timedelta(days=330):
        return "Airlines only sell flights about 11 months ahead. Pick a sooner date."
    if not 1 <= adults <= 6:
        return "Search for 1 to 6 travelers."
    return None
