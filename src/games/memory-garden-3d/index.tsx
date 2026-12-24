"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { ContactShadows, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { GameLayout } from "@/components/game-shell/GameLayout";
import { useGameStore, type AgeGroup } from "@/store/useGameStore";
import { sfx } from "@/lib/soundEffects";
import { speakText } from "@/components/game-shell/VoicePrompt";
import type { GameComponentProps } from "@/config/gamesRegistry";

const LEVELS: AgeGroup[] = ["KG", "Std 1", "Std 2"];

interface CardData {
  id: number;
  pairId: number;
  color: string;
  shape: "sphere" | "cube" | "cone" | "octa" | "torus" | "cylinder";
}

const PAIR_STYLES: { color: string; shape: CardData["shape"] }[] = [
  { color: "#ef4444", shape: "sphere" },
  { color: "#facc15", shape: "octa" },
  { color: "#0ea5e9", shape: "cone" },
  { color: "#8b5cf6", shape: "cube" },
  { color: "#ec4899", shape: "torus" },
  { color: "#22c55e", shape: "cylinder" },
];

function createDeck(ageGroup: AgeGroup): CardData[] {
  const pairCount = ageGroup === "KG" ? 3 : ageGroup === "Std 1" ? 4 : 6;
  const items: CardData[] = [];
  for (let i = 0; i < pairCount; i++) {
    items.push({ id: i * 2, pairId: i, ...PAIR_STYLES[i] });
    items.push({ id: i * 2 + 1, pairId: i, ...PAIR_STYLES[i] });
  }
  return items.sort(() => Math.random() - 0.5);
}

function FlipTile({
  card,
  position,
  isFlipped,
  isMatched,
  disabled,
  onFlip,
}: {
  card: CardData;
  position: [number, number, number];
  isFlipped: boolean;
  isMatched: boolean;
  disabled: boolean;
  onFlip: () => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const speed = Math.min(1, delta * 9);
    const targetRotX = isFlipped || isMatched ? Math.PI : 0;
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      targetRotX,
      speed
    );
    const targetScale = isMatched ? 1.06 : hovered && !disabled && !isFlipped ? 1.08 : 1.0;
    groupRef.current.scale.setScalar(
      THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, speed)
    );
  });

  const handleDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (!disabled && !isFlipped && !isMatched) onFlip();
  };

  return (
    <group
      ref={groupRef}
      position={position}
      onPointerOver={(e) => {
        e.stopPropagation();
        if (!disabled && !isFlipped && !isMatched) {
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
      {/* Wooden Tile Body */}
      <RoundedBox args={[1.65, 0.28, 1.65]} radius={0.12} smoothness={3} castShadow receiveShadow>
        <meshStandardMaterial
          color={isMatched ? "#4ade80" : "#b45309"}
          roughness={0.62}
        />
      </RoundedBox>

      {/* Top (Face-Down) Garden Leaf Accent */}
      <RoundedBox args={[1.3, 0.05, 1.3]} radius={0.08} position={[0, 0.145, 0]}>
        <meshStandardMaterial color="#16a34a" roughness={0.68} />
      </RoundedBox>

      {/* Bottom (Face-Up Revealed 3D Treasure Shape!) */}
      <group position={[0, -0.45, 0]} rotation={[Math.PI, 0, 0]}>
        {card.shape === "sphere" && (
          <mesh castShadow>
            <sphereGeometry args={[0.45, 22, 22]} />
            <meshStandardMaterial color={card.color} roughness={0.32} />
          </mesh>
        )}
        {card.shape === "cube" && (
          <RoundedBox args={[0.75, 0.75, 0.75]} radius={0.08} castShadow>
            <meshStandardMaterial color={card.color} roughness={0.35} />
          </RoundedBox>
        )}
        {card.shape === "cone" && (
          <mesh castShadow>
            <coneGeometry args={[0.46, 0.85, 20]} />
            <meshStandardMaterial color={card.color} roughness={0.35} />
          </mesh>
        )}
        {card.shape === "octa" && (
          <mesh castShadow>
            <octahedronGeometry args={[0.5, 0]} />
            <meshStandardMaterial color={card.color} roughness={0.28} metalness={0.2} />
          </mesh>
        )}
        {card.shape === "torus" && (
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.36, 0.15, 14, 24]} />
            <meshStandardMaterial color={card.color} roughness={0.32} />
          </mesh>
        )}
        {card.shape === "cylinder" && (
          <mesh castShadow>
            <cylinderGeometry args={[0.38, 0.38, 0.7, 20]} />
            <meshStandardMaterial color={card.color} roughness={0.34} />
          </mesh>
        )}
      </group>
    </group>
  );
}

