"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import * as THREE from "three";
import { GameLayout } from "@/components/game-shell/GameLayout";
import { useGameStore, type AgeGroup } from "@/store/useGameStore";
import { sfx } from "@/lib/soundEffects";
import { speakText } from "@/components/game-shell/VoicePrompt";
import type { GameComponentProps } from "@/config/gamesRegistry";
import { PLANETS, type PlanetInfo } from "./planetsData";
import { createPlanetTexture, createSaturnRingTexture } from "./planetTextures";

const SPACE_LEVELS: AgeGroup[] = ["Std 3", "Std 4", "Std 5"];

/**
 * Automatically adjusts camera distance so ALL 8 planets + Sun fit cleanly
 * inside narrow tablets, 930px windows, and widescreen desktops.
 */
function ResponsiveSolarCamera() {
  const { camera, size } = useThree();
  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    const totalSpan = 19.6; // From Sun left edge (-8.6) to Neptune right edge (+9.6)
    const vFovRad = ((camera as THREE.PerspectiveCamera).fov * Math.PI) / 180;
    const hFovHalfTan = Math.tan(vFovRad / 2) * aspect;
    const neededZ = totalSpan / 2 / Math.max(0.18, hFovHalfTan) + 1.4;
    camera.position.set(0.4, 0.55, Math.max(14.5, Math.min(54, neededZ)));
    camera.lookAt(0.4, -0.1, 0);
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height]);
  return null;
}

