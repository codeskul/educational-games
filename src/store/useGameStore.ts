"use client";

import { create } from "zustand";

export type AgeGroup = "KG" | "Std 1" | "Std 2";

export interface GameState {
  // Persistent-style session stats
  stars: number;
  round: number;
  isMuted: boolean;
  audioUnlocked: boolean;

  // Active game HUD bridge
  activeGameTitle: string;
  currentInstruction: string;
  voiceTriggerCount: number;
  celebrationMessage: string | null;

  // Actions
  addStar: (count?: number) => void;
  nextRound: () => void;
  resetSession: () => void;
  toggleMute: () => void;
  setMuted: (muted: boolean) => void;
  unlockAudio: () => void;
  setActiveGameTitle: (title: string) => void;
  setInstruction: (text: string, autoSpeak?: boolean) => void;
  triggerReplayVoice: () => void;
  setCelebrationMessage: (msg: string | null) => void;
}

export const useGameStore = create<GameState>((set) => ({
  stars: 0,
  round: 1,
  isMuted: false,
  audioUnlocked: false,

  activeGameTitle: "",
  currentInstruction: "",
  voiceTriggerCount: 0,
  celebrationMessage: null,

  addStar: (count = 1) =>
    set((state) => ({ stars: state.stars + count })),

  nextRound: () =>
    set((state) => ({ round: state.round + 1 })),

  resetSession: () =>
    set({
      stars: 0,
      round: 1,
      currentInstruction: "",
      celebrationMessage: null,
    }),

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

  unlockAudio: () => set({ audioUnlocked: true }),

  setActiveGameTitle: (title) => set({ activeGameTitle: title }),

  setInstruction: (text, autoSpeak = true) =>
    set((state) => ({
      currentInstruction: text,
      voiceTriggerCount: autoSpeak
        ? state.voiceTriggerCount + 1
        : state.voiceTriggerCount,
    })),

  triggerReplayVoice: () =>
    set((state) => ({ voiceTriggerCount: state.voiceTriggerCount + 1 })),

  setCelebrationMessage: (msg) => set({ celebrationMessage: msg }),
}));
