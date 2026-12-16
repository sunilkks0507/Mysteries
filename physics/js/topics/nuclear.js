import { stage2d, stage3d, C, clamp, text, arrow } from "../kit.js";

// ───────────────────────── shared nuclear data
const NAMES = ["", "Hydrogen", "Helium", "Lithium", "Beryllium", "Boron", "Carbon", "Nitrogen", "Oxygen", "Fluorine", "Neon", "Sodium", "Magnesium", "Aluminium", "Silicon", "Phosphorus", "Sulfur", "Chlorine", "Argon", "Potassium", "Calcium"];
const SYM = ["", "H", "He", "Li", "Be", "B", "C", "N", "O", "F", "Ne", "Na", "Mg", "Al", "Si", "P", "S", "Cl", "Ar", "K", "Ca"];
// neutron numbers of the stable (or effectively stable) isotopes, Z = 1..20
const STABLE = [null, [0, 1], [1, 2], [3, 4], [5], [5, 6], [6, 7], [7, 8], [8, 9, 10], [10], [10, 11, 12], [12], [12, 13, 14], [14], [14, 15, 16], [16], [16, 17, 18, 20], [18, 20], [18, 20, 22], [20, 22], [20, 22, 23, 24, 26]];
const MAGIC = [2, 8, 20, 28, 50, 82, 126, 184];

// Semi-empirical (Bethe-Weizsäcker) total binding energy in MeV, plus an optional shell bonus.
function B(Z, A, shell = 0) {
  const N = A - Z; if (A < 2 || Z < 0 || N < 0) return 0;
  let b = 15.8 * A - 18.3 * Math.pow(A, 2 / 3) - 0.714 * Z * (Z - 1) / Math.cbrt(A) - 23.2 * (N - Z) ** 2 / A;
  const d = 12 / Math.sqrt(A);
  if (Z % 2 === 0 && N % 2 === 0) b += d; else if (Z % 2 && N % 2) b -= d;
  if (shell) { const g = (x, ms) => ms.reduce((s, m) => s + Math.exp(-(((x - m) / 2.2) ** 2)), 0); b += shell * (g(Z, [2, 8, 20, 28, 50, 82, 114]) + g(N, MAGIC)); }
  return b;
}
const Zopt = A => Math.round(A / (1.98 + 0.0155 * Math.pow(A, 2 / 3)));

// ───────────────────────── Level 0: build an atom in 3D
function atom(host) {
  return stage3d(host, api => {
    const { THREE, scene, ui } = api;
    let P = 2, N = 2, E = 2;
    const nuc = new THREE.Group(), els = new THREE.Group(); scene.add(nuc, els);
    const gs = new THREE.SphereGeometry(0.3, 16, 12), ge = new THREE.SphereGeometry(0.16, 12, 10);
    const mp = new THREE.MeshStandardMaterial({ color: C.coral, emissive: "#6a1f10", roughness: 0.4 });
    const mn = new THREE.MeshStandardMaterial({ color: "#aeb8d6", emissive: "#202744", roughness: 0.5 });
    const me = new THREE.MeshBasicMaterial({ color: C.sky });
    const spinners = [];
    const rebuildNuc = () => {
      nuc.clear(); const n = P + N; if (!n) return;
      const R = n === 1 ? 0 : 0.34 * Math.cbrt(n) + 0.15;
      for (let i = 0; i < n; i++) {
        const k = n === 1 ? 0 : (i + 0.5) / n, phi = Math.acos(1 - 2 * k), th = Math.PI * (1 + Math.sqrt(5)) * i;
        const rr = R * Math.cbrt(0.2 + 0.8 * ((i * 0.618) % 1));
        const m = new THREE.Mesh(gs, i % 2 === 0 ? (i / 2 < P ? mp : mn) : (Math.floor(i / 2) < N ? mn : mp));
        m.position.set(rr * Math.sin(phi) * Math.cos(th), rr * Math.cos(phi), rr * Math.sin(phi) * Math.sin(th)); nuc.add(m);
      }
      // fix the counts exactly: recolour so that there are P protons and N neutrons
      nuc.children.forEach((m, i) => { m.material = i < P ? mp : mn; });
      nuc.children.sort(() => 0);
    };
    const rebuildEl = () => {
      els.clear(); spinners.length = 0; let left = E, shell = 0; const caps = [2, 8, 8, 8];
      while (left > 0 && shell < 4) {
        const k = Math.min(left, caps[shell]); left -= k;
        const tg = new THREE.Group(); tg.rotation.set(0.5 + shell * 0.55, shell * 1.1, shell * 0.4); els.add(tg);
        const rad = 2.3 + shell * 0.95;
        const ring = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.012, 6, 90), new THREE.MeshBasicMaterial({ color: C.sky, transparent: true, opacity: 0.35 }));
        ring.rotation.x = Math.PI / 2; tg.add(ring);
        for (let j = 0; j < k; j++) { const sp = new THREE.Group(); const e = new THREE.Mesh(ge, me); e.position.x = rad; sp.add(e); sp.rotation.y = j / k * Math.PI * 2; tg.add(sp); spinners.push({ sp, w: 1.3 / (shell + 1) }); }
        shell++;
      }
    };
    const read = ui.readout();
    const update = () => {
      rebuildNuc(); rebuildEl();
      const A = P + N, q = P - E;
      if (!P) { read.textContent = N ? `${N} neutron${N > 1 ? "s" : ""} and no protons: not an element. Free neutrons fall apart in about 15 minutes.` : "Add a proton to make an atom!"; return; }
      const stable = STABLE[P].includes(N);
      const ion = q === 0 ? "neutral atom" : q > 0 ? `positive ion (charge +${q})` : `negative ion (charge ${q})`;
      read.innerHTML = `<b>${NAMES[P]}-${A}</b> (${SYM[P]}), ${ion}. Nucleus: ${stable ? "<span style='color:#8be08b'>STABLE</span>" : "<span style='color:#ff7a57'>UNSTABLE, it will decay</span>"}`;
    };
    ui.slider("Protons", 0, 20, 1, 2, v => { P = v; update(); return v; });
    ui.slider("Neutrons", 0, 26, 1, 2, v => { N = v; update(); return v; });
    ui.slider("Electrons", 0, 24, 1, 2, v => { E = v; update(); return v; });
    ui.button("Make carbon-12", () => { P = N = 6; E = 6; const s = host.querySelectorAll(".ctrl input"); [6, 6, 6].forEach((v, i) => { s[i].value = v; s[i].dispatchEvent(new Event("input")); }); });
    api.camera.position.set(0, 4, 11);
    return (t, dt) => {
      for (const s of spinners) s.sp.rotation.y += s.w * dt * 2;
      nuc.rotation.y += dt * 0.3;
      api.controls.autoRotate = false;
    };
  }, { cam: [0, 4, 11] });
}

