import type { RssItem } from "./rss";
import {
  EMBED_MODEL,
  cosine,
  embedTexts,
  runnerRamMb,
} from "./ollama";
import { majorityHeadline } from "./rewrite";
import { MIN_OUTLETS } from "./topics";

const SOURCE_SUFFIX =
  /\s+[-–—|]\s+(NDTV|The Hindu|Indian Express|Times of India|Hindustan Times|India Today|Scroll\.in|TheWire\.in|The Wire|Republic World|ThePrint|OpIndia|Swarajya|India News|LiveMint|Mint|Deccan Herald|The New Indian Express|Firstpost|News18|Times Now|Outlook|The Tribune|ANI|The Federal|ABP Live|Organiser|The Telegraph|WION|The Quint|News Minute|The News Minute|Newslaundry|Economic Times|Moneycontrol|News9|India TV|Free Press Journal|FPJ|Bar and Bench|LiveLaw|The Ken|BBC News|BBC|Al Jazeera).*$/i;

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
const SPLIT_JOIN = 0.68;
const CENTROID_MERGE = 0.78;
/** Mean pairwise cosine below this → drop the whole topic (Youth Congress-style mix). */
const LOOSE_TOPIC = 0.6;
/** Drop an article if it is farther than this from the cluster medoid. */
const OUTLIER_KEEP = 0.64;
/** After dropping outliers, mean pairwise must still clear this. */
const TIGHT_KEEP = 0.66;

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

function completeLinkClusters(sim: number[][], n: number, join = JOIN): number[][] {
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
      if (s >= join) pairs.push({ i, j, s });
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
    if (minS < join) continue;
    parent[rb] = ra;
    members[ra].push(...members[rb]);
    members[rb] = [];
  }
  return members.filter((group) => group.length >= 2);
}

function fallbackTitle(items: RssItem[]): string {
  return majorityHeadline(items.map((item) => cleanTitle(item.title)));
}

function itemKey(item: RssItem): string {
  return `${item.outletId}::${item.url}`;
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

function memberSim(members: Member[]): number[][] {
  const n = members.length;
  const sim: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    sim[i][i] = 1;
    for (let j = i + 1; j < n; j++) {
      const s = cosine(members[i].vec, members[j].vec);
      sim[i][j] = s;
      sim[j][i] = s;
    }
  }
  return sim;
}

/** Break leftover-glued blobs so only same-event headlines stay together. */
function splitSameEvent(
  clusters: { title: string; members: Member[] }[],
): { title: string; members: Member[] }[] {
  const out: { title: string; members: Member[] }[] = [];
  for (const cluster of clusters) {
    const members = cluster.members;
    if (members.length < 2) continue;
    if (members.length === 2) {
      if (cosine(members[0].vec, members[1].vec) < SPLIT_JOIN) {
        console.info(
          `[newsdiff] drop mixed pair | ${cleanTitle(members[0].item.title).slice(0, 42)} / ${cleanTitle(members[1].item.title).slice(0, 42)}`,
        );
        continue;
      }
      out.push(cluster);
      continue;
    }
    const groups = completeLinkClusters(memberSim(members), members.length, SPLIT_JOIN);
    const kept = new Set(groups.flat());
    const dropped = members.length - kept.size;
    if (groups.length !== 1 || dropped) {
      console.info(
        `[newsdiff] split ${members.length} → ${groups.map((g) => g.length).join("+") || "0"} (dropped ${dropped} off-topic) | ${cluster.title.slice(0, 48)}`,
      );
    }
    for (const group of groups) {
      const picked = group.map((i) => members[i]);
      out.push({
        title: fallbackTitle(picked.map((member) => member.item)),
        members: picked,
      });
    }
  }
  return out;
}

function meanPairwise(members: Member[]): number {
  if (members.length < 2) return 0;
  let sum = 0;
  let n = 0;
  for (let i = 0; i < members.length; i++) {
    for (let j = i + 1; j < members.length; j++) {
      sum += cosine(members[i].vec, members[j].vec);
      n += 1;
    }
  }
  return n ? sum / n : 0;
}

