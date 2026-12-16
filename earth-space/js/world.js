// Core to Cosmos: one scene, compressed scales. Earth (cut open) at the origin,
// the Moon nearby, then a little Solar System, a star nursery, an exoplanet system
// and a whole spiral galaxy far out. Each topic is a glowing beacon in its zone.
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ── deterministic 3D value noise
function h3(x, y, z) { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  const L = (a, b, t) => a + (b - a) * t;
  const c = (i, j, k) => h3(xi + i, yi + j, zi + k);
  return L(L(L(c(0, 0, 0), c(1, 0, 0), u), L(c(0, 1, 0), c(1, 1, 0), u), v), L(L(c(0, 0, 1), c(1, 0, 1), u), L(c(0, 1, 1), c(1, 1, 1), u), v), w);
}
function fbm(x, y, z, o = 5) { let s = 0, a = 0.5, f = 1; for (let i = 0; i < o; i++) { s += a * vnoise(x * f, y * f, z * f); f *= 2; a *= 0.5; } return s; }

function glowTexture(inner = "rgba(255,255,255,1)", mid = "rgba(255,255,255,.35)") {
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const g = c.getContext("2d"), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, inner); r.addColorStop(0.18, mid); r.addColorStop(0.5, "rgba(255,255,255,.08)"); r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const GLOW = glowTexture();
const DOT = (() => { const c = document.createElement("canvas"); c.width = c.height = 32; const g = c.getContext("2d"), r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.4, "rgba(255,255,255,.6)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })();

function glowSprite(color, scale, opacity = 1) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false }));
  s.scale.setScalar(scale); return s;
}

// Earth's cut: the wedge between phi = 1.5π and 2π is removed (x<0, z<0 quadrant).
const PHI0 = 0, PHIL = Math.PI * 1.5;
const dirAt = phi => V(-Math.cos(phi), 0, Math.sin(phi));
const ER = 10; // Earth radius in scene units
const LAYERS = [ // [outer radius, inner colour, outer colour]
  [2.3, "#fff6c8", "#ffd36b"],   // inner core
  [5.0, "#ffb347", "#ff7a2f"],   // outer core
  [9.55, "#e0542b", "#7a2a1d"],  // mantle
  [10.0, "#a0795a", "#6c5a48"],  // crust
];

