"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";

import {
  AtmosphereBackdrop,
  CornerFlourish,
} from "@/components/AtmosphereBackdrop";
import { BookArtwork, GenreIcon } from "@/components/BookArtwork";
import { DashboardHome } from "@/components/DashboardHome";
import { LoginLanding } from "@/components/LoginLanding";
import { MarkdownPage } from "@/components/MarkdownPage";
import { AmbientAudioEngine } from "@/lib/ambientAudio";
import {
  MOODS,
  detectSuggestedMood,
  type MoodId,
} from "@/lib/moods";
import {
  clearReaderProfile,
  createReaderProfile,
  loadReaderProfile,
  saveReaderProfile,
  type ReaderProfile,
} from "@/lib/readerProfile";
import {
  computeDashboardStats,
  loadReadingSessions,
  removeReadingSession,
  saveReadingSessions,
  updateReadingSession,
  upsertReadingSession,
  type ReadingSession,
} from "@/lib/readingHistory";

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/+$/, "");
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png"]);
const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_RECALL_SECONDS = 28; // Safely under Sarvam REST STT's 30-second limit
const EMPTY_PAGE_MESSAGE = "Couldn't read this page. Try a clearer photo.";

type ExplainLanguage = "kn" | "hi" | "en";
type BookSpreadIndex = 0 | 1 | 2 | 3;
type AppView = "login" | "dashboard" | "reader";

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

interface RecallResponse {
  transcript: string;
  summary: string;
  got_right: string[];
  missed_points: string[];
  language: ExplainLanguage;
  stt_model: string;
  eval_model: string;
}

const LANGUAGE_LABELS: Record<ExplainLanguage, string> = {
  en: "English",
  kn: "Kannada (ಕನ್ನಡ)",
  hi: "Hindi (हिन्दी)",
};

const LANGUAGE_SHORT: Record<ExplainLanguage, string> = {
  en: "EN",
  kn: "ಕನ್ನಡ",
  hi: "हिन्दी",
};

const CHAPTERS: Array<{ index: BookSpreadIndex; label: string }> = [
  { index: 0, label: "1. Page" },
  { index: 1, label: "2. Story & Listen" },
  { index: 2, label: "3. Recall" },
  { index: 3, label: "4. Quiz" },
];

function pickAudioMimeType(): { mimeType: string; extension: string } {
  if (typeof MediaRecorder === "undefined") {
    return { mimeType: "", extension: "webm" };
  }
  const candidates = [
    { mimeType: "audio/webm;codecs=opus", extension: "webm" },
    { mimeType: "audio/webm", extension: "webm" },
    { mimeType: "audio/mp4", extension: "mp4" },
    { mimeType: "audio/ogg;codecs=opus", extension: "ogg" },
  ];
  for (const candidate of candidates) {
    if (MediaRecorder.isTypeSupported(candidate.mimeType)) {
      return candidate;
    }
  }
  return { mimeType: "", extension: "webm" };
}

