import { TOPIC_LIST, LEVELS } from "./topics/index.js";
import { createWorld, STOPS, stopForZone } from "./world.js";

const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const ZONE_NAME = { crust: "Crust", mantle: "Deep Earth", ocean: "Ocean", clouds: "Sky", atmosphere: "Sky", solar: "Solar System", stars: "Stars", galaxy: "Galaxy", exo: "Other worlds" };

// ── topic modules (loaded on demand, cached)
const cache = new Map();
function loadTopic(id) {
  if (!cache.has(id)) cache.set(id, import(`./topics/${id}.js`).then(m => m.default).catch(err => { console.warn(`Topic "${id}" not available yet`, err); return null; }));
  return cache.get(id);
}

// ── world
let world = null;
const labels = $("#labels"), labEls = new Map();
try {
  world = createWorld($("#space"), TOPIC_LIST, { onPick: t => openTopic(t.id), onHover: t => labEls.forEach((el, k) => el.classList.toggle("hot", k === t)) });
} catch (err) {
  console.error(err);
  $("#intro .how").textContent = "Your browser couldn't start the 3D world (WebGL is off or unsupported). The topic list still opens every topic.";
}

TOPIC_LIST.forEach(t => {
  const d = document.createElement("div"); d.className = "lab"; d.style.pointerEvents = "auto";
  d.innerHTML = `<i style="background:${t.color};color:${t.color}"></i>${esc(t.short)}`;
  d.addEventListener("click", () => openTopic(t.id));
  labels.append(d); labEls.set(t, d);
});
world?.onFrame(() => {
  const W = innerWidth, H = innerHeight, placed = [];
  const fits = (x, y, w, h) => { if (placed.some(r => x < r[0] + r[2] && x + w > r[0] && y < r[1] + r[3] && y + h > r[1])) return false; placed.push([x, y, w, h]); return true; };
  [...labEls].map(([t, el]) => ({ t, el, p: world.project(t) })).sort((a, b) => a.p.d - b.p.d).forEach(({ el, p }) => {
    const x = p.x * W, y = p.y * H, w = (el._w ||= el.offsetWidth || 120);
    const vis = p.front && fits(x - w / 2, y - 40, w, 26);
    el.style.opacity = vis ? 1 : 0; el.style.pointerEvents = vis ? "auto" : "none";
    el.style.transform = `translate(${x - w / 2}px, ${y - 40}px)`;
  });
});

// ── scale rail
const stopsEl = $("#rail-stops");
stopsEl.innerHTML = STOPS.map((s, i) => `<li><button data-i="${i}">${esc(s.name)}</button></li>`).join("");
stopsEl.addEventListener("click", e => { const b = e.target.closest("button"); if (b && world) { closeIntro(); world.flyToStop(+b.dataset.i); } });
function markStop(i) {
  stopsEl.querySelectorAll("button").forEach((b, j) => b.setAttribute("aria-current", i === j));
  const b = stopsEl.querySelectorAll("button")[i], tr = $("#rail .track");
  if (b && tr) { const rb = b.getBoundingClientRect(), rt = tr.getBoundingClientRect(); $("#rail-dot").style.top = (rb.top + rb.height / 2 - rt.top) + "px"; }
}
world?.onStop(markStop); requestAnimationFrame(() => markStop(world?.stop ?? 0)); addEventListener("resize", () => markStop(world?.stop ?? 0));
addEventListener("wheel", e => { // shift-scroll / scrolling over the rail moves along the journey
  if (!world || !$("#topic").hidden || !e.target.closest("#rail")) return;
  e.preventDefault(); const i = Math.max(0, Math.min(STOPS.length - 1, world.stop + Math.sign(e.deltaY))); if (i !== world.stop) world.flyToStop(i);
}, { passive: false });

// ── intro
const intro = $("#intro");
function closeIntro() { if (intro.hidden) return; intro.classList.add("gone"); setTimeout(() => (intro.hidden = true), 600); }
$("#btn-start").addEventListener("click", closeIntro);
$("#btn-list2").addEventListener("click", () => { closeIntro(); openList(); });

