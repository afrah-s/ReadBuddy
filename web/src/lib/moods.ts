export type MoodId = "horror" | "mystery" | "adventure" | "warm" | "calm";

export interface SampleBook {
  title: string;
  subtitle: string;
  author: string;
  text: string;
  kineticLine: string;
  climaxLine: string;
}

export interface MoodConfig {
  id: MoodId;
  label: string;
  shortLabel: string;
  tagline: string;
  soundLabel: string;
  cueButtonLabel: string;
  isDark: boolean;
  icon: "skull" | "lantern" | "compass" | "heart" | "book";
  accentHex: string;
  glowHex: string;
  /** CSS classes for page shell & cards */
  shellClass: string;
  cardClass: string;
  subtleCardClass: string;
  bookPageClass: string;
  headingClass: string;
  bodyTextClass: string;
  mutedTextClass: string;
  borderClass: string;
  buttonPrimaryClass: string;
  buttonSecondaryClass: string;
  badgeClass: string;
  voiceLabel: string;
  kineticWords: string[];
  keywords: string[];
  sample: SampleBook;
}

export const MOOD_ORDER: MoodId[] = [
  "horror",
  "mystery",
  "adventure",
  "warm",
  "calm",
];

export const MOODS: Record<MoodId, MoodConfig> = {
  horror: {
    id: "horror",
    label: "Horror & Eerie",
    shortLabel: "Horror",
    tagline: "Crimson mist, hollow echoes & suspenseful narration",
    soundLabel: "Eerie drone & wind",
    cueButtonLabel: "Play knocks",
    isDark: true,
    icon: "skull",
    accentHex: "#e11d48",
    glowHex: "#9f1239",
    shellClass: "bg-[#070507] text-[#f5ecea]",
    cardClass:
      "bg-[#120b0e]/90 border-[#5c1d2b]/60 text-[#f5ecea] shadow-[0_24px_80px_-20px_rgba(159,18,57,0.45)]",
    subtleCardClass: "bg-[#1a1014]/85 border-[#4d1824]/50 text-[#e8d9d6]",
    bookPageClass:
      "bg-gradient-to-br from-[#140d10] via-[#0e090b] to-[#1a0b10] border-[#6b2131]/65 text-[#efe4e2]",
    headingClass: "text-[#f43f5e]",
    bodyTextClass: "text-[#ede3e1]",
    mutedTextClass: "text-[#b89fa4]",
    borderClass: "border-[#5c1d2b]/55",
    buttonPrimaryClass:
      "bg-[#be123c] hover:bg-[#e11d48] text-white shadow-[0_0_24px_rgba(225,29,72,0.35)]",
    buttonSecondaryClass:
      "bg-[#1c1014] hover:bg-[#2a151c] border-[#6b2131]/70 text-[#f5d0d7]",
    badgeClass: "bg-[#4c0519]/90 text-[#fda4af] border border-[#9f1239]/60",
    voiceLabel: "Slow dramatic whisper-cadence",
    kineticWords: ["Knock.", "Knock.", "Knock."],
    keywords: [
      "blood",
      "shadow",
      "scream",
      "ghost",
      "haunted",
      "closet",
      "hallway",
      "dark",
      "darkness",
      "knock",
      "whisper",
      "flickered",
      "monster",
      "grave",
      "nightmare",
      "terror",
      "horror",
      "dead",
      "corridor",
      "chill",
    ],
    sample: {
      title: "The Fourth Knock",
      subtitle: "A Short Horror Story",
      author: "ReadBuddy Originals",
      kineticLine: "Knock. Knock. Knock.",
      climaxLine: "It came from inside the bedroom closet behind her.",
      text: `## The Fourth Knock

Every night at 2:14 a.m., someone knocked three times on the door of Apartment 4B. The hallway was always empty when Meera checked, and the old ceiling bulb buzzed softly over the faded green carpet.

At first, she blamed the winter wind rattling the wooden frame. Then one Tuesday, the hallway lights went completely black. In the sudden stillness, she heard the slow, heavy sound again: knock, knock, knock.

Her phone lit up in her trembling hand. It was a message from an unknown number: "Why won't you open the door? I am right outside."

Before she could step back, the fourth knock came. It did not come from the hallway. It came from inside the bedroom closet right behind her.`,
    },
  },
  mystery: {
    id: "mystery",
    label: "Mystery & Suspense",
    shortLabel: "Mystery",
    tagline: "Lantern glow, midnight rain & ticking curiosity",
    soundLabel: "Midnight rain & pulse",
    cueButtonLabel: "Play suspense cue",
    isDark: true,
    icon: "lantern",
    accentHex: "#f59e0b",
    glowHex: "#4338ca",
    shellClass: "bg-[#090d1a] text-[#eef2ff]",
    cardClass:
      "bg-[#11182c]/90 border-[#33417a]/55 text-[#eef2ff] shadow-[0_24px_80px_-20px_rgba(67,56,202,0.45)]",
    subtleCardClass: "bg-[#17213a]/85 border-[#2d3b6b]/55 text-[#dbe4ff]",
    bookPageClass:
      "bg-gradient-to-br from-[#121a2e] via-[#0e1526] to-[#171d33] border-[#43538c]/60 text-[#e8eeff]",
    headingClass: "text-[#fbbf24]",
    bodyTextClass: "text-[#e5ecff]",
    mutedTextClass: "text-[#9fb0d8]",
    borderClass: "border-[#33417a]/55",
    buttonPrimaryClass:
      "bg-[#d97706] hover:bg-[#f59e0b] text-[#090d1a] shadow-[0_0_22px_rgba(245,158,11,0.3)]",
    buttonSecondaryClass:
      "bg-[#16203a] hover:bg-[#1f2c4f] border-[#43538c]/70 text-[#fde68a]",
    badgeClass: "bg-[#1e293b]/90 text-[#fde68a] border border-[#d97706]/50",
    voiceLabel: "Measured suspenseful storyteller",
    kineticWords: ["Clue.", "Silence.", "Truth."],
    keywords: [
      "mystery",
      "lantern",
      "clue",
      "detective",
      "secret",
      "locked",
      "cobblestones",
      "mist",
      "rain",
      "key",
      "disappeared",
      "letter",
      "note",
      "tag",
      "footprints",
      "midnight",
      "alley",
      "fog",
      "strange",
    ],
    sample: {
      title: "The Lantern on Alder Street",
      subtitle: "A Rainy Evening Mystery",
      author: "Eleanor Vance",
      kineticLine: "Clue. Silence. Truth.",
      climaxLine: "For whoever is walking home a little later than they meant to.",
      text: `## The Lantern on Alder Street

At the very bend of Alder Street, where the cobblestones tilted toward the river, stood a brass lantern that no longer belonged to the city. Every other lamp along the lane had long been fitted with crisp electric bulbs, yet this solitary lantern still burned with a soft, honey-colored flame.

Clara noticed it on a Tuesday in late October. Rain had turned the awnings into dark sails, and her umbrella trembled against the wind. She paused beneath the eaves of a shuttered bakery just to catch her breath, and there it was—glowing quietly through the mist like a dropped star.

Attached to the iron post was a small wooden tag, damp at the corners. In neat, sloping ink it read: "For whoever is walking home a little later than they meant to."`,
    },
  },
  adventure: {
    id: "adventure",
    label: "Adventure & Fantasy",
    shortLabel: "Adventure",
    tagline: "Starlight gold, soaring chords & drifting embers",
    soundLabel: "Starlit wind & shimmer",
    cueButtonLabel: "Play wonder chime",
    isDark: true,
    icon: "compass",
    accentHex: "#2dd4bf",
    glowHex: "#0f766e",
    shellClass: "bg-[#061417] text-[#ecfdf5]",
    cardClass:
      "bg-[#0b2025]/90 border-[#1e5c63]/55 text-[#ecfdf5] shadow-[0_24px_80px_-20px_rgba(20,184,166,0.35)]",
    subtleCardClass: "bg-[#102b31]/85 border-[#1e5c63]/50 text-[#d1fae5]",
    bookPageClass:
      "bg-gradient-to-br from-[#0d2429] via-[#091b1f] to-[#13292d] border-[#267378]/60 text-[#e8fbf6]",
    headingClass: "text-[#facc15]",
    bodyTextClass: "text-[#e6faf4]",
    mutedTextClass: "text-[#92c7c1]",
    borderClass: "border-[#1e5c63]/55",
    buttonPrimaryClass:
      "bg-[#0d9488] hover:bg-[#14b8a6] text-white shadow-[0_0_22px_rgba(45,212,191,0.3)]",
    buttonSecondaryClass:
      "bg-[#0e2a30] hover:bg-[#143941] border-[#267378]/70 text-[#fde047]",
    badgeClass: "bg-[#0f2f35]/90 text-[#5eead4] border border-[#14b8a6]/50",
    voiceLabel: "Bright, lively narrator pace",
    kineticWords: ["Beyond.", "Rise.", "Discover."],
    keywords: [
      "map",
      "compass",
      "voyage",
      "dragon",
      "island",
      "treasure",
      "sword",
      "portal",
      "kingdom",
      "forest",
      "journey",
      "ship",
      "star",
      "magic",
      "mountain",
      "quest",
      "sky",
      "wizard",
      "horizon",
    ],
    sample: {
      title: "The Brass Compass",
      subtitle: "Chapter I · The Cloud Gate",
      author: "ReadBuddy Originals",
      kineticLine: "Beyond. Rise. Discover.",
      climaxLine: "The needle spun once and locked straight onto the silver ridge.",
      text: `## The Brass Compass

When Aarav opened his grandfather's sea chest, he expected rusted coins or faded maps. Instead, wrapped in blue silk, lay a heavy brass compass with no north or south—only four painted symbols: a wave, a flame, a wing, and a seed.

The moment he carried it outside into the hillside breeze, the needle lifted slightly from the glass. It ignored the valley road and pointed straight up toward the mist-covered ridge where no trail appeared on any modern map.

A single sentence was scratched onto the brass rim: "Follow the wind when the ordinary road ends."`,
    },
  },
  warm: {
    id: "warm",
    label: "Emotional & Warm",
    shortLabel: "Warm",
    tagline: "Sepia paper, candlelight glow & tender chords",
    soundLabel: "Warm hearth chords",
    cueButtonLabel: "Play gentle chord",
    isDark: false,
    icon: "heart",
    accentHex: "#b45309",
    glowHex: "#f59e0b",
    shellClass: "bg-[#f8efe3] text-[#2d1e15]",
    cardClass:
      "bg-[#fff9f1]/95 border-[#dcc6ad] text-[#2d1e15] shadow-[0_20px_60px_-24px_rgba(146,64,14,0.22)]",
    subtleCardClass: "bg-[#f6ebdd]/90 border-[#dfd0bd] text-[#3f2c1f]",
    bookPageClass:
      "bg-gradient-to-br from-[#fffaf2] via-[#fbf2e4] to-[#f4e6d2] border-[#d6bc9e] text-[#2d1e15]",
    headingClass: "text-[#9a3412]",
    bodyTextClass: "text-[#352318]",
    mutedTextClass: "text-[#7a5d48]",
    borderClass: "border-[#dcc6ad]",
    buttonPrimaryClass:
      "bg-[#b45309] hover:bg-[#92400e] text-[#fffaf2] shadow-sm",
    buttonSecondaryClass:
      "bg-[#fffaf2] hover:bg-[#f5e9da] border-[#d6bc9e] text-[#78350f]",
    badgeClass: "bg-[#fef3c7] text-[#92400e] border border-[#f59e0b]/40",
    voiceLabel: "Gentle, heartfelt storyteller",
    kineticWords: ["Listen.", "Breathe.", "Remember."],
    keywords: [
      "home",
      "mother",
      "father",
      "grandmother",
      "memory",
      "love",
      "smile",
      "letter",
      "tea",
      "garden",
      "warm",
      "promise",
      "kindness",
      "heart",
      "childhood",
      "friend",
      "sunlight",
    ],
    sample: {
      title: "Two Cups of Cardamom Tea",
      subtitle: "A Quiet Evening Tale",
      author: "ReadBuddy Originals",
      kineticLine: "Listen. Breathe. Remember.",
      climaxLine: "Every story we keep warm becomes a place we can return to.",
      text: `## Two Cups of Cardamom Tea

Every monsoon afternoon, Grandmother placed two brass tumblers on the windowsill before the kettle even whistled. One was for herself, and the other waited beside a worn notebook whose corners curled from decades of steam.

When Ananya asked why she never poured just one cup, Grandmother smiled gently and tapped the notebook. "Stories like company," she said. "Whenever I read aloud to the rain, I feel like everyone I loved is sitting right across from me."

That evening, Ananya quietly pulled up a wooden stool and read the first page back to her.`,
    },
  },
  calm: {
    id: "calm",
    label: "Study & Calm",
    shortLabel: "Study",
    tagline: "Crisp book paper for textbooks, essays & focus",
    soundLabel: "Soft focus tone",
    cueButtonLabel: "Play soft tone",
    isDark: false,
    icon: "book",
    accentHex: "#4f46e5",
    glowHex: "#6366f1",
    shellClass: "bg-[#f3f5f9] text-[#0f172a]",
    cardClass:
      "bg-white/95 border-[#dbe2ee] text-[#0f172a] shadow-[0_20px_50px_-25px_rgba(15,23,42,0.16)]",
    subtleCardClass: "bg-[#f8fafc] border-[#e2e8f0] text-[#1e293b]",
    bookPageClass:
      "bg-gradient-to-br from-[#ffffff] via-[#fcfdff] to-[#f3f6fb] border-[#d5deed] text-[#0f172a]",
    headingClass: "text-[#3730a3]",
    bodyTextClass: "text-[#1e293b]",
    mutedTextClass: "text-[#64748b]",
    borderClass: "border-[#dbe2ee]",
    buttonPrimaryClass: "bg-[#4f46e5] hover:bg-[#4338ca] text-white shadow-sm",
    buttonSecondaryClass:
      "bg-white hover:bg-[#f8fafc] border-[#cbd5e1] text-[#334155]",
    badgeClass: "bg-[#eef2ff] text-[#3730a3] border border-[#c7d2fe]",
    voiceLabel: "Clear, steady study narration",
    kineticWords: ["Focus.", "Read.", "Recall."],
    keywords: [],
    sample: {
      title: "How Rivers Shape Valleys",
      subtitle: "Earth Science · Page 42",
      author: "ReadBuddy Study Reader",
      kineticLine: "Focus. Read. Recall.",
      climaxLine: "Over thousands of years, flowing water slowly carves solid rock into deep valleys.",
      text: `## How Rivers Shape Valleys

High in the mountains, a river begins as a thin stream fed by melting snow and rainfall. Moving quickly down steep slopes, the water carries pebbles and sand that scrape against the rocky riverbed like gentle sandpaper.

As the river reaches flatter land, it slows down and curves into wide bends called meanders. Here, it drops much of the fine soil it carried downstream, creating fertile plains ideal for farming.

Over thousands of years, flowing water slowly carves solid rock into deep valleys, reminding us that steady persistence can reshape an entire landscape.`,
    },
  },
};

/**
 * Lightweight zero-cost local mood suggestion based on extracted page text.
 * Never auto-overrides the user's selected genre—surfaces only as an optional chip.
 */
export function detectSuggestedMood(text: string): MoodId | null {
  const lower = text.toLowerCase();
  if (!lower.trim()) return null;

  let bestMood: MoodId | null = null;
  let bestScore = 0;

  for (const moodId of ["horror", "mystery", "adventure", "warm"] as MoodId[]) {
    const score = MOODS[moodId].keywords.reduce((count, kw) => {
      const regex = new RegExp(`\\b${kw}\\b`, "i");
      return count + (regex.test(lower) ? 1 : 0);
    }, 0);
    if (score >= 2 && score > bestScore) {
      bestScore = score;
      bestMood = moodId;
    }
  }

  return bestMood;
}
