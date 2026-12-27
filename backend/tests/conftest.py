import os
import tempfile

# Use a throwaway database for tests (set before the app is imported).
os.environ.setdefault("DATABASE_URL", f"sqlite:///{tempfile.mkdtemp()}/test.db")

import pytest  # noqa: E402

from app import flights, security  # noqa: E402


@pytest.fixture(autouse=True)
def fresh_limits():
    """Each test starts with no rate-limit history and an empty airport cache."""
    security.reset_rate_limits()
    flights._AIRPORT_CACHE.clear()
    yield
