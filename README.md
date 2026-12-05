# NewsDiff

India-first web app: one IST day’s top topics, each a left-to-right carousel of coverage from more liberal to more conservative.

This repo is the **sample-day** MVP. There is no live news ingest and **no LLM** in the app.

## Sample scores

Cards are ordered by a number, not by a model:

`sampleScore = clamp(outletPrior + articleOffset, 0, 100)`

- **Outlet prior** (0–100) is the large weight. Anchors: ThePrint far left, Swarajya far right. Table in `src/data/outlets.ts`.
- **Article offset** is a tiny integer in the fixture (`src/data/sample-day.ts`) so neighbouring cards can swap.
- The UI labels this **sample scores**, not AI ranked.

Later live ingest can cluster topics by headline/URL/entity overlap with rules first. A local lightweight LLM is only in scope if rules cannot separate stories.

## Run

```bash
npm install
npm run dev
```

## Sample edition

Thursday, 3 December 2026 (IST) — an invented coherent news day.
