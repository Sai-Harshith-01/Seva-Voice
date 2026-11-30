from app.models.conversation import (
    IntentType,
    MatchedSchemeSummary,
    SchemeComparison,
    SchemeComparisonItem,
    SchemeDetailExplanation,
    SupportedLanguage,
)
from app.models.scheme import Scheme
from app.services.context_service import ConversationContext


def build_scheme_detail_explanation(scheme: Scheme) -> SchemeDetailExplanation:
    verification_note = (
        f"Verified against {scheme.source_reference} (last checked {scheme.last_verified_date})."
        if scheme.source_verified
        else "Demonstration record: exact benefits and rules require local official verification."
    )
    return SchemeDetailExplanation(
        scheme_id=scheme.scheme_id,
        scheme_name=scheme.scheme_name,
        purpose=scheme.description or "Needs verification",
        who_can_apply=scheme.target_beneficiaries or "Needs verification",
        main_benefits=scheme.benefits or "Needs verification",
        eligibility_requirements=scheme.eligibility_conditions or ["Needs verification"],
        required_documents=scheme.required_documents or ["Needs verification"],
        application_steps=scheme.application_process or "Needs verification",
        official_source=scheme.source_reference,
        official_website=scheme.official_website,
        source_verified=scheme.source_verified,
        verification_note=verification_note,
    )


def build_scheme_comparison(schemes: list[Scheme]) -> SchemeComparison:
    items = [
        SchemeComparisonItem(
            scheme_id=s.scheme_id,
            scheme_name=s.scheme_name,
            purpose=s.description,
            target_beneficiaries=s.target_beneficiaries,
            main_benefits=s.benefits,
            eligibility_conditions=s.eligibility_conditions,
            application_process=s.application_process,
            official_website=s.official_website,
            source_reference=s.source_reference,
            source_verified=s.source_verified,
        )
        for s in schemes
    ]

    differences: list[str] = []
    for s in schemes:
        level = "Central Government" if s.government_level == "central" else f"State ({', '.join(s.applicable_states)})"
        cond = s.eligibility_conditions[0] if s.eligibility_conditions else "Needs verification"
        differences.append(f"{s.scheme_name}: {level} — {cond}")

    refs = list(dict.fromkeys(s.source_reference for s in schemes))
    return SchemeComparison(
        schemes=items,
        eligibility_differences=differences,
        official_references=refs,
    )


