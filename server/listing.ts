import type { OutletId } from "../src/data/outlets";
import type { RssItem } from "./rss";

const SKIP_PATH =
  /\/(tag|tags|author|authors|topic|topics|category|categories|feed|rss|login|subscribe|subscription|newsletter|video-hub|photos|photo-gallery|about|contact|privacy|terms|page|amp|section|signin|support|issue)\b/i;

const SKIP_EXT = /\.(css|js|png|jpe?g|gif|svg|webp|ico|xml|json|woff2?)$/i;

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

function unescapeJson(raw: string): string {
  try {
    return JSON.parse(`"${raw}"`) as string;
  } catch {
    return raw
      .replace(/\\u002F/gi, "/")
      .replace(/\\u0026/gi, "&")
      .replace(/\\"/g, '"')
      .replace(/\\\\/g, "\\");
  }
}

function absUrl(href: string, base: string): string {
  const raw = decode(href.trim().split("#")[0]);
  if (!raw || raw.startsWith("javascript:") || raw.startsWith("mailto:")) {
    return "";
  }
  try {
    return new URL(raw, base).href;
  } catch {
    return "";
  }
}

function slugTitle(url: string): string {
  try {
    const parts = new URL(url).pathname.split("/").filter(Boolean);
    const slug =
      parts.find((p) => p.length >= 20 && (p.match(/-/g) ?? []).length >= 2) ??
      parts.filter((p) => !/^\d+$/.test(p)).pop() ??
      "";
    return decodeURIComponent(slug)
      .replace(/[-_]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  } catch {
    return "";
  }
}

function hyphenatedSegment(path: string): boolean {
  return path
    .split("/")
    .filter(Boolean)
    .some((seg) => {
      if (/^\d+$/.test(seg)) return false;
      const hyphens = (seg.match(/-/g) ?? []).length;
      return seg.length >= 24 && hyphens >= 3;
    });
}

function looksLikeArticle(url: string): boolean {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return false;
  }
  if (!/^https?:$/i.test(parsed.protocol)) return false;
  const path = parsed.pathname;
  if (SKIP_EXT.test(path) || SKIP_PATH.test(path)) return false;
  if (/\/(feed|rss)\/?$/i.test(path)) return false;
  if (/articleshow|\.ece$/i.test(path)) return true;
  if (/\/(article|story|stories|news)\//i.test(path)) return true;
  if (/\/20\d{2}\/\d{2}\/\d{2}\//.test(path)) return true;
  if (/\/20\d{2}\/\d{2}\//.test(path)) return true;
  if (/\/[a-z0-9-]+-\d{5,}(?:\.html)?$/i.test(path)) return true;
  if (/\/[a-z0-9-]{20,}\/\d{5,}\/?$/i.test(path)) return true;
  if (hyphenatedSegment(path)) return true;
  const slug = path.split("/").filter(Boolean).pop() ?? "";
  const hyphens = (slug.match(/-/g) ?? []).length;
  if (slug.length >= 28 && hyphens >= 3) return true;
  return false;
}

function dateFromUrl(url: string): Date | null {
  const iso = url.match(/\/(20\d{2})\/(\d{2})\/(\d{2})\//);
  if (iso) {
    const d = new Date(`${iso[1]}-${iso[2]}-${iso[3]}T06:00:00+05:30`);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  const num = url.match(/\/(20\d{2})(\d{2})(\d{2})\//);
  if (num) {
    const d = new Date(`${num[1]}-${num[2]}-${num[3]}T06:00:00+05:30`);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  return null;
}

function dateFromText(text: string): Date | null {
  if (/\b(\d+)\s*(min|mins|minute|minutes|hr|hrs|hour|hours)\s+ago\b/i.test(text)) {
    return new Date();
  }
  if (/\b(just now|moments ago|few minutes ago)\b/i.test(text)) return new Date();
  const attr = text.match(/datetime=["']([^"']+)["']/i);
  if (attr) {
    const d = new Date(attr[1]);
    if (!Number.isNaN(d.getTime())) return d;
  }
  return null;
}

function dateFromEpoch(raw: string): Date | null {
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 1e11) return null;
  const d = new Date(n);
  return Number.isNaN(d.getTime()) ? null : d;
}

function usableImage(url: string): boolean {
  if (!/^https?:\/\//i.test(url)) return false;
  if (url.length < 48) return false;
  if (/\.svg(\?|$)/i.test(url)) return false;
  if (/1x1|spacer|pixel|logo|sprite|placeholder/i.test(url)) return false;
  if (/[?&]url&?$/.test(url)) return false;
  return (
    /\.(jpe?g|png|webp|gif)(\?|$)/i.test(url) ||
    /cdn|img|image|media|static|asset|thumbnail/i.test(url)
  );
}

function cardImage(inner: string, base: string): string | undefined {
  const attrs = [
    ...inner.matchAll(
      /<img\b[^>]*(?:src|data-src|data-lazy-src|data-original|data-bg)=["']([^"']+)["'][^>]*>/gi,
    ),
  ];
  for (const m of attrs) {
    const url = absUrl(m[1], base);
    if (usableImage(url)) return url;
  }
  const bg = inner.match(
    /background-image:\s*url\((['"]?)([^"')]+)\1\)/i,
  );
  if (bg) {
    const url = absUrl(bg[2], base);
    if (usableImage(url)) return url;
  }
  return undefined;
}

function titleQuality(title: string): number {
  if (!title) return 0;
  const mixed = /[A-Z]/.test(title) && /[a-z]/.test(title);
  const allLower = title === title.toLowerCase();
  return title.length + (mixed ? 50 : 0) + (allLower ? -30 : 0);
}

type Card = {
  url: string;
  title: string;
  snippet: string;
  imageUrl?: string;
  published: Date | null;
};

function putCard(cards: Map<string, Card>, next: Card): void {
  const key = next.url.split("?")[0];
  const prev = cards.get(key);
  if (!prev || titleQuality(next.title) > titleQuality(prev.title)) {
    cards.set(key, {
      url: next.url,
      title: next.title,
      snippet: next.snippet || prev?.snippet || "",
      imageUrl: next.imageUrl || prev?.imageUrl,
      published: next.published || prev?.published || null,
    });
  }
}

function parseAnchors(html: string, pageUrl: string): Card[] {
  const cards = new Map<string, Card>();
  const anchors = html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi);
  for (const m of anchors) {
    const attrs = m[1];
    const inner = m[2];
    const href =
      attrs.match(/\bhref=["']([^"']+)["']/i)?.[1] ??
      attrs.match(/\bdata-href=["']([^"']+)["']/i)?.[1];
    if (!href) continue;
    const url = absUrl(href, pageUrl);
    if (!url || !looksLikeArticle(url)) continue;
    const heading = inner.match(/<h[1-4][^>]*>([\s\S]*?)<\/h[1-4]>/i);
    const attrTitle =
      attrs.match(/\btitle=["']([^"']{22,})["']/i)?.[1] ??
      attrs.match(/\baria-label=["']([^"']{22,})["']/i)?.[1];
    const title = stripTags(heading?.[1] ?? attrTitle ?? inner).slice(0, 180);
    const fromSlug = slugTitle(url);
    const resolved =
      title.length >= 22 ? title : fromSlug.length >= 22 ? fromSlug : "";
    if (!resolved) continue;
    const p = inner.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
    const dek = inner.match(
      /<(?:p|div|span)[^>]*(?:dek|summary|excerpt|standfirst|sub-?head|description)[^>]*>([\s\S]*?)<\/(?:p|div|span)>/i,
    );
    let snippet = stripTags((dek?.[1] ?? p?.[1] ?? "")).slice(0, 280);
    if (snippet.toLowerCase() === resolved.toLowerCase()) snippet = "";
    const imageUrl = cardImage(inner + attrs, pageUrl);
    const published =
      dateFromUrl(url) || dateFromText(inner) || dateFromText(attrs);
    putCard(cards, {
      url,
      title: resolved,
      snippet,
      imageUrl,
      published,
    });
  }
  return [...cards.values()];
}

function parseJsonStories(html: string, pageUrl: string): Card[] {
  const cards = new Map<string, Card>();
  const headRe = /"headline"\s*:\s*"((?:\\.|[^"\\])*)"/g;
  let m: RegExpExecArray | null;
  let n = 0;
  while ((m = headRe.exec(html))) {
    if (++n > 400) break;
    const title = unescapeJson(m[1]).replace(/\s+/g, " ").trim();
    if (title.length < 22 || title.length > 220) continue;
    const window = html.slice(m.index, m.index + 2400);
    const urlRaw =
      window.match(/"url"\s*:\s*"(https?(?:\\u002F|\\\/|\/)[^"]+)"/i)?.[1] ??
      "";
    const slugRaw =
      window.match(/"slug"\s*:\s*"((?:\\.|[^"\\])*)"/)?.[1] ?? "";
    let url = urlRaw ? unescapeJson(urlRaw) : "";
    if (!url && slugRaw.includes("\\u002F")) {
      url = absUrl("/" + unescapeJson(slugRaw), pageUrl);
    }
    if (!url || !looksLikeArticle(url)) continue;
    const snippetRaw =
      window.match(/"subheadline"\s*:\s*"((?:\\.|[^"\\])*)"/)?.[1] ??
      window.match(/"summary"\s*:\s*"((?:\\.|[^"\\])*)"/)?.[1] ??
      window.match(/"description"\s*:\s*"((?:\\.|[^"\\])*)"/)?.[1] ??
      window.match(/"excerpt"\s*:\s*"((?:\\.|[^"\\])*)"/)?.[1] ??
      window.match(/"subtitle"\s*:\s*"((?:\\.|[^"\\])*)"/)?.[1] ??
      window.match(/"dek"\s*:\s*"((?:\\.|[^"\\])*)"/)?.[1] ??
      "";
    const snippet = snippetRaw
      ? unescapeJson(snippetRaw).replace(/\s+/g, " ").trim().slice(0, 280)
      : "";
    const imgKey = window.match(
      /"hero-image-s3-key"\s*:\s*"((?:\\.|[^"\\])*)"/,
    )?.[1];
    let imageUrl: string | undefined;
    if (imgKey) {
      const key = unescapeJson(imgKey);
      if (key && !key.includes("logo")) {
        imageUrl = `https://media.assettype.com/${key}`;
      }
    }
    const pub =
      dateFromEpoch(
        window.match(/"last-published-at"\s*:\s*(\d{12,})/)?.[1] ?? "",
      ) ||
      dateFromEpoch(
        window.match(/"first-published-at"\s*:\s*(\d{12,})/)?.[1] ?? "",
      ) ||
      dateFromUrl(url);
    putCard(cards, { url, title, snippet, imageUrl, published: pub });
  }
  return [...cards.values()];
}

