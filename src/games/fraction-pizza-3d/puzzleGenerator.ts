import type { AgeGroup } from "@/store/useGameStore";

export interface PizzaOrder {
  numerator: number;
  denominator: number;
  orderNumber: number;
  customerEmoji: string;
}

const CUSTOMERS = ["🐼", "🦊", "🐸", "🦁", "🐻", "🐧", "🐯", "🐨"];

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function generatePizzaOrder(
  ageGroup: AgeGroup,
  round: number
): PizzaOrder {
  let denominators: number[] = [2, 3, 4];

  if (ageGroup === "Std 4") {
    denominators = [4, 5, 6];
  } else if (ageGroup === "Std 5") {
    denominators = [6, 8, 10];
  }

  const denominator = randomItem(denominators);
  const numerator = Math.floor(Math.random() * (denominator - 1)) + 1;

  return {
    numerator,
    denominator,
    orderNumber: round,
    customerEmoji: CUSTOMERS[(round - 1) % CUSTOMERS.length],
  };
}
