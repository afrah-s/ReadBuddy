import io
import time
import urllib.request
import zipfile
from dataclasses import dataclass

from sarvamai import SarvamAI

TERMINAL_STATUSES = {"completed", "partially_completed", "failed", "rejected"}


class DocAIError(Exception):
    """Base error for Document AI operations."""


class DocAIConfigError(DocAIError):
    """Missing or placeholder Sarvam API key."""


class DocAIAuthError(DocAIError):
    """Sarvam rejected the API key (401/403)."""


class DocAICreditsError(DocAIError):
    """Sarvam account has insufficient credits (402)."""


class DocAIRateLimitError(DocAIError):
    """Sarvam rate limit exceeded (429)."""


class DocAIJobFailedError(DocAIError):
    """Document AI job finished with failed or rejected status."""


class DocAITimeoutError(DocAIError):
    """Polling timed out before the job reached a terminal status."""


class DocAIUpstreamError(DocAIError):
    """Unexpected upstream or response parsing error."""


@dataclass(frozen=True)
class ParseResult:
    text: str
    job_id: str
    status: str


def _map_sdk_exception(exc: Exception) -> DocAIError:
    status_code = getattr(exc, "status_code", None)
    if status_code in (401, 403):
        return DocAIAuthError("Sarvam authentication failed. Check SARVAM_API_KEY in api/.env.")
    if status_code == 402:
        return DocAICreditsError("Sarvam account has insufficient credits to parse this page.")
    if status_code == 429:
        return DocAIRateLimitError("Sarvam rate limit reached. Please wait a moment and try again.")
    return DocAIUpstreamError("Could not process the page with Sarvam Document AI. Please try again.")


def parse_page_image(
    *,
    api_key: str,
    file_bytes: bytes,
    filename: str,
    content_type: str,
    language: str = "en-IN",
    poll_interval_seconds: float = 2.0,
    timeout_seconds: float = 90.0,
) -> ParseResult:
    """Submit a JPG/PNG to Sarvam Document AI Parse, poll until done, and return Markdown text.

    This function is synchronous and performs blocking HTTP/sleep calls;
    invoke it in a threadpool from async FastAPI routes.
    """
    if not api_key or api_key == "your_sarvam_api_key_here":
        raise DocAIConfigError("SARVAM_API_KEY is not configured in api/.env.")

    client = SarvamAI(api_subscription_key=api_key)

    try:
        job = client.doc_ai.parse(
            file=[(filename, io.BytesIO(file_bytes), content_type)],
            language=language,
            output_format="md",
        )
    except Exception as exc:
        raise _map_sdk_exception(exc) from exc

    job_id = job.job_id
    deadline = time.monotonic() + timeout_seconds

    while True:
        try:
            st = client.doc_ai.get_status(job_id=job_id)
        except Exception as exc:
            raise _map_sdk_exception(exc) from exc

        status = str(st.status)
        if status in TERMINAL_STATUSES:
            break

        remaining = deadline - time.monotonic()
        if remaining <= 0:
            raise DocAITimeoutError(
                "Reading the page took too long and timed out. Please try again."
            )
        time.sleep(min(poll_interval_seconds, remaining))

    if status not in ("completed", "partially_completed"):
        raise DocAIJobFailedError(
            f"Sarvam Document AI could not process this page (status: {status})."
        )

    try:
        dl = client.doc_ai.get_download_url(job_id=job_id)
        with urllib.request.urlopen(dl.url, timeout=30) as resp:
            zip_bytes = resp.read()
        with zipfile.ZipFile(io.BytesIO(zip_bytes)) as zf:
            md_names = sorted(name for name in zf.namelist() if name.lower().endswith(".md"))
            if not md_names:
                return ParseResult(text="", job_id=job_id, status=status)
            parts = [zf.read(name).decode("utf-8", errors="replace").strip() for name in md_names]
            text = "\n\n".join(part for part in parts if part).strip()
    except DocAIError:
        raise
    except Exception as exc:
        raise DocAIUpstreamError("Failed to download or read the parsed page output.") from exc

    return ParseResult(text=text, job_id=job_id, status=status)
