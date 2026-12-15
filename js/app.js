import { MYSTERIES, FIELDS } from "./data.js";
import { createIsland } from "./island.js";
import { cracked } from "./visuals-cracked.js";
import { open } from "./visuals-open.js";

const VIS = { ...cracked, ...open };
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const SHORT = {
  "protein-folding": "Protein folding", "superbug-tails": "Superbug gene rides", "ai-antibiotics": "AI-made antibiotics", "crispr-like-art": "A CRISPR cousin",
  herculaneum: "Vesuvius scrolls", "unit-distance": "Erdős unit distance", "erdos-wave": "Erdős landslide", gluon: "'Impossible' gluons",
  "fluid-blowups": "Fluid glitches", alphaevolve: "48 multiplications", "sphere-packing": "Sphere packing", "dusty-plasma": "Unequal forces",
  potts: "Frustrated magnets", gnome: "2.2M crystals", "oct-claims": "Three big claims", riemann: "Riemann Hypothesis", "p-vs-np": "P vs NP",
  "navier-stokes": "Navier–Stokes", collatz: "Collatz", "twin-primes": "Twin primes", "dark-matter": "Dark matter", "dark-energy": "Dark energy",
  "hubble-tension": "Hubble tension", antimatter: "Missing antimatter", "quantum-gravity": "Quantum gravity", superconductors: "Superconductors",
  "origin-of-life": "Origin of life", consciousness: "Consciousness", aging: "Aging", sleep: "Why we sleep",
};
const ORDER = [...MYSTERIES.filter(m => m.kind !== "open"), ...MYSTERIES.filter(m => m.kind === "open")];
const KIND = { cracked: ["Cracked with AI", "st-cracked"], claim: ["Claimed, under review", "st-claim"], open: ["Still unsolved", "st-open"] };

// counts
$("#n-all").textContent = MYSTERIES.length;
$("#n-cracked").textContent = MYSTERIES.filter(m => m.kind !== "open").length;
$("#n-open").textContent = MYSTERIES.filter(m => m.kind === "open").length;

// ── the island
let island = null, filterKind = "all";
const labels = $("#labels"), tip = $("#tip");
const labEls = new Map(), regionEls = new Map();
try {
  island = createIsland($("#sea"), MYSTERIES, {
    onPick: m => openCase(m.id),
    onHover: (m, e) => showTip(m, e),
  });
} catch (err) {
  console.error(err);
  $("#intro .how").textContent = "Your browser couldn't start the 3D island (WebGL is off or unsupported). The logbook still has every mystery and model.";
}

MYSTERIES.forEach(m => {
  const d = document.createElement("div"); d.className = `lab ${m.kind}`; d.textContent = SHORT[m.id] || m.title;
  d.addEventListener("click", () => openCase(m.id)); d.addEventListener("pointerenter", e => showTip(m, e)); d.addEventListener("pointerleave", () => showTip(null));
  labels.append(d); labEls.set(m, d);
});
Object.entries(FIELDS).forEach(([k, f]) => { const d = document.createElement("div"); d.className = "region"; d.textContent = f.name; d.style.color = f.color; labels.append(d); regionEls.set(k, d); });

function showTip(m, e) {
  labEls.forEach((el, k) => el.classList.toggle("hot", k === m));
  if (!m) { tip.style.opacity = 0; return; }
  tip.innerHTML = `<small>${esc(KIND[m.kind][0])} · ${esc(FIELDS[m.field].name)} · ${esc(m.year)}</small><b>${esc(m.title)}</b>${esc(m.hook)}`;
  const x = Math.min(innerWidth - 340, e.clientX + 16), y = Math.min(innerHeight - tip.offsetHeight - 10, e.clientY + 16);
  tip.style.left = x + "px"; tip.style.top = y + "px"; tip.style.opacity = 1;
}
$("#sea").addEventListener("pointerleave", () => showTip(null));

island?.onFrame(() => {
  const W = innerWidth, H = innerHeight, placed = [];
  const fits = (x, y, w, h) => { if (placed.some(r => x < r[0] + r[2] && x + w > r[0] && y < r[1] + r[3] && y + h > r[1])) return false; placed.push([x, y, w, h]); return true; };
  const items = [...labEls].map(([m, el]) => ({ m, el, p: island.project(m) })).sort((a, b) => a.p.z - b.p.z);
  items.forEach(({ m, el, p }) => {
    const want = p.front && (filterKind === "all" || (filterKind === "open") === (m.kind === "open"));
    const x = p.x * W, y = p.y * H, w = (el._w ||= el.offsetWidth || 90), h = 24;
    const vis = want && (el.classList.contains("hot") || fits(x - w / 2, y - h, w, h));
    el.style.opacity = vis ? 1 : 0; el.style.pointerEvents = vis ? "auto" : "none";
    el.style.left = x + "px"; el.style.top = y + "px";
  });
  regionEls.forEach((el, k) => { const p = island.fieldAnchor(k), x = p.x * W, y = p.y * H, w = (el._w ||= el.offsetWidth || 110); const vis = p.front && fits(x - w / 2, y - 14, w, 28); el.style.opacity = vis ? 0.85 : 0; el.style.left = x + "px"; el.style.top = y + "px"; });
});

