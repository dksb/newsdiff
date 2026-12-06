import { leanColor } from "../lib/color";
import type { RankedArticle } from "../lib/types";

export function ArticleCard({
  article,
  focused = false,
}: {
  article: RankedArticle;
  focused?: boolean;
}) {
  const pip = leanColor(article.score);

  return (
    <article className={focused ? "card card-focused" : "card"}>
      <header className="card-head">
        <span className="pip" style={{ background: pip }} aria-hidden="true" />
        <p className="outlet">{article.outlet.name}</p>
        <p
          className="score"
          title="Sample score, 0 left leaning to 100 right leaning"
          aria-label={`Sample score ${article.score} of 100, left to right`}
        >
          {article.score}
        </p>
      </header>
      <h3 className="headline">
        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          {article.headline}
        </a>
      </h3>
      {article.snippet ? <p className="snippet">{article.snippet}</p> : null}
      <a
        className="read"
        href={article.url}
        target="_blank"
        rel="noopener noreferrer"
      >
        Read at {article.outlet.name}
        <span aria-hidden="true"> ↗</span>
      </a>
    </article>
  );
}
