"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { ContactShadows, RoundedBox, Text } from "@react-three/drei";
import * as THREE from "three";
import { GameLayout } from "@/components/game-shell/GameLayout";
import { useGameStore } from "@/store/useGameStore";
import { sfx } from "@/lib/soundEffects";
import { speakText } from "@/components/game-shell/VoicePrompt";

interface ColorRecipe {
  aName: string;
  aHex: string;
  bName: string;
  bHex: string;
  resultName: string;
  resultHex: string;
  options: { name: string; hex: string }[];
}

const RECIPES: ColorRecipe[] = [
  {
    aName: "Red",
    aHex: "#ef4444",
    bName: "Yellow",
    bHex: "#facc15",
    resultName: "Orange",
    resultHex: "#f97316",
    options: [
      { name: "Orange", hex: "#f97316" },
      { name: "Green", hex: "#22c55e" },
      { name: "Purple", hex: "#8b5cf6" },
      { name: "Blue", hex: "#2563eb" },
    ],
  },
  {
    aName: "Blue",
    aHex: "#2563eb",
    bName: "Yellow",
    bHex: "#facc15",
    resultName: "Green",
    resultHex: "#22c55e",
    options: [
      { name: "Orange", hex: "#f97316" },
      { name: "Pink", hex: "#ec4899" },
      { name: "Green", hex: "#22c55e" },
      { name: "Brown", hex: "#92400e" },
    ],
  },
  {
    aName: "Red",
    aHex: "#ef4444",
    bName: "Blue",
    bHex: "#2563eb",
    resultName: "Purple",
    resultHex: "#8b5cf6",
    options: [
      { name: "Yellow", hex: "#facc15" },
      { name: "Purple", hex: "#8b5cf6" },
      { name: "Green", hex: "#22c55e" },
      { name: "Orange", hex: "#f97316" },
    ],
  },
  {
    aName: "Red",
    aHex: "#ef4444",
    bName: "White",
    bHex: "#f8fafc",
    resultName: "Pink",
    resultHex: "#f472b6",
    options: [
      { name: "Pink", hex: "#f472b6" },
      { name: "Orange", hex: "#f97316" },
      { name: "Purple", hex: "#8b5cf6" },
      { name: "Gray", hex: "#94a3b8" },
    ],
  },
  {
    aName: "Black",
    aHex: "#1e293b",
    bName: "White",
    bHex: "#f8fafc",
    resultName: "Gray",
    resultHex: "#94a3b8",
    options: [
      { name: "Brown", hex: "#92400e" },
      { name: "Blue", hex: "#2563eb" },
      { name: "Gray", hex: "#94a3b8" },
      { name: "Green", hex: "#22c55e" },
    ],
  },
];

function GlassPaintJar({
  position,
  color,
  label,
  isResult = false,
  bubbling = false,
}: {
  position: [number, number, number];
  color: string;
  label: string;
  isResult?: boolean;
  bubbling?: boolean;
}) {
  const b1 = useRef<THREE.Mesh>(null);
  const b2 = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (bubbling && b1.current && b2.current) {
      b1.current.position.y = 0.8 + ((t * 1.1) % 1.1);
      b2.current.position.y = 0.8 + (((t * 1.1) + 0.55) % 1.1);
    }
  });

  const radius = isResult ? 1.0 : 0.78;
  const height = isResult ? 2.1 : 1.7;

  return (
    <group position={position}>
      {/* Glossy Glass Outer Jar */}
      <mesh position={[0, height / 2, 0]} castShadow>
        <cylinderGeometry args={[radius, radius, height, 32]} />
        <meshStandardMaterial
          color="#e0f2fe"
          transparent
          opacity={0.3}
          roughness={0.12}
          metalness={0.15}
        />
      </mesh>
      {/* Glass Rim */}
      <mesh position={[0, height + 0.04, 0]}>
        <torusGeometry args={[radius, 0.06, 12, 32]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.18} metalness={0.2} />
      </mesh>
      {/* Liquid Paint Inside */}
      <mesh position={[0, height * 0.36, 0]}>
        <cylinderGeometry args={[radius * 0.9, radius * 0.9, height * 0.66, 28]} />
        <meshStandardMaterial color={color} roughness={0.22} metalness={0.05} />
      </mesh>
      {/* Bubbles on Mix */}
      {bubbling && (
        <>
          <mesh ref={b1} position={[-0.25, 1.1, 0.25]}>
            <sphereGeometry args={[0.14, 12, 12]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.78} />
          </mesh>
          <mesh ref={b2} position={[0.28, 1.35, -0.15]}>
            <sphereGeometry args={[0.11, 12, 12]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.72} />
          </mesh>
        </>
      )}
      {/* Label Underneath */}
      <Text
        position={[0, -0.45, radius + 0.25]}
        fontSize={0.4}
        color="#1e293b"
        anchorX="center"
        anchorY="middle"
      >
        {label}
      </Text>
    </group>
  );
}

