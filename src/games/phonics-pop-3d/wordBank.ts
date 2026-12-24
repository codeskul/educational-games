import type { AgeGroup } from "@/store/useGameStore";

export interface WordPuzzle {
  word: string;
  missingIndex: number;
  answer: string;
  emoji: string;
  options: string[];
  displayWord: string;
}

interface WordSeed {
  word: string;
  missingIndex: number;
  emoji: string;
}

const WORD_BANK: Record<"KG" | "Std 1" | "Std 2", WordSeed[]> = {
  KG: [
    { word: "CAT", missingIndex: 1, emoji: "🐱" },
    { word: "DOG", missingIndex: 1, emoji: "🐶" },
    { word: "SUN", missingIndex: 1, emoji: "☀️" },
    { word: "BUS", missingIndex: 1, emoji: "🚌" },
    { word: "HAT", missingIndex: 1, emoji: "🎩" },
    { word: "BED", missingIndex: 1, emoji: "🛏️" },
    { word: "PIG", missingIndex: 1, emoji: "🐷" },
    { word: "CUP", missingIndex: 1, emoji: "☕" },
  ],
  "Std 1": [
    { word: "FISH", missingIndex: 1, emoji: "🐟" },
    { word: "FROG", missingIndex: 2, emoji: "🐸" },
    { word: "TREE", missingIndex: 2, emoji: "🌳" },
    { word: "BOOK", missingIndex: 1, emoji: "📖" },
    { word: "STAR", missingIndex: 2, emoji: "⭐" },
    { word: "SHIP", missingIndex: 2, emoji: "🚢" },
    { word: "DUCK", missingIndex: 1, emoji: "🦆" },
    { word: "CAKE", missingIndex: 1, emoji: "🎂" },
  ],
  "Std 2": [
    { word: "APPLE", missingIndex: 2, emoji: "🍎" },
    { word: "TIGER", missingIndex: 1, emoji: "🐯" },
    { word: "CLOUD", missingIndex: 2, emoji: "☁️" },
    { word: "TRAIN", missingIndex: 2, emoji: "🚂" },
    { word: "CHAIR", missingIndex: 3, emoji: "🪑" },
    { word: "WATER", missingIndex: 2, emoji: "💧" },
    { word: "PLANT", missingIndex: 2, emoji: "🪴" },
    { word: "SMILE", missingIndex: 2, emoji: "😊" },
  ],
};

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function generateWordPuzzle(
  ageGroup: AgeGroup,
  round: number
): WordPuzzle {
  const key: "KG" | "Std 1" | "Std 2" =
    ageGroup === "Std 1" || ageGroup === "Std 2" ? ageGroup : "KG";
  const bank = WORD_BANK[key];
  const seed = bank[(round - 1) % bank.length];
  const answer = seed.word[seed.missingIndex];

  const options = new Set<string>([answer]);
  const optionCount = key === "KG" ? 3 : 4;

  // Bias distractors toward vowels if answer is a vowel (great for CBSE phonics!)
  const pool = "AEIOU".includes(answer) ? "AEIOU" : ALPHABET;
  let safety = 0;
  while (options.size < optionCount && safety < 50) {
    safety++;
    const source = safety < 15 ? pool : ALPHABET;
    options.add(source[Math.floor(Math.random() * source.length)]);
  }

  const displayWord = seed.word
    .split("")
    .map((ch, idx) => (idx === seed.missingIndex ? "_" : ch))
    .join(" ");

  return {
    word: seed.word,
    missingIndex: seed.missingIndex,
    answer,
    emoji: seed.emoji,
    options: shuffle(Array.from(options)),
    displayWord,
  };
}
