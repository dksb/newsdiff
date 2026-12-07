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
 * Hosted static builds have no /api/day (HTML 404/login pages). Parse
 * JSON only when the body looks like JSON; otherwise use the sample day.
 */
export async function loadDay(): Promise<DayPayload> {
  return (await fetchDayJson("/api/day")) ?? sampleDayPayload();
}
