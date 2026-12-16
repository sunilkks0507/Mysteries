// Structural check of a topic module: node cs-ai/tools/check-topic.mjs <id>
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
const id = process.argv[2]; if (!id) { console.error("usage: check-topic.mjs <id>"); process.exit(2); }
const dir = path.dirname(fileURLToPath(import.meta.url));
let src = readFileSync(path.join(dir, "../js/topics", id + ".js"), "utf8");
const stub = "export const C=new Proxy({},{get:()=>'#fff'});export const stage2d=()=>()=>{};export const stage3d=()=>()=>{};export const text=()=>{};export const arrow=()=>{};export const rnd=Math.random;export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));export const fmt=String;export const reduced=false;";
src = src.replace(/from\s+["']\.\.\/kit\.js["']/g, `from "data:text/javascript,${encodeURIComponent(stub)}"`).replace(/^import\s+\*\s+as\s+THREE\s+from\s+["']three["'];?/m, "const THREE={};");
const T = (await import("data:text/javascript," + encodeURIComponent(src))).default;
const errs = [], warn = [];
const need = (c, m) => c || errs.push(m);
need(T && typeof T === "object", "no default export");
need(T.id === id, `id "${T.id}" != filename "${id}"`);
for (const k of ["title", "icon", "color", "hook"]) need(typeof T[k] === "string" && T[k], `missing ${k}`);
need(typeof T.model === "function", "model() missing");
const dash = /[—]/;
const scan = (s, where) => { if (typeof s !== "string" || !s.trim()) errs.push(`empty text at ${where}`); else { if (dash.test(s)) warn.push(`em dash at ${where}`); if (/<[a-z]/i.test(s)) warn.push(`HTML-looking text at ${where}`); } };
for (const L of ["explorer", "builder", "scholar", "frontier"]) {
  const v = T.levels?.[L]; if (!v) { errs.push(`level ${L} missing`); continue; }
  scan(v.headline, `${L}.headline`); scan(v.analogy, `${L}.analogy`); scan(v.tryIt, `${L}.tryIt`);
  need(Array.isArray(v.story) && v.story.length >= 3, `${L}.story needs 3+ paragraphs`); (v.story || []).forEach((p, i) => scan(p, `${L}.story[${i}]`));
  need(Array.isArray(v.ideas) && v.ideas.length >= 3, `${L}.ideas needs 3+`); (v.ideas || []).forEach((p, i) => scan(p, `${L}.ideas[${i}]`));
  need(Array.isArray(v.quiz) && v.quiz.length === 3, `${L}.quiz needs exactly 3`);
  (v.quiz || []).forEach((q, i) => { scan(q.q, `${L}.quiz[${i}].q`); scan(q.why, `${L}.quiz[${i}].why`); need(Array.isArray(q.options) && q.options.length >= 2, `${L}.quiz[${i}] options`); need(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < (q.options || []).length, `${L}.quiz[${i}] answer out of range`); });
}
need(Array.isArray(T.sources) && T.sources.length >= 4, "need 4+ sources");
(T.sources || []).forEach((s, i) => need(Array.isArray(s) && /^https:\/\//.test(s[1] || ""), `source ${i} bad`));
const kb = Buffer.byteLength(readFileSync(path.join(dir, "../js/topics", id + ".js"))) / 1024;
if (kb > 60) warn.push(`file is ${kb.toFixed(0)} KB`);
warn.forEach(w => console.log("WARN", w)); errs.forEach(e => console.log("ERROR", e));
console.log(errs.length ? `FAIL ${id}: ${errs.length} errors` : `OK ${id} (${kb.toFixed(1)} KB, ${warn.length} warnings)`);
process.exit(errs.length ? 1 : 0);
