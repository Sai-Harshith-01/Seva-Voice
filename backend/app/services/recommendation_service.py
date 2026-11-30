from app.models.conversation import IntentType, MatchedSchemeSummary
from app.models.eligibility import SchemeEligibilityResult
from app.models.scheme import Scheme
from app.models.user import UserProfileInput, normalize_profile
from app.services.context_service import ConversationContext
from app.services.eligibility_service import _evaluate_scheme
from app.services.scheme_service import get_all_schemes

INTENT_CATEGORY_MAP: dict[IntentType, str] = {
    "farmer_schemes": "agriculture",
    "healthcare_schemes": "healthcare",
    "education_schemes": "education",
    "housing_schemes": "housing",
    "financial_assistance": "financial_assistance",
}


def recommend_schemes(
    ctx: ConversationContext,
    intent: IntentType,
    limit: int = 4,
) -> tuple[list[MatchedSchemeSummary], list[str], list[str]]:
    """
    Transparently rank schemes using state, occupation, age group, income,
    expressed interest, and verified eligibility criteria.
    Excludes schemes when verified criteria clearly contradict the profile.
    """
    schemes = get_all_schemes()

    profile_input = UserProfileInput(
        occupation=ctx.occupation or "other",
        state=ctx.state or "Andhra Pradesh",
        district=ctx.district or "Pending",
        age_group=ctx.age_group or ("youth" if ctx.occupation == "student" else "adult"),
        farmer_category=ctx.farmer_category,
        income_range=ctx.income_range,
    )
    normalized = normalize_profile(profile_input)

    target_category = INTENT_CATEGORY_MAP.get(intent)
    scored: list[tuple[float, Scheme, SchemeEligibilityResult, str]] = []

    for scheme in schemes:
        eval_res = _evaluate_scheme(scheme, normalized)

        # Exclude schemes when verified criteria clearly contradict supplied profile
        if eval_res.status == "criteria_not_matched":
            # Only keep if user explicitly asked about that category and occupation wasn't set yet
            if not (target_category and scheme.category == target_category and ctx.occupation is None):
                continue

        # Internal explainable ranking score (not exposed as an official probability)
        score = 0.0
        reasons: list[str] = []

        if ctx.state and ctx.state in scheme.applicable_states:
            score += 3.0
            reasons.append(f"Applicable in {ctx.state}")
        elif "All India" in scheme.applicable_states:
            score += 2.0
            reasons.append("National central scheme")

        if target_category and scheme.category == target_category:
            score += 4.0
            reasons.append(f"Matches your interest in {scheme.category.replace('_', ' ')}")

        if ctx.occupation and scheme.eligibility_rules:
            if ctx.occupation in scheme.eligibility_rules.occupations:
                score += 3.0
                reasons.append(f"Relevant for {ctx.occupation}s")

        if ctx.housing_area == "rural" and scheme.scheme_id == "pmay-gramin":
            score += 3.0
            reasons.append("Focused on rural housing")
        elif ctx.housing_area == "urban" and scheme.scheme_id == "pmay-urban":
            score += 3.0
            reasons.append("Focused on urban housing")

        if eval_res.status == "potentially_eligible":
            score += 2.0
        elif eval_res.status == "more_information_required":
            score += 1.0

        if scheme.source_verified:
            score += 1.0
        else:
            reasons.append("Demonstration record — verify locally")

        if not reasons:
            reasons.append(eval_res.reason)

        scored.append((score, scheme, eval_res, "; ".join(reasons)))

    scored.sort(key=lambda item: item[0], reverse=True)
    top_items = scored[:limit]

    summaries: list[MatchedSchemeSummary] = []
    all_missing: list[str] = []
    sources: list[str] = []

    for _, scheme, eval_res, reason in top_items:
        summaries.append(
            MatchedSchemeSummary(
                scheme_id=scheme.scheme_id,
                scheme_name=scheme.scheme_name,
                category=scheme.category,
                government_level=scheme.government_level,
                source_verified=scheme.source_verified,
                official_website=scheme.official_website,
                recommendation_reason=reason,
                eligibility_status=eval_res.status,
                missing_information=eval_res.missing_information,
                benefits=scheme.benefits,
            )
        )
        for m in eval_res.missing_information:
            if m not in all_missing:
                all_missing.append(m)
        if scheme.source_reference not in sources:
            sources.append(scheme.source_reference)

    return summaries, all_missing, sources
