import { z } from "zod";
import { fields } from "../shared/types";
import { schema, allowed } from "../shared/validate";
import { istDate } from "../shared/sources";
import { evaluate } from "../shared/evaluate";
import { prompt } from "../shared/copy";
import { sarvamSpeak } from "../speech/sarvam";
import { speak as pollySpeak } from "../aws/polly";
import { endpoint, Failure, selectedProvider } from "./http";
const request = z.discriminatedUnion("kind", [
  z.strictObject({
    kind: z.literal("question"),
    field: z.enum([...fields, "intro"]),
  }),
  z.strictObject({
    kind: z.literal("confirmation"),
    field: z.enum(fields),
    value: z.string().max(20),
  }),
  z.strictObject({ kind: z.literal("result"), answers: schema }),
]);
// Only fixed, public questions can be reused. No answer, correction or result is retained.
const questions = new Map<string, Awaited<ReturnType<typeof sarvamSpeak>>>();
export const handler = endpoint("speak", async (input) => {
  const speak = selectedProvider() === "sarvam" ? sarvamSpeak : pollySpeak;
  const s = request.parse(input);
  if (s.kind === "confirmation") {
    if (!allowed(s.field, s.value)) throw new Failure(400);
    return speak(prompt({ ...s, value: s.value }));
  }
  if (s.kind === "question") {
    if (selectedProvider() !== "sarvam") return speak(prompt(s));
    const key = (process.env.SARVAM_SPEAKER ?? "default") + "/" + s.field;
    const cached = questions.get(key);
    if (cached) return cached;
    const audio = await speak(prompt(s));
    questions.set(key, audio);
    return audio;
  }
  const card = evaluate(s.answers, istDate(new Date()));
  if ("kind" in card) throw new Failure(400);
  return speak(prompt(s, card));
});
