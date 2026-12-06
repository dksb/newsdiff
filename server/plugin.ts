import type { Plugin } from "vite";
import { istStamp, istTodayIso } from "../src/lib/ist";
import { refreshDay } from "./ingest";
import {
  REFRESH_MS,
  msUntilRefresh,
  readJobMeta,
  readStoredDay,
  writeJobMeta,
  writeStoredDay,
} from "./store";

export function newsDayPlugin(): Plugin {
  let inflight: Promise<string> | null = null;
  let timer: ReturnType<typeof setTimeout> | null = null;

  function cachedBody(isoDate = istTodayIso()): string | null {
    const day = readStoredDay(isoDate);
    return day ? JSON.stringify(day) : null;
  }

  function arm(delayMs: number) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      kickRebuild("timer", false);
    }, Math.max(1_000, delayMs));
  }

  async function rebuild(): Promise<string> {
    if (inflight) return inflight;
    inflight = refreshDay()
      .then((day) => {
        writeStoredDay(day);
        writeJobMeta({
          isoDate: day.isoDate,
          lastRunMs: Date.now(),
          lastRunAt: day.refreshedAt || day.storedAt,
        });
        console.info(
          `[newsdiff] stored ${day.isoDate} (${day.topics.length} topics, merge refresh)`,
        );
        arm(REFRESH_MS);
        return JSON.stringify(day);
      })
      .finally(() => {
        inflight = null;
      });
    return inflight;
  }

  function kickRebuild(reason: string, force: boolean) {
    const iso = istTodayIso();
    const wait = msUntilRefresh(iso);
    if (!force && wait > 0) {
      console.info(`[newsdiff] refresh not due (${Math.round(wait / 60000)} min left)`);
      arm(wait);
      return;
    }
    if (inflight) return;
    console.info(`[newsdiff] clustering job (${reason})`);
    rebuild().catch((err) => {
      console.error("[newsdiff] clustering job failed", err);
      arm(5 * 60 * 1000);
    });
  }

  return {
    name: "newsdiff-day",
    configureServer(server) {
      const iso = istTodayIso();
      if (readStoredDay(iso) && !readJobMeta()) {
        writeJobMeta({
          isoDate: iso,
          lastRunMs: Date.now(),
          lastRunAt: `${istStamp()} IST`,
        });
      }
      if (readStoredDay(iso)) {
        console.info(`[newsdiff] serving stored ${iso}`);
        const wait = msUntilRefresh(iso);
        if (wait === 0) kickRebuild("due", false);
        else {
          console.info(`[newsdiff] next refresh in ${Math.round(wait / 60000)} min`);
          arm(wait);
        }
      } else {
        kickRebuild("empty-store", true);
      }
      server.httpServer?.once("close", () => {
        if (timer) clearTimeout(timer);
      });

      server.middlewares.use(async (req, res, next) => {
        const path = req.url?.split("?")[0];
        if (path !== "/api/day") return next();
        const force = req.url?.includes("refresh=1") ?? false;
        const cron = req.url?.includes("job=1") ?? false;
        const today = istTodayIso();
        try {
          const hit = cachedBody(today);
          if (hit) {
            if (force) kickRebuild("refresh", true);
            else if (cron) kickRebuild("cron", false);
            res.setHeader("Content-Type", "application/json; charset=utf-8");
            res.setHeader("Cache-Control", "no-store");
            res.setHeader("X-NewsDiff-Cache", "disk");
            res.end(hit);
            return;
          }
          const body = await rebuild();
          res.setHeader("Content-Type", "application/json; charset=utf-8");
          res.setHeader("Cache-Control", "no-store");
          res.setHeader("X-NewsDiff-Cache", "miss");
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
