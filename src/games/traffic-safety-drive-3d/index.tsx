"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { ContactShadows, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { GameLayout } from "@/components/game-shell/GameLayout";
import { useGameStore } from "@/store/useGameStore";
import { sfx } from "@/lib/soundEffects";
import { speakText } from "@/components/game-shell/VoicePrompt";

type LightState = "red" | "yellow" | "green";
type ActionChoice = "stop" | "wait" | "go";

const LIGHT_PROMPTS: Record<LightState, { answer: ActionChoice; prompt: string; fact: string }> = {
  red: {
    answer: "stop",
    prompt: "The traffic light is RED! What should the bus do?",
    fact: "Red means STOP! Always wait behind the white zebra crossing.",
  },
  yellow: {
    answer: "wait",
    prompt: "The traffic light is YELLOW! What should the bus do?",
    fact: "Yellow means WAIT and get ready to stop safely!",
  },
  green: {
    answer: "go",
    prompt: "The traffic light is GREEN! What should the bus do?",
    fact: "Green means GO! Look both ways and drive safely.",
  },
};

const ORDER: LightState[] = ["red", "green", "yellow", "red", "yellow", "green"];

function ToyBus({ moving }: { moving: boolean }) {
  const busRef = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (!busRef.current) return;
    if (moving) {
      busRef.current.position.x = THREE.MathUtils.lerp(busRef.current.position.x, 4.2, Math.min(1, delta * 2.1));
    } else {
      busRef.current.position.x = THREE.MathUtils.lerp(busRef.current.position.x, -2.5, Math.min(1, delta * 5));
    }
  });

  return (
    <group ref={busRef} position={[-2.5, 0.35, 0.9]}>
      {/* Main School Bus Body */}
      <RoundedBox args={[2.5, 1.25, 1.25]} radius={0.12} castShadow receiveShadow>
        <meshStandardMaterial color="#facc15" roughness={0.42} />
      </RoundedBox>
      {/* Windows */}
      {[-0.7, 0, 0.7].map((x) => (
        <mesh key={x} position={[x, 0.25, 0.64]}>
          <boxGeometry args={[0.52, 0.44, 0.04]} />
          <meshStandardMaterial color="#bae6fd" roughness={0.2} metalness={0.3} />
        </mesh>
      ))}
      {/* Front Windshield */}
      <mesh position={[1.26, 0.22, 0]}>
        <boxGeometry args={[0.04, 0.5, 0.98]} />
        <meshStandardMaterial color="#bae6fd" roughness={0.2} metalness={0.3} />
      </mesh>
      {/* Headlights */}
      <mesh position={[1.27, -0.25, 0.38]}>
        <sphereGeometry args={[0.1, 10, 10]} />
        <meshBasicMaterial color="#fef08a" />
      </mesh>
      <mesh position={[1.27, -0.25, -0.38]}>
        <sphereGeometry args={[0.1, 10, 10]} />
        <meshBasicMaterial color="#fef08a" />
      </mesh>
      {/* Wheels */}
      {[-0.78, 0.78].map((wx) => (
        <group key={wx}>
          <mesh position={[wx, -0.58, 0.64]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.28, 0.28, 0.16, 18]} />
            <meshStandardMaterial color="#1e293b" roughness={0.75} />
          </mesh>
          <mesh position={[wx, -0.58, -0.64]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.28, 0.28, 0.16, 18]} />
            <meshStandardMaterial color="#1e293b" roughness={0.75} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function TrafficSignal({ activeLight }: { activeLight: LightState }) {
  return (
    <group position={[1.65, 0, -1.35]}>
      {/* Pole */}
      <mesh position={[0, 1.35, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.18, 3.3, 14]} />
        <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.4} />
      </mesh>
      {/* Signal Housing */}
      <RoundedBox args={[1.15, 2.75, 0.85]} radius={0.14} position={[0, 2.35, 0]} castShadow>
        <meshStandardMaterial color="#1e293b" roughness={0.5} />
      </RoundedBox>
      {/* Red Lamp */}
      <mesh position={[0, 3.15, 0.44]}>
        <sphereGeometry args={[0.32, 22, 22]} />
        <meshStandardMaterial
          color={activeLight === "red" ? "#ef4444" : "#450a0a"}
          emissive={activeLight === "red" ? "#ef4444" : "#000000"}
          emissiveIntensity={activeLight === "red" ? 1.15 : 0}
        />
      </mesh>
      {/* Yellow Lamp */}
      <mesh position={[0, 2.35, 0.44]}>
        <sphereGeometry args={[0.32, 22, 22]} />
        <meshStandardMaterial
          color={activeLight === "yellow" ? "#facc15" : "#422006"}
          emissive={activeLight === "yellow" ? "#facc15" : "#000000"}
          emissiveIntensity={activeLight === "yellow" ? 1.15 : 0}
        />
      </mesh>
      {/* Green Lamp */}
      <mesh position={[0, 1.55, 0.44]}>
        <sphereGeometry args={[0.32, 22, 22]} />
        <meshStandardMaterial
          color={activeLight === "green" ? "#22c55e" : "#052e16"}
          emissive={activeLight === "green" ? "#22c55e" : "#000000"}
          emissiveIntensity={activeLight === "green" ? 1.15 : 0}
        />
      </mesh>
    </group>
  );
}

export default function TrafficSafetyGame() {
  const round = useGameStore((s) => s.round);
  const isMuted = useGameStore((s) => s.isMuted);
  const addStar = useGameStore((s) => s.addStar);
  const nextRound = useGameStore((s) => s.nextRound);
  const setInstruction = useGameStore((s) => s.setInstruction);
  const setCelebrationMessage = useGameStore((s) => s.setCelebrationMessage);

  const activeLight = ORDER[(round - 1) % ORDER.length];
  const info = LIGHT_PROMPTS[activeLight];
  const [solved, setSolved] = useState(false);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  useEffect(() => {
    setSolved(false);
    setInstruction(info.prompt, true);
  }, [info, setInstruction]);

  const handleChoice = (choice: ActionChoice) => {
    if (solved) return;
    sfx.unlock();

    if (choice === info.answer) {
      setSolved(true);
      sfx.playSuccess();
      speakText(`Right! ${info.fact}`, isMuted);
      setCelebrationMessage(`🚦 ${choice.toUpperCase()}! Safe driving!`);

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
      speakText("Look at the traffic light color and try again!", isMuted);
    }
  };

  const buttons = (
    <div className="flex items-center gap-3 sm:gap-4">
      <button
        type="button"
        onClick={() => handleChoice("stop")}
        disabled={solved}
        className="rounded-full bg-red-500 hover:bg-red-600 px-6 py-3 sm:px-8 sm:py-4 text-white font-black text-base sm:text-xl shadow-2xl border-4 border-white active:scale-95 disabled:opacity-60 cursor-pointer"
      >
        🛑 STOP
      </button>
      <button
        type="button"
        onClick={() => handleChoice("wait")}
        disabled={solved}
        className="rounded-full bg-amber-400 hover:bg-amber-500 px-6 py-3 sm:px-8 sm:py-4 text-amber-950 font-black text-base sm:text-xl shadow-2xl border-4 border-white active:scale-95 disabled:opacity-60 cursor-pointer"
      >
        ⏳ WAIT
      </button>
      <button
        type="button"
        onClick={() => handleChoice("go")}
        disabled={solved}
        className="rounded-full bg-emerald-500 hover:bg-emerald-600 px-6 py-3 sm:px-8 sm:py-4 text-white font-black text-base sm:text-xl shadow-2xl border-4 border-white active:scale-95 disabled:opacity-60 cursor-pointer"
      >
        🚗 GO
      </button>
    </div>
  );

  return (
    <GameLayout
      title="Traffic Safety 3D"
      cameraPosition={[0, 3.2, 10.2]}
      cameraFov={44}
      skyColor="#bae6fd"
      overlayAction={buttons}
    >
      <fog attach="fog" args={["#bae6fd", 32, 70]} />
      <ambientLight intensity={0.72} />
      <hemisphereLight args={["#e0f2fe", "#4ade80", 0.68]} />
      <directionalLight position={[6, 12, 8]} intensity={1.45} castShadow shadow-mapSize={[2048, 2048]} />

      {/* Grassy Sidewalk Ground */}
      <mesh position={[0, -0.58, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[52, 32]} />
        <meshStandardMaterial color="#65c466" roughness={0.94} />
      </mesh>
      {/* Asphalt City Road */}
      <mesh position={[0, -0.52, 0.9]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[48, 4.2]} />
        <meshStandardMaterial color="#334155" roughness={0.86} />
      </mesh>
      {/* Crisp White Zebra Crossing Stripes */}
      {[-0.9, -0.3, 0.3, 0.9, 1.5, 2.1].map((z, i) => (
        <mesh key={i} position={[1.45, -0.5, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.35, 0.32]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.75} />
        </mesh>
      ))}

      <ContactShadows position={[0, -0.5, 0.5]} opacity={0.35} scale={14} blur={2.4} far={4} />

      <ToyBus moving={solved && activeLight === "green"} />
      <TrafficSignal activeLight={activeLight} />
    </GameLayout>
  );
}
