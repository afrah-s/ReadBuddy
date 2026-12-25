from pathlib import Path

from typing import Literal

from fastapi import Depends, FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel, Field
from starlette.concurrency import run_in_threadpool

from config import (
    DOC_AI_LANGUAGE,
    DOC_AI_POLL_INTERVAL_SECONDS,
    DOC_AI_TIMEOUT_SECONDS,
    EXPLAIN_MAX_TOKENS,
    EXPLAIN_MODEL,
    MAX_EXPLAIN_CHARS,
    MAX_RECALL_AUDIO_BYTES,
    MAX_RECALL_AUDIO_MB,
    MAX_UPLOAD_BYTES,
    MAX_UPLOAD_MB,
    QUIZ_MAX_TOKENS,
    RATE_LIMIT_EXPLAIN_GLOBAL,
    RATE_LIMIT_EXPLAIN_PER_IP,
    RATE_LIMIT_PAGES_GLOBAL,
    RATE_LIMIT_PAGES_PER_IP,
    RATE_LIMIT_QUIZ_GLOBAL,
    RATE_LIMIT_QUIZ_PER_IP,
    RATE_LIMIT_RECALL_GLOBAL,
    RATE_LIMIT_RECALL_PER_IP,
    RATE_LIMIT_SPEAK_GLOBAL,
    RATE_LIMIT_SPEAK_PER_IP,
    RATE_LIMIT_WINDOW_SECONDS,
    RECALL_MAX_TOKENS,
    STT_MODE,
    STT_MODEL,
    TRUSTED_PROXY_HOPS,
    TRUST_PROXY_HEADERS,
    TTS_MAX_CHARS_PER_CHUNK,
    TTS_MAX_TOTAL_CHARS,
    TTS_MODEL,
    TTS_PACE,
    TTS_SAMPLE_RATE,
    TTS_SPEAKER_EN,
    TTS_SPEAKER_HI,
    TTS_SPEAKER_KN,
    get_allowed_origins,
    get_sarvam_api_key,
)
from rate_limit import SlidingWindowRateLimiter, make_rate_limit_dependency
from sarvam_doc_ai import (
    DocAIAuthError,
    DocAIConfigError,
    DocAICreditsError,
    DocAIJobFailedError,
    DocAIRateLimitError,
    DocAITimeoutError,
    DocAIUpstreamError,
    parse_page_image,
)
from sarvam_explain import (
    ExplainAuthError,
    ExplainConfigError,
    ExplainCreditsError,
    ExplainEmptyError,
    ExplainRateLimitError,
    ExplainTruncatedError,
    ExplainUpstreamError,
    explain_page_text,
)
from sarvam_quiz import (
    QuizAuthError,
    QuizConfigError,
    QuizCreditsError,
    QuizQuestionModel,
    QuizRateLimitError,
    QuizUpstreamError,
    QuizValidationError,
    generate_quiz,
)
from sarvam_recall import (
    RecallAuthError,
    RecallConfigError,
    RecallCreditsError,
    RecallEmptyTranscriptError,
    RecallRateLimitError,
    RecallUpstreamError,
    RecallValidationError,
    transcribe_and_evaluate_recall,
)
from sarvam_tts import (
    SpeakMood,
    TTSAuthError,
    TTSConfigError,
    TTSCreditsError,
    TTSEmptyAudioError,
    TTSRateLimitError,
    TTSUpstreamError,
    resolve_mood_voice,
    synthesize_speech,
)

ALLOWED_CONTENT_TYPES = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
}
ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png"}
ALLOWED_AUDIO_TYPES = {
    "audio/webm": ".webm",
    "video/webm": ".webm",
    "audio/ogg": ".ogg",
    "audio/opus": ".opus",
    "audio/mp4": ".mp4",
    "audio/x-m4a": ".m4a",
    "audio/m4a": ".m4a",
    "audio/wav": ".wav",
    "audio/x-wav": ".wav",
    "audio/mpeg": ".mp3",
    "audio/mp3": ".mp3",
    "audio/aac": ".aac",
    "audio/flac": ".flac",
}
READ_CHUNK_SIZE = 1024 * 1024  # 1 MiB

app = FastAPI(title="ReadBuddy API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=get_allowed_origins(),
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["Retry-After"],
)

