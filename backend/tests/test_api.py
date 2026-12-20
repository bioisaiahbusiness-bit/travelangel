import os
import tempfile

# Use a throwaway database for tests.
_tmp = tempfile.mkdtemp()
os.environ["DATABASE_URL"] = f"sqlite:///{_tmp}/test.db"

from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402


def client():
    return TestClient(app)


def test_health():
    with client() as c:
        assert c.get("/api/health").json() == {"ok": True}


def test_reference_has_prototype_data():
    with client() as c:
        ref = c.get("/api/reference").json()
    assert len(ref["destinations"]) >= 40
    assert len(ref["holidays"]) == 9
    assert set(ref["activities"]) == {"relaxed", "balanced", "active"}
    assert [p["id"] for p in ref["plans"]] == ["free", "plus"]


def test_profile_save_export_delete():
    with client() as c:
        assert c.get("/api/profile").json()["data"] == {}
        saved = c.put("/api/profile", json={"data": {"pto": 15, "budget": 2500}}).json()
        assert saved["data"]["pto"] == 15
        assert saved["plan"] == "free"
        assert c.get("/api/profile").json()["data"]["budget"] == 2500
        exp = c.get("/api/profile/export")
        assert "attachment" in exp.headers["content-disposition"]
        assert exp.json()["data"]["pto"] == 15
        assert c.delete("/api/profile").json() == {"deleted": True}
        assert c.get("/api/profile").json()["data"] == {}
