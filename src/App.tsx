import { Masthead } from "./components/Masthead";
import { TopicRow } from "./components/TopicRow";
import { SAMPLE_DAY, SAMPLE_TOPICS } from "./data/sample-day";
import { rankTopic } from "./lib/rank";

const ranked = SAMPLE_TOPICS.map(rankTopic);

export default function App() {
  return (
    <div className="page">
      <Masthead topics={SAMPLE_TOPICS} />
      <main id="topics">
        {ranked.map((topic, index) => (
          <TopicRow key={topic.id} topic={topic} index={index} />
        ))}
      </main>
      <footer className="colophon">
        <p>
          {SAMPLE_DAY.label} · {SAMPLE_DAY.displayDate} · {SAMPLE_DAY.timezone}.
          Sample scores are outlet priors plus a small article offset in the
          fixture. Not AI ranked. No live news ingest.
        </p>
        <p className="colophon-name">NewsDiff</p>
      </footer>
    </div>
  );
}
