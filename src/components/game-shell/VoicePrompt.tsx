"use client";

import { useEffect, useRef } from "react";
import { loadPreferredVoiceLocal, useGameStore } from "@/store/useGameStore";

/**
 * Scores installed browser voices so the most natural, warm, and
 * kid-friendly English (including Indian English en-IN) voices come first.
 */
function scoreVoice(voice: SpeechSynthesisVoice): number {
  const name = voice.name.toLowerCase();
  const lang = voice.lang.toLowerCase();
  if (!lang.startsWith("en")) return -1;

  let score = 10;

  // Strongly prefer modern Neural / Natural / Online voices (e.g. Edge Neerja/Aria)
  if (name.includes("natural") || name.includes("neural") || name.includes("online")) {
    score += 50;
  }

  // Prefer Indian English voices for CBSE familiarity
  if (lang === "en-in" || name.includes("india") || name.includes("neerja") || name.includes("veena") || name.includes("rishi")) {
    score += 30;
  }

  // Prefer high-quality built-in voices on Chrome / macOS / iOS
  if (
    name.includes("samantha") ||
    name.includes("ava") ||
    name.includes("aria") ||
    name.includes("jenny") ||
    name.includes("karen") ||
    name.includes("google uk english female") ||
    name.includes("google us english") ||
    name.includes("google हिन्दी")
  ) {
    score += 25;
  }

  // Prefer local/default English voices over novelty ones
  if (
    name.includes("espeak") ||
    name.includes("compact") ||
    name.includes("albert") ||
    name.includes("fred") ||
    name.includes("ralph") ||
    name.includes("whisper")
  ) {
    score -= 20;
  }

  return score;
}

export function getRankedEnglishVoices(): SpeechSynthesisVoice[] {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return [];
  }
  return window.speechSynthesis
    .getVoices()
    .filter((v) => v.lang.toLowerCase().startsWith("en"))
    .sort((a, b) => scoreVoice(b) - scoreVoice(a));
}

export function pickBestVoice(preferredURI?: string | null): SpeechSynthesisVoice | undefined {
  const voices = getRankedEnglishVoices();
  if (voices.length === 0) return undefined;

  const targetURI = preferredURI ?? loadPreferredVoiceLocal();
  if (targetURI) {
    const match = voices.find((v) => v.voiceURI === targetURI);
    if (match) return match;
  }

  return voices[0];
}

/**
 * Utility to speak any short phrase aloud using the best available free
 * neural/natural voice in the browser's speechSynthesis API.
 */
export function speakText(
  text: string,
  isMuted = false,
  preferredVoiceURI?: string | null
): void {
  if (isMuted || !text || typeof window === "undefined") return;
  if (!("speechSynthesis" in window)) return;

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);

    const bestVoice = pickBestVoice(preferredVoiceURI);
    if (bestVoice) {
      utterance.voice = bestVoice;
      utterance.lang = bestVoice.lang;
    }

    const isNeural = bestVoice
      ? /natural|neural|online/i.test(bestVoice.name)
      : false;

    // Neural voices sound best near natural pitch/rate; classic voices benefit from slight warmth
    utterance.rate = isNeural ? 0.96 : 0.92;
    utterance.pitch = isNeural ? 1.0 : 1.06;
    utterance.volume = 1;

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
  const currentSpeechText = useGameStore((s) => s.currentSpeechText);
  const currentInstruction = useGameStore((s) => s.currentInstruction);
  const voiceTriggerCount = useGameStore((s) => s.voiceTriggerCount);
  const isVoiceMuted = useGameStore((s) => s.isVoiceMuted);
  const audioUnlocked = useGameStore((s) => s.audioUnlocked);
  const preferredVoiceURI = useGameStore((s) => s.preferredVoiceURI);
  const lastTriggerRef = useRef(0);

  // Warm up voices list on mount (needed for Chrome / Android async voice loading)
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.getVoices();
    const handleVoicesChanged = () => {
      window.speechSynthesis.getVoices();
    };
    window.speechSynthesis.addEventListener?.("voiceschanged", handleVoicesChanged);
    return () => {
      window.speechSynthesis.removeEventListener?.("voiceschanged", handleVoicesChanged);
    };
  }, []);

  useEffect(() => {
    if (!audioUnlocked) return;
    if (voiceTriggerCount > 0 && voiceTriggerCount !== lastTriggerRef.current) {
      lastTriggerRef.current = voiceTriggerCount;
      speakText(currentSpeechText || currentInstruction, isVoiceMuted, preferredVoiceURI);
    }
  }, [
    voiceTriggerCount,
    currentSpeechText,
    currentInstruction,
    isVoiceMuted,
    audioUnlocked,
    preferredVoiceURI,
  ]);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  return null;
}
