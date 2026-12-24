"use client";

import { useGameStore } from "@/store/useGameStore";

/**
 * Lightweight procedural Web Audio API sound effects synthesizer.
 * Zero external audio files required — keeps Vercel bundle tiny and works offline.
 */
class SoundEffectsManager {
  private ctx: AudioContext | null = null;

  private getContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  /**
   * Call on user gesture ("Tap to Start") to unlock Web Audio & SpeechSynthesis.
   */
  public unlock(): void {
    const ctx = this.getContext();
    if (ctx) {
      const buffer = ctx.createBuffer(1, 1, 22050);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.start(0);
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = "sine",
    volume = 0.18,
    delay = 0
  ): void {
    // Respect independent Game Sound SFX mute toggle
    if (useGameStore.getState().isSfxMuted) return;

    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  /** Cheerful wooden pop when tapping a plank or button */
  public playPop(): void {
    this.playTone(440, 0.09, "triangle", 0.2, 0);
    this.playTone(587.33, 0.08, "sine", 0.15, 0.04);
  }

  /** Soft thud when returning a plank to its slot */
  public playReturn(): void {
    this.playTone(330, 0.1, "sine", 0.14, 0);
    this.playTone(261.63, 0.12, "sine", 0.12, 0.05);
  }

  /** Happy ascending arpeggio on correct answer */
  public playSuccess(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
    notes.forEach((note, idx) => {
      this.playTone(note, 0.22, "triangle", 0.2, idx * 0.09);
    });
  }

  /** Gentle, non-punitive wobble when sum is wrong */
  public playTryAgain(): void {
    this.playTone(320, 0.16, "sine", 0.15, 0);
    this.playTone(270, 0.22, "sine", 0.15, 0.12);
  }

  /** Sparkly star reward chime */
  public playStar(): void {
    this.playTone(880, 0.15, "sine", 0.18, 0);
    this.playTone(1174.66, 0.28, "triangle", 0.2, 0.08);
  }
}

export const sfx = new SoundEffectsManager();
