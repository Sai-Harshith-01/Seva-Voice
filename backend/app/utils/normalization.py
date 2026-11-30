import re

OCCUPATION_ALIASES = {
    "farmer": "farmer",
    "farmers": "farmer",
    "agriculture": "farmer",
    "cultivator": "farmer",
    "rythu": "farmer",
    "kisan": "farmer",
    "student": "student",
    "students": "student",
    "worker": "worker",
    "labourer": "worker",
    "laborer": "worker",
    "artisan": "worker",
    "elderly": "elderly",
    "senior": "elderly",
    "senior citizen": "elderly",
    "retired": "elderly",
    "other": "other",
}

STATE_ALIASES = {
    "ap": "Andhra Pradesh",
    "andhra pradesh": "Andhra Pradesh",
    "andhra": "Andhra Pradesh",
    "all": "All India",
    "all india": "All India",
    "india": "All India",
}

AGE_GROUP_ALIASES = {
    "youth": "youth",
    "young": "youth",
    "18-25": "youth",
    "below 18": "youth",
    "adult": "adult",
    "18-59": "adult",
    "26-59": "adult",
    "senior": "senior",
    "60+": "senior",
    "elderly": "senior",
}

INCOME_ALIASES = {
    "low": "low",
    "bpl": "low",
    "below 1 lakh": "low",
    "lower_middle": "lower_middle",
    "lower middle": "lower_middle",
    "1-3 lakh": "lower_middle",
    "middle": "middle",
    "3-8 lakh": "middle",
    "high": "high",
    "above 8 lakh": "high",
}


def clean_text(value: str) -> str:
    """Collapse extra whitespace and strip leading/trailing spaces."""
    return re.sub(r"\s+", " ", value.strip())


def normalize_occupation(value: str) -> str:
    cleaned = clean_text(value).lower()
    return OCCUPATION_ALIASES.get(cleaned, "other" if cleaned not in OCCUPATION_ALIASES else cleaned)


def normalize_state(value: str) -> str:
    cleaned = clean_text(value).lower()
    if cleaned in STATE_ALIASES:
        return STATE_ALIASES[cleaned]
    return clean_text(value).title()


def normalize_age_group(value: str) -> str:
    cleaned = clean_text(value).lower()
    return AGE_GROUP_ALIASES.get(cleaned, cleaned)


def normalize_income_range(value: str | None) -> str | None:
    if not value:
        return None
    cleaned = clean_text(value).lower()
    return INCOME_ALIASES.get(cleaned, cleaned)