// ───────────────────────── Level 1: half-life decay simulator
function decay(host) {
  return stage2d(host, api => {
    const { ctx, ui } = api;
    const N0 = 300; let T12 = 4, speed = 1, T = 0, alive = [], flash = [], hist = [];
    const reset = () => { alive = Array(N0).fill(true); flash = Array(N0).fill(0); hist = [{ t: 0, n: N0 }]; T = 0; };
    ui.slider("Half-life", 1, 10, 0.5, 4, v => { T12 = v; reset(); return `${v} s`; });
    ui.toggle(["Speed x1", "Speed x3"], i => { speed = i ? 3 : 1; }, 0);
    ui.button("Restart", reset);
    const read = ui.readout(); reset();
    return (t, dt) => {
      const { w, h } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
      const d = dt * speed; T += d;
      const p = 1 - Math.pow(0.5, d / T12); let left = 0;
      for (let i = 0; i < N0; i++) { if (alive[i] && Math.random() < p) { alive[i] = false; flash[i] = 1; } if (alive[i]) left++; flash[i] = Math.max(0, flash[i] - dt * 2.5); }
      hist.push({ t: T, n: left }); if (hist.length > 3000) hist = hist.filter((_, i) => i % 2 === 0);
      // grid
      const cols = 25, rows = N0 / cols, gh = h * 0.42, cs = Math.min((w - 24) / cols, gh / rows), gx = (w - cs * cols) / 2, gy = 10;
      for (let i = 0; i < N0; i++) {
        const x = gx + (i % cols) * cs + cs / 2, y = gy + Math.floor(i / cols) * cs + cs / 2, r = cs * 0.36;
        if (alive[i]) { ctx.fillStyle = C.leaf; ctx.shadowColor = C.leaf; ctx.shadowBlur = 5; } else { ctx.fillStyle = `rgba(255,93,108,${0.12 + flash[i] * 0.8})`; ctx.shadowBlur = flash[i] * 10; ctx.shadowColor = C.red; }
        ctx.beginPath(); ctx.arc(x, y, alive[i] ? r : r * (0.7 + flash[i] * 0.8), 0, 7); ctx.fill();
      }
      ctx.shadowBlur = 0;
      // graph
      const px = 46, py = gy + cs * rows + 22, pw = w - px - 14, ph = h - py - 26;
      const tmax = Math.max(10 * 1.5, 6 * T12); ctx.strokeStyle = C.faint; ctx.lineWidth = 1; ctx.strokeRect(px, py, pw, ph);
      const X = tt => px + tt / tmax * pw, Y = n => py + ph - n / N0 * ph;
      for (let k = 1; k <= 5; k++) { ctx.strokeStyle = C.faint; ctx.beginPath(); ctx.moveTo(X(k * T12), py); ctx.lineTo(X(k * T12), py + ph); ctx.stroke(); if (X(k * T12) < px + pw - 8) text(ctx, `${k}`, X(k * T12), py + ph + 14, { size: 11, color: C.dim, align: "center" }); }
      text(ctx, "half-lives passed", px + pw / 2, py + ph + 25, { size: 11, color: C.dim, align: "center" });
      text(ctx, "300", px - 5, py + 10, { size: 11, color: C.dim, align: "right" }); text(ctx, "0", px - 5, py + ph, { size: 11, color: C.dim, align: "right" }); text(ctx, "left", px - 5, py + ph / 2, { size: 11, color: C.dim, align: "right" });
      ctx.strokeStyle = C.gold; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.5; ctx.beginPath();
      for (let i = 0; i <= 60; i++) { const tt = i / 60 * tmax; i ? ctx.lineTo(X(tt), Y(N0 * Math.pow(0.5, tt / T12))) : ctx.moveTo(X(tt), Y(N0)); } ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = C.leaf; ctx.lineWidth = 2.5; ctx.beginPath(); hist.forEach((q, i) => { if (q.t > tmax) return; i ? ctx.lineTo(X(q.t), Y(q.n)) : ctx.moveTo(X(q.t), Y(q.n)); }); ctx.stroke();
      text(ctx, "green: simulation   gold dashed: N = N₀ · (½)^(t/T½)", px + 6, py + 16, { size: 11, color: C.dim });
      if (T > tmax) { T = 0; hist = [{ t: 0, n: N0 }]; alive = Array(N0).fill(true); }
      read.textContent = `t = ${T.toFixed(1)} s = ${(T / T12).toFixed(2)} half-lives. Left ${left} of ${N0} (${(left / N0 * 100).toFixed(0)}%). Prediction ${(N0 * Math.pow(0.5, T / T12)).toFixed(0)}. Activity ≈ ${(Math.LN2 / T12 * left).toFixed(0)} decays/s.`;
    };
  });
}

