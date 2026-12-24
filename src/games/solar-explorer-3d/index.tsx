"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import * as THREE from "three";
import { GameLayout } from "@/components/game-shell/GameLayout";
import { useGameStore, type AgeGroup } from "@/store/useGameStore";
import { sfx } from "@/lib/soundEffects";
import { speakText } from "@/components/game-shell/VoicePrompt";
import type { GameComponentProps } from "@/config/gamesRegistry";
import { PLANETS, type PlanetInfo } from "./planetsData";

const SPACE_LEVELS: AgeGroup[] = ["Std 3", "Std 4", "Std 5"];

function StarField() {
  const starPositions = useMemo(() => {
    const arr: [number, number, number][] = [];
    for (let i = 0; i < 90; i++) {
      arr.push([
        (Math.random() - 0.5) * 32,
        (Math.random() - 0.5) * 18,
        -6 - Math.random() * 8,
      ]);
    }
    return arr;
  }, []);

  return (
    <group>
      {starPositions.map((pos, idx) => (
        <mesh key={idx} position={pos}>
          <sphereGeometry args={[0.04 + (idx % 3) * 0.02, 6, 6]} />
          <meshBasicMaterial color={idx % 4 === 0 ? "#fde047" : "#ffffff"} />
        </mesh>
      ))}
    </group>
  );
}

interface PlanetMeshProps {
  planet: PlanetInfo;
  showLabel: boolean;
  isCorrect: boolean;
  isWrong: boolean;
  disabled: boolean;
  onPick: () => void;
}

function PlanetMesh({
  planet,
  showLabel,
  isCorrect,
  isWrong,
  disabled,
  onPick,
}: PlanetMeshProps) {
  const groupRef = useRef<THREE.Group>(null);
  const sphereRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    if (sphereRef.current) {
      sphereRef.current.rotation.y += delta * 0.45;
    }
    if (groupRef.current) {
      const targetScale = isCorrect ? 1.38 : hovered && !disabled ? 1.22 : 1.0;
      groupRef.current.scale.setScalar(
        THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, Math.min(1, delta * 9))
      );
      groupRef.current.position.y = Math.sin(t * 1.4 + planet.xPos) * 0.16;
      if (isWrong) {
        groupRef.current.rotation.z = Math.sin(t * 32) * 0.18;
      } else {
        groupRef.current.rotation.z = THREE.MathUtils.lerp(
          groupRef.current.rotation.z,
          0,
          Math.min(1, delta * 10)
        );
      }
    }
  });

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (!disabled) onPick();
  };

  return (
    <group
      ref={groupRef}
      position={[planet.xPos, 0, 0]}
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
      onPointerDown={handlePointerDown}
    >
      {/* Generous Invisible Hitbox for Touchscreens */}
      <mesh visible={false}>
        <sphereGeometry args={[Math.max(0.85, planet.radius + 0.35), 12, 12]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>

      {/* Planet Sphere */}
      <mesh ref={sphereRef} castShadow>
        <sphereGeometry args={[planet.radius, 24, 24]} />
        <meshStandardMaterial
          color={planet.color}
          emissive={isCorrect ? "#22c55e" : isWrong ? "#ef4444" : planet.color}
          emissiveIntensity={isCorrect ? 0.5 : isWrong ? 0.45 : 0.12}
          roughness={0.55}
        />
      </mesh>

      {/* Rings (Saturn & Uranus) */}
      {planet.hasRings && (
        <mesh rotation={[Math.PI / 2.4, 0.25, 0]}>
          <ringGeometry args={[planet.radius * 1.28, planet.radius * 1.9, 32]} />
          <meshStandardMaterial
            color={planet.ringColor ?? "#fde68a"}
            side={THREE.DoubleSide}
            transparent
            opacity={0.85}
          />
        </mesh>
      )}

      {/* Selection Halo */}
      {(isCorrect || hovered) && (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[planet.radius * 1.15, planet.radius * 1.32, 32]} />
          <meshBasicMaterial
            color={isCorrect ? "#4ade80" : "#ffffff"}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {/* Planet Name Label (shown in Std 3 or once solved) */}
      {(showLabel || isCorrect) && (
        <Text
          position={[0, -planet.radius - 0.55, 0.2]}
          fontSize={0.34}
          color="#f8fafc"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.03}
          outlineColor="#0f172a"
        >
          {planet.name}
        </Text>
      )}
    </group>
  );
}

