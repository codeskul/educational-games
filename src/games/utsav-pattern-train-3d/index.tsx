"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { ContactShadows, RoundedBox, Text } from "@react-three/drei";
import * as THREE from "three";
import { GameLayout } from "@/components/game-shell/GameLayout";
import { useGameStore, type AgeGroup } from "@/store/useGameStore";
import { sfx } from "@/lib/soundEffects";
import { speakText } from "@/components/game-shell/VoicePrompt";
import type { GameComponentProps } from "@/config/gamesRegistry";

type TokenId = "red-ball" | "gold-cube" | "green-cone" | "blue-gem";

const TOKENS: Record<TokenId, { label: string; color: string; shape: "sphere" | "cube" | "cone" | "octa" }> = {
  "red-ball": { label: "Red Ball", color: "#ef4444", shape: "sphere" },
  "gold-cube": { label: "Gold Box", color: "#f59e0b", shape: "cube" },
  "green-cone": { label: "Green Cone", color: "#16a34a", shape: "cone" },
  "blue-gem": { label: "Blue Star", color: "#2563eb", shape: "octa" },
};

const ALL_TOKEN_IDS: TokenId[] = ["red-ball", "gold-cube", "green-cone", "blue-gem"];

interface PatternPuzzle {
  sequence: TokenId[];
  answer: TokenId;
  choices: TokenId[];
}

function generatePattern(ageGroup: AgeGroup): PatternPuzzle {
  const shuffled = [...ALL_TOKEN_IDS].sort(() => Math.random() - 0.5);
  const a = shuffled[0];
  const b = shuffled[1];
  const c = shuffled[2];

  // ABAB pattern for KG; ABC or AAB pattern for Std 1
  if (ageGroup === "KG") {
    return {
      sequence: [a, b, a, b],
      answer: a,
      choices: [a, b, c].sort(() => Math.random() - 0.5),
    };
  }
  const useABC = Math.random() < 0.6;
  if (useABC) {
    return {
      sequence: [a, b, c, a],
      answer: b,
      choices: [a, b, c].sort(() => Math.random() - 0.5),
    };
  }
  return {
    sequence: [a, a, b, a],
    answer: a,
    choices: [a, b, c].sort(() => Math.random() - 0.5),
  };
}

function TokenMesh({ id, position, scale = 1 }: { id: TokenId; position: [number, number, number]; scale?: number }) {
  const info = TOKENS[id];
  return (
    <group position={position} scale={scale}>
      {info.shape === "sphere" && (
        <mesh castShadow>
          <sphereGeometry args={[0.42, 24, 24]} />
          <meshStandardMaterial color={info.color} roughness={0.35} />
        </mesh>
      )}
      {info.shape === "cube" && (
        <RoundedBox args={[0.72, 0.72, 0.72]} radius={0.08} smoothness={3} castShadow>
          <meshStandardMaterial color={info.color} roughness={0.38} />
        </RoundedBox>
      )}
      {info.shape === "cone" && (
        <mesh castShadow>
          <coneGeometry args={[0.42, 0.82, 20]} />
          <meshStandardMaterial color={info.color} roughness={0.38} />
        </mesh>
      )}
      {info.shape === "octa" && (
        <mesh position={[0, 0.09, 0]} castShadow>
          <octahedronGeometry args={[0.45, 0]} />
          <meshStandardMaterial color={info.color} roughness={0.28} metalness={0.18} />
        </mesh>
      )}
    </group>
  );
}

function ChoicePedestal({
  id,
  x,
  disabled,
  onPick,
}: {
  id: TokenId;
  x: number;
  disabled: boolean;
  onPick: () => void;
}) {
  const ref = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((_, delta) => {
    if (!ref.current) return;
    const targetScale = hovered && !disabled ? 1.15 : 1.0;
    ref.current.scale.setScalar(
      THREE.MathUtils.lerp(ref.current.scale.x, targetScale, Math.min(1, delta * 10))
    );
  });

  const handleDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (!disabled) onPick();
  };

  return (
    <group
      ref={ref}
      position={[x, -0.95, 2.2]}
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
      <mesh visible={false}>
        <boxGeometry args={[1.65, 1.8, 1.65]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
      {/* Wooden Pedestal */}
      <RoundedBox args={[1.35, 0.3, 1.35]} radius={0.07} castShadow receiveShadow>
        <meshStandardMaterial color="#b45309" roughness={0.72} />
      </RoundedBox>
      <TokenMesh id={id} position={[0, 0.58, 0]} />
    </group>
  );
}

