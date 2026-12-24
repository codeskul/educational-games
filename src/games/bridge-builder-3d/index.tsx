"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { GameLayout } from "@/components/game-shell/GameLayout";
import { useGameStore, type AgeGroup } from "@/store/useGameStore";
import { sfx } from "@/lib/soundEffects";
import { speakText } from "@/components/game-shell/VoicePrompt";
import type { GameComponentProps } from "@/config/gamesRegistry";
import { generateBridgePuzzle, type BridgePuzzle } from "./puzzleGenerator";
import { EnvironmentProps } from "./components/EnvironmentProps";
import { CharacterAndChest } from "./components/CharacterAndChest";
import { BridgePlank } from "./components/BridgePlank";

type GamePhase = "playing" | "wrong" | "crossing";

const BRIDGE_SLOTS: [[number, number, number], [number, number, number]] = [
  [-1.12, 0.25, 0],
  [1.12, 0.25, 0],
];

const AGE_GROUPS: AgeGroup[] = ["KG", "Std 1", "Std 2"];

export default function BridgeBuilderGame({ ageGroup: initialAge }: GameComponentProps) {
  const [ageGroup, setAgeGroup] = useState<AgeGroup>(initialAge ?? "KG");
  const round = useGameStore((s) => s.round);
  const isMuted = useGameStore((s) => s.isMuted);
  const addStar = useGameStore((s) => s.addStar);
  const nextRound = useGameStore((s) => s.nextRound);
  const setInstruction = useGameStore((s) => s.setInstruction);
  const setCelebrationMessage = useGameStore((s) => s.setCelebrationMessage);

  const [puzzle, setPuzzle] = useState<BridgePuzzle>(() =>
    generateBridgePuzzle(initialAge ?? "KG", 1)
  );
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [phase, setPhase] = useState<GamePhase>("playing");

  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearAllTimers();
  }, [clearAllTimers]);

  // Update spoken instruction whenever puzzle changes
  useEffect(() => {
    setInstruction(
      `Tap two planks that add up to ${puzzle.target}!`,
      true
    );
  }, [puzzle, setInstruction]);

  // Compute dock positions evenly spaced along the bottom of the canyon view
  const dockPositions = useMemo(() => {
    const count = puzzle.planks.length;
    const spacing = 2.25;
    const startX = -((count - 1) * spacing) / 2;
    return puzzle.planks.map(
      (_, idx): [number, number, number] => [startX + idx * spacing, -1.35, 2.75]
    );
  }, [puzzle.planks]);

  const selectedValues = useMemo(() => {
    return selectedIds
      .map((id) => puzzle.planks.find((p) => p.id === id)?.value)
      .filter((v): v is number => v !== undefined);
  }, [selectedIds, puzzle.planks]);

  const startNewRound = useCallback(
    (nextAge: AgeGroup, nextRoundNum: number) => {
      clearAllTimers();
      setSelectedIds([]);
      setPhase("playing");
      setCelebrationMessage(null);
      setPuzzle(generateBridgePuzzle(nextAge, nextRoundNum));
    },
    [clearAllTimers, setCelebrationMessage]
  );

  const handleAgeChange = (newAge: AgeGroup) => {
    sfx.unlock();
    sfx.playPop();
    setAgeGroup(newAge);
    startNewRound(newAge, round);
  };

  const handleSelectPlank = (plankId: string) => {
    if (phase !== "playing") return;
    sfx.unlock();

    // If already placed in a slot, tap again to return it to dock
    if (selectedIds.includes(plankId)) {
      sfx.playReturn();
      setSelectedIds((prev) => prev.filter((id) => id !== plankId));
      return;
    }

    if (selectedIds.length >= 2) return;

    sfx.playPop();
    const nextSelected = [...selectedIds, plankId];
    setSelectedIds(nextSelected);

    // Evaluate once two planks are placed
    if (nextSelected.length === 2) {
      const val1 = puzzle.planks.find((p) => p.id === nextSelected[0])?.value ?? 0;
      const val2 = puzzle.planks.find((p) => p.id === nextSelected[1])?.value ?? 0;
      const sum = val1 + val2;

      if (sum === puzzle.target) {
        // Success!
        setPhase("crossing");
        sfx.playSuccess();
        speakText("Great job!", isMuted);
        setCelebrationMessage(`${val1} + ${val2} = ${puzzle.target}! Great job!`);

        const starTimer = setTimeout(() => {
          addStar(1);
          sfx.playStar();
        }, 1200);

        const nextTimer = setTimeout(() => {
          const upcomingRound = round + 1;
          nextRound();
          startNewRound(ageGroup, upcomingRound);
        }, 2800);

        timersRef.current.push(starTimer, nextTimer);
      } else {
        // Gentle non-punitive retry
        setPhase("wrong");
        sfx.playTryAgain();
        speakText("Try again!", isMuted);

        const resetTimer = setTimeout(() => {
          setSelectedIds([]);
          setPhase("playing");
        }, 1100);

        timersRef.current.push(resetTimer);
      }
    }
  };

  const levelSelector = (
    <div className="flex items-center gap-1.5 rounded-full bg-white/90 p-1.5 shadow-md border-2 border-white">
      {AGE_GROUPS.map((lvl) => {
        const active = ageGroup === lvl;
        return (
          <button
            key={lvl}
            type="button"
            onClick={() => handleAgeChange(lvl)}
            className={`rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-black transition-all cursor-pointer ${
              active
                ? "bg-amber-400 text-amber-950 shadow"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            {lvl}
          </button>
        );
      })}
    </div>
  );

  return (
    <GameLayout
      title="Bridge Builder 3D"
      cameraPosition={[0, 4.6, 11.4]}
      cameraFov={46}
      skyColor="#bae6fd"
      headerExtra={levelSelector}
    >
      <EnvironmentProps
        target={puzzle.target}
        selectedValues={selectedValues}
      />

      <CharacterAndChest
        isCrossing={phase === "crossing"}
        chestOpen={phase === "crossing"}
      />

      {/* Interactive 3D Numbered Planks */}
      {puzzle.planks.map((plank, idx) => {
        const slotIdx = selectedIds.indexOf(plank.id);
        const slotPosition = slotIdx !== -1 ? BRIDGE_SLOTS[slotIdx] : null;

        return (
          <BridgePlank
            key={plank.id}
            value={plank.value}
            dockPosition={dockPositions[idx]}
            slotPosition={slotPosition}
            isShaking={phase === "wrong"}
            disabled={phase !== "playing"}
            onSelect={() => handleSelectPlank(plank.id)}
          />
        );
      })}
    </GameLayout>
  );
}
