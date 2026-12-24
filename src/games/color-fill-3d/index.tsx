"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { ContactShadows, RoundedBox } from "@react-three/drei";
import { Check, Eraser } from "lucide-react";
import * as THREE from "three";
import { GameLayout } from "@/components/game-shell/GameLayout";
import { useGameStore } from "@/store/useGameStore";
import { sfx } from "@/lib/soundEffects";
import { speakText } from "@/components/game-shell/VoicePrompt";
import { PAINT_PALETTE, PAINT_SCENES, type PaintPart } from "./scenes";

function PaintablePart({
  part,
  color,
  onPaint,
}: {
  part: PaintPart;
  color: string;
  onPaint: () => void;
}) {
  const ref = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const [pulse, setPulse] = useState(0);

  useFrame((_, delta) => {
    if (!ref.current) return;
    if (pulse > 0) {
      setPulse((p) => Math.max(0, p - delta * 4));
    }
    const targetScale = 1 + (hovered ? 0.04 : 0) + pulse * 0.08;
    ref.current.scale.setScalar(
      THREE.MathUtils.lerp(ref.current.scale.x, targetScale, Math.min(1, delta * 12))
    );
  });

  const handleDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setPulse(1);
    onPaint();
  };

  const material = (
    <meshStandardMaterial
      color={color}
      roughness={color === "#f8fafc" ? 0.72 : 0.38}
      metalness={0.04}
    />
  );

  return (
    <group
      ref={ref}
      position={part.position}
      rotation={part.rotation ?? [0, 0, 0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "auto";
      }}
      onPointerDown={handleDown}
    >
      {part.shape === "roundedBox" && (
        <RoundedBox
          args={[part.args[0], part.args[1], part.args[2]]}
          radius={0.1}
          smoothness={3}
          castShadow
          receiveShadow
        >
          {material}
        </RoundedBox>
      )}
      {part.shape === "box" && (
        <mesh castShadow receiveShadow>
          <boxGeometry args={[part.args[0], part.args[1], part.args[2]]} />
          {material}
        </mesh>
      )}
      {part.shape === "cone" && (
        <mesh castShadow receiveShadow>
          <coneGeometry args={[part.args[0], part.args[1], part.args[2] ?? 24]} />
          {material}
        </mesh>
      )}
      {part.shape === "cylinder" && (
        <mesh castShadow receiveShadow>
          <cylinderGeometry
            args={[part.args[0], part.args[1], part.args[2], part.args[3] ?? 20]}
          />
          {material}
        </mesh>
      )}
      {part.shape === "sphere" && (
        <mesh castShadow receiveShadow>
          <sphereGeometry args={[part.args[0], part.args[1] ?? 24, part.args[2] ?? 24]} />
          {material}
        </mesh>
      )}
    </group>
  );
}

