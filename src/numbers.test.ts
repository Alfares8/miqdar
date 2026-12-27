import { describe, expect, it } from "vitest";
import { scaleStep, spread } from "./labels";
import { fieldText, money, parseAmount } from "./numbers";

describe("parseAmount", () => {
  it.each([
    ["12.5", 12.5],
    ["12,5", 12.5],
    ["١٢٫٥", 12.5],
    ["۱۲", 12],
    ["1,250", 1250],
    ["١٬٢٥٠", 1250],
    [" 7 ريال", 7],
    ["-3", 3],
    ["", 0],
    ["abc", 0],
  ])("reads %s", (text, amount) => {
    expect(parseAmount(text)).toBe(amount);
  });
});

describe("output", () => {
  it("writes money with two places and never minus zero", () => {
    expect(money(1234.5)).toBe("1,234.50");
    expect(money(-0.001)).toBe("0.00");
  });
  it("leaves an empty field empty", () => {
    expect(fieldText(0)).toBe("");
    expect(fieldText(1.2000001)).toBe("1.2");
  });
});

describe("labels on the jar", () => {
  it("keeps the gap and the order", () => {
    const placed = spread([100, 102, 104, 300], 24, 0, 320);
    for (let i = 1; i < placed.length; i++) expect(placed[i]! - placed[i - 1]!).toBeGreaterThanOrEqual(24);
  });
  it("stays inside when everything sits at the bottom", () => {
    const placed = spread([318, 319, 320], 24, 0, 320);
    expect(placed).toEqual([272, 296, 320]);
  });
  it("picks a round scale", () => {
    expect(scaleStep(34)).toBe(10);
    expect(scaleStep(6)).toBe(1);
    expect(scaleStep(9000)).toBe(2000);
  });
});
