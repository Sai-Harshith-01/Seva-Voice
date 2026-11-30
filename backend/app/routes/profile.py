from fastapi import APIRouter
from app.models.user import NormalizedUserProfile, UserProfileInput, normalize_profile

router = APIRouter(prefix="/api", tags=["Profile"])


@router.post("/profile", response_model=NormalizedUserProfile)
def validate_and_normalize_profile(payload: UserProfileInput) -> NormalizedUserProfile:
    return normalize_profile(payload)
