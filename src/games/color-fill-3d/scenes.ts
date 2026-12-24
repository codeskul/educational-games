export interface PaintPart {
  id: string;
  label: string;
  shape: "box" | "cone" | "cylinder" | "sphere" | "roundedBox";
  position: [number, number, number];
  args: number[];
  rotation?: [number, number, number];
  defaultColor?: string;
}

export interface PaintScene {
  id: string;
  title: string;
  emoji: string;
  parts: PaintPart[];
}

export const PAINT_PALETTE = [
  { name: "Red", hex: "#ef4444" },
  { name: "Orange", hex: "#f97316" },
  { name: "Yellow", hex: "#facc15" },
  { name: "Green", hex: "#22c55e" },
  { name: "Sky", hex: "#0ea5e9" },
  { name: "Blue", hex: "#2563eb" },
  { name: "Purple", hex: "#8b5cf6" },
  { name: "Pink", hex: "#ec4899" },
  { name: "Brown", hex: "#92400e" },
];

export const PAINT_SCENES: PaintScene[] = [
  {
    id: "house",
    title: "Cozy House",
    emoji: "🏠",
    parts: [
      { id: "wall", label: "Wall", shape: "roundedBox", position: [0, 0, 0], args: [3.2, 2.2, 1.4] },
      { id: "roof", label: "Roof", shape: "cone", position: [0, 2.0, 0], args: [2.65, 1.85, 4], rotation: [0, Math.PI / 4, 0] },
      { id: "chimney", label: "Chimney", shape: "box", position: [1.0, 2.2, -0.2], args: [0.5, 1.0, 0.5] },
      { id: "door", label: "Door", shape: "roundedBox", position: [0, -0.45, 0.72], args: [0.85, 1.25, 0.14] },
      { id: "winL", label: "Left Window", shape: "roundedBox", position: [-1.02, 0.35, 0.72], args: [0.68, 0.68, 0.12] },
      { id: "winR", label: "Right Window", shape: "roundedBox", position: [1.02, 0.35, 0.72], args: [0.68, 0.68, 0.12] },
      { id: "sun", label: "Sun", shape: "sphere", position: [3.1, 2.55, -0.8], args: [0.65, 24, 24] },
    ],
  },
  {
    id: "boat",
    title: "Sailing Boat",
    emoji: "⛵",
    parts: [
      { id: "hull", label: "Boat Body", shape: "roundedBox", position: [0, -0.35, 0], args: [4.2, 1.0, 1.5] },
      { id: "mast", label: "Mast", shape: "cylinder", position: [-0.2, 1.4, 0], args: [0.12, 0.14, 2.8, 14] },
      { id: "sailBig", label: "Big Sail", shape: "cone", position: [0.75, 1.45, 0.05], args: [1.25, 2.2, 3], rotation: [0, Math.PI / 2, 0] },
      { id: "sailSmall", label: "Small Sail", shape: "cone", position: [-1.0, 1.15, 0.05], args: [0.85, 1.65, 3], rotation: [0, -Math.PI / 2, 0] },
      { id: "flag", label: "Flag", shape: "box", position: [0.25, 2.75, 0], args: [0.85, 0.38, 0.1] },
      { id: "water", label: "Water", shape: "roundedBox", position: [0, -1.05, 0], args: [5.6, 0.45, 2.4] },
    ],
  },
  {
    id: "flower",
    title: "Happy Flower",
    emoji: "🌸",
    parts: [
      { id: "center", label: "Center", shape: "sphere", position: [0, 1.25, 0.25], args: [0.68, 24, 24] },
      { id: "p1", label: "Top Petal", shape: "sphere", position: [0, 2.25, 0], args: [0.58, 20, 20] },
      { id: "p2", label: "Right Petal", shape: "sphere", position: [0.95, 1.55, 0], args: [0.58, 20, 20] },
      { id: "p3", label: "Left Petal", shape: "sphere", position: [-0.95, 1.55, 0], args: [0.58, 20, 20] },
      { id: "p4", label: "Bottom Right", shape: "sphere", position: [0.62, 0.48, 0], args: [0.58, 20, 20] },
      { id: "p5", label: "Bottom Left", shape: "sphere", position: [-0.62, 0.48, 0], args: [0.58, 20, 20] },
      { id: "stem", label: "Stem", shape: "cylinder", position: [0, -0.55, -0.05], args: [0.14, 0.16, 2.1, 12] },
      { id: "leafL", label: "Left Leaf", shape: "sphere", position: [-0.65, -0.65, 0], args: [0.42, 16, 16] },
      { id: "leafR", label: "Right Leaf", shape: "sphere", position: [0.65, -0.4, 0], args: [0.42, 16, 16] },
    ],
  },
  {
    id: "robot",
    title: "Friendly Robot",
    emoji: "🤖",
    parts: [
      { id: "head", label: "Head", shape: "roundedBox", position: [0, 2.05, 0], args: [1.55, 1.2, 1.1] },
      { id: "antenna", label: "Antenna Ball", shape: "sphere", position: [0, 3.05, 0], args: [0.28, 16, 16] },
      { id: "body", label: "Body", shape: "roundedBox", position: [0, 0.55, 0], args: [2.0, 1.65, 1.2] },
      { id: "armL", label: "Left Arm", shape: "roundedBox", position: [-1.42, 0.72, 0], args: [0.52, 1.35, 0.55] },
      { id: "armR", label: "Right Arm", shape: "roundedBox", position: [1.42, 0.72, 0], args: [0.52, 1.35, 0.55] },
      { id: "legL", label: "Left Leg", shape: "roundedBox", position: [-0.55, -0.82, 0], args: [0.62, 1.1, 0.68] },
      { id: "legR", label: "Right Leg", shape: "roundedBox", position: [0.55, -0.82, 0], args: [0.62, 1.1, 0.68] },
      { id: "eyeL", label: "Left Eye", shape: "sphere", position: [-0.35, 2.15, 0.56], args: [0.22, 14, 14] },
      { id: "eyeR", label: "Right Eye", shape: "sphere", position: [0.35, 2.15, 0.56], args: [0.22, 14, 14] },
    ],
  },
];
