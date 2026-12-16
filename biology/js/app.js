// The Living Scale: page logic (intro, zoom ruler, dock, field guide, topic panels, quizzes, labels).
import { TOPICS, STATIONS } from "./topics/index.js";
import { createWorld } from "./world.js";

const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const LEVELS = [
  { id: "explorer", name: "Explorer", age: "10+", desc: "Curious and starting out. Plain words, big wonders." },
  { id: "builder", name: "Builder", age: "14+", desc: "High school. Real terms, how the machinery works." },
  { id: "scholar", name: "Scholar", age: "undergrad", desc: "University. Mechanisms, numbers, classic experiments." },
  { id: "frontier", name: "Frontier", age: "PhD", desc: "Research. Recent results and the open questions." },
];
const LV = id => LEVELS.find(l => l.id === id) || LEVELS[0];
const stationOf = t => STATIONS.findIndex(s => s.id === t.station);
const ST = t => STATIONS[stationOf(t)] || { name: "", scale: "", color: "#ccc" };

// ── storage (never let a locked-down browser break the page)
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
};
let level = LV(store.get("livingscale.level", "explorer")).id;
const quiz = store.get("livingscale.quiz", {});   // { topicId: { level: { qIndex: chosenIndex } } }
const quizScore = t => {
  let ok = 0, n = 0;
  LEVELS.forEach(l => (t.levels?.[l.id]?.quiz || []).forEach((q, i) => { n++; if (quiz[t.id]?.[l.id]?.[i] === q.answer) ok++; }));
  return [ok, n];
};

// ── the world
let world = null;
const labels = $("#labels"), tip = $("#tip"), labEls = new Map();
const hasGL = (() => { try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { return false; } })();
try {
  if (!hasGL) throw new Error("WebGL is not available");
  world = createWorld($("#world"), {
    topics: TOPICS, stations: STATIONS,
    onPick: t => openTopic(t.id),
    onHover: (t, e) => showTip(t, e),
    onArrive: i => arrive(i),
  });
} catch (err) {
  console.warn("WebGL world unavailable:", err);
  document.body.classList.add("noworld");
  $("#intro .how").textContent = "Your browser couldn't start the 3D journey (WebGL is off or unsupported). The field guide still has every topic, model and quiz.";
}

TOPICS.forEach(t => {
  const d = document.createElement("div"); d.className = "lab"; d.textContent = t.title; d.style.setProperty("--c", ST(t).color);
  d.addEventListener("click", () => openTopic(t.id));
  d.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") showTip(t, e); }); d.addEventListener("pointerleave", () => showTip(null));
  labels.append(d); labEls.set(t, d);
});

function showTip(t, e) {
  labEls.forEach((el, k) => el.classList.toggle("hot", k === t));
  if (!t || !e) { tip.style.opacity = 0; return; }
  tip.innerHTML = `<small>${esc(ST(t).name)} · ${esc(ST(t).scale)}</small><b>${esc(t.title)}</b>${esc(t.hook)}`;
  const x = Math.min(innerWidth - 340, e.clientX + 16), y = Math.min(innerHeight - tip.offsetHeight - 10, e.clientY + 16);
  tip.style.left = x + "px"; tip.style.top = y + "px"; tip.style.opacity = 1;
}
$("#world").addEventListener("pointerleave", () => showTip(null));

// labels follow their orbs, hiding where they would overlap a nearer one
world?.onFrame(() => {
  const W = innerWidth, H = innerHeight, placed = [];
  const fits = (x, y, w, h) => { if (placed.some(r => x < r[0] + r[2] && x + w > r[0] && y < r[1] + r[3] && y + h > r[1])) return false; placed.push([x, y, w, h]); return true; };
  [...labEls].map(([t, el]) => ({ t, el, p: world.project(t) })).sort((a, b) => a.p.z - b.p.z).forEach(({ el, p }) => {
    const w = (el._w ||= el.offsetWidth || 120), h = 26, pad = W <= 860 ? 58 : 8;
    const x = Math.max(pad + w / 2, Math.min(W - 8 - w / 2, p.x * W)), y = p.y * H;
    const vis = p.front && p.near && !p.behind && (el.classList.contains("hot") || fits(x - w / 2, y - h, w, h));
    el.style.opacity = vis ? 1 : 0; el.style.pointerEvents = vis ? "auto" : "none";
    if (vis) el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
  });
  const n = STATIONS.length - 1; mark.style.top = (world.depth() / n) * 100 + "%";
});

