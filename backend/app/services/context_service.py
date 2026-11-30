import re
import uuid
from dataclasses import dataclass, field
from app.models.conversation import (
    ConversationContextSnapshot,
    IntentType,
    SupportedLanguage,
)

STATE_ENTITY_MAP: dict[str, str] = {
    "andhra pradesh": "Andhra Pradesh",
    "andhra": "Andhra Pradesh",
    "ఆంధ్రప్రదేశ్": "Andhra Pradesh",
    "ఆంధ్ర": "Andhra Pradesh",
    "आंध्र प्रदेश": "Andhra Pradesh",
    "telangana": "Telangana",
    "తెలంగాణ": "Telangana",
    "तेलंगाना": "Telangana",
    "tamil nadu": "Tamil Nadu",
    "karnataka": "Karnataka",
    "maharashtra": "Maharashtra",
    "all india": "All India",
}

DISTRICT_ENTITY_MAP: dict[str, str] = {
    "anantapur": "Anantapur",
    "ananthapuramu": "Anantapur",
    "అనంతపురం": "Anantapur",
    "अनंतपुर": "Anantapur",
    "guntur": "Guntur",
    "గుంటూరు": "Guntur",
    "गुंटूर": "Guntur",
    "chittoor": "Chittoor",
    "చిత్తూరు": "Chittoor",
    "kurnool": "Kurnool",
    "కర్నూలు": "Kurnool",
    "nellore": "Nellore",
    "నెల్లూరు": "Nellore",
    "tirupati": "Tirupati",
    "తిరుపతి": "Tirupati",
    "vijayawada": "Vijayawada",
    "విజయవాడ": "Vijayawada",
    "visakhapatnam": "Visakhapatnam",
    "విశాఖపట్నం": "Visakhapatnam",
    "krishna": "Krishna",
    "కృష్ణా": "Krishna",
    "kadapa": "Kadapa",
    "కడప": "Kadapa",
    "prakasam": "Prakasam",
    "srikakulam": "Srikakulam",
    "vizianagaram": "Vizianagaram",
    "east godavari": "East Godavari",
    "west godavari": "West Godavari",
    "kakinada": "Kakinada",
}

SCHEME_ALIAS_MAP: dict[str, str] = {
    "pm-kisan": "pm-kisan",
    "pm kisan": "pm-kisan",
    "పీఎం కిసాన్": "pm-kisan",
    "पीएम किसान": "pm-kisan",
    "pmfby": "pmfby",
    "fasal bima": "pmfby",
    "ఫసల్ బీమా": "pmfby",
    "फसल बीमा": "pmfby",
    "kcc": "kcc-scheme",
    "kisan credit card": "kcc-scheme",
    "rythu bharosa": "ap-farmer-support-demo",
    "రైతు భరోసా": "ap-farmer-support-demo",
    "ayushman": "ayushman-bharat-pmjay",
    "pmjay": "ayushman-bharat-pmjay",
    "pm-jay": "ayushman-bharat-pmjay",
    "ఆయుష్మాన్": "ayushman-bharat-pmjay",
    "आयुष्मान": "ayushman-bharat-pmjay",
    "vaidya seva": "ap-ntr-vaidya-seva-demo",
    "arogyasri": "ap-ntr-vaidya-seva-demo",
    "ఆరోగ్యశ్రీ": "ap-ntr-vaidya-seva-demo",
    "nmms": "nsp-nmms",
    "nmmss": "nsp-nmms",
    "vidya deevena": "ap-post-matric-demo",
    "విద్యా దీవెన": "ap-post-matric-demo",
    "pmay-g": "pmay-gramin",
    "pmay gramin": "pmay-gramin",
    "pmay-u": "pmay-urban",
    "pmay urban": "pmay-urban",
    "mudra": "pm-mudra-yojana",
    "pmmy": "pm-mudra-yojana",
    "atal pension": "atal-pension-yojana",
    "apy": "atal-pension-yojana",
    "mgnrega": "mgnrega",
    "nrega": "mgnrega",
}

CORRECTION_MARKERS = [
    "actually",
    "correction",
    "instead",
    "change",
    "not ",
    "wrong",
    "కాదు",
    "మార్చండి",
    "అసలు",
    "नहीं",
    "बदल",
    "असली",
]


@dataclass
class ConversationContext:
    language: SupportedLanguage = "te"
    state: str | None = None
    district: str | None = None
    occupation: str | None = None
    farmer_category: str | None = None
    age_group: str | None = None
    income_range: str | None = None
    education_level: str | None = None
    healthcare_need: str | None = None
    housing_area: str | None = None
    discussed_scheme_id: str | None = None
    current_intent: IntentType = "general_help"
    history: list[str] = field(default_factory=list)

    def to_snapshot(self) -> ConversationContextSnapshot:
        return ConversationContextSnapshot(
            state=self.state,
            district=self.district,
            occupation=self.occupation,
            farmer_category=self.farmer_category,
            age_group=self.age_group,
            income_range=self.income_range,
            education_level=self.education_level,
            healthcare_need=self.healthcare_need,
            housing_area=self.housing_area,
            discussed_scheme_id=self.discussed_scheme_id,
            current_intent=self.current_intent,
        )


