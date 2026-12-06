import { UA, isGoogleNewsUrl } from "./rss";

const BATCHEXECUTE_URL =
  "https://news.google.com/_/DotsSplashUi/data/batchexecute";

const GARTURLREQ_CTX: unknown[] = [
  ["X", "X", ["X", "X"], null, null, 1, 1, "US:en", null, 1, null, null, null, null, null, 0, 1],
  "X",
  "X",
  1,
  [1, 1, 1],
  1,
  1,
  null,
  0,
  0,
  null,
  0,
];

const SG_RE = /data-n-a-sg="([^"]+)"/;
const TS_RE = /data-n-a-ts="([^"]+)"/;

export function googleArticleId(sourceUrl: string): string | null {
  try {
    const url = new URL(sourceUrl);
    const path = url.pathname.split("/").filter(Boolean);
    if (
      url.hostname === "news.google.com" &&
      path.length >= 2 &&
      (path[path.length - 2] === "articles" || path[path.length - 2] === "read")
    ) {
      return path[path.length - 1] || null;
    }
  } catch {
    return null;
  }
  return null;
}

function localeFrom(sourceUrl: string): { hl: string; gl: string; ceid: string } {
  let hl = "en-IN";
  let gl = "IN";
  let ceid = "IN:en";
  try {
    const qs = new URL(sourceUrl).searchParams;
    if (qs.get("hl")) hl = qs.get("hl")!;
    if (qs.get("gl")) gl = qs.get("gl")!;
    if (qs.get("ceid")) ceid = qs.get("ceid")!;
  } catch {
    /* keep IST defaults */
  }
  return { hl, gl, ceid };
}

function paramsPageUrl(artId: string, sourceUrl: string): string {
  const { hl, gl, ceid } = localeFrom(sourceUrl);
  const q = new URLSearchParams({ hl, gl, ceid });
  return `https://news.google.com/rss/articles/${artId}?${q.toString()}`;
}

async function googleGet(url: string, timeoutMs: number): Promise<string> {
  let current = url;
  for (let hop = 0; hop < 4; hop++) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const res = await fetch(current, {
        signal: ctrl.signal,
        redirect: "manual",
        headers: {
          "User-Agent": UA,
          Accept: "text/html,application/xhtml+xml,*/*;q=0.8",
          "Accept-Language": "en-IN,en;q=0.9",
        },
      });
      if (res.status >= 300 && res.status < 400) {
        const loc = res.headers.get("location");
        if (!loc) return "";
        const dest = new URL(loc, current);
        if (dest.hostname === "news.google.com") {
          current = dest.href;
          continue;
        }
        return "";
      }
      if (!res.ok) return "";
      return await res.text();
    } finally {
      clearTimeout(timer);
    }
  }
  return "";
}

function parseSignature(html: string): { sg: string; ts: string } | null {
  const sg = html.match(SG_RE)?.[1];
  const ts = html.match(TS_RE)?.[1];
  if (sg && ts) return { sg, ts };
  return null;
}

function buildBatchexecuteBody(
  items: { reqId: string; artId: string; ts: string; sg: string }[],
): string {
  const envelopes = items.map((item) => {
    const inner = [
      "garturlreq",
      GARTURLREQ_CTX,
      item.artId,
      /^\d+$/.test(item.ts) ? Number(item.ts) : item.ts,
      item.sg,
    ];
    return ["Fbv4je", JSON.stringify(inner), null, item.reqId];
  });
  return `f.req=${encodeURIComponent(JSON.stringify([envelopes]))}`;
}

function parseBatchexecute(text: string): Map<string, string> {
  let body = text;
  if (body.includes("\n\n")) body = body.split("\n\n").slice(1).join("\n\n");
  body = body.trim();
  if (body.startsWith(")]}'")) {
    const nl = body.indexOf("\n");
    body = nl >= 0 ? body.slice(nl + 1) : body.slice(4);
    body = body.trim();
  }
  const rows = JSON.parse(body) as unknown[];
  const out = new Map<string, string>();
  for (const row of rows) {
    if (!Array.isArray(row) || row.length < 3) continue;
    if (row[0] === "di" || row[0] === "e") continue;
    let payload: unknown = row[2];
    if (row[0] === "wrb.fr" || row[1] === "Fbv4je") {
      if (typeof payload === "string") {
        try {
          payload = JSON.parse(payload);
        } catch {
          continue;
        }
      }
      if (Array.isArray(payload) && payload[0] === "garturlres" && typeof payload[1] === "string") {
        let reqId = "";
        for (let i = row.length - 1; i >= 3; i--) {
          if (row[i] != null) {
            reqId = String(row[i]);
            break;
          }
        }
        if (reqId) out.set(reqId, payload[1]);
      }
    }
  }
  return out;
}

async function fetchSignature(
  sourceUrl: string,
): Promise<{ artId: string; sg: string; ts: string } | null> {
  const artId = googleArticleId(sourceUrl);
  if (!artId) return null;
  const html = await googleGet(paramsPageUrl(artId, sourceUrl), 8000);
  if (!html) return null;
  const sig = parseSignature(html);
  if (!sig) return null;
  return { artId, sg: sig.sg, ts: sig.ts };
}

/** Resolve Google News article URLs to publisher URLs in one batchexecute POST. */
export async function resolveGoogleNewsUrls(
  urls: string[],
): Promise<Map<string, string>> {
  const unique = [...new Set(urls.filter(isGoogleNewsUrl))];
  const resolved = new Map<string, string>();
  if (!unique.length) return resolved;

  const pending: { url: string; artId: string; sg: string; ts: string }[] = [];
  let i = 0;
  const workers = Math.min(4, unique.length);
  await Promise.all(
    Array.from({ length: workers }, async () => {
      while (i < unique.length) {
        const cur = unique[i];
        i += 1;
        try {
          const sig = await fetchSignature(cur);
          if (sig) pending.push({ url: cur, ...sig });
        } catch {
          /* leave unresolved */
        }
      }
    }),
  );
  if (!pending.length) return resolved;

  const body = buildBatchexecuteBody(
    pending.map((row, idx) => ({
      reqId: String(idx),
      artId: row.artId,
      ts: row.ts,
      sg: row.sg,
    })),
  );
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 12000);
  try {
    const res = await fetch(BATCHEXECUTE_URL, {
      method: "POST",
      signal: ctrl.signal,
      headers: {
        "User-Agent": UA,
        "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
        Origin: "https://news.google.com",
        Referer: "https://news.google.com/",
      },
      body,
    });
    if (!res.ok) return resolved;
    const pairs = parseBatchexecute(await res.text());
    pending.forEach((row, idx) => {
      const dest = pairs.get(String(idx));
      if (dest && !isGoogleNewsUrl(dest)) resolved.set(row.url, dest);
    });
  } catch {
    /* leave unresolved */
  } finally {
    clearTimeout(timer);
  }
  return resolved;
}
