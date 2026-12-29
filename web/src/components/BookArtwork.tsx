"use client";

import type { MoodId } from "@/lib/moods";

const SCENE_CAPTIONS: Record<MoodId, string> = {
  horror: "2:14 a.m. · Crimson mist curls from the cracked closet door",
  mystery: "October rain · A solitary brass lantern glows over cobblestones",
  adventure: "Hillside breeze · The compass locks onto the mist ridge",
  warm: "Monsoon afternoon · Steaming tea beside a worn notebook",
  calm: "Mountain snowmelt · Rivers carve meanders and fertile plains",
};

const NANO_BANANA_IMAGES: Record<MoodId, string> = {
  horror: "/stories/horror.jpg",
  mystery: "/stories/mystery.jpg",
  adventure: "/stories/adventure.jpg",
  warm: "/stories/warm.jpg",
  calm: "/stories/calm.jpg",
};

const FRAME_STYLES: Record<
  MoodId,
  { border: string; caption: string; dot: string }
> = {
  horror: {
    border: "border-[#7f1d1d]/75 bg-[#050304] shadow-[0_0_40px_-14px_rgba(225,29,72,0.55)]",
    caption: "border-[#7f1d1d]/45 bg-black/70 text-[#fda4af]",
    dot: "#f43f5e",
  },
  mystery: {
    border: "border-[#43538c]/70 bg-[#070b16] shadow-[0_0_40px_-14px_rgba(99,102,241,0.45)]",
    caption: "border-[#43538c]/45 bg-[#090d1f]/85 text-[#fde68a]",
    dot: "#f59e0b",
  },
  adventure: {
    border: "border-[#267378]/65 bg-[#041418] shadow-[0_0_36px_-14px_rgba(20,184,166,0.4)]",
    caption: "border-[#267378]/45 bg-[#041418]/85 text-[#5eead4]",
    dot: "#facc15",
  },
  warm: {
    border: "border-[#d6bc9e] bg-[#f4e6d2]",
    caption: "border-[#d6bc9e] bg-[#f4e6d2]/90 text-[#78350f]",
    dot: "#b45309",
  },
  calm: {
    border: "border-[#cbd5e1] bg-[#e2e8f0]",
    caption: "border-[#cbd5e1] bg-white/85 text-[#334155]",
    dot: "#2563eb",
  },
};

export function GenreIcon({
  icon,
  className = "h-5 w-5",
}: {
  icon: "skull" | "lantern" | "compass" | "heart" | "book";
  className?: string;
}) {
  if (icon === "skull") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
        <path d="M12 3a7 7 0 0 0-7 7c0 2.5 1.3 4.7 3.2 6v2.5A1.5 1.5 0 0 0 9.7 20h4.6a1.5 1.5 0 0 0 1.5-1.5V16c1.9-1.3 3.2-3.5 3.2-6a7 7 0 0 0-7-7Z" />
        <circle cx="9.5" cy="11" r="1.2" fill="currentColor" stroke="none" />
        <circle cx="14.5" cy="11" r="1.2" fill="currentColor" stroke="none" />
        <path d="M10.5 15.5h3" strokeLinecap="round" />
      </svg>
    );
  }
  if (icon === "lantern") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
        <path d="M9 4h6M10 4v2h4V4M7 9l2-3h6l2 3v7l-2 3H9l-2-3V9Z" strokeLinejoin="round" />
        <path d="M12 10.5c1 1.4 1.5 2.1 1.5 2.8a1.5 1.5 0 1 1-3 0c0-.7.5-1.4 1.5-2.8Z" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (icon === "compass") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
        <circle cx="12" cy="12" r="9" />
        <polygon points="15.5,8.5 13.4,13.4 8.5,15.5 10.6,10.6" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (icon === "heart") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
        <path d="M12 20s-7-4.6-7-10a4.2 4.2 0 0 1 7-3.1A4.2 4.2 0 0 1 19 10c0 5.4-7 10-7 10Z" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v17H6.5A2.5 2.5 0 0 0 4 22V5.5Z" strokeLinejoin="round" />
      <path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H12v17h5.5A2.5 2.5 0 0 1 20 22V5.5Z" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Animated Nano Banana 3 story illustration shown beside every story.
 * Combines cinematic Ken Burns motion with mood-specific live atmospheric overlays
 * (flicker & knock rings for Horror, rain & mist for Mystery, aurora sparks for
 * Adventure, steam & sun haze for Warm, drifting clouds for Study).
 */
