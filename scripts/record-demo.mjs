// Local review recording. Only the fictional tap journey, wired to the real SAM server.
import { chromium } from "@playwright/test";
import { preview } from "vite";
import { execFileSync } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
const backend = "http://127.0.0.1:3001";
const status = await (await fetch(backend + "/api/health")).json();
assert.equal(status.mode, "sam");
assert.equal(status.speechInputAvailable, false);
const server = await preview({
  root: "web",
  preview: {
    port: 4173,
    host: "127.0.0.1",
    strictPort: true,
    proxy: { "/api": backend },
  },
});
const browser = await chromium.launch();
const size = { width: 1280, height: 900 };
await mkdir("captures", { recursive: true });
const context = await browser.newContext({
  viewport: size,
  recordVideo: { dir: "captures", size },
  reducedMotion: "no-preference",
});
const page = await context.newPage();
const video = page.video();
const captions = [];
const time = () => performance.now();
const start = time();
const api = [];
page.on("response", async (res) => {
  if (!res.url().endsWith("/api/evaluate")) return;
  const json = await res.json();
  const duration = res.request().timing().responseEnd;
  api.push({
    status: res.status(),
    id: res.headers()["x-request-id"],
    result: json.outcome,
    rule: json.rulesVersion,
    ms: Math.round(duration),
  });
});
try {
  await page.goto("http://127.0.0.1:4173");
  await page.locator(".hero").waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => {
    const caption = document.createElement("div");
    caption.id = "captions";
    caption.style.cssText =
      "position:fixed;bottom:0;left:0;width:100%;height:112px;padding:18px 56px;background:#142820;color:#fffaf2;z-index:10;font:600 26px/1.4 'Manrope Variable', sans-serif;text-align:center;display:grid;place-content:center;";
    document.body.append(caption);
    document.body.style.paddingBottom = "122px";
  });
  const show = async (text, seconds) => {
    captions.push([Math.round(time() - start), text]);
    await page
      .locator("#captions")
      .evaluate((el, t) => (el.textContent = t), text);
    await page.waitForTimeout(seconds * 1000);
  };
  const tap = async (loc) => {
    await loc.evaluate((el) => el.scrollIntoView({ block: "nearest" }));
    const b = await loc.boundingBox();
    if (b && b.y + b.height > 770)
      await loc.evaluate((el) => el.scrollIntoView({ block: "center" }));
    await loc.hover();
    await page.waitForTimeout(400);
    await loc.click();
  };
  const click = (label) =>
    tap(page.getByRole("button", { name: label, exact: true }));
  await show(
    "When construction pauses in Delhi’s winter, what should a worker take to the welfare board?",
    6,
  );
  await page.locator(".winter").scrollIntoViewIfNeeded();
  await page.evaluate(() =>
    scrollTo({ top: document.body.scrollHeight, behavior: "smooth" }),
  );
  await show(
    "The winter order covers 42 calendar days. It cannot tell us how many days someone missed.",
    6,
  );
  await page.evaluate(() => scrollTo({ top: 0, behavior: "smooth" }));
  await show(
    "Our fictional worker got his card in 2023. He needs to check the last renewal.",
    6,
  );
  await show(
    "Chalu asks for no ID, bank details or documents. This local demo uses buttons. Cloud speech is off.",
    7,
  );
  await click("बटन से जवाब दें");
  for (const [line, label] of [
    ["First, did he work in construction within Delhi? Yes.", "हाँ"],
    ["He is between 18 and 59. Chalu only asks for an age range.", "18 से 59"],
    [
      "He works with a contractor. This determines whom he can ask for proof.",
      "ठेकेदार या कंपनी के साथ",
    ],
    [
      "He reports at least 90 days of construction work in the past twelve months.",
      "हाँ",
    ],
    ["Has he ever had a Delhi construction worker card? Yes.", "हाँ"],
    [
      "An issue year alone cannot establish renewal. He confirms his last action was over a year ago.",
      "एक साल या ज़्यादा",
    ],
    ["He has proof of age.", "मेरे पास है"],
    ["He also has proof of a Delhi address.", "मेरे पास है"],
    [
      "He is unsure about work proof. That uncertainty stays on his checklist.",
      "पता नहीं",
    ],
  ]) {
    await show(line, 5);
    await click(label);
  }
  await page.locator(".sheet").waitFor();
  await show(
    "His Haq Card suggests checking the annual renewal date. Chalu cannot see Board records.",
    7,
  );
  await show(
    "The two ready items are separate from the work proof he still needs to check.",
    6,
  );
  await tap(page.locator(".proof").last());
  await show(
    "He remembers that he does not have the contractor’s certificate. Change just that answer.",
    6,
  );
  await click("नहीं है");
  await page.locator(".change").waitFor();
  await show(
    "Now the next step is to ask the contractor for proof and check alternatives with the Board.",
    7,
  );
  await show(
    "The renewal reminder stays the same. Work proof is now marked as missing.",
    6,
  );
  await click("वापस करें");
  await show("Undo restores his earlier checklist and the next step.", 5);
  await tap(page.locator("summary"));
  await page.evaluate(() =>
    scrollTo({ top: document.body.scrollHeight, behavior: "smooth" }),
  );
  await show(
    "Open the explanation to see the Board’s own procedures, renewal guidance and district contacts.",
    7,
  );
  await show(
    "This is preparation guidance. It confirms no benefit, payment or application.",
    5,
  );
  await page.evaluate(() => scrollTo({ top: 0, behavior: "smooth" }));
  await page.waitForTimeout(700);
  await click("नई जाँच");
  await show(
    "A volunteer starts a new check. The previous answers and undo history are cleared.",
    6,
  );
  assert.equal(api.length, 2);
  for (const response of api) {
    assert.equal(response.status, 200);
    assert.equal(response.result, "CHECK_RENEWAL");
    assert.ok(response.id);
  }
  await page.evaluate(
    ({ api, status }) => {
      document.querySelector("#root").hidden = true;
      const root = document.createElement("section");
      root.id = "trace";
      document.body.append(root);
      root.style.cssText =
        "padding:90px 80px;font:600 28px/1.8 'Manrope Variable',sans-serif";
      root.innerHTML =
        "<h1>AWS SAM local</h1><p>API Gateway HTTP API • Node.js 22 Lambda • Docker</p><hr/>";
      const pre = document.createElement("pre");
      pre.style.cssText =
        "padding:32px;color:#f5eace;background:#224a39;border-radius:18px;font:25px/1.9 monospace";
      pre.textContent = [
        "GET  /api/health    mode = " + status.mode,
        "Speech input / output   " +
          status.speechInputAvailable +
          " / " +
          status.speechOutputAvailable,
        "",
        ...api.map(
          (x) =>
            "POST /api/evaluate   " +
            x.status +
            "   " +
            x.id +
            "   " +
            x.result,
        ),
        "",
        "Rules   " + api[0].rule,
      ].join("\n");
      root.append(pre);
    },
    { api, status },
  );
  await show(
    "These are the two real HTTP responses from this local run. Each request has a different ID.",
    7,
  );
  await show(
    "AWS SAM ran the Lambda handler in Docker. The same TypeScript rules work offline after load.",
    7,
  );
  await show(
    "Polly and Transcribe are integrated in code. Live speech and physical phone testing remain unverified.",
    7,
  );
  await page.evaluate(() => {
    document.querySelector("#trace").remove();
    document.querySelector("#root").hidden = false;
  });
  await page.locator(".hero").waitFor();
  await show(
    "Chalu gives the worker a checklist, a reason and someone to ask.",
    6,
  );
} finally {
  await context.close();
  await browser.close();
  server.httpServer.close();
}
const srtTime = (ms) =>
  new Date(ms).toISOString().substring(11, 23).replace(".", ",");
const path = await video.path();
const duration = Number(
  execFileSync(
    "ffprobe",
    ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
    { encoding: "utf8" },
  ).trim(),
);
assert.ok(duration < 180);
await writeFile(
  "docs/DEMO.srt",
  captions
    .map(([t, text], i) =>
      [
        i + 1,
        srtTime(t) + " --> " + srtTime(captions[i + 1]?.[0] ?? duration * 1000),
        text,
        "",
      ].join("\n"),
    )
    .join("\n"),
);
execFileSync("ffmpeg", [
  "-loglevel",
  "error",
  "-y",
  "-i",
  path,
  "-an",
  "-c:v",
  "libx264",
  "-preset",
  "veryfast",
  "-pix_fmt",
  "yuv420p",
  "-movflags",
  "+faststart",
  "captures/chalu-review.mp4",
]);
console.log({ duration, api });
