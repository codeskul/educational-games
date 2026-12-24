"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { ContactShadows, RoundedBox, Text } from "@react-three/drei";
import * as THREE from "three";
import { GameLayout } from "@/components/game-shell/GameLayout";
import { useGameStore } from "@/store/useGameStore";
import { sfx } from "@/lib/soundEffects";
import { speakText } from "@/components/game-shell/VoicePrompt";

const NOTES = [
  { name: "C", freq: 261.63, color: "#ef4444", len: 3.6 },
  { name: "D", freq: 293.66, color: "#f97316", len: 3.35 },
  { name: "E", freq: 329.63, color: "#facc15", len: 3.1 },
  { name: "F", freq: 349.23, color: "#22c55e", len: 2.85 },
  { name: "G", freq: 392.0, color: "#0ea5e9", len: 2.6 },
  { name: "A", freq: 440.0, color: "#6366f1", len: 2.35 },
  { name: "B", freq: 493.88, color: "#a855f7", len: 2.1 },
];

// Lightweight Web Audio API marimba tone
let sharedAudioCtx: AudioContext | null = null;
function playNoteTone(freq: number) {
  if (typeof window === "undefined") return;
  if (!sharedAudioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (AudioCtx) sharedAudioCtx = new AudioCtx();
  }
  if (!sharedAudioCtx) return;
  if (sharedAudioCtx.state === "suspended") {
    sharedAudioCtx.resume().catch(() => {});
  }
  const now = sharedAudioCtx.currentTime;
  const osc = sharedAudioCtx.createOscillator();
  const gain = sharedAudioCtx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(0.32, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
  osc.connect(gain);
  gain.connect(sharedAudioCtx.destination);
  osc.start(now);
  osc.stop(now + 0.58);
}

function XylophoneBar({
  note,
  index,
  active,
  onHit,
}: {
  note: (typeof NOTES)[number];
  index: number;
  active: boolean;
  onHit: () => void;
}) {
  const ref = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((_, delta) => {
    if (!ref.current) return;
    const targetY = active ? -0.06 : hovered ? 0.14 : 0.08;
    ref.current.position.y = THREE.MathUtils.lerp(
      ref.current.position.y,
      targetY,
      Math.min(1, delta * 18)
    );
  });

  const x = (index - (NOTES.length - 1) / 2) * 1.18;

  const handleDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    onHit();
  };

  return (
    <group
      ref={ref}
      position={[x, 0.08, 0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "auto";
      }}
      onPointerDown={handleDown}
    >
      {/* Rainbow Wooden Bar */}
      <RoundedBox
        args={[0.98, 0.24, note.len]}
        radius={0.08}
        smoothness={3}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color={note.color}
          emissive={active ? "#ffffff" : "#000000"}
          emissiveIntensity={active ? 0.45 : 0}
          roughness={0.32}
        />
      </RoundedBox>
      {/* Brass Holding Pins */}
      <mesh position={[0, 0.14, note.len * 0.34]}>
        <cylinderGeometry args={[0.06, 0.06, 0.05, 12]} />
        <meshStandardMaterial color="#fbbf24" metalness={0.8} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.14, -note.len * 0.34]}>
        <cylinderGeometry args={[0.06, 0.06, 0.05, 12]} />
        <meshStandardMaterial color="#fbbf24" metalness={0.8} roughness={0.25} />
      </mesh>
      {/* Note Name */}
      <Text
        position={[0, 0.15, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.44}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.035}
        outlineColor="#1e293b"
        depthOffset={-1}
      >
        {note.name}
      </Text>
    </group>
  );
}

