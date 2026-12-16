// Topic 11: Quantum mechanics.
// Model: double slit (explorer), particle in a box + photons (builder), wave-packet tunnelling solved with
// Crank-Nicolson (scholar), macroscopic quantum tunnelling in a Josephson "washboard" potential (frontier).
import { stage2d, C, rnd, clamp, text } from "../kit.js";

// ---------- helpers ----------
function wlColor(nm) {
  let r = 0, g = 0, b = 0;
  if (nm < 380 || nm > 780) return "#c9a7ff";
  if (nm < 440) { r = (440 - nm) / 60; b = 1; } else if (nm < 490) { g = (nm - 440) / 50; b = 1; }
  else if (nm < 510) { g = 1; b = (510 - nm) / 20; } else if (nm < 580) { r = (nm - 510) / 70; g = 1; }
  else if (nm < 645) { r = 1; g = (645 - nm) / 65; } else r = 1;
  return `rgb(${Math.round(r * 255)},${Math.round(g * 255)},${Math.round(b * 255)})`;
}

// Crank-Nicolson solver for i dψ/dt = -D ψ'' + V ψ, V complex (Vi < 0 absorbs), ψ = 0 at both ends.
function makeCN(N, dx, dt, D, Vr, Gam) {
  const r = D * dt / (2 * dx * dx);
  const re = new Float64Array(N), im = new Float64Array(N);
  const invR = new Float64Array(N), invI = new Float64Array(N), cpR = new Float64Array(N), cpI = new Float64Array(N);
  const bR = new Float64Array(N), bI = new Float64Array(N);
  // a = -i r (off diagonal of LHS), b_j = 1 + dt*G/2 + i(2r + dt*V/2)
  for (let j = 0; j < N; j++) {
    bR[j] = 1 + dt * Gam[j] / 2; bI[j] = 2 * r + dt * Vr[j] / 2;
    // denominator = b - a*cp_{j-1}; a = (0,-r)
    let dR = bR[j], dI = bI[j];
    if (j > 0) { const pr = cpR[j - 1], pi = cpI[j - 1]; dR -= (0 * pr - (-r) * pi); dI -= (0 * pi + (-r) * pr); }
    const m = dR * dR + dI * dI; invR[j] = dR / m; invI[j] = -dI / m;
    cpR[j] = 0 * invR[j] - (-r) * invI[j]; cpI[j] = 0 * invI[j] + (-r) * invR[j];
  }
  const dpR = new Float64Array(N), dpI = new Float64Array(N);
  function step() {
    for (let j = 0; j < N; j++) {
      // rhs = (1 - dt*G/2 - i(2r + dt V/2)) psi_j + i r (psi_{j-1} + psi_{j+1})
      const pr = re[j], pi = im[j];
      const cR = 1 - dt * Gam[j] / 2, cI = -(2 * r + dt * Vr[j] / 2);
      let sR = cR * pr - cI * pi, sI = cR * pi + cI * pr;
      const nr = (j > 0 ? re[j - 1] : 0) + (j < N - 1 ? re[j + 1] : 0), ni = (j > 0 ? im[j - 1] : 0) + (j < N - 1 ? im[j + 1] : 0);
      sR += -r * ni; sI += r * nr; // i*r*(nr + i ni)
      let tR = sR, tI = sI;
      if (j > 0) { // t = rhs - a*dp_{j-1}, a = (0,-r)
        tR -= r * dpI[j - 1]; tI -= -r * dpR[j - 1];
      }
      dpR[j] = tR * invR[j] - tI * invI[j]; dpI[j] = tR * invI[j] + tI * invR[j];
    }
    re[N - 1] = dpR[N - 1]; im[N - 1] = dpI[N - 1];
    for (let j = N - 2; j >= 0; j--) {
      re[j] = dpR[j] - (cpR[j] * re[j + 1] - cpI[j] * im[j + 1]);
      im[j] = dpI[j] - (cpR[j] * im[j + 1] + cpI[j] * re[j + 1]);
    }
  }
  return { re, im, step };
}

