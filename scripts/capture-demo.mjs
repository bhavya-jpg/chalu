// Records a genuine voice journey. Local review tool, never shipped with the site.
// ANSWERS=dir with delhi|age|route|days|year|interval|have|missing .wav
// OUT=new directory for this take  BASE=origin  MOBILE=1 for a phone viewport
// A hosted BASE also needs DEMO_CODE_FILE. The code stays masked and is never logged.
import { chromium } from "@playwright/test";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { resolve, join } from "node:path";

const base = process.env.BASE || "http://localhost:5373";
const answers = resolve(process.env.ANSWERS || "captures/demo/answers");
const out = resolve(process.env.OUT || "captures/demo/take-" + Date.now());
const mobile = process.env.MOBILE === "1";
if (existsSync(out)) throw Error("Choose a new OUT directory. Existing takes are kept.");
mkdirSync(join(out, "frames"), { recursive: true });

const view = mobile ? { width: 390, height: 844 } : { width: 1536, height: 864 };
const scale = mobile ? 2 : 1.25;
const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: view,
  deviceScaleFactor: scale,
  isMobile: mobile,
  hasTouch: mobile,
});
const page = await context.newPage();
page.setDefaultTimeout(20000);
const events = [],
  clips = [],
  frames = [];
const now = () => Date.now();
const mark = (name, extra = {}) => {
  events.push({ name, at: now(), ...extra });
  console.log(name, JSON.stringify(extra));
};
await page.exposeFunction("demoMark", (name, extra) => mark(name, extra));
await page.addInitScript(() => {
  const Native = window.Audio;
  window.plays = 0;
  window.ends = 0;
  window.Audio = class extends Native {
    constructor(src) {
      super(src);
      let open = false;
      this.addEventListener("playing", () => {
        if (open) return;
        open = true;
        window.plays++;
        window.demoMark("play", {});
      });
      const done = () => {
        if (!open) return;
        open = false;
        window.ends++;
        window.demoMark("play-end", {});
      };
      this.addEventListener("ended", done);
      this.addEventListener("pause", done);
    }
  };
  let ctx;
  navigator.mediaDevices.getUserMedia = async () => {
    ctx ||= new AudioContext();
    await ctx.resume();
    const dest = ctx.createMediaStreamDestination();
    const raw = Uint8Array.from(atob(window.sample), (c) => c.charCodeAt(0));
    const node = ctx.createBufferSource();
    node.buffer = await ctx.decodeAudioData(raw.buffer);
    node.connect(dest);
    node.start(ctx.currentTime + 0.35);
    setTimeout(() => window.demoMark("voice", {}), 350);
    return dest.stream;
  };
  addEventListener("DOMContentLoaded", () => {
    const c = document.createElement("div");
    c.style.cssText =
      "position:fixed;z-index:99999;left:0;top:0;width:26px;height:26px;pointer-events:none;transition:scale .12s;transform:translate(70vw,60vh);filter:drop-shadow(0 2px 3px #0007)";
    c.innerHTML =
      '<svg width="26" height="26" viewBox="0 0 24 24"><path d="M4 2l15 11.5-6.8.8L8.6 21z" fill="#fff" stroke="#102f26" stroke-width="1.5" stroke-linejoin="round"/></svg>';
    document.documentElement.append(c);
    addEventListener(
      "mousemove",
      (e) => (c.style.transform = `translate(${e.clientX}px,${e.clientY}px)`),
      true,
    );
    addEventListener("mousedown", () => (c.style.scale = ".8"), true);
    addEventListener("mouseup", () => (c.style.scale = "1"), true);
  });
});
let spoken = 0;
page.on("response", async (r) => {
  const type = r.url().split("/").at(-1);
  if (!["speak", "recognize", "evaluate"].includes(type) || r.request().method() !== "POST") return;
  const body = await r.json().catch(() => ({}));
  const extra = { status: r.status(), id: r.headers()["x-request-id"] };
  if (type === "speak" && body.audioBase64) {
    const name = `reply-${String(spoken++).padStart(2, "0")}.mp3`;
    writeFileSync(join(out, name), Buffer.from(body.audioBase64, "base64"));
    extra.file = name;
  }
  if (type === "recognize") extra.result = body.value || body.kind;
  if (type === "evaluate") extra.outcome = body.outcome;
  mark(type, extra);
});

