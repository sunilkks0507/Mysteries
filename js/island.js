// The Island of Knowledge: solved cases are lighthouses on the shore,
// open mysteries are lanterns drifting in the fog, claims are bottles in the surf.
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { FIELDS } from "./data.js";

const FIELD_ORDER = ["maths", "physics", "chemistry", "biology", "history", "mind"];
const R = 40; // island radius

// small deterministic noise
function hash(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y) { let s = 0, a = 0.5, f = 1; for (let i = 0; i < 5; i++) { s += a * vnoise(x * f, y * f); f *= 2; a *= 0.5; } return s; }
function sectorAngle(field) { return (FIELD_ORDER.indexOf(field) / FIELD_ORDER.length) * Math.PI * 2; }
function coastR(theta) { return R * (0.92 + 0.12 * Math.sin(theta * 3 + 1) + 0.06 * Math.sin(theta * 7)); }
function heightAt(x, z) {
  const r = Math.hypot(x, z), th = Math.atan2(z, x), c = coastR(th);
  const t = 1 - r / c;
  if (t < -0.4) return -3;
  let h = Math.max(-3, t * 7 + (fbm(x * 0.06 + 10, z * 0.06) - 0.5) * 9 * Math.max(0, t + 0.2));
  // mathematics sector gets peaks
  const dm = Math.abs(Math.atan2(Math.sin(th - sectorAngle("maths")), Math.cos(th - sectorAngle("maths"))));
  if (dm < 0.9) h += Math.max(0, t - 0.25) * 22 * (1 - dm / 0.9) * fbm(x * 0.15, z * 0.15);
  return h;
}

