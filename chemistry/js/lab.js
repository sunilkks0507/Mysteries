// The Molecule Lab: a round laboratory floor with one glowing station per topic,
// joined by a learning path that spirals from the basics (outside) to the frontier (inside).
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { molecule } from "./kit.js";

const LEVEL_COL = ["#8be08b", "#6fd3ff", "#ffcf5a", "#ff7a57"];

function stationPos(i, n) {
  const t = i / (n - 1), a = -Math.PI / 2 + t * Math.PI * 2 * 1.35, r = 26 - t * 14;
  return new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r);
}
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.35, ...o });
const glass = c => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.05, transmission: 0.6, transparent: true, opacity: 0.55, thickness: 0.4 });

// A small 3D emblem for each topic.
function emblem(id) {
  const g = new THREE.Group();
  switch (id) {
    case "states-of-matter": { const s = new THREE.SphereGeometry(0.32, 14, 10); for (let x = 0; x < 2; x++) for (let y = 0; y < 2; y++) for (let z = 0; z < 2; z++) { const m = new THREE.Mesh(s, std("#bfe8ff")); m.position.set(x * 0.7 - 0.35, y * 0.7 - 0.35, z * 0.7 - 0.35); g.add(m); } const c = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.7, 1.7), glass("#bfe8ff")); g.add(c); break; }
    case "atoms-periodic-table": { g.add(new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 12), std("#ff7a57"))); for (let k = 0; k < 3; k++) { const t = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.03, 8, 64), std("#6fd3ff", { emissive: "#6fd3ff", emissiveIntensity: 0.6 })); t.rotation.set(k * 1.05, k * 0.6, 0); g.add(t); const e = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), std("#6fd3ff", { emissive: "#6fd3ff", emissiveIntensity: 1 })); e.userData.orbit = { ring: t, ph: k * 2 }; g.add(e); } break; }
    case "bonding": g.add(molecule(THREE, [["O", 0, 0.15, 0], ["H", -0.76, -0.45, 0], ["H", 0.76, -0.45, 0]], [[0, 1], [0, 2]], { scale: 1.2 })); break;
    case "reactions": { const body = new THREE.Mesh(new THREE.ConeGeometry(0.8, 1.3, 24, 1, true), glass("#e7f6ff")); body.position.y = -0.2; g.add(body); const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.7, 16, 1, true), glass("#e7f6ff")); neck.position.y = 0.75; g.add(neck); const liq = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.7, 24), std("#e7b3ff", { emissive: "#a66bd6", emissiveIntensity: 0.4 })); liq.position.y = -0.5; g.add(liq); break; }
    case "acids-bases": { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 1.4, 24, 1, true), glass("#ffffff")); g.add(b); const l = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.8, 24), std("#ffd23f", { emissive: "#d9a400", emissiveIntensity: 0.35 })); l.position.y = -0.28; l.userData.ph = true; g.add(l); break; }
    case "moles": { const s = new THREE.SphereGeometry(0.3, 14, 10), cols = ["#ffcf5a", "#6fd3ff", "#ff9ec7"]; let k = 0; for (let y = 0; y < 3; y++) for (let x = 0; x <= 2 - y; x++) for (let z = 0; z <= 2 - y - x; z++) { const m = new THREE.Mesh(s, std(cols[k++ % 3])); m.position.set((x - (2 - y) / 2) * 0.6 + z * 0.3, y * 0.5 - 0.5, z * 0.52 - 0.4); g.add(m); } break; }
    case "energetics": { [["#ff7a57", 0.7, 1.6], ["#ffcf5a", 0.42, 1.1]].forEach(([c, r, h]) => { const f = new THREE.Mesh(new THREE.ConeGeometry(r, h, 18), std(c, { emissive: c, emissiveIntensity: 0.9, transparent: true, opacity: 0.85 })); f.position.y = h / 2 - 0.6; f.userData.flame = true; g.add(f); }); break; }
    case "kinetics": { const a = new THREE.Mesh(new THREE.SphereGeometry(0.35, 14, 10), std("#ffcf5a")), b = new THREE.Mesh(new THREE.SphereGeometry(0.35, 14, 10), std("#6fd3ff")); a.userData.spin = 0; b.userData.spin = Math.PI; g.add(a, b); break; }
    case "equilibrium": { const bar = new THREE.Mesh(new THREE.BoxGeometry(2, 0.08, 0.08), std("#cfc8bd")); bar.position.y = 0.6; bar.userData.tilt = true; g.add(bar); const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.3), std("#cfc8bd")); g.add(post); [-1, 1].forEach(s => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.25, 0.1, 18), std(s < 0 ? "#e8eef0" : "#c0601e")); p.position.set(s * 0.95, -0.25, 0); bar.add(p); p.position.y = -0.6 - 0.25; }); break; }
    case "electrochemistry": { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 1.5, 24), std("#3a3f44", { metalness: 0.4 })); g.add(c); const top = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.5, 24), std("#ffcf5a", { metalness: 0.4 })); top.position.y = 0.5; g.add(top); const n = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.2, 16), std("#cfc8bd", { metalness: 0.8 })); n.position.y = 0.85; g.add(n); break; }
    case "organic": { const at = [], bd = []; for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; at.push(["C", Math.cos(a) * 0.9, Math.sin(a) * 0.9, 0]); bd.push([k, (k + 1) % 6, k % 2 ? 1 : 2]); } for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; at.push(["H", Math.cos(a) * 1.6, Math.sin(a) * 1.6, 0]); bd.push([k, k + 6]); } const m = molecule(THREE, at, bd, { scale: 0.8 }); g.add(m); break; }
    case "polymers": { const s = new THREE.SphereGeometry(0.17, 10, 8); for (let k = 0; k < 26; k++) { const a = k * 0.55, m = new THREE.Mesh(s, std(["#ffcf5a", "#6fd3ff", "#ff9ec7"][k % 3])); m.position.set(Math.cos(a) * 0.6, k * 0.07 - 0.9, Math.sin(a) * 0.6); g.add(m); } break; }
    case "quantum-chemistry": { [-1, 1].forEach(s => { const l = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 14), std(s > 0 ? "#6fd3ff" : "#ff7a57", { transparent: true, opacity: 0.75, emissive: s > 0 ? "#2a7aa0" : "#a03a20", emissiveIntensity: 0.4 })); l.scale.set(0.75, 1.15, 0.75); l.position.y = s * 0.62; g.add(l); }); g.add(new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), std("#ffffff"))); break; }
    case "spectroscopy": { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.0, 3), glass("#ffffff")); p.rotation.x = Math.PI / 2; g.add(p); ["#ff4d4d", "#ff9a2e", "#ffd23f", "#3ee07a", "#4a7dff", "#9b5cff"].forEach((c, k) => { const ray = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.05, 0.05), std(c, { emissive: c, emissiveIntensity: 1 })); ray.position.set(1.1, 0.3 - k * 0.12, 0); ray.rotation.z = -0.25 + k * 0.08; g.add(ray); }); break; }
    case "biochemistry-drugs": { const a = new THREE.Mesh(new THREE.CapsuleGeometry(0.35, 0.6, 8, 16), std("#ff7a57")); a.rotation.z = 0.9; g.add(a); const half = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 0.3, 8, 16), std("#f3ece0")); half.rotation.z = 0.9; half.position.set(0.24, 0.17, 0); g.add(half); break; }
    default: g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.7), std("#ffffff")));
  }
  return g;
}

