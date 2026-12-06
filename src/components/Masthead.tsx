import type { DayPayload } from "../lib/types";

export function Masthead({
  day,
}: {
  day: Pick<
    DayPayload,
    "label" | "timezone" | "isoDate" | "displayDate" | "fetchedAt"
  >;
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
      <p className="standfirst">
        {
          "Every news source has a perspective. See how the same story is told across the spectrum, so you can think for yourself, not through someone else's lens."
        }
      </p>
    </header>
  );
}
