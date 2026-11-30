import re
from dataclasses import dataclass
from app.models.conversation import IntentType

# Weighted keyword/phrase rules across Telugu, Hindi, and English.
# Phrases carry higher weight than single tokens to avoid false triggers.
INTENT_RULES: dict[IntentType, list[tuple[str, float]]] = {
    "compare_schemes": [
        ("compare", 3.0),
        ("difference between", 3.0),
        ("vs", 2.5),
        ("versus", 2.5),
        ("which is better", 2.5),
        ("పోలిక", 3.0),
        ("పోల్చండి", 3.0),
        ("తేడా", 2.5),
        ("तुलना", 3.0),
        ("अंतर", 2.5),
        ("फर्क", 2.5),
    ],
    "scheme_details": [
        ("tell me about", 2.8),
        ("details of", 2.8),
        ("explain", 2.4),
        ("what is", 1.8),
        ("pm-kisan", 2.4),
        ("pm kisan", 2.4),
        ("pmfby", 2.4),
        ("fasal bima", 2.4),
        ("ayushman", 2.4),
        ("pmjay", 2.4),
        ("mgnrega", 2.4),
        ("mudra", 2.4),
        ("atal pension", 2.4),
        ("pmay", 2.4),
        ("vidya", 2.0),
        ("వివరించండి", 3.2),
        ("వివరాలు", 2.6),
        ("గురించి చెప్పండి", 2.8),
        ("గురించి వివరించండి", 3.5),
        ("विवरण", 2.6),
        ("के बारे में", 2.8),
    ],
    "required_documents": [
        ("required documents", 3.2),
        ("documents", 2.8),
        ("document", 2.6),
        ("papers", 1.6),
        ("పత్రాలు", 2.9),
        ("డాక్యుమెంట్లు", 2.9),
        ("కాగితాలు", 2.6),
        ("दस्तावेज़", 2.9),
        ("दस्तावेज", 2.9),
        ("कागज़", 2.6),
        ("कागज", 2.6),
    ],
    "application_process": [
        ("how to apply", 3.0),
        ("application process", 3.0),
        ("apply", 2.0),
        ("registration", 2.0),
        ("register", 1.8),
        ("దరఖాస్తు", 2.6),
        ("ఎలా అప్లై", 2.8),
        ("నమోదు", 2.2),
        ("आवेदन", 2.6),
        ("अप्लाई कैसे", 2.8),
        ("रजिस्ट्रेशन", 2.2),
    ],
    "check_eligibility": [
        ("am i eligible", 3.0),
        ("check eligibility", 3.0),
        ("eligibility", 2.5),
        ("eligible", 2.2),
        ("qualify", 2.0),
        ("అర్హత", 2.6),
        ("అర్హుడనా", 2.8),
        ("అర్హురాలినా", 2.8),
        ("పాత్ర", 2.0),
        ("पात्रता", 2.6),
        ("पात्र", 2.4),
        ("योग्य", 2.2),
    ],
    "farmer_schemes": [
        ("farmer", 2.5),
        ("farmers", 2.5),
        ("agriculture", 2.4),
        ("farming", 2.2),
        ("crop", 2.0),
        ("kisan", 2.4),
        ("rythu", 2.5),
        ("రైతు", 2.6),
        ("రైతును", 2.8),
        ("రైతుల", 2.6),
        ("వ్యవసాయ", 2.5),
        ("పంట", 2.2),
        ("किसान", 2.6),
        ("खेती", 2.4),
        ("फसल", 2.2),
    ],
    "healthcare_schemes": [
        ("healthcare", 2.6),
        ("health", 2.2),
        ("medical", 2.2),
        ("hospital", 2.2),
        ("treatment", 2.2),
        ("insurance", 1.8),
        ("ఆరోగ్య", 2.6),
        ("వైద్య", 2.6),
        ("ఆసుపత్రి", 2.4),
        ("చికిత్స", 2.4),
        ("स्वास्थ्य", 2.6),
        ("इलाज", 2.4),
        ("अस्पताल", 2.4),
        ("चिकित्सा", 2.4),
    ],
    "education_schemes": [
        ("education", 2.6),
        ("scholarship", 2.6),
        ("student", 2.5),
        ("students", 2.5),
        ("school", 2.0),
        ("college", 2.0),
        ("fee reimbursement", 2.8),
        ("విద్య", 2.5),
        ("విద్యార్థి", 2.6),
        ("ఉపకార వేతనం", 2.8),
        ("స్కాలర్షిప్", 2.6),
        ("చదువు", 2.4),
        ("शिक्षा", 2.5),
        ("छात्र", 2.6),
        ("छात्रवृत्ति", 2.8),
        ("पढ़ाई", 2.4),
    ],
    "housing_schemes": [
        ("housing", 2.6),
        ("house", 2.2),
        ("home", 1.8),
        ("awaas", 2.6),
        ("awas", 2.6),
        ("pucca", 2.0),
        ("ఇల్లు", 2.6),
        ("గృహ", 2.6),
        ("ఆవాస్", 2.5),
        ("आवास", 2.6),
        ("घर", 2.2),
        ("मकान", 2.4),
    ],
    "financial_assistance": [
        ("financial", 2.4),
        ("loan", 2.3),
        ("credit", 2.0),
        ("pension", 2.4),
        ("money", 1.6),
        ("mudra", 2.2),
        ("పెన్షన్", 2.5),
        ("రుణం", 2.5),
        ("ఆర్థిక సహాయం", 2.8),
        ("ఆర్థిక", 2.2),
        ("पेंशन", 2.5),
        ("ऋण", 2.4),
        ("लोन", 2.4),
        ("आर्थिक सहायता", 2.8),
    ],
    "find_government_schemes": [
        ("government schemes", 2.8),
        ("welfare schemes", 2.8),
        ("schemes", 2.2),
        ("scheme", 1.8),
        ("yojana", 2.2),
        ("ప్రభుత్వ పథకాలు", 2.8),
        ("పథకాలు", 2.4),
        ("పథకం", 2.0),
        ("సంక్షేమ", 2.2),
        ("सरकारी योजनाएं", 2.8),
        ("सरकारी योजना", 2.6),
        ("योजनाएं", 2.3),
        ("योजना", 2.0),
    ],
    "general_help": [
        ("help", 1.8),
        ("hello", 1.5),
        ("hi", 1.2),
        ("namaste", 1.5),
        ("నమస్కారం", 1.8),
        ("సహాయం", 1.8),
        ("नमस्ते", 1.8),
        ("मदद", 1.8),
    ],
}


