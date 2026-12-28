"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";

import { AtmosphereBackdrop } from "@/components/AtmosphereBackdrop";
import { BookArtwork, GenreIcon } from "@/components/BookArtwork";
import { MOOD_ORDER, MOODS, type MoodId } from "@/lib/moods";
import type { ReadingLanguage } from "@/lib/readingHistory";

const LANGUAGE_OPTIONS: Array<{ code: ReadingLanguage; label: string }> = [
  { code: "en", label: "English" },
  { code: "kn", label: "ಕನ್ನಡ" },
  { code: "hi", label: "हिन्दी" },
];

const ROTATING_WORDS = ["story", "chapter", "mystery", "emotion"];

type DemoStage = "scan" | "explain" | "listen" | "quiz";

const DEMO_STAGES: Array<{
  id: DemoStage;
  label: string;
  chip: string;
  caption: string;
  outputTitle: string;
  outputText: string;
  meta: string;
}> = [
  {
    id: "scan",
    label: "Scan Page",
    chip: "Document AI",
    caption: "Snap a printed page — messy lighting turns into clean serif text.",
    outputTitle: "Clean Extracted Page",
    outputText:
      "Every night at 2:14 a.m., someone knocked three times on the door of Apartment 4B. Before she could step back, the fourth knock came from inside the closet.",
    meta: "JPG / PNG → Structured Markdown",
  },
  {
    id: "explain",
    label: "Explain Simply",
    chip: "Sarvam 105B",
    caption: "Instant 100–150 word explanation in plain spoken English, Kannada, or Hindi.",
    outputTitle: "Simple Story Summary · ಕನ್ನಡ / हिन्दी",
    outputText:
      "ಆ ರಾತ್ರಿ 2:14 ಕ್ಕೆ ಬಾಗಿಲಿನ ಮೇಲೆ ಮೂರು ಬಾರಿ ಶಬ್ದ ಕೇಳಿಸಿತು. ಆದರೆ ನಾಲ್ಕನೇ ಶಬ್ದ ಹೊರಗಿನಿಂದಲ್ಲ, ಕಪಾಟಿನ ಒಳಗಿನಿಂದ ಬಂತು.",
    meta: "Grounded strictly to your book page",
  },
  {
    id: "listen",
    label: "Read With Music",
    chip: "Bulbul v4 Flash",
    caption: "Expressive storytelling voice synced with live procedural ambient soundscapes.",
    outputTitle: "Now Playing · Horror Mood",
    outputText:
      "“चौथी दस्तक बाहर से नहीं, अलमारी के अंदर से आई थी।” — slow dramatic narration with eerie wind & muffled knock cues.",
    meta: "5 mood voices · Web Audio engine",
  },
  {
    id: "quiz",
    label: "Quiz & Proof",
    chip: "Verified JSON",
    caption: "Test understanding with 3 questions backed by the exact English proof line.",
    outputTitle: "Question 1 of 3 · Verified",
    outputText:
      "Correct! Proof from page: “It did not come from the hallway. It came from inside the bedroom closet right behind her.”",
    meta: "Exact sentence verified in backend",
  },
];

const LANGUAGE_PREVIEWS: Record<
  ReadingLanguage,
  { tag: string; headline: string; body: string }
> = {
  en: {
    tag: "English · Original & Simplified",
    headline: "Read the book as it is — or simply.",
    body: "“The fourth knock didn't come from the hallway. It came from inside the bedroom closet right behind her.”",
  },
  kn: {
    tag: "ಕನ್ನಡ · Natural Spoken Kannada",
    headline: "ಪುಸ್ತಕದ ಕಥೆಯನ್ನು ನಿಮಗೆ ಹತ್ತಿರದ ಭಾಷೆಯಲ್ಲಿ ಕೇಳಿ.",
    body: "“ನಾಲ್ಕನೇ ಬಾಗಿಲು ತಟ್ಟುವ ಶಬ್ದ ಹೊರಗಿನಿಂದಲ್ಲ, ಅವಳ ಹಿಂದಿದ್ದ ಕಪಾಟಿನ ಒಳಗಿನಿಂದ ಬಂತು.”",
  },
  hi: {
    tag: "हिन्दी · Expressive Hindi Narration",
    headline: "हर पन्ने की कहानी को महसूस करते हुए सुनें।",
    body: "“चौथी दस्तक बाहर गलियारे से नहीं, बल्कि उसके ठीक पीछे अलमारी के अंदर से आई थी।”",
  },
};

