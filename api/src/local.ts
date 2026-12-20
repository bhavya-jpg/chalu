import { createServer } from "node:http";
import { handler as evaluate } from "./handlers/evaluate";
import { handler as recognize } from "./handlers/recognize";
import { handler as speak } from "./handlers/speak";
import { capability } from "./handlers/http";
const server = createServer(async (req, res) => {
  const rawPath = req.url ?? "";
  const handler =
    rawPath === "/api/recognize"
      ? recognize
      : rawPath === "/api/speak"
        ? speak
        : evaluate;
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 214000) {
      res
        .writeHead(413, {
          "content-type": "application/json",
          "cache-control": "no-store",
        })
        .end('{"error":413}');
      return;
    }
    chunks.push(chunk);
  }
  const provider = req.headers["x-voice-provider"];
  const code = req.headers["x-demo-code"];
  const result = await handler({
    rawPath,
    body: Buffer.concat(chunks).toString(),
    headers: {
      "content-type": req.headers["content-type"],
      "x-voice-provider": typeof provider === "string" ? provider : undefined,
      "x-demo-code": typeof code === "string" ? code : undefined,
    },
    requestContext: { http: { method: req.method ?? "" } },
  });
  res.writeHead(result.statusCode, result.headers).end(result.body);
});
const port = Number(process.env.LOCAL_API_PORT || 8787);
server.listen(port, "127.0.0.1", () =>
  console.log(
    "http://127.0.0.1:" + port + "/api | web http://localhost:5173",
    capability(),
  ),
);
