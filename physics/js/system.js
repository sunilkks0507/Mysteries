// The Physics solar system: the Sun is Physics, each topic is a planet.
// Planets orbit with Kepler's third law (period ∝ r^1.5), inner = everyday, outer = frontier.
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const HOME_BASE = new THREE.Vector3(0, 84, 162), HOME_P = HOME_BASE.clone(), HOME_T = new THREE.Vector3(0, -6, 0);
// pull the camera back on narrow screens so all 15 orbits fit
const fitHome = aspect => aspect < 0.75 ? HOME_P.set(0, 255, 185) : HOME_P.copy(HOME_BASE).multiplyScalar(aspect < 1.25 ? 1.4 : 1);

// ── tiny deterministic noise for procedural textures
function hash(x, y, s) { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); }
function vnoise(x, y, s) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y, s, o = 5) { let t = 0, a = 0.5, f = 1; for (let i = 0; i < o; i++) { t += a * vnoise(x * f, y * f, s); f *= 2; a *= 0.5; } return t; }

// planet looks, by topic number
const LOOK = {
  1: "rocky", 2: "lava", 3: "gas", 4: "ocean", 5: "ice", 6: "lava", 7: "storm", 8: "gas", 9: "ocean",
  10: "gas", 11: "cloud", 12: "rocky", 13: "gas", 14: "ice", 15: "hole",
};
const SIZE = { 1: 1.5, 2: 1.7, 3: 2.3, 4: 1.9, 5: 1.7, 6: 2.0, 7: 2.6, 8: 2.9, 9: 2.2, 10: 3.3, 11: 2.4, 12: 2.0, 13: 3.6, 14: 2.4, 15: 2.2 };
const RINGED = new Set([3, 10, 13]);
const MOONS = { 2: 1, 4: 1, 7: 2, 8: 1, 10: 2, 12: 1, 13: 3, 14: 1 };

function planetTexture(look, color, seed) {
  const W = 256, H = 128, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const g = cv.getContext("2d"), img = g.createImageData(W, H), base = new THREE.Color(color), hsl = {};
  base.getHSL(hsl);
  const c = new THREE.Color();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    // sample noise on a cylinder so the texture wraps without a seam
    const a = (x / W) * Math.PI * 2, nx = Math.cos(a) * 1.6, nz = Math.sin(a) * 1.6, ny = (y / H) * 3.2;
    const n = fbm(nx + nz * 0.7 + 4, ny + nz * 0.3, seed), lat = y / H;
    let l = hsl.l, s = hsl.s, h = hsl.h;
    if (look === "gas" || look === "storm") {
      const band = Math.sin(lat * (look === "storm" ? 22 : 16) + n * 4.5);
      l = hsl.l * (0.72 + band * 0.18 + (n - 0.5) * 0.25); h = hsl.h + band * 0.02;
      if (look === "storm") { const sx = x / W - 0.3, sy = lat - 0.62, d = Math.hypot(sx * 2.2, sy * 5); if (d < 0.18) l *= 1.25 - d * 2; }
    } else if (look === "rocky") {
      const cr = fbm(nx * 3, ny * 3, seed + 9, 3);
      l = hsl.l * (0.55 + n * 0.6) * (cr > 0.62 ? 0.72 : 1); s = hsl.s * 0.55;
    } else if (look === "lava") {
      const v = Math.abs(fbm(nx * 2, ny * 2, seed + 3) - 0.5);
      if (v < 0.035) { h = 0.06; s = 1; l = 0.6; } else { l = hsl.l * (0.35 + n * 0.35); s = hsl.s * 0.6; }
    } else if (look === "ocean") {
      const land = n > 0.56; l = land ? hsl.l * 0.8 : hsl.l * (0.62 + n * 0.35); h = land ? hsl.h + 0.12 : hsl.h; s = land ? 0.35 : hsl.s;
      if (lat < 0.08 || lat > 0.92) { l = 0.92; s = 0.1; }
    } else if (look === "ice") {
      const crack = Math.abs(fbm(nx * 3, ny * 3, seed + 5, 4) - 0.5) < 0.02;
      l = Math.min(0.95, hsl.l * 1.05 + n * 0.12) * (crack ? 0.7 : 1); s = hsl.s * 0.6;
    } else { l = hsl.l * (0.7 + n * 0.4); }
    c.setHSL(h, Math.min(1, s), Math.min(0.95, Math.max(0.03, l)));
    const i = (y * W + x) * 4; img.data[i] = c.r * 255; img.data[i + 1] = c.g * 255; img.data[i + 2] = c.b * 255; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = THREE.RepeatWrapping; return tex;
}