const cdp = await context.newCDPSession(page);
cdp.on("Page.screencastFrame", ({ data, metadata, sessionId }) => {
  const name = `frames/${String(frames.length).padStart(6, "0")}.jpg`;
  frames.push({ name, at: metadata.timestamp * 1000 });
  writeFileSync(join(out, name), Buffer.from(data, "base64"));
  void cdp.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
});
let pos = [view.width * 0.7, view.height * 0.6];
async function glide(target) {
  await target.scrollIntoViewIfNeeded();
  const b = await target.boundingBox();
  const to = [b.x + Math.min(b.width * 0.6, 170), b.y + b.height * 0.6];
  for (let i = 1; i <= 26; i++) {
    const t = i / 26,
      e = t * t * (3 - 2 * t);
    await page.mouse.move(pos[0] + (to[0] - pos[0]) * e, pos[1] + (to[1] - pos[1]) * e);
    await page.waitForTimeout(13);
  }
  pos = to;
}
async function click(target) {
  if (typeof target === "string") target = page.getByRole("button", { name: target, exact: true });
  await target.waitFor();
  await glide(target);
  await page.waitForTimeout(120);
  await page.mouse.down();
  await page.waitForTimeout(70);
  await page.mouse.up();
}
async function reply(trigger) {
  const n = await page.evaluate(() => window.plays);
  await trigger();
  await page.waitForFunction((x) => window.plays > x, n);
  await page.waitForFunction(() => window.ends >= window.plays, null, { timeout: 60000 });
  await page.waitForTimeout(250);
}
async function say(name, expected) {
  const file = join(answers, name + ".wav");
  const seconds = Number(
    execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]),
  );
  await page.evaluate((s) => {
    window.sample = s;
  }, readFileSync(file).toString("base64"));
  clips.push({ name, seconds });
  mark("say", { name });
  await reply(async () => {
    const wait = page.waitForResponse((r) => r.url().endsWith("/recognize"));
    await click("बोलकर जवाब दें");
    const stop = page.getByRole("button", { name: /सुन रहा हूँ/ });
    await stop.waitFor();
    await page.waitForTimeout(Math.min(4300, seconds * 1000 + 450));
    if (await stop.isVisible()) {
      await page.mouse.down();
      await page.mouse.up();
    }
    const body = await (await wait).json();
    const got = body.value || body.kind;
    if (got !== expected) throw Error(`${name}: expected ${expected}, heard ${got}`);
  });
}
const confirm = () => reply(() => click("सही है"));
const choose = (name) => reply(() => click(name));
try {
  await page.goto(base);
  await page.evaluate(() => document.fonts.ready);
  await cdp.send("Page.startScreencast", {
    format: "jpeg",
    quality: 92,
    maxWidth: view.width * scale,
    maxHeight: view.height * scale,
  });
  mark("home");
  await page.waitForTimeout(2200);
  if (!mobile) {
    mark("scroll");
    await page.evaluate(
      () =>
        new Promise((done) => {
          const h = document.documentElement.scrollHeight - innerHeight,
            t0 = performance.now();
          requestAnimationFrame(function step(t) {
            const k = Math.max(0, Math.min(1, (t - t0) / 13000));
            scrollTo(0, h * (k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) ** 2));
            if (k < 1) requestAnimationFrame(step);
            else done();
          });
        }),
    );
    await page.waitForTimeout(700);
    await page.evaluate(() => scrollTo({ top: 0, behavior: "smooth" }));
    await page.waitForTimeout(1300);
  }
  mark("start");
  await click("बोलकर शुरू करें");
  await page.locator(".consent").waitFor();
  mark("consent");
  await page.waitForTimeout(1500);
  if (process.env.DEMO_CODE_FILE)
    await page
      .locator("input[type=password]")
      .fill(readFileSync(process.env.DEMO_CODE_FILE, "utf8").trim());
  await reply(() => click("मुझे मंज़ूर है"));
  await say("delhi", "yes");
  mark("confirm");
  await confirm();
  await say("age", "18to59");
  await confirm();
  await say("route", "employer");
  await confirm();
  await say("days", "yes");
  await confirm();
  await choose("हाँ");
  mark("year");
  await say("year", "renewalFollowup");
  mark("followup");
  await say("interval", "yearOrMore");
  await confirm();
  await say("have", "yes");
  await confirm();
  await choose("मेरे पास है");
  mark("result");
  await choose("पता नहीं");
  await page.locator(".sheet").waitFor();
  await page.waitForTimeout(600);
  mark("correct");
  await reply(() => click(page.locator(".proof").last()));
  await say("missing", "no");
  mark("changed");
  await confirm();
  await page.waitForTimeout(900);
  mark("undo");
  await click("वापस करें");
  await page.waitForTimeout(1400);
  mark("sources");
  await click(page.locator("summary"));
  await page.waitForTimeout(1800);
  mark("end");
} finally {
  await cdp.send("Page.stopScreencast").catch(() => {});
  await browser.close();
}
frames.sort((a, b) => a.at - b.at);
const t0 = frames[0].at,
  last = now() - t0;
