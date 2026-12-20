import type { SourceID } from "./types";
const ref = (labelHi: string, url: string, claim: string) => ({
  labelHi,
  url,
  claim,
  checkedOn: "2026-12-20",
});
export const sources = {
  REG: ref(
    "दिल्ली बोर्ड • पंजीकरण",
    "https://bocw.delhi.gov.in/bocw/registration",
    "पहले पंजीकरण की उम्र और काम के दिन",
  ),
  RENEW: ref(
    "दिल्ली बोर्ड • रिन्यूअल",
    "https://bocw.delhi.gov.in/bocw/renewal-membership",
    "हर वर्ष रिन्यूअल का निर्देश",
  ),
  DOCS: ref(
    "बोर्ड • ज़रूरी कागज़ और विकल्प",
    "https://bocw.delhi.gov.in/bocw/procedure-registration-and-renewal-membership",
    "उम्र, पता और काम के प्रमाण के उदाहरण",
  ),
  HELP: ref(
    "बोर्ड के संपर्क",
    "https://bocw.delhi.gov.in/bocw/contact-us",
    "जिला कार्यालय से सहायता",
  ),
  CODE106: ref(
    "सामाजिक सुरक्षा संहिता • धारा 106–107",
    "https://www.labour.gov.in/static/uploads/2025/07/b0620548445580767b5c0d18c95c26f7.pdf#page=66",
    "पहले पंजीकरण के लिए 18 से 59 वर्ष और पिछले 12 महीनों में कम से कम 90 दिन",
  ),
  WINTER: {
    ...ref(
      "दिल्ली सरकार का आदेश • पृष्ठ 9",
      "https://delhi.gov.in/sites/default/files/centralized-cos/scan_0019_compressed.pdf#page=9",
      "निर्माण और धूल नियंत्रण, अपवाद सहित",
    ),
    start: "2026-12-10",
    end: "2027-01-20",
    context:
      "https://www.businesstoday.in/latest/trends/photo/delhis-42-day-construction-freeze-what-stops-whats-exempt-and-what-a-daily-wage-worker-loses-572662-2026-12-11",
  },
} satisfies Record<SourceID, ReturnType<typeof ref> & Record<string, string>>;
export function requireSources(ids: SourceID[]) {
  for (const id of ids)
    if (
      !Object.hasOwn(sources, id) ||
      !sources[id]?.url?.startsWith("https://")
    )
      throw Error("Missing source");
  return ids;
}
export const istDate = (date: Date) =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Kolkata" }).format(date);
export const winterPhase = (day: string) =>
  day < sources.WINTER.start
    ? "before"
    : day > sources.WINTER.end
      ? "after"
      : "during";
