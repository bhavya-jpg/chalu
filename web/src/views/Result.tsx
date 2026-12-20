import type { Card, Field, Answers } from "@shared/types";
import { labels, display, answer } from "@shared/copy";
import { diffCards } from "@shared/evaluate";
import { sources } from "@shared/sources";
import { ProofRow } from "../components/ProofRow";
import { SourceDrawer } from "../components/SourceDrawer";
import { ArrowUpRight, Undo2, Pencil, ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
export type Snapshot = { a: Answers; card: Card; local: boolean };
export type Undo = Snapshot & { field: Field };
export function Result({
  current,
  previous,
  undo,
  edit,
  listen,
}: {
  current: Snapshot;
  previous?: Undo;
  undo: () => void;
  edit: (field?: Field) => void;
  listen: ReactNode;
}) {
  const { card, local, a } = current;
  const reduce = useReducedMotion();
  const diff = previous && diffCards(previous.card, card);
  const key = previous?.field;
  return (
    <motion.section className="result" initial={reduce?false:{y:10,opacity:.72}} animate={{y:0,opacity:1}} transition={{duration:.25}}>
      <div className="between">
        <h1>आपकी हक़ पर्ची</h1>
        {listen}
      </div>
      <p>जानकारी के लिए • सरकारी प्रमाण नहीं{local ? " · इस फ़ोन पर जाँच" : ""}</p>
      <div className="sheet">
        <div className="verdict"><div className="reminder">
          <h2 data-spoken-text>{card.headlineHi}</h2>
          {card.reasons.map((r) => (
            <p key={r.code}>{r.textHi}</p>
          ))}
        </div>
        <div className={"action" + (diff?.actionChanged ? " flash" : "")}>
          <b>
            <ArrowRight />
            अगला कदम
          </b>
          <h3>{card.nextActionHi}</h3>
        </div>
        </div><div className="documents"><div role="status" aria-live="polite">
          {previous && key && (
            <div className="change">
              <span>
                {labels[key]} · {display(key, answer(previous.a, key)!)} →{" "}
                {display(key, answer(a, key)!)}
                {diff?.actionChanged ? "। अगला कदम बदला।" : ""}
              </span>
              <button onClick={undo}>
                <Undo2 />
                वापस करें
              </button>
            </div>
          )}
        </div>
        {card.documents.length > 0 && (
          <>
            <h3>कागज़ों की तैयारी</h3>
            <p>आपके जवाब के अनुसार · बदलने के लिए दबाएँ</p>
            {card.documents.map((d, i) => (
              <motion.div key={d.key} initial={reduce || previous ? false : { opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.32, delay: 0.25 + i * 0.09 }}>
              <ProofRow
                row={d}
                changed={!!diff?.changedProofs.includes(d.key)}
                edit={() => edit(d.key)}
              />
              </motion.div>
            ))}
            <p className="small">पूरी सूची और विकल्प बोर्ड से पूछें।</p>
          </>
        )}
        <div className="buttons">
          <button className="outline" onClick={() => edit()}>
            <Pencil />
            जवाब बदलें
          </button>
          <a
            className="primary"
            href={sources.HELP.url}
            target="_blank"
            rel="noreferrer"
          >
            बोर्ड के संपर्क
            <ArrowUpRight />
          </a>
        </div>
        <SourceDrawer card={card} />
        <p className="small">{card.disclaimerHi}</p></div>
      </div>
    </motion.section>
  );
}
