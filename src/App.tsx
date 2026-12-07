import { useEffect, useState } from "react";
import { Masthead } from "./components/Masthead";
import { TopicRow } from "./components/TopicRow";
import { loadDay } from "./lib/load-day";
import { sampleDayPayload } from "./lib/sample-payload";
import type { DayPayload } from "./lib/types";

export default function App() {
  const [day, setDay] = useState<DayPayload | null>(() =>
    import.meta.env.PROD ? sampleDayPayload() : null,
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (import.meta.env.PROD) return;
    let cancelled = false;
    loadDay()
      .then((body) => {
        if (cancelled) return;
        setDay(body);
        if (body.displayDate) {
          document.title = `NewsDiff — ${body.displayDate} (IST)`;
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

  useEffect(() => {
    if (day?.displayDate) {
      document.title = `NewsDiff — ${day.displayDate} (IST)`;
    }
  }, [day?.displayDate]);

  if (error) {
    return (
      <div className="page">
        <Masthead
          day={{
            label: "Today",
            timezone: "IST",
            isoDate: "",
            displayDate: "IST",
            fetchedAt: "",
          }}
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
            fetchedAt: "",
          }}
        />
        <main id="topics" className="status-block">
          <p>Fetching today’s IST feeds and clustering locally. This can take a minute…</p>
        </main>
      </div>
    );
  }

  return (
    <div className="page">
      <Masthead day={day} />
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
        <p className="colophon-name">NewsDiff</p>
      </footer>
    </div>
  );
}
