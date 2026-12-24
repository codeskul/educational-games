"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import * as THREE from "three";
import { GameLayout } from "@/components/game-shell/GameLayout";
import { useGameStore, type AgeGroup } from "@/store/useGameStore";
import { sfx } from "@/lib/soundEffects";
import { speakText } from "@/components/game-shell/VoicePrompt";
import type { GameComponentProps } from "@/config/gamesRegistry";
import { generateWordPuzzle, type WordPuzzle } from "./wordBank";

const PHONICS_LEVELS: AgeGroup[] = ["KG", "Std 1", "Std 2"];
const BLOCK_COLORS = ["#f43f5e", "#8b5cf6", "#0ea5e9", "#f59e0b"];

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

    const bob = Math.sin(t * 2.2 + position[0]) * 0.1;
    const targetY = isSelectedCorrect ? position[1] + 0.7 : position[1] + bob;
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      targetY,
      speed
    );

    if (isShaking) {
      groupRef.current.rotation.z = Math.sin(t * 32) * 0.16;
    } else {
      groupRef.current.rotation.z = THREE.MathUtils.lerp(
        groupRef.current.rotation.z,
        0,
        speed
      );
    }

    const scale = isSelectedCorrect ? 1.22 : hovered && !disabled ? 1.12 : 1.0;
    groupRef.current.scale.setScalar(
      THREE.MathUtils.lerp(groupRef.current.scale.x, scale, speed)
    );
  });

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (!disabled) onSelect();
  };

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
      {/* Generous invisible hitbox */}
      <mesh visible={false}>
        <boxGeometry args={[2.0, 2.0, 1.2]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>

      {/* Chunky 3D Letter Cube */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.5, 1.5, 0.75]} />
        <meshStandardMaterial
          color={isSelectedCorrect ? "#22c55e" : isShaking ? "#ef4444" : color}
          roughness={0.4}
        />
      </mesh>

      {/* Letter on Front Face */}
      <Text
        position={[0, 0, 0.42]}
        fontSize={0.9}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.04}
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
      (_, idx): [number, number, number] => [startX + idx * spacing, -0.55, 1.2]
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
      speakText(`Awesome! ${puzzle.word}!`, isMuted);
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
    <div className="flex items-center gap-3 rounded-full bg-white/95 px-6 py-2 shadow-xl border-4 border-pink-200">
      <span className="text-4xl">{puzzle.emoji}</span>
      <span className="text-xl font-black text-slate-800 tracking-wider">
        {solved ? puzzle.word : puzzle.displayWord}
      </span>
    </div>
  );

  return (
    <GameLayout
      title="Phonics Pop 3D"
      cameraPosition={[0, 1.2, 8.8]}
      cameraFov={46}
      skyColor="#e0f2fe"
      headerExtra={levelSelector}
      overlayAction={pictureClue}
    >
      <ambientLight intensity={0.95} />
      <hemisphereLight args={["#e0f2fe", "#bbf7d0", 0.65]} />
      <directionalLight position={[5, 10, 8]} intensity={1.25} castShadow />

      {/* Ground Meadow */}
      <mesh position={[0, -2.5, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[36, 20]} />
        <meshStandardMaterial color="#86efac" roughness={0.9} />
      </mesh>

      {/* Big 3D Word Board */}
      <group position={[0, 1.85, -0.8]}>
        <mesh castShadow>
          <boxGeometry args={[7.2, 2.2, 0.3]} />
          <meshStandardMaterial color="#fffbeb" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0, -0.06]}>
          <boxGeometry args={[7.5, 2.5, 0.2]} />
          <meshStandardMaterial color="#ec4899" roughness={0.5} />
        </mesh>
        <Text
          position={[0, 0, 0.2]}
          fontSize={1.25}
          color={solved ? "#16a34a" : "#1e293b"}
          anchorX="center"
          anchorY="middle"
          letterSpacing={0.12}
        >
          {solved ? puzzle.word : puzzle.displayWord}
        </Text>
      </group>

      {/* Interactive 3D Letter Blocks */}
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