export function createLab(canvas, topics, { onPick, onHover }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#0a1d24");
  scene.fog = new THREE.FogExp2("#0a1d24", 0.012);
  const camera = new THREE.PerspectiveCamera(50, 1, 0.5, 500);
  camera.position.set(0, 34, 48);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true; controls.dampingFactor = 0.06; controls.maxPolarAngle = Math.PI * 0.45; controls.minDistance = 14; controls.maxDistance = 95;
  controls.autoRotate = !matchMedia("(prefers-reduced-motion: reduce)").matches; controls.autoRotateSpeed = 0.35; controls.target.set(0, 2, 0);
  scene.add(new THREE.HemisphereLight("#dff6ff", "#163a44", 1.3));
  const key = new THREE.DirectionalLight("#ffffff", 1.6); key.position.set(20, 40, 10); scene.add(key);

  // floor: hexagon tiles like a lab bench grid
  const floorGeo = new THREE.CylinderGeometry(34, 34, 0.6, 6); const floor = new THREE.Mesh(floorGeo, std("#12313a", { roughness: 0.9 })); floor.position.y = -0.3; scene.add(floor);
  const hex = new THREE.CylinderGeometry(1.5, 1.5, 0.12, 6), hexMat = std("#173f4a", { roughness: 0.8 });
  const tiles = new THREE.InstancedMesh(hex, hexMat, 1400); let ti = 0; const m4 = new THREE.Matrix4();
  for (let q = -14; q <= 14; q++) for (let r = -14; r <= 14; r++) { const x = (q + r / 2) * 2.7, z = r * 2.34; if (Math.hypot(x, z) > 32 || ti >= 1400) continue; m4.makeTranslation(x, 0.02, z); tiles.setMatrixAt(ti++, m4); }
  tiles.count = ti; scene.add(tiles);

  // central hologram: a slowly turning caffeine-ish molecule above a glowing ring
  const holo = new THREE.Group(); scene.add(holo); holo.position.y = 7;
  const caf = molecule(THREE, [["C", 0, 0, 0], ["N", 1.2, 0.7, 0], ["C", 2.4, 0, 0], ["N", 2.4, -1.4, 0], ["C", 1.2, -2.1, 0], ["C", 0, -1.4, 0], ["O", -1.1, 0.6, 0], ["O", 3.5, 0.6, 0], ["N", -1.2, -2.1, 0], ["C", -0.8, -3.3, 0], ["N", 0.5, -3.4, 0], ["C", 1.2, 2.1, 0], ["C", 3.6, -2.1, 0], ["C", -2.6, -1.7, 0]],
    [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5, 2], [5, 0], [0, 6, 2], [2, 7, 2], [5, 8], [8, 9], [9, 10, 2], [10, 4], [1, 11], [3, 12], [8, 13]], { scale: 0.9 }); caf.scale.setScalar(1.5);
  caf.position.set(-0.9, 2.2, 0); holo.add(caf);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(5.5, 0.12, 12, 96), std("#6fd3ff", { emissive: "#6fd3ff", emissiveIntensity: 0.8 })); ring.rotation.x = Math.PI / 2; ring.position.y = -6.6; holo.add(ring);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(5.3, 5.3, 12, 48, 1, true), new THREE.MeshBasicMaterial({ color: "#6fd3ff", transparent: true, opacity: 0.05, side: THREE.DoubleSide, depthWrite: false })); beam.position.y = -0.6; holo.add(beam);

  // learning path
  const pts = []; const n = topics.length;
  for (let k = 0; k <= (n - 1) * 12; k++) { const p = stationPos(k / 12, n); p.y = 0.15; pts.push(p); }
  const pathCurve = new THREE.CatmullRomCurve3(pts);
  const path = new THREE.Mesh(new THREE.TubeGeometry(pathCurve, 400, 0.18, 8), std("#ffcf5a", { emissive: "#ffcf5a", emissiveIntensity: 0.5 })); scene.add(path);
  const sparks = new THREE.InstancedMesh(new THREE.SphereGeometry(0.22, 10, 8), new THREE.MeshBasicMaterial({ color: "#fff3cf" }), 30); scene.add(sparks);

  // stations
  const stations = topics.map((t, i) => {
    const g = new THREE.Group(), p = stationPos(i, n); g.position.copy(p); scene.add(g);
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 2.1, 1.4, 6), std("#20505c", { roughness: 0.6 })); ped.position.y = 0.7; g.add(ped);
    const glow = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.12, 6), std("#6fd3ff", { emissive: "#6fd3ff", emissiveIntensity: 0.7 })); glow.position.y = 1.45; g.add(glow);
    const em = emblem(t.id); em.position.y = 3.6; em.scale.setScalar(1.6); g.add(em);
    // four progress gems, one per level
    const gems = LEVEL_COL.map((c, k) => { const gm = new THREE.Mesh(new THREE.OctahedronGeometry(0.2), std(c, { emissive: c, emissiveIntensity: 0.15, transparent: true, opacity: 0.35 })); const a = k / 4 * Math.PI * 2 + Math.PI / 4; gm.position.set(Math.cos(a) * 1.45, 1.75, Math.sin(a) * 1.45); g.add(gm); return gm; });
    const hit = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 6, 8), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = 2.6; hit.userData.topic = t; g.add(hit);
    return { t, g, em, glow, gems, hit, ph: i * 0.7 };
  });

  // picking
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(); let hover = null, downAt = null;
  const pick = e => { const r = canvas.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera); const h = ray.intersectObjects(stations.map(s => s.hit))[0]; return h ? h.object.userData.topic : null; };
  canvas.addEventListener("pointermove", e => { const t = pick(e); if (t !== hover) { hover = t; canvas.style.cursor = t ? "pointer" : "grab"; } onHover?.(t, e); });
  canvas.addEventListener("pointerdown", e => { downAt = [e.clientX, e.clientY]; });
  canvas.addEventListener("pointerup", e => { if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 6) return; const t = pick(e); if (t) onPick?.(t); });

  const resize = () => { const w = canvas.clientWidth, h = canvas.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  addEventListener("resize", resize); resize();

  let paused = false; const frameCbs = []; const clock = new THREE.Clock(); const v = new THREE.Vector3(), tmp = new THREE.Vector3();
  let fly = null;
  renderer.setAnimationLoop(() => {
    if (paused) return;
    const dt = Math.min(0.05, clock.getDelta()), t = clock.elapsedTime;
    holo.rotation.y = t * 0.2; caf.rotation.x = Math.sin(t * 0.3) * 0.3;
    for (let k = 0; k < 30; k++) { const u = (k / 30 + t * 0.012) % 1; pathCurve.getPointAt(u, v); m4.makeTranslation(v.x, v.y + 0.15, v.z); sparks.setMatrixAt(k, m4); } sparks.instanceMatrix.needsUpdate = true;
    stations.forEach(s => {
      const hot = s.t === hover; s.em.rotation.y += dt * (hot ? 1.6 : 0.45); s.em.position.y = 3.6 + Math.sin(t * 1.2 + s.ph) * 0.18;
      s.glow.material.emissiveIntensity = hot ? 1.6 : 0.6 + Math.sin(t * 2 + s.ph) * 0.15;
      s.em.children.forEach(c => {
        if (c.userData.orbit) { const { ring: rg, ph } = c.userData.orbit, a = t * 2 + ph; tmp.set(Math.cos(a) * 1.1, Math.sin(a) * 1.1, 0).applyEuler(rg.rotation); c.position.copy(tmp); }
        if (c.userData.spin !== undefined) { const a = t * 3 + c.userData.spin; c.position.set(Math.cos(a) * 0.7, Math.sin(a * 2) * 0.2, Math.sin(a) * 0.7); }
        if (c.userData.flame) c.scale.set(1, 1 + Math.sin(t * 9 + c.id) * 0.08, 1);
        if (c.userData.tilt) c.rotation.z = Math.sin(t * 0.9) * 0.12;
        if (c.userData.ph) c.material.color.setHSL((Math.sin(t * 0.5) + 1) * 0.35, 0.8, 0.55);
      });
    });
    if (fly) { fly.k = Math.min(1, fly.k + dt * 1.2); const e = fly.k * fly.k * (3 - 2 * fly.k); camera.position.lerpVectors(fly.p0, fly.p1, e); controls.target.lerpVectors(fly.t0, fly.t1, e); if (fly.k >= 1) fly = null; }
    controls.update(); renderer.render(scene, camera); frameCbs.forEach(f => f());
  });

  return {
    onFrame: f => frameCbs.push(f),
    setPaused: p => { paused = p; if (!p) clock.getDelta(); },
    project(t) { const s = stations.find(x => x.t === t); v.copy(s.g.position); v.y += 5.6; const d = v.clone().project(camera); return { x: (d.x + 1) / 2, y: (1 - d.y) / 2, front: d.z < 1, dist: camera.position.distanceTo(v) }; },
    setProgress(id, levelsDone) { const s = stations.find(x => x.t.id === id); if (!s) return; s.gems.forEach((gm, k) => { const on = levelsDone[k]; gm.material.opacity = on ? 1 : 0.3; gm.material.emissiveIntensity = on ? 1 : 0.15; }); },
    flyTo(t) { const s = stations.find(x => x.t === t); const tp = s.g.position.clone().setY(3); const dir = tp.clone().normalize(); fly = { k: 0, p0: camera.position.clone(), t0: controls.target.clone(), t1: tp, p1: tp.clone().add(dir.multiplyScalar(14)).setY(11) }; },
    home() { fly = { k: 0, p0: camera.position.clone(), t0: controls.target.clone(), t1: new THREE.Vector3(0, 2, 0), p1: new THREE.Vector3(0, 34, 48) }; },
  };
}
