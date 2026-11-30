from app.models.scheme import Scheme, SchemeListResponse
from app.services.scheme_service import get_all_schemes
from app.utils.normalization import clean_text, normalize_occupation, normalize_state


def search_schemes(
    q: str | None = None,
    state: str | None = None,
    category: str | None = None,
    occupation: str | None = None,
    page: int = 1,
    limit: int = 20,
) -> SchemeListResponse:
    """Filter and paginate schemes with case-insensitive keyword and metadata matching."""
    schemes = get_all_schemes()
    filtered: list[Scheme] = []

    norm_state = normalize_state(state) if state and clean_text(state) else None
    norm_category = clean_text(category).lower() if category and clean_text(category) else None
    norm_occupation = (
        normalize_occupation(occupation) if occupation and clean_text(occupation) else None
    )
    query = clean_text(q).lower() if q and clean_text(q) else None

    for scheme in schemes:
        if norm_state and norm_state != "All India":
            applicable_lower = [s.lower() for s in scheme.applicable_states]
            if "all india" not in applicable_lower and norm_state.lower() not in applicable_lower:
                continue

        if norm_category:
            if scheme.category.lower() != norm_category:
                continue

        if norm_occupation:
            rules = scheme.eligibility_rules
            rule_occupations = [o.lower() for o in rules.occupations] if rules else []
            text_blob = f"{scheme.target_beneficiaries} {scheme.description}".lower()
            if norm_occupation not in rule_occupations and norm_occupation not in text_blob:
                continue

        if query:
            searchable = " ".join(
                [
                    scheme.scheme_id,
                    scheme.scheme_name,
                    scheme.description,
                    scheme.category,
                    scheme.target_beneficiaries,
                    " ".join(scheme.applicable_states),
                    " ".join(scheme.eligibility_conditions),
                ]
            ).lower()
            tokens = [tok for tok in query.split(" ") if tok]
            if not all(tok in searchable for tok in tokens):
                continue

        filtered.append(scheme)

    total = len(filtered)
    start = (page - 1) * limit
    end = start + limit
    paginated = filtered[start:end]

    return SchemeListResponse(
        total=total,
        page=page,
        limit=limit,
        schemes=paginated,
    )