function medoidOf(members: Member[]): Member {
  let best = members[0];
  let bestMean = -1;
  for (const candidate of members) {
    let sum = 0;
    for (const other of members) {
      if (other === candidate) continue;
      sum += cosine(candidate.vec, other.vec);
    }
    const mean = sum / Math.max(1, members.length - 1);
    if (mean > bestMean) {
      bestMean = mean;
      best = candidate;
    }
  }
  return best;
}

function tightnessScore(members: Member[]): number {
  return Math.round(meanPairwise(members) * 100);
}

function outletCount(members: Member[]): number {
  return new Set(members.map((member) => member.item.outletId)).size;
}

/**
 * Tightness = 100 × mean pairwise cosine.
 * Loose blobs (score < 60) are dropped whole. Otherwise drop medoid-outliers.
 * Do not loosen TIGHT_KEEP. After outliers, keep the remnant if ≥ MIN_OUTLETS
 * outlets and it still clears tightness; otherwise drop.
 */
function tightenByScore(
  cluster: { title: string; members: Member[] },
): { title: string; members: Member[] } | null {
  let members = [...cluster.members];
  if (outletCount(members) < MIN_OUTLETS) return null;
  const initial = tightnessScore(members);
  if (meanPairwise(members) < LOOSE_TOPIC) {
    console.info(
      `[newsdiff] tightness ${initial} drop topic | ${cluster.title.slice(0, 56)}`,
    );
    return null;
  }
  let dropped = 0;
  while (members.length > MIN_OUTLETS) {
    const core = medoidOf(members);
    const scored = members
      .map((member) => ({ member, s: cosine(member.vec, core.vec) }))
      .sort((a, b) => a.s - b.s);
    const mean = scored.reduce((sum, row) => sum + row.s, 0) / scored.length;
    const worst = scored[0];
    if (meanPairwise(members) >= TIGHT_KEEP && worst.s >= OUTLIER_KEEP) break;
    if (worst.s >= OUTLIER_KEEP && mean >= TIGHT_KEEP) break;
    members = scored.slice(1).map((row) => row.member);
    dropped += 1;
  }
  const tight = meanPairwise(members);
  const score = tightnessScore(members);
  const nOut = outletCount(members);
  if (nOut < MIN_OUTLETS || tight < TIGHT_KEEP) {
    console.info(
      `[newsdiff] tightness ${score} remnant ${nOut} outlets, drop topic | ${cluster.title.slice(0, 56)}`,
    );
    return null;
  }
  if (dropped) {
    console.info(
      `[newsdiff] tightness ${initial}→${score}, drop ${dropped} outlier${dropped === 1 ? "" : "s"}, keep remnant ${nOut} | ${cluster.title.slice(0, 48)}`,
    );
  }
  return {
    title: fallbackTitle(members.map((member) => member.item)),
    members,
  };
}

