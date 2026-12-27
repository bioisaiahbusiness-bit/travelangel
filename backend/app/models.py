from datetime import datetime, timezone

from sqlalchemy import JSON, DateTime, Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from .db import Base


def _now():
    return datetime.now(timezone.utc)


class Profile(Base):
    """One traveler's saved choices: settings, budget, checklists and so on.

    This first version has a single local profile (id 1) and no sign-in.
    """

    __tablename__ = "profiles"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    plan: Mapped[str] = mapped_column(String(20), default="free")  # "free" or "plus"
    data: Mapped[dict] = mapped_column(JSON, default=dict)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_now, onupdate=_now)


class FlightCache(Base):
    """Saved flight search results, so the same search doesn't call Duffel twice."""

    __tablename__ = "flight_cache"

    key: Mapped[str] = mapped_column(String(120), primary_key=True)  # e.g. "EWR|MEX|2027-01-16|2027-01-24|1"
    result: Mapped[dict] = mapped_column(JSON)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_now)


class SearchCount(Base):
    """How many live (non-cached) flight searches someone made on a given day.

    `who` is "profile:1" for a traveler or "ip:1.2.3.4" for a network address.
    Not removed by "Delete my data", so deleting can't reset the free limit.
    """

    __tablename__ = "search_counts"

    who: Mapped[str] = mapped_column(String(80), primary_key=True)
    day: Mapped[str] = mapped_column(String(10), primary_key=True)  # "2027-01-16" (UTC)
    count: Mapped[int] = mapped_column(Integer, default=0)
