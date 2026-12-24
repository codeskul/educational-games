"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { ContactShadows, RoundedBox, Text } from "@react-three/drei";
import { Check, RotateCcw } from "lucide-react";
import * as THREE from "three";
import { GameLayout } from "@/components/game-shell/GameLayout";
import { useGameStore, type AgeGroup } from "@/store/useGameStore";
import { sfx } from "@/lib/soundEffects";
import { speakText } from "@/components/game-shell/VoicePrompt";
import type { GameComponentProps } from "@/config/gamesRegistry";

const LEVELS: AgeGroup[] = ["Std 1", "Std 2"];

interface ShopItem {
  name: string;
  emoji: string;
  color: string;
  priceStd1: number;
  priceStd2: number;
}

const SHOP_ITEMS: ShopItem[] = [
  { name: "Apple", emoji: "🍎", color: "#ef4444", priceStd1: 5, priceStd2: 12 },
  { name: "Mango", emoji: "🥭", color: "#f59e0b", priceStd1: 7, priceStd2: 16 },
  { name: "Pencil", emoji: "✏️", color: "#eab308", priceStd1: 3, priceStd2: 8 },
  { name: "Toy Ball", emoji: "⚽", color: "#0ea5e9", priceStd1: 10, priceStd2: 18 },
  { name: "Notebook", emoji: "📓", color: "#8b5cf6", priceStd1: 8, priceStd2: 15 },
  { name: "Juice Box", emoji: "🧃", color: "#f97316", priceStd1: 6, priceStd2: 14 },
];

const COINS = [
  { value: 1, x: -3.15, outerColor: "#cbd5e1", innerColor: "#f1f5f9", radius: 0.62, metalness: 0.65 },
  { value: 2, x: -1.05, outerColor: "#94a3b8", innerColor: "#f1f5f9", radius: 0.68, metalness: 0.6 },
  { value: 5, x: 1.05, outerColor: "#d97706", innerColor: "#fde68a", radius: 0.72, metalness: 0.55 },
  { value: 10, x: 3.15, outerColor: "#eab308", innerColor: "#f8fafc", radius: 0.78, metalness: 0.6 },
];

function Coin3D({
  value,
  x,
  outerColor,
  innerColor,
  radius,
  metalness,
  disabled,
  onAdd,
}: (typeof COINS)[number] & { disabled: boolean; onAdd: () => void }) {
  const ref = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((_, delta) => {
    if (!ref.current) return;
    const speed = Math.min(1, delta * 10);
    const targetY = hovered && !disabled ? 0.34 : 0.14;
    ref.current.position.y = THREE.MathUtils.lerp(ref.current.position.y, targetY, speed);
    const targetScale = hovered && !disabled ? 1.12 : 1.0;
    ref.current.scale.setScalar(THREE.MathUtils.lerp(ref.current.scale.x, targetScale, speed));
  });

  const handleDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (!disabled) onAdd();
  };

  return (
    <group
      ref={ref}
      position={[x, 0.14, 1.85]}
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
      {/* Invisible touch hitbox */}
      <mesh visible={false}>
        <cylinderGeometry args={[radius + 0.25, radius + 0.25, 0.6, 16]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
      {/* Outer Coin Rim */}
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius, 0.16, 32]} />
        <meshStandardMaterial color={outerColor} metalness={metalness} roughness={0.28} />
      </mesh>
      {/* Inner Core (creates iconic bi-metallic ₹10 look!) */}
      <mesh position={[0, 0.085, 0]}>
        <cylinderGeometry args={[radius * 0.7, radius * 0.7, 0.02, 28]} />
        <meshStandardMaterial color={innerColor} metalness={metalness} roughness={0.25} />
      </mesh>
      {/* Crisp High-Contrast Rupee Value */}
      <Text
        position={[0, 0.115, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.44}
        color="#0f172a"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.035}
        outlineColor="#ffffff"
        depthOffset={-1}
      >
        {`₹${value}`}
      </Text>
    </group>
  );
}