_SESSIONS: dict[str, ConversationContext] = {}


def get_or_create_session(session_id: str | None) -> tuple[str, ConversationContext]:
    sid = session_id or str(uuid.uuid4())
    ctx = _SESSIONS.setdefault(sid, ConversationContext())
    return sid, ctx


def reset_session(session_id: str) -> None:
    _SESSIONS[session_id] = ConversationContext()


def contains_sensitive_pattern(text: str) -> bool:
    """Detect Aadhaar/bank-like digit sequences or explicit password/OTP/IFSC sharing."""
    if re.search(r"\b\d{12,18}\b", text):
        return True
    lower = text.lower()
    sensitive_markers = [
        "password is",
        "my password",
        "bank account number",
        "account number is",
        "ifsc code",
        "otp is",
    ]
    return any(marker in lower for marker in sensitive_markers)


def extract_scheme_mentions(text: str) -> list[str]:
    lower = text.lower()
    found: list[str] = []
    for alias, scheme_id in SCHEME_ALIAS_MAP.items():
        if alias in lower and scheme_id not in found:
            found.append(scheme_id)
    return found


def is_short_entity_reply(text: str) -> bool:
    words = [w for w in re.split(r"\s+", text.strip()) if w]
    return 0 < len(words) <= 4


def update_context_from_message(text: str, ctx: ConversationContext) -> None:
    """Extract non-sensitive profile entities and support user corrections."""
    lower = text.lower()
    is_correction = any(marker in lower for marker in CORRECTION_MARKERS)

    # State extraction (allows overwriting on correction or explicit mention)
    for alias, normalized_state in STATE_ENTITY_MAP.items():
        if alias in lower:
            if ctx.state != normalized_state or is_correction:
                ctx.state = normalized_state
            break

    # District extraction
    for alias, normalized_district in DISTRICT_ENTITY_MAP.items():
        if alias in lower:
            ctx.district = normalized_district
            if not ctx.state:
                ctx.state = "Andhra Pradesh"
            break

    # Occupation extraction (supports correction)
    if any(k in lower for k in ["student", "విద్యార్థి", "छात्र"]):
        ctx.occupation = "student"
        if is_correction:
            ctx.farmer_category = None
    elif any(k in lower for k in ["farmer", "rythu", "kisan", "రైతు", "किसान"]):
        ctx.occupation = "farmer"
    elif any(k in lower for k in ["elderly", "senior", "వృద్ధ", "बुजुर्ग"]):
        ctx.occupation = "elderly"
        ctx.age_group = "senior"
    elif any(k in lower for k in ["worker", "labour", "కూలీ", "मज़दूर"]):
        ctx.occupation = "worker"

    # Farmer category
    if any(k in lower for k in ["small", "marginal", "చిన్న", "సన్నకారు", "छोटा", "सीमांत"]):
        ctx.farmer_category = "small_and_marginal"
    elif any(k in lower for k in ["tenant", "కౌలు", "किरायेदार"]):
        ctx.farmer_category = "tenant"

    # Age group
    if any(k in lower for k in ["60+", "senior", "elderly", "వృద్ధ", "बुजुर्ग"]):
        ctx.age_group = "senior"
    elif any(k in lower for k in ["school", "class", "college", "youth", "పాఠశాల", "కళాశాల", "स्कूल", "कॉलेज"]):
        ctx.age_group = "youth"
    elif ctx.age_group is None and ctx.occupation in ("farmer", "worker"):
        ctx.age_group = "adult"

    # Voluntary income range
    if any(k in lower for k in ["bpl", "low income", "poor", "పేద", "गरीब"]):
        ctx.income_range = "low"
    elif any(k in lower for k in ["middle income", "middle class"]):
        ctx.income_range = "middle"

    # Education level
    if any(k in lower for k in ["school", "class 8", "class 9", "class 10", "పాఠశాల", "स्कूल"]):
        ctx.education_level = "school"
    elif any(k in lower for k in ["college", "degree", "btech", "polytechnic", "iti", "కళాశాల", "कॉलेज"]):
        ctx.education_level = "post_matric"

    # Healthcare need
    if any(k in lower for k in ["insurance", "card", "బీమా", "बीमा"]):
        ctx.healthcare_need = "insurance"
    elif any(k in lower for k in ["hospital", "treatment", "surgery", "చికిత్స", "ఆసుపత్రి", "इलाज", "अस्पताल"]):
        ctx.healthcare_need = "treatment"

    # Housing area
    if any(k in lower for k in ["rural", "village", "gramin", "గ్రామీణ", "గ్రామం", "ग्रामीण", "गांव"]):
        ctx.housing_area = "rural"
    elif any(k in lower for k in ["urban", "city", "town", "పట్టణ", "నగరం", "शहरी", "शहर"]):
        ctx.housing_area = "urban"

    # Track discussed scheme
    mentioned = extract_scheme_mentions(text)
    if mentioned:
        ctx.discussed_scheme_id = mentioned[0]
