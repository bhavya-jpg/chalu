import { sources, istDate, winterPhase } from "@shared/sources";
import { ArrowUpRight } from "lucide-react";
export function WinterStory() {
  const phase = winterPhase(istDate(new Date()));
  return (
    <section className="winter">
      <div>
        <h2>दिल्ली की सर्दी और निर्माण कार्य</h2>
        <p>
          धूल रोकने के लिए दिल्ली में निर्माण पर पाबंदियों का समय{" "}
          {phase === "before"
            ? "आने वाला है"
            : phase === "after"
              ? "बीत गया है"
              : "चल रहा है"}
          । आपातकालीन और ज़रूरी सरकारी काम जैसे कुछ अपवाद हैं। ये तारीखें आपके छूटे काम के दिन
          नहीं बतातीं।
        </p>
        <a href={sources.WINTER.url} target="_blank" rel="noreferrer">
          {sources.WINTER.labelHi} <ArrowUpRight />
        </a>
      </div>
      <div className="dates">
        <b>42 दिन</b>
        <span>10 दिसंबर 2026 – 20 जनवरी 2027</span>
        <div className="calendar" aria-hidden>
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i}>
              {Array.from({ length: 7 }, (_, j) => (
                <i key={j} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
