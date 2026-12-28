import type { MoodId } from "./moods";

export type ReadingLanguage = "kn" | "hi" | "en";

export interface ReadingSession {
  id: string;
  title: string;
  subtitle: string;
  text: string;
  mood: MoodId;
  language: ReadingLanguage;
  isSample: boolean;
  openedAt: string; // ISO timestamp
  lastQuizScore?: number;
  lastQuizTotal?: number;
  quizAttempts?: number;
  hasExplained?: boolean;
  hasRecalled?: boolean;
}

export interface DashboardStats {
  pagesRead: number;
  quizCorrectTotal: number;
  quizQuestionsTotal: number;
  quizAccuracy: number | null;
  streakDays: number;
  topMood: MoodId | null;
}

const STORAGE_KEY = "readbuddy_history_v1";
const MAX_SESSIONS = 20;

export function loadReadingSessions(): ReadingSession[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ReadingSession =>
        item &&
        typeof item.id === "string" &&
        typeof item.title === "string" &&
        typeof item.text === "string" &&
        typeof item.openedAt === "string"
    );
  } catch {
    return [];
  }
}

export function saveReadingSessions(sessions: ReadingSession[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(sessions.slice(0, MAX_SESSIONS))
    );
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

export function upsertReadingSession(
  sessions: ReadingSession[],
  incoming: ReadingSession
): ReadingSession[] {
  const existing = sessions.find((s) => s.id === incoming.id);
  const merged: ReadingSession = existing
    ? {
        ...existing,
        ...incoming,
        lastQuizScore: incoming.lastQuizScore ?? existing.lastQuizScore,
        lastQuizTotal: incoming.lastQuizTotal ?? existing.lastQuizTotal,
        quizAttempts: incoming.quizAttempts ?? existing.quizAttempts,
        hasExplained: incoming.hasExplained ?? existing.hasExplained,
        hasRecalled: incoming.hasRecalled ?? existing.hasRecalled,
      }
    : incoming;

  const rest = sessions.filter((s) => s.id !== incoming.id);
  const next = [merged, ...rest].slice(0, MAX_SESSIONS);
  saveReadingSessions(next);
  return next;
}

export function updateReadingSession(
  sessions: ReadingSession[],
  sessionId: string,
  updater: (current: ReadingSession) => ReadingSession
): ReadingSession[] {
  const next = sessions.map((s) => (s.id === sessionId ? updater(s) : s));
  saveReadingSessions(next);
  return next;
}

export function removeReadingSession(
  sessions: ReadingSession[],
  sessionId: string
): ReadingSession[] {
  const next = sessions.filter((s) => s.id !== sessionId);
  saveReadingSessions(next);
  return next;
}

function toDayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function computeDashboardStats(
  sessions: ReadingSession[]
): DashboardStats {
  const pagesRead = sessions.length;
  let quizCorrectTotal = 0;
  let quizQuestionsTotal = 0;
  const moodCounts: Partial<Record<MoodId, number>> = {};
  const activeDays = new Set<string>();

  for (const s of sessions) {
    if (
      typeof s.lastQuizScore === "number" &&
      typeof s.lastQuizTotal === "number" &&
      s.lastQuizTotal > 0
    ) {
      quizCorrectTotal += s.lastQuizScore;
      quizQuestionsTotal += s.lastQuizTotal;
    }

    moodCounts[s.mood] = (moodCounts[s.mood] ?? 0) + 1;

    const dt = new Date(s.openedAt);
    if (!Number.isNaN(dt.getTime())) {
      activeDays.add(toDayKey(dt));
    }
  }

  let streakDays = 0;
  if (activeDays.size > 0) {
    const cursor = new Date();
    // Allow streak to stay alive if user read today or yesterday
    if (!activeDays.has(toDayKey(cursor))) {
      cursor.setDate(cursor.getDate() - 1);
    }
    while (activeDays.has(toDayKey(cursor))) {
      streakDays += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
  }

  let topMood: MoodId | null = null;
  let maxMoodCount = 0;
  for (const [m, count] of Object.entries(moodCounts) as Array<
    [MoodId, number]
  >) {
    if (count > maxMoodCount) {
      maxMoodCount = count;
      topMood = m;
    }
  }

  return {
    pagesRead,
    quizCorrectTotal,
    quizQuestionsTotal,
    quizAccuracy:
      quizQuestionsTotal > 0
        ? Math.round((quizCorrectTotal / quizQuestionsTotal) * 100)
        : null,
    streakDays,
    topMood,
  };
}

export function formatRelativeTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Recently";
  const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSec < 60) return "Just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}