function halfDiskFaces(phi) {
  // half-annulus bands in the cut plane, coloured per layer with a radial gradient
  const d = dirAt(phi), pos = [], col = [], idx = []; const seg = 48; let r0 = 0;
  for (const [r1, ci, co] of LAYERS) {
    const a = new THREE.Color(ci), b = new THREE.Color(co); const base = pos.length / 3;
    for (let i = 0; i <= seg; i++) {
      const th = (i / seg) * Math.PI, sx = Math.sin(th), cy = Math.cos(th);
      for (const [r, c] of [[r0, a], [r1, b]]) { pos.push(d.x * sx * r, cy * r, d.z * sx * r); col.push(c.r, c.g, c.b); }
    }
    for (let i = 0; i < seg; i++) { const k = base + i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    r0 = r1;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
}

function buildEarth(scene) {
  const earth = new THREE.Group(); scene.add(earth);
  // inner spheres glow so you can look down into the wedge
  LAYERS.slice(0, 3).forEach(([r, ci, co], i) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 64, 48, PHI0, PHIL), new THREE.MeshBasicMaterial({ color: i === 0 ? ci : co, side: THREE.BackSide }));
    earth.add(m);
  });
  earth.add(halfDiskFaces(PHI0), halfDiskFaces(PHI0 + PHIL));
  const core = glowSprite("#ffcf7a", 9, 0.9); earth.add(core);

  // surface: continents and oceans from noise
  const sg = new THREE.SphereGeometry(ER, 160, 120, PHI0, PHIL), p = sg.attributes.position, cols = [];
  const ocean = new THREE.Color("#1e6f9a"), deep = new THREE.Color("#123f66"), shore = new THREE.Color("#d9c38f"), green = new THREE.Color("#4f8a43"), dry = new THREE.Color("#a98a58"), ice = new THREE.Color("#f2f5f7"), tmp = new THREE.Color();
  const oceanSpot = V(-0.7, -0.35, 0.62).normalize();
  for (let i = 0; i < p.count; i++) {
    const v = V(p.getX(i), p.getY(i), p.getZ(i)).normalize();
    let n = fbm(v.x * 1.6 + 5, v.y * 1.6, v.z * 1.6 + 2) - 0.5 + 0.06;
    n -= Math.max(0, v.dot(oceanSpot) - 0.75) * 1.4; // keep an open ocean under the ocean beacon
    const lat = Math.abs(v.y);
    if (lat > 0.9) tmp.copy(ice);
    else if (n < -0.02) tmp.copy(deep).lerp(ocean, Math.min(1, (n + 0.25) / 0.23));
    else if (n < 0.0) tmp.copy(shore);
    else tmp.copy(green).lerp(dry, Math.min(1, n * 6 + (lat < 0.35 ? 0.3 : 0)));
    if (n >= 0) { const hgt = 1 + n * 0.06; p.setXYZ(i, p.getX(i) * hgt, p.getY(i) * hgt, p.getZ(i) * hgt); }
    cols.push(tmp.r, tmp.g, tmp.b);
  }
  sg.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3)); sg.computeVertexNormals();
  earth.add(new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, metalness: 0, side: THREE.DoubleSide })));

  // clouds
  const cc = document.createElement("canvas"); cc.width = 512; cc.height = 256; const cg = cc.getContext("2d"), img = cg.createImageData(512, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 512; x++) {
    const lon = (x / 512) * Math.PI * 2, lat = (y / 256) * Math.PI;
    const n = fbm(Math.cos(lon) * Math.sin(lat) * 3 + 9, Math.cos(lat) * 3, Math.sin(lon) * Math.sin(lat) * 3, 5);
    const a = Math.max(0, Math.min(1, (n - 0.5) * 4)); const k = (y * 512 + x) * 4;
    img.data[k] = img.data[k + 1] = img.data[k + 2] = 255; img.data[k + 3] = a * 220;
  }
  cg.putImageData(img, 0, 0);
  const ct = new THREE.CanvasTexture(cc); ct.colorSpace = THREE.SRGBColorSpace;
  const clouds = new THREE.Mesh(new THREE.SphereGeometry(10.55, 96, 64, PHI0, PHIL), new THREE.MeshLambertMaterial({ map: ct, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
  earth.add(clouds);

  // atmosphere: fresnel rim
  const atmo = new THREE.Mesh(new THREE.SphereGeometry(11.6, 96, 64), new THREE.ShaderMaterial({
    uniforms: { c: { value: new THREE.Color("#6fc3ff") } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.BackSide,
    vertexShader: "varying vec3 n; varying vec3 vv; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); n = normalize(normalMatrix*normal); vv = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }",
    fragmentShader: "uniform vec3 c; varying vec3 n; varying vec3 vv; void main(){ float d = abs(dot(n, vv)); float f = pow(smoothstep(0.0, 0.55, d), 1.6) * (1.0 - smoothstep(0.55, 1.0, d) * 0.65); gl_FragColor = vec4(c, f * 0.55); }",
  }));
  earth.add(atmo);
  return { earth, clouds, core };
}

function sphereNoise(r, seg, base, varC, scale, amp = 0.35) {
  const g = new THREE.SphereGeometry(r, seg, seg * 0.75), p = g.attributes.position, cols = [], a = new THREE.Color(base), b = new THREE.Color(varC), t = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)).normalize(); const n = fbm(v.x * scale + 3, v.y * scale, v.z * scale); t.copy(a).lerp(b, Math.min(1, Math.max(0, (n - 0.5) / amp + 0.5))); cols.push(t.r, t.g, t.b); }
  g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3)); return g;
}

function orbitLine(r, color, opacity = 0.25) {
  const pts = []; for (let i = 0; i <= 160; i++) { const a = (i / 160) * Math.PI * 2; pts.push(V(Math.cos(a) * r, 0, Math.sin(a) * r)); }
  return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color, transparent: true, opacity }));
}

function buildStar(color, r, glow) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(sphereNoise(r, 48, color, "#ffffff", 4, 0.5), new THREE.MeshBasicMaterial({ vertexColors: true })));
  g.add(glowSprite(color, r * glow, 0.9), glowSprite(color, r * glow * 2.4, 0.35));
  return g;
}

