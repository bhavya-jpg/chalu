// Three fixed, non-personal samples. Never send microphone audio for a preview.
import { mkdir, writeFile } from "node:fs/promises";
import { sarvamSpeak, speakers } from "../api/src/speech/sarvam.ts";
import { prompt } from "../api/src/shared/copy.ts";
if (!process.env.SARVAM_API_KEY?.trim()) {
  console.error(
    "No Sarvam key configured. Set SARVAM_API_KEY in the ignored root .env to audition Hindi voices.",
  );
  process.exit(1);
}
await mkdir("captures", { recursive: true });
const text =
  prompt({ kind: "question", field: "delhi" }) +
  " " +
  prompt({ kind: "confirmation", field: "work", value: "no" });
for (const speaker of speakers) {
  process.env.SARVAM_SPEAKER = speaker;
  try {
    const start = performance.now();
    const result = await sarvamSpeak(text);
    const file = "captures/" + speaker + ".mp3";
    await writeFile(file, Buffer.from(result.audioBase64, "base64"));
    console.log(
      file,
      text.length,
      "characters",
      Math.round(performance.now() - start),
      "ms",
    );
  } catch (e) {
    console.error("Preview unavailable for", speaker, e.status ?? e.name);
    process.exitCode = 1;
    break;
  }
}
