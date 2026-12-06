import type { RankedTopic } from "./types";

const STOP = new Set(
  `a an the and or of to in on for with from by as at is are was were be this that it its after over amid against into than also says said former among near was after over under about how what who whom which why today sunday monday tuesday wednesday thursday friday saturday claims claim after before personal former players star studded tie knot star-studded killed hostages foreigners attackers all over was near`.split(
    " ",
  ),
);

const KNOWN: { needle: RegExp; label: string }[] = [
  { needle: /fort hood|nidal hasan/i, label: "Fort Hood Execution" },
  { needle: /reko diq/i, label: "Reko Diq" },
  { needle: /\bgambhir\b|\bkapil\b/i, label: "Gambhir Remarks" },
  { needle: /hormuz|f-16|f16/i, label: "Hormuz F-16" },
  { needle: /\brinku\b|priya saroj/i, label: "Rinku Wedding" },
  { needle: /\bgukesh\b/i, label: "Gukesh Draw" },
  { needle: /\bnarang\b|\bioa\b/i, label: "IOA President" },
  { needle: /ambedkar|mahapari/i, label: "Ambedkar Diwas" },
];

function titleCase(words: string[]): string {
  return words
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

/** 2–3 word jump label. Never a truncated headline or a section name. */
export function topicPill(topic: RankedTopic): string {
  const hay = `${topic.title}\n${topic.articles
    .slice(0, 6)
    .map((article) => article.headline)
    .join("\n")}`;
  for (const rule of KNOWN) {
    if (rule.needle.test(hay)) return rule.label;
  }
  const proper =
    hay.match(/\b[A-Z][a-zA-Z]{2,}(?:\s+[A-Z][a-zA-Z]{2,}){0,2}\b/g) ?? [];
  const scored = new Map<string, number>();
  for (const name of proper) {
    if (STOP.has(name.toLowerCase())) continue;
    const key = name.replace(/\s+/g, " ").trim();
    const words = key.split(" ");
    if (words.length < 1 || words.length > 3) continue;
    scored.set(key, (scored.get(key) ?? 0) + 1);
  }
  const best = [...scored.entries()].sort((a, b) => b[1] - a[1] || a[0].length - b[0].length)[0];
  if (best && best[1] >= 2) return best[0];
  const words = topic.title
    .replace(/[^a-zA-Z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP.has(w.toLowerCase()));
  return titleCase(words.slice(0, 3)) || "Topic";
}

export function clipBrief(text: string, title = "", max = 180): string {
  let trimmed = text.replace(/\s+/g, " ").trim();
  if (title) {
    const needle = title.replace(/\s+/g, " ").trim();
    if (trimmed.toLowerCase().startsWith(needle.toLowerCase())) {
      trimmed = trimmed.slice(needle.length).replace(/^[.\s]+/, "");
    }
  }
  const sentences = trimmed.split(/(?<=\.)\s+/).filter(Boolean);
  if (title && sentences[0] && sentences[0].length > 80) {
    const overlap = sentences[0]
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 4 && title.toLowerCase().includes(w)).length;
    if (overlap >= 5 && sentences.length > 1) sentences.shift();
    trimmed = sentences.join(" ");
  }
  if (!trimmed) trimmed = title;
  if (trimmed.length <= max) return trimmed;
  const cut = trimmed.slice(0, max);
  const sp = cut.lastIndexOf(" ");
  return `${(sp > 80 ? cut.slice(0, sp) : cut).replace(/[,:;]+$/, "")}…`;
}
