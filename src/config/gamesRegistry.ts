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
  {
    id: "color-fill-3d",
    slug: "color-fill-3d",
    title: "Color Fill 3D",
    description:
      "Pick bright paint colors and tap to color a 3D house, boat, flower, and friendly robot!",
    voiceSummary:
      "Color Fill 3D! Pick any paint color and tap the 3D toy parts to paint them!",
    ageGroup: ["KG", "Std 1", "Std 2"],
    subject: "Art • Color Fill",
    thumbnailColor: "from-fuchsia-400 to-pink-500",
    accentColor: "bg-fuchsia-100 text-fuchsia-900 border-fuchsia-300",
    emoji: "🎨",
    isPublished: true,
    loader: () => import("@/games/color-fill-3d"),
  },
  {
    id: "color-mix-lab-3d",
    slug: "color-mix-lab-3d",
    title: "Color Mix Lab 3D",
    description:
      "Mix primary paint jars like Red + Yellow and watch them bubble into new colors!",
    voiceSummary:
      "Color Mix Lab 3D! Guess what magic new color appears when you mix two paint jars!",
    ageGroup: ["KG", "Std 1", "Std 2"],
    subject: "Art & Science • Colors",
    thumbnailColor: "from-cyan-400 to-indigo-500",
    accentColor: "bg-cyan-100 text-cyan-900 border-cyan-300",
    emoji: "🧪",
    isPublished: true,
    loader: () => import("@/games/color-mix-lab-3d"),
  },
  {
    id: "memory-garden-3d",
    slug: "memory-garden-3d",
    title: "Memory Garden 3D",
    description:
      "Flip wooden garden tiles in 3D to match hidden treasure pairs and boost focus!",
    voiceSummary:
      "Memory Garden 3D! Flip two tiles at a time to find matching 3D shape pairs!",
    ageGroup: ["KG", "Std 1", "Std 2", "Std 3"],
    subject: "Focus • Memory",
    thumbnailColor: "from-lime-400 to-emerald-600",
    accentColor: "bg-lime-100 text-lime-900 border-lime-300",
    emoji: "🧠",
    isPublished: true,
    loader: () => import("@/games/memory-garden-3d"),
  },
  {
    id: "rainbow-xylophone-3d",
    slug: "rainbow-xylophone-3d",
    title: "Rainbow Xylophone 3D",
    description:
      "Play real musical notes on rainbow wooden bars or follow fun melody challenges!",
    voiceSummary:
      "Rainbow Xylophone 3D! Listen to the rainbow song and tap the matching music keys!",
    ageGroup: ["KG", "Std 1", "Std 2"],
    subject: "Music • Rhythm",
    thumbnailColor: "from-violet-400 to-amber-400",
    accentColor: "bg-violet-100 text-violet-900 border-violet-300",
    emoji: "🎵",
    isPublished: true,
    loader: () => import("@/games/rainbow-xylophone-3d"),
  },
  {
    id: "traffic-safety-drive-3d",
    slug: "traffic-safety-drive-3d",
    title: "Traffic Safety 3D",
    description:
      "Learn real road safety rules! Read the glowing 3D traffic light to help the school bus.",
    voiceSummary:
      "Traffic Safety 3D! Look at the red, yellow, or green light and choose stop, wait, or go!",
    ageGroup: ["KG", "Std 1", "Std 2"],
    subject: "Safety • Good Habits",
    thumbnailColor: "from-red-400 to-emerald-500",
    accentColor: "bg-red-100 text-red-900 border-red-300",
    emoji: "🚦",
    isPublished: true,
    loader: () => import("@/games/traffic-safety-drive-3d"),
  },
  {
    id: "healthy-plate-3d",
    slug: "healthy-plate-3d",
    title: "Healthy Plate 3D",
    description:
      "Sort yummy 3D foods onto the Everyday Healthy plate or Sometimes Treat plate!",
    voiceSummary:
      "Healthy Plate 3D! Sort fruits, veggies, milk, and treats to build healthy eating habits!",
    ageGroup: ["KG", "Std 1", "Std 2"],
    subject: "Health • Nutrition",
    thumbnailColor: "from-green-400 to-lime-500",
    accentColor: "bg-green-100 text-green-900 border-green-300",
    emoji: "🥗",
    isPublished: true,
    loader: () => import("@/games/healthy-plate-3d"),
  },
  {
    id: "grow-a-plant-3d",
    slug: "grow-a-plant-3d",
    title: "Grow a Plant 3D",
    description:
      "Plant a seed, add water, give sunlight, and watch your 3D flower sprout and bloom!",
    voiceSummary:
      "Grow a Plant 3D! Follow the plant life cycle steps to bloom a colorful flower!",
    ageGroup: ["KG", "Std 1", "Std 2", "Std 3"],
    subject: "EVS • Plant Life",
    thumbnailColor: "from-emerald-400 to-amber-400",
    accentColor: "bg-emerald-100 text-emerald-900 border-emerald-300",
    emoji: "🌻",
    isPublished: true,
    loader: () => import("@/games/grow-a-plant-3d"),
  },
  {
    id: "hindi-swar-balloon-3d",
    slug: "hindi-swar-balloon-3d",
    title: "Hindi Swar Balloon 3D",
    description:
      "Pop floating 3D balloons to learn Hindi vowels (अ, आ, इ, ई, उ, ऊ, ए, ओ) with pictures!",
    voiceSummary:
      "Hindi Swar Balloon 3D! Tap the floating balloon that matches each Hindi vowel!",
    ageGroup: ["KG", "Std 1", "Std 2"],
    subject: "Hindi • स्वर (Swar)",
    thumbnailColor: "from-orange-400 to-pink-500",
    accentColor: "bg-orange-100 text-orange-900 border-orange-300",
    emoji: "🎈",
    isPublished: true,
    loader: () => import("@/games/hindi-swar-balloon-3d"),
  },
];

export function getPublishedGames(): GameMetadata[] {
  return gamesRegistry.filter((game) => game.isPublished);
}

export function getGameBySlug(slug: string): GameMetadata | undefined {
  return gamesRegistry.find((game) => game.slug === slug && game.isPublished);
}
