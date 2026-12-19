export type Tri = "yes" | "no" | "unsure";
export const proofs = ["age", "address", "work"] as const;
export type Proof = (typeof proofs)[number];
export type Answers = {
  delhi?: Tri;
  ageBand?: "under18" | "18to59" | "60plus" | "unsure";
  workRoute?: "employer" | "chowk" | "other" | "unsure";
  days90?: Tri;
  cardEver?: Tri;
  lastAction?: "underYear" | "yearOrMore" | "unsure";
  docs?: Partial<Record<Proof, Tri>>;
};
export const fields = [
  "delhi",
  "ageBand",
  "workRoute",
  "days90",
  "cardEver",
  "lastAction",
  ...proofs,
] as const;
export type Field = (typeof fields)[number];
export type Value = NonNullable<Answers[Exclude<Field, Proof>] | Tri>;
export type Outcome =
  | "OUT_OF_SCOPE"
  | "CHECK_WITH_BOARD"
  | "PREPARE_REGISTRATION"
  | "CHECK_RENEWAL"
  | "CHECK_RECORD";
export type SourceID = "REG" | "RENEW" | "DOCS" | "CODE106" | "HELP" | "WINTER";
export type Card = {
  outcome: Outcome;
  headlineHi: string;
  reasons: { code: string; textHi: string; sourceIds: SourceID[] }[];
  documents: { key: Proof; state: Tri; actionHi: string }[];
  nextActionHi: string;
  disclaimerHi: string;
  sourceIds: SourceID[];
  rulesVersion: string;
};
export type Evaluation =
  Card | { kind: "incomplete"; nextStep: Field; rulesVersion: string };
export type Candidate =
  | {
      kind: "choice";
      value: Value;
      displayHi: string;
      requiresConfirmation: true;
    }
  | { kind: "retry" | "renewalFollowup" };
export type Speech =
  | { kind: "question"; field: Field | "intro" }
  | { kind: "confirmation"; field: Field; value: Value }
  | { kind: "result"; answers: Answers };
export type VoiceProvider = "aws" | "sarvam";
export type Health = {
  voiceProvider: VoiceProvider;
  mode: "local" | "sam" | "lambda";
  speechInputAvailable: boolean;
  speechOutputAvailable: boolean;
  rulesVersion: string;
};
