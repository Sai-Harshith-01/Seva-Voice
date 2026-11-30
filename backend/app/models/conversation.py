from typing import Literal
from pydantic import BaseModel, Field
from app.models.eligibility import EligibilityStatus

SupportedLanguage = Literal["te", "hi", "en"]

IntentType = Literal[
    "find_government_schemes",
    "farmer_schemes",
    "healthcare_schemes",
    "education_schemes",
    "housing_schemes",
    "financial_assistance",
    "check_eligibility",
    "required_documents",
    "application_process",
    "scheme_details",
    "compare_schemes",
    "general_help",
]


class ConversationMessageRequest(BaseModel):
    session_id: str | None = Field(default=None, max_length=100)
    message: str = Field(..., min_length=1, max_length=1000)
    language: SupportedLanguage | None = None


class ConversationResetRequest(BaseModel):
    session_id: str = Field(..., min_length=1, max_length=100)


class ConversationContextSnapshot(BaseModel):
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


class MatchedSchemeSummary(BaseModel):
    scheme_id: str
    scheme_name: str
    category: str
    government_level: str
    source_verified: bool
    official_website: str
    recommendation_reason: str | None = None
    eligibility_status: EligibilityStatus = "more_information_required"
    missing_information: list[str] = Field(default_factory=list)
    benefits: str | None = None


class SchemeDetailExplanation(BaseModel):
    scheme_id: str
    scheme_name: str
    purpose: str
    who_can_apply: str
    main_benefits: str
    eligibility_requirements: list[str]
    required_documents: list[str]
    application_steps: str
    official_source: str
    official_website: str
    source_verified: bool
    verification_note: str


class SchemeComparisonItem(BaseModel):
    scheme_id: str
    scheme_name: str
    purpose: str
    target_beneficiaries: str
    main_benefits: str
    eligibility_conditions: list[str]
    application_process: str
    official_website: str
    source_reference: str
    source_verified: bool


class SchemeComparison(BaseModel):
    schemes: list[SchemeComparisonItem]
    eligibility_differences: list[str]
    official_references: list[str]


class ConversationMessageResponse(BaseModel):
    session_id: str
    response_message: str
    detected_intent: IntentType
    language: SupportedLanguage
    matched_schemes: list[MatchedSchemeSummary]
    eligibility_status: EligibilityStatus
    missing_information: list[str]
    next_question: str | None = None
    official_sources: list[str]
    context: ConversationContextSnapshot | None = None
    scheme_detail: SchemeDetailExplanation | None = None
    scheme_comparison: SchemeComparison | None = None
    is_clarification: bool = False
