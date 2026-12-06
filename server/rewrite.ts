import { ollamaJson, type JsonSchema } from "./ollama";

const LOADED =
  /\b(slam|slams|blast|blasts|assault|destroy|destroying|destroyed|anti-national|godi|sickular|fascist|conspiracy|shocking|outrage|appeasement|tukde|propaganda|butcher|massacre)\b/i;

const COPY_SCHEMA: JsonSchema = {
  type: "object",
  properties: {
    title: { type: "string" },
    snippet: { type: "string" },
  },
  required: ["title", "snippet"],
};

function isEnglish(text: string, minLetters: number): boolean {
  if (!text.trim()) return false;
  if (/[^\u0000-\u00ff]/.test(text)) return false;
  return text.replace(/[^a-zA-Z]/g, "").length >= minLetters;
}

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
  const a = ngrams(generated, 6);
  const b = ngrams(source, 6);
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

function tidy(text: string, max: number): string {
  return text.replace(/\s+/g, " ").trim().slice(0, max);
}

function usableCopy(text: string, sources: string[], minLetters: number): boolean {
  if (!isEnglish(text, minLetters) || LOADED.test(text)) return false;
  return !sources.some((source) => tooCloseToSource(text, source));
}

export type TopicCopy = {
  title: string;
  snippet: string;
};

export async function neutralTopicCopy(input: {
  eventLabels: string[];
  hints: string[];
  sources: string[];
  fallbackTitle: string;
  outletCount: number;
}): Promise<TopicCopy> {
  const labels = [
    ...new Set(input.eventLabels.map((l) => l.trim()).filter(Boolean)),
  ].slice(0, 8);
  const facts = [...new Set(input.hints)].slice(0, 14).join(", ");
  const fallback: TopicCopy = {
    title: tidy(input.fallbackTitle, 110),
    snippet: `${input.outletCount} outlets report on this event today. Card text is each outlet’s own wording.`,
  };
  try {
    const out = await ollamaJson<TopicCopy>(
      `Write politically neutral English copy for one India news topic.
Return JSON with:
- title: 8 to 14 words, a specific headline-like phrase (example: Opposition criticises short winter session)
- snippet: exactly two dry factual sentences summarizing the event, not any outlet’s take
Rules: no praise, blame, or loaded words (slam, assault, controversy, crisis, shocking).
Never a category or tag such as Opposition, National, India, Sports, Politics, or Delimitation.
Do not copy phrases from the notes. The snippet must not reuse any outlet headline or snippet.
Event labels: ${labels.join("; ") || input.fallbackTitle}
Fact hints: ${facts || input.fallbackTitle}
Return JSON.`,
      COPY_SCHEMA,
      { numPredict: 140, numCtx: 1024, timeoutMs: 30_000 },
    );
    const title = tidy(String(out.title ?? ""), 110);
    const snippet = tidy(String(out.snippet ?? ""), 360);
    return {
      title: usableCopy(title, [...input.sources, ...labels], 12)
        ? title
        : fallback.title,
      snippet: usableCopy(snippet, input.sources, 24)
        ? snippet
        : fallback.snippet,
    };
  } catch {
    return fallback;
  }
}