_rate_limiter = SlidingWindowRateLimiter(window_seconds=RATE_LIMIT_WINDOW_SECONDS)

_limit_pages = make_rate_limit_dependency(
    limiter=_rate_limiter,
    endpoint="/pages",
    per_ip_limit=RATE_LIMIT_PAGES_PER_IP,
    global_limit=RATE_LIMIT_PAGES_GLOBAL,
    trust_proxy_headers=TRUST_PROXY_HEADERS,
    trusted_proxy_hops=TRUSTED_PROXY_HOPS,
)
_limit_explain = make_rate_limit_dependency(
    limiter=_rate_limiter,
    endpoint="/explain",
    per_ip_limit=RATE_LIMIT_EXPLAIN_PER_IP,
    global_limit=RATE_LIMIT_EXPLAIN_GLOBAL,
    trust_proxy_headers=TRUST_PROXY_HEADERS,
    trusted_proxy_hops=TRUSTED_PROXY_HOPS,
)
_limit_speak = make_rate_limit_dependency(
    limiter=_rate_limiter,
    endpoint="/speak",
    per_ip_limit=RATE_LIMIT_SPEAK_PER_IP,
    global_limit=RATE_LIMIT_SPEAK_GLOBAL,
    trust_proxy_headers=TRUST_PROXY_HEADERS,
    trusted_proxy_hops=TRUSTED_PROXY_HOPS,
)
_limit_quiz = make_rate_limit_dependency(
    limiter=_rate_limiter,
    endpoint="/quiz",
    per_ip_limit=RATE_LIMIT_QUIZ_PER_IP,
    global_limit=RATE_LIMIT_QUIZ_GLOBAL,
    trust_proxy_headers=TRUST_PROXY_HEADERS,
    trusted_proxy_hops=TRUSTED_PROXY_HOPS,
)
_limit_recall = make_rate_limit_dependency(
    limiter=_rate_limiter,
    endpoint="/recall",
    per_ip_limit=RATE_LIMIT_RECALL_PER_IP,
    global_limit=RATE_LIMIT_RECALL_GLOBAL,
    trust_proxy_headers=TRUST_PROXY_HEADERS,
    trusted_proxy_hops=TRUSTED_PROXY_HOPS,
)


class PageParseResponse(BaseModel):
    text: str
    job_id: str
    status: str


class ExplainRequest(BaseModel):
    text: str = Field(..., min_length=1)
    language: Literal["kn", "hi", "en"]


class ExplainResponse(BaseModel):
    explanation: str
    language: Literal["kn", "hi", "en"]
    model: str


class SpeakRequest(BaseModel):
    text: str = Field(..., min_length=1)
    language: Literal["kn", "hi", "en"]
    mood: SpeakMood | None = None


class QuizRequest(BaseModel):
    text: str = Field(..., min_length=1)
    language: Literal["kn", "hi", "en"]


class QuizResponse(BaseModel):
    questions: list[QuizQuestionModel]
    language: Literal["kn", "hi", "en"]
    model: str


class RecallResponse(BaseModel):
    transcript: str
    summary: str
    got_right: list[str]
    missed_points: list[str]
    language: Literal["kn", "hi", "en"]
    stt_model: str
    eval_model: str


def _validate_file_type(file: UploadFile) -> tuple[str, str]:
    filename = Path(file.filename or "page.jpg").name
    ext = Path(filename).suffix.lower()
    content_type = (file.content_type or "").split(";")[0].strip().lower()

    if content_type == "image/jpg":
        content_type = "image/jpeg"

    if content_type not in ALLOWED_CONTENT_TYPES or (ext and ext not in ALLOWED_EXTENSIONS):
        raise HTTPException(
            status_code=400,
            detail="Unsupported file type. Please upload a JPG or PNG image.",
        )

    if not ext:
        filename = f"{filename}{ALLOWED_CONTENT_TYPES[content_type]}"

    return filename, content_type


