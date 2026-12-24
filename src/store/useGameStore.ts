"use client";

import { create } from "zustand";
import type { StudentProfile } from "@/types/student";

export type AgeGroup = "KG" | "Std 1" | "Std 2" | "Std 3" | "Std 4" | "Std 5";

const STUDENT_STORAGE_KEY = "wonderplay_active_student_v1";
const VOICE_STORAGE_KEY = "wonderplay_preferred_voice_uri_v1";
const GUEST_PROGRESS_KEY = "wonderplay_guest_progress_v1";
const AUDIO_PREFS_KEY = "wonderplay_audio_prefs_v1";

function loadAudioPrefsLocal(): { isSfxMuted: boolean; isVoiceMuted: boolean } {
  if (typeof window === "undefined") {
    return { isSfxMuted: false, isVoiceMuted: false };
  }
  try {
    const raw = window.localStorage.getItem(AUDIO_PREFS_KEY);
    if (!raw) return { isSfxMuted: false, isVoiceMuted: false };
    const parsed = JSON.parse(raw) as Partial<{ isSfxMuted: boolean; isVoiceMuted: boolean }>;
    return {
      isSfxMuted: Boolean(parsed.isSfxMuted),
      isVoiceMuted: Boolean(parsed.isVoiceMuted),
    };
  } catch {
    return { isSfxMuted: false, isVoiceMuted: false };
  }
}

function saveAudioPrefsLocal(isSfxMuted: boolean, isVoiceMuted: boolean) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      AUDIO_PREFS_KEY,
      JSON.stringify({ isSfxMuted, isVoiceMuted })
    );
  } catch {
    // Ignore storage errors
  }
}

export type GuestProgressMap = Record<string, { rounds: number; stars: number; lastPlayedAt: string }>;

export function loadGuestProgressLocal(): GuestProgressMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(GUEST_PROGRESS_KEY);
    return raw ? (JSON.parse(raw) as GuestProgressMap) : {};
  } catch {
    return {};
  }
}

function saveGuestProgressLocal(map: GuestProgressMap) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(GUEST_PROGRESS_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors
  }
}

export function loadPreferredVoiceLocal(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(VOICE_STORAGE_KEY);
  } catch {
    return null;
  }
}

