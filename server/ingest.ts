import { OUTLET_LIST, OUTLETS, type OutletId } from "../src/data/outlets";
import { istDisplayDate, istStamp, istTodayIso, toIstDateIso } from "../src/lib/ist";
import { articleOffset } from "../src/lib/offset";
import { rankTopic } from "../src/lib/rank";
import type {
  DayArticle,
  DayPayload,
  DayTopic,
  RankedTopic,
  SkippedOutlet,
} from "../src/lib/types";
import {
  cleanTitle,
  clusterId,
  clusterKicker,
  clusterWithLlm,
  isJunkTitle,
  type Cluster,
} from "./cluster";
import { majorityHeadline, neutralTopicCopy, summaryFromHeadlines } from "./rewrite";
import { fillArticleLeads, hasUsableSnippet, listingLead } from "./lead";
import { mergePayloads } from "./merge";
import { isChallengePage, parseListing } from "./listing";
import {
  fetchText,
  isBlockedError,
  isGoogleNewsUrl,
  looksLikeRss,
  parseRss,
  type RssItem,
} from "./rss";
import { readStoredDay, writeStoredDay } from "./store";
import { isUsablePhoto, pickTopicPhoto } from "./photo";
import { MAX_TOPICS, MIN_OUTLETS, selectShownTopics } from "./topics";

function isTodayIst(d: Date | null, todayIso: string): boolean {
  if (!d) return false;
  return toIstDateIso(d) === todayIso;
}

function dedupeKey(item: RssItem): string {
  return `${item.outletId}::${cleanTitle(item.title).toLowerCase().slice(0, 90)}`;
}

function usableItem(item: RssItem, todayIso: string, allowUndated: boolean): boolean {
  if (isJunkTitle(item.title, item.url)) return false;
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

function preferPublisher(a: RssItem, b: RssItem): string {
  if (isGoogleNewsUrl(a.url) && !isGoogleNewsUrl(b.url)) return b.url;
  if (!isGoogleNewsUrl(a.url) && isGoogleNewsUrl(b.url)) return a.url;
  return a.url;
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
    url: preferPublisher(a, b),
    snippet: a.snippet.length >= 40 ? a.snippet : b.snippet || a.snippet,
    imageUrl: isUsablePhoto(a.imageUrl)
      ? a.imageUrl
      : isUsablePhoto(b.imageUrl)
        ? b.imageUrl
        : undefined,
    published: a.published || b.published,
  };
}

function itemRank(item: RssItem): [number, number, number] {
  return [
    isGoogleNewsUrl(item.url) ? 0 : 1,
    item.snippet.trim().length >= 40 ? 1 : 0,
    item.title.length,
  ];
}

function betterItem(a: RssItem, b: RssItem): boolean {
  const ra = itemRank(a);
  const rb = itemRank(b);
  for (let i = 0; i < ra.length; i++) {
    if (rb[i] !== ra[i]) return rb[i] > ra[i];
  }
  return false;
}

