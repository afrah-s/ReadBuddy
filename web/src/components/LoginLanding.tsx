"use client";

import { useRef, useState, type FormEvent } from "react";

import { MOOD_ORDER, MOODS, type MoodId } from "@/lib/moods";
import {
  formatRelativeTime,
  type DashboardStats,
  type ReadingLanguage,
  type ReadingSession,
} from "@/lib/readingHistory";

const LANGUAGE_OPTIONS: Array<{ code: ReadingLanguage; label: string }> = [
  { code: "en", label: "English" },
  { code: "kn", label: "ಕನ್ನಡ" },
  { code: "hi", label: "हिन्दी" },
];

// Rich jewel-tone palette matching the reference mockup
const MOOD_CARD_THEMES: Record<
  MoodId,
  { bg: string; orb: string; archTop: string; archBottom: string }
> = {
  horror: {
    bg: "linear-gradient(155deg, #5e1d26 0%, #3d1117 100%)",
    orb: "rgba(255, 195, 190, 0.14)",
    archTop: "#3d2232",
    archBottom: "#5c1d26",
  },
  mystery: {
    bg: "linear-gradient(155deg, #3c2f7a 0%, #261d52 100%)",
    orb: "rgba(196, 181, 253, 0.16)",
    archTop: "#27335c",
    archBottom: "#3a2868",
  },
  adventure: {
    bg: "linear-gradient(155deg, #8b5e16 0%, #5b3c0b 100%)",
    orb: "rgba(253, 224, 71, 0.15)",
    archTop: "#2d4c54",
    archBottom: "#7c5216",
  },
  warm: {
    bg: "linear-gradient(155deg, #a25236 0%, #6f331f 100%)",
    orb: "rgba(255, 220, 195, 0.18)",
    archTop: "#3a4668",
    archBottom: "#8f4e39",
  },
  calm: {
    bg: "linear-gradient(155deg, #1d6d50 0%, #124835 100%)",
    orb: "rgba(167, 243, 208, 0.16)",
    archTop: "#2a4a5e",
    archBottom: "#1d6349",
  },
};

const EQUALIZER_HEIGHTS = [
  0.42, 0.65, 0.85, 0.55, 0.92, 0.48, 0.72, 0.6, 0.95, 0.52, 0.78, 0.45,
  0.88, 0.64, 0.5, 0.9, 0.58, 0.75, 0.42, 0.84, 0.62, 0.7, 0.94, 0.46,
  0.8, 0.54, 0.72, 0.88, 0.5, 0.68, 0.82, 0.44, 0.76, 0.56, 0.62, 0.48,
];

