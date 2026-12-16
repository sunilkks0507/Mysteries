// Physics World: wires the solar system, the star map, the level switch and the topic pages.
import { META, RINGS, LEVELS, loadTopics } from "./topics/index.js";
import { createSystem } from "./system.js";

// Show quiz options in a stable shuffled order (seeded by the question), keeping "all/none of the above" last.
function order(q) {
  let h = 2166136261; for (const c of q.q) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const rand = () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296;
  const idx = q.options.map((_, j) => j), fixed = idx.filter(j => /\b(above|both|neither)\b/i.test(q.options[j])), free = idx.filter(j => !fixed.includes(j));
  for (let i = free.length - 1; i > 0; i--) { const k = Math.floor(rand() * (i + 1)); [free[i], free[k]] = [free[k], free[i]]; }
  return [...free, ...fixed];
}

const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const ringOf = n => RINGS.find(r => n >= r.from && n <= r.to);
const LKEY = "physics-world-level";

// ── level state
let level = (() => { const v = +localStorage.getItem(LKEY); return Number.isInteger(v) && v >= 0 && v < 4 ? v : 0; })();
const lvlButtons = (cls = "") => LEVELS.map((L, i) =>
  `<button role="radio" data-lv="${i}" style="--c:${L.color}" class="${cls}"><b>${esc(L.name)}</b> <small>${esc(L.age)}</small></button>`).join("");
$("#dock-lvl").innerHTML = lvlButtons();
$("#intro-lvl").innerHTML = LEVELS.map((L, i) =>
  `<button role="radio" data-lv="${i}" style="--c:${L.color}"><b>${esc(L.name)} · ${esc(L.age)}</b><span>${esc(L.blurb)}</span></button>`).join("");
function setLevel(i, { rerender = true } = {}) {
  level = i; localStorage.setItem(LKEY, i); document.body.dataset.level = i;
  document.querySelectorAll("[data-lv]").forEach(b => b.setAttribute("aria-checked", +b.dataset.lv === i));
  sys?.setLevel(i);
  if (rerender && current) openTopic(current.id, { keepFlight: true });
}
document.addEventListener("click", e => { const b = e.target.closest("[data-lv]"); if (b) setLevel(+b.dataset.lv); });

// ── the solar system
const labels = $("#labels"), tip = $("#tip");
let sys = null, topics = new Map(), ORDER = [], current = null;
try {
  sys = createSystem($("#space"), META, {
    onPick: m => openTopic(m.id),
    onHover: (m, e) => showTip(m, e),
    onSun: () => openLog(),
  });
} catch (err) {
  console.error(err);
  $("#intro .how").textContent = "Your browser couldn't start the 3D solar system (WebGL is off or unsupported). The star map still has every topic and model.";
}
setLevel(level, { rerender: false });

const labEls = new Map();
META.forEach(m => {
  const d = document.createElement("div"); d.className = "lab";
  d.innerHTML = `<i style="background:${m.color}">${m.n}</i>${esc(m.short)}`;
  d.addEventListener("click", () => openTopic(m.id));
  d.addEventListener("pointerenter", e => showTip(m, e)); d.addEventListener("pointerleave", () => showTip(null));
  labels.append(d); labEls.set(m, d);
});
const sunLab = document.createElement("div"); sunLab.className = "lab sun"; sunLab.textContent = "Physics"; sunLab.title = "Open the star map";
sunLab.addEventListener("click", () => openLog()); labels.append(sunLab);

function showTip(m, e) {
  labEls.forEach((el, k) => el.classList.toggle("hot", k === m)); sys?.setHighlight(m);
  if (!m || !e) { tip.style.opacity = 0; return; }
  const T = topics.get(m.id), r = ringOf(m.n);
  tip.innerHTML = `<small style="color:${m.color}">Planet ${m.n} · ${esc(r?.name)}</small><b>${esc(m.title)}</b>${T ? esc(T.hook) : "This planet is still being built."}`;
  const x = Math.min(innerWidth - 340, e.clientX + 16), y = Math.min(innerHeight - tip.offsetHeight - 10, e.clientY + 16);
  tip.style.left = Math.max(8, x) + "px"; tip.style.top = Math.max(8, y) + "px"; tip.style.opacity = 1;
}

