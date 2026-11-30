from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.config import settings
from app.routes import conversation, eligibility, health, profile, schemes

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description=(
        "Phase 2 backend for SevaVoice AI: structured welfare scheme dataset, "
        "search API, explainable rule-based eligibility matching, and multilingual "
        "rule-based text conversations."
    ),
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)


@app.exception_handler(Exception)
async def safe_exception_handler(_request: Request, _exc: Exception) -> JSONResponse:
    """Return a generic error message without exposing internal tracebacks."""
    return JSONResponse(
        status_code=500,
        content={"detail": "An unexpected internal error occurred. Please try again later."},
    )

app.include_router(health.router)
app.include_router(schemes.router)
app.include_router(profile.router)
app.include_router(eligibility.router)
app.include_router(conversation.router)
