import { createWorld } from "./world.js";

const IDS = ["binary-logic", "algorithms", "data-structures", "internet", "cryptography", "machine-learning", "computation-theory", "quantum-computing"];
// Shown on the board if a topic file is missing or broken.
const FALLBACK = {
  "binary-logic": ["Binary & logic gates", "01", "#3ddc84"], algorithms: ["Algorithms", "{ }", "#ffb000"], "data-structures": ["Data structures", "[ ]", "#6fd3ff"],
  internet: ["How the internet works", "@", "#ff9ec7"], cryptography: ["Cryptography", "#", "#e7b3ff"], "machine-learning": ["Machine learning", "ML", "#ff7a57"],
  "computation-theory": ["P vs NP", "P?", "#ffcf5a"], "quantum-computing": ["Quantum computing", "|ψ⟩", "#8be0ff"],
};
const LEVELS = [
  ["explorer", "Explorer", "age 10+", "Stories, pictures and wonder. No jargon."],
  ["builder", "Builder", "age 14+", "The real words and simple maths of how it works."],
  ["scholar", "Scholar", "undergrad", "Formal ideas, proofs sketched, complexity."],
  ["frontier", "Frontier", "PhD", "Open problems and research from the last few years."],
];
const LV = Object.fromEntries(LEVELS.map(l => [l[0], l]));
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};

let level = LV[store.get("csai-level", "explorer")] ? store.get("csai-level", "explorer") : "explorer";

// ── load topics (tolerate missing ones)
const results = await Promise.allSettled(IDS.map(id => import(`./topics/${id}.js`)));
const TOPICS = IDS.map((id, i) => {
  const r = results[i], t = r.status === "fulfilled" ? r.value.default : null;
  const ok = t && t.levels && typeof t.model === "function";
  if (!ok) { console.warn(`[csai] topic "${id}" not available yet`, r.reason ?? ""); const [title, icon, color] = FALLBACK[id]; return { id, title, icon, color, hook: "This chip is still being built.", missing: true }; }
  return { ...t, id, icon: t.icon || FALLBACK[id][1], color: t.color || FALLBACK[id][2] };
});
const READY = TOPICS.filter(t => !t.missing);

// ── level pickers
function levelButtons(host, big) {
  host.innerHTML = LEVELS.map(([k, name, age, blurb]) => big
    ? `<button role="radio" data-l="${k}"><b>${name}</b><small>${age}</small><span>${blurb}</span></button>`
    : `<button role="radio" data-l="${k}">${name}<b> ${age}</b></button>`).join("");
  host.addEventListener("click", e => { const b = e.target.closest("[data-l]"); if (b) setLevel(b.dataset.l); });
}
levelButtons($("#lvl-dock")); levelButtons($("#lvl-intro"), true);
function syncLevelUI() { document.querySelectorAll("[data-l]").forEach(b => b.setAttribute("aria-checked", b.dataset.l === level)); }
function setLevel(l) {
  if (!LV[l] || l === level && !current) { level = LV[l] ? l : level; syncLevelUI(); return; }
  level = l; store.set("csai-level", l); syncLevelUI();
  if (current) openTopic(current.id, l, true);
}
syncLevelUI();

// ── the board
let world = null;
const labels = $("#labels"), tip = $("#tip"), labEls = new Map();
try {
  await Promise.race([document.fonts?.load?.('700 40px "JetBrains Mono"'), new Promise(r => setTimeout(r, 1200))]).catch(() => {});
  world = createWorld($("#board"), TOPICS, {
    onPick: t => openTopic(t.id),
    onHover: (t, e, isCpu) => showTip(t, e, isCpu),
    onCpu: () => showIntro(),
  });
} catch (err) {
  console.error(err);
  $("#intro .how").textContent = "Your browser couldn't start the 3D board (WebGL is off or unsupported). The map still has every topic and model.";
}

