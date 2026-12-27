"""Counting live flight searches, per traveler and per network address.

Each search is counted in a single database step ("add one, but only if under the
limit"), so two searches sent at the same moment can't both slip past the limit.
Counts are kept even when someone deletes their data, so that can't reset the limit.
"""
from typing import Optional

from sqlalchemy import update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from .models import SearchCount


def who_profile(profile_id: int) -> str:
    return f"profile:{profile_id}"


def who_address(address: str) -> str:
    return f"ip:{address}"[:80]


def used(db: Session, who: str, day: str) -> int:
    row = db.get(SearchCount, (who, day))
    return row.count if row else 0


def reserve(db: Session, who: str, day: str, limit: Optional[int]) -> bool:
    """Count one search for `who` if they're under `limit` (None = no limit). True if counted."""
    for _ in range(3):
        cond = [SearchCount.who == who, SearchCount.day == day]
        if limit is not None:
            cond.append(SearchCount.count < limit)
        result = db.execute(update(SearchCount).where(*cond).values(count=SearchCount.count + 1))
        if result.rowcount == 1:
            db.commit()
            return True
        db.rollback()
        if db.get(SearchCount, (who, day)) is not None:
            return False  # The row exists, so they're at the limit.
        try:
            db.add(SearchCount(who=who, day=day, count=0))
            db.commit()
        except IntegrityError:  # Someone else created it first; just try again.
            db.rollback()
    return False


def refund(db: Session, who: str, day: str):
    """Give a search back (for example when Duffel fails)."""
    db.execute(update(SearchCount)
               .where(SearchCount.who == who, SearchCount.day == day, SearchCount.count > 0)
               .values(count=SearchCount.count - 1))
    db.commit()
