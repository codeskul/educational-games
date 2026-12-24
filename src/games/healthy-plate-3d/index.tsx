"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { ContactShadows, RoundedBox, Text } from "@react-three/drei";
import * as THREE from "three";
import { GameLayout } from "@/components/game-shell/GameLayout";
import { useGameStore } from "@/store/useGameStore";
import { sfx } from "@/lib/soundEffects";
import { speakText } from "@/components/game-shell/VoicePrompt";

interface FoodItem {
  id: "apple" | "candy" | "broccoli" | "soda" | "carrot" | "donut" | "milk";
  name: string;
  emoji: string;
  category: "healthy" | "treat";
  fact: string;
}

const FOOD_ITEMS: FoodItem[] = [
  { id: "apple", name: "Apple", emoji: "🍎", category: "healthy", fact: "Apples give vitamins and keep us strong!" },
  { id: "candy", name: "Candy Bar", emoji: "🍬", category: "treat", fact: "Candy has lots of sugar, so enjoy it only sometimes!" },
  { id: "broccoli", name: "Broccoli", emoji: "🥦", category: "healthy", fact: "Green veggies help your body grow healthy!" },
  { id: "soda", name: "Soda Can", emoji: "🥤", category: "treat", fact: "Plain water and milk are much healthier than soda!" },
  { id: "carrot", name: "Carrot", emoji: "🥕", category: "healthy", fact: "Carrots are great for your eyes!" },
  { id: "donut", name: "Donut", emoji: "🍩", category: "treat", fact: "Sweet treats are fine occasionally, not every day!" },
  { id: "milk", name: "Milk Glass", emoji: "🥛", category: "healthy", fact: "Milk makes your bones and teeth super strong!" },
];

