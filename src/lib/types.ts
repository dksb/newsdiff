import type { Outlet, OutletId } from "../data/outlets";

export type DayArticle = {
  outletId: OutletId;
  /** Original outlet headline, shown on the card and used for the outbound link. */
  headline: string;
  /** Outlet opening paragraph (or a few sentences of it). Shown under the headline. */
  snippet: string;
  url: string;
  /** Tiny left/right nudge added to the outlet prior. Not model output. */
  articleOffset: number;
  publishedAt?: string;
  imageUrl?: string;
};

export type DayTopic = {
  id: string;
  kicker: string;
  title: string;
  /** Neutral LLM blurb for the topic block. Not an outlet snippet. */
  snippet: string;
  dek: string;
  imageUrl?: string;
  imageCredit?: string;
  articles: DayArticle[];
};

export type RankedArticle = DayArticle & {
  outlet: Outlet;
  score: number;
};

export type RankedTopic = Omit<DayTopic, "articles"> & {
  articles: RankedArticle[];
};

export type SkippedOutlet = {
  id: OutletId;
  name: string;
  reason: string;
};

export type DayPayload = {
  isoDate: string;
  displayDate: string;
  timezone: "IST";
  label: string;
  standfirst: string;
  fetchedAt: string;
  skippedOutlets: SkippedOutlet[];
  topics: RankedTopic[];
  articleCount: number;
  outletCount: number;
  clusterModel: string;
  clusterRamMb: number;
  droppedCount: number;
  /** IST calendar date this payload was stored under. */
  cacheKey: string;
  /** When the clustered day was written to disk. */
  storedAt: string;
  /** When the even-hour refresh last merged into this snapshot. */
  refreshedAt?: string;
};
