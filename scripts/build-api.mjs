import { build } from "esbuild";
await Promise.all(
  ["evaluate", "recognize", "speak"].map((name) =>
    build({
      entryPoints: ["api/src/handlers/" + name + ".ts"],
      outfile: "api/dist/" + name + "/index.js",
      platform: "node",
      bundle: true,
      format: "cjs",
      target: "node22",
      minify: true,
      logLevel: "info",
    }),
  ),
);