sys?.onFrame(() => {
  const W = innerWidth, H = innerHeight, placed = [];
  const fits = (x, y, w, h) => { if (placed.some(r => x < r[0] + r[2] && x + w > r[0] && y < r[1] + r[3] && y + h > r[1])) return false; placed.push([x, y, w, h]); return true; };
  const s = sys.sunAnchor(), sw = (sunLab._w ||= sunLab.offsetWidth || 70);
  const sv = s.front && fits(s.x * W - sw / 2, s.y * H - 26, sw, 26);
  sunLab.style.opacity = sv ? 1 : 0; sunLab.style.left = s.x * W + "px"; sunLab.style.top = s.y * H + "px";
  [...labEls].map(([m, el]) => ({ m, el, p: sys.project(m) })).sort((a, b) => a.p.z - b.p.z).forEach(({ m, el, p }) => {
    const x = p.x * W, y = p.y * H, w = (el._w ||= el.offsetWidth || 90), h = 24;
    const vis = p.front && (el.classList.contains("hot") || fits(x - w / 2, y - h, w, h));
    el.style.opacity = vis ? (topics.has(m.id) ? 1 : 0.45) : 0; el.style.pointerEvents = vis ? "auto" : "none";
    el.style.left = x + "px"; el.style.top = y + "px";
  });
});
$("#space").addEventListener("pointerleave", () => showTip(null));

// ── intro
const intro = $("#intro");
const closeIntro = () => { intro.classList.add("gone"); setTimeout(() => (intro.hidden = true), 600); };
$("#btn-go").addEventListener("click", closeIntro);
$("#btn-log2").addEventListener("click", () => { closeIntro(); openLog(); });

// ── star map
function renderLog() {
  $("#loglist").innerHTML = RINGS.map(r => `<h3>${esc(r.name)}</h3>` + META.filter(m => m.n >= r.from && m.n <= r.to).map(m => {
    const T = topics.get(m.id);
    return `<button class="entry${T ? "" : " missing"}" data-id="${m.id}"${T ? "" : " disabled"}><i class="dot" style="background:${m.color}">${m.n}</i><div><strong>${esc(m.title)}</strong><span>${T ? esc(T.hook) : "Still being built"}</span></div></button>`;
  }).join("")).join("");
}
renderLog();
$("#loglist").addEventListener("click", e => { const b = e.target.closest(".entry"); if (b && !b.disabled) openTopic(b.dataset.id); });
function openLog() { if (!intro.hidden) closeIntro(); $("#log").hidden = false; $("#log-x").focus(); }
$("#btn-log").addEventListener("click", () => ($("#log").hidden ? openLog() : ($("#log").hidden = true)));
$("#log-x").addEventListener("click", () => ($("#log").hidden = true));
$("#btn-rand").addEventListener("click", () => { if (ORDER.length) openTopic(ORDER[(Math.random() * ORDER.length) | 0].id); });

