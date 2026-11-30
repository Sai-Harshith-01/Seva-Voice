from typing import Literal
from pydantic import BaseModel, Field

SchemeCategory = Literal[
    "agriculture",
    "healthcare",
    "education",
    "housing",
    "financial_assistance",
    "welfare",
]
GovernmentLevel = Literal["central", "state"]


class EligibilityRules(BaseModel):
    occupations: list[str] = Field(default_factory=list)
    age_groups: list[str] = Field(default_factory=list)
    requires_farmer_category: bool = False
    income_allowed: list[str] = Field(default_factory=list)
    income_excluded: list[str] = Field(default_factory=list)


class Scheme(BaseModel):
    scheme_id: str
    scheme_name: str
    description: str
    category: SchemeCategory
    government_level: GovernmentLevel
    applicable_states: list[str]
    target_beneficiaries: str
    eligibility_conditions: list[str]
    eligibility_rules: EligibilityRules | None = None
    benefits: str
    required_documents: list[str]
    application_process: str
    official_website: str
    source_reference: str
    source_verified: bool
    last_verified_date: str
    supported_languages: list[str]


class SchemeListResponse(BaseModel):
    total: int
    page: int
    limit: int
    schemes: list[Scheme]
