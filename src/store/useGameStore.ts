"use client";

import { create } from "zustand";
import type { StudentProfile } from "@/types/student";

export type AgeGroup = "KG" | "Std 1" | "Std 2" | "Std 3" | "Std 4" | "Std 5";

const STUDENT_STORAGE_KEY = "wonderplay_active_student_v1";
const VOICE_STORAGE_KEY = "wonderplay_preferred_voice_uri_v1";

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
  isMuted: boolean;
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
  addStar: (count?: number) => void;
  nextRound: () => void;
  resetSession: () => void;
  toggleMute: () => void;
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

  addStar: (count = 1) => {
    const state = get();
    const student = state.activeStudent;
    const gameSlug = state.activeGameSlug;

    // Optimistic UI update
    const updatedStudent = student
      ? { ...student, totalStars: student.totalStars + count }
      : null;
    if (updatedStudent) saveStudentLocal(updatedStudent);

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
      const nextMuted = !state.isMuted;
      if (nextMuted && typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      return { isMuted: nextMuted };
    }),

  setMuted: (muted) =>
    set(() => {
      if (muted && typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      return { isMuted: muted };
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
