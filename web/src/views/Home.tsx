import { intro, privacy, warning } from "@shared/copy";
import { Mic, Hand, ShieldCheck, MapPin } from "lucide-react";
import { WinterStory } from "../components/WinterStory";
import { motion, useReducedMotion } from "motion/react";
export function Home({
  start,
  voice,
}: {
  start: (mic: boolean) => void;
  voice: boolean;
}) {
  return (
    <>
      <section className="hero">
        <motion.div
          className="lead"
          initial={useReducedMotion() ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="location">
            <MapPin size={19} /> दिल्ली <span>•</span> निर्माण श्रमिक
          </div>
          <h1>
            लेबर कार्ड की जाँच
            <br />
            <em>कहाँ से शुरू करें?</em>
          </h1>
          <p className="intro">{intro}</p>
          <div className="buttons">
            <button
              className={voice ? "primary" : "outline"}
              onClick={() => start(true)}
            >
              <Mic />
              बोलकर शुरू करें
            </button>
            <button
              className={voice ? "outline" : "primary"}
              onClick={() => start(false)}
            >
              <Hand />
              बटन से जवाब दें
            </button>
          </div>
          {!voice && (
            <p className="small mode">
              अभी माइक उपलब्ध नहीं है। बटन से जाँच पूरी करें।
            </p>
          )}
          <div className="safety">
            <ShieldCheck />
            <p>
              {warning}
              <br />
              {privacy}
            </p>
          </div>
        </motion.div>
        <div className="art">
          <img
            src="/site.svg"
            alt="सर्दी की धूप में निर्माण स्थल पर हेलमेट पहने श्रमिक का चित्र"
          />
        </div>
      </section>
      <WinterStory />
    </>
  );
}
