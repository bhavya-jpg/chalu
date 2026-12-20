import { it, expect, describe } from "vitest";
import { evaluate, diffCards } from "../src/shared/evaluate";
import { nextStep, validateAnswers } from "../src/shared/validate";
import { parseAnswer as parse } from "../src/shared/parse";
import {
  istDate,
  winterPhase,
  sources,
  requireSources,
} from "../src/shared/sources";
import type { Answers, SourceID, Field } from "../src/shared/types";
import { change } from "../../web/src/state/flow";
const demo: Answers = {
  delhi: "yes",
  ageBand: "18to59",
  workRoute: "employer",
  days90: "yes",
  cardEver: "yes",
  lastAction: "yearOrMore",
  docs: { age: "yes", address: "yes", work: "unsure" },
};
const day = "2026-12-19";
function card(a: Answers) {
  const result = evaluate(a, day);
  if ("kind" in result) throw Error(result.nextStep);
  return result;
}
const fresh = change(demo, "cardEver", "no");
describe("basic preparation", () => {
  it("A01 skips renewal", () => {
    expect(nextStep(fresh)).toBeNull();
    expect(card(fresh).outcome).toBe("PREPARE_REGISTRATION");
  });
  it.each(["under18", "60plus", "unsure"] as const)("A02 %s referral", (v) => {
    const r = card(change(demo, "ageBand", v));
    expect(r.documents).toEqual([]);
    expect(r.outcome).toBe("CHECK_WITH_BOARD");
    expect(r.reasons[0].textHi).toContain("18 से 59");
  });
  it("A03 counts days", () => {
    expect(card({ ...fresh, days90: "no" }).outcome).toBe("CHECK_WITH_BOARD");
  });
  it("A04 year only", () => {
    expect(parse("lastAction", "2023 में बना था").kind).toBe("renewalFollowup");
    expect(card({ ...demo, lastAction: "unsure" }).nextActionHi).toContain(
      "रसीद",
    );
  });
  it("A05 recent renewal", () => {
    expect(parse("lastAction", "२०२३ में बना था अभी रिन्यू हुआ")).toMatchObject({
      value: "underYear",
    });
    expect(card({ ...demo, lastAction: "underYear" }).outcome).toBe(
      "CHECK_RECORD",
    );
  });
  it("A06 correction", () => {
    const before = card(demo),
      after = card(change(demo, "work", "no"));
    expect(before.outcome).toBe("CHECK_RENEWAL");
    expect(after.outcome).toBe(before.outcome);
    expect(before.sourceIds).toEqual(expect.arrayContaining(["RENEW", "HELP"]));
    expect(after.nextActionHi).toContain("ठेकेदार");
    expect(diffCards(before, after)).toEqual({
      changedProofs: ["work"],
      actionChanged: true,
      headlineChanged: false,
    });
    expect(card(demo)).toEqual(before);
  });
  it("A07 union", () =>
    expect(
      card(change({ ...demo, workRoute: "chowk" }, "work", "no")).nextActionHi,
    ).toContain("यूनियन"));
  it("A08 specific reasons", () => {
    expect(
      card({ ...demo, days90: "unsure" }).reasons.map((r) => r.code),
    ).toEqual(["DAYS", "INTERVAL"]);
    expect(card({ ...fresh, cardEver: "unsure" }).reasons[0].code).toBe(
      "MEMBERSHIP",
    );
  });
  it("A09 scope", () =>
    expect(card({ delhi: "no" }).outcome).toBe("OUT_OF_SCOPE"));
  it("A10 stale data", () => {
    expect(fresh).not.toHaveProperty("lastAction");
    expect(() => validateAnswers({ ...fresh, lastAction: "unsure" })).toThrow();
  });
  it("A11 missing", () =>
    expect(evaluate({}, day)).toMatchObject({ nextStep: "delhi" }));
  it("A15 IST date edges", () => {
    expect(istDate(new Date("2026-12-09T18:30:00Z"))).toBe("2026-12-10");
    expect(
      ["2026-12-09", "2026-12-10", "2027-01-20", "2027-01-21"].map(winterPhase),
    ).toEqual(["before", "during", "during", "after"]);
  });
  it("A16 reject unknown links", () => {
    expect(() => requireSources(["wrong" as SourceID])).toThrow();
    for (const s of Object.values(sources))
      expect(new URL(s.url).protocol).toBe("https:");
  });
});
const phrases: [Field, string, string][] = [
  ["ageBand", "सत्रह", "under18"],
  ["ageBand", "अठारह", "18to59"],
  ["ageBand", "उनसठ", "18to59"],
  ["ageBand", "साठ", "60plus"],
  ["delhi", "पता नहीं", "unsure"],
  ["work", "ठेकेदार का सर्टिफिकेट नहीं है", "no"],
  ["delhi", "हाँ", "yes"],
  ["days90", "नब्बे से कम", "no"],
  ["days90", "नब्बे", "yes"],
  ["days90", "नवासी", "no"],
  ["delhi", "हाँ नहीं", "retry"],
  ["days90", "९० ८९", "retry"],
  ["work", "1234567890", "retry"],
  ["workRoute", "कॉन्ट्रैक्टर के साथ", "employer"],
  ["ageBand", "पैंतीस साल", "18to59"],
  ["lastAction", "ek saal se kam", "underYear"],
  ["work", "शायद है", "retry"],
  ["work", "मेरे पास work proof है", "yes"],
  ["cardEver", "कार्ड बना था", "yes"],
  ["work", "contractor का certificate नहीं है", "no"],
];
it.each(phrases)("A12 %s %s", (f, t, v) => {
  const result = parse(f, t);
  expect(result.kind === "choice" ? result.value : result.kind).toBe(v);
});

it("edits terminate later groups and reopen required questions", () => {
  const stopped = change(demo, "delhi", "unsure");
  expect(stopped).toEqual({ delhi: "unsure" });
  expect(nextStep(change(stopped, "delhi", "yes"))).toBe("ageBand");
  expect(nextStep(change(fresh, "cardEver", "yes"))).toBe("lastAction");
});
it("supports uncertainty without inferring status from a document", () => {
  expect(
    card(change({ ...demo, workRoute: "other" }, "work", "no")).nextActionHi,
  ).not.toContain("ठेकेदार");
  expect(
    card({
      ...demo,
      days90: "no",
      docs: { age: "yes", address: "yes", work: "no" },
    }).outcome,
  ).toEqual("CHECK_WITH_BOARD");
  expect(parse("cardEver", "नहीं हुआ रिन्यू")).toEqual({ kind: "retry" });
  expect(parse("delhi", "कार्ड नहीं है")).toEqual({ kind: "retry" });
  expect(
    parse("lastAction", "2023 में बना था छह महीने पहले रिन्यू हुआ"),
  ).toMatchObject({ value: "underYear" });
});

it("clarifies spoken Hindi issue years without inferring elapsed years", () => {
  for (const year of ["दो हज़ार तेईस", "दो हजार चौबीस", "२ हज़ार पच्चीस"]) {
    expect(parse("lastAction", year + " में बना था").kind).toBe(
      "renewalFollowup",
    );
    expect(parse("cardEver", year + " में बना था")).toMatchObject({
      value: "yes",
    });
    expect(parse("ageBand", year).kind).toBe("retry");
  }
});
