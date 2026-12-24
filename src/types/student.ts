import type { AgeGroup } from "@/store/useGameStore";

export interface GameProgressEntry {
  stars: number;
  rounds: number;
  lastPlayedAt: string;
}

export interface StudentProfile {
  _id: string;
  name: string;
  avatarEmoji: string;
  grade: AgeGroup;
  totalStars: number;
  gamesPlayed: Record<string, GameProgressEntry>;
  createdAt: string;
  lastPlayedAt: string;
}
