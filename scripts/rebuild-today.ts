import { snapshotDay } from "../server/ingest.ts";
import { writeJobMeta, writeStoredDay } from "../server/store.ts";

async function main() {
  const day = await snapshotDay();
  writeStoredDay(day);
  writeJobMeta({
    isoDate: day.isoDate,
    lastRunMs: Date.now(),
    lastRunAt: day.storedAt,
  });
  console.log(`TOPICS ${day.topics.length} stored ${day.isoDate}`);
  for (const topic of day.topics) {
    const n = new Set(topic.articles.map((article) => article.outletId)).size;
    console.log(`${n} outlets | ${topic.title}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
