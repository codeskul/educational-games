import type { AgeGroup } from "@/store/useGameStore";

export interface PlankOption {
  id: string;
  value: number;
  dockIndex: number;
}

export interface BridgePuzzle {
  target: number;
  planks: PlankOption[];
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Generates an addition puzzle tailored to KG, Std 1, or Std 2.
 * Always guarantees at least one valid pair of planks sums to `target`.
 */
export function generateBridgePuzzle(
  ageGroup: AgeGroup,
  round: number
): BridgePuzzle {
  let minTarget = 4;
  let maxTarget = 6;
  let plankCount = 4;

  if (ageGroup === "Std 1") {
    minTarget = 6;
    maxTarget = 10;
    plankCount = 4;
  } else if (ageGroup === "Std 2") {
    minTarget = 10;
    maxTarget = 16;
    plankCount = 5;
  }

  // Gently vary target across rounds
  const target = randomInt(minTarget, maxTarget);

  // Pick a valid pair (a + b = target) with both >= 1
  const a = randomInt(1, Math.floor(target / 2));
  const b = target - a;

  const chosenValues: number[] = [a, b];

  // Fill remaining slots with distractors that don't trivially break variety
  let safety = 0;
  while (chosenValues.length < plankCount && safety < 50) {
    safety++;
    const maxVal = ageGroup === "KG" ? target : Math.max(target - 1, 9);
    const candidate = randomInt(1, maxVal);
    // Avoid too many identical numbers
    const countOfCandidate = chosenValues.filter((v) => v === candidate).length;
    if (countOfCandidate === 0 || (safety > 25 && countOfCandidate < 2)) {
      chosenValues.push(candidate);
    }
  }

  const shuffled = shuffle(chosenValues);

  return {
    target,
    planks: shuffled.map((value, idx) => ({
      id: `round-${round}-plank-${idx}-${value}`,
      value,
      dockIndex: idx,
    })),
  };
}
