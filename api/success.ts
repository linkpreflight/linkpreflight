// Success page after Payment Link checkout: /success?session_id=cs_...
// HTML for people; JSON for agents (?format=json or Accept: application/json).
import type { IncomingMessage, ServerResponse } from "node:http";
import { kv } from "../src/store.js";

const esc = (s: string) => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const SESSION_RE = /^cs_(test|live)_[A-Za-z0-9]{10,}$/;
const MAX_AUTO_REFRESH = 20; // about a minute at 3 s each, then stop looping
const ORIGIN = "https://linkpreflight.dev";
const SUPPORT = "Questions or a lost key? Email hello@linkpreflight.dev";

export type Delivery = { state: "invalid" } | { state: "pending" } | { state: "ready"; key: string; credits: string };

export async function lookup(sid: string): Promise<Delivery> {
  if (!SESSION_RE.test(sid)) return { state: "invalid" };
  const key = await kv.get(`sess:${sid}`);
  if (!key) return { state: "pending" };
  return { state: "ready", key, credits: (await kv.get(`key:${key}`)) || "0" };
}

/** Ready-to-run snippets with the key already filled in. */
export function snippets(key: string) {
  return {
    curl: `curl -H "Authorization: Bearer ${key}" "${ORIGIN}/v1/preflight?url=example.com"`,
    mcp: JSON.stringify({ mcpServers: { linkpreflight: { url: `${ORIGIN}/mcp`, headers: { Authorization: `Bearer ${key}` } } } }, null, 2),
  };
}

export function renderBody(d: Delivery, sid: string, n: number): { body: string; refresh?: string } {
  if (d.state === "invalid") return { body: "<p>Missing or invalid session.</p>" };
  if (d.state === "pending") {
    if (n >= MAX_AUTO_REFRESH) return { body: "<p>Your key is not ready yet. Payment confirmation can take a minute. Reload this page to check again; this link stays tied to your checkout session.</p>" };
    return { body: "<p>Waiting for payment confirmation. If you just paid, your key appears here in a few seconds. This page refreshes on its own.</p>", refresh: `3;url=/success?session_id=${sid}&n=${n + 1}` };
  }
  const s = snippets(d.key);
  return { body: `<p>Thanks! Your API key (${esc(d.credits)} credits):</p><pre>${esc(d.key)}</pre><p>Save it now; this page is the only place it is shown, and it stays tied to your checkout session link.</p><h2>Make your first call</h2><pre>${esc(s.curl)}</pre><h2>Use it from an MCP client</h2><pre>${esc(s.mcp)}</pre><p>The key is sent as <code>Authorization: Bearer &lt;key&gt;</code> to <code>/v1/preflight</code> or <code>/mcp</code>.</p>` };
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const u = new URL(req.url || "/", "http://x");
  const sid = u.searchParams.get("session_id") || "";
  const n = Math.max(0, Math.min(1000, Number(u.searchParams.get("n")) || 0));
  const d = await lookup(sid);
  const baseHeaders = { "cache-control": "no-store", "referrer-policy": "no-referrer", "x-robots-tag": "noindex" };
  if (u.searchParams.get("format") === "json" || String(req.headers.accept || "").startsWith("application/json")) {
    const out = d.state === "ready" ? { status: "ready", api_key: d.key, credits: Number(d.credits), ...snippets(d.key), support: SUPPORT }
      : d.state === "pending" ? { status: "pending", retry_after_seconds: 3, support: SUPPORT } : { status: "invalid_session", support: SUPPORT };
    res.writeHead(d.state === "ready" ? 200 : d.state === "pending" ? 202 : 400, { ...baseHeaders, "content-type": "application/json" });
    return res.end(JSON.stringify(out, null, 2));
  }
  const { body, refresh } = renderBody(d, sid, n);
  res.writeHead(200, { ...baseHeaders, "content-type": "text/html; charset=utf-8" });
  res.end(`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>LinkPreflight: your key</title>${refresh ? `<meta http-equiv="refresh" content="${refresh}">` : ""}<style>body{font:16px system-ui;max-width:640px;margin:40px auto;padding:0 20px}pre{background:#f3f3f3;padding:12px;border-radius:6px;overflow:auto}</style></head><body><h1>LinkPreflight</h1>${body}<p>Questions or a lost key? Email <a href="mailto:hello@linkpreflight.dev">hello@linkpreflight.dev</a></p><p><a href="/">Home</a></p></body></html>`);
}