// ───────────────────────── Levels 2-3 helpers
function chartOfNuclides(api, st) {
  const { ctx, w, h } = api;
  const ZM = 122, NM = 186;
  const gx = 38, gy = 8, gw = w - gx - 10, gh = h - gy - 36;
  const cs = Math.min(gw / NM, gh / ZM);
  const ox = gx, oy = gy + gh;
  const key = `${w}|${h}|${st.S}`;
  if (st.key !== key) {
    st.key = key; st.cells = new Map();
    const cv = document.createElement("canvas"); cv.width = Math.ceil(NM * cs); cv.height = Math.ceil(ZM * cs); const c = cv.getContext("2d");
    for (let Z = 1; Z < ZM; Z++) for (let N = 0; N < NM; N++) {
      const A = Z + N; if (A < 3) continue; const S = st.S;
      const b = B(Z, A, S), sn = b - B(Z, A - 1, S), sp = b - B(Z - 1, A - 1, S); if (sn < 0.5 || sp < 0.5) continue;
      const d = Z - Zopt(A), qa = A > 100 ? B(Z - 2, A - 4, S) + 28.3 - b : -9;
      let col;
      const stab = Math.abs(d) <= 0.6 && qa < 4;
      if (stab) col = C.leaf; else if (qa > 4.2 && Math.abs(d) < 5) { const g = clamp((qa - 4.2) / 6, 0, 1); col = `rgba(255,${Math.round(207 - 60 * g)},${Math.round(90 - 20 * g)},${0.95 - 0.45 * g})`; if (qa < 6) col = C.gold; } else col = d < 0 ? "rgba(111,211,255,.65)" : "rgba(255,122,87,.65)";
      c.fillStyle = col; c.fillRect(N * cs, (ZM - Z) * cs - cs, Math.max(cs, 1), Math.max(cs, 1));
      st.cells.set(Z * 1000 + N, { d, qa, sn, sp });
    }
    st.img = cv;
  }
  ctx.drawImage(st.img, ox, oy - ZM * cs + cs * 0, st.img.width, st.img.height);
  // magic lines
  ctx.strokeStyle = "rgba(243,236,224,.2)"; ctx.lineWidth = 1;
  for (const m of [2, 8, 20, 28, 50, 82, 126, 184]) { if (m < NM) { ctx.beginPath(); ctx.moveTo(ox + m * cs, oy - ZM * cs); ctx.lineTo(ox + m * cs, oy); ctx.stroke(); } }
  for (const m of [2, 8, 20, 28, 50, 82, 114]) { ctx.beginPath(); ctx.moveTo(ox, oy - m * cs); ctx.lineTo(ox + NM * cs, oy - m * cs); ctx.stroke(); }
  // axes
  text(ctx, "Z (protons)", 4, gy + 10, { size: 11, color: C.dim }); text(ctx, "N (neutrons) →", ox + NM * cs / 2, h - 6, { size: 11, color: C.dim, align: "center" });
  for (const n of [50, 82, 126, 184]) text(ctx, `${n}`, ox + n * cs, oy + 13, { size: 11, color: C.dim, align: "center" });
  for (const z of [28, 50, 82, 114]) text(ctx, `${z}`, ox - 4, oy - z * cs + 4, { size: 11, color: C.dim, align: "right" });
  // island ring
  const ix = ox + 184.5 * cs, iy = oy - 114.5 * cs;
  ctx.strokeStyle = C.pink; ctx.lineWidth = 2; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.arc(ix, iy, Math.max(7, cs * 6), 0, 7); ctx.stroke(); ctx.setLineDash([]);
  text(ctx, "island?", ix - 12, iy - Math.max(7, cs * 6) - 5, { size: 11, color: C.pink, align: "right" });
  // known superheavy edge (Og: Z 118, N 176)
  ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(ox + 176.5 * cs, oy - 118.5 * cs, Math.max(2, cs * 0.8), 0, 7); ctx.fill();
  text(ctx, "Og-294 (Z 118)", ox + 176.5 * cs - 6, oy - 118.5 * cs + 3, { size: 11, color: C.ink, align: "right" });
  // legend
  const lg = [[C.leaf, "stable valley"], ["rgba(111,211,255,.8)", "β⁻ side (too many n)"], ["rgba(255,122,87,.8)", "β⁺/capture side"], [C.gold, "α decayers (heavy)"]];
  lg.forEach(([c, s], i) => { const lx = ox + 12, ly = gy + 34 + i * 15; ctx.fillStyle = c; ctx.fillRect(lx, ly - 8, 9, 9); text(ctx, s, lx + 14, ly, { size: 11, color: C.dim }); });
  // pick
  const m = api.mouse;
  if (m.x > 0) {
    const N = Math.floor((m.x - ox) / cs), Z = Math.floor((oy - m.y) / cs) + 1;
    const c = st.cells.get(Z * 1000 + N);
    if (Z > 0 && N >= 0 && Z < ZM && N < NM) {
      ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.strokeRect(ox + N * cs - 1, oy - Z * cs - 1, cs + 2, cs + 2);
      return `Z = ${Z}, N = ${N}, A = ${Z + N}: ` + (c ? `${Math.abs(c.d) <= 0.6 && c.qa < 4 ? "near the stable valley" : c.qa > 4.2 ? "α emitter likely" : c.d < 0 ? "β⁻ decay likely" : "β⁺ or capture likely"}, Qα ≈ ${c.qa > -9 ? c.qa.toFixed(1) : "n/a"} MeV (model).` : "unbound in this model (neutron or proton drips off).");
    }
  }
  return "Click or hover over the chart to read a nuclide. Pink ring: where shell closures at Z ≈ 114, N = 184 may give long lives.";
}

