import { intro, privacy, warning, followup } from "@shared/copy";
import { Mic, Hand, ShieldCheck, ArrowRight } from "lucide-react";
import { WinterCalendar, WinterText } from "../components/WinterStory";
import { Orb } from "../components/Orb";
import { Opening, LiveSlip, Craft, Finale, Reveal } from "../components/Story";
import { RouteLink } from "../components/Navigation";
import type { Navigate } from "../routes";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
export function Home({
  start,
  voice,
  go,
}: {
  start: (mic: boolean) => void;
  voice: boolean;
  go: Navigate;
}) {
  const reduce = useReducedMotion();
  const hero = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: hero, offset: ["start start", "end start"] });
  const drift = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);
  const line = (delay: number) => ({
    initial: reduce ? (false as const) : { y: "105%" },
    animate: { y: 0 },
    transition: { duration: 0.6, delay, ease: [0.2, 0.75, 0.2, 1] as const },
  });
  return (
    <>
      <section className="hero" ref={hero}>
        <motion.img
          className="hero-photo"
          style={reduce ? undefined : { y: drift, scale: 1.08 }}
          src="/photos/portrait.webp"
          alt="बाँस की मचान के बीच मुस्कुराते हुए एक निर्माण श्रमिक"
        />
        <div className="wrap hero-grid">
          <div className="lead">
            <h1>
              <span className="mask"><motion.span {...line(0)}>लेबर कार्ड की जाँच</motion.span></span>{" "}
              <span className="mask"><motion.em {...line(0.09)}>कहाँ से शुरू करें?</motion.em></span>
            </h1>
            <p className="intro">{intro}</p>
            <div className="buttons">
              <button className={voice ? "sun" : "ghost"} onClick={() => start(true)}>
                <Mic />
                बोलकर शुरू करें
              </button>
              <button className={voice ? "ghost" : "sun"} onClick={() => start(false)}>
                <Hand />
                बटन से जवाब दें
              </button>
            </div>
            {!voice && (
              <p className="small mode">अभी माइक उपलब्ध नहीं है। बटन से जाँच पूरी करें।</p>
            )}
          </div>
        </div>
      </section>
      <div className="safety">
        <div className="wrap">
          <ShieldCheck />
          <p>
            <b>{warning}</b> {privacy}
          </p>
        </div>
      </div>
      <Opening />
      <section className="wrap talk">
        <Reveal>
          <h2>जैसे बात करते हैं, वैसे ही जवाब दें</h2>
          <p>
            कार्ड बनने का साल याद है, पर रिन्यूअल का नहीं? चालू अंदाज़ा नहीं लगाता। वह दोबारा
            पूछता है, और आपकी पुष्टि के बाद ही आगे बढ़ता है।
          </p>
          <RouteLink to="how" go={go} className="inline-link">
            पूरा तरीका देखें <ArrowRight />
          </RouteLink>
        </Reveal>
        <Reveal delay={0.08}><figure className="exchange">
          <Orb state="speaking" />
          <div>
            <figcaption>उदाहरण</figcaption>
            <blockquote className="worker">दो हज़ार तेईस में बना था।</blockquote>
            <blockquote>{followup}</blockquote>
          </div>
        </figure></Reveal>
      </section>
      <section className="season">
        <img src="/photos/delhi.webp" alt="दिल्ली में रात को सड़क किनारे सरिया काटते श्रमिक" loading="lazy" />
        <div className="wrap season-grid">
          <Reveal>
            <h2>दिल्ली की सर्दी और निर्माण कार्य</h2>
            <WinterText />
          </Reveal>
          <Reveal delay={0.08}>
            <WinterCalendar />
          </Reveal>
        </div>
      </section>
      <section className="wrap slip-story">
        <Reveal><LiveSlip /></Reveal>
        <Reveal delay={0.08}>
          <h2>बोर्ड जाने से पहले, हाथ में एक साफ़ पर्ची</h2>
          <p>
            हक़ पर्ची बताती है कि क्या जाँचना है, कौन से कागज़ पास हैं और कौन से जुटाने हैं। कोई
            जवाब बदले, तो सिर्फ़ उससे जुड़ी बात बदलती है।
          </p>
        </Reveal>
      </section>
      <Craft go={go} />
      <Finale go={go} />
    </>
  );
}
