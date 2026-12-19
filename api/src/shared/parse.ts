import { display } from "./copy";
import type { Candidate, Field, Value } from "./types";
const words: Record<string, string> = {
  सत्रह: "17",
  अठारह: "18",
  उनसठ: "59",
  साठ: "60",
  नब्बे: "90",
  नवासी: "89",
  एक: "1",
  दो: "2",
  छह: "6",
  छः: "6",
  बारह: "12",
  ninety: "90",
  sixty: "60",
  eighteen: "18",
};
const renewalOnly = (s: string) =>
  /रिन्यू|renew|नवीकरण/.test(s) && !/बना|issue/.test(s);
const retry = { kind: "retry" } as const;
export function parseAnswer(field: Field, raw: string): Candidate {
  let t = raw
    .toLowerCase()
    .normalize("NFC")
    .replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 2406))
    .replace(/[^\p{L}\p{M}0-9]+/gu, " ")
    .trim();
  t = t
    .split(" ")
    .map((w) => (Object.hasOwn(words, w) ? words[w] : w))
    .join(" ");
  const nums = (t.match(/\d+/g) ?? []).map(Number);
  if (
    !t ||
    t.length > 120 ||
    /\d{5}|आधार|बैंक|ओटीपी|otp|मोबाइल|फोन|phone|account/.test(t) ||
    nums.length > 2
  )
    return retry;
  const candidate = (value: Value): Candidate => {
    const displayHi = display(field, value);
    return displayHi
      ? { kind: "choice", value, displayHi, requiresConfirmation: true }
      : retry;
  };
  const no = /नही|(?:^| )ना$|\b(no|nahi+n?|nahin|nah|nhi)\b/.test(t);
  const yes = /(?:^| )(हाँ|हां)(?: |$)|\b(ha+n?|yes|haan|han)\b/.test(t);
  if (no && yes) return retry;
  if (field !== "ageBand" && /उम्र|आयु/.test(t) && field !== "age") return retry;
  if (field !== "address" && /पते|पता का|address/.test(t)) return retry;
  if (field !== "work" && /काम का प्रमाण|ठेकेदार का सर्टिफिकेट/.test(t))
    return retry;
  if (field !== "days90" && /दिन|days/.test(t)) return retry;
  if (
    field !== "cardEver" &&
    field !== "lastAction" &&
    /कार्ड|card|renew|रिन्यू/.test(t)
  )
    return retry;
  if (
    /(पता|याद|मालूम|pta|pata|yaad) (नही|nahi|nhi)|unsure|don t know|पक्का नहीं/.test(
      t,
    )
  )
    return candidate("unsure");
  const n = nums[0];
  if (field === "lastAction" || field === "cardEver") {
    const year = nums.find((x) => x >= 1900 && x < 2100);
    const renewal = /रिन्यू|रिनियू|नवीकरण|renew/.test(t);
    const interval = nums.filter((x) => x !== year);
    if (nums.some((x) => x > 100 && x !== year) || interval.length > 1)
      return retry;
    if (year && nums.filter((x) => x > 1899).length > 1) return retry;
    if (renewal && !no && /हाल ही|अभी|पिछले महीने|इस महीने|recent/.test(t))
      return candidate(field === "cardEver" ? "yes" : "underYear");
    if (
      !no &&
      (!year || renewal) &&
      /(साल|वर्ष|year|महीन|month)/.test(t) &&
      interval.length
    ) {
      const months = interval[0] * (/महीन|month/.test(t) ? 1 : 12);
      const less = /से कम|less than/.test(t);
      if (less && months > 12) return retry;
      return candidate(
        field === "cardEver"
          ? "yes"
          : months < 12 || less
            ? "underYear"
            : "yearOrMore",
      );
    }
    if (year) {
      if (field === "cardEver")
        return /बना|कार्ड|card|issue/.test(t) &&
          (!no || (renewal && /बना/.test(t)))
          ? candidate("yes")
          : retry;
      return { kind: "renewalFollowup" };
    }
    if (field === "lastAction") return retry;
  }
  if (field === "ageBand") {
    if (no || yes || /दिन|महीन|पहले/.test(t)) return retry;
    if (nums.join() === "18,59") return candidate("18to59");
    if (nums.length !== 1 || n > 120) return retry;
    if (/से कम|under/.test(t)) return n === 18 ? candidate("under18") : retry;
    return candidate(n < 18 ? "under18" : n < 60 ? "18to59" : "60plus");
  }
  if (field === "days90" && nums.length) {
    if (nums.length !== 1 || n > 366 || /महीन|month|साल/.test(t)) return retry;
    const less = /से कम|less than/.test(t);
    if ((less && n > 90) || (no && n >= 90) || (yes && (n < 90 || less)))
      return retry;
    return candidate(n < 90 || less ? "no" : "yes");
  }
  if (nums.length || /महीन|month|साल/.test(t)) return retry;
  if (field === "workRoute") {
    if (no) return retry;
    const employer = /ठेके|कंपनी|company|contractor|thekedar/.test(t),
      chowk = /चौक|chowk/.test(t);
    if (employer && chowk) return retry;
    return employer
      ? candidate("employer")
      : chowk
        ? candidate("chowk")
        : /अन्य|other/.test(t)
          ? candidate("other")
          : retry;
  }
  if (
    !["age", "address", "work"].includes(field) &&
    /प्रमाण|सर्टिफिकेट|पास है/.test(t)
  )
    return retry;
  if (field === "cardEver" && renewalOnly(t)) return retry;
  if (no && /नहीं है.*पास है|पास है.*नहीं है/.test(t)) return retry;
  if (no) return candidate("no");
  if (
    yes ||
    /^(जी|है|किया है|बना है)$/.test(t) ||
    (["age", "address", "work"].includes(field) &&
      /पास है|प्रमाण है|सर्टिफिकेट है/.test(t))
  )
    return candidate("yes");
  return retry;
}
