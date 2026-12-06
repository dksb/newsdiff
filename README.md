# NewsDiff

India-first web app: one IST day’s top topics, each a left-to-right carousel of coverage from more liberal to more conservative.

Live IST ingest. Ranking does **not** use a model. Topic grouping uses a local Ollama model (`qwen2.5:1.5b-instruct-q4_K_M`, Llama 3.2 1B only if RAM is too low).

## Sample scores

Cards are ordered by a number, not by a model:

`sampleScore = clamp(outletPrior + articleOffset, 0, 100)`

- **Outlet prior** (0–100) is the large weight. Anchors: ThePrint far left, Swarajya far right. Table in `src/data/outlets.ts`.
- **Article offset** is a tiny integer from keyword cues on the original headline, so neighbouring cards can swap.
- The UI labels this **sample scores**, not AI ranked.

Topic grouping runs server-side via Ollama. Each topic block gets a dry title and blurb from the local model; carousel cards keep that outlet’s own snippet. Ranking stays `outletPrior + articleOffset`. Articles that do not fit a cluster are dropped. The clustered day is written to `data/days/{IST-date}.json`. `/api/day` serves that file and does not cluster on page load. Every 2 hours a background job re-fetches today’s IST RSS, clusters, and **merges** new topics and new articles into the stored snapshot. Last-run time is on disk, so a process restart does not re-cluster until those 2 hours are up. `?refresh=1` forces a merge job but still returns the current cache immediately.

## Run

```bash
npm install
npm run dev
```

## Sample edition

Edition is today’s calendar day in IST (`Asia/Kolkata`). Outlets without a usable dated feed are skipped.