/** Leftovers may start a topic when ≥ MIN_OUTLETS outlets share distinctive tokens. */
function startTopicsFromSharedTokens(
  pending: Member[],
): { title: string; members: Member[] }[] {
  if (pending.length < MIN_OUTLETS) return [];
  const keysOf = pending.map((member) => seedKeysOf(member.item.title));
  const keyIdx = new Map<string, number[]>();
  keysOf.forEach((keys, i) => {
    for (const key of keys) {
      const list = keyIdx.get(key) ?? [];
      list.push(i);
      keyIdx.set(key, list);
    }
  });
  const candidates = [...keyIdx.entries()]
    .map(([key, idxs]) => ({
      key,
      idxs,
      outlets: new Set(idxs.map((i) => pending[i].item.outletId)).size,
    }))
    .filter((row) => row.outlets >= MIN_OUTLETS)
    .sort(
      (a, b) =>
        b.outlets - a.outlets ||
        Number(b.key.startsWith("b:")) - Number(a.key.startsWith("b:")) ||
        b.idxs.length - a.idxs.length,
    );

  const used = new Set<number>();
  const started: { title: string; members: Member[] }[] = [];
  for (const candidate of candidates) {
    const picked: Member[] = [];
    const seenOutlet = new Set<string>();
    for (const i of candidate.idxs) {
      if (used.has(i)) continue;
      const id = pending[i].item.outletId;
      if (seenOutlet.has(id)) continue;
      seenOutlet.add(id);
      picked.push(pending[i]);
    }
    if (picked.length < MIN_OUTLETS) continue;
    const center = centroid(picked.map((member) => member.vec));
    const unique = uniqueClosest(picked, center);
    if (unique.length < MIN_OUTLETS) continue;
    const split = splitSameEvent([
      {
        title: fallbackTitle(unique.map((member) => member.item)),
        members: unique,
      },
    ]);
    for (const group of split) {
      const tight = tightenByScore(group);
      if (!tight || outletCount(tight.members) < MIN_OUTLETS) continue;
      for (const member of tight.members) {
        const idx = pending.findIndex(
          (row) => itemKey(row.item) === itemKey(member.item),
        );
        if (idx >= 0) used.add(idx);
      }
      console.info(
        `[newsdiff] leftover-start ${outletCount(tight.members)} outlets «${candidate.key}» | ${tight.title.slice(0, 56)}`,
      );
      started.push(tight);
    }
  }
  return started;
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
    working.forEach((cluster, index) => {
      if (!cluster.members.length) return;
      let minS = 1;
      for (const member of cluster.members) {
        const s = cosine(row.vec, member.vec);
        if (s < minS) minS = s;
      }
      if (minS >= bestS) {
        bestS = minS;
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
    `[newsdiff] seed policy: overlap-first ${MAX_EMBED_ITEMS} (shared distinctive tokens across outlets before one-offs); leftover-join cosine ≥${LEFTOVER_KEEP}; leftover-start if ≥${MIN_OUTLETS} outlets share distinctive tokens; remnant-keep ≥${MIN_OUTLETS} after tightness outliers`,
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
  let leftoverVecs: number[][] = [];
  if (leftover.length) {
    console.info(`[newsdiff] embedding ${leftover.length} leftover headlines`);
    leftoverVecs = await embedTexts(leftover.map((item) => cleanTitle(item.title)));
    if (working.length) {
      const attached = assignLeftovers(
        working,
        leftover.map((item, i) => ({ item, vec: leftoverVecs[i] })),
        LEFTOVER_KEEP,
      );
      console.info(`[newsdiff] leftover-join ${attached} beyond-seed headlines (≥${LEFTOVER_KEEP})`);
    }
  }

  const claimed = new Set(
    working.flatMap((cluster) =>
      cluster.members.map((member) => itemKey(member.item)),
    ),
  );
  const leftoverPool: Member[] = [];
  items.forEach((item, i) => {
    if (!claimed.has(itemKey(item))) leftoverPool.push({ item, vec: vecs[i] });
  });
  leftover.forEach((item, i) => {
    if (!claimed.has(itemKey(item))) leftoverPool.push({ item, vec: leftoverVecs[i] });
  });
  const started = startTopicsFromSharedTokens(leftoverPool);
  if (started.length) {
    console.info(
      `[newsdiff] leftover-start ${started.length} topic${started.length === 1 ? "" : "s"} from unused headlines (≥${MIN_OUTLETS} outlets)`,
    );
    working.push(...started);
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

  const coalesced = splitSameEvent(
    [...merged.values()].map((cluster) => {
      const center = centroid(cluster.members.map((member) => member.vec));
      return {
        title: cluster.title,
        members: uniqueClosest(cluster.members, center),
      };
    }),
  )
    .map((cluster) => tightenByScore(cluster))
    .filter((cluster): cluster is { title: string; members: Member[] } => Boolean(cluster))
    .map((cluster) => ({
      title: fallbackTitle(cluster.members.map((member) => member.item)),
      items: cluster.members.map((member) => member.item),
      tightness: tightnessScore(cluster.members),
    }));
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
    cluster.title = majorityHeadline(
      cluster.items.map((item) => cleanTitle(item.title)),
    );
    console.info(
      `[newsdiff] cluster ${nOut} outlets tightness ${cluster.tightness} ${nOut >= MIN_OUTLETS ? "SHOW" : "drop"} | ${cluster.title}`,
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
