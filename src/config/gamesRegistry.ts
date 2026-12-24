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
  {
    id: "roll-or-slide-3d",
    slug: "roll-or-slide-3d",
    title: "Roll or Slide 3D",
    description:
      "Predict if everyday 3D shapes roll or slide down the wooden ramp — Joyful Maths Ch. 2!",
    voiceSummary:
      "Roll or Slide 3D! Tap roll or slide and watch the 3D object zoom down the ramp!",
    ageGroup: ["KG", "Std 1"],
    subject: "Maths • 3D Shapes",
    thumbnailColor: "from-sky-400 to-emerald-500",
    accentColor: "bg-sky-100 text-sky-900 border-sky-300",
    emoji: "🛝",
    isPublished: true,
    loader: () => import("@/games/roll-or-slide-3d"),
  },
  {
    id: "bazaar-shop-3d",
    slug: "bazaar-shop-3d",
    title: "Bazaar Shop 3D",
    description:
      "Pay exact prices with 3D Indian Rupee coins (₹1, ₹2, ₹5, ₹10) at the market stall!",
    voiceSummary:
      "Bazaar Shop 3D! Tap Indian rupee coins to pay for fruits, toys, and books!",
    ageGroup: ["Std 1", "Std 2"],
    subject: "Maths • ₹ Money",
    thumbnailColor: "from-yellow-400 to-amber-600",
    accentColor: "bg-yellow-100 text-yellow-900 border-yellow-300",
    emoji: "🪙",
    isPublished: true,
    loader: () => import("@/games/bazaar-shop-3d"),
  },
  {
    id: "hungry-alligator-3d",
    slug: "hungry-alligator-3d",
    title: "Hungry Alligator 3D",
    description:
      "Count the 3D mangoes on both lily pads and pick less than, equal, or greater than!",
    voiceSummary:
      "Hungry Alligator 3D! Compare the mango piles using less than, equal, or greater than!",
    ageGroup: ["KG", "Std 1"],
    subject: "Maths • Compare (< = >)",
    thumbnailColor: "from-emerald-400 to-teal-600",
    accentColor: "bg-emerald-100 text-emerald-900 border-emerald-300",
    emoji: "🐊",
    isPublished: true,
    loader: () => import("@/games/hungry-alligator-3d"),
  },
  {
    id: "utsav-pattern-train-3d",
    slug: "utsav-pattern-train-3d",
    title: "Utsav Pattern Train 3D",
    description:
      "Complete colorful repeating patterns on a festive wooden toy train — Joyful Maths Ch. 9!",
    voiceSummary:
      "Utsav Pattern Train 3D! Pick the next shape to finish the train pattern!",
    ageGroup: ["KG", "Std 1"],
    subject: "Maths • Patterns",
    thumbnailColor: "from-rose-400 to-purple-500",
    accentColor: "bg-rose-100 text-rose-900 border-rose-300",
    emoji: "🚂",
    isPublished: true,
    loader: () => import("@/games/utsav-pattern-train-3d"),
  },
];

export function getPublishedGames(): GameMetadata[] {
  return gamesRegistry.filter((game) => game.isPublished);
}

export function getGameBySlug(slug: string): GameMetadata | undefined {
  return gamesRegistry.find((game) => game.slug === slug && game.isPublished);
}
