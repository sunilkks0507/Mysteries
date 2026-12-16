// Browser smoke test: node cs-ai/tools/smoke.mjs [id ...]
// Serves the repo root, opens /cs-ai/ in headless Chromium, screenshots the board and each topic at all 4 levels.
import http from "node:http";
import { readFile, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const LEVELS = ["explorer", "builder", "scholar", "frontier"];
const MIME = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".png": "image/png", ".svg": "image/svg+xml", ".json": "application/json" };

const server = http.createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (p.endsWith("/")) p += "index.html";
    const f = path.join(root, p);
    if (!f.startsWith(root)) throw 0;
    const body = await readFile(f);
    res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); res.end(body);
  } catch { res.writeHead(404); res.end("not found"); }
});
await new Promise(r => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${server.address().port}/cs-ai/`;

let ids = process.argv.slice(2);
if (!ids.length) ids = (await readdir(path.join(root, "cs-ai/js/topics"))).filter(f => f.endsWith(".js")).map(f => f.slice(0, -3));

const browser = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
const errors = [];
async function page(vp) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1 });
  await ctx.route("**/*", r => (/^https?:\/\/127\.0\.0\.1/.test(r.request().url()) || r.request().url().startsWith("data:") ? r.continue() : r.abort()));
  const pg = await ctx.newPage();
  pg.on("console", m => { if (m.type() === "error" && !/net::ERR_FAILED|Failed to load resource/.test(m.text())) errors.push(`[${pg._tag || "?"}] console: ${m.text()}`); });
  pg.on("pageerror", e => errors.push(`[${pg._tag || "?"}] pageerror: ${e.message}`));
  return pg;
}
const wait = ms => new Promise(r => setTimeout(r, ms));

const pg = await page({ width: 1280, height: 800 });
pg._tag = "world";
await pg.goto(base); await pg.waitForFunction(() => window.__csai?.ready, null, { timeout: 15000 }).catch(() => errors.push("[world] app never became ready"));
await wait(1500);
await pg.screenshot({ path: "/tmp/csai-intro.png" });
await pg.evaluate(() => document.querySelector("#btn-go")?.click()); await wait(1500);
await pg.screenshot({ path: "/tmp/csai-world.png" });
const shots = ["/tmp/csai-intro.png", "/tmp/csai-world.png"];
for (const id of ids) for (const lv of LEVELS) {
  pg._tag = `${id}/${lv}`;
  await pg.evaluate(h => { location.hash = h; }, `${id}/${lv}`); await wait(1300);
  const ok = await pg.evaluate(() => !document.querySelector("#topic")?.hidden);
  if (!ok) errors.push(`[${id}/${lv}] topic view did not open`);
  const f = `/tmp/csai-${id}-${lv}.png`; await pg.screenshot({ path: f }); shots.push(f);
}
// mobile
const m = await page({ width: 390, height: 844 });
m._tag = "mobile";
await m.goto(base); await wait(1500); await m.evaluate(() => document.querySelector("#btn-go")?.click()); await wait(1200);
await m.screenshot({ path: "/tmp/csai-mobile-world.png" }); shots.push("/tmp/csai-mobile-world.png");
if (ids[0]) { await m.evaluate(h => { location.hash = h; }, `${ids[0]}/builder`); await wait(1300); await m.screenshot({ path: `/tmp/csai-mobile-${ids[0]}.png` }); shots.push(`/tmp/csai-mobile-${ids[0]}.png`); }

await browser.close(); server.close();
console.log("Screenshots:\n  " + shots.join("\n  "));
if (errors.length) { console.log(`\n${errors.length} error(s):`); errors.forEach(e => console.log("  " + e)); process.exit(1); }
console.log("\nNo console errors.");
