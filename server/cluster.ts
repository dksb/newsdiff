import type { RssItem } from "./rss";
import {
  EMBED_MODEL,
  cosine,
  embedTexts,
  ollamaJson,
  runnerRamMb,
  type JsonSchema,
} from "./ollama";

const SOURCE_SUFFIX =
  /\s+[-–—|]\s+(NDTV|The Hindu|Indian Express|Times of India|Hindustan Times|India Today|Scroll\.in|TheWire\.in|The Wire|Republic World|ThePrint|OpIndia|Swarajya|India News|LiveMint|Mint|Deccan Herald|The New Indian Express|Firstpost|News18|Times Now|Outlook|The Tribune|ANI|The Federal|ABP Live|Organiser|The Telegraph).*$/i;

const JUNK_TITLE =
  /horoscope|archives\b|sitemap|\.xml\b|live updates|flipkart|discount on|galaxy s2|airpods|oneplus nord/i;

const FOREIGN =
  /\b(nidal|hasan|fort hood|pentagon|white house|hormuz|man united|premier league|jensen huang|f-16|mangione|unitedhealthcare|openai|anthropic)\b/i;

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

const MAX_EMBED_ITEMS = 480;
const MAX_LEFTOVER_EMBED = 520;
const JOIN = 0.56;
const KEEP = 0.54;
const LEFTOVER_KEEP = 0.7;
const CENTROID_MERGE = 0.78;

const STOP = new Set(
  `the a an and or of to in on for with from by as at is are was were be been being this that these those it its their his her they them you we our not no yes after over amid against between into than then also says said say before under out up down off just more most other onto upon across during without within about around such while where when who whom which what why how india indian govt government news live updates latest today sunday monday tuesday wednesday thursday friday saturday december january february march april`.split(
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

function seedTokens(title: string): string[] {
  return cleanTitle(title)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !STOP.has(w) && !WEAK.has(w) && !BROAD.has(w));
}

/** Distinctive keys for seed ranking only — never used to glue clusters. */
function seedKeysOf(title: string): Set<string> {
  const toks = seedTokens(title);
  const keys = new Set<string>();
  for (const token of toks) {
    if (token.length >= 8) keys.add(`t:${token}`);
  }
  for (let i = 0; i < toks.length - 1; i++) {
    keys.add(`b:${toks[i]} ${toks[i + 1]}`);
  }
  return keys;
}

function overlapOutlets(items: RssItem[]): number[] {
  const keysOf = items.map((item) => seedKeysOf(item.title));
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

function pickOverlapFirst(items: RssItem[], limit: number, label: string): RssItem[] {
  if (items.length <= limit) return items;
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
  const counts = { ge5: 0, ge3: 0, ge2: 0, one: 0 };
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
    while (out.length < limit && queues.some((q) => q.length > 0)) {
      const next = queues[i % queues.length].shift();
      if (next && !seen.has(next)) {
        seen.add(next);
        out.push(next);
        const n = overlap[items.indexOf(next)];
        if (n >= 5) counts.ge5 += 1;
        else if (n >= 3) counts.ge3 += 1;
        else if (n >= 2) counts.ge2 += 1;
        else counts.one += 1;
      }
      i += 1;
    }
  };
  take(5);
  take(3);
  take(2);
  take(1);
  console.info(
    `[newsdiff] ${label} overlap-first ${out.length} of ${items.length} (≥5 outlets ${counts.ge5}, ≥3 ${counts.ge3}, ≥2 ${counts.ge2}, one-offs ${counts.one})`,
  );
  return out;
}

function capItems(items: RssItem[]): RssItem[] {
  return pickOverlapFirst(items, MAX_EMBED_ITEMS, "seed");
}

function centroid(vecs: number[][]): number[] {
  const dim = vecs[0]?.length ?? 0;
  const out = new Array(dim).fill(0);
  for (const vec of vecs) {
    for (let i = 0; i < dim; i++) out[i] += vec[i];
  }
  const n = vecs.length || 1;
  let norm = 0;
  for (let i = 0; i < dim; i++) {
    out[i] /= n;
    norm += out[i] * out[i];
  }
  const den = Math.sqrt(norm) || 1;
  return out.map((x) => x / den);
}

function completeLinkClusters(sim: number[][], n: number): number[][] {
  const parent = Array.from({ length: n }, (_, i) => i);
  const members: number[][] = Array.from({ length: n }, (_, i) => [i]);
  const find = (i: number): number => {
    while (parent[i] !== i) {
      parent[i] = parent[parent[i]];
      i = parent[i];
    }
    return i;
  };
  const pairs: { i: number; j: number; s: number }[] = [];
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const s = sim[i][j];
      if (s >= JOIN) pairs.push({ i, j, s });
    }
  }
  pairs.sort((a, b) => b.s - a.s);
  for (const pair of pairs) {
    const ra = find(pair.i);
    const rb = find(pair.j);
    if (ra === rb) continue;
    let minS = 1;
    for (const a of members[ra]) {
      for (const b of members[rb]) {
        const s = sim[a][b];
        if (s < minS) minS = s;
      }
    }
    if (minS < JOIN) continue;
    parent[rb] = ra;
    members[ra].push(...members[rb]);
    members[rb] = [];
  }
  return members.filter((group) => group.length >= 2);
}

