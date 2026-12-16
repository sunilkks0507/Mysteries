// Tiny helpers shared by every interactive model.
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export const C = {
  bg: "#0d262e", ink: "#f3ece0", dim: "rgba(243,236,224,.45)", faint: "rgba(243,236,224,.12)",
  gold: "#ffcf5a", coral: "#ff7a57", sky: "#6fd3ff", leaf: "#8be08b", pink: "#ff9ec7", lilac: "#e7b3ff",
};
export const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

function controlsBar(host) {
  const bar = document.createElement("div"); bar.className = "ctrl"; host.append(bar);
  const api = {
    slider(label, min, max, step, val, on) {
      const w = document.createElement("label"); w.className = "sl";
      const out = document.createElement("output");
      w.innerHTML = `<span>${label}</span>`; const i = document.createElement("input");
      Object.assign(i, { type: "range", min, max, step, value: val });
      const fire = () => { out.textContent = on(+i.value) ?? ""; };
      i.addEventListener("input", fire); w.append(i, out); bar.append(w); fire();
      return { set: v => { i.value = v; fire(); }, get: () => +i.value };
    },
    button(label, on) { const b = document.createElement("button"); b.textContent = label; b.addEventListener("click", () => on(b)); bar.append(b); return b; },
    toggle(labels, on, start = 0) {
      const g = document.createElement("div"); g.className = "seg"; g.setAttribute("role", "radiogroup");
      const bs = labels.map((l, i) => { const b = document.createElement("button"); b.textContent = l; b.setAttribute("role", "radio"); b.onclick = () => set(i); g.append(b); return b; });
      function set(i) { bs.forEach((b, j) => b.setAttribute("aria-checked", i === j)); on(i); }
      bar.append(g); set(start); return { set };
    },
    readout() { const o = document.createElement("div"); o.className = "read"; bar.append(o); return o; },
    el: bar,
  };
  return api;
}

// 2D canvas stage. setup(api) returns frame(t, dt) or nothing.
export function stage2d(host, setup) {
  const wrap = document.createElement("div"); wrap.className = "stagebox";
  const cv = document.createElement("canvas"); wrap.append(cv); host.append(wrap);
  const ctx = cv.getContext("2d"); const ui = controlsBar(host);
  const api = { ctx, cv, ui, w: 0, h: 0, mouse: { x: -1, y: -1, down: false }, onResize: null, dirty: true };
  const ro = new ResizeObserver(() => {
    const d = Math.min(devicePixelRatio, 2); api.w = cv.clientWidth; api.h = cv.clientHeight;
    cv.width = api.w * d; cv.height = api.h * d; ctx.setTransform(d, 0, 0, d, 0, 0); api.onResize?.(); api.dirty = true;
  });
  ro.observe(cv);
  const pt = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  cv.addEventListener("pointermove", e => { Object.assign(api.mouse, pt(e)); api.onMove?.(api.mouse); });
  cv.addEventListener("pointerdown", e => { cv.setPointerCapture(e.pointerId); api.mouse.down = true; Object.assign(api.mouse, pt(e)); api.onDown?.(api.mouse); });
  cv.addEventListener("pointerup", () => { api.mouse.down = false; api.onUp?.(); });
  cv.addEventListener("pointerleave", () => { api.mouse.x = -1; });
  const frame = setup(api);
  let raf, last = performance.now(), t = 0, alive = true;
  const loop = now => {
    if (!alive) return; const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
    if (api.w > 0) frame?.(t, dt); raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  return () => { alive = false; cancelAnimationFrame(raf); ro.disconnect(); };
}

// 3D stage with orbit controls. setup(api) returns frame(t, dt).
export function stage3d(host, setup, { cam = [0, 0, 12] } = {}) {
  const wrap = document.createElement("div"); wrap.className = "stagebox";
  const cv = document.createElement("canvas"); wrap.append(cv); host.append(wrap);
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 500); camera.position.set(...cam);
  const controls = new OrbitControls(camera, cv); controls.enableDamping = true; controls.autoRotate = !reduced; controls.autoRotateSpeed = 1;
  scene.add(new THREE.HemisphereLight("#fff1dd", "#123038", 1.2));
  const dl = new THREE.DirectionalLight("#ffffff", 1.4); dl.position.set(5, 8, 6); scene.add(dl);
  const ui = controlsBar(host);
  const api = { THREE, scene, camera, controls, renderer, ui };
  const ro = new ResizeObserver(() => { const w = cv.clientWidth, h = cv.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); });
  ro.observe(cv);
  const frame = setup(api); const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => { const dt = Math.min(0.05, clock.getDelta()); frame?.(clock.elapsedTime, dt); controls.update(); renderer.render(scene, camera); });
  return () => { renderer.setAnimationLoop(null); ro.disconnect(); controls.dispose(); renderer.dispose(); scene.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); };
}

