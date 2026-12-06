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
 * | The Telegraph   |    31 |
 * | Outlook         |    34 |
 * | Indian Express  |    38 |
 * | The Federal     |    40 |
 * | Deccan Herald   |    43 |
 * | NDTV            |    44 |
 * | New Indian Exp. |    47 |
 * | Mint            |    49 |
 * | ANI             |    51 |
 * | Times of India  |    54 |
 * | The Tribune     |    57 |
 * | Hindustan Times |    60 |
 * | Firstpost       |    64 |
 * | India Today     |    68 |
 * | News18          |    71 |
 * | Times Now       |    75 |
 * | ABP Live        |    79 |
 * | Republic        |    82 |
 * | Organiser       |    87 |
 * | OpIndia         |    90 |
 * | Swarajya        |    96 |
 */
export const OUTLET_IDS = [
  "theprint",
  "wire",
  "scroll",
  "hindu",
  "telegraph",
  "outlook",
  "indianexpress",
  "federal",
  "deccanherald",
  "ndtv",
  "newindianexpress",
  "mint",
  "ani",
  "toi",
  "tribune",
  "ht",
  "firstpost",
  "indiatoday",
  "news18",
  "timesnow",
  "abplive",
  "republic",
  "organiser",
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
  /** Listing pages (homepage / section). HTML ingest is primary. */
  pages: string[];
  /** Public RSS URLs used only if listing HTML yields nothing. */
  feeds: string[];
}

