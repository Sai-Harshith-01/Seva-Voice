from app.models.eligibility import (
    EligibilityCheckResponse,
    EligibilityStatus,
    SchemeEligibilityResult,
)
from app.models.scheme import Scheme
from app.models.user import NormalizedUserProfile, UserProfileInput, normalize_profile
from app.services.scheme_service import get_all_schemes


def _evaluate_scheme(scheme: Scheme, profile: NormalizedUserProfile) -> SchemeEligibilityResult:
    """Evaluate a single scheme against a normalized user profile with explainable reasons."""
    missing: list[str] = []
    rules = scheme.eligibility_rules

    # Check state applicability
    applicable_lower = [s.lower() for s in scheme.applicable_states]
    state_matches = (
        "all india" in applicable_lower or profile.state.lower() in applicable_lower
    )

    if not state_matches:
        return SchemeEligibilityResult(
            scheme_id=scheme.scheme_id,
            scheme_name=scheme.scheme_name,
            category=scheme.category,
            government_level=scheme.government_level,
            status="criteria_not_matched",
            reason=(
                f"This scheme applies to {', '.join(scheme.applicable_states)}, "
                f"whereas your profile state is {profile.state}."
            ),
            missing_information=[],
            required_documents=scheme.required_documents,
            application_process=scheme.application_process,
            official_website=scheme.official_website,
            source_reference=scheme.source_reference,
            source_verified=scheme.source_verified,
        )

    if rules is None:
        return SchemeEligibilityResult(
            scheme_id=scheme.scheme_id,
            scheme_name=scheme.scheme_name,
            category=scheme.category,
            government_level=scheme.government_level,
            status="more_information_required",
            reason="Structured eligibility rules are not available; verify directly with official source.",
            missing_information=["official_verification"],
            required_documents=scheme.required_documents,
            application_process=scheme.application_process,
            official_website=scheme.official_website,
            source_reference=scheme.source_reference,
            source_verified=scheme.source_verified,
        )

    # Check occupation match
    if rules.occupations and profile.occupation not in rules.occupations:
        return SchemeEligibilityResult(
            scheme_id=scheme.scheme_id,
            scheme_name=scheme.scheme_name,
            category=scheme.category,
            government_level=scheme.government_level,
            status="criteria_not_matched",
            reason=(
                f"Target occupations for this scheme are {', '.join(rules.occupations)}, "
                f"which does not match '{profile.occupation}'."
            ),
            missing_information=[],
            required_documents=scheme.required_documents,
            application_process=scheme.application_process,
            official_website=scheme.official_website,
            source_reference=scheme.source_reference,
            source_verified=scheme.source_verified,
        )

    # Check age group match
    if rules.age_groups and profile.age_group not in rules.age_groups:
        return SchemeEligibilityResult(
            scheme_id=scheme.scheme_id,
            scheme_name=scheme.scheme_name,
            category=scheme.category,
            government_level=scheme.government_level,
            status="criteria_not_matched",
            reason=(
                f"Age group '{profile.age_group}' is outside the scheme's target groups "
                f"({', '.join(rules.age_groups)})."
            ),
            missing_information=[],
            required_documents=scheme.required_documents,
            application_process=scheme.application_process,
            official_website=scheme.official_website,
            source_reference=scheme.source_reference,
            source_verified=scheme.source_verified,
        )

    # Check income exclusions or allowed ranges
    if rules.income_excluded and profile.income_range in rules.income_excluded:
        return SchemeEligibilityResult(
            scheme_id=scheme.scheme_id,
            scheme_name=scheme.scheme_name,
            category=scheme.category,
            government_level=scheme.government_level,
            status="criteria_not_matched",
            reason=f"Income range '{profile.income_range}' falls under exclusion criteria.",
            missing_information=[],
            required_documents=scheme.required_documents,
            application_process=scheme.application_process,
            official_website=scheme.official_website,
            source_reference=scheme.source_reference,
            source_verified=scheme.source_verified,
        )

    if rules.income_allowed:
        if not profile.income_range:
            missing.append("income_range")
        elif profile.income_range not in rules.income_allowed:
            return SchemeEligibilityResult(
                scheme_id=scheme.scheme_id,
                scheme_name=scheme.scheme_name,
                category=scheme.category,
                government_level=scheme.government_level,
                status="criteria_not_matched",
                reason=(
                    f"Income range '{profile.income_range}' does not match eligible brackets "
                    f"({', '.join(rules.income_allowed)})."
                ),
                missing_information=[],
                required_documents=scheme.required_documents,
                application_process=scheme.application_process,
                official_website=scheme.official_website,
                source_reference=scheme.source_reference,
                source_verified=scheme.source_verified,
            )

    if rules.requires_farmer_category and not profile.farmer_category:
        missing.append("farmer_category")

    if not scheme.source_verified:
        missing.append("local_official_verification")

    if missing:
        status: EligibilityStatus = "more_information_required"
        reason = (
            f"Matches your {profile.occupation} profile in {profile.state}, "
            f"but additional details ({', '.join(missing)}) are needed before assessing full relevance."
        )
    else:
        status = "potentially_eligible"
        reason = (
            f"Your profile ({profile.occupation}, {profile.age_group}, {profile.state}) "
            f"aligns with the primary criteria for this scheme. Official portal verification is still required."
        )

    return SchemeEligibilityResult(
        scheme_id=scheme.scheme_id,
        scheme_name=scheme.scheme_name,
        category=scheme.category,
        government_level=scheme.government_level,
        status=status,
        reason=reason,
        missing_information=missing,
        required_documents=scheme.required_documents,
        application_process=scheme.application_process,
        official_website=scheme.official_website,
        source_reference=scheme.source_reference,
        source_verified=scheme.source_verified,
    )


def check_eligibility(
    profile_input: UserProfileInput,
    additional_information: str | None = None,
) -> EligibilityCheckResponse:
    """Evaluate all schemes against user profile and return relevant recommendations first."""
    if additional_information and not profile_input.additional_information:
        profile_input = profile_input.model_copy(
            update={"additional_information": additional_information}
        )

    normalized = normalize_profile(profile_input)
    schemes = get_all_schemes()

    results = [_evaluate_scheme(scheme, normalized) for scheme in schemes]

    # Prioritize potentially_eligible, then more_information_required, exclude unmatched unless none match
    relevant = [r for r in results if r.status != "criteria_not_matched"]
    status_order = {"potentially_eligible": 0, "more_information_required": 1}
    relevant.sort(key=lambda r: (status_order.get(r.status, 2), not r.source_verified))

    if any(r.status == "potentially_eligible" for r in relevant):
        overall_status: EligibilityStatus = "potentially_eligible"
    elif any(r.status == "more_information_required" for r in relevant):
        overall_status = "more_information_required"
    else:
        overall_status = "criteria_not_matched"

    return EligibilityCheckResponse(
        normalized_profile=normalized,
        overall_status=overall_status,
        disclaimer=(
            "Rule-based guidance only. This assessment does not guarantee official approval "
            "or benefit disbursement. Please confirm eligibility with the official portal or local office."
        ),
        matched_schemes=relevant,
    )
