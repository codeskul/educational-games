"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { ContactShadows, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { GameLayout } from "@/components/game-shell/GameLayout";
import { useGameStore, type AgeGroup } from "@/store/useGameStore";
import { sfx } from "@/lib/soundEffects";
import { speakText } from "@/components/game-shell/VoicePrompt";
import type { GameComponentProps } from "@/config/gamesRegistry";
import { RAMP_ITEMS, type MotionType, type RampItem } from "./items";

const LEVELS: AgeGroup[] = ["KG", "Std 1"];
const RAMP_ANGLE = -0.34; // sloping down toward +X
const START_X = -3.1;
const END_X = 3.2;

function RampObjectMesh({
  item,
  animating,
}: {
  item: RampItem;
  animating: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const spinRef = useRef<THREE.Group>(null);
  const progressRef = useRef(0);

  useEffect(() => {
    progressRef.current = 0;
    if (spinRef.current) {
      spinRef.current.rotation.set(0, 0, 0);
    }
  }, [item.id, animating]);

  useFrame(({ clock }, delta) => {
    if (!groupRef.current || !spinRef.current) return;

    if (animating) {
      progressRef.current = Math.min(1, progressRef.current + delta * 0.62);
    } else {
      progressRef.current = 0;
    }

    const p = progressRef.current;
    // Ease-in acceleration like gravity
    const eased = p * p * (1.8 - 0.8 * p);
    const localX = THREE.MathUtils.lerp(START_X, END_X, eased);
    const idleBob = animating ? 0 : Math.sin(clock.getElapsedTime() * 2.5) * 0.04;

    groupRef.current.position.set(localX, 0.72 + idleBob, 0);

    if (animating && item.motion === "roll") {
      spinRef.current.rotation.z = -eased * Math.PI * 5.2;
    }
  });

  const renderShape = () => {
    switch (item.shape) {
      case "sphere":
        return (
          <group>
            <mesh castShadow>
              <sphereGeometry args={[0.58, 28, 28]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.45} />
            </mesh>
            <mesh position={[0, 0, 0.52]}>
              <dodecahedronGeometry args={[0.18, 0]} />
              <meshStandardMaterial color="#1e293b" roughness={0.6} />
            </mesh>
            <mesh position={[0.42, 0.3, 0.25]}>
              <dodecahedronGeometry args={[0.16, 0]} />
              <meshStandardMaterial color="#1e293b" roughness={0.6} />
            </mesh>
          </group>
        );
      case "orange":
        return (
          <group>
            <mesh castShadow>
              <sphereGeometry args={[0.56, 28, 28]} />
              <meshStandardMaterial color="#f97316" roughness={0.58} />
            </mesh>
            <mesh position={[0, 0.56, 0]}>
              <cylinderGeometry args={[0.04, 0.06, 0.16, 8]} />
              <meshStandardMaterial color="#15803d" roughness={0.7} />
            </mesh>
          </group>
        );
      case "can":
      case "drum":
        return (
          <group rotation={[Math.PI / 2, 0, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.5, 0.5, 0.92, 24]} />
              <meshStandardMaterial
                color={item.color}
                metalness={item.shape === "can" ? 0.45 : 0.08}
                roughness={item.shape === "can" ? 0.35 : 0.6}
              />
            </mesh>
            <mesh position={[0, 0.46, 0]}>
              <cylinderGeometry args={[0.51, 0.51, 0.06, 24]} />
              <meshStandardMaterial color="#f8fafc" metalness={0.5} roughness={0.35} />
            </mesh>
            <mesh position={[0, -0.46, 0]}>
              <cylinderGeometry args={[0.51, 0.51, 0.06, 24]} />
              <meshStandardMaterial color="#f8fafc" metalness={0.5} roughness={0.35} />
            </mesh>
          </group>
        );
      case "book":
        return (
          <group position={[0, -0.22, 0]}>
            <RoundedBox args={[1.25, 0.36, 0.98]} radius={0.04} smoothness={2} castShadow>
              <meshStandardMaterial color="#2563eb" roughness={0.62} />
            </RoundedBox>
            <mesh position={[0, 0, 0.06]}>
              <boxGeometry args={[1.18, 0.24, 0.92]} />
              <meshStandardMaterial color="#fef9c3" roughness={0.9} />
            </mesh>
          </group>
        );
      case "gift":
        return (
          <group position={[0, -0.02, 0]}>
            <RoundedBox args={[1.05, 0.96, 1.05]} radius={0.06} smoothness={2} castShadow>
              <meshStandardMaterial color="#ec4899" roughness={0.45} />
            </RoundedBox>
            <mesh>
              <boxGeometry args={[0.2, 1.0, 1.09]} />
              <meshStandardMaterial color="#fde047" roughness={0.35} />
            </mesh>
            <mesh>
              <boxGeometry args={[1.09, 1.0, 0.2]} />
              <meshStandardMaterial color="#fde047" roughness={0.35} />
            </mesh>
          </group>
        );
      default:
        return (
          <RoundedBox args={[1.02, 1.02, 1.02]} radius={0.08} smoothness={3} castShadow>
            <meshStandardMaterial color={item.color} roughness={0.48} />
          </RoundedBox>
        );
    }
  };

  return (
    <group ref={groupRef} position={[START_X, 0.72, 0]}>
      <group ref={spinRef}>{renderShape()}</group>
    </group>
  );
}

function PlaygroundBackdrop() {
  const cloudRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (cloudRef.current) {
      cloudRef.current.position.x = Math.sin(clock.getElapsedTime() * 0.15) * 1.6;
    }
  });
  return (
    <group>
      {/* Warm Sun */}
      <mesh position={[8.2, 4.4, -12]}>
        <sphereGeometry args={[1.25, 24, 24]} />
        <meshBasicMaterial color="#fef08a" />
      </mesh>
      {/* Soft Clouds */}
      <group ref={cloudRef}>
        <group position={[-6.5, 3.6, -9]}>
          <mesh><sphereGeometry args={[0.72, 16, 16]} /><meshStandardMaterial color="#ffffff" roughness={0.95} /></mesh>
          <mesh position={[0.65, -0.1, 0]}><sphereGeometry args={[0.52, 16, 16]} /><meshStandardMaterial color="#f8fafc" roughness={0.95} /></mesh>
          <mesh position={[-0.6, -0.12, 0]}><sphereGeometry args={[0.54, 16, 16]} /><meshStandardMaterial color="#f8fafc" roughness={0.95} /></mesh>
        </group>
        <group position={[5.2, 3.9, -11]}>
          <mesh><sphereGeometry args={[0.68, 16, 16]} /><meshStandardMaterial color="#ffffff" roughness={0.95} /></mesh>
          <mesh position={[0.6, -0.08, 0]}><sphereGeometry args={[0.48, 16, 16]} /><meshStandardMaterial color="#f8fafc" roughness={0.95} /></mesh>
        </group>
      </group>
      {/* Rolling Hills */}
      <mesh position={[-7, -2.5, -10]} scale={[2.8, 1.15, 1.2]}>
        <sphereGeometry args={[3.5, 24, 18]} />
        <meshStandardMaterial color="#4ade80" roughness={0.92} />
      </mesh>
      <mesh position={[7.5, -2.6, -11]} scale={[3.0, 1.2, 1.3]}>
        <sphereGeometry args={[3.5, 24, 18]} />
        <meshStandardMaterial color="#22c55e" roughness={0.94} />
      </mesh>
      {/* Playground Trees */}
      {[[-6.2, -2.0, -3.5], [6.4, -2.0, -3.8]].map((pos, i) => (
        <group key={i} position={pos as [number, number, number]}>
          <mesh position={[0, 0.75, 0]} castShadow><cylinderGeometry args={[0.16, 0.24, 1.5, 10]} /><meshStandardMaterial color="#78350f" roughness={0.9} /></mesh>
          <mesh position={[0, 1.85, 0]} castShadow><sphereGeometry args={[0.92, 16, 16]} /><meshStandardMaterial color="#16a34a" roughness={0.84} /></mesh>
          <mesh position={[0.45, 1.65, 0.2]} castShadow><sphereGeometry args={[0.56, 14, 14]} /><meshStandardMaterial color="#22c55e" roughness={0.84} /></mesh>
        </group>
      ))}
    </group>
  );
}

