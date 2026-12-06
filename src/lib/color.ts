/**
 * Sample-score color: blue through the left, solid gold in a narrow
 * center band, rust/red through the right. Do not lerp blue into gold —
 * that mix reads as khaki.
 */
const LEFT_DEEP: [number, number, number] = [18, 72, 196];
const LEFT_BRIGHT: [number, number, number] = [37, 99, 235];
const GOLD: [number, number, number] = [212, 160, 16];
const RIGHT_ORANGE: [number, number, number] = [214, 64, 18];
const RIGHT_DEEP: [number, number, number] = [176, 24, 18];

function mix(
  a: [number, number, number],
  b: [number, number, number],
  t: number,
): [number, number, number] {
  const u = Math.min(1, Math.max(0, t));
  return [
    Math.round(a[0] + (b[0] - a[0]) * u),
    Math.round(a[1] + (b[1] - a[1]) * u),
    Math.round(a[2] + (b[2] - a[2]) * u),
  ];
}

function rgb(parts: [number, number, number]): string {
  return `rgb(${parts[0]} ${parts[1]} ${parts[2]})`;
}

export function leanColor(score: number): string {
  const t = Math.min(1, Math.max(0, score / 100));
  if (t < 0.48) return rgb(mix(LEFT_DEEP, LEFT_BRIGHT, t / 0.48));
  if (t <= 0.54) return rgb(GOLD);
  return rgb(mix(RIGHT_ORANGE, RIGHT_DEEP, (t - 0.54) / 0.46));
}

export type LeanBand = "left" | "center" | "right";

export function leanLabel(score: number): string {
  if (score <= 22) return "Far Left";
  if (score < 48) return "Lean Left";
  if (score <= 54) return "Center";
  if (score <= 78) return "Lean Right";
  return "Right";
}

export function leanBand(score: number): LeanBand {
  if (score < 48) return "left";
  if (score <= 54) return "center";
  return "right";
}

export const BAND_LABEL: Record<LeanBand, string> = {
  left: "Left",
  center: "Center",
  right: "Right",
};
