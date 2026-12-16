// The Living Scale: five scale stations stacked down the y-axis, from a living planet (top) to a single atom (bottom).
// Each station is a procedural 3D object with its topics as glowing orbs on a tilted ring around it.
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const GAP = 70;                 // vertical distance between stations
const RING = 12.5;              // orb ring radius
const TILT = 0.36;              // ring tilt (radians)
const BG = { planet: "#050b1e", organism: "#2c1220", cell: "#04282a", molecule: "#170c33", atom: "#020409" };
const reducedMQ = matchMedia("(prefers-reduced-motion: reduce)");

// ── small deterministic noise (value noise in 3D, so sphere textures have no seam)
function h3(x, y, z) { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); }
function vn3(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  const l = (a, b, t) => a + (b - a) * t;
  const c = (dx, dy, dz) => h3(xi + dx, yi + dy, zi + dz);
  return l(l(l(c(0, 0, 0), c(1, 0, 0), u), l(c(0, 1, 0), c(1, 1, 0), u), v), l(l(c(0, 0, 1), c(1, 0, 1), u), l(c(0, 1, 1), c(1, 1, 1), u), v), w);
}
function fbm3(x, y, z, oct = 5) { let s = 0, a = 0.5, f = 1; for (let i = 0; i < oct; i++) { s += a * vn3(x * f, y * f, z * f); f *= 2.03; a *= 0.5; } return s; }
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ── shared materials / textures
function glowTexture() {
  const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d");
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.18, "rgba(255,255,255,.75)"); r.addColorStop(0.45, "rgba(255,255,255,.18)"); r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function rimMaterial(color, { power = 2.2, intensity = 1, side = THREE.FrontSide } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) }, uPow: { value: power }, uInt: { value: intensity } },
    vertexShader: `varying vec3 vN; varying vec3 vV;
      void main(){ vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position,1.0); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 uColor; uniform float uPow; uniform float uInt; varying vec3 vN; varying vec3 vV;
      void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), uPow) * uInt; gl_FragColor = vec4(uColor * f, f); }`,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side,
  });
}

// ── station builders. Each returns { group, tick(t, dt, motion), occR }
function buildPlanet(glow) {
  const group = new THREE.Group();
  const W = 512, H = 256;
  const land = document.createElement("canvas"); land.width = W; land.height = H;
  const clouds = document.createElement("canvas"); clouds.width = W; clouds.height = H;
  const lg = land.getContext("2d"), cg = clouds.getContext("2d");
  const li = lg.createImageData(W, H), ci = cg.createImageData(W, H);
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const deep = [9, 42, 92], shallow = [28, 104, 150], green = [58, 112, 56], dry = [184, 156, 98], hill = [112, 98, 72], ice = [236, 242, 248];
  for (let y = 0; y < H; y++) {
    const lat = (0.5 - y / H) * Math.PI, cl = Math.cos(lat), sl = Math.sin(lat);
    for (let x = 0; x < W; x++) {
      const lon = (x / W) * Math.PI * 2, px = cl * Math.cos(lon), pz = cl * Math.sin(lon), py = sl;
      const e = fbm3(px * 1.7 + 3, py * 1.7, pz * 1.7) + 0.22 * fbm3(px * 6, py * 6, pz * 6, 3) - 0.62;
      const alat = Math.abs(lat) / (Math.PI / 2);
      let c;
      if (e < 0) c = mix(deep, shallow, smooth(-0.22, 0, e));
      else {
        const desert = smooth(0.12, 0.02, Math.abs(alat - 0.27)) * smooth(0.0, 0.08, e) * (0.6 + 0.6 * fbm3(px * 4, py * 4, pz * 4, 2));
        c = mix(green, dry, Math.min(1, desert));
        c = mix(c, hill, smooth(0.12, 0.24, e));
        c = mix(c, [44, 88, 50], smooth(0.35, 0.1, alat) * 0.4);
      }
      const polar = smooth(0.78, 0.9, alat + 0.05 * fbm3(px * 5, py * 5, pz * 5, 2));
      c = mix(c, ice, polar);
      const k = (y * W + x) * 4; li.data[k] = c[0]; li.data[k + 1] = c[1]; li.data[k + 2] = c[2]; li.data[k + 3] = 255;
      const cv = fbm3(px * 2.6 + 9, py * 5.2, pz * 2.6 - 4, 5);
      const a = smooth(0.5, 0.72, cv) * 235;
      ci.data[k] = ci.data[k + 1] = ci.data[k + 2] = 255; ci.data[k + 3] = a;
    }
  }
  lg.putImageData(li, 0, 0); cg.putImageData(ci, 0, 0);
  const tex = new THREE.CanvasTexture(land); tex.colorSpace = THREE.SRGBColorSpace;
  const ctex = new THREE.CanvasTexture(clouds); ctex.colorSpace = THREE.SRGBColorSpace;
  const earth = new THREE.Mesh(new THREE.SphereGeometry(7, 64, 40), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, metalness: 0 }));
  const cloud = new THREE.Mesh(new THREE.SphereGeometry(7.14, 64, 40), new THREE.MeshStandardMaterial({ map: ctex, transparent: true, depthWrite: false, roughness: 1 }));
  const atm = new THREE.Mesh(new THREE.SphereGeometry(7.3, 48, 32), rimMaterial("#7cc6ff", { power: 3, intensity: 1.4 }));
  const halo = new THREE.Mesh(new THREE.SphereGeometry(8.1, 48, 32), rimMaterial("#4aa8ff", { power: 1.6, intensity: 0.55, side: THREE.BackSide }));
  earth.rotation.z = cloud.rotation.z = 0.41;
  group.add(earth, cloud, atm, halo);
  // a tiny moon for scale and charm
  const moon = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9, 2), new THREE.MeshStandardMaterial({ color: "#bfc3cc", roughness: 1, flatShading: true }));
  group.add(moon);
  return {
    group, occR: 7.1,
    tick(t, dt, motion) {
      if (!motion) return;
      earth.rotation.y += dt * 0.05; cloud.rotation.y += dt * 0.065;
      moon.position.set(Math.cos(t * 0.07) * 19, 4 + Math.sin(t * 0.07) * 2, Math.sin(t * 0.07) * -19);
    },
    init() { moon.position.set(19, 4, 0); },
  };
}

