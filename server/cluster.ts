import type { RssItem } from "./rss";
import {
  clusterModelName,
  ollamaJson,
  runnerRamMb,
  type JsonSchema,
} from "./ollama";

const STOP = new Set(
  `the a an and or of to in on for with from by as at is are was were be been being this that these those it its their his her they them you we our not no yes after over amid against between into than then also says said say before under out up down off just more most other onto upon across during without within about around such while where when who whom which what why how india indian govt government news live updates latest today sunday monday tuesday wednesday thursday friday saturday december january february march april after before`.split(
    " ",
  ),
);

const WEAK = new Set([
  "tamil",
  "nadu",
  "delhi",
  "mumbai",
  "bengal",
  "kerala",
  "india",
  "indian",
  "minister",
  "prime",
  "police",
  "court",
  "state",
  "states",
  "chief",
  "party",
  "congress",
  "government",
  "govt",
  "bill",
  "bills",
  "video",
  "visit",
  "visits",
  "people",
  "official",
  "officials",
  "report",
  "reports",
  "case",
  "cases",
]);

const SOURCE_SUFFIX =
  /\s+[-–—|]\s+(NDTV|The Hindu|Indian Express|Times of India|Hindustan Times|India Today|Scroll\.in|TheWire\.in|The Wire|Republic World|ThePrint|OpIndia|Swarajya|India News|LiveMint|Mint|Deccan Herald|The New Indian Express|Firstpost|News18|Times Now|Outlook|The Tribune|ANI|The Federal|ABP Live|Organiser|The Telegraph).*$/i;

const JUNK_TITLE =
  /horoscope|archives\b|sitemap|\.xml\b|live updates|flipkart|discount on|galaxy s2|airpods|oneplus nord/i;

const FOREIGN =
  /\b(nidal|hasan|fort hood|pentagon|white house|hormuz|man united|premier league|jensen huang|f-16|mangione|unitedhealthcare|openai|anthropic)\b/i;

const BROAD = new Set([
  "parliament",
  "national",
  "political",
  "opposition",
  "security",
  "president",
  "election",
  "elections",
  "leaders",
  "leader",
  "modi",
  "rahul",
  "gandhi",
  "stalin",
  "mamata",
  "yogi",
  "kejriwal",
  "shah",
  "amit",
  "bjp",
  "controversy",
  "statement",
  "announced",
  "highlights",
  "question",
  "questions",
  "according",
  "comments",
  "comment",
  "criticism",
  "campaign",
  "campaigns",
  "launch",
  "launches",
  "launched",
  "returns",
  "return",
  "support",
  "supports",
  "maharashtra",
  "karnataka",
  "gujarat",
  "rajasthan",
  "punjab",
  "odisha",
  "assam",
  "bihar",
  "haryana",
  "jharkhand",
  "uttar",
  "pradesh",
  "madhya",
  "bengaluru",
  "chennai",
  "kolkata",
  "hyderabad",
  "alliance",
  "alliances",
  "denies",
  "starting",
  "started",
  "starts",
  "prayagraj",
  "concerns",
  "concern",
  "defiance",
  "defies",
  "suicide",
  "student",
  "students",
  "pension",
  "elderly",
  "healthcare",
  "population",
  "tragedy",
  "championship",
  "tournament",
  "australia",
  "australian",
  "military",
  "newcastle",
  "arrested",
  "arrest",
  "murder",
  "murdered",
  "killing",
  "killed",
  "accused",
  "hospitalised",
  "hospitalized",
  "collection",
  "collections",
  "boxoffice",
]);

export function cleanTitle(title: string): string {
  return title.replace(SOURCE_SUFFIX, "").replace(/\s+\|\s+.*$/, "").trim();
}

