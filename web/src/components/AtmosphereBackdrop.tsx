"use client";

import type { MoodId } from "@/lib/moods";

const EMBERS = [
  { left: "6%", delay: "0s", duration: "9s", size: "3px" },
  { left: "14%", delay: "2.4s", duration: "11s", size: "4px" },
  { left: "26%", delay: "1.1s", duration: "8.5s", size: "2.5px" },
  { left: "39%", delay: "3.8s", duration: "12s", size: "3.5px" },
  { left: "54%", delay: "0.7s", duration: "10s", size: "3px" },
  { left: "68%", delay: "2.9s", duration: "9.5s", size: "4px" },
  { left: "79%", delay: "1.6s", duration: "11.5s", size: "2.5px" },
  { left: "89%", delay: "4.2s", duration: "8.8s", size: "3.5px" },
  { left: "94%", delay: "0.4s", duration: "10.8s", size: "3px" },
];

const RAIN = [
  "8%",
  "16%",
  "24%",
  "34%",
  "45%",
  "55%",
  "64%",
  "74%",
  "84%",
  "92%",
];

export function CornerFlourish({
  className = "",
  color = "#9f1239",
}: {
  className?: string;
  color?: string;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M4 58V18C4 10.268 10.268 4 18 4H58"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.78"
      />
      <path
        d="M10 46V20C10 14.477 14.477 10 20 10H46"
        stroke={color}
        strokeWidth="1"
        strokeLinecap="round"
        opacity="0.45"
      />
      <circle cx="18" cy="18" r="2.2" fill={color} opacity="0.85" />
      <path
        d="M18 10C18 14.5 14.5 18 10 18C14.5 18 18 21.5 18 26C18 21.5 21.5 18 26 18C21.5 18 18 14.5 18 10Z"
        fill={color}
        opacity="0.4"
      />
    </svg>
  );
}

export function AtmosphereBackdrop({
  mood,
  isAudioPlaying,
}: {
  mood: MoodId;
  isAudioPlaying: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {mood === "horror" && (
        <>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(127,29,29,0.22),transparent_62%)]" />
          <div
            className={`rb-smoke absolute -left-24 -top-24 h-[34rem] w-[34rem] rounded-full bg-[radial-gradient(circle,rgba(190,18,60,0.24),transparent_68%)] blur-3xl ${
              isAudioPlaying ? "opacity-90" : "opacity-60"
            }`}
          />
          <div
            className={`rb-smoke-alt absolute -bottom-24 -right-24 h-[36rem] w-[36rem] rounded-full bg-[radial-gradient(circle,rgba(159,18,57,0.26),transparent_68%)] blur-3xl ${
              isAudioPlaying ? "opacity-95" : "opacity-65"
            }`}
          />
          <div className="rb-flicker absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(0,0,0,0.82)_100%)]" />
          {EMBERS.map((e, i) => (
            <span
              key={`ember-${i}`}
              className="rb-ember absolute bottom-[-16px] rounded-full bg-[#fb923c] shadow-[0_0_10px_#f97316]"
              style={{
                left: e.left,
                width: e.size,
                height: e.size,
                animationDelay: e.delay,
                animationDuration: e.duration,
              }}
            />
          ))}
        </>
      )}

      {mood === "mystery" && (
        <>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_25%,rgba(245,158,11,0.13),transparent_50%),radial-gradient(circle_at_80%_75%,rgba(67,56,202,0.24),transparent_55%)]" />
          <div className="rb-smoke absolute left-1/4 top-[-8rem] h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(circle,rgba(99,102,241,0.18),transparent_70%)] blur-3xl" />
          {RAIN.map((left, i) => (
            <span
              key={`rain-${i}`}
              className="rb-rain absolute top-[-10%] h-24 w-[1px] bg-gradient-to-b from-transparent via-indigo-200/20 to-transparent"
              style={{
                left,
                animationDelay: `${(i * 0.43) % 2.4}s`,
                animationDuration: `${2.0 + (i % 3) * 0.45}s`,
              }}
            />
          ))}
        </>
      )}

      {mood === "adventure" && (
        <>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_18%,rgba(250,204,21,0.11),transparent_52%),radial-gradient(circle_at_80%_80%,rgba(20,184,166,0.22),transparent_56%)]" />
          {EMBERS.map((e, i) => (
            <span
              key={`mote-${i}`}
              className="rb-ember absolute bottom-[-16px] rounded-full bg-[#fde047] shadow-[0_0_12px_#facc15]"
              style={{
                left: e.left,
                width: e.size,
                height: e.size,
                animationDelay: e.delay,
                animationDuration: `${parseFloat(e.duration) + 2}s`,
              }}
            />
          ))}
        </>
      )}

      {mood === "warm" && (
        <div className="rb-flicker absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(251,191,36,0.2),transparent_48%),radial-gradient(circle_at_15%_85%,rgba(234,88,12,0.12),transparent_52%)]" />
      )}

      {mood === "calm" && (
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_12%,rgba(99,102,241,0.08),transparent_48%),radial-gradient(circle_at_85%_85%,rgba(59,130,246,0.06),transparent_52%)]" />
      )}
    </div>
  );
}
