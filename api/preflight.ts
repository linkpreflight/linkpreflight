import type { IncomingMessage, ServerResponse } from "node:http";
import { preflight } from "../src/preflight.js";
import { take, overLimitBody } from "../src/ratelimit.js";
import { clientIp, send, readJson, bearer } from "../src/http.js";
import { logApiCall, tierFromKey } from "../src/log.js";

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method === "OPTIONS") return send(res, 204, {});
  const key = bearer(req);
  const tier = tierFromKey(key);
  const finish = (status: number, body: unknown, headers: Record<string, string> = {}, verdict?: string | null) => {
    logApiCall({ endpoint: "/v1/preflight", tier, status, verdict });
    return send(res, status, body, headers);
  };
  let url: string | undefined;
  try {
    if (req.method === "GET") url = new URL(req.url || "/", "http://x").searchParams.get("url") || undefined;
    else if (req.method === "POST") url = (await readJson(req))?.url;
    else return finish(405, { error: "METHOD_NOT_ALLOWED" });
  } catch { return finish(400, { error: "BAD_JSON" }); }
  if (!url || typeof url !== "string" || url.length > 2048) return finish(400, { error: "MISSING_URL", usage: "GET /v1/preflight?url=https://example.com" });
  const q = await take(clientIp(req), key);
  const rl = { "x-ratelimit-limit": String(q.limit), "x-ratelimit-remaining": String(q.remaining), "x-plan": q.plan };
  if (!q.allowed) return finish(q.error === "INVALID_API_KEY" ? 401 : q.error === "CREDITS_EXHAUSTED" ? 402 : 429, overLimitBody(q), rl);
  const result = await preflight(url);
  return finish(200, result, rl, result.verdict);
}
