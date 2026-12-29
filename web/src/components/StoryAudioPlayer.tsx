"use client";

import { useEffect, useMemo, useRef, useState } from "react";

interface StoryAudioPlayerProps {
  src: string;
  accentHex: string;
  isDark: boolean;
  onPlay?: () => void;
  onPause?: () => void;
  onEnded?: () => void;
}

const SPEEDS = [0.85, 1, 1.25] as const;

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const mins = Math.floor(sec / 60);
  const rem = Math.floor(sec % 60);
  return `${mins}:${String(rem).padStart(2, "0")}`;
}

/**
 * Custom mood-themed audio player replacing the browser's default white pill.
 * Features a glowing play/pause orb, animated clickable waveform scrubber,
 * -5s/+5s skip controls, playback speed toggle, and mute button.
 * Never autoplays.
 */
export function StoryAudioPlayer({
  src,
  accentHex,
  isDark,
  onPlay,
  onPause,
  onEnded,
}: StoryAudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [speedIdx, setSpeedIdx] = useState(1); // 1x default
  const [isMuted, setIsMuted] = useState(false);

  // Deterministic organic bar pattern for the waveform scrubber
  const bars = useMemo(
    () =>
      Array.from({ length: 42 }, (_, i) => {
        const wave =
          Math.sin(i * 0.48) * 0.28 +
          Math.sin(i * 1.15 + 0.8) * 0.18 +
          0.54;
        return Math.max(0.24, Math.min(1, wave));
      }),
    []
  );

  // Reset UI whenever audio source changes
  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    const el = audioRef.current;
    if (el) {
      el.playbackRate = SPEEDS[speedIdx];
      el.muted = isMuted;
    }
  }, [src, speedIdx, isMuted]);

  async function togglePlay() {
    const el = audioRef.current;
    if (!el) return;
    if (el.paused || el.ended) {
      if (el.ended) el.currentTime = 0;
      try {
        await el.play();
      } catch {
        // Ignore browser play interruption
      }
    } else {
      el.pause();
    }
  }

  function skip(delta: number) {
    const el = audioRef.current;
    if (!el || !duration) return;
    const next = Math.max(0, Math.min(duration, el.currentTime + delta));
    el.currentTime = next;
    setCurrentTime(next);
  }

  function seekToBar(index: number) {
    const el = audioRef.current;
    if (!el || !duration) return;
    const ratio = (index + 0.5) / bars.length;
    const next = ratio * duration;
    el.currentTime = next;
    setCurrentTime(next);
  }

  function cycleSpeed() {
    const nextIdx = (speedIdx + 1) % SPEEDS.length;
    setSpeedIdx(nextIdx);
    if (audioRef.current) {
      audioRef.current.playbackRate = SPEEDS[nextIdx];
    }
  }

  function toggleMute() {
    const next = !isMuted;
    setIsMuted(next);
    if (audioRef.current) {
      audioRef.current.muted = next;
    }
  }

  const progressRatio = duration > 0 ? Math.min(1, currentTime / duration) : 0;

  return (
    <div
      className={`rounded-2xl border p-3.5 backdrop-blur-md transition-shadow duration-500 ${
        isDark
          ? "border-white/15 bg-black/45"
          : "border-black/10 bg-white/85"
      }`}
      style={{
        boxShadow: isPlaying
          ? `0 0 32px -12px ${accentHex}, inset 0 1px 0 rgba(255,255,255,0.08)`
          : "inset 0 1px 0 rgba(255,255,255,0.05)",
      }}
    >
      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        onLoadedMetadata={(e) => {
          setDuration(e.currentTarget.duration || 0);
        }}
        onDurationChange={(e) => {
          setDuration(e.currentTarget.duration || 0);
        }}
        onTimeUpdate={(e) => {
          setCurrentTime(e.currentTarget.currentTime || 0);
        }}
        onPlay={() => {
          setIsPlaying(true);
          onPlay?.();
        }}
        onPause={() => {
          setIsPlaying(false);
          onPause?.();
        }}
        onEnded={() => {
          setIsPlaying(false);
          onEnded?.();
        }}
        className="hidden"
      />

      <div className="flex items-center gap-3">
        {/* Glowing Play / Pause Orb */}
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? "Pause narration" : "Play narration"}
          className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white transition hover:scale-105 active:scale-95"
          style={{
            backgroundColor: accentHex,
            boxShadow: `0 0 22px -2px ${accentHex}aa`,
          }}
        >
          {isPlaying && (
            <span
              aria-hidden="true"
              className="rb-pulse-ring absolute inset-0 rounded-full"
              style={{ backgroundColor: accentHex }}
            />
          )}
          <span className="relative z-10 flex items-center justify-center">
            {isPlaying ? (
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
                <rect x="6" y="5" width="4" height="14" rx="1.2" />
                <rect x="14" y="5" width="4" height="14" rx="1.2" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-5 w-5 translate-x-[1px]" fill="currentColor">
                <path d="M7 5.2v13.6a1 1 0 0 0 1.52.85l10.8-6.8a1 1 0 0 0 0-1.7L8.52 4.35A1 1 0 0 0 7 5.2Z" />
              </svg>
            )}
          </span>
        </button>

        {/* Animated Clickable Waveform Scrubber */}
        <div className="min-w-0 flex-1">
          <div
            role="slider"
            aria-label="Audio progress"
            aria-valuemin={0}
            aria-valuemax={Math.round(duration)}
            aria-valuenow={Math.round(currentTime)}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") skip(5);
              if (e.key === "ArrowLeft") skip(-5);
              if (e.key === " ") {
                e.preventDefault();
                void togglePlay();
              }
            }}
            className="flex h-10 cursor-pointer items-center gap-[3px] outline-none"
          >
            {bars.map((height, idx) => {
              const barPos = (idx + 0.5) / bars.length;
              const isPast = barPos <= progressRatio;
              return (
                <button
                  key={idx}
                  type="button"
                  tabIndex={-1}
                  aria-hidden="true"
                  onClick={() => seekToBar(idx)}
                  className={`h-full flex-1 rounded-full transition-all duration-150 ${
                    isPlaying && isPast ? "rb-wave-bar" : ""
                  }`}
                  style={{
                    height: `${Math.round(height * 100)}%`,
                    transformOrigin: "center",
                    backgroundColor: isPast
                      ? accentHex
                      : isDark
                        ? "rgba(255,255,255,0.22)"
                        : "rgba(15,23,42,0.18)",
                    boxShadow: isPast ? `0 0 8px ${accentHex}66` : undefined,
                    animationDelay: isPlaying ? `${(idx % 6) * 0.11}s` : undefined,
                  }}
                />
              );
            })}
          </div>

          <div
            className={`mt-1 flex items-center justify-between text-[11px] font-medium tabular-nums ${
              isDark ? "text-white/70" : "text-slate-600"
            }`}
          >
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>
      </div>

      {/* Compact Controls Row */}
      <div className="mt-2.5 flex items-center justify-between border-t border-current/10 pt-2 text-[11px]">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => skip(-5)}
            className={`rounded-lg px-2 py-1 font-semibold transition ${
              isDark
                ? "text-white/75 hover:bg-white/10 hover:text-white"
                : "text-slate-600 hover:bg-slate-900/5 hover:text-slate-900"
            }`}
          >
            -5s
          </button>
          <button
            type="button"
            onClick={() => skip(5)}
            className={`rounded-lg px-2 py-1 font-semibold transition ${
              isDark
                ? "text-white/75 hover:bg-white/10 hover:text-white"
                : "text-slate-600 hover:bg-slate-900/5 hover:text-slate-900"
            }`}
          >
            +5s
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={cycleSpeed}
            title="Change playback speed"
            className="rounded-lg px-2 py-1 font-semibold tabular-nums transition"
            style={{
              backgroundColor: `${accentHex}22`,
              color: accentHex,
            }}
          >
            {SPEEDS[speedIdx]}&times;
          </button>
          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted ? "Unmute narration" : "Mute narration"}
            className={`rounded-lg p-1.5 transition ${
              isDark
                ? "text-white/75 hover:bg-white/10 hover:text-white"
                : "text-slate-600 hover:bg-slate-900/5 hover:text-slate-900"
            }`}
          >
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M11 5L6 9H2v6h4l5 4V5z" strokeLinejoin="round" />
              {isMuted ? (
                <path d="M16 9l5 6M21 9l-5 6" strokeLinecap="round" />
              ) : (
                <path d="M15.5 8.5a5 5 0 0 1 0 7" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
