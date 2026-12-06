import { ollamaJson, type JsonSchema } from "./ollama";

const LOADED =
  /\b(slam|slams|blast|blasts|assault|destroy|destroying|destroyed|anti-national|godi|sickular|fascist|conspiracy|shocking|outrage|appeasement|tukde|propaganda|butcher|massacre)\b/i;

const COPY_SCHEMA: JsonSchema = {
  type: "object",
  properties: {
    title: { type: "string" },
  },
  required: ["title"],
};

const TITLE_STOP = new Set(
  `the a an and or of to in on for with from by as at is are was were be been being this that these those it its their his her they them you we our not no after over amid against between into than then also says said say before under out up down off just more most other onto upon across during without within about around such while where when who whom which what why how after before despite amid`.split(
    " ",
  ),
);


function ngrams(text: string, n: number): Set<string> {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3);
  const out = new Set<string>();
  for (let i = 0; i <= words.length - n; i++) {
    out.add(words.slice(i, i + n).join(" "));
  }
  return out;
}

export function tooCloseToSource(generated: string, source: string): boolean {
  if (!generated.trim() || !source.trim()) return false;
  if (generated.trim().toLowerCase() === source.trim().toLowerCase()) return true;
  const a = ngrams(generated, 8);
  const b = ngrams(source, 8);
  if (!a.size || !b.size) return false;
  for (const g of a) if (b.has(g)) return true;
  return false;
}

export function factHints(text: string, limit = 10): string[] {
  const hints: string[] = [];
  const seen = new Set<string>();
  const proper =
    text.match(/\b[A-Z][a-zA-Z]{2,}(?:\s+[A-Z][a-zA-Z]{2,}){0,3}\b/g) ?? [];
  const nums = text.match(/\b\d[\d,]*(?:\.\d+)?\b/g) ?? [];
  const distinctive = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 6);
  for (const token of [...proper, ...nums, ...distinctive]) {
    const key = token.toLowerCase();
    if (seen.has(key)) continue;
    if (LOADED.test(token)) continue;
    seen.add(key);
    hints.push(token);
    if (hints.length >= limit) break;
  }
  return hints;
}

const DANGLING = new Set(
  "over against to of the a an and or for with from as by at in on into onto upon than via amid among including about after before despite during without within such while says said".split(
    " ",
  ),
);

function tidy(text: string, max: number): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const sliced = t.slice(0, max);
  const cut = sliced.lastIndexOf(" ");
  return (cut >= 40 ? sliced.slice(0, cut) : sliced).trim();
}

export function stripTitleGarbage(text: string): string {
  return text
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^(?:0?\d{1,2})(?=[A-Z])/, "")
    .replace(/^(?:0?\d{1,2})[.)]\s+/, "")
    .replace(/^0?\d{1,2}\s+/, "")
    .replace(
      /\s+(?:scroll staff|staff reporter|our correspondent|special correspondent)\s*$/i,
      "",
    )
    .trim();
}

function wordKey(word: string): string {
  return word.toLowerCase().replace(/[^a-z]/g, "");
}

function lastTokenLooksCut(word: string): boolean {
  const letters = word.replace(/[^A-Za-z]/g, "");
  if (!letters) return false;
  if (letters.length >= 3) return false;
  if (/^(US|UK|UN|EU|PM|CM|MP|AI|UP|IT)$/i.test(letters)) return false;
  if (DANGLING.has(letters.toLowerCase())) return false;
  return true;
}

export function isCompletePhrase(text: string): boolean {
  const t = stripTitleGarbage(text).replace(/[.?!]+$/g, "").trim();
  if (!t) return false;
  const words = t.split(" ").filter(Boolean);
  if (words.length < 5) return false;
  const last = words[words.length - 1];
  if (DANGLING.has(wordKey(last))) return false;
  if (lastTokenLooksCut(last)) return false;
  if (/[,:;–—]$/.test(t)) return false;
  return true;
}

function popDangling(words: string[]): string[] {
  const next = [...words];
  while (next.length >= 5) {
    const last = next[next.length - 1];
    if (
      DANGLING.has(wordKey(last)) ||
      lastTokenLooksCut(last) ||
      /[,:;]$/.test(last)
    ) {
      next.pop();
      continue;
    }
    break;
  }
  return next;
}

