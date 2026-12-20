"""Travel Angel API.

Start it with:  uvicorn app.main:app --reload
Then open http://localhost:8000/docs to try every endpoint in the browser.
"""
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from sqlalchemy.orm import Session

from . import sample_data
from .db import Base, engine, get_db
from .models import Profile

PROFILE_ID = 1  # Single local traveler until sign-in exists.
MAX_PROFILE_BYTES = 200_000


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)  # Creates the tables the first time.
    yield


app = FastAPI(title="Travel Angel API", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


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
        db.commit()
    return {"deleted": True}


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
