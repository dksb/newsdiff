import { useEffect, useState } from "react";
import { topicPill } from "../lib/pill";
import type { DayPayload, RankedTopic } from "../lib/types";
import { MISSION, RATE_COPY, Sheet } from "./Sheet";

const SEEN_KEY = "newsdiff-info-seen";

function shortDate(displayDate: string): string {
  const match = displayDate.match(/(\d{1,2})\s+([A-Za-z]+)/);
  if (!match) return displayDate.replace(/,\s+\d{4}$/, "");
  return `${match[1]} ${match[2].slice(0, 3)}`;
}

export function SiteHeader({
  day,
  topics,
  activeId,
  onPick,
}: {
  day: Pick<DayPayload, "displayDate" | "timezone" | "isoDate">;
  topics: RankedTopic[];
  activeId?: string;
  onPick: (id: string) => void;
}) {
  const [sheet, setSheet] = useState<"info" | "rate" | null>(null);

  useEffect(() => {
    try {
      if (!window.localStorage.getItem(SEEN_KEY)) setSheet("info");
    } catch {
      /* ignore */
    }
  }, []);

  function closeInfo() {
    try {
      window.localStorage.setItem(SEEN_KEY, "1");
    } catch {
      /* ignore */
    }
    setSheet(null);
  }

  return (
    <header className="chrome">
      <a className="skip" href="#topics">
        Skip to topics
      </a>
      <div className="chrome-bar">
        <p className="chrome-brand">
          News<span>Diff</span>
        </p>
        <time className="chrome-date" dateTime={day.isoDate}>
          {shortDate(day.displayDate)} · {day.timezone}
        </time>
        <div className="chrome-actions">
          <button type="button" className="chrome-btn" onClick={() => setSheet("info")}>
            Info
          </button>
          <button type="button" className="chrome-btn" onClick={() => setSheet("rate")}>
            How we rate
          </button>
        </div>
      </div>
      {topics.length > 0 ? (
        <nav className="pills" aria-label="Today’s topics">
          {topics.map((topic) => {
            const label = topicPill(topic);
            return (
              <button
                key={topic.id}
                type="button"
                className={topic.id === activeId ? "pill is-active" : "pill"}
                onClick={() => onPick(topic.id)}
              >
                {label}
              </button>
            );
          })}
        </nav>
      ) : null}
      <Sheet title="NewsDiff" open={sheet === "info"} onClose={closeInfo}>
        <p className="sheet-lead">{MISSION}</p>
        <p>
          English India coverage for one IST day. Topics are the same story
          across outlets. Open Left, Center, or Right to read that lean’s
          headlines.
        </p>
      </Sheet>
      <Sheet
        title="How we rate lean"
        open={sheet === "rate"}
        onClose={() => setSheet(null)}
      >
        {RATE_COPY.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </Sheet>
    </header>
  );
}
