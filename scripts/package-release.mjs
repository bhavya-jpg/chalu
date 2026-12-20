// Offline packaging only. No credentials are written to disk or uploaded.
import { execFileSync } from "node:child_process";
import {
  readFileSync,
  mkdirSync,
  readdirSync,
  lstatSync,
  unlinkSync,
  existsSync,
} from "node:fs";
import { resolve, relative, join } from "node:path";

const out = resolve("captures/release/zip");
mkdirSync(out, { recursive: true, mode: 0o700 });
const secrets = [
  "SARVAM_API_KEY",
  "DEMO_CODE",
  "AWS_SECRET_ACCESS_KEY",
  "AWS_SESSION_TOKEN",
]
  .map((k) => process.env[k])
  .filter(Boolean);
function verify(path, web = false) {
  const data = readFileSync(path);
  if (
    secrets.some((secret) => data.includes(secret)) ||
    (web &&
      /SARVAM_API_KEY|api-subscription-key|-----BEGIN [^\n]*PRIVATE KEY-----|\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/.test(
        data.toString(),
      ))
  )
    throw Error("Sensitive material detected in " + path);
}
function pack(name, dir, files, web = false) {
  for (const item of files) {
    if (
      /(^|\/)\.|\.(?:pem|map|pcm|wav|mp3|mp4|webm|log)$/i.test(item) ||
      !lstatSync(join(dir, item)).isFile()
    )
      throw Error("Unexpected file in package");
    verify(join(dir, item), web);
  }
  const dest = join(out, name + ".zip");
  if (existsSync(dest)) unlinkSync(dest);
  execFileSync("zip", ["-X", "-q", dest, "--", ...files], { cwd: dir });
  execFileSync("unzip", ["-tqq", dest]);
  console.log(relative(".", dest), files.length, "files");
}
for (const name of ["evaluate", "recognize", "speak"])
  pack(name, "api/dist/" + name, ["index.js"]);
const web = "web/dist";
const files = readdirSync(web, { recursive: true }).filter(
  // Finder writes this metadata file. It is never published.
  (f) => !lstatSync(join(web, f)).isDirectory() && !/(^|\/)\.DS_Store$/.test(f),
);
if (!files.includes("index.html")) throw Error("Build the web app first");
const api =
  process.env.VITE_API_BASE === "/api" ? undefined : process.env.VITE_API_BASE;
if (api) {
  const url = new URL(api);
  if (
    url.protocol !== "https:" ||
    url.origin + "/api" !== api ||
    !files.some(
      (f) => f.endsWith(".js") && readFileSync(join(web, f)).includes(api),
    )
  )
    throw Error("Rebuild with the exact deployed HTTPS API base");
}
pack(api ? "amplify" : "web-local", web, files, true);
if (!api)
  console.log(
    "Local /api build only. Rebuild with VITE_API_BASE before Amplify upload.",
  );
