// Quantum computing: spinning coins, the Bloch sphere, Bell states, Grover and error correction.
import { stage2d, stage3d, C, text, rnd, clamp } from "../kit.js";

function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
const S2 = Math.SQRT1_2;

// complex helpers: [re, im]
const cm = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const ca = (a, b) => [a[0] + b[0], a[1] + b[1]];
const cs = (a, k) => [a[0] * k, a[1] * k];
const abs2 = a => a[0] * a[0] + a[1] * a[1];
const GATES = {
  X: [[[0, 0], [1, 0]], [[1, 0], [0, 0]]],
  Y: [[[0, 0], [0, -1]], [[0, 1], [0, 0]]],
  Z: [[[1, 0], [0, 0]], [[0, 0], [-1, 0]]],
  H: [[[S2, 0], [S2, 0]], [[S2, 0], [-S2, 0]]],
  S: [[[1, 0], [0, 0]], [[0, 0], [0, 1]]],
  T: [[[1, 0], [0, 0]], [[0, 0], [S2, S2]]],
};
const apply1 = (U, s) => [ca(cm(U[0][0], s[0]), cm(U[0][1], s[1])), ca(cm(U[1][0], s[0]), cm(U[1][1], s[1]))];
function bloch(s) {
  // normalise global phase so alpha is real
  const a = s[0], b = s[1], ph = Math.atan2(a[1], a[0]), rot = [Math.cos(-ph), Math.sin(-ph)];
  const A = cm(a, rot), B = cm(b, rot), th = 2 * Math.acos(clamp(A[0], -1, 1)), phi = Math.atan2(B[1], B[0]);
  return { x: Math.sin(th) * Math.cos(phi), y: Math.sin(th) * Math.sin(phi), z: Math.cos(th), th, phi };
}
const fmtC = a => { const r = Math.abs(a[0]) < 5e-4 ? 0 : a[0], i = Math.abs(a[1]) < 5e-4 ? 0 : a[1]; if (!i) return r.toFixed(3); if (!r) return i.toFixed(3) + "i"; return `${r.toFixed(3)}${i < 0 ? "−" : "+"}${Math.abs(i).toFixed(3)}i`; };

// ── Explorer: spinning coins
function explorer(api) {
  const { ctx, ui } = api;
  let linked = false, coins = [{ spin: true, face: 0, ang: 0 }, { spin: true, face: 0, ang: 0 }], tally = [0, 0], same = 0, looks = 0;
  const r = ui.readout();
  function say() {
    r.textContent = linked
      ? `Two entangled coins: each one alone is a 50/50 surprise, yet they always land the same way. Looks: ${looks}, matched: ${same}. Einstein called this "spooky action at a distance". It can't be used to send messages, but quantum computers use it as a resource.`
      : `A qubit is like a coin spinning in the air: not heads or tails yet, but a mix of both. When you look, it lands, randomly. Heads ${tally[0]}, tails ${tally[1]}. Spin it and look again!`;
  }
  function look() {
    if (!coins[0].spin) return;
    const f = Math.random() < 0.5 ? 0 : 1; coins[0].spin = false; coins[0].face = f;
    if (linked) { coins[1].spin = false; coins[1].face = f; same++; looks++; } else tally[f]++;
    say();
  }
  ui.toggle(["One coin (superposition)", "Two linked coins (entanglement)"], i => { linked = !!i; coins.forEach(c => (c.spin = true)); say(); });
  ui.button("Look!", look);
  ui.button("Spin again", () => { coins.forEach(c => (c.spin = true)); });
  ui.button("Look 100 times", () => { for (let k = 0; k < 100; k++) { coins.forEach(c => (c.spin = true)); look(); } });
  api.onDown = () => (coins[0].spin ? look() : coins.forEach(c => (c.spin = true)));
  say();
  return (t, dt) => {
    const { w, h } = api;
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
    const n = linked ? 2 : 1, R = Math.min(w / (n * 3), h * 0.22);
    for (let i = 0; i < n; i++) {
      const c = coins[i], cx = w * (n === 1 ? 0.5 : i === 0 ? 0.28 : 0.72), cy = h * 0.4;
      if (c.spin) c.ang += dt * 14;
      const sx = c.spin ? Math.cos(c.ang) : 1, face = c.spin ? (Math.cos(c.ang) > 0 ? 0 : 1) : c.face;
      ctx.save(); ctx.translate(cx, cy + (c.spin ? Math.sin(t * 3 + i) * 8 : 0)); ctx.scale(Math.max(0.06, Math.abs(sx)), 1);
      ctx.fillStyle = face ? "#c0c6cc" : C.gold; ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.fill();
      ctx.strokeStyle = face ? "#80868c" : C.copper; ctx.lineWidth = 5; ctx.stroke();
      text(ctx, face ? "T" : "H", 0, 2, { align: "center", base: "middle", size: R * 0.9, weight: 800, color: "#1a1200" });
      ctx.restore();
      text(ctx, c.spin ? "spinning: both at once" : face ? "landed: tails" : "landed: heads", cx, cy + R + 30, { align: "center", size: 15, weight: 700, color: c.spin ? C.sky : C.gold });
    }
    if (linked) { ctx.strokeStyle = C.lilac; ctx.setLineDash([6, 6]); ctx.lineDashOffset = -t * 30; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(w * 0.28 + R + 8, h * 0.4); ctx.lineTo(w * 0.72 - R - 8, h * 0.4); ctx.stroke(); ctx.setLineDash([]); text(ctx, "entangled", w / 2, h * 0.4 - 10, { align: "center", size: 13, color: C.lilac, weight: 700 }); }
    else {
      const tot = Math.max(1, tally[0] + tally[1]), bw = Math.min(260, w * 0.6), x0 = (w - bw) / 2, y = h * 0.84;
      ctx.fillStyle = C.gold; ctx.fillRect(x0, y, (bw * tally[0]) / tot, 16); ctx.fillStyle = "#c0c6cc"; ctx.fillRect(x0 + (bw * tally[0]) / tot, y, (bw * tally[1]) / tot, 16);
      text(ctx, `heads ${((100 * tally[0]) / tot).toFixed(0)}%`, x0, y - 6, { size: 12, color: C.gold }); text(ctx, `tails ${((100 * tally[1]) / tot).toFixed(0)}%`, x0 + bw, y - 6, { size: 12, color: C.dim, align: "right" });
    }
    text(ctx, "tap to look / spin", w - 8, h - 8, { align: "right", size: 11, color: C.dim });
  };
}

