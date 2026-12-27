import { count } from "./numbers";
import type { SmallUnit, Unit } from "./pricing";

export const UNITS: Record<Unit, string> = { kg: "كيلو", g: "غرام", l: "لتر", ml: "مل", pc: "حبة" };
export const SMALL_UNITS: Record<SmallUnit, string> = { g: "غرام", ml: "مل", pc: "حبة" };

/** Arabic counts: one, two, three to ten, and the rest each take their own form. */
export function meals(amount: number): string {
  if (amount === 1) return "وجبة واحدة";
  if (amount === 2) return "وجبتين";
  const tail = amount % 100;
  return `${count(amount)} ${tail >= 3 && tail <= 10 ? "وجبات" : "وجبة"}`;
}