@dataclass
class IntentDetectionResult:
    intent: IntentType
    confidence: float
    is_ambiguous: bool


def normalize_for_intent(text: str) -> str:
    """Normalize whitespace and punctuation while preserving Telugu/Devanagari scripts."""
    cleaned = re.sub(r"[?!.,;:\"'()\[\]{}]+", " ", text.lower())
    return re.sub(r"\s+", " ", cleaned).strip()


def detect_intent(
    text: str,
    previous_intent: IntentType = "general_help",
    is_short_followup: bool = False,
) -> IntentDetectionResult:
    """Deterministic multilingual intent scorer across 12 supported intents."""
    normalized = normalize_for_intent(text)
    if not normalized:
        return IntentDetectionResult(intent="general_help", confidence=0.0, is_ambiguous=True)

    scores: dict[IntentType, float] = {intent: 0.0 for intent in INTENT_RULES}

    for intent, rules in INTENT_RULES.items():
        for phrase, weight in rules:
            if phrase in normalized:
                scores[intent] += weight

    # Comparison phrasing takes priority over multiple scheme-name hits
    if scores["compare_schemes"] >= 2.5:
        scores["compare_schemes"] += 3.0

    # Specific scheme explanation phrasing takes priority over generic document/eligibility words
    if scores["scheme_details"] >= 4.5 and scores["compare_schemes"] < 2.5:
        scores["scheme_details"] += 2.0

    # Domain-specific scheme queries (farmer, healthcare, education, housing, financial)
    # should beat generic "find_government_schemes" when both match.
    for domain_intent in (
        "farmer_schemes",
        "healthcare_schemes",
        "education_schemes",
        "housing_schemes",
        "financial_assistance",
    ):
        if scores[domain_intent] >= 2.4 and scores["find_government_schemes"] > 0:
            scores[domain_intent] += 3.0

    best_intent = max(scores, key=lambda k: scores[k])
    best_score = scores[best_intent]

    if best_score < 1.5:
        if is_short_followup and previous_intent != "general_help":
            return IntentDetectionResult(
                intent=previous_intent,
                confidence=0.6,
                is_ambiguous=False,
            )
        return IntentDetectionResult(
            intent="general_help",
            confidence=best_score / 3.0,
            is_ambiguous=True,
        )

    is_ambiguous = best_intent == "general_help" and best_score < 2.0
    confidence = min(1.0, best_score / 5.0)
    return IntentDetectionResult(
        intent=best_intent,
        confidence=confidence,
        is_ambiguous=is_ambiguous,
    )
