from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_multilingual_telugu_qa_sequence():
    r1 = client.post(
        "/api/conversation/message",
        json={"message": "నాకు ప్రభుత్వ పథకాలు కావాలి.", "language": "te"},
    )
    assert r1.status_code == 200
    sid = r1.json()["session_id"]
    assert r1.json()["language"] == "te"

    r2 = client.post(
        "/api/conversation/message",
        json={"session_id": sid, "message": "నేను అనంతపురం జిల్లాకు చెందిన రైతును.", "language": "te"},
    )
    assert r2.status_code == 200
    d2 = r2.json()
    assert d2["context"]["district"] == "Anantapur"
    assert d2["context"]["occupation"] == "farmer"
    assert d2["language"] == "te"

    r3 = client.post(
        "/api/conversation/message",
        json={"session_id": sid, "message": "నాకు ఏ పథకాలు అందుబాటులో ఉన్నాయి?", "language": "te"},
    )
    assert r3.status_code == 200
    assert len(r3.json()["matched_schemes"]) >= 1

    r4 = client.post(
        "/api/conversation/message",
        json={"session_id": sid, "message": "ఈ పథకానికి కావాల్సిన పత్రాలు ఏమిటి?", "language": "te"},
    )
    assert r4.status_code == 200
    assert r4.json()["detected_intent"] == "required_documents"
    assert r4.json()["language"] == "te"


def test_multilingual_hindi_qa_sequence():
    r1 = client.post(
        "/api/conversation/message",
        json={"message": "मुझे सरकारी योजनाओं के बारे में जानकारी चाहिए।", "language": "hi"},
    )
    assert r1.status_code == 200
    sid = r1.json()["session_id"]

    r2 = client.post(
        "/api/conversation/message",
        json={"session_id": sid, "message": "मैं किसान हूँ और आंध्र प्रदेश से हूँ।", "language": "hi"},
    )
    assert r2.status_code == 200
    assert r2.json()["context"]["occupation"] == "farmer"
    assert r2.json()["context"]["state"] == "Andhra Pradesh"

    r3 = client.post(
        "/api/conversation/message",
        json={"session_id": sid, "message": "मुझे कौन सी योजनाएँ मिल सकती हैं?", "language": "hi"},
    )
    assert r3.status_code == 200
    assert len(r3.json()["matched_schemes"]) >= 1

    r4 = client.post(
        "/api/conversation/message",
        json={"session_id": sid, "message": "आवेदन करने के लिए कौन से दस्तावेज चाहिए?", "language": "hi"},
    )
    assert r4.status_code == 200
    assert r4.json()["detected_intent"] == "required_documents"
    assert r4.json()["language"] == "hi"


def test_multilingual_english_qa_sequence():
    r1 = client.post(
        "/api/conversation/message",
        json={"message": "Show me government schemes.", "language": "en"},
    )
    assert r1.status_code == 200
    sid = r1.json()["session_id"]

    r2 = client.post(
        "/api/conversation/message",
        json={"session_id": sid, "message": "I am a farmer from Andhra Pradesh.", "language": "en"},
    )
    assert r2.status_code == 200
    assert r2.json()["context"]["occupation"] == "farmer"
    assert r2.json()["context"]["state"] == "Andhra Pradesh"

    r3 = client.post(
        "/api/conversation/message",
        json={"session_id": sid, "message": "Which schemes can I apply for?", "language": "en"},
    )
    assert r3.status_code == 200
    assert len(r3.json()["matched_schemes"]) >= 1

    r4 = client.post(
        "/api/conversation/message",
        json={"session_id": sid, "message": "What documents are required?", "language": "en"},
    )
    assert r4.status_code == 200
    assert r4.json()["detected_intent"] == "required_documents"


def test_eligibility_student_housing_healthcare_and_non_matching():
    # Student
    student_res = client.post(
        "/api/eligibility/check",
        json={
            "profile": {
                "occupation": "student",
                "state": "Andhra Pradesh",
                "district": "Guntur",
                "age_group": "youth",
                "income_range": "low",
            }
        },
    )
    assert student_res.status_code == 200
    ids = [s["scheme_id"] for s in student_res.json()["matched_schemes"]]
    assert "nsp-nmms" in ids

    # Housing / rural worker
    housing_res = client.post(
        "/api/eligibility/check",
        json={
            "profile": {
                "occupation": "worker",
                "state": "Andhra Pradesh",
                "district": "Chittoor",
                "age_group": "adult",
                "income_range": "low",
            }
        },
    )
    assert housing_res.status_code == 200
    h_ids = [s["scheme_id"] for s in housing_res.json()["matched_schemes"]]
    assert "pmay-gramin" in h_ids

    # High income excludes PM-KISAN & low-income schemes
    high_inc = client.post(
        "/api/eligibility/check",
        json={
            "profile": {
                "occupation": "farmer",
                "state": "Karnataka",
                "district": "Mysuru",
                "age_group": "adult",
                "farmer_category": "large",
                "income_range": "high",
            }
        },
    )
    assert high_inc.status_code == 200
    matched_ids = [s["scheme_id"] for s in high_inc.json()["matched_schemes"]]
    assert "pm-kisan" not in matched_ids
    assert "ap-farmer-support-demo" not in matched_ids


def test_session_isolation_and_sensitive_bank_guard():
    s1 = client.post(
        "/api/conversation/message",
        json={"message": "I am a farmer in Guntur", "language": "en"},
    ).json()["session_id"]

    s2_res = client.post(
        "/api/conversation/message",
        json={"message": "I am a student in Tirupati", "language": "en"},
    ).json()

    assert s2_res["session_id"] != s1
    assert s2_res["context"]["occupation"] == "student"
    assert s2_res["context"]["district"] == "Tirupati"

    sensitive = client.post(
        "/api/conversation/message",
        json={"message": "My bank account number is 12345678901234", "language": "en"},
    )
    assert sensitive.status_code == 200
    assert "do not share" in sensitive.json()["response_message"].lower()


def test_cors_allows_vite_origin():
    res = client.options(
        "/api/health",
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "GET",
        },
    )
    assert res.status_code == 200
    assert res.headers.get("access-control-allow-origin") == "http://localhost:5173"
