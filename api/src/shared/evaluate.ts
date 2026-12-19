import { nextStep, validateAnswers } from "./validate";
import { requireSources } from "./sources";
import { labels } from "./copy";
import {
  proofs,
  type Card,
  type Outcome,
  type Evaluation,
  type Answers,
  type SourceID,
} from "./types";
export const rules = { version: "2026-12-19.1" };
const disclaimerHi =
  "हम बोर्ड का रिकॉर्ड नहीं देख सकते। इस जाँच से किसी भुगतान या सरकारी सहायता की पुष्टि नहीं होती।";
export function evaluate(
  input: Answers,
  asOfIST: string,
  policy = rules,
): Evaluation {
  const a = validateAnswers(input);
  const rulesVersion = policy.version;
  if (!/^\d{4}-\d\d-\d\d$/.test(asOfIST)) throw Error("Rules unavailable");
  const next = nextStep(a);
  if (next) return { kind: "incomplete", nextStep: next, rulesVersion };
  const reasons: Card["reasons"] = [];
  const documents: Card["documents"] = [];
  function reason(code: string, textHi: string, ...sourceIds: SourceID[]) {
    reasons.push({ code, textHi, sourceIds });
  }
  function card(
    outcome: Outcome,
    headlineHi: string,
    nextActionHi: string,
  ): Card {
    const ids = new Set<SourceID>(reasons.flatMap((r) => r.sourceIds));
    if (documents.length) ids.add("DOCS");
    ids.add("HELP");
    return {
      outcome,
      headlineHi,
      nextActionHi,
      reasons,
      documents,
      disclaimerHi,
      sourceIds: requireSources([...ids]),
      rulesVersion,
    };
  }
  const refer = "जिला कार्यालय में अपनी स्थिति और आगे का तरीका पूछें।";
  if (a.delhi === "no") {
    reason("SCOPE", "यह जाँच सिर्फ़ दिल्ली में निर्माण कार्य के लिए है।", "REG");
    return card(
      "OUT_OF_SCOPE",
      "काम वाले राज्य में पता करें",
      "जहाँ आपने काम किया है, वहाँ के निर्माण श्रमिक बोर्ड से संपर्क करें।",
    );
  }
  if (a.delhi === "unsure") {
    reason("LOCATION", "आपको पक्का नहीं है कि काम दिल्ली की सीमा में हुआ था।", "REG");
    return card("CHECK_WITH_BOARD", "काम की जगह जाँचें", refer);
  }
  if (a.ageBand !== "18to59") {
    reason(
      "AGE",
      "पहले पंजीकरण के लिए उम्र 18 से 59 वर्ष है। पुरानी सदस्यता या विशेष स्थिति के लिए बोर्ड से पूछें।",
      "REG",
      "CODE106",
    );
    return card(
      "CHECK_WITH_BOARD",
      a.ageBand === "unsure" ? "उम्र की पुष्टि करें" : "उम्र के बारे में बोर्ड से पूछें",
      refer,
    );
  }
  const work =
    a.workRoute === "employer"
      ? "ठेकेदार से काम का प्रमाण पूछें। ज़रूरत हो तो बोर्ड से विकल्प की पुष्टि करें।"
      : a.workRoute === "chowk"
        ? "पंजीकृत निर्माण श्रमिक यूनियन से काम के प्रमाण के बारे में पूछें। बोर्ड से विकल्प की पुष्टि करें।"
        : "काम का कौन सा प्रमाण चलेगा, यह बोर्ड से पूछें।";
  for (const key of proofs) {
    const state = a.docs![key]!;
    const actionHi =
      state === "yes"
        ? labels[key] + " साथ रखें।"
        : state === "unsure"
          ? "जाँचें कि " + labels[key] + " आपके पास है या नहीं।"
          : key === "work"
            ? work
            : labels[key] + " जुटाएँ। मान्य कागज़ बोर्ड से पूछें।";
    documents.push({ key, state, actionHi });
  }
  let outcome: Outcome = "CHECK_WITH_BOARD",
    headline = "बोर्ड से पुष्टि करें",
    action = refer;
  if (a.days90 !== "yes") {
    headline = "काम के दिनों की पुष्टि करें";
    reason(
      "DAYS",
      a.days90 === "no"
        ? "आपने पिछले 12 महीनों में 90 दिन से कम काम बताया। पहले पंजीकरण के लिए कम से कम 90 दिन बताए गए हैं।"
        : "पिछले 12 महीनों में 90 दिन का काम हुआ या नहीं, इसकी पुष्टि बाकी है।",
      "REG",
      "CODE106",
    );
    action = "काम के दिन गिनें और बोर्ड से अपनी स्थिति पूछें।";
  }
  if (a.cardEver === "unsure") {
    reason(
      "MEMBERSHIP",
      "आपको याद नहीं कि पहले कार्ड बना था या नहीं।",
      "REG",
      "RENEW",
    );
    if (a.days90 === "yes") headline = "पुराने कार्ड का पता करें";
  } else if (a.cardEver === "yes") {
    if (a.lastAction === "unsure") {
      reason(
        "RECEIPT",
        "पिछली तारीख पक्की नहीं है। बोर्ड हर साल रिन्यूअल बताता है।",
        "RENEW",
      );
      if (a.days90 === "yes") {
        headline = "पिछली रसीद जाँचें";
        action = "रिन्यूअल की रसीद देखें या बोर्ड से तारीख पूछें।";
      }
    } else {
      const old = a.lastAction === "yearOrMore";
      reason(
        "INTERVAL",
        "आपके अनुसार कार्ड बने या रिन्यू हुए " +
          (old ? "एक साल या ज़्यादा हुआ है।" : "एक साल से कम हुआ है।") +
          " बोर्ड हर साल रिन्यूअल बताता है।",
        "RENEW",
      );
      if (a.days90 === "yes") {
        outcome = old ? "CHECK_RENEWAL" : "CHECK_RECORD";
        headline = old ? "रिन्यूअल की तारीख जाँचें" : "बोर्ड का रिकॉर्ड जाँचें";
        action = old
          ? "पिछली रसीद देखें और बोर्ड से रिन्यूअल का तरीका पूछें।"
          : "पिछली रसीद से बोर्ड के रिकॉर्ड की पुष्टि करें।";
      }
    }
  } else if (a.days90 === "yes") {
    reason(
      "BASIC",
      "आपके जवाब पहले पंजीकरण की शुरुआती शर्तों से मेल खाते हैं। उम्र 18 से 59 वर्ष और पिछले 12 महीनों में कम से कम 90 दिन काम।",
      "REG",
      "CODE106",
    );
    outcome = "PREPARE_REGISTRATION";
    headline = "पंजीकरण की तैयारी करें";
    action = "बोर्ड से पंजीकरण का तरीका और पूरी सूची पूछें।";
  }
  if (outcome !== "CHECK_WITH_BOARD") {
    const missing =
      documents.find((d) => d.key === "work" && d.state === "no") ??
      documents.find((d) => d.state === "no") ??
      documents.find((d) => d.state === "unsure");
    if (missing) action = missing.actionHi;
    else if (a.workRoute === "other" || a.workRoute === "unsure") action = work;
  }
  return card(outcome, headline, action);
}
export function diffCards(before: Card, after: Card) {
  return {
    changedProofs: after.documents
      .filter(
        (row) =>
          before.documents.find((d) => d.key === row.key)?.state !== row.state,
      )
      .map((d) => d.key),
    actionChanged: before.nextActionHi !== after.nextActionHi,
    headlineChanged: before.headlineHi !== after.headlineHi,
  };
}