// ── Builder: Bloch sphere (3D)
function builder(host) {
  return stage3d(host, api => {
    const { THREE, scene, ui, controls } = api;
    controls.autoRotateSpeed = 0.6;
    let state = [[1, 0], [0, 0]], shots = [0, 0], hist = [];
    const sph = new THREE.Mesh(new THREE.SphereGeometry(3, 48, 32), new THREE.MeshStandardMaterial({ color: "#3ddc84", transparent: true, opacity: 0.1, roughness: 0.4 }));
    scene.add(sph);
    const wire = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.SphereGeometry(3, 16, 10)), new THREE.LineBasicMaterial({ color: "#3ddc84", transparent: true, opacity: 0.18 }));
    scene.add(wire);
    const ring = (rot, col) => { const g = new THREE.TorusGeometry(3, 0.015, 6, 96), m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: col })); m.rotation.set(...rot); scene.add(m); };
    ring([Math.PI / 2, 0, 0], "#e0a36a"); ring([0, 0, 0], "#3b5f4e"); ring([0, Math.PI / 2, 0], "#3b5f4e");
    const axis = (dir, col) => { const a = new THREE.ArrowHelper(new THREE.Vector3(...dir), new THREE.Vector3(0, 0, 0), 3.6, col, 0.2, 0.12); scene.add(a); };
    // physics z → three y ; physics x → three z ; physics y → three x
    axis([0, 1, 0], "#f3ece0"); axis([0, 0, 1], "#6fd3ff"); axis([1, 0, 0], "#ff9ec7");
    const label = (s, pos, col) => { const cv = document.createElement("canvas"); cv.width = 128; cv.height = 64; const g = cv.getContext("2d"); g.font = "700 40px Inter Tight, sans-serif"; g.fillStyle = col; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, 64, 32); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true })); sp.scale.set(1.2, 0.6, 1); sp.position.set(...pos); scene.add(sp); };
    label("|0⟩", [0, 4.1, 0], "#f3ece0"); label("|1⟩", [0, -4.1, 0], "#f3ece0"); label("|+⟩", [0, 0, 4.2], "#6fd3ff"); label("|−⟩", [0, 0, -4.2], "#6fd3ff"); label("|+i⟩", [4.2, 0, 0], "#ff9ec7");
    const arrowM = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 12), new THREE.MeshStandardMaterial({ color: "#ffcf5a", emissive: "#ffb000", emissiveIntensity: 0.5 }));
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 14), new THREE.MeshStandardMaterial({ color: "#ffcf5a", emissive: "#ffcf5a", emissiveIntensity: 0.8 }));
    scene.add(arrowM, tip);
    const trailGeo = new THREE.BufferGeometry(), trail = new THREE.Line(trailGeo, new THREE.LineBasicMaterial({ color: "#ffcf5a", transparent: true, opacity: 0.6 })); scene.add(trail);
    let cur = new THREE.Vector3(0, 3, 0), target = cur.clone(), from = null, prog = 1, gateAxis = null, gateAngle = 0;
    const r = ui.readout();
    const toV = b => new THREE.Vector3(b.y * 3, b.z * 3, b.x * 3);
    const AX = { X: [1, 0, 0], Y: [0, 1, 0], Z: [0, 0, 1], H: [S2, 0, S2], S: [0, 0, 1], T: [0, 0, 1] }, ANG = { X: Math.PI, Y: Math.PI, Z: Math.PI, H: Math.PI, S: Math.PI / 2, T: Math.PI / 4 };
    function say() {
      const p0 = abs2(state[0]), b = bloch(state);
      r.textContent = `|ψ⟩ = (${fmtC(state[0])})|0⟩ + (${fmtC(state[1])})|1⟩. P(0) = ${(100 * p0).toFixed(1)}%, P(1) = ${(100 * (1 - p0)).toFixed(1)}%. Bloch angles θ = ${((b.th * 180) / Math.PI).toFixed(0)}°, φ = ${((b.phi * 180) / Math.PI).toFixed(0)}°. Gates so far: ${hist.join(" ") || "none"}. Measured: 0 × ${shots[0]}, 1 × ${shots[1]}.`;
    }
    function gate(g) {
      state = apply1(GATES[g], state); hist.push(g); if (hist.length > 12) hist.shift();
      const a = AX[g]; gateAxis = new THREE.Vector3(a[1], a[2], a[0]).normalize(); gateAngle = ANG[g]; from = cur.clone(); prog = 0; target = toV(bloch(state)); shots = [0, 0]; say();
    }
    ["X", "H", "Z", "S", "T", "Y"].forEach(g => ui.button(g, () => gate(g)));
    ui.button("Measure 100×", () => { const p0 = abs2(state[0]); for (let i = 0; i < 100; i++) shots[Math.random() < p0 ? 0 : 1]++; say(); });
    ui.button("Reset |0⟩", () => { state = [[1, 0], [0, 0]]; hist = []; shots = [0, 0]; from = null; prog = 1; target = new THREE.Vector3(0, 3, 0); cur = target.clone(); say(); });
    say();
    const pts = [];
    return (t, dt) => {
      if (prog < 1 && from) { prog = Math.min(1, prog + dt * 1.6); const e = prog < 0.5 ? 2 * prog * prog : 1 - (-2 * prog + 2) ** 2 / 2; cur = from.clone().applyAxisAngle(gateAxis, gateAngle * e); pts.push(cur.clone()); if (pts.length > 160) pts.shift(); if (prog >= 1) cur = target.clone(); }
      trailGeo.setFromPoints(pts.length ? pts : [cur]);
      const len = cur.length(), dir = cur.clone().normalize();
      arrowM.scale.set(1, len, 1); arrowM.position.copy(dir.clone().multiplyScalar(len / 2)); arrowM.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      tip.position.copy(cur);
    };
  }, { cam: [7, 4.5, 9] });
}

