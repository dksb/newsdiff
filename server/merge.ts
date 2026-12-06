import { rankTopic } from "../src/lib/rank";
import type { DayArticle, DayPayload, RankedTopic } from "../src/lib/types";
import { keysFromText } from "./cluster";

const MAX_TOPICS = 10;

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
    const n = overlapCount(incomingKeys, topicKeys(topic));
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
      if (topics[i].articles.length < topics[weakest].articles.length) weakest = i;
    }
    if (neu.articles.length > topics[weakest].articles.length) {
      const id = topics.some((topic) => topic.id === neu.id) ? `${neu.id}-more` : neu.id;
      topics[weakest] = finishTopic({ ...neu, id }, asDayArticles(neu));
    }
  }

  topics.sort(
    (a, b) =>
      b.articles.length - a.articles.length || a.title.localeCompare(b.title),
  );

  const shown = topics.flatMap((topic) => topic.articles);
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
    topics: topics.slice(0, MAX_TOPICS),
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