export function createIsland(canvas, mysteries, { onPick, onHover }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  const fogCol = new THREE.Color("#1b3c47");
  scene.fog = new THREE.FogExp2(fogCol, 0.0042);

  // dusk sky
  const sky = document.createElement("canvas"); sky.width = 4; sky.height = 512;
  const g = sky.getContext("2d"), grad = g.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, "#0b1e26"); grad.addColorStop(0.55, "#1d4250"); grad.addColorStop(0.78, "#e7a27f"); grad.addColorStop(1, "#1b3c47");
  g.fillStyle = grad; g.fillRect(0, 0, 4, 512);
  const skyTex = new THREE.CanvasTexture(sky); skyTex.colorSpace = THREE.SRGBColorSpace;
  scene.background = skyTex;

  const camera = new THREE.PerspectiveCamera(50, 1, 0.5, 1200);
  camera.position.set(0, 70, 125);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true; controls.dampingFactor = 0.06;
  controls.maxPolarAngle = Math.PI * 0.46; controls.minDistance = 30; controls.maxDistance = 220;
  controls.autoRotate = !matchMedia("(prefers-reduced-motion: reduce)").matches; controls.autoRotateSpeed = 0.25;
  controls.target.set(0, 2, 0);

  scene.add(new THREE.HemisphereLight("#ffe6d2", "#1d4a55", 1.5));
  const sun = new THREE.DirectionalLight("#ffc39a", 2.4); sun.position.set(-80, 40, -60); scene.add(sun);

  // island mesh
  const geo = new THREE.PlaneGeometry(R * 2.6, R * 2.6, 180, 180); geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position, cols = [];
  const sand = new THREE.Color("#d8bf8a"), grass = new THREE.Color("#6f7f43"), rock = new THREE.Color("#8a7d6b"), snow = new THREE.Color("#efe6d6"), deep = new THREE.Color("#1d4a52");
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i), h = heightAt(x, z); pos.setY(i, h);
    const th = Math.atan2(z, x); let fc = null; let best = 9;
    for (const f of FIELD_ORDER) { const d = Math.abs(Math.atan2(Math.sin(th - sectorAngle(f)), Math.cos(th - sectorAngle(f)))); if (d < best) { best = d; fc = f; } }
    let c = h < -0.5 ? deep.clone() : h < 0.9 ? sand.clone() : h < 7 ? grass.clone().lerp(new THREE.Color(FIELDS[fc].color), 0.18) : h < 12 ? rock.clone() : snow.clone();
    c.multiplyScalar(0.92 + fbm(x * 0.3, z * 0.3) * 0.16);
    cols.push(c.r, c.g, c.b);
  }
  geo.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3)); geo.computeVertexNormals();
  scene.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true })));

  // water
  const wgeo = new THREE.PlaneGeometry(900, 900, 120, 120); wgeo.rotateX(-Math.PI / 2);
  const wmat = new THREE.MeshStandardMaterial({ color: "#174a55", roughness: 0.35, metalness: 0.1, transparent: true, opacity: 0.88, flatShading: true });
  const water = new THREE.Mesh(wgeo, wmat); scene.add(water);
  const wbase = Float32Array.from(wgeo.attributes.position.array);

  // markers
  const pickables = [], markers = [];
  const byField = {}; mysteries.forEach(m => (byField[m.field] ??= []).push(m));
  for (const f of Object.keys(byField)) {
    const list = byField[f], a0 = sectorAngle(f);
    const shore = list.filter(m => m.kind !== "open"), sea = list.filter(m => m.kind === "open");
    shore.forEach((m, i) => {
      const th = a0 + (i - (shore.length - 1) / 2) * 0.17;
      const r = coastR(th) * (m.kind === "claim" ? 1.12 : 0.9);
      place(m, Math.cos(th) * r, Math.sin(th) * r);
    });
    sea.forEach((m, i) => {
      const th = a0 + (i - (sea.length - 1) / 2) * 0.2 + 0.05;
      const r = R * (1.55 + (i % 2) * 0.45 + hash(i, a0) * 0.2);
      place(m, Math.cos(th) * r, Math.sin(th) * r);
    });
  }

  function place(m, x, z) {
    const group = new THREE.Group(); const col = new THREE.Color(FIELDS[m.field].color);
    let y = Math.max(0, heightAt(x, z)); let light;
    if (m.kind === "cracked") {
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.4, 7, 12), new THREE.MeshStandardMaterial({ color: "#f4efe6", roughness: 0.6 }));
      tower.position.y = 3.5; group.add(tower);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(1.16, 1.24, 1.2, 12), new THREE.MeshStandardMaterial({ color: col, roughness: 0.5 }));
      band.position.y = 3.2; group.add(band);
      light = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshBasicMaterial({ color: "#fff3cf" }));
      light.position.y = 7.8; group.add(light);
      const beam = new THREE.Mesh(new THREE.ConeGeometry(2.6, 20, 24, 1, true), new THREE.MeshBasicMaterial({ color: "#fff1c4", transparent: true, opacity: 0.05, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
      beam.rotation.z = Math.PI / 2; beam.position.set(10, 7.8, 0);
      const pivot = new THREE.Group(); pivot.position.y = 0; pivot.add(beam); group.add(pivot);
      group.userData.beam = pivot;
    } else if (m.kind === "claim") {
      const bottle = new THREE.Mesh(new THREE.CapsuleGeometry(0.8, 2.2, 6, 12), new THREE.MeshStandardMaterial({ color: "#9fd7c9", transparent: true, opacity: 0.7, roughness: 0.1 }));
      bottle.rotation.z = Math.PI / 2.4; bottle.position.y = 0.6; group.add(bottle);
      light = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 8), new THREE.MeshBasicMaterial({ color: "#fff6dc" }));
      light.position.y = 0.6; group.add(light); y = 0;
    } else {
      light = new THREE.Mesh(new THREE.SphereGeometry(1.5, 20, 14), new THREE.MeshBasicMaterial({ color: "#ff7a57" }));
      light.position.y = 3.2; group.add(light);
      const halo = new THREE.Mesh(new THREE.SphereGeometry(3.2, 20, 14), new THREE.MeshBasicMaterial({ color: "#ff7a57", transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false }));
      halo.position.y = 3.2; group.add(halo); group.userData.halo = halo;
      const buoy = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 1.2, 1.6, 10), new THREE.MeshStandardMaterial({ color: col, roughness: 0.7 }));
      buoy.position.y = 0.6; group.add(buoy); y = 0;
    }
    group.position.set(x, y, z);
    // invisible fat hit target
    const hit = new THREE.Mesh(new THREE.SphereGeometry(m.kind === "cracked" ? 5 : 4.2, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.y = m.kind === "cracked" ? 5 : 2.5; hit.userData.m = m; group.add(hit); pickables.push(hit);
    scene.add(group);
    markers.push({ m, group, light, phase: hash(x, z) * 6.28, base: y });
  }

  // drifting fog motes
  const pts = new THREE.BufferGeometry(), N = 900, arr = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const a = Math.random() * 6.28, r = R * (1.2 + Math.random() * 3); arr.set([Math.cos(a) * r, Math.random() * 18, Math.sin(a) * r], i * 3); }
  pts.setAttribute("position", new THREE.BufferAttribute(arr, 3));
  const motes = new THREE.Points(pts, new THREE.PointsMaterial({ color: "#ffd9c4", size: 0.6, transparent: true, opacity: 0.5, depthWrite: false }));
  scene.add(motes);

  // pointer picking
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(); let hovered = null, downAt = null;
  function pick(e) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera); const hit = ray.intersectObjects(pickables, false).find(h => h.object.parent.visible);
    return hit ? hit.object.userData.m : null;
  }
  canvas.addEventListener("pointermove", e => { const m = pick(e); if (m !== hovered) { hovered = m; canvas.style.cursor = m ? "pointer" : "grab"; onHover?.(m, e); } else if (m) onHover?.(m, e); });
  canvas.addEventListener("pointerdown", e => (downAt = [e.clientX, e.clientY]));
  canvas.addEventListener("pointerup", e => { if (downAt && Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) < 6) { const m = pick(e); if (m) onPick(m); } downAt = null; });

  // camera flights
  let flight = null;
  function flyTo(m) {
    const mk = markers.find(k => k.m === m); if (!mk) return;
    const p = mk.group.position, dir = new THREE.Vector3(p.x, 0, p.z).normalize();
    const to = new THREE.Vector3(p.x + dir.x * 26, 16, p.z + dir.z * 26);
    flight = { fromP: camera.position.clone(), toP: to, fromT: controls.target.clone(), toT: new THREE.Vector3(p.x, 4, p.z), t: 0 };
  }
  function home() { flight = { fromP: camera.position.clone(), toP: new THREE.Vector3(0, 70, 125), fromT: controls.target.clone(), toT: new THREE.Vector3(0, 2, 0), t: 0 }; }

  // labels (projected)
  const tmp = new THREE.Vector3();
  function project(m) { const mk = markers.find(k => k.m === m); tmp.copy(mk.group.position); tmp.y += m.kind === "cracked" ? 10 : 6; tmp.project(camera); return { x: (tmp.x + 1) / 2, y: (1 - tmp.y) / 2, z: tmp.z, front: tmp.z < 1 }; }
  function fieldAnchor(f) { const a = sectorAngle(f); tmp.set(Math.cos(a) * R * 0.45, 9, Math.sin(a) * R * 0.45); tmp.project(camera); return { x: (tmp.x + 1) / 2, y: (1 - tmp.y) / 2, front: tmp.z < 1 }; }

  let paused = false;
  function resize() { const w = canvas.clientWidth, h = canvas.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  new ResizeObserver(resize).observe(canvas); resize();

  const clock = new THREE.Clock(); const wp = wgeo.attributes.position;
  const listeners = [];
  renderer.setAnimationLoop(() => {
    if (paused) return;
    const t = clock.getElapsedTime();
    for (let i = 0; i < wp.count; i++) { const x = wbase[i * 3], z = wbase[i * 3 + 2]; wp.setY(i, Math.sin(x * 0.05 + t * 0.8) * 0.5 + Math.cos(z * 0.07 + t * 0.6) * 0.4); }
    wp.needsUpdate = true; wgeo.computeVertexNormals();
    for (const k of markers) {
      if (k.group.userData.beam) k.group.userData.beam.rotation.y = t * 0.6 + k.phase;
      if (k.m.kind !== "cracked") { k.group.position.y = k.base + Math.sin(t * 1.2 + k.phase) * 0.5; k.group.rotation.z = Math.sin(t + k.phase) * 0.06; }
      if (k.group.userData.halo) k.group.userData.halo.scale.setScalar(1 + Math.sin(t * 2 + k.phase) * 0.12);
      k.light.scale.setScalar(k.m === hovered ? 1.5 : 1);
    }
    motes.rotation.y = t * 0.01;
    if (flight) {
      flight.t = Math.min(1, flight.t + 0.018); const e = 1 - Math.pow(1 - flight.t, 3);
      camera.position.lerpVectors(flight.fromP, flight.toP, e); controls.target.lerpVectors(flight.fromT, flight.toT, e);
      if (flight.t >= 1) flight = null;
    }
    controls.update(); renderer.render(scene, camera);
    listeners.forEach(fn => fn());
  });

  return {
    flyTo, home, project, fieldAnchor,
    filter: fn => markers.forEach(k => { k.group.visible = fn(k.m); }),
    onFrame: fn => listeners.push(fn),
    setPaused: v => { paused = v; controls.autoRotate = !v && !matchMedia("(prefers-reduced-motion: reduce)").matches; },
    stopSpin: () => (controls.autoRotate = false),
  };
}
