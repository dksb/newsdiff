import { sampleDayPayload } from "./sample-payload";
import type { DayPayload } from "./types";

function isDayPayload(value: unknown): value is DayPayload {
  if (!value || typeof value !== "object") return false;
  const day = value as DayPayload;
  return (
    typeof day.isoDate === "string" &&
    typeof day.displayDate === "string" &&
    Array.isArray(day.topics)
  );
}

async function fetchDayJson(url: string): Promise<DayPayload | null> {
  try {
    const res = await fetch(url, { headers: { Accept: "application/json" } });
    const text = await res.text();
    const start = text.trimStart()[0];
    if (!res.ok || (start !== "{" && start !== "[")) return null;
    const body: unknown = JSON.parse(text);
    return isDayPayload(body) ? body : null;
  } catch {
    return null;
  }
}

/**
 * Hosted static builds have no /api/day (plain-text/HTML 404). Never call
 * res.json() on that body. Use live JSON when it is a day payload; otherwise
 * the bundled sample day.
 */
export async function loadDay(): Promise<DayPayload> {
  return (await fetchDayJson("/api/day")) ?? sampleDayPayload();
}
