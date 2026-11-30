from typing import Literal
from pydantic import BaseModel, Field
from app.models.user import UserProfileInput, NormalizedUserProfile

EligibilityStatus = Literal[
    "potentially_eligible",
    "more_information_required",
    "criteria_not_matched",
]


class EligibilityCheckRequest(BaseModel):
    profile: UserProfileInput
    additional_information: str | None = Field(default=None, max_length=500)


class SchemeEligibilityResult(BaseModel):
    scheme_id: str
    scheme_name: str
    category: str
    government_level: str
    status: EligibilityStatus
    reason: str
    missing_information: list[str]
    required_documents: list[str]
    application_process: str
    official_website: str
    source_reference: str
    source_verified: bool


class EligibilityCheckResponse(BaseModel):
    normalized_profile: NormalizedUserProfile
    overall_status: EligibilityStatus
    disclaimer: str
    matched_schemes: list[SchemeEligibilityResult]