// Binding energy curve + fission / fusion
function bindingCurve(host, level) {
  return stage2d(host, api => {
    const { ctx, ui } = api;
    let A0 = 236, mode = 0, dtLine = 0;
    const read = ui.readout();
    ui.toggle(["Fission (split)", "Fusion (merge)"], i => { mode = i; }, 0);
    ui.slider("Nucleus mass number A", 4, 250, 1, 236, v => { A0 = v; return `A = ${v}`; });
    ui.button("Uranium-236", () => { const s = host.querySelectorAll(".ctrl input")[0]; s.value = 236; s.dispatchEvent(new Event("input")); });
    ui.button("Iron-56", () => { const s = host.querySelectorAll(".ctrl input")[0]; s.value = 56; s.dispatchEvent(new Event("input")); });
    const meas = [[2, 1.11, "H-2"], [4, 7.07, "He-4"], [12, 7.68, "C-12"], [16, 7.98, "O-16"], [56, 8.79, "Fe-56"], [120, 8.51, "Sn-120"], [208, 7.87, "Pb-208"], [238, 7.57, "U-238"]];
    return (t, dt) => {
      const { w, h } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h); dtLine += dt;
      const px = 44, py = 18, pw = w - px - 16, ph = h - py - 56, X = a => px + a / 250 * pw, Y = e => py + ph - e / 10 * ph;
      ctx.strokeStyle = C.faint; ctx.lineWidth = 1; ctx.strokeRect(px, py, pw, ph);
      for (const e of [2, 4, 6, 8]) { ctx.beginPath(); ctx.moveTo(px, Y(e)); ctx.lineTo(px + pw, Y(e)); ctx.stroke(); text(ctx, `${e}`, px - 6, Y(e) + 4, { size: 11, color: C.dim, align: "right" }); }
      for (const a of [50, 100, 150, 200, 250]) text(ctx, `${a}`, X(a), py + ph + 14, { size: 11, color: C.dim, align: "center" });
      text(ctx, "mass number A (protons + neutrons)", px + pw / 2, py + ph + 29, { size: 11, color: C.dim, align: "center" });
      text(ctx, "binding energy per nucleon B/A (MeV)", px, py - 5, { size: 11, color: C.dim });
      const BA = a => { const z = Zopt(a); return B(z, a) / a; };
      ctx.strokeStyle = C.leaf; ctx.lineWidth = 2.5; ctx.beginPath(); for (let a = 12; a <= 250; a++) { const y = Y(clamp(BA(a), 0, 10)); a === 12 ? ctx.moveTo(X(a), y) : ctx.lineTo(X(a), y); } ctx.stroke();
      if (level >= 2) for (const [a, e, n] of meas) { ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(X(a), Y(e), 3.5, 0, 7); ctx.fill(); if (w > 480 || a === 56 || a === 4) text(ctx, n, X(a) + 5, Y(e) + (a < 10 ? 16 : 16), { size: 11, color: C.gold }); }
      text(ctx, "most tightly bound: iron / nickel", X(56) + 8, Y(9.6), { size: 11, color: C.mint });
      text(ctx, "FUSION releases energy", X(10), Y(3.2) + 4, { size: 11, color: C.sky }); text(ctx, "FISSION releases energy", X(205) - 4, Y(5.8), { size: 11, color: C.coral, align: "center" });
      // process
      const Z0 = Zopt(A0); let Q, Af, Zf, label;
      if (mode === 0) { Af = Math.max(2, Math.round(A0 / 2)); Zf = Zopt(Af); Q = 2 * B(Zf, Af) - B(Z0, A0); label = `split A=${A0} into two A≈${Af}`; }
      else { Af = A0 * 2; Zf = Zopt(Af); Q = B(Zf, Af) - 2 * B(Z0, A0); label = `merge two A=${A0} into A=${Af}`; }
      const a1 = A0, a2 = Af, y1 = Y(clamp(BA(a1), 0, 10)), y2 = Y(clamp(BA(Math.min(a2, 250)), 0, 10));
      if (a2 <= 250) { ctx.fillStyle = mode ? C.sky : C.coral; ctx.beginPath(); ctx.arc(X(a2), y2, 5, 0, 7); ctx.fill(); }
      ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(X(a1), y1, 6, 0, 7); ctx.fill();
      if (a2 <= 250) arrow(ctx, X(a1) + (a2 > a1 ? 7 : -7), y1 - 14, X(a2) + (a2 > a1 ? -7 : 7), y2 - 14, mode ? C.sky : C.coral, 3);
      text(ctx, `A=${a1}`, X(a1) - 14, y1 - 22, { size: 12, color: C.ink, align: "center", weight: 700 });
      const good = Q > 0;
      read.innerHTML = level >= 2 ? `${label}: Q = ΣB(products) − B(start) = <b style="color:${good ? "#8be08b" : "#ff7a57"}">${Q.toFixed(0)} MeV</b> ${good ? "released" : "needed (costs energy)"}. Per nucleon: ${(Q / A0).toFixed(2)} MeV. (Model, ±10%; real D+T gives 17.6 MeV.)` : "";
    };
  });
}

