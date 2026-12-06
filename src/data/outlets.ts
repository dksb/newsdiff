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
  /** India, World, and Sports listing pages. HTML ingest is primary. */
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
    pages: [
      "https://theprint.in/india/",
      "https://theprint.in/world/",
      "https://theprint.in/sport/",
    ],
    feeds: [
      "https://theprint.in/category/india/feed/",
      "https://theprint.in/category/world/feed/",
      "https://news.google.com/rss/search?q=site:theprint.in+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
    ],
  },
  wire: {
    id: "wire",
    name: "The Wire",
    prior: 12,
    homepage: "https://thewire.in/",
    pages: [
      "https://thewire.in/politics",
      "https://thewire.in/world",
      "https://thewire.in/sport",
    ],
    feeds: [
      "https://news.google.com/rss/search?q=site:thewire.in+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
    ],
  },
  scroll: {
    id: "scroll",
    name: "Scroll",
    prior: 18,
    homepage: "https://scroll.in/",
    pages: [
      "https://scroll.in/latest/",
      "https://scroll.in/global",
      "https://scroll.in/tag/sports",
    ],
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
      "https://www.thehindu.com/news/national/",
      "https://www.thehindu.com/news/international/",
      "https://www.thehindu.com/sport/",
    ],
    feeds: [
      "https://www.thehindu.com/news/national/feeder/default.rss",
      "https://www.thehindu.com/news/international/feeder/default.rss",
      "https://www.thehindu.com/sport/feeder/default.rss",
    ],
  },
  indianexpress: {
    id: "indianexpress",
    name: "Indian Express",
    prior: 38,
    homepage: "https://indianexpress.com/",
    pages: [
      "https://indianexpress.com/section/india/",
      "https://indianexpress.com/section/world/",
      "https://indianexpress.com/section/sports/",
    ],
    feeds: [
      "https://indianexpress.com/section/india/feed/",
      "https://indianexpress.com/section/world/feed/",
      "https://indianexpress.com/section/sports/feed/",
    ],
  },
  ndtv: {
    id: "ndtv",
    name: "NDTV",
    prior: 44,
    homepage: "https://www.ndtv.com/",
    pages: [
      "https://www.ndtv.com/india",
      "https://www.ndtv.com/world-news",
      "https://www.ndtv.com/sports",
    ],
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
      "https://timesofindia.indiatimes.com/india",
      "https://timesofindia.indiatimes.com/world",
      "https://timesofindia.indiatimes.com/sports",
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
      "https://www.hindustantimes.com/india-news",
      "https://www.hindustantimes.com/world-news",
      "https://www.hindustantimes.com/sports",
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
      "https://www.indiatoday.in/india",
      "https://www.indiatoday.in/world",
      "https://www.indiatoday.in/sports",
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
    pages: [
      "https://www.republicworld.com/india",
      "https://www.republicworld.com/world-news",
      "https://www.republicworld.com/sports",
    ],
    feeds: [
      "https://news.google.com/rss/search?q=site:republicworld.com+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
    ],
  },
  opindia: {
    id: "opindia",
    name: "OpIndia",
    prior: 90,
    homepage: "https://www.opindia.com/",
    pages: [
      "https://www.opindia.com/category/india/",
      "https://www.opindia.com/category/world/",
      "https://www.opindia.com/category/sports/",
    ],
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
    pages: [
      "https://swarajyamag.com/section/news-headlines",
      "https://swarajyamag.com/section/world",
      "https://swarajyamag.com/section/sports",
    ],
    feeds: [
      "https://news.google.com/rss/search?q=site:swarajyamag.com+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
    ],
  },
  telegraph: {
    id: "telegraph",
    name: "The Telegraph",
    prior: 31,
    homepage: "https://www.telegraphindia.com/",
    pages: [
      "https://www.telegraphindia.com/india",
      "https://www.telegraphindia.com/world",
      "https://www.telegraphindia.com/sports",
    ],
    feeds: [
      "https://news.google.com/rss/search?q=site:telegraphindia.com+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
    ],
  },
  outlook: {
    id: "outlook",
    name: "Outlook",
    prior: 34,
    homepage: "https://www.outlookindia.com/",
    pages: [
      "https://www.outlookindia.com/national",
      "https://www.outlookindia.com/international",
      "https://www.outlookindia.com/sports",
    ],
    feeds: [
      "https://news.google.com/rss/search?q=site:outlookindia.com+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
    ],
  },
  federal: {
    id: "federal",
    name: "The Federal",
    prior: 40,
    homepage: "https://thefederal.com/",
    pages: [
      "https://thefederal.com/category/states",
      "https://thefederal.com/category/international",
      "https://thefederal.com/category/sports",
    ],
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
      "https://www.deccanherald.com/india",
      "https://www.deccanherald.com/world",
      "https://www.deccanherald.com/sports",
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
      "https://www.newindianexpress.com/nation",
      "https://www.newindianexpress.com/world",
      "https://www.newindianexpress.com/sport",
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
    pages: [
      "https://www.livemint.com/news/india",
      "https://www.livemint.com/news/world",
      "https://www.livemint.com/sports",
    ],
    feeds: [
      "https://news.google.com/rss/search?q=site:livemint.com+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
    ],
  },
  ani: {
    id: "ani",
    name: "ANI",
    prior: 51,
    homepage: "https://www.aninews.in/",
    pages: [
      "https://www.aninews.in/category/national/",
      "https://www.aninews.in/category/world/",
      "https://www.aninews.in/category/sports/",
    ],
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
      "https://www.tribuneindia.com/news/india",
      "https://www.tribuneindia.com/news/world",
      "https://www.tribuneindia.com/news/sports",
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
    pages: [
      "https://www.firstpost.com/india/",
      "https://www.firstpost.com/world/",
      "https://www.firstpost.com/sports/",
    ],
    feeds: [
      "https://news.google.com/rss/search?q=site:firstpost.com+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
    ],
  },
  news18: {
    id: "news18",
    name: "News18",
    prior: 71,
    homepage: "https://www.news18.com/",
    pages: [
      "https://www.news18.com/india/",
      "https://www.news18.com/world/",
      "https://www.news18.com/sports/",
    ],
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
      "https://www.timesnownews.com/india",
      "https://www.timesnownews.com/world",
      "https://www.timesnownews.com/sports",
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
    pages: [
      "https://news.abplive.com/news/india",
      "https://news.abplive.com/news/world",
      "https://news.abplive.com/sports",
    ],
    feeds: [
      "https://news.google.com/rss/search?q=site:news.abplive.com+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
    ],
  },
  organiser: {
    id: "organiser",
    name: "Organiser",
    prior: 87,
    homepage: "https://organiser.org/",
    pages: [
      "https://organiser.org/category/national/",
      "https://organiser.org/category/world/",
      "https://organiser.org/category/sports/",
    ],
    feeds: [
      "https://news.google.com/rss/search?q=site:organiser.org+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
    ],
  },
};

export const OUTLET_LIST: Outlet[] = OUTLET_IDS.map((id) => OUTLETS[id]);
