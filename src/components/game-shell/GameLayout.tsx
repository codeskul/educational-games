"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Canvas } from "@react-three/fiber";
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  RotateCcw,
  Star,
  Play,
  Sparkles,
} from "lucide-react";
import * as THREE from "three";
import { useGameStore } from "@/store/useGameStore";
import { sfx } from "@/lib/soundEffects";
import { VoicePrompt, stopSpeaking } from "./VoicePrompt";
import { AutoFitCamera } from "./ResponsiveCamera";

interface GameLayoutProps {
  title: string;
  children: React.ReactNode;
  cameraPosition?: [number, number, number];
  cameraFov?: number;
  skyColor?: string;
  headerExtra?: React.ReactNode;
  overlayAction?: React.ReactNode;
  disableAutoFitCamera?: boolean;
}

export function GameLayout({
  title,
  children,
  cameraPosition = [0, 4.8, 10.5],
  cameraFov = 46,
  skyColor = "#bae6fd",
  headerExtra,
  overlayAction,
  disableAutoFitCamera = false,
}: GameLayoutProps) {
  const stars = useGameStore((s) => s.stars);
  const round = useGameStore((s) => s.round);
  const isSfxMuted = useGameStore((s) => s.isSfxMuted);
  const isVoiceMuted = useGameStore((s) => s.isVoiceMuted);
  const audioUnlocked = useGameStore((s) => s.audioUnlocked);
  const currentInstruction = useGameStore((s) => s.currentInstruction);
  const celebrationMessage = useGameStore((s) => s.celebrationMessage);

  const toggleSfxMute = useGameStore((s) => s.toggleSfxMute);
  const toggleVoiceMute = useGameStore((s) => s.toggleVoiceMute);
  const hydrateAudioPrefs = useGameStore((s) => s.hydrateAudioPrefs);
  const unlockAudio = useGameStore((s) => s.unlockAudio);
  const triggerReplayVoice = useGameStore((s) => s.triggerReplayVoice);
  const setActiveGameTitle = useGameStore((s) => s.setActiveGameTitle);
  const setActiveGameSlug = useGameStore((s) => s.setActiveGameSlug);
  const hydrateStudent = useGameStore((s) => s.hydrateStudent);
  const resumeRoundForGame = useGameStore((s) => s.resumeRoundForGame);
  const activeStudent = useGameStore((s) => s.activeStudent);
  const resetSession = useGameStore((s) => s.resetSession);

  const params = useParams<{ slug?: string }>();
  const glRef = useRef<THREE.WebGLRenderer | null>(null);

  useEffect(() => {
    hydrateAudioPrefs();
    hydrateStudent();
    setActiveGameTitle(title);
    if (params?.slug) {
      setActiveGameSlug(params.slug);
      resumeRoundForGame(params.slug);
    }
    return () => {
      stopSpeaking();
      resetSession();
      // Cleanly dispose WebGL context on unmount to prevent memory leaks
      if (glRef.current) {
        glRef.current.dispose();
        glRef.current = null;
      }
    };
  }, [
    title,
    params?.slug,
    hydrateAudioPrefs,
    hydrateStudent,
    setActiveGameTitle,
    setActiveGameSlug,
    resumeRoundForGame,
    resetSession,
  ]);

  const handleStartTap = () => {
    sfx.unlock();
    sfx.playPop();
    unlockAudio();
    // Trigger initial voice instruction right after unlocking audio
    setTimeout(() => {
      triggerReplayVoice();
    }, 120);
  };

  const handleReplayAudio = () => {
    sfx.unlock();
    sfx.playPop();
    triggerReplayVoice();
  };

  const handleToggleSfx = () => {
    sfx.unlock();
    const wasMuted = isSfxMuted;
    toggleSfxMute();
    if (wasMuted) {
      setTimeout(() => sfx.playPop(), 20);
    }
  };

  const handleToggleVoice = () => {
    sfx.unlock();
    toggleVoiceMute();
  };

  return (
    <div
      className="relative w-screen h-[100dvh] overflow-hidden select-none"
      style={{ backgroundColor: skyColor }}
    >
      <VoicePrompt />

      {/* Full-Screen 3D WebGL Canvas */}
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: cameraPosition, fov: cameraFov, near: 0.1, far: 120 }}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
        }}
        onCreated={({ gl }) => {
          glRef.current = gl;
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.05;
        }}
        className="w-full h-full touch-none"
      >
        <color attach="background" args={[skyColor]} />
        <AutoFitCamera
          basePosition={cameraPosition}
          enabled={!disableAutoFitCamera}
        />
        {children}
      </Canvas>

      {/* Top 2D HUD Bar — compact single row on phones, airy on tablets & desktops */}
      <header className="pointer-events-none fixed top-0 left-0 right-0 z-20 flex flex-col gap-2 p-2.5 sm:p-4 lg:p-5">
        <div className="flex items-center justify-between gap-2 w-full">
          {/* Left: Back to Lobby + Game Title (desktop) */}
          <div className="pointer-events-auto flex items-center gap-2 shrink-0">
            <Link
              href="/"
              onClick={() => {
                sfx.playPop();
                stopSpeaking();
              }}
              aria-label="Back to Game Lobby"
              className="flex items-center justify-center gap-2 rounded-full bg-white/95 min-w-[44px] min-h-[44px] px-3 py-2.5 sm:px-4 sm:py-3 text-slate-800 font-extrabold shadow-lg border-2 border-slate-200 hover:bg-amber-50 hover:border-amber-300 active:scale-95 transition-all"
            >
              <ArrowLeft className="w-5 h-5 sm:w-6 sm:h-6 text-sky-600 stroke-[2.75]" />
              <span className="hidden lg:inline text-base">Lobby</span>
            </Link>

            <div className="flex items-center gap-1.5 sm:gap-2 rounded-full bg-white/90 backdrop-blur px-3 py-2 sm:px-4 sm:py-2.5 shadow-md border-2 border-white">
              <span className="hidden xl:inline text-lg font-black text-slate-800">{title}</span>
              <span className="rounded-full bg-sky-100 text-sky-800 px-2.5 py-0.5 text-xs font-extrabold whitespace-nowrap">
                Round {round}
              </span>
            </div>
          </div>

          {/* Center: Optional Grade Switcher (inline on tablet/desktop) */}
          {headerExtra && (
            <div className="pointer-events-auto hidden md:flex items-center shrink-0">
              {headerExtra}
            </div>
          )}

          {/* Right: Active Student, Star Counter, Replay Audio, Mute Toggle */}
          <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {activeStudent && (
              <div className="flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-2 sm:px-3.5 shadow-md border-2 border-white">
                <span className="text-lg sm:text-xl leading-none">{activeStudent.avatarEmoji}</span>
                <span className="hidden lg:inline text-sm font-black text-slate-800 max-w-[90px] truncate">
                  {activeStudent.name}
                </span>
              </div>
            )}

            {/* Star Counter */}
            <div
              aria-label={`${stars} stars earned`}
              className="flex items-center gap-1.5 rounded-full bg-amber-400 px-3 py-2 sm:px-4 sm:py-2.5 text-amber-950 font-black shadow-lg border-2 border-amber-200 min-h-[44px]"
            >
              <Star className="w-5 h-5 fill-white text-white drop-shadow" />
              <span className="text-lg sm:text-xl leading-none">{stars}</span>
            </div>

            {/* Replay Audio Button */}
            <button
              type="button"
              onClick={handleReplayAudio}
              aria-label="Replay voice instruction"
              className="flex items-center justify-center gap-1.5 rounded-full bg-sky-500 hover:bg-sky-400 active:scale-95 text-white font-extrabold min-w-[44px] min-h-[44px] px-3 py-2.5 sm:px-4 shadow-lg border-2 border-sky-300 transition-all cursor-pointer"
            >
              <RotateCcw className="w-5 h-5 stroke-[2.75]" />
              <span className="hidden lg:inline text-sm">Hear Again</span>
            </button>

            {/* Game Sound (SFX) Mute Toggle */}
            <button
              type="button"
              onClick={handleToggleSfx}
              title={isSfxMuted ? "Turn on game sounds" : "Mute game sounds"}
              aria-label={isSfxMuted ? "Unmute game sounds" : "Mute game sounds"}
              className={`flex items-center justify-center gap-1 rounded-full min-w-[44px] min-h-[44px] px-2.5 sm:px-3.5 py-2.5 shadow-lg border-2 active:scale-95 transition-all cursor-pointer font-extrabold text-xs ${
                isSfxMuted
                  ? "bg-rose-500 border-rose-300 text-white"
                  : "bg-white/95 border-slate-200 text-slate-800 hover:bg-slate-50"
              }`}
            >
              {isSfxMuted ? (
                <VolumeX className="w-5 h-5 stroke-[2.5]" />
              ) : (
                <Volume2 className="w-5 h-5 text-emerald-600 stroke-[2.5]" />
              )}
              <span className="hidden lg:inline">SFX</span>
            </button>

            {/* Person Voice Narration Mute Toggle */}
            <button
              type="button"
              onClick={handleToggleVoice}
              title={isVoiceMuted ? "Turn on voice narration" : "Mute voice narration"}
              aria-label={isVoiceMuted ? "Unmute voice narration" : "Mute voice narration"}
              className={`flex items-center justify-center gap-1 rounded-full min-w-[44px] min-h-[44px] px-2.5 sm:px-3.5 py-2.5 shadow-lg border-2 active:scale-95 transition-all cursor-pointer font-extrabold text-xs ${
                isVoiceMuted
                  ? "bg-rose-500 border-rose-300 text-white"
                  : "bg-white/95 border-slate-200 text-slate-800 hover:bg-slate-50"
              }`}
            >
              {isVoiceMuted ? (
                <MicOff className="w-5 h-5 stroke-[2.5]" />
              ) : (
                <Mic className="w-5 h-5 text-sky-600 stroke-[2.5]" />
              )}
              <span className="hidden lg:inline">Voice</span>
            </button>
          </div>
        </div>

        {/* Mobile Grade Switcher Row (compact & centered under top icons on <md screens) */}
        {headerExtra && (
          <div className="pointer-events-auto flex md:hidden justify-center w-full">
            {headerExtra}
          </div>
        )}
      </header>

      {/* Optional Game-Specific Floating Action Button above Speech Banner */}
      {audioUnlocked && overlayAction && (
        <div className="pointer-events-none fixed bottom-16 sm:bottom-20 left-0 right-0 z-20 flex justify-center px-3">
          <div className="pointer-events-auto max-w-full">{overlayAction}</div>
        </div>
      )}

      {/* Bottom Speech Bubble Banner (Non-blocking, clickable to replay) */}
      {audioUnlocked && currentInstruction && (
        <div className="pointer-events-none fixed bottom-2.5 sm:bottom-3 left-0 right-0 z-20 flex justify-center px-3">
          <button
            type="button"
            onClick={handleReplayAudio}
            className="pointer-events-auto flex items-center gap-2 rounded-full bg-white/95 hover:bg-white px-4 py-2 sm:px-5 sm:py-2.5 shadow-xl border-2 border-sky-200 text-slate-800 font-extrabold text-xs sm:text-base max-w-[96vw] text-left active:scale-95 transition-all cursor-pointer"
          >
            <Volume2 className="w-4 h-4 sm:w-5 sm:h-5 text-sky-500 shrink-0" />
            <span className="line-clamp-2 leading-snug">{currentInstruction}</span>
          </button>
        </div>
      )}

      {/* Celebration Banner */}
      {celebrationMessage && (
        <div className="pointer-events-none fixed inset-x-0 top-24 z-30 flex justify-center px-4">
          <div className="animate-pop-in flex items-center gap-3 rounded-3xl bg-gradient-to-r from-emerald-400 to-teal-500 px-7 py-4 text-white font-black text-2xl sm:text-3xl shadow-2xl border-4 border-white">
            <Sparkles className="w-8 h-8 text-amber-200 fill-amber-200" />
            <span>{celebrationMessage}</span>
            <Sparkles className="w-8 h-8 text-amber-200 fill-amber-200" />
          </div>
        </div>
      )}

      {/* "Tap to Start" Overlay to unlock Browser Audio Context */}
      {!audioUnlocked && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/45 backdrop-blur-sm p-6">
          <button
            type="button"
            onClick={handleStartTap}
            className="animate-pop-in group flex flex-col items-center gap-4 rounded-[2.5rem] bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 px-10 py-8 sm:px-14 sm:py-10 text-white shadow-2xl border-4 border-white hover:scale-105 active:scale-95 transition-transform cursor-pointer"
          >
            <div className="flex items-center justify-center w-24 h-24 rounded-full bg-white text-orange-500 shadow-inner group-hover:scale-110 transition-transform">
              <Play className="w-12 h-12 fill-orange-500 ml-1.5" />
            </div>
            <span className="text-3xl sm:text-4xl font-black tracking-tight drop-shadow">
              Tap to Play!
            </span>
            <span className="text-base sm:text-lg font-bold text-amber-950/90 bg-white/75 px-4 py-1 rounded-full">
              Turns on friendly voice &amp; sounds
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