function clipHeadlinePhrase(raw: string, fallback: string): string {
  let title = raw.replace(/\s+/g, " ").trim();
  title = title.replace(/^["“]|["”]$/g, "");
  let words = title.split(" ").filter(Boolean);
  if (words.length > 14 && /[:–—]/.test(title)) {
    title = title.split(/[:–—]/)[0].trim();
    words = title.split(" ").filter(Boolean);
  }
  if (words.length > 14) words = words.slice(0, 14);
  if (words.length < 5) {
    const fb = fallback.replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
    return (fb.length > 14 ? fb.slice(0, 14) : fb).join(" ").slice(0, 110);
  }
  return words.join(" ").slice(0, 110);
}

function fallbackTitle(items: RssItem[]): string {
  const titles = items
    .map((item) => cleanTitle(item.title))
    .filter(Boolean)
    .sort((a, b) => a.length - b.length);
  const mid = titles[Math.floor(titles.length / 2)] ?? items[0]?.title ?? "Topic";
  return clipHeadlinePhrase(mid, mid);
}

function itemKey(item: RssItem): string {
  return `${item.outletId}::${item.url}`;
}

const TITLE_SCHEMA: JsonSchema = {
  type: "object",
  properties: { title: { type: "string" } },
  required: ["title"],
};

async function specificTitle(headlines: string[], fallback: string): Promise<string> {
  const notes = headlines.slice(0, 6).map((h, i) => `${i + 1}. ${h}`).join("\n");
  try {
    const out = await ollamaJson<{ title: string }>(
      `Write one specific English news headline (8 to 14 words) for this event.
Name the people, place, bill, or incident. It must read like a headline, not a category.
Never output a short tag such as Opposition, National, India, Sports, Politics, or Delimitation.
Example: Opposition criticises short winter session
Headlines:
${notes}
Return JSON {"title":"..."}`,
      TITLE_SCHEMA,
      { numPredict: 48, numCtx: 1024, timeoutMs: 25_000 },
    );
    const title = clipHeadlinePhrase(String(out.title ?? ""), fallback);
    if (/^(india|national|opposition|politics|sports|world)\b/i.test(title)) {
      return fallback;
    }
    return title;
  } catch {
    return fallback;
  }
}

type Member = { item: RssItem; vec: number[] };

function uniqueClosest(members: Member[], center: number[]): Member[] {
  const best = new Map<string, { member: Member; s: number }>();
  for (const member of members) {
    const s = cosine(member.vec, center);
    if (s < KEEP) continue;
    const prev = best.get(member.item.outletId);
    if (!prev || s > prev.s) best.set(member.item.outletId, { member, s });
  }
  return [...best.values()].map((row) => row.member);
}

function assignLeftovers(
  working: { title: string; members: Member[] }[],
  pending: Member[],
  minCosine: number,
): number {
  if (!working.length || !pending.length) return 0;
  const centers = working.map((cluster) =>
    centroid(cluster.members.map((member) => member.vec)),
  );
  const buckets: Member[][] = working.map((cluster) => [...cluster.members]);
  let attached = 0;
  for (const row of pending) {
    let best = -1;
    let bestS = minCosine;
    centers.forEach((center, index) => {
      const s = cosine(row.vec, center);
      if (s >= bestS) {
        bestS = s;
        best = index;
      }
    });
    if (best >= 0) {
      buckets[best].push(row);
      attached += 1;
    }
  }
  working.forEach((cluster, i) => {
    const unique = uniqueClosest(buckets[i], centers[i]);
    if (unique.length >= 2) {
      cluster.members = unique;
      cluster.title = fallbackTitle(unique.map((member) => member.item));
    }
  });
  return attached;
}