// ── Scholar: 2-qubit simulator + Grover
function scholar(api) {
  const { ctx, ui } = api;
  let mode = 0, st = [[1, 0], [0, 0], [0, 0], [0, 0]], circ = [], gN = 3, gIt = 0, marked = 5, amps = [1, 1, 1, 1, 1, 1, 1, 1].map(a => a / Math.sqrt(8));
  const r = ui.readout();
  const LBL = ["|00⟩", "|01⟩", "|10⟩", "|11⟩"];
  function reset() { st = [[1, 0], [0, 0], [0, 0], [0, 0]]; circ = []; }
  function g1(U, q) { // q=0 is the left (most significant) qubit
    const out = st.map(() => [0, 0]);
    for (let i = 0; i < 4; i++) { const bit = (i >> (1 - q)) & 1; for (let b = 0; b < 2; b++) { const j = (i & ~(1 << (1 - q))) | (b << (1 - q)); out[i] = ca(out[i], cm(U[bit][b], st[j])); } }
    st = out;
  }
  function cnot() { [st[2], st[3]] = [st[3], st[2]]; }
  function add(g, q) { if (circ.length >= 8) return; if (g === "CNOT") cnot(); else g1(GATES[g], q); circ.push([g, q]); say(); }
  function groverInit() { const N = 2 ** gN; amps = Array(N).fill(1 / Math.sqrt(N)); gIt = 0; if (marked >= N) marked = N - 1; }
  function groverStep() { amps[marked] *= -1; const m = amps.reduce((s, a) => s + a, 0) / amps.length; amps = amps.map(a => 2 * m - a); gIt++; }
  function say() {
    if (mode === 0) { const ent = Math.abs(abs2(st[0]) * abs2(st[3]) - abs2(st[1]) * abs2(st[2])) > 1e-6 || Math.abs(cm(st[0], st[3])[0] - cm(st[1], st[2])[0]) > 1e-6 || Math.abs(cm(st[0], st[3])[1] - cm(st[1], st[2])[1]) > 1e-6; r.textContent = `State vector: ${st.map((a, i) => `${fmtC(a)}${LBL[i]}`).join(" + ")}. ${ent ? "Entangled: this state cannot be written as (qubit A) ⊗ (qubit B)." : "Not entangled (a product state)."} Try H on q0, then CNOT, to make the Bell state (|00⟩ + |11⟩)/√2.`; }
    else { const N = 2 ** gN, opt = Math.floor((Math.PI / 4) * Math.sqrt(N)); r.textContent = `Grover search over N = ${N} items for the marked one (${marked}). Each iteration flips the marked amplitude, then reflects all amplitudes about their mean. After ${gIt} iterations P(marked) = ${(100 * amps[marked] ** 2).toFixed(1)}%. Best is about π/4·√N ≈ ${opt} iterations; a classical search needs about N/2 = ${N / 2} looks on average. Keep going past the best and it gets worse again!`; }
  }
  const tg = ui.toggle(["2-qubit circuit", "Grover search"], i => { mode = i; if (i === 1) groverInit(); say(); });
  ui.button("H q0", () => (mode === 0 ? add("H", 0) : null));
  ui.button("H q1", () => (mode === 0 ? add("H", 1) : null));
  ui.button("X q0", () => (mode === 0 ? add("X", 0) : null));
  ui.button("Z q1", () => (mode === 0 ? add("Z", 1) : null));
  ui.button("CNOT", () => (mode === 0 ? add("CNOT", 0) : null));
  ui.button("Grover step", () => { if (mode === 1) { groverStep(); say(); } });
  ui.slider("Grover qubits", 2, 7, 1, gN, v => { gN = v; groverInit(); say(); return `${v} (N=${2 ** v})`; });
  ui.button("Reset", () => { reset(); groverInit(); say(); });
  api.onDown = m => { if (mode === 1) { const N = 2 ** gN, i = Math.floor((m.x - 16) / ((api.w - 32) / N)); if (i >= 0 && i < N) { marked = i; groverInit(); say(); } } };
  reset(); groverInit(); say();
  return (t, dt) => {
    const { w, h } = api;
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
    if (mode === 0) {
      // circuit
      const L = 50, R = w - 20, y0 = 36, y1 = 86;
      [y0, y1].forEach((y, q) => { ctx.strokeStyle = C.copper; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(L, y); ctx.lineTo(R, y); ctx.stroke(); text(ctx, `q${q} |0⟩`, 8, y + 4, { size: 12, color: C.dim }); });
      const sx = Math.min(56, (R - L - 20) / 8);
      circ.forEach(([g, q], i) => {
        const x = L + 26 + i * sx;
        if (g === "CNOT") { ctx.strokeStyle = C.gold; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1 + 12); ctx.stroke(); ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(x, y0, 6, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(x, y1, 12, 0, 7); ctx.stroke(); }
        else { const y = q ? y1 : y0; rr(ctx, x - 15, y - 15, 30, 30, 6); ctx.fillStyle = "#1c4630"; ctx.fill(); ctx.strokeStyle = C.green; ctx.stroke(); text(ctx, g, x, y + 5, { align: "center", size: 15, weight: 800, color: C.green }); }
      });
      // amplitude bars
      const top = 150, bh = h - top - 40, bw = (w - 60) / 4;
      for (let i = 0; i < 4; i++) {
        const x = 30 + i * bw, p = abs2(st[i]), ph = Math.atan2(st[i][1], st[i][0]);
        ctx.fillStyle = "rgba(255,255,255,.05)"; ctx.fillRect(x + 8, top, bw - 16, bh);
        ctx.fillStyle = Math.abs(ph) > 0.01 ? (Math.abs(ph) > 3 ? C.red : C.lilac) : C.green;
        ctx.fillRect(x + 8, top + bh * (1 - p), bw - 16, bh * p);
        text(ctx, LBL[i], x + bw / 2, top + bh + 20, { align: "center", size: 15, weight: 700 });
        text(ctx, `${(100 * p).toFixed(0)}%`, x + bw / 2, top + bh * (1 - p) + (p > 0.9 ? 18 : -6), { align: "center", size: 13, weight: 700, color: p > 0.9 ? "#06140f" : C.gold });
      }
      text(ctx, "bar height = measurement probability; red bars carry a minus sign (phase)", 30, top - 26, { size: 11, color: C.dim });
    } else {
      const N = 2 ** gN, L = 16, bw = (w - 32) / N, mid = h * 0.5, sc = h * 0.38;
      const mean = amps.reduce((s, a) => s + a, 0) / N;
      ctx.strokeStyle = C.faint; ctx.beginPath(); ctx.moveTo(L, mid); ctx.lineTo(w - L, mid); ctx.stroke();
      ctx.strokeStyle = C.sky; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(L, mid - mean * sc); ctx.lineTo(w - L, mid - mean * sc); ctx.stroke(); ctx.setLineDash([]);
      text(ctx, "mean", w - L, mid - mean * sc - 4, { size: 11, align: "right", color: C.sky });
      for (let i = 0; i < N; i++) { const a = amps[i]; ctx.fillStyle = i === marked ? C.gold : C.green; ctx.fillRect(L + i * bw + 1, a > 0 ? mid - a * sc : mid, Math.max(1, bw - 2), Math.abs(a) * sc); }
      text(ctx, "amplitudes (tap a bar to mark it)", L, 18, { size: 12, color: C.dim });
      text(ctx, `P(marked) = ${(100 * amps[marked] ** 2).toFixed(1)}% after ${gIt} steps`, L, h - 14, { size: 14, weight: 700, color: C.gold });
    }
  };
}

