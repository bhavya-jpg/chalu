import { rules, evaluate } from "@shared/evaluate";
import { istDate } from "@shared/sources";
import type { Health, Evaluation, Answers } from "@shared/types";
const base = (import.meta.env.VITE_API_BASE || "/api").replace(/\/$/, "");
export class ApiError extends Error {}
export async function request<T>(
  route: string,
  data: unknown,
  signal: AbortSignal,
  code = "",
  ms = 12000,
  provider?: Health["voiceProvider"],
): Promise<T> {
  const url = new URL(base + "/" + route, location.origin);
  if (
    url.protocol !== "https:" &&
    !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)
  )
    throw new ApiError();
  const send = () => fetch(url, {
    method: data ? "POST" : "GET",
    cache: "no-store",
    redirect: "error",
    headers: {
      ...(data ? { "Content-Type": "application/json" } : {}),
      ...(provider ? { "X-Voice-Provider": provider } : {}),
      ...(code ? { "X-Demo-Code": code } : {}),
    },
    body: data ? JSON.stringify(data) : undefined,
    signal: AbortSignal.any([signal, AbortSignal.timeout(ms)]),
  });
  let response = await send();
  // Speech is rate limited for everyone together. Wait once if someone else is talking.
  if (response.status === 429) {
    await new Promise((done) => setTimeout(done, 1300));
    signal.throwIfAborted();
    response = await send();
  }
  if (!response.ok) throw new ApiError(String(response.status));
  return response.json();
}
export async function resolveCard(
  answers: Answers,
  signal: AbortSignal,
  health?: Health,
) {
  if (health && health.rulesVersion !== rules.version)
    throw new ApiError("version");
  let result: Evaluation,
    local = false;
  try {
    result = await request<Evaluation>(
      "evaluate",
      { answers },
      signal,
      "",
      4000,
    );
  } catch (e) {
    if (signal.aborted || e instanceof ApiError || e instanceof SyntaxError)
      throw e;
    result = evaluate(answers, istDate(new Date()));
    local = true;
  }
  if (
    result.rulesVersion !== rules.version ||
    "kind" in result ||
    !result.outcome
  )
    throw new ApiError("version");
  return { card: result, local };
}
