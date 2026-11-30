from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_list_schemes():
    response = client.get("/api/schemes")
    assert response.status_code == 200
    data = response.json()
    assert data["total"] >= 12
    assert len(data["schemes"]) >= 12


def test_get_scheme_detail():
    response = client.get("/api/schemes/pm-kisan")
    assert response.status_code == 200
    data = response.json()
    assert data["scheme_id"] == "pm-kisan"
    assert data["source_verified"] is True


def test_get_scheme_invalid_id():
    response = client.get("/api/schemes/non-existent-scheme-xyz")
    assert response.status_code == 404


def test_search_by_keyword():
    response = client.get("/api/schemes/search", params={"q": "ayushman"})
    assert response.status_code == 200
    data = response.json()
    assert data["total"] >= 1
    assert any(s["scheme_id"] == "ayushman-bharat-pmjay" for s in data["schemes"])


def test_search_by_state():
    response = client.get("/api/schemes/search", params={"state": "Andhra Pradesh"})
    assert response.status_code == 200
    data = response.json()
    assert data["total"] >= 1
    for scheme in data["schemes"]:
        states = [s.lower() for s in scheme["applicable_states"]]
        assert "all india" in states or "andhra pradesh" in states


def test_search_by_category():
    response = client.get("/api/schemes/search", params={"category": "agriculture"})
    assert response.status_code == 200
    data = response.json()
    assert data["total"] >= 3
    assert all(s["category"] == "agriculture" for s in data["schemes"])


def test_search_pagination():
    response = client.get("/api/schemes/search", params={"page": 1, "limit": 3})
    assert response.status_code == 200
    data = response.json()
    assert data["page"] == 1
    assert data["limit"] == 3
    assert len(data["schemes"]) <= 3
