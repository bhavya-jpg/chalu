import { request } from "../lib/api";
import type { Speech, VoiceProvider } from "@shared/types";
export const hindi = () =>
  window.speechSynthesis
    ?.getVoices()
    .find((v) => v.localService && /^hi[-_]/i.test(v.lang));
export async function play(
  input: Speech,
  text: string,
  cloud: boolean,
  signal: AbortSignal,
  code: string,
  provider: VoiceProvider,
) {
  if (!cloud) {
    const voice = hindi();
    if (!voice) throw Error();
    const speech = new SpeechSynthesisUtterance(text);
    speech.voice = voice;
    speech.lang = "hi-IN";
    return new Promise<void>((resolve, reject) => {
      const stop = () => speechSynthesis.cancel();
      signal.addEventListener("abort", stop, { once: true });
      speech.onend = () => {
        signal.removeEventListener("abort", stop);
        resolve();
      };
      speech.onerror = () => {
        signal.removeEventListener("abort", stop);
        reject(Error());
      };
      speechSynthesis.speak(speech);
    });
  }
  const { audioBase64 } = await request<{ audioBase64: string }>(
    "speak",
    input,
    signal,
    code,
    12000,
    provider,
  );
  signal.throwIfAborted();
  const url = URL.createObjectURL(
    new Blob([Uint8Array.from(atob(audioBase64), (c) => c.charCodeAt(0))], {
      type: "audio/mpeg",
    }),
  );
  const player = new Audio(url);
  try {
    await new Promise<void>((resolve, reject) => {
      player.onended = () => resolve();
      player.onerror = () => reject(Error());
      signal.addEventListener("abort", () => reject(Error()), { once: true });
      player.play().catch(reject);
    });
  } finally {
    player.pause();
    player.removeAttribute("src");
    URL.revokeObjectURL(url);
  }
}
