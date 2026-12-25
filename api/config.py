import os
from pathlib import Path
from dotenv import load_dotenv

ENV_PATH = Path(__file__).resolve().parent / ".env"
load_dotenv(dotenv_path=ENV_PATH)


def get_sarvam_api_key() -> str:
    return os.getenv("SARVAM_API_KEY", "").strip()


def get_allowed_origins() -> list[str]:
    raw = os.getenv(
        "ALLOWED_ORIGINS",
        "http://localhost:3000,http://127.0.0.1:3000",
    )
    return [origin.strip() for origin in raw.split(",") if origin.strip()]


MAX_UPLOAD_MB: int = int(os.getenv("MAX_UPLOAD_MB", "10"))
MAX_UPLOAD_BYTES: int = MAX_UPLOAD_MB * 1024 * 1024
DOC_AI_LANGUAGE: str = os.getenv("DOC_AI_LANGUAGE", "en-IN").strip() or "en-IN"
DOC_AI_POLL_INTERVAL_SECONDS: float = float(
    os.getenv("DOC_AI_POLL_INTERVAL_SECONDS", "2")
)
DOC_AI_TIMEOUT_SECONDS: float = float(os.getenv("DOC_AI_TIMEOUT_SECONDS", "90"))

EXPLAIN_MODEL: str = os.getenv("EXPLAIN_MODEL", "sarvam-105b").strip() or "sarvam-105b"
MAX_EXPLAIN_CHARS: int = int(os.getenv("MAX_EXPLAIN_CHARS", "20000"))
EXPLAIN_MAX_TOKENS: int = int(os.getenv("EXPLAIN_MAX_TOKENS", "1024"))