async def _read_bounded(file: UploadFile, max_bytes: int) -> bytes:
    chunks: list[bytes] = []
    total = 0

    while True:
        chunk = await file.read(READ_CHUNK_SIZE)
        if not chunk:
            break
        total += len(chunk)
        if total > max_bytes:
            raise HTTPException(
                status_code=413,
                detail=f"File is too large. Maximum allowed size is {MAX_UPLOAD_MB} MB.",
            )
        chunks.append(chunk)

    data = b"".join(chunks)
    if not data:
        raise HTTPException(status_code=400, detail="The uploaded file is empty.")
    return data


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post(
    "/pages",
    response_model=PageParseResponse,
    dependencies=[Depends(_limit_pages)],
)
async def create_page(file: UploadFile = File(...)) -> PageParseResponse:
    filename, content_type = _validate_file_type(file)
    file_bytes = await _read_bounded(file, MAX_UPLOAD_BYTES)

    try:
        result = await run_in_threadpool(
            parse_page_image,
            api_key=get_sarvam_api_key(),
            file_bytes=file_bytes,
            filename=filename,
            content_type=content_type,
            language=DOC_AI_LANGUAGE,
            poll_interval_seconds=DOC_AI_POLL_INTERVAL_SECONDS,
            timeout_seconds=DOC_AI_TIMEOUT_SECONDS,
        )
    except DocAIConfigError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
    except DocAIAuthError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc
    except DocAICreditsError as exc:
        raise HTTPException(status_code=402, detail=str(exc)) from exc
    except DocAIRateLimitError as exc:
        raise HTTPException(status_code=429, detail=str(exc)) from exc
    except DocAITimeoutError as exc:
        raise HTTPException(status_code=504, detail=str(exc)) from exc
    except (DocAIJobFailedError, DocAIUpstreamError) as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    return PageParseResponse(
        text=result.text,
        job_id=result.job_id,
        status=result.status,
    )


@app.post(
    "/explain",
    response_model=ExplainResponse,
    dependencies=[Depends(_limit_explain)],
)
async def explain_page(body: ExplainRequest) -> ExplainResponse:
    page_text = body.text.strip()
    if not page_text:
        raise HTTPException(status_code=400, detail="Page text cannot be empty.")
    if len(page_text) > MAX_EXPLAIN_CHARS:
        raise HTTPException(
            status_code=413,
            detail=f"Page text is too long to explain (max {MAX_EXPLAIN_CHARS:,} characters).",
        )

    try:
        result = await run_in_threadpool(
            explain_page_text,
            api_key=get_sarvam_api_key(),
            page_text=page_text,
            language=body.language,
            model=EXPLAIN_MODEL,
            max_tokens=EXPLAIN_MAX_TOKENS,
        )
    except ExplainConfigError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
    except ExplainAuthError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc
    except ExplainCreditsError as exc:
        raise HTTPException(status_code=402, detail=str(exc)) from exc
    except ExplainRateLimitError as exc:
        raise HTTPException(status_code=429, detail=str(exc)) from exc
    except (ExplainEmptyError, ExplainTruncatedError, ExplainUpstreamError) as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    return ExplainResponse(
        explanation=result.explanation,
        language=result.language,
        model=result.model,
    )


@app.post("/speak", dependencies=[Depends(_limit_speak)])
async def speak_text(body: SpeakRequest) -> Response:
    text = body.text.strip()
    if not text:
        raise HTTPException(status_code=400, detail="Text to speak cannot be empty.")
    if len(text) > TTS_MAX_TOTAL_CHARS:
        raise HTTPException(
            status_code=413,
            detail=f"Text is too long to read aloud (max {TTS_MAX_TOTAL_CHARS:,} characters).",
        )

    default_speaker = (
        TTS_SPEAKER_KN
        if body.language == "kn"
        else TTS_SPEAKER_HI
        if body.language == "hi"
        else TTS_SPEAKER_EN
    )
    speaker, pace, pitch = resolve_mood_voice(
        language=body.language,
        default_speaker=default_speaker,
        default_pace=TTS_PACE,
        mood=body.mood,
    )

    try:
        audio_bytes = await run_in_threadpool(
            synthesize_speech,
            api_key=get_sarvam_api_key(),
            text=text,
            language=body.language,
            speaker=speaker,
            model=TTS_MODEL,
            sample_rate=TTS_SAMPLE_RATE,
            pace=pace,
            pitch=pitch,
            max_chars_per_chunk=TTS_MAX_CHARS_PER_CHUNK,
        )
    except TTSConfigError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
    except TTSAuthError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc
    except TTSCreditsError as exc:
        raise HTTPException(status_code=402, detail=str(exc)) from exc
    except TTSRateLimitError as exc:
        raise HTTPException(status_code=429, detail=str(exc)) from exc
    except (TTSEmptyAudioError, TTSUpstreamError) as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    return Response(content=audio_bytes, media_type="audio/wav")


