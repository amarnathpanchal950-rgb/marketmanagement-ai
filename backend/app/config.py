"""Application configuration loaded from environment variables."""

from __future__ import annotations

import os
from functools import lru_cache
from pathlib import Path
from dotenv import load_dotenv

# Load backend/.env if present, then root .env
BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")
load_dotenv(BASE_DIR.parent / ".env")


class Settings:
    """Centralized, immutable-style settings for MarketMate AI backend."""

    APP_NAME: str = "MarketMate AI API"
    APP_VERSION: str = "1.0.0"

    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "").strip()
    GEMINI_MODEL: str = os.getenv("GEMINI_MODEL", "gemini-2.5-flash").strip() or "gemini-2.5-flash"

    FIREBASE_CREDENTIALS_PATH: str = os.getenv("FIREBASE_CREDENTIALS_PATH", "").strip()
    REQUIRE_AUTH_FOR_DATA: bool = os.getenv("REQUIRE_AUTH_FOR_DATA", "false").lower() == "true"

    RATE_LIMIT_PER_MINUTE: int = max(10, int(os.getenv("RATE_LIMIT_PER_MINUTE", "60")))

    @property
    def allowed_origins(self) -> list[str]:
        raw = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
        origins = [o.strip() for o in raw.split(",") if o.strip()]
        return origins or ["http://localhost:5173"]

    @property
    def local_store_path(self) -> Path:
        if os.getenv("VERCEL"):
            data_dir = Path("/tmp/marketmate_data")
        else:
            data_dir = BASE_DIR / "data"
        data_dir.mkdir(parents=True, exist_ok=True)
        return data_dir / "local_store.json"


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()
