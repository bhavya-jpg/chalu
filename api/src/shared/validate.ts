import { z } from "zod";
import { fields, type Answers, type Field, type Value, proofs } from "./types";
import { display, answer } from "./copy";
const tri = z.enum(["yes", "no", "unsure"]);
export const schema = z
  .strictObject({
    delhi: tri.optional(),
    ageBand: z.enum(["under18", "18to59", "60plus", "unsure"]).optional(),
    workRoute: z.enum(["employer", "chowk", "other", "unsure"]).optional(),
    days90: tri.optional(),
    cardEver: tri.optional(),
    lastAction: z.enum(["underYear", "yearOrMore", "unsure"]).optional(),
    docs: z
      .strictObject({
        age: tri.optional(),
        address: tri.optional(),
        work: tri.optional(),
      })
      .optional(),
  })
  .refine((a) => {
    if (a.lastAction && a.cardEver !== "yes") return false;
    if (
      a.delhi &&
      a.delhi !== "yes" &&
      fields.slice(1).some((f) => answer(a, f))
    )
      return false;
    return !(
      a.ageBand &&
      a.ageBand !== "18to59" &&
      fields.slice(2).some((f) => answer(a, f))
    );
  });
export const validateAnswers = (input: unknown): Answers => schema.parse(input);
export function nextStep(a: Answers): Field | null {
  if (!a.delhi) return "delhi";
  if (a.delhi !== "yes") return null;
  if (!a.ageBand) return "ageBand";
  if (a.ageBand !== "18to59") return null;
  if (!a.workRoute) return "workRoute";
  if (!a.days90) return "days90";
  if (!a.cardEver) return "cardEver";
  if (a.cardEver === "yes" && !a.lastAction) return "lastAction";
  return proofs.find((k) => !a.docs?.[k]) ?? null;
}
export const allowed = (f: Field, v: string): v is Value =>
  typeof display(f, v as Value) === "string";
