// Circuit City: a glowing circuit board. The CPU in the middle is the start,
// every topic is a chip, and light pulses race along copper traces between them.
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const RING = 60;          // distance of topic chips from the centre
const CHIP = 13;          // topic chip size
const CPU = 20;           // CPU size
const BOARD = 230;        // board size
const HOME_P = new THREE.Vector3(0, 108, 112), HOME_T = new THREE.Vector3(0, 0, 4);
const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function hash(i) { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
let seed = 7; const rand = () => hash(seed++);

// ── canvas textures
function boardTexture(renderer) {
  const S = 2048, cv = document.createElement("canvas"); cv.width = cv.height = S;
  const g = cv.getContext("2d"), k = S / BOARD; // px per world unit
  const W = x => (x + BOARD / 2) * k;
  const grad = g.createRadialGradient(S / 2, S / 2, S * 0.05, S / 2, S / 2, S * 0.7);
  grad.addColorStop(0, "#124a32"); grad.addColorStop(0.6, "#0c3523"); grad.addColorStop(1, "#071d13");
  g.fillStyle = grad; g.fillRect(0, 0, S, S);
  // fine grain
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(0,0,0,${rand() * 0.08})`; g.fillRect(rand() * S, rand() * S, 2, 2); }
  // covered (solder-masked) signal traces: faint lighter green, 45° routing
  g.lineCap = "round"; g.lineJoin = "round";
  for (let i = 0; i < 260; i++) {
    let x = rand() * S, y = rand() * S; const w = 2 + rand() * 4;
    g.strokeStyle = `rgba(80,190,120,${0.07 + rand() * 0.1})`; g.lineWidth = w; g.beginPath(); g.moveTo(x, y);
    for (let s = 0; s < 4; s++) {
      const d = 40 + rand() * 220, dir = (rand() * 8) | 0, a = dir * Math.PI / 4;
      x += Math.cos(a) * d; y += Math.sin(a) * d; g.lineTo(x, y);
    }
    g.stroke();
    g.fillStyle = "rgba(224,163,106,.35)"; g.beginPath(); g.arc(x, y, w + 3, 0, 7); g.fill();
  }
  // silkscreen: component outlines and reference designators
  g.strokeStyle = "rgba(240,240,225,.28)"; g.fillStyle = "rgba(240,240,225,.32)"; g.lineWidth = 2;
  g.font = `600 ${18}px "JetBrains Mono", ui-monospace, monospace`;
  for (let i = 0; i < 70; i++) {
    const x = rand() * S, y = rand() * S, w = 30 + rand() * 70, h = 16 + rand() * 40;
    if (Math.hypot(x - S / 2, y - S / 2) < 260) continue;
    g.strokeRect(x, y, w, h); g.fillText(["R", "C", "U", "Q", "D", "L", "J"][(rand() * 7) | 0] + ((rand() * 99) | 0), x, y - 6);
  }
  // grid ticks
  g.fillStyle = "rgba(240,240,225,.10)";
  for (let x = 0; x < S; x += 64) for (let y = 0; y < S; y += 64) g.fillRect(x, y, 3, 3);
  // board edge stripe + mounting holes
  g.strokeStyle = "rgba(240,240,225,.35)"; g.lineWidth = 4; g.strokeRect(40, 40, S - 80, S - 80);
  [[110, 110], [S - 110, 110], [110, S - 110], [S - 110, S - 110]].forEach(([x, y]) => {
    g.fillStyle = "#c48b55"; g.beginPath(); g.arc(x, y, 46, 0, 7); g.fill();
    g.fillStyle = "#02070a"; g.beginPath(); g.arc(x, y, 28, 0, 7); g.fill();
  });
  g.fillStyle = "rgba(240,240,225,.5)"; g.font = `700 34px "JetBrains Mono", ui-monospace, monospace`;
  g.fillText("CIRCUIT CITY  ·  CS & AI  ·  REV 2026", W(-BOARD / 2 + 14), W(BOARD / 2 - 9));
  g.font = `600 22px "JetBrains Mono", ui-monospace, monospace`; g.textAlign = "right";
  g.fillText("MADE FOR CURIOUS MINDS, AGE 10 TO PhD", W(BOARD / 2 - 14), W(-BOARD / 2 + 12));
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t;
}

function chipTopTexture({ icon, title, color, part, big }) {
  const S = 512, cv = document.createElement("canvas"); cv.width = cv.height = S; const g = cv.getContext("2d");
  const grad = g.createLinearGradient(0, 0, S, S); grad.addColorStop(0, "#23272a"); grad.addColorStop(1, "#111315");
  g.fillStyle = grad; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.035})`; g.fillRect(Math.random() * S, Math.random() * S, 2, 2); }
  g.strokeStyle = color; g.globalAlpha = 0.85; g.lineWidth = 8; g.strokeRect(22, 22, S - 44, S - 44); g.globalAlpha = 1;
  g.fillStyle = "#0a0b0c"; g.beginPath(); g.arc(64, 64, 18, 0, 7); g.fill(); // pin-1 dimple
  g.textAlign = "center"; g.textBaseline = "middle";
  g.shadowColor = color; g.shadowBlur = 28; g.fillStyle = color;
  const fs = big ? 150 : icon.length > 2 ? 150 : 190;
  g.font = `700 ${fs}px "JetBrains Mono", ui-monospace, monospace`; g.fillText(icon, S / 2, S * (big ? 0.42 : 0.44));
  g.shadowBlur = 0; g.fillStyle = "rgba(235,235,225,.85)";
  let ts = 40; g.font = `600 ${ts}px "Inter Tight", system-ui, sans-serif`;
  while (g.measureText(title).width > S - 90 && ts > 22) { ts -= 2; g.font = `600 ${ts}px "Inter Tight", system-ui, sans-serif`; }
  g.fillText(title, S / 2, S * 0.74);
  g.fillStyle = "rgba(235,235,225,.42)"; g.font = `500 26px "JetBrains Mono", ui-monospace, monospace`; g.fillText(part, S / 2, S * 0.86);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

function glowTexture(square) {
  const S = 128, cv = document.createElement("canvas"); cv.width = cv.height = S; const g = cv.getContext("2d");
  if (square) {
    const img = g.createImageData(S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const dx = Math.max(0, Math.abs(x - S / 2) - S * 0.2), dy = Math.max(0, Math.abs(y - S / 2) - S * 0.2);
      const a = Math.max(0, 1 - Math.hypot(dx, dy) / (S * 0.3)); img.data.set([255, 255, 255, 255 * a * a], (y * S + x) * 4);
    }
    g.putImageData(img, 0, 0);
  } else {
    const gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
    gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(255,255,255,.55)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, S, S);
  }
  return new THREE.CanvasTexture(cv);
}