// ── Frontier: surface-code errors and the threshold
function frontier(api) {
  const { ctx, ui } = api;
  let mode = 0, d = 5, err = new Set(), p = 0.3;
  const r = ui.readout();
  // rotated-ish toy: data qubits on a d×d grid, Z-checks on plaquettes between them detect X errors
  const syn = () => { const s = []; for (let i = 0; i < d - 1; i++) for (let j = 0; j < d - 1; j++) { if ((i + j) % 2) continue; let c = 0; [[i, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]].forEach(([a, b]) => { if (err.has(a * d + b)) c ^= 1; }); s.push([i, j, c]); } for (let i = 0; i < d - 1; i++) { const pair = (a, b, pos) => { let c = 0; a.forEach(k => { if (err.has(k)) c ^= 1; }); s.push([...pos, c, true]); }; if (i % 2) { pair([i * d, (i + 1) * d], 0, [i, -0.5]); pair([i * d + d - 1, (i + 1) * d + d - 1], 0, [i, d - 1.5]); } } return s; };
  function say() {
    if (mode === 0) { const lit = syn().filter(s => s[2]).length; r.textContent = `Distance-${d} code: ${d * d} data qubits (dots) protect ONE logical qubit. Tap dots to add bit-flip errors. Squares are check (measure) qubits: they light up when an odd number of their neighbours flipped, without reading the data itself. Lit checks: ${lit}. A decoder uses the lit pattern to guess and undo the errors; it fails only if errors form a chain across the whole grid, which needs about d/2 of them.`; }
    else { r.textContent = `Below threshold, each step up in code distance (3 → 5 → 7) divides the logical error rate by a factor Λ = p_th / p. Google's Willow chip (Nature, published Dec 2024) measured Λ ≈ 2.14: the distance-7 logical qubit (101 physical qubits) had about 0.14% error per cycle and outlived its best physical qubit. Above threshold, adding qubits makes things worse. Slide p to see both regimes.`; }
  }
  ui.toggle(["Surface code", "Below threshold"], i => { mode = i; say(); });
  ui.slider("distance d", 3, 9, 2, d, v => { d = v; err.clear(); say(); return v; });
  ui.slider("physical error / threshold", 0.1, 1.6, 0.05, p, v => { p = v; say(); return v.toFixed(2); });
  ui.button("Random errors", () => { err.clear(); for (let k = 0; k < d * d; k++) if (Math.random() < 0.08) err.add(k); say(); });
  ui.button("Clear", () => { err.clear(); say(); });
  const geo = () => { const { w, h } = api; const s = Math.min((w - 40) / d, (h - 40) / d); return { s, x0: (w - s * (d - 1)) / 2, y0: (h - s * (d - 1)) / 2 }; };
  api.onDown = m => { if (mode) return; const g = geo(); const j = Math.round((m.x - g.x0) / g.s), i = Math.round((m.y - g.y0) / g.s); if (i >= 0 && j >= 0 && i < d && j < d && Math.hypot(m.x - (g.x0 + j * g.s), m.y - (g.y0 + i * g.s)) < g.s * 0.4) { const k = i * d + j; err.has(k) ? err.delete(k) : err.add(k); say(); } };
  say();
  return (t, dt) => {
    const { w, h } = api;
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
    if (mode === 0) {
      const g = geo();
      syn().forEach(([i, j, c, edge]) => {
        const x = g.x0 + (j + 0.5) * g.s, y = g.y0 + (i + 0.5) * g.s, sz = edge ? g.s * 0.45 : g.s * 0.9;
        rr(ctx, x - sz / 2, y - sz / 2, sz, sz, 6); ctx.fillStyle = c ? `rgba(255,93,93,${0.55 + 0.3 * Math.sin(t * 6)})` : "rgba(61,220,132,.12)"; ctx.fill(); ctx.strokeStyle = c ? C.red : "rgba(61,220,132,.35)"; ctx.lineWidth = 1.5; ctx.stroke();
      });
      for (let i = 0; i < d; i++) for (let j = 0; j < d; j++) { const x = g.x0 + j * g.s, y = g.y0 + i * g.s, e = err.has(i * d + j); ctx.fillStyle = e ? C.gold : C.ink; ctx.beginPath(); ctx.arc(x, y, e ? 8 : 5.5, 0, 7); ctx.fill(); if (e) text(ctx, "X", x, y + 4, { align: "center", size: 10, weight: 800, color: "#1a1200" }); }
    } else {
      const L = 56, R = w - 20, T = 24, B = h - 36;
      const Y = v => B - ((Math.log10(v) + 9) / 9) * (B - T), X = dd => L + ((dd - 3) / 12) * (R - L);
      for (let e = -9; e <= 0; e += 3) { ctx.strokeStyle = C.faint; ctx.beginPath(); ctx.moveTo(L, Y(10 ** e)); ctx.lineTo(R, Y(10 ** e)); ctx.stroke(); text(ctx, `10^${e}`, L - 6, Y(10 ** e) + 4, { align: "right", size: 10, color: C.dim }); }
      const pl = dd => clamp(0.03 * p ** ((dd + 1) / 2), 1e-9, 1);
      ctx.strokeStyle = p < 1 ? C.green : C.red; ctx.lineWidth = 3; ctx.beginPath();
      for (let dd = 3; dd <= 15; dd += 0.25) { const y = Y(pl(dd)); dd === 3 ? ctx.moveTo(X(dd), y) : ctx.lineTo(X(dd), y); } ctx.stroke();
      for (let dd = 3; dd <= 15; dd += 2) { ctx.fillStyle = p < 1 ? C.green : C.red; ctx.beginPath(); ctx.arc(X(dd), Y(pl(dd)), 4.5, 0, 7); ctx.fill(); text(ctx, `d=${dd}`, X(dd), h - 14, { align: "center", size: 11, color: C.dim }); text(ctx, `${2 * dd * dd - 1}`, X(dd), h - 26 + 0 * t, { align: "center", size: 9, color: C.faint }); }
      text(ctx, "logical error rate per cycle (toy model: p_L ∝ (p/p_th)^((d+1)/2))", L, 16, { size: 11, color: C.dim });
      text(ctx, p < 1 ? "below threshold: bigger code = better" : "above threshold: bigger code = worse", R, T + 18, { align: "right", size: 14, weight: 700, color: p < 1 ? C.green : C.red });
    }
  };
}

