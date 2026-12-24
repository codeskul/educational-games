"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { ContactShadows, RoundedBox, Text } from "@react-three/drei";
import * as THREE from "three";
import { GameLayout } from "@/components/game-shell/GameLayout";
import { useGameStore, type AgeGroup } from "@/store/useGameStore";
import { sfx } from "@/lib/soundEffects";
import { speakText } from "@/components/game-shell/VoicePrompt";
import type { GameComponentProps } from "@/config/gamesRegistry";
import { generateWordPuzzle, type WordPuzzle } from "./wordBank";

const PHONICS_LEVELS: AgeGroup[] = ["KG", "Std 1", "Std 2"];
const BLOCK_COLORS = ["#e11d48", "#7c3aed", "#0284c7", "#ea580c"];

function MeadowCloud({
  initialX,
  y,
  z,
  speed,
  scale = 1,
}: {
  initialX: number;
  y: number;
  z: number;
  speed: number;
  scale?: number;
}) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.position.x += delta * speed;
    if (ref.current.position.x > 16) ref.current.position.x = -16;
  });

  return (
    <group ref={ref} position={[initialX, y, z]} scale={scale}>
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.75, 16, 16]} />
        <meshStandardMaterial color="#ffffff" roughness={0.95} />
      </mesh>
      <mesh position={[0.68, -0.1, 0]}>
        <sphereGeometry args={[0.55, 16, 16]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.95} />
      </mesh>
      <mesh position={[-0.62, -0.12, 0.05]}>
        <sphereGeometry args={[0.58, 16, 16]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.95} />
      </mesh>
    </group>
  );
}

function MeadowTree({
  position,
  scale = 1,
}: {
  position: [number, number, number];
  scale?: number;
}) {
  return (
    <group position={position} scale={scale}>
      {/* Bark Trunk */}
      <mesh position={[0, 0.75, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.16, 0.24, 1.5, 12]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} />
      </mesh>
      {/* Layered Canopy */}
      <mesh position={[0, 1.85, 0]} castShadow receiveShadow>
        <sphereGeometry args={[0.92, 18, 18]} />
        <meshStandardMaterial color="#16a34a" roughness={0.82} />
      </mesh>
      <mesh position={[0.5, 1.65, 0.2]} castShadow>
        <sphereGeometry args={[0.58, 14, 14]} />
        <meshStandardMaterial color="#22c55e" roughness={0.85} />
      </mesh>
      <mesh position={[-0.45, 2.25, -0.1]} castShadow>
        <sphereGeometry args={[0.56, 14, 14]} />
        <meshStandardMaterial color="#4ade80" roughness={0.85} />
      </mesh>
    </group>
  );
}

