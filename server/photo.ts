import { OUTLETS, type OutletId } from "../src/data/outlets";

const PLACEHOLDER =
  /1x1|spacer|pixel|logo|sprite|placeholder|default[_-]?16x?9|default[_-]?(img|image|photo)|no[-_]?image|nophoto|dummy|fallback|imagebank\/default|fjp-default|brand[-_]?mark|outlet[-_]?logo/i;

export function isUsablePhoto(url: string | undefined): url is string {
  if (!url || !/^https?:\/\//i.test(url)) return false;
  if (url.length < 48) return false;
  if (/\.svg(\?|$)/i.test(url)) return false;
  if (/[?&]url&?$/.test(url)) return false;
  if (PLACEHOLDER.test(url)) return false;
  return (
    /\.(jpe?g|png|webp|gif)(\?|$)/i.test(url) ||
    /cdn|img|image|media|static|asset|thumbnail/i.test(url)
  );
}

function photoScore(url: string): number {
  let score = 0;
  if (/\.(jpe?g|webp)(\?|$)/i.test(url)) score += 1;
  if (/SQUARE_80|LANDSCAPE_120\b|[?&]w=1\d{2}\b|width=1\d{2}\b|width-1\d{2}\b/i.test(url)) {
    score -= 4;
  }
  if (/770x|625x|1200|1120|696x|400x/i.test(url)) score += 2;
  if (/thumb|thumbnail/i.test(url)) score -= 1;
  return score;
}

export function pickTopicPhoto(
  articles: { outletId: OutletId; imageUrl?: string }[],
): { imageUrl?: string; imageCredit?: string } {
  const usable = articles.filter((article) => isUsablePhoto(article.imageUrl));
  if (!usable.length) return {};
  const hit = usable.reduce((best, article) =>
    photoScore(article.imageUrl!) > photoScore(best.imageUrl!) ? article : best,
  );
  return {
    imageUrl: hit.imageUrl,
    imageCredit: OUTLETS[hit.outletId].name,
  };
}