// ── zoom ruler
const mark = $("#ruler-mark");
$("#stops").innerHTML = STATIONS.map((s, i) =>
  `<li><button data-i="${i}" style="--c:${s.color}" aria-label="Fly to ${esc(s.name)}, ${esc(s.scale)}"><b>${esc(s.scale)}</b><span>${esc(s.name)}</span></button></li>`).join("");
$("#stops").addEventListener("click", e => { const b = e.target.closest("button"); if (b) go(+b.dataset.i); });
function go(i) { if (!world) return; i = Math.max(0, Math.min(STATIONS.length - 1, i)); world.goTo(i); markStation(i); }
function markStation(i) {
  document.querySelectorAll("#stops button").forEach((b, j) => b.toggleAttribute("aria-current", i === j));
  $("#btn-up").disabled = i <= 0; $("#btn-down").disabled = i >= STATIONS.length - 1;
}
let arriveT = 0;
function arrive(i) {
  const s = STATIONS[i], card = $("#arrive"); markStation(i);
  const n = TOPICS.filter(t => t.station === s.id).length;
  card.querySelector("small").textContent = `Station ${i + 1} of ${STATIONS.length} · ${s.scale}`;
  card.querySelector("b").textContent = s.name;
  card.querySelector("span").textContent = `${s.blurb} ${n} topic${n === 1 ? "" : "s"} to open here.`;
  card.style.setProperty("--c", s.color); card.classList.add("on");
  clearTimeout(arriveT); arriveT = setTimeout(() => card.classList.remove("on"), 5200);
}
markStation(0);

// ── dock
$("#lvl").innerHTML = LEVELS.map(l => `<button role="radio" data-l="${l.id}">${l.name}<b> ${esc(l.age)}</b></button>`).join("");
function setLevel(id) {
  level = LV(id).id; store.set("livingscale.level", level);
  document.querySelectorAll("#lvl button").forEach(b => b.setAttribute("aria-checked", b.dataset.l === level));
}
$("#lvl").addEventListener("click", e => { const b = e.target.closest("button"); if (b) setLevel(b.dataset.l); });
setLevel(level);
$("#btn-up").addEventListener("click", () => go((world?.station() ?? 0) - 1));
$("#btn-down").addEventListener("click", () => go((world?.station() ?? 0) + 1));
$("#btn-rand").addEventListener("click", () => openTopic(TOPICS[(Math.random() * TOPICS.length) | 0].id));

// ── intro
const intro = $("#intro");
$("#intro-levels").innerHTML = LEVELS.map(l =>
  `<button data-l="${l.id}"><strong>${l.name} <em>${esc(l.age)}</em></strong><span>${esc(l.desc)}</span></button>`).join("");
const closeIntro = () => { if (intro.hidden) return; intro.classList.add("gone"); setTimeout(() => (intro.hidden = true), 600); };
$("#intro-levels").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  setLevel(b.dataset.l); closeIntro(); world?.begin();
});
$("#btn-guide2").addEventListener("click", () => { closeIntro(); openGuide(); });
intro.querySelector(`[data-l="${level}"]`)?.focus({ preventScroll: true });

