// Local end-to-end check of key issuance and delivery. No network, no Stripe account: the webhook
// is signed with a throwaway secret the same way Stripe signs test-mode events.
// Run: npm run test:success
process.env.LOCAL_DEV_MEM_STORE = "1";
process.env.STRIPE_WEBHOOK_SECRET = "whsec_local_test_only";
import crypto from "node:crypto";
import { Readable } from "node:stream";
import assert from "node:assert/strict";

const { default: webhook } = await import("../api/stripe-webhook.js");
const { default: success } = await import("../api/success.js");
const { default: preflightApi } = await import("../api/preflight.js");

type Out = { status: number; headers: any; body: string };
async function call(h: any, method: string, url: string, body = "", headers: Record<string, string> = {}): Promise<Out> {
  const req: any = Readable.from(body ? [body] : []); req.method = method; req.url = url; req.headers = headers; req.socket = { remoteAddress: "127.0.0.1" };
  return new Promise(resolve => {
    const out: Out = { status: 0, headers: {}, body: "" };
    const res: any = { writeHead(s: number, hd: any = {}) { out.status = s; out.headers = hd; }, end(b = "") { out.body = String(b); resolve(out); } };
    Promise.resolve(h(req, res)).catch(e => { out.status = 500; out.body = String(e); resolve(out); });
  });
}

const sid = "cs_test_a1B2c3D4e5F6g7H8";
const evt = JSON.stringify({ type: "checkout.session.completed", data: { object: { id: sid, payment_status: "paid" } } });
const t = Math.floor(Date.now() / 1000);
const sig = `t=${t},v1=${crypto.createHmac("sha256", process.env.STRIPE_WEBHOOK_SECRET!).update(`${t}.${evt}`).digest("hex")}`;

// 1. before the webhook: pending (HTML refreshes, JSON says 202)
let r = await call(success, "GET", `/success?session_id=${sid}`);
assert.match(r.body, /http-equiv="refresh"/); assert.match(r.body, /Waiting for payment confirmation/);
r = await call(success, "GET", `/success?session_id=${sid}&format=json`);
assert.equal(r.status, 202); assert.equal(JSON.parse(r.body).status, "pending");
// 2. the refresh loop stops after the cap
r = await call(success, "GET", `/success?session_id=${sid}&n=20`);
assert.doesNotMatch(r.body, /http-equiv="refresh"/); assert.match(r.body, /not ready yet/);
// 3. bad signature is rejected; good signature issues a key (and a replay does not issue a second)
assert.equal((await call(webhook, "POST", "/stripe/webhook", evt, { "stripe-signature": "t=1,v1=bad" })).status, 400);
assert.equal((await call(webhook, "POST", "/stripe/webhook", evt, { "stripe-signature": sig })).status, 200);
assert.equal((await call(webhook, "POST", "/stripe/webhook", evt, { "stripe-signature": sig })).status, 200);
// 4. success page now shows the key and ready-made snippets
r = await call(success, "GET", `/success?session_id=${sid}`);
const key = r.body.match(/lp_[a-f0-9]{40}/)?.[0]; assert.ok(key, "key shown");
assert.match(r.body, /Authorization: Bearer lp_[a-f0-9]{40}/); assert.match(r.body, /mcpServers/); assert.doesNotMatch(r.body, /http-equiv="refresh"/);
assert.equal(r.headers["cache-control"], "no-store");
const j = JSON.parse((await call(success, "GET", `/success?session_id=${sid}`, "", { accept: "application/json" })).body);
assert.equal(j.status, "ready"); assert.equal(j.api_key, key); assert.equal(j.credits, 25000);
assert.equal(r.body.match(/lp_[a-f0-9]{40}/g)!.every(k => k === key), true, "only one key issued for the session");
// 5. the key authenticates on the API and spends one credit (no outbound fetch: a private address is refused)
r = await call(preflightApi, "GET", "/v1/preflight?url=http://127.0.0.1", "", { authorization: `Bearer ${key}` });
assert.equal(r.status, 200); assert.equal(r.headers["x-plan"], "credits"); assert.equal(r.headers["x-ratelimit-remaining"], "24999");
// 6. invalid session ids
assert.match((await call(success, "GET", "/success?session_id=nope")).body, /invalid session/);
assert.equal((await call(success, "GET", "/success?session_id=nope&format=json")).status, 400);
console.log("test:success OK");
