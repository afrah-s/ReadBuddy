"use client";

import type { RefObject } from "react";

import { CornerFlourish } from "@/components/AtmosphereBackdrop";
import { BookArtwork, GenreIcon } from "@/components/BookArtwork";
import { MOOD_ORDER, MOODS, type MoodId } from "@/lib/moods";
import {
  formatRelativeTime,
  type DashboardStats,
  type ReadingSession,
} from "@/lib/readingHistory";

interface DashboardHomeProps {
  readerName?: string;
  mood: MoodId;
  stats: DashboardStats;
  sessions: ReadingSession[];
  isAmbientPlaying: boolean;
  previewUrl: string | null;
  isLoadingScan: boolean;
  errorMessage: string | null;
  suggestedMood: MoodId | null;
  hasExtractedText: boolean;
  isSamplePage: boolean;
  scannerRef: RefObject<HTMLElement | null>;
  libraryRef: RefObject<HTMLElement | null>;
  onSelectMood: (nextMood: MoodId) => void;
  onLoadSample: (targetMood: MoodId) => void;
  onOpenSession: (session: ReadingSession) => void;
  onDeleteSession: (sessionId: string) => void;
  onClearHistory: () => void;
  onTakePhoto: () => void;
  onChooseFile: () => void;
  onExtractText: () => void;
  onClearScan: () => void;
  onDismissSuggestedMood: () => void;
  onPreviewCue: () => void;
  onReturnToCurrentBook: () => void;
}