export async function clusterWithLlm(rawItems: RssItem[]): Promise<ClusterResult> {
  console.info(
    `[newsdiff] seed policy: overlap-first ${MAX_EMBED_ITEMS} (shared distinctive tokens across outlets before one-offs); leftover-join cosine ≥${LEFTOVER_KEEP}`,
  );
  const items = capItems(rawItems);
  const headlines = items.map((item) => cleanTitle(item.title));
  console.info(`[newsdiff] embedding ${headlines.length} headlines with ${EMBED_MODEL}`);
  const vecs = await embedTexts(headlines);
  const n = items.length;
  const sim: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    sim[i][i] = 1;
    for (let j = i + 1; j < n; j++) {
      const s = cosine(vecs[i], vecs[j]);
      sim[i][j] = s;
      sim[j][i] = s;
    }
  }

  const groups = completeLinkClusters(sim, n);
  const working: { title: string; members: Member[] }[] = [];
  const used = new Set<number>();

  for (const group of groups) {
    const center = centroid(group.map((i) => vecs[i]));
    const members = uniqueClosest(
      group.map((i) => ({ item: items[i], vec: vecs[i] })),
      center,
    );
    if (members.length < 2) continue;
    members.forEach((member) => {
      const idx = items.findIndex((row) => itemKey(row) === itemKey(member.item));
      if (idx >= 0) used.add(idx);
    });
    working.push({
      title: fallbackTitle(members.map((member) => member.item)),
      members,
    });
  }

  const unusedSeed = assignLeftovers(
    working,
    items
      .map((item, i) => ({ item, vec: vecs[i], i }))
      .filter((row) => !used.has(row.i))
      .map(({ item, vec }) => ({ item, vec })),
    LEFTOVER_KEEP,
  );
  if (unusedSeed) {
    console.info(`[newsdiff] leftover-join ${unusedSeed} unused seed headlines (≥${LEFTOVER_KEEP})`);
  }

  const seedKeys = new Set(items.map(itemKey));
  const rest: RssItem[] = [];
  for (const item of rawItems) {
    const key = itemKey(item);
    if (seedKeys.has(key)) continue;
    seedKeys.add(key);
    rest.push(item);
  }
  const leftover = pickOverlapFirst(rest, MAX_LEFTOVER_EMBED, "leftover");
  if (leftover.length && working.length) {
    console.info(`[newsdiff] embedding ${leftover.length} leftover headlines`);
    const leftoverVecs = await embedTexts(leftover.map((item) => cleanTitle(item.title)));
    const attached = assignLeftovers(
      working,
      leftover.map((item, i) => ({ item, vec: leftoverVecs[i] })),
      LEFTOVER_KEEP,
    );
    console.info(`[newsdiff] leftover-join ${attached} beyond-seed headlines (≥${LEFTOVER_KEEP})`);
  }

  const centers = working.map((cluster) =>
    centroid(cluster.members.map((member) => member.vec)),
  );
  const parent = working.map((_, i) => i);
  const find = (i: number): number => {
    while (parent[i] !== i) {
      parent[i] = parent[parent[i]];
      i = parent[i];
    }
    return i;
  };
  for (let i = 0; i < working.length; i++) {
    for (let j = i + 1; j < working.length; j++) {
      if (cosine(centers[i], centers[j]) < CENTROID_MERGE) continue;
      const ra = find(i);
      const rb = find(j);
      if (ra !== rb) parent[rb] = ra;
    }
  }
  const merged = new Map<number, { title: string; members: Member[] }>();
  working.forEach((cluster, i) => {
    const root = find(i);
    const existing = merged.get(root);
    if (!existing) {
      merged.set(root, { title: cluster.title, members: [...cluster.members] });
      return;
    }
    existing.members.push(...cluster.members);
    if (cluster.members.length > existing.members.length) existing.title = cluster.title;
  });

  const coalesced = [...merged.values()].map((cluster) => {
    const center = centroid(cluster.members.map((member) => member.vec));
    const members = uniqueClosest(cluster.members, center);
    return {
      title: fallbackTitle(members.map((member) => member.item)),
      items: members.map((member) => member.item),
    };
  });
  coalesced.sort((a, b) => {
    const oa = new Set(a.items.map((item) => item.outletId)).size;
    const ob = new Set(b.items.map((item) => item.outletId)).size;
    if (ob !== oa) return ob - oa;
    if (b.items.length !== a.items.length) return b.items.length - a.items.length;
    return a.title.localeCompare(b.title);
  });

  const titled: LlmCluster[] = [];
  for (const cluster of coalesced.slice(0, 12)) {
    const nOut = new Set(cluster.items.map((item) => item.outletId)).size;
    const title = await specificTitle(
      cluster.items.map((item) => cleanTitle(item.title)),
      cluster.title,
    );
    cluster.title = title;
    console.info(
      `[newsdiff] cluster ${nOut} outlets${nOut >= 5 ? " SHOW" : " drop"} | ${title}`,
    );
    titled.push(cluster);
  }

  const dropped =
    rawItems.length - titled.reduce((sum, cluster) => sum + cluster.items.length, 0);
  const ramMb = await runnerRamMb();
  return {
    clusters: titled,
    model: EMBED_MODEL,
    dropped,
    ramMb,
  };
}

function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 48) || "topic"
  );
}

export function clusterId(title: string, index: number): string {
  return `${slugify(title) || "topic"}-${index + 1}`;
}

export function clusterKicker(title: string): string {
  const words = title.replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
  if (words.length <= 8) return title.replace(/\s+/g, " ").trim();
  return words.slice(0, 8).join(" ");
}
