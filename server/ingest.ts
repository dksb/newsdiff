import { OUTLET_LIST, OUTLETS, type OutletId } from "../src/data/outlets";
import { istDisplayDate, istStamp, istTodayIso, toIstDateIso } from "../src/lib/ist";
import { articleOffset } from "../src/lib/offset";
import { rankTopic } from "../src/lib/rank";
import type { DayArticle, DayPayload, DayTopic, SkippedOutlet } from "../src/lib/types";
import {
  cleanTitle,
  clusterId,
  clusterItems,
  clusterKicker,
  clusterTitle,
  isForeignStory,
  isJunkTitle,
  type Cluster,
} from "./cluster";
import {
  extractOgImage,
  fetchText,
  looksLikeRss,
  parseRss,
  type RssItem,
} from "./rss";

const MAX_TOPICS = 10;

function isTodayIst(d: Date | null, todayIso: string): boolean {
  if (!d) return false;
  return toIstDateIso(d) === todayIso;
}

function dedupeKey(item: RssItem): string {
  return `${item.outletId}::${cleanTitle(item.title).toLowerCase().slice(0, 90)}`;
}

async function fetchOutlet(
  id: OutletId,
  todayIso: string,
): Promise<{ items: RssItem[]; skip?: SkippedOutlet }> {
  const outlet = OUTLETS[id];
  const collected: RssItem[] = [];
  let lastError = "";

  for (const url of outlet.feeds) {
    try {
      const text = await fetchText(url);
      if (!looksLikeRss(text)) {
        lastError = "feed was HTML, not RSS";
        continue;
      }
      const parsed = parseRss(text, id).filter(
        (item) =>
          isTodayIst(item.published, todayIso) &&
          !isJunkTitle(item.title) &&
          !isForeignStory(item.title),
      );
      collected.push(...parsed);
    } catch (err) {
      lastError = err instanceof Error ? err.message : "fetch failed";
    }
  }

  const seen = new Set<string>();
  const items = collected.filter((item) => {
    const key = dedupeKey(item);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  if (!items.length) {
    return {
      items: [],
      skip: {
        id,
        name: outlet.name,
        reason: lastError || "no usable items dated today IST",
      },
    };
  }
  return { items };
}

function onePerOutlet(cluster: Cluster): RssItem[] {
  const byOutlet = new Map<OutletId, RssItem>();
  for (const item of cluster) {
    const existing = byOutlet.get(item.outletId);
    if (!existing || item.title.length > existing.title.length) {
      byOutlet.set(item.outletId, item);
    }
  }
  return [...byOutlet.values()];
}

function toArticle(item: RssItem): DayArticle {
  const headline = cleanTitle(item.title);
  let snippet = item.snippet.replace(/\s+/g, " ").trim();
  snippet = snippet.replace(/<[^>]*>/g, " ").replace(/<[^>]*$/g, " ");
  snippet = snippet.replace(/&nbsp;/gi, " ").replace(/\s+/g, " ").trim();
  const cut = snippet.search(/[<&]/);
  if (cut >= 0) snippet = snippet.slice(0, cut).trim();
  if (snippet.toLowerCase() === headline.toLowerCase()) snippet = "";
  snippet = snippet.slice(0, 280);
  return {
    outletId: item.outletId,
    headline,
    snippet,
    url: item.url,
    articleOffset: articleOffset(headline, snippet),
    publishedAt: item.published?.toISOString(),
    imageUrl: item.imageUrl,
  };
}

async function topicImage(
  articles: DayArticle[],
  ogBudget: { left: number },
): Promise<{ imageUrl?: string; imageCredit?: string }> {
  const withImg = articles.find((a) => a.imageUrl);
  if (withImg?.imageUrl) {
    return {
      imageUrl: withImg.imageUrl,
      imageCredit: OUTLETS[withImg.outletId].name,
    };
  }
  for (const article of articles.slice(0, 2)) {
    if (ogBudget.left <= 0) break;
    if (!article.url.startsWith("https://")) continue;
    if (/news\.google\.com/i.test(article.url)) continue;
    ogBudget.left -= 1;
    try {
      const html = await fetchText(article.url, 7000);
      const og = extractOgImage(html);
      if (og) {
        return { imageUrl: og, imageCredit: OUTLETS[article.outletId].name };
      }
    } catch {
      /* skip */
    }
  }
  return {};
}

async function clusterToTopic(
  cluster: Cluster,
  index: number,
  ogBudget: { left: number },
): Promise<DayTopic> {
  const unique = onePerOutlet(cluster);
  const title = clusterTitle(unique);
  const articles = unique.map(toArticle);
  const image = await topicImage(articles, ogBudget);
  const dek = `${articles.length} outlet${articles.length === 1 ? "" : "s"} · sample scores, not AI ranked`;
  return {
    id: clusterId(title, index),
    kicker: clusterKicker(unique),
    title,
    dek,
    ...image,
    articles: articles.map((article) => ({
      outletId: article.outletId,
      headline: article.headline,
      snippet: article.snippet,
      url: article.url,
      articleOffset: article.articleOffset,
      publishedAt: article.publishedAt,
    })),
  };
}

export async function buildDay(now = new Date()): Promise<DayPayload> {
  const isoDate = istTodayIso(now);
  const displayDate = istDisplayDate(now);
  const skippedOutlets: SkippedOutlet[] = [];
  const allItems: RssItem[] = [];

  const results = await Promise.all(
    OUTLET_LIST.map((outlet) => fetchOutlet(outlet.id, isoDate)),
  );
  for (const result of results) {
    if (result.skip) skippedOutlets.push(result.skip);
    allItems.push(...result.items);
  }

  const clusters = clusterItems(allItems)
    .map(onePerOutlet)
    .filter((c) => c.length > 0)
    .sort(
      (a, b) =>
        b.length - a.length ||
        b[0].title.localeCompare(a[0].title),
    );

  const multi = clusters.filter((c) => c.length >= 2);
  const singles = clusters.filter((c) => c.length === 1);
  const picked = [...multi, ...singles].slice(0, MAX_TOPICS);
  const ogBudget = { left: 8 };
  const topicsRaw: DayTopic[] = [];
  for (const [i, cluster] of picked.entries()) {
    topicsRaw.push(await clusterToTopic(cluster, i, ogBudget));
  }
  const ranked = topicsRaw
    .map(rankTopic)
    .filter((t) => t.articles.length > 0);

  const used = new Set(ranked.flatMap((t) => t.articles.map((a) => a.outletId)));

  return {
    isoDate,
    displayDate,
    timezone: "IST",
    label: "Today",
    standfirst: `Today’s English India coverage, clustered by headline overlap and laid out from left leaning to right leaning. Cards use sample scores — outlet prior plus a small article offset. Not AI ranked.`,
    fetchedAt: `${istStamp(now)} IST`,
    skippedOutlets,
    topics: ranked,
    articleCount: allItems.length,
    outletCount: used.size,
  };
}
