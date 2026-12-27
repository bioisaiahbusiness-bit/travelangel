"""Travel Angel API.

Start it with:  uvicorn app.main:app --reload
Then open http://localhost:8000/docs to try every endpoint in the browser.
"""
from contextlib import asynccontextmanager
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Optional

from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from . import airports, alerts, flights, sample_data, security, usage
from .db import Base, engine, get_db
from .models import FlightCache, Profile

PROFILE_ID = 1  # Single local traveler until sign-in exists.
MAX_PROFILE_BYTES = 200_000


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)  # Creates the tables the first time.
    yield


# With APP_ENV=production in backend/.env, the /docs test pages are turned off.
_docs = not security.is_production()
app = FastAPI(
    title="Travel Angel API", version="0.1.0", lifespan=lifespan,
    docs_url="/docs" if _docs else None, redoc_url="/redoc" if _docs else None,
    openapi_url="/openapi.json" if _docs else None,
)

# Only the web addresses in ALLOWED_ORIGINS (backend/.env) may call the API from a browser.
app.add_middleware(
    CORSMiddleware,
    allow_origins=security.allowed_origins(),
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Content-Type"],
)
app.middleware("http")(security.protect)  # Rate limit + security headers.


class ProfileIn(BaseModel):
    data: dict


def _get_or_create(db: Session) -> Profile:
    profile = db.get(Profile, PROFILE_ID)
    if profile is None:
        profile = Profile(id=PROFILE_ID, plan="free", data={})
        db.add(profile)
        db.commit()
        db.refresh(profile)
    return profile


def _out(profile: Profile) -> dict:
    return {
        "plan": profile.plan,
        "data": profile.data or {},
        "updatedAt": profile.updated_at.isoformat() if profile.updated_at else None,
    }


@app.get("/api/health")
def health():
    return {"ok": True}


@app.get("/api/reference")
def reference():
    """Sample destinations, holidays, activities, phrases and plans."""
    return sample_data.reference()


@app.get("/api/profile")
def get_profile(db: Session = Depends(get_db)):
    return _out(_get_or_create(db))


@app.put("/api/profile")
def save_profile(body: ProfileIn, db: Session = Depends(get_db)):
    if len(JSONResponse(body.data).body) > MAX_PROFILE_BYTES:
        raise HTTPException(status_code=413, detail="Profile is too large.")
    profile = _get_or_create(db)
    profile.data = body.data
    db.commit()
    db.refresh(profile)
    return _out(profile)


@app.get("/api/profile/export")
def export_profile(db: Session = Depends(get_db)):
    """Everything saved about you, as a downloadable file."""
    return JSONResponse(
        _out(_get_or_create(db)),
        headers={"Content-Disposition": 'attachment; filename="travel-angel-data.json"'},
    )


@app.delete("/api/profile")
def delete_profile(db: Session = Depends(get_db)):
    profile = db.get(Profile, PROFILE_ID)
    if profile is not None:
        db.delete(profile)
    db.commit()  # Today's search count is kept, so deleting can't reset the free limit.
    return {"deleted": True}


class FlightSearchIn(BaseModel):
    origin: str
    destination: str
    depart_date: str
    return_date: Optional[str] = None
    adults: int = 1


def _searches_left(db: Session, plan: str, address: str) -> Optional[int]:
    """Free: a few live searches a day, per traveler and per network address. Plus: unlimited."""
    if plan == "plus":
        return None
    day = flights.today_utc()
    used = max(usage.used(db, usage.who_profile(PROFILE_ID), day),
               usage.used(db, usage.who_address(address), day))
    return max(flights.free_daily_limit() - used, 0)


def _reserve_search(db: Session, plan: str, address: str) -> bool:
    """Count one live search, in one database step each. False if the free limit is reached."""
    day, limit = flights.today_utc(), (None if plan == "plus" else flights.free_daily_limit())
    if not usage.reserve(db, usage.who_profile(PROFILE_ID), day, limit):
        return False
    if plan != "plus" and not usage.reserve(db, usage.who_address(address), day, limit):
        usage.refund(db, usage.who_profile(PROFILE_ID), day)
        return False
    return True


def _refund_search(db: Session, plan: str, address: str):
    day = flights.today_utc()
    usage.refund(db, usage.who_profile(PROFILE_ID), day)
    if plan != "plus":
        usage.refund(db, usage.who_address(address), day)