export const OUTLETS: Record<OutletId, Outlet> = {
  theprint: {
    id: "theprint",
    name: "ThePrint",
    prior: 4,
    homepage: "https://theprint.in/",
    pages: ["https://theprint.in/", "https://theprint.in/india/"],
    feeds: [
      "https://theprint.in/category/politics/feed/",
      "https://theprint.in/category/india/feed/",
      "https://news.google.com/rss/search?q=site:theprint.in+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
    ],
  },
  wire: {
    id: "wire",
    name: "The Wire",
    prior: 12,
    homepage: "https://thewire.in/",
    pages: ["https://thewire.in/", "https://thewire.in/politics"],
    feeds: [
      "https://news.google.com/rss/search?q=site:thewire.in+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
    ],
  },
  scroll: {
    id: "scroll",
    name: "Scroll",
    prior: 18,
    homepage: "https://scroll.in/",
    pages: ["https://scroll.in/", "https://scroll.in/latest/"],
    feeds: [
      "https://news.google.com/rss/search?q=site:scroll.in+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
    ],
  },
  hindu: {
    id: "hindu",
    name: "The Hindu",
    prior: 28,
    homepage: "https://www.thehindu.com/",
    pages: [
      "https://www.thehindu.com/",
      "https://www.thehindu.com/news/national/",
    ],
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
    pages: [
      "https://indianexpress.com/",
      "https://indianexpress.com/section/india/",
    ],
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
    pages: ["https://www.ndtv.com/", "https://www.ndtv.com/india"],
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
    pages: [
      "https://timesofindia.indiatimes.com/",
      "https://timesofindia.indiatimes.com/india",
    ],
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
    pages: [
      "https://www.hindustantimes.com/",
      "https://www.hindustantimes.com/india-news",
    ],
    feeds: [
      "https://news.google.com/rss/search?q=site:hindustantimes.com+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
    ],
  },
  indiatoday: {
    id: "indiatoday",
    name: "India Today",
    prior: 68,
    homepage: "https://www.indiatoday.in/",
    pages: [
      "https://www.indiatoday.in/",
      "https://www.indiatoday.in/india",
    ],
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
    pages: ["https://www.republicworld.com/"],
    feeds: [
      "https://news.google.com/rss/search?q=site:republicworld.com+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
    ],
  },
  opindia: {
    id: "opindia",
    name: "OpIndia",
    prior: 90,
    homepage: "https://www.opindia.com/",
    pages: ["https://www.opindia.com/"],
    feeds: [
      "https://www.opindia.com/feed/",
      "https://news.google.com/rss/search?q=site:opindia.com+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
    ],
  },
  swarajya: {
    id: "swarajya",
    name: "Swarajya",
    prior: 96,
    homepage: "https://swarajyamag.com/",
    pages: ["https://swarajyamag.com/"],
    feeds: [
      "https://news.google.com/rss/search?q=site:swarajyamag.com+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
    ],
  },
  telegraph: {
    id: "telegraph",
    name: "The Telegraph",
    prior: 31,
    homepage: "https://www.telegraphindia.com/",
    pages: ["https://www.telegraphindia.com/india"],
    feeds: [
      "https://news.google.com/rss/search?q=site:telegraphindia.com+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
    ],
  },
  outlook: {
    id: "outlook",
    name: "Outlook",
    prior: 34,
    homepage: "https://www.outlookindia.com/",
    pages: ["https://www.outlookindia.com/"],
    feeds: [
      "https://news.google.com/rss/search?q=site:outlookindia.com+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
    ],
  },
  federal: {
    id: "federal",
    name: "The Federal",
    prior: 40,
    homepage: "https://thefederal.com/",
    pages: ["https://thefederal.com/", "https://thefederal.com/category/india"],
    feeds: [
      "https://news.google.com/rss/search?q=site:thefederal.com+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
    ],
  },
  deccanherald: {
    id: "deccanherald",
    name: "Deccan Herald",
    prior: 43,
    homepage: "https://www.deccanherald.com/",
    pages: [
      "https://www.deccanherald.com/",
      "https://www.deccanherald.com/india",
    ],
    feeds: [
      "https://news.google.com/rss/search?q=site:deccanherald.com+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
    ],
  },
  newindianexpress: {
    id: "newindianexpress",
    name: "The New Indian Express",
    prior: 47,
    homepage: "https://www.newindianexpress.com/",
    pages: [
      "https://www.newindianexpress.com/",
      "https://www.newindianexpress.com/nation",
    ],
    feeds: [
      "https://news.google.com/rss/search?q=site:newindianexpress.com+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
    ],
  },
  mint: {
    id: "mint",
    name: "Mint",
    prior: 49,
    homepage: "https://www.livemint.com/",
    pages: ["https://www.livemint.com/", "https://www.livemint.com/politics"],
    feeds: [
      "https://news.google.com/rss/search?q=site:livemint.com+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
    ],
  },
  ani: {
    id: "ani",
    name: "ANI",
    prior: 51,
    homepage: "https://www.aninews.in/",
    pages: ["https://www.aninews.in/"],
    feeds: [
      "https://news.google.com/rss/search?q=site:aninews.in+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
    ],
  },
  tribune: {
    id: "tribune",
    name: "The Tribune",
    prior: 57,
    homepage: "https://www.tribuneindia.com/",
    pages: [
      "https://www.tribuneindia.com/",
      "https://www.tribuneindia.com/news/nation",
    ],
    feeds: [
      "https://news.google.com/rss/search?q=site:tribuneindia.com+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
    ],
  },
  firstpost: {
    id: "firstpost",
    name: "Firstpost",
    prior: 64,
    homepage: "https://www.firstpost.com/",
    pages: ["https://www.firstpost.com/", "https://www.firstpost.com/india/"],
    feeds: [
      "https://news.google.com/rss/search?q=site:firstpost.com+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
    ],
  },
  news18: {
    id: "news18",
    name: "News18",
    prior: 71,
    homepage: "https://www.news18.com/",
    pages: ["https://www.news18.com/", "https://www.news18.com/india/"],
    feeds: [
      "https://news.google.com/rss/search?q=site:news18.com+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
    ],
  },
  timesnow: {
    id: "timesnow",
    name: "Times Now",
    prior: 75,
    homepage: "https://www.timesnownews.com/",
    pages: [
      "https://www.timesnownews.com/",
      "https://www.timesnownews.com/india",
    ],
    feeds: [
      "https://news.google.com/rss/search?q=site:timesnownews.com+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
    ],
  },
  abplive: {
    id: "abplive",
    name: "ABP Live",
    prior: 79,
    homepage: "https://news.abplive.com/",
    pages: ["https://news.abplive.com/"],
    feeds: [
      "https://news.google.com/rss/search?q=site:news.abplive.com+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
    ],
  },
  organiser: {
    id: "organiser",
    name: "Organiser",
    prior: 87,
    homepage: "https://organiser.org/",
    pages: ["https://organiser.org/"],
    feeds: [
      "https://news.google.com/rss/search?q=site:organiser.org+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
    ],
  },
};

export const OUTLET_LIST: Outlet[] = OUTLET_IDS.map((id) => OUTLETS[id]);