export const rnd = (a, b) => a + Math.random() * (b - a);
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export function text(ctx, s, x, y, { size = 13, color = C.ink, align = "left", weight = 500, base = "alphabetic" } = {}) {
  ctx.font = `${weight} ${size}px "Inter Tight", system-ui, sans-serif`; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = base; ctx.fillText(s, x, y);
}
export function arrow(ctx, x1, y1, x2, y2, color, w = 2) {
  const a = Math.atan2(y2 - y1, x2 - x1), hl = 7 + w * 2;
  ctx.strokeStyle = ctx.fillStyle = color; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - hl * Math.cos(a - 0.4), y2 - hl * Math.sin(a - 0.4)); ctx.lineTo(x2 - hl * Math.cos(a + 0.4), y2 - hl * Math.sin(a + 0.4)); ctx.fill();
}
export const fmt = n => n.toLocaleString("en-US");

// ── Chemistry helpers ───────────────────────────────────────────
// CPK-ish colours and display radii (in scene units) for common elements.
export const ELEM = {
  H: { c: "#f4f4f4", r: 0.32 }, C: { c: "#3a3f44", r: 0.5 }, N: { c: "#4a7dff", r: 0.48 }, O: { c: "#ff4d4d", r: 0.47 },
  F: { c: "#8ff08f", r: 0.42 }, Cl: { c: "#3ee07a", r: 0.6 }, Br: { c: "#a52a2a", r: 0.66 }, I: { c: "#9400d3", r: 0.72 },
  S: { c: "#ffd23f", r: 0.6 }, P: { c: "#ff9a2e", r: 0.58 }, Na: { c: "#ab5cf2", r: 0.7 }, K: { c: "#8f40d4", r: 0.8 },
  Mg: { c: "#8aff00", r: 0.65 }, Ca: { c: "#3dff6a", r: 0.75 }, Fe: { c: "#e06633", r: 0.62 }, Cu: { c: "#c88033", r: 0.6 },
  Zn: { c: "#7d80b0", r: 0.6 }, Li: { c: "#cc80ff", r: 0.62 }, He: { c: "#d9ffff", r: 0.3 }, Ne: { c: "#b3e3f5", r: 0.34 },
  Ar: { c: "#80d1e3", r: 0.4 }, Si: { c: "#f0c8a0", r: 0.62 }, Al: { c: "#bfa6a6", r: 0.65 }, Au: { c: "#ffd123", r: 0.65 },
  Ag: { c: "#c0c0c0", r: 0.65 }, Pt: { c: "#d0d0e0", r: 0.65 }, Co: { c: "#f090a0", r: 0.6 }, Ni: { c: "#50d050", r: 0.6 },
  e: { c: "#6fd3ff", r: 0.12 },
};
// Build a ball-and-stick molecule. atoms: [[symbol, x, y, z], ...]; bonds: [[i, j, order=1], ...]
// Returns a THREE.Group with userData.atoms (meshes) so you can animate them.
export function molecule(THREE, atoms, bonds = [], { scale = 1, stick = 0.09 } = {}) {
  const g = new THREE.Group(); const meshes = [];
  const sph = new THREE.SphereGeometry(1, 24, 16), cyl = new THREE.CylinderGeometry(1, 1, 1, 12);
  atoms.forEach(([el, x, y, z]) => {
    const e = ELEM[el] || { c: "#ff00ff", r: 0.5 };
    const m = new THREE.Mesh(sph, new THREE.MeshStandardMaterial({ color: e.c, roughness: 0.35, metalness: 0.05 }));
    m.scale.setScalar(e.r * scale); m.position.set(x, y, z); m.userData.el = el; g.add(m); meshes.push(m);
  });
  const up = new THREE.Vector3(0, 1, 0);
  bonds.forEach(([i, j, order = 1]) => {
    const a = meshes[i].position, b = meshes[j].position, d = new THREE.Vector3().subVectors(b, a), L = d.length();
    const q = new THREE.Quaternion().setFromUnitVectors(up, d.clone().normalize());
    const side = new THREE.Vector3(1, 0, 0).applyQuaternion(q).multiplyScalar(stick * 1.6);
    for (let k = 0; k < order; k++) {
      const off = side.clone().multiplyScalar(k - (order - 1) / 2);
      const s = new THREE.Mesh(cyl, new THREE.MeshStandardMaterial({ color: "#cfc8bd", roughness: 0.5 }));
      s.scale.set(stick, L, stick); s.quaternion.copy(q); s.position.copy(a).addScaledVector(d, 0.5).add(off); g.add(s);
    }
  });
  g.userData.atoms = meshes; return g;
}
// A text sprite for 3D labels.
export function label3d(THREE, str, { color = "#f3ece0", size = 0.5, bg = "rgba(8,26,32,.7)" } = {}) {
  const cv = document.createElement("canvas"), ctx = cv.getContext("2d"), fs = 48;
  ctx.font = `600 ${fs}px "Inter Tight", system-ui, sans-serif`; const w = Math.ceil(ctx.measureText(str).width) + 28;
  cv.width = w; cv.height = fs + 22; ctx.font = `600 ${fs}px "Inter Tight", system-ui, sans-serif`;
  ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(0, 0, w, cv.height, 18); ctx.fill();
  ctx.fillStyle = color; ctx.textBaseline = "middle"; ctx.fillText(str, 14, cv.height / 2 + 2);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
  sp.scale.set(size * w / cv.height, size, 1); sp.renderOrder = 10; return sp;
}
