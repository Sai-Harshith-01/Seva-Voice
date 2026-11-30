from app.models.conversation import (
    ConversationMessageRequest,
    ConversationMessageResponse,
    SupportedLanguage,
)
from app.models.eligibility import EligibilityStatus
from app.models.user import UserProfileInput
from app.services.context_service import (
    contains_sensitive_pattern,
    extract_scheme_mentions,
    get_or_create_session,
    is_short_entity_reply,
    reset_session,
    update_context_from_message,
)
from app.services.eligibility_service import check_eligibility
from app.services.intent_service import detect_intent
from app.services.recommendation_service import recommend_schemes
from app.services.response_service import (
    build_response_text,
    build_scheme_comparison,
    build_scheme_detail_explanation,
    determine_followup_question,
)
from app.services.scheme_service import get_scheme_by_id


def _detect_language(text: str, explicit: SupportedLanguage | None) -> SupportedLanguage:
    if explicit:
        return explicit
    for ch in text:
        code = ord(ch)
        if 0x0C00 <= code <= 0x0C7F:
            return "te"
        if 0x0900 <= code <= 0x097F:
            return "hi"
    return "en"


def reset_conversation_session(session_id: str) -> dict[str, str]:
    reset_session(session_id)
    return {"status": "reset", "session_id": session_id}


def process_conversation_message(
    payload: ConversationMessageRequest,
) -> ConversationMessageResponse:
    session_id, ctx = get_or_create_session(payload.session_id)
    lang = _detect_language(payload.message, payload.language)
    ctx.language = lang
    ctx.history.append(payload.message)

    # Privacy guard: never store or process 12-digit Aadhaar-like numbers
    if contains_sensitive_pattern(payload.message):
        warning = {
            "te": "దయచేసి ఆధార్ నంబర్లు, బ్యాంక్ ఖాతా వివరాలు లేదా పాస్‌వర్డ్‌లను ఇక్కడ పంచుకోకండి. మీ వృత్తి మరియు జిల్లా పేరు మాత్రమే చెప్పండి.",
            "hi": "कृपया आधार नंबर, बैंक खाते का विवरण या पासवर्ड साझा न करें। केवल अपना व्यवसाय और जिला बताएं।",
            "en": "Please do not share Aadhaar numbers, bank account details, or passwords. Only share general details like your state, district, and occupation.",
        }[lang]
        return ConversationMessageResponse(
            session_id=session_id,
            response_message=warning,
            detected_intent=ctx.current_intent,
            language=lang,
            matched_schemes=[],
            eligibility_status="more_information_required",
            missing_information=[],
            next_question=None,
            official_sources=[],
            context=ctx.to_snapshot(),
            is_clarification=True,
        )

    update_context_from_message(payload.message, ctx)
    short_followup = is_short_entity_reply(payload.message)
    intent_result = detect_intent(
        payload.message,
        previous_intent=ctx.current_intent,
        is_short_followup=short_followup,
    )
    intent = intent_result.intent
    ctx.current_intent = intent

    mentioned_ids = extract_scheme_mentions(payload.message)

    # Handle scheme comparison
    comparison = None
    if intent == "compare_schemes":
        compare_ids = mentioned_ids[:3]
        if len(compare_ids) < 2 and ctx.discussed_scheme_id:
            if ctx.discussed_scheme_id not in compare_ids:
                compare_ids.insert(0, ctx.discussed_scheme_id)
        schemes_to_compare = [
            s for sid in compare_ids if (s := get_scheme_by_id(sid)) is not None
        ]
        if len(schemes_to_compare) >= 2:
            comparison = build_scheme_comparison(schemes_to_compare)

    # Handle scheme detail explanation
    detail = None
    if intent == "scheme_details":
        target_id = mentioned_ids[0] if mentioned_ids else ctx.discussed_scheme_id
        if target_id:
            target_scheme = get_scheme_by_id(target_id)
            if target_scheme:
                detail = build_scheme_detail_explanation(target_scheme)

    matched, rec_missing, sources = recommend_schemes(ctx, intent, limit=4)

    next_question, context_missing = determine_followup_question(lang, intent, ctx)
    if intent in ("compare_schemes", "scheme_details", "required_documents", "application_process"):
        next_question = None

    missing_info = list(dict.fromkeys(context_missing + rec_missing))

    eligibility_status: EligibilityStatus = "more_information_required"
    if ctx.state and ctx.district and ctx.occupation:
        elig = check_eligibility(
            UserProfileInput(
                occupation=ctx.occupation,
                state=ctx.state,
                district=ctx.district,
                age_group=ctx.age_group or ("youth" if ctx.occupation == "student" else "adult"),
                farmer_category=ctx.farmer_category,
                income_range=ctx.income_range,
            )
        )
        eligibility_status = elig.overall_status

    response_msg = build_response_text(
        lang=lang,
        intent=intent,
        ctx=ctx,
        matched=matched,
        next_question=next_question,
        is_clarification=intent_result.is_ambiguous,
        detail=detail,
        comparison=comparison,
    )

    return ConversationMessageResponse(
        session_id=session_id,
        response_message=response_msg,
        detected_intent=intent,
        language=lang,
        matched_schemes=matched,
        eligibility_status=eligibility_status,
        missing_information=missing_info,
        next_question=next_question,
        official_sources=sources,
        context=ctx.to_snapshot(),
        scheme_detail=detail,
        scheme_comparison=comparison,
        is_clarification=intent_result.is_ambiguous,
    )
