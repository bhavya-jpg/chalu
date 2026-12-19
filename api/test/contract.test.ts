import { it, expect, vi, afterEach, beforeEach } from "vitest";
import { handler as evaluate } from "../src/handlers/evaluate";
import { handler as recognize } from "../src/handlers/recognize";
import { handler as speak } from "../src/handlers/speak";
import { speak as synth } from "../src/aws/polly";
import { transcribe } from "../src/aws/transcribe";
import { encode } from "../../web/src/audio/capture";
vi.mock("../src/aws/polly", () => ({ speak: vi.fn() }));
vi.mock("../src/aws/transcribe", () => ({ transcribe: vi.fn() }));
beforeEach(() => vi.stubEnv("VOICE_PROVIDER", "aws"));
afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetAllMocks();
  vi.restoreAllMocks();
});
function event(route: string, data: unknown, code = "") {
  return {
    headers: { "content-type": "application/json", "x-demo-code": code },
    rawPath: "/api/" + route,
    requestContext: { http: { method: "POST" } },
    body: JSON.stringify(data),
  };
}
function audio(pcmBase64: string) {
  return event("recognize", {
    field: "delhi",
    language: "hi-IN",
    pcmBase64,
    sampleRateHz: 16000,
  });
}
it("A11 rejects invalid, extra, contradictory, oversized and malformed answers", async () => {
  for (const answers of [
    { extra: "name" },
    { cardEver: "no", lastAction: "underYear" },
    { ageBand: "20" },
    { docs: { work: "maybe" } },
  ]) {
    expect((await evaluate(event("evaluate", { answers }))).statusCode).toEqual(
      400,
    );
  }
  expect(
    (await evaluate({ ...event("evaluate", {}), body: "[" })).statusCode,
  ).toBe(400);
  expect(
    (await evaluate(event("evaluate", { value: "1".repeat(4097) }))).statusCode,
  ).toBe(413);
});
it("rejects bad audio before AWS, silence retries", async () => {
  vi.stubEnv("VOICE_ENABLED", "true");
  for (const clip of ["%%%", "QQ==", Buffer.alloc(6401).toString("base64")])
    expect((await recognize(audio(clip))).statusCode).toBe(400);
  expect(
    (await recognize(audio(Buffer.alloc(160002).toString("base64"))))
      .statusCode,
  ).toBe(413);
  expect(
    (await recognize(audio(Buffer.alloc(6400).toString("base64")))).body,
  ).toContain("retry");
  expect(transcribe).not.toHaveBeenCalled();
});
it("clamps signed PCM, caps duration and rejects silence", () => {
  const pcm = new Float32Array(84000).fill(-2);
  pcm[1] = 2;
  const buf = Buffer.from(encode(pcm), "base64");
  expect(buf.length).toBe(160000);
  expect(buf.readInt16LE(0)).toBe(-32768);
  expect(buf.readInt16LE(2)).toBe(32767);
  expect(() => encode(new Float32Array(16000))).toThrow();
});
it("A13 provider failure, throttling, retry and sanitized logs", async () => {
  vi.stubEnv("VOICE_ENABLED", "true");
  const log = vi.spyOn(console, "info").mockImplementation(() => {});
  const clip = audio(Buffer.alloc(6400, 5).toString("base64"));
  vi.mocked(transcribe)
    .mockRejectedValueOnce(Error("private"))
    .mockRejectedValueOnce({ name: "ThrottlingException" })
    .mockResolvedValueOnce("हाँ 1234567890");
  expect((await recognize(clip)).statusCode).toBe(503);
  expect((await recognize(clip)).statusCode).toBe(429);
  expect(JSON.parse((await recognize(clip)).body)).toEqual({ kind: "retry" });
  expect(JSON.stringify(log.mock.calls)).not.toMatch(
    /123456|private|pcmBase64/,
  );
});
it("A17 access and template boundaries", async () => {
  vi.stubEnv("AWS_LAMBDA_FUNCTION_NAME", "unit");
  vi.stubEnv("VOICE_ENABLED", "true");
  const code = "x".repeat(20);
  const allowed = { kind: "question", field: "age" };
  expect((await speak(event("speak", allowed))).statusCode).toBe(503);
  vi.stubEnv("DEMO_CODE", code);
  expect((await speak(event("speak", allowed))).statusCode).toBe(403);
  for (const s of [
    { ...allowed, text: "custom" },
    { kind: "result", answers: {} },
    { kind: "confirmation", field: "age", value: "other" },
    { kind: "question", field: "constructor" },
  ])
    expect((await speak(event("speak", s, code))).statusCode).toBe(400);
  expect(synth).not.toHaveBeenCalled();
  vi.mocked(synth).mockRejectedValueOnce(Error());
  expect((await speak(event("speak", allowed, code))).statusCode).toBe(503);
  expect(synth).toHaveBeenCalledWith(expect.stringContaining("उम्र का प्रमाण"));
});
it("accepts SAM title case and rejects plain text", async () => {
  const req = event("evaluate", { answers: { delhi: "no" } });
  const invoke = (content: string) =>
    evaluate({ ...req, headers: { "Content-Type": content } });
  expect((await invoke("application/json; charset=utf-8")).statusCode).toBe(
    200,
  );
  expect((await invoke("text/plain")).statusCode).toBe(400);
});