// ── field guide
function renderGuide() {
  $("#guidelist").innerHTML = STATIONS.map(s => {
    const list = TOPICS.filter(t => t.station === s.id); if (!list.length) return "";
    return `<h3 style="--c:${s.color}"><i></i>${esc(s.name)} <span>${esc(s.scale)}</span></h3>` + list.map(t => {
      const [ok, n] = quizScore(t);
      return `<button class="entry" data-id="${esc(t.id)}"><strong>${esc(t.title)}</strong><span>${esc(t.hook)}</span><em class="${ok ? "some" : ""}${ok === n && n ? " all" : ""}">${ok}/${n} ✓</em></button>`;
    }).join("");
  }).join("");
}
function openGuide() { renderGuide(); $("#guide").hidden = false; $("#guide-x").focus(); }
const closeGuide = () => ($("#guide").hidden = true);
$("#btn-guide").addEventListener("click", () => ($("#guide").hidden ? openGuide() : closeGuide()));
$("#guide-x").addEventListener("click", closeGuide);
$("#guidelist").addEventListener("click", e => { const b = e.target.closest(".entry"); if (b) openTopic(b.dataset.id); });

// ── topic panel
const panel = $("#topic"), read = $("#read"), viz = $("#viz");
let current = null, tabLevel = level, cleanup = null, opener = null;

