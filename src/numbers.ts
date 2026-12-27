const GROUPED = /^\d{1,3}(?:[,٬]\d{3})+(?:[.٫]\d+)?$/;

/** Reads what people really type: Latin or Arabic digits, point or comma. */
export function parseAmount(text: string): number {
  const latin = text
    .trim()
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0));
  const plain = GROUPED.test(latin) ? latin.replace(/[,٬]/g, "") : latin.replace(/[,،]/g, ".");
  const amount = Number.parseFloat(plain.replace(/٫/g, ".").replace(/[^\d.]/g, ""));
  return Number.isFinite(amount) ? amount : 0;
}

const twoPlaces = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const whole = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

export const money = (amount: number): string => twoPlaces.format(Math.abs(amount) < 0.005 ? 0 : amount);
export const count = (amount: number): string => whole.format(amount);
export const percent = (share: number): string => `${whole.format(share * 100)}%`;

/** A number as it stands in a field: no trailing zeros, empty for nothing. */
export const fieldText = (amount: number): string => (amount === 0 ? "" : String(Math.round(amount * 1000) / 1000));