const ev = events.map((e) => ({ ...e, at: Math.round(e.at - t0) }));
writeFileSync(
  join(out, "frames.txt"),
  frames
    // Chrome can report the odd frame out of order, and ffmpeg rejects negative durations.
    .map((f, i) => `file '${f.name}'\nduration ${(Math.max(0, (frames[i + 1]?.at ?? t0 + last) - f.at) / 1000).toFixed(4)}`)
    .join("\n") + "\n",
);
writeFileSync(join(out, "events.json"), JSON.stringify({ base, view, clips, events: ev }, null, 1));
const ff = (...args) => execFileSync("ffmpeg", ["-v", "error", ...args]);
ff("-f", "concat", "-i", join(out, "frames.txt"), "-vf", "fps=30,scale=trunc(iw/2)*2:trunc(ih/2)*2", "-c:v", "libx264", "-preset", "veryfast", "-crf", "16", "-pix_fmt", "yuv420p", join(out, "screen.mp4"));
// Place each reply and answer at the moment it was heard.
const only = (name) => ev.filter((e) => e.name === name);
const files = ev.filter((e) => e.file),
  ends = only("play-end");
const parts = [
  ...only("play").map((p, i) => ({ file: join(out, files[i].file), at: p.at, cut: (ends[i]?.at ?? p.at + 60000) - p.at })),
  ...only("voice").map((v, i) => ({ file: join(answers, clips[i].name + ".wav"), at: v.at, cut: 6000 })),
];
const graph =
  parts
    .map((p, i) => `[${i}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=duration=${p.cut / 1000},adelay=${p.at}:all=1[a${i}]`)
    .join(";") +
  ";" +
  parts.map((_, i) => `[a${i}]`).join("") +
  `amix=inputs=${parts.length}:normalize=0,alimiter=limit=0.95,apad[a]`;
ff(...parts.flatMap((p) => ["-i", p.file]), "-filter_complex", graph, "-map", "[a]", "-t", String(last / 1000), join(out, "audio.wav"));
ff("-i", join(out, "screen.mp4"), "-i", join(out, "audio.wav"), "-c:v", "copy", "-c:a", "aac", "-movflags", "+faststart", join(out, "walkthrough.mp4"));
console.log("saved", out, (last / 1000).toFixed(1) + "s", frames.length, "frames");
