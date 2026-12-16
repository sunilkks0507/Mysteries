// Shared helpers for every Physics World model (adapted from /js/kit.js, space palette).
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export const C = {
  bg: "#0a1024", ink: "#f3ece0", dim: "rgba(243,236,224,.45)", faint: "rgba(243,236,224,.12)",
  gold: "#ffcf5a", coral: "#ff7a57", sky: "#6fd3ff", leaf: "#8be08b", pink: "#ff9ec7", lilac: "#e7b3ff", violet: "#9b8cff", mint: "#7ff0d0", red: "#ff5d6c",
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
  scene.add(new THREE.HemisphereLight("#fff1dd", "#141a3a", 1.2));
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
