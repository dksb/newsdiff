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
      <h3 className="headline">{article.headline}</h3>
      {article.snippet &&
      article.snippet.toLowerCase() !== article.headline.toLowerCase() ? (
        <p className="snippet">{article.snippet}</p>
      ) : null}
      <a
        className="read"
        href={article.url}
        target="_blank"
        rel="noopener noreferrer"
        title={article.headline}
        aria-label={`Read original at ${article.outlet.name}: ${article.headline}`}
      >
        Read at {article.outlet.name}
        <span aria-hidden="true"> ↗</span>
      </a>
    </article>
  );
}