def determine_followup_question(
    lang: SupportedLanguage,
    intent: IntentType,
    ctx: ConversationContext,
) -> tuple[str | None, list[str]]:
    """Ask only the next relevant missing question based on intent & known context."""
    missing: list[str] = []

    if intent == "education_schemes" or ctx.occupation == "student":
        if not ctx.education_level:
            missing.append("education_level")
            return {
                "te": "మీరు పాఠశాల (9–12వ తరగతి) విద్యార్థా లేదా కళాశాల/డిగ్రీ చదువుతున్నారా?",
                "hi": "क्या आप स्कूल (कक्षा 9–12) के छात्र हैं या कॉलेज/डिग्री की पढ़ाई कर रहे हैं?",
                "en": "Are you studying in school (Classes 9–12) or pursuing a college/post-matric course?",
            }[lang], missing
        if not ctx.state:
            missing.append("state")
            return {
                "te": "మీరు ఏ రాష్ట్రానికి చెందినవారు?",
                "hi": "आप किस राज्य के निवासी हैं?",
                "en": "Which state are you applying from?",
            }[lang], missing
        return None, missing

    if intent == "healthcare_schemes":
        if not ctx.healthcare_need:
            missing.append("healthcare_need")
            return {
                "te": "మీరు ఆరోగ్య బీమా కార్డు కోసం చూస్తున్నారా లేదా ఆసుపత్రి చికిత్స సహాయం కోసమా?",
                "hi": "क्या आप स्वास्थ्य बीमा कार्ड या अस्पताल में इलाज की सहायता खोज रहे हैं?",
                "en": "Are you looking for health insurance coverage or hospital treatment assistance?",
            }[lang], missing
        if not ctx.state:
            missing.append("state")
            return {
                "te": "మీరు ఏ రాష్ట్రానికి చెందినవారు?",
                "hi": "आप किस राज्य से आवेदन कर रहे हैं?",
                "en": "Which state are you applying from?",
            }[lang], missing
        return None, missing

    if intent == "housing_schemes":
        if not ctx.housing_area:
            missing.append("housing_area")
            return {
                "te": "మీరు గ్రామీణ గృహ నిర్మాణ పథకం కోసం చూస్తున్నారా లేదా పట్టణ ప్రాంతం కోసమా?",
                "hi": "क्या आप ग्रामीण आवास सहायता या शहरी आवास योजना खोज रहे हैं?",
                "en": "Are you looking for rural housing assistance or urban housing assistance?",
            }[lang], missing
        if not ctx.state:
            missing.append("state")
            return {
                "te": "మీరు ఏ రాష్ట్రానికి చెందినవారు?",
                "hi": "आप किस राज्य में रहते हैं?",
                "en": "Which state do you live in?",
            }[lang], missing
        return None, missing

    # General, Farmer, or Eligibility flow
    if not ctx.state:
        missing.append("state")
        return {
            "te": "మీరు ఏ రాష్ట్రానికి చెందినవారు?",
            "hi": "आप किस राज्य के निवासी हैं?",
            "en": "Which state do you live in?",
        }[lang], missing

    if not ctx.district:
        missing.append("district")
        return {
            "te": "మీ జిల్లా ఏది?",
            "hi": "आपका जिला कौन सा है?",
            "en": "Which district do you live in?",
        }[lang], missing

    if not ctx.occupation and intent != "farmer_schemes":
        missing.append("occupation")
        return {
            "te": "మీరు రైతునా లేదా ఇతర వృత్తిలో ఉన్నారా?",
            "hi": "क्या आप किसान हैं या कोई अन्य व्यवसाय करते हैं?",
            "en": "Are you a farmer, student, worker, or another occupation?",
        }[lang], missing

    if (intent == "farmer_schemes" or ctx.occupation == "farmer") and not ctx.farmer_category:
        missing.append("farmer_category")
        return {
            "te": "మీరు చిన్న/సన్నకారు రైతునా లేదా కౌలు రైతునా?",
            "hi": "क्या आप छोटे/सीमांत किसान हैं या किरायेदार किसान?",
            "en": "Are you a small/marginal landholding farmer or a tenant farmer?",
        }[lang], missing

    return None, missing


