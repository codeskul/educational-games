"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox, Text } from "@react-three/drei";
import * as THREE from "three";
import { GameLayout } from "@/components/game-shell/GameLayout";
import { useGameStore, type AgeGroup } from "@/store/useGameStore";
import { sfx } from "@/lib/soundEffects";
import { speakText } from "@/components/game-shell/VoicePrompt";
import type { GameComponentProps } from "@/config/gamesRegistry";

type CompareOp = "<" | "=" | ">";

const LEVELS: AgeGroup[] = ["KG", "Std 1"];

function generatePair(ageGroup: AgeGroup): [number, number] {
  const max = ageGroup === "KG" ? 6 : 10;
  const equalChance = Math.random() < 0.22;
  const a = Math.floor(Math.random() * max) + 1;
  const b = equalChance ? a : Math.floor(Math.random() * max) + 1;
  return [a, b];
}

function MangoPile({ count, xCenter }: { count: number; xCenter: number }) {
  const cols = 3;
  return (
    <group position={[xCenter, 0, 0]}>
      {/* Lush Green Lily Pad */}
      <mesh position={[0, -0.1, 0]} receiveShadow>
        <cylinderGeometry args={[1.95, 1.95, 0.16, 32]} />
        <meshStandardMaterial color="#16a34a" roughness={0.78} />
      </mesh>
      <mesh position={[0, -0.02, 0]} receiveShadow>
        <cylinderGeometry args={[1.75, 1.75, 0.06, 28]} />
        <meshStandardMaterial color="#22c55e" roughness={0.75} />
      </mesh>

      {/* Glossy 3D Mangoes */}
      {Array.from({ length: count }).map((_, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const x = (col - 1) * 0.72;
        const z = (row - Math.floor((count - 1) / cols) / 2) * 0.72;
        const y = 0.28 + (idx % 2) * 0.03;
        return (
          <group key={idx} position={[x, y, z]}>
            <mesh scale={[1.0, 0.85, 1.18]} castShadow>
              <sphereGeometry args={[0.28, 18, 18]} />
              <meshStandardMaterial color="#f59e0b" roughness={0.35} />
            </mesh>
            <mesh position={[0, 0.24, -0.12]} rotation={[0.4, 0, 0]}>
              <boxGeometry args={[0.14, 0.04, 0.22]} />
              <meshStandardMaterial color="#15803d" roughness={0.65} />
            </mesh>
          </group>
        );
      })}

      {/* Count Sign */}
      <Text
        position={[0, 1.45, -0.4]}
        fontSize={0.9}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.07}
        outlineColor="#0369a1"
      >
        {count}
      </Text>
    </group>
  );
}

function LotusFlower({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, -0.04, 0]}>
        <cylinderGeometry args={[0.42, 0.42, 0.05, 16]} />
        <meshStandardMaterial color="#15803d" roughness={0.78} />
      </mesh>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.14, 0.08, Math.sin(a) * 0.14]} rotation={[0.5, -a, 0]}>
            <coneGeometry args={[0.1, 0.24, 6]} />
            <meshStandardMaterial color="#f472b6" roughness={0.55} />
          </mesh>
        );
      })}
      <mesh position={[0, 0.08, 0]}>
        <sphereGeometry args={[0.09, 10, 10]} />
        <meshStandardMaterial color="#fde047" roughness={0.4} />
      </mesh>
    </group>
  );
}

function PondShoreline() {
  return (
    <group>
      {/* Grassy Distant Bank pushed back clear of lily pads */}
      <mesh position={[0, -0.1, -8.4]} scale={[5.0, 0.52, 1.5]} receiveShadow>
        <sphereGeometry args={[3.5, 24, 16]} />
        <meshStandardMaterial color="#4ade80" roughness={0.92} />
      </mesh>
      {/* Blooming Pink Lotuses */}
      <LotusFlower position={[-2.2, -0.16, -2.5]} />
      <LotusFlower position={[2.6, -0.16, -2.7]} />
      <LotusFlower position={[-5.4, -0.16, 1.6]} />
      <LotusFlower position={[5.6, -0.16, 1.4]} />
      {/* Cattail Reeds firmly rooted in the water in front of the bank */}
      {[-5.8, -5.3, -4.9, 4.9, 5.4, 5.8].map((x, i) => (
        <group key={i} position={[x, -0.25, -2.9 - (i % 2) * 0.35]}>
          <mesh position={[0, 0.95, 0]} castShadow>
            <cylinderGeometry args={[0.055, 0.065, 1.9, 8]} />
            <meshStandardMaterial color="#14532d" roughness={0.85} />
          </mesh>
          <mesh position={[0, 1.65, 0]} castShadow>
            <capsuleGeometry args={[0.085, 0.28, 6, 8]} />
            <meshStandardMaterial color="#78350f" roughness={0.9} />
          </mesh>
        </group>
      ))}
      {/* Smooth River Stones */}
      {[-6.2, -1.3, 1.4, 6.2].map((x, i) => (
        <mesh key={i} position={[x, -0.15, -3.1]} scale={[1.2, 0.55, 0.9]} castShadow>
          <dodecahedronGeometry args={[0.42, 1]} />
          <meshStandardMaterial color="#9ca3af" roughness={0.86} />
        </mesh>
      ))}
    </group>
  );
}

