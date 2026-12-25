"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/+$/, "");
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png"]);
const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
const EMPTY_PAGE_MESSAGE = "Couldn't read this page. Try a clearer photo.";

type ExplainLanguage = "kn" | "hi";

interface ParseResponse {
  text: string;
  job_id: string;
  status: string;
}

interface ExplainResponse {
  explanation: string;
  language: ExplainLanguage;
  model: string;
}

interface QuizQuestion {
  question: string;
  options: string[];
  correct_index: number;
  reason: string;
  source_sentence: string;
}

interface QuizResponse {
  questions: QuizQuestion[];
  language: ExplainLanguage;
  model: string;
}

const LANGUAGE_LABELS: Record<ExplainLanguage, string> = {
  kn: "Kannada (ಕನ್ನಡ)",
  hi: "Hindi (हिन्दी)",
};

export default function HomePage() {
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [extractedText, setExtractedText] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [language, setLanguage] = useState<ExplainLanguage>("kn");
  const [isExplaining, setIsExplaining] = useState(false);
  const [explanation, setExplanation] = useState<string | null>(null);
  const [explanationLanguage, setExplanationLanguage] =
    useState<ExplainLanguage | null>(null);
  const [explainError, setExplainError] = useState<string | null>(null);

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioCacheKey, setAudioCacheKey] = useState<string | null>(null);
  const [speakError, setSpeakError] = useState<string | null>(null);
  const audioRequestSeqRef = useRef(0);
  const audioAbortRef = useRef<AbortController | null>(null);
  const audioUrlRef = useRef<string | null>(null);

  const [isQuizLoading, setIsQuizLoading] = useState(false);
  const [quizError, setQuizError] = useState<string | null>(null);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[] | null>(null);
  const [quizLanguage, setQuizLanguage] = useState<ExplainLanguage | null>(null);
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [showQuizScore, setShowQuizScore] = useState(false);
  const quizRequestSeqRef = useRef(0);
  const quizAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    audioUrlRef.current = audioUrl;
  }, [audioUrl]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  useEffect(() => {
    return () => {
      audioAbortRef.current?.abort();
      quizAbortRef.current?.abort();
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
      }
    };
  }, []);

  function clearQuiz() {
    quizRequestSeqRef.current += 1;
    quizAbortRef.current?.abort();
    quizAbortRef.current = null;
    setIsQuizLoading(false);
    setQuizError(null);
    setQuizQuestions(null);
    setQuizLanguage(null);
    setQuizIndex(0);
    setSelectedAnswers({});
    setShowQuizScore(false);
  }

  function clearAudio() {
    audioRequestSeqRef.current += 1;
    audioAbortRef.current?.abort();
    audioAbortRef.current = null;
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    setAudioUrl(null);
    setAudioCacheKey(null);
    setSpeakError(null);
    setIsSpeaking(false);
  }

  function resetAll() {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl(null);
    setExtractedText(null);
    setErrorMessage(null);
    setExplanation(null);
    setExplanationLanguage(null);
    setExplainError(null);
    clearAudio();
    clearQuiz();
    if (cameraInputRef.current) cameraInputRef.current.value = "";
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function handleFileSelected(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setExtractedText(null);
    setErrorMessage(null);
    setExplanation(null);
    setExplanationLanguage(null);
    setExplainError(null);
    clearAudio();
    clearQuiz();

    if (!ALLOWED_TYPES.has(file.type)) {
      setErrorMessage("Please choose a JPG or PNG image.");
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      setErrorMessage("That image is too large. Please keep it under 10 MB.");
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function handleReadPage() {
    if (!selectedFile) return;

    if (!API_URL) {
      setErrorMessage(
        "API URL is missing. Set NEXT_PUBLIC_API_URL in web/.env.local and restart."
      );
      return;
    }

    setIsLoading(true);
    setExtractedText(null);
    setErrorMessage(null);
    setExplanation(null);
    setExplanationLanguage(null);
    setExplainError(null);
    clearAudio();
    clearQuiz();

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await fetch(`${API_URL}/pages`, {
        method: "POST",
        body: formData,
      });

      let payload: Partial<ParseResponse> & { detail?: string } = {};
      try {
        payload = await response.json();
      } catch {
        payload = {};
      }

      if (!response.ok) {
        if (response.status === 429) {
          setErrorMessage(
            payload.detail ||
              "Too many requests right now. Please wait a moment and try again."
          );
          return;
        }
        setErrorMessage(
          payload.detail || "Something went wrong while reading this page."
        );
        return;
      }

      const text = (payload.text ?? "").trim();
      if (!text) {
        setErrorMessage(EMPTY_PAGE_MESSAGE);
        return;
      }

      setExtractedText(text);
    } catch {
      setErrorMessage(
        "Could not reach the ReadBuddy API. Make sure the backend is running."
      );
    } finally {
      setIsLoading(false);
    }
  }

  async function handleExplainPage() {
    if (!extractedText) return;

    if (!API_URL) {
      setExplainError(
        "API URL is missing. Set NEXT_PUBLIC_API_URL in web/.env.local and restart."
      );
      return;
    }

    setIsExplaining(true);
    setExplanation(null);
    setExplanationLanguage(null);
    setExplainError(null);
    clearAudio();

    try {
      const response = await fetch(`${API_URL}/explain`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: extractedText,
          language,
        }),
      });

      let payload: Partial<ExplainResponse> & { detail?: string } = {};
      try {
        payload = await response.json();
      } catch {
        payload = {};
      }

      if (!response.ok) {
        if (response.status === 429) {
          setExplainError(
            payload.detail ||
              "Too many requests right now. Please wait a moment and try again."
          );
          return;
        }
        setExplainError(
          payload.detail || "Something went wrong while explaining this page."
        );
        return;
      }

      const text = (payload.explanation ?? "").trim();
      if (!text) {
        setExplainError("The explanation came back empty. Please try again.");
        return;
      }

      setExplanation(text);
      setExplanationLanguage(payload.language ?? language);
    } catch {
      setExplainError(
        "Could not reach the ReadBuddy API. Make sure the backend is running."
      );
    } finally {
      setIsExplaining(false);
    }
  }

  async function handleListen() {
    if (!explanation || !explanationLanguage) return;

    const currentKey = `${explanationLanguage}::${explanation}`;
    if (audioUrl && audioCacheKey === currentKey) {
      return;
    }

    if (!API_URL) {
      setSpeakError(
        "API URL is missing. Set NEXT_PUBLIC_API_URL in web/.env.local and restart."
      );
      return;
    }

    audioAbortRef.current?.abort();
    const controller = new AbortController();
    audioAbortRef.current = controller;
    const requestId = audioRequestSeqRef.current + 1;
    audioRequestSeqRef.current = requestId;

    setIsSpeaking(true);
    setSpeakError(null);

    try {
      const response = await fetch(`${API_URL}/speak`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: explanation,
          language: explanationLanguage,
        }),
        signal: controller.signal,
      });

      if (audioRequestSeqRef.current !== requestId) {
        return;
      }

      if (!response.ok) {
        let detail =
          response.status === 429
            ? "Too many requests right now. Please wait a moment and try again."
            : "Something went wrong while generating audio.";
        try {
          const payload = (await response.json()) as { detail?: string };
          if (payload.detail) detail = payload.detail;
        } catch {
          // ignore JSON parse failure
        }
        if (audioRequestSeqRef.current !== requestId) {
          return;
        }
        setSpeakError(detail);
        return;
      }

      const blob = await response.blob();
      if (audioRequestSeqRef.current !== requestId) {
        return;
      }
      if (blob.size === 0) {
        setSpeakError("Generated audio was empty. Please try again.");
        return;
      }

      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
      }
      const nextUrl = URL.createObjectURL(blob);
      audioUrlRef.current = nextUrl;
      setAudioUrl(nextUrl);
      setAudioCacheKey(currentKey);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      if (audioRequestSeqRef.current !== requestId) {
        return;
      }
      setSpeakError(
        "Could not reach the ReadBuddy API. Make sure the backend is running."
      );
    } finally {
      if (audioRequestSeqRef.current === requestId) {
        setIsSpeaking(false);
      }
    }
  }

  async function handleGenerateQuiz() {
    if (!extractedText) return;

    if (!API_URL) {
      setQuizError(
        "API URL is missing. Set NEXT_PUBLIC_API_URL in web/.env.local and restart."
      );
      return;
    }

    quizAbortRef.current?.abort();
    const controller = new AbortController();
    quizAbortRef.current = controller;
    const requestId = quizRequestSeqRef.current + 1;
    quizRequestSeqRef.current = requestId;

    setIsQuizLoading(true);
    setQuizError(null);
    setQuizQuestions(null);
    setQuizLanguage(null);
    setQuizIndex(0);
    setSelectedAnswers({});
    setShowQuizScore(false);

    try {
      const response = await fetch(`${API_URL}/quiz`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: extractedText,
          language,
        }),
        signal: controller.signal,
      });

      if (quizRequestSeqRef.current !== requestId) {
        return;
      }

      let payload: Partial<QuizResponse> & { detail?: string } = {};
      try {
        payload = await response.json();
      } catch {
        payload = {};
      }

      if (quizRequestSeqRef.current !== requestId) {
        return;
      }

      if (!response.ok) {
        if (response.status === 429) {
          setQuizError(
            payload.detail ||
              "Too many requests right now. Please wait a moment and try again."
          );
          return;
        }
        setQuizError(
          payload.detail || "Something went wrong while creating the quiz."
        );
        return;
      }

      if (!Array.isArray(payload.questions) || payload.questions.length === 0) {
        setQuizError("Could not build a quiz for this page. Please try again.");
        return;
      }

      setQuizQuestions(payload.questions);
      setQuizLanguage(payload.language ?? language);
      setQuizIndex(0);
      setSelectedAnswers({});
      setShowQuizScore(false);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      if (quizRequestSeqRef.current !== requestId) {
        return;
      }
      setQuizError(
        "Could not reach the ReadBuddy API. Make sure the backend is running."
      );
    } finally {
      if (quizRequestSeqRef.current === requestId) {
        setIsQuizLoading(false);
      }
    }
  }

  function handleTryAgainQuiz() {
    setQuizIndex(0);
    setSelectedAnswers({});
    setShowQuizScore(false);
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col px-4 py-8 sm:max-w-lg sm:py-12">
      <header className="mb-6">
        <p className="text-xs font-semibold tracking-wider text-indigo-600 uppercase">
          ReadBuddy
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
          Scan a book page
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Take a clear photo of an English book page or choose a JPG/PNG image.
        </p>
      </header>

      <input
        ref={cameraInputRef}
        type="file"
        accept="image/jpeg,image/png"
        capture="environment"
        onChange={handleFileSelected}
        className="hidden"
        aria-label="Take a photo"
      />
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png"
        onChange={handleFileSelected}
        className="hidden"
        aria-label="Choose a photo"
      />

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        {!previewUrl ? (
          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="w-full rounded-xl bg-slate-900 px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-800 active:scale-[0.99]"
            >
              Take photo
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 active:scale-[0.99]"
            >
              Choose JPG or PNG
            </button>
            <p className="pt-1 text-center text-xs text-slate-500">
              Max file size: 10 MB
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
              <img
                src={previewUrl}
                alt="Selected book page preview"
                className="max-h-80 w-full object-contain"
              />
            </div>

            {isLoading ? (
              <div
                role="status"
                aria-live="polite"
                className="flex items-center justify-center gap-3 rounded-xl bg-slate-50 px-4 py-4 text-sm font-medium text-slate-700"
              >
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-600" />
                <span>Reading page with Sarvam Document AI…</span>
              </div>
            ) : (
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={handleReadPage}
                  className="flex-1 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 active:scale-[0.99]"
                >
                  {extractedText ? "Read again" : "Extract text"}
                </button>
                <button
                  type="button"
                  onClick={resetAll}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Clear
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      {errorMessage && (
        <section
          role="alert"
          className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          <p className="font-semibold">Unable to read page</p>
          <p className="mt-1">{errorMessage}</p>
        </section>
      )}

      {extractedText && (
        <>
          <section className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">
                Extracted text
              </h2>
              <button
                type="button"
                onClick={resetAll}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-500"
              >
                Scan another page
              </button>
            </div>
            <div className="max-h-[55vh] overflow-y-auto whitespace-pre-wrap break-words rounded-xl bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-800">
              {extractedText}
            </div>
          </section>

          <section className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <h2 className="text-sm font-semibold text-slate-900">
              Explain this page
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Choose a language for a simple explanation based only on this page.
            </p>

            <div
              role="radiogroup"
              aria-label="Explanation language"
              className="mt-3 grid grid-cols-2 gap-2"
            >
              {(["kn", "hi"] as ExplainLanguage[]).map((code) => {
                const active = language === code;
                return (
                  <button
                    key={code}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    disabled={isExplaining}
                    onClick={() => {
                      if (code !== language) {
                        clearAudio();
                        clearQuiz();
                      }
                      setLanguage(code);
                      setExplainError(null);
                    }}
                    className={`rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${
                      active
                        ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                        : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                    } disabled:cursor-not-allowed disabled:opacity-60`}
                  >
                    {LANGUAGE_LABELS[code]}
                  </button>
                );
              })}
            </div>

            {isExplaining ? (
              <div
                role="status"
                aria-live="polite"
                className="mt-3 flex items-center justify-center gap-3 rounded-xl bg-slate-50 px-4 py-3.5 text-sm font-medium text-slate-700"
              >
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-600" />
                <span>Explaining in {LANGUAGE_LABELS[language]}…</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleExplainPage}
                className="mt-3 w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 active:scale-[0.99]"
              >
                Explain this page
              </button>
            )}

            {explainError && (
              <div
                role="alert"
                className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800"
              >
                <p className="font-semibold">Unable to explain page</p>
                <p className="mt-1">{explainError}</p>
              </div>
            )}

            {explanation && explanationLanguage && (
              <div className="mt-4 rounded-xl border border-indigo-100 bg-indigo-50/50 p-3.5">
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-indigo-700">
                    Explanation ({LANGUAGE_LABELS[explanationLanguage]})
                  </p>
                  <button
                    type="button"
                    onClick={handleListen}
                    disabled={isSpeaking}
                    className="rounded-lg border border-indigo-200 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSpeaking
                      ? "Generating audio…"
                      : audioUrl &&
                          audioCacheKey ===
                            `${explanationLanguage}::${explanation}`
                        ? "Audio ready"
                        : "Listen"}
                  </button>
                </div>
                <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-800">
                  {explanation}
                </p>

                {isSpeaking && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="mt-3 flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-xs font-medium text-slate-700"
                  >
                    <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-600" />
                    <span>Creating audio in {LANGUAGE_LABELS[explanationLanguage]}…</span>
                  </div>
                )}

                {speakError && (
                  <div
                    role="alert"
                    className="mt-3 rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs text-red-800"
                  >
                    <p className="font-semibold">Unable to generate audio</p>
                    <p className="mt-0.5">{speakError}</p>
                  </div>
                )}

                {audioUrl && (
                  <div className="mt-3">
                    <audio
                      key={audioUrl}
                      controls
                      preload="metadata"
                      src={audioUrl}
                      className="w-full"
                    >
                      Your browser does not support the audio element.
                    </audio>
                  </div>
                )}
              </div>
            )}
          </section>

          <section className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Quick quiz
                </h2>
                <p className="mt-0.5 text-xs text-slate-600">
                  3 comprehension questions in {LANGUAGE_LABELS[language]}.
                </p>
              </div>
              {quizQuestions && !isQuizLoading && (
                <button
                  type="button"
                  onClick={handleGenerateQuiz}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-500"
                >
                  New quiz
                </button>
              )}
            </div>

            {!quizQuestions && !isQuizLoading && (
              <button
                type="button"
                onClick={handleGenerateQuiz}
                className="mt-3 w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 active:scale-[0.99]"
              >
                Start 3-question quiz
              </button>
            )}

            {isQuizLoading && (
              <div
                role="status"
                aria-live="polite"
                className="mt-3 flex items-center justify-center gap-3 rounded-xl bg-slate-50 px-4 py-4 text-sm font-medium text-slate-700"
              >
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-600" />
                <span>Building quiz in {LANGUAGE_LABELS[language]}…</span>
              </div>
            )}

            {quizError && (
              <div
                role="alert"
                className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800"
              >
                <p className="font-semibold">Unable to create quiz</p>
                <p className="mt-1">{quizError}</p>
              </div>
            )}

            {quizQuestions &&
              quizLanguage &&
              !isQuizLoading &&
              (() => {
                const total = quizQuestions.length;
                const score = quizQuestions.reduce(
                  (sum, q, idx) =>
                    selectedAnswers[idx] === q.correct_index ? sum + 1 : sum,
                  0
                );

                if (showQuizScore) {
                  return (
                    <div className="mt-4 rounded-xl border border-indigo-100 bg-indigo-50/50 p-4 text-center">
                      <p className="text-xs font-semibold tracking-wider text-indigo-700 uppercase">
                        Final Score ({LANGUAGE_LABELS[quizLanguage]})
                      </p>
                      <p className="mt-1 text-3xl font-bold text-slate-900">
                        {score} / {total}
                      </p>
                      <div className="mt-4 flex gap-3">
                        <button
                          type="button"
                          onClick={handleTryAgainQuiz}
                          className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
                        >
                          Try again
                        </button>
                        <button
                          type="button"
                          onClick={handleGenerateQuiz}
                          className="flex-1 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
                        >
                          New quiz
                        </button>
                      </div>
                    </div>
                  );
                }

                const currentQ = quizQuestions[quizIndex];
                const chosen = selectedAnswers[quizIndex];
                const answered = chosen !== undefined;
                const isCorrect = answered && chosen === currentQ.correct_index;

                return (
                  <div className="mt-4">
                    <p className="text-xs font-semibold text-indigo-600">
                      Question {quizIndex + 1} of {total}
                    </p>
                    <p className="mt-1.5 text-sm font-semibold leading-relaxed text-slate-900">
                      {currentQ.question}
                    </p>

                    <div className="mt-3 flex flex-col gap-2">
                      {currentQ.options.map((option, optIdx) => {
                        let styleClass =
                          "border-slate-300 bg-white text-slate-800 hover:bg-slate-50";
                        if (answered) {
                          if (optIdx === currentQ.correct_index) {
                            styleClass =
                              "border-emerald-500 bg-emerald-50 text-emerald-900";
                          } else if (optIdx === chosen) {
                            styleClass =
                              "border-red-400 bg-red-50 text-red-900";
                          } else {
                            styleClass =
                              "border-slate-200 bg-slate-50 text-slate-500";
                          }
                        }

                        return (
                          <button
                            key={`${quizIndex}-${optIdx}`}
                            type="button"
                            disabled={answered}
                            onClick={() =>
                              setSelectedAnswers((prev) => ({
                                ...prev,
                                [quizIndex]: optIdx,
                              }))
                            }
                            className={`w-full rounded-xl border px-3.5 py-2.5 text-left text-sm leading-snug transition disabled:cursor-default ${styleClass}`}
                          >
                            {option}
                          </button>
                        );
                      })}
                    </div>

                    {answered && (
                      <div
                        className={`mt-3 rounded-xl border p-3 text-sm ${
                          isCorrect
                            ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                            : "border-red-200 bg-red-50 text-red-900"
                        }`}
                      >
                        <p className="font-semibold">
                          {isCorrect ? "Correct!" : "Not quite."}
                        </p>
                        <p className="mt-1 text-slate-800">{currentQ.reason}</p>
                        <p className="mt-2 border-l-2 border-slate-400 pl-2.5 text-xs italic text-slate-700">
                          &ldquo;{currentQ.source_sentence}&rdquo;
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            if (quizIndex + 1 < total) {
                              setQuizIndex((idx) => idx + 1);
                            } else {
                              setShowQuizScore(true);
                            }
                          }}
                          className="mt-3 w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
                        >
                          {quizIndex + 1 < total
                            ? "Next question"
                            : "See score"}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })()}
          </section>
        </>
      )}
    </main>
  );
}
