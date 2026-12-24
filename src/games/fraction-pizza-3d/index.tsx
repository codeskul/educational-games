"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Text } from "@react-three/drei";
import { Check } from "lucide-react";
import { GameLayout } from "@/components/game-shell/GameLayout";
import { useGameStore, type AgeGroup } from "@/store/useGameStore";
import { sfx } from "@/lib/soundEffects";
import { speakText } from "@/components/game-shell/VoicePrompt";
import type { GameComponentProps } from "@/config/gamesRegistry";
import { generatePizzaOrder, type PizzaOrder } from "./puzzleGenerator";
import { PizzaSlice } from "./components/PizzaSlice";

type PizzaPhase = "playing" | "wrong" | "celebrating";

const PIZZA_LEVELS: AgeGroup[] = ["Std 3", "Std 4", "Std 5"];

export default function FractionPizzaGame({ ageGroup: initialAge }: GameComponentProps) {
  const defaultAge: AgeGroup =
    initialAge && PIZZA_LEVELS.includes(initialAge) ? initialAge : "Std 3";

  const [ageGroup, setAgeGroup] = useState<AgeGroup>(defaultAge);
  const round = useGameStore((s) => s.round);
  const isMuted = useGameStore((s) => s.isMuted);
  const addStar = useGameStore((s) => s.addStar);
  const nextRound = useGameStore((s) => s.nextRound);
  const setInstruction = useGameStore((s) => s.setInstruction);
  const setCelebrationMessage = useGameStore((s) => s.setCelebrationMessage);

  const [order, setOrder] = useState<PizzaOrder>(() =>
    generatePizzaOrder(defaultAge, 1)
  );
  const [selectedSlices, setSelectedSlices] = useState<number[]>([]);
  const [phase, setPhase] = useState<PizzaPhase>("playing");
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  useEffect(() => {
    setInstruction(
      `Tap ${order.numerator} out of ${order.denominator} pizza slices!`,
      true
    );
  }, [order, setInstruction]);

  const startNewOrder = useCallback(
    (nextAge: AgeGroup, nextRoundNum: number) => {
      clearTimers();
      setSelectedSlices([]);
      setPhase("playing");
      setCelebrationMessage(null);
      setOrder(generatePizzaOrder(nextAge, nextRoundNum));
    },
    [clearTimers, setCelebrationMessage]
  );

  const handleToggleSlice = (idx: number) => {
    if (phase !== "playing") return;
    sfx.unlock();
    setSelectedSlices((prev) => {
      if (prev.includes(idx)) {
        sfx.playReturn();
        return prev.filter((i) => i !== idx);
      }
      sfx.playPop();
      return [...prev, idx];
    });
  };

  const handleServe = () => {
    if (phase !== "playing" || selectedSlices.length === 0) return;
    sfx.unlock();

    if (selectedSlices.length === order.numerator) {
      setPhase("celebrating");
      sfx.playSuccess();
      speakText(
        `Yummy! That is ${order.numerator} out of ${order.denominator}!`,
        isMuted
      );
      setCelebrationMessage(
        `${order.customerEmoji} Yummy! ${order.numerator}/${order.denominator} served!`
      );

      const t1 = setTimeout(() => {
        addStar(1);
        sfx.playStar();
      }, 900);

      const t2 = setTimeout(() => {
        const upcoming = round + 1;
        nextRound();
        startNewOrder(ageGroup, upcoming);
      }, 2400);

      timersRef.current.push(t1, t2);
    } else {
      setPhase("wrong");
      sfx.playTryAgain();
      speakText(
        `Count again! We need ${order.numerator} slices.`,
        isMuted
      );

      const t1 = setTimeout(() => {
        setPhase("playing");
      }, 900);
      timersRef.current.push(t1);
    }
  };

  const levelSelector = (
    <div className="flex items-center gap-1.5 rounded-full bg-white/90 p-1.5 shadow-md border-2 border-white">
      {PIZZA_LEVELS.map((lvl) => (
        <button
          key={lvl}
          type="button"
          onClick={() => {
            sfx.unlock();
            sfx.playPop();
            setAgeGroup(lvl);
            startNewOrder(lvl, round);
          }}
          className={`rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-black transition-all cursor-pointer ${
            ageGroup === lvl
              ? "bg-orange-400 text-white shadow"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          {lvl}
        </button>
      ))}
    </div>
  );

  const serveButton = (
    <button
      type="button"
      onClick={handleServe}
      disabled={selectedSlices.length === 0 || phase !== "playing"}
      className={`flex items-center gap-3 rounded-full px-8 py-4 text-xl font-black shadow-2xl border-4 border-white transition-all cursor-pointer ${
        selectedSlices.length === 0
          ? "bg-slate-300 text-slate-600 cursor-not-allowed"
          : "bg-gradient-to-r from-emerald-400 to-green-500 hover:from-emerald-500 hover:to-green-600 text-white active:scale-95"
      }`}
    >
      <Check className="w-7 h-7 stroke-[3]" />
      <span>
        Serve Pizza ({selectedSlices.length}/{order.denominator})
      </span>
    </button>
  );

  return (
    <GameLayout
      title="Fraction Pizza 3D"
      cameraPosition={[0, 6.8, 7.6]}
      cameraFov={44}
      skyColor="#fef3c7"
      headerExtra={levelSelector}
      overlayAction={serveButton}
    >
      <ambientLight intensity={0.9} />
      <hemisphereLight args={["#fffbeb", "#fcd34d", 0.65]} />
      <directionalLight
        position={[6, 12, 7]}
        intensity={1.3}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />

      {/* Wooden Pizza Serving Table */}
      <mesh position={[0, -0.35, 0]} receiveShadow>
        <cylinderGeometry args={[3.8, 4.0, 0.35, 36]} />
        <meshStandardMaterial color="#b45309" roughness={0.75} />
      </mesh>
      <mesh position={[0, -0.14, 0]} receiveShadow>
        <cylinderGeometry args={[3.15, 3.25, 0.14, 36]} />
        <meshStandardMaterial color="#fde68a" roughness={0.85} />
      </mesh>

      {/* Floating Target Fraction Order Sign */}
      <group position={[0, 2.35, -3.1]}>
        <mesh castShadow>
          <boxGeometry args={[2.5, 2.15, 0.2]} />
          <meshStandardMaterial color="#ffffff" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0, -0.05]}>
          <boxGeometry args={[2.75, 2.4, 0.14]} />
          <meshStandardMaterial color="#ef4444" roughness={0.5} />
        </mesh>
        {/* Numerator */}
        <Text
          position={[0, 0.52, 0.14]}
          fontSize={0.82}
          color="#dc2626"
          anchorX="center"
          anchorY="middle"
        >
          {order.numerator}
        </Text>
        {/* Fraction Bar */}
        <mesh position={[0, 0.0, 0.13]}>
          <boxGeometry args={[1.25, 0.1, 0.04]} />
          <meshBasicMaterial color="#1e293b" />
        </mesh>
        {/* Denominator */}
        <Text
          position={[0, -0.52, 0.14]}
          fontSize={0.82}
          color="#0284c7"
          anchorX="center"
          anchorY="middle"
        >
          {order.denominator}
        </Text>
      </group>

      {/* Interactive 3D Pizza Slices */}
      {Array.from({ length: order.denominator }).map((_, idx) => (
        <PizzaSlice
          key={`order-${order.orderNumber}-slice-${idx}`}
          index={idx}
          totalSlices={order.denominator}
          isSelected={selectedSlices.includes(idx)}
          isShaking={phase === "wrong"}
          disabled={phase !== "playing"}
          onToggle={() => handleToggleSlice(idx)}
        />
      ))}
    </GameLayout>
  );
}
