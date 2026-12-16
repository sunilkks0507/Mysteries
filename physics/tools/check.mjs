// Validate topic files and smoke-test their models in headless Chromium.
// Usage (from repo root):  node physics/tools/check.mjs [topicId ...] [--shots]
// Screenshots (with --shots) go to /tmp/physics-shots/<id>-L<level>.png
import { createRequire } from "module"; import { spawn } from "child_process"; import fs from "fs"; import path from "path";
const require = createRequire(import.meta.url); const { chromium } = require("playwright");
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const args = process.argv.slice(2), shots = args.includes("--shots");
let ids = args.filter(a => !a.startsWith("--"));
if (!ids.length) ids = fs.readdirSync(path.join(root, "physics/js/topics")).filter(f => f.endsWith(".js") && f !== "index.js").map(f => f.slice(0, -3));
const port = 8700 + Math.floor(Math.random() * 200);
const srv = spawn("python3", ["-m", "http.server", String(port), "--bind", "127.0.0.1"], { cwd: root, stdio: "ignore" });
await new Promise(r => setTimeout(r, 700));
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
let bad = 0; if (shots) fs.mkdirSync("/tmp/physics-shots", { recursive: true });
for (const id of ids) {
  const page = await browser.newPage({ viewport: { width: 920, height: 640 } });
  const cons = []; page.on("console", m => { if (m.type() === "error") cons.push(m.text()); });
  await page.route(u => !u.hostname.match(/^(127\.0\.0\.1|localhost)$/), r => r.abort());
  const levels = shots ? [0, 1, 2, 3] : [null];
  let res;
  for (const lv of levels) {
    await page.goto(`http://127.0.0.1:${port}/physics/tools/check.html?topic=${id}${lv == null ? "" : "&level=" + lv}`);
    await page.waitForFunction(() => window.__result?.done, null, { timeout: 30000 }).catch(() => {});
    res = await page.evaluate(() => window.__result);
    if (shots) await page.screenshot({ path: `/tmp/physics-shots/${id}-L${lv}.png` });
    if (res?.errors?.length) break;
  }
  const errs = [...(res?.errors || ["timed out"]), ...cons.filter(c => !/fonts\.g|ERR_FAILED|net::/.test(c))];
  if (errs.length) bad++;
  console.log(`${errs.length ? "FAIL" : "ok  "} ${id}  words/level=${res?.words?.join(",")}${errs.length ? "\n   - " + [...new Set(errs)].join("\n   - ") : ""}`);
  await page.close();
}
await browser.close(); srv.kill(); process.exit(bad ? 1 : 0);
