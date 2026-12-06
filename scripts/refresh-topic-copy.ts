import { refreshTopicSnippets } from "../server/ingest.ts";
import { readStoredDay } from "../server/store.ts";
import { istTodayIso } from "../src/lib/ist.ts";
import { isCompletePhrase } from "../server/rewrite.ts";

async function main() {
  const iso = istTodayIso();
  const day = readStoredDay(iso);
  if (!day) {
    console.error(`no stored day ${iso}`);
    process.exit(1);
  }
  const next = await refreshTopicSnippets(day);
  for (const [i, topic] of next.topics.entries()) {
    const first = (topic.snippet.split(/(?<=\.)\s+/)[0] ?? "").replace(/[.]+$/, "");
    const titleOk = isCompletePhrase(topic.title);
    const snipOk = isCompletePhrase(first);
    console.log(
      `${String(i + 1).padStart(2, "0")} title=${titleOk ? "ok" : "BAD"} snip=${snipOk ? "ok" : "BAD"}`,
    );
    console.log(`   T ${topic.title}`);
    console.log(`   S ${topic.snippet}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
