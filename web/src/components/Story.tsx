import { useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { ArrowRight, AudioLines } from "lucide-react";
import { evaluate, rules } from "@shared/evaluate";
import { istDate } from "@shared/sources";
import { labels, states } from "@shared/copy";
import { proofs, type Card, type Proof, type Tri } from "@shared/types";
import { Orb } from "./Orb";
import { RouteLink } from "./Navigation";
import type { Navigate } from "../routes";

export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, delay, ease: [0.2, 0.7, 0.2, 1] }}
    >
      {children}
    </motion.div>
  );
}

function Word({ progress, from, to, children }: { progress: MotionValue<number>; from: number; to: number; children: string }) {
  const opacity = useTransform(progress, [from, to], [0.22, 1]);
  return <motion.span style={{ opacity }}>{children} </motion.span>;
}
const lines = [
  "सर्दी आई, काम रुक गया।",
  "कार्ड कब बना था, यह याद है। आख़िरी बार रिन्यू कब हुआ, यह नहीं।",
  "बोर्ड के दफ़्तर जाने से पहले क्या तैयार रखें?",
];
// Words light up with the reader's scroll. The text is complete without motion.
export function Opening() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.8", "end 0.75"] });
  const total = lines.join(" ").split(" ").length;
  let n = 0;
  return (
    <section ref={ref} className="opening wrap">
      {lines.map((line) => (
        <p key={line}>
          {reduce
            ? line
            : line.split(" ").map((word) => {
                const i = n++;
                return (
                  <Word key={i} progress={scrollYProgress} from={i / total} to={Math.min(1, (i + 3) / total)}>
                    {word}
                  </Word>
                );
              })}
        </p>
      ))}
    </section>
  );
}

// The sample uses the same decision rules as the assistant.
export function LiveSlip() {
  const [docs, setDocs] = useState<Record<Proof, Tri>>({ age: "yes", address: "yes", work: "unsure" });
  const reduce = useReducedMotion();
  const card = evaluate(
    { delhi: "yes", ageBand: "18to59", workRoute: "employer", days90: "yes", cardEver: "yes", lastAction: "yearOrMore", docs },
    istDate(new Date()),
    rules,
  ) as Card;
  const order: Tri[] = ["yes", "no", "unsure"];
  return (
    <div className="slip">
      <p className="tag">उदाहरण · कागज़ की स्थिति बदलकर देखें</p>
      <h3>{card.headlineHi}</h3>
      <div className="slip-rows">
        {proofs.map((key) => (
          <div role="group" aria-label={labels[key]} key={key}>
            <b>{labels[key]}</b>
            <span>
              {order.map((state) => (
                <button key={state} className={state} aria-pressed={docs[key] === state} onClick={() => setDocs({ ...docs, [key]: state })}>
                  {docs[key] === state && (
                    <motion.i layoutId={"state-" + key} transition={{ duration: reduce ? 0 : 0.22 }} />
                  )}
                  <em>{states[state]}</em>
                </button>
              ))}
            </span>
          </div>
        ))}
      </div>
      <div className="slip-next" aria-live="polite">
        <b>अगला कदम</b>
        <motion.p key={card.nextActionHi} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28 }}>
          {card.nextActionHi}
        </motion.p>
      </div>
    </div>
  );
}

export function Craft({ go }: { go: Navigate }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const clip = useTransform(scrollYProgress, [0, 1], ["inset(12% 22% 12% 22% round 18px)", "inset(0% 0% 0% 0% round 0px)"]);
  const scale = useTransform(scrollYProgress, [0, 1], [1.14, 1]);
  return (
    <section ref={ref} className="craft">
      <motion.div className="craft-frame" style={reduce ? undefined : { clipPath: clip }}>
        <motion.img src="/photos/craft.webp" alt="फ़र्श पर नाप लेते हुए एक निर्माण श्रमिक" loading="lazy" style={reduce ? undefined : { scale }} />
      </motion.div>
      <div className="wrap">
        <Reveal className="craft-note">
          <h2>काम का हिसाब रखते हैं, तो कार्ड का भी रखें</h2>
          <p>पहले पंजीकरण के लिए पिछले 12 महीनों में कम से कम 90 दिन का काम बताया गया है। बोर्ड हर साल रिन्यूअल बताता है।</p>
          <RouteLink to="rights" go={go} className="inline-link">
            पंजीकरण और रिन्यूअल समझें <ArrowRight />
          </RouteLink>
        </Reveal>
      </div>
    </section>
  );
}

export function Finale({ go }: { go: Navigate }) {
  return (
    <section className="finale deep">
      <Orb state="ready" />
      <Reveal>
        <h2>बस छह छोटे हिस्से। शुरू करें?</h2>
        <RouteLink to="consent" go={go} className="sun">
          <AudioLines /> सहायक खोलें
        </RouteLink>
      </Reveal>
    </section>
  );
}
