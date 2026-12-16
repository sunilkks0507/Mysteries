// Renders a topic at every level in headless Chromium, reports console errors, saves screenshots.
// node chemistry/dev/render.mjs <id> [level]      -> /tmp/chem-shots/<id>-<level>.png
// node chemistry/dev/render.mjs --page <url-path> -> screenshot of any page under the repo root
import http from "node:http"; import fs from "node:fs"; import path from "node:path";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url); const { chromium } = require("playwright");
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".png": "image/png", ".svg": "image/svg+xml", ".json": "application/json" };
const srv = http.createServer((q, s) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0]));
  fs.readFile(f.endsWith("/") ? f + "index.html" : f, (e, b) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { "content-type": MIME[path.extname(f)] || "text/html" }); s.end(b); });
}).listen(0);
const port = srv.address().port; fs.mkdirSync("/tmp/chem-shots", { recursive: true });
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const args = process.argv.slice(2); let fails = 0;
async function shot(url, out, wait = 2500) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 760 } });
  const errs = [];
  await page.route("**/*", r => (r.request().url().startsWith(`http://localhost:${port}`) ? r.continue() : r.abort()));
  page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  page.on("pageerror", e => errs.push(String(e)));
  await page.goto(`http://localhost:${port}${url}`); await page.waitForTimeout(wait);
  await page.screenshot({ path: out }); await page.close();
  console.log(`${errs.length ? "✗" : "✓"} ${url} -> ${out}`); errs.forEach(e => console.log("   " + e)); fails += errs.length;
}
if (args[0] === "--page") await shot(args[1], `/tmp/chem-shots/page-${(args[2] || "shot")}.png`, 4000);
else { const id = args[0]; for (const l of args[1] ? [args[1]] : ["explorer", "builder", "scholar", "frontier"]) await shot(`/chemistry/dev/topic.html?t=${id}&l=${l}`, `/tmp/chem-shots/${id}-${l}.png`); }
await browser.close(); srv.close(); process.exit(fails ? 1 : 0);
