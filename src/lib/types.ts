import type { Outlet, OutletId } from "../data/outlets";

export type DayArticle = {
  outletId: OutletId;
  headline: string;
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
};
