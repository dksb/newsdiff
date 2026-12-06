import { refreshArticleLeads } from "../server/ingest.ts";
import { readStoredDay } from "../server/store.ts";
import { istTodayIso } from "../src/lib/ist.ts";

async function main() {
  const iso = istTodayIso();
  const day = readStoredDay(iso);
  if (!day) {
    console.error(`no stored day ${iso}`);
    process.exit(1);
  }
  const next = await refreshArticleLeads(day);
  console.log(
    `LEADS topics ${next.topics.length} skipped ${next.skippedOutlets.map((s) => s.name).join(", ") || "none"}`,
  );
  let empty = 0;
  let total = 0;
  for (const topic of next.topics) {
    for (const article of topic.articles) {
      total += 1;
      if (!article.snippet.trim()) empty += 1;
    }
  }
  console.log(`cards ${total} empty ${empty} gnews ${next.topics.flatMap((t) => t.articles).filter((a) => /news\.google\.com/.test(a.url)).length}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