function glowTexture(inner = "rgba(255,255,255,1)", mid = "rgba(255,255,255,.25)") {
  const cv = document.createElement("canvas"); cv.width = cv.height = 128; const g = cv.getContext("2d");
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, inner); gr.addColorStop(0.25, mid); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function nebulaTexture() {
  const W = 1024, H = 512, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d");
  g.fillStyle = "#03050f"; g.fillRect(0, 0, W, H);
  const blobs = [["#3a1d6e", 0.18, 0.42], ["#0f3a66", 0.45, 0.55], ["#5a1f4a", 0.7, 0.38], ["#123e57", 0.9, 0.6], ["#2b1a5e", 0.05, 0.6]];
  for (const [col, x, y] of blobs) for (let k = 0; k < 14; k++) {
    const cx = (x + (hash(k, x * 9, 1) - 0.5) * 0.18) * W, cy = (y + (hash(k, y * 7, 2) - 0.5) * 0.25) * H, r = 60 + hash(k, x, 3) * 160;
    const gr = g.createRadialGradient(cx, cy, 0, cx, cy, r); gr.addColorStop(0, col + "55"); gr.addColorStop(1, col + "00");
    g.fillStyle = gr; g.fillRect(cx - r, cy - r, r * 2, r * 2);
  }
  // faint milky band
  const band = g.createLinearGradient(0, H * 0.35, 0, H * 0.65);
  band.addColorStop(0, "rgba(180,170,255,0)"); band.addColorStop(0.5, "rgba(180,170,255,.07)"); band.addColorStop(1, "rgba(180,170,255,0)");
  g.fillStyle = band; g.fillRect(0, 0, W, H);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function createSystem(canvas, meta, { onPick, onHover, onSun }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.3, 3000); camera.position.copy(HOME_P);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true; controls.dampingFactor = 0.06; controls.minDistance = 12; controls.maxDistance = 420;
  controls.autoRotate = !reduced; controls.autoRotateSpeed = 0.18; controls.target.copy(HOME_T); controls.enablePan = false;

  // backdrop: nebula sphere + stars
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1400, 48, 24), new THREE.MeshBasicMaterial({ map: nebulaTexture(), side: THREE.BackSide, depthWrite: false, fog: false }));
  sky.rotation.z = 0.35; scene.add(sky);
  const N = 5000, sp = new Float32Array(N * 3), sc = new Float32Array(N * 3), tint = new THREE.Color();
  for (let i = 0; i < N; i++) {
    const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, r = 500 + Math.random() * 700, q = Math.sqrt(1 - u * u);
    sp.set([Math.cos(a) * q * r, u * r, Math.sin(a) * q * r], i * 3);
    tint.setHSL(0.55 + Math.random() * 0.5, 0.5, 0.75 + Math.random() * 0.25); sc.set([tint.r, tint.g, tint.b], i * 3);
  }
  const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(sp, 3)); sg.setAttribute("color", new THREE.BufferAttribute(sc, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ size: 1.6, vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false, sizeAttenuation: true }));
  scene.add(stars);

  // the Sun
  scene.add(new THREE.AmbientLight("#4a4f7a", 0.55));
  const sunLight = new THREE.PointLight("#fff1d6", 3.2, 0, 0); scene.add(sunLight);
  const sunTex = (() => {
    const W = 256, H = 128, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d"), img = g.createImageData(W, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const a = (x / W) * Math.PI * 2, n = fbm(Math.cos(a) * 3 + 9, (y / H) * 5 + Math.sin(a) * 2, 11, 5), i = (y * W + x) * 4;
      img.data[i] = 255; img.data[i + 1] = 150 + n * 110; img.data[i + 2] = 40 + n * 90; img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const sun = new THREE.Mesh(new THREE.SphereGeometry(7, 48, 32), new THREE.MeshBasicMaterial({ map: sunTex }));
  scene.add(sun);
  const glowMat = new THREE.SpriteMaterial({ map: glowTexture("rgba(255,236,170,1)", "rgba(255,190,90,.35)"), color: "#ffd27a", transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const glow = new THREE.Sprite(glowMat); glow.scale.setScalar(46); scene.add(glow);
  const corona = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture("rgba(255,255,255,.7)", "rgba(255,160,80,.12)"), color: "#ff9a5a", transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.6 }));
  corona.scale.setScalar(110); scene.add(corona);
  const sunHit = new THREE.Mesh(new THREE.SphereGeometry(9, 12, 8), new THREE.MeshBasicMaterial({ visible: false })); sunHit.userData.sun = true; scene.add(sunHit);

  // planets
  const planets = [], pickables = [sunHit];
  const golden = Math.PI * (3 - Math.sqrt(5));
  meta.forEach((m, i) => {
    const r = 15 + i * 5.4 + (i > 5 ? 2 : 0) + (i > 8 ? 2 : 0) + (i > 11 ? 2 : 0);
    const inc = (hash(i, 3, 7) - 0.5) * 0.12, node = hash(i, 5, 2) * Math.PI * 2;
    const pivot = new THREE.Group(); pivot.rotation.set(inc, node, 0); scene.add(pivot);
    // orbit ring
    const pts = []; for (let k = 0; k <= 160; k++) { const a = (k / 160) * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r)); }
    const ringMat = new THREE.LineBasicMaterial({ color: m.color, transparent: true, opacity: 0.16, depthWrite: false });
    const orbit = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), ringMat); pivot.add(orbit);
    // planet body
    const holder = new THREE.Group(); pivot.add(holder);
    const size = SIZE[m.n] || 2, look = LOOK[m.n] || "rocky";
    const body = new THREE.Group(); holder.add(body); let mat;
    if (look === "hole") {
      // a black hole with a glowing accretion disk
      const hole = new THREE.Mesh(new THREE.SphereGeometry(size * 0.75, 32, 24), new THREE.MeshBasicMaterial({ color: "#000000" })); body.add(hole);
      const diskTex = (() => { const cv = document.createElement("canvas"); cv.width = 256; cv.height = 1; const g = cv.getContext("2d"); const gr = g.createLinearGradient(0, 0, 256, 0);
        gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.08, "rgba(255,245,220,1)"); gr.addColorStop(0.3, "rgba(255,170,120,.9)"); gr.addColorStop(0.65, "rgba(200,140,255,.5)"); gr.addColorStop(1, "rgba(120,80,255,0)");
        g.fillStyle = gr; g.fillRect(0, 0, 256, 1); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
      const dg = new THREE.RingGeometry(size * 0.95, size * 2.6, 96, 1), uv = dg.attributes.uv, p = dg.attributes.position, v3 = new THREE.Vector3();
      for (let k = 0; k < p.count; k++) { v3.fromBufferAttribute(p, k); uv.setXY(k, (v3.length() - size * 0.95) / (size * 1.65), 0.5); }
      mat = new THREE.MeshBasicMaterial({ map: diskTex, transparent: true, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
      const disk = new THREE.Mesh(dg, mat); disk.rotation.x = -Math.PI / 2 + 0.35; body.add(disk); body.userData.spin = disk;
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture("rgba(231,179,255,.5)", "rgba(231,179,255,.12)"), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
      halo.scale.setScalar(size * 6); body.add(halo);
    } else if (look === "cloud") {
      // quantum planet: a solid core wrapped in a fuzzy probability cloud
      mat = new THREE.MeshStandardMaterial({ map: planetTexture("gas", m.color, i + 1), roughness: 0.6, emissive: new THREE.Color(m.color), emissiveIntensity: 0.15 });
      body.add(new THREE.Mesh(new THREE.SphereGeometry(size * 0.75, 40, 28), mat));
      const n = 900, cp = new Float32Array(n * 3);
      for (let k = 0; k < n; k++) { const u = Math.random() * 2 - 1, a = Math.random() * 6.283, q = Math.sqrt(1 - u * u), rr = size * (0.9 + Math.abs(Math.random() + Math.random() - 1) * 0.9); cp.set([Math.cos(a) * q * rr, u * rr * (1 + Math.cos(2 * Math.acos(u)) * 0.3), Math.sin(a) * q * rr], k * 3); }
      const cg = new THREE.BufferGeometry(); cg.setAttribute("position", new THREE.BufferAttribute(cp, 3));
      const cloud = new THREE.Points(cg, new THREE.PointsMaterial({ color: "#c9bfff", size: 0.16, transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending, depthWrite: false }));
      body.add(cloud); body.userData.spin = cloud;
    } else {
      mat = new THREE.MeshStandardMaterial({ map: planetTexture(look, m.color, i + 1), roughness: look === "ice" ? 0.35 : 0.85, metalness: 0.0, emissive: new THREE.Color(look === "lava" ? "#ff5a1a" : m.color), emissiveIntensity: look === "lava" ? 0.25 : 0.06 });
      const sphere = new THREE.Mesh(new THREE.SphereGeometry(size, 48, 32), mat); body.add(sphere); body.userData.spin = sphere;
      // thin atmosphere glow
      const atm = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture("rgba(255,255,255,.0)", "rgba(255,255,255,.18)"), color: m.color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.55 }));
      atm.scale.setScalar(size * 3.1); body.add(atm);
    }
    body.rotation.z = (hash(i, 9, 9) - 0.5) * 0.8;
    if (RINGED.has(m.n)) {
      const rg = new THREE.RingGeometry(size * 1.45, size * 2.3, 96, 1), uv = rg.attributes.uv, p = rg.attributes.position, v3 = new THREE.Vector3();
      for (let k = 0; k < p.count; k++) { v3.fromBufferAttribute(p, k); uv.setXY(k, (v3.length() - size * 1.45) / (size * 0.85), 0.5); }
      const cv = document.createElement("canvas"); cv.width = 256; cv.height = 1; const g = cv.getContext("2d");
      for (let x = 0; x < 256; x++) { const a = 0.15 + 0.5 * fbm(x / 18, 1, i) * (x > 12 && x < 244 ? 1 : 0.2); g.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`; g.fillRect(x, 0, 1, 1); }
      const rt = new THREE.CanvasTexture(cv); rt.colorSpace = THREE.SRGBColorSpace;
      const ring = new THREE.Mesh(rg, new THREE.MeshBasicMaterial({ map: rt, color: m.color, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
      ring.rotation.x = -Math.PI / 2 + 0.45; body.add(ring);
    }
    const moons = [];
    for (let k = 0; k < (MOONS[m.n] || 0); k++) {
      const mm = new THREE.Mesh(new THREE.SphereGeometry(0.28 + hash(k, i, 4) * 0.25, 16, 12), new THREE.MeshStandardMaterial({ color: "#cfc8bd", roughness: 1 }));
      holder.add(mm); moons.push({ mesh: mm, r: size * (1.9 + k * 0.7), w: 1.4 / (1 + k * 0.6), ph: k * 2.1, tilt: (hash(k, i, 8) - 0.5) * 0.9 });
    }
    // fat invisible hit target
    const hit = new THREE.Mesh(new THREE.SphereGeometry(Math.max(size * 1.7, 3.4), 10, 8), new THREE.MeshBasicMaterial({ visible: false }));
    hit.userData.m = m; holder.add(hit); pickables.push(hit);
    planets.push({ m, pivot, holder, body, orbit, ringMat, mat, size, r, moons, angle: i * golden * 2.3 + 0.6, w: 0.9 * Math.pow(15 / r, 1.5), available: true });
  });

  // ── picking
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(); let hovered = null, downAt = null;
  function pick(e) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera); const h = ray.intersectObjects(pickables, false)[0];
    return h ? (h.object.userData.sun ? "sun" : h.object.userData.m) : null;
  }
  canvas.addEventListener("pointermove", e => {
    const m = pick(e), pm = m === "sun" ? null : m;
    if (pm !== hovered) { hovered = pm; onHover?.(pm, e); } else if (pm) onHover?.(pm, e);
    canvas.style.cursor = m ? "pointer" : "grab";
  });
  canvas.addEventListener("pointerleave", () => { hovered = null; onHover?.(null); });
  canvas.addEventListener("pointerdown", e => (downAt = [e.clientX, e.clientY]));
  canvas.addEventListener("pointerup", e => {
    if (downAt && Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) < 6) { const m = pick(e); if (m === "sun") onSun?.(); else if (m) onPick(m); }
    downAt = null;
  });

  // ── camera flights
  let flight = null, follow = null;
  const wp = new THREE.Vector3(), tmp = new THREE.Vector3();
  const pOf = m => planets.find(p => p.m.id === (m.id || m));
  function flyTo(m) {
    const p = pOf(m); if (!p) return; p.holder.getWorldPosition(wp);
    const out = tmp.copy(wp).setY(0).normalize();
    const d = p.size * 5 + 6;
    flight = { fromP: camera.position.clone(), toP: new THREE.Vector3(wp.x + out.x * d, wp.y + d * 0.45, wp.z + out.z * d), fromT: controls.target.clone(), toT: wp.clone(), t: 0 };
    follow = p; atHome = false;
  }
  function home() { follow = null; atHome = true; flight = { fromP: camera.position.clone(), toP: HOME_P.clone(), fromT: controls.target.clone(), toT: HOME_T.clone(), t: 0 }; }

  function project(m) {
    const p = pOf(m); if (!p) return { front: false, x: 0, y: 0, z: 1 };
    p.holder.getWorldPosition(tmp); tmp.y += p.size * (LOOK[p.m.n] === "hole" ? 1.6 : 1.25) + 0.6; tmp.project(camera);
    return { x: (tmp.x + 1) / 2, y: (1 - tmp.y) / 2, z: tmp.z, front: tmp.z < 1 };
  }
  function sunAnchor() { tmp.set(0, 10, 0).project(camera); return { x: (tmp.x + 1) / 2, y: (1 - tmp.y) / 2, front: tmp.z < 1 }; }

  // ── level tint: the Sun's glow shifts a little with the chosen depth
  const LEVEL_GLOW = ["#ffd27a", "#ffe2a0", "#ffd0c8", "#ffb8e0"];
  function setLevel(i) { glowMat.color.set(LEVEL_GLOW[i] || LEVEL_GLOW[0]); }

  let paused = false, orbiting = !reduced, highlight = null;
  let atHome = true;
  function resize() { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = camera.aspect < 0.75 ? 68 : 50; camera.updateProjectionMatrix(); fitHome(camera.aspect); if (atHome && !flight) camera.position.copy(HOME_P); }
  new ResizeObserver(resize).observe(canvas); resize();

  const clock = new THREE.Clock(), listeners = [];
  // place planets once so labels are right before the first frame
  planets.forEach(p => p.holder.position.set(Math.cos(p.angle) * p.r, 0, Math.sin(p.angle) * p.r));
  renderer.setAnimationLoop(() => {
    const dt = Math.min(0.05, clock.getDelta());
    if (paused) return;
    const t = clock.elapsedTime;
    sun.rotation.y += dt * 0.05; glow.material.rotation += dt * 0.02;
    corona.scale.setScalar(110 + Math.sin(t * 0.8) * 4);
    for (const p of planets) {
      if (orbiting && p !== follow) p.angle += p.w * dt * 0.12;
      p.holder.position.set(Math.cos(p.angle) * p.r, 0, Math.sin(p.angle) * p.r);
      if (p.body.userData.spin) p.body.userData.spin.rotation.y += dt * (LOOK[p.m.n] === "hole" ? 0.6 : 0.25);
      p.moons.forEach(mo => { const a = t * mo.w + mo.ph; mo.mesh.position.set(Math.cos(a) * mo.r, Math.sin(a) * mo.r * mo.tilt, Math.sin(a) * mo.r); });
      const hot = p.m === hovered || p.m === highlight;
      const s = p.body.scale.x + ((hot ? 1.25 : 1) - p.body.scale.x) * 0.15; p.body.scale.setScalar(s);
      p.ringMat.opacity = !p.available ? 0.05 : hot ? 0.6 : 0.16;
    }
    stars.rotation.y = t * 0.002;
    if (flight) {
      flight.t = Math.min(1, flight.t + dt * 1.1); const e = 1 - Math.pow(1 - flight.t, 3);
      if (follow) { follow.holder.getWorldPosition(wp); flight.toT.copy(wp); }
      camera.position.lerpVectors(flight.fromP, flight.toP, e); controls.target.lerpVectors(flight.fromT, flight.toT, e);
      if (flight.t >= 1) flight = null;
    }
    controls.update(); renderer.render(scene, camera);
    listeners.forEach(fn => fn());
  });

  return {
    flyTo, home, project, sunAnchor, setLevel,
    onFrame: fn => listeners.push(fn),
    setPaused: v => { paused = v; controls.autoRotate = !v && !reduced; if (!v) clock.getDelta(); },
    setOrbiting: v => (orbiting = v),
    setHighlight: m => (highlight = m),
    setAvailable: ids => planets.forEach(p => {
      p.available = ids.has(p.m.id);
      if (!p.available && p.mat) { p.mat.transparent = true; p.mat.opacity = 0.35; }
    }),
  };
}