export default function RollOrSlideGame({ ageGroup: initialAge }: GameComponentProps) {
  const defaultAge: AgeGroup =
    initialAge && LEVELS.includes(initialAge) ? initialAge : "KG";
  const [ageGroup, setAgeGroup] = useState<AgeGroup>(defaultAge);

  const round = useGameStore((s) => s.round);
  const isMuted = useGameStore((s) => s.isMuted);
  const addStar = useGameStore((s) => s.addStar);
  const nextRound = useGameStore((s) => s.nextRound);
  const setInstruction = useGameStore((s) => s.setInstruction);
  const setCelebrationMessage = useGameStore((s) => s.setCelebrationMessage);

  const [animating, setAnimating] = useState(false);
  const [locked, setLocked] = useState(false);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const item = RAMP_ITEMS[(round - 1) % RAMP_ITEMS.length];

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  useEffect(() => {
    setInstruction(
      `Will the ${item.name} roll or slide?`,
      true
    );
  }, [item, setInstruction]);

  const handleGuess = (guess: MotionType) => {
    if (locked) return;
    sfx.unlock();

    if (guess === item.motion) {
      setLocked(true);
      setAnimating(true);
      sfx.playSuccess();
      speakText(`Yes! ${item.fact}`, isMuted);
      setCelebrationMessage(
        `${item.emoji} ${item.name} ${item.motion === "roll" ? "rolls!" : "slides!"}`
      );

      const t1 = setTimeout(() => {
        addStar(1);
        sfx.playStar();
      }, 900);

      const t2 = setTimeout(() => {
        setAnimating(false);
        setLocked(false);
        setCelebrationMessage(null);
        nextRound();
      }, 2700);

      timersRef.current.push(t1, t2);
    } else {
      sfx.playTryAgain();
      speakText(`Not quite! Look at the shape of the ${item.name}. Try again!`, isMuted);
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
          }}
          className={`rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-black transition-all cursor-pointer ${
            ageGroup === lvl
              ? "bg-amber-500 text-white shadow"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          {lvl}
        </button>
      ))}
    </div>
  );

  const actionButtons = (
    <div className="flex items-center gap-3 sm:gap-4">
      <button
        type="button"
        onClick={() => handleGuess("roll")}
        disabled={locked}
        className="flex items-center gap-2 rounded-full bg-gradient-to-r from-sky-400 to-blue-500 hover:from-sky-500 hover:to-blue-600 px-6 py-3 sm:px-8 sm:py-4 text-white font-black text-lg sm:text-xl shadow-2xl border-4 border-white active:scale-95 disabled:opacity-60 transition-all cursor-pointer"
      >
        <span className="text-xl sm:text-2xl">🔄</span>
        <span>ROLL</span>
      </button>
      <button
        type="button"
        onClick={() => handleGuess("slide")}
        disabled={locked}
        className="flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-400 to-green-500 hover:from-emerald-500 hover:to-green-600 px-6 py-3 sm:px-8 sm:py-4 text-white font-black text-lg sm:text-xl shadow-2xl border-4 border-white active:scale-95 disabled:opacity-60 transition-all cursor-pointer"
      >
        <span className="text-xl sm:text-2xl">🛝</span>
        <span>SLIDE</span>
      </button>
    </div>
  );

  return (
    <GameLayout
      title="Roll or Slide 3D"
      cameraPosition={[0, 3.0, 10.6]}
      cameraFov={44}
      skyColor="#bae6fd"
      headerExtra={levelSelector}
      overlayAction={actionButtons}
    >
      <fog attach="fog" args={["#bae6fd", 34, 72]} />
      <ambientLight intensity={0.68} />
      <hemisphereLight args={["#e0f2fe", "#4ade80", 0.72]} />
      <directionalLight
        position={[6, 12, 8]}
        intensity={1.5}
        color="#fffbeb"
        castShadow
        shadow-mapSize={[2048, 2048]}
      />

      {/* Lush Ground Meadow */}
      <mesh position={[0, -2.0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[48, 30]} />
        <meshStandardMaterial color="#65c466" roughness={0.92} />
      </mesh>

      <PlaygroundBackdrop />

      {/* Finish Landing Pad at Bottom of Ramp */}
      <RoundedBox args={[2.2, 0.08, 2.8]} radius={0.04} position={[4.75, -1.96, 0]} receiveShadow>
        <meshStandardMaterial color="#fef3c7" roughness={0.75} />
      </RoundedBox>

      <ContactShadows position={[0, -1.97, 0]} opacity={0.35} scale={16} blur={2.4} far={6} />

      {/* Sloped Wooden Playground Ramp */}
      <group position={[0, 0.25, 0]} rotation={[0, 0, RAMP_ANGLE]}>
        <RoundedBox args={[8.4, 0.36, 2.7]} radius={0.08} smoothness={3} castShadow receiveShadow>
          <meshStandardMaterial color="#d97706" roughness={0.72} />
        </RoundedBox>
        {/* Side Safety Rails */}
        <RoundedBox args={[8.4, 0.22, 0.16]} radius={0.04} position={[0, 0.24, -1.28]} castShadow>
          <meshStandardMaterial color="#92400e" roughness={0.78} />
        </RoundedBox>
        <RoundedBox args={[8.4, 0.22, 0.16]} radius={0.04} position={[0, 0.24, 1.28]} castShadow>
          <meshStandardMaterial color="#92400e" roughness={0.78} />
        </RoundedBox>

        {/* Active 3D Object */}
        <RampObjectMesh item={item} animating={animating} />
      </group>

      {/* Wooden Support Pillars Holding the High End of the Ramp */}
      <mesh position={[-3.3, -0.35, -0.85]} castShadow receiveShadow>
        <cylinderGeometry args={[0.22, 0.26, 3.3, 12]} />
        <meshStandardMaterial color="#78350f" roughness={0.85} />
      </mesh>
      <mesh position={[-3.3, -0.35, 0.85]} castShadow receiveShadow>
        <cylinderGeometry args={[0.22, 0.26, 3.3, 12]} />
        <meshStandardMaterial color="#78350f" roughness={0.85} />
      </mesh>
      {/* Low End Block Support */}
      <mesh position={[3.3, -1.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.7, 1.0, 2.5]} />
        <meshStandardMaterial color="#78350f" roughness={0.85} />
      </mesh>
    </GameLayout>
  );
}