TOPICS.forEach((t, i) => {
  const d = document.createElement("div"); d.className = "lab" + (t.missing ? " soon" : "");
  d.style.setProperty("--c", t.color);
  d.innerHTML = `<i>${String(i + 1).padStart(2, "0")}</i>${esc(t.title)}${t.missing ? " <em>soon</em>" : ""}`;
  d.addEventListener("click", () => openTopic(t.id));
  d.addEventListener("pointerenter", e => showTip(t, e)); d.addEventListener("pointerleave", () => showTip(null));
  labels.append(d); labEls.set(t, d);
});
const cpuLab = document.createElement("div"); cpuLab.className = "lab cpu"; cpuLab.textContent = "Start here";
cpuLab.addEventListener("click", () => showIntro()); labels.append(cpuLab);

function showTip(t, e, isCpu) {
  labEls.forEach((el, k) => el.classList.toggle("hot", k === t));
  world?.highlight(t || null);
  if (!e || (!t && !isCpu)) { tip.style.opacity = 0; return; }
  tip.innerHTML = isCpu ? `<small>The CPU</small><b>Start here</b>Tap to see how this board works and pick your level.`
    : `<small style="color:${esc(t.color)}">${t.missing ? "Being built" : `${LV[level][1]} level`}</small><b>${esc(t.title)}</b>${esc(t.hook)}`;
  const x = Math.min(innerWidth - 340, e.clientX + 16), y = Math.min(innerHeight - tip.offsetHeight - 10, e.clientY + 16);
  tip.style.left = Math.max(8, x) + "px"; tip.style.top = y + "px"; tip.style.opacity = 1;
}

