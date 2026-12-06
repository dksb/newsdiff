/**
 * Small article offset for sampleScore().
 *   sampleScore = clamp(outletPrior + articleOffset, 0, 100)
 *
 * Not an LLM. Keyword cues shift a card a few points; a stable headline
 * hash adds ±2 so neighbouring outlets can swap. Capped at −8…+8.
 */
const LEFT_CUES = [
  "question",
  "questions",
  "row",
  "controversy",
  "rights",
  "apology",
  "minority",
  "protest",
  "criticism",
  "allege",
  "alleges",
  "opposition",
  "walkout",
];

const RIGHT_CUES = [
  "anti-national",
  "conspiracy",
  "appeasement",
  "honour",
  "honors",
  "security",
  "infiltrator",
  "nationalist",
];

function hashNudge(headline: string): number {
  let h = 0;
  for (let i = 0; i < headline.length; i++) {
    h = (Math.imul(h, 31) + headline.charCodeAt(i)) | 0;
  }
  return (Math.abs(h) % 5) - 2;
}

export function articleOffset(headline: string, snippet: string): number {
  const text = `${headline} ${snippet}`.toLowerCase();
  let n = 0;
  for (const cue of LEFT_CUES) {
    if (text.includes(cue)) n -= 2;
  }
  for (const cue of RIGHT_CUES) {
    if (text.includes(cue)) n += 2;
  }
  n += hashNudge(headline);
  return Math.max(-8, Math.min(8, n));
}
