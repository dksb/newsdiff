import { OUTLETS, type Outlet, type OutletId } from "../data/outlets";
import type { SampleArticle, SampleTopic } from "../data/sample-day";

/**
 * Sample score for a card:
 *   clamp(outletPrior + articleOffset, 0, 100)
 *
 * Outlet prior carries almost all of the left-to-right placement.
 * articleOffset is a tiny integer baked into the fixture (about −8…+8) so
 * neighbouring cards can swap without copying the outlet list.
 *
 * No model is bundled or called. Live ingest, later, can cluster topics by
 * headline/URL/entity overlap with rules first; only then consider a local
 * lightweight LLM if rules cannot separate stories.
 */
export function sampleScore(outletPrior: number, articleOffset: number): number {
  return Math.min(100, Math.max(0, outletPrior + articleOffset));
}

export type RankedArticle = SampleArticle & {
  outlet: Outlet;
  score: number;
};

export type RankedTopic = Omit<SampleTopic, "articles"> & {
  articles: RankedArticle[];
};

export function rankTopic(topic: SampleTopic): RankedTopic {
  const articles = topic.articles
    .map((article) => {
      const outlet = OUTLETS[article.outletId as OutletId];
      return {
        ...article,
        outlet,
        score: sampleScore(outlet.prior, article.articleOffset),
      };
    })
    .sort(
      (a, b) =>
        a.score - b.score || a.outlet.name.localeCompare(b.outlet.name),
    );

  return { ...topic, articles };
}