function buildOrganism(glow) {
  const group = new THREE.Group();
  const body = new THREE.Group(); body.position.set(-2.2, 0, 0); group.add(body);
  const skin = rimMaterial("#ffb39a", { power: 1.7, intensity: 1.05 });
  const fill = new THREE.MeshBasicMaterial({ color: "#ff9d8a", transparent: true, opacity: 0.07, depthWrite: false });
  const part = (geo, x, y, z, rz = 0, sx = 1, sz = 1) => {
    for (const m of [skin, fill]) { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.z = rz; o.scale.set(sx, 1, sz); body.add(o); }
  };
  part(new THREE.SphereGeometry(1.15, 24, 18), 0, 6.1, 0);                    // head
  part(new THREE.CylinderGeometry(0.42, 0.5, 0.8, 12), 0, 4.85, 0);           // neck
  part(new THREE.CapsuleGeometry(1.45, 2.4, 6, 16), 0, 2.6, 0, 0, 1.12, 0.62); // torso
  part(new THREE.SphereGeometry(1.35, 20, 14), 0, 0.55, 0, 0, 1.15, 0.7);     // pelvis
  part(new THREE.CapsuleGeometry(0.42, 3.0, 4, 10), -2.15, 2.35, 0, -0.16);   // arms
  part(new THREE.CapsuleGeometry(0.42, 3.0, 4, 10), 2.15, 2.35, 0, 0.16);
  part(new THREE.CapsuleGeometry(0.56, 4.4, 4, 10), -0.78, -2.8, 0, 0.03);    // legs
  part(new THREE.CapsuleGeometry(0.56, 4.4, 4, 10), 0.78, -2.8, 0, -0.03);
  // heart + vessels
  const heart = new THREE.Group(); heart.position.set(0.35, 3.0, 0.25); body.add(heart);
  const hm = new THREE.MeshStandardMaterial({ color: "#ff3d5a", emissive: "#ff1f45", emissiveIntensity: 1.2, roughness: 0.5 });
  const lobe1 = new THREE.Mesh(new THREE.SphereGeometry(0.38, 16, 12), hm); lobe1.position.set(-0.2, 0.12, 0);
  const lobe2 = lobe1.clone(); lobe2.position.x = 0.2;
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.52, 0.8, 16), hm); tip.rotation.z = Math.PI; tip.position.y = -0.32;
  heart.add(lobe1, lobe2, tip); heart.rotation.z = -0.35;
  const hg = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: "#ff4060", blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.9 }));
  hg.scale.setScalar(3.4); hg.position.copy(heart.position); body.add(hg);
  const vessel = (pts, color) => {
    const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
    body.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.06, 5), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.75 })));
  };
  vessel([[0.35, 3.3, 0.2], [0.1, 4.2, 0.15], [0, 5.2, 0.1], [0.1, 6.0, 0.2]], "#ff5a6e");
  vessel([[0.2, 3.3, 0.2], [-1.4, 3.7, 0.1], [-2.3, 2.4, 0.1], [-2.5, 0.6, 0.1]], "#ff5a6e");
  vessel([[0.5, 3.3, 0.2], [1.5, 3.7, 0.1], [2.3, 2.4, 0.1], [2.5, 0.6, 0.1]], "#5aa8ff");
  vessel([[0.3, 2.6, 0.2], [0.0, 1.0, 0.2], [-0.8, -1.2, 0.1], [-0.8, -4.6, 0.1]], "#ff5a6e");
  vessel([[0.4, 2.6, 0.2], [0.4, 1.0, 0.2], [0.8, -1.2, 0.1], [0.8, -4.6, 0.1]], "#5aa8ff");
  // a softly glowing brain
  const brain = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: "#ffb0e0", blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.75 }));
  brain.scale.setScalar(2.2); brain.position.set(0, 6.35, 0); body.add(brain);
  // a small tree
  const tree = new THREE.Group(); tree.position.set(5.6, -5.2, -1); group.add(tree);
  const bark = new THREE.MeshStandardMaterial({ color: "#7a5236", roughness: 1, flatShading: true });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.5, 5.4, 7), bark); trunk.position.y = 2.7; tree.add(trunk);
  [[-0.6, 3.8, 0.9], [0.7, 4.3, -0.8]].forEach(([x, y, rz]) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.18, 2, 5), bark); b.position.set(x, y, 0); b.rotation.z = rz; tree.add(b); });
  const leafCols = ["#5fbf5a", "#7ad06a", "#4aa64d", "#8fdc75"];
  const leaves = [];
  [[0, 6.4, 0, 1.9], [-1.4, 5.5, 0.4, 1.3], [1.4, 5.7, -0.3, 1.4], [0.3, 7.6, -0.2, 1.2], [-0.6, 6.6, 1.0, 1.1], [0.9, 6.2, 1.0, 1.0]].forEach(([x, y, z, r], i) => {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), new THREE.MeshStandardMaterial({ color: leafCols[i % 4], roughness: 0.8, flatShading: true }));
    m.position.set(x, y, z); m.rotation.set(i, i * 2, 0); tree.add(m); leaves.push(m);
  });
  // ground disc
  const gc = document.createElement("canvas"); gc.width = gc.height = 128; const g = gc.getContext("2d");
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,190,170,.35)"); gr.addColorStop(1, "rgba(255,190,170,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const gt = new THREE.CanvasTexture(gc); gt.colorSpace = THREE.SRGBColorSpace;
  const ground = new THREE.Mesh(new THREE.CircleGeometry(12, 40), new THREE.MeshBasicMaterial({ map: gt, transparent: true, depthWrite: false }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -5.25; group.add(ground);
  group.position.y = 0.4;
  return {
    group, occR: 0,
    tick(t, dt, motion) {
      if (!motion) return;
      const beat = t % 1.0, s = 1 + 0.16 * Math.exp(-Math.pow((beat - 0.08) / 0.05, 2)) + 0.1 * Math.exp(-Math.pow((beat - 0.3) / 0.06, 2));
      heart.scale.setScalar(s); hg.material.opacity = 0.55 + (s - 1) * 2.4;
      brain.material.opacity = 0.55 + 0.2 * Math.sin(t * 3.1) * Math.sin(t * 1.7);
      leaves.forEach((l, i) => (l.rotation.y = i * 2 + Math.sin(t * 0.8 + i) * 0.08));
      tree.rotation.z = Math.sin(t * 0.6) * 0.015;
    },
  };
}

function buildCell(glow) {
  const group = new THREE.Group();
  group.add(new THREE.Mesh(new THREE.SphereGeometry(8, 64, 40), rimMaterial("#5fe0c8", { power: 2.4, intensity: 1.2 })));
  group.add(new THREE.Mesh(new THREE.SphereGeometry(7.85, 48, 32), new THREE.MeshBasicMaterial({ color: "#3fbfae", transparent: true, opacity: 0.06, depthWrite: false, side: THREE.BackSide })));
  // nucleus (bumpy) with pores
  const ng = new THREE.IcosahedronGeometry(2.6, 4); const p = ng.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = 1 + 0.06 * (vn3(v.x * 1.8, v.y * 1.8, v.z * 1.8) - 0.5); v.multiplyScalar(n); p.setXYZ(i, v.x, v.y, v.z); }
  ng.computeVertexNormals();
  const nucleus = new THREE.Mesh(ng, new THREE.MeshStandardMaterial({ color: "#8a63d8", roughness: 0.55, emissive: "#2a1660", emissiveIntensity: 0.6 }));
  nucleus.position.set(-0.6, 0.2, 0); group.add(nucleus);
  const nrim = new THREE.Mesh(new THREE.SphereGeometry(2.75, 32, 24), rimMaterial("#c9a2ff", { power: 2, intensity: 0.8 })); nrim.position.copy(nucleus.position); group.add(nrim);
  // endoplasmic reticulum: folded ribbons wrapped round the nucleus
  const erMat = new THREE.MeshStandardMaterial({ color: "#47c7a6", roughness: 0.6, emissive: "#0b3d33", emissiveIntensity: 0.6 });
  for (let i = 0; i < 4; i++) {
    const pts = []; const r0 = 3.3 + i * 0.42;
    for (let k = 0; k <= 40; k++) { const a = -1.6 + (k / 40) * 3.6; pts.push(new THREE.Vector3(Math.cos(a) * (r0 + 0.25 * Math.sin(k * 0.9 + i)), 0.5 * Math.sin(k * 0.6 + i * 1.3) + (i - 1.5) * 0.35, Math.sin(a) * (r0 + 0.25 * Math.sin(k * 0.9 + i)))); }
    const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.13, 6), erMat);
    tube.position.copy(nucleus.position); tube.rotation.y = 0.6; group.add(tube);
  }
  // golgi: stacked curved cisternae
  const golgi = new THREE.Group(); golgi.position.set(4.2, -1.2, -1.8); golgi.rotation.set(0.3, -0.7, 0.4); group.add(golgi);
  const gm = new THREE.MeshStandardMaterial({ color: "#ffcf5a", roughness: 0.5, emissive: "#5a3a00", emissiveIntensity: 0.5 });
  for (let i = 0; i < 4; i++) { const g = new THREE.Mesh(new THREE.TorusGeometry(1.4 - i * 0.12, 0.11, 6, 24, 2.2), gm); g.position.z = i * 0.32; g.scale.y = 0.75; golgi.add(g); }
  // mitochondria
  const mito = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.42, 1.3, 4, 10), new THREE.MeshStandardMaterial({ color: "#ff8a4c", roughness: 0.5, emissive: "#5a1d00", emissiveIntensity: 0.5 }), 7);
  const mitos = [];
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.4, r = 5.2 + (i % 3) * 0.5;
    mitos.push({ pos: new THREE.Vector3(Math.cos(a) * r, Math.sin(i * 2.1) * 2.6, Math.sin(a) * r), rot: new THREE.Euler(i, i * 1.7, i * 0.5), spin: 0.15 + (i % 3) * 0.06 });
  }
  group.add(mito);
  // ribosome specks + vesicles
  const N = 46, ves = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshStandardMaterial({ color: "#d8fff4", roughness: 0.3, emissive: "#3aa890", emissiveIntensity: 0.6 }), N);
  const vs = [];
  for (let i = 0; i < N; i++) {
    const d = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize().multiplyScalar(3.4 + Math.random() * 3.6);
    vs.push({ p: d, s: 0.12 + Math.random() * 0.22, ph: Math.random() * 6.28, sp: 0.3 + Math.random() * 0.5 });
  }
  group.add(ves);
  const place = t => {
    mitos.forEach((m, i) => { dummy.position.copy(m.pos); dummy.rotation.set(m.rot.x + t * m.spin, m.rot.y + t * m.spin * 0.7, m.rot.z); dummy.scale.setScalar(1); dummy.updateMatrix(); mito.setMatrixAt(i, dummy.matrix); });
    mito.instanceMatrix.needsUpdate = true;
    vs.forEach((o, i) => {
      dummy.position.set(o.p.x + Math.sin(t * o.sp + o.ph) * 0.5, o.p.y + Math.cos(t * o.sp * 0.8 + o.ph) * 0.5, o.p.z + Math.sin(t * o.sp * 0.6 + o.ph * 2) * 0.5);
      dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(o.s); dummy.updateMatrix(); ves.setMatrixAt(i, dummy.matrix);
    });
    ves.instanceMatrix.needsUpdate = true;
  };
  return {
    group, occR: 0,
    init() { place(0); },
    tick(t, dt, motion) { if (!motion) return; place(t); group.rotation.y += dt * 0.03; nucleus.rotation.y += dt * 0.05; },
  };
}

