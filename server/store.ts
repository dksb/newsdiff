import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { msUntilNextEvenHour } from "../src/lib/ist";
import type { DayPayload } from "../src/lib/types";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
export const DAYS_DIR = join(ROOT, "data", "days");
export const REFRESH_MS = 2 * 60 * 60 * 1000;

export type JobMeta = {
  isoDate: string;
  lastRunMs: number;
  lastRunAt: string;
};

export function dayFile(isoDate: string): string {
  return join(DAYS_DIR, `${isoDate}.json`);
}

function jobFile(): string {
  return join(DAYS_DIR, "_job.json");
}

export function readStoredDay(isoDate: string): DayPayload | null {
  try {
    const raw = readFileSync(dayFile(isoDate), "utf8");
    const day = JSON.parse(raw) as DayPayload;
    if (!day || day.isoDate !== isoDate || !Array.isArray(day.topics)) return null;
    return day;
  } catch {
    return null;
  }
}

export function writeStoredDay(day: DayPayload): void {
  mkdirSync(DAYS_DIR, { recursive: true });
  const dest = dayFile(day.isoDate);
  const tmp = `${dest}.tmp`;
  writeFileSync(tmp, `${JSON.stringify(day, null, 2)}\n`, "utf8");
  renameSync(tmp, dest);
}

export function readJobMeta(): JobMeta | null {
  try {
    const meta = JSON.parse(readFileSync(jobFile(), "utf8")) as JobMeta;
    if (!meta?.isoDate || !meta.lastRunMs) return null;
    return meta;
  } catch {
    return null;
  }
}

export function writeJobMeta(meta: JobMeta): void {
  mkdirSync(DAYS_DIR, { recursive: true });
  const dest = jobFile();
  const tmp = `${dest}.tmp`;
  writeFileSync(tmp, `${JSON.stringify(meta, null, 2)}\n`, "utf8");
  renameSync(tmp, dest);
}

export function msUntilRefresh(isoDate: string): number {
  if (!readStoredDay(isoDate)) return 0;
  const meta = readJobMeta();
  if (!meta || meta.isoDate !== isoDate) return 0;
  const wait = msUntilNextEvenHour();
  const slotStart = Date.now() - (REFRESH_MS - wait);
  if (meta.lastRunMs < slotStart) return 0;
  return wait;
}