function RealisticFoodModel({ id }: { id: FoodItem["id"] }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.9) * 0.35;
  });

  return (
    <group ref={ref}>
      {id === "apple" && (
        <group>
          <mesh scale={[1.05, 0.95, 1.05]} castShadow>
            <sphereGeometry args={[0.62, 28, 28]} />
            <meshStandardMaterial color="#dc2626" roughness={0.28} metalness={0.05} />
          </mesh>
          {/* Slight warm golden blush */}
          <mesh position={[0.25, -0.1, 0.3]} scale={[0.55, 0.6, 0.5]}>
            <sphereGeometry args={[0.45, 16, 16]} />
            <meshStandardMaterial color="#ef4444" roughness={0.32} />
          </mesh>
          {/* Brown Stem */}
          <mesh position={[0, 0.68, 0]} rotation={[0.12, 0, -0.1]} castShadow>
            <cylinderGeometry args={[0.045, 0.06, 0.34, 10]} />
            <meshStandardMaterial color="#78350f" roughness={0.85} />
          </mesh>
          {/* Green Leaf */}
          <mesh position={[0.24, 0.68, 0]} rotation={[0.2, 0, -0.55]} scale={[1.5, 0.45, 0.8]} castShadow>
            <sphereGeometry args={[0.2, 14, 14]} />
            <meshStandardMaterial color="#16a34a" roughness={0.65} />
          </mesh>
        </group>
      )}

      {id === "carrot" && (
        <group rotation={[0, 0, -0.45]} position={[0, 0.15, 0]}>
          {/* Tapered Carrot Body */}
          <mesh position={[0, -0.1, 0]} rotation={[Math.PI, 0, 0]} castShadow>
            <coneGeometry args={[0.36, 1.55, 22]} />
            <meshStandardMaterial color="#f97316" roughness={0.55} />
          </mesh>
          {/* Rounded Top Shoulder */}
          <mesh position={[0, 0.64, 0]} castShadow>
            <sphereGeometry args={[0.35, 20, 14]} />
            <meshStandardMaterial color="#ea580c" roughness={0.55} />
          </mesh>
          {/* Natural Carrot Ridge Lines */}
          {[0.3, 0.02, -0.26].map((y, i) => (
            <mesh key={i} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.28 - i * 0.055, 0.018, 8, 22]} />
              <meshStandardMaterial color="#c2410c" roughness={0.7} />
            </mesh>
          ))}
          {/* Lush Leafy Green Tops */}
          {[-0.22, 0, 0.22].map((dx, i) => (
            <mesh
              key={i}
              position={[dx, 1.05, i === 1 ? -0.06 : 0.05]}
              rotation={[0.1, 0, dx * -1.4]}
              scale={[0.45, 1.65, 0.45]}
              castShadow
            >
              <sphereGeometry args={[0.22, 12, 12]} />
              <meshStandardMaterial color={i === 1 ? "#15803d" : "#22c55e"} roughness={0.72} />
            </mesh>
          ))}
        </group>
      )}

      {id === "broccoli" && (
        <group>
          {/* Thick Pale Green Stem */}
          <mesh position={[0, -0.35, 0]} castShadow>
            <cylinderGeometry args={[0.26, 0.34, 0.85, 18]} />
            <meshStandardMaterial color="#86efac" roughness={0.7} />
          </mesh>
          {/* Fluffy Dark Green Florets Cluster */}
          {[
            [0, 0.38, 0, 0.46],
            [-0.42, 0.2, 0.14, 0.36],
            [0.42, 0.2, 0.14, 0.36],
            [-0.22, 0.24, -0.36, 0.34],
            [0.24, 0.24, -0.34, 0.34],
            [0, 0.22, 0.38, 0.34],
          ].map(([x, y, z, r], i) => (
            <mesh key={i} position={[x, y, z]} castShadow>
              <sphereGeometry args={[r, 16, 16]} />
              <meshStandardMaterial color={i % 2 === 0 ? "#15803d" : "#166534"} roughness={0.82} />
            </mesh>
          ))}
        </group>
      )}

      {id === "donut" && (
        <group rotation={[0.55, 0, 0]} position={[0, 0.12, 0]}>
          {/* Baked Golden Dough Ring */}
          <mesh castShadow>
            <torusGeometry args={[0.52, 0.24, 22, 36]} />
            <meshStandardMaterial color="#d97706" roughness={0.7} />
          </mesh>
          {/* Glossy Pink Frosting Glaze */}
          <mesh position={[0, 0, 0.045]}>
            <torusGeometry args={[0.52, 0.225, 22, 36]} />
            <meshStandardMaterial color="#f472b6" roughness={0.28} metalness={0.06} />
          </mesh>
          {/* Colorful Sprinkles */}
          {[
            [0.48, 0.12, 0.27, "#fde047"],
            [-0.45, 0.2, 0.27, "#38bdf8"],
            [0.12, 0.5, 0.27, "#ffffff"],
            [-0.18, -0.48, 0.27, "#4ade80"],
            [0.32, -0.4, 0.27, "#ef4444"],
          ].map(([x, y, z, c], i) => (
            <mesh key={i} position={[x as number, y as number, z as number]} rotation={[0.3, 0.2, i * 0.9]}>
              <capsuleGeometry args={[0.032, 0.11, 6, 8]} />
              <meshStandardMaterial color={c as string} roughness={0.35} />
            </mesh>
          ))}
        </group>
      )}

      {id === "milk" && (
        <group>
          {/* Glass Outer Tumbler */}
          <mesh castShadow>
            <cylinderGeometry args={[0.46, 0.36, 1.32, 26]} />
            <meshStandardMaterial color="#e0f2fe" transparent opacity={0.38} roughness={0.12} metalness={0.2} />
          </mesh>
          {/* Creamy White Milk Inside */}
          <mesh position={[0, -0.1, 0]}>
            <cylinderGeometry args={[0.41, 0.33, 1.0, 24]} />
            <meshStandardMaterial color="#ffffff" roughness={0.32} />
          </mesh>
          {/* Cute Blue Straw */}
          <mesh position={[0.14, 0.52, 0]} rotation={[0, 0, -0.18]}>
            <cylinderGeometry args={[0.045, 0.045, 1.2, 10]} />
            <meshStandardMaterial color="#0ea5e9" roughness={0.4} />
          </mesh>
        </group>
      )}

      {id === "soda" && (
        <group>
          {/* Metallic Red Soda Can */}
          <mesh castShadow>
            <cylinderGeometry args={[0.42, 0.42, 1.25, 28]} />
            <meshStandardMaterial color="#ef4444" metalness={0.55} roughness={0.28} />
          </mesh>
          {/* White Wave Label Band */}
          <mesh position={[0, 0, 0]}>
            <cylinderGeometry args={[0.425, 0.425, 0.32, 28]} />
            <meshStandardMaterial color="#ffffff" roughness={0.35} />
          </mesh>
          {/* Silver Top & Bottom Rims */}
          <mesh position={[0, 0.64, 0]}>
            <cylinderGeometry args={[0.4, 0.42, 0.08, 28]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.22} />
          </mesh>
          <mesh position={[0, -0.64, 0]}>
            <cylinderGeometry args={[0.42, 0.38, 0.08, 28]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.22} />
          </mesh>
        </group>
      )}

      {id === "candy" && (
        <group rotation={[0, 0.2, 0.15]}>
          {/* Foil Wrapped Candy Bar */}
          <RoundedBox args={[1.38, 0.52, 0.72]} radius={0.08} castShadow>
            <meshStandardMaterial color="#ec4899" roughness={0.32} metalness={0.18} />
          </RoundedBox>
          {/* Diagonal Gold Wrapper Stripe */}
          <mesh position={[0, 0, 0.01]}>
            <boxGeometry args={[0.48, 0.55, 0.75]} />
            <meshStandardMaterial color="#fde047" roughness={0.3} metalness={0.25} />
          </mesh>
          {/* Twisted Candy Ends */}
          <mesh position={[-0.84, 0, 0]} rotation={[0, 0, -Math.PI / 2]} castShadow>
            <coneGeometry args={[0.28, 0.4, 8]} />
            <meshStandardMaterial color="#f472b6" roughness={0.4} />
          </mesh>
          <mesh position={[0.84, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <coneGeometry args={[0.28, 0.4, 8]} />
            <meshStandardMaterial color="#f472b6" roughness={0.4} />
          </mesh>
        </group>
      )}
    </group>
  );
}