const SUN = V(-190, 20, -150), NEB = V(260, 90, -520), EXO = V(420, -60, -260), GAL = V(-200, 380, -1600);

function buildSolar(scene) {
  const g = new THREE.Group(); g.position.copy(SUN); g.rotation.x = 0.18; scene.add(g);
  g.add(buildStar("#ffbf47", 13, 4.2));
  const light = new THREE.PointLight("#fff2d8", 3, 0, 0); g.add(light);
  const P = [ // radius, size, base, var, speed
    [24, 1.1, "#9c8f84", "#6e655e", 1.6], [33, 1.9, "#e8c58c", "#c79a5b", 1.2], [44, 2.0, "#3a7fc1", "#5aa36b", 1], [55, 1.5, "#c4553a", "#8a3a2a", 0.8],
    [76, 5.0, "#d9b58a", "#a0704a", 0.45], [97, 4.2, "#e8d49a", "#b89a5f", 0.33], [114, 3.0, "#9fe0e8", "#6fb6c9", 0.24], [128, 2.9, "#4f72e0", "#3a52a8", 0.18],
  ];
  const planets = P.map(([r, s, a, b, sp], i) => {
    g.add(orbitLine(r, "#ffe8b0", 0.18));
    const m = new THREE.Mesh(sphereNoise(s, 32, a, b, i > 3 ? 1.2 : 3), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }));
    if (i === 5) { const ring = new THREE.Mesh(new THREE.RingGeometry(s * 1.4, s * 2.3, 64), new THREE.MeshBasicMaterial({ color: "#e6d3a3", side: THREE.DoubleSide, transparent: true, opacity: 0.6 })); ring.rotation.x = Math.PI / 2.4; m.add(ring); }
    g.add(m); return { m, r, sp, a0: i * 1.7 };
  });
  // asteroid belt
  const N = 1500, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const a = Math.random() * Math.PI * 2, r = 63 + (Math.random() - 0.5) * 7; pos.set([Math.cos(a) * r, (Math.random() - 0.5) * 1.5, Math.sin(a) * r], i * 3); }
  const bg = new THREE.BufferGeometry(); bg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const belt = new THREE.Points(bg, new THREE.PointsMaterial({ color: "#bfae94", size: 0.6, map: DOT, transparent: true, depthWrite: false })); g.add(belt);
  return { group: g, planets, belt };
}

function buildNebula(scene) {
  const g = new THREE.Group(); g.position.copy(NEB); scene.add(g);
  const N = 9000, pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
  const pal = ["#ff6fae", "#ff9ec7", "#7a5cff", "#4fd1ff", "#ffb08a"].map(c => new THREE.Color(c));
  for (let i = 0; i < N; i++) {
    let x, y, z, n; do { x = (Math.random() - 0.5) * 2; y = (Math.random() - 0.5) * 2; z = (Math.random() - 0.5) * 2; n = fbm(x * 1.6 + 4, y * 1.6, z * 1.6); } while (x * x + y * y + z * z > 1 || n < 0.5 + Math.random() * 0.12);
    pos.set([x * 85, y * 60, z * 55], i * 3);
    const c = pal[Math.floor(n * 37) % pal.length].clone().lerp(pal[(Math.floor(n * 13) + 1) % pal.length], Math.random()); col.set([c.r, c.g, c.b], i * 3);
  }
  const ng = new THREE.BufferGeometry(); ng.setAttribute("position", new THREE.BufferAttribute(pos, 3)); ng.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.add(new THREE.Points(ng, new THREE.PointsMaterial({ size: 9, map: GLOW, vertexColors: true, transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false })));
  // newborn stars and stars at different ages
  [["#bfe3ff", 3, -30, 10, 5], ["#ffffff", 2, 12, -8, 18], ["#cfe8ff", 2.4, 30, 18, -10], ["#ff8a5c", 6, -60, -20, 30], ["#e8f4ff", 1, 55, -25, 0], ["#ffd27a", 2.6, 0, 30, -20]].forEach(([c, r, x, y, z]) => {
    const s = buildStar(c, r, 5); s.position.set(x, y, z); g.add(s);
  });
  return { group: g };
}