function BazaarAwning() {
  const stripes = 9;
  const stripeW = 1.15;
  const startX = -((stripes - 1) * stripeW) / 2;
  return (
    <group position={[0, 3.65, -2.0]}>
      {/* Wooden Support Poles */}
      <mesh position={[-4.8, -2.0, -0.4]} castShadow>
        <cylinderGeometry args={[0.14, 0.16, 4.2, 10]} />
        <meshStandardMaterial color="#78350f" roughness={0.85} />
      </mesh>
      <mesh position={[4.8, -2.0, -0.4]} castShadow>
        <cylinderGeometry args={[0.14, 0.16, 4.2, 10]} />
        <meshStandardMaterial color="#78350f" roughness={0.85} />
      </mesh>
      {/* Striped Saffron & Red Cloth Awning raised cleanly above price board */}
      <group rotation={[0.2, 0, 0]}>
        {Array.from({ length: stripes }).map((_, i) => (
          <RoundedBox
            key={i}
            args={[stripeW - 0.02, 0.12, 2.2]}
            radius={0.04}
            position={[startX + i * stripeW, 0, 0.25]}
            castShadow
          >
            <meshStandardMaterial
              color={i % 2 === 0 ? "#dc2626" : "#fbbf24"}
              roughness={0.78}
            />
          </RoundedBox>
        ))}
      </group>
      {/* Warm Hanging Bazaar Fairy Bulbs clearly below the awning edge */}
      {[-3.4, -1.7, 0, 1.7, 3.4].map((x, idx) => (
        <mesh key={idx} position={[x, -0.58, 1.28]}>
          <sphereGeometry args={[0.12, 12, 12]} />
          <meshBasicMaterial color="#fef08a" />
        </mesh>
      ))}
    </group>
  );
}

