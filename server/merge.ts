import { rankTopic } from "../src/lib/rank";
import type { DayArticle, DayPayload, RankedTopic } from "../src/lib/types";
import { cosine, embedTexts } from "./ollama";
import { pickTopicPhoto } from "./photo";
import { MAX_TOPICS, coverageSort, selectShownTopics } from "./topics";

const TITLE_MATCH = 0.78;

function articleDedupeKey(article: DayArticle): string {
  const headline = article.headline.toLowerCase().slice(0, 90);
  return `${article.outletId}::${headline}`;
}

function asDayArticles(topic: RankedTopic): DayArticle[] {
  return topic.articles.map((article) => ({
    outletId: article.outletId,
    headline: article.headline,
    snippet: article.snippet,
    url: article.url,
    articleOffset: article.articleOffset,
    publishedAt: article.publishedAt,
    imageUrl: article.imageUrl,
  }));
}

function finishTopic(topic: RankedTopic, articles: DayArticle[]): RankedTopic {
  const photo = pickTopicPhoto(articles);
  return rankTopic({
    id: topic.id,
    kicker: topic.kicker,
    title: topic.title,
    snippet: topic.snippet,
    dek: `${articles.length} outlet${articles.length === 1 ? "" : "s"} · sample scores, not AI ranked`,
    imageUrl: photo.imageUrl,
    imageCredit: photo.imageCredit,
    articles,
  });
}

function topicText(topic: RankedTopic): string {
  const heads = topic.articles
    .slice(0, 4)
    .map((article) => article.headline)
    .join(" ");
  return `${topic.title}. ${heads}`;
}

async function coalesceRanked(topics: RankedTopic[]): Promise<RankedTopic[]> {
  if (topics.length < 2) return topics;
  const vecs = await embedTexts(topics.map(topicText));
  const parent = topics.map((_, i) => i);
  const find = (i: number): number => {
    while (parent[i] !== i) {
      parent[i] = parent[parent[i]];
      i = parent[i];
    }
    return i;
  };
  for (let i = 0; i < topics.length; i++) {
    for (let j = i + 1; j < topics.length; j++) {
      if (cosine(vecs[i], vecs[j]) < TITLE_MATCH) continue;
      const ra = find(i);
      const rb = find(j);
      if (ra !== rb) parent[rb] = ra;
    }
  }
  const groups = new Map<number, RankedTopic>();
  topics.forEach((topic, i) => {
    const root = find(i);
    const existing = groups.get(root);
    if (!existing) {
      groups.set(root, topic);
      return;
    }
    const seen = new Set(existing.articles.map(articleDedupeKey));
    const extra = asDayArticles(topic).filter(
      (article) => !seen.has(articleDedupeKey(article)),
    );
    groups.set(
      root,
      finishTopic(
        {
          ...existing,
          imageUrl: existing.imageUrl || topic.imageUrl,
          imageCredit: existing.imageCredit || topic.imageCredit,
        },
        [...asDayArticles(existing), ...extra],
      ),
    );
  });
  return [...groups.values()];
}

function bestStoredMatch(
  incomingVec: number[],
  storedVecs: number[][],
  taken: Set<number>,
): number {
  let best = -1;
  let bestS = TITLE_MATCH;
  storedVecs.forEach((vec, index) => {
    if (taken.has(index)) return;
    const s = cosine(incomingVec, vec);
    if (s > bestS) {
      bestS = s;
      best = index;
    }
  });
  return best;
}

export async function mergePayloads(
  stored: DayPayload,
  incoming: DayPayload,
): Promise<DayPayload> {
  const topics: RankedTopic[] = stored.topics.map((topic) => ({
    ...topic,
    articles: [...topic.articles],
  }));
  const storedVecs = await embedTexts(topics.map(topicText));
  const incomingVecs = await embedTexts(incoming.topics.map(topicText));
  const taken = new Set<number>();
  const unmatched: RankedTopic[] = [];

  incoming.topics.forEach((neu, idx) => {
    const match = bestStoredMatch(incomingVecs[idx], storedVecs, taken);
    if (match < 0) {
      unmatched.push(neu);
      return;
    }
    taken.add(match);
    const existing = topics[match];
    const seen = new Set(existing.articles.map(articleDedupeKey));
    const extra = asDayArticles(neu).filter(
      (article) => !seen.has(articleDedupeKey(article)),
    );
    topics[match] = finishTopic(
      {
        ...existing,
        imageUrl: existing.imageUrl || neu.imageUrl,
        imageCredit: existing.imageCredit || neu.imageCredit,
      },
      [...asDayArticles(existing), ...extra],
    );
  });

  for (const neu of unmatched) {
    if (topics.length < MAX_TOPICS) {
      const id = topics.some((topic) => topic.id === neu.id) ? `${neu.id}-more` : neu.id;
      topics.push(finishTopic({ ...neu, id }, asDayArticles(neu)));
      continue;
    }
    let weakest = 0;
    for (let i = 1; i < topics.length; i++) {
      if (coverageSort(topics[i], topics[weakest]) > 0) weakest = i;
    }
    if (coverageSort(neu, topics[weakest]) < 0) {
      const id = topics.some((topic) => topic.id === neu.id) ? `${neu.id}-more` : neu.id;
      topics[weakest] = finishTopic({ ...neu, id }, asDayArticles(neu));
    }
  }

  const coalesced = await coalesceRanked(topics);
  const shownTopics = selectShownTopics(coalesced);

  const shown = shownTopics.flatMap((topic) => topic.articles);
  const used = new Set(shown.map((article) => article.outletId));
  const skipped = incoming.skippedOutlets.length
    ? incoming.skippedOutlets
    : stored.skippedOutlets;

  return {
    ...stored,
    displayDate: incoming.displayDate,
    standfirst: incoming.standfirst,
    fetchedAt: incoming.fetchedAt,
    skippedOutlets: skipped,
    topics: shownTopics,
    articleCount: shown.length,
    outletCount: used.size,
    clusterModel: incoming.clusterModel || stored.clusterModel,
    clusterRamMb: incoming.clusterRamMb || stored.clusterRamMb,
    droppedCount: incoming.droppedCount,
    cacheKey: incoming.isoDate,
    storedAt: incoming.storedAt,
    refreshedAt: incoming.storedAt,
  };
}
