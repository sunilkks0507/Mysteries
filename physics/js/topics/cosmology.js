import { stage3d, C, clamp, rnd } from "../kit.js";

// ───────────────────────── Physics helpers
const RS_KM = 2.953;               // Schwarzschild radius of 1 solar mass, km
const AU_KM = 1.496e8;
const lenStr = km => {
  const m = km * 1000;
  if (m < 0.01) return `${(m * 1000).toPrecision(2)} mm`;
  if (m < 1000) return `${m.toPrecision(3)} m`;
  if (km < 1e6) return `${km < 100 ? km.toPrecision(3) : Math.round(km).toLocaleString("en-US")} km`;
  return `${(km / AU_KM).toPrecision(3)} AU`;
};
const massStr = lg => { const M = 10 ** lg; return M < 1e4 ? `${M < 10 ? M.toPrecision(2) : Math.round(M)} M☉` : `${M.toExponential(1).replace("e+", "e")} M☉`; };
// Innermost stable circular orbit (Bardeen, Press, Teukolsky 1972), prograde, in units of GM/c²
function risco(a) {
  const z1 = 1 + Math.cbrt(1 - a * a) * (Math.cbrt(1 + a) + Math.cbrt(1 - a));
  const z2 = Math.sqrt(3 * a * a + z1 * z1);
  return 3 + z2 - Math.sqrt((3 - z1) * (3 + z1 + 2 * z2));
}
// Flat universe with matter + dark energy (w0, wa). Returns tables of t(a) in Gyr for a in [0, 4].
const NT = 500, AMAX = 4, TMAX = 50;
function table(H0, Om, w0, wa) {
  const Ode = 1 - Om, p = -3 * (1 + w0 + wa);
  const f = a => Math.pow(a, p) * Math.exp(-3 * wa * (1 - a));
  const E = a => Math.sqrt(Om / (a * a * a) + Ode * f(a));
  const unit = 977.8 / H0, ts = new Float64Array(NT + 1), as = new Float64Array(NT + 1);
  let t = 0;
  for (let i = 0; i <= NT; i++) {
    as[i] = AMAX * i / NT;
    if (i) { const am = (as[i] + as[i - 1]) / 2; t += (as[i] - as[i - 1]) / (am * E(am)) * unit; }
    ts[i] = t;
  }
  const at = tt => { let lo = 0, hi = NT; while (hi - lo > 1) { const m = (lo + hi) >> 1; (ts[m] < tt ? lo = m : hi = m); } const u = (tt - ts[lo]) / (ts[hi] - ts[lo] || 1); return as[lo] + u * (as[hi] - as[lo]); };
  const tOf = a => { const x = clamp(a, 0, AMAX) / AMAX * NT, i = Math.min(NT - 1, Math.floor(x)); return ts[i] + (x - i) * (ts[i + 1] - ts[i]); };
  return { ts, as, E, at, tOf, age: tOf(1), unit };
}

function glowTexture(THREE) {
  const c = document.createElement("canvas"); c.width = c.height = 64;
  const g = c.getContext("2d"), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(255,255,255,.55)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}
const heat = t => { // 0 = hot inner edge, 1 = cool outer edge
  const k = clamp(t, 0, 1);
  return k < 0.4 ? [1, 0.93 - k * 0.78, 0.75 - k * 1.2] : [1 - (k - 0.4) * 0.65, 0.62 - (k - 0.4) * 0.8, 0.27 - (k - 0.4) * 0.2];
};

