import { isProof } from "@shared/copy";
import { allowed, validateAnswers } from "@shared/validate";
import type { Answers, Field, Value } from "@shared/types";
export function change(a: Answers, f: Field, v: Value): Answers {
  if (!allowed(f, v)) throw Error("Invalid choice");
  if (f === "delhi" && v !== "yes") return validateAnswers({ delhi: v });
  if (f === "ageBand" && v !== "18to59")
    return validateAnswers({ delhi: a.delhi, ageBand: v });
  if (isProof(f)) return validateAnswers({ ...a, docs: { ...a.docs, [f]: v } });
  const updated = { ...a, [f]: v };
  if (f === "cardEver" && v !== "yes") delete updated.lastAction;
  return validateAnswers(updated);
}
