"use client";

import { useState, type FormEvent } from "react";

import { CornerFlourish } from "@/components/AtmosphereBackdrop";
import { BookArtwork, GenreIcon } from "@/components/BookArtwork";
import { MOOD_ORDER, MOODS, type MoodId } from "@/lib/moods";
import type { ReadingLanguage } from "@/lib/readingHistory";

const LANGUAGE_OPTIONS: Array<{ code: ReadingLanguage; label: string }> = [
  { code: "en", label: "English" },
  { code: "kn", label: "ಕನ್ನಡ" },
  { code: "hi", label: "हिन्दी" },
];

const FEATURES = [
  {
    step: "01",
    title: "Snap Any Book Page",
    desc: "Photograph an English textbook or novel page. Sarvam Document AI turns it into clean, readable text.",
  },
  {
    step: "02",
    title: "Hear It With Emotion",
    desc: "Pick Horror, Mystery, Adventure, Warm, or Study. Bulbul voices and live ambient soundscapes match the story.",
  },
  {
    step: "03",
    title: "Explain & Speak Back",
    desc: "Read simply in English, Kannada, or Hindi — then record what you remember with Saaras v4 voice feedback.",
  },
  {
    step: "04",
    title: "Prove What You Learned",
    desc: "Answer a 3-question quiz grounded with the exact verbatim English sentence straight from the page.",
  },
];