function buildExo(scene) {
  const g = new THREE.Group(); g.position.copy(EXO); g.rotation.set(0.35, 0, 0.1); scene.add(g);
  g.add(buildStar("#ff8a4c", 6, 4.5));
  const L = new THREE.PointLight("#ffcf9a", 2.5, 0, 0); g.add(L);
  const hz = new THREE.Mesh(new THREE.RingGeometry(20, 30, 96), new THREE.MeshBasicMaterial({ color: "#7ef0c8", transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false }));
  hz.rotation.x = -Math.PI / 2; g.add(hz);
  const P = [[12, 1.2, "#b0705a", "#704030", 1.4], [25, 1.7, "#3f8fc9", "#5ab37a", 0.8], [40, 3.4, "#d2b28a", "#9a7a5a", 0.45]];
  const planets = P.map(([r, s, a, b, sp], i) => { g.add(orbitLine(r, "#ffd2b0", 0.2)); const m = new THREE.Mesh(sphereNoise(s, 32, a, b, 2.5), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 })); g.add(m); return { m, r, sp, a0: i * 2.1 }; });
  return { group: g, planets };
}

function buildGalaxy(scene) {
  const g = new THREE.Group(); g.position.copy(GAL); g.rotation.set(1.05, 0.2, 0.3); scene.add(g);
  const N = 70000, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), arms = 4, R = 420;
  const coreC = new THREE.Color("#ffe2a8"), armC = new THREE.Color("#8fb8ff"), pinkC = new THREE.Color("#ff8fc8"), t = new THREE.Color();
  for (let i = 0; i < N; i++) {
    const rr = Math.pow(Math.random(), 1.6), r = rr * R, arm = (i % arms) / arms * Math.PI * 2;
    const spin = r * 0.012, sc = (1 - rr * 0.5) * 0.55;
    const a = arm + spin + (Math.random() - 0.5) * sc * (rr < 0.12 ? 6 : 1);
    const spread = (Math.random() - 0.5) * (18 + 40 * (1 - rr));
    pos.set([Math.cos(a) * r + (Math.random() - 0.5) * 18, spread * (rr < 0.15 ? 1.2 : 0.35), Math.sin(a) * r + (Math.random() - 0.5) * 18], i * 3);
    t.copy(coreC).lerp(armC, Math.min(1, rr * 2.2)); if (Math.random() < 0.06 && rr > 0.25) t.copy(pinkC);
    col.set([t.r, t.g, t.b], i * 3);
  }
  const gg = new THREE.BufferGeometry(); gg.setAttribute("position", new THREE.BufferAttribute(pos, 3)); gg.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const pts = new THREE.Points(gg, new THREE.PointsMaterial({ size: 3.2, map: DOT, vertexColors: true, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }));
  g.add(pts, glowSprite("#ffd9a0", 260, 0.7));
  return { group: g };
}

function buildStarfield(scene) {
  const N = 7000, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), c = new THREE.Color();
  for (let i = 0; i < N; i++) {
    const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, r = 3500 + Math.random() * 800, s = Math.sqrt(1 - u * u);
    pos.set([Math.cos(a) * s * r, u * r, Math.sin(a) * s * r], i * 3);
    c.setHSL(Math.random() < 0.5 ? 0.6 : 0.08, 0.5, 0.75 + Math.random() * 0.25); col.set([c.r, c.g, c.b], i * 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: false, vertexColors: true, map: DOT, transparent: true, depthWrite: false })));
}

// where each zone's beacon sits
const onSurface = (x, y, z, r) => V(x, y, z).normalize().multiplyScalar(r);
const ZONE_POS = {
  mantle: dirAt(PHI0 + PHIL).multiplyScalar(Math.sin(1.25) * 7.2).add(V(0, Math.cos(1.25) * 7.2, 0)),
  crust: dirAt(PHI0).multiplyScalar(Math.sin(0.62) * 9.75).add(V(0, Math.cos(0.62) * 9.75, 0)),
  ocean: onSurface(-0.7, -0.35, 0.62, 10.15),
  clouds: onSurface(-0.25, 0.55, 0.8, 10.9),
  atmosphere: onSurface(0.55, 0.8, -0.25, 12.6),
  solar: SUN.clone().add(V(0, 24, 0)),
  stars: NEB.clone().add(V(-6, 8, 30)),
  galaxy: GAL.clone().add(V(0, 40, 0)),
  exo: EXO.clone().add(V(0, 14, 0)),
};

