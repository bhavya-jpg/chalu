import type { ReactNode } from "react";
import { ArrowUpRight, AudioLines } from "lucide-react";
import { sources } from "@shared/sources";
import { warning, privacy } from "@shared/copy";
import type { SourceID } from "@shared/types";
import { RouteLink, Mark } from "../components/Navigation";
import { WinterCalendar, WinterText } from "../components/WinterStory";
import { routes, type Navigate } from "../routes";

const Source = ({ id }: { id: SourceID }) => (
  <a className="inline-link" href={sources[id].url} target="_blank" rel="noreferrer">
    {sources[id].labelHi} <ArrowUpRight />
  </a>
);
const Open = ({ go }: { go: Navigate }) => (
  <RouteLink to="consent" go={go} className="primary">
    <AudioLines /> सहायक खोलें
  </RouteLink>
);
function Head({ title, children, photo, alt }: { title: string; children: ReactNode; photo?: string; alt?: string }) {
  return (
    <section className={"page-head wrap" + (photo ? " with-photo" : "")}>
      <div>
        <h1>{title}</h1>
        {children}
      </div>
      {photo && <img src={"/photos/" + photo} alt={alt} />}
    </section>
  );
}
const photos = [
  ["Jim Carter", "Male labour working at Building construction site", "https://commons.wikimedia.org/wiki/File:Male_labour_working_at_Building_construction_site.jpg", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0/"],
  ["Rioneno", "A construction worker (2017)", "https://commons.wikimedia.org/wiki/File:A_construction_worker_(2017).jpg", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0/"],
  ["Justin Morgan", "Female construction worker in India", "https://commons.wikimedia.org/wiki/File:Female_construction_worker_in_India_(4180249684).jpg", "CC BY-SA 2.0", "https://creativecommons.org/licenses/by-sa/2.0/"],
  ["Ramesh Lalwani", "Construction Worker Delhi", "https://commons.wikimedia.org/wiki/File:Construction_Worker_Delhi.jpg", "CC BY 2.0", "https://creativecommons.org/licenses/by/2.0/"],
];
export function InfoPage({ page, go }: { page: "rights" | "winter" | "how" | "about"; go: Navigate }) {
  if (page === "rights")
    return (
      <>
        <Head title="अपने हक़ जानें" photo="craft.webp" alt="फ़र्श पर नाप लेते हुए एक निर्माण श्रमिक">
          <p>पंजीकरण, रिन्यूअल और कागज़ों के बारे में बोर्ड क्या बताता है, आसान भाषा में।</p>
          <Open go={go} />
        </Head>
        <section className="wrap facts">
          <article>
            <h2>पहला पंजीकरण</h2>
            <div>
              <p>
                उम्र <b>18 से 59 वर्ष</b> और पिछले 12 महीनों में कम से कम <b>90 दिन</b> निर्माण का
                काम। अलग-अलग जगहों के दिन जोड़ सकते हैं।
              </p>
              <Source id="REG" />
              <Source id="CODE106" />
            </div>
          </article>
          <article>
            <h2>हर साल रिन्यूअल</h2>
            <div>
              <p>
                कार्ड बनने का साल और पिछले रिन्यूअल की तारीख अलग बातें हैं। अपनी <b>आख़िरी रसीद</b>{" "}
                देखें। तारीख पक्की न हो तो बोर्ड से पूछें।
              </p>
              <Source id="RENEW" />
            </div>
          </article>
          <article>
            <h2>तीन तरह के कागज़</h2>
            <div>
              <p>
                <b>उम्र</b>, <b>दिल्ली के पते</b> और <b>काम</b> का प्रमाण। कौन से कागज़ चलेंगे और
                विकल्प क्या हैं, यह बोर्ड से पूछें।
              </p>
              <Source id="DOCS" />
            </div>
          </article>
          <article>
            <h2>किससे पूछें</h2>
            <div>
              <p>जिला कार्यालय आपकी स्थिति और आगे का तरीका बता सकता है।</p>
              <Source id="HELP" />
            </div>
          </article>
        </section>
      </>
    );
  if (page === "winter")
    return (
      <>
        <section className="season page">
          <img src="/photos/delhi.webp" alt="दिल्ली में रात को सड़क किनारे सरिया काटते श्रमिक" />
          <div className="wrap season-grid">
            <div>
              <h1>सर्दी का असर</h1>
              <WinterText />
            </div>
            <WinterCalendar />
          </div>
        </section>
        <section className="wrap facts">
          <article>
            <h2>इस समय क्या करें</h2>
            <div>
              <p>काम कम हो तो कागज़ पूरे करने का समय निकालें। पिछली रसीद ढूँढें और काम का प्रमाण माँगें।</p>
              <Open go={go} />
            </div>
          </article>
          <article>
            <h2>क्या पक्का नहीं है</h2>
            <div>
              <p>चालू यह नहीं बता सकता कि आपको कोई भुगतान मिलेगा। आदेश बदल भी सकता है, इसलिए नई जानकारी जाँचें।</p>
              <Source id="HELP" />
            </div>
          </article>
        </section>
      </>
    );
  if (page === "how")
    return (
      <>
        <Head title="कैसे काम करता है">
          <p>छह छोटे हिस्से, एक समय पर एक सवाल। बोलें या बटन दबाएँ, दोनों साथ चलते हैं।</p>
        </Head>
        <ol className="wrap steps">
          <li><h2>आप बोलते हैं</h2><p>माइक सिर्फ़ आपके दबाने पर चलता है, हर बार अधिकतम 5 सेकंड।</p></li>
          <li><h2>चालू दोहराता है</h2><p>जो समझ आया, वह सामने लिखा दिखता है। “सही है” दबाने पर ही जवाब गिना जाता है।</p></li>
          <li><h2>तय नियम जाँचते हैं</h2><p>नतीजा AI नहीं बनाता। वह बोर्ड और कानून की जानकारी पर बने तय नियमों से आता है।</p></li>
          <li><h2>आपको पर्ची मिलती है</h2><p>अगला कदम, कागज़ों की सूची और सरकारी स्रोत। गलती हो तो बदलें या वापस करें।</p></li>
        </ol>
        <section className="wrap facts">
          <article>
            <h2>आवाज़ कहाँ जाती है</h2>
            <div><p>छोटी रिकॉर्डिंग समझने के लिए Sarvam AI को भेजी जाती है। उसी की आवाज़ सवाल पढ़ती है।</p></div>
          </article>
          <article>
            <h2>जवाब कहाँ रहते हैं</h2>
            <div><p>{privacy} साझा फ़ोन पर “नई जाँच” दबाकर फ़ोन दें।</p></div>
          </article>
          <article>
            <h2>नेटवर्क चला जाए तो</h2>
            <div><p>पेज खुला हो, तो बटन से जाँच पूरी कर सकते हैं। आवाज़ के लिए नेटवर्क चाहिए।</p><Open go={go} /></div>
          </article>
        </section>
      </>
    );
  return (
    <>
      <Head title="हमारे बारे में" photo="carry.webp" alt="सिर पर बाल्टी उठाए निर्माण स्थल पर जाती एक श्रमिक">
        <p>
          चालू एक हैकाथॉन प्रोटोटाइप है। यह दिल्ली के निर्माण श्रमिकों को बोर्ड जाने से पहले
          तैयारी करने में मदद करता है।
        </p>
        <Open go={go} />
      </Head>
      <section className="wrap facts">
        <article>
          <h2>चालू क्या नहीं है</h2>
          <div>
            <p>{warning} हम बोर्ड का रिकॉर्ड नहीं देख सकते और किसी भुगतान की पुष्टि नहीं करते।</p>
          </div>
        </article>
        <article>
          <h2>जानकारी कब जाँची गई</h2>
          <div><p>सरकारी स्रोत 20 दिसंबर 2026 को देखे गए। बोर्ड जाने से पहले नई जानकारी जाँचें।</p></div>
        </article>
        <article>
          <h2>तस्वीरें</h2>
          <div>
            <p>तस्वीरों में दिख रहे लोगों का इस सेवा से कोई संबंध नहीं है। तस्वीरें काटी और छोटी की गई हैं।</p>
            <ul className="photo-credits" lang="en">
              {photos.map(([by, name, url, licence, terms]) => (
                <li key={url}>
                  <a href={url} target="_blank" rel="noreferrer">{name}</a>, {by},{" "}
                  <a href={terms} target="_blank" rel="noreferrer">{licence}</a>
                </li>
              ))}
            </ul>
          </div>
        </article>
      </section>
    </>
  );
}
export function Footer({ go }: { go: Navigate }) {
  return (
    <footer className="deep site-foot">
      <div className="wrap">
        <div className="foot-brand"><Mark />चालू</div>
        <p>{warning}</p>
        <nav aria-label="फ़ुटर">
          {(["rights", "winter", "how", "about"] as const).map((id) => (
            <RouteLink key={id} to={id} go={go}>{routes[id][1]}</RouteLink>
          ))}
        </nav>
      </div>
    </footer>
  );
}
