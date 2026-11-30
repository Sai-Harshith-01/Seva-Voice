from fastapi import APIRouter
from app.models.eligibility import EligibilityCheckRequest, EligibilityCheckResponse
from app.services.eligibility_service import check_eligibility

router = APIRouter(prefix="/api/eligibility", tags=["Eligibility"])


@router.post("/check", response_model=EligibilityCheckResponse)
def check_scheme_eligibility(payload: EligibilityCheckRequest) -> EligibilityCheckResponse:
    return check_eligibility(
        profile_input=payload.profile,
        additional_information=payload.additional_information,
    )
