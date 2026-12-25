import base64
import io
import re
import wave
from typing import Literal

from sarvamai import SarvamAI

SpeakLanguage = Literal["kn", "hi", "en"]
SpeakMood = Literal["horror", "mystery", "adventure", "warm", "calm"]

_LANGUAGE_CODES: dict[SpeakLanguage, str] = {
    "kn": "kn-IN",
    "hi": "hi-IN",
    "en": "en-IN",
}

# Mood prosody presets within Sarvam Bulbul limits (pace 0.5..2.0, pitch -0.5..0.5).
# Tuple: (pace, pitch, optional Hindi speaker override, optional English speaker override)
_MOOD_PRESETS: dict[SpeakMood, tuple[float, float, str | None, str | None]] = {
    "horror": (0.84, -0.12, "shubh_hi_stories_dramatic", "varun_en_suspense"),
    "mystery": (0.88, -0.06, "shubh_hi_stories_dramatic", "varun_en_suspense"),
    "adventure": (0.98, 0.04, "shubh_hi_stories_mixed", "shubh_en_audiobook"),
    "warm": (0.90, 0.0, "roopa_hi_narration", "aditi_en_stories"),
    "calm": (0.92, 0.0, None, "shubh_en_narration_gentle"),
}

_SENTENCE_SPLIT_RE = re.compile(r"(?<=[.!?।॥\n])\s+")


class TTSError(Exception):
    """Base error for text-to-speech operations."""


class TTSConfigError(TTSError):
    """Missing or placeholder Sarvam API key."""


class TTSAuthError(TTSError):
    """Sarvam rejected the API key (401/403)."""


class TTSCreditsError(TTSError):
    """Sarvam account has insufficient credits (402)."""


class TTSRateLimitError(TTSError):
    """Sarvam rate limit exceeded (429)."""


class TTSEmptyAudioError(TTSError):
    """Sarvam returned no audio data."""


class TTSUpstreamError(TTSError):
    """Unexpected upstream or audio assembly error."""


def _map_sdk_exception(exc: Exception) -> TTSError:
    status_code = getattr(exc, "status_code", None)
    if status_code in (401, 403):
        return TTSAuthError("Sarvam authentication failed. Check SARVAM_API_KEY in api/.env.")
    if status_code == 402:
        return TTSCreditsError("Sarvam account has insufficient credits to generate audio.")
    if status_code == 429:
        return TTSRateLimitError("Sarvam rate limit reached. Please wait a moment and try again.")
    return TTSUpstreamError("Could not generate audio right now. Please try again.")


def split_text_for_tts(text: str, max_chars: int = 2500) -> list[str]:
    """Split text into chunks up to max_chars, preferring sentence boundaries."""
    cleaned = text.strip()
    if not cleaned:
        return []
    if len(cleaned) <= max_chars:
        return [cleaned]

    sentences = [s.strip() for s in _SENTENCE_SPLIT_RE.split(cleaned) if s.strip()]
    chunks: list[str] = []
    current = ""

    def _push_long_segment(segment: str) -> None:
        words = segment.split()
        if not words:
            return
        buf = ""
        for word in words:
            if len(word) > max_chars:
                if buf:
                    chunks.append(buf)
                    buf = ""
                for i in range(0, len(word), max_chars):
                    chunks.append(word[i : i + max_chars])
                continue
            candidate = f"{buf} {word}".strip() if buf else word
            if len(candidate) <= max_chars:
                buf = candidate
            else:
                chunks.append(buf)
                buf = word
        if buf:
            chunks.append(buf)

    for sentence in sentences:
        if len(sentence) > max_chars:
            if current:
                chunks.append(current)
                current = ""
            _push_long_segment(sentence)
            continue

        candidate = f"{current} {sentence}".strip() if current else sentence
        if len(candidate) <= max_chars:
            current = candidate
        else:
            chunks.append(current)
            current = sentence

    if current:
        chunks.append(current)

    return chunks


def _concat_wav_bytes(wav_parts: list[bytes]) -> bytes:
    """Join one or more WAV byte blobs into a single valid WAV file."""
    if len(wav_parts) == 1:
        return wav_parts[0]

    params = None
    frames: list[bytes] = []

    for idx, part in enumerate(wav_parts):
        with wave.open(io.BytesIO(part), "rb") as reader:
            part_params = reader.getparams()
            if params is None:
                params = part_params
            elif (
                part_params.nchannels != params.nchannels
                or part_params.sampwidth != params.sampwidth
                or part_params.framerate != params.framerate
                or part_params.comptype != params.comptype
            ):
                raise TTSUpstreamError(
                    f"Audio format mismatch while joining chunk {idx + 1}."
                )
            frames.append(reader.readframes(reader.getnframes()))

    if params is None:
        raise TTSEmptyAudioError("No audio data was returned.")

    output = io.BytesIO()
    with wave.open(output, "wb") as writer:
        writer.setparams(params)
        for frame in frames:
            writer.writeframes(frame)
    return output.getvalue()


def resolve_mood_voice(
    *,
    language: SpeakLanguage,
    default_speaker: str,
    default_pace: float,
    mood: SpeakMood | None,
) -> tuple[str, float, float | None]:
    """Return (speaker, pace, pitch) tuned for the requested book mood."""
    if not mood or mood not in _MOOD_PRESETS:
        return default_speaker, default_pace, None
    pace, pitch, hi_override, en_override = _MOOD_PRESETS[mood]
    if language == "hi" and hi_override:
        speaker = hi_override
    elif language == "en" and en_override:
        speaker = en_override
    else:
        speaker = default_speaker
    return speaker, pace, pitch if pitch != 0.0 else None


def synthesize_speech(
    *,
    api_key: str,
    text: str,
    language: SpeakLanguage,
    speaker: str,
    model: str = "bulbul:v4-flash",
    sample_rate: int = 22050,
    pace: float = 0.92,
    pitch: float | None = None,
    max_chars_per_chunk: int = 2500,
) -> bytes:
    """Synthesize Kannada or Hindi speech via Sarvam Bulbul and return WAV bytes.

    This function is synchronous; invoke it in a threadpool from async FastAPI routes.
    """
    if not api_key or api_key == "your_sarvam_api_key_here":
        raise TTSConfigError("SARVAM_API_KEY is not configured in api/.env.")

    chunks = split_text_for_tts(text, max_chars=max_chars_per_chunk)
    if not chunks:
        raise TTSEmptyAudioError("Cannot generate audio for empty text.")

    language_code = _LANGUAGE_CODES[language]
    client = SarvamAI(api_subscription_key=api_key)
    wav_parts: list[bytes] = []

    for chunk in chunks:
        try:
            kwargs: dict[str, object] = {
                "text": chunk,
                "language_code": language_code,
                "speaker": speaker,
                "model": model,
                "output_audio_codec": "wav",
                "speech_sample_rate": sample_rate,
                "pace": pace,
            }
            if pitch is not None:
                kwargs["pitch"] = pitch
            response = client.text_to_speech.convert(**kwargs)  # type: ignore[arg-type]
        except Exception as exc:
            raise _map_sdk_exception(exc) from exc

        audios = getattr(response, "audios", None) or []
        if not audios:
            raise TTSEmptyAudioError("Sarvam returned empty audio. Please try again.")

        for encoded in audios:
            try:
                wav_parts.append(base64.b64decode(encoded))
            except Exception as exc:
                raise TTSUpstreamError("Failed to decode audio returned by Sarvam.") from exc

    if not wav_parts:
        raise TTSEmptyAudioError("Sarvam returned empty audio. Please try again.")

    return _concat_wav_bytes(wav_parts)