function MeadowFlowers() {
  const flowers = useMemo(
    () => [
      { pos: [-4.2, -1.96, 1.6] as [number, number, number], color: "#fef08a" },
      { pos: [-3.7, -1.96, 2.2] as [number, number, number], color: "#f9a8d4" },
      { pos: [-2.8, -1.96, 2.6] as [number, number, number], color: "#ffffff" },
      { pos: [3.2, -1.96, 2.3] as [number, number, number], color: "#fef08a" },
      { pos: [4.0, -1.96, 1.7] as [number, number, number], color: "#c4b5fd" },
      { pos: [4.6, -1.96, 0.9] as [number, number, number], color: "#ffffff" },
    ],
    []
  );

  return (
    <group>
      {flowers.map((f, i) => (
        <group key={i} position={f.pos}>
          <mesh position={[0, 0.14, 0]}>
            <cylinderGeometry args={[0.025, 0.03, 0.28, 6]} />
            <meshStandardMaterial color="#15803d" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.29, 0]}>
            <sphereGeometry args={[0.11, 10, 10]} />
            <meshStandardMaterial color={f.color} roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.34, 0.03]}>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

interface LetterBlockProps {
  letter: string;
  color: string;
  position: [number, number, number];
  isShaking: boolean;
  isSelectedCorrect: boolean;
  disabled: boolean;
  onSelect: () => void;
}

function LetterBlock({
  letter,
  color,
  position,
  isShaking,
  isSelectedCorrect,
  disabled,
  onSelect,
}: LetterBlockProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useFrame(({ clock }, delta) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    const speed = Math.min(1, delta * 10);

    const bob = Math.sin(t * 2.0 + position[0] * 0.9) * 0.035;
    const targetY = isSelectedCorrect ? position[1] + 0.55 : position[1] + bob;
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      targetY,
      speed
    );

    if (isShaking) {
      groupRef.current.rotation.z = Math.sin(t * 32) * 0.15;
    } else {
      groupRef.current.rotation.z = THREE.MathUtils.lerp(
        groupRef.current.rotation.z,
        0,
        speed
      );
    }

    // Subtle organic tilt toward the viewer
    const targetRotY = hovered && !disabled ? 0.12 : 0;
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      targetRotY,
      speed
    );

    const scale = isSelectedCorrect ? 1.18 : hovered && !disabled ? 1.09 : 1.0;
    groupRef.current.scale.setScalar(
      THREE.MathUtils.lerp(groupRef.current.scale.x, scale, speed)
    );
  });

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (!disabled) onSelect();
  };

  const faceColor = isSelectedCorrect ? "#16a34a" : isShaking ? "#dc2626" : color;

  return (
    <group
      ref={groupRef}
      position={position}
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
      {/* Generous invisible hitbox for tablets */}
      <mesh visible={false}>
        <boxGeometry args={[1.95, 1.95, 1.25]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>

      {/* Outer Natural Maple Wooden Block with Beveled Edges */}
      <RoundedBox args={[1.56, 1.56, 0.92]} radius={0.14} smoothness={4} castShadow receiveShadow>
        <meshStandardMaterial color="#eab676" roughness={0.62} metalness={0.04} />
      </RoundedBox>

      {/* Inner Painted Face Plate (Montessori ABC Block style) */}
      <RoundedBox
        args={[1.28, 1.28, 0.08]}
        radius={0.08}
        smoothness={3}
        position={[0, 0, 0.45]}
        receiveShadow
      >
        <meshStandardMaterial
          color={faceColor}
          roughness={0.38}
          metalness={0.05}
        />
      </RoundedBox>

      {/* Subtle Cream Letter Backing Outline & Crisp Raised Typography */}
      <Text
        position={[0, -0.02, 0.51]}
        fontSize={0.86}
        color="#fffbeb"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.03}
        outlineColor="#1e293b"
      >
        {letter}
      </Text>
    </group>
  );
}