export default function ColorFillGame() {
  const round = useGameStore((s) => s.round);
  const isMuted = useGameStore((s) => s.isMuted);
  const addStar = useGameStore((s) => s.addStar);
  const nextRound = useGameStore((s) => s.nextRound);
  const setInstruction = useGameStore((s) => s.setInstruction);
  const setCelebrationMessage = useGameStore((s) => s.setCelebrationMessage);

  const scene = PAINT_SCENES[(round - 1) % PAINT_SCENES.length];
  const [selectedColor, setSelectedColor] = useState(PAINT_PALETTE[0].hex);
  const [partColors, setPartColors] = useState<Record<string, string>>({});
  const [finishing, setFinishing] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setPartColors({});
    setFinishing(false);
    setInstruction(
      `Pick a color and tap the ${scene.title} to paint it!`,
      true
    );
  }, [scene, setInstruction]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const paintedCount = Object.keys(partColors).filter(
    (id) => partColors[id] && partColors[id] !== "#f8fafc"
  ).length;
  const totalParts = scene.parts.length;
  const allPainted = paintedCount >= totalParts;

  const handlePaintPart = (part: PaintPart) => {
    if (finishing) return;
    sfx.unlock();
    sfx.playPop();
    setPartColors((prev) => ({ ...prev, [part.id]: selectedColor }));
  };

  const handleClear = useCallback(() => {
    if (finishing) return;
    sfx.unlock();
    sfx.playReturn();
    setPartColors({});
  }, [finishing]);

  const handleFinish = () => {
    if (finishing || paintedCount === 0) return;
    setFinishing(true);
    sfx.unlock();
    sfx.playSuccess();
    speakText(`Beautiful painting! You painted the ${scene.title}!`, isMuted);
    setCelebrationMessage(`🎨 Awesome ${scene.title}!`);

    timerRef.current = setTimeout(() => {
      addStar(1);
      sfx.playStar();
      setTimeout(() => {
        setCelebrationMessage(null);
        nextRound();
      }, 1500);
    }, 600);
  };

  const paletteBar = (
    <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 rounded-3xl bg-white/95 px-3 py-2 sm:px-4 sm:py-2.5 shadow-2xl border-4 border-amber-200 max-w-[96vw]">
      {PAINT_PALETTE.map((c) => {
        const active = selectedColor === c.hex;
        return (
          <button
            key={c.hex}
            type="button"
            onClick={() => {
              sfx.unlock();
              sfx.playPop();
              setSelectedColor(c.hex);
            }}
            aria-label={`Paint with ${c.name}`}
            style={{ backgroundColor: c.hex }}
            className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full border-3 transition-transform cursor-pointer ${
              active
                ? "scale-115 border-slate-900 shadow-lg ring-2 ring-white"
                : "border-white shadow hover:scale-105"
            }`}
          />
        );
      })}

      {/* Eraser */}
      <button
        type="button"
        onClick={() => {
          sfx.unlock();
          sfx.playReturn();
          setSelectedColor("#f8fafc");
        }}
        aria-label="Eraser"
        className={`flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-full border-2 cursor-pointer ${
          selectedColor === "#f8fafc"
            ? "bg-slate-800 text-white border-slate-900"
            : "bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200"
        }`}
      >
        <Eraser className="w-4 h-4 sm:w-5 sm:h-5" />
      </button>

      {/* Done / Save Painting Button */}
      <button
        type="button"
        onClick={handleFinish}
        disabled={paintedCount === 0 || finishing}
        className={`ml-1 flex items-center gap-1 rounded-full px-3.5 py-2 sm:px-5 sm:py-2.5 text-xs sm:text-sm font-black shadow-md transition-all cursor-pointer ${
          allPainted
            ? "bg-gradient-to-r from-emerald-400 to-green-500 text-white animate-pulse"
            : "bg-sky-500 hover:bg-sky-600 text-white disabled:opacity-40"
        }`}
      >
        <Check className="w-4 h-4 stroke-[3]" />
        <span>
          Done ({paintedCount}/{totalParts})
        </span>
      </button>
    </div>
  );

  const sceneHeader = (
    <div className="flex items-center gap-2 rounded-full bg-white/95 px-4 py-1.5 shadow-md border-2 border-white">
      <span className="text-xl">{scene.emoji}</span>
      <span className="text-xs sm:text-sm font-black text-slate-800">
        {scene.title}
      </span>
      <button
        type="button"
        onClick={handleClear}
        className="ml-1 rounded-full bg-slate-100 hover:bg-rose-100 text-slate-600 hover:text-rose-700 px-2.5 py-0.5 text-[11px] font-black cursor-pointer"
      >
        Clear
      </button>
    </div>
  );

  return (
    <GameLayout
      title="Color Fill 3D"
      cameraPosition={[0, 1.4, 9.4]}
      cameraFov={44}
      skyColor="#e0f2fe"
      headerExtra={sceneHeader}
      overlayAction={paletteBar}
    >
      <ambientLight intensity={0.78} />
      <hemisphereLight args={["#ffffff", "#fde68a", 0.65]} />
      <directionalLight position={[6, 11, 8]} intensity={1.35} castShadow shadow-mapSize={[2048, 2048]} />

      {/* Warm Wooden Art Table Base */}
      <RoundedBox args={[9.5, 0.36, 5.2]} radius={0.1} position={[0, -1.55, 0]} receiveShadow castShadow>
        <meshStandardMaterial color="#d97706" roughness={0.76} />
      </RoundedBox>
      <RoundedBox args={[9.1, 0.06, 4.8]} radius={0.05} position={[0, -1.35, 0]} receiveShadow>
        <meshStandardMaterial color="#fef3c7" roughness={0.85} />
      </RoundedBox>

      <ContactShadows position={[0, -1.31, 0]} opacity={0.34} scale={11} blur={2.3} far={4} />

      {/* Paintable 3D Coloring Model */}
      <group position={[0, 0.12, 0]}>
        {scene.parts.map((part) => (
          <PaintablePart
            key={`${scene.id}-${part.id}`}
            part={part}
            color={partColors[part.id] ?? part.defaultColor ?? "#f8fafc"}
            onPaint={() => handlePaintPart(part)}
          />
        ))}
      </group>
    </GameLayout>
  );
}
