# SevaVoice AI — Phase 2 Backend

FastAPI backend providing a structured government welfare scheme dataset, search engine, explainable rule-based eligibility matching, and multilingual rule-based text conversations (Telugu, Hindi, English).

No external AI or speech API keys are required to run Phase 2.

## 1. Python Environment Setup

```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
# macOS / Linux:
# source .venv/bin/activate
```

## 2. Dependency Installation

```bash
pip install -r requirements.txt
```

Copy `.env.example` to `.env` if you want custom settings (all defaults work out of the box):

```bash
cp .env.example .env
```

## 3. Running FastAPI

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Interactive API documentation is available at:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## 4. Available API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Service health check |
| `GET` | `/api/schemes` | Paginated list of all schemes |
| `GET` | `/api/schemes/search` | Search by `q`, `state`, `category`, `occupation`, `page`, `limit` |
| `GET` | `/api/schemes/{scheme_id}` | Full scheme details by ID |
| `POST` | `/api/profile` | Validate and normalize non-sensitive citizen profile |
| `POST` | `/api/eligibility/check` | Explainable rule-based eligibility matching |
| `POST` | `/api/conversation/message` | Multilingual rule-based conversational assistant |

### Example Requests

**Search schemes:**
```bash
curl "http://localhost:8000/api/schemes/search?q=farmer&state=Andhra%20Pradesh"
```

**Check eligibility:**
```bash
curl -X POST "http://localhost:8000/api/eligibility/check" \
  -H "Content-Type: application/json" \
  -d '{
    "profile": {
      "occupation": "farmer",
      "state": "Andhra Pradesh",
      "district": "Anantapur",
      "age_group": "adult",
      "farmer_category": "small_and_marginal",
      "income_range": "low"
    }
  }'
```

**Send conversation message (Telugu):**
```bash
curl -X POST "http://localhost:8000/api/conversation/message" \
  -H "Content-Type: application/json" \
  -d '{
    "message": "నేను ఒక రైతును. నాకు ఏమైనా ప్రభుత్వ పథకాలు ఉన్నాయా?",
    "language": "te"
  }'
```

## 5. Running Tests

```bash
cd backend
.\.venv\Scripts\pytest -v
```

## 6. Dataset Structure (`app/data/schemes.json`)

The dataset can be updated independently of backend code. Each entry includes:
- `scheme_id`, `scheme_name`, `description`, `category`, `government_level`, `applicable_states`
- `target_beneficiaries`, `eligibility_conditions`, `eligibility_rules`, `benefits`
- `required_documents`, `application_process`, `official_website`, `source_reference`
- `source_verified` (`true` for verified central records, `false` for demonstration records), `last_verified_date`, `supported_languages`
