import { useCallback, useEffect, useRef, useState } from "react";
import { leanColor } from "../lib/color";
import type { RankedTopic } from "../lib/types";
import { ArticleCard } from "./ArticleCard";
import { TopicImage } from "./TopicImage";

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
  const [focusIdx, setFocusIdx] = useState(0);

  const updateFromScroll = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    const cards = Array.from(el.children) as HTMLElement[];
    if (!cards.length) return;
    const atStart = el.scrollLeft <= 8;
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 8;
    if (atEnd && !atStart) {
      setFocusIdx(cards.length - 1);
    } else if (atStart) {
      setFocusIdx(0);
    } else {
      const pad = Number.parseFloat(getComputedStyle(el).paddingLeft) || 0;
      const origin = el.scrollLeft + pad;
      let best = 0;
      let bestDist = Number.POSITIVE_INFINITY;
      cards.forEach((card, i) => {
        const dist = Math.abs(card.offsetLeft - origin);
        if (dist < bestDist) {
          bestDist = dist;
          best = i;
        }
      });
      setFocusIdx(best);
    }
    setCanLeft(el.scrollLeft > 8);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    updateFromScroll();
    el.addEventListener("scroll", updateFromScroll, { passive: true });
    const ro = new ResizeObserver(updateFromScroll);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", updateFromScroll);
      ro.disconnect();
    };
  }, [updateFromScroll, topic.articles.length]);

  function scroll(direction: number) {
    scroller.current?.scrollBy({
              left: direction * 344,
      behavior: "smooth",
    });
  }

  const focused = topic.articles[focusIdx] ?? topic.articles[0];
  const score = focused?.score ?? 0;

  return (
    <section className="topic" id={topic.id} aria-labelledby={`${topic.id}-title`}>
      <div className="topic-head">
        <div className="topic-lede">
          <h2 id={`${topic.id}-title`}>
            <span className="topic-num">{String(index + 1).padStart(2, "0")}</span>
            {" "}
            {topic.title}
          </h2>
          <div className="topic-copy">
            <TopicImage topic={topic} />
            {topic.snippet ? <p className="topic-snippet">{topic.snippet}</p> : null}
            <p className="dek">{topic.dek}</p>
          </div>
        </div>
        <div className="topic-toolbar">
          <div className="axis">
            <span className="axis-left">Left leaning</span>
            <span className="axis-line">
              <span
                className="axis-marker"
                style={{ left: `${score}%`, background: leanColor(score) }}
                title={`Sample score ${score}`}
              />
            </span>
            <span className="axis-right">Right leaning</span>
          </div>
          <div className="nudges">
            <button
              type="button"
              className="nudge"
              onClick={() => scroll(-1)}
              disabled={!canLeft}
              aria-label={`Scroll ${topic.title} toward left-leaning coverage`}
            >
              ‹
            </button>
            <button
              type="button"
              className="nudge"
              onClick={() => scroll(1)}
              disabled={!canRight}
              aria-label={`Scroll ${topic.title} toward right-leaning coverage`}
            >
              ›
            </button>
          </div>
        </div>
        <p className="visually-hidden">
          Focused card: {focused?.outlet.name ?? "—"}. Sample score {score} of
          100, left to right.
        </p>
      </div>

      <div className="carousel-wrap">
        <div
          className="carousel"
          ref={scroller}
          tabIndex={0}
          role="region"
          aria-label={`${topic.title} coverage, left leaning to right leaning`}
        >
          {topic.articles.map((article, i) => (
            <ArticleCard
              key={`${topic.id}-${article.outletId}-${article.url}`}
              article={article}
              focused={i === focusIdx}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
