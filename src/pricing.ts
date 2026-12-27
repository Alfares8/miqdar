/** All the arithmetic. No React in here, so it can be tested on its own. */

export type Unit = "kg" | "g" | "l" | "ml" | "pc";
export type SmallUnit = "g" | "ml" | "pc";

export interface Ingredient {
  id: string;
  name: string;
  /** Paid for the pack, in riyals. */
  packPrice: number;
  /** Size of the pack, in `unit`. */
  packSize: number;
  unit: Unit;
  /** Used in the recipe, in the small unit (g, ml or pieces). */
  used: number;
  /** Percent thrown away: bones, peel, spoilage. */
  waste: number;
}

export interface Recipe {
  name: string;
  /** How many meals the recipe makes. */
  portions: number;
  ingredients: Ingredient[];
  /** Per meal. */
  packaging: number;
  /** Working time for the whole recipe. */
  minutes: number;
  hourly: number;
  /** Rent, power, salaries. */
  monthly: number;
  mealsPerMonth: number;
}

export interface Terms {
  /** Percent the delivery app keeps from what the customer pays. */
  commission: number;
  /** Percent of the price before VAT that should be left as profit. */
  profit: number;
  vat: boolean;
}

export interface MealCost {
  ingredients: number;
  packaging: number;
  time: number;
  overhead: number;
  total: number;
}

export interface Split {
  vat: number;
  commission: number;
  /** Negative when the price does not cover the cost. */
  profit: number;
}

export const VAT_RATE = 0.15;
export const PRICE_STEP = 0.5;

const PACK: Record<Unit, { small: SmallUnit; per: number }> = {
  kg: { small: "g", per: 1000 },
  g: { small: "g", per: 1 },
  l: { small: "ml", per: 1000 },
  ml: { small: "ml", per: 1 },
  pc: { small: "pc", per: 1 },
};

export const smallUnit = (unit: Unit): SmallUnit => PACK[unit].small;

/** Cost of one ingredient in the whole recipe. Waste makes the usable part dearer. */
export function ingredientCost(item: Ingredient): number {
  const pack = item.packSize * PACK[item.unit].per;
  const usable = 1 - item.waste / 100;
  if (pack <= 0 || usable <= 0) return 0;
  return (item.packPrice / pack) * (item.used / usable);
}

/** Cost of one meal, part by part. */
export function mealCost(recipe: Recipe): MealCost {
  const portions = recipe.portions > 0 ? recipe.portions : 1;
  const ingredients = recipe.ingredients.reduce((sum, item) => sum + ingredientCost(item), 0) / portions;
  const time = ((recipe.minutes / 60) * recipe.hourly) / portions;
  const overhead = recipe.mealsPerMonth > 0 ? recipe.monthly / recipe.mealsPerMonth : 0;
  const { packaging } = recipe;
  return { ingredients, packaging, time, overhead, total: ingredients + packaging + time + overhead };
}

/**
 * The price the customer pays so that the wanted profit is left after cost, commission and VAT.
 * `null` when commission and profit together leave nothing for the cost.
 */
export function suggestedPrice(cost: number, terms: Terms): number | null {
  const vat = terms.vat ? VAT_RATE : 0;
  const left = 1 - (terms.commission / 100) * (1 + vat) - terms.profit / 100;
  if (left <= 1e-9) return null;
  return (cost / left) * (1 + vat);
}

/** Where the money goes when a meal is sold at `price`. */
export function splitPrice(price: number, cost: number, terms: Terms): Split {
  const net = price / (1 + (terms.vat ? VAT_RATE : 0));
  const commission = (price * terms.commission) / 100;
  return { vat: price - net, commission, profit: net - commission - cost };
}

/** Rounds up to the next half riyal, so that rounding never eats the profit. */
export function roundUp(price: number, step = PRICE_STEP): number {
  return Math.ceil(price / step - 1e-9) * step;
}