export function isDigestArticle(title: string, url = ""): boolean {
  const t = cleanTitle(title);
  const path = url.toLowerCase();
  if (
    /\/(morning-digest|evening-digest|afternoon-digest|news-digest|daily-digest|news-wrap|newswrap|round-up|roundup|live-blog)\b/.test(
      path,
    )
  ) {
    return true;
  }
  if (/\b(morning|evening|afternoon|midday)\s+digest\b/i.test(t)) return true;
  if (/\bdigest:\b/i.test(t)) return true;
  if (/\bnews\s*wraps?\b/i.test(t)) return true;
  if (/\bnewswrap\b/i.test(t)) return true;
  if (/\b(news|stories|headlines)\s+round[- ]?up\b/i.test(t)) return true;
  if (/\bround[- ]?up\s+of\b/i.test(t)) return true;
  if (/\bwhat you (missed|need to know)\b/i.test(t)) return true;
  if (/\btoday'?s?\s+(top\s+)?(news|headlines|stories)\b/i.test(t)) return true;
  if (/\b(10|12|15)\s+(news|stories|headlines)\b/i.test(t)) return true;
  if (/\blive\s+blog\b/i.test(t)) return true;
  if (/\bwrap\s+of\s+the\s+(day|week)\b/i.test(t)) return true;
  return false;
}

export function isJunkTitle(title: string, url = ""): boolean {
  const t = cleanTitle(title);
  if (t.length < 22) return true;
  if (JUNK_TITLE.test(t)) return true;
  if (/\bsitemap\b/i.test(t)) return true;
  if (/[\u0900-\u097F]/.test(t)) return true;
  if (isDigestArticle(title, url)) return true;
  return false;
}

export function isForeignStory(title: string): boolean {
  const t = cleanTitle(title);
  if (!FOREIGN.test(t)) return false;
  return !/\b(india|indian|modi|delhi|mumbai|chennai|sailors)\b/i.test(t);
}

function words(title: string): string[] {
  return cleanTitle(title)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !STOP.has(w));
}

function eventTokens(title: string): Set<string> {
  return new Set(words(title).filter((w) => !WEAK.has(w) && !BROAD.has(w)));
}

export function clusterKeys(label: string, title: string): Set<string> {
  const toks = [...eventTokens(`${label} ${title}`)];
  const keys = new Set<string>();
  for (const token of toks) {
    if (token.length >= 8) keys.add(`t:${token}`);
  }
  for (let i = 0; i < toks.length - 1; i++) {
    keys.add(`b:${toks[i]} ${toks[i + 1]}`);
  }
  return keys;
}

const EVENT_ALIASES: { id: string; needles: string[] }[] = [
  {
    id: "madurai-deepam",
    needles: [
      "madurai",
      "deepam",
      "deepathoon",
      "murugan",
      "karthigai",
      "tirupparankundram",
    ],
  },
  {
    id: "nidal-hasan",
    needles: ["nidal", "hasan", "fort hood", "firing squad"],
  },
  {
    id: "reko-diq",
    needles: ["reko", "diq", "baloch", "barrick"],
  },
];

export function aliasKeys(text: string): Set<string> {
  const lower = text.toLowerCase();
  const keys = new Set<string>();
  for (const alias of EVENT_ALIASES) {
    if (alias.needles.some((needle) => lower.includes(needle))) {
      keys.add(`a:${alias.id}`);
    }
  }
  return keys;
}

export function keysFromText(...parts: string[]): Set<string> {
  const keys = new Set<string>();
  for (const part of parts) {
    if (!part) continue;
    for (const key of clusterKeys(part, part)) keys.add(key);
    for (const key of aliasKeys(part)) keys.add(key);
  }
  return keys;
}

export function keysSuggestSameEvent(a: Set<string>, b: Set<string>): boolean {
  for (const key of a) {
    if (key.startsWith("a:") && b.has(key)) return true;
  }
  return false;
}

