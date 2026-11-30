# SevaVoice AI

### Government Services, In Your Language.

**Different Languages. One Platform. Equal Access.**

SevaVoice AI is a multilingual, voice-enabled government welfare scheme discovery assistant designed to make public welfare information more accessible to Indian citizens.

Initially focused on Andhra Pradesh, the platform helps farmers, students, rural households, elderly citizens, and other beneficiaries discover government schemes, understand preliminary eligibility requirements, explore required documents, and compare welfare initiatives through natural conversations.

Users can interact in **Telugu, Hindi, and English**, using voice or text.

Built with React, TypeScript, FastAPI, Python, and Docker, SevaVoice AI combines deterministic multilingual intent detection, contextual conversations, structured scheme data, and explainable rule-based eligibility matching.

**The core application runs without external AI API keys or paid LLM services.**

---

## Table of Contents

- [The Problem](#-the-problem)
- [Our Solution](#-our-solution)
- [Key Features](#-key-features)
- [How It Works](#-how-it-works)
- [Supported Languages](#-supported-languages)
- [Technology Stack](#-technology-stack)
- [System Architecture](#-system-architecture)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Docker Deployment](#-docker-deployment)
- [Application Routes](#-application-routes)
- [API Reference](#-api-reference)
- [Scheme Dataset](#-scheme-dataset)
- [Privacy and Security](#-privacy-and-security)
- [Testing and Quality Assurance](#-testing-and-quality-assurance)
- [Known Limitations](#-known-limitations)
- [Future Roadmap](#-future-roadmap)
- [Contributing](#-contributing)
- [Disclaimer](#-disclaimer)

---

## The Problem

India has numerous central and state government welfare initiatives designed to support farmers, students, rural households, elderly citizens, and economically weaker communities.

However, access to information about these initiatives is not always straightforward.

Citizens may encounter several barriers:

- **Language barriers:** Government information may not be available in the language citizens are most comfortable using.
- **Information fragmentation:** Scheme details are distributed across different government portals and platforms.
- **Complex eligibility criteria:** Citizens may struggle to understand whether they meet the requirements of a scheme.
- **Documentation challenges:** Identifying the documents required before visiting a government office can be difficult.
- **Digital literacy gaps:** Navigating complicated websites can be challenging for people with limited digital experience.

As a result, people who could potentially benefit from welfare initiatives may remain unaware of the available opportunities.

**The challenge is not simply making government schemes available. It is making information about those schemes understandable and accessible to the people who need it.**

## Our Solution

SevaVoice AI addresses this information-accessibility challenge through a multilingual conversational assistant.

Instead of navigating multiple websites and interpreting complicated documentation, citizens can ask questions in their preferred language.

The platform helps users:

1. Discover potentially relevant government welfare schemes.
2. Explore scheme benefits and objectives.
3. Understand preliminary eligibility requirements.
4. Identify the documents that may be required.
5. Learn about application procedures.
6. Compare different government schemes.
7. Continue conversations using contextual information.

Our initial pilot focus is **Andhra Pradesh**, with Telugu as the primary regional language and Hindi and English as additional supported languages.

---

## Key Features

### 1. Multilingual Conversational Assistant

A conversational interface that supports Telugu, Hindi, and English.

The assistant uses deterministic, multilingual phrase and intent matching to identify user requirements and provide structured responses.

### 2. Browser-Based Voice Interaction

Uses browser-supported Web Speech APIs:

- Speech recognition for voice input.
- Speech synthesis for spoken responses.
- Live interim transcription where supported.
- Play, stop, and replay controls.
- Automatic response reading toggle.
- Text-chat fallback when voice features are unavailable.

### 3. Context-Aware Conversations

Maintains session-scoped, non-sensitive conversational context, including:

- State
- District
- Occupation
- Farmer category
- Age
- Income
- Education level
- Healthcare requirement
- Housing area
- Selected scheme

Users can correct previously provided information or reset their conversation.

### 4. Government Scheme Explorer

Explore and filter 14 structured scheme records using:

- Keywords
- State
- Category
- Occupation

Users can inspect individual scheme information and explore available benefits, eligibility conditions, and documentation requirements.

### 5. Explainable Eligibility Matching

A deterministic, rule-based eligibility engine evaluates available profile information against the scheme criteria represented in the dataset.

Results are presented using transparent statuses:

- `potentially_eligible`
- `more_information_required`
- `criteria_not_matched`

These are preliminary informational assessments, not official government decisions.

### 6. Scheme Comparison

Compare different schemes side by side to understand their objectives, benefits, eligibility requirements, and differences.

Example:

- PM-KISAN
- PM Fasal Bima Yojana

### 7. Privacy-First Design

- No raw audio storage by the application.
- No requirement to provide Aadhaar numbers or bank account details.
- Sensitive-number and credential-input guards.
- Session context can be reset.
- No mandatory paid external AI API keys.

---

## How It Works

SevaVoice AI follows a conversational information-discovery workflow.

**Step 1 – User Interaction**

The citizen starts a conversation through voice or text.

**Step 2 – Language and Intent Detection**

The system identifies the language and determines the user's intent using deterministic multilingual phrase matching.

**Step 3 – Context Collection**

Relevant non-sensitive information such as location, occupation, and other profile attributes is collected through conversation.

**Step 4 – Scheme Discovery**

The recommendation engine evaluates available context against the structured scheme dataset.

**Step 5 – Eligibility Guidance**

The eligibility service applies transparent, rule-based matching and identifies missing information or criteria that do not match.

**Step 6 – Information Presentation**

The response service generates multilingual explanations, recommendations, follow-up questions, and scheme comparisons.

**Step 7 – Further Exploration**

The citizen can explore individual schemes, compare alternatives, correct information, or reset the conversation.

---

## Supported Languages

| Language | Locale | Role |
|---|---|---|
| Telugu | `te-IN` | Primary pilot language |
| Hindi | `hi-IN` | Additional supported language |
| English | `en-IN` | Additional supported language |

The conversational backend uses multilingual response templates and deterministic intent detection.

Voice recognition and speech synthesis availability depend on the browser, operating system, and installed language voices.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, TypeScript |
| Build Tool | Vite 8 |
| Styling | Tailwind CSS v4 |
| Routing | React Router v7 |
| HTTP Client | Axios |
| Icons | Lucide React |
| Voice | Web Speech API |
| Backend | Python, FastAPI |
| Validation | Pydantic |
| Server | Uvicorn |
| Scheme Storage | Structured JSON dataset |
| Testing | Pytest, HTTPX |
| Frontend Validation | TypeScript Compiler, Vite Build |
| Containerization | Docker, Docker Compose |
| Web Server | Nginx |

### AI and Intelligence Approach

SevaVoice AI uses deterministic application intelligence rather than an external generative AI model.

Its core intelligence consists of:

- Multilingual phrase and keyword scoring.
- Intent classification across 12 supported intents.
- Session-scoped contextual memory.
- Rule-based eligibility evaluation.
- Transparent scheme recommendation ranking.
- Multilingual response templates.

This architecture avoids mandatory dependency on paid LLM services and external AI API credentials.

---

## System Architecture

```text
                  CITIZEN
                     |
          Voice Input / Text Input
                     |
                     v
       REACT + TYPESCRIPT FRONTEND
            Browser Application
                     |
          Web Speech API / Axios
                     |
                     v
              FASTAPI BACKEND
                     |
          Conversation Controller
                     |
          +----------+----------+
          |          |          |
          v          v          v
       Intent     Context    Privacy
       Service    Service    Guard
          |          |          |
          +----------+----------+
                     |
                     v
          Recommendation Service
                     |
             Eligibility Service
                     |
                     v
              Response Service
                     |
                     v
          STRUCTURED SCHEME DATA
               schemes.json
                     |
                     v
        Multilingual Response Output
                     |
                     v
              CITIZEN
```

### Backend Services

| Service | Responsibility |
|---|---|
| `intent_service.py` | Multilingual intent detection |
| `context_service.py` | Session memory and context management |
| `recommendation_service.py` | Scheme ranking and recommendations |
| `eligibility_service.py` | Rule-based eligibility matching |
| `response_service.py` | Multilingual responses and explanations |
| `schemes.json` | Structured welfare scheme dataset |

---

## Project Structure

```text
Seva Voice/
│
├── backend/
│   ├── app/
│   │   ├── data/
│   │   │   └── schemes.json
│   │   │
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   │   ├── intent_service.py
│   │   │   ├── context_service.py
│   │   │   ├── recommendation_service.py
│   │   │   ├── eligibility_service.py
│   │   │   └── response_service.py
│   │   │
│   │   ├── utils/
│   │   │   └── normalization.py
│   │   │
│   │   ├── config.py
│   │   └── main.py
│   │
│   ├── tests/
│   ├── .dockerignore
│   ├── .env.example
│   ├── Dockerfile
│   ├── README.md
│   └── requirements.txt
│
├── src/
│   ├── api/
│   ├── components/
│   ├── context/
│   │   └── LanguageContext.tsx
│   ├── data/
│   │   └── mockData.ts
│   ├── hooks/
│   ├── pages/
│   │   ├── Home.tsx
│   │   ├── VoiceAssistant.tsx
│   │   ├── ExploreSchemes.tsx
│   │   └── HowItWorks.tsx
│   ├── types/
│   ├── App.tsx
│   └── main.tsx
│
├── .dockerignore
├── .env.example
├── .gitignore
├── docker-compose.yml
├── Dockerfile
├── nginx.conf
├── DEMO_SCRIPT.md
├── PITCH_DECK_CONTENT.md
├── package.json
└── README.md
```

---

## Getting Started

You can run SevaVoice AI locally without Docker or deploy the complete application using Docker Compose.

### Prerequisites

For local development:

- Python 3.11 or later
- Node.js 22 or compatible version
- npm
- Git

For containerized deployment:

- Docker Desktop or Docker Engine
- Docker Compose v2

**No external AI API key or `.env` file is required for the core application.**

### 1. Clone the Repository

```bash
git clone https://github.com/Sai-Harshith-01/Seva-Voice.git

cd Seva-Voice
```

### 2. Start the Backend

Open a terminal:

```powershell
cd backend

python -m venv .venv

.\.venv\Scripts\Activate.ps1

pip install -r requirements.txt

uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The backend will start at:

`http://localhost:8000`

API documentation:

`http://localhost:8000/docs`

Health check:

`http://localhost:8000/api/health`

### 3. Start the Frontend

Open another terminal from the project root:

```bash
npm install

npm run dev
```

The frontend will be available at:

`http://localhost:5173`

### 4. Run Tests

Backend tests:

```powershell
cd backend

.\.venv\Scripts\pytest -v
```

Frontend TypeScript validation and production build:

```bash
npm run build
```

---

## Docker Deployment

SevaVoice AI includes Dockerfiles for the frontend and backend, together with a Docker Compose configuration.

This makes it possible to build and start the application through a single command.

### Start the Application

From the project root:

```bash
docker compose up --build
```

### Access the Services

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend Health | http://localhost:8000/api/health |
| API Documentation | http://localhost:8000/docs |

### Stop the Application

```bash
docker compose down
```

Docker Compose manages the frontend and backend services and their startup dependencies.

---

## Application Routes

| Route | Description |
|---|---|
| `/` | Home page and project introduction |
| `/assistant` | Multilingual conversational assistant |
| `/schemes` | Scheme explorer and eligibility checking |
| `/how-it-works` | Explanation of the platform workflow |

---

## API Reference

The backend exposes the following REST endpoints.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Backend health status |
| GET | `/api/schemes` | Retrieve scheme records |
| GET | `/api/schemes/{scheme_id}` | Retrieve individual scheme details |
| GET | `/api/schemes/search` | Search and filter schemes |
| POST | `/api/profile` | Validate and normalize citizen profile |
| POST | `/api/eligibility/check` | Run rule-based eligibility matching |
| POST | `/api/conversation/message` | Process multilingual conversation |
| POST | `/api/conversation/reset` | Reset session context |

Interactive API documentation is available through FastAPI Swagger UI:

`http://localhost:8000/docs`

---

## Scheme Dataset

The current prototype includes **14 structured scheme records**.

### Central Government Schemes

The dataset contains 10 central scheme records marked `source_verified: true`.

These cover areas such as:

- Agriculture
- Healthcare
- Education
- Housing
- Financial assistance
- Social security
- Employment

### Andhra Pradesh Demonstration Records

Four Andhra Pradesh records are currently marked `source_verified: false` and identified as demonstration records:

| Record ID | Category |
|---|---|
| `ap-farmer-support-demo` | Farmer support |
| `ap-ntr-vaidya-seva-demo` | Healthcare |
| `ap-post-matric-demo` | Education |
| `ap-social-pension-demo` | Social security |

These records demonstrate how state-specific scheme information can be represented in the platform.

They must not be interpreted as verified current government scheme rules or benefit amounts.

For official state-level eligibility and benefit information, citizens should consult the appropriate government department or local Grama/Ward Sachivalayam or Rythu Bharosa Kendra.

---

## Privacy and Security

Privacy is an important design consideration in SevaVoice AI.

### Data Protection Approach

- Microphone permission is requested only after a user initiates voice interaction.
- The application does not store raw audio recordings.
- Aadhaar and bank account details are not required for scheme discovery.
- Sensitive-number patterns and explicit credential-related phrases are blocked by input validation and conversation guards.
- Session context is maintained in memory and can be reset.
- No external paid AI API key is required.

### Session Management

The backend maintains non-sensitive conversational context for the active session.

This context is stored in memory rather than a persistent database. It is reset when the conversation is reset and does not survive a backend restart.

---

## Testing and Quality Assurance

The project has undergone frontend, backend, integration, and responsive-interface testing.

Reported verification results:

| Validation | Result |
|---|---|
| Backend automated tests | 27 passed |
| Frontend production build | Passed |
| TypeScript compilation | Passed |
| Desktop and tablet responsiveness | Verified |
| Mobile responsiveness | Verified |
| Telugu, Hindi, and English text conversations | Tested |
| Scheme discovery and recommendations | Tested |
| Scheme comparison | Tested |
| Eligibility matching | Tested |
| Conversation reset | Tested |
| Docker image builds | Passed |
| Docker Compose startup | Verified |
| Backend container health check | HTTP 200 |
| Frontend application through Docker | Verified |

Voice recognition and speech synthesis availability can vary by device and operating system, so users should test their microphone and installed language voices.

---

## Known Limitations

The current implementation is a functional prototype with the following limitations:

1. **Deterministic intent detection:** The assistant uses phrase-based multilingual intent matching rather than an open-ended semantic LLM.
2. **In-memory session context:** Conversation context is not persisted across backend restarts.
3. **State scheme verification:** Four Andhra Pradesh records are demonstration records and require official verification.
4. **Browser voice dependency:** Speech recognition and synthesis depend on browser and operating system support.
5. **No official approval integration:** Eligibility results are informational and do not confirm government approval or benefit disbursement.
6. **Limited scheme coverage:** The current dataset contains 14 records, not an exhaustive catalogue of Indian welfare schemes.

---

## Future Roadmap

Our roadmap focuses on making the platform more reliable, inclusive, and useful in real-world environments.

### Phase 1 – Improve Information Coverage

- Expand verified central and state scheme datasets.
- Integrate reliable official government information sources.
- Improve scheme update and verification workflows.

### Phase 2 – Improve Language Accessibility

- Expand regional language support.
- Improve dialect and speech recognition handling.
- Evaluate offline and feature-phone voice access.

### Phase 3 – Improve Intelligence

- Introduce richer conversational understanding.
- Improve recommendation quality and explainability.
- Expand eligibility rules with verified government criteria.

### Phase 4 – Real-World Pilot

- Conduct usability testing with rural communities.
- Collect feedback from farmers and citizens.
- Measure successful scheme discovery and information comprehension.
- Improve accessibility based on real-world results.

---

## Contributing

Contributions, suggestions, and feedback are welcome.

If you would like to improve SevaVoice AI:

1. Fork the repository.
2. Create a feature branch.
3. Make your changes.
4. Test the frontend and backend.
5. Submit a pull request with a clear description of the changes.

For significant changes, please consider discussing the proposed improvement before implementation.

---

## Disclaimer

SevaVoice AI is an independent informational prototype.

It is not an official government platform and is not affiliated with or endorsed by any government department.

The application provides preliminary scheme discovery and eligibility guidance based on its structured dataset and implemented rules.

Eligibility assessments are not official approvals. Scheme benefits, documentation requirements, application procedures, and eligibility conditions may change.

Citizens should always verify the latest information with the relevant official government department or authorized service centre before applying.

---

## Project Vision

We believe access to essential government information should not depend on language, technical knowledge, or digital literacy.

A farmer should be able to understand available support.

A student should be able to discover educational opportunities.

An elderly citizen should be able to explore social welfare information without navigating complicated digital platforms.

**Technology should make essential information easier to access, not harder to understand.**

# SevaVoice AI

### Different Languages. One Platform. Equal Access.

**Built with the vision of making government welfare information accessible to everyone.**
