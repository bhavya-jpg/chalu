import { chromium, test, expect, type Page } from "@playwright/test";
const click = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true }).click();
async function answer(p: Page, ...options: string[]) {
  for (const label of options) await click(p, label);
}
async function shot(p: Page, name: string) {
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({
    path: "captures/" + name + ".png",
    fullPage: true,
    animations: "disabled",
  });
}
const path = [
  "बटन से जवाब दें",
  "हाँ",
  "18 से 59",
  "ठेकेदार या कंपनी के साथ",
  "हाँ",
  "हाँ",
  "एक साल या ज़्यादा",
  "मेरे पास है",
  "मेरे पास है",
  "पता नहीं",
];
test("A06 A10 tap, correct only work proof, undo, edit membership, reset", async ({
  page: p,
}) => {
  await p.goto("/");
  await answer(p, ...path);
  await expect(p.getByText("रिन्यूअल की तारीख जाँचें")).toBeVisible();
  const old = await p.locator(".sheet").innerText();
  await p.locator(".proof").last().click();
  await click(p, "नहीं है");
  await expect(p.locator(".proof.yes")).toHaveCount(2);
  await expect(p.locator(".proof.no")).toHaveText(/काम का प्रमाण.*जुटाना है/);
  await expect(p.locator(".action")).toContainText("ठेकेदार");
  await expect(p.locator(".reminder")).toContainText("रिन्यूअल की तारीख जाँचें");
  await shot(p, "correction");
  await click(p, "वापस करें");
  expect(await p.locator(".sheet").innerText()).toBe(old);
  await click(p, "जवाब बदलें");
  await p.getByRole("button", { name: /बोर्ड का कार्ड/ }).click();
  await click(p, "नहीं");
  await expect(p.locator(".reminder")).toContainText("पंजीकरण की तैयारी");
  await p.locator("summary").click();
  await expect(p.locator("details a")).toHaveCount(4);
  await click(p, "नई जाँच");
  await click(p, path[0]);
  await expect(p.locator(".options [aria-pressed=true]")).toHaveCount(0);
});
async function enable(p: Page) {
  await p.route("**/api/health", (r) =>
    r.fulfill({
      json: {
        mode: "local",
        speechInputAvailable: true,
        speechOutputAvailable: true,
        rulesVersion: "2026-12-19.1",
      },
    }),
  );
  await p.goto("/");
  await answer(p, "बोलकर शुरू करें", "मुझे मंज़ूर है");
}
test("A13 mic denied and Polly failure", async ({ page: p }) => {
  await p.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      throw new DOMException("denied", "NotAllowedError");
    };
  });
  await p.route("**/api/speak", (r) => r.fulfill({ status: 503 }));
  await enable(p);
  await click(p, "सुनें");
  await expect(p.getByRole("status")).toContainText("आवाज़ नहीं");
  await click(p, "बोलकर जवाब दें");
  await expect(p.getByRole("status")).toContainText("अनुमति");
  await answer(p, ...path.slice(1));
  await expect(p.locator(".reminder")).toContainText("रिन्यूअल");
});
test("A14 delayed response and reset", async ({ page: p }) => {
  let release = () => {};
  const waiting = new Promise<void>((r) => (release = r));
  await p.route("**/api/evaluate", async (r) => {
    await waiting;
    await r.continue().catch(() => {});
  });
  await p.goto("/");
  await answer(p, path[0], "नहीं");
  await expect(p.getByRole("status")).toContainText("जाँच हो रही");
  await click(p, "नई जाँच");
  release();
  await click(p, path[0]);
  await expect(p.locator("h1")).toContainText("दिल्ली");
  await expect(p.locator(".sheet")).toHaveCount(0);
});
test("offline keyboard, early exit", async ({ page: p }) => {
  await p.goto("/");
  await p.getByRole("button", { name: path[0] }).waitFor();
  await p.context().setOffline(true);
  await p.getByRole("button", { name: path[0] }).press("Enter");
  await p.getByRole("button", { name: "नहीं", exact: true }).press("Enter");
  await expect(p.locator(".result")).toContainText("इस फ़ोन पर जाँच");
});
for (const width of [320, 360, 390, 768, 1440]) {
  test("A18 width " + width, async ({ page: p }) => {
    await p.setViewportSize({ width, height: width > 800 ? 900 : 740 });
    await p.goto("/");
    await p.getByRole("button", { name: path[0] }).waitFor();
    const fits = async () =>
      expect(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    await shot(p, "home-" + width);
    await fits();
    await expect(p.getByRole("button", { name: path[0] })).toBeInViewport();
    await answer(p, ...path.slice(0, 4));
    await shot(p, "question-" + width);
    await fits();
    await answer(p, ...path.slice(4));
    await expect(p.locator(".sheet")).toBeVisible();
    await fits();
    await shot(p, "result-" + width);
  });
}

test("voice transport with synthetic microphone, confirmation, failed recognition and no auto-recording", async ({
  page: p,
}) => {
  await p.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      const ctx = new AudioContext();
      const tone = ctx.createOscillator(),
        out = ctx.createMediaStreamDestination();
      tone.connect(out);
      tone.start();
      return out.stream;
    };
  });
  let calls = 0;
  await p.route("**/api/speak", (r) => r.fulfill({ status: 503 }));
  await p.route("**/api/recognize", async (r) => {
    calls++;
    const data = r.request().postDataJSON();
    expect(data.sampleRateHz).toBe(16000);
    const clip = Buffer.from(data.pcmBase64, "base64");
    expect(clip.length).toBeGreaterThan(6400);
    expect(clip.length).toBeLessThanOrEqual(160000);
    expect(clip.length % 2).toBe(0);
    if (calls === 1)
      await r.fulfill({
        json: {
          kind: "choice",
          value: "yes",
          displayHi: "हाँ",
          requiresConfirmation: true,
        },
      });
    else await r.fulfill({ status: 503 });
  });
  await enable(p);
  await click(p, "बोलकर जवाब दें");
  const record = p.getByRole("button", { name: /सुन रहा हूँ/ });
  await record.waitFor();
  await p.waitForTimeout(550);
  await record.click();
  await expect(p.locator("h1")).toContainText("मैंने सुना");
  await click(p, "सही है");
  await expect(p.locator("h1")).toContainText("उम्र");
  expect(calls).toBe(1);
  await click(p, "बोलकर जवाब दें");
  await expect(p.getByRole("status")).toContainText("आवाज़ की सेवा", {
    timeout: 8500,
  });
  expect(calls).toBe(2);
  await click(p, "60 या ज़्यादा");
  await expect(p.locator(".reminder")).toContainText("उम्र");
});
test("server rejection never silently falls back", async ({ page: p }) => {
  await p.route("**/api/evaluate", (r) => r.fulfill({ status: 400 }));
  await p.goto("/");
  await answer(p, path[0], "नहीं");
  await expect(p.getByRole("status")).toContainText("फिर कोशिश");
  await expect(p.locator(".sheet")).toHaveCount(0);
});
test("200 percent CSS zoom and keyboard flow", async ({ page: p }) => {
  await p.setViewportSize({ width: 780, height: 1400 });
  await p.goto("/");
  await p.addStyleTag({ content: "body {zoom:2}" });
  for (const name of path)
    await p.getByRole("button", { name, exact: true }).press("Enter");
  await expect(p.locator(".reminder")).toBeVisible();
  expect(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  ).toBe(true);
});

