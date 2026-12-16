import { TOPICS, LEVELS } from "./topics/index.js";
import { createLab } from "./lab.js";

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem("molab:" + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem("molab:" + k, JSON.stringify(v)); } catch {} },
};
let level = store.get("level", "explorer");
if (!LEVELS.some(l => l.id === level)) level = "explorer";
const done = store.get("done", {}); // { topicId: { explorer: true, ... } }
const LV = id => LEVELS.find(l => l.id === id);
const levelsDone = id => LEVELS.map(l => !!done[id]?.[l.id]);

// ── level switcher (dock) and intro key
$("#levels").innerHTML = LEVELS.map(l => `<button role="radio" data-lv="${l.id}" style="--lv:${l.color}">${l.name}<small>${l.age}</small></button>`).join("");
$("#lvkey").innerHTML = LEVELS.map(l => `<li><b><i style="background:${l.color}"></i>${l.name} · ${l.age}</b>${l.blurb}</li>`).join("");
function setLevel(id, rerender = true) {
  level = id; store.set("level", id);
  document.querySelectorAll("#levels button").forEach(b => b.setAttribute("aria-checked", b.dataset.lv === id));
  if (rerender && current) openTopic(current.id, id);
}
document.querySelectorAll("#levels button").forEach(b => b.addEventListener("click", () => setLevel(b.dataset.lv)));
setLevel(level, false);

// ── the lab
let lab = null;
const labels = $("#labels"), tip = $("#tip"), labEls = new Map();
try {
  lab = createLab($("#sea"), TOPICS, { onPick: t => openTopic(t.id), onHover: (t, e) => showTip(t, e) });
} catch (err) {
  console.error(err);
  $("#intro .how").textContent = "Your browser couldn't start the 3D lab (WebGL is off or unsupported). The topic list still has every topic, model and quiz.";
}
TOPICS.forEach(t => {
  const d = document.createElement("div"); d.className = "lab"; d.innerHTML = `<b>${t.num}</b>${esc(t.title)}`;
  d.addEventListener("click", () => openTopic(t.id)); d.addEventListener("pointerenter", e => showTip(t, e)); d.addEventListener("pointerleave", () => showTip(null));
  labels.append(d); labEls.set(t, d);
});
function refreshProgress() {
  TOPICS.forEach(t => { const ld = levelsDone(t.id); lab?.setProgress(t.id, ld); labEls.get(t).classList.toggle("done", ld.every(Boolean)); });
  renderLog();
}
function showTip(t, e) {
  labEls.forEach((el, k) => el.classList.toggle("hot", k === t));
  if (!t) { tip.style.opacity = 0; return; }
  const n = levelsDone(t.id).filter(Boolean).length;
  tip.innerHTML = `<small>Station ${t.num} · ${n}/4 levels mastered</small><b>${t.icon} ${esc(t.title)}</b>${esc(t.hook)}`;
  const x = Math.min(innerWidth - 340, e.clientX + 16), y = Math.min(innerHeight - tip.offsetHeight - 10, e.clientY + 16);
  tip.style.left = x + "px"; tip.style.top = y + "px"; tip.style.opacity = 1;
}
$("#sea").addEventListener("pointerleave", () => showTip(null));
lab?.onFrame(() => {
  const W = innerWidth, H = innerHeight, placed = [];
  const fits = (x, y, w, h) => { if (placed.some(r => x < r[0] + r[2] && x + w > r[0] && y < r[1] + r[3] && y + h > r[1])) return false; placed.push([x, y, w, h]); return true; };
  [...labEls].map(([t, el]) => ({ t, el, p: lab.project(t) })).sort((a, b) => a.p.dist - b.p.dist).forEach(({ el, p }) => {
    const x = p.x * W, y = p.y * H, w = (el._w ||= el.offsetWidth || 120), h = 24;
    const vis = p.front && (el.classList.contains("hot") || fits(x - w / 2, y - h, w, h));
    el.style.opacity = vis ? 1 : 0; el.style.pointerEvents = vis ? "auto" : "none"; el.style.left = x + "px"; el.style.top = y + "px";
  });
});

// ── intro
const intro = $("#intro");
const closeIntro = () => { intro.classList.add("gone"); setTimeout(() => (intro.hidden = true), 600); store.set("seen", true); };
$("#btn-go").addEventListener("click", closeIntro);
$("#btn-log2").addEventListener("click", () => { closeIntro(); openLog(); });

// ── topic list
function renderLog() {
  $("#loglist").innerHTML = `<h3>Follow the path from 1 to 15, or jump anywhere</h3>` + TOPICS.map(t =>
    `<button class="entry" data-id="${t.id}"><em style="color:#6fd3ff">Station ${t.num}</em><strong>${t.icon} ${esc(t.title)}</strong><span>${esc(t.hook)}</span><div class="lvrow">${LEVELS.map(l => `<i style="--c:${l.color}" class="${done[t.id]?.[l.id] ? "on" : ""}" title="${l.name}"></i>`).join("")}</div></button>`).join("");
}
$("#loglist").addEventListener("click", e => { const b = e.target.closest(".entry"); if (b) openTopic(b.dataset.id); });
function openLog() { $("#log").hidden = false; $("#log-x").focus(); }
$("#btn-log").addEventListener("click", () => ($("#log").hidden ? openLog() : ($("#log").hidden = true)));
$("#log-x").addEventListener("click", () => ($("#log").hidden = true));
$("#btn-rand").addEventListener("click", () => openTopic(TOPICS[(Math.random() * TOPICS.length) | 0].id));

