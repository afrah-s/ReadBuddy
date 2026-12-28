import type { MoodId } from "./moods";
import type { ReadingLanguage } from "./readingHistory";

export interface ReaderProfile {
  id: string;
  name: string;
  email?: string;
  preferredLanguage: ReadingLanguage;
  favoriteMood: MoodId;
  isGuest: boolean;
  signedInAt: string;
}

const PROFILE_STORAGE_KEY = "readbuddy_profile_v1";

/**
 * Local on-device reader profile store (preview mode before Supabase Auth).
 * Keeping this isolated makes swapping in Supabase Auth later a single-module change.
 */
export function loadReaderProfile(): ReaderProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      typeof parsed.id !== "string" ||
      typeof parsed.name !== "string" ||
      !parsed.name.trim()
    ) {
      return null;
    }
    return parsed as ReaderProfile;
  } catch {
    return null;
  }
}

export function saveReaderProfile(profile: ReaderProfile): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

export function clearReaderProfile(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(PROFILE_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export function createReaderProfile(input: {
  name: string;
  email?: string;
  preferredLanguage: ReadingLanguage;
  favoriteMood: MoodId;
  isGuest: boolean;
}): ReaderProfile {
  const trimmedName = input.name.trim() || "Guest Reader";
  const trimmedEmail = input.email?.trim() || undefined;
  return {
    id: input.isGuest ? "guest-local" : `local-${Date.now()}`,
    name: trimmedName,
    email: trimmedEmail,
    preferredLanguage: input.preferredLanguage,
    favoriteMood: input.favoriteMood,
    isGuest: input.isGuest,
    signedInAt: new Date().toISOString(),
  };
}
