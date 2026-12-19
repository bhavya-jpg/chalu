export function encode(samples: Float32Array) {
  if (samples.length < 3200) throw Error();
  const bytes = new Uint8Array(Math.min(80000, samples.length) * 2);
  const view = new DataView(bytes.buffer);
  let active = 0;
  for (let i = 0; i < bytes.length / 2; i++) {
    const x = Math.max(-1, Math.min(1, samples[i]));
    if (Math.abs(x) > 0.005) active++;
    view.setInt16(i * 2, Math.round(x * (x < 0 ? 32768 : 32767)), true);
  }
  if (active < 160) throw Error();
  let str = "";
  for (let i = 0; i < bytes.length; i += 8192)
    str += String.fromCharCode(...bytes.subarray(i, i + 8192));
  bytes.fill(0);
  return btoa(str);
}
export async function capture(
  signal: AbortSignal,
  level: (n: number) => void,
  onStart: (stop: () => void) => void,
) {
  if (document.hidden || !navigator.mediaDevices) throw Error();
  const ctx = new AudioContext();
  let stream: MediaStream | undefined,
    node: AudioWorkletNode | undefined,
    timer: number | undefined;
  const chunks: Float32Array[] = [];
  const cleanup = () => {
    clearTimeout(timer);
    stream?.getTracks().forEach((t) => t.stop());
    if (node) {
      node.disconnect();
      node.port.onmessage = null;
      node.port.close();
    }
    if (ctx.state !== "closed") void ctx.close();
  };
  signal.addEventListener("abort", cleanup, { once: true });
  const rate = ctx.sampleRate;
  try {
    const resume = ctx.resume().catch(() => undefined);
    stream = await navigator.mediaDevices.getUserMedia({
      audio: { channelCount: 1, echoCancellation: true },
      video: false,
    });
    signal.throwIfAborted();
    if (document.hidden) throw Error();
    const started = performance.now();
    timer = window.setTimeout(cleanup, 5000);
    await resume;
    if (ctx.state !== "running") throw Error();
    await ctx.audioWorklet.addModule("/audio/pcm-worklet.js");
    signal.throwIfAborted();
    node = new AudioWorkletNode(ctx, "capture");
    let length = 0,
      last = 0;
    node.port.onmessage = ({ data }: { data: Float32Array }) => {
      if (length >= 5 * rate) return;
      chunks.push(data);
      length += data.length;
      if (length - last > rate / 16) {
        last = length;
        level(Math.min(1, Math.max(...data.map(Math.abs)) * 6));
      }
    };
    ctx.createMediaStreamSource(stream).connect(node).connect(ctx.destination);
    await new Promise<void>((resolve, reject) => {
      const stop = () => resolve();
      signal.addEventListener("abort", () => reject(Error()), { once: true });
      clearTimeout(timer);
      timer = window.setTimeout(
        stop,
        Math.max(0, 5000 - (performance.now() - started)),
      );
      onStart(stop);
    });
    cleanup();
    signal.throwIfAborted();
    if (length < rate * 0.2) throw Error();
    const offline = new OfflineAudioContext(
      1,
      Math.min(80000, Math.floor((length * 16000) / rate)),
      16000,
    );
    const src = offline.createBufferSource();
    src.buffer = offline.createBuffer(1, length, rate);
    let offset = 0;
    for (const chunk of chunks) {
      src.buffer.getChannelData(0).set(chunk, offset);
      offset += chunk.length;
    }
    src.connect(offline.destination);
    src.start();
    const audio = await offline.startRendering();
    signal.throwIfAborted();
    return encode(audio.getChannelData(0));
  } finally {
    cleanup();
    chunks.length = 0;
    signal.removeEventListener("abort", cleanup);
  }
}
