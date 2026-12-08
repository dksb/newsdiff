import type { OutletId } from "./outlets";

/**
 * Sample IST day built from real outlet articles (Tuesday, 8 December 2026).
 * Headlines, snippets, and URLs are taken from the publishers.
 *
 * articleOffset: small integer added to the outlet prior (see lib/rank.ts).
 */
export type SampleArticle = {
  outletId: OutletId;
  headline: string;
  snippet: string;
  url: string;
  articleOffset: number;
};

export type SampleTopic = {
  id: string;
  kicker: string;
  title: string;
  dek: string;
  articles: SampleArticle[];
};

export const SAMPLE_DAY = {
  isoDate: "2026-12-08",
  displayDate: "Tuesday, 8 December 2026",
  timezone: "IST",
  label: "Sample day",
  standfirst:
    "Every news source has a perspective. See how the same story is told across the spectrum, so you can think for yourself, not through someone else's lens.",
} as const;

export const SAMPLE_TOPICS: SampleTopic[] = [
  {
    id: "delimitation",
    kicker: "Parliament",
    title: "Opposition alliances crack after MPs split on the delimitation bills.",
    dek: "A TMC MP is arrested, an AAP MP reports threats, and Congress cuts its Bihar tie with the RJD after three MPs backed the bills.",
    articles: [
      {
        outletId: "scroll",
        articleOffset: 2,
        headline:
          "ED arrests TMC MP in money laundering case, party links it to his vote against delimitation",
        snippet:
          "The central agency alleged that a newspaper owned by the legislator inflated its circulation figures to secure advertisements from the West Bengal government.",
        url: "https://scroll.in/latest/1097604/ed-arrests-tmc-mp-in-money-laundering-case-party-links-it-to-his-vote-against-delimitation",
      },
      {
        outletId: "hindu",
        articleOffset: 0,
        headline:
          "Suspended AAP MP Kang seeks the Speaker's intervention after threats over the Delimitation Bill",
        snippet:
          "AAP MP Kang asked Lok Sabha Speaker Om Birla to safeguard Parliament's independence and his safety after he voted for the Delimitation Bill.",
        url: "https://www.thehindu.com/news/national/suspended-aap-mp-kang-seeks-lok-sabha-speakers-intervention-citing-threats-after-voting-for-delimitation-bill/article71790036.ece",
      },
      {
        outletId: "ndtv",
        articleOffset: 3,
        headline:
          "Rahul Gandhi endorses Youth Congress “traitor” posts aimed at former allies",
        snippet:
          "Rahul Gandhi is learnt to have patted the backs of those who had been detained and encouraged them to continue their protests after the delimitation vote.",
        url: "https://www.ndtv.com/india-news/delimitation-vote-keep-at-it-rahul-gandhi-backs-youth-congress-traitor-posts-for-ex-allies-dmk-ncp-sp-rjd-12434415",
      },
      {
        outletId: "indiatoday",
        articleOffset: -4,
        headline:
          "Piyush Goyal discusses the delimitation bill, women's reservation, and India-US trade talks",
        snippet:
          "The Union minister stressed protection for agricultural sectors while highlighting export growth, and addressed the delimitation bill and women's reservation in the same remarks.",
        url: "https://www.indiatoday.in/india/video/union-minister-piyush-goyal-on-delimitation-bill-womens-reservation-and-india-us-trade-talks-ytvd-3056802-2026-12-08",
      },
      {
        outletId: "republic",
        articleOffset: 1,
        headline:
          "ED arrests TMC MP Nadimul Haque in a ₹60-crore case tied to a delimitation-vote row",
        snippet:
          "The Enforcement Directorate arrest of the Trinamool MP has triggered a political fight over his vote on the Delimitation Bill and a newspaper's circulation figures.",
        url: "https://www.republicworld.com/india/ed-arrests-tmc-mp-nadimul-haque-in-rs-60-crore-case-what-does-urdu-newspaper-inflated-circulation-and-delimitation-vote-have-to-do-with-it-2026-12-07-142749",
      },
      {
        outletId: "swarajya",
        articleOffset: 2,
        headline:
          "Bihar Congress ends its nearly 30-year tie-up with the RJD after three MPs back delimitation bills",
        snippet:
          "State Congress chief Rajesh Ram announced the split on Monday, after Misa Bharti and two other MPs voted with the government on the delimitation bills.",
        url: "https://swarajyamag.com/news-brief/bihar-congress-ends-nearly-30-year-tie-up-with-rjd-after-misa-bharti-two-other-mps-back-delimitation-bills",
      },
      {
        outletId: "opindia",
        articleOffset: 3,
        headline:
          "Congress dumps the RJD over the delimitation row as the INDIA bloc's unity frays",
        snippet:
          "The Bihar Congress break with the RJD followed three of its MPs backing the delimitation bills, a split the party presents as a stand on principle.",
        url: "https://www.opindia.com/2026/12/congress-dumps-rjd-over-delimitation-row-how-the-indi-blocs-unity-crumbles-when-political-convenience-takes-precedence/",
      },
    ],
  },
  {
    id: "national-herald",
    kicker: "Courts",
    title:
      "The National Herald trial can resume after Subramanian Swamy withdraws his High Court plea.",
    dek: "The Delhi High Court allowed the withdrawal, which clears the way for the trial court to proceed against Sonia Gandhi and Rahul Gandhi.",
    articles: [
      {
        outletId: "scroll",
        articleOffset: -2,
        headline: "National Herald case: trial against Rahul and Sonia Gandhi to resume",
        snippet:
          "This came after Subramanian Swamy withdrew an appeal seeking to bring additional material on record in his complaint against the Congress leaders.",
        url: "https://scroll.in/latest/1097620/national-herald-case-trial-against-rahul-sonia-gandhi-to-resume",
      },
      {
        outletId: "hindu",
        articleOffset: 1,
        headline:
          "National Herald case: Subramanian Swamy withdraws plea in the Delhi High Court against Sonia and Rahul",
        snippet:
          "The Delhi High Court allowed Subramanian Swamy to withdraw the plea, paving the way for trial-court proceedings.",
        url: "https://www.thehindu.com/news/national/national-herald-case-subramanian-swamy-withdraws-plea-in-delhi-hc-against-sonia-rahul/article71791050.ece",
      },
      {
        outletId: "indiatoday",
        articleOffset: -3,
        headline:
          "National Herald trial against Sonia and Rahul Gandhi may resume as Swamy withdraws his plea",
        snippet:
          "Subramanian Swamy appeared before Justice Sachin Datta to withdraw his 2021 appeal challenging the trial court's rejection of additional evidence.",
        url: "https://www.indiatoday.in/india/story/national-herald-case-subramanian-swamy-withdraws-plea-against-sonia-rahul-gandhi-delhi-high-court-3056805-2026-12-08",
      },
    ],
  },
  {
    id: "ugc-equity",
    kicker: "Campus",
    title:
      "The Centre will review the UGC equity rules while the Supreme Court stay remains in force.",
    dek: "A panel has eight weeks to report, after the court stayed the 2026 regulations amid campus protests.",
    articles: [
      {
        outletId: "scroll",
        articleOffset: 0,
        headline:
          "Centre says a UGC panel is reviewing equity rules, and the Supreme Court expects a report in eight weeks",
        snippet:
          "The court had stayed the 2026 University Grants Commission Promotion of Equity in Higher Education Institutions Regulations in January amid protests.",
        url: "https://scroll.in/latest/1097608/centre-says-ugc-panel-reviewing-equity-rules-sc-expects-report-in-eight-weeks",
      },
      {
        outletId: "republic",
        articleOffset: 2,
        headline:
          "UGC equity rules stay in place under a Supreme Court stay as the Centre forms a review panel",
        snippet:
          "The Centre has formed a panel to review the 2026 equity rules, and stakeholders have eight weeks to raise concerns.",
        url: "https://www.republicworld.com/india/ugc-equity-rules-under-supreme-court-stay-centre-forms-review-panel-stakeholders-to-get-8-weeks-to-raise-concerns-2026-12-07-142752",
      },
    ],
  },
  {
    id: "farmers",
    kicker: "Land",
    title: "Tamil Nadu farmers keep up land protests against an airport and a SIPCOT park.",
    dek: "A thousand-day sit-in against an airport continues, while villagers near Tindivanam demand that a SIPCOT land take be scrapped.",
    articles: [
      {
        outletId: "wire",
        articleOffset: -2,
        headline:
          "In Tamil Nadu, farmers are locked in a 1,000-day protest against an airport",
        snippet:
          "The proposed airport would cost entire villages their livelihoods, and the region's biodiversity is likely to be hit, but the protests have largely been ignored.",
        url: "https://thewire.in/special/in-tamil-nadu-farmers-are-locked-in-a-1000-day-protest-against-an-airport",
      },
      {
        outletId: "theprint",
        articleOffset: 1,
        headline:
          "Farmers protest SIPCOT land acquisition near Tindivanam and demand the project be scrapped",
        snippet:
          "Farmers and residents of Thenkodipakkam staged a protest at the collector's office against taking fertile agricultural land for a SIPCOT project.",
        url: "https://theprint.in/india/farmers-protest-against-sipcot-land-acquisition-near-tindivanam-demand-project-be-scrapped/3120815/",
      },
      {
        outletId: "indianexpress",
        articleOffset: -1,
        headline: "Rising costs, stagnating wages: why workers are protesting in India",
        snippet:
          "Noida and Manesar have seen protests over wages in recent days, driven by delays in wage hikes and confusion over the new labour codes.",
        url: "https://indianexpress.com/article/explained/rising-costs-stagnating-wages-why-workers-are-protesting-in-india-10636950/",
      },
    ],
  },
  {
    id: "defence",
    kicker: "Defence",
    title:
      "India tests a homegrown attack drone as a private consortium wins the stealth-fighter contract.",
    dek: "ThePrint reports a KAL loitering-munition test with an Oman export deal, while Swarajya says Bharat Forge beat Tata and L&T for the fifth-generation fighter.",
    articles: [
      {
        outletId: "theprint",
        articleOffset: 0,
        headline:
          "India tests a homegrown KAL attack drone, with an Oman export deal in the bag",
        snippet:
          "KAL belongs to a growing category of one-way attack drones, alongside Iran's Shahed-136, Russia's Geran-2, and the US LUCAS system.",
        url: "https://theprint.in/defence/loitering-munition-push-india-tests-homegrown-kal-attack-drone-oman-export-deal-in-the-bag/3120630/",
      },
      {
        outletId: "swarajya",
        articleOffset: 2,
        headline:
          "A Bharat Forge-led consortium wins the contract to develop India's indigenous fifth-generation stealth fighter",
        snippet:
          "The consortium, with BEML and Data Patterns as partners, beat Tata and L&T for the stealth-fighter development contract.",
        url: "https://swarajyamag.com/news-brief/bharat-forge-led-consortium-beats-tata-lt-to-build-indias-indigenous-fifth-generation-stealth-fighter",
      },
    ],
  },
  {
    id: "ayodhya",
    kicker: "Uttar Pradesh",
    title:
      "Akhilesh Yadav goes to the Ram Mandir, and Yogi Adityanath tells him to apologise first.",
    dek: "The Samajwadi Party chief offered prayers at Hanuman Garhi and the Ram Janmabhoomi temples amid a row over the 1990 police firing.",
    articles: [
      {
        outletId: "indiatoday",
        articleOffset: -2,
        headline:
          "Akhilesh and Dimple Yadav visit Ayodhya temples amid protests over the 1990 police firing",
        snippet:
          "The couple prayed at Hanuman Garhi and the Ram Janmabhoomi temples, a visit that has stirred talk about the Samajwadi Party's position ahead of the 2027 Assembly elections.",
        url: "https://www.indiatoday.in/india/video/akhilesh-yadav-and-dimple-yadav-visit-ayodhya-for-prayers-at-hanuman-garhi-and-ram-janmabhoomi-temples-ytvd-3056884-2026-12-08",
      },
      {
        outletId: "swarajya",
        articleOffset: 3,
        headline:
          "Yogi Adityanath tells Akhilesh Yadav to apologise for the 1990 kar sevak firing first",
        snippet:
          "Akhilesh Yadav announced he was leaving for Ayodhya to offer prayers at the Ram Mandir, prompting the Uttar Pradesh chief minister's demand for an apology.",
        url: "https://swarajyamag.com/news-brief/apologise-for-1990-kar-sevak-firing-first-yogi-adityanath-tells-akhilesh-yadav-as-latter-heads-to-ram-mandir",
      },
    ],
  },
  {
    id: "biennale",
    kicker: "Culture",
    title:
      "The Prime Minister tells Biennale guests that India's art lives in everyday life.",
    dek: "At India Biennale '26 he said the country is known for artistic originality, and asked visitors to walk through villages, old streets, and festivals.",
    articles: [
      {
        outletId: "indianexpress",
        articleOffset: 0,
        headline:
          "India is known for artistic originality and creativity, and should share these with the world, PM Modi says",
        snippet:
          "The Prime Minister said 108 is a significant number in India's cultural ethos, and that nearly 1.25 lakh people have visited the event since 4 December.",
        url: "https://indianexpress.com/article/india/pm-modi-india-artistic-originality-creativity-global-stage-10995745/",
      },
      {
        outletId: "republic",
        articleOffset: 2,
        headline:
          "PM Modi urges international guests at India Biennale '26 to explore everyday life",
        snippet:
          "He asked visitors to travel through villages, walk old city streets, and experience festivals if they wish to understand India's creative spirit.",
        url: "https://www.republicworld.com/india/india-known-for-its-artistic-originality-creativity-pm-modi-urges-international-guests-at-india-biennale-26-to-explore-indias-everyday-life-2026-12-07-142748",
      },
    ],
  },
];