function AlligatorCenter({ chosenOp }: { chosenOp: CompareOp | null }) {
  const ref = useRef<THREE.Group>(null);

  useFrame(({ clock }, delta) => {
    if (!ref.current) return;
    ref.current.position.y = 0.1 + Math.sin(clock.getElapsedTime() * 2.2) * 0.06;
    const targetRotY = chosenOp === "<" ? 0.35 : chosenOp === ">" ? -0.35 : 0;
    ref.current.rotation.y = THREE.MathUtils.lerp(
      ref.current.rotation.y,
      targetRotY,
      Math.min(1, delta * 8)
    );
  });

  return (
    <group ref={ref} position={[0, 0.1, 0]}>
      {/* Cute Alligator Head Pad + Snout & Ridges */}
      <RoundedBox args={[1.45, 0.85, 1.25]} radius={0.18} smoothness={3} castShadow>
        <meshStandardMaterial color="#15803d" roughness={0.62} />
      </RoundedBox>
      {/* Back Scute Ridges */}
      {[-0.36, 0, 0.36].map((x, i) => (
        <mesh key={i} position={[x, 0.44, -0.4]}>
          <coneGeometry args={[0.12, 0.22, 6]} />
          <meshStandardMaterial color="#166534" roughness={0.7} />
        </mesh>
      ))}
      {/* Tiny White Teeth Smile */}
      {[-0.35, -0.12, 0.12, 0.35].map((x, i) => (
        <mesh key={i} position={[x, -0.22, 0.62]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.05, 0.12, 6]} />
          <meshStandardMaterial color="#ffffff" roughness={0.3} />
        </mesh>
      ))}
      {/* Eyes on Top */}
      <mesh position={[-0.36, 0.52, 0.22]}>
        <sphereGeometry args={[0.16, 14, 14]} />
        <meshStandardMaterial color="#fef08a" roughness={0.3} />
      </mesh>
      <mesh position={[0.36, 0.52, 0.22]}>
        <sphereGeometry args={[0.16, 14, 14]} />
        <meshStandardMaterial color="#fef08a" roughness={0.3} />
      </mesh>
      <mesh position={[-0.36, 0.55, 0.35]}>
        <sphereGeometry args={[0.07, 10, 10]} />
        <meshBasicMaterial color="#0f172a" />
      </mesh>
      <mesh position={[0.36, 0.55, 0.35]}>
        <sphereGeometry args={[0.07, 10, 10]} />
        <meshBasicMaterial color="#0f172a" />
      </mesh>
      {/* Big Bold Sign Badge lifted clearly above the alligator's eyes & smile */}
      <Text
        position={[0, 1.18, 0.2]}
        fontSize={0.95}
        color="#fef08a"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.06}
        outlineColor="#14532d"
      >
        {chosenOp ?? "?"}
      </Text>
    </group>
  );
}

