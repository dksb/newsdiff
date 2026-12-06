import { OUTLET_LIST, OUTLETS, type OutletId } from "../src/data/outlets";
import { istDisplayDate, istStamp, istTodayIso, toIstDateIso } from "../src/lib/ist";
import { articleOffset } from "../src/lib/offset";
import { rankTopic } from "../src/lib/rank";
import type { DayArticle, DayPayload, DayTopic, SkippedOutlet } from "../src/lib/types";
import {
  cleanTitle,
  clusterId,
  clusterKicker,
  clusterWithLlm,
  isForeignStory,
  isJunkTitle,
  type Cluster,
} from "./cluster";
import { factHints, neutralTopicCopy } from "./rewrite";
import { mergePayloads } from "./merge";
import { isChallengePage, parseListing } from "./listing";
import {
  extractOgImage,
  fetchText,
  looksLikeRss,
  parseRss,
  type RssItem,
} from "./rss";
import { readStoredDay } from "./store";
import { MAX_TOPICS, MIN_OUTLETS, selectShownTopics } from "./topics";

function isTodayIst(d: Date | null, todayIso: string): boolean {
  if (!d) return false;
  return toIstDateIso(d) === todayIso;
}

function dedupeKey(item: RssItem): string {
  return `${item.outletId}::${cleanTitle(item.title).toLowerCase().slice(0, 90)}`;
}

function usableItem(item: RssItem, todayIso: string, allowUndated: boolean): boolean {
  if (isJunkTitle(item.title) || isForeignStory(item.title)) return false;
  if (item.published) return isTodayIst(item.published, todayIso);
  return allowUndated;
}

function looksSlugTitle(title: string): boolean {
  const letters = title.replace(/[^A-Za-z]/g, "");
  return letters.length >= 16 && title === title.toLowerCase();
}

function polishTitle(title: string): string {
  const trimmed = title.replace(/\s+/g, " ").trim();
  if (!looksSlugTitle(trimmed)) return trimmed;
  return trimmed.replace(/\b[a-z]/g, (c) => c.toUpperCase());
}

function polishItem(item: RssItem): RssItem {
  return { ...item, title: polishTitle(item.title) };
}

function itemKey(item: RssItem): string {
  return `${item.outletId}::${item.url.split("?")[0]}`;
}

function mergeItem(prev: RssItem | undefined, next: RssItem): RssItem {
  if (!prev) return polishItem(next);
  const a = polishItem(prev);
  const b = polishItem(next);
  const title =
    looksSlugTitle(a.title) && !looksSlugTitle(b.title) ? b.title : a.title;
  return {
    ...a,
    title,
    snippet: a.snippet.length >= 40 ? a.snippet : b.snippet || a.snippet,
    imageUrl: a.imageUrl || b.imageUrl,
    published: a.published || b.published,
  };
}

