import { describe, expect, it } from "vitest";
import { type Ingredient, ingredientCost, mealCost, type Recipe, roundUp, splitPrice, suggestedPrice } from "./pricing";

const chicken: Ingredient = { id: "1", name: "دجاج", packPrice: 20, packSize: 1, unit: "kg", used: 200, waste: 10 };
const recipe: Recipe = {
  name: "وجبة",
  portions: 1,
  ingredients: [{ ...chicken, packPrice: 8, packSize: 1, unit: "pc", used: 1, waste: 0 }],
  packaging: 1,
  minutes: 0,
  hourly: 0,
  monthly: 900,
  mealsPerMonth: 300,
};

describe("ingredient cost", () => {
  it("makes the usable part dearer by the waste", () => {
    expect(ingredientCost({ ...chicken, used: 1000 })).toBeCloseTo(22.22, 2);
    expect(ingredientCost(chicken)).toBeCloseTo(4.44, 2);
  });
  it("reads grams, millilitres and pieces", () => {
    expect(ingredientCost({ ...chicken, unit: "l", packPrice: 14, used: 80, waste: 0 })).toBeCloseTo(1.12, 6);
    expect(ingredientCost({ ...chicken, unit: "g", packPrice: 12, packSize: 100, used: 15, waste: 0 })).toBeCloseTo(1.8, 6);
    expect(ingredientCost({ ...chicken, unit: "pc", packPrice: 15, packSize: 30, used: 2, waste: 0 })).toBeCloseTo(1, 6);
  });
  it("is zero, not infinite, while a row is still empty", () => {
    expect(ingredientCost({ ...chicken, packSize: 0 })).toBe(0);
    expect(ingredientCost({ ...chicken, waste: 100 })).toBe(0);
  });
});

describe("meal cost", () => {
  it("adds ingredients, packaging and the share of the monthly bills", () => {
    expect(mealCost(recipe)).toEqual({ ingredients: 8, packaging: 1, time: 0, overhead: 3, total: 12 });
  });
  it("divides ingredients and time by the meals the recipe makes", () => {
    const cost = mealCost({ ...recipe, portions: 4, minutes: 40, hourly: 18 });
    expect(cost.ingredients).toBe(2);
    expect(cost.time).toBeCloseTo(3, 6);
  });
  it("does not divide by zero", () => {
    expect(mealCost({ ...recipe, portions: 0, mealsPerMonth: 0 }).total).toBe(9);
  });
});

describe("price", () => {
  const app = { commission: 20, profit: 20, vat: false };

  it("covers cost, commission and profit together", () => {
    expect(suggestedPrice(12, app)).toBeCloseTo(20, 6);
    expect(splitPrice(20, 12, app)).toEqual({ vat: 0, commission: 4, profit: 4 });
  });
  it("shows the loss when only 20% is added on top of the cost", () => {
    expect(splitPrice(14.4, 12, app).profit).toBeCloseTo(-0.48, 6);
  });
  it("needs no commission for direct sales", () => {
    expect(suggestedPrice(12, { ...app, commission: 0 })).toBeCloseTo(15, 6);
  });
  it("adds 15% VAT on top of the price", () => {
    expect(suggestedPrice(43.05, { commission: 0, profit: 0, vat: true })).toBeCloseTo(49.51, 2);
  });
  it("keeps the wanted profit with VAT and commission", () => {
    const terms = { commission: 18, profit: 20, vat: true };
    const price = suggestedPrice(12, terms)!;
    const parts = splitPrice(price, 12, terms);
    expect(parts.profit / (price - parts.vat)).toBeCloseTo(0.2, 6);
    expect(12 + parts.vat + parts.commission + parts.profit).toBeCloseTo(price, 6);
  });
  it("has no answer when commission and profit take everything", () => {
    expect(suggestedPrice(12, { commission: 60, profit: 40, vat: false })).toBeNull();
    expect(suggestedPrice(12, { commission: 60, profit: 50, vat: false })).toBeNull();
  });
  it("rounds up to half a riyal and leaves round prices alone", () => {
    expect(roundUp(26.21)).toBe(26.5);
    expect(roundUp(20)).toBe(20);
    expect(roundUp(12 / 0.6)).toBe(20);
  });
});
