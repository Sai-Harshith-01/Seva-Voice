from fastapi import APIRouter, HTTPException, Query
from app.models.scheme import Scheme, SchemeListResponse
from app.services.scheme_service import get_all_schemes, get_scheme_by_id
from app.services.search_service import search_schemes

router = APIRouter(prefix="/api/schemes", tags=["Schemes"])


@router.get("", response_model=SchemeListResponse)
def list_schemes(
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=20, ge=1, le=100),
) -> SchemeListResponse:
    all_schemes = get_all_schemes()
    start = (page - 1) * limit
    end = start + limit
    return SchemeListResponse(
        total=len(all_schemes),
        page=page,
        limit=limit,
        schemes=all_schemes[start:end],
    )


@router.get("/search", response_model=SchemeListResponse)
def search_schemes_endpoint(
    q: str | None = Query(default=None),
    state: str | None = Query(default=None),
    category: str | None = Query(default=None),
    occupation: str | None = Query(default=None),
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=20, ge=1, le=100),
) -> SchemeListResponse:
    return search_schemes(
        q=q,
        state=state,
        category=category,
        occupation=occupation,
        page=page,
        limit=limit,
    )


@router.get("/{scheme_id}", response_model=Scheme)
def get_scheme_detail(scheme_id: str) -> Scheme:
    scheme = get_scheme_by_id(scheme_id)
    if not scheme:
        raise HTTPException(status_code=404, detail=f"Scheme '{scheme_id}' not found")
    return scheme