export default function PhonicsPopGame({ ageGroup: initialAge }: GameComponentProps) {
  const defaultAge: AgeGroup =
    initialAge && PHONICS_LEVELS.includes(initialAge) ? initialAge : "KG";

  const [ageGroup, setAgeGroup] = useState<AgeGroup>(defaultAge);
  const round = useGameStore((s) => s.round);
  const isMuted = useGameStore((s) => s.isMuted);
  const addStar = useGameStore((s) => s.addStar);
  const nextRound = useGameStore((s) => s.nextRound);
  const setInstruction = useGameStore((s) => s.setInstruction);
  const setCelebrationMessage = useGameStore((s) => s.setCelebrationMessage);

  const [puzzle, setPuzzle] = useState<WordPuzzle>(() =>
    generateWordPuzzle(defaultAge, 1)
  );
  const [wrongLetter, setWrongLetter] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  useEffect(() => {
    // Visual text hides the answer so students can't copy the spelling,
    // while the voice still says the word aloud!
    setInstruction(
      "Listen and pick the missing letter!",
      true,
      `Find the missing letter for ${puzzle.word.toLowerCase()}!`
    );
  }, [puzzle, setInstruction]);

  const blockPositions = useMemo(() => {
    const count = puzzle.options.length;
    const spacing = 2.15;
    const startX = -((count - 1) * spacing) / 2;
    return puzzle.options.map(
      (_, idx): [number, number, number] => [startX + idx * spacing, -1.08, 1.3]
    );
  }, [puzzle.options]);

  const startNewWord = useCallback(
    (nextAge: AgeGroup, nextRoundNum: number) => {
      clearTimers();
      setWrongLetter(null);
      setSolved(false);
      setCelebrationMessage(null);
      setPuzzle(generateWordPuzzle(nextAge, nextRoundNum));
    },
    [clearTimers, setCelebrationMessage]
  );

  const handlePickLetter = (letter: string) => {
    if (solved) return;
    sfx.unlock();

    if (letter === puzzle.answer) {
      setSolved(true);
      sfx.playSuccess();
      speakText(`Awesome! ${puzzle.word.toLowerCase()}!`, isMuted);
      setCelebrationMessage(`${puzzle.emoji} ${puzzle.word}!`);

      const t1 = setTimeout(() => {
        addStar(1);
        sfx.playStar();
      }, 750);

      const t2 = setTimeout(() => {
        const upcoming = round + 1;
        nextRound();
        startNewWord(ageGroup, upcoming);
      }, 2200);

      timersRef.current.push(t1, t2);
    } else {
      setWrongLetter(letter);
      sfx.playTryAgain();
      speakText("Try another letter!", isMuted);

      const t1 = setTimeout(() => setWrongLetter(null), 700);
      timersRef.current.push(t1);
    }
  };

  const levelSelector = (
    <div className="flex items-center gap-1.5 rounded-full bg-white/90 p-1.5 shadow-md border-2 border-white">
      {PHONICS_LEVELS.map((lvl) => (
        <button
          key={lvl}
          type="button"
          onClick={() => {
            sfx.unlock();
            sfx.playPop();
            setAgeGroup(lvl);
            startNewWord(lvl, round);
          }}
          className={`rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-black transition-all cursor-pointer ${
            ageGroup === lvl
              ? "bg-pink-500 text-white shadow"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          {lvl}
        </button>
      ))}
    </div>
  );

  const pictureClue = (
    <div className="flex items-center gap-3 rounded-full bg-white/95 px-6 py-2 shadow-xl border-4 border-amber-200">
      <span className="text-4xl">{puzzle.emoji}</span>
      <span className="text-lg font-black text-slate-700 tracking-wide">
        {solved ? puzzle.word : "Picture Clue"}
      </span>
    </div>
  );

  return (
    <GameLayout
      title="Phonics Pop 3D"
      cameraPosition={[0, 1.0, 9.2]}
      cameraFov={44}
      skyColor="#bae6fd"
      headerExtra={levelSelector}
      overlayAction={pictureClue}
    >
      {/* Atmospheric Horizon Fog for Depth */}
      <fog attach="fog" args={["#e0f2fe", 32, 68]} />

      {/* Warm Daylight Three-Point Lighting */}
      <ambientLight intensity={0.62} />
      <hemisphereLight args={["#e0f2fe", "#4ade80", 0.72]} />
      <directionalLight
        position={[6, 11, 8]}
        intensity={1.55}
        color="#fffbeb"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={8}
        shadow-camera-bottom={-6}
        shadow-bias={-0.0005}
      />

      {/* Sun & Drifting Soft Clouds */}
      <mesh position={[7.5, 4.4, -13]}>
        <sphereGeometry args={[1.25, 24, 24]} />
        <meshBasicMaterial color="#fef08a" />
      </mesh>
      <MeadowCloud initialX={-7} y={3.4} z={-9} speed={0.22} scale={1.1} />
      <MeadowCloud initialX={2} y={4.0} z={-12} speed={0.18} scale={0.95} />
      <MeadowCloud initialX={9} y={3.0} z={-10} speed={0.25} scale={1.0} />

      {/* Lush Rolling Hills Background */}
      <mesh position={[-6.5, -2.5, -9]} scale={[2.6, 1.05, 1.2]} receiveShadow>
        <sphereGeometry args={[3.5, 28, 20]} />
        <meshStandardMaterial color="#4ade80" roughness={0.92} />
      </mesh>
      <mesh position={[6.5, -2.6, -10.5]} scale={[3.0, 1.15, 1.3]} receiveShadow>
        <sphereGeometry args={[3.5, 28, 20]} />
        <meshStandardMaterial color="#22c55e" roughness={0.94} />
      </mesh>

      {/* Main Grassy Meadow Ground */}
      <mesh position={[0, -2.0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[48, 36]} />
        <meshStandardMaterial color="#65c466" roughness={0.95} />
      </mesh>

      {/* Realistic Grounding Contact Shadows under Blocks & Easel */}
      <ContactShadows
        position={[0, -1.97, 0.8]}
        opacity={0.38}
        scale={16}
        blur={2.4}
        far={5}
      />

      {/* Trees & Wildflowers */}
      <MeadowTree position={[-5.6, -2.0, -3.2]} scale={1.05} />
      <MeadowTree position={[5.8, -2.0, -3.6]} scale={1.12} />
      <MeadowTree position={[-7.8, -2.0, -6.2]} scale={1.3} />
      <MeadowTree position={[7.9, -2.0, -6.0]} scale={1.2} />
      <MeadowFlowers />

      {/* Wooden Classroom Easel Chalkboard grounded on the meadow */}
      <group position={[0, 1.25, -1.0]}>
        {/* Left & Right Wooden Support Legs */}
        <mesh position={[-2.55, -1.85, -0.08]} castShadow receiveShadow>
          <cylinderGeometry args={[0.13, 0.16, 3.0, 12]} />
          <meshStandardMaterial color="#92400e" roughness={0.8} />
        </mesh>
        <mesh position={[2.55, -1.85, -0.08]} castShadow receiveShadow>
          <cylinderGeometry args={[0.13, 0.16, 3.0, 12]} />
          <meshStandardMaterial color="#92400e" roughness={0.8} />
        </mesh>

        {/* Warm Oak Frame */}
        <RoundedBox args={[6.9, 2.35, 0.28]} radius={0.12} smoothness={3} castShadow receiveShadow>
          <meshStandardMaterial color="#b45309" roughness={0.72} />
        </RoundedBox>

        {/* Matte Dark Green Slate Chalkboard */}
        <mesh position={[0, 0.02, 0.15]} receiveShadow>
          <planeGeometry args={[6.32, 1.82]} />
          <meshStandardMaterial color="#1f3b2e" roughness={0.96} metalness={0.0} />
        </mesh>

        {/* Wooden Chalk Tray */}
        <RoundedBox args={[5.8, 0.12, 0.34]} radius={0.04} smoothness={2} position={[0, -1.08, 0.24]} castShadow>
          <meshStandardMaterial color="#92400e" roughness={0.75} />
        </RoundedBox>
        {/* Little Chalk Sticks on the Tray */}
        <mesh position={[1.8, -0.98, 0.28]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.04, 0.04, 0.42, 8]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.95} />
        </mesh>
        <mesh position={[2.35, -0.98, 0.29]} rotation={[0, 0.18, Math.PI / 2]}>
          <cylinderGeometry args={[0.04, 0.04, 0.36, 8]} />
          <meshStandardMaterial color="#fde047" roughness={0.95} />
        </mesh>

        {/* Crisp Chalk-Style Word */}
        <Text
          position={[0, 0.02, 0.18]}
          fontSize={1.18}
          color={solved ? "#86efac" : "#f8fafc"}
          anchorX="center"
          anchorY="middle"
          letterSpacing={0.14}
        >
          {solved ? puzzle.word : puzzle.displayWord}
        </Text>
      </group>

      {/* Interactive Montessori Wooden 3D Letter Blocks */}
      {puzzle.options.map((letter, idx) => (
        <LetterBlock
          key={`${puzzle.word}-${letter}-${idx}`}
          letter={letter}
          color={BLOCK_COLORS[idx % BLOCK_COLORS.length]}
          position={blockPositions[idx]}
          isShaking={wrongLetter === letter}
          isSelectedCorrect={solved && letter === puzzle.answer}
          disabled={solved}
          onSelect={() => handlePickLetter(letter)}
        />
      ))}
    </GameLayout>
  );
}
