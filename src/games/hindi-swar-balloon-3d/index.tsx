"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { RoundedBox, Text } from "@react-three/drei";
import * as THREE from "three";
import { GameLayout } from "@/components/game-shell/GameLayout";
import { useGameStore } from "@/store/useGameStore";
import { sfx } from "@/lib/soundEffects";
import { speakText } from "@/components/game-shell/VoicePrompt";

interface SwarItem {
  letter: string;
  word: string;
  emoji: string;
  spoken: string;
}

const SWAR_LIST: SwarItem[] = [
  { letter: "अ", word: "Anar (Pomegranate)", emoji: "🍎", spoken: "अ से अनार" },
  { letter: "आ", word: "Aam (Mango)", emoji: "🥭", spoken: "आ से आम" },
  { letter: "इ", word: "Imli (Tamarind)", emoji: "🌰", spoken: "इ से इमली" },
  { letter: "ई", word: "Eekh (Sugarcane)", emoji: "🎋", spoken: "ई से ईख" },
  { letter: "उ", word: "Ullu (Owl)", emoji: "🦉", spoken: "उ से उल्लू" },
  { letter: "ऊ", word: "Oon (Wool)", emoji: "🧶", spoken: "ऊ से ऊन" },
  { letter: "ए", word: "Edi (Heel)", emoji: "🦶", spoken: "ए से एड़ी" },
  { letter: "ओ", word: "Okhli (Mortar)", emoji: "🥣", spoken: "ओ से ओखली" },
];

const BALLOON_COLORS = ["#ef4444", "#0ea5e9", "#f59e0b", "#8b5cf6"];

function SwarBalloon({
  letter,
  color,
  position,
  isPopped,
  isShaking,
  disabled,
  onPick,
}: {
  letter: string;
  color: string;
  position: [number, number, number];
  isPopped: boolean;
  isShaking: boolean;
  disabled: boolean;
  onPick: () => void;
}) {
  const ref = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useFrame(({ clock }, delta) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    const bob = Math.sin(t * 1.8 + position[0]) * 0.16;
    const targetY = isPopped ? position[1] + 2.8 : position[1] + bob;
    ref.current.position.y = THREE.MathUtils.lerp(ref.current.position.y, targetY, Math.min(1, delta * 6));
    ref.current.rotation.z = isShaking ? Math.sin(t * 32) * 0.18 : Math.sin(t * 1.2 + position[0]) * 0.04;
    const targetScale = hovered && !disabled ? 1.12 : 1.0;
    ref.current.scale.setScalar(THREE.MathUtils.lerp(ref.current.scale.x, targetScale, Math.min(1, delta * 10)));
  });

  const handleDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (!disabled) onPick();
  };

  return (
    <group
      ref={ref}
      position={position}
      onPointerOver={(e) => {
        e.stopPropagation();
        if (!disabled) {
          setHovered(true);
          document.body.style.cursor = "pointer";
        }
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "auto";
      }}
      onPointerDown={handleDown}
    >
      {/* Hitbox */}
      <mesh visible={false}>
        <sphereGeometry args={[1.2, 12, 12]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
      {/* Balloon String */}
      <mesh position={[0, -1.65, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 1.5, 6]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
      </mesh>
      {/* Glossy Balloon Sphere */}
      <mesh scale={[1.0, 1.18, 0.96]} castShadow>
        <sphereGeometry args={[0.92, 26, 26]} />
        <meshStandardMaterial color={isPopped ? "#22c55e" : color} roughness={0.28} metalness={0.08} />
      </mesh>
      {/* White Knot at Bottom */}
      <mesh position={[0, -1.06, 0]}>
        <coneGeometry args={[0.14, 0.22, 8]} />
        <meshStandardMaterial color={isPopped ? "#22c55e" : color} roughness={0.4} />
      </mesh>
      {/* Crisp Devanagari Swar */}
      <Text
        position={[0, 0.06, 0.95]}
        fontSize={0.92}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.04}
        outlineColor="#0f172a"
      >
        {letter}
      </Text>
    </group>
  );
}

export default function HindiSwarBalloonGame() {
  const round = useGameStore((s) => s.round);
  const isMuted = useGameStore((s) => s.isMuted);
  const addStar = useGameStore((s) => s.addStar);
  const nextRound = useGameStore((s) => s.nextRound);
  const setInstruction = useGameStore((s) => s.setInstruction);
  const setCelebrationMessage = useGameStore((s) => s.setCelebrationMessage);

  const target = SWAR_LIST[(round - 1) % SWAR_LIST.length];
  const [solved, setSolved] = useState(false);
  const [wrongLetter, setWrongLetter] = useState<string | null>(null);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const options = useMemo(() => {
    const others = SWAR_LIST.filter((s) => s.letter !== target.letter)
      .sort(() => Math.random() - 0.5)
      .slice(0, 2);
    return [target, ...others].sort(() => Math.random() - 0.5);
  }, [target]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  useEffect(() => {
    setSolved(false);
    setWrongLetter(null);
    setInstruction(
      `Tap the balloon for ${target.letter} — ${target.word}!`,
      true,
      `Find the Hindi letter ${target.word}`
    );
  }, [target, setInstruction]);

  const handlePick = (item: SwarItem) => {
    if (solved) return;
    sfx.unlock();

    if (item.letter === target.letter) {
      setSolved(true);
      sfx.playSuccess();
      speakText(`Shabash! ${item.spoken}!`, isMuted);
      setCelebrationMessage(`${item.emoji} ${item.letter} — ${item.word}!`);

      const t1 = setTimeout(() => {
        addStar(1);
        sfx.playStar();
      }, 800);
      const t2 = setTimeout(() => {
        setCelebrationMessage(null);
        nextRound();
      }, 2400);
      timersRef.current.push(t1, t2);
    } else {
      setWrongLetter(item.letter);
      sfx.playTryAgain();
      speakText("Try another balloon!", isMuted);
      const t1 = setTimeout(() => setWrongLetter(null), 700);
      timersRef.current.push(t1);
    }
  };

  const hintPill = (
    <div className="flex items-center gap-2.5 rounded-full bg-white/95 px-5 py-2 shadow-xl border-4 border-amber-300">
      <span className="text-3xl">{target.emoji}</span>
      <span className="text-lg font-black text-slate-800">{target.word}</span>
    </div>
  );

  return (
    <GameLayout
      title="Hindi Swar Balloon 3D"
      cameraPosition={[0, 0.8, 9.6]}
      cameraFov={44}
      skyColor="#bae6fd"
      overlayAction={hintPill}
    >
      <fog attach="fog" args={["#bae6fd", 32, 70]} />
      <ambientLight intensity={0.8} />
      <hemisphereLight args={["#ffffff", "#86efac", 0.7]} />
      <directionalLight position={[6, 12, 8]} intensity={1.4} castShadow />

      {/* Festive Meadow Floor */}
      <RoundedBox args={[44, 0.4, 24]} radius={0.1} position={[0, -3.2, 0]} receiveShadow>
        <meshStandardMaterial color="#65c466" roughness={0.95} />
      </RoundedBox>

      {/* 3 Floating Swar Balloons */}
      {options.map((opt, idx) => (
        <SwarBalloon
          key={`${round}-${opt.letter}`}
          letter={opt.letter}
          color={BALLOON_COLORS[idx % BALLOON_COLORS.length]}
          position={[(idx - 1) * 2.85, 0.2, 0]}
          isPopped={solved && opt.letter === target.letter}
          isShaking={wrongLetter === opt.letter}
          disabled={solved}
          onPick={() => handlePick(opt)}
        />
      ))}
    </GameLayout>
  );
}
