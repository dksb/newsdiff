import type { DayArticle } from "../src/lib/types";
import { isChallengePage } from "./listing";
import { fetchText } from "./rss";

const SKIP_LEAD =
  /subscribe|newsletter|advertisement|cookie|consent|sign in|log in|related (news|stories)|also read|share this|follow us|download (the )?app|advertorial|bookmark stories|outdated browser|click here to follow|stay updated with the latest/i;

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

export function extractLead(html: string, headline: string): string {
  if (!html || html.length < 800) return "";
  const cleaned = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ");
  const scope =
    cleaned.match(/<article\b[\s\S]{200,180000}<\/article>/i)?.[0] ??
    cleaned.match(
      /<(?:div|section)[^>]*(?:article-body|story-content|article__content|story__content|td-post-content|articleBody)[^>]*>[\s\S]{200,180000}<\/(?:div|section)>/i,
    )?.[0] ??
    cleaned;
  const paragraphs = [...scope.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map(
    (m) => stripTags(m[1]),
  );
  for (const p of paragraphs) {
    if (!looksLikeLead(p, headline)) continue;
    return clipLead(p);
  }
  return "";
}

export function listingLead(snippet: string, headline: string): string {
  const t = snippet.replace(/\s+/g, " ").trim();
  if (!looksLikeLead(t, headline)) return "";
  return clipLead(t);
}

async function leadFromArticle(url: string, headline: string): Promise<string> {
  if (!url.startsWith("https://")) return "";
  if (/news\.google\.com/i.test(url)) return "";
  try {
    const html = await fetchText(url, 7000);
    if (isChallengePage(html)) return "";
    return extractLead(html, headline);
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
  await mapPool(articles, 4, async (article) => {
    if (article.snippet.length >= 60) return;
    const lead = await leadFromArticle(article.url, article.headline);
    if (lead) article.snippet = lead;
  });
  return articles;
}