function shortenToComplete(text: string, maxWords: number): string {
  let t = text;
  const sentence = t.match(/^(.{24,110}?[.!?])(?:\s|$)/);
  if (sentence && isCompletePhrase(sentence[1])) {
    return sentence[1].replace(/[.?!]+$/g, "").trim();
  }
  if (t.split(" ").length > maxWords || t.length > 110) {
    const clause = t.split(/[:;–—]/)[0]?.trim() ?? t;
    if (clause.split(" ").filter(Boolean).length >= 6) t = clause;
  }
  let words = t.split(" ").filter(Boolean);
  if (words.length > maxWords) words = words.slice(0, maxWords);
  while (words.join(" ").length > 110 && words.length > 6) words.pop();
  return popDangling(words).join(" ");
}

/** Shorten to a complete brief headline. Never cut mid-word or on a dangling preposition. */
export function completeHeadline(
  raw: string,
  fallbacks: string[] = [],
  maxWords = 16,
): string {
  const cleanedRaw = stripTitleGarbage(raw).replace(/^["“]|["”]$/g, "").trim();
  const pool = [
    cleanedRaw,
    ...fallbacks.map((text) =>
      stripTitleGarbage(text).replace(/^["“]|["”]$/g, "").trim(),
    ),
  ].filter((text) => text.length >= 12);

  const fromRaw = shortenToComplete(cleanedRaw, maxWords);
  if (isCompletePhrase(fromRaw)) return fromRaw;

  const complete = pool
    .map((text) =>
      isCompletePhrase(text) && text.split(" ").length <= maxWords && text.length <= 110
        ? text
        : shortenToComplete(text, maxWords),
    )
    .filter(isCompletePhrase);
  if (complete.length) {
    const keys = new Set(
      cleanedRaw
        .toLowerCase()
        .split(/\s+/)
        .map(wordKey)
        .filter((w) => w.length >= 4),
    );
    complete.sort((a, b) => {
      const sa = a
        .toLowerCase()
        .split(/\s+/)
        .map(wordKey)
        .filter((w) => keys.has(w)).length;
      const sb = b
        .toLowerCase()
        .split(/\s+/)
        .map(wordKey)
        .filter((w) => keys.has(w)).length;
      return sb - sa || a.length - b.length;
    });
    return complete[0];
  }
  return fromRaw || pool[0] || "Topic";
}

function partScore(part: string, headlines: string[]): number {
  let score = 0;
  for (const tok of distinctiveTokens(part)) {
    const df = tokenDf(tok, headlines);
    if (df >= 2) score += df;
    if (/^[A-Z]/.test(part) || /[A-Z][a-z]{2,}/.test(part)) score += 1;
  }
  return score;
}

function clipHeadlinePhrase(raw: string, fallback: string, headlines: string[] = []): string {
  const pool = [raw, fallback, ...headlines].map((text) => stripTitleGarbage(text));
  let title = pool[0] ?? "";
  title = title.replace(/^["“]|["”]$/g, "");
  let words = title.split(" ").filter(Boolean);
  if (words.length > 16 && /[:–—]/.test(title)) {
    const parts = title
      .split(/[:–—]/)
      .map((part) => part.trim())
      .filter((part) => part.split(" ").filter(Boolean).length >= 4);
    const ranked = parts
      .map((part) => ({
        part,
        score: partScore(part, headlines.length ? headlines : [title]),
      }))
      .sort((a, b) => b.score - a.score || a.part.length - b.part.length);
    if (ranked[0]?.score && isCompletePhrase(ranked[0].part)) {
      title = ranked[0].part;
    }
  }
  return completeHeadline(title, pool);
}

function distinctiveTokens(text: string): string[] {
  return tidy(text, 400)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !TITLE_STOP.has(w));
}

function tokenDf(token: string, headlines: string[]): number {
  const needle = token.toLowerCase();
  const stem = needle.slice(0, Math.min(5, needle.length));
  return headlines.filter((h) => {
    const lower = h.toLowerCase();
    if (lower.includes(needle)) return true;
    return lower
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .some((w) => w.length >= 4 && (w.startsWith(stem) || needle.startsWith(w.slice(0, 5))));
  }).length;
}

