export type MotionType = "roll" | "slide";

export interface RampItem {
  id: string;
  name: string;
  emoji: string;
  motion: MotionType;
  shape: "sphere" | "cube" | "cylinder" | "book" | "gift" | "orange" | "can" | "drum";
  color: string;
  fact: string;
}

export const RAMP_ITEMS: RampItem[] = [
  {
    id: "ball",
    name: "Football",
    emoji: "⚽",
    motion: "roll",
    shape: "sphere",
    color: "#f8fafc",
    fact: "Round balls roll smoothly down a ramp!",
  },
  {
    id: "dice",
    name: "Wooden Block",
    emoji: "🎲",
    motion: "slide",
    shape: "cube",
    color: "#ef4444",
    fact: "Flat-sided blocks slide down instead of rolling!",
  },
  {
    id: "orange",
    name: "Orange",
    emoji: "🍊",
    motion: "roll",
    shape: "orange",
    color: "#f97316",
    fact: "An orange is round, so it rolls!",
  },
  {
    id: "book",
    name: "Story Book",
    emoji: "📘",
    motion: "slide",
    shape: "book",
    color: "#2563eb",
    fact: "A book has flat faces, so it slides!",
  },
  {
    id: "can",
    name: "Tin Can",
    emoji: "🥫",
    motion: "roll",
    shape: "can",
    color: "#0ea5e9",
    fact: "On its curved side, a tin can rolls!",
  },
  {
    id: "gift",
    name: "Gift Box",
    emoji: "🎁",
    motion: "slide",
    shape: "gift",
    color: "#ec4899",
    fact: "A square gift box slides straight down!",
  },
  {
    id: "drum",
    name: "Toy Drum",
    emoji: "🥁",
    motion: "roll",
    shape: "drum",
    color: "#eab308",
    fact: "A round drum rolls along its curved body!",
  },
];