function parseBareUrls(html: string, pageUrl: string): Card[] {
  const cards = new Map<string, Card>();
  let host: string;
  try {
    host = new URL(pageUrl).host.replace(/^www\./, "");
  } catch {
    return [];
  }
  const re = new RegExp(
    `https?://(?:www\\.)?${host.replace(/\./g, "\\.")}/[a-z0-9_./%-]{16,160}`,
    "gi",
  );
  let m: RegExpExecArray | null;
  let n = 0;
  while ((m = re.exec(html))) {
    if (++n > 200) break;
    const url = m[0].replace(/[),.;]+$/, "");
    if (!looksLikeArticle(url)) continue;
    const title = slugTitle(url);
    if (title.length < 22) continue;
    putCard(cards, {
      url,
      title,
      snippet: "",
      published: dateFromUrl(url),
    });
  }
  return [...cards.values()];
}

export function parseListing(
  html: string,
  pageUrl: string,
  outletId: OutletId,
): RssItem[] {
  if (html.length < 2000) return [];
  if (/just a moment|cf-browser-verification|attention required/i.test(html.slice(0, 2500))) {
    const fromBare = parseBareUrls(html, pageUrl);
    if (!fromBare.length) return [];
    return toItems(fromBare, outletId);
  }

  const cards = new Map<string, Card>();
  for (const card of [
    ...parseAnchors(html, pageUrl),
    ...parseJsonStories(html, pageUrl),
    ...parseBareUrls(html, pageUrl),
  ]) {
    putCard(cards, card);
  }

  const all = [...cards.values()].sort((a, b) => {
    const at = a.published?.getTime() ?? 0;
    const bt = b.published?.getTime() ?? 0;
    if (bt !== at) return bt - at;
    return b.title.length - a.title.length;
  });
  return toItems(all, outletId);
}

function toItems(cards: Card[], outletId: OutletId): RssItem[] {
  return cards.slice(0, 24).map((card) => ({
    outletId,
    title: card.title,
    snippet: card.snippet,
    url: card.url,
    published: card.published,
    imageUrl: card.imageUrl,
  }));
}

export function isChallengePage(html: string): boolean {
  const head = html.slice(0, 2500).toLowerCase();
  const challenge =
    head.includes("just a moment") ||
    head.includes("cf-browser-verification") ||
    head.includes("attention required");
  if (challenge && html.length < 8000) return true;
  return html.length < 1500;
}