test("different rule version blocks local override", async ({ page: p }) => {
  await p.route("**/api/evaluate", (r) =>
    r.fulfill({ json: { rulesVersion: "newer" } }),
  );
  await p.goto("/");
  await answer(p, path[0], "नहीं");
  await expect(p.getByRole("status")).toContainText("संस्करण");
  await p.context().setOffline(true);
  await click(p, "नहीं");
  await expect(p.locator(".sheet")).toHaveCount(0);
});
test("Sarvam is identified before recording, audio cancelled at reset", async ({
  page: p,
}) => {
  await p.route("**/api/health", (r) =>
    r.fulfill({
      json: {
        mode: "local",
        speechInputAvailable: true,
        speechOutputAvailable: true,
        voiceProvider: "sarvam",
        rulesVersion: "2026-12-19.1",
      },
    }),
  );
  let release = () => {};
  const deferred = new Promise<void>((resolve) => (release = resolve));
  await p.route("**/api/speak", async (r) => {
    expect(r.request().headers()["x-voice-provider"]).toBe("sarvam");
    await deferred;
    await r
      .fulfill({
        json: {
          provider: "sarvam",
          audioBase64: "SUQz",
          mimeType: "audio/mpeg",
        },
      })
      .catch(() => {});
  });
  await p.goto("/");
  await click(p, "बोलकर शुरू करें");
  await expect(p.locator(".consent")).toContainText("Sarvam AI को भेजी जाएगी");
  const request = p.waitForRequest("**/api/speak");
  await click(p, "मुझे मंज़ूर है");
  expect((await request).postDataJSON()).toEqual({
    kind: "question",
    field: "delhi",
  });
  await click(p, "नई जाँच");
  release();
  await expect(p.locator(".hero")).toBeVisible();
  await expect(p.getByRole("status")).toBeEmpty();
});

