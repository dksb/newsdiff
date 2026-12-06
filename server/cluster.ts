import type { RssItem } from "./rss";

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
  /\s+[-–—|]\s+(NDTV|The Hindu|Indian Express|Times of India|Hindustan Times|India Today|Scroll\.in|TheWire\.in|The Wire|Republic World|ThePrint|OpIndia|Swarajya|India News).*$/i;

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
]);

export function cleanTitle(title: string): string {
  return title.replace(SOURCE_SUFFIX, "").replace(/\s+\|\s+.*$/, "").trim();
}

export function isJunkTitle(title: string): boolean {
  const t = cleanTitle(title);
  if (t.length < 22) return true;
  if (JUNK_TITLE.test(t)) return true;
  if (/\bsitemap\b/i.test(t)) return true;
  if (/[\u0900-\u097F]/.test(t)) return true;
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

export function strongTokens(title: string): Set<string> {
  return new Set(words(title).filter((w) => w.length >= 5 && !WEAK.has(w)));
}

export function bigrams(title: string): Set<string> {
  const w = words(title).filter((x) => !WEAK.has(x));
  const out = new Set<string>();
  for (let i = 0; i < w.length - 1; i++) out.add(`${w[i]} ${w[i + 1]}`);
  return out;
}

function jaccard(a: Set<string>, b: Set<string>): number {
  if (!a.size || !b.size) return 0;
  let inter = 0;
  for (const x of a) if (b.has(x)) inter += 1;
  return inter / (a.size + b.size - inter);
}

export function sameStory(a: RssItem, b: RssItem): boolean {
  const ta = strongTokens(a.title);
  const tb = strongTokens(b.title);
  const ba = bigrams(a.title);
  const bb = bigrams(b.title);
  let sharedBi = 0;
  for (const x of ba) if (bb.has(x)) sharedBi += 1;
  if (sharedBi >= 1) return true;
  const shared: string[] = [];
  for (const x of ta) if (tb.has(x)) shared.push(x);
  if (shared.some((w) => w.length >= 8 && !BROAD.has(w))) return true;
  if (
    shared.length >= 2 &&
    shared.some((w) => w.length >= 6 && !BROAD.has(w))
  ) {
    return true;
  }
  if (shared.length >= 1 && jaccard(ta, tb) >= 0.32) return true;
  return false;
}

export type Cluster = RssItem[];

export function clusterItems(items: RssItem[]): Cluster[] {
  const parent = items.map((_, i) => i);
  const find = (i: number): number => {
    while (parent[i] !== i) {
      parent[i] = parent[parent[i]];
      i = parent[i];
    }
    return i;
  };
  const unite = (a: number, b: number) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent[rb] = ra;
  };

  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      if (sameStory(items[i], items[j])) unite(i, j);
    }
  }

  const groups = new Map<number, RssItem[]>();
  items.forEach((item, i) => {
    const r = find(i);
    const list = groups.get(r) ?? [];
    list.push(item);
    groups.set(r, list);
  });
  return [...groups.values()];
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48) || "topic";
}

export function clusterTitle(cluster: Cluster): string {
  const counts = new Map<string, number>();
  for (const item of cluster) {
    for (const tok of strongTokens(item.title)) {
      counts.set(tok, (counts.get(tok) ?? 0) + 1);
    }
  }
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  const scored = cluster
    .map((item) => {
      const t = cleanTitle(item.title);
      const hit = top && t.toLowerCase().includes(top) ? 1 : 0;
      return { t, hit, len: t.length };
    })
    .sort((a, b) => b.hit - a.hit || Math.abs(a.len - 78) - Math.abs(b.len - 78));
  return scored[0]?.t ?? cleanTitle(cluster[0].title);
}

export function clusterId(title: string, index: number): string {
  return `${slugify(title) || "topic"}-${index + 1}`;
}

export function clusterKicker(cluster: Cluster): string {
  const counts = new Map<string, number>();
  for (const item of cluster) {
    for (const tok of strongTokens(item.title)) {
      counts.set(tok, (counts.get(tok) ?? 0) + 1);
    }
  }
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  if (!top) return "National";
  return top[0].toUpperCase() + top.slice(1);
}
