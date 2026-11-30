
import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent


class Settings:
    """Application configuration loaded from environment variables with safe defaults."""

    APP_NAME: str = os.getenv("APP_NAME", "SevaVoice AI Backend")
    APP_VERSION: str = os.getenv("APP_VERSION", "0.2.0")
    DEBUG: bool = os.getenv("DEBUG", "true").lower() in ("1", "true", "yes")

    CORS_ORIGINS: list[str] = [
        origin.strip()
        for origin in os.getenv(
            "CORS_ORIGINS",
            (
                "https://seva-voice-phi.vercel.app,"
                "http://localhost:5173,"
                "http://127.0.0.1:5173"
            )
        ).split(",")
        if origin.strip()
    ]

    SCHEMES_DATA_PATH: Path = Path(
        os.getenv(
            "SCHEMES_DATA_PATH",
            str(BASE_DIR / "app" / "data" / "schemes.json")
        )
    )


settings = Settings()