async function fetchOutlet(
  id: OutletId,
  todayIso: string,
): Promise<{ items: RssItem[]; skip?: SkippedOutlet }> {
  const outlet = OUTLETS[id];
  let lastError = "";

  const htmlDated: RssItem[] = [];
  const htmlUndated: RssItem[] = [];

  for (const url of outlet.pages) {
    try {
      const html = await fetchText(url, 8000);
      if (looksLikeRss(html)) {
        lastError = "listing URL returned RSS";
        continue;
      }
      const parsed = parseListing(html, url, id).filter((item) =>
        usableItem(item, todayIso, true),
      );
      if (isChallengePage(html) && !parsed.length) {
        lastError = "listing was a challenge page";
        continue;
      }
      for (const item of parsed) {
        if (item.published) htmlDated.push(item);
        else htmlUndated.push(item);
      }
    } catch (err) {
      lastError = err instanceof Error ? err.message : "listing fetch failed";
    }
  }

  const byUrl = new Map<string, RssItem>();
  const add = (item: RssItem) => {
    const key = itemKey(item);
    byUrl.set(key, mergeItem(byUrl.get(key), item));
  };
  htmlDated.forEach(add);

  if (htmlDated.length < 6) {
    for (const url of outlet.feeds) {
      try {
        const text = await fetchText(url, 8000);
        if (!looksLikeRss(text)) {
          lastError = "feed was HTML, not RSS";
          continue;
        }
        const parsed = parseRss(text, id).filter((item) =>
          usableItem(item, todayIso, false),
        );
        parsed.forEach(add);
      } catch (err) {
        lastError = err instanceof Error ? err.message : "rss fetch failed";
      }
    }
  }

  if (byUrl.size < 8) {
    htmlUndated.slice(0, 12).forEach(add);
  }

  const seenTitle = new Set<string>();
  const items = [...byUrl.values()].filter((item) => {
    const key = dedupeKey(item);
    if (seenTitle.has(key)) return false;
    seenTitle.add(key);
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

function feedSnippet(item: RssItem): string {
  let snippet = item.snippet.replace(/\s+/g, " ").trim();
  snippet = snippet.replace(/<[^>]*>/g, " ").replace(/<[^>]*$/g, " ");
  snippet = snippet.replace(/&nbsp;/gi, " ").replace(/\s+/g, " ").trim();
  const cut = snippet.search(/[<&]/);
  if (cut >= 0) snippet = snippet.slice(0, cut).trim();
  snippet = cleanTitle(snippet);
  return snippet.slice(0, 280);
}

function toArticle(item: RssItem): DayArticle {
  const headline = cleanTitle(item.title);
  let snippet = feedSnippet(item);
  if (snippet.toLowerCase() === headline.toLowerCase()) snippet = "";
  if (snippet.length < 40) snippet = headline;
  return {
    outletId: item.outletId,
    headline,
    snippet,
    url: item.url,
    articleOffset: articleOffset(headline, feedSnippet(item)),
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
      const html = await fetchText(article.url, 6000);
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
  title: string,
  index: number,
  ogBudget: { left: number },
): Promise<DayTopic> {
  const unique = onePerOutlet(cluster);
  const articles = unique.map(toArticle);
  const sources = unique.flatMap((item) => [
    cleanTitle(item.title),
    feedSnippet(item),
  ]);
  const copy = await neutralTopicCopy({
    eventLabels: [title, ...unique.map((item) => cleanTitle(item.title)).slice(0, 5)],
    hints: unique.flatMap((item) => factHints(`${item.title} ${item.snippet}`)),
    sources,
    fallbackTitle: title,
    outletCount: articles.length,
  });
  const image = await topicImage(articles, ogBudget);
  const dek = `${articles.length} outlet${articles.length === 1 ? "" : "s"} · sample scores, not AI ranked`;
  return {
    id: clusterId(copy.title, index),
    kicker: clusterKicker(copy.title),
    title: copy.title,
    snippet: copy.snippet,
    dek,
    ...image,
    articles,
  };
}

export async function snapshotDay(now = new Date()): Promise<DayPayload> {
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

  const grouped = await clusterWithLlm(allItems);
  const picked = grouped.clusters
    .map((c) => {
      const items = onePerOutlet(c.items);
      return {
        title: c.title,
        items,
        outletCount: items.length,
        articleCount: c.items.length,
      };
    })
    .filter((c) => c.outletCount >= MIN_OUTLETS)
    .sort(
      (a, b) =>
        b.outletCount - a.outletCount ||
        b.articleCount - a.articleCount ||
        a.title.localeCompare(b.title),
    )
    .slice(0, MAX_TOPICS);
  const ogBudget = { left: 8 };
  const topicsRaw: DayTopic[] = [];
  for (const [i, cluster] of picked.entries()) {
    topicsRaw.push(await clusterToTopic(cluster.items, cluster.title, i, ogBudget));
  }
  const ranked = selectShownTopics(
    topicsRaw.map(rankTopic).filter((t) => t.articles.length > 0),
  );

  const used = new Set(ranked.flatMap((t) => t.articles.map((a) => a.outletId)));

  return {
    isoDate,
    displayDate,
    timezone: "IST",
    label: "Today",
    standfirst: `Today’s English India coverage, grouped locally with ${grouped.model}. Topics are ordered by how many outlets cover them, then by article count. Each topic has a dry title and blurb; cards keep that outlet’s own snippet. Sample scores are outlet prior plus a small article offset. Not AI ranked.`,
    fetchedAt: `${istStamp(now)} IST`,
    skippedOutlets,
    topics: ranked,
    articleCount: allItems.length,
    outletCount: used.size,
    clusterModel: grouped.model,
    clusterRamMb: grouped.ramMb,
    droppedCount: grouped.dropped,
    cacheKey: isoDate,
    storedAt: `${istStamp(now)} IST`,
    refreshedAt: `${istStamp(now)} IST`,
  };
}

export async function refreshDay(now = new Date()): Promise<DayPayload> {
  const incoming = await snapshotDay(now);
  const stored = readStoredDay(incoming.isoDate);
  if (!stored) return incoming;
  return mergePayloads(stored, incoming);
}

export async function buildDay(now = new Date()): Promise<DayPayload> {
  return refreshDay(now);
}
