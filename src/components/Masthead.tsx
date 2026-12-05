import { SAMPLE_DAY, type SampleTopic } from "../data/sample-day";

export function Masthead({ topics }: { topics: SampleTopic[] }) {
  return (
    <header className="masthead">
      <a className="skip" href="#topics">
        Skip to topics
      </a>
      <div className="masthead-meta">
        <span>Vol. 1 · No. 1</span>
        <span className="masthead-dot" aria-hidden="true">
          ·
        </span>
        <span>
          {SAMPLE_DAY.label} · {SAMPLE_DAY.timezone}
        </span>
      </div>
      <p className="wordmark">
        News<span>Diff</span>
      </p>
      <p className="tagline">India’s news, left to right</p>
      <time className="edition-date" dateTime={SAMPLE_DAY.isoDate}>
        {SAMPLE_DAY.label} · {SAMPLE_DAY.displayDate} · {SAMPLE_DAY.timezone}
      </time>
      <p className="standfirst">{SAMPLE_DAY.standfirst}</p>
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
