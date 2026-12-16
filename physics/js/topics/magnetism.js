import { stage3d, C, clamp } from "../kit.js";

// ───────────────────────── shared physics: bar magnet as two point poles (units: 1 unit = 5 cm)
const D = 1.2;            // pole half-distance (units)
const B1 = 0.02;          // pole strength: B = B1 / r² (tesla, r in units)
const UNIT = 0.05;        // metres per unit
const COIL_R = 1.0;       // coil radius (units)
const AREA = Math.PI * (COIL_R * UNIT) ** 2; // m²
const CLIGHT = 299792458, EPS0 = 8.8541878128e-12;

function fieldAt(px, py, pz, mx, s, out) {
  out[0] = out[1] = out[2] = 0;
  for (let i = 0; i < 2; i++) {
    const sign = i ? -s : s, x = mx + (i ? -D : D);
    const dx = px - x, r2 = dx * dx + py * py + pz * pz + 0.04, k = B1 * sign / (r2 * Math.sqrt(r2));
    out[0] += k * dx; out[1] += k * py; out[2] += k * pz;
  }
  return out;
}
function bAvg(mx, s) { // mean B_x over the coil disc (5 sample points)
  const o = [0, 0, 0], r = COIL_R * 0.6; let t = 0;
  for (const [y, z] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) t += fieldAt(0, y, z, mx, s, o)[0];
  return t / 5;
}

