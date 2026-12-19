import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
const base = process.env.API_BASE || "http://127.0.0.1:8787/api";
const sample = JSON.parse(
  JSON.parse(
    await readFile(new URL("../events/evaluate.json", import.meta.url), "utf8"),
  ).body,
);
async function call(path, data, expected = 200) {
  const start = performance.now();
  const res = await fetch(base + "/" + path, {
    method: data ? "POST" : "GET",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  assert.equal(res.status, expected);
  assert.equal(res.headers.get("cache-control"), "no-store");
  const value = await res.json();
  console.log(
    path,
    res.status,
    res.headers.get("x-request-id"),
    Math.round(performance.now() - start) + "ms",
    value.mode ?? value.outcome ?? value.kind ?? "rejected",
  );
  return value;
}
const health = await call("health");
const first = await call("evaluate", sample);
assert.equal(first.rulesVersion, health.rulesVersion);
assert.equal(first.outcome, "CHECK_RENEWAL");
sample.answers.docs.work = "no";
const correction = await call("evaluate", sample);
assert.equal(first.outcome, correction.outcome);
assert.match(correction.nextActionHi, /ठेकेदार/);
assert.equal((await call("evaluate", { answers: {} })).nextStep, "delhi");
await call("evaluate", { answers: { delhi: "invalid" } }, 400);
if (!health.speechOutputAvailable)
  await call("speak", { kind: "question", field: "delhi" }, 503);
