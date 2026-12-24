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
    subject: "Addition & Number Bonds",
    thumbnailColor: "from-amber-400 to-orange-500",
    accentColor: "bg-amber-100 text-amber-900 border-amber-300",
    emoji: "🌉",
    isPublished: true,
    loader: () => import("@/games/bridge-builder-3d"),
  },
];

export function getPublishedGames(): GameMetadata[] {
  return gamesRegistry.filter((game) => game.isPublished);
}

export function getGameBySlug(slug: string): GameMetadata | undefined {
  return gamesRegistry.find((game) => game.slug === slug && game.isPublished);
}
