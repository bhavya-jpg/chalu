import {
  TranscribeStreamingClient,
  StartStreamTranscriptionCommand,
} from "@aws-sdk/client-transcribe-streaming";
import { setTimeout as delay } from "node:timers/promises";
const client = new TranscribeStreamingClient({
  region: process.env.AWS_REGION || "ap-south-1",
  maxAttempts: 1,
});
export async function* chunks(pcm: Buffer, signal: AbortSignal) {
  for (let offset = 0; offset < pcm.length; offset += 3200) {
    signal.throwIfAborted();
    yield { AudioEvent: { AudioChunk: pcm.subarray(offset, offset + 3200) } };
    await delay(100, undefined, { signal });
  }
}
export async function transcribe(pcm: Buffer) {
  const signal = AbortSignal.timeout(10500);
  const output = await client.send(
    new StartStreamTranscriptionCommand({
      LanguageCode: "hi-IN",
      MediaEncoding: "pcm",
      MediaSampleRateHertz: 16000,
      AudioStream: chunks(pcm, signal),
    }),
    { abortSignal: signal },
  );
  const segments = new Map<string, string>();
  if (!output.TranscriptResultStream) throw Error();
  for await (const event of output.TranscriptResultStream) {
    for (const r of event.TranscriptEvent?.Transcript?.Results ?? []) {
      if (r.IsPartial !== false) continue;
      const alt = r.Alternatives?.[0];
      if (
        alt?.Items?.some(
          (i) => i.Type === "pronunciation" && (i.Confidence ?? 1) < 0.65,
        )
      )
        return "";
      if (alt?.Transcript)
        segments.set(r.ResultId ?? String(r.StartTime), alt.Transcript);
    }
  }
  return [...segments.values()].join(" ");
}
