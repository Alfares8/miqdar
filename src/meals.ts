import type { Ingredient, Recipe, Terms } from "./pricing";

export type Channel = "app" | "direct";

export interface Draft {
  /** Set while a saved meal is being edited. */
  mealId: string | null;
  recipe: Recipe;
  terms: Terms;
  /** What the meal sells for today; 0 when not given. */
  current: number;
}

export interface Meal extends Draft {
  mealId: string;
  channel: Channel;
  price: number;
}

/** Saved meals in the free plan. */
export const FREE_MEALS = 3;

let last = 0;
export function newId(): string {
  last = Math.max(last + 1, Date.now());
  return last.toString(36);
}

export const emptyIngredient = (): Ingredient => ({
  id: newId(),
  name: "",
  packPrice: 0,
  packSize: 1,
  unit: "kg",
  used: 0,
  waste: 0,
});

export const emptyDraft = (): Draft => ({
  mealId: null,
  recipe: {
    name: "",
    portions: 1,
    ingredients: [emptyIngredient()],
    packaging: 0,
    minutes: 0,
    hourly: 0,
    monthly: 0,
    mealsPerMonth: 0,
  },
  terms: { commission: 0, profit: 20, vat: false },
  current: 0,
});

export const exampleDraft = (): Draft => ({
  mealId: null,
  recipe: {
    name: "كبسة دجاج",
    portions: 4,
    ingredients: [
      { id: newId(), name: "دجاج", packPrice: 18, packSize: 1, unit: "kg", used: 1200, waste: 10 },
      { id: newId(), name: "أرز بسمتي", packPrice: 45, packSize: 5, unit: "kg", used: 600, waste: 0 },
      { id: newId(), name: "بصل وطماطم", packPrice: 5, packSize: 1, unit: "kg", used: 400, waste: 15 },
      { id: newId(), name: "زيت", packPrice: 14, packSize: 1, unit: "l", used: 80, waste: 0 },
      { id: newId(), name: "بهارات", packPrice: 12, packSize: 100, unit: "g", used: 15, waste: 0 },
    ],
    packaging: 1.25,
    minutes: 40,
    hourly: 20,
    monthly: 900,
    mealsPerMonth: 300,
  },
  terms: { commission: 18, profit: 20, vat: false },
  current: 19,
});

/** The app takes no commission when the customer buys directly. */
export const termsFor = (channel: Channel, terms: Terms): Terms =>
  channel === "app" ? terms : { ...terms, commission: 0 };