export default function MemoryGardenGame({ ageGroup: initialAge }: GameComponentProps) {
  const defaultAge: AgeGroup =
    initialAge && LEVELS.includes(initialAge) ? initialAge : "KG";
  const [ageGroup, setAgeGroup] = useState<AgeGroup>(defaultAge);

  const round = useGameStore((s) => s.round);
  const isMuted = useGameStore((s) => s.isMuted);
  const addStar = useGameStore((s) => s.addStar);
  const nextRound = useGameStore((s) => s.nextRound);
  const setInstruction = useGameStore((s) => s.setInstruction);
  const setCelebrationMessage = useGameStore((s) => s.setCelebrationMessage);

  const [deck, setDeck] = useState<CardData[]>(() => createDeck(defaultAge));
  const [flippedIds, setFlippedIds] = useState<number[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  useEffect(() => {
    setInstruction("Tap two garden tiles to find matching pairs!", true);
  }, [round, setInstruction]);

  const handleFlip = (card: CardData) => {
    if (busy || flippedIds.includes(card.id) || matchedPairs.includes(card.pairId)) return;
    sfx.unlock();
    sfx.playPop();

    const nextFlipped = [...flippedIds, card.id];
    setFlippedIds(nextFlipped);

    if (nextFlipped.length === 2) {
      setBusy(true);
      const first = deck.find((c) => c.id === nextFlipped[0]);
      const second = deck.find((c) => c.id === nextFlipped[1]);

      if (first && second && first.pairId === second.pairId) {
        const nextMatched = [...matchedPairs, first.pairId];
        setMatchedPairs(nextMatched);
        setFlippedIds([]);
        setBusy(false);
        sfx.playSuccess();

        if (nextMatched.length === deck.length / 2) {
          speakText("Wonderful memory! You found all the pairs!", isMuted);
          setCelebrationMessage("🧠 All pairs matched!");

          const t1 = setTimeout(() => {
            addStar(1);
            sfx.playStar();
          }, 700);
          const t2 = setTimeout(() => {
            setCelebrationMessage(null);
            setMatchedPairs([]);
            setFlippedIds([]);
            setDeck(createDeck(ageGroup));
            nextRound();
          }, 2300);
          timersRef.current.push(t1, t2);
        }
      } else {
        sfx.playTryAgain();
        const t1 = setTimeout(() => {
          setFlippedIds([]);
          setBusy(false);
        }, 900);
        timersRef.current.push(t1);
      }
    }
  };

  const cols = ageGroup === "KG" ? 3 : 4;
  const rows = Math.ceil(deck.length / cols);
  const spacing = 2.05;

  const levelSelector = (
    <div className="flex items-center gap-1.5 rounded-full bg-white/90 p-1.5 shadow-md border-2 border-white">
      {LEVELS.map((lvl) => (
        <button
          key={lvl}
          type="button"
          onClick={() => {
            clearTimers();
            sfx.unlock();
            sfx.playPop();
            setAgeGroup(lvl);
            setDeck(createDeck(lvl));
            setFlippedIds([]);
            setMatchedPairs([]);
            setBusy(false);
          }}
          className={`rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-black transition-all cursor-pointer ${
            ageGroup === lvl
              ? "bg-emerald-500 text-white shadow"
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
      title="Memory Garden 3D"
      cameraPosition={[0, 7.6, 6.2]}
      cameraFov={44}
      skyColor="#dcfce7"
      headerExtra={levelSelector}
    >
      <ambientLight intensity={0.82} />
      <hemisphereLight args={["#e0f2fe", "#4ade80", 0.7]} />
      <directionalLight position={[6, 14, 6]} intensity={1.4} castShadow shadow-mapSize={[2048, 2048]} />

      {/* Warm Garden Soil Bed */}
      <RoundedBox args={[cols * spacing + 1.2, 0.35, rows * spacing + 1.2]} radius={0.14} position={[0, -0.5, 0]} receiveShadow>
        <meshStandardMaterial color="#854d27" roughness={0.92} />
      </RoundedBox>
      <ContactShadows position={[0, -0.3, 0]} opacity={0.32} scale={12} blur={2.4} far={4} />

      {deck.map((card, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const x = (col - (cols - 1) / 2) * spacing;
        const z = (row - (rows - 1) / 2) * spacing;
        return (
          <FlipTile
            key={`${round}-${card.id}`}
            card={card}
            position={[x, 0.15, z]}
            isFlipped={flippedIds.includes(card.id)}
            isMatched={matchedPairs.includes(card.pairId)}
            disabled={busy}
            onFlip={() => handleFlip(card)}
          />
        );
      })}
    </GameLayout>
  );
}