// ── topic list
const groups = [["Inside the Earth", ["crust", "mantle"]], ["Water and sky", ["ocean", "clouds", "atmosphere"]], ["Out in space", ["solar", "stars", "galaxy", "exo"]]];
function renderList() {
  Promise.all(TOPIC_LIST.map(t => loadTopic(t.id))).then(mods => {
    $("#listbody").innerHTML = groups.map(([h, zs]) => `<h3>${h}</h3>` + TOPIC_LIST.map((t, i) => [t, mods[i]]).filter(([t]) => zs.includes(t.zone)).map(([t, m]) =>
      `<button class="entry" data-id="${t.id}" style="--c:${t.color}"><strong>${esc(m?.title || t.short)}</strong><span>${esc(m?.hook || "Coming soon")}</span></button>`).join("")).join("");
  });
}
renderList();
$("#listbody").addEventListener("click", e => { const b = e.target.closest(".entry"); if (b) openTopic(b.dataset.id); });
function openList() { $("#list").hidden = false; $("#list-x").focus(); }
$("#btn-list").addEventListener("click", () => ($("#list").hidden ? openList() : ($("#list").hidden = true)));
$("#list-x").addEventListener("click", () => ($("#list").hidden = true));
$("#btn-rand").addEventListener("click", () => openTopic(TOPIC_LIST[(Math.random() * TOPIC_LIST.length) | 0].id));

// ── topic panel
let level = Math.max(0, LEVELS.findIndex(l => l.key === localStorage.getItem("es-level")));
let current = null, topic = null, cleanup = null, token = 0;
$("#lvl").innerHTML = LEVELS.map((l, i) => `<button role="radio" data-i="${i}">${esc(l.name)}<small>${esc(l.who)}</small></button>`).join("");
$("#lvl").addEventListener("click", e => { const b = e.target.closest("button"); if (b) setLevel(+b.dataset.i); });

function setLevel(i) {
  level = i; localStorage.setItem("es-level", LEVELS[i].key);
  $("#lvl").querySelectorAll("button").forEach((b, j) => b.setAttribute("aria-checked", i === j));
  if (current) { renderBody(); startModel(); setHash(); }
}

function renderHead(meta, t) {
  $("#t-head").innerHTML = `<div class="tagline"><span class="pill" style="background:${meta.color}">${esc(ZONE_NAME[meta.zone] || "")}</span><span>Earth &amp; Space · ${TOPIC_LIST.indexOf(meta) + 1} of ${TOPIC_LIST.length}</span></div>
    <h2 id="t-h">${esc(t?.title || meta.short)}</h2><p class="hook">${esc(t?.hook || "This topic is still being built. Check back soon.")}</p>`;
}

function renderBody() {
  const body = $("#t-body");
  if (!topic) { body.innerHTML = ""; return; }
  const L = topic.levels?.[LEVELS[level].key] || {};
  let h = "";
  if (L.analogy) h += `<p class="analogy"><b>Picture it like this</b>${esc(L.analogy)}</p>`;
  if (L.story?.length) h += `<h3>The story</h3>` + L.story.map(p => `<p>${esc(p)}</p>`).join("");
  if (L.facts?.length) h += `<h3>Fast facts</h3><ul class="facts">${L.facts.map(f => `<li>${esc(f)}</li>`).join("")}</ul>`;
  if (L.maths?.length) h += `<h3>The maths</h3><div class="maths">${L.maths.map(([f, m]) => `<div><code>${esc(f)}</code><span>${esc(m)}</span></div>`).join("")}</div>`;
  if (L.open?.length) h += `<h3>Still unknown</h3><ul class="open">${L.open.map(o => `<li>${esc(o)}</li>`).join("")}</ul>`;
  if (L.quiz?.length) h += `<h3>Quick quiz <span class="score" id="score"></span></h3><div class="quiz">${L.quiz.map((q, qi) =>
    `<div class="q" data-q="${qi}"><p>${qi + 1}. ${esc(q.q)}</p><div class="opts">${q.a.map((a, ai) => `<button data-a="${ai}">${esc(a)}</button>`).join("")}</div><p class="why" hidden></p></div>`).join("")}</div>`;
  if (topic.sources?.length) h += `<h3>Sources and further reading</h3><ol>${topic.sources.map(([t, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join("")}</ol>`;
  body.innerHTML = h;
  const quiz = L.quiz || []; let answered = 0, right = 0;
  body.querySelectorAll(".q").forEach(qe => qe.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b || b.disabled) return;
    const q = quiz[+qe.dataset.q], a = +b.dataset.a, ok = a === q.c;
    qe.querySelectorAll("button").forEach((x, i) => { x.disabled = true; if (i === q.c) x.classList.add("right"); });
    if (!ok) b.classList.add("wrong");
    const why = qe.querySelector(".why"); why.hidden = false; why.textContent = (ok ? "Correct! " : "Not quite. ") + (q.why || "");
    answered++; if (ok) right++;
    $("#score").textContent = `· ${right} / ${answered}${answered === quiz.length ? (right === quiz.length ? " · perfect!" : "") : ""}`;
  }));
}