function CeramicPlate({
  x,
  rimColor,
  innerColor,
  label,
  labelColor,
}: {
  x: number;
  rimColor: string;
  innerColor: string;
  label: string;
  labelColor: string;
}) {
  return (
    <group position={[x, -0.06, 0]}>
      {/* Plate Base */}
      <mesh receiveShadow castShadow>
        <cylinderGeometry args={[1.68, 1.32, 0.16, 40]} />
        <meshStandardMaterial color={innerColor} roughness={0.25} metalness={0.05} />
      </mesh>
      {/* Curved Glossy Colored Ceramic Rim */}
      <mesh position={[0, 0.07, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[1.62, 0.12, 16, 44]} />
        <meshStandardMaterial color={rimColor} roughness={0.24} metalness={0.08} />
      </mesh>
      {/* Crisp Label Clearly Placed in Front of Plate on the Table */}
      <Text
        position={[0, 0.0, 2.08]}
        rotation={[-Math.PI / 2.2, 0, 0]}
        fontSize={0.42}
        color={labelColor}
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.04}
        outlineColor="#ffffff"
      >
        {label}
      </Text>
    </group>
  );
}

export default function HealthyPlateGame() {
  const round = useGameStore((s) => s.round);
  const isMuted = useGameStore((s) => s.isVoiceMuted);
  const addStar = useGameStore((s) => s.addStar);
  const nextRound = useGameStore((s) => s.nextRound);
  const setInstruction = useGameStore((s) => s.setInstruction);
  const setCelebrationMessage = useGameStore((s) => s.setCelebrationMessage);

  const food = FOOD_ITEMS[(round - 1) % FOOD_ITEMS.length];
  const [solved, setSolved] = useState(false);
  const [placedSide, setPlacedSide] = useState<"healthy" | "treat" | null>(null);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  // Procedural warm oak dining table wood grain texture
  const woodTex = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#b97338";
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 4) {
      ctx.fillStyle = y % 8 === 0 ? "rgba(100,45,10,0.18)" : "rgba(255,225,185,0.08)";
      ctx.fillRect(0, y, 256, 2);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 2);
    return tex;
  }, []);

  useEffect(() => () => woodTex.dispose(), [woodTex]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  useEffect(() => {
    setSolved(false);
    setPlacedSide(null);
    setInstruction(
      `Is ${food.name} an everyday healthy food or a sometimes treat?`,
      true
    );
  }, [food, setInstruction]);

  const handleSort = (choice: "healthy" | "treat") => {
    if (solved) return;
    sfx.unlock();

    if (choice === food.category) {
      setSolved(true);
      setPlacedSide(choice);
      sfx.playSuccess();
      speakText(`Great choice! ${food.fact}`, isMuted);
      setCelebrationMessage(
        `${food.emoji} ${choice === "healthy" ? "Healthy food!" : "Sometimes treat!"}`
      );

      const t1 = setTimeout(() => {
        addStar(1);
        sfx.playStar();
      }, 850);
      const t2 = setTimeout(() => {
        setCelebrationMessage(null);
        nextRound();
      }, 2500);
      timersRef.current.push(t1, t2);
    } else {
      sfx.playTryAgain();
      speakText("Think about what helps your body grow strong! Try again!", isMuted);
    }
  };

  const foodX = placedSide === "healthy" ? -3.0 : placedSide === "treat" ? 3.0 : 0;

  const buttons = (
    <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
      <button
        type="button"
        onClick={() => handleSort("healthy")}
        disabled={solved}
        className="rounded-full bg-gradient-to-r from-emerald-400 to-green-500 hover:from-emerald-500 hover:to-green-600 px-6 py-3 sm:px-8 sm:py-4 text-white font-black text-base sm:text-lg shadow-2xl border-4 border-white active:scale-95 disabled:opacity-60 cursor-pointer"
      >
        🥗 Everyday Healthy
      </button>
      <button
        type="button"
        onClick={() => handleSort("treat")}
        disabled={solved}
        className="rounded-full bg-gradient-to-r from-pink-400 to-rose-500 hover:from-pink-500 hover:to-rose-600 px-6 py-3 sm:px-8 sm:py-4 text-white font-black text-base sm:text-lg shadow-2xl border-4 border-white active:scale-95 disabled:opacity-60 cursor-pointer"
      >
        🍬 Sometimes Treat
      </button>
    </div>
  );

  return (
    <GameLayout
      title="Healthy Plate 3D"
      cameraPosition={[0, 4.6, 9.8]}
      cameraFov={44}
      skyColor="#fef9c3"
      overlayAction={buttons}
    >
      <ambientLight intensity={0.78} />
      <hemisphereLight args={["#fffbeb", "#fde68a", 0.65]} />
      <directionalLight
        position={[6, 12, 8]}
        intensity={1.45}
        castShadow
        shadow-mapSize={[2048, 2048]}
      />

      {/* Warm Oak Kitchen Table */}
      <RoundedBox args={[11.6, 0.44, 6.2]} radius={0.14} position={[0, -0.36, 0.2]} receiveShadow castShadow>
        <meshStandardMaterial map={woodTex} roughness={0.72} />
      </RoundedBox>
      <ContactShadows position={[0, -0.13, 0.2]} opacity={0.34} scale={12} blur={2.4} far={4} />

      {/* Glossy Ceramic Sorting Plates */}
      <CeramicPlate x={-3.0} rimColor="#22c55e" innerColor="#f0fdf4" label="Healthy" labelColor="#15803d" />
      <CeramicPlate x={3.0} rimColor="#ec4899" innerColor="#fdf2f8" label="Sometimes" labelColor="#be185d" />

      {/* Real Multi-Part 3D Food Showcase */}
      <group position={[foodX, 0.78, 0]}>
        <RealisticFoodModel id={food.id} />
        <Text
          position={[0, 1.38, 0]}
          fontSize={0.56}
          color="#1e293b"
          anchorX="center"
          outlineWidth={0.045}
          outlineColor="#ffffff"
        >
          {food.name}
        </Text>
      </group>
    </GameLayout>
  );
}
