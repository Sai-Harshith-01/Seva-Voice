from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_telugu_multiturn_context_flow():
    # Turn 1: General schemes request
    r1 = client.post(
        "/api/conversation/message",
        json={"message": "నాకు ప్రభుత్వ పథకాలు కావాలి.", "language": "te"},
    )
    assert r1.status_code == 200
    d1 = r1.json()
    sid = d1["session_id"]
    assert d1["detected_intent"] == "find_government_schemes"
    assert "రాష్ట్ర" in d1["response_message"]

    # Turn 2: State
    r2 = client.post(
        "/api/conversation/message",
        json={"session_id": sid, "message": "ఆంధ్రప్రదేశ్.", "language": "te"},
    )
    assert r2.status_code == 200
    d2 = r2.json()
    assert d2["context"]["state"] == "Andhra Pradesh"
    assert "జిల్లా" in d2["response_message"]

    # Turn 3: District
    r3 = client.post(
        "/api/conversation/message",
        json={"session_id": sid, "message": "అనంతపురం.", "language": "te"},
    )
    assert r3.status_code == 200
    d3 = r3.json()
    assert d3["context"]["district"] == "Anantapur"
    assert "రైతు" in d3["response_message"]

    # Turn 4: Occupation
    r4 = client.post(
        "/api/conversation/message",
        json={"session_id": sid, "message": "నేను రైతును.", "language": "te"},
    )
    assert r4.status_code == 200
    d4 = r4.json()
    assert d4["context"]["occupation"] == "farmer"
    assert len(d4["matched_schemes"]) >= 1
    assert any(s["scheme_id"] == "pm-kisan" for s in d4["matched_schemes"])


def test_hindi_and_english_intents():
    hi = client.post(
        "/api/conversation/message",
        json={"message": "मुझे स्वास्थ्य बीमा योजना के बारे में बताएं", "language": "hi"},
    )
    assert hi.status_code == 200
    assert hi.json()["detected_intent"] == "healthcare_schemes"
    assert hi.json()["language"] == "hi"

    en_edu = client.post(
        "/api/conversation/message",
        json={"message": "I am a student looking for education scholarships", "language": "en"},
    )
    assert en_edu.status_code == 200
    assert en_edu.json()["detected_intent"] == "education_schemes"
    assert any(s["category"] == "education" for s in en_edu.json()["matched_schemes"])


def test_ambiguous_query_returns_clarification():
    res = client.post(
        "/api/conversation/message",
        json={"message": "hello", "language": "en"},
    )
    assert res.status_code == 200
    data = res.json()
    assert data["is_clarification"] is True
    assert "clarify" in data["response_message"].lower()


def test_profile_correction_and_session_reset():
    r1 = client.post(
        "/api/conversation/message",
        json={"message": "I am a farmer in Guntur", "language": "en"},
    )
    sid = r1.json()["session_id"]
    assert r1.json()["context"]["occupation"] == "farmer"
    assert r1.json()["context"]["district"] == "Guntur"

    # Correction
    r2 = client.post(
        "/api/conversation/message",
        json={
            "session_id": sid,
            "message": "Actually I am a student, not a farmer, and my district is Kurnool",
            "language": "en",
        },
    )
    assert r2.status_code == 200
    assert r2.json()["context"]["occupation"] == "student"
    assert r2.json()["context"]["district"] == "Kurnool"

    # Reset session
    reset_res = client.post("/api/conversation/reset", json={"session_id": sid})
    assert reset_res.status_code == 200
    assert reset_res.json()["status"] == "reset"

    r3 = client.post(
        "/api/conversation/message",
        json={"session_id": sid, "message": "hello", "language": "en"},
    )
    assert r3.json()["context"]["occupation"] is None
    assert r3.json()["context"]["district"] is None


def test_scheme_comparison():
    res = client.post(
        "/api/conversation/message",
        json={
            "message": "Compare PM-KISAN and PM Fasal Bima Yojana",
            "language": "en",
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert data["detected_intent"] == "compare_schemes"
    assert data["scheme_comparison"] is not None
    assert len(data["scheme_comparison"]["schemes"]) == 2


def test_scheme_details_and_unverified_source_handling():
    res = client.post(
        "/api/conversation/message",
        json={"message": "Tell me about Rythu Bharosa", "language": "en"},
    )
    assert res.status_code == 200
    data = res.json()
    assert data["detected_intent"] == "scheme_details"
    assert data["scheme_detail"] is not None
    assert data["scheme_detail"]["source_verified"] is False
    assert "demonstration" in data["scheme_detail"]["verification_note"].lower()


def test_sensitive_number_privacy_guard():
    res = client.post(
        "/api/conversation/message",
        json={"message": "My Aadhaar is 123456789012", "language": "en"},
    )
    assert res.status_code == 200
    assert "do not share aadhaar" in res.json()["response_message"].lower()


def test_conversation_invalid_empty_message():
    res = client.post("/api/conversation/message", json={"message": ""})
    assert res.status_code == 422