// ───────────────────────── Model: expanding universe  <->  black hole
function cosmos(host, level) {
  return stage3d(host, api => {
    const { THREE, scene, camera, controls, renderer, ui } = api;
    const bar = ui.el;
    const tag = fn => { const before = new Set(bar.children); fn(); return [...bar.children].filter(c => !before.has(c)); };
    const glow = glowTexture(THREE);
    scene.background = null;

    // Shared state
    let mode = 0, aVis = level === 0 ? 1 : 1, lg = level === 0 ? 1 : 0.8, spin = 0, dMpc = 300;
    const P = { H0: level === 3 ? 67.4 : 70, Om: level === 2 ? 0.31 : 0.315, w0: -1, wa: 0 };
    let tab = table(P.H0, P.Om, P.w0, P.wa), ref = level === 3 ? table(67.4, 0.315, -1, 0) : table(P.H0, 1, -1, 0);
    let tsim = 0;
    const rebuild = () => {
      tab = table(P.H0, P.Om, P.w0, P.wa);
      ref = level === 3 ? table(67.4, 0.315, -1, 0) : table(P.H0, 1, -1, 0);
      if (level >= 2) tsim = Math.min(tsim || 3, tab.tOf(3));
    };
    const tStart = () => tab.tOf(0.25), tEnd = () => tab.tOf(3);
    if (level >= 2) tsim = tStart();

    // ── Universe group
    const U = new THREE.Group(); scene.add(U);
    const N = 170, com = [];
    while (com.length < N) { const p = new THREE.Vector3(rnd(-2, 2), rnd(-2, 2), rnd(-2, 2)); if (p.length() > 0.45) com.push(p); }
    const parr = new Float32Array(N * 3), carr = new Float32Array(N * 3);
    const pal = [C.lilac, C.sky, C.pink, "#ffe9b0", C.mint].map(s => new THREE.Color(s));
    for (let i = 0; i < N; i++) { const c = pal[i % pal.length]; carr.set([c.r, c.g, c.b], i * 3); }
    const pg = new THREE.BufferGeometry();
    pg.setAttribute("position", new THREE.BufferAttribute(parr, 3)); pg.setAttribute("color", new THREE.BufferAttribute(carr, 3));
    const pts = new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.5, map: glow, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    pts.frustumCulled = false; U.add(pts);
    const box = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(4, 4, 4)), new THREE.LineBasicMaterial({ color: "#6fd3ff", transparent: true, opacity: 0.28 }));
    U.add(box);
    const mark = (col, r) => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), new THREE.MeshBasicMaterial({ color: col }))); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: col, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); s.scale.setScalar(r * 9); g.add(s); U.add(g); return g; };
    const home = mark(C.gold, 0.1), targ = mark(C.coral, 0.1);
    let homeIdx = -1; const homeC = new THREE.Vector3();
    const tdir = new THREE.Vector3(0.82, 0.25, 0.52).normalize();
    const link = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: C.coral, transparent: true, opacity: 0.6 }));
    U.add(link);
    const arrowH = new THREE.ArrowHelper(tdir, new THREE.Vector3(), 1, C.coral, 0.25, 0.15); U.add(arrowH);
    arrowH.visible = link.visible = level >= 1;
    let rc = level === 0 ? 1.1 : level === 1 ? dMpc / 1000 * 2.2 : 1.3;

    // ── Black hole group
    const B = new THREE.Group(); B.visible = false; scene.add(B);
    const horizon = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.MeshBasicMaterial({ color: "#000000" })); B.add(horizon);
    const ringMat = new THREE.MeshBasicMaterial({ color: "#fff3d6", side: THREE.DoubleSide, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
    const photon = new THREE.Mesh(new THREE.RingGeometry(0.985, 1, 160), ringMat); B.add(photon);
    const haloG = new THREE.RingGeometry(1, 1.5, 96, 8), hp = haloG.attributes.position, hc = new Float32Array(hp.count * 3);
    for (let i = 0; i < hp.count; i++) { const r = Math.hypot(hp.getX(i), hp.getY(i)), k = Math.pow(1 - (r - 1) / 0.5, 2.2) * 0.3, [cr, cg, cb] = heat(0.12 + (r - 1) * 0.5); hc.set([cr * k, cg * k, cb * k], i * 3); }
    haloG.setAttribute("color", new THREE.BufferAttribute(hc, 3));
    const halo = new THREE.Mesh(haloG, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); B.add(halo);
    let disk = null, dpts = null; const DN = 1500, dr = new Float32Array(DN), dth = new Float32Array(DN), dpos = new Float32Array(DN * 3), dcol = new Float32Array(DN * 3);
    const diskTilt = new THREE.Group(); diskTilt.rotation.x = 0.0; B.add(diskTilt);
    const ROUT = 9;
    const buildDisk = () => {
      if (disk) { diskTilt.remove(disk); disk.geometry.dispose(); disk.material.dispose(); }
      const rin = risco(spin) / 2;
      const g = new THREE.RingGeometry(rin, ROUT, 160, 28); g.rotateX(-Math.PI / 2);
      const p = g.attributes.position, col = new Float32Array(p.count * 3);
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z), t = (r - rin) / (ROUT - rin);
        const beam = 1 + 0.55 * (z / (r || 1)), k = Math.pow(1 - t, 1.5) * 0.55 * beam, [cr, cg, cb] = heat(t * 1.1);
        col.set([cr * k, cg * k, cb * k], i * 3);
      }
      g.setAttribute("color", new THREE.BufferAttribute(col, 3));
      disk = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
      diskTilt.add(disk);
      for (let i = 0; i < DN; i++) {
        dr[i] = rin + (ROUT - rin) * Math.pow(Math.random(), 1.7); dth[i] = rnd(0, 6.283);
        const [cr, cg, cb] = heat(((dr[i] - rin) / (ROUT - rin)) * 1.1); dcol.set([cr, cg, cb], i * 3);
      }
      const hr = (1 + Math.sqrt(1 - spin * spin)) / 2; horizon.scale.setScalar(hr);
      const sh = 2.6 - 0.3 * spin; photon.scale.setScalar(sh); halo.scale.setScalar(sh);
    };
    const dg = new THREE.BufferGeometry();
    dg.setAttribute("position", new THREE.BufferAttribute(dpos, 3)); dg.setAttribute("color", new THREE.BufferAttribute(dcol, 3));
    dpts = new THREE.Points(dg, new THREE.PointsMaterial({ size: 0.22, map: glow, vertexColors: true, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending }));
    dpts.frustumCulled = false; diskTilt.add(dpts);
    buildDisk();
    // star backdrop (only with the black hole)
    const sp = new Float32Array(600 * 3);
    for (let i = 0; i < 600; i++) { const v = new THREE.Vector3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize().multiplyScalar(70); sp.set([v.x, v.y, v.z], i * 3); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(sp, 3));
    const stars = new THREE.Points(sg, new THREE.PointsMaterial({ size: 0.5, color: "#dfe8ff", transparent: true, opacity: 0.7, depthWrite: false })); stars.visible = false; scene.add(stars);

    // ── 2D overlay graph for a(t) (levels 2, 3)
    let ov = null, og = null;
    if (level >= 2) {
      const box0 = renderer.domElement.parentElement;
      if (getComputedStyle(box0).position === "static") box0.style.position = "relative";
      ov = document.createElement("canvas"); ov.width = 460; ov.height = 290;
      Object.assign(ov.style, { position: "absolute", left: "8px", top: "8px", width: "230px", height: "145px", pointerEvents: "none", maxWidth: "62%", maxHeight: "50%" });
      box0.append(ov); og = ov.getContext("2d"); og.scale(2, 2);
    }
    const drawGraph = a => {
      const W = 230, H = 145, x0 = 32, y0 = 22, x1 = W - 8, y1 = H - 28;
      const X = t => x0 + clamp(t, 0, TMAX) / TMAX * (x1 - x0), Y = v => y1 - clamp(v / AMAX, 0, 1) * (y1 - y0);
      og.clearRect(0, 0, W, H); og.fillStyle = "rgba(10,16,36,.78)"; og.fillRect(0, 0, W, H); og.strokeStyle = "rgba(243,236,224,.18)"; og.strokeRect(0.5, 0.5, W - 1, H - 1);
      og.font = "600 11px system-ui, sans-serif"; og.textBaseline = "alphabetic";
      og.fillStyle = C.ink; og.textAlign = "left"; og.fillText("scale factor a(t)", 8, 14);
      og.strokeStyle = "rgba(243,236,224,.35)"; og.beginPath(); og.moveTo(x0, y0); og.lineTo(x0, y1); og.lineTo(x1, y1); og.stroke();
      og.setLineDash([3, 3]); og.beginPath(); og.moveTo(x0, Y(1)); og.lineTo(x1, Y(1)); og.stroke(); og.setLineDash([]);
      og.fillStyle = "rgba(243,236,224,.6)"; og.font = "11px system-ui, sans-serif"; og.textAlign = "right"; og.fillText("1", x0 - 4, Y(1) + 4); og.fillText("3", x0 - 4, Y(3) + 4);
      og.textAlign = "center"; for (const t of [0, 25, 50]) og.fillText(t, X(t), y1 + 12); og.fillText("time since Big Bang (Gyr)", (x0 + x1) / 2, H - 4);
      const line = (T, col, dash, w) => { og.strokeStyle = col; og.lineWidth = w; og.setLineDash(dash); og.beginPath(); let st = false; for (let i = 0; i <= NT; i++) { if (T.ts[i] > TMAX) break; const px = X(T.ts[i]), py = Y(T.as[i]); st ? og.lineTo(px, py) : (og.moveTo(px, py), st = true); } og.stroke(); og.setLineDash([]); };
      line(ref, "rgba(243,236,224,.55)", [4, 3], 1.5); line(tab, C.gold, [], 2.5);
      const tn = tab.age; og.fillStyle = C.coral; og.beginPath(); og.arc(X(tn), Y(1), 3.5, 0, 7); og.fill();
      og.fillStyle = C.coral; og.textAlign = "left"; og.fillText("today", X(tn) + 6, Y(1) + 14);
      if (a != null) { og.fillStyle = "#fff"; og.beginPath(); og.arc(X(tsim), Y(a), 4, 0, 7); og.fill(); }
      og.textAlign = "right"; og.font = "600 11px system-ui, sans-serif";
      og.fillStyle = C.gold; og.fillText("this universe", W - 8, 14);
      og.fillStyle = "rgba(243,236,224,.7)"; og.fillText(level === 3 ? "Planck ΛCDM" : "no dark energy", W - 8, 27);
    };

    // ── Controls
    let uCtl = [], bCtl = [];
    const massSlider = (min, max, label) => ui.slider(label, min, max, 0.1, lg, v => { lg = v; return massStr(v); });
    const tg = ui.toggle(["Expanding universe", "Black hole"], i => {
      mode = i; U.visible = i === 0; B.visible = i === 1; stars.visible = i === 1;
      uCtl.forEach(e => (e.style.display = i === 0 ? "" : "none")); bCtl.forEach(e => (e.style.display = i === 1 ? "" : "none"));
      if (ov) ov.style.display = i === 0 ? "" : "none";
      camera.position.set(0, i === 0 ? 3 : 7, i === 0 ? 11.5 : 27); controls.target.set(0, 0, 0);
    }, 0);
    if (level === 0) {
      uCtl = tag(() => { ui.slider("Stretch the universe", 0.5, 3, 0.05, 1, v => { aVis = v; return `${v.toFixed(1)}×`; }); ui.button("New home galaxy", () => { homeIdx = (homeIdx + 1 + Math.floor(Math.random() * 60)) % N; homeC.copy(com[homeIdx]); }); });
      bCtl = tag(() => { massSlider(0, 10, "Mass"); });
    } else if (level === 1) {
      uCtl = tag(() => {
        ui.slider("Hubble constant H₀", 50, 90, 1, P.H0, v => { P.H0 = v; rebuild(); return `${v} km/s/Mpc`; });
        ui.slider("Galaxy distance d", 10, 1000, 10, dMpc, v => { dMpc = v; rc = v / 1000 * 2.2; return `${v} Mpc`; });
      });
      let ms;
      bCtl = tag(() => { ms = massSlider(-6, 10, "Mass"); ui.button("Earth", () => ms.set(-5.5)); ui.button("Star", () => ms.set(1)); ui.button("Sgr A*", () => ms.set(6.63)); ui.button("M87*", () => ms.set(9.81)); });
    } else if (level === 2) {
      uCtl = tag(() => {
        ui.slider("Matter Ωm", 0, 1, 0.01, P.Om, v => { P.Om = v; rebuild(); return `${v.toFixed(2)} (dark energy ${(1 - v).toFixed(2)})`; });
        ui.button("Restart", () => { tsim = tStart(); });
      });
      bCtl = tag(() => { massSlider(-6, 10, "Mass"); });
    } else {
      uCtl = tag(() => {
        const sH = ui.slider("Expansion rate H₀", 64, 76, 0.1, P.H0, v => { P.H0 = v; rebuild(); return `${v.toFixed(1)} km/s/Mpc`; });
        const sw = ui.slider("Dark energy w₀", -1.3, -0.5, 0.01, P.w0, v => { P.w0 = v; rebuild(); return v.toFixed(2); });
        const sa = ui.slider("Evolution wₐ", -1.5, 0.5, 0.01, P.wa, v => { P.wa = v; rebuild(); return v.toFixed(2); });
        const set = (h, w0, wa) => { sH.set(h); sw.set(w0); sa.set(wa); };
        ui.button("Planck ΛCDM", () => set(67.4, -1, 0)); ui.button("SH0ES H₀", () => set(73, -1, 0)); ui.button("DESI-like w₀wₐ", () => set(66.7, -0.75, -0.86));
      });
      bCtl = tag(() => { massSlider(-8, 10, "Mass"); ui.slider("Spin a*", 0, 0.99, 0.01, 0, v => { spin = v; buildDisk(); return v.toFixed(2); }); });
    }
    tg.set(0);
    const read = ui.readout();
    let lastTxt = "";

    // ── Text for the readout
    const describe = (aNow, H) => {
      if (mode === 0) {
        if (level === 0) return aNow < 0.95 ? `Younger, smaller universe: ${aNow.toFixed(1)}× its size today. Galaxies are packed close.` : `The dough is ${aNow.toFixed(1)}× bigger than at the start, and every gap grew by the same factor. Ours is gold, a far one is coral. From any galaxy it looks the same.`;
        if (level === 1) { const v = P.H0 * dMpc; return `v = H₀ × d = ${P.H0} × ${dMpc} = ${v.toLocaleString("en-US")} km/s (${(v / 299792.458 * 100).toFixed(1)}% of light speed). Double d, double v. The light we see left ${(dMpc * 3.26).toFixed(0)} million years ago, roughly.`; }
        if (level === 2) { const q0 = P.Om / 2 - (1 - P.Om); return `Age today ${tab.age.toFixed(1)} Gyr (matter only: ${ref.age.toFixed(1)}). a = ${aNow.toFixed(2)}. Deceleration q₀ = Ωm/2 − ΩΛ = ${q0.toFixed(2)}: ${q0 < 0 ? "speeding up" : "slowing down"}.`; }
        const sP = Math.abs(P.H0 - 67.4) / 0.5, sS = Math.abs(P.H0 - 73.04) / 1.04, q0 = 0.5 * (P.Om + (1 + 3 * P.w0) * (1 - P.Om));
        return `H₀ = ${P.H0.toFixed(1)}: ${sP.toFixed(1)}σ from Planck (67.4 ± 0.5), ${sS.toFixed(1)}σ from SH0ES (73.04 ± 1.04). Age ${tab.age.toFixed(2)} Gyr (Planck ΛCDM ${ref.age.toFixed(2)}). q₀ = ${q0.toFixed(2)}. Planck and SH0ES disagree by about 4.9σ.`;
      }
      const M = 10 ** lg, rs = RS_KM * M;
      if (level === 0) return `A black hole with ${massStr(lg)} of stuff. Squash that much into a ball ${lenStr(2 * rs)} wide and even light cannot get out. The black circle is the point of no return.`;
      if (level === 1) return `Rs = 2GM/c² ≈ 2.95 km × ${massStr(lg).replace(" M☉", "")} = ${lenStr(rs)}. Light orbits at 1.5 Rs (${lenStr(1.5 * rs)}) and the disk's inner edge sits at 3 Rs (${lenStr(3 * rs)}).`;
      if (level === 2) return `Rs = ${lenStr(rs)}. Photon sphere 1.5 Rs, ISCO 3 Rs. Hawking temperature T = ħc³/(8πGMk) = ${(6.17e-8 / M).toExponential(1)} K, colder than the 2.7 K CMB, so it still grows.`;
      const ri = risco(spin), eta = 1 - Math.sqrt(1 - 2 / (3 * ri));
      return `Rs = ${lenStr(rs)}. a* = ${spin.toFixed(2)}: horizon ${((1 + Math.sqrt(1 - spin * spin)) / 2).toFixed(2)} Rs, ISCO ${(ri / 2).toFixed(2)} Rs, disk efficiency ${(eta * 100).toFixed(1)}%. T_H = ${(6.17e-8 / M).toExponential(1)} K, evaporation ≈ ${(2.1e67 * M ** 3).toExponential(1)} yr.`;
    };

    const tmp = new THREE.Vector3();
    return (t, dt) => {
      let aNow = aVis, Hrel = 1;
      if (level === 1) { aNow = 1; Hrel = P.H0 / 70; }
      if (level >= 2) {
        tsim += dt * 2.5; if (tsim > tEnd()) tsim = tStart();
        aNow = tab.at(tsim); Hrel = tab.E(Math.max(aNow, 0.05)) * P.H0 / 70;
      }
      if (mode === 0) {
        if (level === 0 && Math.abs(aNow - aVis) > 1e-6) aNow = aVis;
        for (let i = 0; i < N; i++) { const c = com[i]; parr[i * 3] = (c.x - homeC.x) * aNow; parr[i * 3 + 1] = (c.y - homeC.y) * aNow; parr[i * 3 + 2] = (c.z - homeC.z) * aNow; }
        pg.attributes.position.needsUpdate = true;
        box.scale.setScalar(aNow); box.position.copy(homeC).multiplyScalar(-aNow);
        home.position.set(0, 0, 0);
        tmp.copy(tdir).multiplyScalar(rc * aNow); targ.position.copy(tmp);
        if (level >= 1) {
          const p = link.geometry.attributes.position; p.setXYZ(1, tmp.x, tmp.y, tmp.z); p.needsUpdate = true;
          arrowH.position.copy(tmp);
          const len = level === 1 ? clamp(P.H0 * dMpc / 90000 * 3.5, 0.15, 3.5) : clamp(0.4 * Hrel * rc * aNow, 0.2, 3);
          arrowH.setLength(len, Math.min(0.3, len * 0.5), 0.14);
        }
        if (aNow > 2.2) controls.target.set(0, 0, 0);
        pts.material.size = 0.5;
      } else {
        for (let i = 0; i < DN; i++) {
          dth[i] += dt * 2.4 * Math.pow(dr[i] / 1.5, -1.5) * 0.5;
          dpos[i * 3] = dr[i] * Math.cos(dth[i]); dpos[i * 3 + 1] = (Math.sin(i * 12.9898) * 0.5) * 0.06; dpos[i * 3 + 2] = dr[i] * Math.sin(dth[i]);
        }
        dg.attributes.position.needsUpdate = true;
        photon.lookAt(camera.position); halo.lookAt(camera.position);
        // the dark disc seen by the camera is the shadow: put a black disc just behind the rings
        horizon.visible = true;
      }
      if (og) drawGraph(mode === 0 ? aNow : null);
      const txt = describe(aNow, Hrel);
      if (txt !== lastTxt) { read.textContent = txt; lastTxt = txt; }
    };
  }, { cam: [0, 3, 11.5] });
}