function label(THREE, str, color, w = 0.6, h = 0.6) {
  const c = document.createElement("canvas"); c.width = 256; c.height = Math.round(256 * h / w);
  const g = c.getContext("2d"); g.font = `700 ${Math.round(c.height * 0.62)}px system-ui, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = color; g.fillText(str, c.width / 2, c.height / 2);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false }));
  sp.scale.set(w, h, 1); return sp;
}
function disposeGroup(g) { g.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); }

function buildLines(THREE, s) {
  const grp = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: "#ff9ec7", transparent: true, opacity: 0.85 });
  const Y = new THREE.Vector3(0, 1, 0), out = [0, 0, 0], src = s > 0 ? D : -D, sink = -src, n = 56;
  for (let i = 0; i < n; i++) {
    const yy = 1 - 2 * (i + 0.5) / n, r = Math.sqrt(1 - yy * yy), th = i * 2.39996;
    const dir = [yy, r * Math.cos(th), r * Math.sin(th)];
    if (dir[0] * Math.sign(src) < -0.2) continue;
    let p = [src + 0.3 * dir[0], 0.3 * dir[1], 0.3 * dir[2]]; const pts = [new THREE.Vector3(...p)];
    const h = 0.07;
    for (let k = 0; k < 900; k++) {
      let b = fieldAt(p[0], p[1], p[2], 0, s, out), m = Math.hypot(b[0], b[1], b[2]) || 1;
      const mid = [p[0] + b[0] / m * h / 2, p[1] + b[1] / m * h / 2, p[2] + b[2] / m * h / 2];
      b = fieldAt(mid[0], mid[1], mid[2], 0, s, out); m = Math.hypot(b[0], b[1], b[2]) || 1;
      p = [p[0] + b[0] / m * h, p[1] + b[1] / m * h, p[2] + b[2] / m * h];
      if (k % 4 === 0) pts.push(new THREE.Vector3(...p));
      if (Math.hypot(p[0] - sink, p[1], p[2]) < 0.25 || Math.hypot(...p) > 16) break;
    }
    if (pts.length < 4) continue;
    const curve = new THREE.CatmullRomCurve3(pts);
    grp.add(new THREE.Mesh(new THREE.TubeGeometry(curve, Math.min(160, pts.length * 2), 0.02, 5), mat));
    const t = 0.3, pos = curve.getPoint(t), tan = curve.getTangent(t);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.24, 8), mat);
    cone.position.copy(pos); cone.quaternion.setFromUnitVectors(Y, tan); grp.add(cone);
  }
  return grp;
}

// ───────────────────────── Model A (levels 0-1): bar magnet, field lines, compasses, coil and meter
function magnetModel(host, level) {
  return stage3d(host, api => {
    const { THREE, scene, ui, controls } = api;
    controls.autoRotate = level === 0 && controls.autoRotate; controls.autoRotateSpeed = 0.6;
    const X = new THREE.Vector3(1, 0, 0);
    let s = 1, x = 0, xPrev = 0, vx = 0, swing = false, phase = 0, omega = 1.2, turns = 100, targetRot = 0, emfS = 0;

    // magnet
    const mag = new THREE.Group(); scene.add(mag);
    const L = 2 * D + 0.4;
    const bodyN = new THREE.Mesh(new THREE.BoxGeometry(L / 2, 0.7, 0.7), new THREE.MeshStandardMaterial({ color: "#ff5d6c", emissive: "#4a0c16", roughness: 0.4 }));
    const bodyS = new THREE.Mesh(new THREE.BoxGeometry(L / 2, 0.7, 0.7), new THREE.MeshStandardMaterial({ color: "#6fd3ff", emissive: "#0c2f48", roughness: 0.4 }));
    bodyN.position.x = L / 4; bodyS.position.x = -L / 4;
    const lN = label(THREE, "N", "#ffffff"), lS = label(THREE, "S", "#0a1024");
    lN.position.set(L / 4, 0, 0.55); lS.position.set(-L / 4, 0, 0.55);
    mag.add(bodyN, bodyS, lN, lS);

    // field lines (rebuilt when the magnet is flipped)
    let lines = buildLines(THREE, s); scene.add(lines);
    const rebuild = () => { scene.remove(lines); disposeGroup(lines); lines = buildLines(THREE, s); scene.add(lines); };

    // compass needles on fixed spots
    const needles = [], spots = [];
    for (const px of [-4, -2, 0, 2, 4]) for (let a = 0; a < 3; a++) { const ang = a * 2.094 + px * 0.5 + 0.6; spots.push([px, 2.0 * Math.cos(ang), 2.0 * Math.sin(ang)]); }
    spots.push([-3.6, 0, 0.9], [3.6, 0, 0.9]);
    const coneN = new THREE.ConeGeometry(0.13, 0.55, 10); coneN.rotateZ(-Math.PI / 2); coneN.translate(0.275, 0, 0);
    const coneW = new THREE.ConeGeometry(0.13, 0.55, 10); coneW.rotateZ(Math.PI / 2); coneW.translate(-0.275, 0, 0);
    const mR = new THREE.MeshStandardMaterial({ color: "#ff5d6c", emissive: "#5a1020" }), mW = new THREE.MeshStandardMaterial({ color: "#f3ece0", emissive: "#303030" });
    for (const sp of spots) {
      const g = new THREE.Group(); g.add(new THREE.Mesh(coneN, mR), new THREE.Mesh(coneW, mW), new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), mW));
      g.position.set(...sp); scene.add(g); needles.push(g);
    }

    // coil, wires and meter (level 1)
    let needle, bulb, bulbMat;
    if (level >= 1) {
      const gold = new THREE.MeshStandardMaterial({ color: "#ffcf5a", emissive: "#4a3a08", metalness: 0.6, roughness: 0.35 });
      const tg = new THREE.TorusGeometry(COIL_R, 0.05, 8, 40); tg.rotateY(Math.PI / 2);
      for (let i = 0; i < 7; i++) { const t = new THREE.Mesh(tg, gold); t.position.x = -0.45 + i * 0.15; scene.add(t); }
      const wm = new THREE.LineBasicMaterial({ color: "#ffcf5a" });
      for (const z of [-0.4, 0.4]) { const gl = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(z * 1.1, -COIL_R, 0), new THREE.Vector3(z * 1.4, -3.3, 0)]); scene.add(new THREE.Line(gl, wm)); }
      const gauge = new THREE.Group(); gauge.position.set(0, -4.2, 0); scene.add(gauge);
      gauge.add(new THREE.Mesh(new THREE.CircleGeometry(1.15, 48), new THREE.MeshBasicMaterial({ color: "#101830" })));
      const ring = new THREE.Mesh(new THREE.RingGeometry(1.15, 1.22, 48), new THREE.MeshBasicMaterial({ color: "#ffcf5a" })); ring.position.z = 0.01; gauge.add(ring);
      const tickM = new THREE.LineBasicMaterial({ color: "#f3ece0" });
      for (let i = -4; i <= 4; i++) { const a = i / 4 * 1.0, c = Math.cos(a), sn = Math.sin(a); gauge.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-sn * 0.75, -0.6 + c * 0.75, 0.02), new THREE.Vector3(-sn * 0.92, -0.6 + c * 0.92, 0.02)]), tickM)); }
      const l0 = label(THREE, "0", "#f3ece0", 0.3, 0.3); l0.position.set(0, 0.62, 0.05); gauge.add(l0);
      const lm = label(THREE, "mV", "#ffcf5a", 0.5, 0.3); lm.position.set(0, -0.85, 0.05); gauge.add(lm);
      needle = new THREE.Group(); needle.position.set(0, -0.6, 0.05);
      const nb = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.95, 0.02), new THREE.MeshBasicMaterial({ color: "#ff5d6c" })); nb.position.y = 0.47; needle.add(nb);
      needle.add(new THREE.Mesh(new THREE.CircleGeometry(0.09, 16), new THREE.MeshBasicMaterial({ color: "#f3ece0" }))); gauge.add(needle);
      bulbMat = new THREE.MeshBasicMaterial({ color: "#2a2f45" }); bulb = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 20), bulbMat); bulb.position.set(2.2, -4.2, 0); scene.add(bulb);
      const lb = label(THREE, "lamp", "#f3ece0", 0.7, 0.3); lb.position.set(2.2, -4.85, 0); scene.add(lb);
      const lc = label(THREE, "coil", "#ffcf5a", 0.7, 0.3); lc.position.set(0, 1.4, 0); scene.add(lc);
    }

    // controls
    ui.button("Flip the magnet", () => { s = -s; targetRot = s > 0 ? 0 : Math.PI; rebuild(); });
    const pos = ui.slider(level ? "Magnet position (when held)" : "Move the magnet", -4, 4, 0.1, 0, v => { if (!swing) x = v; return level ? `${v.toFixed(1)}` : ""; });
    if (level >= 1) {
      ui.toggle(["Hold", "Swing through coil"], i => { swing = i === 1; if (swing) phase = Math.asin(clamp(x / 3.5, -1, 1)); }, 1);
      ui.slider("Swing speed", 0.5, 3, 0.1, 1.2, v => { omega = v; return `${(3.5 * v * UNIT).toFixed(2)} m/s peak`; });
      ui.slider("Coil turns N", 10, 200, 10, 100, v => { turns = v; return `${v}`; });
    }
    const read = ui.readout();
    const o = [0, 0, 0], q = new THREE.Quaternion(), tq = new THREE.Quaternion(), b = new THREE.Vector3();

    return (t, dt) => {
      if (swing) { phase += omega * dt; x = 3.5 * Math.sin(phase); pos.set(x); }
      vx += ((x - xPrev) / Math.max(dt, 1e-3) - vx) * (1 - Math.exp(-20 * dt)); xPrev = x;
      mag.position.x = x; lines.position.x = x;
      mag.rotation.z += (targetRot - mag.rotation.z) * (1 - Math.exp(-8 * dt));
      for (const g of needles) {
        fieldAt(g.position.x, g.position.y, g.position.z, x, s, o); b.set(o[0], o[1], o[2]).normalize();
        tq.setFromUnitVectors(X, b); q.copy(g.quaternion).slerp(tq, 1 - Math.exp(-9 * dt)); g.quaternion.copy(q);
      }
      if (level === 0) {
        const Bn = fieldAt(x + D + 0.3, 0, 0, x, s, o)[0];
        read.textContent = `Every needle points the way the field points: out of the red north pole, round, back into the blue south pole. Field near the pole: about ${(Math.abs(Bn) * 1000).toFixed(0)} mT.`;
        return;
      }
      const h = 1e-3, dB = (bAvg(x + h, s) - bAvg(x - h, s)) / (2 * h);
      const Bc = bAvg(x, s), flux = turns * AREA * Bc, emf = -turns * AREA * dB * vx; // vx in units/s, dB in T/unit
      emfS += (emf - emfS) * (1 - Math.exp(-25 * dt));
      const FS = 0.12; needle.rotation.z = -clamp(emfS / FS, -1, 1) * 1.0;
      const glow = clamp(Math.abs(emfS) / FS, 0, 1); bulbMat.color.setRGB(0.16 + 0.84 * glow, 0.18 + 0.7 * glow, 0.27 + 0.0 * glow);
      read.textContent = `B at coil ${(Bc * 1000).toFixed(1)} mT | flux Φ = N·B·A = ${(flux * 1000).toFixed(2)} mWb | EMF = −dΦ/dt = ${(emf * 1000).toFixed(0)} mV | current in 10 Ω lamp: ${(Math.abs(emf) / 10 * 1000).toFixed(1)} mA`;
    };
  }, { cam: level ? [0, 1.5, 15] : [0, 3.5, 12] });
}

// ───────────────────────── Model B (level 2): electromagnetic wave with perpendicular E and B
function waveModel(host) {
  return stage3d(host, api => {
    const { THREE, scene, ui, controls } = api;
    controls.autoRotate = false;
    let lam = 6, E0 = 100, circ = 0, band = 0;
    const N = 60, x0 = -9, x1 = 9;
    const aE = [], aB = [];
    for (let i = 0; i < N; i++) {
      const x = x0 + (x1 - x0) * i / (N - 1);
      const e = new THREE.ArrowHelper(new THREE.Vector3(0, 1, 0), new THREE.Vector3(x, 0, 0), 1, "#ffcf5a", 0.2, 0.11);
      const m = new THREE.ArrowHelper(new THREE.Vector3(0, 0, 1), new THREE.Vector3(x, 0, 0), 1, "#ff9ec7", 0.2, 0.11);
      scene.add(e, m); aE.push(e); aB.push(m);
    }
    const mk = col => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 3), 3)); const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: col })); scene.add(l); return l; };
    const curveE = mk("#ffcf5a"), curveB = mk("#ff9ec7");
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x0 - 0.5, 0, 0), new THREE.Vector3(x1 + 0.8, 0, 0)]), new THREE.LineBasicMaterial({ color: "#6a7090" })));
    const trav = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(x1 + 0.6, 0, 0), 1.6, "#7ff0d0", 0.45, 0.25); scene.add(trav);
    const lE = label(THREE, "E (electric)", "#ffcf5a", 2.4, 0.6), lB = label(THREE, "B (magnetic)", "#ff9ec7", 2.4, 0.6), lc = label(THREE, "travels at c", "#7ff0d0", 2.4, 0.6);
    lE.position.set(-8, 2.5, 0); lB.position.set(-8, 0, 2.8); lc.position.set(x1 + 1.2, 0.8, 0); scene.add(lE, lB, lc);

    const bands = [["FM radio", 3], ["Microwave oven", 0.122], ["Green light", 550e-9]];
    ui.toggle(bands.map(b => b[0]), i => { band = i; }, 0);
    ui.slider("Picture wavelength", 3, 12, 0.5, 6, v => { lam = v; return ""; });
    ui.slider("E amplitude", 10, 1000, 10, 100, v => { E0 = v; return `${v} V/m`; });
    ui.toggle(["Linear", "Circular"], i => { circ = i; }, 0);
    const read = ui.readout();
    const fm = v => v >= 1e12 ? `${(v / 1e12).toFixed(0)} THz` : v >= 1e9 ? `${(v / 1e9).toFixed(2)} GHz` : `${(v / 1e6).toFixed(1)} MHz`;

    return (t, dt) => {
      const k = 2 * Math.PI / lam, w = k * 2.5, A = 0.5 + 1.5 * Math.sqrt(E0 / 1000);
      const pe = curveE.geometry.attributes.position, pb = curveB.geometry.attributes.position;
      for (let i = 0; i < N; i++) {
        const x = x0 + (x1 - x0) * i / (N - 1), th = k * x - w * t;
        const ey = A * Math.cos(th), ez = circ * A * Math.sin(th); // E in (y,z); B = x̂ × E / c
        const by = -ez, bz = ey;
        for (const [arr, vy, vz, pa] of [[aE[i], ey, ez, pe], [aB[i], by, bz, pb]]) {
          const len = Math.hypot(vy, vz); pa.setXYZ(i, x, vy, vz);
          if (len < 0.03) { arr.visible = false; continue; }
          arr.visible = true; arr.setDirection(new THREE.Vector3(0, vy / len, vz / len)); arr.setLength(len, Math.min(0.2, len * 0.5), 0.11);
        }
      }
      pe.needsUpdate = pb.needsUpdate = true;
      const lm = bands[band][1], f = CLIGHT / lm, B0 = E0 / CLIGHT, I = 0.5 * EPS0 * CLIGHT * E0 * E0;
      const lamTxt = lm >= 1 ? `${lm} m` : lm >= 0.01 ? `${(lm * 100).toFixed(1)} cm` : `${(lm * 1e9).toFixed(0)} nm`;
      read.innerHTML = `Vacuum Maxwell: ∇·E = 0, ∇·B = 0, ∇×E = −∂B/∂t, ∇×B = μ₀ε₀ ∂E/∂t<br>` +
        `Together: ∂²E/∂t² = c² ∇²E, with c = 1/√(μ₀ε₀) = 299 792 458 m/s<br>` +
        `${bands[band][0]}: λ = ${lamTxt}, f = c/λ = ${fm(f)}, E₀ = ${E0} V/m, B₀ = E₀/c = ${(B0 * 1e9).toFixed(0)} nT, I = ½ε₀cE₀² = ${I.toFixed(1)} W/m². (Picture is not to scale.)`;
    };
  }, { cam: [-3, 5, 12.5] });
}

// ───────────────────────── Model C (level 3): skyrmion spin texture driven by a current
function skyrmionModel(host) {
  return stage3d(host, api => {
    const { THREE, scene, ui, controls } = api;
    controls.autoRotate = false;
    const NG = 17, SP = 0.5, HALF = (NG - 1) * SP / 2, W = 0.35, EXT = NG * SP;
    let R = 1.0, gam = 90, alpha = 0.2, j = 5, cx = 0, cy = 0;
    const base = new THREE.Mesh(new THREE.PlaneGeometry(EXT + 0.4, EXT + 0.4), new THREE.MeshBasicMaterial({ color: "#0f1838" })); base.position.z = -0.3; scene.add(base);
    const cg = new THREE.ConeGeometry(0.1, 0.42, 10); cg.rotateZ(-Math.PI / 2);
    const mesh = new THREE.InstancedMesh(cg, new THREE.MeshStandardMaterial({ roughness: 0.5 }), NG * NG); scene.add(mesh);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.97, 1, 64), new THREE.MeshBasicMaterial({ color: "#ffcf5a", transparent: true, opacity: 0.8, side: THREE.DoubleSide })); ring.position.z = 0.25; scene.add(ring);
    const X = new THREE.Vector3(1, 0, 0), q = new THREE.Quaternion(), m4 = new THREE.Matrix4(), one = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3(), n = new THREE.Vector3(), col = new THREE.Color();
    const up = new THREE.Color("#6fd3ff"), dn = new THREE.Color("#ff5d6c");
    const lU = label(THREE, "spin up", "#6fd3ff", 1.8, 0.45), lD = label(THREE, "core: spin down", "#ff5d6c", 2.6, 0.45);
    lU.position.set(-HALF - 0.4, HALF + 0.9, 0.3); lD.position.set(HALF - 1.2, HALF + 0.9, 0.3); scene.add(lU, lD);

    ui.slider("Skyrmion radius R", 0.5, 2, 0.1, 1.0, v => { R = v; return `${(v * 10).toFixed(0)} nm`; });
    ui.slider("Helicity γ (0° Néel, 90° Bloch)", 0, 360, 15, 90, v => { gam = v; return `${v}°`; });
    ui.slider("Current j", 0, 10, 0.5, 5, v => { j = v; return `${v} ×10¹⁰ A/m²`; });
    ui.slider("Damping α", 0.05, 0.6, 0.05, 0.2, v => { alpha = v; return v.toFixed(2); });
    ui.button("Re-centre", () => { cx = 0; cy = 0; });
    const read = ui.readout();
    const wrap = v => ((v + EXT / 2) % EXT + EXT) % EXT - EXT / 2;

    return (t, dt) => {
      const vmag = 0.14 * j; // Thiele: tan(θ_H) = G/(αD) ≈ 1/α for an ideal rigid texture
      // drift direction: along the current rotated by the Hall angle
      const ang = -(Math.PI / 2 - Math.atan(alpha)) ; // = -atan(1/α)
      cx = wrap(cx + vmag * Math.cos(ang) * dt); cy = wrap(cy + vmag * Math.sin(ang) * dt);
      const g = gam * Math.PI / 180, sR = Math.sinh(R / W);
      for (let a = 0; a < NG; a++) for (let b = 0; b < NG; b++) {
        const px = a * SP - HALF, py = b * SP - HALF, dx = wrap(px - cx), dy = wrap(py - cy), r = Math.hypot(dx, dy), phi = Math.atan2(dy, dx);
        const Th = 2 * Math.atan2(sR, Math.sinh(r / W));
        n.set(Math.sin(Th) * Math.cos(phi + g), Math.sin(Th) * Math.sin(phi + g), Math.cos(Th));
        q.setFromUnitVectors(X, n); p.set(px, py, 0.1); m4.compose(p, q, one);
        const i = a * NG + b; mesh.setMatrixAt(i, m4); col.copy(dn).lerp(up, (n.z + 1) / 2); mesh.setColorAt(i, col);
      }
      mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true;
      ring.scale.set(R, R, 1); ring.position.x = cx; ring.position.y = cy;
      const Q = (Math.cos(2 * Math.atan2(sR, Math.sinh(60 / W))) - Math.cos(2 * Math.atan2(sR, 0))) / 2;
      read.innerHTML = `Topological charge Q = (1/4π)∫ n·(∂ₓn × ∂ᵧn) dx dy = ${Q.toFixed(0)} (an integer, so it cannot be smoothed away)<br>` +
        `Thiele: G × v + αD v = F, so the Hall angle is θ_H = atan(G/αD) ≈ ${(Math.atan(1 / alpha) * 180 / Math.PI).toFixed(0)}° (ideal rigid texture). Animation slowed down.<br>` +
        `Scales: fridge magnet 5 mT, MRI 3 T, strongest steady lab magnet about 45 T, magnetar surface about 10¹⁰ to 10¹¹ T.`;
    };
  }, { cam: [0, -5.5, 8] });
}

export default {
  id: "magnetism", n: 8, color: "#ff6f91",
  title: "Magnetism & electromagnetism",
  short: "Magnetism",
  hook: "Why does wiggling a magnet near a wire make electricity, and why is light itself a magnet-and-electric wave?",
  levels: {
    explorer: {
      big: "A magnet fills the space around it with an invisible field that pulls and pushes. Moving magnets make electricity, and moving electricity makes magnets.",
      analogy: "Think of a magnet as a lamp that shines pulling-and-pushing instead of light. You cannot see the glow, but a compass needle placed anywhere in it feels it and turns to follow it.",
      story: [
        "A magnet can pull on iron without touching it. The pull spreads out through an invisible region around the magnet called its magnetic field. Sprinkle iron filings on paper over a magnet and they line up in curved ribbons running from one end to the other. Those ribbons show the field.",
        "Every magnet has two ends called poles, north and south. Opposite poles pull together and matching poles push apart. Cut a magnet in half and you do not get one lonely north and one lonely south. You get two smaller magnets, each with both poles.",
        "A compass is just a tiny magnet that is free to spin. It lines up with whatever field it sits in. That is how it finds north: our planet is a giant magnet, and its field comes from swirling melted iron deep inside.",
        "Here is the big surprise. Electricity and magnetism are two faces of one thing. Push a magnet in and out of a coil of wire and electricity flows. That is how a power station works. And electricity flowing in a coil makes a magnet that you can switch off, strong enough to lift a whole car in a scrapyard. Even light is a wave of electric and magnetic wiggles chasing each other."
      ],
      key: { label: "Two sides of one thing", formula: "moving magnet → electricity   |   moving electricity → magnet", note: "A magnet that changes near a wire pushes electricity along it. Electricity flowing in a wire makes a magnetic field around it." },
      tryIt: "Look at the pink lines: they all leave the red north end and curve round to the blue south end. Press Flip the magnet and watch every compass needle turn round. Slide the magnet and see the needles follow.",
      quiz: [
        { q: "You break a bar magnet in half. What do you get?", options: ["One north piece and one south piece", "Two magnets, each with a north and a south", "Two pieces of plain iron", "Nothing magnetic"], answer: 1, why: "Poles always come in pairs. Each half becomes a smaller magnet with both poles." },
        { q: "Why does a compass needle point north?", options: ["It is attracted to the Sun", "It lines up with Earth's magnetic field", "Gravity pulls it", "It is full of tiny arrows"], answer: 1, why: "The needle is a small magnet that turns to line up with the field of planet Earth." },
        { q: "How does a power station make electricity?", options: ["By moving magnets near coils of wire", "By squeezing air", "By heating magnets", "By shining light on iron"], answer: 0, why: "A changing magnetic field pushes electricity along a wire. Turbines spin magnets past coils." },
        { q: "Two north poles are brought close together. What happens?", options: ["They pull together", "They push apart", "Nothing", "They turn into south poles"], answer: 1, why: "Matching poles push apart. Opposite poles pull together." }
      ]
    },
    builder: {
      big: "Electric currents make magnetic fields, and changing magnetic fields make voltages. Faraday's law ties them together: EMF = −N · ΔΦ/Δt.",
      analogy: "Magnetic flux is like the amount of rain falling through a hoop. Tilt the hoop, enlarge it or make the rain heavier and the amount changes. A coil only 'feels' a voltage while that amount is changing.",
      story: [
        "Magnetic fields are measured in tesla (T). Earth's field is about 50 millionths of a tesla (50 µT), a fridge magnet about 5 thousandths (5 mT), and an MRI scanner 1.5 to 3 T. Field lines leave the north pole and enter the south pole. Where they bunch together, the field is stronger.",
        "Moving charges make fields. A current in a straight wire makes circles of field around it. Wind the wire into a coil and the circles add up inside, giving a field like a bar magnet. Put an iron core inside and it gets far stronger. That is an electromagnet, and it switches off when the current stops.",
        "The reverse is Faraday's law of induction (1831). Magnetic flux is Φ = B · A: the field times the area it passes through, in webers (Wb). When the flux through a coil changes, a voltage appears: EMF = −N · ΔΦ/Δt, where N is the number of turns. The minus sign is Lenz's law: the current it drives makes a field that fights the change.",
        "Worked example. A coil has N = 200 turns and an area of 0.01 m². Pushing a magnet in raises the field through it from 0 to 0.05 T in 0.1 s. The flux change is ΔΦ = 0.05 × 0.01 = 5 × 10⁻⁴ Wb, so EMF = 200 × 5 × 10⁻⁴ / 0.1 = 1.0 V. Push twice as fast and you get 2 V. Hold the magnet still and you get 0 V: only change makes a voltage.",
        "This is how generators, bicycle dynamos and wireless phone chargers work."
      ],
      key: { label: "Faraday's law of induction", formula: "EMF = −N · ΔΦ/Δt,   Φ = B · A", note: "EMF is the induced voltage in volts, N the number of turns, Φ the magnetic flux in webers (field in tesla times area in m²). The minus sign is Lenz's law." },
      tryIt: "Press Swing through coil and watch the meter: it kicks one way as the magnet enters and the other way as it leaves. Raise the turns N or the speed and the voltage grows. Switch to Hold and it falls to zero.",
      quiz: [
        { q: "A magnet sits still inside a coil. What voltage is induced?", options: ["The maximum", "Zero", "Always 1 V", "It depends on the colour of the wire"], answer: 1, why: "EMF needs a changing flux. If nothing changes, ΔΦ/Δt = 0." },
        { q: "You double the number of turns N and keep everything else the same. The EMF…", options: ["halves", "stays the same", "doubles", "quadruples"], answer: 2, why: "EMF = N · ΔΦ/Δt, so it is proportional to N." },
        { q: "A coil of 100 turns sees its flux change by 2 × 10⁻³ Wb in 0.2 s. What is the size of the EMF?", options: ["1 V", "0.01 V", "100 V", "0.4 V"], answer: 0, why: "EMF = 100 × 0.002 / 0.2 = 1 V." },
        { q: "What does the minus sign in Faraday's law (Lenz's law) say?", options: ["Voltage is always negative", "The induced current opposes the change that makes it", "Magnets lose strength", "Current flows backwards in time"], answer: 1, why: "The induced current makes a field that resists the change in flux." }
      ]
    },
    scholar: {
      big: "Electricity and magnetism are one field described by four Maxwell equations. A changing E makes B and a changing B makes E, so a wave solution exists, and its speed is c = 1/√(μ₀ε₀).",
      analogy: "Like two dancers who each lead when the other moves: a changing electric field builds a magnetic field around it, which changes and builds an electric field, and the pair travel on by themselves.",
      story: [
        "A charge q with velocity v feels the Lorentz force F = q(E + v × B). Steady currents make fields by the Biot–Savart law, B(r) = (μ₀/4π) ∫ I dl × r̂ / r². Since ∇·B = 0, one can write B = ∇×A with a vector potential A, and field lines never begin or end.",
        "Faraday's law in integral form is ∮E·dl = −dΦ_B/dt, which is the differential ∇×E = −∂B/∂t. Ampère's law ∇×B = μ₀J was inconsistent with charge conservation until Maxwell added the displacement current μ₀ε₀ ∂E/∂t. With it, the four equations are ∇·E = ρ/ε₀, ∇·B = 0, ∇×E = −∂B/∂t and ∇×B = μ₀J + μ₀ε₀ ∂E/∂t.",
        "In vacuum, take the curl of Faraday's law and use the Ampère–Maxwell law: ∇²E = μ₀ε₀ ∂²E/∂t². This is a wave equation with speed c = 1/√(μ₀ε₀) ≈ 3.00 × 10⁸ m/s, which is the measured speed of light. A plane wave E = E₀ cos(kx − ωt) ŷ has B = (E₀/c) cos(kx − ωt) ẑ: E ⊥ B ⊥ k, with |E| = c|B|. Energy flows with the Poynting vector S = E × B / μ₀, and ⟨S⟩ = ½ε₀cE₀².",
        "Magnetism is also relativistic: a purely electric field in one frame has a magnetic part in another, and E and B mix as components of the tensor F^μν. Where the simple picture breaks: in matter, B comes from electron spin and orbital motion, and ferromagnetism needs quantum exchange; Bohr–van Leeuwen shows classical physics gives none. Also, if magnetic charge existed, ∇·B = μ₀ρ_m would change the equations."
      ],
      key: { label: "Maxwell's equations (SI)", formula: "∇·E = ρ/ε₀;  ∇·B = 0;  ∇×E = −∂B/∂t;  ∇×B = μ₀J + μ₀ε₀ ∂E/∂t", note: "ρ is charge density, J current density. In vacuum they give waves at c = 1/√(μ₀ε₀), with E and B perpendicular to each other and to the direction of travel." },
      tryIt: "Watch the gold E arrows and pink B arrows: they peak together, point at right angles, and both move along the green axis. Switch to Circular to see the field vectors corkscrew. Change the band to see how wavelength sets frequency through f = c/λ.",
      quiz: [
        { q: "What did Maxwell's displacement current add?", options: ["A changing E also makes a B", "A new kind of charge", "A force on neutral atoms", "The speed of sound"], answer: 0, why: "μ₀ε₀ ∂E/∂t acts like a current: a changing electric field creates a magnetic field." },
        { q: "In a plane electromagnetic wave in vacuum, E and B are…", options: ["parallel to each other", "perpendicular to each other and to the direction of travel", "both along the direction of travel", "random"], answer: 1, why: "The wave is transverse, with E ⊥ B ⊥ k and |E| = c|B|." },
        { q: "What does ∇·B = 0 say?", options: ["B is always zero", "There are no magnetic charges, so field lines form closed loops", "B is uniform", "B has no energy"], answer: 1, why: "Zero divergence means no sources or sinks: no isolated north or south poles." },
        { q: "A wave has E₀ = 300 V/m. What is B₀ = E₀/c?", options: ["1 µT", "1 nT", "100 nT", "300 T"], answer: 0, why: "300 / (3 × 10⁸) = 1 × 10⁻⁶ T = 1 µT." }
      ]
    },
    frontier: {
      big: "Magnetism is a live frontier: searches for magnetic charge, a newly confirmed third class of magnet, spin textures that behave like particles, and neutron stars whose fields rewrite the vacuum.",
      analogy: "Maxwell's equations are the rulebook of a game that is fully known. Researchers now look for new pieces (monopoles), new ways to arrange the old pieces (altermagnets, skyrmions), and places where the board is extreme (magnetars).",
      story: [
        "Monopoles. Quantum theory allows magnetic charge: Dirac (1931) showed one monopole would force electric charge to come in units, q_e q_m = n h. Grand-unified monopoles would be near 10¹⁶ GeV, out of collider reach, so MoEDAL at the LHC hunts light, finite-size ones that the huge fields of Pb-Pb collisions might create by the Schwinger mechanism. Its first search (Nature, 2022) excluded 1 to 3 Dirac charges up to about 75 GeV. A 2024 scan of the CMS beam pipe with a SQUID magnetometer excluded 2 to 45 Dirac charges up to about 80 GeV at 95% confidence. Nothing found, and the production calculation is non-perturbative at such strong coupling, so the limits carry theory uncertainty. Emergent monopoles do exist as quasiparticles in spin ice.",
        "Altermagnets. Šmejkal, Sinova and Jungwirth (2022) described a third magnetic class: compensated collinear magnets with zero net magnetisation whose opposite-spin sublattices are related by rotation, not translation. Their bands show momentum-dependent d-, g- or i-wave spin splitting without spin-orbit coupling. In February 2024 Krempaský et al. (Nature 626) saw this spin-split structure in MnTe by photoemission, and Amin et al. (Nature, 2024) imaged and controlled its domains at the nanoscale. For spintronics the draw is spin-polarised currents with no stray field. Open issues are room-temperature devices and domain control. RuO₂, an early candidate, is now doubted after 2024 muon experiments found no magnetic order.",
        "Skyrmions. These are topologically protected whirls of spin with integer charge Q. Seen in MnSi in 2009 and in room-temperature multilayers by about 2016, they move under currents far more gently than domain walls, but the skyrmion Hall effect, measured in 2017, bends them sideways and into edges. Antiferromagnetic and synthetic-antiferromagnet skyrmions, where the Hall deflection cancels, are a leading answer. No commercial skyrmion memory exists.",
        "Magnetars. Their surface fields of about 10¹⁰ to 10¹¹ T exceed B_c = mₑ²c²/(eħ) ≈ 4.4 × 10⁹ T, where QED predicts a birefringent vacuum. An IXPE X-ray polarisation measurement of 4U 0142+61 (2022) fits this, though not uniquely. The 2020 radio burst from SGR 1935+2154 tied magnetars to fast radio bursts; how many bursts come from them is debated."
      ],
      key: { label: "Dirac condition and the QED critical field", formula: "q_e · q_m = n · h;   B_c = mₑ²c² / (e · ħ) ≈ 4.4 × 10⁹ T", note: "q_m is magnetic charge in webers, n an integer. B_c is where the magnetic energy on an electron's Compton scale equals its rest energy, so vacuum effects become strong." },
      tryIt: "Change the helicity from 0° to 90° and the whirl changes from a Néel (hedgehog) to a Bloch (swirl) texture while Q stays 1. Raise the current and damping to see the sideways skyrmion Hall drift.",
      quiz: [
        { q: "What did MoEDAL's 2024 CMS beam-pipe search find?", options: ["A monopole of 80 GeV", "No monopoles, excluding 2 to 45 Dirac charges up to about 80 GeV", "A new kind of photon", "A magnetic charge of exactly 1 e"], answer: 1, why: "A SQUID scan of the beam pipe found nothing trapped, setting the strongest limits in that range." },
        { q: "What defines an altermagnet?", options: ["Net magnetisation like iron", "Zero net magnetisation but spin-split bands", "No spins at all", "Only exists above 1000 K"], answer: 1, why: "Compensated sublattices related by rotation give momentum-dependent spin splitting without a net moment." },
        { q: "Why is the skyrmion Hall effect a problem for devices?", options: ["It makes skyrmions heavier", "It deflects skyrmions sideways towards track edges", "It destroys the topological charge", "It needs 45 T fields"], answer: 1, why: "The transverse drift can push skyrmions off a racetrack." },
        { q: "Roughly how strong is a magnetar field compared with B_c?", options: ["Much weaker", "Equal to Earth's", "Comparable to or above it", "Exactly zero"], answer: 2, why: "Magnetar fields reach 10¹⁰ to 10¹¹ T versus B_c ≈ 4.4 × 10⁹ T." }
      ]
    }
  },
  sources: [
    ["Faraday's Law (PhET simulation, University of Colorado)", "https://phet.colorado.edu/en/simulations/faradays-law"],
    ["Feynman Lectures Vol. II, Ch. 17: The Laws of Induction", "https://www.feynmanlectures.caltech.edu/II_17.html"],
    ["University Physics Vol. 2, Ch. 13: Electromagnetic Induction (OpenStax)", "https://openstax.org/books/university-physics-volume-2/pages/13-introduction"],
    ["Emerging research landscape of altermagnetism (Šmejkal, Sinova, Jungwirth, 2022)", "https://arxiv.org/abs/2204.10844"],
    ["Scientists directly observed altermagnetism in MnTe (JGU Mainz press release, February 2024)", "https://press.uni-mainz.de/scientists-directly-observed-altermagnetism/"],
    ["First experimental search for production of magnetic monopoles via the Schwinger mechanism (MoEDAL, 2021/2022)", "https://arxiv.org/abs/2106.11933"],
    ["MoEDAL search in the CMS beam pipe for magnetic monopoles produced via the Schwinger effect (2024)", "https://arxiv.org/abs/2402.15682"]
  ],
  model(host, level) { return level === 3 ? skyrmionModel(host) : level === 2 ? waveModel(host) : magnetModel(host, level); }
};