function buildMolecule(glow) {
  const group = new THREE.Group();
  const helix = new THREE.Group(); helix.position.set(-3.6, 0, 0); helix.rotation.z = 0.32; group.add(helix);
  const BP = 34, R = 2.1, rise = 0.52, twist = 0.62;
  const baseCol = { A: "#ff7a57", T: "#ffcf5a", G: "#8be08b", C: "#6fd3ff" };
  const pair = { A: "T", T: "A", G: "C", C: "G" };
  const seq = "ATGCGTACCGATTAGCCGTAGGCTAATCGGATCC";
  const back = new THREE.InstancedMesh(new THREE.SphereGeometry(0.34, 12, 8), new THREE.MeshStandardMaterial({ color: "#efe9ff", roughness: 0.35, emissive: "#4a3a80", emissiveIntensity: 0.4 }), BP * 2);
  const rung = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.15, 0.15, 1, 8), new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.4, emissive: "#ffffff", emissiveIntensity: 0.15 }), BP * 2);
  const d = new THREE.Object3D(), c = new THREE.Color(), y0 = -((BP - 1) * rise) / 2;
  const strands = [[], []];
  for (let i = 0; i < BP; i++) {
    const a = i * twist, y = y0 + i * rise;
    const p1 = new THREE.Vector3(Math.cos(a) * R, y, Math.sin(a) * R), p2 = new THREE.Vector3(Math.cos(a + 2.4) * R, y, Math.sin(a + 2.4) * R);
    strands[0].push(p1); strands[1].push(p2);
    d.position.copy(p1); d.updateMatrix(); back.setMatrixAt(i * 2, d.matrix);
    d.position.copy(p2); d.updateMatrix(); back.setMatrixAt(i * 2 + 1, d.matrix);
    const b1 = seq[i % seq.length], b2 = pair[b1], mid = p1.clone().add(p2).multiplyScalar(0.5);
    [[p1, b1], [p2, b2]].forEach(([p, b], k) => {
      const len = p.distanceTo(mid);
      d.position.copy(p).add(mid).multiplyScalar(0.5);
      d.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), mid.clone().sub(p).normalize());
      d.scale.set(1, len * 0.94, 1); d.updateMatrix(); rung.setMatrixAt(i * 2 + k, d.matrix);
      rung.setColorAt(i * 2 + k, c.set(baseCol[b]));
      d.quaternion.identity(); d.scale.set(1, 1, 1);
    });
  }
  helix.add(back, rung);
  strands.forEach((s, k) => helix.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(s), BP * 6, 0.12, 6), new THREE.MeshStandardMaterial({ color: k ? "#b9a2ff" : "#ffd0f0", roughness: 0.4, emissive: k ? "#3a2a8a" : "#6a2a5a", emissiveIntensity: 0.5 }))));
  // a lumpy protein
  const pg = new THREE.IcosahedronGeometry(2.7, 4), pp = pg.attributes.position, v = new THREE.Vector3(), cols = [];
  const ca = new THREE.Color("#e7b3ff"), cb = new THREE.Color("#ff9ec7"), cc = new THREE.Color("#7fd6ff");
  for (let i = 0; i < pp.count; i++) {
    v.fromBufferAttribute(pp, i); const n = fbm3(v.x * 0.55 + 5, v.y * 0.55, v.z * 0.55, 4);
    v.multiplyScalar(0.75 + n * 0.75); pp.setXYZ(i, v.x, v.y, v.z);
    const k = fbm3(v.x * 0.9, v.y * 0.9 + 3, v.z * 0.9, 2); const col = k < 0.45 ? ca.clone().lerp(cc, smooth(0.3, 0.45, k)) : ca.clone().lerp(cb, smooth(0.45, 0.65, k));
    cols.push(col.r, col.g, col.b);
  }
  pg.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3)); pg.computeVertexNormals();
  const protein = new THREE.Mesh(pg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, flatShading: true }));
  protein.position.set(5, -0.6, -0.5); group.add(protein);
  return {
    group, occR: 0,
    tick(t, dt, motion) { if (!motion) return; helix.rotation.y += dt * 0.35; protein.rotation.y += dt * 0.12; protein.rotation.x = Math.sin(t * 0.3) * 0.2; },
  };
}