const MARQUEE_ITEMS = [
  "Sarvam Document AI",
  "Bulbul v4 Flash Voices",
  "Saaras v4 Code-Mix STT",
  "Sarvam 105B Reasoning-Free JSON",
  "English · ಕನ್ನಡ · हिन्दी",
  "3D Curled Page Turns",
  "Live Ambient Soundscapes",
  "Verbatim Quiz Proof",
];

function Reveal({
  children,
  className = "",
  delayMs = 0,
}: {
  children: ReactNode;
  className?: string;
  delayMs?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.14 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`rb-reveal ${visible ? "rb-reveal-visible" : ""} ${className}`}
      style={{ transitionDelay: `${delayMs}ms` }}
    >
      {children}
    </div>
  );
}

interface LoginLandingProps {
  mood: MoodId;
  language: ReadingLanguage;
  isAmbientPlaying: boolean;
  onSelectMood: (nextMood: MoodId) => void;
  onSelectLanguage: (nextLang: ReadingLanguage) => void;
  onPreviewCue: () => void;
  onQuickOpenBook: (targetMood: MoodId) => void;
  onSignIn: (input: {
    name: string;
    email?: string;
    preferredLanguage: ReadingLanguage;
    favoriteMood: MoodId;
    isGuest: boolean;
  }) => void;
}