interface LoginLandingProps {
  mood: MoodId;
  language: ReadingLanguage;
  isAmbientPlaying: boolean;
  onSelectMood: (nextMood: MoodId) => void;
  onSelectLanguage: (nextLang: ReadingLanguage) => void;
  onPreviewCue: () => void;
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
  onSignIn,
}: LoginLandingProps) {
  const activeMood = MOODS[mood];
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const inputClass = activeMood.isDark
    ? "border-white/15 bg-black/35 text-white placeholder:text-white/40 focus:border-current"
    : "border-black/15 bg-white/85 text-slate-900 placeholder:text-slate-400 focus:border-current";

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
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col justify-center px-4 py-10 sm:px-6 lg:py-14">
      <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Left: Story Pitch & What ReadBuddy Does */}
        <section className="lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className="flex h-10 w-10 items-center justify-center rounded-xl border"
              style={{
                borderColor: `${activeMood.accentHex}75`,
                color: activeMood.accentHex,
                backgroundColor: `${activeMood.accentHex}1c`,
              }}
            >
              <GenreIcon icon={activeMood.icon} className="h-5 w-5" />
            </span>
            <span
              className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-semibold tracking-wider uppercase ${activeMood.badgeClass}`}
            >
              Sarvam Year-End Hackathon · Read More Books
            </span>
          </div>

          <h1
            className={`rb-display mt-5 text-4xl font-bold leading-[1.1] tracking-wide sm:text-5xl lg:text-6xl ${activeMood.headingClass}`}
          >
            ReadBuddy
          </h1>
          <p
            className={`rb-display mt-1 text-lg tracking-wider opacity-90 sm:text-xl ${activeMood.bodyTextClass}`}
          >
            Read, Hear &amp; Feel Every Book Page
          </p>

          <p
            className={`rb-serif mt-4 max-w-2xl text-lg leading-relaxed sm:text-xl ${activeMood.mutedTextClass}`}
          >
            A student photographs an English book page, hears it told with real
            emotion and matching ambient music, explains back what they
            remember, and tests understanding with proof straight from the page.
          </p>

          {/* 4-Step Overview Grid */}
          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            {FEATURES.map((feat) => (
              <div
                key={feat.step}
                className={`rounded-2xl border p-4 backdrop-blur-sm transition ${activeMood.subtleCardClass}`}
              >
                <span
                  className="rb-display text-xs font-bold tracking-[0.2em]"
                  style={{ color: activeMood.accentHex }}
                >
                  {feat.step}
                </span>
                <h2 className="mt-1 text-sm font-bold tracking-wide">
                  {feat.title}
                </h2>
                <p
                  className={`mt-1 text-xs leading-relaxed ${activeMood.mutedTextClass}`}
                >
                  {feat.desc}
                </p>
              </div>
            ))}
          </div>

          {/* Live Mood Preview Strip */}
          <div className="mt-7">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <p className={`text-[11px] font-semibold uppercase tracking-[0.14em] ${activeMood.mutedTextClass}`}>
                Try the atmosphere before entering
              </p>
              <button
                type="button"
                onClick={onPreviewCue}
                className={`text-xs font-semibold underline-offset-4 hover:underline ${activeMood.headingClass}`}
              >
                {activeMood.cueButtonLabel}
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {MOOD_ORDER.map((id) => {
                const cfg = MOODS[id];
                const active = mood === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onSelectMood(id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                      active
                        ? activeMood.buttonPrimaryClass
                        : activeMood.buttonSecondaryClass
                    }`}
                  >
                    <GenreIcon icon={cfg.icon} className="h-3.5 w-3.5" />
                    {cfg.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Right: Ornate Reader Sign-In Card */}
        <section className="lg:col-span-5">
          <div
            className={`relative overflow-hidden rounded-3xl border p-6 backdrop-blur-md sm:p-7 ${activeMood.bookPageClass} ${activeMood.cardClass}`}
          >
            <CornerFlourish
              color={activeMood.accentHex}
              className="pointer-events-none absolute left-2 top-2 h-11 w-11"
            />
            <CornerFlourish
              color={activeMood.accentHex}
              className="pointer-events-none absolute right-2 top-2 h-11 w-11 rotate-90"
            />
            <CornerFlourish
              color={activeMood.accentHex}
              className="pointer-events-none absolute bottom-2 left-2 h-11 w-11 -rotate-90"
            />
            <CornerFlourish
              color={activeMood.accentHex}
              className="pointer-events-none absolute bottom-2 right-2 h-11 w-11 rotate-180"
            />

            <div className="relative">
              <div className="mb-5">
                <BookArtwork mood={mood} isPlaying={isAmbientPlaying} />
              </div>

              <h2
                className={`rb-display text-2xl font-bold tracking-wide ${activeMood.headingClass}`}
              >
                Start Reading
              </h2>
              <p className={`mt-1 text-xs ${activeMood.mutedTextClass}`}>
                Sign in to personalize your reading studio, streak, and quiz
                history.
              </p>

              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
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
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition ${inputClass}`}
                    style={{ borderColor: formError ? "#f43f5e" : undefined }}
                  />
                </div>

                <div>
                  <label
                    htmlFor="rb-reader-email"
                    className="mb-1.5 block text-xs font-semibold"
                  >
                    Email{" "}
                    <span className={`font-normal ${activeMood.mutedTextClass}`}>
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
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition ${inputClass}`}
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
                            active
                              ? activeMood.buttonPrimaryClass
                              : activeMood.buttonSecondaryClass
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
                    className="rounded-xl border border-rose-500/45 bg-rose-950/40 px-3 py-2 text-xs text-rose-200"
                  >
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  className={`w-full rounded-xl px-4 py-3 text-sm font-semibold transition active:scale-[0.98] ${activeMood.buttonPrimaryClass}`}
                >
                  Enter ReadBuddy &rarr;
                </button>
              </form>

              <button
                type="button"
                onClick={handleGuest}
                className={`mt-2.5 w-full rounded-xl border px-4 py-2.5 text-xs font-semibold transition active:scale-[0.98] ${activeMood.buttonSecondaryClass}`}
              >
                Continue as Guest
              </button>

              <p
                className={`mt-4 text-center text-[11px] leading-relaxed ${activeMood.mutedTextClass}`}
              >
                Local preview sign-in — your profile and reading history stay
                privately on this device (Supabase cloud accounts coming next).
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
