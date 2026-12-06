import type { DayArticle } from "../src/lib/types";
import { resolveGoogleNewsUrls } from "./gnews";
import { isChallengePage } from "./listing";
import { fetchText, isGoogleNewsUrl } from "./rss";

const SKIP_LEAD =
  /subscribe|newsletter|advertisement|cookie|consent|sign in|log in|related (news|stories)|also read|share this|follow us|download (the )?app|advertorial|bookmark stories|outdated browser|click here to follow|stay updated with|preferred source|google discover|google news/i;

function decode(text: string): string {
  return text
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) =>
      String.fromCharCode(parseInt(n, 16)),
    );
}

function stripTags(html: string): string {
  return decode(html.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

function clipLead(text: string): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= 420) return t;
  const sentences = t.match(/[^.!?]+[.!?](?:['")\]]+)?(?:\s|$)/g);
  if (!sentences?.length) return `${t.slice(0, 380).trim()}…`;
  let out = "";
  let n = 0;
  for (const sentence of sentences) {
    if (out && (out + sentence).length > 420) break;
    out += sentence;
    n += 1;
    if (n >= 2 && out.length >= 160) break;
    if (n >= 3) break;
  }
  return out.trim() || `${t.slice(0, 380).trim()}…`;
}

function normalize(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function isHeadlineEcho(text: string, headline: string): boolean {
  const t = normalize(text);
  const h = normalize(headline);
  if (!h || !t) return false;
  if (t === h) return true;
  if (t.startsWith(h) && t.length - h.length < 56) return true;
  return false;
}

function looksLikeLead(text: string, headline: string): boolean {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length < 70) return false;
  if (isHeadlineEcho(t, headline)) return false;
  if (SKIP_LEAD.test(t)) return false;
  if (!/[.?!]/.test(t) && t.length < 140) return false;
  return /[a-z]/i.test(t);
}

function metaContent(html: string, names: string[]): string[] {
  const out: string[] = [];
  for (const name of names) {
    const re1 = new RegExp(
      `<meta[^>]+(?:name|property)=["']${name}["'][^>]+content=["']([^"']+)["']`,
      "i",
    );
    const re2 = new RegExp(
      `<meta[^>]+content=["']([^"']+)["'][^>]+(?:name|property)=["']${name}["']`,
      "i",
    );
    const hit = html.match(re1)?.[1] ?? html.match(re2)?.[1];
    if (hit) out.push(decode(hit));
  }
  return out;
}

/** og:description / twitter:description / meta description only — no article body. */
export function extractMetaDescription(html: string, headline: string): string {
  if (!html) return "";
  const head = html.slice(0, 80_000);
  for (const raw of metaContent(head, [
    "og:description",
    "twitter:description",
    "description",
  ])) {
    const lead = listingLead(raw, headline);
    if (lead) return lead;
  }
  return "";
}

export function listingLead(snippet: string, headline: string): string {
  const t = stripTags(snippet).replace(/\s+/g, " ").trim();
  if (!looksLikeLead(t, headline)) return "";
  return clipLead(t);
}

export function hasUsableSnippet(snippet: string, headline: string): boolean {
  return listingLead(snippet, headline).length >= 60 || snippet.trim().length >= 70;
}

async function metaFromArticle(url: string, headline: string): Promise<string> {
  if (!url.startsWith("https://")) return "";
  if (isGoogleNewsUrl(url)) return "";
  try {
    const html = await fetchText(url, 7000);
    if (isChallengePage(html)) return "";
    return extractMetaDescription(html, headline);
  } catch {
    return "";
  }
}

async function mapPool<T>(
  items: T[],
  limit: number,
  fn: (item: T) => Promise<void>,
): Promise<void> {
  let i = 0;
  const n = Math.min(limit, Math.max(items.length, 1));
  await Promise.all(
    Array.from({ length: n }, async () => {
      while (i < items.length) {
        const cur = i;
        i += 1;
        await fn(items[cur]);
      }
    }),
  );
}

export async function fillArticleLeads(
  articles: DayArticle[],
): Promise<DayArticle[]> {
  for (const article of articles) {
    article.snippet = listingLead(article.snippet, article.headline);
  }

  const gnews = articles.filter((article) => isGoogleNewsUrl(article.url));
  if (gnews.length) {
    const resolved = await resolveGoogleNewsUrls(gnews.map((article) => article.url));
    for (const article of gnews) {
      const dest = resolved.get(article.url);
      if (dest) article.url = dest;
    }
    console.info(
      `[newsdiff] google-news resolved ${resolved.size} of ${gnews.length} publisher URLs`,
    );
  }

  await mapPool(articles, 4, async (article) => {
    if (article.snippet.length >= 60) return;
    const lead = await metaFromArticle(article.url, article.headline);
    if (lead) article.snippet = lead;
  });
  return articles;
}