function StarField() {
  const starPositions = useMemo(() => {
    const arr: { pos: [number, number, number]; size: number; color: string }[] = [];
    const palette = ["#ffffff", "#e0f2fe", "#fef08a", "#fed7aa"];
    for (let i = 0; i < 240; i++) {
      arr.push({
        pos: [
          (Math.random() - 0.5) * 40,
          (Math.random() - 0.5) * 22,
          -5 - Math.random() * 14,
        ],
        size: 0.025 + Math.random() * 0.045,
        color: palette[i % palette.length],
      });
    }
    return arr;
  }, []);

  return (
    <group>
      {starPositions.map((star, idx) => (
        <mesh key={idx} position={star.pos}>
          <sphereGeometry args={[star.size, 6, 6]} />
          <meshBasicMaterial color={star.color} />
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

  const texture = useMemo(() => createPlanetTexture(planet.id), [planet.id]);
  const ringTexture = useMemo(
    () => (planet.id === "saturn" ? createSaturnRingTexture() : null),
    [planet.id]
  );

  // Build radial UV ring geometry so Saturn's Cassini division wraps cleanly
  const ringGeometry = useMemo(() => {
    if (!planet.hasRings) return null;
    const inner = planet.radius * 1.28;
    const outer = planet.id === "saturn" ? planet.radius * 2.05 : planet.radius * 1.68;
    const geo = new THREE.RingGeometry(inner, outer, 64);
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const r = Math.sqrt(x * x + y * y);
      uv.setXY(i, (r - inner) / (outer - inner), 0.5);
    }
    return geo;
  }, [planet.hasRings, planet.radius, planet.id]);

  useEffect(() => {
    return () => {
      texture.dispose();
      ringTexture?.dispose();
      ringGeometry?.dispose();
    };
  }, [texture, ringTexture, ringGeometry]);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    if (sphereRef.current) {
      sphereRef.current.rotation.y += delta * (planet.id === "jupiter" ? 0.55 : 0.32);
    }
    if (groupRef.current) {
      const targetScale = isCorrect ? 1.35 : hovered && !disabled ? 1.18 : 1.0;
      groupRef.current.scale.setScalar(
        THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, Math.min(1, delta * 9))
      );
      groupRef.current.position.y = Math.sin(t * 1.25 + planet.xPos) * 0.14;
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

      {/* Realistic Textured Planet Sphere */}
      <mesh ref={sphereRef} castShadow receiveShadow>
        <sphereGeometry args={[planet.radius, 40, 40]} />
        <meshStandardMaterial
          map={texture}
          roughness={planet.id === "earth" ? 0.55 : 0.78}
          metalness={0.04}
          emissive={isCorrect ? "#22c55e" : isWrong ? "#ef4444" : "#000000"}
          emissiveIntensity={isCorrect ? 0.4 : isWrong ? 0.4 : 0}
        />
      </mesh>

      {/* Soft Blue Atmospheric Glow for Earth */}
      {planet.id === "earth" && (
        <mesh>
          <sphereGeometry args={[planet.radius * 1.07, 28, 28]} />
          <meshBasicMaterial
            color="#60a5fa"
            transparent
            opacity={0.18}
            side={THREE.BackSide}
          />
        </mesh>
      )}

      {/* Multi-Banded Realistic Rings (Saturn & Uranus) */}
      {planet.hasRings && ringGeometry && (
        <mesh
          geometry={ringGeometry}
          rotation={
            planet.id === "uranus"
              ? [Math.PI / 2.2, 1.15, 0]
              : [Math.PI / 2.45, 0.22, 0]
          }
        >
          <meshStandardMaterial
            map={ringTexture ?? undefined}
            color={ringTexture ? "#ffffff" : planet.ringColor ?? "#a5f3fc"}
            side={THREE.DoubleSide}
            transparent
            opacity={planet.id === "saturn" ? 0.92 : 0.42}
            roughness={0.7}
          />
        </mesh>
      )}

      {/* Selection Halo */}
      {(isCorrect || hovered) && (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[planet.radius * 1.15, planet.radius * 1.28, 40]} />
          <meshBasicMaterial
            color={isCorrect ? "#4ade80" : "#ffffff"}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {/* Planet Name Label (spaced clearly below each planet) */}
      {(showLabel || isCorrect) && (
        <Text
          position={[0, -Math.max(1.05, planet.radius + 0.5), 0.2]}
          fontSize={0.33}
          color="#f8fafc"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.03}
          outlineColor="#020617"
        >
          {planet.name}
        </Text>
      )}
    </group>
  );
}

function RealisticSun() {
  const sunRef = useRef<THREE.Mesh>(null);
  const sunTexture = useMemo(() => createPlanetTexture("sun"), []);

  useEffect(() => {
    return () => {
      sunTexture.dispose();
    };
  }, [sunTexture]);

  useFrame((_, delta) => {
    if (sunRef.current) {
      sunRef.current.rotation.y += delta * 0.08;
    }
  });

  return (
    <group position={[-6.4, 0, 0]}>
      <mesh ref={sunRef}>
        <sphereGeometry args={[1.85, 40, 40]} />
        <meshBasicMaterial map={sunTexture} />
      </mesh>
      {/* Layered soft glowing solar corona */}
      <mesh>
        <sphereGeometry args={[2.08, 32, 32]} />
        <meshBasicMaterial
          color="#f97316"
          transparent
          opacity={0.22}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh>
        <sphereGeometry args={[2.45, 32, 32]} />
        <meshBasicMaterial
          color="#fbbf24"
          transparent
          opacity={0.11}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <Text
        position={[0, -2.55, 0.2]}
        fontSize={0.44}
        color="#fde047"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.03}
        outlineColor="#020617"
      >
        Sun
      </Text>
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

  const [order] = useState<number[]>([2, 3, 5, 4, 0, 1, 7, 6]);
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
      cameraPosition={[1.2, 0.7, 13.8]}
      cameraFov={48}
      skyColor="#030712"
      headerExtra={levelSelector}
      disableAutoFitCamera
    >
      <ResponsiveSolarCamera />
      <ambientLight intensity={0.42} />
      <pointLight position={[-6.4, 0, 2.5]} intensity={3.2} color="#fff7ed" distance={34} />
      <directionalLight position={[4, 6, 8]} intensity={0.6} color="#dbeafe" />

      <StarField />

      <RealisticSun />

      {/* Interactive Realistic Planet Parade */}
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
