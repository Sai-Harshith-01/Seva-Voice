# SevaVoice AI

**Government services, in your language.**

SevaVoice AI is a multilingual government welfare scheme discovery assistant designed for Indian citizens—especially farmers, students, and rural families—with an initial pilot focus on **Andhra Pradesh**. It combines an accessible React + Vite interface, browser-based Web Speech API voice interaction, and a deterministic FastAPI scheme intelligence backend that runs **without any external AI API keys or paid LLM services**.

---

## 1. Problem Statement

Millions of eligible citizens miss out on central and state government welfare schemes due to:
- Language barriers across regional scripts and dialects.
- Complex bureaucratic terminology and scattered portals.
- Difficulty understanding eligibility conditions and required documents before visiting a local office.

## 2. Proposed Solution

SevaVoice AI provides a guided, conversational interface in **Telugu**, **Hindi**, and **English** backed by a structured welfare scheme dataset, deterministic intent detection, session-scoped context memory, explainable rule-based eligibility matching, and side-by-side scheme comparison.

## 3. Target Users

- Small, marginal, and tenant farmers in Andhra Pradesh.
- Rural and urban households seeking healthcare, housing, or social security support.
- Students seeking post-matric or merit-based scholarships.
- Citizens who prefer speaking or reading in Telugu, Hindi, or English.

## 4. Supported Languages

- **Telugu (`te` / `te-IN`)** — Primary pilot language
- **Hindi (`hi` / `hi-IN`)**
- **English (`en` / `en-IN`)**

## 5. Key Features

- **Multilingual Conversational Assistant (`/assistant`):** Deterministic 12-intent detection across Telugu, Hindi, and English with session-scoped context retention (`state`, `district`, `occupation`, `farmer_category`, `education_level`, `healthcare_need`, `housing_area`), profile corrections, and session reset.
- **Browser-Based Voice Engine:** Web Speech API (`SpeechRecognition` / `SpeechSynthesis`) for `te-IN`, `hi-IN`, and `en-IN`, with live interim transcription, play/stop/replay controls, auto-read toggle, and full text-chat fallback.
- **Scheme Explorer (`/schemes`):** Search and filter 14 central and Andhra Pradesh schemes by keyword, state, and category, inspect full details, and run an explainable rule-based **Eligibility Check**.
- **Scheme Comparison & Detail Explanations:** Side-by-side comparison (e.g., PM-KISAN vs. PMFBY) and structured scheme explanations grounded strictly in `schemes.json`.
- **Privacy-First Design:** No raw audio storage, no Aadhaar/bank/password collection, and automatic blocking of 12–18 digit ID numbers and sensitive phrases.

## 6. Technology Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, React Router v7, Axios, Lucide React, Web Speech API
- **Backend:** Python 3.13 (3.11+ compatible), FastAPI, Pydantic, Uvicorn, JSON dataset
- **Testing:** Pytest, HTTPX, Vite + TypeScript compiler (`tsc`)
- **Containerization:** Docker, Docker Compose, Nginx

## 7. System Architecture

```text
Browser (React + Vite + Web Speech API)  :5173
        │
        │  HTTP / JSON (Axios, CORS-enabled)
        ▼
FastAPI Backend (Uvicorn)                 :8000
  ├── /api/health
  ├── /api/schemes & /api/schemes/search
  ├── /api/profile & /api/eligibility/check
  └── /api/conversation/message & /reset
        │
        ├── intent_service.py         (12-intent multilingual scorer)
        ├── context_service.py        (session memory & privacy guard)
        ├── recommendation_service.py (transparent scheme ranking)
        ├── eligibility_service.py    (rule-based matching)
        ├── response_service.py       (te/hi/en templates & comparisons)
        └── data/schemes.json         (14 structured welfare schemes)
```

## 8. Project Directory Structure

