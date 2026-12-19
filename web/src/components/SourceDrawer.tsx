import { sources } from "@shared/sources";
import { ArrowUpRight } from "lucide-react";
import type { Card } from "@shared/types";
export function SourceDrawer({ card }: { card: Card }) {
  return (
    <details>
      <summary>यह क्यों बताया?</summary>
      {card.sourceIds.map((id) => (
        <div className="source" key={id}>
          <a href={sources[id].url} target="_blank" rel="noreferrer">
            {sources[id].labelHi}
            <ArrowUpRight size={18} />
          </a>
          <p>
            {sources[id].claim} · {sources[id].checkedOn}
          </p>
        </div>
      ))}
    </details>
  );
}
