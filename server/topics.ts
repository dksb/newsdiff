/** Shown topics must have this many distinct outlets. */
export const MIN_OUTLETS = 4;
/** Keep at most this many topics after the coverage sort. */
export const MAX_TOPICS = 10;

export function distinctOutletCount(
  articles: { outletId: string }[],
): number {
  return new Set(articles.map((article) => article.outletId)).size;
}

export function coverageSort(
  a: { title: string; articles: { outletId: string }[] },
  b: { title: string; articles: { outletId: string }[] },
): number {
  const outletsA = distinctOutletCount(a.articles);
  const outletsB = distinctOutletCount(b.articles);
  if (outletsB !== outletsA) return outletsB - outletsA;
  if (b.articles.length !== a.articles.length) {
    return b.articles.length - a.articles.length;
  }
  return a.title.localeCompare(b.title);
}

export function selectShownTopics<
  T extends { title: string; articles: { outletId: string }[] },
>(topics: T[]): T[] {
  return [...topics]
    .filter((topic) => distinctOutletCount(topic.articles) >= MIN_OUTLETS)
    .sort(coverageSort)
    .slice(0, MAX_TOPICS);
}