const LEVELS: AgeGroup[] = ["KG", "Std 1"];

function SteamPuffs() {
  const puff1 = useRef<THREE.Mesh>(null);
  const puff2 = useRef<THREE.Mesh>(null);
  const puff3 = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    [puff1.current, puff2.current, puff3.current].forEach((mesh, idx) => {
      if (!mesh) return;
      const cycle = (t * 0.85 + idx * 0.33) % 1;
      mesh.position.set(5.0 - cycle * 0.9, 1.2 + cycle * 1.4, 0);
      const s = 0.2 + cycle * 0.35;
      mesh.scale.setScalar(s);
    });
  });

  return (
    <group>
      <mesh ref={puff1}><sphereGeometry args={[1, 12, 12]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.78} roughness={0.95} /></mesh>
      <mesh ref={puff2}><sphereGeometry args={[1, 12, 12]} /><meshStandardMaterial color="#f8fafc" transparent opacity={0.62} roughness={0.95} /></mesh>
      <mesh ref={puff3}><sphereGeometry args={[1, 12, 12]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.45} roughness={0.95} /></mesh>
    </group>
  );
}

function FestiveValleyBackdrop() {
  return (
    <group>
      {/* Sun */}
      <mesh position={[8.2, 4.1, -12]}>
        <sphereGeometry args={[1.2, 24, 24]} />
        <meshBasicMaterial color="#fef08a" />
      </mesh>
      {/* Rolling Valley Hills */}
      <mesh position={[-7.5, -2.0, -9.5]} scale={[2.9, 1.15, 1.2]}>
        <sphereGeometry args={[3.5, 24, 18]} />
        <meshStandardMaterial color="#4ade80" roughness={0.94} />
      </mesh>
      <mesh position={[7.5, -2.1, -11]} scale={[3.0, 1.25, 1.3]}>
        <sphereGeometry args={[3.5, 24, 18]} />
        <meshStandardMaterial color="#22c55e" roughness={0.94} />
      </mesh>
      {/* Trees moved clearly outside the bunting poles */}
      {[[-7.6, -1.35, -3.5], [7.6, -1.35, -3.8]].map((pos, i) => (
        <group key={i} position={pos as [number, number, number]}>
          <mesh position={[0, 0.75, 0]} castShadow><cylinderGeometry args={[0.16, 0.24, 1.5, 10]} /><meshStandardMaterial color="#78350f" roughness={0.9} /></mesh>
          <mesh position={[0, 1.85, 0]} castShadow><sphereGeometry args={[0.92, 16, 16]} /><meshStandardMaterial color="#16a34a" roughness={0.84} /></mesh>
          <mesh position={[0.45, 1.65, 0.2]} castShadow><sphereGeometry args={[0.56, 14, 14]} /><meshStandardMaterial color="#22c55e" roughness={0.84} /></mesh>
        </group>
      ))}
      {/* Festive Utsav Flag Bunting Poles + Connecting Rope Behind Track */}
      <mesh position={[-5.4, 0.5, -2.2]} castShadow>
        <cylinderGeometry args={[0.08, 0.1, 3.8, 8]} />
        <meshStandardMaterial color="#92400e" roughness={0.8} />
      </mesh>
      <mesh position={[5.4, 0.5, -2.2]} castShadow>
        <cylinderGeometry args={[0.08, 0.1, 3.8, 8]} />
        <meshStandardMaterial color="#92400e" roughness={0.8} />
      </mesh>
      {/* Horizontal Rope String Connecting the Poles & Flags */}
      <mesh position={[0, 2.38, -2.2]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.032, 0.032, 10.9, 8]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} />
      </mesh>
      {[-4.2, -3.0, -1.8, -0.6, 0.6, 1.8, 3.0, 4.2].map((x, idx) => (
        <mesh key={idx} position={[x, 2.13, -2.2]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.32, 0.52, 3]} />
          <meshStandardMaterial
            color={["#f97316", "#facc15", "#ec4899", "#22c55e"][idx % 4]}
            roughness={0.6}
          />
        </mesh>
      ))}
    </group>
  );
}

