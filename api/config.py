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
QUIZ_MAX_TOKENS: int = int(os.getenv("QUIZ_MAX_TOKENS", "2048"))

STT_MODEL: str = os.getenv("STT_MODEL", "saaras:v4").strip() or "saaras:v4"
STT_MODE: str = os.getenv("STT_MODE", "codemix").strip() or "codemix"
MAX_RECALL_AUDIO_MB: int = int(os.getenv("MAX_RECALL_AUDIO_MB", "5"))
MAX_RECALL_AUDIO_BYTES: int = MAX_RECALL_AUDIO_MB * 1024 * 1024
RECALL_MAX_TOKENS: int = int(os.getenv("RECALL_MAX_TOKENS", "1024"))

TTS_MODEL: str = os.getenv("TTS_MODEL", "bulbul:v4-flash").strip() or "bulbul:v4-flash"
TTS_MAX_CHARS_PER_CHUNK: int = int(os.getenv("TTS_MAX_CHARS_PER_CHUNK", "2500"))
TTS_MAX_TOTAL_CHARS: int = int(os.getenv("TTS_MAX_TOTAL_CHARS", "15000"))
TTS_SAMPLE_RATE: int = int(os.getenv("TTS_SAMPLE_RATE", "22050"))
TTS_PACE: float = float(os.getenv("TTS_PACE", "0.92"))
TTS_SPEAKER_KN: str = os.getenv("TTS_SPEAKER_KN", "suchitra_kn_narration").strip() or "suchitra_kn_narration"
TTS_SPEAKER_HI: str = os.getenv("TTS_SPEAKER_HI", "shubh_hi_stories_mixed").strip() or "shubh_hi_stories_mixed"
TTS_SPEAKER_EN: str = os.getenv("TTS_SPEAKER_EN", "shubh_en_audiobook").strip() or "shubh_en_audiobook"

# Proxy & rate limiting
TRUST_PROXY_HEADERS: bool = os.getenv("TRUST_PROXY_HEADERS", "false").strip().lower() in (
    "1",
    "true",
    "yes",
)
TRUSTED_PROXY_HOPS: int = int(os.getenv("TRUSTED_PROXY_HOPS", "1"))
RATE_LIMIT_WINDOW_SECONDS: int = int(os.getenv("RATE_LIMIT_WINDOW_SECONDS", "60"))

# Per-IP limits per window
RATE_LIMIT_PAGES_PER_IP: int = int(os.getenv("RATE_LIMIT_PAGES_PER_IP", "10"))
RATE_LIMIT_EXPLAIN_PER_IP: int = int(os.getenv("RATE_LIMIT_EXPLAIN_PER_IP", "15"))
RATE_LIMIT_SPEAK_PER_IP: int = int(os.getenv("RATE_LIMIT_SPEAK_PER_IP", "30"))
RATE_LIMIT_QUIZ_PER_IP: int = int(os.getenv("RATE_LIMIT_QUIZ_PER_IP", "12"))
RATE_LIMIT_RECALL_PER_IP: int = int(os.getenv("RATE_LIMIT_RECALL_PER_IP", "15"))

# Global backstop limits per endpoint across all IPs per window
RATE_LIMIT_PAGES_GLOBAL: int = int(os.getenv("RATE_LIMIT_PAGES_GLOBAL", "60"))
RATE_LIMIT_EXPLAIN_GLOBAL: int = int(os.getenv("RATE_LIMIT_EXPLAIN_GLOBAL", "90"))
RATE_LIMIT_SPEAK_GLOBAL: int = int(os.getenv("RATE_LIMIT_SPEAK_GLOBAL", "180"))
RATE_LIMIT_QUIZ_GLOBAL: int = int(os.getenv("RATE_LIMIT_QUIZ_GLOBAL", "60"))
RATE_LIMIT_RECALL_GLOBAL: int = int(os.getenv("RATE_LIMIT_RECALL_GLOBAL", "90"))
