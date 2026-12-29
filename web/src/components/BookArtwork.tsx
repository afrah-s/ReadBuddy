"use client";

import type { MoodId } from "@/lib/moods";

const SCENE_CAPTIONS: Record<MoodId, string> = {
  horror: "2:14 a.m. · The closet knocks while the phone buzzes",
  mystery: "October rain · A solitary lantern sways over cobblestones",
  adventure: "Hillside breeze · The compass locks onto the mist ridge",
  warm: "Monsoon afternoon · Steaming tea beside a worn notebook",
  calm: "Mountain snowmelt · Rivers carve meanders and fertile plains",
};

// Nano Banana 3 artwork already generated & bundled in /public/stories/.
// horror & mystery stay on living SVG scenes until Nano Banana 3 capacity returns.
const NANO_BANANA_IMAGES: Partial<Record<MoodId, string>> = {
  adventure: "/stories/adventure.jpg",
  warm: "/stories/warm.jpg",
  calm: "/stories/calm.jpg",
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
 * Living cinematic story visual next to every story.
 * Uses Nano Banana 3 painterly illustrations with Ken Burns motion + atmospheric
 * overlays where generated, and animated SVG scenes for horror/mystery until
 * Nano Banana 3 capacity returns.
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

  if (imgSrc) {
    const borderCls =
      mood === "adventure"
        ? "border-[#267378]/65 bg-[#041418]"
        : mood === "warm"
          ? "border-[#d6bc9e] bg-[#f4e6d2]"
          : "border-[#cbd5e1] bg-[#e2e8f0]";
    const captionCls =
      mood === "adventure"
        ? "border-[#267378]/45 bg-[#041418]/85 text-[#5eead4]"
        : mood === "warm"
          ? "border-[#d6bc9e] bg-[#f4e6d2]/90 text-[#78350f]"
          : "border-[#cbd5e1] bg-white/85 text-[#334155]";
    const dotColor =
      mood === "adventure"
        ? "#facc15"
        : mood === "warm"
          ? "#b45309"
          : "#2563eb";

    return (
      <div className={`relative overflow-hidden rounded-xl border shadow-xl ${borderCls}`}>
        <div className="relative aspect-[16/10] w-full overflow-hidden">
          <img
            src={imgSrc}
            alt={caption}
            className={`h-full w-full object-cover ${
              isPlaying ? "rb-kenburns-active" : "rb-kenburns"
            }`}
          />

          {/* Live atmospheric motion overlays matching each story */}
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

        <div className={`flex items-center gap-2 border-t px-3 py-1.5 text-[11px] ${captionCls}`}>
          <span
            className={`h-1.5 w-1.5 rounded-full ${isPlaying ? "animate-ping" : "animate-pulse"}`}
            style={{ backgroundColor: dotColor }}
          />
          <span className="truncate">{caption}</span>
        </div>
      </div>
    );
  }

  if (mood === "horror") {
    return (
      <div className="relative overflow-hidden rounded-xl border border-[#7f1d1d]/70 bg-[#050304] shadow-[inset_0_0_40px_rgba(190,18,60,0.45)]">
        <svg viewBox="0 0 360 220" className="h-48 w-full object-cover sm:h-56" aria-label={caption}>
          <defs>
            <radialGradient id="h-vortex" cx="48%" cy="46%" r="58%">
              <stop offset="0%" stopColor="#141e1a" />
              <stop offset="55%" stopColor="#26080f" />
              <stop offset="100%" stopColor="#050304" />
            </radialGradient>
            <radialGradient id="h-lamp" cx="50%" cy="18%" r="42%">
              <stop offset="0%" stopColor="#bbf7d0" stopOpacity="0.52" />
              <stop offset="100%" stopColor="#064e3b" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="360" height="220" fill="url(#h-vortex)" />
          <polygon points="0,0 116,56 116,174 0,220" fill="#0d0a0c" />
          <polygon points="360,0 244,56 244,174 360,220" fill="#0d0a0c" />
          <polygon points="0,0 360,0 244,56 116,56" fill="#090709" />
          <polygon points="0,220 116,174 244,174 360,220" fill="#120b0d" />
          <rect x="116" y="56" width="128" height="118" fill="#0b1210" />
          <ellipse cx="174" cy="70" rx="64" ry="44" fill="url(#h-lamp)" className="rb-flicker" />
          <rect x="158" y="50" width="32" height="4" rx="2" fill="#d1fae5" className="rb-flicker" />

          <g className="rb-door-knock">
            <rect x="136" y="84" width="66" height="90" rx="2" fill="#070506" stroke="#7f1d1d" strokeWidth="1.8" />
            <line x1="169" y1="84" x2="169" y2="174" stroke="#991b1b" strokeOpacity="0.55" />
            <circle cx="163" cy="134" r="2.2" fill="#fb7185" opacity="0.7" />
            <circle cx="175" cy="134" r="2.2" fill="#fb7185" opacity="0.7" />
            <g className={isPlaying ? "rb-eyes-active" : "rb-eyes"}>
              <ellipse cx="159" cy="112" rx="4.5" ry="1.9" fill="#fb7185" />
              <ellipse cx="179" cy="112" rx="4.5" ry="1.9" fill="#fb7185" />
              <ellipse cx="159" cy="112" rx="10" ry="4.5" fill="#e11d48" opacity="0.3" />
              <ellipse cx="179" cy="112" rx="10" ry="4.5" fill="#e11d48" opacity="0.3" />
            </g>
          </g>

          <circle cx="169" cy="128" r="22" fill="none" stroke="#f43f5e" strokeWidth="1.8" className="rb-knock-ring" />
          <circle cx="169" cy="128" r="22" fill="none" stroke="#fda4af" strokeWidth="1.2" className="rb-knock-ring" style={{ animationDelay: "0.28s" }} />
          <text x="169" y="196" textAnchor="middle" fill="#fda4af" fontSize="11" fontStyle="italic" className="rb-flicker">
            knock… knock… knock…
          </text>

          <g className="rb-phone-buzz">
            <rect x="262" y="96" width="58" height="90" rx="9" fill="#17111a" stroke="#f43f5e" strokeWidth="1.6" />
            <rect x="268" y="106" width="46" height="66" rx="4" fill="#23121c" />
            <text x="291" y="124" textAnchor="middle" fill="#fde68a" fontSize="10" fontWeight="700">2:14</text>
            <rect x="272" y="132" width="38" height="22" rx="3" fill="#4c0519" stroke="#fb7185" strokeWidth="0.6" />
            <line x1="276" y1="140" x2="304" y2="140" stroke="#fda4af" strokeWidth="1.6" strokeLinecap="round" />
            <line x1="276" y1="146" x2="296" y2="146" stroke="#fda4af" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
          </g>

          <ellipse cx="64" cy="176" rx="76" ry="30" fill="#9f1239" opacity="0.22" className="rb-mist-slide" />
          <ellipse cx="290" cy="186" rx="84" ry="26" fill="#be123c" opacity="0.18" className="rb-mist-slide" style={{ animationDelay: "1.8s" }} />
        </svg>

        <div className="flex items-center gap-2 border-t border-[#7f1d1d]/40 bg-black/55 px-3 py-1.5 text-[11px] text-[#fda4af]">
          <span className={`h-1.5 w-1.5 rounded-full bg-[#f43f5e] ${isPlaying ? "animate-ping" : "animate-pulse"}`} />
          <span className="truncate">{caption}</span>
        </div>
      </div>
    );
  }

  // mystery animated SVG
  const rainDrops = [42, 84, 126, 174, 218, 258, 298, 330];
  return (
    <div className="relative overflow-hidden rounded-xl border border-[#43538c]/65 bg-[#070b16] shadow-[inset_0_0_40px_rgba(67,56,202,0.35)]">
      <svg viewBox="0 0 360 220" className="h-48 w-full object-cover sm:h-56" aria-label={caption}>
        <defs>
          <radialGradient id="m-glow" cx="56%" cy="44%" r="44%">
            <stop offset="0%" stopColor="#fde68a" stopOpacity="0.68" />
            <stop offset="45%" stopColor="#f59e0b" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="360" height="220" fill="#0b1021" />
        <circle cx="204" cy="96" r="112" fill="url(#m-glow)" className="rb-flicker" />

        {rainDrops.map((x, idx) => (
          <line
            key={x}
            x1={x}
            y1="0"
            x2={x - 10}
            y2="24"
            stroke="#c7d2fe"
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.45"
            className="rb-svg-rain"
            style={{ animationDelay: `${idx * 0.23}s`, animationDuration: `${1.4 + (idx % 3) * 0.25}s` }}
          />
        ))}

        <path d="M0 90 L76 74 L76 178 L0 192 Z" fill="#0e1528" />
        <path d="M0 92 L88 106 L82 118 L0 106 Z" fill="#1e2948" />
        <path d="M0 182 Q180 154 360 188 L360 220 L0 220 Z" fill="#11182c" />
        <path d="M36 202 Q180 176 324 206" stroke="#475569" strokeOpacity="0.45" fill="none" strokeWidth="1.5" />
        <ellipse cx="132" cy="196" rx="18" ry="4" fill="none" stroke="#93c5fd" strokeWidth="1" className="rb-ripple" />
        <ellipse cx="268" cy="200" rx="16" ry="3.5" fill="none" stroke="#fcd34d" strokeWidth="1" className="rb-ripple" style={{ animationDelay: "1.1s" }} />

        <rect x="200" y="66" width="6" height="122" fill="#1e293b" />
        <line x1="200" y1="68" x2="178" y2="68" stroke="#334155" strokeWidth="4" strokeLinecap="round" />

        <g className="rb-sway">
          <path d="M164 74 L194 74 L189 106 L169 106 Z" fill="#fef3c7" stroke="#b45309" strokeWidth="2" />
          <path d="M160 74 L179 58 L198 74 Z" fill="#1e293b" />
          <path d="M179 81 C184 89 185 95 179 100 C173 95 174 89 179 81 Z" fill="#f59e0b" className="rb-flame" />
        </g>

        <g className="rb-sway" style={{ animationDelay: "0.7s" }}>
          <line x1="200" y1="120" x2="180" y2="128" stroke="#94a3b8" strokeWidth="1.2" />
          <rect x="158" y="128" width="24" height="13" rx="2" fill="#d6b485" />
          <line x1="162" y1="133" x2="178" y2="133" stroke="#78350f" strokeWidth="1" opacity="0.7" />
          <line x1="162" y1="137" x2="174" y2="137" stroke="#78350f" strokeWidth="1" opacity="0.6" />
        </g>

        <ellipse cx="180" cy="176" rx="135" ry="22" fill="#6366f1" opacity="0.16" className="rb-mist-slide" />
      </svg>

      <div className="flex items-center gap-2 border-t border-[#43538c]/45 bg-[#090d1f]/80 px-3 py-1.5 text-[11px] text-[#fde68a]">
        <span className={`h-1.5 w-1.5 rounded-full bg-[#f59e0b] ${isPlaying ? "animate-ping" : "animate-pulse"}`} />
        <span className="truncate">{caption}</span>
      </div>
    </div>
  );
}
