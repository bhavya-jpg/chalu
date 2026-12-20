import { it, vi, afterEach, beforeEach, expect } from "vitest";
import { handler as speak } from "../src/handlers/speak";
import { handler as recognize } from "../src/handlers/recognize";
import { capability } from "../src/handlers/http";
import { prompt } from "../src/shared/copy";
import { evaluate } from "../src/shared/evaluate";
const provider = vi.fn<typeof fetch>();
const pcm = Buffer.alloc(16000, 7);
const data = {
  field: "work",
  language: "hi-IN",
  sampleRateHz: 16000,
  pcmBase64: pcm.toString("base64"),
};
function event(route: string, body: unknown, voice = "sarvam") {
  return {
    rawPath: "/api/" + route,
    headers: { "content-type": "application/json", "x-voice-provider": voice },
    requestContext: { http: { method: "POST" } },
    body: JSON.stringify(body),
  };
}
beforeEach(() => {
  vi.stubEnv("VOICE_PROVIDER", undefined);
  vi.stubEnv("VOICE_ENABLED", "true");
  vi.stubEnv("SARVAM_API_KEY", "test-only");
  vi.stubEnv("SARVAM_SPEAKER", undefined);
  vi.stubGlobal("fetch", provider);
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.resetAllMocks();
});
it("defaults to Sarvam and refuses missing credentials or different consent", async () => {
  expect(capability()).toMatchObject({
    voiceProvider: "sarvam",
    speechInputAvailable: true,
  });
  expect((await recognize(event("recognize", data, "aws"))).statusCode).toBe(
    409,
  );
  vi.stubEnv("SARVAM_API_KEY", "");
  expect(capability().speechOutputAvailable).toBe(false);
  expect((await recognize(event("recognize", data))).statusCode).toBe(503);
  expect(provider).not.toHaveBeenCalled();
});
it("wraps mono little-endian PCM, returns only the normalized meaning", async () => {
  provider.mockResolvedValueOnce(
    Response.json({
      transcript: "ठेकेदार का सर्टिफिकेट नहीं है",
      language_code: "hi-IN",
    }),
  );
  const res = await recognize(event("recognize", data));
  expect(JSON.parse(res.body)).toEqual({
    kind: "choice",
    value: "no",
    displayHi: "नहीं है",
    requiresConfirmation: true,
  });
  const [url, init] = provider.mock.calls[0];
  expect(url).toBe("https://api.sarvam.ai/speech-to-text");
  expect(init?.headers).toMatchObject({ "api-subscription-key": "test-only" });
  const body = init?.body as FormData;
  expect(body.get("model")).toBe("saaras:v4");
  expect(body.get("language_code")).toBe("hi-IN");
  const wav = Buffer.from(await (body.get("file") as Blob).arrayBuffer());
  expect(wav.toString("ascii", 0, 4)).toBe("RIFF");
  expect(wav.readUInt32LE(24)).toBe(16000);
  expect(wav.readUInt16LE(22)).toBe(1);
  expect(wav.readUInt32LE(40)).toBe(pcm.length);
  expect(wav.subarray(44).equals(pcm)).toBe(true);
});
it("uses the Hindi conversational persona and allowlisted spoken prompts", async () => {
  const q = { kind: "question", field: "days90" };
  expect(
    (await speak(event("speak", { ...q, text: "custom" }))).statusCode,
  ).toBe(400);
  expect(provider).not.toHaveBeenCalled();
  provider.mockResolvedValueOnce(Response.json({ audios: ["SUQz"] }));
  const res = await speak(event("speak", q));
  expect(JSON.parse(res.body)).toEqual({
    audioBase64: "SUQz",
    mimeType: "audio/mpeg",
    provider: "sarvam",
  });
  const [url, init] = provider.mock.calls[0];
  expect(url).toBe("https://api.sarvam.ai/text-to-speech");
  expect(JSON.parse(String(init?.body))).toMatchObject({
    model: "bulbul:v4-flash",
    speaker: "simran_hi_conversation",
    pace: 1,
    speech_sample_rate: 24000,
    language_code: "hi-IN",
    output_audio_codec: "mp3",
    text: expect.stringContaining("नब्बे"),
  });
});
it("does not send data to a second provider on errors", async () => {
  provider
    .mockResolvedValueOnce(new Response("", { status: 429 }))
    .mockResolvedValueOnce(Response.json({ audios: [] }))
    .mockResolvedValueOnce(
      Response.json({ transcript: "yes", language_code: "en-IN" }),
    );
  expect((await recognize(event("recognize", data))).statusCode).toBe(429);
  expect(
    (await speak(event("speak", { kind: "question", field: "age" })))
      .statusCode,
  ).toBe(503);
  expect(JSON.parse((await recognize(event("recognize", data))).body)).toEqual({
    kind: "retry",
  });
  expect(provider).toHaveBeenCalledTimes(3);
});
it("speaks a short checklist with no raw UI separators or double stops", () => {
  const answers = { delhi: "no" } as const;
  const card = evaluate(answers, "2026-12-09");
  if ("kind" in card) throw Error();
  const text = prompt({ kind: "result", answers }, card);
  expect(text).toContain("हम बोर्ड का रिकॉर्ड नहीं देख सकते।");
  expect(text).not.toMatch(/।।|[0-9]/);
  expect(prompt({ kind: "question", field: "work" })).not.toMatch(/[/·]/);
});

it("reuses fixed questions but never caches answer confirmations", async () => {
  provider.mockImplementation(async () => Response.json({ audios: ["SUQz"] }));
  const question = { kind: "question", field: "address" };
  const confirmation = { kind: "confirmation", field: "address", value: "yes" };
  for (const speech of [question, question, confirmation, confirmation]) {
    expect((await speak(event("speak", speech))).statusCode).toBe(200);
  }
  expect(provider).toHaveBeenCalledTimes(3);
});