// ───────────────────────── Level 3: chart of nuclides + thorium nuclear clock
function frontier(host) {
  return stage2d(host, api => {
    const { ctx, ui } = api;
    let view = 0, st = { S: 1.5, key: "" }, sig = 0.3, det = 0;
    const read = ui.readout();
    ui.toggle(["Chart of nuclides", "Thorium-229 clock"], i => { view = i; }, 0);
    ui.slider("Shell strength", 0, 3, 0.25, 1.5, v => { st.S = v; return v ? v.toFixed(2) : "off"; });
    ui.slider("Laser detuning", -2, 2, 0.05, 0.4, v => { det = v; return `${v > 0 ? "+" : ""}${v.toFixed(2)} GHz`; });
    ui.slider("Line width", 0.1, 1, 0.05, 0.3, v => { sig = v; return `${v.toFixed(2)} GHz`; });
    const ctrl = host.querySelectorAll(".ctrl label.sl");
    return (t, dt) => {
      const { w, h } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
      ctrl[0].style.display = view ? "none" : ""; ctrl[1].style.display = view ? "" : "none"; ctrl[2].style.display = view ? "" : "none";
      if (!view) { read.textContent = chartOfNuclides(api, st); return; }
      // clock view
      const half = w > 560;
      const lx = 20, ly = 24, lw = half ? w * 0.38 : w - 40, lh = half ? h - 60 : h * 0.42;
      const eY = e => ly + lh - 8 - e / 10 * (lh - 40);
      ctx.strokeStyle = C.faint; ctx.strokeRect(lx, ly - 8, lw, lh + 4);
      const p = 1 / (1 + (2 * det / sig) ** 2);
      ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(lx + lw * 0.2, eY(0)); ctx.lineTo(lx + lw * 0.8, eY(0)); ctx.stroke();
      ctx.strokeStyle = C.leaf; ctx.beginPath(); ctx.moveTo(lx + lw * 0.2, eY(8.36)); ctx.lineTo(lx + lw * 0.8, eY(8.36)); ctx.stroke();
      text(ctx, "ground state, Th-229", lx + lw * 0.5, eY(0) - 6, { size: 11, color: C.ink, align: "center" });
      text(ctx, "isomer Th-229m: 8.36 eV above", lx + lw * 0.5, eY(8.36) - 6, { size: 11, color: C.leaf, align: "center" });
      const ax = lx + lw * 0.5; ctx.globalAlpha = 0.3 + 0.7 * p; arrow(ctx, ax, eY(0) - 14, ax, eY(8.36) + 4, C.violet, 3); ctx.globalAlpha = 1;
      text(ctx, "laser photon 148.4 nm", ax + 8, (eY(0) + eY(8.36)) / 2, { size: 11, color: C.violet });
      text(ctx, `excited: ${(p * 100).toFixed(0)}%`, ax + 8, (eY(0) + eY(8.36)) / 2 + 15, { size: 11, color: C.gold });
      // scan
      const sx = half ? lx + lw + 24 : lx, sy = half ? ly + 6 : ly + lh + 36, sw = half ? w - sx - 16 : lw, sh = half ? h * 0.55 : h - sy - 30;
      ctx.strokeStyle = C.faint; ctx.strokeRect(sx, sy, sw, sh);
      const X = d => sx + (d + 2) / 4 * sw, Y = v => sy + sh - 6 - v * (sh - 18);
      ctx.strokeStyle = C.gold; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i <= 120; i++) { const d = -2 + i / 30; const v = 1 / (1 + (2 * d / sig) ** 2); i ? ctx.lineTo(X(d), Y(v)) : ctx.moveTo(X(d), Y(v)); } ctx.stroke();
      ctx.fillStyle = C.violet; ctx.beginPath(); ctx.arc(X(det), Y(p), 5, 0, 7); ctx.fill();
      text(ctx, "fluorescence vs laser frequency", sx + 6, sy + 14, { size: 11, color: C.gold }); text(ctx, "−2", sx, sy + sh + 13, { size: 11, color: C.dim }); text(ctx, "+2 GHz", sx + sw, sy + sh + 13, { size: 11, color: C.dim, align: "right" });
      text(ctx, "centre: 2 020 407 384 335 kHz (JILA, 2024)", sx + sw / 2, sy + sh + 28, { size: 11, color: C.dim, align: "center" });
      read.textContent = `Transition 8.36 eV = 2.02 PHz, 148.4 nm (vacuum UV). A laser that sits on the line pumps the nucleus up. Narrow line width = a better clock; today's crystal lines are about ${(sig * 1000).toFixed(0)} MHz wide.`;
    };
  });
}