// scale-rail stops: where the camera looks from
export const STOPS = [
  { key: "core", name: "Core", target: V(0, 0, 0), cam: V(-17, 9, -17), zones: ["mantle"] },
  { key: "crust", name: "Crust", target: ZONE_POS.crust.clone().multiplyScalar(0.9), cam: V(-17, 12, 6), zones: ["crust"] },
  { key: "ocean", name: "Ocean", target: ZONE_POS.ocean.clone(), cam: ZONE_POS.ocean.clone().multiplyScalar(2.1).add(V(-4, 4, 4)), zones: ["ocean"] },
  { key: "sky", name: "Sky", target: V(0, 2, 0), cam: V(-26, 22, 26), zones: ["clouds", "atmosphere"] },
  { key: "solar", name: "Solar System", target: SUN.clone(), cam: SUN.clone().add(V(130, 110, 180)), zones: ["solar"] },
  { key: "stars", name: "Stars", target: NEB.clone(), cam: NEB.clone().add(V(-60, 40, 210)), zones: ["stars"] },
  { key: "exo", name: "Other worlds", target: EXO.clone(), cam: EXO.clone().add(V(-40, 45, 80)), zones: ["exo"] },
  { key: "galaxy", name: "Galaxy", target: GAL.clone(), cam: GAL.clone().add(V(250, 520, 820)), zones: ["galaxy"] },
];
export const stopForZone = z => STOPS.findIndex(s => s.zones.includes(z));

