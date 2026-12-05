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
};

export const OUTLETS: Record<OutletId, Outlet> = {
  theprint: {
    id: "theprint",
    name: "ThePrint",
    prior: 4,
    homepage: "https://theprint.in/",
  },
  wire: {
    id: "wire",
    name: "The Wire",
    prior: 12,
    homepage: "https://thewire.in/",
  },
  scroll: {
    id: "scroll",
    name: "Scroll",
    prior: 18,
    homepage: "https://scroll.in/",
  },
  hindu: {
    id: "hindu",
    name: "The Hindu",
    prior: 28,
    homepage: "https://www.thehindu.com/",
  },
  indianexpress: {
    id: "indianexpress",
    name: "Indian Express",
    prior: 38,
    homepage: "https://indianexpress.com/",
  },
  ndtv: {
    id: "ndtv",
    name: "NDTV",
    prior: 44,
    homepage: "https://www.ndtv.com/",
  },
  toi: {
    id: "toi",
    name: "Times of India",
    prior: 54,
    homepage: "https://timesofindia.indiatimes.com/",
  },
  ht: {
    id: "ht",
    name: "Hindustan Times",
    prior: 60,
    homepage: "https://www.hindustantimes.com/",
  },
  indiatoday: {
    id: "indiatoday",
    name: "India Today",
    prior: 68,
    homepage: "https://www.indiatoday.in/",
  },
  republic: {
    id: "republic",
    name: "Republic",
    prior: 82,
    homepage: "https://www.republicworld.com/",
  },
  opindia: {
    id: "opindia",
    name: "OpIndia",
    prior: 90,
    homepage: "https://www.opindia.com/",
  },
  swarajya: {
    id: "swarajya",
    name: "Swarajya",
    prior: 96,
    homepage: "https://swarajyamag.com/",
  },
};

export const OUTLET_LIST: Outlet[] = OUTLET_IDS.map((id) => OUTLETS[id]);