def build_response_text(
    lang: SupportedLanguage,
    intent: IntentType,
    ctx: ConversationContext,
    matched: list[MatchedSchemeSummary],
    next_question: str | None,
    is_clarification: bool,
    detail: SchemeDetailExplanation | None = None,
    comparison: SchemeComparison | None = None,
) -> str:
    if is_clarification:
        return {
            "te": "దయచేసి కొంచెం స్పష్టంగా చెప్పండి — మీరు రైతులు, ఆరోగ్యం, విద్య, గృహ నిర్మాణం లేదా ఆర్థిక సహాయ పథకాలలో దేని గురించి తెలుసుకోవాలనుకుంటున్నారు?",
            "hi": "कृपया स्पष्ट करें — आप किसान, स्वास्थ्य, शिक्षा, आवास या आर्थिक सहायता में से किस योजना के बारे में जानना चाहते हैं?",
            "en": "Could you clarify what you are looking for — schemes for farmers, healthcare, education, housing, or financial assistance?",
        }[lang]

    if comparison and len(comparison.schemes) >= 2:
        names = " vs ".join(s.scheme_name for s in comparison.schemes)
        return {
            "te": f"ఈ పథకాల పోలిక ఇక్కడ ఉంది ({names}). పూర్తి అర్హత మరియు ప్రయోజనాల వివరాలను క్రింద చూడండి.",
            "hi": f"इन योजनाओं की तुलना नीचे दी गई है ({names})। लाभ और पात्रता के अंतर देखें।",
            "en": f"Here is a grounded comparison of {names} based on our scheme database.",
        }[lang]

    if detail:
        unverified_note = (
            ""
            if detail.source_verified
            else {
                "te": " (గమనిక: ఇది నమూనా/డెమో రికార్డు — స్థానిక కార్యాలయంలో నిర్ధారించండి.)",
                "hi": " (नोट: यह एक डेमो रिकॉर्ड है — कृपया स्थानीय कार्यालय में पुष्टि करें।)",
                "en": " (Note: This is a demonstration record — verify locally.)",
            }[lang]
        )
        return {
            "te": f"{detail.scheme_name} వివరాలు క్రింద ఇవ్వబడ్డాయి.{unverified_note}",
            "hi": f"{detail.scheme_name} का विवरण नीचे दिया गया है।{unverified_note}",
            "en": f"Here are the structured details for {detail.scheme_name}.{unverified_note}",
        }[lang]

    if intent == "required_documents":
        names = ", ".join(s.scheme_name for s in matched[:2])
        return {
            "te": f"సంబంధిత పథకాల ({names}) కోసం సాధారణంగా ఆధార్ కార్డు, బ్యాంక్ పాస్‌బుక్ మరియు సంబంధిత భూమి/ఆదాయ ధృవీకరణ పత్రాలు అవసరం. అధికారిక వెబ్‌సైట్‌లో పూర్తి జాబితాను తనిఖీ చేయండి.",
            "hi": f"संबंधित योजनाओं ({names}) के लिए आमतौर पर आधार कार्ड, बैंक पासबुक और भूमि/आय प्रमाण पत्र आवश्यक होते हैं।",
            "en": f"For {names}, commonly required documents include Aadhaar Card, bank account details, and relevant land or income proof. Check each scheme card for the exact list.",
        }[lang]

    if intent == "application_process":
        names = ", ".join(s.scheme_name for s in matched[:2])
        return {
            "te": f"{names} కోసం మీ సమీపంలోని రైతు భరోసా కేంద్రం (RBK), గ్రామ/వార్డు సచివాలయం లేదా అధికారిక పోర్టల్ ద్వారా దరఖాస్తు చేసుకోవచ్చు.",
            "hi": f"{names} के लिए आप नजदीकी CSC, ग्राम सचिवालय या आधिकारिक सरकारी पोर्टल से आवेदन कर सकते हैं।",
            "en": f"You can apply for {names} through the official scheme portal, a Common Service Centre (CSC), or your local Grama Sachivalayam / RBK.",
        }[lang]

    scheme_names = ", ".join(s.scheme_name for s in matched[:3])

    if next_question and not (ctx.state and ctx.district and ctx.occupation):
        # Conversational step-by-step discovery
        return next_question

    base_intro = {
        "te": "మీ వివరాల ఆధారంగా మీకు సరిపోయే పథకాలను పరిశీలిస్తున్నాను.",
        "hi": "आपकी जानकारी के आधार पर उपयुक्त सरकारी योजनाएँ खोज रहा हूँ।",
        "en": "I am checking government schemes relevant to your details.",
    }[lang]

    if scheme_names:
        followup_suffix = f" {next_question}" if next_question else ""
        return {
            "te": f"{base_intro} సంబంధిత పథకాలు: {scheme_names}.{followup_suffix}",
            "hi": f"{base_intro} संभावित योजनाएँ: {scheme_names}।{followup_suffix}",
            "en": f"{base_intro} Relevant schemes: {scheme_names}.{followup_suffix}",
        }[lang]

    return base_intro
