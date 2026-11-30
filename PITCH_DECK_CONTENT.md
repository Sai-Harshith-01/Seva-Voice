# SevaVoice AI — Pitch Deck Content (6 Slides)

---

## Slide 1: Project Introduction & Vision
- **Title:** SevaVoice AI — *Government services, in your language.*
- **Tagline:** Different languages. One platform. Equal access to government welfare information.
- **Vision:** Empower Indian citizens—starting with farmers and rural families in Andhra Pradesh—to discover, understand, and compare government welfare schemes through natural conversations in Telugu, Hindi, and English.

---

## Slide 2: Problem Statement & Target Audience
- **The Challenge:**
  - Welfare information is fragmented across central and state portals, written in dense administrative English.
  - Citizens often do not know which schemes apply to their occupation, district, or household, or which documents to carry before visiting a local office.
- **Target Audience:**
  - Farmers (small, marginal, and tenant cultivators)
  - Rural and urban households seeking healthcare, housing, or social security
  - Students seeking merit or post-matric scholarships

---

## Slide 3: Solution & User Journey
- **Conversational Discovery:** Citizens speak or type naturally in **Telugu (`te-IN`)**, **Hindi (`hi-IN`)**, or **English (`en-IN`)**.
- **Guided Multi-Turn Context:** The assistant remembers state, district, and occupation across turns and asks only the next relevant follow-up question.
- **Actionable Outputs:**
  - Ranked scheme recommendations with transparent reasoning
  - Structured eligibility checklists and required documents
  - Side-by-side scheme comparisons (e.g., PM-KISAN vs. PMFBY)
  - Dedicated Scheme Explorer with explainable rule-based eligibility matching

---

## Slide 4: Technology Architecture & Dependencies
- **Frontend:** React, TypeScript, Vite, Tailwind CSS, React Router, Axios, and browser-native Web Speech API (`SpeechRecognition` & `SpeechSynthesis`).
- **Backend:** Python, FastAPI, Pydantic, Uvicorn, and a modular deterministic engine (`intent_service`, `context_service`, `recommendation_service`, `eligibility_service`, `response_service`).
- **Data & Zero-Secret Design:**
  - Local structured JSON dataset (`schemes.json`, 14 schemes) — updatable without code changes.
  - **No external paid AI APIs or mandatory API keys required.**
  - **Privacy-first:** No raw audio stored; Aadhaar/bank-like digit sequences and sensitive phrases are blocked.
  - Containerized with Docker & Docker Compose (`frontend` on `:5173`, `backend` on `:8000`).

---

## Slide 5: Launch Strategy & Pilot Region
- **Initial Pilot State:** **Andhra Pradesh, India**
- **Language Rollout:** Telugu as the primary pilot language, alongside Hindi and English.
- **Target User Segments in Pilot:** Rural agricultural households, Rythu Bharosa Kendra (RBK) & Grama/Ward Sachivalayam visitors, students, and senior citizens.
- **Practical Deployment & Maintenance Strategy:**
  - Self-hosted Docker Compose deployment requiring zero third-party LLM costs.
  - Scheme rules and links maintained in `schemes.json` with explicit `source_verified` and `last_verified_date` metadata.
  - Verified central schemes link directly to `.gov.in` / `.nic.in` portals; unverified state entries remain explicitly marked as demonstration records until confirmed against official state notifications.

---

## Slide 6: Impact, Limitations & Future Roadmap
- **Expected Impact:** Reduces friction in discovering relevant schemes and preparing required documents before visiting local service centers—without falsely claiming official benefit approval.
- **Current Limitations (Transparent):**
  - Web Speech API recognition and Telugu/Hindi TTS voice availability depend on the user's browser and operating system voice packs (full text chat fallback is always available).
  - Deterministic rule-based NLU handles curated intents rather than open-ended semantic queries.
  - Session context is stored in-memory on the backend.
  - 4 Andhra Pradesh state entries are clearly labelled demonstration records.
- **Future Roadmap:**
  - Verified state portal API integrations and persistent database storage.
  - Telephony / IVR voice support for basic feature phones.
  - Expansion to additional Indian states and regional languages.
