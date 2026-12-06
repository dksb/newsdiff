import { useState } from "react";
import { leanColor, leanLabel } from "../lib/color";
import type { RankedArticle } from "../lib/types";

export function CompactRow({
  article,
  fallbackImage,
}: {
  article: RankedArticle;
  fallbackImage?: string;
}) {
  const [failed, setFailed] = useState(false);
  const pip = leanColor(article.score);
  const leaning = leanLabel(article.score);
  const src = (!failed && (article.imageUrl || fallbackImage)) || "";

  return (
    <a
      className="row"
      href={article.url}
      target="_blank"
      rel="noopener noreferrer"
      style={{ ["--lean" as string]: pip }}
      aria-label={`${article.outlet.name}, ${leaning}: ${article.headline}`}
    >
      {src ? (
        <img
          className="row-thumb"
          src={src}
          alt=""
          width={72}
          height={72}
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="row-thumb row-thumb-fallback" aria-hidden="true">
          {article.outlet.name.slice(0, 1)}
        </span>
      )}
      <span className="row-body">
        <span className="row-meta">
          <span className="row-outlet">{article.outlet.name}</span>
          <span className="lean-pill">
            <span className="lean-dot" aria-hidden="true" />
            {leaning}
          </span>
        </span>
        <span className="row-headline">{article.headline}</span>
      </span>
    </a>
  );
}
