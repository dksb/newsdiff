import { rankTopic } from "../src/lib/rank";
import type { DayArticle, DayPayload, RankedTopic } from "../src/lib/types";
import { keysFromText, keysSuggestSameEvent } from "./cluster";
import { MAX_TOPICS, coverageSort, selectShownTopics } from "./topics";

function articleDedupeKey(article: DayArticle): string {
  const headline = article.headline.toLowerCase().slice(0, 90);
  return `${article.outletId}::${headline}`;
}

function topicKeys(topic: RankedTopic): Set<string> {
  return keysFromText(
    topic.title,
    topic.kicker,
    ...topic.articles.map((article) => article.headline),
  );
}

function overlapCount(a: Set<string>, b: Set<string>): number {
  let n = 0;
  for (const key of a) if (b.has(key)) n += 1;
  return n;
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
  const ranked = rankTopic({
    id: topic.id,
    kicker: topic.kicker,
    title: topic.title,
    snippet: topic.snippet,
    dek: `${articles.length} outlet${articles.length === 1 ? "" : "s"} · sample scores, not AI ranked`,
    imageUrl: topic.imageUrl,
    imageCredit: topic.imageCredit,
    articles,
  });
  return ranked;
}

function coalesceRanked(topics: RankedTopic[]): RankedTopic[] {
  if (topics.length < 2) return topics;
  const prints = topics.map((topic) => topicKeys(topic));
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
      if (!keysSuggestSameEvent(prints[i], prints[j])) continue;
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
  incoming: RankedTopic,
  stored: RankedTopic[],
  taken: Set<number>,
): number {
  const incomingKeys = topicKeys(incoming);
  if (!incomingKeys.size) return -1;
  let best = -1;
  let bestN = 0;
  stored.forEach((topic, index) => {
    if (taken.has(index)) return;
    const storedKeys = topicKeys(topic);
    if (!keysSuggestSameEvent(incomingKeys, storedKeys)) return;
    const n = overlapCount(incomingKeys, storedKeys);
    if (n > bestN) {
      bestN = n;
      best = index;
    }
  });
  return bestN > 0 ? best : -1;
}

export function mergePayloads(stored: DayPayload, incoming: DayPayload): DayPayload {
  const topics: RankedTopic[] = stored.topics.map((topic) => ({
    ...topic,
    articles: [...topic.articles],
  }));
  const taken = new Set<number>();
  const unmatched: RankedTopic[] = [];

  for (const neu of incoming.topics) {
    const match = bestStoredMatch(neu, topics, taken);
    if (match < 0) {
      unmatched.push(neu);
      continue;
    }
    taken.add(match);
    const existing = topics[match];
    const seen = new Set(existing.articles.map(articleDedupeKey));
    const extra = asDayArticles(neu).filter((article) => !seen.has(articleDedupeKey(article)));
    const mergedArticles = [...asDayArticles(existing), ...extra];
    topics[match] = finishTopic(
      {
        ...existing,
        imageUrl: existing.imageUrl || neu.imageUrl,
        imageCredit: existing.imageCredit || neu.imageCredit,
      },
      mergedArticles,
    );
  }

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

  const coalesced = coalesceRanked(topics);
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
