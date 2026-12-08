import { useEffect, useState } from "react";
import { Masthead } from "./components/Masthead";
import { TopicRow } from "./components/TopicRow";
import { loadDay } from "./lib/load-day";
import { sampleDayPayload } from "./lib/sample-payload";
import type { DayPayload } from "./lib/types";

export default function App() {
  const [day, setDay] = useState<DayPayload>(() => sampleDayPayload());

  useEffect(() => {
    let cancelled = false;
    loadDay()
      .then((body) => {
        if (!cancelled) setDay(body);
      })
      .catch(() => {
        /* sample day is already on screen */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (day.displayDate) {
      document.title = `NewsDiff — ${day.displayDate} (IST)`;
    }
  }, [day.displayDate]);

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