// ---------- Level 0: double slit ----------
function doubleSlit(host) {
  return stage2d(host, api => {
    const { ctx, ui } = api;
    let d = 0.25, which = false, rate = 40;
    const lam = 500e-9, L = 1, a = 0.04e-3, Y = 10; // screen spans +-10 mm
    ui.slider("Slit gap", 0.1, 0.6, 0.01, 0.25, v => { d = v; reset(); return v.toFixed(2) + " mm"; });
    ui.slider("Particles/s", 5, 300, 5, 40, v => { rate = v; return v + ""; });
    ui.toggle(["Don't look", "Watch the slits"], i => { which = i === 1; reset(); });
    ui.button("Clear", () => reset());
    const read = ui.readout();
    const BINS = 80, hist = new Float32Array(BINS); let dots = [], flying = [], total = 0, acc = 0;
    function reset() { hist.fill(0); dots = []; flying = []; total = 0; }
    const sinc = x => Math.abs(x) < 1e-6 ? 1 : Math.sin(x) / x;
    function pdf(ymm) {
      const y = ymm * 1e-3, e = sinc(Math.PI * a * y / (lam * L)), env = e * e;
      return which ? env : env * Math.cos(Math.PI * d * 1e-3 * y / (lam * L)) ** 2;
    }
    function sample() { for (let k = 0; k < 200; k++) { const y = rnd(-Y, Y); if (Math.random() < pdf(y)) return y; } return 0; }
    return (t, dt) => {
      const { w, h } = api;
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
      const sx = w * 0.1, bx = w * 0.38, scx = w * 0.72, cy = h * 0.5, pxmm = Math.min(h * 0.42, 190) / Y;
      acc += dt * rate; while (acc >= 1) { acc -= 1; const y = sample(); flying.push({ y, s: Math.random() < 0.5 ? 1 : -1, p: 0 }); }
      // barrier
      const slit = d * 3.2; // px half-gap scale (exaggerated)
      const gap = Math.max(10, d * 60) / 2;
      ctx.fillStyle = "#3a4466";
      const tp = h * 0.08, bt = h * 0.92;
      ctx.fillRect(bx - 4, tp, 8, cy - gap - 3 - tp); ctx.fillRect(bx - 4, cy - gap + 3, 8, 2 * gap - 6); ctx.fillRect(bx - 4, cy + gap + 3, 8, bt - cy - gap - 3);
      // source
      const g = ctx.createRadialGradient(sx, cy, 2, sx, cy, 26); g.addColorStop(0, "#fff"); g.addColorStop(1, "rgba(255,207,90,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, cy, 26, 0, 7); ctx.fill();
      text(ctx, "source", sx, cy + 44, { size: 12, align: "center", color: C.dim });
      text(ctx, "two slits", bx, tp - 6 < 14 ? 14 : tp - 6, { size: 12, align: "center", color: C.dim });
      text(ctx, "screen", scx, tp - 6 < 14 ? 14 : tp - 6, { size: 12, align: "center", color: C.dim });
      // screen
      ctx.fillStyle = "rgba(111,211,255,.08)"; ctx.fillRect(scx, cy - Y * pxmm, 10, 2 * Y * pxmm);
      ctx.strokeStyle = C.sky; ctx.lineWidth = 2; ctx.strokeRect(scx, cy - Y * pxmm, 10, 2 * Y * pxmm);
      // flying particles
      for (let i = flying.length - 1; i >= 0; i--) {
        const f = flying[i]; f.p += dt * 3.2;
        const sy = cy + f.s * gap, hy = cy - f.y * pxmm;
        let x, y;
        if (f.p < 1) { x = sx + (bx - sx) * f.p; y = cy + (sy - cy) * f.p; } else { const q = Math.min(1, f.p - 1); x = bx + (scx - bx) * q; y = sy + (hy - sy) * q; }
        if (f.p >= 2) { dots.push({ y: hy, x: scx + 14 + rnd(-3, 3) * 0, c: 0 }); hist[clamp(Math.floor((f.y + Y) / (2 * Y) * BINS), 0, BINS - 1)]++; total++; flying.splice(i, 1); if (dots.length > 5000) dots.shift(); continue; }
        ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(x, y, 2.6, 0, 7); ctx.fill();
      }
      // hits on screen
      ctx.fillStyle = "rgba(255,207,90,.8)";
      for (const p of dots) ctx.fillRect(scx + 11 + ((p.y * 7) % 5), p.y, 2, 2);
      // histogram
      const hmax = Math.max(8, ...hist);
      ctx.fillStyle = "rgba(155,140,255,.55)";
      const hw = Math.min(110, w - scx - 40);
      for (let i = 0; i < BINS; i++) { const yy = cy + (-Y + (i + 0.5) * 2 * Y / BINS) * pxmm; ctx.fillRect(scx + 20 + 8, yy - pxmm * 0.12, hist[i] / hmax * hw, Math.max(1.5, pxmm * 2 * Y / BINS)); }
      // which-slit detectors
      if (which) { ctx.strokeStyle = C.coral; ctx.lineWidth = 2; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(bx, cy + s * gap, 10, 0, 7); ctx.stroke(); } text(ctx, "detectors", bx, bt + 4 > h - 6 ? h - 6 : bt + 4, { size: 12, align: "center", color: C.coral }); }
      read.textContent = total < 30 ? "One particle at a time lands as a single dot. Wait and watch what the dots add up to." : which ? "Now we know which slit each particle used, so the stripes are gone: just one smooth hump." : "Stripes! Each particle went through both slits as a wave, then landed as one dot.";
    };
  });
}

