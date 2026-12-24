"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ContactShadows, RoundedBox } from "@react-three/drei";
import { GameLayout } from "@/components/game-shell/GameLayout";
import { useGameStore } from "@/store/useGameStore";
import { sfx } from "@/lib/soundEffects";
import { speakText } from "@/components/game-shell/VoicePrompt";

type StepId = "seed" | "water" | "sun" | "bloom";

const STEPS: { id: StepId; label: string; emoji: string; prompt: string; doneText: string }[] = [
  {
    id: "seed",
    label: "Plant Seed",
    emoji: "🌰",
    prompt: "First, tap Plant Seed to put a seed in the soil!",
    doneText: "Seed planted in cozy soil!",
  },
  {
    id: "water",
    label: "Give Water",
    emoji: "💧",
    prompt: "Now tap Give Water to help the seed wake up!",
    doneText: "A tiny green sprout is growing!",
  },
  {
    id: "sun",
    label: "Give Sunlight",
    emoji: "☀️",
    prompt: "Tap Give Sunlight so the plant can make food!",
    doneText: "Look! The stem and leaves grew tall!",
  },
  {
    id: "bloom",
    label: "Bloom Flower",
    emoji: "🌸",
    prompt: "Tap Bloom Flower to see your happy flower!",
    doneText: "Yay! Your flower bloomed in full color!",
  },
];

const FLOWER_COLORS = ["#f43f5e", "#f59e0b", "#a855f7", "#ec4899", "#0ea5e9"];

