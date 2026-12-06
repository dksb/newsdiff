import { useEffect, useState } from "react";
import { SiteHeader } from "./components/SiteHeader";
import { RATE_COPY } from "./components/Sheet";
import { TopicPanel } from "./components/TopicPanel";
import type { DayPayload } from "./lib/types";

export default function App() {
  const [day, setDay] = useState<DayPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/day")
      .then(async (res) => {
        const body = (await res.json()) as DayPayload & { error?: string };
        if (!res.ok) throw new Error(body.error || `HTTP ${res.status}`);
        if (!cancelled) {
          setDay(body);
          setActiveId(body.topics[0]?.id ?? null);
          if (body.displayDate) {
            document.title = `NewsDiff — ${body.displayDate} (IST)`;
          }
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Could not load today’s feeds");
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const topics = day?.topics ?? [];
  const active = topics.find((topic) => topic.id === activeId) ?? topics[0];

  return (
    <div className="page">
      <SiteHeader
        day={
          day ?? {
            timezone: "IST",
            isoDate: "",
            displayDate: error ? "IST" : "Loading IST day",
          }
        }
        topics={topics}
        activeId={active?.id}
        onPick={setActiveId}
      />
      <main id="topics">
        {error ? (
          <p className="status-block">{error}</p>
        ) : !day ? (
          <p className="status-block">Fetching today’s IST coverage…</p>
        ) : !active ? (
          <p className="status-block">
            No clustered coverage for {day.displayDate} yet.
          </p>
        ) : (
          <TopicPanel topic={active} updated={day.fetchedAt || day.storedAt} />
        )}
      </main>
      <footer className="colophon">
        <p className="howto">
          <strong>How we rate lean.</strong> {RATE_COPY.join(" ")}
        </p>
        {day ? (
          <p>
            {day.displayDate} · {day.timezone}. {day.articleCount} items from{" "}
            {day.outletCount} outlets
            {day.skippedOutlets.length
              ? `. Skipped: ${day.skippedOutlets.map((s) => s.name).join(", ")}`
              : ""}
            .
          </p>
        ) : null}
        <p className="colophon-name">NewsDiff</p>
      </footer>
    </div>
  );
}
