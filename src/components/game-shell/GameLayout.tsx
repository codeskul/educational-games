"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Canvas } from "@react-three/fiber";
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  RotateCcw,
  Star,
  Play,
  Sparkles,
} from "lucide-react";
import * as THREE from "three";
import { useGameStore } from "@/store/useGameStore";
import { sfx } from "@/lib/soundEffects";
import { VoicePrompt, stopSpeaking } from "./VoicePrompt";

interface GameLayoutProps {
  title: string;
  children: React.ReactNode;
  cameraPosition?: [number, number, number];
  cameraFov?: number;
  skyColor?: string;
  headerExtra?: React.ReactNode;
  overlayAction?: React.ReactNode;
}

export function GameLayout({
  title,
  children,
  cameraPosition = [0, 4.8, 10.5],
  cameraFov = 46,
  skyColor = "#bae6fd",
  headerExtra,
  overlayAction,
}: GameLayoutProps) {
  const stars = useGameStore((s) => s.stars);
  const round = useGameStore((s) => s.round);
  const isMuted = useGameStore((s) => s.isMuted);
  const audioUnlocked = useGameStore((s) => s.audioUnlocked);
  const currentInstruction = useGameStore((s) => s.currentInstruction);
  const celebrationMessage = useGameStore((s) => s.celebrationMessage);

  const toggleMute = useGameStore((s) => s.toggleMute);
  const unlockAudio = useGameStore((s) => s.unlockAudio);
  const triggerReplayVoice = useGameStore((s) => s.triggerReplayVoice);
  const setActiveGameTitle = useGameStore((s) => s.setActiveGameTitle);
  const setActiveGameSlug = useGameStore((s) => s.setActiveGameSlug);
  const hydrateStudent = useGameStore((s) => s.hydrateStudent);
  const activeStudent = useGameStore((s) => s.activeStudent);
  const resetSession = useGameStore((s) => s.resetSession);

  const params = useParams<{ slug?: string }>();
  const glRef = useRef<THREE.WebGLRenderer | null>(null);

  useEffect(() => {
    hydrateStudent();
    setActiveGameTitle(title);
    if (params?.slug) {
      setActiveGameSlug(params.slug);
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
  }, [title, params?.slug, hydrateStudent, setActiveGameTitle, setActiveGameSlug, resetSession]);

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

  const handleToggleMute = () => {
    sfx.unlock();
    toggleMute();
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
        {children}
      </Canvas>

      {/* Top 2D HUD Bar */}
      <header className="pointer-events-none fixed top-0 left-0 right-0 z-20 flex flex-wrap items-center justify-between gap-3 p-3 sm:p-5">
        {/* Left: Back to Lobby + Game Title */}
        <div className="pointer-events-auto flex items-center gap-2 sm:gap-3">
          <Link
            href="/"
            onClick={() => {
              sfx.playPop();
              stopSpeaking();
            }}
            aria-label="Back to Game Lobby"
            className="flex items-center gap-2 rounded-full bg-white/95 px-4 py-3 sm:px-5 sm:py-3.5 text-slate-800 font-extrabold shadow-lg border-2 border-slate-200 hover:bg-amber-50 hover:border-amber-300 active:scale-95 transition-all"
          >
            <ArrowLeft className="w-6 h-6 text-sky-600 stroke-[2.75]" />
            <span className="hidden sm:inline text-base">Lobby</span>
          </Link>

          <div className="hidden md:flex items-center gap-2 rounded-full bg-white/90 backdrop-blur px-4 py-2.5 shadow-md border-2 border-white">
            <span className="text-lg font-black text-slate-800">{title}</span>
            <span className="rounded-full bg-sky-100 text-sky-800 px-2.5 py-0.5 text-xs font-extrabold">
              Round {round}
            </span>
          </div>
        </div>

        {/* Center: Optional Game-Specific Controls (e.g. Level Selector) */}
        {headerExtra && (
          <div className="pointer-events-auto flex items-center">
            {headerExtra}
          </div>
        )}

        {/* Right: Active Student Badge, Star Counter, Replay Audio, Mute Toggle */}
        <div className="pointer-events-auto flex items-center gap-2 sm:gap-3">
          {activeStudent && (
            <div className="hidden sm:flex items-center gap-1.5 rounded-full bg-white/90 px-3.5 py-2 shadow-md border-2 border-white">
              <span className="text-xl">{activeStudent.avatarEmoji}</span>
              <span className="text-sm font-black text-slate-800">
                {activeStudent.name}
              </span>
            </div>
          )}

          {/* Star Counter */}
          <div
            aria-label={`${stars} stars earned`}
            className="flex items-center gap-2 rounded-full bg-amber-400 px-4 py-2.5 sm:px-5 sm:py-3 text-amber-950 font-black shadow-lg border-2 border-amber-200"
          >
            <Star className="w-6 h-6 fill-white text-white drop-shadow" />
            <span className="text-xl sm:text-2xl leading-none">{stars}</span>
          </div>

          {/* Replay Audio Button */}
          <button
            type="button"
            onClick={handleReplayAudio}
            aria-label="Replay voice instruction"
            className="flex items-center justify-center gap-1.5 rounded-full bg-sky-500 hover:bg-sky-400 active:scale-95 text-white font-extrabold px-4 py-3 sm:px-5 sm:py-3.5 shadow-lg border-2 border-sky-300 transition-all cursor-pointer"
          >
            <RotateCcw className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.75]" />
            <span className="hidden sm:inline text-base">Hear Again</span>
          </button>

          {/* Mute Toggle */}
          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={isMuted ? "Unmute sound" : "Mute sound"}
            className={`flex items-center justify-center rounded-full p-3 sm:p-3.5 shadow-lg border-2 active:scale-95 transition-all cursor-pointer ${
              isMuted
                ? "bg-rose-500 border-rose-300 text-white"
                : "bg-white/95 border-slate-200 text-slate-800 hover:bg-slate-50"
            }`}
          >
            {isMuted ? (
              <VolumeX className="w-6 h-6 stroke-[2.5]" />
            ) : (
              <Volume2 className="w-6 h-6 text-emerald-600 stroke-[2.5]" />
            )}
          </button>
        </div>
      </header>

      {/* Optional Game-Specific Floating Action Button above Speech Banner */}
      {audioUnlocked && overlayAction && (
        <div className="pointer-events-none fixed bottom-20 left-0 right-0 z-20 flex justify-center px-4">
          <div className="pointer-events-auto">{overlayAction}</div>
        </div>
      )}

      {/* Bottom Speech Bubble Banner (Non-blocking, clickable to replay) */}
      {audioUnlocked && currentInstruction && (
        <div className="pointer-events-none fixed bottom-3 left-0 right-0 z-20 flex justify-center px-4">
          <button
            type="button"
            onClick={handleReplayAudio}
            className="pointer-events-auto flex items-center gap-2.5 rounded-full bg-white/95 hover:bg-white px-5 py-2.5 shadow-xl border-2 border-sky-200 text-slate-800 font-extrabold text-sm sm:text-base active:scale-95 transition-all cursor-pointer"
          >
            <Volume2 className="w-5 h-5 text-sky-500 shrink-0" />
            <span>{currentInstruction}</span>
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