```text
Seva Voice/
├── backend/
│   ├── app/
│   │   ├── data/schemes.json
│   │   ├── models/               # Pydantic schemas
│   │   ├── routes/               # FastAPI routers
│   │   ├── services/             # Intent, context, eligibility, search, response
│   │   ├── utils/normalization.py
│   │   ├── config.py
│   │   └── main.py
│   ├── tests/                    # Pytest + HTTPX regression suite
│   ├── .dockerignore
│   ├── .env.example
│   ├── Dockerfile
│   ├── README.md
│   └── requirements.txt
├── src/
│   ├── api/                      # Axios client & typed endpoints
│   ├── components/               # Reusable UI components
│   ├── context/LanguageContext.tsx
│   ├── data/mockData.ts          # Fallback & UI example prompts
│   ├── hooks/                    # Web Speech recognition & synthesis
│   ├── pages/                    # Home, VoiceAssistant, ExploreSchemes, HowItWorks
│   ├── types/index.ts
│   ├── App.tsx
│   └── main.tsx
├── .dockerignore
├── .env.example
├── .gitignore
├── DEMO_SCRIPT.md
├── Dockerfile
├── PITCH_DECK_CONTENT.md
├── docker-compose.yml
├── nginx.conf
├── package.json
└── README.md
```

## 9. Local Development Setup (Without Docker)

No `.env` file or external API key is required.

### Backend (Port `8000`)
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Frontend (Port `5173`)
```powershell
npm install
npm run dev
```

### Run Backend Tests & Frontend Build
```powershell
# Backend tests (from backend/)
.\.venv\Scripts\pytest -v

# Frontend TypeScript check & production build (from root)
npm run build
```

## 10. Docker Setup & One-Command Startup

### Prerequisites
- Docker Desktop (or Docker Engine + Docker Compose v2) installed and running.

### Start Application
```bash
docker compose up --build
```

### Stop Application
```bash
docker compose down
```

## 11. Application URLs

- **Frontend App:** http://localhost:5173
- **Backend Health:** http://localhost:8000/api/health
- **Backend Swagger Docs:** http://localhost:8000/docs

## 12. API Endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Service health status |
| `GET` | `/api/schemes` | Paginated list of all 14 schemes |
| `GET` | `/api/schemes/search` | Filter by `q`, `state`, `category`, `occupation`, `page`, `limit` |
| `GET` | `/api/schemes/{scheme_id}` | Full details for a single scheme |
| `POST` | `/api/profile` | Validate and normalize non-sensitive citizen profile |
| `POST` | `/api/eligibility/check` | Explainable rule-based eligibility matching |
| `POST` | `/api/conversation/message` | Multilingual rule-based conversational assistant |
| `POST` | `/api/conversation/reset` | Reset session conversation context |

## 13. Scheme Data & Verification Limitations

- **10 Central Government Schemes (`source_verified: true`):** Include official `.gov.in` / `.nic.in` / `.org.in` / `.co.in` portal references.
- **4 Andhra Pradesh State Records (`source_verified: false`):** Clearly marked as **Demonstration Records** (`ap-farmer-support-demo`, `ap-ntr-vaidya-seva-demo`, `ap-post-matric-demo`, `ap-social-pension-demo`). Exact state benefit amounts and rules must be verified at a local Grama/Ward Sachivalayam or Rythu Bharosa Kendra (RBK).
- SevaVoice AI provides guidance only and **never claims official eligibility approval or guaranteed benefit disbursement**.

## 14. Privacy & Security Considerations

- Microphone access is requested only when the user clicks the microphone button.
- Raw audio is never recorded or stored.
- Aadhaar numbers (12-digit), bank account sequences (12–18 digits), and explicit password/OTP/IFSC phrases are rejected by both profile validation and conversation guards.
- Session context is stored in-memory only for the active session and can be reset anytime.

## 15. Browser Voice Support Limitations

- Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`) works best in Chromium-based desktop/mobile browsers (Chrome, Edge) and may be unavailable in Firefox or some embedded webviews.
- `SpeechSynthesis` voice availability for Telugu (`te-IN`) and Hindi (`hi-IN`) depends on the user's operating system voice packs. When a local voice is unavailable, SevaVoice AI displays a clear notice and keeps full text chat active.

## 16. Known Limitations & Future Improvements

- **Known Limitations:** In-memory session storage (resets on backend restart); deterministic phrase-based NLU rather than open-ended semantic models; 4 state schemes marked as demonstration records pending live state API integration.
- **Future Improvements:** Persistent database storage, verified integration with official state/MyScheme APIs, offline/IVR phone-call voice channel for feature-phone users, and expanded regional language coverage.
