import { TOPICS, LEVELS } from "./topics.js";

const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const LV = Object.fromEntries(LEVELS.map(l => [l.id, l]));

// ── load content + models; any missing file just leaves gaps
const CONTENT = {}, MODELS = {};
await Promise.all([1, 2, 3, 4, 5].flatMap(n => [
  import(`./content-${n}.js`).then(m => Object.assign(CONTENT, m.content)).catch(e => console.info(`content-${n}.js not loaded`, e.message)),
  import(`./models-${n}.js`).then(m => Object.assign(MODELS, m.models)).catch(e => console.info(`models-${n}.js not loaded`, e.message)),
]));

// ── progress
const KEY = "maths-city-progress";
let progress = {};
try { progress = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { progress = {}; }
const isDone = (t, l) => !!progress[t]?.[l];
function markDone(t, l) {
  (progress[t] ||= {})[l] = true;
  try { localStorage.setItem(KEY, JSON.stringify(progress)); } catch {}
  city?.setProgress(progress); refreshLabels(); buildMap();
}

// ── level state
let level = "explorer";
try { level = LV[localStorage.getItem("maths-city-level")] ? localStorage.getItem("maths-city-level") : "explorer"; } catch {}
function setLevel(id, { fromTopic = false } = {}) {
  if (!LV[id]) return;
  level = id; try { localStorage.setItem("maths-city-level", id); } catch {}
  document.documentElement.style.setProperty("--lv", LV[id].color);
  document.querySelectorAll("#lvsel button").forEach(b => b.setAttribute("aria-checked", b.dataset.l === id));
  city?.setLevel(id); refreshLabels();
  if (current && !fromTopic) openTopic(current.id, id);
}

// ── level switcher + intro key
$("#lvsel").innerHTML = LEVELS.map(l => `<button role="radio" data-l="${l.id}" style="--c:${l.color}">${l.name}<small>${l.age}</small></button>`).join("");
$("#lvsel").addEventListener("click", e => { const b = e.target.closest("button"); if (b) setLevel(b.dataset.l); });
$("#lvkey").innerHTML = LEVELS.map(l => `<li><i style="background:${l.color}"></i><span><b>${l.name} · ${l.age}</b>${esc(l.blurb)}</span></li>`).join("");

// ── the city
let city = null;
const labels = $("#labels"), tip = $("#tip"), labEls = new Map();
try {
  const { createCity } = await import("./city.js");
  city = createCity($("#city"), TOPICS, LEVELS, { onPick: t => openTopic(t.id), onHover: (t, e) => showTip(t, e) });
  city.setProgress(progress);
} catch (err) {
  console.error(err);
  $("#intro .how").textContent = "Your browser couldn't start the 3D city (WebGL is off or unsupported). The city map still has every topic, model and quiz.";
}

TOPICS.forEach(t => {
  const d = document.createElement("div"); d.className = "lab";
  d.innerHTML = `<i style="background:${t.color}">${t.n}</i><span>${esc(t.title)}</span><span class="done"></span>`;
  d.addEventListener("click", () => openTopic(t.id));
  d.addEventListener("pointerenter", e => showTip(t, e)); d.addEventListener("pointerleave", () => showTip(null));
  labels.append(d); labEls.set(t, d);
});
function refreshLabels() {
  labEls.forEach((el, t) => { el.querySelector(".done").textContent = isDone(t.id, level) ? "✓" : ""; });
}
function showTip(t, e) {
  labEls.forEach((el, k) => el.classList.toggle("hot", k === t));
  if (!t || !e) { tip.style.opacity = 0; return; }
  const c = CONTENT[t.id];
  tip.innerHTML = `<small>District ${t.n} · ${esc(t.group)}</small><b>${esc(t.title)}</b>${esc(c?.hook || "Coming soon")}`;
  const x = Math.min(innerWidth - 340, e.clientX + 16), y = Math.min(innerHeight - tip.offsetHeight - 10, e.clientY + 16);
  tip.style.left = Math.max(8, x) + "px"; tip.style.top = Math.max(8, y) + "px"; tip.style.opacity = 1;
}
$("#city").addEventListener("pointerleave", () => showTip(null));

city?.onFrame(() => {
  const W = innerWidth, H = innerHeight, placed = [];
  const fits = (x, y, w, h) => { if (placed.some(r => x < r[0] + r[2] && x + w > r[0] && y < r[1] + r[3] && y + h > r[1])) return false; placed.push([x, y, w, h]); return true; };
  [...labEls].map(([t, el]) => ({ t, el, p: city.project(t) })).sort((a, b) => a.p.z - b.p.z).forEach(({ el, p }) => {
    const x = p.x * W, y = p.y * H, w = (el._w ||= el.offsetWidth || 120), h = 28;
    const vis = p.front && (el.classList.contains("hot") || fits(x - w / 2, y - h, w, h));
    el.style.opacity = vis ? 1 : 0; el.style.pointerEvents = vis ? "auto" : "none";
    el.style.left = x + "px"; el.style.top = y + "px";
  });
});

// ── intro
const intro = $("#intro");
$("#btn-enter").addEventListener("click", () => { intro.classList.add("gone"); setTimeout(() => (intro.hidden = true), 600); });
$("#btn-map2").addEventListener("click", () => { $("#btn-enter").click(); openMap(); });

// ── city map
function buildMap() {
  const groups = [...new Set(TOPICS.map(t => t.group))];
  $("#maplist").innerHTML = groups.map(g => `<h3>${esc(g)}</h3>` + TOPICS.filter(t => t.group === g).map(t =>
    `<button class="entry" data-id="${t.id}"><span class="g" style="background:${t.color}">${esc(t.glyph)}</span><span><strong>${t.n}. ${esc(t.title)}</strong><span>${esc(CONTENT[t.id]?.hook || "Coming soon")}</span>
      <span class="pips" aria-label="Levels completed">${LEVELS.map(l => `<u class="${isDone(t.id, l.id) ? "on" : ""}" style="--c:${l.color}" title="${l.name}${isDone(t.id, l.id) ? " done" : ""}"></u>`).join("")}</span></span></button>`).join("")).join("");
}
buildMap();
$("#maplist").addEventListener("click", e => { const b = e.target.closest(".entry"); if (b) openTopic(b.dataset.id); });
function openMap() { $("#map").hidden = false; $("#map-x").focus(); }
$("#btn-map").addEventListener("click", () => ($("#map").hidden ? openMap() : ($("#map").hidden = true)));
$("#map-x").addEventListener("click", () => ($("#map").hidden = true));
$("#btn-rand").addEventListener("click", () => openTopic(TOPICS[(Math.random() * TOPICS.length) | 0].id));

// ── topic page
let cleanup = null, current = null;
function renderQuiz(quiz) {
  return `<div class="quiz">${quiz.map((q, i) => `
    <div class="q" data-i="${i}"><p>${i + 1}. ${esc(q.q)}</p><div class="opts">${q.options.map((o, j) => `<button data-j="${j}">${esc(o)}</button>`).join("")}</div><p class="why" hidden></p></div>`).join("")}
    <p class="score" aria-live="polite"></p></div>`;
}
function render(t, lvId) {
  const c = CONTENT[t.id], L = c?.levels?.[lvId], lv = LV[lvId];
  const tabs = `<div class="lvbar" role="tablist" aria-label="Depth level">${LEVELS.map(l =>
    `<button role="tab" data-l="${l.id}" aria-selected="${l.id === lvId}" style="--c:${l.color}">${l.name}${isDone(t.id, l.id) ? '<span class="tick">✓</span>' : ""}<small>${l.age}</small></button>`).join("")}</div>`;
  const head = `<div class="tagline"><span class="pill" style="background:${t.color}">District ${t.n}</span><span>${esc(t.group)}</span><span>·</span><span style="color:${lv.color === "#ffcf5a" ? "#8a6a00" : "inherit"}">${lv.name} level, ${lv.age}</span></div>
    <h2 id="topic-h">${esc(t.title)}</h2>${c?.hook ? `<p class="hook">${esc(c.hook)}</p>` : ""}`;
  if (!L) return tabs + head + `<p class="headline">This floor of the tower is still being built. Coming soon.</p>`;
  const idx = LEVELS.findIndex(l => l.id === lvId), next = LEVELS[idx + 1];
  return tabs + head + `
    <p class="headline">${esc(L.headline)}</p>
    ${(L.story || []).map(p => `<p>${esc(p)}</p>`).join("")}
    ${L.analogy ? `<p class="analogy"><b>Picture it like this</b>${esc(L.analogy)}</p>` : ""}
    ${L.key ? `<div class="key"><b>${esc(L.key.label || "The key idea")}</b><code>${esc(L.key.formula)}</code></div>` : ""}
    ${L.tryIt ? `<p class="tryit"><b>Try it in the model:</b> ${esc(L.tryIt)}</p>` : ""}
    ${L.open?.length ? `<h3>Open problems and recent breakthroughs</h3><ul class="frontier-list">${L.open.map(o => `<li>${esc(o)}</li>`).join("")}</ul>` : ""}
    ${L.quiz?.length ? `<h3>Quick quiz</h3><p>Get all ${L.quiz.length} right to light up the ${lv.name} floor of this tower.</p>${renderQuiz(L.quiz)}` : ""}
    ${next ? `<div class="nextlv"><button data-next="${next.id}">Go deeper: ${next.name} level (${next.age}) →</button></div>` : `<div class="nextlv"><p>You're at the top of the tower. Pick another district or climb a different tower.</p></div>`}
    ${c.people?.length ? `<h3>People to know</h3><ul class="people">${c.people.map(([n, d]) => `<li><b>${esc(n)}</b>${esc(d)}</li>`).join("")}</ul>` : ""}
    ${c.sources?.length ? `<h3>Sources and further reading</h3><ol>${c.sources.map(([s, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(s)}</a></li>`).join("")}</ol>` : ""}`;
}
function wireQuiz(t, lvId) {
  const L = CONTENT[t.id]?.levels?.[lvId]; if (!L?.quiz) return;
  const page = $("#page"), answered = new Map();
  page.querySelectorAll(".q").forEach(qe => {
    const q = L.quiz[+qe.dataset.i];
    qe.querySelector(".opts").addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b || answered.has(qe)) return;
      const j = +b.dataset.j, ok = j === q.answer; answered.set(qe, ok);
      qe.querySelectorAll(".opts button").forEach((x, k) => { x.disabled = true; if (k === q.answer) x.classList.add("right"); });
      if (!ok) b.classList.add("wrong");
      const why = qe.querySelector(".why"); why.hidden = false; why.textContent = (ok ? "Right! " : "Not quite. ") + (q.why || "");
      if (answered.size === L.quiz.length) {
        const n = [...answered.values()].filter(Boolean).length, all = n === L.quiz.length;
        page.querySelector(".score").innerHTML = all
          ? `🎉 ${n} out of ${n}. The ${LV[lvId].name} floor of this tower is now lit up in the city.`
          : `${n} out of ${L.quiz.length}. <button class="retry">Try again</button>`;
        page.querySelector(".retry")?.addEventListener("click", () => { const s = page.scrollTop; openTopic(t.id, lvId, { keepModel: true }); $("#page").scrollTop = s; });
        if (all) { markDone(t.id, lvId); const tb = page.querySelector(`.lvbar [data-l="${lvId}"]`); if (tb && !tb.querySelector(".tick")) tb.querySelector("small").insertAdjacentHTML("beforebegin", '<span class="tick">✓</span>'); }
      }
    });
  });
}
function mountModel(t, lvId) {
  cleanup?.(); cleanup = null; const viz = $("#viz"); viz.innerHTML = "";
  const f = MODELS[t.visual];
  if (!f) { viz.innerHTML = `<div class="stagebox" style="display:grid;place-items:center;color:var(--dim);font-size:18px">The model for this district is coming soon.</div>`; return; }
  try { cleanup = f(viz, { level: lvId }) ?? null; } catch (err) { console.error(err); viz.textContent = "This model couldn't start in your browser."; }
}
function openTopic(id, lvId = level, { keepModel = false } = {}) {
  const t = TOPICS.find(x => x.id === id); if (!t) return;
  if (!LV[lvId]) lvId = level;
  if (lvId !== level) setLevel(lvId, { fromTopic: true });
  if (!intro.hidden) intro.hidden = true;
  $("#map").hidden = true; showTip(null);
  const sameModel = keepModel && current === t;
  current = t;
  $("#page").innerHTML = render(t, lvId); $("#page").scrollTop = 0;
  $("#page").style.setProperty("--lv", LV[lvId].color);
  wireQuiz(t, lvId);
  $("#topic").hidden = false;
  city?.flyTo(t); city?.setPaused(true);
  if (!sameModel) mountModel(t, lvId);
  const h = `${id}/${lvId}`;
  if (location.hash.slice(1) !== h) history.replaceState(null, "", "#" + h);
  $("#page").focus({ preventScroll: true });
}
$("#page").addEventListener("click", e => {
  const tab = e.target.closest(".lvbar button"); if (tab && current) { openTopic(current.id, tab.dataset.l); return; }
  const nx = e.target.closest("[data-next]"); if (nx && current) openTopic(current.id, nx.dataset.next);
});
function closeTopic() {
  cleanup?.(); cleanup = null; $("#viz").innerHTML = ""; $("#topic").hidden = true; current = null;
  city?.setPaused(false); city?.home(); history.replaceState(null, "", location.pathname + location.search);
}
const step = d => { const i = TOPICS.indexOf(current); openTopic(TOPICS[(i + d + TOPICS.length) % TOPICS.length].id); };
$("#t-x").addEventListener("click", closeTopic);
$("#t-prev").addEventListener("click", () => step(-1));
$("#t-next").addEventListener("click", () => step(1));
addEventListener("keydown", e => {
  if (e.target.matches?.("input, textarea")) return;
  if (e.key === "Escape") { if (current) closeTopic(); else $("#map").hidden = true; }
  if (current && e.key === "ArrowRight") step(1);
  if (current && e.key === "ArrowLeft") step(-1);
});

setLevel(level);
const fromHash = () => {
  const [id, lv] = decodeURIComponent(location.hash.slice(1)).split("/");
  if (id && TOPICS.some(t => t.id === id)) openTopic(id, LV[lv] ? lv : level);
};
addEventListener("hashchange", fromHash); fromHash();
