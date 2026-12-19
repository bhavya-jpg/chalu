import { questions, display, labels, answer, followup } from "@shared/copy";
import { fields, type Field, type Value, type Answers } from "@shared/types";
import { AnswerChoices } from "../components/AnswerChoices";
import { Check as Tick, Undo2 } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
export function Summary({
  a,
  edit,
}: {
  a: Answers;
  edit?: (f: Field) => void;
}) {
  return (
    <aside>
      <h2>{edit ? "जवाब बदलें" : "आपके जवाब"}</h2>
      {!a.delhi && <p>जवाब देने पर वे यहाँ दिखेंगे।</p>}
      {fields.map((f) => {
        const v = answer(a, f);
        if (!v) return null;
        const row = (
          <>
            <span>{labels[f]}</span>
            <strong>{display(f, v)}</strong>
          </>
        );
        return edit ? (
          <button key={f} onClick={() => edit(f)}>
            {row}
          </button>
        ) : (
          <div key={f}>{row}</div>
        );
      })}
    </aside>
  );
}
export function Check({
  field,
  a,
  candidate,
  confirmText,
  pick,
  redo,
  mic,
  follow,
  edit,
  listen,
}: {
  field: Field;
  a: Answers;
  candidate?: Value;
  confirmText: string;
  pick: (v: Value) => void;
  redo: () => void;
  mic: ReactNode;
  follow: boolean;
  edit: boolean;
  listen: ReactNode;
}) {
  const q = questions[field],
    reduce = useReducedMotion();
  return (
    <section className="check">
      <div className="column">
        <div className="between">
          <b>
            {edit ? "जवाब बदलें · " : ""}चरण {q.group} / 6
          </b>
          {listen}
        </div>
        <div className="progress" aria-hidden>
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <i key={n} className={n <= q.group ? "filled" : ""} />
          ))}
        </div>
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18 }}
          key={field + String(candidate) + follow}
        >
          <h1>{candidate ? confirmText : follow ? followup : q.title}</h1>
          {candidate ? (
            <div className="options">
              <button className="primary" onClick={() => pick(candidate)}>
                सही है
                <Tick />
              </button>
              <button onClick={redo}>
                बदलें
                <Undo2 />
              </button>
            </div>
          ) : (
            <>
              {q.hint && !follow && <p>{q.hint}</p>}
              {mic}
              <AnswerChoices
                field={field}
                pick={pick}
                current={answer(a, field)}
              />
            </>
          )}
        </motion.div>
      </div>
      <Summary a={a} />
    </section>
  );
}