export default {
  id: "cosmology", n: 15, color: "#e7b3ff",
  title: "Cosmology & black holes",
  short: "Cosmos",
  hook: "The whole universe is a loaf of raisin bread that keeps rising, and somewhere inside it are holes that swallow light.",
  edge: ["dark-matter", "dark-energy", "hubble-tension", "quantum-gravity"],
  levels: {
    explorer: {
      big: "Space itself is stretching, so every faraway galaxy moves away from every other one. And in some places gravity is so strong that nothing, not even light, can get back out: a black hole.",
      analogy: "Bake raisin bread. As the dough rises, every raisin moves away from every other raisin, and the raisins that start farther apart separate faster. No raisin is the centre. The raisins are galaxies and the dough is space.",
      story: [
        "Look at a galaxy through a big telescope and its light is slightly stretched, a bit redder than it should be. Almost every galaxy shows this, and the farther away it is, the redder it looks. About a hundred years ago, astronomers such as Edwin Hubble worked out why: space itself is growing, like dough in an oven.",
        "That means the universe was once much smaller and much hotter. About 13.8 billion years ago, everything we can see was squeezed into a tiny, glowing blob. We call that start the Big Bang. Space has been stretching ever since, and the galaxies ride along with it.",
        "Here is the surprise. From any galaxy, all the others seem to run away from you. You are not at the centre, because nobody is. Try the button in the model that picks a new home galaxy. The picture looks just the same.",
        "Now the second toy. Gravity gets stronger when a lot of stuff is squeezed into a small place. Squash the Sun into a ball about 6 kilometres wide, smaller than a city, and light could no longer escape from it. That is a black hole. Its edge is the event horizon, a one-way door: you can go in, never out.",
        "Wow fact: in 2019 and 2022, astronomers took real pictures of two black holes. They look like a glowing orange ring around a dark middle, just like the model."
      ],
      key: { label: "Two big ideas, in words", formula: "far away → runs away faster   |   squeezed enough → black hole", note: "The farther a galaxy is, the faster it moves away. Squeeze any amount of stuff small enough and it becomes a black hole." },
      tryIt: "Drag the stretch slider and watch how every gap grows together. Press the home galaxy button: the view looks the same. Then flip to Black hole, orbit it with your finger, and slide the mass to see how big its dark circle would be.",
      quiz: [
        { q: "In the raisin bread picture, what do the raisins stand for?", options: ["Stars inside the Sun", "Galaxies", "Black holes only", "Planets"], answer: 1, why: "The raisins are galaxies. The dough is space, and it is the dough that stretches." },
        { q: "Where is the centre of the expanding universe?", options: ["Right where we live", "In the Milky Way's black hole", "Nowhere in particular: every place sees the same thing", "At the edge"], answer: 2, why: "Like raisins in rising dough, every galaxy sees all the others move away." },
        { q: "What is the event horizon of a black hole?", options: ["A hard surface you can stand on", "A point of no return: nothing can come back out past it", "The bright ring of hot gas", "A cloud of dust"], answer: 1, why: "It is the edge of the region from which not even light can escape." },
        { q: "Why does a black hole look dark in the middle?", options: ["It is painted black", "Light that goes in never comes out", "It is very cold ice", "It hides behind a star"], answer: 1, why: "No light escapes from inside, so we see only the glowing gas around it." }
      ]
    },
    builder: {
      big: "Galaxies recede at a speed proportional to their distance, v = H₀ · d, and any mass M becomes a black hole if squeezed inside its Schwarzschild radius, R = 2GM/c².",
      analogy: "Imagine a rubber band with beads and you stretch it evenly. A bead 2 cm away from you moves away twice as fast as a bead 1 cm away, simply because there is twice as much band between you. That is Hubble's law.",
      story: [
        "Hubble's law says v = H₀ · d. Here v is the recession speed, d the distance in megaparsecs (Mpc, 1 Mpc is about 3.26 million light-years), and H₀ the Hubble constant, about 70 km/s per Mpc. Worked example: a galaxy 100 Mpc away recedes at v = 70 × 100 = 7,000 km/s. At 1,000 Mpc the speed is 70,000 km/s, about 23% of the speed of light.",
        "Turn it around and 1/H₀ gives a rough age. 1/H₀ = 1 / (70 km/s/Mpc) ≈ 14 billion years, close to the true 13.8 billion. The reason: if galaxies fly apart at steady speeds, then run the film backwards and they all meet 1/H₀ ago. The key point is that this is not galaxies flying through space. The space between them grows.",
        "Black holes use a different equation. The Schwarzschild radius is R = 2GM/c², with G = 6.67 × 10⁻¹¹ N·m²/kg², c = 3.0 × 10⁸ m/s. That works out to about 2.95 km for each solar mass. A 10-solar-mass black hole has R ≈ 30 km. The black hole at the centre of our galaxy, Sagittarius A*, has 4.3 million Suns, so R ≈ 12.7 million km, about 0.085 AU. The giant in galaxy M87 has 6.5 billion Suns and R ≈ 130 AU, bigger than our solar system's planets.",
        "Around the event horizon, light itself can orbit at 1.5 R (the photon sphere), which makes the thin bright ring in the model. Gas orbiting closer than 3 R cannot stay in a stable circle, so the glowing disk stops there. The disk is bright because friction heats it to millions of degrees."
      ],
      key: { label: "Hubble's law and Schwarzschild radius", formula: "v = H₀ · d      R = 2GM / c²", note: "v is recession speed (km/s), d is distance (Mpc), H₀ ≈ 70 km/s/Mpc. R is the horizon radius, M the mass, G the gravitational constant, c the speed of light." },
      tryIt: "In Universe, set d = 500 Mpc and H₀ = 70 and check v = 35,000 km/s. Then move H₀ to 73 and see how all the speeds change. In Black hole, press the Earth button: its R is about 9 millimetres.",
      quiz: [
        { q: "With H₀ = 70 km/s/Mpc, how fast does a galaxy 200 Mpc away recede?", options: ["70 km/s", "3,500 km/s", "14,000 km/s", "140,000 km/s"], answer: 2, why: "v = 70 × 200 = 14,000 km/s." },
        { q: "How does Hubble's law change if a galaxy is three times farther away?", options: ["Same speed", "Three times faster", "Nine times faster", "Three times slower"], answer: 1, why: "v is proportional to d, so tripling d triples v." },
        { q: "Roughly how large is R for a black hole with 100 Suns?", options: ["3 km", "30 km", "300 km", "3,000 km"], answer: 2, why: "R ≈ 2.95 km × 100 ≈ 300 km." },
        { q: "What does 1/H₀ roughly give?", options: ["The size of the universe", "The age of the universe", "The temperature", "The number of galaxies"], answer: 1, why: "It is about 14 billion years, close to the real age of 13.8 billion years." }
      ]
    },
    scholar: {
      big: "A homogeneous universe obeys the Friedmann equation, H² = (8πG/3)ρ − k/a², which turns the content of the universe into the history a(t). A black hole is the vacuum solution of Einstein's equations with a horizon at r = 2GM/c².",
      analogy: "The Friedmann equation is like a ball thrown up from Earth. Total energy (kinetic plus potential) decides whether the expansion slows and ends, slows forever, or, with dark energy pushing outward, speeds up.",
      story: [
        "On large scales the universe is isotropic and homogeneous, so the metric is Friedmann-Lemaître-Robertson-Walker: ds² = −c²dt² + a(t)²[dr²/(1−kr²) + r²dΩ²]. Einstein's equations reduce to (ȧ/a)² = H² = (8πG/3)ρ − kc²/a² and ä/a = −(4πG/3)(ρ + 3p/c²). For a flat universe with matter (ρ ∝ a⁻³) and a cosmological constant (ρ constant), H² = H₀²[Ωm a⁻³ + ΩΛ], with Ωm + ΩΛ = 1.",
        "Solutions: matter only gives a ∝ t^(2/3), always slowing. A constant ρ_Λ gives a ∝ e^(Ht), exponential growth. For Ωm ≈ 0.3 the universe decelerated until about 5 billion years ago, then began to accelerate; the age is t₀ = ∫₀¹ da / (a H) ≈ 13.8 Gyr. The deceleration parameter is q₀ = Ωm/2 − ΩΛ ≈ −0.55. The model integrates this integral numerically and plots a(t) against the matter-only curve.",
        "Redshift follows 1 + z = 1/a. Light emitted at time t_e and seen now is stretched by a(t₀)/a(t_e), which is why Hubble's law v ≈ cz holds only for z ≪ 1. Distances at large z need the integral d_c = c ∫ dz / H(z).",
        "Black holes: the Schwarzschild metric ds² = −(1 − Rs/r)c²dt² + dr²/(1 − Rs/r) + r²dΩ² has Rs = 2GM/c². Circular photon orbits sit at r = 3GM/c² = 1.5 Rs, and the innermost stable circular orbit for massive particles is at 6GM/c² = 3 Rs. Spin (Kerr) shrinks the ISCO to GM/c² for a maximally spinning hole. In 1974 Hawking showed that quantum fields near the horizon make it radiate at T = ħc³/(8πGMk_B), about 6 × 10⁻⁸ K for the Sun's mass. The simple picture breaks at the singularity, where general relativity predicts infinite curvature and presumably fails."
      ],
      key: { label: "Friedmann equation (flat)", formula: "H² = (ȧ/a)² = H₀² [ Ωm a⁻³ + ΩΛ ]      t₀ = ∫₀¹ da / (a H)", note: "a(t) is the scale factor (a = 1 today), H the Hubble rate, Ωm and ΩΛ the matter and dark-energy fractions today, with Ωm + ΩΛ = 1." },
      tryIt: "Slide Ωm from 0.31 to 1 in the Universe view. With 1 (matter only) the golden curve bends down and a ∝ t^(2/3); at 0.31 it bends up after about 10 Gyr. Read the age and q₀ in the readout.",
      quiz: [
        { q: "For a flat universe with only matter, how does a(t) grow?", options: ["a ∝ t", "a ∝ t^(2/3)", "a ∝ e^(Ht)", "a is constant"], answer: 1, why: "ρ ∝ a⁻³ gives ȧ² ∝ 1/a, so a ∝ t^(2/3)." },
        { q: "Which sign of q₀ means the expansion is speeding up?", options: ["Positive", "Zero", "Negative", "Only imaginary"], answer: 2, why: "q₀ = −ä a/ȧ², so q₀ < 0 means ä > 0." },
        { q: "What is the ISCO radius of a non-spinning black hole?", options: ["Rs/2", "Rs", "1.5 Rs", "3 Rs (6GM/c²)"], answer: 3, why: "The innermost stable circular orbit is at r = 6GM/c² = 3 Rs." },
        { q: "If a galaxy's light is emitted when a = 0.5, by what factor is its wavelength stretched on arrival (a = 1)?", options: ["0.5", "1", "2", "4"], answer: 2, why: "1 + z = 1/a = 2." }
      ]
    },
    frontier: {
      big: "ΛCDM fits CMB, supernovae and galaxy clustering well, yet today's measurements disagree on H₀ (about 5σ) and DESI hints that dark energy may evolve. Black holes are now seen directly, and their quantum behaviour is the sharpest clash between gravity and quantum theory.",
      analogy: "Cosmology is like checking one map against three different survey teams. Mostly they agree, but the speed of the expansion is measured as 67 by the early-universe team and 73 by the nearby-universe team, and nobody has found the mistake.",
      story: [
        "Hubble tension. Planck 2018 gives H₀ = 67.4 ± 0.5 km/s/Mpc from the CMB assuming ΛCDM. SH0ES (Riess et al., 2022) measures 73.04 ± 1.04 with Cepheids and supernovae, a difference of about 5σ. JWST observations by SH0ES (2024) confirmed the Cepheid photometry, while the Chicago-Carnegie group (Freedman et al., 2024-25) using the tip of the red giant branch and carbon stars finds about 70, in between. Proposed fixes (early dark energy, extra radiation, modified gravity) each fail some other data, and some of the DESI-based work argues the tension is smaller. As of late 2026 there is no consensus resolution.",
        "Dark energy. DESI first reported hints that w ≠ −1 in April 2024. Data Release 2 (March 2025, 14 million galaxies and quasars from three years) found a preference for evolving dark energy at 2.8 to 4.2σ depending on the supernova sample, with w₀ about −0.75 and wₐ about −0.9 in the w₀wₐ parametrisation, i.e. weakening dark energy. This is not a discovery: supernova calibration, combination choices and the degeneracy with neutrino mass are open issues. I could not verify any further DESI cosmology release after DR2 as of this writing.",
        "Early galaxies. JWST has found galaxies at z > 14, such as JADES-GS-z14-0 (z = 14.32, Carniani et al., 2024), about 290 million years after the Big Bang, and brighter and more numerous than many models expected. Explanations range from bursty star formation to top-heavy initial mass functions, not necessarily a break of ΛCDM.",
        "Black holes. The Event Horizon Telescope imaged M87* (April 2019) and Sagittarius A* (May 2022); the ring sizes agree with GR at the 10 to 20% level. LIGO, Virgo and KAGRA have detected hundreds of mergers since GW150914, with GWTC-4.0 (2025) extending the catalogue and GW250114 giving a very loud signal used to test Hawking's area theorem. Theory: Hawking radiation implies information loss unless the Page curve is recovered. Replica wormholes and islands (2019) reproduce it for evaporating black holes in toy models, but how the information actually escapes is open, and no complete quantum gravity theory exists."
      ],
      key: { label: "w₀wₐ dark energy and Hubble tension", formula: "ρDE(a) ∝ a^−3(1+w₀+wₐ) · e^(−3wₐ(1−a)),   σ = |H₀ᴾ − H₀ˢ| / √(σP² + σS²)", note: "w₀ is the equation of state today, wₐ its drift; w = −1, wₐ = 0 is a cosmological constant. The tension σ for 67.4 ± 0.5 and 73.04 ± 1.04 is about 4.9." },
      tryIt: "Press the Planck, SH0ES and DESI-like buttons and compare the readout: the age changes, as does the curve against the dashed Planck line. Notice that raising H₀ alone cannot give you both a sensible age and the CMB fit: the real problem is global.",
      quiz: [
        { q: "What is the size of the Hubble tension between Planck and SH0ES?", options: ["About 0.5σ", "About 1σ", "About 5σ", "None, it is resolved"], answer: 2, why: "67.4 ± 0.5 against 73.04 ± 1.04 gives about 4.9σ. It is still unresolved." },
        { q: "What does w₀ = −1 and wₐ = 0 describe?", options: ["Matter only", "A cosmological constant", "Radiation", "Phantom energy only"], answer: 1, why: "Constant w = −1 is the cosmological constant of ΛCDM." },
        { q: "DESI DR2 (2025) reported a preference for evolving dark energy at roughly:", options: ["Below 1σ", "2.8 to 4.2σ", "Over 10σ", "It ruled out dark energy"], answer: 1, why: "The significance depends on which supernova sample is combined. It is a hint, not a discovery." },
        { q: "The Page curve is a prediction about…", options: ["Galaxy rotation", "Information coming out of an evaporating black hole", "The speed of gravitational waves", "The CMB temperature"], answer: 1, why: "If evaporation is unitary, radiation entropy must rise and then fall." }
      ]
    }
  },
  sources: [
    ["Black Holes (NASA Science)", "https://science.nasa.gov/universe/black-holes/"],
    ["Planck 2018 results. VI. Cosmological parameters (Planck Collaboration)", "https://arxiv.org/abs/1807.06209"],
    ["A comprehensive measurement of the local value of the Hubble constant (Riess et al., SH0ES, 2022)", "https://arxiv.org/abs/2112.04510"],
    ["DESI DR2 Results II: Baryon Acoustic Oscillations and Cosmological Constraints (DESI, 2025)", "https://arxiv.org/abs/2503.14738"],
    ["First M87 Event Horizon Telescope Results. I. The Shadow of the Supermassive Black Hole (EHT, 2019)", "https://iopscience.iop.org/article/10.3847/2041-8213/ab0ec7"],
    ["First Sagittarius A* Event Horizon Telescope Results. I. (EHT, 2022)", "https://iopscience.iop.org/article/10.3847/2041-8213/ac6674"],
    ["Observation of Gravitational Waves from a Binary Black Hole Merger (LIGO and Virgo, 2016)", "https://arxiv.org/abs/1602.03837"]
  ],
  model(host, level) { return cosmos(host, level); }
};