export default {
  id: "nuclear", n: 12, color: "#8be08b",
  title: "Atoms & nuclear physics",
  short: "Nuclear",
  hook: "Inside every atom is a speck a hundred thousand times smaller than the atom, and it holds the power of the Sun.",
  edge: ["antimatter"],
  levels: {
    explorer: {
      big: "Every atom has a tiny, heavy middle called the nucleus, made of protons and neutrons, with light electrons zooming around it. The number of protons decides which element it is.",
      analogy: "Picture a football stadium. The nucleus is a pea in the centre circle, and the electrons are tiny specks buzzing around the top rows. Almost everything in between is empty space.",
      story: [
        "Everything around you is built from atoms. An atom has a nucleus in the middle, made of protons (positive) and neutrons (no charge). Around it whiz electrons (negative). The number of protons is the atom's ID card: one proton is hydrogen, two is helium, six is carbon, and so on. Change the protons and you change the element.",
        "Protons all push each other away, because the same charges repel. So what keeps a nucleus together? A much stronger, very short-range glue called the strong force. Neutrons act like extra glue without adding any push. Light atoms are happy with about as many neutrons as protons. Too many or too few, and the nucleus is unstable.",
        "An unstable nucleus will change by itself, sooner or later. This is radioactivity: it spits out a particle or a flash of energy and turns into something calmer. Nobody can say when one particular nucleus will go. But for a big crowd, we know how long it takes for half of them to be gone. That time is called the half-life.",
        "Wow fact: the Sun shines because its nuclei join together. Every second, the Sun turns about 600 million tonnes of hydrogen into helium, and a tiny bit of the mass becomes light and heat. And the bananas in your kitchen are very slightly radioactive, thanks to a rare kind of potassium."
      ],
      key: { label: "What makes an element", formula: "number of protons → which element   |   too few or too many neutrons → unstable", note: "Protons name the element. Neutrons change the weight (the isotope). A neutral atom has as many electrons as protons." },
      tryIt: "Drag the proton slider to 6 and neutrons to 6 to make carbon-12. Now add neutrons one by one and watch the stable/unstable readout change. Add or remove electrons to make an ion, an atom with an electric charge.",
      quiz: [
        { q: "What decides which element an atom is?", options: ["Its number of electrons only", "Its number of protons", "Its number of neutrons", "Its colour"], answer: 1, why: "The proton count is the atom's identity. Changing it changes the element." },
        { q: "Why does a nucleus need the strong force?", options: ["To stop electrons escaping", "To hold the pushing-apart protons together", "To make atoms glow", "To make neutrons positive"], answer: 1, why: "Protons repel each other. The strong force is stronger than that push, but only over very short distances." },
        { q: "What is a half-life?", options: ["Half of an atom", "The time for half of a big crowd of nuclei to decay", "Half the life of the Sun", "The time to build a nucleus"], answer: 1, why: "It is a crowd rule: we cannot predict one nucleus, but half of many are gone after one half-life." },
        { q: "You add an electron to a neutral atom. What do you get?", options: ["A new element", "A negative ion", "A radioactive atom", "A positive ion"], answer: 1, why: "An extra negative electron makes the whole atom negatively charged." }
      ]
    },
    builder: {
      big: "Radioactive decay is random for one nucleus but exact for many: the number left halves every half-life, N = N₀ · (½)^(t/T½). Stability comes from balancing protons and neutrons.",
      analogy: "Shake a bag of 1,000 coins and remove every coin that lands heads. About half go each round, then half of the rest, and so on. Each nucleus 'flips a coin' all the time, only with a much smaller chance per second.",
      story: [
        "A nucleus is described by Z (protons), N (neutrons) and the mass number A = Z + N. Isotopes are the same element (same Z) with different N. Carbon-12 has Z = 6 and N = 6. Carbon-14 has N = 8 and is unstable. Heavy stable nuclei need more neutrons than protons, to dilute the repulsion between protons.",
        "Each unstable nucleus has the same small chance per second of decaying, called the decay constant λ. This gives exponential decay: N = N₀ · e^(−λt). The half-life is T½ = ln 2 / λ ≈ 0.693 / λ. After one half-life, 50% remain. After two, 25%. After ten, about 0.1%. Activity (decays per second, in becquerels) is A = λ · N.",
        "Worked example: carbon-14 has T½ = 5,730 years. A wooden tool has only 25% of the carbon-14 that living wood has. That is two half-lives, so it is about 2 × 5,730 ≈ 11,500 years old. This is radiocarbon dating. Another example: iodine-131 (T½ = 8 days) falls to about 1/8 after 24 days, since 24 / 8 = 3 half-lives and (½)³ = 1/8.",
        "Three common decays: alpha (the nucleus ejects a helium-4 nucleus, Z drops by 2), beta-minus (a neutron turns into a proton plus an electron and a neutrino, Z rises by 1), and gamma (an excited nucleus sheds a high-energy photon, Z and N unchanged). In the simulator, the dashed gold curve is the exact law, and the green curve is the random reality. With only 300 nuclei, the wobble around the curve is real."
      ],
      key: { label: "Exponential decay and half-life", formula: "N = N₀ · (½)^(t / T½),   T½ = ln 2 / λ", note: "N₀ is the starting number of nuclei, t the time, T½ the half-life, λ the chance per second that one nucleus decays." },
      tryIt: "Set the half-life to 4 s and restart. Read the count at t = 4 s (about 150), then at 8 s (about 75). Does the green curve wobble around the gold one? Try a longer half-life and check that the activity readout drops as nuclei run out.",
      quiz: [
        { q: "A sample has T½ = 10 min and starts with 800 nuclei. How many are left after 30 min?", options: ["400", "200", "100", "0"], answer: 2, why: "30 min is 3 half-lives: 800 → 400 → 200 → 100." },
        { q: "Carbon-14 (T½ = 5,730 y) in a bone is at 12.5% of the living level. Age?", options: ["About 5,700 y", "About 11,500 y", "About 17,200 y", "About 28,700 y"], answer: 2, why: "12.5% is (½)³, so 3 half-lives ≈ 17,200 years." },
        { q: "In alpha decay, what happens to Z?", options: ["Rises by 1", "Drops by 2", "Stays the same", "Drops by 4"], answer: 1, why: "An alpha particle is helium-4: 2 protons and 2 neutrons leave, so Z drops by 2 and A by 4." },
        { q: "Why does the simulated count not follow the gold curve perfectly?", options: ["The formula is wrong", "Each decay is random and the sample is small", "Nuclei get tired", "The half-life changes"], answer: 1, why: "Random events fluctuate, roughly by √N. The law describes the average." }
      ]
    },
    scholar: {
      big: "The nucleus is a self-bound quantum liquid drop with shell structure. Its binding energy per nucleon peaks near iron-56, which is why fusing light nuclei and splitting heavy ones both release energy.",
      analogy: "A water droplet: surface tension pulls it round, but electric repulsion tries to tear it apart. Add quantum shells, like electron shells in atoms, and some droplets are unusually stable.",
      story: [
        "The semi-empirical mass formula (Bethe-Weizsäcker, 1935) models binding energy as B(Z,A) = a_V·A − a_S·A^(2/3) − a_C·Z(Z−1)/A^(1/3) − a_A·(A−2Z)²/A + δ(A,Z). Volume term: each nucleon binds to a few neighbours (a_V ≈ 15.8 MeV). Surface term: nucleons on the surface have fewer neighbours (a_S ≈ 18.3). Coulomb term: proton repulsion (a_C ≈ 0.714). Asymmetry term: the Pauli principle favours N ≈ Z (a_A ≈ 23.2). Pairing δ = ±12/√A MeV for even-even or odd-odd nuclei.",
        "Dividing by A gives the curve in the model: it rises steeply from the lightest nuclei (surface term dominates), peaks near A ≈ 56-62 at about 8.8 MeV per nucleon (measured 8.79 for Fe-56, 8.79 for Ni-62), and falls slowly to about 7.6 for uranium (Coulomb term). The energy released by a reaction is the Q-value: Q = [Σ m(reactants) − Σ m(products)]c² = Σ B(products) − Σ B(reactants). Splitting U-236 into two A ≈ 118 nuclei gives roughly 0.9 MeV × 236 ≈ 200 MeV, as in real fission. D + T → He-4 + n gives Q = 17.6 MeV, from only 5 nucleons.",
        "Decay rates come from quantum tunnelling. Gamow (1928) treated alpha decay as a particle tunnelling through the Coulomb barrier, giving the Geiger-Nuttall law, log₁₀ T½ ≈ a/√Q_α + b. Tiny differences in Q_α change half-lives by many orders of magnitude, from nanoseconds to billions of years. Beta decay is a weak-interaction process; the electron's energy spectrum is continuous because a neutrino shares the energy. Decay counts N(t) obey dN/dt = −λN, with Poisson fluctuations σ ≈ √N.",
        "The liquid drop misses the magic numbers 2, 8, 20, 28, 50, 82, 126, where closed shells give extra binding. The nuclear shell model fixes this with a mean-field potential plus a strong spin-orbit term (Mayer and Jensen, Nobel Prize 1963). Fission barriers also depend on shell effects. The formula is also poor below A ≈ 20, so dots on the plot show measured values. Real nuclei are many-body quantum systems; the formula is a fit with five parameters."
      ],
      key: { label: "Binding energy and Q-value", formula: "B(Z,A) = a_V A − a_S A^(2/3) − a_C Z(Z−1)/A^(1/3) − a_A (A−2Z)²/A + δ;   Q = Σ B(out) − Σ B(in)", note: "B is total binding energy in MeV. Q > 0 means a reaction releases energy. The curve B/A peaks near iron, so Q > 0 for fusion below it and fission above it." },
      tryIt: "Click 'Uranium-236' in fission mode and read Q (about 200 MeV). Then 'Iron-56' in fission mode: Q turns negative, so splitting iron costs energy. Switch to fusion with A = 4 to see why helium formation pays off.",
      quiz: [
        { q: "Which term of the mass formula makes very heavy nuclei less bound per nucleon?", options: ["Volume term", "Coulomb repulsion between protons", "Pairing term", "Surface term"], answer: 1, why: "The Coulomb term grows like Z²/A^(1/3), pulling B/A down for heavy nuclei." },
        { q: "Fusing two nuclei releases energy when…", options: ["The product has a lower B/A", "The product has a higher B/A", "The product is heavier than iron", "The reactants are stable"], answer: 1, why: "Q = ΣB(products) − ΣB(reactants) is positive when the products are more tightly bound." },
        { q: "What does the Geiger-Nuttall law say?", options: ["Beta decay is continuous", "Higher Q_α means a much shorter half-life", "Half-lives are all equal", "Gamma rays are charged"], answer: 1, why: "Tunnelling through the barrier is exponentially more likely at higher Q_α." },
        { q: "What does the liquid drop model fail to explain?", options: ["Why nuclei are roughly round", "The magic numbers 2, 8, 20, 28, 50, 82, 126", "Why B/A peaks at iron", "Why fission releases energy"], answer: 1, why: "Closed shells are a quantum effect that needs the shell model." }
      ]
    },
    frontier: {
      big: "Nuclear physics is entering a precision era: the first optical nuclear clock, near-breakeven fusion, a push for new superheavy elements, and a puzzling tension over how neutron-rich nuclei are built.",
      analogy: "For decades the nucleus was a place you hit with a big hammer. Now it is a place where you tap with a laser so gently that the nucleus rings like a bell, and the ringing could keep time better than any atom.",
      story: [
        "Nuclear clock. Thorium-229 has the lowest-lying excited nuclear state known (an isomer), about 8.36 eV above the ground state, which is within reach of vacuum-ultraviolet lasers (148 nm). In 2024, groups at Vienna (Tiedau et al., Phys. Rev. Lett.) and JILA/TU Wien (Zhang et al., Nature) excited it with lasers in thorium-doped crystals; JILA used a frequency comb and measured the transition at 2 020 407 384 335(2) kHz and its ratio to the strontium-87 atomic clock. Because the nucleus is shielded by electrons and sensitive to the strong force, it could test whether the fine-structure constant drifts. In October 2026 Vienna and Beijing teams reported working nuclear-clock operation in Nature (see sources). Open points: the exact sensitivity enhancement to variations of constants, and crystal-induced broadening.",
        "Fusion. On 5 December 2022 the National Ignition Facility (NIF, Lawrence Livermore) released 3.15 MJ from 2.05 MJ of laser light, a target gain of about 1.5, the first above unity (Phys. Rev. Lett. 132, 065102, 2024). Later shots raised yields, reported above 5 MJ and into 2025 up to about 8.6 MJ, though laser wall-plug efficiency still leaves it far from a power plant. For magnetic fusion, the WEST tokamak (CEA, France) held a plasma for 1,337 s (22 minutes) in February 2025, and the Wendelstein 7-X stellarator reported a record long-pulse triple product in 2025. Duration records and fusion gain have not yet been achieved together.",
        "Superheavy elements. Oganesson (Z = 118) is the heaviest named element. The theoretical island of stability around Z ≈ 114-120 and N ≈ 184 (the level-3 chart) may offer half-lives of minutes to years, but N = 184 cannot be reached with current beams. In 2024, Berkeley Lab made livermorium-290 using a titanium-50 beam, the route being tried for element 120. In 2025, GSI reported seaborgium-257, which helped pin down shell effects. No element 120 has been confirmed as of this writing.",
        "Neutron skin. PREX-II (Jefferson Lab, 2021) measured parity-violating electron scattering from lead-208 and found a neutron skin of 0.28 ± 0.07 fm. CREX (2022) found a thin skin on calcium-48, and ab initio theory has trouble matching both. This matters for neutron-star radii, since the same equation of state controls both. Established: the measurements. Contested: how to reconcile them."
      ],
      key: { label: "Nuclear clock and Q-value of fusion", formula: "f = (E_m − E_g)/h ≈ 2.02 × 10¹⁵ Hz;   Q_gain = E_fusion / E_laser", note: "E_m − E_g ≈ 8.36 eV is the Th-229 isomer energy and h Planck's constant. NIF's first target gain was 3.15 / 2.05 ≈ 1.5." },
      tryIt: "On the chart of nuclides, raise 'Shell strength' and watch the pink ring region at Z ≈ 114, N = 184 turn gold: closed shells lower Q_α. Then switch to the thorium clock and scan the laser through the line: a narrow line is a precise clock.",
      quiz: [
        { q: "Why is Th-229 special for clocks?", options: ["It is the heaviest element", "It has a nuclear excited state at only about 8.36 eV", "It does not decay", "It emits gamma rays at 1 MeV"], answer: 1, why: "A lowest-lying isomer in reach of a laser makes nuclear spectroscopy possible." },
        { q: "What was NIF's 2022 result?", options: ["Fusion output of 3.15 MJ from 2.05 MJ of laser energy", "A 22-minute plasma", "Element 120", "A neutron skin measurement"], answer: 0, why: "A target gain above 1, but not counting the energy needed to run the lasers." },
        { q: "Why is the island of stability near N = 184 hard to reach?", options: ["No beams exist with enough neutrons to reach it", "It violates energy conservation", "Atoms there are too light", "It was already found"], answer: 0, why: "Known fusion reactions produce nuclei several neutrons short of N = 184." },
        { q: "What is the neutron skin?", options: ["The outer electron shell", "How far neutrons extend beyond protons in a heavy nucleus", "A type of decay", "The nuclear surface temperature"], answer: 1, why: "It links nuclear structure to neutron-star matter, and PREX and CREX seem to disagree." }
      ]
    }
  },
  sources: [
    ["Build an Atom (PhET, University of Colorado Boulder)", "https://phet.colorado.edu/en/simulations/build-an-atom"],
    ["University Physics Vol. 3, Ch. 10: Nuclear Physics (OpenStax)", "https://openstax.org/books/university-physics-volume-3/pages/10-introduction"],
    ["Live Chart of Nuclides (IAEA Nuclear Data Section)", "https://nds.iaea.org/relnsd/vcharthtml/VChartHTML.html"],
    ["Frequency ratio of the 229mTh nuclear isomeric transition and the 87Sr atomic clock (Zhang et al., JILA, 2024)", "https://arxiv.org/abs/2406.18719"],
    ["Researchers in Vienna and Beijing report nuclear clock milestone (American Nuclear Society, 2026)", "https://www.ans.org/news/article-8477/researchers-in-vienna-and-beijing-report-nuclear-clock-milestone/"],
    ["Achievement of target gain larger than unity in an inertial fusion experiment (NIF, Phys. Rev. Lett. 2024)", "https://journals.aps.org/prl/abstract/10.1103/PhysRevLett.132.065102"],
    ["WEST beats the world record for plasma duration (CEA, 2025)", "https://cea.fr/english/Pages/News/nuclear-fusion-west-beats-the-world-record-for-plasma-duration.aspx"],
    ["Accurate determination of the neutron skin thickness of 208Pb (PREX collaboration, 2021)", "https://arxiv.org/abs/2102.10767"]
  ],
  model(host, level) { return level === 0 ? atom(host) : level === 1 ? decay(host) : level === 2 ? bindingCurve(host, level) : frontier(host); }
};
