/**
 * Moves labels apart until each has `gap` to the next, as close as possible to where they belong.
 * `wanted` runs from top to bottom.
 */
export function spread(wanted: number[], gap: number, top: number, bottom: number): number[] {
  const placed = [...wanted];
  for (let i = 0; i < placed.length; i++) {
    const least = i === 0 ? top : placed[i - 1]! + gap;
    placed[i] = Math.max(placed[i]!, least);
  }
  for (let i = placed.length - 1; i >= 0; i--) {
    const most = i === placed.length - 1 ? bottom : placed[i + 1]! - gap;
    placed[i] = Math.min(placed[i]!, most);
  }
  return placed;
}

/** A round step for the scale on the jar, with at most `ticks` marks. */
export function scaleStep(max: number, ticks = 6): number {
  const steps = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000];
  return steps.find((step) => max / step <= ticks) ?? Math.ceil(max / ticks / 1000) * 1000;
}
