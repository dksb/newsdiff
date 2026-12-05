import { useCallback, useEffect, useRef, useState } from "react";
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
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(true);

  const updateNudges = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 8);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    updateNudges();
    el.addEventListener("scroll", updateNudges, { passive: true });
    const ro = new ResizeObserver(updateNudges);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", updateNudges);
      ro.disconnect();
    };
  }, [updateNudges]);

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
        <div className="topic-toolbar">
          <div className="axis" aria-hidden="true">
            <span>More liberal</span>
            <span className="axis-line" />
            <span>More conservative</span>
          </div>
          <div className="nudges">
            <button
              type="button"
              className="nudge"
              onClick={() => scroll(-1)}
              disabled={!canLeft}
              aria-label={`Scroll ${topic.kicker} toward more liberal coverage`}
            >
              ‹
            </button>
            <button
              type="button"
              className="nudge"
              onClick={() => scroll(1)}
              disabled={!canRight}
              aria-label={`Scroll ${topic.kicker} toward more conservative coverage`}
            >
              ›
            </button>
          </div>
        </div>
      </div>

      <div className="carousel-wrap">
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
      </div>
    </section>
  );
}