export function BookArtwork({
  mood,
  isPlaying,
}: {
  mood: MoodId;
  isPlaying: boolean;
}) {
  const caption = SCENE_CAPTIONS[mood];
  const imgSrc = NANO_BANANA_IMAGES[mood];
  const style = FRAME_STYLES[mood];

  return (
    <div className={`relative overflow-hidden rounded-xl border ${style.border}`}>
      <div className="relative aspect-[16/10] w-full overflow-hidden">
        <img
          src={imgSrc}
          alt={caption}
          className={`h-full w-full object-cover ${
            isPlaying ? "rb-kenburns-active" : "rb-kenburns"
          }`}
        />

        {mood === "horror" && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            {/* Subtle overhead fluorescent flicker */}
            <div className="rb-flicker absolute inset-0 bg-[radial-gradient(ellipse_at_54%_18%,rgba(187,247,208,0.16),transparent_48%)]" />
            {/* Pulsing crimson doorway mist */}
            <div className="rb-mist-slide absolute left-[24%] top-[28%] h-32 w-40 rounded-full bg-[radial-gradient(circle,rgba(225,29,72,0.34),transparent_70%)] blur-2xl" />
            {/* Knock shockwave rings radiating from the cracked closet door */}
            <span className="rb-knock-ring absolute left-[35%] top-[38%] h-12 w-12 rounded-full border border-[#f43f5e]/75" />
            <span
              className="rb-knock-ring absolute left-[35%] top-[38%] h-12 w-12 rounded-full border border-[#fda4af]/60"
              style={{ animationDelay: "0.32s" }}
            />
            {[
              { left: "18%", delay: "0.4s", dur: "6.5s" },
              { left: "40%", delay: "1.6s", dur: "5.8s" },
              { left: "68%", delay: "0.9s", dur: "7.2s" },
            ].map((e, i) => (
              <span
                key={i}
                className="rb-ember absolute bottom-0 h-1.5 w-1.5 rounded-full bg-[#fb7185] shadow-[0_0_10px_#e11d48]"
                style={{ left: e.left, animationDelay: e.delay, animationDuration: e.dur }}
              />
            ))}
          </div>
        )}

        {mood === "mystery" && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            {/* Warm breathing lantern glow */}
            <div className="rb-flicker absolute inset-0 bg-[radial-gradient(circle_at_55%_40%,rgba(253,230,138,0.22),transparent_48%)]" />
            {/* Rolling river mist */}
            <div className="rb-mist-slide absolute bottom-2 left-0 right-0 h-20 rounded-full bg-[radial-gradient(ellipse,rgba(199,210,254,0.24),transparent_70%)] blur-2xl" />
            {/* Falling October rain */}
            {[
              { left: "10%", delay: "0s" },
              { left: "24%", delay: "0.45s" },
              { left: "38%", delay: "0.9s" },
              { left: "54%", delay: "0.2s" },
              { left: "68%", delay: "0.7s" },
              { left: "84%", delay: "1.1s" },
            ].map((r, i) => (
              <span
                key={i}
                className="rb-svg-rain absolute top-0 h-8 w-[1.2px] rounded-full bg-indigo-100/45"
                style={{ left: r.left, animationDelay: r.delay, animationDuration: "1.45s" }}
              />
            ))}
          </div>
        )}

        {mood === "adventure" && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div className="rb-smoke absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[radial-gradient(circle,rgba(94,234,212,0.28),transparent_70%)] blur-2xl" />
            {[
              { left: "22%", delay: "0s", dur: "6s" },
              { left: "44%", delay: "1.4s", dur: "7s" },
              { left: "66%", delay: "2.3s", dur: "5.5s" },
              { left: "82%", delay: "0.7s", dur: "6.5s" },
            ].map((s, i) => (
              <span
                key={i}
                className="rb-ember absolute bottom-0 h-1.5 w-1.5 rounded-full bg-[#fef08a] shadow-[0_0_10px_#facc15]"
                style={{ left: s.left, animationDelay: s.delay, animationDuration: s.dur }}
              />
            ))}
          </div>
        )}

        {mood === "warm" && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div className="rb-flicker absolute inset-0 bg-[radial-gradient(circle_at_70%_25%,rgba(253,230,138,0.22),transparent_55%)]" />
            <div className="rb-mist-slide absolute left-[18%] top-[24%] h-20 w-28 rounded-full bg-white/20 blur-xl" />
            {[
              { left: "12%", delay: "0s" },
              { left: "26%", delay: "0.6s" },
              { left: "58%", delay: "1.1s" },
              { left: "78%", delay: "0.3s" },
            ].map((r, i) => (
              <span
                key={i}
                className="rb-svg-rain absolute top-0 h-6 w-[1.5px] rounded-full bg-white/40"
                style={{ left: r.left, animationDelay: r.delay, animationDuration: "1.9s" }}
              />
            ))}
          </div>
        )}

        {mood === "calm" && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div className="rb-cloud-drift absolute -left-8 top-2 h-16 w-48 rounded-full bg-white/22 blur-xl" />
            <div
              className="rb-cloud-drift absolute right-0 top-6 h-14 w-44 rounded-full bg-white/18 blur-xl"
              style={{ animationDelay: "3s" }}
            />
            <div className="rb-flicker absolute inset-0 bg-[linear-gradient(125deg,rgba(255,255,255,0.12)_0%,transparent_45%,rgba(59,130,246,0.08)_100%)]" />
          </div>
        )}
      </div>

      <div className={`flex items-center gap-2 border-t px-3 py-1.5 text-[11px] ${style.caption}`}>
        <span
          className={`h-1.5 w-1.5 rounded-full ${isPlaying ? "animate-ping" : "animate-pulse"}`}
          style={{ backgroundColor: style.dot }}
        />
        <span className="truncate">{caption}</span>
      </div>
    </div>
  );
}