export default function ColorMixLabGame() {
  const round = useGameStore((s) => s.round);
  const isMuted = useGameStore((s) => s.isMuted);
  const addStar = useGameStore((s) => s.addStar);
  const nextRound = useGameStore((s) => s.nextRound);
  const setInstruction = useGameStore((s) => s.setInstruction);
  const setCelebrationMessage = useGameStore((s) => s.setCelebrationMessage);

  const recipe = RECIPES[(round - 1) % RECIPES.length];
  const [solved, setSolved] = useState(false);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  useEffect(() => {
    setSolved(false);
    setInstruction(
      `What color do ${recipe.aName} and ${recipe.bName} make?`,
      true
    );
  }, [recipe, setInstruction]);

  const handleGuess = (name: string) => {
    if (solved) return;
    sfx.unlock();

    if (name === recipe.resultName) {
      setSolved(true);
      sfx.playSuccess();
      speakText(
        `Magic! ${recipe.aName} and ${recipe.bName} make ${recipe.resultName}!`,
        isMuted
      );
      setCelebrationMessage(
        `🧪 ${recipe.aName} + ${recipe.bName} = ${recipe.resultName}!`
      );

      const t1 = setTimeout(() => {
        addStar(1);
        sfx.playStar();
      }, 850);

      const t2 = setTimeout(() => {
        setCelebrationMessage(null);
        nextRound();
      }, 2400);

      timersRef.current.push(t1, t2);
    } else {
      sfx.playTryAgain();
      speakText("Not quite! Try another color!", isMuted);
    }
  };

  const swatchButtons = (
    <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 rounded-3xl bg-white/95 px-4 py-2.5 shadow-2xl border-4 border-sky-200">
      {recipe.options.map((opt) => (
        <button
          key={opt.name}
          type="button"
          onClick={() => handleGuess(opt.name)}
          disabled={solved}
          className="flex items-center gap-2 rounded-full bg-slate-50 hover:bg-amber-50 border-2 border-slate-200 hover:border-amber-300 px-4 py-2 font-black text-slate-800 shadow-sm active:scale-95 disabled:opacity-60 transition-all cursor-pointer"
        >
          <span
            className="w-7 h-7 rounded-full border-2 border-white shadow"
            style={{ backgroundColor: opt.hex }}
          />
          <span className="text-sm sm:text-base">{opt.name}</span>
        </button>
      ))}
    </div>
  );

  return (
    <GameLayout
      title="Color Mix Lab 3D"
      cameraPosition={[0, 2.5, 9.2]}
      cameraFov={44}
      skyColor="#f0f9ff"
      overlayAction={swatchButtons}
    >
      <ambientLight intensity={0.82} />
      <hemisphereLight args={["#ffffff", "#bae6fd", 0.68]} />
      <directionalLight position={[6, 12, 8]} intensity={1.4} castShadow shadow-mapSize={[2048, 2048]} />

      {/* Bright Art/Science Lab Table */}
      <RoundedBox args={[10.5, 0.42, 4.8]} radius={0.1} position={[0, -0.22, 0]} receiveShadow castShadow>
        <meshStandardMaterial color="#b45309" roughness={0.74} />
      </RoundedBox>
      <RoundedBox args={[10.1, 0.08, 4.4]} radius={0.05} position={[0, 0.0, 0]} receiveShadow>
        <meshStandardMaterial color="#f8fafc" roughness={0.62} />
      </RoundedBox>
      <ContactShadows position={[0, 0.06, 0]} opacity={0.3} scale={11} blur={2.2} far={4} />

      <GlassPaintJar position={[-3.15, 0.04, 0]} color={recipe.aHex} label={recipe.aName} />
      <Text position={[-1.85, 0.95, 0.2]} fontSize={0.9} color="#0284c7" anchorX="center" anchorY="middle">
        +
      </Text>
      <GlassPaintJar position={[-0.6, 0.04, 0]} color={recipe.bHex} label={recipe.bName} />
      <Text position={[0.75, 0.95, 0.2]} fontSize={0.9} color="#0284c7" anchorX="center" anchorY="middle">
        =
      </Text>
      <GlassPaintJar
        position={[2.4, 0.04, 0]}
        color={solved ? recipe.resultHex : "#e2e8f0"}
        label={solved ? recipe.resultName : "?"}
        isResult
        bubbling={solved}
      />
    </GameLayout>
  );
}