@app.get("/api/flights/status")
def flight_status(request: Request, db: Session = Depends(get_db)):
    """Whether a Duffel key is set, and how many live searches are left today."""
    profile = _get_or_create(db)
    key = flights.api_key()
    return {
        "hasKey": bool(key),
        "testMode": key.startswith("duffel_test_"),
        "plan": profile.plan,
        "freeDailyLimit": flights.free_daily_limit(),
        "searchesLeft": _searches_left(db, profile.plan, security.client_address(request)),
    }


@app.post("/api/flights/search")
def flight_search(body: FlightSearchIn, request: Request, db: Session = Depends(get_db)):
    address = security.client_address(request)
    origin, dest = body.origin.strip().upper(), body.destination.strip().upper()
    ret = body.return_date or None
    problem = flights.validate(origin, dest, body.depart_date, ret, body.adults)
    if problem:
        raise HTTPException(status_code=400, detail=problem)
    profile = _get_or_create(db)
    key = flights.cache_key(origin, dest, body.depart_date, ret, body.adults)

    # No Duffel key yet: made-up flights, clearly labeled.
    if not flights.api_key():
        base = airports.estimate_fare(origin, dest)
        return {
            "mode": "sample",
            "message": "These are made-up sample flights. Flight search needs a Duffel key to show real ones (see the README).",
            "offers": flights.sample_offers(origin, dest, body.depart_date, ret, body.adults, base),
            "cached": False,
            "searchesLeft": _searches_left(db, profile.plan, address),
        }

    mode = "test" if flights.api_key().startswith("duffel_test_") else "live"

    # Reuse a recent identical search. This doesn't count toward the daily limit.
    cached = db.get(FlightCache, key)
    if cached is not None:
        created = cached.created_at if cached.created_at.tzinfo else cached.created_at.replace(tzinfo=timezone.utc)
        if datetime.now(timezone.utc) - created < timedelta(hours=flights.cache_hours()):
            return {"mode": mode, "message": "", "offers": cached.result["offers"], "cached": True,
                    "searchesLeft": _searches_left(db, profile.plan, address)}

    if not _reserve_search(db, profile.plan, address):
        raise HTTPException(
            status_code=429,
            detail=f"You've used your {flights.free_daily_limit()} free flight searches for today. "
                   "Searches you've already done still work. Angel Plus will have unlimited searches.",
        )

    try:
        offers = flights.search_duffel(origin, dest, body.depart_date, ret, body.adults)
    except flights.DuffelError as exc:
        _refund_search(db, profile.plan, address)  # A failed search doesn't use one up.
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    if cached is None:
        db.add(FlightCache(key=key, result={"offers": offers}))
    else:
        cached.result = {"offers": offers}
        cached.created_at = datetime.now(timezone.utc)
    try:
        db.commit()
    except IntegrityError:  # The same search finished at the same moment; keep theirs.
        db.rollback()
    return {"mode": mode, "message": "", "offers": offers, "cached": False,
            "searchesLeft": _searches_left(db, profile.plan, address)}


@app.get("/api/airports/search")
def airport_search(q: str = ""):
    """Find airports by city, name or code. Uses Duffel when a key is set, else the bundled list."""
    q = q.strip()[:60]
    if len(q) < 2:
        return {"source": "none", "airports": []}
    if flights.api_key():
        try:
            return {"source": "duffel", "airports": flights.cached_suggest_airports(q)}
        except flights.DuffelError:
            pass  # Fall back to the bundled list.
    return {"source": "bundled", "airports": airports.search(q)}


@app.get("/api/trip/alerts")
def trip_alerts(origin: str, destination: str, depart_date: str, return_date: Optional[str] = None,
                outbound_flight: Optional[str] = None, return_flight: Optional[str] = None):
    """Disruptions for the traveler's trip. Sample alerts for now."""
    clean = lambda f: f.strip().upper()[:10] if f and f.strip() else None  # noqa: E731
    trip = alerts.Trip(origin.upper(), destination.upper(), depart_date, return_date,
                       clean(outbound_flight), clean(return_flight))
    p = alerts.provider()
    return {"source": p.name, "alerts": p.get_alerts(trip)}


# If the frontend has been built (npm run build), serve it from here too,
# so the whole app can run from one address: http://localhost:8000
DIST = Path(__file__).resolve().parent.parent.parent / "frontend" / "dist"
if DIST.is_dir():
    app.mount("/assets", StaticFiles(directory=DIST / "assets"), name="assets")
    app.mount("/art", StaticFiles(directory=DIST / "art"), name="art")

    @app.get("/{path:path}", include_in_schema=False)
    def spa(path: str):
        if path.startswith("api/"):
            raise HTTPException(status_code=404)
        return FileResponse(DIST / "index.html")
