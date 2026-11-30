import re
from pydantic import BaseModel, ConfigDict, Field, field_validator
from app.utils.normalization import (
    clean_text,
    normalize_age_group,
    normalize_income_range,
    normalize_occupation,
    normalize_state,
)


class UserProfileInput(BaseModel):
    """Non-sensitive citizen profile used for scheme discovery and eligibility matching."""

    model_config = ConfigDict(extra="forbid")

    occupation: str = Field(..., min_length=2, max_length=60)
    state: str = Field(..., min_length=2, max_length=60)
    district: str = Field(..., min_length=2, max_length=80)
    age_group: str = Field(..., min_length=2, max_length=30)
    farmer_category: str | None = Field(default=None, max_length=60)
    income_range: str | None = Field(default=None, max_length=60)
    additional_information: str | None = Field(default=None, max_length=500)

    @field_validator("occupation", "state", "district", "age_group")
    @classmethod
    def non_empty_text(cls, v: str) -> str:
        cleaned = clean_text(v)
        if not cleaned:
            raise ValueError("Field cannot be blank")
        return cleaned

    @field_validator("additional_information")
    @classmethod
    def reject_sensitive_numbers(cls, v: str | None) -> str | None:
        if v is None:
            return None
        cleaned = clean_text(v)
        if re.search(r"\b\d{12}\b", cleaned):
            raise ValueError("Do not include Aadhaar or 12-digit identification numbers.")
        return cleaned


class NormalizedUserProfile(BaseModel):
    occupation: str
    state: str
    district: str
    age_group: str
    farmer_category: str | None = None
    income_range: str | None = None
    additional_information: str | None = None
    privacy_notice: str = (
        "Profile normalized in-memory for scheme matching only. No personal data is persisted."
    )


def normalize_profile(payload: UserProfileInput) -> NormalizedUserProfile:
    return NormalizedUserProfile(
        occupation=normalize_occupation(payload.occupation),
        state=normalize_state(payload.state),
        district=clean_text(payload.district).title(),
        age_group=normalize_age_group(payload.age_group),
        farmer_category=clean_text(payload.farmer_category).lower()
        if payload.farmer_category
        else None,
        income_range=normalize_income_range(payload.income_range),
        additional_information=clean_text(payload.additional_information)
        if payload.additional_information
        else None,
    )