@app.post(
    "/quiz",
    response_model=QuizResponse,
    dependencies=[Depends(_limit_quiz)],
)
async def create_quiz(body: QuizRequest) -> QuizResponse:
    page_text = body.text.strip()
    if not page_text:
        raise HTTPException(status_code=400, detail="Page text cannot be empty.")
    if len(page_text) > MAX_EXPLAIN_CHARS:
        raise HTTPException(
            status_code=413,
            detail=f"Page text is too long to generate a quiz (max {MAX_EXPLAIN_CHARS:,} characters).",
        )

    try:
        result = await run_in_threadpool(
            generate_quiz,
            api_key=get_sarvam_api_key(),
            page_text=page_text,
            language=body.language,
            model=EXPLAIN_MODEL,
            max_tokens=QUIZ_MAX_TOKENS,
        )
    except QuizConfigError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
    except QuizAuthError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc
    except QuizCreditsError as exc:
        raise HTTPException(status_code=402, detail=str(exc)) from exc
    except QuizRateLimitError as exc:
        raise HTTPException(status_code=429, detail=str(exc)) from exc
    except (QuizValidationError, QuizUpstreamError) as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    return QuizResponse(
        questions=result.questions,
        language=result.language,
        model=result.model,
    )


def _validate_audio_type(file: UploadFile) -> tuple[str, str]:
    raw_type = (file.content_type or "").split(";")[0].strip().lower()
    filename = Path(file.filename or "recall.webm").name

    if raw_type not in ALLOWED_AUDIO_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Unsupported audio format. Please record again using WebM, MP4, OGG, WAV, or MP3.",
        )

    normalized_type = "audio/webm" if raw_type == "video/webm" else raw_type
    if not Path(filename).suffix:
        filename = f"{filename}{ALLOWED_AUDIO_TYPES[raw_type]}"
    return filename, normalized_type


@app.post(
    "/recall",
    response_model=RecallResponse,
    dependencies=[Depends(_limit_recall)],
)
async def check_voice_recall(
    file: UploadFile = File(...),
    page_text: str = Form(...),
    language: Literal["kn", "hi", "en"] = Form(...),
) -> RecallResponse:
    cleaned_page_text = page_text.strip()
    if not cleaned_page_text:
        raise HTTPException(status_code=400, detail="Page text cannot be empty.")
    if len(cleaned_page_text) > MAX_EXPLAIN_CHARS:
        raise HTTPException(
            status_code=413,
            detail=f"Page text is too long to check recall (max {MAX_EXPLAIN_CHARS:,} characters).",
        )

    filename, content_type = _validate_audio_type(file)
    audio_bytes = await _read_bounded(file, MAX_RECALL_AUDIO_BYTES)

    try:
        result = await run_in_threadpool(
            transcribe_and_evaluate_recall,
            api_key=get_sarvam_api_key(),
            audio_bytes=audio_bytes,
            filename=filename,
            content_type=content_type,
            page_text=cleaned_page_text,
            language=language,
            stt_model=STT_MODEL,
            stt_mode=STT_MODE,
            eval_model=EXPLAIN_MODEL,
            max_tokens=RECALL_MAX_TOKENS,
        )
    except RecallConfigError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
    except RecallEmptyTranscriptError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except RecallAuthError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc
    except RecallCreditsError as exc:
        raise HTTPException(status_code=402, detail=str(exc)) from exc
    except RecallRateLimitError as exc:
        raise HTTPException(status_code=429, detail=str(exc)) from exc
    except (RecallValidationError, RecallUpstreamError) as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    return RecallResponse(
        transcript=result.transcript,
        summary=result.summary,
        got_right=result.got_right,
        missed_points=result.missed_points,
        language=result.language,
        stt_model=result.stt_model,
        eval_model=result.eval_model,
    )