function savePreferredVoiceLocal(uri: string | null) {
  if (typeof window === "undefined") return;
  try {
    if (uri) {
      window.localStorage.setItem(VOICE_STORAGE_KEY, uri);
    } else {
      window.localStorage.removeItem(VOICE_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

function saveStudentLocal(student: StudentProfile | null) {
  if (typeof window === "undefined") return;
  try {
    if (student) {
      window.localStorage.setItem(STUDENT_STORAGE_KEY, JSON.stringify(student));
    } else {
      window.localStorage.removeItem(STUDENT_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function loadStudentLocal(): StudentProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STUDENT_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StudentProfile) : null;
  } catch {
    return null;
  }
}

export interface GameState {
  // Active student (backed by MongoDB)
  activeStudent: StudentProfile | null;
  activeGameSlug: string;

  // Session stats
  stars: number;
  round: number;
  isMuted: boolean; // Kept in sync with isVoiceMuted for backwards compatibility
  isSfxMuted: boolean;
  isVoiceMuted: boolean;
  audioUnlocked: boolean;
  preferredVoiceURI: string | null;

  // Active game HUD bridge
  activeGameTitle: string;
  currentInstruction: string;
  currentSpeechText: string;
  voiceTriggerCount: number;
  celebrationMessage: string | null;

  // Actions
  setActiveStudent: (student: StudentProfile | null) => void;
  setActiveGameSlug: (slug: string) => void;
  hydrateStudent: () => void;
  hydrateAudioPrefs: () => void;
  refreshActiveStudent: () => Promise<void>;
  resumeRoundForGame: (slug: string) => number;
  resetGameProgress: (slug: string) => Promise<void>;
  addStar: (count?: number) => void;
  nextRound: () => void;
  resetSession: () => void;
  toggleMute: () => void;
  toggleSfxMute: () => void;
  toggleVoiceMute: () => void;
  setMuted: (muted: boolean) => void;
  setPreferredVoiceURI: (uri: string | null) => void;
  unlockAudio: () => void;
  setActiveGameTitle: (title: string) => void;
  setInstruction: (text: string, autoSpeak?: boolean, speechText?: string) => void;
  triggerReplayVoice: () => void;
  setCelebrationMessage: (msg: string | null) => void;
}

export const useGameStore = create<GameState>((set, get) => ({
  activeStudent: null,
  activeGameSlug: "",

  stars: 0,
  round: 1,
  isMuted: false,
  isSfxMuted: false,
  isVoiceMuted: false,
  audioUnlocked: false,
  preferredVoiceURI: null,

  activeGameTitle: "",
  currentInstruction: "",
  currentSpeechText: "",
  voiceTriggerCount: 0,
  celebrationMessage: null,

  setActiveStudent: (student) => {
    saveStudentLocal(student);
    set({
      activeStudent: student,
      stars: student ? student.totalStars : 0,
    });
  },

  setActiveGameSlug: (slug) => set({ activeGameSlug: slug }),

  hydrateStudent: () => {
    const cached = loadStudentLocal();
    if (cached && !get().activeStudent) {
      set({ activeStudent: cached, stars: cached.totalStars });
    }
  },

  hydrateAudioPrefs: () => {
    const prefs = loadAudioPrefsLocal();
    set({
      isSfxMuted: prefs.isSfxMuted,
      isVoiceMuted: prefs.isVoiceMuted,
      isMuted: prefs.isVoiceMuted,
    });
  },

  refreshActiveStudent: async () => {
    const current = get().activeStudent ?? loadStudentLocal();
    if (!current?._id) return;
    try {
      const res = await fetch(`/api/students/${current._id}/progress`, {
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = (await res.json()) as { student?: StudentProfile };
      if (data.student) {
        saveStudentLocal(data.student);
        set({
          activeStudent: data.student,
          stars: data.student.totalStars,
        });
      }
    } catch {
      // Ignore offline errors — keep cached student
    }
  },

  resumeRoundForGame: (slug) => {
    const student = get().activeStudent ?? loadStudentLocal();
    const savedRounds = student
      ? student.gamesPlayed?.[slug]?.rounds ?? 0
      : loadGuestProgressLocal()[slug]?.rounds ?? 0;
    const startRound = savedRounds + 1;
    set({
      round: startRound,
      stars: student ? student.totalStars : get().stars,
      activeGameSlug: slug,
    });
    return startRound;
  },

  resetGameProgress: async (slug) => {
    const state = get();
    const student = state.activeStudent ?? loadStudentLocal();

    if (student) {
      const nextGamesPlayed = { ...(student.gamesPlayed ?? {}) };
      const removedStars = nextGamesPlayed[slug]?.stars ?? 0;
      delete nextGamesPlayed[slug];
      const nextTotalStars = Math.max(0, student.totalStars - removedStars);

      const updatedStudent: StudentProfile = {
        ...student,
        totalStars: nextTotalStars,
        gamesPlayed: nextGamesPlayed,
      };
      saveStudentLocal(updatedStudent);
      set({
        activeStudent: updatedStudent,
        stars: nextTotalStars,
        round: state.activeGameSlug === slug ? 1 : state.round,
      });

      if (student._id) {
        try {
          const res = await fetch(
            `/api/students/${student._id}/progress?gameSlug=${encodeURIComponent(slug)}`,
            { method: "DELETE" }
          );
          if (res.ok) {
            const data = (await res.json()) as { student?: StudentProfile };
            if (data.student) {
              saveStudentLocal(data.student);
              set({
                activeStudent: data.student,
                stars: data.student.totalStars,
              });
            }
          }
        } catch {
          // Keep optimistic reset locally if offline
        }
      }
    } else {
      const guestMap = loadGuestProgressLocal();
      const removedStars = guestMap[slug]?.stars ?? 0;
      delete guestMap[slug];
      saveGuestProgressLocal(guestMap);
      set({
        stars: Math.max(0, state.stars - removedStars),
        round: state.activeGameSlug === slug ? 1 : state.round,
      });
    }
  },

  addStar: (count = 1) => {
    const state = get();
    const student = state.activeStudent;
    const gameSlug = state.activeGameSlug;
    const now = new Date().toISOString();

    // Optimistic UI update (including per-game rounds & lastPlayedAt!)
    let updatedStudent: StudentProfile | null = null;
    if (student) {
      const prevEntry = gameSlug ? student.gamesPlayed?.[gameSlug] : undefined;
      updatedStudent = {
        ...student,
        totalStars: student.totalStars + count,
        lastPlayedAt: now,
        gamesPlayed: gameSlug
          ? {
              ...(student.gamesPlayed ?? {}),
              [gameSlug]: {
                stars: (prevEntry?.stars ?? 0) + count,
                rounds: (prevEntry?.rounds ?? 0) + 1,
                lastPlayedAt: now,
              },
            }
          : student.gamesPlayed ?? {},
      };
      saveStudentLocal(updatedStudent);
    } else if (gameSlug) {
      // Guest fallback stored locally so guests can resume too!
      const guestMap = loadGuestProgressLocal();
      const prev = guestMap[gameSlug];
      guestMap[gameSlug] = {
        stars: (prev?.stars ?? 0) + count,
        rounds: (prev?.rounds ?? 0) + 1,
        lastPlayedAt: now,
      };
      saveGuestProgressLocal(guestMap);
    }

    set({
      stars: state.stars + count,
      activeStudent: updatedStudent,
    });

    // Background sync to MongoDB
    if (student?._id && gameSlug) {
      fetch(`/api/students/${student._id}/progress`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gameSlug,
          starsEarned: count,
          roundsCompleted: 1,
        }),
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.student) {
            saveStudentLocal(data.student);
            set({
              activeStudent: data.student,
              stars: data.student.totalStars,
            });
          }
        })
        .catch(() => {
          // Silently fail offline — optimistic star count still shows locally
        });
    }
  },

  nextRound: () =>
    set((state) => ({ round: state.round + 1 })),

  resetSession: () =>
    set((state) => ({
      // Keep active student's totalStars visible, only reset round & transient banners
      stars: state.activeStudent ? state.activeStudent.totalStars : 0,
      round: 1,
      currentInstruction: "",
      currentSpeechText: "",
      celebrationMessage: null,
    })),

  toggleMute: () =>
    set((state) => {
      const nextMuted = !state.isVoiceMuted;
      if (nextMuted && typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      saveAudioPrefsLocal(state.isSfxMuted, nextMuted);
      return { isMuted: nextMuted, isVoiceMuted: nextMuted };
    }),

  toggleSfxMute: () =>
    set((state) => {
      const nextSfxMuted = !state.isSfxMuted;
      saveAudioPrefsLocal(nextSfxMuted, state.isVoiceMuted);
      return { isSfxMuted: nextSfxMuted };
    }),

  toggleVoiceMute: () =>
    set((state) => {
      const nextVoiceMuted = !state.isVoiceMuted;
      if (nextVoiceMuted && typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      saveAudioPrefsLocal(state.isSfxMuted, nextVoiceMuted);
      return { isVoiceMuted: nextVoiceMuted, isMuted: nextVoiceMuted };
    }),

  setMuted: (muted) =>
    set((state) => {
      if (muted && typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      saveAudioPrefsLocal(state.isSfxMuted, muted);
      return { isMuted: muted, isVoiceMuted: muted };
    }),

  setPreferredVoiceURI: (uri) => {
    savePreferredVoiceLocal(uri);
    set({ preferredVoiceURI: uri });
  },

  unlockAudio: () => set({ audioUnlocked: true }),

  setActiveGameTitle: (title) => set({ activeGameTitle: title }),

  setInstruction: (text, autoSpeak = true, speechText) =>
    set((state) => ({
      currentInstruction: text,
      currentSpeechText: speechText ?? text,
      voiceTriggerCount: autoSpeak
        ? state.voiceTriggerCount + 1
        : state.voiceTriggerCount,
    })),

  triggerReplayVoice: () =>
    set((state) => ({ voiceTriggerCount: state.voiceTriggerCount + 1 })),

  setCelebrationMessage: (msg) => set({ celebrationMessage: msg }),
}));
