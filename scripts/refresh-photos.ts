import { pickTopicPhoto } from "../server/photo.ts";
import { readStoredDay, writeStoredDay } from "../server/store.ts";
import { istTodayIso } from "../src/lib/ist.ts";

const day = readStoredDay(istTodayIso());
if (!day) {
  console.error("no stored day");
  process.exit(1);
}
day.topics = day.topics.map((topic) => {
  const photo = pickTopicPhoto(topic.articles);
  return { ...topic, imageUrl: photo.imageUrl, imageCredit: photo.imageCredit };
});
writeStoredDay(day);
for (const topic of day.topics) {
  console.log(
    `${topic.imageCredit ?? "none"} | ${(topic.imageUrl ?? "").slice(0, 88)} | ${topic.title.slice(0, 48)}`,
  );
}
