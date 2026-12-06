import type { DayPayload, RankedTopic } from "../lib/types";

export function Masthead({
  day,
  topics,
}: {
  day: Pick<
    DayPayload,
    "label" | "timezone" | "isoDate" | "displayDate" | "standfirst" | "fetchedAt"
  >;
  topics: RankedTopic[];
}) {
  return (
    <header className="masthead">
      <a className="skip" href="#topics">
        Skip to topics
      </a>
      <div className="masthead-meta">
        <span>{day.label} · {day.timezone}</span>
        {day.fetchedAt ? (
          <>
            <span className="masthead-dot" aria-hidden="true">
              ·
            </span>
            <span>Fetched {day.fetchedAt}</span>
          </>
        ) : null}
      </div>
      <p className="wordmark">
        News<span>Diff</span>
      </p>
      <p className="tagline">India’s news, left to right</p>
      <time className="edition-date" dateTime={day.isoDate}>
        {day.label} · {day.displayDate} · {day.timezone}
      </time>
      <p className="standfirst">{day.standfirst}</p>
      <p className="score-note">
        Ordered by <strong>sample scores</strong>, not AI ranked.
      </p>
      <nav className="desk-nav" aria-label="Today’s topics">
        {topics.map((topic, index) => (
          <a key={topic.id} href={`#${topic.id}`}>
            <span className="desk-num">{String(index + 1).padStart(2, "0")}</span>
            {topic.kicker}
          </a>
        ))}
      </nav>
    </header>
  );
}
