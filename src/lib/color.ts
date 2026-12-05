/** Mix the liberal ink-blue toward conservative iron-oxide by sample score. */
export function leanColor(score: number): string {
  const t = Math.min(1, Math.max(0, score / 100));
  const r = Math.round(30 + t * (143 - 30));
  const g = Math.round(77 + t * (50 - 77));
  const b = Math.round(120 + t * (24 - 120));
  return `rgb(${r} ${g} ${b})`;
}
