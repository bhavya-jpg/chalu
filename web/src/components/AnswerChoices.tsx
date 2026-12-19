import { ArrowRight, Check } from "lucide-react";
import { questions } from "@shared/copy";
import type { Field, Value } from "@shared/types";
export function AnswerChoices({
  field,
  pick,
  current,
}: {
  field: Field;
  pick: (v: Value) => void;
  current?: Value;
}) {
  return (
    <div className="options">
      {Object.entries(questions[field].options).map(([v, title]) => (
        <button
          key={v}
          aria-pressed={v === current}
          onClick={(e) => {
            if (e.detail < 2) pick(v as Value);
          }}
        >
          {title}
          {v === current ? <Check /> : <ArrowRight />}
        </button>
      ))}
    </div>
  );
}
