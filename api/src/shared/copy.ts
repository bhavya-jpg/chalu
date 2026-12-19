import type { Answers, Field, Proof, Value, Card, Speech } from "./types";
import { proofs } from "./types";
export const labels = {
  delhi: "दिल्ली में काम",
  ageBand: "उम्र",
  workRoute: "काम का तरीका",
  days90: "90 दिन का काम",
  cardEver: "बोर्ड का कार्ड",
  lastAction: "पिछली बार बना या रिन्यू हुआ",
  age: "उम्र का प्रमाण",
  address: "दिल्ली के पते का प्रमाण",
  work: "काम का प्रमाण",
};
export const states = { yes: "पास है", no: "जुटाना है", unsure: "पुष्टि करें" };
export const intro =
  "कुछ आसान सवालों के जवाब दें। जानें कि क्या जाँचना है और कौन से कागज़ तैयार रखें।";
export const warning =
  "यह सरकारी सेवा नहीं है। अपना आधार नंबर, बैंक की जानकारी या ओटीपी न बताएँ।";
export const privacy =
  "जवाब सिर्फ़ इस जाँच तक रहते हैं। पेज फिर खोलने पर जाँच नई शुरू होगी।";
export const retry = "ठीक से समझ नहीं आया। फिर बोलें या बटन दबाएँ।";
export const followup =
  "क्या कार्ड बनने के बाद रिन्यू हुआ था? पिछली बार से कितना समय हुआ?";
const tri = { yes: "हाँ", no: "नहीं", unsure: "पता नहीं" };
const q = (
  group: number,
  title: string,
  options: Partial<Record<Value, string>>,
  hint = "",
) => ({ group, title, options, hint });
const doc = (k: Proof, n: number) =>
  q(
    6,
    "क्या आपके पास " + labels[k] + " है?",
    { ...tri, yes: "मेरे पास है", no: "नहीं है" },
    "कागज़ " + n + " / 3 · कोई कागज़ अपलोड नहीं करना है।",
  );
export const questions = {
  delhi: q(
    1,
    "क्या आपने दिल्ली में निर्माण का काम किया है?",
    tri,
    "सिर्फ़ दिल्ली (NCT) की बात करें। नोएडा या गुरुग्राम की नहीं।",
  ),
  ageBand: q(2, "आपकी उम्र किस दायरे में है?", {
    under18: "18 से कम",
    "18to59": "18 से 59",
    "60plus": "60 या ज़्यादा",
    unsure: "पता नहीं",
  }),
  workRoute: q(3, "आप किस तरह काम करते हैं?", {
    employer: "ठेकेदार या कंपनी के साथ",
    chowk: "मज़दूर चौक से",
    other: "अन्य",
    unsure: "पता नहीं",
  }),
  days90: q(
    4,
    "पिछले 12 महीनों में आपने कम से कम 90 दिन निर्माण का काम किया है?",
    tri,
    "अलग-अलग जगहों पर किए गए काम के दिन भी जोड़ें।",
  ),
  cardEver: q(5, "क्या आपका दिल्ली निर्माण श्रमिक बोर्ड का कार्ड कभी बना है?", tri),
  lastAction: q(
    5,
    "पिछली बार कार्ड कब बना या रिन्यू हुआ था?",
    {
      underYear: "एक साल से कम",
      yearOrMore: "एक साल या ज़्यादा",
      unsure: "याद नहीं",
    },
    "क्या कार्ड बनने के बाद रिन्यू हुआ था? आख़िरी रिन्यूअल से गिनें।",
  ),
  age: doc("age", 1),
  address: doc("address", 2),
  work: doc("work", 3),
};
export const isProof = (f: Field): f is Proof => proofs.some((k) => k === f);
export const answer = (a: Answers, f: Field) =>
  isProof(f) ? a.docs?.[f] : a[f];
export const display = (f: Field, v: Value) => questions[f].options[v];
// Spoken copy is deliberately independent of the UI layout and progress counters.
const spoken: Record<Exclude<Field, Proof> | "intro", string> = {
  intro:
    "नमस्ते। चलिए, देखते हैं कि लेबर कार्ड के लिए आपको कौन से कागज़ तैयार रखने हैं। " +
    warning +
    " " +
    privacy,
  delhi:
    "क्या आपने दिल्ली में निर्माण का काम किया है? आप हाँ, नहीं, या पता नहीं कह सकते हैं।",
  ageBand:
    "आपकी उम्र कितनी है? अठारह से कम, अठारह से उनसठ के बीच, या साठ साल या उससे ज़्यादा? पक्का नहीं है तो कोई बात नहीं।",
  workRoute:
    "आप ठेकेदार या कंपनी के साथ काम करते हैं, मज़दूर चौक से काम लेते हैं, या किसी और तरह से? अगर पक्का नहीं है, तो पता नहीं कह सकते हैं।",
  days90:
    "पिछले बारह महीनों में, क्या आपने कम से कम नब्बे दिन निर्माण का काम किया है? हाँ, नहीं, या पता नहीं?",
  cardEver:
    "क्या आपका दिल्ली निर्माण श्रमिक बोर्ड का कार्ड कभी बना है? हाँ, नहीं, या याद नहीं?",
  lastAction:
    "कार्ड बनने के बाद कभी रिन्यू कराया था? आख़िरी बार कार्ड बने या रिन्यू हुए एक साल से कम हुआ है, या एक साल या ज़्यादा? याद नहीं है तो बता दीजिए।",
};
const naturalNumbers = (s: string) =>
  s
    .replace(/\b12\b/g, "बारह")
    .replace(/\b18\b/g, "अठारह")
    .replace(/\b59\b/g, "उनसठ")
    .replace(/\b60\b/g, "साठ")
    .replace(/\b90\b/g, "नब्बे");
export function prompt(s: Speech, card?: Card) {
  if (s.kind === "question") {
    if (s.field !== "intro" && isProof(s.field))
      return (
        questions[s.field].title + " आप कह सकते हैं, मेरे पास है, नहीं है, या पता नहीं।"
      );
    return spoken[s.field];
  }
  if (s.kind === "confirmation") {
    if (isProof(s.field) && s.value === "no")
      return labels[s.field] + " आपके पास नहीं है। सही है?";
    return (
      "मैंने सुना, “" +
      naturalNumbers(display(s.field, s.value)!) +
      "।” क्या यह सही है?"
    );
  }
  if (!card) throw Error("Incomplete");
  const docs = card.documents.map((d) =>
    d.state === "yes"
      ? labels[d.key] + " आपके पास है।"
      : d.state === "no"
        ? labels[d.key] + " जुटाना है।"
        : "देख लीजिए कि " + labels[d.key] + " आपके पास है या नहीं।",
  );
  return naturalNumbers(
    [
      card.nextActionHi,
      card.headlineHi + "।",
      ...card.reasons.map((r) => r.textHi),
      ...docs,
      card.disclaimerHi,
    ].join(" "),
  );
}