// ── topic pages
let cleanup = null;
function render(T) {
  const L = T.levels?.[LEVELS[level].key] || {}, LV = LEVELS[level], r = ringOf(T.n);
  const key = L.key || {};
  return `
    <div class="lvlbar"><div class="seg" role="radiogroup" aria-label="Depth level">${lvlButtons()}</div></div>
    <div class="tagline"><span class="lv">${esc(LV.name)} · ${esc(LV.age)}</span><span class="pill" style="background:${T.color}">Planet ${T.n}</span><span>${esc(r?.name)}</span></div>
    <h2 id="topic-h">${esc(T.title)}</h2>
    <p class="big">${esc(L.big)}</p>
    <p class="analogy"><b>Picture it like this</b>${esc(L.analogy)}</p>
    <h3>The story</h3>${(L.story || []).map(p => `<p>${esc(p)}</p>`).join("")}
    <div class="key" style="--c:${T.color}"><small>The key idea</small><div class="lbl">${esc(key.label)}</div>
      <div class="f${level === 0 ? " words" : ""}">${esc(key.formula)}</div><p>${esc(key.note)}</p></div>
    <div class="try"><b>Try it in the model</b><p>${esc(L.tryIt)}</p></div>
    <h3>Quick quiz</h3>
    <div class="quiz">${(L.quiz || []).map((q, i) => `<div class="q" data-q="${i}"><p>${i + 1}. ${esc(q.q)}</p><div class="opts">${order(q).map(j => `<button data-o="${j}">${esc(q.options[j])}</button>`).join("")}</div></div>`).join("")}
      <p class="score" aria-live="polite"></p></div>
    ${T.edge?.length ? `<h3>Still unsolved</h3><p>These open mysteries live on the Edge of the Known island:</p><div class="edge">${T.edge.map(id => `<a href="../index.html#${esc(id)}">${esc(id.replace(/-/g, " "))}</a>`).join("")}</div>` : ""}
    <h3>Sources and further reading</h3><ol>${(T.sources || []).map(([t, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join("")}</ol>
    <p class="foot">Planet ${T.n} of 15 · Switch levels at the top to go simpler or deeper.</p>`;
}
$("#file").addEventListener("click", e => {
  const b = e.target.closest(".opts button"); if (!b || b.disabled || !current) return;
  const qEl = b.closest(".q"), q = current.levels[LEVELS[level].key].quiz[+qEl.dataset.q], pick = +b.dataset.o;
  qEl.querySelectorAll("button").forEach(x => { const j = +x.dataset.o; x.disabled = true; if (j === q.answer) x.classList.add("right"); else if (j === pick) x.classList.add("wrong"); });
  qEl.dataset.ok = pick === q.answer ? 1 : 0;
  const why = document.createElement("p"); why.className = "why"; why.textContent = (pick === q.answer ? "Yes! " : "Not quite. ") + q.why; qEl.append(why);
  const all = [...document.querySelectorAll("#file .q")], done = all.filter(x => x.dataset.ok != null);
  if (done.length === all.length) {
    const ok = done.filter(x => x.dataset.ok === "1").length;
    $("#file .score").textContent = `You got ${ok} of ${all.length}. ${ok === all.length ? "Perfect! Try the next level up?" : "Read the story again, then switch levels and try more."}`;
  }
});

function openTopic(id, { keepFlight = false } = {}) {
  const T = topics.get(id); if (!T) return;
  if (!intro.hidden) intro.hidden = true;
  $("#log").hidden = true; showTip(null);
  try { cleanup?.(); } catch (err) { console.error(err); }
  cleanup = null;
  const viz = $("#viz"); viz.innerHTML = "";
  const file = $("#file"); file.innerHTML = render(T); file.scrollTop = 0;
  document.querySelectorAll("[data-lv]").forEach(b => b.setAttribute("aria-checked", +b.dataset.lv === level));
  $("#topic").hidden = false;
  if (!keepFlight || current?.id !== id) { sys?.flyTo(T); }
  current = T; sys?.setPaused(true);
  try { cleanup = T.model?.(viz, level) ?? null; }
  catch (err) { console.error(err); viz.innerHTML = `<p class="vizmsg">This model couldn't start in your browser.</p>`; }
  const h = `${id}/${LEVELS[level].key}`;
  if (location.hash.slice(1) !== h) history.replaceState(null, "", "#" + h);
  file.focus({ preventScroll: true });
}
function closeTopic() {
  try { cleanup?.(); } catch (err) { console.error(err); }
  cleanup = null; $("#viz").innerHTML = ""; $("#topic").hidden = true; current = null;
  sys?.setPaused(false); sys?.home(); history.replaceState(null, "", location.pathname + location.search);
}
const step = d => { const i = ORDER.indexOf(current); openTopic(ORDER[(i + d + ORDER.length) % ORDER.length].id); };
$("#t-x").addEventListener("click", closeTopic);
$("#t-prev").addEventListener("click", () => step(-1));
$("#t-next").addEventListener("click", () => step(1));
addEventListener("keydown", e => {
  if (e.target.matches?.("input, textarea, select")) return;
  if (e.key === "Escape") { if (current) closeTopic(); else $("#log").hidden = true; }
  if (current && e.key === "ArrowRight") step(1);
  if (current && e.key === "ArrowLeft") step(-1);
});
function fromHash() {
  const [id, lv] = decodeURIComponent(location.hash.slice(1)).split("/");
  const li = LEVELS.findIndex(L => L.key === lv);
  if (li >= 0 && li !== level) setLevel(li, { rerender: false });
  if (id && topics.has(id) && current?.id !== id) openTopic(id);
  else if (id && topics.has(id) && li >= 0) openTopic(id, { keepFlight: true });
}
addEventListener("hashchange", fromHash);

// ── load topics, then honour deep links
topics = await loadTopics();
ORDER = META.filter(m => topics.has(m.id)).map(m => topics.get(m.id));
sys?.setAvailable(new Set(topics.keys()));
renderLog();
fromHash();
