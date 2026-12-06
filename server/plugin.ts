import type { Plugin } from "vite";
import { buildDay } from "./ingest";

const TTL_MS = 8 * 60 * 1000;

export function newsDayPlugin(): Plugin {
  let cache: { at: number; body: string } | null = null;
  let inflight: Promise<string> | null = null;

  async function payload(force = false): Promise<string> {
    if (!force && cache && Date.now() - cache.at < TTL_MS) return cache.body;
    if (inflight) return inflight;
    inflight = buildDay()
      .then((day) => {
        const body = JSON.stringify(day);
        cache = { at: Date.now(), body };
        return body;
      })
      .finally(() => {
        inflight = null;
      });
    return inflight;
  }

  return {
    name: "newsdiff-day",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const path = req.url?.split("?")[0];
        if (path !== "/api/day") return next();
        const force = req.url?.includes("refresh=1") ?? false;
        try {
          const body = await payload(force);
          res.setHeader("Content-Type", "application/json; charset=utf-8");
          res.setHeader("Cache-Control", "no-store");
          res.end(body);
        } catch (err) {
          res.statusCode = 500;
          res.setHeader("Content-Type", "application/json; charset=utf-8");
          res.end(
            JSON.stringify({
              error: err instanceof Error ? err.message : "ingest failed",
            }),
          );
        }
      });
    },
  };
}
