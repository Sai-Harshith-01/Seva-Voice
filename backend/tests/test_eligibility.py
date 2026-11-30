from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_profile_validation_and_normalization():
    response = client.post(
        "/api/profile",
        json={
            "occupation": "Rythu",
            "state": "ap",
            "district": "anantapur",
            "age_group": "adult",
            "farmer_category": "Small",
            "income_range": "low",
        },
    )
    assert response.status_code == 200
    data = response.json()
    assert data["occupation"] == "farmer"
    assert data["state"] == "Andhra Pradesh"
    assert data["district"] == "Anantapur"


def test_profile_rejects_aadhaar_number():
    response = client.post(
        "/api/profile",
        json={
            "occupation": "farmer",
            "state": "Andhra Pradesh",
            "district": "Guntur",
            "age_group": "adult",
            "additional_information": "My number is 123456789012",
        },
    )
    assert response.status_code == 422


def test_profile_rejects_extra_sensitive_fields():
    response = client.post(
        "/api/profile",
        json={
            "occupation": "farmer",
            "state": "Andhra Pradesh",
            "district": "Guntur",
            "age_group": "adult",
            "aadhaar_number": "123456789012",
        },
    )
    assert response.status_code == 422


def test_eligibility_matching_farmer_complete():
    response = client.post(
        "/api/eligibility/check",
        json={
            "profile": {
                "occupation": "farmer",
                "state": "Andhra Pradesh",
                "district": "Anantapur",
                "age_group": "adult",
                "farmer_category": "small_and_marginal",
                "income_range": "low",
            }
        },
    )
    assert response.status_code == 200
    data = response.json()
    assert data["overall_status"] == "potentially_eligible"
    assert len(data["matched_schemes"]) >= 1
    first = data["matched_schemes"][0]
    assert "reason" in first and first["reason"]
    assert len(first["required_documents"]) >= 1


def test_eligibility_missing_information():
    response = client.post(
        "/api/eligibility/check",
        json={
            "profile": {
                "occupation": "farmer",
                "state": "Andhra Pradesh",
                "district": "Kurnool",
                "age_group": "adult",
            }
        },
    )
    assert response.status_code == 200
    data = response.json()
    pm_kisan = next(
        s for s in data["matched_schemes"] if s["scheme_id"] == "pm-kisan"
    )
    assert pm_kisan["status"] == "more_information_required"
    assert "farmer_category" in pm_kisan["missing_information"]