function TrainGroup({
  puzzle,
  solved,
}: {
  puzzle: PatternPuzzle;
  solved: boolean;
}) {
  const trainRef = useRef<THREE.Group>(null);

  useFrame(({ clock }, delta) => {
    if (!trainRef.current) return;
    if (solved) {
      trainRef.current.position.x += delta * 2.6;
    } else {
      trainRef.current.position.x = THREE.MathUtils.lerp(
        trainRef.current.position.x,
        0,
        Math.min(1, delta * 8)
      );
      trainRef.current.position.y = Math.sin(clock.getElapsedTime() * 3) * 0.025;
    }
  });

  return (
    <group ref={trainRef} position={[0, 0, 0]}>
      {/* Festive Locomotive Engine on Right */}
      <group position={[4.55, 0.05, 0]}>
        <RoundedBox args={[1.6, 0.85, 1.15]} radius={0.1} castShadow>
          <meshStandardMaterial color="#dc2626" roughness={0.45} />
        </RoundedBox>
        <RoundedBox args={[0.9, 0.72, 1.08]} radius={0.08} position={[-0.35, 0.7, 0]} castShadow>
          <meshStandardMaterial color="#fbbf24" roughness={0.42} />
        </RoundedBox>
        {/* Chimney + Animated Steam Puffs */}
        <mesh position={[0.45, 0.72, 0]} castShadow>
          <cylinderGeometry args={[0.18, 0.14, 0.56, 12]} />
          <meshStandardMaterial color="#1e293b" roughness={0.45} />
        </mesh>
        {/* Brass Headlamp */}
        <mesh position={[0.84, 0.2, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.14, 0.16, 0.1, 14]} />
          <meshBasicMaterial color="#fef08a" />
        </mesh>
        {/* Wheels */}
        {[-0.45, 0.45].map((wx) => (
          <mesh key={wx} position={[wx, -0.4, 0.6]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.26, 0.26, 0.12, 16]} />
            <meshStandardMaterial color="#1e293b" roughness={0.5} />
          </mesh>
        ))}
      </group>

      {/* 4 Sequence Carriages */}
      {puzzle.sequence.map((tok, idx) => {
        const x = -4.25 + idx * 1.72;
        return (
          <group key={`car-${idx}`} position={[x, -0.1, 0]}>
            <RoundedBox args={[1.42, 0.42, 1.1]} radius={0.08} castShadow receiveShadow>
              <meshStandardMaterial color="#d97706" roughness={0.68} />
            </RoundedBox>
            <TokenMesh id={tok} position={[0, 0.66, 0]} />
            {[-0.4, 0.4].map((wx) => (
              <mesh key={wx} position={[wx, -0.28, 0.58]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.22, 0.22, 0.1, 14]} />
                <meshStandardMaterial color="#334155" roughness={0.5} />
              </mesh>
            ))}
          </group>
        );
      })}

      {/* Missing Pattern Carriage (?) */}
      <group position={[2.63, -0.1, 0]}>
        <RoundedBox args={[1.42, 0.42, 1.1]} radius={0.08} castShadow receiveShadow>
          <meshStandardMaterial color={solved ? "#16a34a" : "#0ea5e9"} roughness={0.55} />
        </RoundedBox>
        {solved ? (
          <TokenMesh id={puzzle.answer} position={[0, 0.66, 0]} />
        ) : (
          <Text
            position={[0, 0.72, 0.2]}
            fontSize={0.95}
            color="#fef08a"
            anchorX="center"
            anchorY="middle"
            outlineWidth={0.06}
            outlineColor="#0369a1"
          >
            ?
          </Text>
        )}
        {[-0.4, 0.4].map((wx) => (
          <mesh key={wx} position={[wx, -0.28, 0.58]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.22, 0.22, 0.1, 14]} />
            <meshStandardMaterial color="#334155" roughness={0.5} />
          </mesh>
        ))}
      </group>
      <SteamPuffs />
    </group>
  );
}

