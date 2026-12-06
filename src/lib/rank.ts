import { OUTLETS, type OutletId } from "../data/outlets";
import type { DayTopic, RankedArticle, RankedTopic } from "./types";

/**
 * sampleScore = clamp(outletPrior + articleOffset, 0, 100)
 *
 * Outlet prior is the large weight (ThePrint far left, Swarajya far right).
 * articleOffset is a tiny integer from rules on the headline, not a model.
 */
export function sampleScore(outletPrior: number, offset: number): number {
  return Math.min(100, Math.max(0, outletPrior + offset));
}

export function rankTopic(topic: DayTopic): RankedTopic {
  const articles: RankedArticle[] = topic.articles
    .flatMap((article) => {
      const outlet = OUTLETS[article.outletId as OutletId];
      if (!outlet) return [];
      return [
        {
          ...article,
          outlet,
          score: sampleScore(outlet.prior, article.articleOffset),
        },
      ];
    })
    .sort(
      (a, b) =>
        a.score - b.score || a.outlet.name.localeCompare(b.outlet.name),
    );

  return { ...topic, articles };
}