function stripMarkdownForSpeech(text: string): string {
  return text
    .replace(/^#{1,6}\s+(.+)$/gm, "$1.")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/\n{2,}/g, "\n")
    .trim();
}

function derivePageTitle(text: string, fallback: string): string {
  const headingMatch = text.match(/^#{1,3}\s+(.+)$/m);
  if (headingMatch?.[1]) {
    return headingMatch[1].trim().slice(0, 64);
  }
  const firstLine = text
    .split(/\n+/)
    .map((line) => line.trim())
    .find((line) => line.length >= 4);
  if (firstLine) {
    return firstLine.length > 52 ? `${firstLine.slice(0, 49)}…` : firstLine;
  }
  return fallback;
}

export default function HomePage() {
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const bookSectionRef = useRef<HTMLElement>(null);
  const scannerSectionRef = useRef<HTMLElement>(null);
  const librarySectionRef = useRef<HTMLElement>(null);
  const audioEngineRef = useRef<AmbientAudioEngine | null>(null);

  // Dashboard / reader navigation, local profile & reading history
  const [profile, setProfile] = useState<ReaderProfile | null>(null);
  const [isProfileReady, setIsProfileReady] = useState(false);
  const [view, setView] = useState<AppView>("login");
  const [sessions, setSessions] = useState<ReadingSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);

  // Immersive genre & soundscape state
  const [mood, setMood] = useState<MoodId>("horror");
  const [suggestedMood, setSuggestedMood] = useState<MoodId | null>(null);
  const [ambientEnabled, setAmbientEnabled] = useState(true);
  const [ambientVolume, setAmbientVolume] = useState(0.32);
  const [isAmbientPlaying, setIsAmbientPlaying] = useState(false);
  const [isSoundPanelOpen, setIsSoundPanelOpen] = useState(false);
  const [isNarratorPlaying, setIsNarratorPlaying] = useState(false);
  const [chapter, setChapter] = useState<BookSpreadIndex>(0);
  const [flipDirection, setFlipDirection] = useState<"next" | "prev">("next");
  const [flipKey, setFlipKey] = useState(0);

  // Source page state (either scanned photo OR built-in genre sample story)
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [extractedText, setExtractedText] = useState<string | null>(null);
  const [bookTitle, setBookTitle] = useState<string | null>(null);
  const [bookSubtitle, setBookSubtitle] = useState<string | null>(null);
  const [isSamplePage, setIsSamplePage] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Explain state
  const [language, setLanguage] = useState<ExplainLanguage>("hi");
  const [isExplaining, setIsExplaining] = useState(false);
  const [explanation, setExplanation] = useState<string | null>(null);
  const [explanationLanguage, setExplanationLanguage] =
    useState<ExplainLanguage | null>(null);
  const [explainError, setExplainError] = useState<string | null>(null);

  // Speak state
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioCacheKey, setAudioCacheKey] = useState<string | null>(null);
  const [speakError, setSpeakError] = useState<string | null>(null);
  const audioRequestSeqRef = useRef(0);
  const audioAbortRef = useRef<AbortController | null>(null);
  const audioUrlRef = useRef<string | null>(null);

  // Quiz state
  const [isQuizLoading, setIsQuizLoading] = useState(false);
  const [quizError, setQuizError] = useState<string | null>(null);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[] | null>(
    null
  );
  const [quizLanguage, setQuizLanguage] = useState<ExplainLanguage | null>(
    null
  );
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<
    Record<number, number>
  >({});
  const [showQuizScore, setShowQuizScore] = useState(false);
  const quizRequestSeqRef = useRef(0);
  const quizAbortRef = useRef<AbortController | null>(null);

  // Voice Recall state
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [isCheckingRecall, setIsCheckingRecall] = useState(false);
  const [recallError, setRecallError] = useState<string | null>(null);
  const [recallResult, setRecallResult] = useState<RecallResponse | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const recordingChunksRef = useRef<Blob[]>([]);
  const recordingTimerRef = useRef<number | null>(null);
  const recordingCanceledRef = useRef(false);
  const recallRequestSeqRef = useRef(0);
  const recallAbortRef = useRef<AbortController | null>(null);

  const activeMood = MOODS[mood];

  // Keep engine instance ready & hydrate local reader profile + history
  useEffect(() => {
    setSessions(loadReadingSessions());
    const storedProfile = loadReaderProfile();
    if (storedProfile) {
      setProfile(storedProfile);
      setMood(storedProfile.favoriteMood);
      setLanguage(storedProfile.preferredLanguage);
      setView("dashboard");
    } else {
      setView("login");
    }
    setIsProfileReady(true);

    const engine = new AmbientAudioEngine();
    engine.setVolume(0.32);
    audioEngineRef.current = engine;
    return () => {
      engine.dispose();
      audioEngineRef.current = null;
    };
  }, []);

  useEffect(() => {
    audioEngineRef.current?.setVolume(ambientVolume);
  }, [ambientVolume]);

  // If ambient soundtrack is already running and mood changes, switch texture smoothly
  useEffect(() => {
    if (isAmbientPlaying && ambientEnabled) {
      audioEngineRef.current?.startAmbient(mood);
    }
  }, [mood, isAmbientPlaying, ambientEnabled]);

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
      recallAbortRef.current?.abort();
      if (recordingTimerRef.current !== null) {
        window.clearInterval(recordingTimerRef.current);
      }
      recordingCanceledRef.current = true;
      if (recorderRef.current && recorderRef.current.state !== "inactive") {
        recorderRef.current.stop();
      }
      mediaStreamRef.current?.getTracks().forEach((track) => track.stop());
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
      }
    };
  }, []);

  function stopMediaResources() {
    if (recordingTimerRef.current !== null) {
      window.clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }
    mediaStreamRef.current?.getTracks().forEach((track) => track.stop());
    mediaStreamRef.current = null;
    recorderRef.current = null;
    setIsRecording(false);
    setRecordingSeconds(0);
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
    setIsNarratorPlaying(false);
  }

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

  function clearRecall() {
    recallRequestSeqRef.current += 1;
    recallAbortRef.current?.abort();
    recallAbortRef.current = null;
    recordingCanceledRef.current = true;
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }
    stopMediaResources();
    recordingChunksRef.current = [];
    setIsCheckingRecall(false);
    setRecallError(null);
    setRecallResult(null);
  }

  function resetAll() {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl(null);
    setExtractedText(null);
    setBookTitle(null);
    setBookSubtitle(null);
    setIsSamplePage(false);
    setSuggestedMood(null);
    setErrorMessage(null);
    setExplanation(null);
    setExplanationLanguage(null);
    setExplainError(null);
    setActiveSessionId(null);
    setView("dashboard");
    setChapter(0);
    clearAudio();
    clearQuiz();
    clearRecall();
    audioEngineRef.current?.stopAmbient();
    setIsAmbientPlaying(false);
    if (cameraInputRef.current) cameraInputRef.current.value = "";
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function handleSignIn(input: {
    name: string;
    email?: string;
    preferredLanguage: ExplainLanguage;
    favoriteMood: MoodId;
    isGuest: boolean;
  }) {
    const nextProfile = createReaderProfile(input);
    saveReaderProfile(nextProfile);
    setProfile(nextProfile);
    setLanguage(nextProfile.preferredLanguage);
    setMood(nextProfile.favoriteMood);
    setView("dashboard");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleSignOut() {
    clearReaderProfile();
    setProfile(null);
    resetAll();
    setView("login");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleBackToDashboard() {
    setView("dashboard");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleOpenSession(session: ReadingSession) {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    setSelectedFile(null);
    setMood(session.mood);
    setLanguage(session.language);
    setSuggestedMood(null);
    setErrorMessage(null);
    setExtractedText(session.text);
    setBookTitle(session.title);
    setBookSubtitle(session.subtitle);
    setIsSamplePage(session.isSample);
    setActiveSessionId(session.id);
    setExplanation(null);
    setExplanationLanguage(null);
    setExplainError(null);
    clearAudio();
    clearQuiz();
    clearRecall();
    setFlipDirection("next");
    setFlipKey((k) => k + 1);
    setChapter(0);
    setView("reader");

    setSessions((prev) =>
      upsertReadingSession(prev, {
        ...session,
        openedAt: new Date().toISOString(),
      })
    );

    if (ambientEnabled) {
      audioEngineRef.current?.playPageTurn();
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleDeleteSession(sessionId: string) {
    setSessions((prev) => removeReadingSession(prev, sessionId));
    if (activeSessionId === sessionId) {
      setActiveSessionId(null);
    }
  }

  function handleClearHistory() {
    saveReadingSessions([]);
    setSessions([]);
    setActiveSessionId(null);
  }

  function goToChapter(target: BookSpreadIndex) {
    if (target === chapter) return;
    setFlipDirection(target > chapter ? "next" : "prev");
    setFlipKey((k) => k + 1);
    setChapter(target);
    if (ambientEnabled) {
      audioEngineRef.current?.playPageTurn();
      if (target === 1 && mood === "horror" && isAmbientPlaying) {
        window.setTimeout(() => {
          audioEngineRef.current?.playTripleKnock();
        }, 380);
      }
    }
  }

  function handleSelectMood(nextMood: MoodId) {
    if (nextMood === mood) return;
    setMood(nextMood);
    setSuggestedMood(null);
    // Re-key audio cache implicitly; clear old audio so user gets the new emotional voice
    clearAudio();
    if (ambientEnabled && isAmbientPlaying) {
      audioEngineRef.current?.startAmbient(nextMood);
      audioEngineRef.current?.playMoodCue(nextMood);
    }
  }

  function handleToggleAmbient() {
    if (!ambientEnabled) {
      setAmbientEnabled(true);
      audioEngineRef.current?.startAmbient(mood);
      setIsAmbientPlaying(true);
      return;
    }
    if (isAmbientPlaying) {
      audioEngineRef.current?.stopAmbient();
      setIsAmbientPlaying(false);
    } else {
      audioEngineRef.current?.startAmbient(mood);
      setIsAmbientPlaying(true);
    }
  }

  function handlePreviewCue() {
    setAmbientEnabled(true);
    audioEngineRef.current?.playMoodCue(mood);
    if (!isAmbientPlaying) {
      audioEngineRef.current?.startAmbient(mood);
      setIsAmbientPlaying(true);
    }
  }

  function handleLoadSample(targetMood: MoodId) {
    const sample = MOODS[targetMood].sample;
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    setSelectedFile(null);
    setMood(targetMood);
    setSuggestedMood(null);
    setErrorMessage(null);
    setExtractedText(sample.text);
    setBookTitle(sample.title);
    setBookSubtitle(`${sample.subtitle} · ${sample.author}`);
    setIsSamplePage(true);
    const sampleSessionId = `sample-${targetMood}`;
    setActiveSessionId(sampleSessionId);
    setSessions((prev) =>
      upsertReadingSession(prev, {
        id: sampleSessionId,
        title: sample.title,
        subtitle: `${sample.subtitle} · ${sample.author}`,
        text: sample.text,
        mood: targetMood,
        language,
        isSample: true,
        openedAt: new Date().toISOString(),
      })
    );
    setExplanation(null);
    setExplanationLanguage(null);
    setExplainError(null);
    clearAudio();
    clearQuiz();
    clearRecall();
    setFlipDirection("next");
    setFlipKey((k) => k + 1);
    setChapter(0);
    setView("reader");

    if (ambientEnabled) {
      audioEngineRef.current?.playPageTurn();
      audioEngineRef.current?.startAmbient(targetMood);
      setIsAmbientPlaying(true);
      if (targetMood === "horror") {
        window.setTimeout(() => {
          audioEngineRef.current?.playTripleKnock();
        }, 450);
      }
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleFileSelected(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setExtractedText(null);
    setBookTitle(null);
    setBookSubtitle(null);
    setIsSamplePage(false);
    setSuggestedMood(null);
    setErrorMessage(null);
    setExplanation(null);
    setExplanationLanguage(null);
    setExplainError(null);
    clearAudio();
    clearQuiz();
    clearRecall();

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

    if (view === "login") {
      if (!profile) {
        const guestProfile = createReaderProfile({
          name: "Guest Reader",
          preferredLanguage: language,
          favoriteMood: mood,
          isGuest: true,
        });
        saveReaderProfile(guestProfile);
        setProfile(guestProfile);
      }
      setView("dashboard");
      window.setTimeout(() => {
        scannerSectionRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }, 120);
    }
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
    setSuggestedMood(null);
    clearAudio();
    clearQuiz();
    clearRecall();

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

      const derivedTitle = derivePageTitle(text, "Your Scanned Page");
      const detected = detectSuggestedMood(text);
      const effectiveMood = detected ?? mood;
      const scanSessionId = `scan-${Date.now()}`;

      setExtractedText(text);
      setBookTitle(derivedTitle);
      setBookSubtitle(selectedFile.name);
      setIsSamplePage(false);
      setActiveSessionId(scanSessionId);
      setSessions((prev) =>
        upsertReadingSession(prev, {
          id: scanSessionId,
          title: derivedTitle,
          subtitle: selectedFile.name,
          text,
          mood: effectiveMood,
          language,
          isSample: false,
          openedAt: new Date().toISOString(),
        })
      );
      setFlipDirection("next");
      setFlipKey((k) => k + 1);
      setChapter(0);
      setView("reader");

      setSuggestedMood(detected && detected !== mood ? detected : null);

      if (ambientEnabled) {
        audioEngineRef.current?.playPageTurn();
      }

      window.scrollTo({ top: 0, behavior: "smooth" });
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
      if (activeSessionId) {
        const sid = activeSessionId;
        setSessions((prev) =>
          updateReadingSession(prev, sid, (curr) => ({
            ...curr,
            hasExplained: true,
            language: payload.language ?? language,
          }))
        );
      }
    } catch {
      setExplainError(
        "Could not reach the ReadBuddy API. Make sure the backend is running."
      );
    } finally {
      setIsExplaining(false);
    }
  }

  async function requestSpeech(
    speechText: string,
    speechLanguage: ExplainLanguage,
    cacheKey: string
  ) {
    if (audioUrl && audioCacheKey === cacheKey) {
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
          text: speechText,
          language: speechLanguage,
          mood,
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
      setAudioCacheKey(cacheKey);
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

  async function handleReadStoryAsIs() {
    if (!extractedText) return;
    const cleanText = stripMarkdownForSpeech(extractedText);
    if (!cleanText) return;
    await requestSpeech(cleanText, "en", `original::${mood}::${cleanText}`);
  }

  async function handleListen() {
    if (!explanation || !explanationLanguage) return;
    await requestSpeech(
      explanation,
      explanationLanguage,
      `explain::${explanationLanguage}::${mood}::${explanation}`
    );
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

  async function submitRecallAudio(blob: Blob, extension: string) {
    if (!extractedText) return;

    if (!API_URL) {
      setRecallError(
        "API URL is missing. Set NEXT_PUBLIC_API_URL in web/.env.local and restart."
      );
      return;
    }

    if (blob.size === 0) {
      setRecallError("Your recording was empty. Please try again.");
      return;
    }

    recallAbortRef.current?.abort();
    const controller = new AbortController();
    recallAbortRef.current = controller;
    const requestId = recallRequestSeqRef.current + 1;
    recallRequestSeqRef.current = requestId;

    setIsCheckingRecall(true);
    setRecallError(null);
    setRecallResult(null);

    try {
      const formData = new FormData();
      formData.append("file", blob, `recall.${extension}`);
      formData.append("page_text", extractedText);
      formData.append("language", language);

      const response = await fetch(`${API_URL}/recall`, {
        method: "POST",
        body: formData,
        signal: controller.signal,
      });

      if (recallRequestSeqRef.current !== requestId) {
        return;
      }

      let payload: Partial<RecallResponse> & { detail?: string } = {};
      try {
        payload = await response.json();
      } catch {
        payload = {};
      }

      if (recallRequestSeqRef.current !== requestId) {
        return;
      }

      if (!response.ok) {
        if (response.status === 429) {
          setRecallError(
            payload.detail ||
              "Too many requests right now. Please wait a moment and try again."
          );
          return;
        }
        setRecallError(
          payload.detail || "Something went wrong while checking your answer."
        );
        return;
      }

      if (!payload.transcript || !payload.summary) {
        setRecallError("Could not evaluate your recording. Please try again.");
        return;
      }

      setRecallResult({
        transcript: payload.transcript,
        summary: payload.summary,
        got_right: Array.isArray(payload.got_right) ? payload.got_right : [],
        missed_points: Array.isArray(payload.missed_points)
          ? payload.missed_points
          : [],
        language: payload.language ?? language,
        stt_model: payload.stt_model ?? "saaras:v4",
        eval_model: payload.eval_model ?? "sarvam-105b",
      });
      if (activeSessionId) {
        const sid = activeSessionId;
        setSessions((prev) =>
          updateReadingSession(prev, sid, (curr) => ({
            ...curr,
            hasRecalled: true,
          }))
        );
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      if (recallRequestSeqRef.current !== requestId) {
        return;
      }
      setRecallError(
        "Could not reach the ReadBuddy API. Make sure the backend is running."
      );
    } finally {
      if (recallRequestSeqRef.current === requestId) {
        setIsCheckingRecall(false);
      }
    }
  }

  async function handleStartRecording() {
    if (!extractedText || isRecording || isCheckingRecall) return;

    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setRecallError(
        "Voice recording isn't supported in this browser. Try Chrome, Edge, or Safari."
      );
      return;
    }

    setRecallError(null);
    setRecallResult(null);
    recordingCanceledRef.current = false;
    recordingChunksRef.current = [];

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const { mimeType, extension } = pickAudioMimeType();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      recorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          recordingChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const canceled = recordingCanceledRef.current;
        const recordedType = recorder.mimeType || mimeType || "audio/webm";
        const chunks = recordingChunksRef.current;
        recordingChunksRef.current = [];
        stopMediaResources();

        if (!canceled && chunks.length > 0) {
          const blob = new Blob(chunks, { type: recordedType });
          const cleanExt = recordedType.includes("mp4")
            ? "mp4"
            : recordedType.includes("ogg")
              ? "ogg"
              : extension;
          void submitRecallAudio(blob, cleanExt);
        }
      };

      recorder.start();
      setIsRecording(true);
      setRecordingSeconds(0);

      let elapsed = 0;
      recordingTimerRef.current = window.setInterval(() => {
        elapsed += 1;
        setRecordingSeconds(elapsed);
        if (elapsed >= MAX_RECALL_SECONDS && recorder.state !== "inactive") {
          recorder.stop();
        }
      }, 1000);
    } catch {
      stopMediaResources();
      setRecallError(
        "Microphone permission was denied. Please allow mic access and try again."
      );
    }
  }

  function handleStopRecording() {
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }
  }

  const cleanedOriginalForSpeech = extractedText
    ? stripMarkdownForSpeech(extractedText)
    : "";
  const originalAudioIsCurrent =
    Boolean(audioUrl) &&
    Boolean(cleanedOriginalForSpeech) &&
    audioCacheKey === `original::${mood}::${cleanedOriginalForSpeech}`;
  const explainAudioIsCurrent =
    Boolean(audioUrl) &&
    Boolean(explanation) &&
    Boolean(explanationLanguage) &&
    audioCacheKey === `explain::${explanationLanguage}::${mood}::${explanation}`;

  const errorBoxClass = activeMood.isDark
    ? "border-rose-500/45 bg-rose-950/60 text-rose-100"
    : "border-red-200 bg-red-50 text-red-900";

  const dashboardStats = computeDashboardStats(sessions);

  if (!isProfileReady) {
    return (
      <div
        className={`relative flex min-h-screen items-center justify-center transition-colors duration-700 ${activeMood.shellClass}`}
      >
        <AtmosphereBackdrop mood={mood} isAudioPlaying={false} />
        <p className={`rb-display relative z-10 text-sm tracking-[0.2em] uppercase opacity-75 ${activeMood.headingClass}`}>
          Opening ReadBuddy…
        </p>
      </div>
    );
  }

  if (view === "login") {
    return (
      <>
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
        <LoginLanding
          mood={mood}
          language={language}
          stats={dashboardStats}
          sessions={sessions}
          isAmbientPlaying={isAmbientPlaying}
          onSelectMood={handleSelectMood}
          onSelectLanguage={setLanguage}
          onToggleAmbient={handleToggleAmbient}
          onQuickOpenBook={(targetMood) => {
            if (!profile) {
              const guestProfile = createReaderProfile({
                name: "Guest Reader",
                preferredLanguage: language,
                favoriteMood: targetMood,
                isGuest: true,
              });
              saveReaderProfile(guestProfile);
              setProfile(guestProfile);
            }
            handleLoadSample(targetMood);
          }}
          onOpenSession={(session) => {
            if (!profile) {
              const guestProfile = createReaderProfile({
                name: "Guest Reader",
                preferredLanguage: session.language,
                favoriteMood: session.mood,
                isGuest: true,
              });
              saveReaderProfile(guestProfile);
              setProfile(guestProfile);
            }
            handleOpenSession(session);
          }}
          onTakePhoto={() => cameraInputRef.current?.click()}
          onChooseFile={() => fileInputRef.current?.click()}
          onSignIn={handleSignIn}
        />
      </>
    );
  }

  return (
    <div
      className={`relative min-h-screen transition-colors duration-700 ${activeMood.shellClass}`}
    >
      <AtmosphereBackdrop
        mood={mood}
        isAudioPlaying={isNarratorPlaying || isAmbientPlaying}
      />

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

      {/* Top Navigation Bar */}
      <header
        className={`relative z-20 border-b backdrop-blur-md transition-colors duration-500 ${
          activeMood.isDark
            ? "border-white/10 bg-black/35"
            : "border-black/10 bg-white/65"
        }`}
      >
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleBackToDashboard}
              className="flex items-center gap-3 text-left transition hover:opacity-90"
            >
              <span
                className="flex h-9 w-9 items-center justify-center rounded-xl border"
                style={{
                  borderColor: `${activeMood.accentHex}70`,
                  color: activeMood.accentHex,
                  backgroundColor: `${activeMood.accentHex}18`,
                }}
              >
                <GenreIcon icon={activeMood.icon} className="h-5 w-5" />
              </span>
              <div>
                <p className="rb-display text-sm font-bold tracking-[0.14em] uppercase">
                  ReadBuddy
                </p>
                <p className={`text-[11px] ${activeMood.mutedTextClass}`}>
                  {activeMood.label} · {activeMood.voiceLabel}
                </p>
              </div>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {view === "reader" && (
              <button
                type="button"
                onClick={handleBackToDashboard}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${activeMood.buttonSecondaryClass}`}
              >
                &larr; Dashboard
              </button>
            )}
            <div
              role="radiogroup"
              aria-label="Explanation language"
              className={`flex rounded-xl border p-0.5 ${activeMood.borderClass}`}
            >
              {(["en", "kn", "hi"] as ExplainLanguage[]).map((code) => {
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
                        clearRecall();
                      }
                      setLanguage(code);
                      setExplainError(null);
                    }}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? activeMood.buttonPrimaryClass
                        : `${activeMood.mutedTextClass} hover:opacity-100`
                    } disabled:opacity-50`}
                  >
                    {LANGUAGE_SHORT[code]}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleToggleAmbient}
              aria-label={isAmbientPlaying ? "Mute ambient music" : "Play ambient music"}
              className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${activeMood.buttonSecondaryClass}`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  isAmbientPlaying ? "animate-pulse" : "opacity-40"
                }`}
                style={{ backgroundColor: activeMood.accentHex }}
              />
              <span className="hidden sm:inline">
                {isAmbientPlaying ? "Music On" : "Music Off"}
              </span>
            </button>

            {profile && (
              <button
                type="button"
                onClick={handleSignOut}
                title={`Signed in as ${profile.name} (local preview)`}
                className={`rounded-xl border px-2.5 py-2 text-xs font-semibold transition ${activeMood.buttonSecondaryClass}`}
              >
                <span className="hidden sm:inline">{profile.name} · </span>
                Sign out
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-5xl px-4 pb-28 pt-7 sm:px-6 sm:pt-10">
        {view === "dashboard" ? (
          <DashboardHome
            readerName={profile?.name}
            mood={mood}
            stats={dashboardStats}
            sessions={sessions}
            isAmbientPlaying={isAmbientPlaying}
            previewUrl={previewUrl}
            isLoadingScan={isLoading}
            errorMessage={errorMessage}
            suggestedMood={suggestedMood}
            hasExtractedText={Boolean(extractedText)}
            isSamplePage={isSamplePage}
            scannerRef={scannerSectionRef}
            libraryRef={librarySectionRef}
            onSelectMood={handleSelectMood}
            onLoadSample={handleLoadSample}
            onOpenSession={handleOpenSession}
            onDeleteSession={handleDeleteSession}
            onClearHistory={handleClearHistory}
            onTakePhoto={() => cameraInputRef.current?.click()}
            onChooseFile={() => fileInputRef.current?.click()}
            onExtractText={handleReadPage}
            onClearScan={resetAll}
            onDismissSuggestedMood={() => setSuggestedMood(null)}
            onPreviewCue={handlePreviewCue}
            onReturnToCurrentBook={() => {
              setView("reader");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        ) : null}

        {/* Interactive 3D Open-Book Experience */}
        {view === "reader" && extractedText && (
          <section ref={bookSectionRef} className="rb-book-stage scroll-mt-6">
            {suggestedMood && suggestedMood !== mood && (
              <div
                className={`mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs backdrop-blur-sm ${activeMood.subtleCardClass}`}
              >
                <span>
                  This page sounds like{" "}
                  <strong>{MOODS[suggestedMood].label}</strong>. Switch
                  atmosphere and voice?
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleSelectMood(suggestedMood)}
                    className={`rounded-lg px-3 py-1 font-semibold ${activeMood.buttonPrimaryClass}`}
                  >
                    Switch to {MOODS[suggestedMood].shortLabel}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSuggestedMood(null)}
                    className={`rounded-lg border px-2.5 py-1 ${activeMood.buttonSecondaryClass}`}
                  >
                    Keep
                  </button>
                </div>
              </div>
            )}
            {/* Chapter Ribbon Tabs */}
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {CHAPTERS.map((ch) => {
                  const active = chapter === ch.index;
                  return (
                    <button
                      key={ch.index}
                      type="button"
                      onClick={() => goToChapter(ch.index)}
                      className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                        active
                          ? activeMood.buttonPrimaryClass
                          : activeMood.buttonSecondaryClass
                      }`}
                    >
                      {ch.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={resetAll}
                className={`text-xs font-semibold underline-offset-4 hover:underline ${activeMood.mutedTextClass}`}
              >
                Close book
              </button>
            </div>

            {/* Ornate Book Frame */}
            <div
              key={`${mood}-${chapter}-${flipKey}`}
              className={`relative overflow-hidden rounded-3xl border p-5 sm:p-8 ${
                activeMood.bookPageClass
              } ${activeMood.cardClass} ${
                flipDirection === "next" ? "rb-page-next" : "rb-page-prev"
              }`}
            >
              {/* Victorian corner flourishes */}
              <CornerFlourish
                color={activeMood.accentHex}
                className="pointer-events-none absolute left-2 top-2 h-11 w-11 sm:h-14 sm:w-14"
              />
              <CornerFlourish
                color={activeMood.accentHex}
                className="pointer-events-none absolute right-2 top-2 h-11 w-11 rotate-90 sm:h-14 sm:w-14"
              />
              <CornerFlourish
                color={activeMood.accentHex}
                className="pointer-events-none absolute bottom-2 left-2 h-11 w-11 -rotate-90 sm:h-14 sm:w-14"
              />
              <CornerFlourish
                color={activeMood.accentHex}
                className="pointer-events-none absolute bottom-2 right-2 h-11 w-11 rotate-180 sm:h-14 sm:w-14"
              />

              {/* Subtle center spine shadow on wide screens */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-12 -translate-x-1/2 bg-gradient-to-r from-transparent via-black/15 to-transparent lg:block"
              />

              {/* Book Header */}
              <div
                className={`relative mb-6 flex flex-wrap items-center justify-between gap-2 border-b pb-3 ${activeMood.borderClass}`}
              >
                <div>
                  <p className="rb-display text-sm font-bold tracking-[0.14em] uppercase">
                    {bookTitle ?? activeMood.sample.title}
                  </p>
                  {bookSubtitle && (
                    <p className={`text-xs ${activeMood.mutedTextClass}`}>
                      {bookSubtitle}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePreviewCue}
                    className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${activeMood.buttonSecondaryClass}`}
                  >
                    {activeMood.cueButtonLabel}
                  </button>
                  <span
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${activeMood.badgeClass}`}
                  >
                    Page {chapter + 1} of 4
                  </span>
                </div>
              </div>

              {/* PAGE 1: Extracted Story Spread */}
              {chapter === 0 && (
                <div className="relative grid gap-6 lg:grid-cols-2 lg:gap-10">
                  <div className="flex flex-col justify-between">
                    <MarkdownPage
                      text={extractedText}
                      headingClass={activeMood.headingClass}
                      bodyClass={activeMood.bodyTextClass}
                    />

                    {/* Kinetic mood typography beat (inspired by the "Knock. Knock. Knock." scene) */}
                    <div className="mt-6 flex flex-wrap items-center gap-4 pt-2">
                      {activeMood.kineticWords.map((word, idx) => (
                        <button
                          key={`${mood}-${word}-${idx}`}
                          type="button"
                          onClick={handlePreviewCue}
                          title={`Click to hear ${activeMood.shortLabel} sound cue`}
                          className={`rb-kinetic rb-display cursor-pointer text-xl font-bold tracking-wide sm:text-2xl ${activeMood.headingClass}`}
                          style={{ animationDelay: `${idx * 0.45}s` }}
                        >
                          {word}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-4">
                    <BookArtwork
                      mood={mood}
                      isPlaying={isNarratorPlaying || isAmbientPlaying}
                    />

                    {/* Read-along Audio Player right next to the story */}
                    <div
                      className={`rounded-2xl border p-4 ${activeMood.subtleCardClass}`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p
                            className={`text-xs font-semibold ${activeMood.headingClass}`}
                          >
                            Read Along ({activeMood.shortLabel} voice)
                          </p>
                          <p className={`text-[11px] ${activeMood.mutedTextClass}`}>
                            {activeMood.voiceLabel} · ambient music syncs on play
                          </p>
                        </div>
                        {isNarratorPlaying && (
                          <div
                            aria-hidden="true"
                            className="flex h-4 items-end gap-0.5"
                          >
                            {[0, 1, 2, 3, 4].map((bar) => (
                              <span
                                key={bar}
                                className="rb-wave-bar h-full w-1 rounded-full"
                                style={{
                                  backgroundColor: activeMood.accentHex,
                                  animationDelay: `${bar * 0.14}s`,
                                }}
                              />
                            ))}
                          </div>
                        )}
                      </div>

                      {!originalAudioIsCurrent && !isSpeaking && (
                        <button
                          type="button"
                          onClick={handleReadStoryAsIs}
                          className={`mt-3 w-full rounded-xl px-4 py-2.5 text-sm font-semibold transition active:scale-[0.98] ${activeMood.buttonPrimaryClass}`}
                        >
                          Generate story audio
                        </button>
                      )}

                      {isSpeaking && (
                        <div
                          role="status"
                          aria-live="polite"
                          className={`mt-3 flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs ${activeMood.borderClass}`}
                        >
                          <span
                            className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent"
                            style={{ color: activeMood.accentHex }}
                          />
                          <span>
                            Generating {activeMood.shortLabel} narration…
                          </span>
                        </div>
                      )}

                      {speakError && (
                        <div
                          role="alert"
                          className={`mt-3 rounded-xl border p-2.5 text-xs ${errorBoxClass}`}
                        >
                          <p className="font-semibold">Unable to generate audio</p>
                          <p className="mt-0.5 opacity-90">{speakError}</p>
                        </div>
                      )}

                      {audioUrl && originalAudioIsCurrent && (
                        <div className="mt-3">
                          <audio
                            key={audioUrl}
                            controls
                            preload="metadata"
                            src={audioUrl}
                            onPlay={() => {
                              setIsNarratorPlaying(true);
                              if (ambientEnabled) {
                                audioEngineRef.current?.startAmbient(mood);
                                setIsAmbientPlaying(true);
                              }
                            }}
                            onPause={() => {
                              setIsNarratorPlaying(false);
                              audioEngineRef.current?.stopAmbient();
                              setIsAmbientPlaying(false);
                            }}
                            onEnded={() => {
                              setIsNarratorPlaying(false);
                              audioEngineRef.current?.stopAmbient();
                              setIsAmbientPlaying(false);
                              if (ambientEnabled && mood === "horror") {
                                audioEngineRef.current?.playSubSwell(0.5);
                              }
                            }}
                            className="w-full"
                          >
                            Your browser does not support the audio element.
                          </audio>
                          <p
                            className={`mt-1.5 text-[11px] ${activeMood.mutedTextClass}`}
                          >
                            Press play to read along with {activeMood.soundLabel}.
                          </p>
                        </div>
                      )}
                    </div>

                    {previewUrl && !isSamplePage && (
                      <div
                        className={`overflow-hidden rounded-xl border p-2 ${activeMood.subtleCardClass}`}
                      >
                        <p
                          className={`mb-1.5 text-[11px] font-semibold ${activeMood.mutedTextClass}`}
                        >
                          Original scanned photo
                        </p>
                        <img
                          src={previewUrl}
                          alt="Original book page"
                          className="max-h-36 w-full rounded-lg object-contain"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* PAGE 2: Read As-Is + Optional Explanation */}
              {chapter === 1 && (
                <div className="relative grid gap-6 lg:grid-cols-2 lg:gap-10">
                  <div className="flex flex-col gap-4">
                    <div>
                      <h2
                        className={`rb-display text-xl font-bold tracking-wide ${activeMood.headingClass}`}
                      >
                        Listen to the Story
                      </h2>
                      <p className={`mt-1 text-xs ${activeMood.mutedTextClass}`}>
                        Voice mood: <strong>{activeMood.voiceLabel}</strong>. Read
                        the original page directly, or get a simpler explanation
                        in {LANGUAGE_LABELS[language]}.
                      </p>
                    </div>

                    {/* Direct read-as-is button (no LLM rewrite needed) */}
                    <button
                      type="button"
                      onClick={handleReadStoryAsIs}
                      disabled={isSpeaking}
                      className={`w-full rounded-xl px-4 py-3 text-sm font-semibold transition active:scale-[0.98] disabled:opacity-60 ${activeMood.buttonPrimaryClass}`}
                    >
                      {isSpeaking
                        ? "Preparing voice…"
                        : originalAudioIsCurrent
                          ? "Story audio ready below"
                          : `Read original story aloud (${activeMood.shortLabel} voice)`}
                    </button>

                    {isSpeaking && (
                      <div
                        role="status"
                        aria-live="polite"
                        className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${activeMood.subtleCardClass}`}
                      >
                        <span
                          className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent"
                          style={{ color: activeMood.accentHex }}
                        />
                        <span>
                          Recording {activeMood.shortLabel} narration with Sarvam
                          Bulbul…
                        </span>
                      </div>
                    )}

                    {speakError && (
                      <div
                        role="alert"
                        className={`rounded-xl border p-3 text-xs ${errorBoxClass}`}
                      >
                        <p className="font-semibold">Unable to generate audio</p>
                        <p className="mt-0.5 opacity-90">{speakError}</p>
                      </div>
                    )}

                    {audioUrl && (
                      <div
                        className={`rounded-2xl border p-3.5 ${activeMood.subtleCardClass}`}
                      >
                        <div className="mb-2 flex items-center justify-between text-[11px]">
                          <span className={activeMood.mutedTextClass}>
                            {originalAudioIsCurrent
                              ? "Original story · press play (music fades in)"
                              : `Simple explanation (${LANGUAGE_LABELS[explanationLanguage ?? language]}) · press play`}
                          </span>
                          {isNarratorPlaying && (
                            <div
                              aria-hidden="true"
                              className="flex h-4 items-end gap-0.5"
                            >
                              {[0, 1, 2, 3, 4].map((bar) => (
                                <span
                                  key={bar}
                                  className="rb-wave-bar h-full w-1 rounded-full"
                                  style={{
                                    backgroundColor: activeMood.accentHex,
                                    animationDelay: `${bar * 0.14}s`,
                                  }}
                                />
                              ))}
                            </div>
                          )}
                        </div>

                        <audio
                          key={audioUrl}
                          controls
                          preload="metadata"
                          src={audioUrl}
                          onPlay={() => {
                            setIsNarratorPlaying(true);
                            if (ambientEnabled) {
                              audioEngineRef.current?.startAmbient(mood);
                              setIsAmbientPlaying(true);
                            }
                          }}
                          onPause={() => {
                            setIsNarratorPlaying(false);
                            audioEngineRef.current?.stopAmbient();
                            setIsAmbientPlaying(false);
                          }}
                          onEnded={() => {
                            setIsNarratorPlaying(false);
                            audioEngineRef.current?.stopAmbient();
                            setIsAmbientPlaying(false);
                            if (ambientEnabled && mood === "horror") {
                              audioEngineRef.current?.playSubSwell(0.5);
                            }
                          }}
                          className="w-full"
                        >
                          Your browser does not support the audio element.
                        </audio>
                      </div>
                    )}

                    {/* Optional simplified explanation / translation */}
                    <div
                      className={`rounded-2xl border p-4 ${activeMood.subtleCardClass}`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-xs font-semibold">
                            Need it explained simply in {LANGUAGE_LABELS[language]}?
                          </p>
                          <p className={`text-[11px] ${activeMood.mutedTextClass}`}>
                            Optional 100–150 word summary using only this page.
                          </p>
                        </div>
                        {explanation && !isExplaining && (
                          <button
                            type="button"
                            onClick={handleExplainPage}
                            className={`text-[11px] font-semibold underline-offset-4 hover:underline ${activeMood.mutedTextClass}`}
                          >
                            Refresh
                          </button>
                        )}
                      </div>

                      {isExplaining ? (
                        <div
                          role="status"
                          aria-live="polite"
                          className={`mt-3 flex items-center gap-3 rounded-xl border px-3.5 py-3 text-xs ${activeMood.borderClass}`}
                        >
                          <span
                            className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent"
                            style={{ color: activeMood.accentHex }}
                          />
                          <span>
                            Explaining in {LANGUAGE_LABELS[language]}…
                          </span>
                        </div>
                      ) : (
                        !explanation && (
                          <button
                            type="button"
                            onClick={handleExplainPage}
                            className={`mt-3 w-full rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${activeMood.buttonSecondaryClass}`}
                          >
                            Explain simply in {LANGUAGE_LABELS[language]}
                          </button>
                        )
                      )}

                      {explainError && (
                        <div
                          role="alert"
                          className={`mt-3 rounded-xl border p-3 text-xs ${errorBoxClass}`}
                        >
                          <p className="font-semibold">Unable to explain page</p>
                          <p className="mt-1 opacity-90">{explainError}</p>
                        </div>
                      )}

                      {explanation && explanationLanguage && (
                        <div className="mt-3 border-t pt-3" style={{ borderColor: `${activeMood.accentHex}30` }}>
                          <div className="mb-2 flex items-center justify-between gap-2">
                            <span
                              className={`text-xs font-semibold ${activeMood.headingClass}`}
                            >
                              {LANGUAGE_LABELS[explanationLanguage]} summary
                            </span>
                            <button
                              type="button"
                              onClick={handleListen}
                              disabled={isSpeaking}
                              className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition disabled:opacity-60 ${activeMood.buttonSecondaryClass}`}
                            >
                              {explainAudioIsCurrent
                                ? "Summary audio ready"
                                : "Read summary aloud"}
                            </button>
                          </div>

                          <p className="rb-serif whitespace-pre-wrap break-words text-base leading-[1.85]">
                            {explanation}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col justify-between gap-4">
                    <BookArtwork
                      mood={mood}
                      isPlaying={isNarratorPlaying || isAmbientPlaying}
                    />
                    <div
                      className={`rounded-2xl border p-4 text-xs leading-relaxed ${activeMood.subtleCardClass}`}
                    >
                      <p className="font-semibold">
                        Emotion Soundtrack: {activeMood.soundLabel}
                      </p>
                      <p className={`mt-1 ${activeMood.mutedTextClass}`}>
                        Pressing play on the narrator automatically fades in a
                        soft, ducked Web Audio soundscape underneath the voice.
                        Use the floating sound button in the bottom-right corner
                        to adjust volume or preview cues like knocks.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* PAGE 3: Voice Recall */}
              {chapter === 2 && (
                <div className="relative grid gap-6 lg:grid-cols-2 lg:gap-10">
                  <div className="flex flex-col gap-4">
                    <div>
                      <h2
                        className={`rb-display text-xl font-bold tracking-wide ${activeMood.headingClass}`}
                      >
                        Say What You Remember
                      </h2>
                      <p className={`mt-1 text-xs ${activeMood.mutedTextClass}`}>
                        Speak in {LANGUAGE_LABELS[language]} (mixing English
                        terms is fine, up to {MAX_RECALL_SECONDS} seconds).
                      </p>
                    </div>

                    {isRecording ? (
                      <div
                        className={`flex flex-col gap-3 rounded-xl border p-4 ${errorBoxClass}`}
                      >
                        <div className="flex items-center justify-between text-sm font-semibold">
                          <span className="flex items-center gap-2">
                            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-current" />
                            Listening…
                          </span>
                          <span className="tabular-nums">
                            {recordingSeconds}s / {MAX_RECALL_SECONDS}s
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={handleStopRecording}
                          className={`w-full rounded-xl px-4 py-2.5 text-sm font-semibold ${activeMood.buttonPrimaryClass}`}
                        >
                          Stop &amp; check my answer
                        </button>
                      </div>
                    ) : isCheckingRecall ? (
                      <div
                        role="status"
                        aria-live="polite"
                        className={`flex items-center gap-3 rounded-xl border px-4 py-4 text-sm ${activeMood.subtleCardClass}`}
                      >
                        <span
                          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
                          style={{ color: activeMood.accentHex }}
                        />
                        <span>Listening &amp; checking against the page…</span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={handleStartRecording}
                        className={`w-full rounded-xl px-4 py-3 text-sm font-semibold transition active:scale-[0.98] ${activeMood.buttonPrimaryClass}`}
                      >
                        {recallResult ? "Record again" : "Start recording"}
                      </button>
                    )}

                    {recallError && (
                      <div
                        role="alert"
                        className={`rounded-xl border p-3 text-sm ${errorBoxClass}`}
                      >
                        <p className="font-semibold">
                          Unable to check recording
                        </p>
                        <p className="mt-1 opacity-90">{recallError}</p>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-3">
                    {recallResult ? (
                      <>
                        <div
                          className={`rounded-xl border p-3.5 ${activeMood.subtleCardClass}`}
                        >
                          <p
                            className={`text-[11px] font-semibold uppercase tracking-wider ${activeMood.mutedTextClass}`}
                          >
                            What you said
                          </p>
                          <p className="mt-1 text-sm leading-relaxed">
                            {recallResult.transcript}
                          </p>
                        </div>

                        <div
                          className={`rounded-xl border p-4 text-sm ${activeMood.subtleCardClass}`}
                        >
                          <p
                            className={`font-semibold ${activeMood.headingClass}`}
                          >
                            {recallResult.summary}
                          </p>

                          {recallResult.got_right.length > 0 && (
                            <div className="mt-3">
                              <p className="text-xs font-semibold text-emerald-500">
                                What you got right
                              </p>
                              <ul className="mt-1 list-disc space-y-1 pl-4">
                                {recallResult.got_right.map((item, idx) => (
                                  <li key={`right-${idx}`}>{item}</li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {recallResult.missed_points.length > 0 && (
                            <div className="mt-3">
                              <p className="text-xs font-semibold text-amber-500">
                                Worth remembering
                              </p>
                              <ul className="mt-1 list-disc space-y-1 pl-4">
                                {recallResult.missed_points.map((item, idx) => (
                                  <li key={`miss-${idx}`}>{item}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      </>
                    ) : (
                      <div
                        className={`flex h-full flex-col justify-center rounded-2xl border p-5 text-center ${activeMood.subtleCardClass}`}
                      >
                        <p className="rb-serif text-base italic opacity-90">
                          Retelling a page in your own voice locks the story
                          into memory.
                        </p>
                        <p
                          className={`mt-2 text-xs ${activeMood.mutedTextClass}`}
                        >
                          Powered by Sarvam Saaras v4 (codemix) + Sarvam 105B.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* PAGE 4: Grounded Quiz */}
              {chapter === 3 && (
                <div className="relative">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2
                        className={`rb-display text-xl font-bold tracking-wide ${activeMood.headingClass}`}
                      >
                        Quick Quiz
                      </h2>
                      <p className={`mt-0.5 text-xs ${activeMood.mutedTextClass}`}>
                        3 comprehension questions in {LANGUAGE_LABELS[language]}{" "}
                        with verbatim proof lines.
                      </p>
                    </div>
                    {quizQuestions && !isQuizLoading && (
                      <button
                        type="button"
                        onClick={handleGenerateQuiz}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${activeMood.buttonSecondaryClass}`}
                      >
                        New quiz
                      </button>
                    )}
                  </div>

                  {!quizQuestions && !isQuizLoading && (
                    <button
                      type="button"
                      onClick={handleGenerateQuiz}
                      className={`mt-4 w-full rounded-xl px-4 py-3 text-sm font-semibold transition active:scale-[0.98] sm:w-auto sm:px-8 ${activeMood.buttonPrimaryClass}`}
                    >
                      Start 3-question quiz
                    </button>
                  )}

                  {isQuizLoading && (
                    <div
                      role="status"
                      aria-live="polite"
                      className={`mt-4 flex items-center gap-3 rounded-xl border px-4 py-4 text-sm ${activeMood.subtleCardClass}`}
                    >
                      <span
                        className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
                        style={{ color: activeMood.accentHex }}
                      />
                      <span>Building quiz in {LANGUAGE_LABELS[language]}…</span>
                    </div>
                  )}

                  {quizError && (
                    <div
                      role="alert"
                      className={`mt-4 rounded-xl border p-3 text-sm ${errorBoxClass}`}
                    >
                      <p className="font-semibold">Unable to create quiz</p>
                      <p className="mt-1 opacity-90">{quizError}</p>
                    </div>
                  )}

                  {quizQuestions &&
                    quizLanguage &&
                    !isQuizLoading &&
                    (() => {
                      const total = quizQuestions.length;
                      const score = quizQuestions.reduce(
                        (sum, q, idx) =>
                          selectedAnswers[idx] === q.correct_index
                            ? sum + 1
                            : sum,
                        0
                      );

                      if (showQuizScore) {
                        return (
                          <div
                            className={`mt-5 rounded-2xl border p-6 text-center ${activeMood.subtleCardClass}`}
                          >
                            <p
                              className={`text-xs font-semibold tracking-wider uppercase ${activeMood.headingClass}`}
                            >
                              Final Score ({LANGUAGE_LABELS[quizLanguage]})
                            </p>
                            <p className="rb-display mt-2 text-4xl font-bold">
                              {score} / {total}
                            </p>
                            <div className="mx-auto mt-5 flex max-w-sm gap-3">
                              <button
                                type="button"
                                onClick={handleTryAgainQuiz}
                                className={`flex-1 rounded-xl border px-4 py-2.5 text-sm font-semibold ${activeMood.buttonSecondaryClass}`}
                              >
                                Try again
                              </button>
                              <button
                                type="button"
                                onClick={handleGenerateQuiz}
                                className={`flex-1 rounded-xl px-4 py-2.5 text-sm font-semibold ${activeMood.buttonPrimaryClass}`}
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
                      const isCorrect =
                        answered && chosen === currentQ.correct_index;

                      return (
                        <div className="mt-5 max-w-2xl">
                          <p
                            className={`text-xs font-semibold ${activeMood.headingClass}`}
                          >
                            Question {quizIndex + 1} of {total}
                          </p>
                          <p className="rb-serif mt-1.5 text-lg font-medium leading-relaxed">
                            {currentQ.question}
                          </p>

                          <div className="mt-4 flex flex-col gap-2.5">
                            {currentQ.options.map((option, optIdx) => {
                              let cls = activeMood.buttonSecondaryClass;
                              if (answered) {
                                if (optIdx === currentQ.correct_index) {
                                  cls =
                                    "border-emerald-500 bg-emerald-500/15 text-emerald-300";
                                  if (!activeMood.isDark) {
                                    cls =
                                      "border-emerald-600 bg-emerald-50 text-emerald-900";
                                  }
                                } else if (optIdx === chosen) {
                                  cls = errorBoxClass;
                                } else {
                                  cls = `${activeMood.subtleCardClass} opacity-55`;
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
                                  className={`w-full rounded-xl border px-4 py-3 text-left text-sm leading-snug transition disabled:cursor-default ${cls}`}
                                >
                                  {option}
                                </button>
                              );
                            })}
                          </div>

                          {answered && (
                            <div
                              className={`mt-4 rounded-xl border p-4 text-sm ${
                                isCorrect
                                  ? activeMood.isDark
                                    ? "border-emerald-500/50 bg-emerald-950/50 text-emerald-100"
                                    : "border-emerald-200 bg-emerald-50 text-emerald-900"
                                  : errorBoxClass
                              }`}
                            >
                              <p className="font-semibold">
                                {isCorrect ? "Correct!" : "Not quite."}
                              </p>
                              <p className="mt-1 opacity-95">
                                {currentQ.reason}
                              </p>
                              <p className="rb-serif mt-2.5 border-l-2 border-current/40 pl-3 text-sm italic opacity-90">
                                &ldquo;{currentQ.source_sentence}&rdquo;
                              </p>
                              <button
                                type="button"
                                onClick={() => {
                                  if (quizIndex + 1 < total) {
                                    setQuizIndex((idx) => idx + 1);
                                  } else {
                                    setShowQuizScore(true);
                                    if (activeSessionId) {
                                      const sid = activeSessionId;
                                      setSessions((prev) =>
                                        updateReadingSession(prev, sid, (curr) => ({
                                          ...curr,
                                          lastQuizScore: score,
                                          lastQuizTotal: total,
                                          quizAttempts: (curr.quizAttempts ?? 0) + 1,
                                        }))
                                      );
                                    }
                                    if (ambientEnabled) {
                                      audioEngineRef.current?.playMoodCue(mood);
                                    }
                                  }
                                }}
                                className={`mt-4 w-full rounded-xl px-4 py-2.5 text-sm font-semibold sm:w-auto sm:px-6 ${activeMood.buttonPrimaryClass}`}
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
                </div>
              )}

              {/* Bottom Book Spread Page-Flip Controls */}
              <div
                className={`relative mt-8 flex items-center justify-between border-t pt-4 ${activeMood.borderClass}`}
              >
                <button
                  type="button"
                  disabled={chapter === 0}
                  onClick={() =>
                    goToChapter(Math.max(0, chapter - 1) as BookSpreadIndex)
                  }
                  className={`rounded-xl border px-4 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-35 ${activeMood.buttonSecondaryClass}`}
                >
                  &larr; Previous page
                </button>

                <span className={`rb-serif text-xs ${activeMood.mutedTextClass}`}>
                  — {chapter + 1} / 4 —
                </span>

                <button
                  type="button"
                  disabled={chapter === 3}
                  onClick={() =>
                    goToChapter(Math.min(3, chapter + 1) as BookSpreadIndex)
                  }
                  className={`rounded-xl px-4 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-35 ${activeMood.buttonPrimaryClass}`}
                >
                  Next page &rarr;
                </button>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Floating Ambient Sound FAB (bottom-right, inspired by your video) */}
      <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5">
        {isSoundPanelOpen && (
          <div
            className={`w-64 rounded-2xl border p-4 backdrop-blur-xl ${activeMood.cardClass}`}
          >
            <div className="flex items-center justify-between">
              <p className="rb-display text-xs font-bold tracking-wider uppercase">
                Soundscape
              </p>
              <button
                type="button"
                onClick={() => setIsSoundPanelOpen(false)}
                className={`text-xs ${activeMood.mutedTextClass} hover:opacity-100`}
              >
                Close
              </button>
            </div>
            <p className={`mt-1 text-xs ${activeMood.mutedTextClass}`}>
              {activeMood.soundLabel}
            </p>

            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={handleToggleAmbient}
                className={`flex-1 rounded-xl px-3 py-2 text-xs font-semibold ${
                  isAmbientPlaying
                    ? activeMood.buttonPrimaryClass
                    : activeMood.buttonSecondaryClass
                }`}
              >
                {isAmbientPlaying ? "Pause music" : "Play music"}
              </button>
              <button
                type="button"
                onClick={handlePreviewCue}
                className={`rounded-xl border px-3 py-2 text-xs font-semibold ${activeMood.buttonSecondaryClass}`}
              >
                SFX
              </button>
            </div>

            <div className="mt-3">
              <div className="mb-1 flex justify-between text-[11px]">
                <span className={activeMood.mutedTextClass}>Volume</span>
                <span className="tabular-nums">
                  {Math.round(ambientVolume * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={ambientVolume}
                onChange={(e) => setAmbientVolume(parseFloat(e.target.value))}
                className="w-full accent-current"
                style={{ accentColor: activeMood.accentHex }}
              />
            </div>

            <button
              type="button"
              onClick={() => audioEngineRef.current?.playPageTurn()}
              className={`mt-3 w-full rounded-lg border px-3 py-1.5 text-[11px] font-semibold ${activeMood.buttonSecondaryClass}`}
            >
              Test page-turn rustle
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setIsSoundPanelOpen((open) => !open)}
          aria-label="Open soundscape controls"
          className="flex h-13 w-13 items-center justify-center rounded-full text-white shadow-2xl transition hover:scale-105 active:scale-95"
          style={{
            backgroundColor: activeMood.accentHex,
            boxShadow: `0 0 28px ${activeMood.accentHex}99`,
          }}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="h-6 w-6"
          >
            <path d="M11 5L6 9H2v6h4l5 4V5z" strokeLinejoin="round" />
            {isAmbientPlaying || isNarratorPlaying ? (
              <>
                <path d="M15.5 8.5a5 5 0 0 1 0 7" strokeLinecap="round" />
                <path d="M19 5a10 10 0 0 1 0 14" strokeLinecap="round" />
              </>
            ) : (
              <path d="M16 9l5 6M21 9l-5 6" strokeLinecap="round" />
            )}
          </svg>
        </button>
      </div>
    </div>
  );
}