export function DashboardHome({
  readerName,
  mood,
  stats,
  sessions,
  isAmbientPlaying,
  previewUrl,
  isLoadingScan,
  errorMessage,
  suggestedMood,
  hasExtractedText,
  isSamplePage,
  scannerRef,
  libraryRef,
  onSelectMood,
  onLoadSample,
  onOpenSession,
  onDeleteSession,
  onClearHistory,
  onTakePhoto,
  onChooseFile,
  onExtractText,
  onClearScan,
  onDismissSuggestedMood,
  onPreviewCue,
  onReturnToCurrentBook,
}: DashboardHomeProps) {
  const activeMood = MOODS[mood];
  const latestSession = sessions[0] ?? null;

  const errorBoxClass = activeMood.isDark
    ? "border-rose-500/45 bg-rose-950/60 text-rose-100"
    : "border-red-200 bg-red-50 text-red-900";

  return (
    <div className="space-y-8">
      {/* Genre & Sample Library Shelf — First on Top */}
      <section ref={libraryRef} className="scroll-mt-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="rb-display text-sm font-bold tracking-[0.14em] uppercase">
            Library · Choose Your Book &amp; Mood
          </h2>
          <span className={`text-xs ${activeMood.mutedTextClass}`}>
            Click a genre to transform the room · Open a book to start reading
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {MOOD_ORDER.map((id) => {
            const cfg = MOODS[id];
            const isSelected = mood === id;
            return (
              <div
                key={id}
                onClick={() => onSelectMood(id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectMood(id);
                  }
                }}
                className={`group flex cursor-pointer flex-col justify-between rounded-2xl border p-3.5 text-left transition duration-300 ${
                  isSelected
                    ? activeMood.cardClass
                    : `${activeMood.subtleCardClass} opacity-85 hover:opacity-100`
                }`}
                style={
                  isSelected
                    ? {
                        borderColor: cfg.accentHex,
                        boxShadow: `0 0 28px -10px ${cfg.accentHex}`,
                      }
                    : undefined
                }
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      className="flex h-8 w-8 items-center justify-center rounded-lg"
                      style={{
                        color: cfg.accentHex,
                        backgroundColor: `${cfg.accentHex}20`,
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
                  <p className={`mt-1 line-clamp-1 text-[11px] leading-snug ${activeMood.mutedTextClass}`}>
                    {cfg.soundLabel}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onLoadSample(id);
                  }}
                  className="mt-3 w-full rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition hover:brightness-110"
                  style={{
                    borderColor: `${cfg.accentHex}60`,
                    color: cfg.accentHex,
                    backgroundColor: `${cfg.accentHex}14`,
                  }}
                >
                  Read now &rarr;
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Dramatic Hero Showcase */}
      <section
        className={`relative overflow-hidden rounded-3xl border p-6 backdrop-blur-md sm:p-9 ${activeMood.bookPageClass} ${activeMood.cardClass}`}
      >
        <CornerFlourish
          color={activeMood.accentHex}
          className="pointer-events-none absolute left-2.5 top-2.5 h-12 w-12 sm:h-16 sm:w-16"
        />
        <CornerFlourish
          color={activeMood.accentHex}
          className="pointer-events-none absolute right-2.5 top-2.5 h-12 w-12 rotate-90 sm:h-16 sm:w-16"
        />
        <CornerFlourish
          color={activeMood.accentHex}
          className="pointer-events-none absolute bottom-2.5 left-2.5 h-12 w-12 -rotate-90 sm:h-16 sm:w-16"
        />
        <CornerFlourish
          color={activeMood.accentHex}
          className="pointer-events-none absolute bottom-2.5 right-2.5 h-12 w-12 rotate-180 sm:h-16 sm:w-16"
        />

        <div className="relative grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold tracking-wider uppercase ${activeMood.badgeClass}`}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: activeMood.accentHex }}
              />
              {readerName
                ? `Welcome, ${readerName}`
                : "Your Personal Reading Studio"}
            </span>

            <h1
              className={`rb-display mt-4 text-4xl font-bold leading-tight tracking-wide sm:text-5xl lg:text-6xl ${activeMood.headingClass}`}
            >
              Feel Every Page
            </h1>

            <p
              className={`rb-serif mt-3 max-w-xl text-lg leading-relaxed sm:text-xl ${activeMood.bodyTextClass}`}
            >
              Photograph any English book page and step inside its atmosphere —
              narrated aloud with Sarvam voices, live ambient soundscapes, voice
              recall, and grounded quizzes in English, Kannada, or Hindi.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  scannerRef.current?.scrollIntoView({
                    behavior: "smooth",
                    block: "center",
                  });
                }}
                className={`rounded-xl px-5 py-3 text-sm font-semibold transition active:scale-[0.98] ${activeMood.buttonPrimaryClass}`}
              >
                Scan a book page
              </button>

              {hasExtractedText ? (
                <button
                  type="button"
                  onClick={onReturnToCurrentBook}
                  className={`rounded-xl border px-5 py-3 text-sm font-semibold transition active:scale-[0.98] ${activeMood.buttonSecondaryClass}`}
                >
                  Return to open book &rarr;
                </button>
              ) : latestSession ? (
                <button
                  type="button"
                  onClick={() => onOpenSession(latestSession)}
                  className={`rounded-xl border px-5 py-3 text-sm font-semibold transition active:scale-[0.98] ${activeMood.buttonSecondaryClass}`}
                >
                  Continue &ldquo;{latestSession.title}&rdquo; &rarr;
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onLoadSample(mood)}
                  className={`rounded-xl border px-5 py-3 text-sm font-semibold transition active:scale-[0.98] ${activeMood.buttonSecondaryClass}`}
                >
                  Open {activeMood.shortLabel} sample &rarr;
                </button>
              )}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-4 text-xs">
              <button
                type="button"
                onClick={onPreviewCue}
                className={`font-semibold underline-offset-4 hover:underline ${activeMood.headingClass}`}
              >
                {activeMood.cueButtonLabel}
              </button>
              <span className={activeMood.mutedTextClass}>•</span>
              <button
                type="button"
                onClick={() => {
                  libraryRef.current?.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                  });
                }}
                className={`${activeMood.mutedTextClass} underline-offset-4 hover:underline`}
              >
                Browse 5 genres &amp; sample stories
              </button>
            </div>
          </div>

          {/* Interactive Featured Book Cover */}
          <div className="lg:col-span-5">
            <div
              onClick={() => onLoadSample(mood)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onLoadSample(mood);
                }
              }}
              className={`group cursor-pointer rounded-2xl border p-3.5 transition duration-300 hover:-translate-y-1 ${activeMood.subtleCardClass}`}
              style={{
                borderColor: `${activeMood.accentHex}75`,
                boxShadow: `0 18px 48px -18px ${activeMood.accentHex}88`,
              }}
            >
              <BookArtwork mood={mood} isPlaying={isAmbientPlaying} />
              <div className="mt-3 flex items-start justify-between gap-3 px-1">
                <div>
                  <p
                    className={`rb-display text-sm font-bold tracking-wide ${activeMood.headingClass}`}
                  >
                    {activeMood.sample.title}
                  </p>
                  <p className={`mt-0.5 text-xs ${activeMood.mutedTextClass}`}>
                    {activeMood.sample.subtitle}
                  </p>
                </div>
                <span
                  className="shrink-0 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition group-hover:brightness-110"
                  style={{
                    borderColor: `${activeMood.accentHex}60`,
                    color: activeMood.accentHex,
                    backgroundColor: `${activeMood.accentHex}18`,
                  }}
                >
                  Open &rarr;
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Local Reading Stats */}
      <section aria-label="Reading stats" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className={`rounded-2xl border p-4 backdrop-blur-sm ${activeMood.cardClass}`}>
          <p className={`text-[11px] font-semibold uppercase tracking-wider ${activeMood.mutedTextClass}`}>
            Pages Read
          </p>
          <p className="rb-display mt-1.5 text-2xl font-bold sm:text-3xl">
            {stats.pagesRead}
          </p>
          <p className={`mt-1 text-[11px] ${activeMood.mutedTextClass}`}>
            Saved locally on this device
          </p>
        </div>

        <div className={`rounded-2xl border p-4 backdrop-blur-sm ${activeMood.cardClass}`}>
          <p className={`text-[11px] font-semibold uppercase tracking-wider ${activeMood.mutedTextClass}`}>
            Quiz Accuracy
          </p>
          <p className="rb-display mt-1.5 text-2xl font-bold sm:text-3xl">
            {stats.quizAccuracy !== null ? `${stats.quizAccuracy}%` : "—"}
          </p>
          <p className={`mt-1 text-[11px] ${activeMood.mutedTextClass}`}>
            {stats.quizQuestionsTotal > 0
              ? `${stats.quizCorrectTotal}/${stats.quizQuestionsTotal} answers right`
              : "Take a quiz to track"}
          </p>
        </div>

        <div className={`rounded-2xl border p-4 backdrop-blur-sm ${activeMood.cardClass}`}>
          <p className={`text-[11px] font-semibold uppercase tracking-wider ${activeMood.mutedTextClass}`}>
            Reading Streak
          </p>
          <p className="rb-display mt-1.5 text-2xl font-bold sm:text-3xl">
            {stats.streakDays} {stats.streakDays === 1 ? "day" : "days"}
          </p>
          <p className={`mt-1 text-[11px] ${activeMood.mutedTextClass}`}>
            {stats.streakDays > 0 ? "Keep the flame going" : "Open a page today"}
          </p>
        </div>

        <div className={`rounded-2xl border p-4 backdrop-blur-sm ${activeMood.cardClass}`}>
          <p className={`text-[11px] font-semibold uppercase tracking-wider ${activeMood.mutedTextClass}`}>
            Favorite Mood
          </p>
          <p className={`rb-display mt-1.5 text-xl font-bold sm:text-2xl ${activeMood.headingClass}`}>
            {stats.topMood ? MOODS[stats.topMood].shortLabel : activeMood.shortLabel}
          </p>
          <p className={`mt-1 text-[11px] ${activeMood.mutedTextClass}`}>
            {stats.topMood ? "Most visited genre" : "Currently selected"}
          </p>
        </div>
      </section>

      {/* Quick Scanner Card */}
      <section
        ref={scannerRef}
        className={`scroll-mt-6 rounded-2xl border p-5 backdrop-blur-sm sm:p-6 ${activeMood.cardClass}`}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="rb-display text-base font-bold tracking-wide">
              Scan Your Own English Page
            </h2>
            <p className={`mt-0.5 text-xs ${activeMood.mutedTextClass}`}>
              Take a photo or upload a JPG / PNG (max 10 MB). Powered by Sarvam
              Document AI.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={onTakePhoto}
              className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition active:scale-[0.98] ${activeMood.buttonPrimaryClass}`}
            >
              Take photo
            </button>
            <button
              type="button"
              onClick={onChooseFile}
              className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition active:scale-[0.98] ${activeMood.buttonSecondaryClass}`}
            >
              Choose JPG / PNG
            </button>
          </div>
        </div>

        {previewUrl && (
          <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
            <div
              className={`overflow-hidden rounded-xl border sm:w-44 ${activeMood.borderClass}`}
            >
              <img
                src={previewUrl}
                alt="Selected book page preview"
                className="max-h-40 w-full object-contain"
              />
            </div>

            <div className="flex flex-1 flex-col gap-3">
              {isLoadingScan ? (
                <div
                  role="status"
                  aria-live="polite"
                  className={`flex items-center gap-3 rounded-xl border px-4 py-3.5 text-sm font-medium ${activeMood.subtleCardClass}`}
                >
                  <span
                    className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
                    style={{ color: activeMood.accentHex }}
                  />
                  <span>Reading page with Sarvam Document AI…</span>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={onExtractText}
                    className={`flex-1 rounded-xl px-4 py-3 text-sm font-semibold transition active:scale-[0.98] sm:flex-none sm:px-6 ${activeMood.buttonPrimaryClass}`}
                  >
                    {hasExtractedText && !isSamplePage
                      ? "Read again"
                      : "Extract & open book"}
                  </button>
                  <button
                    type="button"
                    onClick={onClearScan}
                    className={`rounded-xl border px-4 py-3 text-sm font-semibold transition ${activeMood.buttonSecondaryClass}`}
                  >
                    Clear
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className={`mt-4 rounded-xl border p-3.5 text-sm ${errorBoxClass}`}
          >
            <p className="font-semibold">Unable to read page</p>
            <p className="mt-1 opacity-90">{errorMessage}</p>
          </div>
        )}

        {suggestedMood && suggestedMood !== mood && (
          <div
            className={`mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${activeMood.subtleCardClass}`}
          >
            <span>
              This page sounds like{" "}
              <strong>{MOODS[suggestedMood].label}</strong>. Switch atmosphere
              and music?
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => onSelectMood(suggestedMood)}
                className={`rounded-lg px-3 py-1 font-semibold ${activeMood.buttonPrimaryClass}`}
              >
                Switch to {MOODS[suggestedMood].shortLabel}
              </button>
              <button
                type="button"
                onClick={onDismissSuggestedMood}
                className={`rounded-lg border px-2.5 py-1 ${activeMood.buttonSecondaryClass}`}
              >
                Keep
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Recent Sessions Shelf */}
      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="rb-display text-sm font-bold tracking-[0.14em] uppercase">
            Recent Reading Sessions
          </h2>
          {sessions.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className={`text-xs underline-offset-4 hover:underline ${activeMood.mutedTextClass}`}
            >
              Clear history
            </button>
          )}
        </div>

        {sessions.length === 0 ? (
          <div
            className={`rounded-2xl border p-6 text-center backdrop-blur-sm ${activeMood.subtleCardClass}`}
          >
            <p className="rb-serif text-base italic opacity-90">
              Your reading shelf is waiting for its first chapter.
            </p>
            <p className={`mt-1 text-xs ${activeMood.mutedTextClass}`}>
              Scan a page above or open any sample story — your history, streak,
              and quiz scores stay saved right here on your device.
            </p>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {sessions.slice(0, 6).map((session) => {
              const cfg = MOODS[session.mood] ?? activeMood;
              return (
                <div
                  key={session.id}
                  onClick={() => onOpenSession(session)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onOpenSession(session);
                    }
                  }}
                  className={`group flex cursor-pointer flex-col justify-between rounded-2xl border p-4 text-left backdrop-blur-sm transition hover:-translate-y-0.5 ${activeMood.cardClass}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
                        style={{
                          color: cfg.accentHex,
                          backgroundColor: `${cfg.accentHex}1f`,
                          border: `1px solid ${cfg.accentHex}45`,
                        }}
                      >
                        <GenreIcon icon={cfg.icon} className="h-3 w-3" />
                        {cfg.shortLabel}
                      </span>

                      <div className="flex items-center gap-2">
                        <span className={`text-[11px] ${activeMood.mutedTextClass}`}>
                          {formatRelativeTime(session.openedAt)}
                        </span>
                        <button
                          type="button"
                          aria-label={`Remove ${session.title}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteSession(session.id);
                          }}
                          className={`rounded px-1 text-xs opacity-50 hover:opacity-100 ${activeMood.mutedTextClass}`}
                        >
                          &times;
                        </button>
                      </div>
                    </div>

                    <p className="rb-display mt-2.5 text-sm font-bold tracking-wide">
                      {session.title}
                    </p>
                    <p className={`mt-1 line-clamp-2 text-xs ${activeMood.mutedTextClass}`}>
                      {session.subtitle}
                    </p>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-2.5 text-[11px]" style={{ borderColor: `${cfg.accentHex}28` }}>
                    <div className="flex flex-wrap gap-1.5">
                      {typeof session.lastQuizScore === "number" &&
                        typeof session.lastQuizTotal === "number" && (
                          <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-semibold text-emerald-500">
                            Quiz {session.lastQuizScore}/{session.lastQuizTotal}
                          </span>
                        )}
                      {session.hasExplained && (
                        <span className={`rounded px-1.5 py-0.5 ${activeMood.badgeClass}`}>
                          Explained
                        </span>
                      )}
                      {session.hasRecalled && (
                        <span className={`rounded px-1.5 py-0.5 ${activeMood.badgeClass}`}>
                          Recalled
                        </span>
                      )}
                    </div>
                    <span
                      className="font-semibold group-hover:underline"
                      style={{ color: cfg.accentHex }}
                    >
                      Open &rarr;
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
