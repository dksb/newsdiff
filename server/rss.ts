import type { OutletId } from "../src/data/outlets";
import { isUsablePhoto } from "./photo";

export const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36";

export function isGoogleNewsUrl(url: string): boolean {
  return /news\.google\.com/i.test(url);
}

export function isBlockedError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return /HTTP (401|403|429|451)\b/.test(msg);
}

export type RssItem = {
  outletId: OutletId;
  title: string;
  snippet: string;
  url: string;
  published: Date | null;
  imageUrl?: string;
};

function decode(text: string): string {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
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
  let text = decode(html);
  for (let i = 0; i < 3; i++) {
    text = text
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ");
    text = decode(text);
  }
  return text.replace(/\s+/g, " ").trim();
}

function tagText(block: string, tag: string): string {
  const cdata = block.match(
    new RegExp(`<${tag}[^>]*><!\\[CDATA\\[([\\s\\S]*?)\\]\\]></${tag}>`, "i"),
  );
  if (cdata) return decode(cdata[1]).trim();
  const plain = block.match(
    new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "i"),
  );
  return plain ? stripTags(plain[1]) : "";
}

function attr(block: string, tag: string, name: string): string {
  const re = new RegExp(`<${tag}[^>]*\\s${name}="([^"]+)"`, "i");
  const m = block.match(re);
  return m ? decode(m[1]) : "";
}

function firstHttp(candidates: string[]): string {
  for (const c of candidates) {
    const u = c.trim();
    if (/^https?:\/\//i.test(u)) return u;
  }
  return "";
}

function mediaImage(block: string): string | undefined {
  const urls = [
    attr(block, "media:content", "url"),
    attr(block, "media:thumbnail", "url"),
    attr(block, "enclosure", "url"),
  ];
  const enclosureType = attr(block, "enclosure", "type");
  if (enclosureType && !enclosureType.startsWith("image")) {
    urls[2] = "";
  }
  const hit = urls.find((u) => isUsablePhoto(u));
  return hit;
}

function googleNewsUrl(block: string): string {
  const desc = block.match(
    /<description[^>]*>([\s\S]*?)<\/description>/i,
  )?.[1];
  if (!desc) return "";
  const decoded = decode(desc);
  const hrefs = [...decoded.matchAll(/href="(https?:\/\/[^"]+)"/gi)].map(
    (m) => m[1],
  );
  const real = hrefs.find(
    (h) => !/news\.google\.com|google\.com\/rss/i.test(h),
  );
  return real || "";
}

function parseDate(raw: string): Date | null {
  if (!raw) return null;
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function parseRss(xml: string, outletId: OutletId): RssItem[] {
  const items: RssItem[] = [];
  const blocks = xml.match(/<item\b[\s\S]*?<\/item>/gi) ?? [];
  for (const block of blocks) {
    const title = tagText(block, "title");
    const rawSnippet =
      tagText(block, "description") || tagText(block, "content:encoded");
    const googleUrl = googleNewsUrl(block);
    const url = firstHttp([
      googleUrl,
      tagText(block, "link"),
      tagText(block, "guid"),
      attr(block, "link", "href"),
    ]);
    const snippet = /google news|full coverage|view full coverage/i.test(rawSnippet)
      ? ""
      : rawSnippet;
    const published = parseDate(
      tagText(block, "pubDate") ||
        tagText(block, "dc:date") ||
        tagText(block, "published"),
    );
    if (!title || !url) continue;
    items.push({
      outletId,
      title,
      snippet: snippet.slice(0, 400),
      url,
      published,
      imageUrl: mediaImage(block),
    });
  }
  return items;
}

export async function fetchText(url: string, timeoutMs = 14000): Promise<string> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: {
        "User-Agent": UA,
        Accept: "application/rss+xml, application/xml, text/xml, text/html, */*",
        "Accept-Language": "en-IN,en;q=0.9",
      },
      redirect: "follow",
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(t);
  }
}

export function looksLikeRss(text: string): boolean {
  const head = text.slice(0, 800).toLowerCase();
  return (
    head.includes("<rss") ||
    head.includes("<rdf:rdf") ||
    head.includes("<feed") ||
    head.includes("<item")
  );
}

const OG_RE =
  /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i;
const OG_RE_REV =
  /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i;

export function extractOgImage(html: string): string | undefined {
  const m = html.match(OG_RE) || html.match(OG_RE_REV);
  const url = m?.[1]?.trim();
  if (url && /^https?:\/\//i.test(url)) return url;
  return undefined;
}