function buildAtom(glow) {
  const group = new THREE.Group();
  const atom = new THREE.Group(); atom.position.set(-1.6, 0.4, 0); group.add(atom);
  const nuc = new THREE.Group(); atom.add(nuc);
  const pm = new THREE.MeshStandardMaterial({ color: "#ff6a50", roughness: 0.35, emissive: "#5a1000", emissiveIntensity: 0.6 });
  const nm = new THREE.MeshStandardMaterial({ color: "#9fb4d8", roughness: 0.35, emissive: "#1a2a4a", emissiveIntensity: 0.5 });
  const ga = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < 12; i++) {
    const y = 1 - (i / 11) * 2, r = Math.sqrt(1 - y * y), th = ga * i;
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), i % 2 ? pm : nm);
    s.position.set(Math.cos(th) * r * 0.62, y * 0.62, Math.sin(th) * r * 0.62); nuc.add(s);
  }
  const ng = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: "#ff9a6a", blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.55 }));
  ng.scale.setScalar(4); atom.add(ng);
  // orbits: 1s (2 electrons), 2s/2p (4 electrons) as tilted rings
  const orbits = [{ r: 2.4, tilt: [0.3, 0, 0.2], n: 2, sp: 1.3 }, { r: 5.2, tilt: [1.2, 0.2, 0], n: 2, sp: 0.7 }, { r: 5.2, tilt: [-0.5, 0.9, 0.4], n: 2, sp: 0.62 }];
  const els = [];
  const em = new THREE.MeshBasicMaterial({ color: "#bfe6ff" });
  orbits.forEach((o, oi) => {
    const ring = new THREE.Group(); ring.rotation.set(...o.tilt); atom.add(ring);
    const pts = []; for (let k = 0; k <= 96; k++) { const a = (k / 96) * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * o.r, 0, Math.sin(a) * o.r)); }
    ring.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: "#7fb4ff", transparent: true, opacity: 0.35 })));
    for (let k = 0; k < o.n; k++) {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), em);
      const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: "#6fb8ff", blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
      g.scale.setScalar(1.4); e.add(g); ring.add(e);
      els.push({ e, r: o.r, sp: o.sp, ph: (k / o.n) * Math.PI * 2 + oi });
    }
  });
  // electron haze
  const haze = new THREE.Mesh(new THREE.SphereGeometry(5.6, 32, 24), rimMaterial("#3b7dff", { power: 1.4, intensity: 0.35 }));
  atom.add(haze);
  // a water molecule
  const water = new THREE.Group(); water.position.set(7.4, -1.8, 1); group.add(water);
  const O = new THREE.Mesh(new THREE.SphereGeometry(0.95, 24, 16), new THREE.MeshStandardMaterial({ color: "#ff4d4d", roughness: 0.3, emissive: "#4a0000", emissiveIntensity: 0.5 }));
  water.add(O);
  const ang = (104.5 / 2) * Math.PI / 180;
  [-1, 1].forEach(s => {
    const H = new THREE.Mesh(new THREE.SphereGeometry(0.55, 20, 14), new THREE.MeshStandardMaterial({ color: "#f4f6ff", roughness: 0.3 }));
    H.position.set(Math.sin(ang) * 1.35 * s, -Math.cos(ang) * 1.35, 0); water.add(H);
  });
  const place = t => els.forEach(o => { const a = o.ph + t * o.sp; o.e.position.set(Math.cos(a) * o.r, 0, Math.sin(a) * o.r); });
  return {
    group, occR: 0,
    init() { place(0); },
    tick(t, dt, motion) {
      if (!motion) return; place(t);
      nuc.rotation.y += dt * 0.2; nuc.rotation.x += dt * 0.07;
      water.rotation.y += dt * 0.5; water.rotation.x = Math.sin(t * 0.4) * 0.3;
      ng.material.opacity = 0.45 + 0.12 * Math.sin(t * 2);
    },
  };
}