function numbersIn(text: string): string[] {
  return text.match(/\b\d[\d,]*(?:\.\d+)?\b/g) ?? [];
}

function countOutcome(
  headlines: string[],
  pattern: RegExp,
): number {
  return headlines.filter((h) => pattern.test(h)).length;
}

/** If outlets disagree, forbid the stronger claim (draw beats win). */
export function conservativeOutcome(headlines: string[]): {
  forbid: RegExp;
  prefer: string | null;
} {
  const draw = countOutcome(
    headlines,
    /\bdrawn\b|\bstalemate\b|\bdraw\b(?!\s+from)/i,
  );
  const win = countOutcome(
    headlines,
    /\bwon\b|\bvictory\b|\bclinches?\b|\bcrowned\b|\bwins\b/i,
  );
  if (draw > win) {
    return {
      forbid: /\b(wins?|won|winning|victory|clinches?|crowned|retain(?:s|ed)?)\b/i,
      prefer: "draw",
    };
  }
  return { forbid: /$^/, prefer: null };
}

export function copyAgreesWithHeadlines(
  text: string,
  headlines: string[],
): boolean {
  if (!text.trim() || !headlines.length) return false;
  const n = headlines.length;
  const toks = distinctiveTokens(text);
  if (toks.length < 3) return false;
  const rareMax = n >= 5 ? 1 : 0;
  const commonNeed = Math.max(2, Math.ceil(n / 3));
  let common = 0;
  let rare = 0;
  for (const tok of toks) {
    const df = tokenDf(tok, headlines);
    if (df === 0) return false;
    if (df >= commonNeed) common += 1;
    else if (df <= rareMax) rare += 1;
  }
  if (!common) return false;
  if (rare > common) return false;
  const numberNeed = Math.max(n >= 5 ? 2 : 1, Math.ceil(n / 3));
  for (const num of numbersIn(text)) {
    const df = headlines.filter((h) => h.includes(num)).length;
    if (df < numberNeed) return false;
  }
  const outcome = conservativeOutcome(headlines);
  if (outcome.forbid.test(text) && outcome.prefer) return false;
  return true;
}

/** Lexical centroid: the headline that shares the most tokens with the rest. */
export function majorityHeadline(headlines: string[]): string {
  const cleaned = headlines
    .map((h) => stripTitleGarbage(h))
    .filter((h) => h.length >= 22);
  if (!cleaned.length) return "Topic";
  if (cleaned.length === 1) return clipHeadlinePhrase(cleaned[0], cleaned[0], cleaned);
  let best = cleaned[0];
  let bestScore = -1;
  for (const candidate of cleaned) {
    if (LOADED.test(candidate)) continue;
    const toks = new Set(distinctiveTokens(candidate));
    let score = 0;
    for (const tok of toks) {
      const df = tokenDf(tok, cleaned);
      if (df >= 2) score += df;
    }
    if (!isCompletePhrase(candidate)) score -= 40;
    if (candidate.split(" ").length > 18) score -= 6;
    if (score > bestScore) {
      bestScore = score;
      best = candidate;
    }
  }
  if (bestScore < 0) best = cleaned[0];
  return clipHeadlinePhrase(best, best, cleaned);
}


function punctuate(text: string): string {
  const trimmed = tidy(text, 180).replace(/[,;:.?!]+$/g, "");
  if (!trimmed) return "";
  return `${trimmed}.`;
}

function joinList(items: string[]): string {
  if (items.length <= 1) return items[0] ?? "";
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}

function majorityNames(headlines: string[]): string[] {
  const n = headlines.length;
  const need = Math.max(2, Math.ceil(n / 3));
  const seen = new Map<string, { display: string; df: number }>();
  for (const headline of headlines) {
    const names =
      headline.match(/\b[A-Z][a-zA-Z]{2,}(?:\s+[A-Z][a-zA-Z]{2,}){0,2}\b/g) ?? [];
    const inThis = new Set<string>();
    for (const name of names) {
      const key = name.toLowerCase();
      if (TITLE_STOP.has(key) || LOADED.test(name)) continue;
      if (inThis.has(key)) continue;
      inThis.add(key);
      const prev = seen.get(key);
      if (prev) prev.df += 1;
      else seen.set(key, { display: name, df: 1 });
    }
  }
  return [...seen.values()]
    .filter((row) => row.df >= need)
    .sort((a, b) => b.df - a.df || a.display.localeCompare(b.display))
    .map((row) => row.display)
    .slice(0, 5);
}

