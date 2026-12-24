"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ContactShadows, RoundedBox } from "@react-three/drei";
import { Check } from "lucide-react";
import * as THREE from "three";
import { GameLayout } from "@/components/game-shell/GameLayout";
import { useGameStore, type AgeGroup } from "@/store/useGameStore";
import { sfx } from "@/lib/soundEffects";
import { speakText } from "@/components/game-shell/VoicePrompt";
import type { GameComponentProps } from "@/config/gamesRegistry";
import { generatePizzaOrder, type PizzaOrder } from "./puzzleGenerator";
import { PizzaSlice } from "./components/PizzaSlice";

type PizzaPhase = "playing" | "wrong" | "celebrating";

const PIZZA_LEVELS: AgeGroup[] = ["Std 3", "Std 4", "Std 5"];

function PizzeriaBackdrop() {
  const clothTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#fff7ed";
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = "rgba(220, 38, 38, 0.28)";
    for (let y = 0; y < 256; y += 32) {
      ctx.fillRect(0, y, 256, 16);
    }
    ctx.fillStyle = "rgba(220, 38, 38, 0.28)";
    for (let x = 0; x < 256; x += 32) {
      ctx.fillRect(x, 0, 16, 256);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(8, 8);
    return tex;
  }, []);

  const woodTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#c88a4b";
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 4) {
      ctx.fillStyle = y % 8 === 0 ? "rgba(120,53,15,0.16)" : "rgba(255,235,205,0.08)";
      ctx.fillRect(0, y, 256, 2);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      clothTexture.dispose();
      woodTexture.dispose();
    };
  }, [clothTexture, woodTexture]);

  return (
    <group>
      {/* Checkered Pizzeria Tablecloth */}
      <mesh position={[0, -0.58, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[36, 28]} />
        <meshStandardMaterial map={clothTexture} roughness={0.9} />
      </mesh>
      {/* Wooden Pizza Peel Handle */}
      <RoundedBox args={[1.05, 0.16, 2.4]} radius={0.08} position={[0, -0.18, 3.65]} castShadow receiveShadow>
        <meshStandardMaterial map={woodTexture} roughness={0.72} />
      </RoundedBox>
      {/* Wooden Pizza Serving Board */}
      <mesh position={[0, -0.35, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[3.72, 3.9, 0.3, 48]} />
        <meshStandardMaterial color="#854d27" roughness={0.78} />
      </mesh>
      <mesh position={[0, -0.16, 0]} receiveShadow>
        <cylinderGeometry args={[3.15, 3.22, 0.12, 48]} />
        <meshStandardMaterial map={woodTexture} roughness={0.74} />
      </mesh>
      {/* Cute Olive Oil Bottle & Herb Jar Props on Side of Table */}
      <group position={[-4.85, -0.55, -1.6]}>
        <mesh position={[0, 0.55, 0]} castShadow>
          <cylinderGeometry args={[0.32, 0.36, 1.1, 18]} />
          <meshStandardMaterial color="#65a30d" roughness={0.25} metalness={0.1} transparent opacity={0.88} />
        </mesh>
        <mesh position={[0, 1.25, 0]} castShadow>
          <cylinderGeometry args={[0.14, 0.24, 0.4, 14]} />
          <meshStandardMaterial color="#84cc16" roughness={0.3} />
        </mesh>
        <mesh position={[0, 1.5, 0]}>
          <cylinderGeometry args={[0.15, 0.14, 0.18, 12]} />
          <meshStandardMaterial color="#92400e" roughness={0.8} />
        </mesh>
      </group>
      <group position={[4.75, -0.55, -1.5]}>
        <mesh position={[0, 0.35, 0]} castShadow>
          <cylinderGeometry args={[0.36, 0.34, 0.7, 18]} />
          <meshStandardMaterial color="#dc2626" roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.72, 0]}>
          <cylinderGeometry args={[0.3, 0.3, 0.14, 16]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.3} />
        </mesh>
      </group>
    </group>
  );
}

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

  const orderAndServeOverlay = (
    <div className="flex flex-col items-center gap-3">
      {/* Crisp Order Card (never overlaps header!) */}
      <div className="flex items-center gap-2.5 sm:gap-4 rounded-3xl bg-white/95 px-4 py-2 sm:px-6 sm:py-2.5 shadow-xl border-4 border-red-400">
        <span className="text-3xl sm:text-4xl">{order.customerEmoji}</span>
        <span className="hidden sm:inline text-lg font-black text-slate-700">
          Order:
        </span>
        <div className="flex flex-col items-center leading-none">
          <span className="text-xl sm:text-3xl font-black text-red-600">
            {order.numerator}
          </span>
          <span className="w-7 sm:w-8 h-1 rounded-full bg-slate-800 my-0.5" />
          <span className="text-xl sm:text-3xl font-black text-sky-600">
            {order.denominator}
          </span>
        </div>
        <button
          type="button"
          onClick={handleServe}
          disabled={selectedSlices.length === 0 || phase !== "playing"}
          className={`ml-1 sm:ml-2 flex items-center gap-1.5 sm:gap-2 rounded-full px-4 py-2.5 sm:px-6 sm:py-3 text-sm sm:text-lg font-black shadow-lg border-2 border-white transition-all cursor-pointer ${
            selectedSlices.length === 0
              ? "bg-slate-200 text-slate-500 cursor-not-allowed"
              : "bg-gradient-to-r from-emerald-400 to-green-500 hover:from-emerald-500 hover:to-green-600 text-white active:scale-95"
          }`}
        >
          <Check className="w-5 h-5 sm:w-6 sm:h-6 stroke-[3]" />
          <span>
            Serve ({selectedSlices.length}/{order.denominator})
          </span>
        </button>
      </div>
    </div>
  );

  return (
    <GameLayout
      title="Fraction Pizza 3D"
      cameraPosition={[0, 6.4, 9.5]}
      cameraFov={44}
      skyColor="#fef3c7"
      headerExtra={levelSelector}
      overlayAction={orderAndServeOverlay}
    >
      <ambientLight intensity={0.95} />
      <hemisphereLight args={["#fffbeb", "#fcd34d", 0.65]} />
      <directionalLight
        position={[6, 12, 7]}
        intensity={1.3}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />

      {/* Cozy Sunlit Pizzeria Table */}
      <group position={[0, 0.72, -0.55]}>
        <PizzeriaBackdrop />
        <ContactShadows position={[0, -0.09, 0]} opacity={0.35} scale={9} blur={1.8} far={2} />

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
      </group>
    </GameLayout>
  );
}
