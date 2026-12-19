import { readFile } from "node:fs/promises";
import { tsImport } from "tsx/esm/api";
if (!process.argv[2]) {
  console.error(
    "Pass a consenting adult's 16 kHz mono s16le Hindi answer to the Delhi question",
  );
  process.exit(1);
}
const pcm = await readFile(process.argv[2]);
if (
  pcm.length < 6400 ||
  pcm.length > 160000 ||
  pcm.length % 2 ||
  pcm.toString("ascii", 0, 4) === "RIFF"
)
  throw Error("Expected 0.2–5 seconds of raw PCM");
let active = 0;
for (let i = 0; i < pcm.length; i += 2)
  if (Math.abs(pcm.readInt16LE(i)) > 160) active++;
if (active < 160) throw Error("Silent clip");
try {
  const { handler: speak } = await tsImport(
    "../api/src/handlers/speak.ts",
    import.meta.url,
  );
  const { handler: recognize } = await tsImport(
    "../api/src/handlers/recognize.ts",
    import.meta.url,
  );
  process.env.VOICE_ENABLED = "true";
  async function invoke(handler, path, data) {
    const response = await handler({
      rawPath: "/api/" + path,
      requestContext: { http: { method: "POST" } },
      headers: {
        "x-voice-provider": process.env.VOICE_PROVIDER ?? "sarvam",
        "x-demo-code": process.env.DEMO_CODE,
        "content-type": "application/json",
      },
      body: JSON.stringify(data),
    });
    if (response.statusCode !== 200) throw Error();
    return JSON.parse(response.body);
  }
  const audio = await invoke(speak, "speak", {
    kind: "question",
    field: "delhi",
  });
  if (!audio.audioBase64) throw Error();
  console.log(audio.provider, "returned audio");
  const result = await invoke(recognize, "recognize", {
    field: "delhi",
    sampleRateHz: 16000,
    language: "hi-IN",
    pcmBase64: pcm.toString("base64"),
  });
  console.log(
    audio.provider === "sarvam" ? "Saaras" : "Transcribe",
    "parsed choice:",
    result.kind === "choice",
  );
  if (result.kind !== "choice") process.exitCode = 1;
} catch {
  console.error(
    "Speech smoke failed. Check temporary credentials, region and service access.",
  );
  process.exitCode = 1;
} finally {
  pcm.fill(0);
}