const quizE = [
  { q: "What is special about a qubit compared with a normal bit?", options: ["It is bigger", "It can be in a mix (superposition) of 0 and 1 until it is measured", "It is always 1", "It never changes"], answer: 1, why: "A normal bit is 0 or 1. A qubit can hold a blend of both, and lands on one only when you look." },
  { q: "What happens when you measure a qubit in superposition?", options: ["It stays a mix", "It lands on 0 or 1, with chances set by the mix", "It disappears", "It becomes 2"], answer: 1, why: "Measuring forces an answer. Like the coin, you get one side, and the spin is over." },
  { q: "Two entangled coins are flipped far apart. What do you notice?", options: ["They never match", "Each looks random alone, but together they always match", "They both always land heads", "Nothing unusual"], answer: 1, why: "Entanglement links outcomes. It can't send messages, but quantum computers use it as a powerful resource." },
];
const quizB = [
  { q: "What does the Hadamard (H) gate do to |0⟩?", options: ["Turns it into |1⟩", "Makes the equal superposition (|0⟩ + |1⟩)/√2", "Destroys it", "Leaves it alone"], answer: 1, why: "On the Bloch sphere H rotates the north pole to the equator. Measuring then gives 0 or 1 with 50% each." },
  { q: "On the Bloch sphere, where is |1⟩?", options: ["North pole", "South pole", "On the equator", "Outside the sphere"], answer: 1, why: "|0⟩ is the north pole and |1⟩ the south pole. Points on the equator are equal superpositions with different phases." },
  { q: "The Z gate changes |+⟩ into |−⟩ but measuring in the 0/1 basis gives 50/50 for both. What did Z change?", options: ["Nothing at all", "The relative phase, which matters when amplitudes later interfere", "The number of qubits", "The probability of 0"], answer: 1, why: "Phase is invisible to a single 0/1 measurement but decides how amplitudes add or cancel in later gates. That interference is the engine of quantum algorithms." },
];
const quizS = [
  { q: "After H on qubit 0 and then CNOT (control 0, target 1) on |00⟩, what is the state?", options: ["|01⟩", "(|00⟩ + |11⟩)/√2", "(|00⟩ + |01⟩)/√2", "|11⟩"], answer: 1, why: "H gives (|00⟩ + |10⟩)/√2, and CNOT flips the second qubit when the first is 1: (|00⟩ + |11⟩)/√2, a Bell state." },
  { q: "How many Grover iterations are optimal for N items with one marked?", options: ["N", "N/2", "About (π/4)√N", "log₂ N"], answer: 2, why: "Each iteration rotates the state by about 2/√N radians toward the marked item, so about (π/4)√N iterations reach it. This quadratic speedup is provably optimal." },
  { q: "Why can't you just store 2ⁿ answers in n qubits and read them all out?", options: ["Qubits are too small", "Measurement yields only n classical bits (Holevo's bound); algorithms must make the right answer likely through interference", "Because of the speed of light", "You can, it just takes time"], answer: 1, why: "Superposition is not parallel readout. Algorithms like Shor's and Grover's arrange amplitudes so wrong answers cancel and right ones add up." },
];
const quizF = [
  { q: "What does 'below threshold' mean in quantum error correction?", options: ["The chip is cold enough", "Physical errors are rare enough that adding more qubits to the code lowers the logical error rate", "There are fewer than 100 qubits", "Errors are zero"], answer: 1, why: "Above threshold, a bigger code collects more errors than it fixes. Google's Willow (2024) showed error suppression by about 2× per distance step from 3 to 7." },
  { q: "Roughly how many noisy physical qubits did Gidney (2025) estimate for factoring RSA-2048?", options: ["About 50", "About 1,000", "Under 1 million", "About 1 trillion"], answer: 2, why: "Gidney's 2025 estimate is under a million noisy qubits running for under a week, down from about 20 million in 2019. Today's largest chips have around a thousand physical qubits." },
  { q: "Which statement about 'quantum advantage' is most accurate as of 2025?", options: ["Quantum computers already beat classical ones at most tasks", "Advantage has been shown for contrived sampling tasks, and claims are often challenged by better classical simulations; useful, verified advantage remains a goal", "It has been proven impossible", "Only possible with photons"], answer: 1, why: "Google's 2019 random circuit sampling claim was later challenged by improved classical methods. Each new demonstration triggers a race with classical algorithms." },
];