export function createWorld(canvas, topics, { onPick, onHover } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene(); scene.background = new THREE.Color("#04070f");
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 9000);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true; controls.dampingFactor = 0.07; controls.autoRotate = !reduced; controls.autoRotateSpeed = 0.35;

  scene.add(new THREE.HemisphereLight("#cfe3ff", "#20160f", 0.55));
  const sunLight = new THREE.DirectionalLight("#fff1dc", 2.6); sunLight.position.copy(SUN).normalize().multiplyScalar(50); scene.add(sunLight);

  buildStarfield(scene);
  const { earth, clouds, core } = buildEarth(scene);
  const moon = new THREE.Mesh(sphereNoise(2.7, 48, "#bdb8b0", "#6f6b66", 3), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }));
  scene.add(moon);
  const solar = buildSolar(scene), neb = buildNebula(scene), exo = buildExo(scene), gal = buildGalaxy(scene);

  // beacons
  const beacons = topics.map(t => {
    const g = new THREE.Group(); g.position.copy(ZONE_POS[t.zone] || V(0, 0, 0));
    const halo = glowSprite(t.color, 1, 0.95), core = glowSprite("#ffffff", 0.4, 1);
    g.add(halo, core); scene.add(g); halo.userData.topic = t; core.userData.topic = t;
    return { t, g, halo, core };
  });
  const pickables = beacons.flatMap(b => [b.halo, b.core]);

  // camera stops and flights
  let stopIdx = 0, flight = null; const stopFns = [];
  function setStopLimits(i) { const s = STOPS[i], d = s.cam.distanceTo(s.target); controls.minDistance = d * 0.25; controls.maxDistance = d * 2.6; }
  function jump(i) { const s = STOPS[i]; camera.position.copy(s.cam); controls.target.copy(s.target); stopIdx = i; setStopLimits(i); stopFns.forEach(f => f(i)); }
  function flyTo(i, cam, target) {
    const s = STOPS[i]; cam = cam || s.cam; target = target || s.target;
    controls.minDistance = 0; controls.maxDistance = Infinity;
    flight = { t: 0, dur: reduced ? 0.01 : 2.2, p0: camera.position.clone(), q0: controls.target.clone(), p1: cam.clone(), q1: target.clone(), i };
    stopIdx = i; stopFns.forEach(f => f(i));
  }
  jump(0);

  // picking
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(); let down = null, hover = null;
  const pick = e => { const r = canvas.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera); const hit = ray.intersectObjects(pickables, false)[0]; return hit && visibleTopic(hit.object.userData.topic) ? hit.object.userData.topic : null; };
  canvas.addEventListener("pointerdown", e => { down = [e.clientX, e.clientY]; if (flight) { flight = null; setStopLimits(stopIdx); } });
  canvas.addEventListener("pointerup", e => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6) { const t = pick(e); if (t) onPick?.(t); } down = null; });
  canvas.addEventListener("pointermove", e => { const t = pick(e); if (t !== hover) { hover = t; canvas.style.cursor = t ? "pointer" : "grab"; onHover?.(t); } });

  // occlusion by the Earth (analytic ray-sphere test)
  const tmp = new THREE.Vector3();
  function visibleTopic(t) { const b = beacons.find(x => x.t === t); return b && !occluded(b.g.position); }
  function occluded(p) {
    const o = camera.position, d = tmp.copy(p).sub(o), L = d.length(); d.divideScalar(L);
    const b = o.dot(d), c = o.lengthSq() - (ER * 0.98) ** 2, disc = b * b - c; if (disc < 0) return false;
    const tHit = -b - Math.sqrt(disc); return tHit > 0 && tHit < L - 0.6;
  }

  const frameFns = []; let paused = false, W = 1, H = 1;
  function resize() { W = canvas.clientWidth; H = canvas.clientHeight; renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix(); }
  addEventListener("resize", resize); resize();

  const clock = new THREE.Clock(); let T = 0;
  renderer.setAnimationLoop(() => {
    if (paused) return;
    const dt = Math.min(0.05, clock.getDelta()); const k = reduced ? 0.15 : 1; T += dt * k;
    if (flight) {
      flight.t += dt / flight.dur; const u = Math.min(1, flight.t), e = u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2;
      // arc outward a little so long flights feel like a journey
      const lift = Math.sin(u * Math.PI) * flight.p0.distanceTo(flight.p1) * 0.12;
      camera.position.lerpVectors(flight.p0, flight.p1, e).y += lift; controls.target.lerpVectors(flight.q0, flight.q1, e);
      if (u >= 1) { setStopLimits(flight.i); flight = null; }
    }
    clouds.rotation.y = T * 0.02;
    core.material.opacity = 0.75 + Math.sin(T * 2) * 0.15;
    moon.position.set(Math.cos(T * 0.05 + 2) * 30, 5, Math.sin(T * 0.05 + 2) * 30);
    solar.planets.forEach(p => { const a = p.a0 + T * p.sp * 0.12; p.m.position.set(Math.cos(a) * p.r, 0, Math.sin(a) * p.r); p.m.rotation.y = T; });
    solar.belt.rotation.y = T * 0.01;
    exo.planets.forEach(p => { const a = p.a0 + T * p.sp * 0.2; p.m.position.set(Math.cos(a) * p.r, 0, Math.sin(a) * p.r); });
    neb.group.rotation.y = T * 0.01; gal.group.rotation.y += dt * k * 0.01;
    beacons.forEach((b, i) => {
      const d = camera.position.distanceTo(b.g.position), s = d * 0.045 * (1 + Math.sin(T * 2.4 + i) * 0.12) * (b.t === hover ? 1.35 : 1);
      b.halo.scale.setScalar(s); b.core.scale.setScalar(s * 0.28);
      const vis = !occluded(b.g.position); b.halo.visible = b.core.visible = vis;
    });
    controls.update(); renderer.render(scene, camera);
    frameFns.forEach(f => f());
  });

  const pv = new THREE.Vector3();
  return {
    stops: STOPS,
    get stop() { return stopIdx; },
    flyToStop: i => flyTo(i),
    flyToTopic(t) {
      const i = stopForZone(t.zone), p = ZONE_POS[t.zone];
      const s = STOPS[i], dir = s.cam.clone().sub(s.target), d = dir.length() * (t.zone === "galaxy" || t.zone === "solar" || t.zone === "stars" || t.zone === "exo" ? 0.7 : 0.55);
      flyTo(i, p.clone().add(dir.normalize().multiplyScalar(d)), p.clone());
    },
    home: () => flyTo(stopIdx),
    project(t) {
      const b = beacons.find(x => x.t === t); pv.copy(b.g.position).project(camera);
      const front = pv.z < 1 && Math.abs(pv.x) < 1.1 && Math.abs(pv.y) < 1.1 && !occluded(b.g.position);
      return { x: (pv.x + 1) / 2, y: (1 - pv.y) / 2, front, d: camera.position.distanceTo(b.g.position) };
    },
    onFrame: f => frameFns.push(f),
    onStop: f => stopFns.push(f),
    setPaused(v) { paused = v; if (!v) clock.getDelta(); },
  };
}