function overlapScore(candidate: string, headlines: string[]): number {
  let score = 0;
  for (const tok of new Set(distinctiveTokens(candidate))) {
    const df = tokenDf(tok, headlines);
    if (df >= 2) score += df;
  }
  return score;
}

/** 2–3 dry sentences stitched from the cluster headlines. Never invents names. */
export function summaryFromHeadlines(headlines: string[]): string {
  const cleaned = [...new Set(headlines.map((h) => tidy(h, 180)).filter(Boolean))];
  if (!cleaned.length) return "Coverage of this event is still coming in.";
  const ranked = [...cleaned].sort(
    (a, b) => overlapScore(b, cleaned) - overlapScore(a, cleaned),
  );
  const first = (() => {
    const t = majorityHeadline(cleaned).replace(/[.?!]+$/g, "").trim();
    return t ? `${t}.` : "";
  })();
  const parts: string[] = [first];
  const names = majorityNames(cleaned);
  if (names.length >= 2) {
    parts.push(`Coverage centres on ${joinList(names.slice(0, 4))}.`);
  } else if (names.length === 1) {
    parts.push(`Outlets describe the same event involving ${names[0]}.`);
  } else {
    const second = ranked.find(
      (h) => punctuate(h) !== first && !tooCloseToSource(h, first),
    );
    if (second) parts.push(punctuate(clipHeadlinePhrase(second, second, cleaned)));
    else parts.push("Several outlets carried matching headlines on this event.");
  }
  const outcome = conservativeOutcome(cleaned);
  if (outcome.prefer === "draw" && !/\bdraw\b/i.test(parts.join(" "))) {
    parts.push("Where a result is stated, headlines treat it as a draw.");
  }
  return tidy(parts.join(" "), 420);
}

export type TopicCopy = {
  title: string;
  snippet: string;
};

export async function neutralTopicCopy(input: {
  headlines: string[];
  fallbackTitle: string;
  outletCount: number;
}): Promise<TopicCopy> {
  const headlines = [...new Set(input.headlines.map((h) => tidy(h, 180)).filter(Boolean))];
  const fallbackTitle = copyAgreesWithHeadlines(input.fallbackTitle, headlines)
    ? clipHeadlinePhrase(input.fallbackTitle, majorityHeadline(headlines), headlines)
    : majorityHeadline(headlines);
  const fallback: TopicCopy = {
    title: fallbackTitle,
    snippet: summaryFromHeadlines(headlines),
  };
  const notes = headlines.map((h, i) => `${i + 1}. ${h}`).join("\n");
  const outcome = conservativeOutcome(headlines);
  const conservativeLine = outcome.prefer
    ? `Headlines disagree on the result. Use the conservative claim only: ${outcome.prefer}. Do not say win, won, victory, or retain.`
    : `Do not add an outcome, tally, year, or office that is missing from most headlines.`;
  try {
    const out = await ollamaJson<{ title: string }>(
      `Write one politically neutral English title for a news topic using EVERY headline below.
The title must describe the MAJORITY event — what most headlines are about.
Ignore outlier headlines that are a different story.
Return JSON {"title":"..."} : 8 to 14 words, a specific headline-like phrase.
Rules:
- Use only facts supported by a majority of the headlines. No extra people, scores, years, or offices.
- ${conservativeLine}
- Never a category tag such as Opposition, National, India, Sports, Politics, or Delimitation.
- Do not copy one outlet’s wording.
Headlines:
${notes}
Return JSON.`,
      COPY_SCHEMA,
      { numPredict: 48, numCtx: 3072, timeoutMs: 25_000 },
    );
    const title = clipHeadlinePhrase(String(out.title ?? ""), fallback.title, headlines);
    if (/^(india|national|opposition|politics|sports|world)\b/i.test(title)) {
      return fallback;
    }
    return {
      title: copyAgreesWithHeadlines(title, headlines) ? title : fallback.title,
      snippet: summaryFromHeadlines(headlines),
    };
  } catch {
    return fallback;
  }
}
