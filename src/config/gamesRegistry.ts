import type { ComponentType } from "react";
import type { AgeGroup } from "@/store/useGameStore";

export interface GameComponentProps {
  ageGroup?: AgeGroup;
}

export interface GameMetadata {
  id: string;
  slug: string;
  title: string;
  description: string;
  voiceSummary: string;
  ageGroup: AgeGroup[];
  subject: string;
  thumbnailColor: string;
  accentColor: string;
  emoji: string;
  isPublished: boolean;
  loader: () => Promise<{ default: ComponentType<GameComponentProps> }>;
}

export const gamesRegistry: GameMetadata[] = [
  {
    id: "bridge-builder-3d",
    slug: "bridge-builder-3d",
    title: "Bridge Builder 3D",
    description:
      "Pick two number planks that add up to the target number to help Pip cross the canyon!",
    voiceSummary:
      "Bridge Builder 3D! Tap two number planks to build a bridge and reach the treasure chest!",
    ageGroup: ["KG", "Std 1", "Std 2"],
    subject: "Maths • Addition",
    thumbnailColor: "from-amber-400 to-orange-500",
    accentColor: "bg-amber-100 text-amber-900 border-amber-300",
    emoji: "🌉",
    isPublished: true,
    loader: () => import("@/games/bridge-builder-3d"),
  },
  {
    id: "phonics-pop-3d",
    slug: "phonics-pop-3d",
    title: "Phonics Pop 3D",
    description:
      "Pop the missing 3D letter block to complete fun CBSE phonics and spelling words!",
    voiceSummary:
      "Phonics Pop 3D! Tap the missing letter block to spell the word and earn a star!",
    ageGroup: ["KG", "Std 1", "Std 2"],
    subject: "English • Phonics",
    thumbnailColor: "from-pink-400 to-rose-500",
    accentColor: "bg-pink-100 text-pink-900 border-pink-300",
    emoji: "🔤",
    isPublished: true,
    loader: () => import("@/games/phonics-pop-3d"),
  },
  {
    id: "fraction-pizza-3d",
    slug: "fraction-pizza-3d",
    title: "Fraction Pizza 3D",
    description:
      "Tap the exact fraction of delicious 3D pizza slices to serve happy jungle customers!",
    voiceSummary:
      "Fraction Pizza 3D! Count and serve the exact fraction of pizza slices ordered!",
    ageGroup: ["Std 3", "Std 4", "Std 5"],
    subject: "Maths • Fractions",
    thumbnailColor: "from-orange-400 to-red-500",
    accentColor: "bg-orange-100 text-orange-900 border-orange-300",
    emoji: "🍕",
    isPublished: true,
    loader: () => import("@/games/fraction-pizza-3d"),
  },
  {
    id: "solar-explorer-3d",
    slug: "solar-explorer-3d",
    title: "Solar Explorer 3D",
    description:
      "Explore our 3D Solar System and discover amazing facts about all eight planets!",
    voiceSummary:
      "Solar Explorer 3D! Fly through space and tap the right planet for each clue!",
    ageGroup: ["Std 3", "Std 4", "Std 5"],
    subject: "EVS • Solar System",
    thumbnailColor: "from-indigo-500 to-sky-600",
    accentColor: "bg-indigo-100 text-indigo-900 border-indigo-300",
    emoji: "🪐",
    isPublished: true,
    loader: () => import("@/games/solar-explorer-3d"),
  },
];

export function getPublishedGames(): GameMetadata[] {
  return gamesRegistry.filter((game) => game.isPublished);
}

export function getGameBySlug(slug: string): GameMetadata | undefined {
  return gamesRegistry.find((game) => game.slug === slug && game.isPublished);
}
