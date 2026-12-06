import { useEffect, useState } from "react";
import { Masthead } from "./components/Masthead";
import { TopicRow } from "./components/TopicRow";
import type { DayPayload } from "./lib/types";

export default function App() {
  const [day, setDay] = useState<DayPayload | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/day")
      .then(async (res) => {
        const body = (await res.json()) as DayPayload & { error?: string };
        if (!res.ok) throw new Error(body.error || `HTTP ${res.status}`);
        if (!cancelled) {
          setDay(body);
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

  if (error) {
    return (
      <div className="page">
        <Masthead
          day={{
            label: "Today",
            timezone: "IST",
            isoDate: "",
            displayDate: "IST",
            standfirst:
              "Feeds could not be loaded. No invented articles.",
            fetchedAt: "",
          }}
          topics={[]}
        />
        <main id="topics" className="status-block">
          <p>{error}</p>
        </main>
      </div>
    );
  }

  if (!day) {
    return (
      <div className="page">
        <Masthead
          day={{
            label: "Today",
            timezone: "IST",
            isoDate: "",
            displayDate: "Loading IST day",
            standfirst:
              "Fetching today’s English India coverage and clustering locally. Topic titles stay dry; cards show each outlet’s headline and opening paragraph. Ordered by sample scores, not AI ranked.",
            fetchedAt: "",
          }}
          topics={[]}
        />
        <main id="topics" className="status-block">
          <p>Fetching today’s IST feeds and clustering locally. This can take a minute…</p>
        </main>
      </div>
    );
  }

  const skipped =
    day.skippedOutlets.length > 0
      ? `Skipped (no usable today feed): ${day.skippedOutlets.map((s) => s.name).join(", ")}.`
      : "";

  return (
    <div className="page">
      <Masthead day={day} topics={day.topics} />
      <main id="topics">
        {day.topics.length === 0 ? (
          <p className="status-block">
            No clustered coverage for {day.displayDate} yet. No invented articles.
          </p>
        ) : (
          day.topics.map((topic, index) => (
            <TopicRow key={topic.id} topic={topic} index={index} />
          ))
        )}
      </main>
      <footer className="colophon">
        <p>
          {day.label} · {day.displayDate} · {day.timezone}. {day.articleCount}{" "}
          items from {day.outletCount} outlets. Topics grouped by local{" "}
          {day.clusterModel}
          {day.clusterRamMb ? ` (${day.clusterRamMb} MB)` : ""}. Dropped{" "}
          {day.droppedCount} items that did not fit a cluster. Stored{" "}
          {day.storedAt} for {day.cacheKey}
          {day.refreshedAt ? `; last refresh ${day.refreshedAt}` : ""}. Sample
          scores are outlet priors plus a small article offset. Not AI ranked.
        </p>
        {skipped ? <p>{skipped}</p> : null}
        <p className="colophon-name">NewsDiff</p>
      </footer>
    </div>
  );
}