export default function HungryAlligatorGame({ ageGroup: initialAge }: GameComponentProps) {
  const defaultAge: AgeGroup =
    initialAge && LEVELS.includes(initialAge) ? initialAge : "KG";
  const [ageGroup, setAgeGroup] = useState<AgeGroup>(defaultAge);

  const round = useGameStore((s) => s.round);
  const isMuted = useGameStore((s) => s.isMuted);
  const addStar = useGameStore((s) => s.addStar);
  const nextRound = useGameStore((s) => s.nextRound);
  const setInstruction = useGameStore((s) => s.setInstruction);
  const setCelebrationMessage = useGameStore((s) => s.setCelebrationMessage);

  const [[leftCount, rightCount], setPair] = useState<[number, number]>(() =>
    generatePair(defaultAge)
  );
  const [chosenOp, setChosenOp] = useState<CompareOp | null>(null);
  const [solved, setSolved] = useState(false);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const correctOp: CompareOp =
    leftCount > rightCount ? ">" : leftCount < rightCount ? "<" : "=";

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  useEffect(() => {
    setInstruction(
      `Compare ${leftCount} and ${rightCount}! Tap less, equal, or greater!`,
      true
    );
  }, [leftCount, rightCount, setInstruction]);

  const handlePickOp = (op: CompareOp) => {
    if (solved) return;
    sfx.unlock();

    if (op === correctOp) {
      setChosenOp(op);
      setSolved(true);
      sfx.playSuccess();
      const phrase =
        op === ">"
          ? `${leftCount} is greater than ${rightCount}!`
          : op === "<"
          ? `${leftCount} is less than ${rightCount}!`
          : `${leftCount} equals ${rightCount}!`;
      speakText(`Great job! ${phrase}`, isMuted);
      setCelebrationMessage(`🐊 ${leftCount} ${op} ${rightCount}!`);

      const t1 = setTimeout(() => {
        addStar(1);
        sfx.playStar();
      }, 850);

      const t2 = setTimeout(() => {
        setChosenOp(null);
        setSolved(false);
        setCelebrationMessage(null);
        nextRound();
        setPair(generatePair(ageGroup));
      }, 2400);

      timersRef.current.push(t1, t2);
    } else {
      sfx.playTryAgain();
      speakText("Count the mangoes carefully and try again!", isMuted);
    }
  };

  const levelSelector = (
    <div className="flex items-center gap-1.5 rounded-full bg-white/90 p-1.5 shadow-md border-2 border-white">
      {LEVELS.map((lvl) => (
        <button
          key={lvl}
          type="button"
          onClick={() => {
            sfx.unlock();
            sfx.playPop();
            setAgeGroup(lvl);
            setPair(generatePair(lvl));
            setChosenOp(null);
            setSolved(false);
          }}
          className={`rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-black transition-all cursor-pointer ${
            ageGroup === lvl
              ? "bg-green-500 text-white shadow"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          {lvl}
        </button>
      ))}
    </div>
  );

  const operatorButtons = (
    <div className="flex items-center gap-3 sm:gap-4">
      {(["<", "=", ">"] as CompareOp[]).map((op) => (
        <button
          key={op}
          type="button"
          onClick={() => handlePickOp(op)}
          disabled={solved}
          aria-label={op === "<" ? "Less than" : op === ">" ? "Greater than" : "Equal to"}
          className="flex flex-col items-center justify-center w-20 h-18 sm:w-24 sm:h-20 rounded-3xl bg-gradient-to-b from-amber-300 to-amber-500 hover:from-amber-400 hover:to-orange-500 text-amber-950 font-black shadow-2xl border-4 border-white active:scale-95 disabled:opacity-60 transition-all cursor-pointer"
        >
          <span className="text-3xl sm:text-4xl leading-none">{op}</span>
          <span className="text-[10px] sm:text-[11px] font-black uppercase">
            {op === "<" ? "Less" : op === ">" ? "More" : "Equal"}
          </span>
        </button>
      ))}
    </div>
  );

  return (
    <GameLayout
      title="Hungry Alligator 3D"
      cameraPosition={[0, 4.4, 9.6]}
      cameraFov={45}
      skyColor="#bae6fd"
      headerExtra={levelSelector}
      overlayAction={operatorButtons}
    >
      <fog attach="fog" args={["#bae6fd", 34, 72]} />
      <ambientLight intensity={0.72} />
      <hemisphereLight args={["#e0f2fe", "#0ea5e9", 0.7]} />
      <directionalLight position={[6, 12, 8]} intensity={1.45} castShadow shadow-mapSize={[2048, 2048]} />

      {/* Sparkling Pond Water */}
      <mesh position={[0, -0.22, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[48, 30]} />
        <meshStandardMaterial color="#0284c7" roughness={0.16} metalness={0.3} />
      </mesh>
      <PondShoreline />

      <MangoPile count={leftCount} xCenter={-3.55} />
      <AlligatorCenter chosenOp={chosenOp} />
      <MangoPile count={rightCount} xCenter={3.55} />
    </GameLayout>
  );
}