export default {
  id: "quantum-computing",
  title: "Quantum computing",
  icon: "|ψ⟩",
  color: "#ff7a57",
  hook: "A coin that is heads and tails at the same time, and two coins that always agree even when they are far apart. Computers built from such things can solve some problems no normal computer ever could.",
  levels: {
    explorer: {
      headline: "Spinning coins and spooky links",
      story: [
        "Normal computers use bits: tiny switches that are either off (0) or on (1). Everything your laptop does is built from billions of these simple switches.",
        "A quantum computer uses qubits. A qubit is a little like a coin spinning in the air. While it spins, it isn't heads or tails: it is a mix of both, called a superposition. The moment you look, it lands on one side, and you can't predict which.",
        "Qubits can also be entangled. Two entangled coins each land randomly, yet they always land the same way, even if one is in London and the other in Tokyo. Albert Einstein found this so strange he called it 'spooky action at a distance'.",
        "Quantum computers aren't just faster normal computers. For most jobs, like games or video, your phone is better. But for special problems, like simulating molecules for new medicines, a big quantum computer could do in hours what would take normal computers longer than the age of the universe. Scientists are still building machines big and reliable enough.",
      ],
      analogy: "A bit is a light switch: on or off. A qubit is a dimmer, compass and coin rolled into one, spinning until you peek.",
      ideas: ["Bits are 0 or 1; qubits can be a mix of both.", "Looking at (measuring) a qubit makes it pick one answer.", "Entangled qubits have linked results.", "Quantum computers are amazing at some special problems, not all problems."],
      tryIt: "Tap the coin to look and spin again. Press Look 100 times to see it land heads about half the time. Then try the two linked coins.",
      quiz: quizE,
    },
    builder: {
      headline: "Qubits, gates and the Bloch sphere",
      story: [
        "A qubit's state is written |ψ⟩ = α|0⟩ + β|1⟩, where α and β are amplitudes. When you measure, you get 0 with probability |α|² and 1 with probability |β|², and these add to 1. Amplitudes can be negative or even complex numbers, which is where the magic comes from.",
        "Every single-qubit state is a point on a sphere, the Bloch sphere: |0⟩ at the north pole, |1⟩ at the south pole, and equal mixtures around the equator. Quantum gates are rotations of this sphere. X flips north and south (like NOT). H (Hadamard) turns |0⟩ into an equal superposition. Z, S and T spin the state around the vertical axis, changing its phase.",
        "Phase is invisible if you measure straight away, but it decides how amplitudes add up or cancel later, just like waves in water can build a big wave or flatten each other. Quantum algorithms are clever choreography of this interference: make wrong answers cancel and right answers add up.",
        "Real qubits are built from superconducting circuits cooled colder than outer space (Google, IBM), trapped ions held by lasers (Quantinuum, IonQ), neutral atoms (QuEra, Atom Computing, Pasqal) or particles of light. They are fragile: heat, vibration and stray signals knock them out of their state in microseconds to seconds.",
      ],
      analogy: "Quantum interference is like noise-cancelling headphones: two waves meeting can cancel to silence. Algorithms arrange for the wrong answers to cancel.",
      ideas: ["State = α|0⟩ + β|1⟩, with probabilities |α|² and |β|².", "Single-qubit states are points on the Bloch sphere.", "Gates are rotations: X, H, Z, S, T.", "Phase controls interference, the engine of quantum algorithms."],
      tryIt: "Press H and watch the arrow swing to the equator, then Measure 100× to see the 50/50 split. Try H, Z, H and work out why you get 1 every time.",
      quiz: quizB,
    },
    scholar: {
      headline: "State vectors, entanglement and quantum algorithms",
      story: [
        "n qubits are described by a unit vector in a 2ⁿ-dimensional complex space. Gates are unitary matrices; a two-qubit gate like CNOT acts on a 4-dimensional space. H on one qubit followed by CNOT turns |00⟩ into the Bell state (|00⟩ + |11⟩)/√2, which cannot be written as a product of two single-qubit states: that is entanglement. Bell's theorem, tested in experiments honoured by the 2022 Nobel Prize in Physics, shows no local hidden-variable theory can reproduce its correlations.",
        "Simulating n qubits classically needs 2ⁿ amplitudes: 50 qubits already need about 16 petabytes of memory in double precision. This exponential state space is the reason quantum computers might help, but measurement gives back only n bits, so algorithms must use interference cleverly.",
        "Grover's algorithm finds a marked item among N in about (π/4)√N queries, a quadratic speedup that is provably optimal for unstructured search. Shor's algorithm factors integers in polynomial time by using the quantum Fourier transform to find the period of a^x mod N, an exponential speedup over the best known classical method that threatens RSA.",
        "Quantum complexity theory studies BQP, problems solvable efficiently by quantum computers. It is known that P ⊆ BQP ⊆ PSPACE, and it is believed (not proven) that BQP does not contain NP-complete problems. So quantum computers are not expected to solve all hard problems, only those with the right hidden structure, like factoring and simulating quantum physics.",
      ],
      analogy: "Grover's algorithm is like gradually tilting a huge flat tray of marbles so they roll toward one hidden hole: each tilt is small, but about √N tilts gather nearly all of them there.",
      ideas: ["n qubits live in a 2ⁿ-dimensional space; gates are unitary matrices.", "H then CNOT makes a Bell state, the simplest entangled state.", "Grover: about √N queries; Shor: polynomial-time factoring.", "BQP is believed not to contain NP-complete problems."],
      tryIt: "Build a Bell state with H q0 then CNOT, and read the state vector. Then switch to Grover search, mark a bar and press Grover step until the probability peaks.",
      quiz: quizS,
    },
    frontier: {
      headline: "Error correction, logical qubits and the race to usefulness",
      story: [
        "Physical qubits fail roughly once every hundred to thousand operations, while useful algorithms need billions of operations. The answer is quantum error correction: spread one logical qubit across many physical ones and repeatedly measure check (stabiliser) operators that reveal errors without revealing the data. The surface code, a 2D grid with only nearest-neighbour checks, tolerates physical error rates near 1%.",
        "The key milestone is operating below threshold, where bigger codes give exponentially fewer logical errors. Google Quantum AI's Willow processor (Nature, published December 2024) ran surface codes of distance 3, 5 and 7 and found the logical error rate fell by a factor of about 2.14 each step, with the distance-7 logical qubit outliving its best physical qubit, using real-time decoding. Other groups have demonstrated logical qubits with neutral atoms (Harvard and QuEra, 2023) and trapped ions (Quantinuum).",
        "How big must a useful machine be? For breaking RSA-2048 with Shor's algorithm, Gidney's 2025 estimate is under a million noisy qubits running for under a week, down from about 20 million in 2019. For chemistry problems such as simulating the FeMoco enzyme cofactor, estimates have also dropped by orders of magnitude, though they still require thousands of logical qubits.",
        "Big open questions remain. Which useful problems, if any, give a practical advantage on early fault-tolerant machines? Demonstrations of 'quantum advantage' on sampling tasks (Google 2019, USTC's photonic and superconducting experiments) are routinely challenged by improved classical simulations, and dequantised algorithms (Tang, 2018) have shown some proposed quantum speedups for machine learning were not real. Better codes, such as qLDPC codes that need fewer physical qubits per logical qubit, and faster decoders are active areas of research.",
      ],
      analogy: "Error correction is like a group of friends each memorising a secret phone number: if one misremembers a digit, the others outvote them. Below threshold, adding friends makes the group more reliable; above it, more friends just means more mistakes.",
      ideas: ["Logical qubits are encoded across many physical qubits.", "Below threshold, larger codes suppress errors exponentially; Willow showed this in 2024.", "Breaking RSA-2048 is now estimated at under a million noisy qubits (2025).", "Useful quantum advantage is still an open, heavily contested goal."],
      tryIt: "Tap data qubits to add bit-flip errors and watch which check squares light up. Then switch to Below threshold and slide the physical error rate past 1.0 to see the curve flip.",
      quiz: quizF,
    },
  },
  sources: [
    ["Quantum computing (Wikipedia)", "https://en.wikipedia.org/wiki/Quantum_computing", "all"],
    ["IBM Quantum Learning", "https://learning.quantum.ibm.com/", "builder"],
    ["Bloch sphere (Wikipedia)", "https://en.wikipedia.org/wiki/Bloch_sphere", "builder"],
    ["Grover's algorithm (Wikipedia)", "https://en.wikipedia.org/wiki/Grover%27s_algorithm", "scholar"],
    ["Shor's algorithm (Wikipedia)", "https://en.wikipedia.org/wiki/Shor%27s_algorithm", "scholar"],
    ["Nobel Prize in Physics 2022: entangled photons and Bell inequalities", "https://www.nobelprize.org/prizes/physics/2022/summary/", "scholar"],
    ["Google: Meet Willow, our state-of-the-art quantum chip (Dec 2024)", "https://blog.google/technology/research/google-willow-quantum-chip/", "frontier"],
    ["Quantum error correction below the surface code threshold (Nature, 2024)", "https://www.nature.com/articles/s41586-024-08449-y", "frontier"],
    ["Gidney (2025): How to factor 2048-bit RSA with less than a million noisy qubits", "https://arxiv.org/abs/2505.15917", "frontier"],
    ["Quanta: Teenager finds classical alternative to quantum recommendation algorithm (2018)", "https://www.quantamagazine.org/teenager-finds-classical-alternative-to-quantum-recommendation-algorithm-20180731/", "frontier"],
  ],
  model(host, level) {
    if (level === "builder") return builder(host);
    if (level === "scholar") return stage2d(host, scholar);
    if (level === "frontier") return stage2d(host, frontier);
    return stage2d(host, explorer);
  },
};
