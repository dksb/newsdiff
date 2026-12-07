import { SAMPLE_DAY, SAMPLE_TOPICS } from "../data/sample-day";
import { rankTopic } from "./rank";
import type { DayPayload, DayTopic } from "./types";

/** Static IST sample for hosts that cannot run Ollama or ingest. */
export function sampleDayPayload(): DayPayload {
  const topics = SAMPLE_TOPICS.map((topic) =>
    rankTopic({
      id: topic.id,
      kicker: topic.kicker,
      title: topic.title,
      snippet: topic.dek,
      dek: "",
      articles: topic.articles,
    } satisfies DayTopic),
  );
  const articleCount = topics.reduce((n, t) => n + t.articles.length, 0);
  const outletCount = new Set(
    topics.flatMap((t) => t.articles.map((a) => a.outletId)),
  ).size;

  return {
    isoDate: SAMPLE_DAY.isoDate,
    displayDate: SAMPLE_DAY.displayDate,
    timezone: "IST",
    label: SAMPLE_DAY.label,
    standfirst: SAMPLE_DAY.standfirst,
    fetchedAt: "",
    skippedOutlets: [],
    topics,
    articleCount,
    outletCount,
    clusterModel: "sample",
    clusterRamMb: 0,
    droppedCount: 0,
    cacheKey: SAMPLE_DAY.isoDate,
    storedAt: SAMPLE_DAY.displayDate,
  };
}
