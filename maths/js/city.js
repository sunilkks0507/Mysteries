// The Infinite City: 15 maths towers along a spiral road, from counting at
// the centre to infinity at the edge. Each tower has 4 tiers, one per depth
// level (Explorer at street level, Frontier at the top). Filler buildings run
// out into the fog so the city never seems to end.
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// deterministic random
function mulberry(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// spiral road r = A + B·θ
const A = 8, B = 4.4;
const spiralR = th => A + B * th;
const spiralPt = th => new THREE.Vector3(Math.cos(th) * spiralR(th), 0, Math.sin(th) * spiralR(th));

function windowTexture(seed, cols = 6, rows = 12, litChance = 0.55) {
  const rand = mulberry(seed), cv = document.createElement("canvas"); cv.width = 64; cv.height = 128;
  const g = cv.getContext("2d"); g.fillStyle = "#000"; g.fillRect(0, 0, 64, 128);
  const cw = 64 / cols, ch = 128 / rows;
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    if (rand() > litChance) continue;
    const v = 150 + rand() * 105; g.fillStyle = `rgb(${v},${v},${v})`;
    g.fillRect(x * cw + cw * 0.22, y * ch + ch * 0.25, cw * 0.56, ch * 0.5);
  }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.magFilter = THREE.NearestFilter; return tex;
}

function glyphTexture(glyph, color) {
  const cv = document.createElement("canvas"); cv.width = cv.height = 256; const g = cv.getContext("2d");
  const grd = g.createRadialGradient(128, 128, 20, 128, 128, 128);
  grd.addColorStop(0, color + "66"); grd.addColorStop(0.55, color + "22"); grd.addColorStop(1, color + "00");
  g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = color; g.lineWidth = 6; g.beginPath(); g.arc(128, 128, 78, 0, Math.PI * 2); g.stroke();
  g.fillStyle = "rgba(14,16,48,.85)"; g.beginPath(); g.arc(128, 128, 75, 0, Math.PI * 2); g.fill();
  const size = glyph.length > 2 ? 54 : glyph.length > 1 ? 70 : 92;
  g.font = `700 ${size}px "Fraunces", Georgia, serif`; g.textAlign = "center"; g.textBaseline = "middle";
  g.shadowColor = color; g.shadowBlur = 18; g.fillStyle = color; g.fillText(glyph, 128, 134);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}