export default function GrowAPlantGame() {
  const round = useGameStore((s) => s.round);
  const isMuted = useGameStore((s) => s.isMuted);
  const addStar = useGameStore((s) => s.addStar);
  const nextRound = useGameStore((s) => s.nextRound);
  const setInstruction = useGameStore((s) => s.setInstruction);
  const setCelebrationMessage = useGameStore((s) => s.setCelebrationMessage);

  const [stage, setStage] = useState(0); // 0..4
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const flowerColor = FLOWER_COLORS[(round - 1) % FLOWER_COLORS.length];

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  useEffect(() => {
    if (stage < STEPS.length) {
      setInstruction(STEPS[stage].prompt, true);
    }
  }, [stage, setInstruction]);

  const handleAction = (stepIdx: number) => {
    if (stage >= STEPS.length) return;
    sfx.unlock();

    if (stepIdx === stage) {
      const nextStage = stage + 1;
      setStage(nextStage);
      sfx.playPop();
      speakText(STEPS[stepIdx].doneText, isMuted);

      if (nextStage === STEPS.length) {
        sfx.playSuccess();
        setCelebrationMessage("🌻 Your flower bloomed!");

        const t1 = setTimeout(() => {
          addStar(1);
          sfx.playStar();
        }, 850);
        const t2 = setTimeout(() => {
          setCelebrationMessage(null);
          setStage(0);
          nextRound();
        }, 2800);
        timersRef.current.push(t1, t2);
      }
    } else {
      sfx.playTryAgain();
      speakText(`Try ${STEPS[stage].label} first!`, isMuted);
    }
  };

  const actionBar = (
    <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 rounded-3xl bg-white/95 px-3 py-2 sm:px-4 sm:py-2.5 shadow-2xl border-4 border-emerald-200 max-w-[96vw]">
      {STEPS.map((step, idx) => {
        const done = idx < stage;
        const current = idx === stage;
        return (
          <button
            key={step.id}
            type="button"
            disabled={done || stage >= STEPS.length}
            onClick={() => handleAction(idx)}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 sm:px-5 sm:py-2.5 text-xs sm:text-sm font-black transition-all cursor-pointer ${
              done
                ? "bg-emerald-100 text-emerald-700 cursor-default"
                : current
                ? "bg-gradient-to-r from-amber-400 to-orange-500 text-white shadow-lg scale-105 animate-pulse"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            <span className="text-base sm:text-lg">{step.emoji}</span>
            <span>{step.label}</span>
          </button>
        );
      })}
    </div>
  );

  return (
    <GameLayout
      title="Grow a Plant 3D"
      cameraPosition={[0, 2.2, 8.6]}
      cameraFov={44}
      skyColor={stage >= 3 ? "#bae6fd" : "#e0f2fe"}
      overlayAction={actionBar}
    >
      <ambientLight intensity={stage >= 3 ? 0.92 : 0.7} />
      <hemisphereLight args={["#fffbeb", "#4ade80", 0.7]} />
      <directionalLight position={[6, 12, 8]} intensity={stage >= 3 ? 1.8 : 1.1} castShadow shadow-mapSize={[2048, 2048]} />

      {/* Sun appears bright when sunlight step is active */}
      {stage >= 3 && (
        <mesh position={[3.2, 2.65, -2.5]}>
          <sphereGeometry args={[0.92, 24, 24]} />
          <meshBasicMaterial color="#fde047" />
        </mesh>
      )}

      {/* Sunny Windowsill Table */}
      <RoundedBox args={[8.4, 0.36, 4.4]} radius={0.1} position={[0, -1.65, 0]} receiveShadow>
        <meshStandardMaterial color="#d97706" roughness={0.78} />
      </RoundedBox>
      <ContactShadows position={[0, -1.46, 0]} opacity={0.34} scale={8} blur={2.4} far={4} />

      {/* Terracotta Garden Pot */}
      <group position={[0, -0.75, 0]}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[1.3, 0.95, 1.45, 28]} />
          <meshStandardMaterial color="#c2410c" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.68, 0]} castShadow>
          <cylinderGeometry args={[1.42, 1.38, 0.24, 28]} />
          <meshStandardMaterial color="#ea580c" roughness={0.78} />
        </mesh>
        {/* Soil */}
        <mesh position={[0, 0.72, 0]} receiveShadow>
          <cylinderGeometry args={[1.22, 1.22, 0.1, 24]} />
          <meshStandardMaterial color={stage >= 2 ? "#451a03" : "#78350f"} roughness={0.95} />
        </mesh>

        {/* Stage 1: Seed */}
        {stage === 1 && (
          <mesh position={[0, 0.85, 0]} castShadow>
            <sphereGeometry args={[0.18, 14, 14]} />
            <meshStandardMaterial color="#a16207" roughness={0.75} />
          </mesh>
        )}

        {/* Stage 2+: Green Sprout */}
        {stage >= 2 && (
          <group position={[0, 0.78, 0]}>
            <mesh position={[0, stage >= 3 ? 0.9 : 0.35, 0]} castShadow>
              <cylinderGeometry args={[0.08, 0.12, stage >= 3 ? 1.8 : 0.7, 12]} />
              <meshStandardMaterial color="#16a34a" roughness={0.72} />
            </mesh>
            {/* Leaves */}
            <mesh position={[-0.36, stage >= 3 ? 0.85 : 0.45, 0]} rotation={[0, 0, 0.6]} scale={[1.3, 0.55, 0.7]} castShadow>
              <sphereGeometry args={[0.32, 14, 14]} />
              <meshStandardMaterial color="#22c55e" roughness={0.7} />
            </mesh>
            <mesh position={[0.36, stage >= 3 ? 1.05 : 0.5, 0]} rotation={[0, 0, -0.6]} scale={[1.3, 0.55, 0.7]} castShadow>
              <sphereGeometry args={[0.32, 14, 14]} />
              <meshStandardMaterial color="#4ade80" roughness={0.7} />
            </mesh>
          </group>
        )}

        {/* Stage 4: Full Blooming Flower */}
        {stage >= 4 && (
          <group position={[0, 2.75, 0]}>
            <mesh castShadow>
              <sphereGeometry args={[0.36, 18, 18]} />
              <meshStandardMaterial color="#facc15" roughness={0.45} />
            </mesh>
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const a = (i / 6) * Math.PI * 2;
              return (
                <mesh key={i} position={[Math.cos(a) * 0.52, Math.sin(a) * 0.52, -0.05]} castShadow>
                  <sphereGeometry args={[0.3, 16, 16]} />
                  <meshStandardMaterial color={flowerColor} roughness={0.4} />
                </mesh>
              );
            })}
          </group>
        )}
      </group>
    </GameLayout>
  );
}