world?.onFrame(() => {
  const W = innerWidth, H = innerHeight, placed = [];
  const fits = (x, y, w, h) => { if (placed.some(r => x < r[0] + r[2] && x + w > r[0] && y < r[1] + r[3] && y + h > r[1])) return false; placed.push([x, y, w, h]); return true; };
  [...labEls].map(([t, el]) => ({ t, el, p: world.project(t) })).sort((a, b) => a.p.z - b.p.z).forEach(({ el, p }) => {
    const x = p.x * W, y = p.y * H, w = (el._w ||= el.offsetWidth || 120), h = 28;
    const vis = p.front && (el.classList.contains("hot") || fits(x - w / 2, y - h, w, h));
    el.style.opacity = vis ? 1 : 0; el.style.pointerEvents = vis ? "auto" : "none";
    el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
  });
  const c = world.projectCpu(), cw = (cpuLab._w ||= cpuLab.offsetWidth || 80), cx = c.x * W, cy = c.y * H;
  const cv = c.front && fits(cx - cw / 2, cy - 26, cw, 26);
  cpuLab.style.opacity = cv ? 1 : 0; cpuLab.style.pointerEvents = cv ? "auto" : "none";
  cpuLab.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -100%)`;
});

// ── intro
const intro = $("#intro");
function hideIntro() { intro.classList.add("gone"); setTimeout(() => { if (intro.classList.contains("gone")) intro.hidden = true; }, 600); }
function showIntro() { intro.hidden = false; requestAnimationFrame(() => intro.classList.remove("gone")); $("#btn-go").focus(); }
$("#btn-go").addEventListener("click", hideIntro);
$("#btn-map2").addEventListener("click", () => { hideIntro(); openMap(); });

// ── map
$("#maplist").innerHTML = `<p class="mapnote">Eight chips, four levels each. Your level: <b id="map-lvl"></b>. Change it from the bar at the bottom.</p>` +
  TOPICS.map((t, i) => `<button class="entry${t.missing ? " soon" : ""}" data-id="${t.id}" style="--c:${esc(t.color)}">
    <span class="chipicon">${esc(t.icon)}</span><span class="etext"><em>Chip ${String(i + 1).padStart(2, "0")}${t.missing ? " · coming soon" : ""}</em><strong>${esc(t.title)}</strong><span>${esc(t.hook)}</span></span></button>`).join("");
$("#maplist").addEventListener("click", e => { const b = e.target.closest(".entry"); if (b) openTopic(b.dataset.id); });
function openMap() { $("#map-lvl").textContent = `${LV[level][1]} (${LV[level][2]})`; $("#map").hidden = false; $("#map-x").focus(); }
$("#btn-map").addEventListener("click", () => ($("#map").hidden ? openMap() : ($("#map").hidden = true)));
$("#map-x").addEventListener("click", () => ($("#map").hidden = true));
$("#btn-rand").addEventListener("click", () => { const pool = READY.length ? READY : TOPICS; openTopic(pool[(Math.random() * pool.length) | 0].id); });

// ── quiz state
const quizKey = (id, l) => `${id}/${l}`;
const quizAll = store.get("csai-quiz", {});
function quizHTML(t, L) {
  const qs = L.quiz || [], saved = quizAll[quizKey(t.id, level)] || [];
  const answered = saved.filter(v => v != null).length, right = qs.filter((q, i) => saved[i] === q.answer).length;
  return `<section class="quiz" aria-labelledby="quiz-h"><h3 id="quiz-h">Quick quiz</h3>
    ${qs.map((q, qi) => {
      const sel = saved[qi], done = sel != null;
      return `<div class="q" data-q="${qi}"><p class="qq"><b>${qi + 1}.</b> ${esc(q.q)}</p><div class="opts">${q.options.map((o, oi) => {
        const cls = done ? (oi === q.answer ? "right" : oi === sel ? "wrong" : "off") : "";
        return `<button class="opt ${cls}" data-o="${oi}" ${done ? 'aria-disabled="true"' : ""}>${esc(o)}${done && oi === q.answer ? ' <span aria-label="correct">✓</span>' : done && oi === sel ? ' <span aria-label="your answer, wrong">✗</span>' : ""}</button>`;
      }).join("")}</div>${done ? `<p class="why ${sel === q.answer ? "ok" : "no"}"><b>${sel === q.answer ? "Correct." : "Not quite."}</b> ${esc(q.why)}</p>` : ""}</div>`;
    }).join("")}
    <div class="score">${answered === qs.length && qs.length ? `<b>Score: ${right}/${qs.length}</b> ${right === qs.length ? "Perfect! Try the next level up." : "Read the story again, then retry."}` : `<span>${answered}/${qs.length} answered</span>`}
    ${answered ? '<button class="retry">Retry quiz</button>' : ""}</div></section>`;
}

// ── topic view
let cleanup = null, current = null;
function render(t) {
  if (t.missing) return `<div class="lvtabs"></div><h2 id="topic-h">${esc(t.title)}</h2><p class="hook">This chip is still being soldered. Check back soon.</p>`;
  const L = t.levels[level] || t.levels.explorer, [, name, age] = LV[level], idx = TOPICS.indexOf(t) + 1;
  let src = (t.sources || []).filter(s => !s[2] || s[2] === "all" || s[2] === level);
  if (!src.length) src = t.sources || [];
  return `
    <div class="lvtabs" role="tablist" aria-label="Depth level">${LEVELS.map(([k, n, a]) => `<button role="tab" data-lv="${k}" aria-selected="${k === level}"><b>${n}</b><small>${a}</small></button>`).join("")}</div>
    <div class="tagline"><span class="pill" style="--c:${esc(t.color)}">${esc(t.icon)}</span><span>Chip ${String(idx).padStart(2, "0")} of ${TOPICS.length}</span><span class="lvbadge lv-${level}">${name} · ${age}</span></div>
    <h2 id="topic-h">${esc(t.title)}</h2>
    <p class="headline">${esc(L.headline)}</p>
    <p class="hook">${esc(t.hook)}</p>
    <p class="analogy"><b>Picture it like this</b>${esc(L.analogy)}</p>
    <h3>The story</h3>${(L.story || []).map(p => `<p>${esc(p)}</p>`).join("")}
    <h3>Key ideas</h3><ul class="ideas">${(L.ideas || []).map(p => `<li>${esc(p)}</li>`).join("")}</ul>
    <div class="tryit"><b>Try it in the model</b>${esc(L.tryIt)}</div>
    ${quizHTML(t, L)}
    <h3>Sources</h3><ol class="src">${src.map(([n, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a></li>`).join("")}</ol>
    <p class="nextup">${level !== "frontier" ? `Ready for more? <button class="lvup" data-lv="${LEVELS[LEVELS.findIndex(l => l[0] === level) + 1][0]}">Go to ${LEVELS[LEVELS.findIndex(l => l[0] === level) + 1][1]} level →</button>` : "You've reached the frontier: the edge of what anyone knows."}</p>`;
}
function startModel(t) {
  cleanup?.(); cleanup = null; const viz = $("#viz"); viz.innerHTML = "";
  if (t.missing) { viz.innerHTML = `<div class="soonviz"><span>${esc(t.icon)}</span><p>Model coming soon</p></div>`; return; }
  try { const c = t.model(viz, level); cleanup = typeof c === "function" ? c : null; }
  catch (err) { console.error(err); viz.innerHTML = `<div class="soonviz"><p>This model couldn't start in your browser.</p></div>`; }
}
function openTopic(id, lv, keepScroll) {
  const t = TOPICS.find(x => x.id === id); if (!t) return;
  if (lv && LV[lv] && lv !== level) { level = lv; store.set("csai-level", lv); syncLevelUI(); }
  if (!intro.hidden) { intro.hidden = true; intro.classList.add("gone"); }
  $("#map").hidden = true; showTip(null);
  const same = current === t; current = t;
  const file = $("#file"), y = file.scrollTop;
  file.innerHTML = render(t);
  file.scrollTop = keepScroll && same ? Math.min(y, file.scrollHeight) : 0;
  $("#topic").hidden = false; $("#topic").style.setProperty("--c", t.color);
  world?.flyTo(t); world?.setPaused(true);
  startModel(t);
  const h = `#${id}/${level}`; if (location.hash !== h) history.replaceState(null, "", h);
  if (!keepScroll) file.focus({ preventScroll: true });
}
function closeTopic() {
  cleanup?.(); cleanup = null; $("#viz").innerHTML = ""; $("#topic").hidden = true; current = null;
  world?.setPaused(false); world?.home(); history.replaceState(null, "", location.pathname + location.search);
}
$("#file").addEventListener("click", e => {
  const lv = e.target.closest("[data-lv]"); if (lv) { setLevel(lv.dataset.lv); if (lv.classList.contains("lvup")) $("#file").scrollTop = 0; return; }
  const retry = e.target.closest(".retry");
  if (retry && current) { delete quizAll[quizKey(current.id, level)]; store.set("csai-quiz", quizAll); rerenderQuiz(); return; }
  const opt = e.target.closest(".opt"); if (!opt || !current || opt.getAttribute("aria-disabled")) return;
  const qi = +opt.closest(".q").dataset.q, k = quizKey(current.id, level);
  const arr = quizAll[k] || []; if (arr[qi] != null) return; arr[qi] = +opt.dataset.o; quizAll[k] = arr; store.set("csai-quiz", quizAll);
  rerenderQuiz(qi);
});
function rerenderQuiz(focusQ) {
  const old = $("#file .quiz"); if (!old || !current) return;
  const tmp = document.createElement("div"); tmp.innerHTML = quizHTML(current, current.levels[level]); old.replaceWith(tmp.firstElementChild);
  if (focusQ != null) $(`#file .q[data-q="${focusQ}"] .why`)?.setAttribute("tabindex", "-1");
}
const step = d => { const pool = TOPICS, i = pool.indexOf(current); openTopic(pool[(i + d + pool.length) % pool.length].id); };
$("#t-x").addEventListener("click", closeTopic);
$("#t-prev").addEventListener("click", () => step(-1));
$("#t-next").addEventListener("click", () => step(1));
addEventListener("keydown", e => {
  if (e.target.matches?.("input, textarea, select")) return;
  if (e.key === "Escape") { if (current) closeTopic(); else if (!$("#map").hidden) $("#map").hidden = true; else if (!intro.hidden) hideIntro(); }
  if (current && e.key === "ArrowRight" && !e.target.closest?.("#viz")) step(1);
  if (current && e.key === "ArrowLeft" && !e.target.closest?.("#viz")) step(-1);
});
const fromHash = () => {
  const [id, lv] = decodeURIComponent(location.hash.slice(1)).split("/");
  if (id && TOPICS.some(t => t.id === id)) openTopic(id, lv);
  else if (!id && current) closeTopic();
};
addEventListener("hashchange", fromHash); fromHash();
window.__csai = { TOPICS, openTopic, setLevel, ready: true };
