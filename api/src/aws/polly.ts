import { PollyClient, SynthesizeSpeechCommand } from "@aws-sdk/client-polly";
const polly = new PollyClient({
  region: process.env.AWS_REGION || "ap-south-1",
  maxAttempts: 1,
});
export async function speak(text: string) {
  const response = await polly.send(
    new SynthesizeSpeechCommand({
      VoiceId: "Kajal",
      Engine: "neural",
      LanguageCode: "hi-IN",
      OutputFormat: "mp3",
      TextType: "text",
      Text: text,
    }),
    { abortSignal: AbortSignal.timeout(9000) },
  );
  const bytes = await response.AudioStream?.transformToByteArray();
  if (!bytes?.length) throw Error();
  return {
    audioBase64: Buffer.from(bytes).toString("base64"),
    mimeType: "audio/mpeg",
    provider: "polly",
  };
}
