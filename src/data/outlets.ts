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
 * | Newslaundry     |    14 |
 * | Al Jazeera      |    16 |
 * | Scroll          |    18 |
 * | The Quint       |    21 |
 * | Bar and Bench   |    23 |
 * | News Minute     |    25 |
 * | LiveLaw         |    26 |
 * | The Hindu       |    28 |
 * | The Telegraph   |    31 |
 * | Outlook         |    34 |
 * | BBC India       |    36 |
 * | Indian Express  |    38 |
 * | The Federal     |    40 |
 * | Deccan Herald   |    43 |
 * | NDTV            |    44 |
 * | New Indian Exp. |    47 |
 * | Mint            |    49 |
 * | ANI             |    51 |
 * | Moneycontrol    |    52 |
 * | The Ken         |    53 |
 * | Times of India  |    54 |
 * | Economic Times  |    56 |
 * | The Tribune     |    57 |
 * | Free Press Jrnl |    59 |
 * | Hindustan Times |    60 |
 * | News9           |    66 |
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
  "newslaundry",
  "aljazeera",
  "scroll",
  "quint",
  "barandbench",
  "newsminute",
  "livelaw",
  "hindu",
  "telegraph",
  "outlook",
  "bbc",
  "indianexpress",
  "federal",
  "deccanherald",
  "ndtv",
  "newindianexpress",
  "mint",
  "ani",
  "moneycontrol",
  "theken",
  "toi",
  "economictimes",
  "tribune",
  "fpj",
  "ht",
  "news9",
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
  /** India, World, Sports, Business, and Entertainment listing pages. HTML ingest is primary. */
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
      "https://theprint.in/business/",
      "https://theprint.in/entertainment/",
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
  newslaundry: {
    id: "newslaundry",
    name: "Newslaundry",
    prior: 14,
    homepage: "https://www.newslaundry.com/",
    pages: ["https://www.newslaundry.com/"],
    feeds: [
      "https://www.newslaundry.com/feed",
      "https://news.google.com/rss/search?q=site:newslaundry.com+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
    ],
  },
  aljazeera: {
    id: "aljazeera",
    name: "Al Jazeera",
    prior: 16,
    homepage: "https://www.aljazeera.com/",
    pages: ["https://www.aljazeera.com/where/india/"],
    feeds: [
      "https://news.google.com/rss/search?q=site:aljazeera.com+india+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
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
      "https://scroll.in/category/76/business-and-economy",
      "https://scroll.in/category/77/culture",
    ],
    feeds: [
      "https://news.google.com/rss/search?q=site:scroll.in+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
    ],
  },
  quint: {
    id: "quint",
    name: "The Quint",
    prior: 21,
    homepage: "https://www.thequint.com/",
    pages: [
      "https://www.thequint.com/news/india",
      "https://www.thequint.com/news/world",
      "https://www.thequint.com/sports",
      "https://www.thequint.com/news/business",
      "https://www.thequint.com/entertainment",
    ],
    feeds: [
      "https://www.thequint.com/feed",
      "https://news.google.com/rss/search?q=site:thequint.com+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
    ],
  },
  barandbench: {
    id: "barandbench",
    name: "Bar and Bench",
    prior: 23,
    homepage: "https://www.barandbench.com/",
    pages: [
      "https://www.barandbench.com/",
      "https://www.barandbench.com/news",
    ],
    feeds: [
      "https://www.barandbench.com/feed",
      "https://news.google.com/rss/search?q=site:barandbench.com+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
    ],
  },
  newsminute: {
    id: "newsminute",
    name: "The News Minute",
    prior: 25,
    homepage: "https://www.thenewsminute.com/",
    pages: [
      "https://www.thenewsminute.com/",
      "https://www.thenewsminute.com/news",
      "https://www.thenewsminute.com/sports",
      "https://www.thenewsminute.com/business",
      "https://www.thenewsminute.com/flix",
    ],
    feeds: [
      "https://news.google.com/rss/search?q=site:thenewsminute.com+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
    ],
  },
  livelaw: {
    id: "livelaw",
    name: "LiveLaw",
    prior: 26,
    homepage: "https://www.livelaw.in/",
    pages: [
      "https://www.livelaw.in/news-updates",
      "https://www.livelaw.in/top-stories",
    ],
    feeds: [
      "https://news.google.com/rss/search?q=site:livelaw.in+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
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
      "https://www.thehindu.com/business/",
      "https://www.thehindu.com/entertainment/",
    ],
    feeds: [
      "https://www.thehindu.com/news/national/feeder/default.rss",
      "https://www.thehindu.com/news/international/feeder/default.rss",
      "https://www.thehindu.com/sport/feeder/default.rss",
      "https://www.thehindu.com/business/feeder/default.rss",
      "https://www.thehindu.com/entertainment/feeder/default.rss",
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
      "https://indianexpress.com/section/business/",
      "https://indianexpress.com/section/entertainment/",
    ],
    feeds: [
      "https://indianexpress.com/section/india/feed/",
      "https://indianexpress.com/section/world/feed/",
      "https://indianexpress.com/section/sports/feed/",
      "https://indianexpress.com/section/business/feed/",
      "https://indianexpress.com/section/entertainment/feed/",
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
      "https://timesofindia.indiatimes.com/business",
      "https://timesofindia.indiatimes.com/entertainment",
    ],
    feeds: [
      "https://timesofindia.indiatimes.com/rssfeeds/-2128936835.cms",
      "https://timesofindia.indiatimes.com/rssfeedstopstories.cms",
    ],
  },
  economictimes: {
    id: "economictimes",
    name: "Economic Times",
    prior: 56,
    homepage: "https://economictimes.indiatimes.com/",
    pages: [
      "https://economictimes.indiatimes.com/news/india",
      "https://economictimes.indiatimes.com/news/international",
      "https://economictimes.indiatimes.com/news/sports",
      "https://economictimes.indiatimes.com/markets",
      "https://economictimes.indiatimes.com/magazines/panache/entertainment",
    ],
    feeds: [
      "https://economictimes.indiatimes.com/rssfeedsdefault.cms",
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
      "https://www.indiatoday.in/business",
      "https://www.indiatoday.in/entertainment",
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
      "https://www.republicworld.com/business",
      "https://www.republicworld.com/entertainment",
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
      "https://swarajyamag.com/section/economy",
      "https://swarajyamag.com/section/culture",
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
      "https://www.outlookindia.com/business",
      "https://www.outlookindia.com/art-entertainment",
    ],
    feeds: [
      "https://news.google.com/rss/search?q=site:outlookindia.com+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
    ],
  },
  bbc: {
    id: "bbc",
    name: "BBC India",
    prior: 36,
    homepage: "https://www.bbc.com/news/world/asia/india",
    pages: ["https://www.bbc.com/news/world/asia/india"],
    feeds: [
      "https://feeds.bbci.co.uk/news/world/asia/india/rss.xml",
      "https://news.google.com/rss/search?q=site:bbc.com+india+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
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
      "https://thefederal.com/category/business",
      "https://thefederal.com/category/entertainment",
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
      "https://www.deccanherald.com/business",
      "https://www.deccanherald.com/entertainment",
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
      "https://www.newindianexpress.com/business",
      "https://www.newindianexpress.com/entertainment",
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
      "https://www.livemint.com/companies",
      "https://www.livemint.com/mint-lounge",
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
      "https://www.aninews.in/category/business/",
      "https://www.aninews.in/category/entertainment/",
    ],
    feeds: [
      "https://news.google.com/rss/search?q=site:aninews.in+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
    ],
  },
  moneycontrol: {
    id: "moneycontrol",
    name: "Moneycontrol",
    prior: 52,
    homepage: "https://www.moneycontrol.com/",
    pages: [
      "https://www.moneycontrol.com/news/india/",
      "https://www.moneycontrol.com/news/world/",
      "https://www.moneycontrol.com/news/sports/",
      "https://www.moneycontrol.com/news/business/",
      "https://www.moneycontrol.com/news/trends/entertainment/",
    ],
    feeds: [
      "https://news.google.com/rss/search?q=site:moneycontrol.com+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
    ],
  },
  theken: {
    id: "theken",
    name: "The Ken",
    prior: 53,
    homepage: "https://the-ken.com/",
    pages: [],
    feeds: [
      "https://the-ken.com/feed/",
      "https://news.google.com/rss/search?q=site:the-ken.com+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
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
      "https://www.tribuneindia.com/news/business",
      "https://www.tribuneindia.com/news/entertainment",
    ],
    feeds: [
      "https://news.google.com/rss/search?q=site:tribuneindia.com+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
    ],
  },
  fpj: {
    id: "fpj",
    name: "Free Press Journal",
    prior: 59,
    homepage: "https://www.freepressjournal.in/",
    pages: [
      "https://www.freepressjournal.in/india",
      "https://www.freepressjournal.in/world",
      "https://www.freepressjournal.in/sports",
      "https://www.freepressjournal.in/business",
      "https://www.freepressjournal.in/entertainment",
    ],
    feeds: [
      "https://news.google.com/rss/search?q=site:freepressjournal.in+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
    ],
  },
  news9: {
    id: "news9",
    name: "News9",
    prior: 66,
    homepage: "https://www.news9live.com/",
    pages: [
      "https://www.news9live.com/india",
      "https://www.news9live.com/world",
      "https://www.news9live.com/sports",
      "https://www.news9live.com/business",
      "https://www.news9live.com/entertainment",
    ],
    feeds: [
      "https://news.google.com/rss/search?q=site:news9live.com+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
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
      "https://www.timesnownews.com/business-economy",
      "https://www.timesnownews.com/entertainment",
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
      "https://news.abplive.com/business",
      "https://news.abplive.com/entertainment",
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
