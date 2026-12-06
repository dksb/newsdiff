import { useEffect, useMemo, useState } from "react";
import { BAND_LABEL, type LeanBand } from "../lib/color";
import { clipBrief } from "../lib/pill";
import { articlesInBand, densestBand } from "../lib/spectrum";
import type { RankedArticle, RankedTopic } from "../lib/types";
import { CompactRow } from "./CompactRow";
import { CoverageBar } from "./CoverageBar";
import { Sheet } from "./Sheet";

export function TopicPanel({
  topic,
  updated,
}: {
  topic: RankedTopic;
  updated?: string;
}) {
  const [tab, setTab] = useState<LeanBand>(() => densestBand(topic.articles));
  const [compare, setCompare] = useState(false);

  useEffect(() => {
    setTab(densestBand(topic.articles));
    setCompare(false);
  }, [topic.id, topic.articles]);

  const rows = useMemo(
    () => articlesInBand(topic.articles, tab),
    [topic.articles, tab],
  );

  const brief = clipBrief(topic.snippet || topic.title, topic.title, 180);
  const meta = `${topic.articles.length} outlet${topic.articles.length === 1 ? "" : "s"}${
    updated ? ` · updated ${updated}` : ""
  }`;

  return (
    <article className="topic-panel" id={topic.id}>
      <h2 className="topic-title">{topic.title}</h2>
      <p className="topic-brief">{brief}</p>
      <p className="topic-meta">{meta}</p>
      <CoverageBar articles={topic.articles} active={tab} onSelect={setTab} />
      <div className="tabs" role="tablist" aria-label="Lean tabs">
        {(["left", "center", "right"] as LeanBand[]).map((band) => {
          const n = articlesInBand(topic.articles, band).length;
          return (
            <button
              key={band}
              type="button"
              role="tab"
              aria-selected={tab === band}
              className={`tab tab-${band}${tab === band ? " is-active" : ""}`}
              onClick={() => setTab(band)}
            >
              {BAND_LABEL[band]}
              <span className="tab-count">{n}</span>
            </button>
          );
        })}
      </div>
      <div className="rows" role="tabpanel">
        {rows.length === 0 ? (
          <p className="empty-tab">
            No {BAND_LABEL[tab].toLowerCase()} coverage in today’s cluster for
            this story.
          </p>
        ) : (
          rows.map((article) => (
            <CompactRow
              key={`${topic.id}-${article.outletId}-${article.url}`}
              article={article}
              fallbackImage={topic.imageUrl}
            />
          ))
        )}
      </div>
      <button type="button" className="compare-btn" onClick={() => setCompare(true)}>
        Compare all
      </button>
      <Sheet
        title="Compare all"
        open={compare}
        onClose={() => setCompare(false)}
      >
        <p className="sheet-lead">Every outlet in this cluster, left to right.</p>
        <div className="rows">
          {topic.articles.map((article: RankedArticle) => (
            <CompactRow
              key={`all-${article.outletId}-${article.url}`}
              article={article}
              fallbackImage={topic.imageUrl}
            />
          ))}
        </div>
      </Sheet>
    </article>
  );
}
