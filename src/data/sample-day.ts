import type { OutletId } from "./outlets";

/**
 * Invented sample IST day: Thursday, 3 December 2026.
 * One coherent news cycle — not live ingest, not yesterday’s paper.
 *
 * articleOffset: small integer added to the outlet prior (see lib/rank.ts).
 * Offsets are chosen so a few neighbours swap vs a pure outlet-list order.
 */
export type SampleArticle = {
  outletId: OutletId;
  headline: string;
  snippet: string;
  url: string;
  /** Tiny left/right nudge; typically −8…+8. */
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
  isoDate: "2026-12-03",
  displayDate: "Thursday, 3 December 2026",
  timezone: "IST",
  label: "Sample day",
  standfirst:
    "Seven stories from one invented Indian news day, each laid out from more liberal to more conservative. Cards use sample scores — outlet prior plus a small article offset. Not AI ranked. No live ingest yet.",
} as const;

export const SAMPLE_TOPICS: SampleTopic[] = [
  {
    id: "delimitation",
    kicker: "Parliament & the Court",
    title: "Supreme Court says the Lok Sabha seat freeze cannot roll on past 2026",
    dek: "A Constitution Bench holds that any further freeze needs an amendment. Southern chief ministers call a Chennai conclave; the Union says population must decide.",
    articles: [
      {
        outletId: "theprint",
        articleOffset: 0,
        headline:
          "SC pulls the plug on the seat freeze — and the South is right to be furious",
        snippet:
          "The Bench did not ‘favour the North’. It refused to pretend a 1976 bargain is still law. Delimitation will now be a political fight about the Union itself, not a quiet extension in the fine print.",
        url: "https://theprint.in/opinion/",
      },
      {
        outletId: "wire",
        articleOffset: -2,
        headline:
          "Delimitation after 2026 would lock in a democracy of headcount, not of states",
        snippet:
          "If Lok Sabha seats track population without a federal safeguard, Tamil Nadu, Kerala and Karnataka pay for having slowed fertility. The Court’s ruling leaves that design choice to a Parliament the North already dominates.",
        url: "https://thewire.in/government",
      },
      {
        outletId: "scroll",
        articleOffset: 3,
        headline:
          "What the Supreme Court’s delimitation order actually changes — and what it does not",
        snippet:
          "Seat numbers stay frozen until the next law. What ended today is the fiction that the freeze can be stretched by ordinary statute. Here is the timeline the Election Commission now has to meet.",
        url: "https://scroll.in/topic/politics",
      },
      {
        outletId: "indianexpress",
        articleOffset: -7,
        headline:
          "A Union of states cannot be redrawn as a Union of populations alone",
        snippet:
          "The Court’s reading of the constitutional text is tight. The political answer still has to protect the compact that kept the South in the Republic. Seat shares are not a census residual.",
        url: "https://indianexpress.com/section/india/",
      },
      {
        outletId: "hindu",
        articleOffset: 6,
        headline:
          "Seat freeze cannot be extended by statute, Constitution Bench holds",
        snippet:
          "In a 4-1 opinion, the Bench directed the Election Commission to publish draft delimitation principles by March 2027. The dissent warned against rushing a process that will recast the Lok Sabha.",
        url: "https://www.thehindu.com/news/national/",
      },
      {
        outletId: "ndtv",
        articleOffset: 1,
        headline:
          "Southern CMs call Chennai conclave after Supreme Court delimitation ruling",
        snippet:
          "Tamil Nadu, Kerala and Karnataka will meet on Saturday. The Union law minister said population-based representation is the ‘constitutional default’, not a penalty for the South.",
        url: "https://www.ndtv.com/india",
      },
      {
        outletId: "toi",
        articleOffset: 5,
        headline:
          "One vote, one value: SC paves way for delimitation, Hindi belt set to gain seats",
        snippet:
          "Uttar Pradesh, Bihar and Rajasthan would add the most seats under a population formula, a working note circulated in North Block suggests. Officials say the 2026 census window is now live.",
        url: "https://timesofindia.indiatimes.com/india",
      },
      {
        outletId: "republic",
        articleOffset: -3,
        headline:
          "SC ends decades of freeze: population must decide Lok Sabha seats, says Court",
        snippet:
          "The ruling cuts through what the government called an ‘anti-democratic freeze’. Opposition leaders who cheered the 42nd Amendment’s bargain now want another decade of delay.",
        url: "https://www.republicworld.com/",
      },
      {
        outletId: "opindia",
        articleOffset: 1,
        headline:
          "The ‘South will lose’ scare after the delimitation ruling ignores the Constitution",
        snippet:
          "Article 81 is not a fertility bonus. States that grew faster are not villains; they are voters. The Court has asked Parliament to stop hiding behind a freeze that should have lapsed years ago.",
        url: "https://www.opindia.com/",
      },
      {
        outletId: "swarajya",
        articleOffset: 0,
        headline:
          "The freeze was a political bargain. The Court has returned delimitation to arithmetic",
        snippet:
          "Representation follows people. If the South wants a Senate-like check, it should argue for one in the open — not for another quiet extension of a 1970s ceasefire on seat numbers.",
        url: "https://swarajyamag.com/",
      },
    ],
  },
  {
    id: "gst-staples",
    kicker: "GST Council",
    title: "Packaged atta, rice and milk shift to 5% GST from 15 December",
    dek: "The finance ministry calls it winter relief for households. The Opposition calls it an overdue correction that still leaves the rest of the kitchen in higher slabs.",
    articles: [
      {
        outletId: "theprint",
        articleOffset: 2,
        headline:
          "A 5% slab on staples is not a food policy. It is a press release before winter",
        snippet:
          "Unpackaged grain was never the problem. Packaged brands were stuck at 12% while households had already moved to packets. Cutting the slab is fine. Selling it as inflation control is not.",
        url: "https://theprint.in/economy/",
      },
      {
        outletId: "scroll",
        articleOffset: -1,
        headline:
          "GST on packaged food: what moves to 5%, what stays expensive, and from when",
        snippet:
          "Atta, rice and milk products in packets drop a slab on 15 December. Namkeen, oils and most packaged spices do not. Retailers say shelf prices may take a billing cycle to catch up.",
        url: "https://scroll.in/topic/business",
      },
      {
        outletId: "indianexpress",
        articleOffset: -6,
        headline:
          "Staples to 5%: welcome, if the Council is done treating food as a revenue line",
        snippet:
          "Households should not need a December notification to eat. The Council still taxes too much of the thali at rates meant for durables. This cut is a start, not a kitchen reform.",
        url: "https://indianexpress.com/section/business/",
      },
      {
        outletId: "hindu",
        articleOffset: 5,
        headline:
          "GST on packaged atta, rice and milk products cut to 5%, notification says",
        snippet:
          "The change takes effect 15 December. Officials said the Council’s compensation math had room after stronger second-quarter collections. States were briefed on Wednesday evening.",
        url: "https://www.thehindu.com/business/",
      },
      {
        outletId: "ht",
        articleOffset: -5,
        headline:
          "Kitchen inflation: packaged staples to get cheaper as GST drops to 5%",
        snippet:
          "Delhi retailers expect a ₹4–8 fall on a 5 kg atta pack. The finance ministry said the move is aimed at households before winter, not at a wider GST overhaul.",
        url: "https://www.hindustantimes.com/india-news",
      },
      {
        outletId: "toi",
        articleOffset: 4,
        headline:
          "GST Diwali in December? Packaged atta, rice, milk products to get cheaper",
        snippet:
          "The 12-to-5 cut is the first slab change on food this year. North Indian kirana associations welcomed it; they asked for edible oil to be next.",
        url: "https://timesofindia.indiatimes.com/business",
      },
      {
        outletId: "indiatoday",
        articleOffset: 2,
        headline:
          "What the 5% GST on staples means for your monthly kirana bill",
        snippet:
          "We ran a 12-item basket. The notified items shave a little more than ₹90 off a typical urban monthly shop. Opposition MPs said the rest of the basket is untouched.",
        url: "https://www.indiatoday.in/business",
      },
      {
        outletId: "republic",
        articleOffset: 3,
        headline:
          "Govt delivers household relief: GST on packaged staples slashed to 5%",
        snippet:
          "The Opposition, which had demanded a cut for two years, walked out of the House anyway. The finance minister said critics cannot call every relief an ‘election sop’.",
        url: "https://www.republicworld.com/",
      },
    ],
  },
  {
    id: "electoral-rolls",
    kicker: "Lok Sabha",
    title: "Opposition walks out over a special intensive revision of electoral rolls",
    dek: "The government tables an SIR in Bihar, Maharashtra and Karnataka. The INDIA bloc calls it a back-door NRC; the Centre says it is about deleting duplicates.",
    articles: [
      {
        outletId: "wire",
        articleOffset: -4,
        headline:
          "A roll revision in three states is not housekeeping. It is a franchise fight",
        snippet:
          "Special intensive revisions have a history of knocking the poorest off the list. Doing this in Karnataka and Maharashtra, with Bihar, in the same window as delimitation talk is not a coincidence.",
        url: "https://thewire.in/politics",
      },
      {
        outletId: "theprint",
        articleOffset: 5,
        headline:
          "Walkout over voter rolls: the Opposition picked the right fight and the wrong day",
        snippet:
          "Duplicates are real. So is the fear of a purge. Parliament needed a clause-by-clause argument, not another emptied well. The Election Commission still has to publish the forms.",
        url: "https://theprint.in/politics/",
      },
      {
        outletId: "ndtv",
        articleOffset: -4,
        headline:
          "INDIA bloc walks out after government tables SIR of voter rolls in three states",
        snippet:
          "Congress said the paper looks like a ‘back-door NRC’. The law minister said the revision will delete duplicates and deceased voters, not citizens. Rajya Sabha takes it up Friday.",
        url: "https://www.ndtv.com/india-news",
      },
      {
        outletId: "indianexpress",
        articleOffset: 4,
        headline:
          "SIR in Bihar, Maharashtra, Karnataka: what the Election Commission paper actually says",
        snippet:
          "Booth-level officers get 60 days. Claims and objections follow. There is no citizenship questionnaire in the draft form, despite what Wednesday’s slogans claimed — and no independent audit either.",
        url: "https://indianexpress.com/section/political-pulse/",
      },
      {
        outletId: "indiatoday",
        articleOffset: -3,
        headline:
          "Parliament frozen again: voter-roll revision triggers the third walkout this session",
        snippet:
          "The Speaker adjourned the Lok Sabha till 2 pm. Ground report: in Patna, BLOs say they have not seen the new forms. In Pune, parties have already printed posters.",
        url: "https://www.indiatoday.in/india",
      },
      {
        outletId: "opindia",
        articleOffset: -5,
        headline:
          "Opposition walks out to stop a clean-up of voter rolls it knows is overdue",
        snippet:
          "Every party uses inflated rolls until the list is checked. The INDIA bloc’s ‘NRC’ cry is a way to keep ghost entries that have suited it in pockets of three states.",
        url: "https://www.opindia.com/",
      },
      {
        outletId: "republic",
        articleOffset: 4,
        headline:
          "Duplicate voters: government tables SIR, Opposition empties the House",
        snippet:
          "The Centre says millions of repeat entries survive from 2019. Leaders who demand ‘clean elections’ refused a discussion on the only paper that tries to do it this winter.",
        url: "https://www.republicworld.com/",
      },
      {
        outletId: "swarajya",
        articleOffset: -1,
        headline:
          "If the rolls are sacred, they can survive a special revision",
        snippet:
          "Franchise is a right. A list with the dead and the double-counted is not a rights document. The walkout treats scrutiny itself as communal — a habit that has to end before 2029.",
        url: "https://swarajyamag.com/",
      },
    ],
  },
  {
    id: "delhi-air",
    kicker: "Delhi-NCR",
    title: "GRAP-IV back as Delhi’s AQI crosses 450 at Anand Vihar",
    dek: "Junior classes move online. CAQM tightens construction and diesel curbs. Punjab’s stubble calendar and Delhi’s cars are both on the argument again.",
    articles: [
      {
        outletId: "wire",
        articleOffset: 2,
        headline:
          "GRAP-IV is not a policy. It is an annual admission that Delhi has none",
        snippet:
          "Every December the same order returns: stop building, stop diesel, stop children going to school. Farm fires are real. So is a city that still has no public transport the size of its car fleet.",
        url: "https://thewire.in/environment",
      },
      {
        outletId: "scroll",
        articleOffset: 4,
        headline:
          "GRAP-IV, explained: what is banned in Delhi-NCR from tonight",
        snippet:
          "Construction on most sites stops. BS-III petrol and BS-IV diesel cars stay off the road. Schools from nursery to Class V shift online. The order follows a 452 reading at Anand Vihar at 4 pm.",
        url: "https://scroll.in/topic/environment",
      },
      {
        outletId: "hindu",
        articleOffset: -1,
        headline:
          "CAQM reimposes GRAP-IV after Anand Vihar AQI crosses 450",
        snippet:
          "The Commission said winds had dropped below 5 km/h and Punjab’s remaining paddy residue fires were still visible on satellite. The Delhi government asked for more central CRPF for enforcement.",
        url: "https://www.thehindu.com/news/cities/Delhi/",
      },
      {
        outletId: "ndtv",
        articleOffset: -6,
        headline:
          "Delhi schools go online for juniors as GRAP-IV returns; AQI 450+",
        snippet:
          "Parents queued for N95 masks in Mayur Vihar. Doctors at AIIMS said paediatric OPD numbers were already up. The environment minister blamed ‘unfavourable meteorology’ and farm fires.",
        url: "https://www.ndtv.com/delhi-news",
      },
      {
        outletId: "toi",
        articleOffset: 3,
        headline:
          "Chokehold: Delhi AQI hits 450, GRAP-IV curbs back from midnight",
        snippet:
          "Only odd-even is off the table for now. Officials said they will watch Friday’s 6 am reading. Gurugram and Noida copy the construction halt; Ghaziabad will decide at 10 pm.",
        url: "https://timesofindia.indiatimes.com/city/delhi",
      },
      {
        outletId: "ht",
        articleOffset: -5,
        headline:
          "GRAP-IV in force: what NCR residents can and cannot do tomorrow",
        snippet:
          "Work-from-home is advised for government offices. Interstate diesel buses need a GRAP pass. The full order is on the CAQM site; resident welfare groups asked for park closures too.",
        url: "https://www.hindustantimes.com/cities/delhi-news",
      },
      {
        outletId: "indiatoday",
        articleOffset: 1,
        headline:
          "Delhi’s winter script: same smog, same GRAP, same blame game with Punjab",
        snippet:
          "Satellites still pick up fires. The city’s own trucks still idle. A week of GRAP-IV will clean the chart if the wind turns. It will not clean the next decade.",
        url: "https://www.indiatoday.in/cities/delhi",
      },
    ],
  },
  {
    id: "adelaide-test",
    kicker: "Border-Gavaskar Trophy",
    title: "India take a 2–0 lead in Adelaide, win by eight wickets",
    dek: "Bumrah takes five. Gill’s hundred in the chase ends the Test before tea on day four. Selectors now argue about the Perth XI.",
    articles: [
      {
        outletId: "theprint",
        articleOffset: 1,
        headline:
          "Adelaide was a bowling win that Gill had the manners to finish",
        snippet:
          "Five-fors travel. Hundreds on a wearing pitch travel further. The series lead is 2–0, which is also the moment Indian cricket starts selecting as if the job is done.",
        url: "https://theprint.in/sport/",
      },
      {
        outletId: "hindu",
        articleOffset: 2,
        headline:
          "Bumrah’s five-wicket haul sets up India’s eight-wicket win in Adelaide",
        snippet:
          "Australia were 147 all out in the second innings. Shubman Gill was unbeaten on 104 when the winning runs came through covers. The third Test in Perth begins 14 December.",
        url: "https://www.thehindu.com/sport/cricket/",
      },
      {
        outletId: "indianexpress",
        articleOffset: 3,
        headline:
          "2–0 in Australia: India’s attack did the hard yards, Gill did the flourish",
        snippet:
          "The visitors needed 198. They got there with eight wickets standing and a session to spare. Pat Cummins said the pitch ‘went’ after lunch; Rohit Sharma, in the box, called it a ‘complete game’.",
        url: "https://indianexpress.com/section/sports/",
      },
      {
        outletId: "ndtv",
        articleOffset: 2,
        headline:
          "India beat Australia by 8 wickets in Adelaide, lead series 2–0",
        snippet:
          "Bumrah 5/41. Gill 104 not out. Highlights and the presentation, including the Player of the Match, are on the broadcast and the NDTV sports desk.",
        url: "https://sports.ndtv.com/cricket",
      },
      {
        outletId: "toi",
        articleOffset: -2,
        headline:
          "Gill ton, Bumrah five-for: India crush Australia, 2–0 up Down Under",
        snippet:
          "The dressing room danced on the Adelaide outfield. Selectors will meet on the flight to Perth. A call on the third seamer is the only real debate left.",
        url: "https://timesofindia.indiatimes.com/sports/cricket",
      },
      {
        outletId: "indiatoday",
        articleOffset: -5,
        headline:
          "Why Adelaide may be the most complete Indian Test win of this tour",
        snippet:
          "Pace, patience, and a chase without panic. The magazine XI for Perth keeps the same attack and asks whether a second spinner is a luxury on a faster ground.",
        url: "https://www.indiatoday.in/sports/cricket",
      },
      {
        outletId: "ht",
        articleOffset: 4,
        headline:
          "India go 2–0 up as Gill hundred seals Adelaide before tea on day four",
        snippet:
          "Crowd figures were the best of the summer for a weekday. BCCI said the next Test is sold close to capacity. No injury flags from the physio tent.",
        url: "https://www.hindustantimes.com/cricket",
      },
      {
        outletId: "republic",
        articleOffset: -4,
        headline:
          "India dominate Adelaide: Bumrah, Gill script 2–0 series lead in Australia",
        snippet:
          "A foreign press box that came to write an Australian revival left talking about India’s depth. The team has not led 2–0 here in a decade of trying.",
        url: "https://www.republicworld.com/sports",
      },
    ],
  },
  {
    id: "lac-talks",
    kicker: "Foreign desk",
    title: "Special Representatives meet in Delhi; no joint statement on Depsang",
    dek: "Talks on a limited patrol understanding at the LAC ran late. MEA and Beijing put out separate lines. The maps, for now, stay in the room.",
    articles: [
      {
        outletId: "theprint",
        articleOffset: -1,
        headline:
          "No joint statement is the statement: Depsang is still the file that will not close",
        snippet:
          "A ‘limited patrol understanding’ without a map is a press line. The SRs met for six hours. If buffer zones are shrinking, Delhi should say so; if they are not, stop leaking that they might.",
        url: "https://theprint.in/diplomacy/",
      },
      {
        outletId: "hindu",
        articleOffset: 3,
        headline:
          "India, China Special Representatives hold talks in New Delhi on LAC",
        snippet:
          "The Ministry of External Affairs said the discussion was ‘frank and in-depth’. China’s statement mentioned ‘the situation in the border areas’ and a desire to ‘stabilise’ patrols. No date for a follow-up.",
        url: "https://www.thehindu.com/news/national/",
      },
      {
        outletId: "indianexpress",
        articleOffset: 1,
        headline:
          "Depsang on the table, maps off the communique: what the SR round actually produced",
        snippet:
          "Officials familiar with the briefing said both sides talked about a limited patrol protocol. They did not agree on coordinates. Troops remain in the same general areas as last winter.",
        url: "https://indianexpress.com/section/india/",
      },
      {
        outletId: "toi",
        articleOffset: 5,
        headline:
          "LAC talks in Delhi: India presses for Depsang patrols, China silent on maps",
        snippet:
          "Sources said India tabled a patrol calendar. The Chinese side asked for more time. MEA will brief a parliamentary panel next week.",
        url: "https://timesofindia.indiatimes.com/india",
      },
      {
        outletId: "republic",
        articleOffset: -6,
        headline:
          "India holds the line in SR talks; China leaves without a joint statement",
        snippet:
          "New Delhi refused a form of words that would have treated buffer zones as normal. A limited protocol may still come. Sovereignty is not a communique.",
        url: "https://www.republicworld.com/",
      },
      {
        outletId: "swarajya",
        articleOffset: -8,
        headline:
          "Talks without maps are how the LAC stays a Chinese talking point",
        snippet:
          "If Depsang is Indian, publish the patrol points. Strategic patience has a cost on the ridgeline. A second round that only ‘stabilises’ the status quo is a loss by another name.",
        url: "https://swarajyamag.com/",
      },
      {
        outletId: "opindia",
        articleOffset: 2,
        headline:
          "Beijing wanted a joint line on ‘stabilisation’. India did not give it one",
        snippet:
          "The separate statements tell you who needed the photo more. China can brief its press about peace; the PLA still sits where it sat. Delhi was right to keep the maps in the room.",
        url: "https://www.opindia.com/",
      },
    ],
  },
  {
    id: "dpdp-penalty",
    kicker: "Regulation",
    title: "Data Protection Board fines a major platform ₹210 crore over children’s data",
    dek: "The first large DPDP penalty lands. The company says it will appeal. Privacy groups wanted a bigger number; the IT ministry calls it proof the Act has teeth.",
    articles: [
      {
        outletId: "theprint",
        articleOffset: 3,
        headline:
          "₹210 crore is a headline. The DPDP test is whether the next case is faster",
        snippet:
          "A first penalty had to land somewhere. Children’s accounts were the cleanest file. If the Board now takes eighteen months on every adult-data complaint, platforms will treat this as a one-off.",
        url: "https://theprint.in/tech/",
      },
      {
        outletId: "wire",
        articleOffset: 1,
        headline:
          "A children’s-data fine that still leaves the rest of the DPDP Act untested",
        snippet:
          "The order is narrowly drawn: under-18 accounts, default settings, and a failure to delete. It does not touch targeted ads on adults, government requests, or the Act’s wide exemptions.",
        url: "https://thewire.in/tech",
      },
      {
        outletId: "scroll",
        articleOffset: -3,
        headline:
          "₹210 crore DPDP penalty: what the Board found, and what the company can still do",
        snippet:
          "The platform has 45 days to appeal at the TDSAT. The Board published a redacted order this evening. Age-gating, not the ad business, is the finding that will travel.",
        url: "https://scroll.in/topic/technology",
      },
      {
        outletId: "hindu",
        articleOffset: 2,
        headline:
          "Data Protection Board imposes ₹210-crore penalty for lapses on children’s data",
        snippet:
          "The order cites failure to obtain verifiable parental consent and to honour deletion requests. The company said it disagrees with the Board’s reading of ‘significant data fiduciary’ duties.",
        url: "https://www.thehindu.com/sci-tech/technology/",
      },
      {
        outletId: "ndtv",
        articleOffset: 4,
        headline:
          "First big DPDP fine: ₹210 crore on social platform over kids’ accounts",
        snippet:
          "The IT minister said the Act ‘is not a paper tiger’. Opposition MPs said the amount is small relative to India revenue. The company will issue a note to users on Friday.",
        url: "https://www.ndtv.com/india-news",
      },
      {
        outletId: "indiatoday",
        articleOffset: -8,
        headline:
          "DPDP’s first bite: why the Board started with children, and why firms should worry",
        snippet:
          "Children’s data is the easiest case to explain to a court. Fiduciaries watching this order should assume the Board will reuse the same template on consent logs next.",
        url: "https://www.indiatoday.in/technology",
      },
      {
        outletId: "ht",
        articleOffset: 3,
        headline:
          "₹210 crore fine: what Indian users of the platform should do now",
        snippet:
          "Parents can still request deletion under the order. The company app will show a prompt, a person familiar with the product said. No requirement, yet, to log every user out.",
        url: "https://www.hindustantimes.com/india-news",
      },
      {
        outletId: "opindia",
        articleOffset: 3,
        headline:
          "Privacy activists wanted a scalping. The Board issued a fine — and that is how law works",
        snippet:
          "Every new regulator is asked to perform anger. ₹210 crore is not theatre; it is a number a company can appeal. The DPDP Act was meant to police platforms, not to feed a boycott.",
        url: "https://www.opindia.com/",
      },
    ],
  },
];
