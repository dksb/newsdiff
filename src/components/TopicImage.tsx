import { useState } from "react";
import type { RankedTopic } from "../lib/types";

export function TopicImage({ topic }: { topic: RankedTopic }) {
  const [failed, setFailed] = useState(false);
  if (!topic.imageUrl || failed) return null;

  return (
    <figure className="topic-photo">
      <img
        src={topic.imageUrl}
        alt=""
        onError={() => setFailed(true)}
      />
      {topic.imageCredit ? (
        <figcaption>Photo via {topic.imageCredit}</figcaption>
      ) : null}
    </figure>
  );
}
