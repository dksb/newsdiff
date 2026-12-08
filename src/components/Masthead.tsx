import { formatLastUpdatedFromStamp } from "../lib/ist";
import type { DayPayload } from "../lib/types";

export function Masthead({
  day,
}: {
  day: Pick<
    DayPayload,
    "label" | "isoDate" | "displayDate" | "fetchedAt" | "refreshedAt" | "storedAt"
  >;
}) {
  const lastUpdated = formatLastUpdatedFromStamp(
    day.refreshedAt || day.fetchedAt || day.storedAt,
  );

  return (
    <header className="masthead">
      <a className="skip" href="#topics">
        Skip to topics
      </a>
      <p className="wordmark">
        News<span>Diff</span>
      </p>
      <p className="tagline">India’s news, left to right</p>
      <time className="edition-date" dateTime={day.isoDate}>
        {day.label} · {day.displayDate} · {lastUpdated}
      </time>
      <p className="standfirst">
        {
          "Every news source has a perspective. See how the same story is told across the spectrum, so you can think for yourself, not through someone else's lens."
        }
      </p>
    </header>
  );
}