// ---------- Level 1: particle in a box, energy levels and photons ----------
function boxModel(host) {
  return stage2d(host, api => {
    const { ctx, ui } = api;
    let Lnm = 1, n = 3, last = null, photons = [], hov = -1;
    const KE = 0.376; // h^2 / (8 m_e) in eV nm^2
    ui.slider("Box width L", 0.3, 2, 0.05, 1, v => { Lnm = v; return v.toFixed(2) + " nm"; });
    ui.button("Drop one level", () => { if (n > 1) emit(n, n - 1); });
    ui.button("Absorb a photon (+1)", () => { if (n < 6) { n++; last = { txt: `Absorbed ${(E(n) - E(n - 1)).toFixed(2)} eV: electron jumped up to n = ${n}.` }; } });
    const read = ui.readout();
    const E = k => KE * k * k / (Lnm * Lnm);
    function emit(a, b) {
      const dE = E(a) - E(b), nm = 1239.84 / dE; n = b;
      photons.push({ p: 0, nm }); last = { txt: `n = ${a} → ${b}: photon of ${dE.toFixed(2)} eV, wavelength λ = hc/ΔE = ${nm.toFixed(0)} nm${nm > 780 ? " (infrared, invisible)" : nm < 380 ? " (ultraviolet, invisible)" : ""}.` };
    }
    api.onDown = m => { if (hov > 0) n = hov; };
    api.onMove = m => { hov = -1; };
    return (t, dt) => {
      const { w, h } = api;
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
      const lx = 20, lw = Math.min(190, w * 0.42), top = 36, bot = h - 20;
      const emax = E(6) * 1.05, ey = e => bot - (e / emax) * (bot - top);
      text(ctx, "Energy levels (click one)", lx, 22, { size: 12, color: C.dim });
      hov = -1;
      for (let k = 1; k <= 6; k++) {
        const y = ey(E(k)); const on = k === n;
        if (api.mouse.x > lx && api.mouse.x < lx + lw && Math.abs(api.mouse.y - y) < 12) hov = k;
        ctx.strokeStyle = on ? C.gold : hov === k ? C.sky : "rgba(243,236,224,.45)"; ctx.lineWidth = on ? 4 : 2;
        ctx.beginPath(); ctx.moveTo(lx + 30, y); ctx.lineTo(lx + lw, y); ctx.stroke();
        text(ctx, "n=" + k, lx, y + 4, { size: 12, color: on ? C.gold : C.dim, weight: 700 });
        text(ctx, E(k).toFixed(2) + " eV", lx + lw + 6, y + 4, { size: 11, color: C.dim });
      }
      // the box
      const bx0 = lx + lw + 80 > w * 0.5 ? w * 0.5 : lx + lw + 80, bx1 = w - 24, bw = bx1 - bx0, by0 = top + 20, by1 = bot - 40, bh = by1 - by0;
      const bwid = Math.min(bw, 60 + (Lnm / 2) * (bw - 60)), bxx = bx0 + (bw - bwid) / 2;
      ctx.fillStyle = "rgba(111,211,255,.07)"; ctx.fillRect(bxx, by0, bwid, bh);
      ctx.strokeStyle = C.sky; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(bxx, by0 - 10); ctx.lineTo(bxx, by1); ctx.lineTo(bxx + bwid, by1); ctx.lineTo(bxx + bwid, by0 - 10); ctx.stroke();
      text(ctx, "electron in a box, L = " + Lnm.toFixed(2) + " nm", bxx + bwid / 2, by1 + 20, { size: 12, align: "center", color: C.dim });
      // probability cloud |psi|^2 and wave
      const pulse = 0.5 + 0.5 * Math.cos(t * (2 + n));
      ctx.beginPath(); const mid = by1 - 8;
      for (let i = 0; i <= 80; i++) { const x = i / 80, s = Math.sin(n * Math.PI * x), y = mid - s * s * bh * 0.7; i ? ctx.lineTo(bxx + x * bwid, y) : ctx.moveTo(bxx, y); }
      ctx.lineTo(bxx + bwid, mid); ctx.lineTo(bxx, mid); ctx.fillStyle = "rgba(255,207,90,.28)"; ctx.fill();
      ctx.strokeStyle = C.gold; ctx.lineWidth = 2; ctx.beginPath();
      for (let i = 0; i <= 80; i++) { const x = i / 80, s = Math.sin(n * Math.PI * x), y = mid - s * s * bh * 0.7; i ? ctx.lineTo(bxx + x * bwid, y) : ctx.moveTo(bxx + x * bwid, y); } ctx.stroke();
      ctx.strokeStyle = "rgba(111,211,255,.8)"; ctx.lineWidth = 1.5; ctx.beginPath();
      for (let i = 0; i <= 80; i++) { const x = i / 80, s = Math.sin(n * Math.PI * x) * Math.cos(t * (3 + n)), y = mid - bh * 0.35 - s * bh * 0.25; i ? ctx.lineTo(bxx + x * bwid, y) : ctx.moveTo(bxx, y); } ctx.stroke();
      text(ctx, "probability |ψ|²", bxx + bwid / 2, by0 + 14, { size: 11, align: "center", color: C.gold });
      // photons
      for (let i = photons.length - 1; i >= 0; i--) {
        const p = photons[i]; p.p += dt * 0.7; if (p.p > 1) { photons.splice(i, 1); continue; }
        const x0 = bxx + bwid / 2, y0 = by0 + bh * 0.3, x1 = w - 10, y1 = by0 - 4;
        ctx.strokeStyle = wlColor(p.nm); ctx.lineWidth = 3; ctx.beginPath();
        for (let s = 0; s <= 40; s++) { const q = s / 40 * 0.25 + p.p * 0.75; const px = x0 + (x1 - x0) * q * 0.9, py = y0 + (y1 - y0) * q * 0.4 + Math.sin(s * 1.1 - t * 15) * 6; s ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
        ctx.globalAlpha = 1 - p.p * 0.6; ctx.stroke(); ctx.globalAlpha = 1;
      }
      const f1 = n * n * KE / (Lnm * Lnm);
      read.innerHTML = `Eₙ = n²h²/(8mL²) = ${KE} · n² / L² eV·nm² → E${n} = <b>${f1.toFixed(2)} eV</b>. ${last ? last.txt : "Click a level, or press Drop one level to emit a photon."}`;
    };
  });
}

// ---------- Level 2: wave-packet tunnelling (Crank-Nicolson) ----------
function tunnel(host) {
  return stage2d(host, api => {
    const { ctx, ui } = api;
    const N = 400, dx = 0.25, dt = 0.1, D = 0.5, V0 = 1, xb = 50;
    let E = 0.6, bw = 3, speed = 3, st = null, tsim = 0, fin = null;
    const Vr = new Float64Array(N), Gam = new Float64Array(N);
    function setup() {
      for (let j = 0; j < N; j++) {
        const x = j * dx; Vr[j] = Math.abs(x - xb) < bw / 2 ? V0 : 0;
        const e1 = Math.max(0, 14 - x), e2 = Math.max(0, x - (N * dx - 14)); Gam[j] = 0.6 * ((e1 / 14) ** 2 + (e2 / 14) ** 2);
      }
      st = makeCN(N, dx, dt, D, Vr, Gam);
      const k0 = Math.sqrt(2 * E / (2 * D)), x0 = 26, sg = 5; // E = D k^2
      let nrm = 0;
      for (let j = 0; j < N; j++) { const x = j * dx, g = Math.exp(-((x - x0) ** 2) / (4 * sg * sg)); st.re[j] = g * Math.cos(k0 * x); st.im[j] = g * Math.sin(k0 * x); nrm += g * g * dx; }
      const s = 1 / Math.sqrt(nrm); for (let j = 0; j < N; j++) { st.re[j] *= s; st.im[j] *= s; }
      tsim = 0; fin = null; peak = 0;
    }
    let peak = 0;
    ui.slider("Energy E", 0.1, 1.6, 0.05, 0.6, v => { E = v; setup(); return `${v.toFixed(2)} (barrier = 1)`; });
    ui.slider("Barrier width", 0.5, 8, 0.5, 3, v => { bw = v; setup(); return v.toFixed(1); });
    ui.slider("Speed", 1, 6, 1, 3, v => { speed = v; return "×" + v; });
    ui.button("Fire again", () => setup());
    const read = ui.readout();
    const Tan = () => {
      if (Math.abs(E - V0) < 1e-6) return 1 / (1 + bw * bw * V0 / (4 * D));
      if (E < V0) { const kap = Math.sqrt((V0 - E) / D), s = Math.sinh(kap * bw); return 1 / (1 + V0 * V0 * s * s / (4 * E * (V0 - E))); }
      const kk = Math.sqrt((E - V0) / D), s = Math.sin(kk * bw); return 1 / (1 + V0 * V0 * s * s / (4 * E * (E - V0)));
    };
    setup();
    return () => {
      const { w, h } = api;
      for (let s = 0; s < speed * 2 && !fin; s++) { st.step(); tsim += dt; }
      let pl = 0, pr = 0, pm = 0, mx = 0;
      for (let j = 0; j < N; j++) { const p = st.re[j] ** 2 + st.im[j] ** 2; const x = j * dx; if (x < xb - bw / 2) pl += p * dx; else if (x > xb + bw / 2) pr += p * dx; else pm += p * dx; mx = Math.max(mx, p); }
      peak = Math.max(peak, mx);
      if (!fin && tsim > 75 && pm < 0.003) fin = { T: pr / (pl + pr + pm), R: pl / (pl + pr + pm) };
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
      const x0 = 16, x1 = w - 16, top = 30, base = h - 36, ph = base - top, X = x => x0 + x / (N * dx) * (x1 - x0);
      // barrier
      ctx.fillStyle = "rgba(255,122,87,.28)"; ctx.fillRect(X(xb - bw / 2), top, X(xb + bw / 2) - X(xb - bw / 2), ph);
      ctx.strokeStyle = C.coral; ctx.lineWidth = 2; ctx.strokeRect(X(xb - bw / 2), top, X(xb + bw / 2) - X(xb - bw / 2), ph);
      text(ctx, "barrier V₀", X(xb), top - 8, { size: 12, align: "center", color: C.coral });
      // energy line
      const ey = base - E / (V0 * 1.0) * ph * 0.99 / 1; ctx.strokeStyle = "rgba(255,207,90,.5)"; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.moveTo(x0, ey); ctx.lineTo(x1, ey); ctx.stroke(); ctx.setLineDash([]);
      text(ctx, "E", x0 + 2, ey - 4, { size: 12, color: C.gold });
      ctx.strokeStyle = C.dim; ctx.beginPath(); ctx.moveTo(x0, base); ctx.lineTo(x1, base); ctx.stroke();
      // psi squared
      const sc = ph * 0.6 / (0.5 * 1 / 0.2 * 0.0 + Math.max(0.08, 0.075)); // fixed scale based on initial peak ~0.0798
      ctx.beginPath(); ctx.moveTo(X(0), base);
      for (let j = 0; j < N; j++) ctx.lineTo(X(j * dx), base - (st.re[j] ** 2 + st.im[j] ** 2) * sc);
      ctx.lineTo(X((N - 1) * dx), base); ctx.fillStyle = "rgba(111,211,255,.35)"; ctx.fill();
      ctx.strokeStyle = C.sky; ctx.lineWidth = 2; ctx.beginPath();
      for (let j = 0; j < N; j++) { const y = base - (st.re[j] ** 2 + st.im[j] ** 2) * sc; j ? ctx.lineTo(X(j * dx), y) : ctx.moveTo(X(j * dx), y); } ctx.stroke();
      ctx.strokeStyle = "rgba(231,179,255,.7)"; ctx.lineWidth = 1; ctx.beginPath();
      for (let j = 0; j < N; j++) { const y = base - ph * 0.28 - st.re[j] * ph * 0.9; j ? ctx.lineTo(X(j * dx), y) : ctx.moveTo(X(j * dx), y); } ctx.stroke();
      text(ctx, "|ψ|² (blue) and Re ψ (violet)", x0, h - 14, { size: 11, color: C.dim });
      text(ctx, "t = " + tsim.toFixed(0), x1, h - 14, { size: 11, color: C.dim, align: "right" });
      const Ta = Tan();
      const kap = E < V0 ? Math.sqrt((V0 - E) / D) : 0;
      read.innerHTML = fin ? `Measured: transmitted <b>${(fin.T * 100).toFixed(1)}%</b>, reflected ${(fin.R * 100).toFixed(1)}% · exact plane-wave T = <b>${(Ta * 100).toFixed(1)}%</b>${E < V0 ? ` (≈ e^(−2κa), κ = ${kap.toFixed(2)})` : " (above the barrier, still partly reflected)"}`
        : `Running (ħ = m = 1). Transmitted so far ${(pr * 100).toFixed(1)}% · reflected ${(pl * 100).toFixed(1)}% · exact plane-wave T = ${(Ta * 100).toFixed(1)}%`;
    };
  });
}

// ---------- Level 3: macroscopic quantum tunnelling in a tilted-washboard (Josephson) potential ----------
function washboard(host) {
  return stage2d(host, api => {
    const { ctx, ui } = api;
    const N = 280, XL = -4, XR = 7, dx = (XR - XL) / N, dt = 0.25;
    let s = 0.85, D = 0.02, speed = 3, st = null, tsim = 0, hist = [], x0 = 0;
    const U = x => -Math.cos(x) - s * x;
    function setup() {
      x0 = Math.asin(s); const xt = Math.PI - x0;
      const Vr = new Float64Array(N), Gam = new Float64Array(N);
      for (let j = 0; j < N; j++) { const x = XL + j * dx; Vr[j] = U(x); Gam[j] = x > 5 ? 5 * Math.min(1, ((x - 5) / 1.5) ** 2) : 0; }
      st = makeCN(N, dx, dt, D, Vr, Gam);
      const om = Math.sqrt(2 * D * Math.cos(x0)), sg2 = D / om;
      let nrm = 0; for (let j = 0; j < N; j++) { const g = Math.exp(-((XL + j * dx - x0) ** 2) / (4 * sg2)); st.re[j] = g; nrm += g * g * dx; }
      const k = 1 / Math.sqrt(nrm); for (let j = 0; j < N; j++) st.re[j] *= k;
      tsim = 0; hist = [[0, 1]];
      info = { om, dU: U(xt) - U(x0), xt };
    }
    let info = null;
    ui.slider("Bias current I/I₀", 0.6, 0.95, 0.01, 0.85, v => { s = v; setup(); return v.toFixed(2); });
    ui.slider("Quantum-ness ħ²/2m", 0.012, 0.04, 0.002, 0.02, v => { D = v; setup(); return v.toFixed(3); });
    ui.slider("Speed", 1, 8, 1, 3, v => { speed = v; return "×" + v; });
    ui.button("Restart", () => setup());
    const read = ui.readout();
    setup();
    return () => {
      const { w, h } = api;
      for (let k = 0; k < speed * 2; k++) { st.step(); tsim += dt; }
      let pin = 0; for (let j = 0; j < N; j++) if (XL + j * dx < info.xt) pin += (st.re[j] ** 2 + st.im[j] ** 2) * dx;
      if (hist.length === 0 || tsim - hist[hist.length - 1][0] > 2) hist.push([tsim, pin]);
      if (tsim > 900) setup();
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
      const wide = w > 560, gx0 = 16, gx1 = wide ? w * 0.64 : w - 16, top = 28, base = wide ? h - 30 : h * 0.6;
      const X = x => gx0 + (x - XL) / (XR - XL) * (gx1 - gx0);
      const umin = U(5.2), umax = 2.2, Y = u => base - (u - umin) / (umax - umin) * (base - top);
      ctx.strokeStyle = C.coral; ctx.lineWidth = 2.5; ctx.beginPath();
      for (let j = 0; j <= N; j++) { const x = XL + j * dx, y = Y(U(x)); j ? ctx.lineTo(X(x), y) : ctx.moveTo(X(x), y); } ctx.stroke();
      text(ctx, "tilted washboard U(φ) = −cos φ − (I/I₀) φ", gx0, 18, { size: 12, color: C.coral });
      const ground = U(x0) + 0.5 * Math.sqrt(2 * D * Math.cos(x0));
      ctx.strokeStyle = "rgba(255,207,90,.6)"; ctx.setLineDash([4, 5]); ctx.beginPath(); ctx.moveTo(X(x0 - 1), Y(ground)); ctx.lineTo(X(x0 + 0.8 + (Math.PI - 2 * x0) * 0.5), Y(ground)); ctx.stroke(); ctx.setLineDash([]);
      text(ctx, "ground-state energy", X(x0 - 1), Y(ground) - 5, { size: 11, color: C.gold });
      const sc = (base - top) * 0.55 / 3.2;
      ctx.beginPath(); ctx.moveTo(X(XL), Y(U(x0)));
      for (let j = 0; j < N; j++) ctx.lineTo(X(XL + j * dx), Y(U(x0)) - (st.re[j] ** 2 + st.im[j] ** 2) * sc);
      ctx.lineTo(X(XR), Y(U(x0))); ctx.fillStyle = "rgba(111,211,255,.4)"; ctx.fill();
      ctx.strokeStyle = C.sky; ctx.lineWidth = 1.5; ctx.stroke();
      // survival plot
      const px0 = wide ? gx1 + 40 : gx0 + 30, px1 = w - 20, py0 = wide ? top + 30 : base + 34, py1 = wide ? base - 20 : h - 22;
      text(ctx, "Probability still in the well", px0, py0 - 10, { size: 12, color: C.dim });
      ctx.strokeStyle = C.faint; ctx.strokeRect(px0, py0, px1 - px0, py1 - py0);
      ctx.strokeStyle = C.mint; ctx.lineWidth = 2; ctx.beginPath();
      hist.forEach((p, i) => { const x = px0 + p[0] / 900 * (px1 - px0), y = py1 - p[1] * (py1 - py0); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke();
      text(ctx, "time →", px1, py1 + 15, { size: 11, align: "right", color: C.dim });
      const hw = info.om, rat = info.dU / hw;
      read.innerHTML = `Barrier ΔU / ħω<sub>p</sub> = <b>${rat.toFixed(2)}</b> · still in well <b>${(pin * 100).toFixed(1)}%</b> · ${rat > 1.6 ? "barrier tall: tunnelling very slow" : rat > 1 ? "leaking slowly through a barrier no classical particle could cross" : "barrier barely holds the ground state"}`;
    };
  });
}

export default {
  id: "quantum", n: 11, color: "#9b8cff",
  title: "Quantum mechanics",
  short: "Quantum",
  hook: "A single electron can go through two doors at once. How do we know? Because it leaves stripes.",
  levels: {
    explorer: {
      big: "Tiny things like electrons and light are neither little balls nor ordinary waves: they travel like waves but land like single dots.",
      analogy: "Imagine ripples spreading from two holes in a pond wall and crossing, making a pattern of big waves and calm spots. Now imagine that instead of water, you throw single marbles one at a time, and the marbles still build up that same ripple pattern.",
      story: [
        "In the double slit experiment, you shoot tiny particles such as electrons at a wall with two thin slits, and a screen behind it records where each one lands. Each particle lands in one spot, like a tiny dot. That sounds like marbles.",
        "But keep going. After thousands of dots, the dots form stripes, bright bands where lots of particles landed and dark bands where almost none did. Stripes are what waves make when they cross. Yet we only ever sent one particle at a time. Each one seems to go through both slits as a wave, and then show up as a dot.",
        "Now the strange part. If you add a detector to see which slit each particle used, the stripes vanish and you get one plain hump, just like marbles. The act of finding out changes the result.",
        "This is quantum mechanics. It does not say where a particle will land, only the chances of each spot. The wave tells us how likely each spot is.",
        "Quantum rules are not just odd. They explain why atoms are stable, how a laser works, and why your phone's chips can exist. Try the model: change the slit gap and see how the stripes get closer together or farther apart.",
      ],
      key: { label: "Waves of chance", formula: "dots land where the wave is big", note: "The wave does not show a path. It shows how likely each landing spot is. Many dots add up to the wave's pattern." },
      tryIt: "Press play and wait for a few hundred dots. Then switch to 'Watch the slits' and see the stripes disappear. Change the slit gap to move the stripes.",
      quiz: [
        { q: "What do you see if particles are sent through the two slits one at a time for a long while?", options: ["Two plain lines", "One random smudge", "Stripes made of single dots", "Nothing"], answer: 2, why: "Each particle makes one dot, but the dots together build the stripes." },
        { q: "What happens to the stripes when you watch which slit each particle goes through?", options: ["They get brighter", "They vanish", "They turn red", "They move to the side"], answer: 1, why: "Finding out the path destroys the wave-like pattern." },
        { q: "What does the quantum wave tell us?", options: ["The exact path of the particle", "How likely each landing spot is", "How heavy the particle is", "The colour of the screen"], answer: 1, why: "The wave gives chances, and the dots follow those chances." },
      ],
    },
    builder: {
      big: "Trapped waves can only fit in certain ways, so an electron in an atom or a box has only certain energies, and it gives off light when it drops between them.",
      analogy: "A guitar string held at both ends can only vibrate in whole numbers of half-waves: one hump, two humps, three humps. An electron trapped in a box does the same, and each pattern has its own energy.",
      story: [
        "Quantum objects behave like waves, with a wavelength λ = h/p, where p = mass × speed is the momentum and h = 6.63 × 10⁻³⁴ J·s is Planck's constant. For a baseball λ is far too small to ever notice. For an electron it is about the size of an atom.",
        "Trap an electron in a box of width L. Its wave must be zero at the walls, so only waves with n half-wavelengths fit, where n = 1, 2, 3 and so on. That gives energies E = n²h² / (8mL²). The energy goes up as n², and a narrower box means much higher energy.",
        "Worked example: for an electron in a box 1.0 nm wide, E₁ = 0.376 eV (electronvolts, a tiny energy unit). The level n = 3 has 9 × 0.376 = 3.38 eV and n = 2 has 4 × 0.376 = 1.50 eV.",
        "Atoms work the same way, with electrons in shapes called orbitals. When an electron drops from a high level to a lower one, the atom gives out a single photon, a packet of light, with energy equal to the gap: ΔE = hf = hc/λ. For 3 → 2 in a 1 nm box, ΔE = 1.88 eV, which gives λ = 1240 eV·nm / 1.88 eV ≈ 660 nm: red light. This is why neon signs and fireworks have their colours, and why each element has its own fingerprint of light.",
        "The model lets you click levels, change L and watch photons come out. Notice that shrinking the box spreads the levels apart: this is how quantum dots in TV screens are tuned to make different colours.",
      ],
      key: { label: "Energy levels of a trapped wave", formula: "Eₙ = n² h² / (8 m L²),   photon energy ΔE = h f = h c / λ", note: "n is a whole number (1, 2, 3…), m is the electron mass, L the box width, h Planck's constant, c the speed of light. A bigger energy gap means a shorter wavelength." },
      tryIt: "Pick n = 3, drop one level and read the photon colour. Make the box narrower and see how the wavelength of the same jump moves from red towards blue and ultraviolet.",
      quiz: [
        { q: "An electron in a box has E₁ = 2 eV. What is E₂?", options: ["4 eV", "6 eV", "8 eV", "16 eV"], answer: 2, why: "E ∝ n², so E₂ = 4 × E₁ = 8 eV." },
        { q: "If you make the box half as wide, what happens to the energy levels?", options: ["They halve", "They stay the same", "They go up 4 times", "They go up 2 times"], answer: 2, why: "E ∝ 1/L², so halving L multiplies every level by 4." },
        { q: "A photon of 2.0 eV is emitted. Using hc = 1240 eV·nm, its wavelength is about…", options: ["62 nm", "620 nm", "2,480 nm", "6,200 nm"], answer: 1, why: "λ = 1240 / 2.0 = 620 nm, orange light." },
      ],
    },
    scholar: {
      big: "Quantum states are wave functions that obey the Schrödinger equation, and because the wave leaks into forbidden regions, a particle can tunnel through a barrier it classically could not climb.",
      analogy: "Shout at a thin wall. Most of the sound bounces back, but a little gets through, and thicker walls let through exponentially less. A quantum particle behaves like that wave hitting a barrier, only the thing that gets through is probability.",
      story: [
        "The state of a particle is a complex wave function ψ(x, t), and |ψ|² is the probability density. It evolves by the time-dependent Schrödinger equation iħ ∂ψ/∂t = −(ħ²/2m) ∂²ψ/∂x² + V(x)ψ. Stationary states ψ = φ(x)e^(−iEt/ħ) satisfy the time-independent equation Ĥφ = Eφ, and a general state is a superposition of them.",
        "Observables are Hermitian operators, and measurement gives an eigenvalue with probability |⟨eigenstate|ψ⟩|². Position and momentum do not commute, [x, p] = iħ, which leads to the uncertainty relation Δx Δp ≥ ħ/2. A free packet therefore spreads out in time.",
        "For a rectangular barrier of height V₀ and width a and particle energy E < V₀, inside the barrier ψ decays as e^(−κx) with κ = √(2m(V₀ − E))/ħ. The transmission probability is T = [1 + V₀² sinh²(κa) / (4E(V₀ − E))]⁻¹ ≈ 16(E/V₀)(1 − E/V₀) e^(−2κa) for a wide barrier. For E > V₀ there are still reflections, with resonances where T = 1.",
        "The model integrates the time-dependent equation numerically, using the Crank-Nicolson scheme, which solves (1 + iΔt Ĥ/2ħ)ψⁿ⁺¹ = (1 − iΔt Ĥ/2ħ)ψⁿ with a tridiagonal solve each step. It is unitary, so probability is conserved, and unconditionally stable. Edges absorb the outgoing waves with a small imaginary potential. Compare the measured split of the packet with the plane-wave T above: they agree closely because the packet has a narrow range of energies.",
        "Where this picture breaks: it is non-relativistic and treats one particle. Real tunnelling in nuclei, transistors and the scanning tunnelling microscope involves many particles, interactions and heat. Also the wave function itself says nothing about what happens during a measurement, which is the measurement problem.",
      ],
      key: { label: "Time-dependent Schrödinger equation", formula: "iħ ∂ψ/∂t = −(ħ²/2m) ∂²ψ/∂x² + V(x) ψ", note: "ψ is the wave function, |ψ|² the probability density, V the potential energy, m the mass. For a barrier, T ≈ e^(−2κa) with κ = √(2m(V₀ − E))/ħ." },
      tryIt: "Set E = 0.6 and double the barrier width. Compare the new transmitted fraction with the exact T. Then raise E above 1 and find the widths where T reaches 100%.",
      quiz: [
        { q: "How does tunnelling probability depend on barrier width a for E < V₀ (wide barrier)?", options: ["Linearly", "As a²", "Exponentially, ~e^(−2κa)", "It does not depend on a"], answer: 2, why: "Inside the barrier ψ decays as e^(−κx), so |ψ|² at the far side falls as e^(−2κa)." },
        { q: "What does [x, p] = iħ imply?", options: ["x and p can be measured exactly together", "ΔxΔp ≥ ħ/2", "Energy is conserved", "ψ is real"], answer: 1, why: "Non-commuting operators cannot both be sharp. The Robertson relation gives ΔxΔp ≥ ħ/2." },
        { q: "Why is Crank-Nicolson good for Schrödinger evolution?", options: ["It conserves the norm of ψ (it is unitary)", "It is the exact solution", "It ignores V", "It needs no grid"], answer: 0, why: "The update is a Cayley transform of a Hermitian Ĥ, which is unitary, so total probability stays 1." },
        { q: "For E > V₀ classically everything passes. Quantum mechanically…", options: ["Everything passes too", "Some is still reflected, and T can reach 1 at resonances", "Everything is reflected", "The particle stops"], answer: 1, why: "A change in potential changes the wavelength and reflects part of the wave. Interference inside the barrier makes T = 1 when sin(k'a) = 0." },
      ],
    },
    frontier: {
      big: "Quantum mechanics holds at ever larger scales, from entangled photons that violate Bell inequalities to circuits big enough to see that tunnel, and engineers are now using it to build error-corrected quantum computers.",
      analogy: "For a century physicists asked whether the quantum rules stop at some size. Now we can build a circuit you can see with a microscope that behaves like one atom, and chain hundreds of them into a computer that fixes its own mistakes.",
      story: [
        "Bell tests: John Bell showed in 1964 that no local hidden-variable theory can reproduce all quantum correlations. The 2022 Nobel Prize in Physics (Alain Aspect, John Clauser, Anton Zeilinger) rewarded experiments with entangled photons that violate Bell inequalities and started quantum information science. Loophole-free tests followed in 2015 (Delft, NIST, Vienna) and the 2016 Big Bell Test used human choices for the settings. The data rule out local realism, but they do not pick a winner among interpretations (Copenhagen, many-worlds, Bohmian mechanics, collapse models).",
        "Macroscopic quantum tunnelling: the 2025 Nobel Prize in Physics went to John Clarke, Michel Devoret and John Martinis for the discovery of macroscopic quantum mechanical tunnelling and energy quantisation in an electric circuit. In 1984-85 their Berkeley experiments showed that the phase difference across a superconducting Josephson junction, a variable made of about 10¹⁰ pairs of electrons moving together, escapes its metastable well by tunnelling and has discrete energy levels. The model shows this system: the phase is the 'particle' in a tilted washboard potential. This circuit is the root of today's superconducting qubits.",
        "Error correction: quantum computers must correct errors faster than they appear. In December 2024 Google Quantum AI reported (Nature, 2025) a 105-qubit chip, Willow, running the surface code at distances 3, 5 and 7, where each step up cut the logical error rate by a factor of about 2.14. That was the first superconducting demonstration below the surface-code threshold, and the logical memory outlived its best physical qubit. Neutral-atom, trapped-ion and photonic groups have since reported dozens of logical qubits and real-time decoding. Large scale, fault-tolerant machines needing millions of physical qubits remain an engineering goal, not a fact.",
        "Open problems: what is a measurement, and is there a collapse? Matter-wave interferometry with molecules of tens of thousands of atomic mass units and entangled mechanical oscillators push the size of tested superpositions, and underground searches have tightened bounds on spontaneous-collapse models, which are not ruled out but increasingly constrained. Unifying quantum theory with gravity is unsolved (see the quantum gravity mystery on the sister site).",
        "Method note for the model: it solves the same Crank-Nicolson equation as the scholar level, with the phase as coordinate. ΔU/ħω_p near 1 corresponds to the regime of the 1980s experiments, where the escape rate is set by the WKB factor e^(−7.2 ΔU/ħω_p) for a cubic barrier.",
      ],
      key: { label: "Escape from a metastable well (cubic barrier)", formula: "Γ ≈ ω_p √(60 ΔU/ħω_p ⁄ 2π)... · exp(−7.2 ΔU / ħω_p)", note: "ω_p is the plasma frequency (small oscillation frequency in the well), ΔU the barrier height, ħ the reduced Planck constant. Γ is the quantum escape rate at zero temperature. The thermal rate would instead scale as exp(−ΔU/k_BT)." },
      tryIt: "Lower the bias current so ΔU/ħω_p rises above about 1.6, and see the escape stop. Then raise 'quantum-ness' (a lighter effective mass) and watch the probability in the well leak away through the barrier.",
      quiz: [
        { q: "What did the 2025 Nobel Prize in Physics honour?", options: ["Entangled photons", "Macroscopic quantum tunnelling and energy quantisation in a circuit", "Graphene", "The Higgs boson"], answer: 1, why: "Clarke, Devoret and Martinis, for experiments with a superconducting Josephson circuit in the mid 1980s." },
        { q: "What did Willow show when the surface code grew from distance 3 to 5 to 7?", options: ["Logical error rose each time", "Logical error fell by about 2× each step", "Nothing changed", "The chip melted"], answer: 1, why: "Error suppression factor about 2.14 per step is the signature of operating below threshold." },
        { q: "A Bell test that violates the CHSH inequality rules out…", options: ["All of quantum mechanics", "Local hidden-variable theories", "Special relativity", "Entanglement"], answer: 1, why: "It rules out theories that are both local and realistic, while agreeing with quantum predictions." },
      ],
    },
  },
  sources: [
    ["Feynman Lectures Vol. III, Ch. 1: Quantum Behavior (Caltech)", "https://www.feynmanlectures.caltech.edu/III_01.html"],
    ["OpenStax University Physics Vol. 3, Ch. 7: Quantum Mechanics (2016)", "https://openstax.org/books/university-physics-volume-3/pages/7-introduction"],
    ["The Nobel Prize in Physics 2022: entangled photons (nobelprize.org)", "https://www.nobelprize.org/prizes/physics/2022/summary/"],
    ["The Nobel Prize in Physics 2025: macroscopic quantum tunnelling in a circuit (nobelprize.org)", "https://www.nobelprize.org/prizes/physics/2025/summary/"],
    ["Making quantum error correction work (Google Research, 2024)", "https://research.google/blog/making-quantum-error-correction-work/"],
  ],
  model(host, level) {
    return [doubleSlit, boxModel, tunnel, washboard][level](host);
  },
};