async function fetchOutlet(
  id: OutletId,
  todayIso: string,
): Promise<{ items: RssItem[]; listingPagesHit: number; skip?: SkippedOutlet }> {
  const outlet = OUTLETS[id];
  let lastError = "";

  const htmlDated: RssItem[] = [];
  const htmlUndated: RssItem[] = [];
  let listingPagesHit = 0;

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
      if (parsed.length) listingPagesHit += 1;
      for (const item of parsed) {
        if (item.published) htmlDated.push(item);
        else htmlUndated.push(item);
      }
    } catch (err) {
      lastError = isBlockedError(err)
        ? `listing blocked (${err instanceof Error ? err.message : "HTTP"})`
        : err instanceof Error
          ? err.message
          : "listing fetch failed";
      if (isBlockedError(err)) {
        console.info(`[newsdiff] ${outlet.name} listing 403/block — skip remaining pages`);
        break;
      }
    }
  }

  const byUrl = new Map<string, RssItem>();
  const add = (item: RssItem) => {
    const key = itemKey(item);
    byUrl.set(key, mergeItem(byUrl.get(key), item));
  };
  htmlDated.forEach(add);
  htmlUndated.forEach(add);

  const listingSnippetHits = [...byUrl.values()].filter(
    (item) => item.snippet.trim().length >= 40,
  ).length;
  if (
    listingPagesHit < outlet.pages.length ||
    byUrl.size < 8 ||
    listingSnippetHits < Math.min(6, byUrl.size)
  ) {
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
        lastError = isBlockedError(err)
          ? `rss blocked (${err instanceof Error ? err.message : "HTTP"})`
          : err instanceof Error
            ? err.message
            : "rss fetch failed";
        if (isBlockedError(err)) {
          console.info(`[newsdiff] ${outlet.name} RSS 403/block — skip remaining feeds`);
          break;
        }
      }
    }
  }

  const byTitle = new Map<string, RssItem>();
  for (const item of byUrl.values()) {
    const key = dedupeKey(item);
    const prev = byTitle.get(key);
    if (!prev) {
      byTitle.set(key, item);
      continue;
    }
    const winner = betterItem(prev, item) ? item : prev;
    const loser = winner === item ? prev : item;
    byTitle.set(key, mergeItem(winner, loser));
  }
  const items = [...byTitle.values()];
  console.info(
    `[newsdiff] ${outlet.name}: ${items.length} items (${listingPagesHit} listing page${listingPagesHit === 1 ? "" : "s"})`,
  );

  if (!items.length) {
    return {
      items: [],
      listingPagesHit,
      skip: {
        id,
        name: outlet.name,
        reason: lastError || "no usable items dated today IST",
      },
    };
  }
  return { items, listingPagesHit };
}

function onePerOutlet(cluster: Cluster): RssItem[] {
  const byOutlet = new Map<OutletId, RssItem>();
  for (const item of cluster) {
    const existing = byOutlet.get(item.outletId);
    if (!existing || betterItem(existing, item)) {
      byOutlet.set(item.outletId, item);
    }
  }
  return [...byOutlet.values()];
}

function feedSnippet(item: RssItem): string {
  const lead = listingLead(item.snippet, cleanTitle(item.title));
  if (lead) return lead;
  let snippet = item.snippet.replace(/\s+/g, " ").trim();
  snippet = snippet.replace(/<[^>]*>/g, " ").replace(/<[^>]*$/g, " ");
  snippet = snippet.replace(/&nbsp;/gi, " ").replace(/\s+/g, " ").trim();
  const cut = snippet.search(/[<&]/);
  if (cut >= 0) snippet = snippet.slice(0, cut).trim();
  snippet = cleanTitle(snippet);
  if (snippet.toLowerCase() === cleanTitle(item.title).toLowerCase()) return "";
  return snippet.slice(0, 280);
}

function toArticle(item: RssItem): DayArticle {
  const headline = cleanTitle(item.title);
  let snippet = feedSnippet(item);
  if (snippet.toLowerCase() === headline.toLowerCase()) snippet = "";
  return {
    outletId: item.outletId,
    headline,
    snippet,
    url: item.url,
    articleOffset: articleOffset(headline, feedSnippet(item)),
    publishedAt: item.published?.toISOString(),
    imageUrl: isUsablePhoto(item.imageUrl) ? item.imageUrl : undefined,
  };
}

function topicImage(
  articles: DayArticle[],
): { imageUrl?: string; imageCredit?: string } {
  return pickTopicPhoto(articles);
}