// ── orthogonal trace routing: CPU edge → chip edge, three parallel lanes
function routeLanes(px, pz) {
  const horiz = Math.abs(px) >= Math.abs(pz), lanes = [];
  // work in (u along main axis, v across) then map back
  const u = horiz ? px : pz, v = horiz ? pz : px, su = Math.sign(u) || 1, sv = Math.sign(v) || 1;
  const map = (a, b) => (horiz ? new THREE.Vector3(a, 0, b) : new THREE.Vector3(b, 0, a));
  for (const o of [-3.2, 0, 3.2]) {
    const u0 = su * (CPU / 2 + 1.2), u3 = u - su * (CHIP / 2 + 1.4);
    const um = u * 0.52 - o * su * sv;
    lanes.push([map(u0, o), map(um, o), map(um, v + o), map(u3, v + o)]);
  }
  return lanes;
}

export function createWorld(canvas, topics, { onPick, onHover, onCpu } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#030b08");
  scene.fog = new THREE.FogExp2("#030b08", 0.0042);

  const camera = new THREE.PerspectiveCamera(46, 1, 0.5, 1500); camera.position.copy(HOME_P);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true; controls.dampingFactor = 0.06; controls.maxPolarAngle = Math.PI * 0.42;
  controls.minDistance = 28; controls.maxDistance = 320; controls.target.copy(HOME_T);
  controls.autoRotate = !reducedMotion(); controls.autoRotateSpeed = 0.22; controls.enablePan = true;
  controls.screenSpacePanning = false;

  scene.add(new THREE.HemisphereLight("#d9fff0", "#04120b", 1.1));
  const key = new THREE.DirectionalLight("#fff3e2", 2.1); key.position.set(-60, 120, 70); scene.add(key);
  const rim = new THREE.DirectionalLight("#59ffb0", 0.6); rim.position.set(80, 40, -90); scene.add(rim);

  // board
  const boardMat = [new THREE.MeshStandardMaterial({ color: "#082417", roughness: 0.8 })];
  const top = new THREE.MeshStandardMaterial({ map: boardTexture(renderer), roughness: 0.55, metalness: 0.05 });
  const board = new THREE.Mesh(new THREE.BoxGeometry(BOARD, 3, BOARD), [boardMat[0], boardMat[0], top, boardMat[0], boardMat[0], boardMat[0]]);
  board.position.y = -1.5; scene.add(board);
  // faint grid beyond the board, like a workbench mat
  const grid = new THREE.GridHelper(1400, 70, "#0e3b27", "#0a2a1c"); grid.position.y = -3.1; grid.material.transparent = true; grid.material.opacity = 0.5; scene.add(grid);

  const copper = new THREE.MeshStandardMaterial({ color: "#d79a5e", metalness: 0.85, roughness: 0.32, emissive: "#3a1d06", emissiveIntensity: 0.4 });
  const chipSide = new THREE.MeshStandardMaterial({ color: "#16191b", roughness: 0.5, metalness: 0.2 });
  const glowSq = glowTexture(true), glowRound = glowTexture(false);

  // ── chips
  const slots = []; // {topic, group, body, glow, pos, color, lanes}
  const pinMatrices = [];
  const dummy = new THREE.Object3D();
  function addPins(cx, cz, size, count, h) {
    const step = size / (count + 1);
    for (let s = 0; s < 4; s++) for (let i = 1; i <= count; i++) {
      const a = -size / 2 + i * step, out = size / 2 + 0.7;
      const [x, z, r] = [[a, out, 0], [a, -out, 0], [out, a, Math.PI / 2], [-out, a, Math.PI / 2]][s];
      dummy.position.set(cx + x, h, cz + z); dummy.rotation.set(0, r, 0); dummy.updateMatrix(); pinMatrices.push(dummy.matrix.clone());
    }
  }
  function makeChip(cx, cz, size, height, tex, color, isCpu) {
    const group = new THREE.Group(); group.position.set(cx, 0, cz);
    const topMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45, metalness: 0.15, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0.18 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(size, height, size), [chipSide, chipSide, topMat, chipSide, chipSide, chipSide]);
    body.position.y = height / 2 + 0.5; group.add(body);
    // accent edge: thin emissive frame just under the body
    const edge = new THREE.Mesh(new THREE.BoxGeometry(size + 0.5, 0.35, size + 0.5), new THREE.MeshBasicMaterial({ color }));
    edge.position.y = 0.55; group.add(edge);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(size * 2.6, size * 2.6), new THREE.MeshBasicMaterial({ map: glowSq, color, transparent: true, opacity: isCpu ? 0.5 : 0.38, blending: THREE.AdditiveBlending, depthWrite: false }));
    glow.rotation.x = -Math.PI / 2; glow.position.y = 0.06; group.add(glow);
    scene.add(group);
    addPins(cx, cz, size * 0.86, isCpu ? 11 : 7, 0.55);
    return { group, body, glow, edge };
  }

  const cpu = makeChip(0, 0, CPU, 2.6, chipTopTexture({ icon: "CPU", title: "Start here", color: "#3ddc84", part: "CC-2026 · 8 CORES", big: true }), "#3ddc84", true);
  cpu.body.userData.cpu = true;
  // heat spreader rim on CPU
  const rimGeo = new THREE.BoxGeometry(CPU + 4, 0.5, CPU + 4); const rimMesh = new THREE.Mesh(rimGeo, new THREE.MeshStandardMaterial({ color: "#1c3a2b", roughness: 0.6 })); rimMesh.position.y = 0.25; cpu.group.add(rimMesh);

  topics.forEach((t, i) => {
    const a = (i / topics.length) * Math.PI * 2 + Math.PI / topics.length - Math.PI / 2;
    const px = Math.cos(a) * RING, pz = Math.sin(a) * RING * 0.92;
    const color = t.missing ? "#5a6b62" : t.color;
    const c = makeChip(px, pz, CHIP, 1.8, chipTopTexture({ icon: t.icon, title: t.missing ? "Coming soon" : t.title, color, part: `CC-${String(i + 1).padStart(2, "0")} · ${t.id.toUpperCase().slice(0, 14)}` }), color, false);
    c.body.userData.slot = i;
    slots.push({ topic: t, ...c, pos: new THREE.Vector3(px, 0, pz), color: new THREE.Color(color), lanes: routeLanes(px, pz), lift: 0, visible: true });
  });

  const pins = new THREE.InstancedMesh(new THREE.BoxGeometry(0.55, 0.45, 1.5), copper, pinMatrices.length);
  pinMatrices.forEach((m, i) => pins.setMatrixAt(i, m)); scene.add(pins);

  // ── traces (instanced flat copper segments) + pads at the ends
  const segs = [], pads = [];
  slots.forEach(s => s.lanes.forEach(l => { for (let i = 0; i < l.length - 1; i++) segs.push([l[i], l[i + 1]]); pads.push(l[0], l[l.length - 1]); }));
  // decorative extra traces fanning out from the CPU to the board edge
  const deco = [];
  for (let i = 0; i < 28; i++) {
    const side = i % 4, o = -CPU / 2 + 2 + ((i >> 2) / 6) * (CPU - 4);
    const L = 30 + rand() * 50, bend = (rand() - 0.5) * 30;
    const p0 = [new THREE.Vector3(o, 0, CPU / 2 + 1.2), new THREE.Vector3(o, 0, CPU / 2 + 6 + rand() * 6)];
    p0.push(new THREE.Vector3(o + bend, 0, p0[1].z + Math.abs(bend)), new THREE.Vector3(o + bend, 0, p0[1].z + Math.abs(bend) + L));
    const rot = side * Math.PI / 2, pts = p0.map(p => p.applyAxisAngle(new THREE.Vector3(0, 1, 0), rot));
    // skip if it would run through a topic chip
    if (pts.some(p => slots.some(s => Math.abs(p.x - s.pos.x) < CHIP && Math.abs(p.z - s.pos.z) < CHIP))) continue;
    deco.push(pts);
  }
  const decoSegs = []; deco.forEach(l => { for (let i = 0; i < l.length - 1; i++) decoSegs.push([l[i], l[i + 1]]); pads.push(l[l.length - 1]); });
  function segMesh(list, w, mat, y) {
    const m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.12, 1), mat, list.length);
    list.forEach(([a, b], i) => {
      const len = a.distanceTo(b); dummy.position.set((a.x + b.x) / 2, y, (a.z + b.z) / 2);
      dummy.rotation.set(0, -Math.atan2(b.z - a.z, b.x - a.x), 0); dummy.scale.set(len + w, 1, w); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix);
    });
    dummy.scale.set(1, 1, 1); scene.add(m); return m;
  }
  segMesh(segs, 1.05, copper, 0.06);
  segMesh(decoSegs, 0.6, new THREE.MeshStandardMaterial({ color: "#b98454", metalness: 0.7, roughness: 0.45 }), 0.05);
  const padMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 0.16, 18), copper, pads.length);
  pads.forEach((p, i) => { dummy.position.set(p.x, 0.07, p.z); dummy.rotation.set(0, 0, 0); dummy.updateMatrix(); padMesh.setMatrixAt(i, dummy.matrix); }); scene.add(padMesh);

  // ── decorative components: vias, resistors, capacitors, SMD caps
  const free = (x, z, r) => Math.hypot(x, z) > CPU && slots.every(s => Math.hypot(x - s.pos.x, z - s.pos.z) > CHIP + r) &&
    segs.every(([a, b]) => { const minx = Math.min(a.x, b.x) - r, maxx = Math.max(a.x, b.x) + r, minz = Math.min(a.z, b.z) - r, maxz = Math.max(a.z, b.z) + r; return !(x > minx && x < maxx && z > minz && z < maxz); });
  const place = (n, r, lim = BOARD / 2 - 12) => { const out = []; for (let k = 0; out.length < n && k < n * 30; k++) { const x = (rand() * 2 - 1) * lim, z = (rand() * 2 - 1) * lim; if (free(x, z, r)) out.push([x, z]); } return out; };
  const vias = place(160, 1);
  const viaMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.55, 0.55, 0.14, 12), copper, vias.length);
  vias.forEach(([x, z], i) => { dummy.position.set(x, 0.07, z); dummy.rotation.set(0, 0, 0); dummy.updateMatrix(); viaMesh.setMatrixAt(i, dummy.matrix); }); scene.add(viaMesh);
  const res = place(34, 4);
  const resBody = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.75, 2.6, 4, 10), new THREE.MeshStandardMaterial({ color: "#d9c39a", roughness: 0.6 }), res.length);
  const resBand = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.8, 0.8, 0.35, 12), new THREE.MeshStandardMaterial({ color: "#7a2c1d", roughness: 0.5 }), res.length * 3);
  const resLeg = new THREE.InstancedMesh(new THREE.BoxGeometry(6.4, 0.15, 0.2), copper, res.length);
  res.forEach(([x, z], i) => {
    const r = rand() * Math.PI;
    dummy.position.set(x, 0.85, z); dummy.rotation.set(0, r, Math.PI / 2); dummy.updateMatrix(); resBody.setMatrixAt(i, dummy.matrix);
    for (let b = 0; b < 3; b++) { const off = -0.8 + b * 0.8; dummy.position.set(x + Math.cos(r) * off, 0.85, z - Math.sin(r) * off); dummy.updateMatrix(); resBand.setMatrixAt(i * 3 + b, dummy.matrix); }
    dummy.position.set(x, 0.2, z); dummy.rotation.set(0, r, 0); dummy.updateMatrix(); resLeg.setMatrixAt(i, dummy.matrix);
  });
  scene.add(resBody, resBand, resLeg);
  const caps = place(22, 3.5);
  const capMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(1.6, 1.6, 4.2, 24), new THREE.MeshStandardMaterial({ color: "#1d3f8a", roughness: 0.35, metalness: 0.3 }), caps.length);
  const capTop = new THREE.InstancedMesh(new THREE.CylinderGeometry(1.45, 1.45, 0.1, 24), new THREE.MeshStandardMaterial({ color: "#c9ced3", metalness: 0.9, roughness: 0.3 }), caps.length);
  caps.forEach(([x, z], i) => { const h = 3 + rand() * 2.4; dummy.rotation.set(0, 0, 0); dummy.position.set(x, h / 2, z); dummy.scale.set(1, h / 4.2, 1); dummy.updateMatrix(); capMesh.setMatrixAt(i, dummy.matrix); dummy.scale.set(1, 1, 1); dummy.position.y = h + 0.05; dummy.updateMatrix(); capTop.setMatrixAt(i, dummy.matrix); });
  scene.add(capMesh, capTop);
  const smd = place(70, 1.5);
  const smdMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1.6, 0.6, 0.8), new THREE.MeshStandardMaterial({ color: "#8a6b4a", roughness: 0.5 }), smd.length);
  smd.forEach(([x, z], i) => { dummy.position.set(x, 0.3, z); dummy.rotation.set(0, ((rand() * 2) | 0) * Math.PI / 2, 0); dummy.updateMatrix(); smdMesh.setMatrixAt(i, dummy.matrix); }); scene.add(smdMesh);
  // a few tiny status LEDs that blink
  const leds = place(14, 2).map(([x, z], i) => {
    const col = ["#3ddc84", "#ffb000", "#ff5d5d", "#6fd3ff"][i % 4];
    const m = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.7, 0.8), new THREE.MeshBasicMaterial({ color: col }));
    m.position.set(x, 0.35, z); scene.add(m);
    const g = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), new THREE.MeshBasicMaterial({ map: glowRound, color: col, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false }));
    g.rotation.x = -Math.PI / 2; g.position.set(x, 0.12, z); scene.add(g);
    return { m, g, ph: rand() * 10, sp: 0.6 + rand() * 2 };
  });

  // ── data pulses running along each topic's lanes
  const pulses = [];
  slots.forEach((s, si) => s.lanes.forEach((l, li) => {
    const lens = []; let tot = 0; for (let i = 0; i < l.length - 1; i++) { const d = l[i].distanceTo(l[i + 1]); lens.push(d); tot += d; }
    for (let k = 0; k < 2; k++) pulses.push({ si, l, lens, tot, s: rand() * tot, v: (14 + rand() * 10) * (li === 1 ? 1 : -1) * (k ? 1 : 1), out: (li + k) % 2 === 0 });
  }));
  deco.forEach(l => { const lens = []; let tot = 0; for (let i = 0; i < l.length - 1; i++) { const d = l[i].distanceTo(l[i + 1]); lens.push(d); tot += d; } pulses.push({ si: -1, l, lens, tot, s: rand() * tot, v: 10 + rand() * 12, out: true }); });
  const pulseMesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: glowRound, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), pulses.length * 2);
  const coreMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1.5, 0.25, 0.7), new THREE.MeshBasicMaterial({ color: "#ffffff" }), pulses.length);
  const cpuCol = new THREE.Color("#3ddc84"), white = new THREE.Color("#ffffff"), tmpC = new THREE.Color();
  pulses.forEach((p, i) => { const c = p.si >= 0 ? slots[p.si].color : cpuCol; pulseMesh.setColorAt(i * 2, c); pulseMesh.setColorAt(i * 2 + 1, c); coreMesh.setColorAt(i, tmpC.copy(c).lerp(white, 0.6)); });
  scene.add(pulseMesh, coreMesh);
  const pt = new THREE.Vector3(), dirV = new THREE.Vector3();
  function along(p, s) {
    s = ((s % p.tot) + p.tot) % p.tot; let i = 0; while (i < p.lens.length - 1 && s > p.lens[i]) { s -= p.lens[i]; i++; }
    const a = p.l[i], b = p.l[i + 1]; pt.copy(a).lerp(b, Math.min(1, s / p.lens[i])); dirV.copy(b).sub(a); return pt;
  }
  function updatePulses(dt) {
    pulses.forEach((p, i) => {
      const hot = p.si >= 0 && (slots[p.si].lift > 0.05);
      p.s += p.v * dt * (hot ? 2.2 : 1);
      const vis = p.si < 0 || slots[p.si].visible;
      const q = along(p, p.s), ang = -Math.atan2(dirV.z, dirV.x);
      const sz = vis ? (p.si < 0 ? 3 : hot ? 6.5 : 4.6) : 0.001;
      dummy.position.set(q.x, 0.25, q.z); dummy.rotation.set(-Math.PI / 2, 0, 0); dummy.scale.set(sz, sz, 1); dummy.updateMatrix(); pulseMesh.setMatrixAt(i * 2, dummy.matrix);
      dummy.scale.set(sz * 2.2, sz * 0.5, 1); dummy.rotation.set(-Math.PI / 2, 0, -ang); dummy.updateMatrix(); pulseMesh.setMatrixAt(i * 2 + 1, dummy.matrix);
      dummy.rotation.set(0, ang, 0); dummy.scale.setScalar(vis ? (p.si < 0 ? 0.6 : 1) : 0.001); dummy.position.y = 0.2; dummy.updateMatrix(); coreMesh.setMatrixAt(i, dummy.matrix);
    });
    dummy.scale.set(1, 1, 1);
    pulseMesh.instanceMatrix.needsUpdate = true; coreMesh.instanceMatrix.needsUpdate = true;
  }

  // floating dust/particles above the board, like a light haze of data
  const N = 500, dust = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { dust[i * 3] = (rand() - 0.5) * BOARD; dust[i * 3 + 1] = 2 + rand() * 40; dust[i * 3 + 2] = (rand() - 0.5) * BOARD; }
  const dustGeo = new THREE.BufferGeometry(); dustGeo.setAttribute("position", new THREE.BufferAttribute(dust, 3));
  const dustPts = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: "#7dffbe", size: 0.6, transparent: true, opacity: 0.45, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(dustPts);

  // ── picking
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
  const pickables = [cpu.body, ...slots.map(s => s.body)];
  let hovered = null, downAt = null;
  function pick(e) {
    const r = canvas.getBoundingClientRect(); mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(mouse, camera); const hit = ray.intersectObjects(pickables.filter(o => o.parent.visible), false)[0];
    if (!hit) return null; return hit.object.userData.cpu ? "cpu" : slots[hit.object.userData.slot];
  }
  canvas.addEventListener("pointermove", e => {
    const h = pick(e);
    if (h !== hovered) { hovered = h; canvas.style.cursor = h ? "pointer" : "grab"; onHover?.(h && h !== "cpu" ? h.topic : null, e, h === "cpu"); }
    else if (h && h !== "cpu") onHover?.(h.topic, e, false);
  });
  canvas.addEventListener("pointerleave", () => { hovered = null; onHover?.(null); });
  canvas.addEventListener("pointerdown", e => (downAt = [e.clientX, e.clientY]));
  canvas.addEventListener("pointerup", e => {
    if (downAt && Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) < 6) { const h = pick(e); if (h === "cpu") onCpu?.(); else if (h) onPick?.(h.topic); }
    downAt = null;
  });

  // ── camera flights
  let flight = null;
  const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  function flyTo(topic) {
    const s = slots.find(k => k.topic === topic || k.topic.id === topic?.id); if (!s) return;
    const out = s.pos.clone().setY(0).normalize();
    flight = { fromP: camera.position.clone(), toP: s.pos.clone().add(out.multiplyScalar(26)).setY(30), fromT: controls.target.clone(), toT: s.pos.clone().setY(1), t: 0 };
  }
  function homeP() { const a = camera.aspect || 1.6; return a < 1.1 ? new THREE.Vector3(0, 190, 70).multiplyScalar(Math.min(1.45, 0.66 / a)) : HOME_P.clone(); }
  function home() { flight = { fromP: camera.position.clone(), toP: homeP(), fromT: controls.target.clone(), toT: HOME_T.clone(), t: 0 }; }

  const tmp = new THREE.Vector3();
  function project(topic) {
    const s = slots.find(k => k.topic === topic || k.topic.id === topic?.id); if (!s) return { x: -1, y: -1, z: 2, front: false };
    tmp.copy(s.pos); tmp.y = 3.2 + s.lift; tmp.z -= CHIP / 2 + 1.5; tmp.project(camera);
    return { x: (tmp.x + 1) / 2, y: (1 - tmp.y) / 2, z: tmp.z, front: tmp.z < 1 && tmp.z > -1 };
  }
  function projectCpu() { tmp.set(0, 4, -CPU / 2 - 2.5); tmp.project(camera); return { x: (tmp.x + 1) / 2, y: (1 - tmp.y) / 2, z: tmp.z, front: tmp.z < 1 }; }

  // ── loop
  let booted = false;
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.fov = w / h < 0.8 ? 58 : 46; camera.updateProjectionMatrix();
    if (!booted && w > 0) { booted = true; camera.position.copy(homeP()); }
  }
  new ResizeObserver(resize).observe(canvas); resize();
  const listeners = []; let paused = false, highlight = null; const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    const dt = Math.min(0.05, clock.getDelta()), t = clock.elapsedTime;
    if (paused && !flight) { return; }
    if (flight) {
      flight.t = Math.min(1, flight.t + dt / 1.4); const k = ease(flight.t);
      camera.position.lerpVectors(flight.fromP, flight.toP, k); controls.target.lerpVectors(flight.fromT, flight.toT, k);
      if (flight.t >= 1) flight = null;
    }
    slots.forEach(s => {
      const want = (hovered === s || highlight === s.topic) ? 1 : 0;
      s.lift += (want - s.lift) * Math.min(1, dt * 8);
      s.group.position.y = s.lift * 1.2;
      s.glow.material.opacity = (s.topic.missing ? 0.12 : 0.34) + s.lift * 0.45 + Math.sin(t * 2 + s.pos.x) * 0.04;
    });
    cpu.glow.material.opacity = 0.42 + Math.sin(t * 1.6) * 0.1 + (hovered === "cpu" ? 0.3 : 0);
    leds.forEach(l => { const on = Math.sin(t * l.sp + l.ph) > -0.2; l.g.material.opacity = on ? 0.55 : 0.05; l.m.material.color.setScalar(1); l.m.visible = true; l.m.material.opacity = 1; l.m.scale.y = on ? 1 : 0.99; });
    if (!reducedMotion()) { updatePulses(dt); dustPts.rotation.y += dt * 0.01; }
    else if (!updatePulses.done) { updatePulses(0); updatePulses.done = true; }
    controls.update(); renderer.render(scene, camera); listeners.forEach(f => f());
  });

  return {
    flyTo, home, project, projectCpu,
    highlight: topic => { highlight = topic; },
    filter: fn => slots.forEach(s => { s.visible = fn(s.topic); s.group.visible = s.visible; }),
    onFrame: fn => listeners.push(fn),
    setPaused: v => { paused = v; controls.autoRotate = !v && !reducedMotion(); },
  };
}
