import { sources, istDate, winterPhase } from "@shared/sources";
import { ArrowUpRight } from "lucide-react";
const DAY = 86400000;
const month = new Intl.DateTimeFormat("hi-IN-u-nu-latn", { month: "short", timeZone: "UTC" });
const week = new Intl.DateTimeFormat("hi-IN", { weekday: "short", timeZone: "UTC" });
export function WinterCalendar() {
  const today = istDate(new Date());
  const first = Date.parse(sources.WINTER.start);
  const total = (Date.parse(sources.WINTER.end) - first) / DAY + 1;
  const days = Array.from({ length: total }, (_, i) => new Date(first + i * DAY));
  return (
    <figure className="calendar">
      <figcaption>
        <b>{total} दिन</b>
        <span>10 दिसंबर 2026 – 20 जनवरी 2027</span>
      </figcaption>
      <div className="grid" aria-hidden>
        {days.slice(0, 7).map((d) => (
          <small key={+d}>{week.format(d)}</small>
        ))}
        {days.map((d, i) => {
          const iso = d.toISOString().slice(0, 10);
          return (
            <i key={iso} className={iso < today ? "past" : iso === today ? "today" : ""}>
              {d.getUTCDate()}
              {(i === 0 || d.getUTCDate() === 1) && <em>{month.format(d)}</em>}
            </i>
          );
        })}
      </div>
    </figure>
  );
}
export function WinterText() {
  const phase = winterPhase(istDate(new Date()));
  return (
    <>
      <p>
        धूल रोकने के लिए दिल्ली में निर्माण पर पाबंदियों का समय{" "}
        {phase === "before" ? "आने वाला है" : phase === "after" ? "बीत गया है" : "चल रहा है"}
        । आपातकालीन और ज़रूरी सरकारी काम जैसे कुछ अपवाद हैं।
      </p>
      <p>ये तारीखें आपके छूटे काम के दिन नहीं बतातीं।</p>
      <a className="inline-link" href={sources.WINTER.url} target="_blank" rel="noreferrer">
        {sources.WINTER.labelHi} <ArrowUpRight />
      </a>
    </>
  );
}