// ── topic view
let cleanup = null, current = null;
function render(t, lv) {
  const L = t.levels[lv], meta = LV(lv);
  return `
    <div class="tagline"><span class="pill" style="background:${meta.color}">${meta.name} · ${meta.age}</span><span>Station ${t.num} of ${TOPICS.length}</span></div>
    <h2 id="case-h">${t.icon} ${esc(t.title)}</h2>
    <p class="hook">${esc(t.hook)}</p>
    <div class="lvtabs" role="group" aria-label="Choose depth">${LEVELS.map(l => `<button data-lv="${l.id}" aria-pressed="${l.id === lv}" style="--lv:${l.color}">${l.name}<small>${l.age}</small>${done[t.id]?.[l.id] ? '<span class="ok" aria-label="mastered">✓</span>' : ""}</button>`).join("")}</div>
    <p class="analogy"><b>Picture it like this</b>${esc(t.analogy)}</p>
    <h3 class="lvhead">${L.title}</h3>
    ${L.body.map(p => `<p>${p}</p>`).join("")}
    <p class="tryit"><b>Try it in the model</b>${L.try}</p>
    <h3>Key ideas</h3><ul class="keys">${L.key.map(([k, v]) => `<li><b>${k}</b>: ${v}</li>`).join("")}</ul>
    <h3>Quick quiz</h3><div class="quiz">${L.quiz.map((q, i) => `<div class="qcard" data-q="${i}"><p>${i + 1}. ${q.q}</p><div class="qopts">${q.a.map((a, j) => `<button data-a="${j}">${a}</button>`).join("")}</div></div>`).join("")}<p class="score" aria-live="polite"></p></div>
    <h3>Sources and further reading</h3><ol>${t.sources.map(([s, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(s)}</a></li>`).join("")}</ol>`;
}
function wireQuiz(t, lv) {
  const L = t.levels[lv], file = $("#file"); let answered = 0, right = 0;
  file.querySelectorAll(".qcard").forEach(card => {
    const q = L.quiz[+card.dataset.q];
    card.querySelectorAll(".qopts button").forEach(b => b.addEventListener("click", () => {
      const j = +b.dataset.a, ok = j === q.c;
      card.querySelectorAll(".qopts button").forEach((x, k) => { x.disabled = true; if (k === q.c) x.classList.add("right"); });
      if (!ok) b.classList.add("wrong");
      const why = document.createElement("p"); why.className = "why"; why.innerHTML = `${ok ? "✓ Right!" : "✗ Not quite."} ${q.why}`; card.append(why);
      answered++; if (ok) right++;
      if (answered === L.quiz.length) {
        const s = file.querySelector(".score");
        if (right === L.quiz.length) { done[t.id] = { ...(done[t.id] || {}), [lv]: true }; store.set("done", done); refreshProgress(); s.textContent = `3 out of 3! ${LV(lv).name} level mastered: its gem is now lit at station ${t.num}.`; const tab = file.querySelector(`.lvtabs [data-lv="${lv}"]`); if (tab && !tab.querySelector(".ok")) tab.insertAdjacentHTML("beforeend", '<span class="ok">✓</span>'); }
        else { s.innerHTML = `${right} out of ${L.quiz.length}. Read the level again and <button class="retry">try the quiz again</button>`; s.querySelector(".retry").addEventListener("click", () => openTopic(t.id, lv, true)); }
      }
    }));
  });
}
function openTopic(id, lv = level, keepScroll = false) {
  const t = TOPICS.find(x => x.id === id); if (!t) return;
  if (lv !== level) setLevel(lv, false);
  if (!intro.hidden) intro.hidden = true;
  $("#log").hidden = true; showTip(null);
  const file = $("#file"), y = file.scrollTop, same = current === t;
  cleanup?.(); const viz = $("#viz"); viz.innerHTML = "";
  file.innerHTML = render(t, lv); file.scrollTop = keepScroll || same ? y : 0;
  file.querySelectorAll(".lvtabs button").forEach(b => b.addEventListener("click", () => openTopic(t.id, b.dataset.lv)));
  wireQuiz(t, lv);
  $("#case").hidden = false; current = t;
  if (!same) lab?.flyTo(t);
  lab?.setPaused(true);
  try { cleanup = t.model(viz, lv) ?? null; } catch (err) { console.error(err); viz.textContent = "This model couldn't start in your browser."; }
  const h = `#${id}--${lv}`; if (location.hash !== h) history.replaceState(null, "", h);
  if (!same) file.focus({ preventScroll: true });
}
function closeTopic() {
  cleanup?.(); cleanup = null; $("#viz").innerHTML = ""; $("#case").hidden = true; current = null;
  lab?.setPaused(false); lab?.home(); history.replaceState(null, "", location.pathname + location.search);
}
const step = d => { const i = TOPICS.indexOf(current); openTopic(TOPICS[(i + d + TOPICS.length) % TOPICS.length].id); };
$("#c-x").addEventListener("click", closeTopic);
$("#c-prev").addEventListener("click", () => step(-1));
$("#c-next").addEventListener("click", () => step(1));
addEventListener("keydown", e => {
  if (e.target.matches?.("input, button")) { if (e.key !== "Escape") return; }
  if (e.key === "Escape") { if (current) closeTopic(); else $("#log").hidden = true; }
  if (current && e.key === "ArrowRight") step(1);
  if (current && e.key === "ArrowLeft") step(-1);
});
const fromHash = () => { const [id, lv] = location.hash.slice(1).split(/--|\//); if (id && TOPICS.some(t => t.id === id)) openTopic(id, LEVELS.some(l => l.id === lv) ? lv : level); };
addEventListener("hashchange", fromHash);
refreshProgress(); fromHash();
