/**
 * Sample spectrum: 0 = more liberal, 100 = more conservative.
 *
 * Product anchors for v1: ThePrint far left, Swarajya far right.
 * These are sample priors for layout — not an academic media-bias index,
 * not live scores, and not model output.
 *
 * | Outlet          | Prior |
 * |-----------------|------:|
 * | ThePrint        |     4 |
 * | The Wire        |    12 |
 * | Scroll          |    18 |
 * | The Hindu       |    28 |
 * | Indian Express  |    38 |
 * | NDTV            |    44 |
 * | Times of India  |    54 |
 * | Hindustan Times |    60 |
 * | India Today     |    68 |
 * | Republic        |    82 |
 * | OpIndia         |    90 |
 * | Swarajya        |    96 |
 */
export const OUTLET_IDS = [
  "theprint",
  "wire",
  "scroll",
  "hindu",
  "indianexpress",
  "ndtv",
  "toi",
  "ht",
  "indiatoday",
  "republic",
  "opindia",
  "swarajya",
] as const;

export type OutletId = (typeof OUTLET_IDS)[number];

export type Outlet = {
  id: OutletId;
  name: string;
  /** 0–100 left-to-right prior. Large weight in sampleScore(). */
  prior: number;
  homepage: string;
  /** Public RSS URLs tried in order. Empty/blocked feeds are skipped. */
  feeds: string[];
};

export const OUTLETS: Record<OutletId, Outlet> = {
  theprint: {
    id: "theprint",
    name: "ThePrint",
    prior: 4,
    homepage: "https://theprint.in/",
    feeds: [
      "https://theprint.in/category/politics/feed/",
      "https://theprint.in/category/india/feed/",
    ],
  },
  wire: {
    id: "wire",
    name: "The Wire",
    prior: 12,
    homepage: "https://thewire.in/",
    feeds: [
      "https://news.google.com/rss/search?q=site:thewire.in+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
    ],
  },
  scroll: {
    id: "scroll",
    name: "Scroll",
    prior: 18,
    homepage: "https://scroll.in/",
    feeds: [
      "https://news.google.com/rss/search?q=site:scroll.in+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
    ],
  },
  hindu: {
    id: "hindu",
    name: "The Hindu",
    prior: 28,
    homepage: "https://www.thehindu.com/",
    feeds: [
      "https://www.thehindu.com/news/national/feeder/default.rss",
      "https://www.thehindu.com/news/feeder/default.rss",
    ],
  },
  indianexpress: {
    id: "indianexpress",
    name: "Indian Express",
    prior: 38,
    homepage: "https://indianexpress.com/",
    feeds: [
      "https://indianexpress.com/section/india/feed/",
      "https://indianexpress.com/feed/",
    ],
  },
  ndtv: {
    id: "ndtv",
    name: "NDTV",
    prior: 44,
    homepage: "https://www.ndtv.com/",
    feeds: [
      "https://feeds.feedburner.com/ndtvnews-india-news",
      "https://feeds.feedburner.com/ndtvnews-top-stories",
    ],
  },
  toi: {
    id: "toi",
    name: "Times of India",
    prior: 54,
    homepage: "https://timesofindia.indiatimes.com/",
    feeds: [
      "https://timesofindia.indiatimes.com/rssfeeds/-2128936835.cms",
      "https://timesofindia.indiatimes.com/rssfeedstopstories.cms",
    ],
  },
  ht: {
    id: "ht",
    name: "Hindustan Times",
    prior: 60,
    homepage: "https://www.hindustantimes.com/",
    feeds: [
      "https://news.google.com/rss/search?q=site:hindustantimes.com+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
    ],
  },
  indiatoday: {
    id: "indiatoday",
    name: "India Today",
    prior: 68,
    homepage: "https://www.indiatoday.in/",
    feeds: [
      "https://www.indiatoday.in/rss/1206578",
      "https://www.indiatoday.in/rss/home",
    ],
  },
  republic: {
    id: "republic",
    name: "Republic",
    prior: 82,
    homepage: "https://www.republicworld.com/",
    feeds: [
      "https://news.google.com/rss/search?q=site:republicworld.com+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
    ],
  },
  opindia: {
    id: "opindia",
    name: "OpIndia",
    prior: 90,
    homepage: "https://www.opindia.com/",
    feeds: ["https://www.opindia.com/feed/"],
  },
  swarajya: {
    id: "swarajya",
    name: "Swarajya",
    prior: 96,
    homepage: "https://swarajyamag.com/",
    feeds: [
      "https://news.google.com/rss/search?q=site:swarajyamag.com+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
    ],
  },
};

export const OUTLET_LIST: Outlet[] = OUTLET_IDS.map((id) => OUTLETS[id]);