// ── filters
document.querySelectorAll("#dock .seg button").forEach(b => b.addEventListener("click", () => {
  document.querySelectorAll("#dock .seg button").forEach(x => x.setAttribute("aria-checked", x === b));
  filterKind = b.dataset.f;
  island?.filter(m => filterKind === "all" || (filterKind === "open") === (m.kind === "open"));
}));

// ── intro
const intro = $("#intro");
$("#btn-sail").addEventListener("click", () => { intro.classList.add("gone"); setTimeout(() => (intro.hidden = true), 600); });
$("#btn-log2").addEventListener("click", () => { $("#btn-sail").click(); openLog(); });

// ── logbook
const groups = [["Cracked with AI's help", m => m.kind === "cracked"], ["Big claims, still being checked", m => m.kind === "claim"], ["Still unsolved", m => m.kind === "open"]];
$("#loglist").innerHTML = groups.map(([h, f]) => `<h3>${h}</h3>` + MYSTERIES.filter(f).map(m =>
  `<button class="entry" data-id="${m.id}"><em style="color:${FIELDS[m.field].color}">${esc(FIELDS[m.field].name)} · ${esc(m.year)}</em><strong>${esc(m.title)}</strong><span>${esc(m.hook)}</span></button>`).join("")).join("");
$("#loglist").addEventListener("click", e => { const b = e.target.closest(".entry"); if (b) openCase(b.dataset.id); });
function openLog() { $("#log").hidden = false; $("#log-x").focus(); }
$("#btn-log").addEventListener("click", () => ($("#log").hidden ? openLog() : ($("#log").hidden = true)));
$("#log-x").addEventListener("click", () => ($("#log").hidden = true));
$("#btn-rand").addEventListener("click", () => openCase(MYSTERIES[(Math.random() * MYSTERIES.length) | 0].id));

// ── case files
let cleanup = null, current = null;
function render(m) {
  const [kl, kc] = KIND[m.kind], f = FIELDS[m.field];
  const howTitle = m.kind === "open" ? "Why it's still stuck" : m.kind === "claim" ? "What was done" : "How AI cracked it";
  return `
    <div class="tagline"><span class="stampbox ${kc}">${kl}</span><span class="pill" style="background:${f.color}">${esc(f.name)}</span><span>${esc(m.year)}</span></div>
    <h2 id="case-h">${esc(m.title)}</h2>
    <p class="hook">${esc(m.hook)}</p>
    <p class="who">${esc(m.who)}</p>
    <p class="analogy"><b>Picture it like this</b>${esc(m.analogy)}</p>
    <h3>The story</h3>${m.story.map(p => `<p>${esc(p)}</p>`).join("")}
    <h3>${howTitle}</h3><p>${esc(m.how)}</p>
    <h3>Why it matters</h3><p>${esc(m.matters)}</p>
    <h3>The honest catch</h3><p class="caveat">${esc(m.caveat)}</p>
    <h3>Sources</h3><ol>${m.sources.map(([t, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join("")}</ol>`;
}
function openCase(id) {
  const m = MYSTERIES.find(x => x.id === id); if (!m) return;
  if (!intro.hidden) { intro.hidden = true; }
  $("#log").hidden = true; showTip(null);
  cleanup?.(); const viz = $("#viz"); viz.innerHTML = "";
  $("#file").innerHTML = render(m); $("#file").scrollTop = 0;
  $("#case").hidden = false; current = m;
  island?.flyTo(m); island?.setPaused(true);
  try { cleanup = VIS[m.visual]?.(viz) ?? null; } catch (err) { console.error(err); viz.textContent = "This model couldn't start in your browser."; }
  if (location.hash.slice(1) !== id) history.replaceState(null, "", "#" + id);
  $("#file").focus({ preventScroll: true });
}
function closeCase() {
  cleanup?.(); cleanup = null; $("#viz").innerHTML = ""; $("#case").hidden = true; current = null;
  island?.setPaused(false); island?.home(); history.replaceState(null, "", location.pathname + location.search);
}
const step = d => { const i = ORDER.indexOf(current); openCase(ORDER[(i + d + ORDER.length) % ORDER.length].id); };
$("#c-x").addEventListener("click", closeCase);
$("#c-prev").addEventListener("click", () => step(-1));
$("#c-next").addEventListener("click", () => step(1));
addEventListener("keydown", e => {
  if (e.target.matches?.("input")) return;
  if (e.key === "Escape") { if (current) closeCase(); else $("#log").hidden = true; }
  if (current && e.key === "ArrowRight") step(1);
  if (current && e.key === "ArrowLeft") step(-1);
});
const fromHash = () => { const id = location.hash.slice(1); if (id && MYSTERIES.some(m => m.id === id)) openCase(id); };
addEventListener("hashchange", fromHash); fromHash();