export function coalesceClusters(clusters: LlmCluster[]): LlmCluster[] {
  if (clusters.length < 2) return clusters;
  const prints = clusters.map((cluster) =>
    keysFromText(cluster.title, ...cluster.items.map((item) => item.title)),
  );
  const parent = clusters.map((_, i) => i);
  const find = (i: number): number => {
    while (parent[i] !== i) {
      parent[i] = parent[parent[i]];
      i = parent[i];
    }
    return i;
  };
  for (let i = 0; i < clusters.length; i++) {
    for (let j = i + 1; j < clusters.length; j++) {
      if (keysSuggestSameEvent(prints[i], prints[j])) {
        const ra = find(i);
        const rb = find(j);
        if (ra !== rb) parent[rb] = ra;
      }
    }
  }
  const groups = new Map<number, LlmCluster>();
  clusters.forEach((cluster, i) => {
    const root = find(i);
    const existing = groups.get(root);
    if (!existing) {
      groups.set(root, { title: cluster.title, items: [...cluster.items] });
      return;
    }
    existing.items.push(...cluster.items);
    if (cluster.items.length > existing.items.length) existing.title = cluster.title;
  });
  return [...groups.values()];
}

function humanKey(key: string): string {
  const raw = key.replace(/^[tb]:/, "");
  return raw.replace(/\b\w/g, (c) => c.toUpperCase());
}

function isEnglishLabel(label: string): boolean {
  if (!label.trim()) return false;
  if (/[^\u0000-\u00ff]/.test(label)) return false;
  return label.replace(/[^a-zA-Z]/g, "").length >= 6;
}

const LABEL_SCHEMA: JsonSchema = {
  type: "object",
  properties: { label: { type: "string" } },
  required: ["label"],
};

async function eventLabel(headline: string): Promise<string> {
  const fallback = cleanTitle(headline).slice(0, 80);
  try {
    const out = await ollamaJson<{ label: string }>(
      `Write a 3-6 word English event label for this India news headline.
Use only English letters. Name the specific incident, person, place, or bill.
Never use a category like Politics, National, Sports, or News.
Examples:
Headline: Stalin writes to Centre on TN delimitation → {"label":"Tamil Nadu delimitation"}
Headline: GRAP-3 back as Delhi AQI worsens → {"label":"Delhi GRAP air quality"}
Headline: ${cleanTitle(headline)}
Return JSON.`,
      LABEL_SCHEMA,
      { numPredict: 40, numCtx: 512, timeoutMs: 25_000 },
    );
    const label = String(out.label ?? "").replace(/\s+/g, " ").trim();
    return isEnglishLabel(label) ? label.slice(0, 80) : fallback;
  } catch {
    return fallback;
  }
}

export type Cluster = RssItem[];

export type LlmCluster = {
  title: string;
  items: RssItem[];
};

export type ClusterResult = {
  clusters: LlmCluster[];
  model: string;
  dropped: number;
  ramMb: number;
};

const MAX_LLM_ITEMS = 180;

function overlapOutlets(items: RssItem[]): number[] {
  const keysOf = items.map((item) => clusterKeys(item.title, item.title));
  const keyOutlets = new Map<string, Set<string>>();
  items.forEach((item, i) => {
    for (const key of keysOf[i]) {
      const set = keyOutlets.get(key) ?? new Set<string>();
      set.add(item.outletId);
      keyOutlets.set(key, set);
    }
  });
  return keysOf.map((keys) => {
    let n = 1;
    for (const key of keys) {
      n = Math.max(n, keyOutlets.get(key)?.size ?? 1);
    }
    return n;
  });
}

function capItems(items: RssItem[]): RssItem[] {
  if (items.length <= MAX_LLM_ITEMS) return items;
  const overlap = overlapOutlets(items);
  const ranked = items
    .map((item, i) => ({
      item,
      overlap: overlap[i],
      dated: item.published ? 1 : 0,
    }))
    .sort((a, b) => b.overlap - a.overlap || b.dated - a.dated);

  const out: RssItem[] = [];
  const seen = new Set<RssItem>();
  const take = (minOverlap: number) => {
    const byOutlet = new Map<string, RssItem[]>();
    for (const row of ranked) {
      if (row.overlap < minOverlap || seen.has(row.item)) continue;
      const list = byOutlet.get(row.item.outletId) ?? [];
      list.push(row.item);
      byOutlet.set(row.item.outletId, list);
    }
    const queues = [...byOutlet.values()];
    let i = 0;
    while (out.length < MAX_LLM_ITEMS && queues.some((q) => q.length > 0)) {
      const q = queues[i % queues.length];
      const next = q.shift();
      if (next && !seen.has(next)) {
        seen.add(next);
        out.push(next);
      }
      i += 1;
    }
  };
  take(5);
  take(3);
  take(2);
  take(1);
  return out;
}