export default function RainbowXylophoneGame() {
  const round = useGameStore((s) => s.round);
  const isMuted = useGameStore((s) => s.isVoiceMuted);
  const isSfxMuted = useGameStore((s) => s.isSfxMuted);
  const addStar = useGameStore((s) => s.addStar);
  const nextRound = useGameStore((s) => s.nextRound);
  const setInstruction = useGameStore((s) => s.setInstruction);
  const setCelebrationMessage = useGameStore((s) => s.setCelebrationMessage);

  const [mode, setMode] = useState<"free" | "melody">("melody");
  const [pattern, setPattern] = useState<number[]>([0, 2, 4]);
  const [inputSeq, setInputSeq] = useState<number[]>([]);
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [isPlayingDemo, setIsPlayingDemo] = useState(false);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const playDemo = useCallback(
    (seq: number[]) => {
      clearTimers();
      setIsPlayingDemo(true);
      seq.forEach((noteIdx, step) => {
        const tOn = setTimeout(() => {
          setActiveIdx(noteIdx);
          if (!isSfxMuted) playNoteTone(NOTES[noteIdx].freq);
        }, step * 600 + 250);
        const tOff = setTimeout(() => {
          setActiveIdx(null);
        }, step * 600 + 680);
        timersRef.current.push(tOn, tOff);
      });
      const tEnd = setTimeout(() => {
        setIsPlayingDemo(false);
      }, seq.length * 600 + 350);
      timersRef.current.push(tEnd);
    },
    [clearTimers, isSfxMuted]
  );

  useEffect(() => {
    if (mode === "free") {
      setInstruction("Tap any rainbow key to play music!", true);
    } else {
      setInstruction("Listen to the song, then tap the matching keys!", true);
      playDemo(pattern);
    }
  }, [mode, pattern, playDemo, setInstruction]);

  const handleHit = (idx: number) => {
    if (isPlayingDemo && mode === "melody") return;
    sfx.unlock();
    if (!isSfxMuted) playNoteTone(NOTES[idx].freq);
    setActiveIdx(idx);
    const tOff = setTimeout(() => setActiveIdx(null), 220);
    timersRef.current.push(tOff);

    if (mode === "free") return;

    const expected = pattern[inputSeq.length];
    if (idx === expected) {
      const nextInput = [...inputSeq, idx];
      setInputSeq(nextInput);

      if (nextInput.length === pattern.length) {
        sfx.playSuccess();
        speakText("Bravo! You played the melody!", isMuted);
        setCelebrationMessage("🎵 Bravo! Great melody!");

        const t1 = setTimeout(() => {
          addStar(1);
          sfx.playStar();
        }, 500);
        const t2 = setTimeout(() => {
          setCelebrationMessage(null);
          setInputSeq([]);
          const len = Math.min(4, 2 + Math.floor(round / 2));
          const newPat = Array.from({ length: len }, () =>
            Math.floor(Math.random() * NOTES.length)
          );
          setPattern(newPat);
          nextRound();
        }, 2000);
        timersRef.current.push(t1, t2);
      }
    } else {
      sfx.playTryAgain();
      speakText("Let's listen again!", isMuted);
      setInputSeq([]);
      const tReplay = setTimeout(() => playDemo(pattern), 900);
      timersRef.current.push(tReplay);
    }
  };

  const modeToggle = (
    <div className="flex items-center gap-1.5 rounded-full bg-white/90 p-1.5 shadow-md border-2 border-white">
      <button
        type="button"
        onClick={() => {
          sfx.unlock();
          sfx.playPop();
          setInputSeq([]);
          setMode("melody");
        }}
        className={`rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-black cursor-pointer ${
          mode === "melody" ? "bg-violet-500 text-white shadow" : "text-slate-600"
        }`}
      >
        Follow Song
      </button>
      <button
        type="button"
        onClick={() => {
          clearTimers();
          sfx.unlock();
          sfx.playPop();
          setIsPlayingDemo(false);
          setMode("free");
        }}
        className={`rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-black cursor-pointer ${
          mode === "free" ? "bg-pink-500 text-white shadow" : "text-slate-600"
        }`}
      >
        Free Play
      </button>
    </div>
  );

  const hearSongBtn =
    mode === "melody" ? (
      <button
        type="button"
        onClick={() => playDemo(pattern)}
        disabled={isPlayingDemo}
        className="flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 px-6 py-3 text-white font-black text-base shadow-xl border-4 border-white active:scale-95 disabled:opacity-60 cursor-pointer"
      >
        <span className="text-xl">🎶</span>
        <span>
          Hear Song ({inputSeq.length}/{pattern.length})
        </span>
      </button>
    ) : undefined;

  return (
    <GameLayout
      title="Rainbow Xylophone 3D"
      cameraPosition={[0, 5.8, 7.6]}
      cameraFov={44}
      skyColor="#fdf2f8"
      headerExtra={modeToggle}
      overlayAction={hearSongBtn}
    >
      <ambientLight intensity={0.82} />
      <hemisphereLight args={["#ffffff", "#fbcfe8", 0.65]} />
      <directionalLight position={[6, 12, 8]} intensity={1.4} castShadow shadow-mapSize={[2048, 2048]} />

      {/* Natural Wooden Xylophone Frame Rails */}
      <RoundedBox args={[9.2, 0.34, 0.4]} radius={0.08} position={[0, -0.25, 0.85]} castShadow receiveShadow>
        <meshStandardMaterial color="#92400e" roughness={0.76} />
      </RoundedBox>
      <RoundedBox args={[9.2, 0.34, 0.4]} radius={0.08} position={[0, -0.25, -0.85]} castShadow receiveShadow>
        <meshStandardMaterial color="#92400e" roughness={0.76} />
      </RoundedBox>

      {/* Music Table */}
      <RoundedBox args={[11.2, 0.35, 6.2]} radius={0.12} position={[0, -0.65, 0]} receiveShadow>
        <meshStandardMaterial color="#fde68a" roughness={0.84} />
      </RoundedBox>
      <ContactShadows position={[0, -0.46, 0]} opacity={0.34} scale={12} blur={2.4} far={3} />

      {/* Glossy Rainbow Keys */}
      {NOTES.map((note, idx) => (
        <XylophoneBar
          key={note.name}
          note={note}
          index={idx}
          active={activeIdx === idx}
          onHit={() => handleHit(idx)}
        />
      ))}
    </GameLayout>
  );
}
