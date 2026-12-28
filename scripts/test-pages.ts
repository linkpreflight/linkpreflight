import fs from "node:fs";
import assert from "node:assert/strict";

const home = fs.readFileSync("public/index.html", "utf8");
const dead = fs.readFileSync("public/dead-link-checker-api/index.html", "utf8");
const terms = fs.readFileSync("public/terms.html", "utf8");
const buy = fs.readFileSync("public/buy-click.js", "utf8");
const tryLive = fs.readFileSync("public/try-live.js", "utf8");

assert.match(home, /Try a URL live/);
assert.match(home, /id="try-form"/);
assert.match(home, /id="try-url"/);
assert.match(home, /id="try-pick"/);
assert.match(home, /\/v1\/preflight/);
assert.match(home, /src="\/try-live.js"/);
assert.match(tryLive, /\/v1\/preflight\?url=/);
assert.match(tryLive, /429/);
assert.match(tryLive, /Checking/);

for (const html of [home, dead]) {
  assert.match(html, /\/_vercel\/insights\/script.js/);
  assert.match(html, /window\.va = window\.va \|\| function/);
  assert.match(html, /src="\/buy-click.js"/);
  assert.match(html, /buy\.stripe\.com/);
  assert.match(html, /data-location=/);
}
assert.match(terms, /\/_vercel\/insights\/script.js/);
assert.match(buy, /buy_click/);
assert.match(buy, /window\.va\("event"/);
assert.doesNotMatch(buy, /preventDefault/);

assert.match(home, /hello@linkpreflight\.dev/);
assert.match(dead, /hello@linkpreflight\.dev/);

console.log("test:pages OK");