export async function clusterWithLlm(rawItems: RssItem[]): Promise<ClusterResult> {
  const items = capItems(rawItems);
  const labels = new Array<string>(items.length);
  for (let i = 0; i < items.length; i++) {
    labels[i] = await eventLabel(items[i].title);
    if ((i + 1) % 20 === 0 || i === items.length - 1) {
      console.info(`[newsdiff] labeled ${i + 1}/${items.length} headlines`);
    }
  }

  const outletCount = (idxs: number[]) =>
    new Set(idxs.map((i) => items[i].outletId)).size;

  const inverted = new Map<string, number[]>();
  items.forEach((item, i) => {
    const keys = new Set([
      ...clusterKeys(labels[i], item.title),
      ...aliasKeys(`${labels[i]} ${item.title}`),
    ]);
    for (const key of keys) {
      const list = inverted.get(key) ?? [];
      list.push(i);
      inverted.set(key, list);
    }
  });

  const candidates = [...inverted.entries()]
    .map(([key, idxs]) => ({ key, idxs: [...new Set(idxs)] }))
    .filter((g) => outletCount(g.idxs) >= 2)
    .sort(
      (a, b) =>
        outletCount(b.idxs) - outletCount(a.idxs) ||
        b.idxs.length - a.idxs.length,
    );

  const used = new Set<number>();
  const clusters: LlmCluster[] = [];
  for (const group of candidates) {
    const available = group.idxs.filter((i) => !used.has(i));
    if (outletCount(available) < 2) continue;
    const uniqueIdx: number[] = [];
    const seenOutlet = new Set<string>();
    for (const i of available) {
      if (seenOutlet.has(items[i].outletId)) continue;
      seenOutlet.add(items[i].outletId);
      uniqueIdx.push(i);
      used.add(i);
    }
    if (uniqueIdx.length < 2) continue;
    clusters.push({
      title:
        clusterTitleFromLabels(uniqueIdx.map((i) => labels[i])) ||
        humanKey(group.key),
      items: uniqueIdx.map((i) => items[i]),
    });
    if (clusters.length >= 20) break;
  }

  const coalesced = coalesceClusters(clusters);
  coalesced.sort((a, b) => {
    const oa = new Set(a.items.map((item) => item.outletId)).size;
    const ob = new Set(b.items.map((item) => item.outletId)).size;
    if (ob !== oa) return ob - oa;
    if (b.items.length !== a.items.length) return b.items.length - a.items.length;
    return a.title.localeCompare(b.title);
  });
  for (const cluster of coalesced) {
    const n = new Set(cluster.items.map((item) => item.outletId)).size;
    console.info(
      `[newsdiff] cluster ${n} outlets${n >= 5 ? " SHOW" : " drop"} | ${cluster.title}`,
    );
  }
  const dropped =
    rawItems.length - coalesced.reduce((n, c) => n + c.items.length, 0);
  const ramMb = await runnerRamMb();
  return {
    clusters: coalesced.slice(0, 10),
    model: clusterModelName(),
    dropped,
    ramMb,
  };
}

function clusterTitleFromLabels(labels: string[]): string {
  const counts = new Map<string, number>();
  for (const label of labels) {
    const key = label.toLowerCase();
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const best = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].length - b[0].length)[0];
  if (best) {
    const original = labels.find((l) => l.toLowerCase() === best[0]);
    if (original) return original;
  }
  return labels[0] ?? "Topic";
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48) || "topic";
}

export function clusterId(title: string, index: number): string {
  return `${slugify(title) || "topic"}-${index + 1}`;
}

export function clusterKicker(title: string): string {
  const toks = [...eventTokens(title)].sort((a, b) => b.length - a.length);
  const top = toks[0];
  if (!top) return "National";
  return top[0].toUpperCase() + top.slice(1);
}
