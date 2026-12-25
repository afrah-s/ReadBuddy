"use client";

import type { MoodId } from "@/lib/moods";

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
 * Inline atmospheric illustration matching the active book genre.
 * Shown beside the story text like an illustrated book spread.
 */
export function BookArtwork({
  mood,
  isPlaying,
}: {
  mood: MoodId;
  isPlaying: boolean;
}) {
  if (mood === "horror") {
    return (
      <div className="relative overflow-hidden rounded-xl border border-[#7f1d1d]/70 bg-[#050304] shadow-[inset_0_0_40px_rgba(190,18,60,0.45)]">
        <svg viewBox="0 0 360 220" className="h-44 w-full object-cover sm:h-52">
          <defs>
            <radialGradient id="h-vortex" cx="50%" cy="46%" r="55%">
              <stop offset="0%" stopColor="#141e1a" />
              <stop offset="55%" stopColor="#26080f" />
              <stop offset="100%" stopColor="#050304" />
            </radialGradient>
            <radialGradient id="h-lamp" cx="50%" cy="18%" r="40%">
              <stop offset="0%" stopColor="#bbf7d0" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#064e3b" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="360" height="220" fill="url(#h-vortex)" />
          {/* Dark hallway perspective */}
          <polygon points="0,0 132,58 132,172 0,220" fill="#0d0a0c" />
          <polygon points="360,0 228,58 228,172 360,220" fill="#0d0a0c" />
          <polygon points="0,0 360,0 228,58 132,58" fill="#090709" />
          <polygon points="0,220 132,172 228,172 360,220" fill="#120b0d" />
          {/* Flickering ceiling bulb */}
          <rect x="132" y="58" width="96" height="114" fill="#0b1210" />
          <ellipse cx="180" cy="70" rx="58" ry="42" fill="url(#h-lamp)" className="rb-flicker" />
          <rect x="166" y="52" width="28" height="4" rx="2" fill="#d1fae5" className="rb-flicker" />
          {/* Closet door crack */}
          <rect x="150" y="88" width="60" height="84" fill="#070506" stroke="#450a0a" strokeWidth="1.5" />
          <line x1="180" y1="88" x2="180" y2="172" stroke="#7f1d1d" strokeOpacity="0.4" />
          {/* Shadowy glowing eyes */}
          <g className={isPlaying ? "rb-eyes-active" : "rb-eyes"}>
            <ellipse cx="171" cy="116" rx="4.2" ry="1.8" fill="#fb7185" />
            <ellipse cx="189" cy="116" rx="4.2" ry="1.8" fill="#fb7185" />
            <ellipse cx="171" cy="116" rx="9" ry="4" fill="#e11d48" opacity="0.28" />
            <ellipse cx="189" cy="116" rx="9" ry="4" fill="#e11d48" opacity="0.28" />
          </g>
          {/* Red smoke rim */}
          <circle cx="80" cy="180" r="85" fill="#9f1239" opacity="0.16" />
          <circle cx="290" cy="160" r="95" fill="#be123c" opacity="0.14" />
        </svg>
      </div>
    );
  }

  if (mood === "mystery") {
    return (
      <div className="relative overflow-hidden rounded-xl border border-[#43538c]/65 bg-[#070b16] shadow-[inset_0_0_40px_rgba(67,56,202,0.35)]">
        <svg viewBox="0 0 360 220" className="h-44 w-full object-cover sm:h-52">
          <defs>
            <radialGradient id="m-glow" cx="56%" cy="45%" r="42%">
              <stop offset="0%" stopColor="#fde68a" stopOpacity="0.65" />
              <stop offset="45%" stopColor="#f59e0b" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="360" height="220" fill="#0b1021" />
          <circle cx="204" cy="96" r="105" fill="url(#m-glow)" className="rb-flicker" />
          {/* Cobblestone arc */}
          <path d="M0 185 Q180 155 360 190 L360 220 L0 220 Z" fill="#11182c" />
          <path d="M40 202 Q180 176 320 206" stroke="#33417a" strokeOpacity="0.45" fill="none" strokeWidth="1.5" />
          {/* Iron lamppost */}
          <rect x="200" y="72" width="6" height="118" fill="#1e293b" />
          <path d="M188 76 L218 76 L213 108 L193 108 Z" fill="#fef3c7" stroke="#b45309" strokeWidth="2" />
          <path d="M184 76 L203 60 L222 76 Z" fill="#1e293b" />
          {/* Wooden tag */}
          <rect x="172" y="130" width="22" height="13" rx="2" fill="#d6b485" transform="rotate(-12 183 136)" />
          <line x1="186" y1="128" x2="200" y2="122" stroke="#94a3b8" strokeWidth="1" />
        </svg>
      </div>
    );
  }

  if (mood === "adventure") {
    return (
      <div className="relative overflow-hidden rounded-xl border border-[#267378]/65 bg-[#051317]">
        <svg viewBox="0 0 360 220" className="h-44 w-full object-cover sm:h-52">
          <defs>
            <radialGradient id="a-glow" cx="50%" cy="38%" r="48%">
              <stop offset="0%" stopColor="#fde047" stopOpacity="0.45" />
              <stop offset="55%" stopColor="#14b8a6" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#051317" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="360" height="220" fill="#06191e" />
          <circle cx="180" cy="88" r="120" fill="url(#a-glow)" />
          {/* Mountains */}
          <polygon points="0,205 90,112 175,205" fill="#0d2f36" />
          <polygon points="120,205 220,90 325,205" fill="#0a252b" />
          <polygon points="240,205 315,126 360,180 360,205" fill="#0f363e" />
          {/* Brass compass ring */}
          <circle cx="180" cy="96" r="42" fill="#082026" stroke="#facc15" strokeWidth="2" opacity="0.92" />
          <circle cx="180" cy="96" r="34" fill="none" stroke="#5eead4" strokeWidth="0.9" strokeDasharray="3 4" />
          <polygon points="180,62 188,96 180,104 172,96" fill="#facc15" />
          <polygon points="180,130 188,96 180,88 172,96" fill="#5eead4" opacity="0.8" />
        </svg>
      </div>
    );
  }

  if (mood === "warm") {
    return (
      <div className="relative overflow-hidden rounded-xl border border-[#d6bc9e] bg-[#f7ead9]">
        <svg viewBox="0 0 360 220" className="h-44 w-full object-cover sm:h-52">
          <defs>
            <radialGradient id="w-sun" cx="68%" cy="32%" r="55%">
              <stop offset="0%" stopColor="#fde68a" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#f7ead9" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="360" height="220" fill="#f5e7d3" />
          <circle cx="245" cy="70" r="130" fill="url(#w-sun)" />
          <rect x="0" y="158" width="360" height="62" fill="#e6cfaf" />
          {/* Two warm cups */}
          <rect x="115" y="124" width="36" height="44" rx="6" fill="#b45309" />
          <rect x="168" y="128" width="34" height="40" rx="6" fill="#d97706" />
          {/* Rising steam */}
          <path d="M128 118 Q122 104 132 92" stroke="#92400e" strokeOpacity="0.35" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M140 118 Q146 102 136 86" stroke="#92400e" strokeOpacity="0.28" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          <path d="M185 120 Q179 106 189 94" stroke="#92400e" strokeOpacity="0.32" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          {/* Open notebook */}
          <rect x="224" y="142" width="84" height="32" rx="4" fill="#fffaf2" stroke="#c7a982" strokeWidth="1.5" />
          <line x1="266" y1="142" x2="266" y2="174" stroke="#c7a982" strokeWidth="1.2" />
        </svg>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-xl border border-[#dbe2ee] bg-[#eef2ff]">
      <svg viewBox="0 0 360 220" className="h-44 w-full object-cover sm:h-52">
        <defs>
          <radialGradient id="c-light" cx="50%" cy="35%" r="55%">
            <stop offset="0%" stopColor="#c7d2fe" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#f8fafc" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="360" height="220" fill="#f1f5f9" />
        <circle cx="180" cy="80" r="135" fill="url(#c-light)" />
        <path d="M62 162 L180 144 L298 162 L298 176 L180 160 L62 176 Z" fill="#cbd5e1" />
        <path d="M68 156 L180 138 L180 78 L68 96 Z" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.4" />
        <path d="M292 156 L180 138 L180 78 L292 96 Z" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.4" />
        <line x1="86" y1="110" x2="162" y2="98" stroke="#cbd5e1" strokeWidth="3" strokeLinecap="round" />
        <line x1="86" y1="124" x2="162" y2="112" stroke="#cbd5e1" strokeWidth="3" strokeLinecap="round" />
        <line x1="198" y1="98" x2="274" y2="110" stroke="#c7d2fe" strokeWidth="3" strokeLinecap="round" />
        <line x1="198" y1="112" x2="262" y2="122" stroke="#cbd5e1" strokeWidth="3" strokeLinecap="round" />
      </svg>
    </div>
  );
}