export default function UtsavPatternTrainGame({ ageGroup: initialAge }: GameComponentProps) {
  const defaultAge: AgeGroup =
    initialAge && LEVELS.includes(initialAge) ? initialAge : "KG";
  const [ageGroup, setAgeGroup] = useState<AgeGroup>(defaultAge);

  const round = useGameStore((s) => s.round);
  const isMuted = useGameStore((s) => s.isMuted);
  const addStar = useGameStore((s) => s.addStar);
  const nextRound = useGameStore((s) => s.nextRound);
  const setInstruction = useGameStore((s) => s.setInstruction);
  const setCelebrationMessage = useGameStore((s) => s.setCelebrationMessage);

  const [puzzle, setPuzzle] = useState<PatternPuzzle>(() =>
    generatePattern(defaultAge)
  );
  const [solved, setSolved] = useState(false);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  useEffect(() => {
    setInstruction("Which shape comes next on the train?", true);
  }, [puzzle, setInstruction]);

  const handlePick = (id: TokenId) => {
    if (solved) return;
    sfx.unlock();

    if (id === puzzle.answer) {
      setSolved(true);
      sfx.playSuccess();
      speakText(`Choo choo! ${TOKENS[id].label} completes the pattern!`, isMuted);
      setCelebrationMessage(`🚂 Choo-choo! ${TOKENS[id].label}!`);

      const t1 = setTimeout(() => {
        addStar(1);
        sfx.playStar();
      }, 850);

      const t2 = setTimeout(() => {
        setSolved(false);
        setCelebrationMessage(null);
        nextRound();
        setPuzzle(generatePattern(ageGroup));
      }, 2400);

      timersRef.current.push(t1, t2);
    } else {
      sfx.playTryAgain();
      speakText("Look at the pattern on the train and try again!", isMuted);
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
            setPuzzle(generatePattern(lvl));
            setSolved(false);
          }}
          className={`rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-black transition-all cursor-pointer ${
            ageGroup === lvl
              ? "bg-rose-500 text-white shadow"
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
      title="Utsav Pattern Train 3D"
      cameraPosition={[0, 3.0, 10.6]}
      cameraFov={44}
      skyColor="#bae6fd"
      headerExtra={levelSelector}
    >
      <fog attach="fog" args={["#bae6fd", 34, 72]} />
      <ambientLight intensity={0.7} />
      <hemisphereLight args={["#e0f2fe", "#4ade80", 0.72]} />
      <directionalLight position={[6, 12, 8]} intensity={1.5} castShadow shadow-mapSize={[2048, 2048]} />

      {/* Festive Meadow Ground & Valley */}
      <mesh position={[0, -1.35, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[52, 32]} />
        <meshStandardMaterial color="#65c466" roughness={0.94} />
      </mesh>
      <FestiveValleyBackdrop />
      <ContactShadows position={[0, -1.32, 0.5]} opacity={0.34} scale={16} blur={2.4} far={5} />

      {/* Wooden Toy Railway Track */}
      <group position={[0, -0.55, 0]}>
        <mesh position={[0, 0, -0.45]} receiveShadow>
          <boxGeometry args={[28, 0.1, 0.12]} />
          <meshStandardMaterial color="#64748b" metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0, 0.45]} receiveShadow>
          <boxGeometry args={[28, 0.1, 0.12]} />
          <meshStandardMaterial color="#64748b" metalness={0.6} roughness={0.35} />
        </mesh>
        {Array.from({ length: 18 }).map((_, i) => (
          <mesh key={i} position={[-10.5 + i * 1.25, -0.06, 0]} receiveShadow>
            <boxGeometry args={[0.28, 0.08, 1.35]} />
            <meshStandardMaterial color="#78350f" roughness={0.85} />
          </mesh>
        ))}
      </group>

      {/* Toy Train (Engine + 4 Pattern Carriages + 1 Answer Carriage) */}
      <TrainGroup puzzle={puzzle} solved={solved} />

      {/* Interactive 3D Shape Choices */}
      {puzzle.choices.map((id, idx) => (
        <ChoicePedestal
          key={`${round}-choice-${id}-${idx}`}
          id={id}
          x={(idx - 1) * 2.35}
          disabled={solved}
          onPick={() => handlePick(id)}
        />
      ))}
    </GameLayout>
  );
}
