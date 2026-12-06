import { leanBand, type LeanBand } from "./color";
import type { RankedArticle } from "./types";

export function articlesInBand(
  articles: RankedArticle[],
  band: LeanBand,
): RankedArticle[] {
  return articles.filter((article) => leanBand(article.score) === band);
}

export function coverageCounts(articles: RankedArticle[]): Record<LeanBand, number> {
  const counts: Record<LeanBand, number> = { left: 0, center: 0, right: 0 };
  for (const article of articles) counts[leanBand(article.score)] += 1;
  return counts;
}

export function densestBand(articles: RankedArticle[]): LeanBand {
  const counts = coverageCounts(articles);
  let best: LeanBand = "center";
  let n = -1;
  (["left", "center", "right"] as LeanBand[]).forEach((band) => {
    if (counts[band] > n) {
      n = counts[band];
      best = band;
    }
  });
  return best;
}
