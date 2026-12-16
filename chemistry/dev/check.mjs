// Validates topic data shape: node chemistry/dev/check.mjs <id> [<id>...]   (no args = all files)
import { register } from "node:module";
import fs from "node:fs"; import path from "node:path"; import { pathToFileURL } from "node:url";
register("./hooks.mjs", import.meta.url);
globalThis.matchMedia = () => ({ matches: false });
const dir = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../js/topics");
const ids = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(dir).filter(f => f.endsWith(".js")).map(f => f.slice(0, -3));
const LV = ["explorer", "builder", "scholar", "frontier"]; let bad = 0;
for (const id of ids) {
  const errs = [];
  try {
    const t = (await import(pathToFileURL(path.join(dir, id + ".js")).href)).default;
    const need = (c, m) => { if (!c) errs.push(m); };
    need(t && t.id === id, "id must equal file name");
    for (const k of ["num", "title", "icon", "hook", "analogy"]) need(t[k], "missing " + k);
    need(typeof t.model === "function", "model must be a function");
    need(Array.isArray(t.sources) && t.sources.length >= 3 && t.sources.every(s => /^https:\/\//.test(s[1])), "sources: need >=3 [title, https url]");
    for (const l of LV) {
      const L = t.levels?.[l]; if (!L) { errs.push("missing level " + l); continue; }
      need(L.title, l + ".title"); need(Array.isArray(L.body) && L.body.length >= 2, l + ".body needs >=2 paragraphs");
      need(Array.isArray(L.key) && L.key.length >= 2 && L.key.every(k => k.length === 2), l + ".key needs [[term, meaning]]");
      need(L.try, l + ".try");
      need(Array.isArray(L.quiz) && L.quiz.length === 3, l + ".quiz needs exactly 3");
      (L.quiz || []).forEach((q, i) => need(q.q && Array.isArray(q.a) && q.a.length >= 3 && Number.isInteger(q.c) && q.c >= 0 && q.c < q.a.length && q.why, `${l}.quiz[${i}] bad shape`));
      const txt = JSON.stringify(L); if (txt.includes("—")) errs.push(l + " contains an em dash");
    }
    const words = LV.map(l => (t.levels?.[l]?.body || []).join(" ").split(/\s+/).length);
    console.log(`${errs.length ? "✗" : "✓"} ${id}  words/level: ${words.join(", ")}`);
  } catch (e) { errs.push("import failed: " + e.message); console.log("✗ " + id); }
  errs.forEach(e => console.log("   - " + e)); bad += errs.length;
}
process.exit(bad ? 1 : 0);