export function createCity(canvas, topics, levels, { onPick, onHover }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  const fogCol = new THREE.Color("#1a1745");
  scene.fog = new THREE.FogExp2(fogCol, 0.0058);

  // night sky gradient
  const sky = document.createElement("canvas"); sky.width = 4; sky.height = 512;
  const sg = sky.getContext("2d"), grad = sg.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, "#05061a"); grad.addColorStop(0.5, "#14123a"); grad.addColorStop(0.74, "#3a2a6a"); grad.addColorStop(0.86, "#1a1745"); grad.addColorStop(1, "#1a1745");
  sg.fillStyle = grad; sg.fillRect(0, 0, 4, 512);
  const skyTex = new THREE.CanvasTexture(sky); skyTex.colorSpace = THREE.SRGBColorSpace; scene.background = skyTex;

  const HOME_P = new THREE.Vector3(0, 95, 150), HOME_T = new THREE.Vector3(0, 8, 0);
  const camera = new THREE.PerspectiveCamera(50, 1, 0.5, 2000); camera.position.copy(HOME_P);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true; controls.dampingFactor = 0.06; controls.target.copy(HOME_T);
  controls.maxPolarAngle = Math.PI * 0.47; controls.minDistance = 25; controls.maxDistance = 300;
  controls.autoRotate = !reducedMotion(); controls.autoRotateSpeed = 0.35;
  let wantAuto = controls.autoRotate;
  controls.addEventListener("start", () => (controls.autoRotate = wantAuto = false));

  scene.add(new THREE.HemisphereLight("#9a8cff", "#120f30", 0.7));
  const moon = new THREE.DirectionalLight("#cfd8ff", 0.9); moon.position.set(-60, 120, 40); scene.add(moon);

  // ground with a street grid
  const gcv = document.createElement("canvas"); gcv.width = gcv.height = 128; const gg = gcv.getContext("2d");
  gg.fillStyle = "#0b0a24"; gg.fillRect(0, 0, 128, 128); gg.strokeStyle = "#2a2560"; gg.lineWidth = 3; gg.strokeRect(0, 0, 128, 128);
  const gtex = new THREE.CanvasTexture(gcv); gtex.wrapS = gtex.wrapT = THREE.RepeatWrapping; gtex.repeat.set(200, 200); gtex.colorSpace = THREE.SRGBColorSpace;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1800, 1800), new THREE.MeshStandardMaterial({ map: gtex, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; scene.add(ground);

  // place towers along the spiral at equal arc spacing
  const SPACING = 17; let th = 0.9; const thetas = [];
  topics.forEach(() => { thetas.push(th); th += SPACING / spiralR(th); });
  const thEnd = th + 0.6;

  // the road: a glowing ribbon
  const roadPts = []; for (let t = 0; t <= thEnd; t += 0.03) roadPts.push(spiralPt(t).setY(0.08));
  const curve = new THREE.CatmullRomCurve3(roadPts);
  const road = new THREE.Mesh(new THREE.TubeGeometry(curve, 600, 1.4, 4, false), new THREE.MeshBasicMaterial({ color: "#2b2668" }));
  road.scale.y = 0.05; scene.add(road);
  const roadLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(roadPts.map(p => p.clone().setY(0.2))), new THREE.LineBasicMaterial({ color: "#ffcf5a", transparent: true, opacity: 0.75 }));
  scene.add(roadLine);
  // dashes of light travelling along the road
  const DASHES = 60, dashGeo = new THREE.BufferGeometry(), dashPos = new Float32Array(DASHES * 3);
  dashGeo.setAttribute("position", new THREE.BufferAttribute(dashPos, 3));
  const dashes = new THREE.Points(dashGeo, new THREE.PointsMaterial({ color: "#fff0c0", size: 1.4, transparent: true, opacity: 0.9, sizeAttenuation: true }));
  scene.add(dashes);

  // towers
  const towers = [], pickables = [];
  const tierGeo = new THREE.BoxGeometry(1, 1, 1);
  topics.forEach((t, i) => {
    const p = spiralPt(thetas[i]);
    const group = new THREE.Group(); group.position.copy(p); scene.add(group);
    const tierH = 3.2 + t.n * 0.32, width = 6.2 - i * 0.08;
    const tiers = levels.map((lv, k) => {
      const w = width * (1 - k * 0.12);
      const mat = new THREE.MeshStandardMaterial({ color: "#16143a", roughness: 0.7, metalness: 0.2, emissive: new THREE.Color(lv.color), emissiveMap: windowTexture(i * 7 + k + 1, 5, Math.max(6, Math.round(tierH * 1.6)), 0.6), emissiveIntensity: 0.18 });
      const m = new THREE.Mesh(tierGeo, mat); m.scale.set(w, tierH, w); m.position.y = tierH * (k + 0.5); group.add(m);
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(tierGeo), new THREE.LineBasicMaterial({ color: lv.color, transparent: true, opacity: 0.35 }));
      edges.scale.copy(m.scale); edges.position.copy(m.position); group.add(edges);
      m.userData.t = t; pickables.push(m);
      return { m, mat, edges, lv };
    });
    const top = tierH * levels.length;
    // spire
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.5, 4, 6), new THREE.MeshBasicMaterial({ color: t.color }));
    spire.position.y = top + 2; group.add(spire);
    // emblem
    const emblem = new THREE.Sprite(new THREE.SpriteMaterial({ map: glyphTexture(t.glyph, t.color), transparent: true, depthWrite: false, fog: false }));
    emblem.scale.setScalar(9); emblem.position.y = top + 10; emblem.userData.t = t; group.add(emblem); pickables.push(emblem);
    // halo ring on the street
    const ring = new THREE.Mesh(new THREE.RingGeometry(width * 0.8, width * 0.8 + 0.5, 48), new THREE.MeshBasicMaterial({ color: t.color, transparent: true, opacity: 0.6, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.15; group.add(ring);
    towers.push({ t, group, tiers, emblem, ring, top, phase: i * 0.7 });
  });

  // filler buildings, out to the fog
  const rand = mulberry(42), filler = [];
  const towerPts = towers.map(k => k.group.position);
  const nearRoad = (x, z) => {
    const r = Math.hypot(x, z); let a = Math.atan2(z, x); if (a < 0) a += Math.PI * 2;
    for (let k = 0; k < 6; k++) { const t = a + k * Math.PI * 2; if (t > thEnd + 0.3) break; if (Math.abs(spiralR(t) - r) < 4.2) return true; }
    return false;
  };
  const CELL = 8.5, EXT = 70;
  for (let gx = -EXT; gx <= EXT; gx++) for (let gz = -EXT; gz <= EXT; gz++) {
    const x = gx * CELL + (rand() - 0.5) * 2, z = gz * CELL + (rand() - 0.5) * 2, r = Math.hypot(x, z);
    if (r < 10) continue;
    if (rand() < 0.18) continue; // plazas
    if (towerPts.some(p => Math.hypot(p.x - x, p.z - z) < 9.5)) continue;
    if (nearRoad(x, z)) continue;
    const near = Math.min(1, r / 120);
    const h = (2 + rand() * rand() * 22) * (0.45 + 0.75 * near) * (rand() < 0.04 ? 2 : 1);
    const w = 3 + rand() * 3.2;
    filler.push([x, z, w, h, w * (0.7 + rand() * 0.5)]);
  }
  const fmats = [0, 1, 2].map(s => new THREE.MeshStandardMaterial({ color: "#121034", roughness: 0.85, emissive: new THREE.Color(["#8f86ff", "#ffcf9a", "#7fd8ff"][s]), emissiveMap: windowTexture(100 + s, 4, 10, 0.35), emissiveIntensity: 0.32 }));
  const dummy = new THREE.Object3D();
  fmats.forEach((mat, s) => {
    const list = filler.filter((_, i) => i % 3 === s);
    const im = new THREE.InstancedMesh(tierGeo, mat, list.length);
    list.forEach(([x, z, w, h, d], i) => { dummy.position.set(x, h / 2, z); dummy.scale.set(w, h, d); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); });
    scene.add(im);
  });

  // stars
  const STARS = 1400, sp = new Float32Array(STARS * 3), srand = mulberry(7);
  for (let i = 0; i < STARS; i++) { const a = srand() * Math.PI * 2, e = 0.08 + srand() * 1.3, R = 900; sp[i * 3] = Math.cos(a) * Math.cos(e) * R; sp[i * 3 + 1] = Math.sin(e) * R; sp[i * 3 + 2] = Math.sin(a) * Math.cos(e) * R; }
  const sgeo = new THREE.BufferGeometry(); sgeo.setAttribute("position", new THREE.BufferAttribute(sp, 3));
  scene.add(new THREE.Points(sgeo, new THREE.PointsMaterial({ color: "#ffffff", size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.8 })));

  // state: selected level + progress
  let level = levels[0].id, progress = {}, hovered = null;
  function refresh() {
    towers.forEach(k => k.tiers.forEach(({ mat, edges, lv }) => {
      const done = !!progress[k.t.id]?.[lv.id], sel = lv.id === level;
      mat.emissiveIntensity = (done ? 0.95 : 0.16) + (sel ? 0.55 : 0);
      mat.color.set(sel ? "#2a2560" : "#16143a");
      edges.material.opacity = sel ? 1 : done ? 0.7 : 0.25;
    }));
  }
  refresh();

  // picking
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(); let downAt = null;
  function pick(e) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera); const hit = ray.intersectObjects(pickables, false)[0];
    return hit ? hit.object.userData.t : null;
  }
  canvas.addEventListener("pointermove", e => { const t = pick(e); if (t !== hovered) { hovered = t; canvas.style.cursor = t ? "pointer" : "grab"; } onHover?.(t, e); });
  canvas.addEventListener("pointerdown", e => (downAt = [e.clientX, e.clientY]));
  canvas.addEventListener("pointerup", e => { if (downAt && Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) < 6) { const t = pick(e); if (t) onPick(t); } downAt = null; });

  // camera flights
  let flight = null;
  const ease = x => 1 - Math.pow(1 - x, 3);
  function flyTo(t) {
    const k = towers.find(x => x.t === t); if (!k) return;
    const p = k.group.position, dir = new THREE.Vector3(p.x, 0, p.z).normalize();
    const to = new THREE.Vector3(p.x + dir.x * 30, k.top * 0.8 + 10, p.z + dir.z * 30);
    flight = { fromP: camera.position.clone(), toP: to, fromT: controls.target.clone(), toT: new THREE.Vector3(p.x, k.top * 0.55, p.z), t: 0 };
  }
  function home() { flight = { fromP: camera.position.clone(), toP: HOME_P.clone(), fromT: controls.target.clone(), toT: HOME_T.clone(), t: 0 }; }

  const tmp = new THREE.Vector3();
  function project(t) {
    const k = towers.find(x => x.t === t); tmp.copy(k.group.position); tmp.y += k.top + 15.5; tmp.project(camera);
    return { x: (tmp.x + 1) / 2, y: (1 - tmp.y) / 2, z: tmp.z, front: tmp.z < 1 && tmp.z > -1 };
  }

  let paused = false;
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    // portrait screens: back the home view off so the whole spiral fits
    const k = Math.max(1, Math.min(1.9, 1.25 / camera.aspect)); HOME_P.set(0, 95 * k, 150 * k);
  }
  new ResizeObserver(resize).observe(canvas); resize(); camera.position.copy(HOME_P);

  const clock = new THREE.Clock(), listeners = [];
  const curveLen = curve.getLength();
  renderer.setAnimationLoop(() => {
    if (paused) return;
    const t = clock.getElapsedTime(), still = reducedMotion();
    for (let i = 0; i < DASHES; i++) {
      const u = ((i / DASHES) + (still ? 0 : t * 4 / curveLen)) % 1; const q = curve.getPointAt(u);
      dashPos[i * 3] = q.x; dashPos[i * 3 + 1] = 0.6; dashPos[i * 3 + 2] = q.z;
    }
    dashGeo.attributes.position.needsUpdate = true;
    towers.forEach(k => {
      const bob = still ? 0 : Math.sin(t * 1.3 + k.phase) * 0.8;
      k.emblem.position.y = k.top + 10 + bob;
      const s = k.t === hovered ? 11 : 9; k.emblem.scale.setScalar(k.emblem.scale.x + (s - k.emblem.scale.x) * 0.2);
      k.ring.material.opacity = k.t === hovered ? 1 : 0.45 + (still ? 0 : Math.sin(t * 2 + k.phase) * 0.15);
    });
    if (flight) {
      flight.t = Math.min(1, flight.t + 0.016); const e = ease(flight.t);
      camera.position.lerpVectors(flight.fromP, flight.toP, e); controls.target.lerpVectors(flight.fromT, flight.toT, e);
      if (flight.t >= 1) flight = null;
    }
    controls.update(); renderer.render(scene, camera);
    listeners.forEach(fn => fn());
  });

  return {
    flyTo, home, project,
    onFrame: fn => listeners.push(fn),
    setLevel: id => { level = id; refresh(); },
    setProgress: p => { progress = p || {}; refresh(); },
    setPaused: v => { paused = v; if (!v) clock.getDelta(); controls.autoRotate = !v && wantAuto; },
  };
}
