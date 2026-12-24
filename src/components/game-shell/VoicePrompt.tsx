"use client";

import { useEffect, useRef } from "react";
import { useGameStore } from "@/store/useGameStore";

/**
 * Utility to speak any short phrase aloud using the browser's native
 * window.speechSynthesis API with kid-friendly pitch & rate.
 */
export function speakText(text: string, isMuted = false): void {
  if (isMuted || !text || typeof window === "undefined") return;
  if (!("speechSynthesis" in window)) return;

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.92; // Slightly slower and clearer for ages 4–8
    utterance.pitch = 1.15; // Friendly, warm tone
    utterance.volume = 1;

    // Prefer a clear English voice if available
    const voices = window.speechSynthesis.getVoices();
    const preferred =
      voices.find(
        (v) =>
          v.lang.startsWith("en") &&
          (v.name.includes("Samantha") ||
            v.name.includes("Google") ||
            v.name.includes("Natural"))
      ) || voices.find((v) => v.lang.startsWith("en"));

    if (preferred) {
      utterance.voice = preferred;
    }

    window.speechSynthesis.speak(utterance);
  } catch {
    // Ignore speech synthesis errors on restricted browsers
  }
}

export function stopSpeaking(): void {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

/**
 * Declarative component mounted inside GameLayout that listens to
 * Zustand instruction / replay triggers and speaks them aloud.
 */
export function VoicePrompt() {
  const currentInstruction = useGameStore((s) => s.currentInstruction);
  const voiceTriggerCount = useGameStore((s) => s.voiceTriggerCount);
  const isMuted = useGameStore((s) => s.isMuted);
  const audioUnlocked = useGameStore((s) => s.audioUnlocked);
  const lastTriggerRef = useRef(0);

  useEffect(() => {
    if (!audioUnlocked) return;
    if (voiceTriggerCount > 0 && voiceTriggerCount !== lastTriggerRef.current) {
      lastTriggerRef.current = voiceTriggerCount;
      speakText(currentInstruction, isMuted);
    }
  }, [voiceTriggerCount, currentInstruction, isMuted, audioUnlocked]);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  return null;
}
