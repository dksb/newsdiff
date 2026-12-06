import { BAND_LABEL, type LeanBand } from "../lib/color";
import { coverageCounts } from "../lib/spectrum";
import type { RankedArticle } from "../lib/types";

export function CoverageBar({
  articles,
  active,
  onSelect,
}: {
  articles: RankedArticle[];
  active: LeanBand;
  onSelect: (band: LeanBand) => void;
}) {
  const counts = coverageCounts(articles);
  const bands: LeanBand[] = ["left", "center", "right"];

  return (
    <div className="coverage" aria-label="Coverage across the spectrum">
      {bands.map((band) => {
        const n = counts[band];
        return (
          <button
            key={band}
            type="button"
            aria-pressed={active === band}
            className={`coverage-seg coverage-${band}${active === band ? " is-active" : ""}`}
            style={{ flexGrow: Math.max(n, 0.4), flexBasis: 0 }}
            onClick={() => onSelect(band)}
            title={`${BAND_LABEL[band]}: ${n} of ${articles.length}`}
          >
            <span className="visually-hidden">
              {BAND_LABEL[band]}, {n} outlet{n === 1 ? "" : "s"}
            </span>
          </button>
        );
      })}
    </div>
  );
}