const BUILDERS = { planet: buildPlanet, organism: buildOrganism, cell: buildCell, molecule: buildMolecule, atom: buildAtom };

export function createWorld(canvas, { topics, stations, onPick, onHover, onArrive }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  const bgCols = stations.map(s => new THREE.Color(BG[s.id] || "#05070c"));
  scene.background = bgCols[0].clone();
  scene.fog = new THREE.Fog(bgCols[0].clone(), 50, 100);

  const camera = new THREE.PerspectiveCamera(45, 1, 0.3, 600);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true; controls.dampingFactor = 0.07; controls.enablePan = false;
  controls.rotateSpeed = 0.7; controls.minPolarAngle = 0.35; controls.maxPolarAngle = Math.PI - 0.5;
  let motion = !reducedMQ.matches;
  controls.autoRotate = motion; controls.autoRotateSpeed = 0.35;

  scene.add(new THREE.HemisphereLight("#fff1e6", "#26304a", 1.1));
  const sun = new THREE.DirectionalLight("#fff4e0", 2.4); sun.position.set(-30, 18, 26); scene.add(sun);
  const fillL = new THREE.DirectionalLight("#9fc8ff", 0.5); fillL.position.set(30, -10, -20); scene.add(fillL);

  const glow = glowTexture();
  const stationY = i => -i * GAP;

  // stations
  const built = stations.map((s, i) => {
    const b = (BUILDERS[s.id] || buildCell)(glow);
    b.group.position.y += stationY(i); scene.add(b.group); b.init?.(); return b;
  });

  // starfield near the planet
  const starGeo = new THREE.BufferGeometry(), SN = 1400, sa = new Float32Array(SN * 3);
  for (let i = 0; i < SN; i++) { const v = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize().multiplyScalar(160 + Math.random() * 120); sa.set([v.x, v.y, v.z], i * 3); }
  starGeo.setAttribute("position", new THREE.BufferAttribute(sa, 3));
  const starMat = new THREE.PointsMaterial({ color: "#ffffff", size: 1.1, sizeAttenuation: true, transparent: true, opacity: 0.9, depthWrite: false, fog: false, map: glow, blending: THREE.AdditiveBlending });
  const stars = new THREE.Points(starGeo, starMat); scene.add(stars);

  // depth particles: plankton, cells, molecules... tinted by station
  const PN = 2600, pa = new Float32Array(PN * 3), pc = new Float32Array(PN * 3), tint = stations.map(s => new THREE.Color(s.color));
  for (let i = 0; i < PN; i++) {
    const y = 25 - Math.random() * (GAP * (stations.length - 1) + 50), a = Math.random() * Math.PI * 2, r = 9 + Math.pow(Math.random(), 0.7) * 50;
    pa.set([Math.cos(a) * r, y, Math.sin(a) * r], i * 3);
    const f = Math.min(stations.length - 1, Math.max(0, -y / GAP)), k = Math.floor(f), c = tint[k].clone().lerp(tint[Math.min(k + 1, tint.length - 1)], f - k).lerp(new THREE.Color("#ffffff"), 0.35);
    pc.set([c.r, c.g, c.b], i * 3);
  }
  const pGeo = new THREE.BufferGeometry(); pGeo.setAttribute("position", new THREE.BufferAttribute(pa, 3)); pGeo.setAttribute("color", new THREE.BufferAttribute(pc, 3));
  const dust = new THREE.Points(pGeo, new THREE.PointsMaterial({ size: 0.32, vertexColors: true, map: glow, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(dust);

  // topic orbs on tilted rings
  const orbs = [], pickables = [];
  const coreGeo = new THREE.SphereGeometry(0.55, 20, 14), hitGeo = new THREE.SphereGeometry(1.9, 8, 6), hitMat = new THREE.MeshBasicMaterial({ visible: false });
  stations.forEach((s, si) => {
    const list = topics.filter(t => t.station === s.id);
    const ring = new THREE.Group(); ring.position.y = stationY(si); ring.rotation.set(TILT, 0, si % 2 ? 0.12 : -0.12); scene.add(ring);
    const pts = []; for (let k = 0; k <= 128; k++) { const a = (k / 128) * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * RING, 0, Math.sin(a) * RING)); }
    ring.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: s.color, transparent: true, opacity: 0.22, depthWrite: false })));
    list.forEach((t, k) => {
      const g = new THREE.Group(); ring.add(g);
      const col = new THREE.Color(s.color);
      const core = new THREE.Mesh(coreGeo, new THREE.MeshBasicMaterial({ color: col.clone().lerp(new THREE.Color("#ffffff"), 0.55) }));
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: col, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.95 }));
      halo.scale.setScalar(3.6);
      const hit = new THREE.Mesh(hitGeo, hitMat); hit.userData.topic = t;
      g.add(core, halo, hit); pickables.push(hit);
      orbs.push({ t, g, core, halo, si, base: (k / list.length) * Math.PI * 2 + si * 0.7, ph: Math.random() * 6.28 });
    });
  });
  let orbAngle = 0;
  const placeOrbs = time => orbs.forEach(o => {
    const a = o.base + orbAngle; o.g.position.set(Math.cos(a) * RING, Math.sin(time * 1.3 + o.ph) * 0.25, Math.sin(a) * RING);
  });
  placeOrbs(0);

  // ── camera framing: fit the ring to the viewport, whatever its shape
  let fitD = 32;
  function resize() {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight; renderer.setSize(w, h, false);
    const aspect = w / h; camera.aspect = aspect;
    camera.fov = aspect < 1 ? Math.min(68, 45 + (1 - aspect) * 40) : 45;
    camera.updateProjectionMatrix();
    const th = Math.tan((camera.fov * Math.PI) / 360);
    fitD = Math.max((RING + 3.5) / (th * aspect), (RING * 0.9) / th, 26);
    controls.minDistance = 11; controls.maxDistance = fitD * 1.7;
  }
  new ResizeObserver(resize).observe(canvas); resize();

  let station = 0;
  const homeOffset = (dist) => {
    // keep the user's current horizontal viewing direction, but reset elevation and distance
    const off = camera.position.clone().sub(controls.target); off.y = 0;
    if (off.lengthSq() < 1e-4) off.set(0, 0, 1);
    off.normalize();
    const el = 0.2; return new THREE.Vector3(off.x * Math.cos(el), Math.sin(el), off.z * Math.cos(el)).multiplyScalar(dist);
  };
  camera.position.set(0, stationY(0), 1).add(new THREE.Vector3(0, Math.sin(0.2), Math.cos(0.2)).multiplyScalar(fitD * 1.65));
  controls.target.set(0, stationY(0), 0); controls.update();

  let flight = null;
  function goTo(i, { instant = false, silent = false } = {}) {
    i = Math.max(0, Math.min(stations.length - 1, i));
    const toT = new THREE.Vector3(0, stationY(i), 0), toP = toT.clone().add(homeOffset(fitD));
    const dist = Math.abs(controls.target.y - toT.y) / GAP;
    station = i;
    if (instant || !motion) {
      camera.position.copy(toP); controls.target.copy(toT); controls.update(); flight = null;
      if (!silent) onArrive?.(i); return;
    }
    flight = { fromP: camera.position.clone(), toP, fromT: controls.target.clone(), toT, t: 0, dur: 1.1 + Math.min(1.6, dist * 0.45), silent };
  }

  // ── picking
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(); let hovered = null, downAt = null;
  function pick(e) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(pickables, false).find(h => Math.abs(h.point.y - controls.target.y) < 30);
    return hit ? hit.object.userData.topic : null;
  }
  canvas.addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse") return;
    const t = pick(e); if (t !== hovered) { hovered = t; canvas.style.cursor = t ? "pointer" : "grab"; onHover?.(t, e); } else if (t) onHover?.(t, e);
  });
  canvas.addEventListener("pointerdown", e => { downAt = [e.clientX, e.clientY]; controls.autoRotate = false; });
  canvas.addEventListener("pointerup", e => {
    if (downAt && Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) < 8) { const t = pick(e); if (t) onPick?.(t); }
    downAt = null; clearTimeout(resumeSpin); resumeSpin = setTimeout(() => (controls.autoRotate = motion), 6000);
  });
  let resumeSpin = 0;

  // ── projection helpers for HTML labels
  const tmp = new THREE.Vector3(), camDir = new THREE.Vector3(), occC = new THREE.Vector3();
  function project(topic) {
    const o = orbs.find(x => x.t === topic); if (!o) return { front: false };
    o.g.getWorldPosition(tmp); const world = tmp.clone();
    const near = Math.abs(world.y - controls.target.y) < 28;
    // is the orb hidden behind the station's opaque core (only the planet has one)?
    let behind = false; const occR = built[o.si].occR;
    if (occR) {
      occC.set(0, stationY(o.si), 0); const d = world.clone().sub(camera.position), L = d.length(); d.normalize();
      const s = occC.clone().sub(camera.position).dot(d);
      if (s > 0 && s < L) behind = occC.distanceTo(camera.position.clone().addScaledVector(d, s)) < occR;
    }
    tmp.y += 1.2; tmp.project(camera);
    return { x: (tmp.x + 1) / 2, y: (1 - tmp.y) / 2, z: tmp.z, front: tmp.z < 1, near, behind };
  }
  const depth = () => Math.max(0, Math.min(stations.length - 1, -controls.target.y / GAP));

  // ── loop
  let paused = false; const listeners = []; const clock = new THREE.Clock(); let time = 0;
  const bg = new THREE.Color();
  function frame() {
    const dt = Math.min(0.05, clock.getDelta());
    if (paused) return;
    time += dt;
    if (motion) orbAngle += dt * 0.06;
    placeOrbs(motion ? time : 0);
    orbs.forEach(o => { const s = o.t === hovered ? 1.45 : 1; o.core.scale.setScalar(s); o.halo.scale.setScalar(3.6 * s * (1 + (motion ? 0.06 * Math.sin(time * 2 + o.ph) : 0))); });
    const dep = depth();
    built.forEach((b, i) => { const vis = Math.abs(dep - i) < 1.05; b.group.visible = vis; if (vis) b.tick(time, dt, motion); });
    if (flight) {
      flight.t = Math.min(1, flight.t + dt / flight.dur); const x = flight.t, e = x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
      camera.position.lerpVectors(flight.fromP, flight.toP, e); controls.target.lerpVectors(flight.fromT, flight.toT, e);
      // swing slightly outwards mid-flight for a sense of zooming through
      const bulge = Math.sin(Math.PI * e) * 0.35; camDir.copy(camera.position).sub(controls.target); camera.position.addScaledVector(camDir, bulge * (Math.abs(flight.fromT.y - flight.toT.y) > 1 ? 1 : 0));
      if (flight.t >= 1) { const silent = flight.silent; flight = null; if (!silent) onArrive?.(station); }
    }
    // colours lerp with depth
    const k = Math.floor(dep), f = dep - k; bg.copy(bgCols[k]).lerp(bgCols[Math.min(k + 1, bgCols.length - 1)], f);
    scene.background.copy(bg); scene.fog.color.copy(bg);
    const cd = camera.position.distanceTo(controls.target); scene.fog.near = cd + 14; scene.fog.far = cd + 55;
    starMat.opacity = Math.max(0, 0.9 - dep * 1.6);
    dust.rotation.y = time * 0.006;
    controls.update(); renderer.render(scene, camera);
    listeners.forEach(fn => fn());
  }
  renderer.setAnimationLoop(frame);
  reducedMQ.addEventListener?.("change", () => { motion = !reducedMQ.matches; controls.autoRotate = motion; });

  return {
    goTo, project, depth,
    station: () => station,
    begin() { goTo(0); },
    onFrame: fn => listeners.push(fn),
    setPaused(v) { paused = v; if (!v) clock.getDelta(); },
    clearHover() { hovered = null; canvas.style.cursor = "grab"; },
  };
}