export default function SolarExplorerGame({ ageGroup: initialAge }: GameComponentProps) {
  const defaultAge: AgeGroup =
    initialAge && SPACE_LEVELS.includes(initialAge) ? initialAge : "Std 3";

  const [ageGroup, setAgeGroup] = useState<AgeGroup>(defaultAge);
  const round = useGameStore((s) => s.round);
  const isMuted = useGameStore((s) => s.isMuted);
  const addStar = useGameStore((s) => s.addStar);
  const nextRound = useGameStore((s) => s.nextRound);
  const setInstruction = useGameStore((s) => s.setInstruction);
  const setCelebrationMessage = useGameStore((s) => s.setCelebrationMessage);

  const [order, setOrder] = useState<number[]>([2, 3, 5, 4, 0, 1, 7, 6]);
  const [solvedId, setSolvedId] = useState<string | null>(null);
  const [wrongId, setWrongId] = useState<string | null>(null);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const targetPlanet = PLANETS[order[(round - 1) % order.length]];
  const showLabels = ageGroup === "Std 3";

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  useEffect(() => {
    setInstruction(targetPlanet.prompt, true);
  }, [targetPlanet, setInstruction]);

  const handlePickPlanet = (planet: PlanetInfo) => {
    if (solvedId) return;
    sfx.unlock();

    if (planet.id === targetPlanet.id) {
      setSolvedId(planet.id);
      sfx.playSuccess();
      speakText(`Correct! ${planet.fact}`, isMuted);
      setCelebrationMessage(`🪐 ${planet.name}! ${planet.fact}`);

      const t1 = setTimeout(() => {
        addStar(1);
        sfx.playStar();
      }, 900);

      const t2 = setTimeout(() => {
        setSolvedId(null);
        setCelebrationMessage(null);
        nextRound();
      }, 3200);

      timersRef.current.push(t1, t2);
    } else {
      setWrongId(planet.id);
      sfx.playTryAgain();
      speakText(`That is ${planet.name}. Try again!`, isMuted);

      const t1 = setTimeout(() => setWrongId(null), 850);
      timersRef.current.push(t1);
    }
  };

  const levelSelector = (
    <div className="flex items-center gap-1.5 rounded-full bg-white/90 p-1.5 shadow-md border-2 border-white">
      {SPACE_LEVELS.map((lvl) => (
        <button
          key={lvl}
          type="button"
          onClick={() => {
            sfx.unlock();
            sfx.playPop();
            setAgeGroup(lvl);
            setOrder([...order]);
          }}
          className={`rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-black transition-all cursor-pointer ${
            ageGroup === lvl
              ? "bg-indigo-500 text-white shadow"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          {lvl}
        </button>
      ))}
    </div>
  );

  return (
    <GameLayout
      title="Solar Explorer 3D"
      cameraPosition={[1.6, 0.8, 12.6]}
      cameraFov={48}
      skyColor="#0f172a"
      headerExtra={levelSelector}
    >
      <ambientLight intensity={0.65} />
      <pointLight position={[-5.9, 0, 1]} intensity={2.4} color="#fef08a" distance={28} />
      <directionalLight position={[4, 6, 8]} intensity={0.85} />

      <StarField />

      {/* Glowing Sun on the Left */}
      <group position={[-5.9, 0, 0]}>
        <mesh>
          <sphereGeometry args={[1.65, 28, 28]} />
          <meshBasicMaterial color="#fbbf24" />
        </mesh>
        <mesh>
          <sphereGeometry args={[1.88, 24, 24]} />
          <meshBasicMaterial color="#fde047" transparent opacity={0.25} />
        </mesh>
        <Text
          position={[0, -2.25, 0.2]}
          fontSize={0.42}
          color="#fde047"
          anchorX="center"
          anchorY="middle"
        >
          Sun
        </Text>
      </group>

      {/* Interactive Planet Parade */}
      {PLANETS.map((planet) => (
        <PlanetMesh
          key={planet.id}
          planet={planet}
          showLabel={showLabels}
          isCorrect={solvedId === planet.id}
          isWrong={wrongId === planet.id}
          disabled={solvedId !== null}
          onPick={() => handlePickPlanet(planet)}
        />
      ))}
    </GameLayout>
  );
}