function ArchScene({ mood, isPlaying }: { mood: MoodId; isPlaying: boolean }) {
  if (mood === "warm") {
    return (
      <svg viewBox="0 0 360 210" className="h-44 w-full sm:h-52" aria-hidden="true">
        {/* Two candles */}
        <rect x="86" y="88" width="24" height="94" rx="5" fill="#f2eadc" />
        <rect x="122" y="66" width="28" height="116" rx="6" fill="#e9decb" />
        <line x1="98" y1="88" x2="98" y2="79" stroke="#2c243b" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="136" y1="66" x2="136" y2="56" stroke="#2c243b" strokeWidth="2.5" strokeLinecap="round" />
        <path
          d="M98 54 C105 64 107 72 98 80 C89 72 91 64 98 54 Z"
          fill="#ffb347"
          className="rb-flame"
        />
        <path
          d="M136 28 C144 40 146 50 136 58 C126 50 128 40 136 28 Z"
          fill="#ffba52"
          className="rb-flame"
          style={{ animationDelay: "0.4s" }}
        />

        {/* Two cups of cardamom tea + rising steam */}
        <g className={isPlaying ? "rb-steam" : ""} stroke="#f3e9d9" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeDasharray="10 8">
          <path d="M198 30 C190 48 206 60 198 82" />
          <path d="M214 24 C224 44 206 58 216 80" />
          <path d="M232 34 C242 52 226 66 234 86" />
        </g>

        {/* Larger cup */}
        <path d="M180 100 L248 100 L244 134 C242 148 230 156 214 156 C198 156 186 148 184 134 Z" fill="#dfab8c" />
        <rect x="176" y="96" width="76" height="8" rx="4" fill="#f3e9d9" />
        <path d="M244 108 C258 108 258 134 242 134" fill="none" stroke="#f3e9d9" strokeWidth="4" />

        {/* Smaller cup */}
        <path d="M262 126 L308 126 L305 148 C303 158 295 164 285 164 C275 164 267 158 265 148 Z" fill="#d8a283" />
        <rect x="259" y="122" width="52" height="7" rx="3.5" fill="#f3e9d9" />
      </svg>
    );
  }

  if (mood === "horror") {
    return (
      <svg viewBox="0 0 360 210" className="h-44 w-full sm:h-52" aria-hidden="true">
        <polygon points="90,26 270,26 232,175 128,175" fill="#180d14" opacity="0.65" />
        <rect x="148" y="48" width="64" height="127" rx="6" fill="#0d080c" stroke="#9e3d4c" strokeWidth="2.5" />
        <line x1="180" y1="48" x2="180" y2="175" stroke="#5e1d26" strokeWidth="2" />
        <ellipse cx="180" cy="40" rx="52" ry="18" fill="#ffb347" opacity="0.18" className="rb-flame" />
        <g className={isPlaying ? "rb-eyes-active" : "rb-eyes"}>
          <ellipse cx="169" cy="106" rx="5" ry="2.2" fill="#ff9e8a" />
          <ellipse cx="191" cy="106" rx="5" ry="2.2" fill="#ff9e8a" />
        </g>
        <rect x="100" y="92" width="18" height="83" rx="4" fill="#f2eadc" opacity="0.88" />
        <path d="M109 64 C115 74 117 82 109 90 C101 82 103 74 109 64 Z" fill="#ffb347" className="rb-flame" />
      </svg>
    );
  }

  if (mood === "mystery") {
    return (
      <svg viewBox="0 0 360 210" className="h-44 w-full sm:h-52" aria-hidden="true">
        <circle cx="180" cy="98" r="76" fill="#ffb84d" opacity="0.16" className="rb-flame" />
        <rect x="176" y="128" width="8" height="58" rx="3" fill="#1e1b3e" />
        <path d="M150 64 L210 64 L202 128 L158 128 Z" fill="#fde6b4" stroke="#f5e6cc" strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M142 64 L180 34 L218 64 Z" fill="#231c4e" stroke="#f5e6cc" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M180 82 C188 94 189 104 180 112 C171 104 172 94 180 82 Z" fill="#ff9f43" className="rb-flame" />
        <rect x="220" y="124" width="28" height="16" rx="3" fill="#e9decb" transform="rotate(-14 234 132)" />
      </svg>
    );
  }

  if (mood === "adventure") {
    return (
      <svg viewBox="0 0 360 210" className="h-44 w-full sm:h-52" aria-hidden="true">
        <polygon points="48,184 128,84 206,184" fill="#1f3444" opacity="0.7" />
        <polygon points="154,184 234,68 312,184" fill="#162836" opacity="0.85" />
        <circle cx="180" cy="96" r="52" fill="#231f45" stroke="#ffbe55" strokeWidth="4" />
        <circle cx="180" cy="96" r="41" fill="none" stroke="#f5e9d3" strokeWidth="1.5" strokeDasharray="4 6" opacity="0.65" />
        <polygon points="180,54 190,96 180,104 170,96" fill="#ffb84d" />
        <polygon points="180,138 190,96 180,88 170,96" fill="#f5e9d3" opacity="0.88" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 360 210" className="h-44 w-full sm:h-52" aria-hidden="true">
      <circle cx="180" cy="92" r="76" fill="#a7f3d0" opacity="0.14" />
      <path d="M88 164 L180 144 L272 164 L272 178 L180 158 L88 178 Z" fill="#143a2e" />
      <path d="M96 156 L180 136 L180 68 L96 88 Z" fill="#f3eadb" />
      <path d="M264 156 L180 136 L180 68 L264 88 Z" fill="#e6d8c3" />
      <line x1="112" y1="106" x2="164" y2="94" stroke="#8ab5a4" strokeWidth="4" strokeLinecap="round" />
      <line x1="112" y1="122" x2="164" y2="110" stroke="#8ab5a4" strokeWidth="4" strokeLinecap="round" />
      <line x1="196" y1="94" x2="248" y2="106" stroke="#8ab5a4" strokeWidth="4" strokeLinecap="round" />
      <line x1="196" y1="110" x2="248" y2="122" stroke="#8ab5a4" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

interface LoginLandingProps {
  mood: MoodId;
  language: ReadingLanguage;
  stats: DashboardStats;
  sessions: ReadingSession[];
  isAmbientPlaying: boolean;
  onSelectMood: (nextMood: MoodId) => void;
  onSelectLanguage: (nextLang: ReadingLanguage) => void;
  onToggleAmbient: () => void;
  onQuickOpenBook: (targetMood: MoodId) => void;
  onOpenSession: (session: ReadingSession) => void;
  onTakePhoto: () => void;
  onChooseFile: () => void;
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
  stats,
  sessions,
  isAmbientPlaying,
  onSelectMood,
  onSelectLanguage,
  onToggleAmbient,
  onQuickOpenBook,
  onOpenSession,
  onTakePhoto,
  onChooseFile,
  onSignIn,
}: LoginLandingProps) {
  const [featuredMood, setFeaturedMood] = useState<MoodId>("warm");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const signInRef = useRef<HTMLElement>(null);

  const featured = MOODS[featuredMood];
  const archTheme = MOOD_CARD_THEMES[featuredMood];
  const latestSession = sessions[0] ?? null;

  // Donut progress ring math (radius = 28 -> circumference ≈ 175.93)
  const accuracy = stats.quizAccuracy ?? 85;
  const hasRealAccuracy = stats.quizAccuracy !== null;
  const ringRadius = 28;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc * (1 - Math.max(0, Math.min(100, hasRealAccuracy ? accuracy : 0)) / 100);

  function handleSelectMoodCard(id: MoodId) {
    setFeaturedMood(id);
    onSelectMood(id);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setFormError("Please enter your name, or tap Continue as Guest.");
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
      favoriteMood: featuredMood,
      isGuest: false,
    });
  }

  function handleGuest() {
    setFormError(null);
    onSignIn({
      name: "Guest Reader",
      preferredLanguage: language,
      favoriteMood: featuredMood,
      isGuest: true,
    });
  }

  return (
    <div className="min-h-screen bg-[#121026] text-[#F5E9D3]">
      {/* Subtle Minimal Header */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 pt-5 sm:px-8">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FFB84D] text-[#181633] font-bold text-sm">
            R
          </span>
          <span className="rb-fraunces text-lg font-bold tracking-tight text-[#F5E9D3]">
            ReadBuddy
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() =>
              signInRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })
            }
            className="rounded-full bg-[#211E44] px-4 py-2 text-xs font-semibold text-[#F5E9D3] transition hover:bg-[#2C2859]"
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={handleGuest}
            className="rounded-full bg-[#FFB84D] px-4 py-2 text-xs font-semibold text-[#181633] transition hover:bg-[#FFC76F]"
          >
            Enter as Guest
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 pb-16 pt-10 sm:px-8 sm:pt-12">
        {/* HERO: Matching Reference Composition */}
        <section className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column */}
          <div className="rb-fade-up lg:col-span-6">
            <h1 className="rb-fraunces text-5xl font-bold leading-[1.03] tracking-[-0.02em] text-[#F5E9D3] sm:text-6xl lg:text-[4.6rem]">
              Feel every
              <br />
              page
            </h1>

            <p className="mt-5 max-w-md text-base leading-relaxed text-[#C4BEE2] sm:text-[1.08rem]">
              Photograph any English book page and step into its atmosphere:
              narrated aloud with Sarvam voices, live ambient soundscapes, voice
              recall, and grounded quizzes in English, Kannada, or Hindi.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onTakePhoto}
                className="rounded-full bg-[#FFB84D] px-6 py-3 text-sm font-semibold text-[#181633] shadow-[0_10px_28px_-10px_rgba(255,184,77,0.65)] transition hover:bg-[#FFC66E] active:scale-[0.98]"
              >
                Scan a Book Page
              </button>
              <button
                type="button"
                onClick={onChooseFile}
                className="rounded-full bg-[#211E44] px-6 py-3 text-sm font-semibold text-[#F5E9D3] transition hover:bg-[#2C285A] active:scale-[0.98]"
              >
                Upload Photo / PNG
              </button>
            </div>

            <div className="mt-3">
              <button
                type="button"
                onClick={() =>
                  latestSession
                    ? onOpenSession(latestSession)
                    : onQuickOpenBook("horror")
                }
                className="rounded-full bg-[#1E1B3F] px-6 py-3 text-sm font-semibold text-[#F5E9D3] transition hover:bg-[#292554] active:scale-[0.98]"
              >
                Continue reading:{" "}
                {latestSession ? latestSession.title : "The Fourth Knock"}
              </button>
            </div>

            <p className="mt-6 text-xs font-medium tracking-wide text-[#FFB84D]/85">
              Immersive soundscapes &nbsp;&middot;&nbsp; Sarvam narration
              &nbsp;&middot;&nbsp; AI quizzes
            </p>
          </div>

          {/* Right Column: Arched Illustration & Live Audio Equalizer Card */}
          <div
            className="rb-fade-up lg:col-span-6"
            style={{ animationDelay: "0.12s" }}
          >
            <div
              className="rb-arch-hatch relative mx-auto max-w-[30rem] overflow-hidden rounded-t-[999px] rounded-b-[2rem] px-6 pb-5 pt-10 shadow-[0_30px_90px_-30px_rgba(0,0,0,0.75)] transition-all duration-700"
              style={{
                background: `linear-gradient(175deg, ${archTheme.archTop} 0%, ${archTheme.archBottom} 100%)`,
              }}
            >
              <div className="relative z-10">
                <ArchScene mood={featuredMood} isPlaying={isAmbientPlaying} />
              </div>

              {/* Inset Player Bar */}
              <div className="relative z-10 mt-2 rounded-2xl bg-[#171535]/95 p-4 backdrop-blur-md">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="rb-fraunces text-lg font-bold text-[#F5E9D3]">
                      {featured.sample.title}
                    </p>
                    <p className="text-xs text-[#C4BEE2]">
                      {featured.soundLabel}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onQuickOpenBook(featuredMood)}
                    className="shrink-0 rounded-full border border-[#433E7A] px-3 py-1 text-[11px] font-semibold text-[#F5E9D3] transition hover:border-[#FFB84D] hover:text-[#FFB84D]"
                  >
                    Read &rarr;
                  </button>
                </div>

                <div className="mt-3.5 flex items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (mood !== featuredMood) {
                        onSelectMood(featuredMood);
                      }
                      onToggleAmbient();
                    }}
                    className="shrink-0 rounded-full bg-[#2B2757] px-5 py-2 text-xs font-semibold text-[#F5E9D3] transition hover:bg-[#3A3573] active:scale-[0.97]"
                  >
                    {isAmbientPlaying ? "Pause" : "Play"}
                  </button>

                  <div
                    aria-hidden="true"
                    className="flex h-6 flex-1 items-center gap-[3px] overflow-hidden"
                  >
                    {EQUALIZER_HEIGHTS.map((h, i) => (
                      <span
                        key={i}
                        className={`w-[3px] rounded-full bg-[#FFB84D] transition-opacity ${
                          isAmbientPlaying ? "rb-wave-bar opacity-100" : "opacity-65"
                        }`}
                        style={{
                          height: `${Math.round(h * 100)}%`,
                          animationDelay: `${(i % 7) * 0.11}s`,
                          transformOrigin: "center",
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* MIDDLE SECTION: Choose your mood and story */}
        <section className="mt-14">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="rb-fraunces text-3xl font-bold tracking-tight text-[#F5E9D3] sm:text-4xl">
              Choose your mood and story
            </h2>
            <button
              type="button"
              onClick={handleGuest}
              className="rounded-full bg-[#211E44] px-5 py-2.5 text-xs font-semibold text-[#F5E9D3] transition hover:bg-[#2E295E]"
            >
              Open Full Library
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {MOOD_ORDER.map((id) => {
              const cfg = MOODS[id];
              const theme = MOOD_CARD_THEMES[id];
              const isSelected = featuredMood === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleSelectMoodCard(id)}
                  onDoubleClick={() => onQuickOpenBook(id)}
                  className={`group relative flex min-h-[9.5rem] flex-col justify-between overflow-hidden rounded-2xl p-4 text-left transition duration-300 hover:-translate-y-1 ${
                    isSelected
                      ? "ring-2 ring-[#F5E9D3] shadow-[0_18px_40px_-16px_rgba(0,0,0,0.65)]"
                      : "ring-1 ring-white/10 hover:ring-white/30"
                  }`}
                  style={{ background: theme.bg }}
                >
                  {/* Large translucent corner circle from reference */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-5 -top-5 h-24 w-24 rounded-full transition duration-500 group-hover:scale-110"
                    style={{ backgroundColor: theme.orb }}
                  />

                  <div className="relative z-10">
                    <p className="text-[11px] font-semibold text-white/80">
                      {cfg.shortLabel}
                    </p>
                    <p className="rb-fraunces mt-1 text-lg font-bold leading-snug text-[#FBF3E4]">
                      {cfg.sample.title}
                    </p>
                  </div>

                  <p className="relative z-10 mt-3 text-[11px] text-white/80">
                    {cfg.soundLabel}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* BOTTOM SECTION: Your reading hub (3 cards) */}
        <section className="mt-14">
          <h2 className="rb-fraunces mb-5 text-3xl font-bold tracking-tight text-[#F5E9D3] sm:text-4xl">
            Your reading hub
          </h2>

          <div className="grid gap-5 md:grid-cols-3">
            {/* Card 1: Scan and upload (dashed border) */}
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#4D4788] bg-[#1A173B] px-6 py-10 text-center">
              <h3 className="rb-fraunces text-2xl font-bold text-[#F5E9D3]">
                Scan and upload
              </h3>
              <p className="mt-2 text-xs text-[#B9B3D9]">
                Take a photo or upload a JPG / PNG
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                <button
                  type="button"
                  onClick={onTakePhoto}
                  className="rounded-full bg-[#FFB84D] px-5 py-2.5 text-xs font-semibold text-[#181633] transition hover:bg-[#FFC76F]"
                >
                  Take Photo
                </button>
                <button
                  type="button"
                  onClick={onChooseFile}
                  className="rounded-full border border-[#4D4788] bg-transparent px-5 py-2.5 text-xs font-semibold text-[#F5E9D3] transition hover:border-[#F5E9D3]"
                >
                  Choose File
                </button>
              </div>
            </div>

            {/* Card 2: My reading stats (with golden SVG donut ring) */}
            <div className="rounded-3xl bg-[#1A173B] p-6 sm:p-7">
              <h3 className="rb-fraunces text-2xl font-bold text-[#F5E9D3]">
                My reading stats
              </h3>

              <div className="mt-5 flex items-center gap-4">
                <svg viewBox="0 0 72 72" className="h-[4.4rem] w-[4.4rem] shrink-0 -rotate-90">
                  <circle
                    cx="36"
                    cy="36"
                    r={ringRadius}
                    fill="none"
                    stroke="#2E2A5C"
                    strokeWidth="8"
                  />
                  <circle
                    cx="36"
                    cy="36"
                    r={ringRadius}
                    fill="none"
                    stroke="#FFB84D"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={ringCirc}
                    strokeDashoffset={ringOffset}
                    className="transition-all duration-700"
                  />
                </svg>

                <div>
                  <p className="rb-fraunces text-3xl font-bold text-[#F5E9D3]">
                    {hasRealAccuracy ? `${stats.quizAccuracy}%` : "—"}
                  </p>
                  <p className="text-xs text-[#C4BEE2]">Quiz accuracy</p>
                </div>
              </div>

              <div className="mt-5 space-y-2 text-sm text-[#DDD8F2]">
                <p>
                  {stats.pagesRead}{" "}
                  {stats.pagesRead === 1 ? "page" : "pages"} read
                </p>
                <p>
                  {stats.streakDays}{" "}
                  {stats.streakDays === 1 ? "day" : "days"} streak
                </p>
                <p>
                  Favorite mood:{" "}
                  {stats.topMood
                    ? MOODS[stats.topMood].shortLabel
                    : featured.shortLabel}
                </p>
              </div>
            </div>

            {/* Card 3: Recent sessions */}
            <div className="rounded-3xl bg-[#1A173B] p-6 sm:p-7">
              <h3 className="rb-fraunces text-2xl font-bold text-[#F5E9D3]">
                Recent sessions
              </h3>

              <div className="mt-4 space-y-4">
                {sessions.length > 0 ? (
                  sessions.slice(0, 2).map((session) => (
                    <div key={session.id}>
                      <p className="text-sm font-semibold text-[#F5E9D3]">
                        {session.title}
                      </p>
                      <p className="text-xs text-[#B9B3D9]">
                        {MOODS[session.mood]?.shortLabel ?? "Story"},{" "}
                        {formatRelativeTime(session.openedAt)}
                      </p>
                      <button
                        type="button"
                        onClick={() => onOpenSession(session)}
                        className="mt-2 w-full rounded-full border border-[#3E3970] px-4 py-2 text-xs font-semibold text-[#F5E9D3] transition hover:border-[#FFB84D] hover:text-[#FFB84D]"
                      >
                        Resume {session.title}
                      </button>
                    </div>
                  ))
                ) : (
                  <>
                    <div>
                      <p className="text-sm font-semibold text-[#F5E9D3]">
                        The Fourth Knock
                      </p>
                      <p className="text-xs text-[#B9B3D9]">
                        Horror &middot; Sample story
                      </p>
                      <button
                        type="button"
                        onClick={() => onQuickOpenBook("horror")}
                        className="mt-2 w-full rounded-full border border-[#3E3970] px-4 py-2 text-xs font-semibold text-[#F5E9D3] transition hover:border-[#FFB84D] hover:text-[#FFB84D]"
                      >
                        Open The Fourth Knock
                      </button>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#F5E9D3]">
                        How Rivers Shape Valleys
                      </p>
                      <p className="text-xs text-[#B9B3D9]">
                        Study &middot; Sample page
                      </p>
                      <button
                        type="button"
                        onClick={() => onQuickOpenBook("calm")}
                        className="mt-2 w-full rounded-full border border-[#3E3970] px-4 py-2 text-xs font-semibold text-[#F5E9D3] transition hover:border-[#FFB84D] hover:text-[#FFB84D]"
                      >
                        Open How Rivers Shape Valleys
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Sleek Sign-In Strip Below the Hub */}
        <section
          id="sign-in"
          ref={signInRef}
          className="mt-12 scroll-mt-12 rounded-3xl border border-[#302B5B] bg-[#1A173B]/90 p-6 sm:p-8"
        >
          <div className="grid items-center gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#FFB84D]">
                Personalize Your Studio
              </p>
              <h2 className="rb-fraunces mt-1 text-2xl font-bold text-[#F5E9D3] sm:text-3xl">
                Sign in to save your streak
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#B9B3D9]">
                Local preview sign-in — your profile, streak, and quiz scores
                stay privately on this device (Supabase cloud accounts coming
                next).
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              className="grid gap-3 sm:grid-cols-2 lg:col-span-7"
            >
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="Your name (e.g., Afrah)"
                aria-label="Your name"
                className="rounded-xl border border-[#3E3970] bg-[#121026] px-3.5 py-2.5 text-sm text-[#F5E9D3] placeholder:text-[#7E78A6] outline-none focus:border-[#FFB84D]"
              />
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="Email (optional)"
                aria-label="Email"
                className="rounded-xl border border-[#3E3970] bg-[#121026] px-3.5 py-2.5 text-sm text-[#F5E9D3] placeholder:text-[#7E78A6] outline-none focus:border-[#FFB84D]"
              />

              <div className="flex gap-2 sm:col-span-2">
                {LANGUAGE_OPTIONS.map((opt) => {
                  const active = language === opt.code;
                  return (
                    <button
                      key={opt.code}
                      type="button"
                      onClick={() => onSelectLanguage(opt.code)}
                      className={`flex-1 rounded-full border py-2 text-xs font-semibold transition ${
                        active
                          ? "border-[#FFB84D] bg-[#FFB84D] text-[#181633]"
                          : "border-[#3E3970] bg-[#121026] text-[#C4BEE2] hover:border-[#F5E9D3]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              {formError && (
                <p
                  role="alert"
                  className="text-xs font-medium text-[#ff9e8a] sm:col-span-2"
                >
                  {formError}
                </p>
              )}

              <button
                type="submit"
                className="rounded-full bg-[#FFB84D] px-5 py-2.5 text-sm font-semibold text-[#181633] transition hover:bg-[#FFC76F]"
              >
                Enter ReadBuddy &rarr;
              </button>
              <button
                type="button"
                onClick={handleGuest}
                className="rounded-full border border-[#4D4788] bg-transparent px-5 py-2.5 text-xs font-semibold text-[#F5E9D3] transition hover:border-[#F5E9D3]"
              >
                Continue as Guest
              </button>
            </form>
          </div>
        </section>
      </main>
    </div>
  );
}
