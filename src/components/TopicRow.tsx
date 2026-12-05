import { useRef } from "react";
import type { RankedTopic } from "../lib/rank";
import { ArticleCard } from "./ArticleCard";

export function TopicRow({
  topic,
  index,
}: {
  topic: RankedTopic;
  index: number;
}) {
  const scroller = useRef<HTMLDivElement>(null);

  function scroll(direction: number) {
    scroller.current?.scrollBy({
      left: direction * 304,
      behavior: "smooth",
    });
  }

  return (
    <section className="topic" id={topic.id} aria-labelledby={`${topic.id}-title`}>
      <div className="topic-head">
        <p className="kicker">
          <span>{String(index + 1).padStart(2, "0")}</span>
          {topic.kicker}
        </p>
        <h2 id={`${topic.id}-title`}>{topic.title}</h2>
        <p className="dek">{topic.dek}</p>
        <div className="axis" aria-hidden="true">
          <span>More liberal</span>
          <span className="axis-line" />
          <span>More conservative</span>
        </div>
        <p className="axis-live visually-hidden">
          Coverage ordered left to right by sample score, more liberal to more
          conservative. {topic.articles.length} outlets.
        </p>
      </div>

      <div className="carousel-wrap">
        <button
          type="button"
          className="nudge nudge-left"
          onClick={() => scroll(-1)}
          aria-label={`Scroll ${topic.kicker} toward more liberal coverage`}
        >
          ‹
        </button>
        <div
          className="carousel"
          ref={scroller}
          tabIndex={0}
          role="region"
          aria-label={`${topic.kicker} coverage, liberal to conservative`}
        >
          {topic.articles.map((article) => (
            <ArticleCard
              key={`${topic.id}-${article.outletId}`}
              article={article}
            />
          ))}
        </div>
        <button
          type="button"
          className="nudge nudge-right"
          onClick={() => scroll(1)}
          aria-label={`Scroll ${topic.kicker} toward more conservative coverage`}
        >
          ›
        </button>
      </div>
    </section>
  );
}