function renderHead(t) {
  const s = ST(t);
  return `<div class="tagline"><span class="pill" style="background:${s.color}">${esc(s.name)}</span><span>${esc(s.scale)}</span></div>
    <h2 id="topic-h">${esc(t.title)}</h2><p class="hook">${esc(t.hook)}</p>
    <div class="tabs seg" role="radiogroup" aria-label="Reading level">${LEVELS.map(l =>
      `<button role="radio" data-l="${l.id}">${l.name}<b> ${esc(l.age)}</b></button>`).join("")}</div>
    <div id="lvlbody"></div>`;
}
function renderLevel(t, lid) {
  const L = t.levels?.[lid] || {}, li = LEVELS.findIndex(l => l.id === lid), done = quiz[t.id]?.[lid] || {};
  const words = (L.words || []).map(([w, m]) => `<div><dt>${esc(w)}</dt><dd>${esc(m)}</dd></div>`).join("");
  const qs = (L.quiz || []).map((q, qi) => {
    const pick = done[qi], answered = pick != null;
    return `<div class="q${answered ? " done" : ""}" data-q="${qi}"><p><b>${qi + 1}.</b> ${esc(q.q)}</p><div class="opts">${(q.options || []).map((o, oi) =>
      `<button data-o="${oi}" class="${answered && oi === q.answer ? "right" : answered && oi === pick ? "wrong" : ""}"${answered ? " disabled" : ""}>${esc(o)}</button>`).join("")}</div>
      <p class="why" ${answered ? "" : "hidden"}>${answered ? (pick === q.answer ? "<b>Yes!</b> " : "<b>Not quite.</b> ") + esc(q.why) : ""}</p></div>`;
  }).join("");
  const nextL = LEVELS[li + 1];
  return `<div class="big"><b>Big idea</b>${esc(L.big)}</div>
    <div class="analogy"><b>Picture it like this</b>${esc(t.analogy)}</div>
    ${(L.body || []).map(p => `<p>${esc(p)}</p>`).join("")}
    ${words ? `<h3>Key words</h3><dl class="words">${words}</dl>` : ""}
    ${L.open?.length ? `<h3>Open questions</h3><ul class="open">${L.open.map(o => `<li>${esc(o)}</li>`).join("")}</ul>` : ""}
    ${t.model ? `<h3>Try the model</h3><div class="try"><b>${esc(t.model.title)}</b><p>${esc(t.model.try)}</p></div>` : ""}
    ${qs ? `<h3>Quick quiz</h3>${qs}` : ""}
    ${t.sources?.length ? `<h3>Go deeper</h3><ol class="src">${t.sources.map(([s, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(s)}</a></li>`).join("")}</ol>` : ""}
    <div class="nextrow">${nextL ? `<button class="primary" data-next="${nextL.id}">Next level ↓ ${nextL.name}</button>` : `<button class="primary" data-step="1">Next topic →</button>`}</div>`;
}
function showLevel(lid, { scroll = false } = {}) {
  tabLevel = LV(lid).id;
  read.querySelectorAll(".tabs button").forEach(b => b.setAttribute("aria-checked", b.dataset.l === tabLevel));
  $("#lvlbody").innerHTML = renderLevel(current, tabLevel);
  if (scroll) { const tabs = read.querySelector(".tabs"); read.scrollTop = Math.min(read.scrollTop, tabs.offsetTop - 8); }
  const h = `#${current.id}${tabLevel === level ? "" : "/" + tabLevel}`;
  if (location.hash !== h) history.replaceState(null, "", h);
}
read.addEventListener("click", e => {
  const tab = e.target.closest(".tabs button"); if (tab) return showLevel(tab.dataset.l, { scroll: true });
  const nx = e.target.closest("[data-next]"); if (nx) return showLevel(nx.dataset.next, { scroll: true });
  const st = e.target.closest("[data-step]"); if (st) return step(+st.dataset.step);
  const ob = e.target.closest(".opts button"); if (!ob || ob.disabled) return;
  const qd = ob.closest(".q"), qi = +qd.dataset.q, q = current.levels[tabLevel].quiz[qi], pick = +ob.dataset.o;
  ((quiz[current.id] ||= {})[tabLevel] ||= {})[qi] = pick; store.set("livingscale.quiz", quiz);
  qd.classList.add("done");
  qd.querySelectorAll(".opts button").forEach((b, oi) => { b.disabled = true; b.classList.toggle("right", oi === q.answer); b.classList.toggle("wrong", oi === pick && pick !== q.answer); });
  const why = qd.querySelector(".why"); why.hidden = false;
  why.innerHTML = (pick === q.answer ? "<b>Yes!</b> " : "<b>Not quite.</b> ") + esc(q.why);
});

function openTopic(id, lid) {
  const t = TOPICS.find(x => x.id === id); if (!t) return;
  if (!intro.hidden) { intro.hidden = true; intro.classList.add("gone"); }
  if (panel.hidden) opener = document.activeElement;
  closeGuide(); showTip(null); world?.clearHover();
  cleanup?.(); cleanup = null; viz.innerHTML = "";
  current = t; tabLevel = LV(lid || level).id;
  read.innerHTML = renderHead(t); read.scrollTop = 0; showLevel(tabLevel);
  panel.hidden = false; panel.style.setProperty("--c", ST(t).color);
  if (world) { world.setPaused(true); const si = stationOf(t); if (si >= 0 && si !== world.station()) { world.goTo(si, { instant: true, silent: true }); markStation(si); } }
  try { cleanup = typeof t.visual === "function" ? t.visual(viz) : null; }
  catch (err) { console.error(err); viz.innerHTML = `<p class="vizfail">This model couldn't start in your browser.</p>`; }
  read.focus({ preventScroll: true });
}
function closeTopic() {
  if (!current) return;
  try { cleanup?.(); } catch (err) { console.error(err); }
  cleanup = null; viz.innerHTML = ""; panel.hidden = true; current = null;
  world?.setPaused(false); history.replaceState(null, "", location.pathname + location.search);
  (opener && document.contains(opener) && opener !== document.body ? opener : $("#world")).focus?.({ preventScroll: true });
}
const step = d => { const i = TOPICS.indexOf(current); openTopic(TOPICS[(i + d + TOPICS.length) % TOPICS.length].id, tabLevel); };
$("#t-x").addEventListener("click", closeTopic);
$("#t-prev").addEventListener("click", () => step(-1));
$("#t-next").addEventListener("click", () => step(1));

addEventListener("keydown", e => {
  if (e.target.matches?.("input, textarea, select") || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === "Escape") { if (current) closeTopic(); else if (!$("#guide").hidden) closeGuide(); return; }
  if (current) {
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
    return;
  }
  if (!intro.hidden) return;
  if (e.key === "PageDown" || e.key === "]") { e.preventDefault(); $("#btn-down").click(); }
  if (e.key === "PageUp" || e.key === "[") { e.preventDefault(); $("#btn-up").click(); }
});

const fromHash = () => {
  const [id, lid] = decodeURIComponent(location.hash.slice(1)).split("/");
  if (id && TOPICS.some(t => t.id === id)) { if (current?.id !== id) openTopic(id, lid); else if (lid) showLevel(lid); }
};
addEventListener("hashchange", fromHash); fromHash();