export default function BazaarShopGame({ ageGroup: initialAge }: GameComponentProps) {
  const defaultAge: AgeGroup =
    initialAge && LEVELS.includes(initialAge) ? initialAge : "Std 1";
  const [ageGroup, setAgeGroup] = useState<AgeGroup>(defaultAge);

  const round = useGameStore((s) => s.round);
  const isMuted = useGameStore((s) => s.isMuted);
  const addStar = useGameStore((s) => s.addStar);
  const nextRound = useGameStore((s) => s.nextRound);
  const setInstruction = useGameStore((s) => s.setInstruction);
  const setCelebrationMessage = useGameStore((s) => s.setCelebrationMessage);

  const [paidCoins, setPaidCoins] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const item = SHOP_ITEMS[(round - 1) % SHOP_ITEMS.length];
  const price = ageGroup === "Std 1" ? item.priceStd1 : item.priceStd2;
  const currentTotal = useMemo(
    () => paidCoins.reduce((sum, v) => sum + v, 0),
    [paidCoins]
  );

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  useEffect(() => {
    setInstruction(
      `Pay ${price} rupees for the ${item.name}!`,
      true
    );
  }, [item, price, setInstruction]);

  const handleAddCoin = (val: number) => {
    if (solved) return;
    sfx.unlock();
    sfx.playPop();
    setPaidCoins((prev) => [...prev, val]);
  };

  const handleClear = () => {
    if (solved) return;
    sfx.unlock();
    sfx.playReturn();
    setPaidCoins([]);
  };

  const handlePay = () => {
    if (solved || paidCoins.length === 0) return;
    sfx.unlock();

    if (currentTotal === price) {
      setSolved(true);
      sfx.playSuccess();
      speakText(`Thank you! Exactly ${price} rupees!`, isMuted);
      setCelebrationMessage(`${item.emoji} Sold! ₹${price} paid!`);

      const t1 = setTimeout(() => {
        addStar(1);
        sfx.playStar();
      }, 850);

      const t2 = setTimeout(() => {
        setPaidCoins([]);
        setSolved(false);
        setCelebrationMessage(null);
        nextRound();
      }, 2400);

      timersRef.current.push(t1, t2);
    } else {
      sfx.playTryAgain();
      const hint = currentTotal > price ? "Too much!" : "Need a little more!";
      speakText(`${currentTotal} rupees. ${hint}`, isMuted);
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
            setPaidCoins([]);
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

  const paymentBar = (
    <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 rounded-3xl bg-white/95 px-3.5 py-2 sm:px-5 sm:py-2.5 shadow-2xl border-4 border-amber-300">
      <div className="flex items-center gap-1.5 sm:gap-2 pr-2 border-r-2 border-slate-200">
        <span className="text-2xl sm:text-3xl">{item.emoji}</span>
        <div className="leading-tight">
          <div className="text-[10px] sm:text-xs font-extrabold text-slate-500 uppercase">Price</div>
          <div className="text-lg sm:text-xl font-black text-rose-600">₹{price}</div>
        </div>
      </div>

      <div className="leading-tight px-0.5 sm:px-1">
        <div className="text-[10px] sm:text-xs font-extrabold text-slate-500 uppercase">Paid</div>
        <div
          className={`text-lg sm:text-xl font-black ${
            currentTotal === price
              ? "text-emerald-600"
              : currentTotal > price
              ? "text-rose-600"
              : "text-sky-600"
          }`}
        >
          ₹{currentTotal}
        </div>
      </div>

      <button
        type="button"
        onClick={handleClear}
        disabled={paidCoins.length === 0 || solved}
        aria-label="Clear coins"
        className="flex items-center gap-1 rounded-full bg-slate-100 hover:bg-slate-200 px-3 py-2 sm:px-3.5 sm:py-2.5 text-slate-700 font-black text-xs sm:text-sm disabled:opacity-40 cursor-pointer"
      >
        <RotateCcw className="w-4 h-4" />
        <span className="hidden sm:inline">Clear</span>
      </button>

      <button
        type="button"
        onClick={handlePay}
        disabled={paidCoins.length === 0 || solved}
        className="flex items-center gap-1 sm:gap-1.5 rounded-full bg-gradient-to-r from-emerald-400 to-green-500 hover:from-emerald-500 hover:to-green-600 px-4 py-2 sm:px-6 sm:py-2.5 text-white font-black text-sm sm:text-base shadow-md active:scale-95 disabled:opacity-50 cursor-pointer"
      >
        <Check className="w-4 h-4 sm:w-5 sm:h-5 stroke-[3]" />
        <span>Pay ₹{currentTotal}</span>
      </button>
    </div>
  );

  return (
    <GameLayout
      title="Bazaar Shop 3D"
      cameraPosition={[0, 5.2, 10.2]}
      cameraFov={44}
      skyColor="#fef3c7"
      headerExtra={levelSelector}
      overlayAction={paymentBar}
    >
      <ambientLight intensity={0.78} />
      <hemisphereLight args={["#fffbeb", "#d97706", 0.65]} />
      <directionalLight
        position={[5, 11, 7]}
        intensity={1.45}
        castShadow
        shadow-mapSize={[2048, 2048]}
      />

      {/* Vibrant Indian Market Awning & Lights */}
      <BazaarAwning />

      {/* Decorative Fruit Basket Props on Counter Sides */}
      <group position={[-4.05, 0.25, -0.4]}>
        <mesh castShadow><cylinderGeometry args={[0.62, 0.48, 0.42, 14]} /><meshStandardMaterial color="#92400e" roughness={0.85} /></mesh>
        <mesh position={[-0.2, 0.28, 0]} castShadow><sphereGeometry args={[0.2, 12, 12]} /><meshStandardMaterial color="#ef4444" roughness={0.45} /></mesh>
        <mesh position={[0.2, 0.28, 0.1]} castShadow><sphereGeometry args={[0.2, 12, 12]} /><meshStandardMaterial color="#f59e0b" roughness={0.45} /></mesh>
        <mesh position={[0, 0.36, -0.14]} castShadow><sphereGeometry args={[0.2, 12, 12]} /><meshStandardMaterial color="#22c55e" roughness={0.45} /></mesh>
      </group>
      <group position={[4.05, 0.25, -0.4]}>
        <mesh castShadow><cylinderGeometry args={[0.62, 0.48, 0.42, 14]} /><meshStandardMaterial color="#92400e" roughness={0.85} /></mesh>
        <mesh position={[-0.18, 0.28, 0.1]} castShadow><sphereGeometry args={[0.21, 12, 12]} /><meshStandardMaterial color="#f97316" roughness={0.45} /></mesh>
        <mesh position={[0.18, 0.28, -0.05]} castShadow><sphereGeometry args={[0.21, 12, 12]} /><meshStandardMaterial color="#fbbf24" roughness={0.45} /></mesh>
      </group>

      {/* Wooden Bazaar Counter */}
      <RoundedBox args={[10.5, 0.45, 5.8]} radius={0.1} smoothness={3} position={[0, -0.22, 0.6]} receiveShadow castShadow>
        <meshStandardMaterial color="#b45309" roughness={0.75} />
      </RoundedBox>
      <RoundedBox args={[10.1, 0.08, 5.4]} radius={0.05} smoothness={2} position={[0, 0.02, 0.6]} receiveShadow>
        <meshStandardMaterial color="#fde68a" roughness={0.82} />
      </RoundedBox>

      <ContactShadows position={[0, 0.07, 0.6]} opacity={0.32} scale={11} blur={2.2} far={4} />

      {/* Brass Payment Tray in Center */}
      <RoundedBox args={[3.4, 0.12, 1.8]} radius={0.06} position={[0, 0.09, -0.45]} castShadow receiveShadow>
        <meshStandardMaterial color="#92400e" roughness={0.68} />
      </RoundedBox>
      <RoundedBox args={[3.1, 0.06, 1.5]} radius={0.04} position={[0, 0.14, -0.45]} receiveShadow>
        <meshStandardMaterial color="#1f3b2e" roughness={0.95} />
      </RoundedBox>
      <Text
        position={[0, 0.22, -0.45]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.68}
        color={currentTotal === price ? "#4ade80" : "#ffffff"}
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.03}
        outlineColor="#0f172a"
        depthOffset={-1}
      >
        {`₹${currentTotal}`}
      </Text>

      {/* Stacked Coins Placed on Tray (visual feedback) */}
      {paidCoins.slice(0, 8).map((val, idx) => (
        <mesh
          key={`paid-${idx}`}
          position={[-1.15 + (idx % 4) * 0.78, 0.24 + Math.floor(idx / 4) * 0.14, -0.95]}
          castShadow
        >
          <cylinderGeometry args={[0.28, 0.28, 0.11, 20]} />
          <meshStandardMaterial
            color={val >= 5 ? "#fbbf24" : "#cbd5e1"}
            metalness={0.8}
            roughness={0.28}
          />
        </mesh>
      ))}

      {/* Back Market Sign with Item Price (clear below awning!) */}
      <group position={[0, 1.5, -2.0]}>
        <RoundedBox args={[4.4, 1.65, 0.22]} radius={0.12} castShadow>
          <meshStandardMaterial color="#dc2626" roughness={0.55} />
        </RoundedBox>
        <RoundedBox args={[4.06, 1.32, 0.18]} radius={0.08} position={[0, 0, 0.06]}>
          <meshStandardMaterial color="#fffbeb" roughness={0.6} />
        </RoundedBox>
        <Text position={[0, 0.24, 0.18]} fontSize={0.48} color="#1e293b" anchorX="center" anchorY="middle">
          {item.name}
        </Text>
        <Text position={[0, -0.28, 0.18]} fontSize={0.6} color="#dc2626" anchorX="center" anchorY="middle">
          {`₹${price}`}
        </Text>
      </group>

      {/* Interactive 3D Indian Rupee Coins */}
      {COINS.map((coin) => (
        <Coin3D
          key={coin.value}
          {...coin}
          disabled={solved}
          onAdd={() => handleAddCoin(coin.value)}
        />
      ))}
    </GameLayout>
  );
}