export function LoginLanding({
  mood,
  language,
  isAmbientPlaying,
  onSelectMood,
  onSelectLanguage,
  onPreviewCue,
  onQuickOpenBook,
  onSignIn,
}: LoginLandingProps) {
  // Start in Wispr Flow's calm luxury editorial cream palette by default;
  // tapping any mood pill morphs the whole experience live into that genre.
  const [useMoodTheme, setUseMoodTheme] = useState(false);
  const [wordIdx, setWordIdx] = useState(0);
  const [stageIdx, setStageIdx] = useState(0);
  const [typedLen, setTypedLen] = useState(0);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const signInRef = useRef<HTMLElement>(null);

  const activeMood = MOODS[mood];
  const isDark = useMoodTheme && activeMood.isDark;
  const stage = DEMO_STAGES[stageIdx];
  const langPreview = LANGUAGE_PREVIEWS[language];

  // Accent palette: botanical forest + soft lavender in editorial mode (Wispr Flow aesthetic)
  const accent = useMoodTheme ? activeMood.accentHex : "#1D4D3E";
  const secondaryAccent = useMoodTheme ? activeMood.accentHex : "#7C3AED";
  const pageBg = useMoodTheme
    ? activeMood.shellClass
    : "bg-[#FAF7F0] text-[#171614]";
  const surfaceCard = useMoodTheme
    ? activeMood.cardClass
    : "bg-white/90 border-[#E5DFD3] text-[#171614] shadow-[0_24px_70px_-32px_rgba(23,22,20,0.18)]";
  const softCard = useMoodTheme
    ? activeMood.subtleCardClass
    : "bg-[#F3EFE6]/90 border-[#E5DFD3] text-[#2A2825]";
  const mutedText = useMoodTheme
    ? activeMood.mutedTextClass
    : "text-[#635F56]";
  const primaryBtn = useMoodTheme
    ? activeMood.buttonPrimaryClass
    : "bg-[#171614] hover:bg-[#1D4D3E] text-[#FAF7F0] shadow-[0_12px_28px_-10px_rgba(23,22,20,0.45)]";
  const secondaryBtn = useMoodTheme
    ? activeMood.buttonSecondaryClass
    : "bg-white hover:bg-[#F3EFE6] border-[#D8D1C4] text-[#171614]";
  const pillBorder = useMoodTheme ? activeMood.borderClass : "border-[#E3DDD0]";
  const inputCls = isDark
    ? "border-white/15 bg-black/35 text-white placeholder:text-white/40 focus:border-white/45"
    : "border-[#D6CFC2] bg-[#FCFBF7] text-[#171614] placeholder:text-[#969084] focus:border-[#1D4D3E]";

  // Rotate hero italic word every 2.8s
  useEffect(() => {
    const id = window.setInterval(() => {
      setWordIdx((i) => (i + 1) % ROTATING_WORDS.length);
    }, 2800);
    return () => window.clearInterval(id);
  }, []);

  // Auto-cycle live workflow stage every 4.6s
  useEffect(() => {
    const id = window.setInterval(() => {
      setStageIdx((i) => (i + 1) % DEMO_STAGES.length);
    }, 4600);
    return () => window.clearInterval(id);
  }, []);

  // Smooth typewriter reveal whenever stage changes
  useEffect(() => {
    setTypedLen(0);
    const fullLen = stage.outputText.length;
    const step = Math.max(1, Math.ceil(fullLen / 46));
    const timer = window.setInterval(() => {
      setTypedLen((prev) => {
        if (prev >= fullLen) {
          window.clearInterval(timer);
          return fullLen;
        }
        return Math.min(fullLen, prev + step);
      });
    }, 32);
    return () => window.clearInterval(timer);
  }, [stage.outputText]);

  function handlePickMood(nextMood: MoodId) {
    setUseMoodTheme(true);
    onSelectMood(nextMood);
  }

  function scrollToSignIn() {
    signInRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setFormError("Please enter your name, or tap Continue as Guest below.");
      return;
    }
    const trimmedEmail = email.trim();
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError("Please enter a valid email address (or leave it blank).");
      return;
    }
    setFormError(null);
    onSignIn({
      name: trimmedName,
      email: trimmedEmail || undefined,
      preferredLanguage: language,
      favoriteMood: mood,
      isGuest: false,
    });
  }

  function handleGuest() {
    setFormError(null);
    onSignIn({
      name: "Guest Reader",
      preferredLanguage: language,
      favoriteMood: mood,
      isGuest: true,
    });
  }

  return (
    <div
      className={`relative min-h-screen transition-colors duration-700 ${pageBg}`}
    >
      {/* Background atmosphere */}
      {useMoodTheme ? (
        <AtmosphereBackdrop mood={mood} isAudioPlaying={isAmbientPlaying} />
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        >
          <div className="rb-smoke absolute -left-24 -top-24 h-[34rem] w-[34rem] rounded-full bg-[radial-gradient(circle,rgba(196,181,253,0.34),transparent_68%)] blur-3xl" />
          <div className="rb-smoke-alt absolute right-[-6rem] top-1/4 h-[32rem] w-[32rem] rounded-full bg-[radial-gradient(circle,rgba(167,243,208,0.32),transparent_68%)] blur-3xl" />
          <div className="absolute bottom-[-8rem] left-1/3 h-[26rem] w-[26rem] rounded-full bg-[radial-gradient(circle,rgba(253,230,138,0.28),transparent_68%)] blur-3xl" />
        </div>
      )}

      {/* Floating Editorial Top Pill Navbar (Wispr Flow style) */}
      <div className="sticky top-3 z-30 px-4">
        <header
          className={`mx-auto flex max-w-5xl items-center justify-between gap-3 rounded-full border px-4 py-2.5 backdrop-blur-xl transition-colors duration-500 ${
            isDark
              ? "border-white/15 bg-black/55"
              : "border-[#E3DDD0] bg-[#FAF7F0]/80 shadow-[0_8px_30px_-14px_rgba(23,22,20,0.16)]"
          }`}
        >
          <a href="#top" className="flex items-center gap-2.5">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-full text-white"
              style={{ backgroundColor: accent }}
            >
              <span className="flex h-3.5 items-end gap-[2px]">
                <span className="rb-wave-bar h-full w-[2.5px] rounded-full bg-white" />
                <span
                  className="rb-wave-bar h-full w-[2.5px] rounded-full bg-white"
                  style={{ animationDelay: "0.2s" }}
                />
                <span
                  className="rb-wave-bar h-full w-[2.5px] rounded-full bg-white"
                  style={{ animationDelay: "0.4s" }}
                />
              </span>
            </span>
            <span className="rb-serif text-lg font-semibold tracking-tight">
              ReadBuddy
            </span>
          </a>

          <nav className={`hidden items-center gap-6 text-xs font-medium md:flex ${mutedText}`}>
            <a href="#library" className="transition hover:opacity-100">
              Library
            </a>
            <a href="#how-it-works" className="transition hover:opacity-100">
              How it works
            </a>
            <a href="#sign-in" className="transition hover:opacity-100">
              Sign in
            </a>
          </nav>

          <div className="flex items-center gap-2">
            {useMoodTheme && (
              <button
                type="button"
                onClick={() => setUseMoodTheme(false)}
                className={`hidden rounded-full border px-3 py-1.5 text-[11px] font-semibold transition sm:inline-flex ${secondaryBtn}`}
              >
                Editorial look
              </button>
            )}
            <button
              type="button"
              onClick={scrollToSignIn}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition active:scale-[0.97] ${primaryBtn}`}
            >
              Start Reading &rarr;
            </button>
          </div>
        </header>
      </div>

      <main id="top" className="relative z-10">
        {/* TOP LIBRARY SHELF: Visitors immediately choose a book & mood */}
        <section
          id="library"
          className="mx-auto max-w-5xl scroll-mt-24 px-4 pt-8 sm:px-6 sm:pt-10"
        >
          <div className="rb-fade-up mb-3.5 flex flex-wrap items-end justify-between gap-2">
            <div>
              <p
                className="text-[11px] font-semibold uppercase tracking-[0.18em]"
                style={{ color: accent }}
              >
                Pick a Book &amp; Mood
              </p>
              <h2 className="rb-serif mt-0.5 text-2xl font-medium tracking-tight sm:text-3xl">
                Choose the story that calls to you
              </h2>
            </div>
            <button
              type="button"
              onClick={scrollToSignIn}
              className={`text-xs font-semibold underline-offset-4 hover:underline ${mutedText}`}
            >
              Or scan your own page &rarr;
            </button>
          </div>

          <div
            className="rb-fade-up grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"
            style={{ animationDelay: "0.08s" }}
          >
            {MOOD_ORDER.map((id) => {
              const cfg = MOODS[id];
              const isSelected = useMoodTheme && mood === id;
              return (
                <div
                  key={id}
                  onClick={() => handlePickMood(id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handlePickMood(id);
                    }
                  }}
                  className={`group flex cursor-pointer flex-col justify-between rounded-2xl border p-3.5 text-left backdrop-blur-md transition duration-300 hover:-translate-y-0.5 ${
                    isSelected ? surfaceCard : softCard
                  }`}
                  style={
                    isSelected
                      ? {
                          borderColor: cfg.accentHex,
                          boxShadow: `0 12px 32px -12px ${cfg.accentHex}88`,
                        }
                      : undefined
                  }
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="flex h-8 w-8 items-center justify-center rounded-xl transition group-hover:scale-105"
                        style={{
                          color: cfg.accentHex,
                          backgroundColor: `${cfg.accentHex}1f`,
                        }}
                      >
                        <GenreIcon icon={cfg.icon} className="h-4 w-4" />
                      </span>
                      <span
                        className="text-[10px] font-bold uppercase tracking-wider"
                        style={{ color: cfg.accentHex }}
                      >
                        {cfg.shortLabel}
                      </span>
                    </div>

                    <p className="rb-serif mt-2.5 text-sm font-semibold leading-snug">
                      {cfg.sample.title}
                    </p>
                    <p className={`mt-1 line-clamp-1 text-[11px] ${mutedText}`}>
                      {cfg.soundLabel}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setUseMoodTheme(true);
                      onQuickOpenBook(id);
                    }}
                    className="mt-3 w-full rounded-full border px-2.5 py-1.5 text-[11px] font-semibold transition hover:brightness-110"
                    style={{
                      borderColor: `${cfg.accentHex}65`,
                      color: isSelected ? "#FFFFFF" : cfg.accentHex,
                      backgroundColor: isSelected
                        ? cfg.accentHex
                        : `${cfg.accentHex}14`,
                    }}
                  >
                    Read now &rarr;
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* HERO: Centered Editorial Headline + Animated Pipeline Stage */}
        <section className="mx-auto max-w-5xl px-4 pb-16 pt-12 text-center sm:px-6 sm:pt-16">
          <div className="rb-fade-up inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[11px] font-semibold tracking-wide backdrop-blur-sm"
            style={{
              borderColor: `${accent}35`,
              backgroundColor: isDark ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.75)",
              color: isDark ? activeMood.accentHex : accent,
            }}
          >
            <span className="relative flex h-2 w-2">
              <span
                className="rb-pulse-ring absolute inline-flex h-full w-full rounded-full"
                style={{ backgroundColor: accent }}
              />
              <span
                className="relative inline-flex h-2 w-2 rounded-full"
                style={{ backgroundColor: accent }}
              />
            </span>
            Built for Sarvam Year-End Hackathon · Read More Books
          </div>

          <h1 className="rb-serif mx-auto mt-6 max-w-3xl text-5xl font-normal leading-[1.06] tracking-[-0.025em] sm:text-6xl lg:text-[4.6rem]">
            <span className="block overflow-hidden pb-1">
              <span className="rb-word-in" style={{ animationDelay: "0.06s" }}>
                Don&apos;t just read pages.
              </span>
            </span>
            <span className="block overflow-hidden pb-2">
              <span className="rb-word-in" style={{ animationDelay: "0.18s" }}>
                Feel every{" "}
                <em
                  key={ROTATING_WORDS[wordIdx]}
                  className="rb-word-in font-medium italic"
                  style={{
                    color: secondaryAccent,
                    animationDelay: "0.04s",
                  }}
                >
                  {ROTATING_WORDS[wordIdx]}
                </em>
                .
              </span>
            </span>
          </h1>

          <p
            className={`rb-fade-up mx-auto mt-5 max-w-xl text-base leading-relaxed sm:text-lg ${mutedText}`}
            style={{ animationDelay: "0.32s" }}
          >
            Snap any English book page. Hear it narrated with real emotion and
            ambient soundscapes in English, Kannada, or Hindi — then speak back
            what you remember and pass a proof-backed quiz.
          </p>

          <div
            className="rb-fade-up mt-8 flex flex-wrap items-center justify-center gap-3"
            style={{ animationDelay: "0.42s" }}
          >
            <button
              type="button"
              onClick={scrollToSignIn}
              className={`rounded-full px-6 py-3.5 text-sm font-semibold transition active:scale-[0.98] ${primaryBtn}`}
            >
              Sign in &amp; open studio
            </button>
            <button
              type="button"
              onClick={handleGuest}
              className={`rounded-full border px-6 py-3.5 text-sm font-semibold transition active:scale-[0.98] ${secondaryBtn}`}
            >
              Try as Guest &rarr;
            </button>
          </div>

          {/* Signature Animated Product Flow Stage (Wispr Flow-inspired!) */}
          <div
            className={`rb-fade-up mx-auto mt-14 max-w-4xl rounded-[2rem] border p-5 text-left backdrop-blur-md sm:p-7 ${surfaceCard}`}
            style={{ animationDelay: "0.52s" }}
          >
            {/* Stage selector pill bar */}
            <div className="mb-6 flex flex-wrap items-center justify-center gap-2">
              {DEMO_STAGES.map((item, idx) => {
                const active = idx === stageIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setStageIdx(idx)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                      active ? primaryBtn : secondaryBtn
                    }`}
                  >
                    {idx + 1}. {item.label}
                  </button>
                );
              })}
            </div>

            {/* Flow grid: Source Page -> Animated SVG Beam + Floating Engine Pill -> Live Output */}
            <div className="grid items-center gap-4 lg:grid-cols-12">
              {/* Left: Minimalist Book Page Card */}
              <div
                className={`rb-float-slow relative overflow-hidden rounded-2xl border p-4 lg:col-span-4 ${softCard}`}
              >
                <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider opacity-65">
                  <span>Book Page · EN</span>
                  <span>p. 48</span>
                </div>
                <div className="relative mt-3 space-y-2">
                  {stage.id === "scan" && (
                    <div
                      aria-hidden="true"
                      className="rb-scan-line pointer-events-none absolute inset-x-0 h-[2px] rounded-full"
                      style={{
                        backgroundColor: secondaryAccent,
                        boxShadow: `0 0 14px ${secondaryAccent}`,
                      }}
                    />
                  )}
                  <p className="rb-serif text-sm font-semibold">
                    The Fourth Knock
                  </p>
                  <p className={`rb-serif text-xs leading-relaxed ${mutedText}`}>
                    Every night at 2:14 a.m., someone knocked three times on
                    Apartment 4B. Before she could step back, the fourth knock
                    came from inside the closet behind her.
                  </p>
                </div>
              </div>

              {/* Center: Animated SVG Flow Beam + Floating Sarvam Pill */}
              <div className="flex flex-col items-center justify-center py-2 lg:col-span-3">
                <svg
                  viewBox="0 0 180 34"
                  className="hidden h-7 w-full lg:block"
                  aria-hidden="true"
                >
                  <path
                    d="M4 17 C 48 2, 132 32, 176 17"
                    fill="none"
                    stroke={isDark ? "rgba(255,255,255,0.16)" : "rgba(23,22,20,0.14)"}
                    strokeWidth="2"
                  />
                  <path
                    d="M4 17 C 48 2, 132 32, 176 17"
                    fill="none"
                    stroke={secondaryAccent}
                    strokeWidth="2.2"
                    className="rb-beam-flow"
                  />
                </svg>

                <div
                  className="rb-float inline-flex items-center gap-2.5 rounded-full px-4 py-2 text-xs font-semibold text-white shadow-xl"
                  style={{
                    backgroundColor: isDark ? activeMood.accentHex : "#171614",
                    boxShadow: `0 12px 30px -10px ${secondaryAccent}99`,
                  }}
                >
                  <span className="flex h-3.5 items-end gap-[2px]">
                    {[0, 1, 2, 3].map((bar) => (
                      <span
                        key={bar}
                        className="rb-wave-bar h-full w-[2.5px] rounded-full bg-white"
                        style={{ animationDelay: `${bar * 0.14}s` }}
                      />
                    ))}
                  </span>
                  <span>{stage.chip}</span>
                </div>

                <p className={`mt-2 text-center text-[11px] ${mutedText}`}>
                  {stage.meta}
                </p>
              </div>

              {/* Right: Live Streaming Output Card */}
              <div
                className={`rounded-2xl border p-4 lg:col-span-5 ${
                  isDark
                    ? "border-white/15 bg-black/40"
                    : "border-[#E3DDD0] bg-[#FFFFFF]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="text-[11px] font-semibold"
                    style={{ color: accent }}
                  >
                    {stage.outputTitle}
                  </span>
                  <span className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                    style={{
                      backgroundColor: `${secondaryAccent}18`,
                      color: secondaryAccent,
                    }}
                  >
                    LIVE
                  </span>
                </div>

                <p className="rb-serif mt-2.5 min-h-[4.4rem] text-sm leading-relaxed sm:text-[15px]">
                  {stage.outputText.slice(0, typedLen)}
                  <span
                    aria-hidden="true"
                    className="rb-cursor ml-0.5 inline-block h-4 w-[2px] align-middle"
                    style={{ backgroundColor: secondaryAccent }}
                  />
                </p>

                <p className={`mt-2 text-[11px] ${mutedText}`}>
                  {stage.caption}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Infinite Marquee Strip */}
        <section
          aria-label="Powered by"
          className={`rb-marquee overflow-hidden border-y py-3.5 ${pillBorder} ${
            isDark ? "bg-black/25" : "bg-[#F3EFE6]/70"
          }`}
        >
          <div className="rb-marquee-track items-center gap-8 pr-8 text-xs font-semibold tracking-wider uppercase opacity-75">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
              <span key={`${item}-${idx}`} className="flex items-center gap-8 whitespace-nowrap">
                <span>{item}</span>
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: accent }}
                />
              </span>
            ))}
          </div>
        </section>

        {/* Bento Feature Showcase (Scroll-Reveal) */}
        <section
          id="how-it-works"
          className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-22"
        >
          <Reveal className="mx-auto max-w-2xl text-center">
            <p
              className="text-xs font-semibold uppercase tracking-[0.18em]"
              style={{ color: accent }}
            >
              How ReadBuddy Works
            </p>
            <h2 className="rb-serif mt-2.5 text-3xl font-normal leading-tight tracking-tight sm:text-5xl">
              One photo in.{" "}
              <em className="italic" style={{ color: secondaryAccent }}>
                A living world out.
              </em>
            </h2>
          </Reveal>

          <div className="mt-10 grid gap-4 md:grid-cols-12">
            <Reveal delayMs={40} className="md:col-span-7">
              <div className={`h-full rounded-3xl border p-6 backdrop-blur-sm ${surfaceCard}`}>
                <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: accent }}>
                  01 · Capture &amp; Clean
                </span>
                <h3 className="rb-serif mt-1.5 text-2xl font-medium">
                  From printed page to 3D book spread
                </h3>
                <p className={`mt-2 text-sm leading-relaxed ${mutedText}`}>
                  Take a phone photo of any English book page. Sarvam Document
                  AI extracts headings, paragraphs, and dialogue cleanly into a
                  serif open book with 3D page-turn animations and paper rustle.
                </p>
                <div className={`mt-5 relative overflow-hidden rounded-2xl border p-4 ${softCard}`}>
                  <div
                    aria-hidden="true"
                    className="rb-scan-line pointer-events-none absolute inset-x-0 h-[2px]"
                    style={{
                      backgroundColor: accent,
                      boxShadow: `0 0 12px ${accent}`,
                    }}
                  />
                  <div className="grid grid-cols-3 gap-2 opacity-85">
                    <div className="col-span-2 h-2.5 rounded bg-current opacity-20" />
                    <div className="h-2.5 rounded bg-current opacity-10" />
                    <div className="col-span-3 h-2 rounded bg-current opacity-15" />
                    <div className="col-span-3 h-2 rounded bg-current opacity-15" />
                    <div className="col-span-2 h-2 rounded bg-current opacity-10" />
                  </div>
                </div>
              </div>
            </Reveal>

            <Reveal delayMs={120} className="md:col-span-5">
              <div className={`h-full rounded-3xl border p-6 backdrop-blur-sm ${surfaceCard}`}>
                <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: secondaryAccent }}>
                  02 · Recall Aloud
                </span>
                <h3 className="rb-serif mt-1.5 text-2xl font-medium">
                  Speak in your own words
                </h3>
                <p className={`mt-2 text-sm leading-relaxed ${mutedText}`}>
                  Hit record and retell the page in English, Kannada, or Hindi
                  (code-mixed speech works naturally with Saaras v4).
                </p>
                <div className={`mt-5 flex items-center gap-3 rounded-2xl border px-4 py-3 ${softCard}`}>
                  <span className="relative flex h-3 w-3 shrink-0">
                    <span className="rb-pulse-ring absolute inline-flex h-full w-full rounded-full bg-rose-500" />
                    <span className="relative inline-flex h-3 w-3 rounded-full bg-rose-500" />
                  </span>
                  <div className="flex h-5 flex-1 items-end gap-1">
                    {[0.3, 0.8, 0.5, 1, 0.65, 0.9, 0.4, 0.75, 0.5].map((h, i) => (
                      <span
                        key={i}
                        className="rb-wave-bar w-1.5 rounded-full"
                        style={{
                          height: `${h * 100}%`,
                          backgroundColor: secondaryAccent,
                          animationDelay: `${i * 0.1}s`,
                        }}
                      />
                    ))}
                  </div>
                  <span className={`text-[11px] font-semibold tabular-nums ${mutedText}`}>
                    0:14
                  </span>
                </div>
              </div>
            </Reveal>

            <Reveal delayMs={80} className="md:col-span-5">
              <div className={`h-full rounded-3xl border p-6 backdrop-blur-sm ${surfaceCard}`}>
                <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: accent }}>
                  03 · Grounded Proof
                </span>
                <h3 className="rb-serif mt-1.5 text-2xl font-medium">
                  Zero-hallucination quizzes
                </h3>
                <p className={`mt-2 text-sm leading-relaxed ${mutedText}`}>
                  Every question must cite an exact English sentence verified
                  against your page text in the backend.
                </p>
                <div className={`mt-4 rounded-2xl border p-3.5 text-xs ${softCard}`}>
                  <p className="font-semibold text-emerald-600">
                    ✓ Verified from page
                  </p>
                  <p className="rb-serif mt-1 italic opacity-90">
                    &ldquo;It came from inside the bedroom closet right behind
                    her.&rdquo;
                  </p>
                </div>
              </div>
            </Reveal>

            <Reveal delayMs={160} className="md:col-span-7">
              <div className={`h-full rounded-3xl border p-6 backdrop-blur-sm ${surfaceCard}`}>
                <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: secondaryAccent }}>
                  04 · Read While Listening
                </span>
                <h3 className="rb-serif mt-1.5 text-2xl font-medium">
                  Three languages, one fluid studio
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {LANGUAGE_OPTIONS.map((opt) => {
                    const active = language === opt.code;
                    return (
                      <button
                        key={opt.code}
                        type="button"
                        onClick={() => onSelectLanguage(opt.code)}
                        className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                          active ? primaryBtn : secondaryBtn
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
                <div className={`mt-4 rounded-2xl border p-4 ${softCard}`}>
                  <p className="text-[11px] font-semibold" style={{ color: accent }}>
                    {langPreview.tag}
                  </p>
                  <p className="rb-serif mt-1 text-base font-medium">
                    {langPreview.headline}
                  </p>
                  <p className={`rb-serif mt-1.5 text-sm italic ${mutedText}`}>
                    {langPreview.body}
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Live Interactive Mood Switcher Section */}
        <section
          id="moods"
          className="mx-auto max-w-5xl px-4 pb-16 sm:px-6"
        >
          <Reveal className={`rounded-[2rem] border p-6 backdrop-blur-md sm:p-8 ${surfaceCard}`}>
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <p
                  className="text-xs font-semibold uppercase tracking-[0.18em]"
                  style={{ color: accent }}
                >
                  Interactive Atmosphere
                </p>
                <h2 className="rb-serif mt-2 text-3xl font-normal leading-tight sm:text-4xl">
                  Click a genre to transform this page right now.
                </h2>
                <p className={`mt-2.5 text-sm leading-relaxed ${mutedText}`}>
                  Each genre pairs custom artwork, real-time Web Audio ambient
                  soundscapes, and Sarvam Bulbul narration tone (like eerie
                  whisper cadence for Horror).
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  {MOOD_ORDER.map((id) => {
                    const cfg = MOODS[id];
                    const active = useMoodTheme && mood === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => handlePickMood(id)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
                          active ? primaryBtn : secondaryBtn
                        }`}
                      >
                        <GenreIcon icon={cfg.icon} className="h-3.5 w-3.5" />
                        {cfg.shortLabel}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setUseMoodTheme(true);
                    onPreviewCue();
                  }}
                  className={`mt-4 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition ${secondaryBtn}`}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: activeMood.accentHex }}
                  />
                  {activeMood.cueButtonLabel} ({activeMood.soundLabel})
                </button>
              </div>

              <div className="lg:col-span-6">
                <div className="rb-float-slow">
                  <BookArtwork mood={mood} isPlaying={isAmbientPlaying} />
                </div>
              </div>
            </div>
          </Reveal>
        </section>

        {/* Reader Sign-In Section */}
        <section
          id="sign-in"
          ref={signInRef}
          className="mx-auto max-w-5xl scroll-mt-24 px-4 pb-20 sm:px-6"
        >
          <Reveal className={`overflow-hidden rounded-[2rem] border p-6 backdrop-blur-md sm:p-10 ${surfaceCard}`}>
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <p
                  className="text-xs font-semibold uppercase tracking-[0.18em]"
                  style={{ color: accent }}
                >
                  Begin Your First Chapter
                </p>
                <h2 className="rb-serif mt-2 text-3xl font-normal leading-tight sm:text-5xl">
                  Step inside your reading studio.
                </h2>
                <p className={`mt-3 text-sm leading-relaxed sm:text-base ${mutedText}`}>
                  Save your reading streak, quiz accuracy, and recent pages on
                  this device — or jump straight in as a guest and experience{" "}
                  <em>The Fourth Knock</em> in seconds.
                </p>
                <ul className={`mt-5 space-y-2 text-sm ${mutedText}`}>
                  <li>✓ No credit card or setup needed</li>
                  <li>✓ 5 sample stories built right in</li>
                  <li>✓ Ready for Supabase cloud sync later</li>
                </ul>
              </div>

              <div className="lg:col-span-6">
                <form
                  onSubmit={handleSubmit}
                  className={`space-y-4 rounded-2xl border p-5 sm:p-6 ${softCard}`}
                >
                  <div>
                    <label
                      htmlFor="rb-reader-name"
                      className="mb-1.5 block text-xs font-semibold"
                    >
                      Your name
                    </label>
                    <input
                      id="rb-reader-name"
                      type="text"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (formError) setFormError(null);
                      }}
                      placeholder="e.g., Afrah"
                      autoComplete="name"
                      className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition ${inputCls}`}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="rb-reader-email"
                      className="mb-1.5 block text-xs font-semibold"
                    >
                      Email{" "}
                      <span className={`font-normal ${mutedText}`}>
                        (optional)
                      </span>
                    </label>
                    <input
                      id="rb-reader-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (formError) setFormError(null);
                      }}
                      placeholder="you@example.com"
                      autoComplete="email"
                      className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition ${inputCls}`}
                    />
                  </div>

                  <div>
                    <p className="mb-1.5 text-xs font-semibold">
                      Preferred language
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {LANGUAGE_OPTIONS.map((opt) => {
                        const active = language === opt.code;
                        return (
                          <button
                            key={opt.code}
                            type="button"
                            onClick={() => onSelectLanguage(opt.code)}
                            className={`rounded-xl border px-2 py-2 text-xs font-semibold transition ${
                              active ? primaryBtn : secondaryBtn
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {formError && (
                    <p
                      role="alert"
                      className="rounded-xl border border-rose-500/45 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-600"
                    >
                      {formError}
                    </p>
                  )}

                  <button
                    type="submit"
                    className={`w-full rounded-full px-5 py-3 text-sm font-semibold transition active:scale-[0.98] ${primaryBtn}`}
                  >
                    Enter ReadBuddy &rarr;
                  </button>

                  <button
                    type="button"
                    onClick={handleGuest}
                    className={`w-full rounded-full border px-5 py-2.5 text-xs font-semibold transition active:scale-[0.98] ${secondaryBtn}`}
                  >
                    Continue as Guest
                  </button>

                  <p className={`text-center text-[11px] leading-relaxed ${mutedText}`}>
                    Local preview mode — profile &amp; history stay on this
                    device until Supabase Auth is enabled.
                  </p>
                </form>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      <footer
        className={`relative z-10 border-t py-6 text-center text-xs ${pillBorder} ${mutedText}`}
      >
        <span className="rb-serif text-sm font-semibold">ReadBuddy</span> · Built
        for the Sarvam Year-End Hackathon (Read More Books track)
      </footer>
    </div>
  );
}
