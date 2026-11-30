# SevaVoice AI — 3-Minute Hackathon Demo Script

**Target Duration:** Under 3 minutes  
**Setup:** Start backend (`http://localhost:8000`) and frontend (`http://localhost:5173`). Open `http://localhost:5173` in Chrome/Edge.

---

## 0:00–0:20 — Introduction & Home Page
- **Screen:** Show the SevaVoice AI Home page (`http://localhost:5173`).
- **Voiceover:**
  > "Millions of Indian citizens—especially farmers and rural families—miss out on welfare schemes because official portals are hard to navigate and rarely in their spoken language. Meet **SevaVoice AI**: government services, in your language. Built with an initial pilot focus on Andhra Pradesh, it supports Telugu, Hindi, and English with zero external paid AI keys."
- **Action:** Point out the `తెలుగు` / `हिन्दी` / `English` language selector and click the **Microphone button** (or **Open Voice Assistant**) to navigate to `/assistant`.

---

## 0:20–1:10 — Telugu Farmer Conversation (`/assistant`)
- **Action:** Ensure **తెలుగు** is selected and click `+ New` for a clean session. Send each message (by speaking via microphone or typing):
  1. `నాకు ప్రభుత్వ పథకాలు కావాలి.`
     *(Assistant asks which state you belong to in Telugu.)*
  2. `ఆంధ్రప్రదేశ్.`
     *(Show `State: Andhra Pradesh` chip appear; assistant asks for district.)*
  3. `అనంతపురం.`
     *(Show `District: Anantapur` chip appear; assistant asks occupation.)*
  4. `నేను రైతును.`
     *(Show `Occupation: farmer` chip appear and Recommended Schemes cards render.)*
  5. `నాకు ఏ పథకాలు అందుబాటులో ఉన్నాయి?`
- **Voiceover:**
  > "Notice how SevaVoice AI remembers the citizen's state, district, and occupation across turns without asking twice, and recommends relevant schemes from our structured dataset—such as PM-KISAN, PM Fasal Bima Yojana, and Kisan Credit Card—while clearly marking demonstration state records."

---

## 1:10–1:35 — PM-KISAN Details, Eligibility & Documents
- **Action:** Send:
  `PM-KISAN పథకం గురించి వివరించండి. అర్హత మరియు కావాల్సిన పత్రాలు ఏమిటి?`
- **Voiceover:**
  > "Asking about PM-KISAN brings up a structured explanation grounded strictly in our verified dataset: purpose, who can apply, main benefits, required documents, application steps, and the official `pmkisan.gov.in` source—without ever claiming guaranteed government approval."

---

## 1:35–2:00 — English Scheme Comparison
- **Action:** Switch the language selector to **English**, click `+ New`, and send:
  `Compare PM-KISAN and PM Fasal Bima Yojana.`
- **Voiceover:**
  > "Citizens can also compare schemes side by side in English. Here we see PM-KISAN's direct income support contrasted with PMFBY's crop insurance coverage, including target beneficiaries and key eligibility differences."

---

## 2:00–2:20 — Hindi Farmer Query
- **Action:** Switch the language selector to **हिन्दी**, click `+ New`, and send:
  `मुझे किसानों के लिए सरकारी योजनाओं की जानकारी चाहिए।`
- **Voiceover:**
  > "Switching to Hindi keeps the conversation consistent in Hindi, detecting the farmer intent, asking the next relevant question, and surfacing farmer-relevant schemes."

---

## 2:20–2:45 — Scheme Explorer & Eligibility Check (`/schemes`)
- **Action:** Click **Explore Schemes** in the top navigation.
  1. Filter by **Andhra Pradesh** and **Agriculture & Farmers**.
  2. Click **View details** on **PM-KISAN** to show the `Verified Source` modal, then close it.
  3. Click **Check Your Eligibility** and click **Run Eligibility Check** to show explainable `potentially_eligible` and `more_information_required` results.
- **Voiceover:**
  > "In the Scheme Explorer, citizens can filter verified central schemes and clearly labelled demonstration state records, and run an explainable rule-based eligibility check—with strict privacy protection that blocks Aadhaar or bank numbers."

---

## 2:45–3:00 — Closing Statement (`/`)
- **Action:** Click **Home** in the navbar to return to the clean landing screen.
- **Voiceover:**
  > "SevaVoice AI: **Different languages. One platform. Equal access to government welfare information.** Thank you."
