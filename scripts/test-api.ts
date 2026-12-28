// Local checks for free vs paid request logging and MCP key handling. No outbound fetch.
process.env.LOCAL_DEV_MEM_STORE = "1";
process.env.FREE_DAILY_LIMIT = "1";
import { Readable } from "node:stream";
import assert from "node:assert/strict";
import { kv } from "../src/store.js";

const { default: preflightApi } = await import("../api/preflight.js");
const { default: mcpApi } = await import("../api/mcp.js");

type Out = { status: number; headers: any; body: string };
async function call(h: any, method: string, url: string, body = "", headers: Record<string, string> = {}, ip = "203.0.113.10"): Promise<Out> {
  const req: any = Readable.from(body ? [body] : []); req.method = method; req.url = url; req.headers = headers; req.socket = { remoteAddress: ip };
  return new Promise(resolve => {
    const out: Out = { status: 0, headers: {}, body: "" };
    const res: any = { writeHead(s: number, hd: any = {}) { out.status = s; out.headers = hd; }, end(b = "") { out.body = String(b); resolve(out); } };
    Promise.resolve(h(req, res)).catch(e => { out.status = 500; out.body = String(e); resolve(out); });
  });
}

const logs: string[] = [];
const orig = console.log;
console.log = (...args: unknown[]) => { logs.push(args.map(String).join(" ")); };

function apiLogs() {
  return logs.map(l => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
}
function assertNoSecrets(secret: string) {
  const blob = logs.join("\n");
  assert.equal(blob.includes(secret), false, "raw API key must not appear in logs");
  assert.equal(/authorization/i.test(blob), false, "Authorization header must not appear in logs");
  assert.equal(/Bearer\s+\S+/i.test(blob), false, "Bearer tokens must not appear in logs");
}

const paidKey = "lp_" + "ab".repeat(20);
await kv.set(`key:${paidKey}`, "10");

logs.length = 0;
let r = await call(preflightApi, "GET", "/v1/preflight?url=http://127.0.0.1");
assert.equal(r.status, 200);
assert.equal(JSON.parse(r.body).verdict, "blocked");
let line = apiLogs().at(-1);
assert.equal(line.msg, "api_call");
assert.equal(line.endpoint, "/v1/preflight");
assert.equal(line.tier, "free");
assert.equal(line.status, 200);
assert.equal(line.verdict, "blocked");

r = await call(preflightApi, "GET", "/v1/preflight");
assert.equal(r.status, 400);
line = apiLogs().at(-1);
assert.equal(line.tier, "free");
assert.equal(line.status, 400);
assert.equal(line.verdict, undefined);

r = await call(preflightApi, "GET", "/v1/preflight?url=http://127.0.0.1");
assert.equal(r.status, 429);
line = apiLogs().at(-1);
assert.equal(line.tier, "free");
assert.equal(line.status, 429);
assert.equal(line.verdict, undefined);

const badKey = "lp_" + "cd".repeat(20);
r = await call(preflightApi, "GET", "/v1/preflight?url=http://127.0.0.1", "", { authorization: `Bearer ${badKey}` });
assert.equal(r.status, 401);
line = apiLogs().at(-1);
assert.equal(line.tier, "paid");
assert.equal(line.status, 401);
assertNoSecrets(badKey);

r = await call(preflightApi, "GET", "/v1/preflight?url=http://127.0.0.1", "", { authorization: `Bearer ${paidKey}` });
assert.equal(r.status, 200);
assert.equal(r.headers["x-plan"], "credits");
line = apiLogs().at(-1);
assert.equal(line.tier, "paid");
assert.equal(line.status, 200);
assert.equal(line.verdict, "blocked");
assertNoSecrets(paidKey);

r = await call(mcpApi, "POST", "/mcp", JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "preflight", arguments: { url: "http://127.0.0.1" } } }), {}, "203.0.113.20");
assert.equal(r.status, 200);
line = apiLogs().at(-1);
assert.equal(line.endpoint, "/mcp");
assert.equal(line.tier, "free");
assert.equal(line.status, 200);
assert.equal(line.verdict, "blocked");

r = await call(mcpApi, "POST", "/mcp", JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "preflight", arguments: { url: "http://127.0.0.1" } } }), { authorization: `Bearer ${paidKey}` });
assert.equal(r.status, 200);
assert.equal(JSON.parse(r.body).result.structuredContent.verdict, "blocked");
line = apiLogs().at(-1);
assert.equal(line.endpoint, "/mcp");
assert.equal(line.tier, "paid");
assert.equal(line.verdict, "blocked");
assertNoSecrets(paidKey);

console.log = orig;
console.log("test:api OK");