test.describe("Chromium microphone permissions", () => {
  for (const permission of ["denied", "granted"] as const) {
    test(
      permission + " with touch recovery on transport failure",
      async ({ baseURL, ignoreHTTPSErrors }) => {
        const args = ["--use-fake-device-for-media-stream"];
        // Fake UI overrides denied permissions, even when the Permissions API says denied.
        if (permission === "granted")
          args.push("--use-fake-ui-for-media-stream");
        const browser = await chromium.launch({ args });
        try {
          const context = await browser.newContext({
            baseURL,
            ignoreHTTPSErrors,
            reducedMotion: "reduce",
          });
          const p = await context.newPage();
          await context.grantPermissions(
            permission === "granted" ? ["microphone"] : [],
          );
          await p.route("**/api/speak", (r) => r.abort());
          let attempts = 0;
          await p.route("**/api/recognize", (r) => {
            attempts++;
            return r.abort("internetdisconnected");
          });
          await enable(p);
          expect(await p.evaluate(() => window.isSecureContext)).toBe(true);
          expect(
            await p.evaluate(
              async () =>
                (
                  await navigator.permissions.query({
                    name: "microphone" as PermissionName,
                  })
                ).state,
            ),
          ).toBe(permission);
          await click(p, "बोलकर जवाब दें");
          if (permission === "granted") {
            const stop = p.getByRole("button", { name: /सुन रहा हूँ/ });
            await stop.waitFor({ timeout: 4500 });
            await p.waitForTimeout(800);
            await stop.click();
            await expect(p.getByRole("status")).toContainText("आवाज़ की सेवा");
            expect(attempts).toBe(1);
          } else {
            await expect(p.getByRole("status")).toContainText("अनुमति");
            expect(attempts).toBe(0);
          }
          await answer(p, ...path.slice(1));
          await expect(p.locator(".reminder")).toContainText("रिन्यूअल");
        } finally {
          await browser.close();
        }
      },
    );
  }
});

test("V2 routes open directly, navigate, go back and never overflow", async ({ page: p }) => {
  const errors: string[] = [];
  p.on("pageerror", (e) => errors.push(e.message));
  for (const route of ["/", "/assistant", "/haq-card", "/rights", "/winter", "/how-it-works", "/about"]) {
    for (const width of [320, 1440]) {
      await p.setViewportSize({ width, height: 800 });
      await p.goto(route);
      await expect(p.locator("h1")).toBeVisible();
      expect(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  }
  await p.goto("/");
  await p.locator("#links").getByRole("link", { name: "अपने हक़ जानें" }).click();
  await expect(p).toHaveURL(/rights$/);
  await p.goBack();
  await expect(p.locator("h1")).toContainText("लेबर कार्ड");
  expect(errors).toEqual([]);
});
test("home sample slip follows the shared rules", async ({ page: p }) => {
  await p.goto("/");
  const work = p.getByRole("group", { name: "काम का प्रमाण" });
  await work.getByRole("button", { name: "जुटाना है" }).click();
  await expect(p.locator(".slip-next")).toContainText("ठेकेदार से काम का प्रमाण पूछें");
  await work.getByRole("button", { name: "पास है" }).click();
  await expect(p.locator(".slip-next")).toContainText("पिछली रसीद देखें");
});

test("judge link fills the voice code once, hides it and survives reset", async ({ page: p }) => {
  const key = "judge-link-test-0001";
  let sent = "",
    calls = 0;
  await p.route("**/api/health", (r) =>
    r.fulfill({
      json: {
        mode: "deployed",
        speechInputAvailable: true,
        speechOutputAvailable: true,
        voiceProvider: "sarvam",
        rulesVersion: "2026-12-19.1",
      },
    }),
  );
  // The first reply is a shared rate limit. The app should wait and try again.
  await p.route("**/api/speak", (r) => {
    sent = r.request().headers()["x-demo-code"] ?? "";
    return ++calls === 1 ? r.fulfill({ status: 429, json: { error: 429 } }) : r.abort();
  });
  await p.goto("/#judge=" + key);
  await expect(p.getByText("Judge access is on.")).toBeVisible();
  expect(p.url()).not.toContain("judge");
  for (let i = 0; i < 2; i++) {
    await click(p, "बोलकर शुरू करें");
    await expect(p.getByText("Voice access is on for this tab.")).toBeVisible();
    await expect(p.locator("input[type=password]")).toHaveCount(0);
    if (!i) await click(p, "नई जाँच");
  }
  await click(p, "मुझे मंज़ूर है");
  await expect.poll(() => calls).toBe(2);
  expect(sent).toBe(key);
  await p.goto("/assistant");
  await expect(p.getByText("Voice access is on for this tab.")).toBeVisible();
});
