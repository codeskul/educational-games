export interface PlanetInfo {
  id: string;
  name: string;
  color: string;
  radius: number;
  xPos: number;
  hasRings?: boolean;
  ringColor?: string;
  prompt: string;
  fact: string;
}

export const PLANETS: PlanetInfo[] = [
  {
    id: "mercury",
    name: "Mercury",
    color: "#94a3b8",
    radius: 0.34,
    xPos: -3.7,
    prompt: "Find the smallest planet closest to the Sun!",
    fact: "Mercury is the closest planet to the Sun.",
  },
  {
    id: "venus",
    name: "Venus",
    color: "#fbbf24",
    radius: 0.5,
    xPos: -2.25,
    prompt: "Tap the brightest and hottest planet!",
    fact: "Venus is the hottest planet in our Solar System.",
  },
  {
    id: "earth",
    name: "Earth",
    color: "#3b82f6",
    radius: 0.56,
    xPos: -0.75,
    prompt: "Which planet do we live on?",
    fact: "Earth is our home, called the Blue Planet!",
  },
  {
    id: "mars",
    name: "Mars",
    color: "#ef4444",
    radius: 0.44,
    xPos: 0.65,
    prompt: "Tap the Red Planet!",
    fact: "Mars looks red because of iron dust on its surface.",
  },
  {
    id: "jupiter",
    name: "Jupiter",
    color: "#f59e0b",
    radius: 0.96,
    xPos: 2.35,
    prompt: "Tap the largest planet in our Solar System!",
    fact: "Jupiter is so huge that over 1,000 Earths could fit inside!",
  },
  {
    id: "saturn",
    name: "Saturn",
    color: "#fde68a",
    radius: 0.72,
    xPos: 4.85,
    hasRings: true,
    ringColor: "#fcd34d",
    prompt: "Find the planet with big shining rings!",
    fact: "Saturn's bright rings are made of ice and rock.",
  },
  {
    id: "uranus",
    name: "Uranus",
    color: "#67e8f9",
    radius: 0.54,
    xPos: 6.95,
    hasRings: true,
    ringColor: "#a5f3fc",
    prompt: "Tap the pale cyan ice giant!",
    fact: "Uranus spins tilted on its side like a rolling ball!",
  },
  {
    id: "neptune",
    name: "Neptune",
    color: "#2563eb",
    radius: 0.52,
    xPos: 8.5,
    prompt: "Find the farthest deep blue planet!",
    fact: "Neptune is the farthest planet and has super fast winds.",
  },
];