async function clusterToTopic(
  cluster: Cluster,
  title: string,
  index: number,
): Promise<DayTopic> {
  const unique = onePerOutlet(cluster);
  const articles = unique.map(toArticle);
  const headlines = unique.map((item) => cleanTitle(item.title));
  const copy = await neutralTopicCopy({
    headlines,
    fallbackTitle: title,
    outletCount: articles.length,
  });
  if (
    copy.title.split(" ").filter(Boolean).length < 5 ||
    /^(india|national|opposition|politics|sports|world)\b/i.test(copy.title)
  ) {
    copy.title = title;
  }
  const image = topicImage(articles);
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
  const listingOk = new Set<OutletId>();
  for (const [i, outlet] of OUTLET_LIST.entries()) {
    const result = results[i];
    if (result.skip) skippedOutlets.push(result.skip);
    if (result.listingPagesHit > 0) listingOk.add(outlet.id);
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
  const topicsRaw: DayTopic[] = [];
  for (const [i, cluster] of picked.entries()) {
    topicsRaw.push(await clusterToTopic(cluster.items, cluster.title, i));
  }
  const ranked = selectShownTopics(
    topicsRaw.map(rankTopic).filter((t) => t.articles.length > 0),
  );
  await fillArticleLeads(ranked.flatMap((topic) => topic.articles));
  const shown = pruneBlockedOutlets(ranked, skippedOutlets, listingOk);

  const used = new Set(shown.flatMap((t) => t.articles.map((a) => a.outletId)));

  return {
    isoDate,
    displayDate,
    timezone: "IST",
    label: "Today",
    standfirst:
      "Every news source has a perspective. See how the same story is told across the spectrum, so you can think for yourself, not through someone else's lens.",
    fetchedAt: `${istStamp(now)} IST`,
    skippedOutlets,
    topics: shown,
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
  return await mergePayloads(stored, incoming);
}

function pruneBlockedOutlets(
  topics: RankedTopic[],
  skipped: SkippedOutlet[],
  listingOk: Set<OutletId> = new Set(),
): RankedTopic[] {
  const byOutlet = new Map<OutletId, { empty: number; total: number }>();
  for (const topic of topics) {
    for (const article of topic.articles) {
      const row = byOutlet.get(article.outletId) ?? { empty: 0, total: 0 };
      row.total += 1;
      if (!hasUsableSnippet(article.snippet, article.headline)) row.empty += 1;
      byOutlet.set(article.outletId, row);
    }
  }
  const blocked = new Set<OutletId>();
  for (const [id, row] of byOutlet) {
    if (listingOk.has(id)) continue;
    if (row.total > 0 && row.empty === row.total) {
      blocked.add(id);
      if (!skipped.some((skip) => skip.id === id)) {
        skipped.push({
          id,
          name: OUTLETS[id].name,
          reason: "blocked listings, first paragraph, and RSS",
        });
      }
      console.info(
        `[newsdiff] drop outlet ${OUTLETS[id].name}: empty cards after snippet fallbacks`,
      );
    }
  }
  if (!blocked.size) return topics;
  return selectShownTopics(
    topics
      .map((topic) => {
        const articles = topic.articles.filter(
          (article) => !blocked.has(article.outletId),
        );
        return {
          ...topic,
          dek: `${articles.length} outlet${articles.length === 1 ? "" : "s"} · sample scores, not AI ranked`,
          articles,
        };
      })
      .filter((topic) => topic.articles.length > 0),
  );
}

export async function refreshArticleLeads(day: DayPayload): Promise<DayPayload> {
  const skipped = [...day.skippedOutlets];
  await fillArticleLeads(day.topics.flatMap((topic) => topic.articles));
  const listingOk = new Set(
    day.topics.flatMap((topic) =>
      topic.articles
        .filter((article) => !isGoogleNewsUrl(article.url))
        .map((article) => article.outletId),
    ),
  );
  const topics = pruneBlockedOutlets(day.topics, skipped, listingOk);
  const used = new Set(topics.flatMap((topic) => topic.articles.map((a) => a.outletId)));
  const next = {
    ...day,
    skippedOutlets: skipped,
    topics,
    outletCount: used.size,
    fetchedAt: `${istStamp()} IST`,
    refreshedAt: `${istStamp()} IST`,
  };
  writeStoredDay(next);
  return next;
}

/** Rewrite topic titles and blurbs from stored headlines without re-fetching. */
export async function refreshTopicSnippets(day: DayPayload): Promise<DayPayload> {
  const topics = day.topics.map((topic) => {
    const headlines = topic.articles.map((article) => article.headline);
    const title = majorityHeadline(headlines);
    return {
      ...topic,
      title,
      kicker: clusterKicker(title),
      snippet: summaryFromHeadlines(headlines),
    };
  });
  const next = { ...day, topics };
  writeStoredDay(next);
  return next;
}

export async function buildDay(now = new Date()): Promise<DayPayload> {
  return refreshDay(now);
}