function startModel() {
  cleanup?.(); cleanup = null; const viz = $("#viz"); viz.innerHTML = "";
  if (!topic) { const meta = TOPIC_LIST.find(t => t.id === current); viz.innerHTML = `<div class="soon"><b>${esc(meta?.short || "")}</b>Coming soon</div>`; return; }
  if (typeof topic.model !== "function") return;
  try { const c = topic.model(viz, level); cleanup = typeof c === "function" ? c : null; }
  catch (err) { console.error(err); viz.innerHTML = `<div class="soon"><b>Model unavailable</b>This model couldn't start in your browser.</div>`; }
}

function setHash() { const h = `#${current}/${LEVELS[level].key}`; if (location.hash !== h) history.replaceState(null, "", h); }

async function openTopic(id, lvlKey) {
  const meta = TOPIC_LIST.find(t => t.id === id); if (!meta) return;
  if (!intro.hidden) intro.hidden = true;
  $("#list").hidden = true;
  if (lvlKey) { const i = LEVELS.findIndex(l => l.key === lvlKey); if (i >= 0) level = i; }
  const my = ++token; current = id;
  cleanup?.(); cleanup = null; $("#viz").innerHTML = "";
  renderHead(meta, null); $("#t-body").innerHTML = "";
  $("#topic").hidden = false; world?.flyToTopic(meta); world?.setPaused(true);
  const t = await loadTopic(id); if (my !== token) return;
  topic = t; renderHead(meta, t); setLevel(level);
  if (!t) startModel();
  $("#file").scrollTop = 0; $("#file").focus({ preventScroll: true });
}
function closeTopic() {
  cleanup?.(); cleanup = null; $("#viz").innerHTML = ""; $("#topic").hidden = true; current = null; topic = null; token++;
  world?.setPaused(false); history.replaceState(null, "", location.pathname + location.search);
}
const step = d => { const i = TOPIC_LIST.findIndex(t => t.id === current); openTopic(TOPIC_LIST[(i + d + TOPIC_LIST.length) % TOPIC_LIST.length].id); };
$("#t-x").addEventListener("click", closeTopic);
$("#t-prev").addEventListener("click", () => step(-1));
$("#t-next").addEventListener("click", () => step(1));
addEventListener("keydown", e => {
  if (e.target.matches?.("input, textarea")) return;
  if (e.key === "Escape") { if (current) closeTopic(); else $("#list").hidden = true; }
  if (current && e.key === "ArrowRight" && !e.target.closest?.("#viz")) step(1);
  if (current && e.key === "ArrowLeft" && !e.target.closest?.("#viz")) step(-1);
});
const fromHash = () => { const [id, lv] = decodeURIComponent(location.hash.slice(1)).split("/"); if (id && TOPIC_LIST.some(t => t.id === id)) { if (id !== current) openTopic(id, lv); else if (lv) { const i = LEVELS.findIndex(l => l.key === lv); if (i >= 0 && i !== level) setLevel(i); } } };
addEventListener("hashchange", fromHash); fromHash();
