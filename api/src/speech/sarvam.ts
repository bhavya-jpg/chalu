import { Failure } from "../handlers/http";
import { z } from "zod";

// Only the server can select the endpoint. Never forward the key on a redirect.
async function call(
  path: "speech-to-text" | "text-to-speech",
  body: FormData | string,
) {
  const key = process.env.SARVAM_API_KEY?.trim();
  if (!key) throw new Failure(503);
  const response = await fetch("https://api.sarvam.ai/" + path, {
    method: "POST",
    redirect: "error",
    signal: AbortSignal.timeout(10000),
    headers: {
      "api-subscription-key": key,
      ...(typeof body === "string"
        ? { "content-type": "application/json" }
        : {}),
    },
    body,
  });
  if (!response.ok) {
    await response.body?.cancel();
    throw new Failure(response.status === 429 ? 429 : 503);
  }
  return response.json() as Promise<unknown>;
}

// The browser contract stays raw PCM. Wrap only Sarvam's multipart file in WAV.
function wav(pcm: Buffer) {
  const bytes = new Uint8Array(44 + pcm.length);
  const header = new DataView(bytes.buffer);
  const tag = (offset: number, text: string) =>
    bytes.set(new TextEncoder().encode(text), offset);
  tag(0, "RIFF");
  header.setUint32(4, 36 + pcm.length, true);
  tag(8, "WAVEfmt ");
  header.setUint32(16, 16, true);
  header.setUint16(20, 1, true);
  header.setUint16(22, 1, true);
  header.setUint32(24, 16000, true);
  header.setUint32(28, 32000, true);
  header.setUint16(32, 2, true);
  header.setUint16(34, 16, true);
  tag(36, "data");
  header.setUint32(40, pcm.length, true);
  bytes.set(pcm, 44);
  const blob = new Blob([bytes], { type: "audio/wav" });
  bytes.fill(0);
  return blob;
}
export async function sarvamTranscribe(pcm: Buffer) {
  const data = new FormData();
  data.set("model", "saaras:v4");
  data.set("mode", "transcribe");
  data.set("language_code", "hi-IN");
  data.set("file", wav(pcm), "answer.wav");
  const result = z
    .object({
      transcript: z.string(),
      language_code: z.string().nullable().optional(),
    })
    .safeParse(await call("speech-to-text", data));
  if (!result.success) throw new Failure(503);
  if (
    result.data.language_code !== undefined &&
    result.data.language_code !== "hi-IN"
  )
    return "";
  return result.data.transcript;
}
export const speakers = [
  "simran_hi_conversation",
  "aparna_hi_customer",
  "aditya_hi_conversational",
] as const;
export async function sarvamSpeak(text: string) {
  const speaker = process.env.SARVAM_SPEAKER || speakers[0];
  if (!speakers.some((item) => item === speaker)) throw new Failure(503);
  const payload = JSON.stringify({
    model: "bulbul:v4-flash",
    speaker,
    pace: 0.97,
    speech_sample_rate: 24000,
    language_code: "hi-IN",
    output_audio_codec: "mp3",
    text,
  });
  const result = z
    .object({ audios: z.tuple([z.base64().min(4).max(4_000_000)]) })
    .safeParse(await call("text-to-speech", payload));
  if (!result.success) throw new Failure(503);
  return {
    audioBase64: result.data.audios[0],
    mimeType: "audio/mpeg",
    provider: "sarvam",
  };
}
