import { stage2d, C, clamp, text, arrow } from "../kit.js";

const G = 9.8, P0 = 101325;

// ───────────────────────── Model A (levels 0-1): water tank, drop blocks of different density
const MATS = [
  { n: "Cork", rho: 240, col: "#d9a566" },
  { n: "Pine", rho: 600, col: "#c98a4b" },
  { n: "Ice", rho: 917, col: "#cfeaff" },
  { n: "Brick", rho: 1900, col: "#d9694a" },
  { n: "Iron", rho: 7870, col: "#9aa7b8" },
];
const FLUIDS = [
  { n: "Oil", rho: 800, col: [214, 170, 60] },
  { n: "Water", rho: 1000, col: [50, 150, 235] },
  { n: "Salt water", rho: 1200, col: [50, 190, 205] },
  { n: "Mercury", rho: 13600, col: [175, 185, 200] },
];

function tank(host, level) {
  return stage2d(host, api => {
    const { ctx, ui } = api;
    const S = 0.3, D = 2; // cube side (m), water depth (m)
    let mat = 0, fl = 1, blocks = [];
    ui.toggle(MATS.map(m => m.n), i => { mat = i; }, 0);
    if (level >= 1) ui.toggle(FLUIDS.map(f => f.n), i => { fl = i; }, 1);
    ui.button("Drop block", () => drop(null));
    ui.button("Clear", () => { blocks = []; });
    const read = ui.readout();
    const geo = () => { const { w, h } = api; const pxm = (h - 30) / 2.75, tl = level >= 1 ? 66 : 50, tr = w - 14; return { pxm, tl, tr, W: (tr - tl) / pxm, top: 12 }; };
    const sy = (g, y) => g.top + (0.75 - y) * g.pxm;
    function drop(xm) {
      const g = geo(); const x = clamp(xm ?? (S / 2 + Math.random() * (g.W - S)), S / 2, g.W - S / 2);
      blocks.push({ x, y: 0.6, v: 0, m: mat, f: 0, Fb: 0, Wt: 0 }); if (blocks.length > 12) blocks.shift();
    }
    api.onDown = p => { const g = geo(); if (p.x > g.tl && p.x < g.tr) drop((p.x - g.tl) / g.pxm); };
    const fluid = () => FLUIDS[level >= 1 ? fl : 1];

    const step = dt => {
      const g = geo(), rf = fluid().rho;
      const order = blocks.slice().sort((a, b) => a.y - b.y);
      for (const b of order) {
        const rho = MATS[b.m].rho;
        const f = clamp(0 - (b.y - S / 2), 0, S) / S;
        const ratio = rf / rho;
        const a0 = -G + G * ratio * f;
        const gam = 0.05 + f * (2 + 3 * Math.min(ratio, 8));
        b.v = (b.v + a0 * dt) / (1 + gam * dt); b.y += b.v * dt;
        b.x = clamp(b.x, S / 2, g.W - S / 2);
        let floor = -D + S / 2;
        for (const o of order) { if (o === b) break; if (Math.abs(o.x - b.x) < S * 0.98 && o.y < b.y + 1e-6) floor = Math.max(floor, o.y + S); }
        if (b.y < floor) { b.y = floor; if (b.v < 0) b.v = 0; }
        b.f = f; b.Wt = rho * S ** 3 * G; b.Fb = rf * G * S ** 3 * f;
      }
    };

    return (t, dt) => {
      const { w, h } = api, g = geo(), { pxm, tl, tr } = g, fF = fluid(), rf = fF.rho;
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 30; i++) { ctx.fillStyle = "rgba(243,236,224,.2)"; ctx.fillRect((i * 137.5) % w, (i * 71.3) % (sy(g, 0) - 6), 1.5, 1.5); }
      for (let i = 0; i < 6; i++) step(dt / 6);
      const y0 = sy(g, 0), yb = sy(g, -D), c = fF.col;
      // water
      const gr = ctx.createLinearGradient(0, y0, 0, yb);
      gr.addColorStop(0, `rgba(${c[0]},${c[1]},${c[2]},.55)`); gr.addColorStop(1, `rgba(${c[0] * 0.3 | 0},${c[1] * 0.3 | 0},${c[2] * 0.45 | 0},.97)`);
      ctx.fillStyle = gr; ctx.fillRect(tl, y0, tr - tl, yb - y0);
      ctx.strokeStyle = `rgba(${c[0]},${c[1]},${c[2]},.9)`; ctx.lineWidth = 2; ctx.beginPath();
      for (let x = tl; x <= tr; x += 4) { const yy = y0 + Math.sin(x * 0.07 + t * 2) * 1.5; x === tl ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); } ctx.stroke();
      // depth ruler and wall pressure arrows
      const maxLen = Math.min(130, (tr - tl) * 0.4);
      for (let d = 0.25; d < D - 0.05; d += 0.25) {
        const y = y0 + d * pxm, len = Math.min(maxLen, 6 + rf * d / 1000 * 22);
        ctx.globalAlpha = 0.85; arrow(ctx, tl + 3 + len, y, tl + 3, y, C.gold, 1.5); ctx.globalAlpha = 1;
      }
      for (let d = 0; d <= D + 0.001; d += 0.5) {
        const y = y0 + d * pxm; ctx.fillStyle = C.dim; ctx.fillRect(tl - 6, y, 6, 1);
        if (level >= 1) {
          text(ctx, `${(rf * G * d / 1000).toFixed(0)} kPa`, tl - 9, y + 4, { size: 11, color: C.gold, align: "right" });
          if (d > 0) text(ctx, `${d.toFixed(1)} m`, tr - 6, y - 4, { size: 11, color: C.dim, align: "right" });
        } else text(ctx, `${d} m`, tl - 9, y + 4, { size: 11, color: C.dim, align: "right" });
      }
      if (level === 0) text(ctx, "push of water on the wall", tl + 8, yb - 8, { size: 11, color: C.gold });
      // blocks
      const sp = S * pxm;
      for (const b of blocks) {
        const m = MATS[b.m], bx = tl + (b.x - S / 2) * pxm, by = sy(g, b.y + S / 2);
        ctx.fillStyle = m.col; ctx.beginPath(); ctx.roundRect(bx, by, sp, sp, 3); ctx.fill();
        if (by + sp > y0) { ctx.save(); ctx.beginPath(); ctx.rect(bx - 1, y0, sp + 2, sp + 2); ctx.clip(); ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},.35)`; ctx.fillRect(bx, by, sp, sp); ctx.restore(); }
        ctx.strokeStyle = "rgba(10,16,36,.6)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(bx, by, sp, sp, 3); ctx.stroke();
        if (sp >= 34) text(ctx, m.n, bx + sp / 2, by + sp / 2 + 4, { size: 11, color: "#0a1024", align: "center", weight: 700 });
        if (level >= 1) {
          const ref = 1000 * G * S ** 3, cx = bx + sp / 2;
          const lw = clamp(b.Wt / ref * sp * 0.9, 0, 90), lb = clamp(b.Fb / ref * sp * 0.9, 0, 90);
          if (lw > 3) arrow(ctx, cx + sp * 0.2, by + sp / 2, cx + sp * 0.2, by + sp / 2 + lw, C.gold, 2.5);
          if (lb > 3) arrow(ctx, cx - sp * 0.2, by + sp / 2, cx - sp * 0.2, by + sp / 2 - lb, C.sky, 2.5);
        }
      }
      // glass
      ctx.strokeStyle = "rgba(243,236,224,.55)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(tl, y0 - 40); ctx.lineTo(tl, yb); ctx.lineTo(tr, yb); ctx.lineTo(tr, y0 - 40); ctx.stroke();
      if (level >= 1) { text(ctx, "weight", w - 14, 20, { size: 11, color: C.gold, weight: 700, align: "right" }); text(ctx, "buoyant force", w - 14, 34, { size: 11, color: C.sky, weight: 700, align: "right" }); }
      // probe
      const mo = api.mouse; let probe = null;
      if (mo.x >= tl && mo.x <= tr && mo.y > y0 && mo.y < yb) {
        probe = (mo.y - y0) / pxm;
        ctx.setLineDash([4, 4]); ctx.strokeStyle = C.ink; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(tl, mo.y); ctx.lineTo(tr, mo.y); ctx.stroke(); ctx.setLineDash([]);
      }
      // readout
      const lb = blocks[blocks.length - 1]; let s = "";
      if (level === 0) {
        if (lb) { const mm = MATS[lb.m]; s = mm.rho < rf ? `${mm.n} is lighter than water, so it floats.` : `${mm.n} is heavier than water, so it sinks.`; }
        else s = "Pick a material and press Drop block, or click inside the tank.";
        if (probe != null) s += ` At ${probe.toFixed(1)} m down the water pushes ${(1 + rf * G * probe / P0).toFixed(2)} times as hard as air.`;
      } else {
        if (lb) {
          const mm = MATS[lb.m], below = mm.rho > rf;
          s = `${mm.n} (ρ ${mm.rho}) in ${fF.n.toLowerCase()}: weight ${lb.Wt.toFixed(0)} N, buoyant force ${lb.Fb.toFixed(0)} N. ` + (below ? "Weight wins, it sinks." : `It floats, ${Math.round(mm.rho / rf * 100)}% under.`);
        } else s = "Pick a material and fluid, then drop a block.";
        if (probe != null) s += ` P = P₀ + ρgh = ${((P0 + rf * G * probe) / 1000).toFixed(0)} kPa at ${probe.toFixed(2)} m.`;
      }
      read.textContent = s;
    };
  });
}

// ───────────────────────── Model B (level 2): flow past a cylinder, tracers + Bernoulli
function cyl(host) {
  return stage2d(host, api => {
    const { ctx, ui } = api;
    let Re = 100, pause = false;
    ui.slider("Reynolds number Re", 0, 26, 1, 20, v => { Re = Math.pow(10, v / 10); return `Re = ${Re < 10 ? Re.toFixed(1) : Math.round(Re)}`; });
    ui.button("Pause", b => { pause = !pause; b.textContent = pause ? "Play" : "Pause"; });
    const read = ui.readout();
    const N = 800, px = new Float32Array(N), py = new Float32Array(N);
    let vort = [], shedT = 0, side = -1, T = 0, started = false, turbT = 0, cpLive = 0;
    const bins = ["#2a6fb0", "#3b9be0", "#6fd3ff", "#a6e6ff", "#fff3c4", "#ffcf5a"];
    const regime = r => r < 5 ? "smooth creeping flow, nearly symmetric" : r < 47 ? "steady flow with two trapped vortices behind" : r < 190 ? "Karman vortex street: swirls shed in turn" : "wake turns 3D and chaotic (this 2D toy only hints at it)";

    return (t, dt) => {
      const { w, h } = api;
      const fh = h * 0.66, R = Math.min(fh * 0.12, w * 0.05), cx = w * 0.24, cy = fh / 2, U = clamp(w * 0.2, 90, 200), R2 = R * R;
      const St = Re < 47 ? 0 : 0.198 * (1 - 19.7 / Re), amp = clamp((Re - 47) / 20, 0, 1), ampS = (1 - amp) * clamp((Re - 5) / 10, 0, 1);
      const GM = 4.5 * U * R;
      const sx = cx + R * (0.9 + 1.2 * clamp((Re - 5) / 42, 0, 1)), sGs = ampS * U * R * 1.1;
      const vel = (x, y, out) => {
        const dx = x - cx, dy = y - cy, r2 = dx * dx + dy * dy;
        let u = U, v = 0;
        if (r2 > R2) { const r4 = r2 * r2; u = U * (1 - R2 * (dx * dx - dy * dy) / r4); v = -2 * U * R2 * dx * dy / r4; }
        for (const o of vort) {
          const ex = x - o.x, ey = y - o.y, q = ex * ex + ey * ey + 1e-3, f = o.ge / (6.2832 * q) * (1 - Math.exp(-q / o.rq));
          u += f * ey; v -= f * ex;
        }
        if (sGs > 0) for (const sd of [-1, 1]) {
          const ex = x - sx, ey = y - (cy + sd * 0.55 * R), q = ex * ex + ey * ey + 1e-3, f = sd * sGs / (6.2832 * q) * (1 - Math.exp(-q / (0.3 * R2)));
          u += f * ey; v -= f * ex;
        }
        out[0] = u; out[1] = v;
      };
      const o = [0, 0];
      const sim = dt => {
        T += dt;
        if (amp > 0) {
          shedT += dt; const per = R / (Math.max(St, 0.12) * U);
          if (shedT >= per) { shedT -= per; side = -side; vort.push({ age: 0, side, G: side * GM * amp, rc: R * 0.45, x: 0, y: 0, k: 0, tau: 6 }); }
        }
        if (Re > 190) {
          turbT += dt; const rate = 0.25 / (1 + (Re - 190) / 100);
          while (turbT > rate) { turbT -= rate; const sg2 = Math.random() < 0.5 ? -1 : 1; vort.push({ age: 0, side: sg2, G: sg2 * GM * (0.3 + Math.random() * 0.5), rc: R * 0.25, x: 0, y: 0, k: 1, tau: 2.5, oy: (Math.random() - 0.5) * 3 * R, ox: Math.random() * 3 * R }); }
        }
        for (const v of vort) {
          v.age += dt;
          if (v.k === 0) { v.x = cx + 1.1 * R + 0.85 * U * v.age; v.y = cy + v.side * R * (1.2 - 0.5 * Math.exp(-v.age)); v.rc = R * (0.45 + 0.08 * v.age); }
          else { v.x = cx + 1.3 * R + v.ox + 0.8 * U * v.age; v.y = cy + v.oy; v.rc = R * (0.25 + 0.05 * v.age); }
          v.ge = v.G * Math.exp(-v.age / v.tau); v.rq = v.rc * v.rc;
        }
        vort = vort.filter(v => v.x < w + 100); if (vort.length > 70) vort.splice(0, vort.length - 70);
        for (let i = 0; i < N; i++) {
          vel(px[i], py[i], o);
          px[i] += o[0] * dt; py[i] += o[1] * dt;
          const dx = px[i] - cx, dy = py[i] - cy, r = Math.hypot(dx, dy);
          if (r < R * 1.02) { px[i] = cx + dx / (r + 1e-6) * R * 1.03; py[i] = cy + dy / (r + 1e-6) * R * 1.03; }
          if (px[i] > w + 6 || py[i] < -6 || py[i] > fh + 6 || px[i] < -20) { px[i] = -4; py[i] = Math.random() * fh; }
        }
      };
      if (!started) { for (let i = 0; i < N; i++) { px[i] = Math.random() * w; py[i] = Math.random() * fh; } started = true; for (let i = 0; i < 260; i++) sim(0.03); }
      if (!pause) sim(Math.min(dt, 0.033));
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
      const paths = bins.map(() => new Path2D());
      for (let i = 0; i < N; i++) {
        vel(px[i], py[i], o);
        const sp = Math.hypot(o[0], o[1]) / U, bi = clamp(Math.floor(sp / 0.45), 0, 5);
        paths[bi].moveTo(px[i], py[i]); paths[bi].lineTo(px[i] - o[0] * 0.14, py[i] - o[1] * 0.14);
      }
      ctx.lineWidth = 1.8; ctx.lineCap = "round";
      bins.forEach((col, i) => { ctx.strokeStyle = col; ctx.stroke(paths[i]); });
      ctx.lineCap = "butt";
      for (const v of vort) { if (Math.abs(v.ge) < 0.25 * GM) continue; ctx.strokeStyle = v.ge < 0 ? "rgba(255,158,199,.55)" : "rgba(127,240,208,.55)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(v.x, v.y, v.rc * 0.8, 0, 7); ctx.stroke(); }
      ctx.fillStyle = "#17325a"; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill(); ctx.strokeStyle = C.sky; ctx.lineWidth = 2.5; ctx.stroke();
      text(ctx, "flow →", 10, 18, { size: 12, color: C.dim });
      text(ctx, "fast = low pressure", w - 10, 18, { size: 11, color: bins[5], align: "right" }); text(ctx, "slow = blue", w - 10, 32, { size: 11, color: bins[1], align: "right" });

      // probe angle (from front stagnation point, along the top)
      const mo = api.mouse; let th, sg = 1;
      if (mo.x >= 0 && mo.y < fh && Math.hypot(mo.x - cx, mo.y - cy) < 3.5 * R) { const d = Math.hypot(mo.x - cx, mo.y - cy) + 1e-6; th = Math.acos(clamp(-(mo.x - cx) / d, -1, 1)); sg = mo.y > cy ? -1 : 1; }
      else th = (0.5 + 0.5 * Math.sin(T * 0.5)) * Math.PI;
      const pxs = cx - R * Math.cos(th), pys = cy - sg * R * Math.sin(th);
      ctx.fillStyle = C.coral; ctx.beginPath(); ctx.arc(pxs, pys, 5, 0, 7); ctx.fill();
      vel(cx - 1.03 * R * Math.cos(th), cy - sg * 1.03 * R * Math.sin(th), o);
      const cpNow = 1 - (o[0] * o[0] + o[1] * o[1]) / (U * U); cpLive += (cpNow - cpLive) * 0.12;
      const cpId = 1 - 4 * Math.sin(th) ** 2;

      // Cp graph
      const gx = 46, gy = fh + 30, gw = w - gx - 14, gh = h - gy - 24;
      if (gh > 36) {
        ctx.strokeStyle = C.faint; ctx.lineWidth = 1; ctx.strokeRect(gx, gy, gw, gh);
        const lo = -3.6, hi = 1.3, yy = v => gy + (hi - v) / (hi - lo) * gh, xx = a => gx + a / Math.PI * gw;
        ctx.setLineDash([3, 4]); ctx.strokeStyle = C.dim; ctx.beginPath(); ctx.moveTo(gx, yy(0)); ctx.lineTo(gx + gw, yy(0)); ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = C.gold; ctx.lineWidth = 2; ctx.beginPath();
        for (let a = 0; a <= 60; a++) { const q = a / 60 * Math.PI; const px2 = xx(q), py2 = yy(1 - 4 * Math.sin(q) ** 2); a ? ctx.lineTo(px2, py2) : ctx.moveTo(px2, py2); } ctx.stroke();
        ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(xx(th), yy(cpId), 4, 0, 7); ctx.fill();
        ctx.fillStyle = C.coral; ctx.beginPath(); ctx.arc(xx(th), yy(clamp(cpLive, lo, hi)), 5, 0, 7); ctx.fill();
        text(ctx, "pressure Cp = 1 − (speed/U)²", gx, gy - 8, { size: 12, color: C.gold, weight: 700 });
        text(ctx, "front", gx, gy + gh + 14, { size: 11, color: C.dim }); text(ctx, "top", gx + gw / 2, gy + gh + 14, { size: 11, color: C.dim, align: "center" }); text(ctx, "back", gx + gw, gy + gh + 14, { size: 11, color: C.dim, align: "right" });
        text(ctx, "+1", gx - 5, yy(1) + 4, { size: 11, color: C.dim, align: "right" }); text(ctx, "−3", gx - 5, yy(-3) + 4, { size: 11, color: C.dim, align: "right" });
        text(ctx, "coral: this flow", gx + gw, gy - 8, { size: 11, color: C.coral, align: "right" });
        text(ctx, "gold: ideal", gx + gw - 100, gy - 8, { size: 11, color: C.gold, align: "right" });
      }
      read.textContent = `${regime(Re)}.` + (St ? ` Strouhal number f·D/U ≈ ${St.toFixed(3)}.` : "") + ` At ${(th * 180 / Math.PI).toFixed(0)}° ideal Cp ${cpId.toFixed(2)}, here ${cpLive.toFixed(2)}.`;
    };
  });
}

// ───────────────────────── Model C (level 3): the energy cascade and the -5/3 spectrum
function cascade(host) {
  return stage2d(host, api => {
    const { ctx, ui } = api;
    let lre = 5, quantum = false;
    ui.slider("Reynolds number (log₁₀)", 2, 9, 0.5, 5, v => { lre = v; return `Re = 10^${v}`; });
    ui.toggle(["Ordinary fluid", "Superfluid (quantum)"], i => { quantum = i === 1; }, 0);
    const read = ui.readout();
    const Ecl = (k, eta) => {
      const fL = Math.pow(k / Math.sqrt(k * k + 6.78), 11 / 3), fe = Math.exp(-5.2 * (Math.pow(Math.pow(k * eta, 4) + 0.0256, 0.25) - 0.4));
      return 1.5 * Math.pow(k, -5 / 3) * fL * fe;
    };
    const LK = [-0.3, 7.4], LE = [-15, 1.2];
    return (t, dt) => {
      const { w, h } = api;
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
      const Re = Math.pow(10, lre), eta = Math.pow(Re, -0.75), kl = 0.42 / eta;
      const E = k => quantum && k > kl ? Ecl(kl, eta) * Math.pow(k / kl, -1.4) : Ecl(k, eta);
      // cartoon of eddies
      const nE = 6, ratio = 0.68, ch = Math.min(h * 0.27, 90);
      let r0 = Math.min(ch * 0.42, 38), sumD = 0; for (let i = 0; i < nE; i++) sumD += 2 * r0 * Math.pow(ratio, i);
      if (sumD > w - 60) { r0 *= (w - 60) / sumD; sumD = w - 60; }
      const gap = Math.min(70, (w - 24 - sumD) / (nE - 1));
      let x = (w - sumD - gap * (nE - 1)) / 2;
      for (let i = 0; i < nE; i++) {
        const r = r0 * Math.pow(ratio, i), cx = x + r, cy = ch * 0.5 + 6, om = 1.2 * Math.pow(ratio, -i * 0.667) * (i % 2 ? -1 : 1);
        const col = `hsl(${46 - i * 8}, 95%, ${64 - i * 2}%)`;
        ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.globalAlpha = 0.3; ctx.stroke(); ctx.globalAlpha = 1;
        const a = t * om; ctx.beginPath(); ctx.arc(cx, cy, r * 0.7, a, a + 4.2); ctx.stroke();
        const ea = a + 4.2; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(cx + r * 0.7 * Math.cos(ea), cy + r * 0.7 * Math.sin(ea), 2.6, 0, 7); ctx.fill();
        if (i < nE - 1 && gap > 14) { ctx.globalAlpha = 0.6; arrow(ctx, x + 2 * r + 3, cy, x + 2 * r + gap - 3, cy, C.dim, 1.5); ctx.globalAlpha = 1; }
        x += 2 * r + gap;
      }
      text(ctx, "stirred at size L", 10, ch + 16, { size: 11, color: C.gold });
      text(ctx, "energy passes to smaller, faster eddies", w / 2, ch + 16, { size: 11, color: C.dim, align: "center" });
      text(ctx, "heat at η", w - 10, ch + 16, { size: 11, color: C.coral, align: "right" });
      // spectrum
      const gx = 44, gy = ch + 30, gw = w - gx - 14, gh = h - gy - 36;
      const xx = lk => gx + (lk - LK[0]) / (LK[1] - LK[0]) * gw, yy = le => gy + (LE[1] - le) / (LE[1] - LE[0]) * gh;
      ctx.strokeStyle = C.faint; ctx.lineWidth = 1; ctx.strokeRect(gx, gy, gw, gh);
      for (let e = -12; e <= 0; e += 4) { ctx.beginPath(); ctx.moveTo(gx, yy(e)); ctx.lineTo(gx + gw, yy(e)); ctx.stroke(); text(ctx, `1e${e}`, gx - 4, yy(e) + 4, { size: 11, color: C.dim, align: "right" }); }
      for (let e = 0; e <= 7; e += 1) { text(ctx, e % 2 ? "" : `1e${e}`, xx(e), gy + gh + 13, { size: 11, color: C.dim, align: "center" }); }
      const kEta = Math.log10(1 / eta);
      ctx.fillStyle = "rgba(255,207,90,.08)"; ctx.fillRect(xx(0.4), gy, Math.max(0, xx(kEta - 0.5) - xx(0.4)), gh);
      ctx.setLineDash([4, 4]); ctx.strokeStyle = C.coral; ctx.beginPath(); ctx.moveTo(xx(kEta), gy); ctx.lineTo(xx(kEta), gy + gh); ctx.stroke();
      if (quantum) { ctx.strokeStyle = C.mint; ctx.beginPath(); ctx.moveTo(xx(Math.log10(kl)), gy); ctx.lineTo(xx(Math.log10(kl)), gy + gh); ctx.stroke(); }
      ctx.setLineDash([]);
      text(ctx, "1/η", xx(kEta) + 4, gy + gh - 6, { size: 11, color: C.coral });
      // reference -5/3
      ctx.strokeStyle = C.gold; ctx.lineWidth = 1.5; ctx.setLineDash([6, 5]); ctx.beginPath();
      const e0 = Math.log10(1.5 * Math.pow(2, -5 / 3)) + 0.55; ctx.moveTo(xx(0.3), yy(e0 - (5 / 3) * 0.3 + 0)); ctx.lineTo(xx(Math.min(LK[1], kEta + 0.4)), yy(e0 - (5 / 3) * (Math.min(LK[1], kEta + 0.4))));
      ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = quantum ? C.mint : C.sky; ctx.lineWidth = 2.5; ctx.beginPath();
      let first = true;
      for (let i = 0; i <= 220; i++) { const lk = LK[0] + (LK[1] - LK[0]) * i / 220, le = Math.log10(Math.max(E(Math.pow(10, lk)), 1e-30)); if (le < LE[0]) break; const X = xx(lk), Y = yy(le); first ? ctx.moveTo(X, Y) : ctx.lineTo(X, Y); first = false; }
      ctx.stroke();
      text(ctx, "energy E(k) per wavenumber k (log-log)", gx + 6, gy + 14, { size: 12, color: C.sky, weight: 700 });
      text(ctx, "gold dashes: Kolmogorov k^(−5/3)", gx + gw - 6, gy + 14, { size: 11, color: C.gold, align: "right" });
      if (quantum) text(ctx, "mint: intervortex spacing ℓ, then Kelvin waves ≈ k^(−7/5)", gx + gw - 6, gy + 28, { size: 11, color: C.mint, align: "right" });
      text(ctx, "wavenumber k = 2π / eddy size", gx + gw / 2, gy + gh + 28, { size: 11, color: C.dim, align: "center" });
      const pts = 2.25 * lre;
      read.textContent = `Inertial range spans a factor L/η ≈ Re^(3/4) = 10^${(0.75 * lre).toFixed(1)}. A direct simulation needs about Re^(9/4) = 10^${pts.toFixed(1)} grid points` + (pts > 13 ? ", far beyond any computer today." : pts > 10 ? ", at the edge of today's supercomputers." : ", feasible on a big machine.") + (quantum ? " Below ℓ the energy rides on Kelvin waves along the vortex lines." : "");
    };
  });
}

export default {
  id: "fluids", n: 9, color: "#5cc8ff",
  title: "Fluids & pressure",
  short: "Fluids",
  hook: "Why does a steel ship float, why do your ears hurt at the bottom of a pool, and why can nobody predict a swirl of smoke?",
  edge: ["navier-stokes", "fluid-blowups"],
  levels: {
    explorer: {
      big: "Water pushes on everything in it, and the deeper you go, the harder it pushes. That push is also why some things float and others sink.",
      analogy: "Picture people standing on each other's shoulders in a tall tower. The person at the bottom carries everyone above. Water is like that: the deeper you are, the more water sits on top of you.",
      story: [
        "Dive to the bottom of a swimming pool and your ears start to hurt. Nothing touches them except water. The reason is weight. Water is heavy, and the water above you presses down. The deeper you swim, the more water is piled on top, and the harder it squeezes. That squeeze is called pressure.",
        "Water also pushes things up. Put a block in water and it shoves some water out of the way. The water shoves back, upward, as hard as the weight of the water that was moved aside. This upward shove is called buoyancy. If the block is lighter than the same amount of water, the shove wins and the block floats. If it is heavier, it sinks. Cork floats and brick sinks. Ice floats too, but only just: about nine tenths of an iceberg hides under the water.",
        "A giant steel ship floats even though a steel nail sinks. The ship is mostly hollow and full of air, so on average the whole ship is lighter than the water it pushes aside. This idea is more than 2,200 years old. It is credited to the Greek thinker Archimedes.",
        "Wow fact: at the bottom of the deepest ocean trench, about 11 kilometres down, the water squeezes with more than 1,000 times the push of the air around you. Even so, small creatures live there."
      ],
      key: { label: "Floating rule, in words", formula: "lighter than water → floats   |   heavier than water → sinks   |   deeper → squeezed harder", note: "Compare the thing with the same amount of water. Lighter wins and floats. The squeeze of water grows the further down you go." },
      tryIt: "Pick cork and press Drop block, then try iron. Watch which ones float. Move the pointer up and down inside the tank: the yellow arrows on the wall get longer deeper down, because the push grows with depth.",
      quiz: [
        { q: "Why do your ears hurt at the bottom of a deep pool?", options: ["The water is colder", "More water sits on top of you and presses harder", "The pool wall pushes you", "Fish bump into you"], answer: 1, why: "Pressure comes from the weight of the water above, so it grows with depth." },
        { q: "When does a block float in water?", options: ["When it is lighter than the same amount of water", "When it is big", "When it is blue", "When it is pushed gently"], answer: 0, why: "The upward shove equals the weight of the water moved aside, so lighter things win." },
        { q: "A steel ship floats. Why?", options: ["Steel is secretly lighter than water", "Waves hold it up", "It is hollow, so on average it is lighter than the water it moves", "Ships have no weight"], answer: 2, why: "The air-filled hull spreads the ship's weight over a big volume of displaced water." },
        { q: "Where in a full tank is the water pushing hardest on the wall?", options: ["Near the top", "In the middle", "Near the bottom", "Everywhere equally"], answer: 2, why: "The most water is piled above the bottom, so the push is biggest there." }
      ]
    },
    builder: {
      big: "Pressure grows with depth as P = P₀ + ρ · g · h, and anything under water feels an upward force equal to the weight of the fluid it pushes aside (Archimedes' principle).",
      analogy: "Pressure is force spread over an area, like snowshoes spreading your weight. In a fluid the weight comes from the column of fluid standing above you, divided by the area it sits on.",
      story: [
        "Pressure is force per area: P = F / A, measured in pascals (Pa), where 1 Pa is one newton per square metre. Air at sea level presses with P₀ ≈ 101,000 Pa. Under water, imagine a column of area A and height h above you. Its mass is ρ · A · h, where ρ (the Greek letter rho) is density in kg/m³. Water has ρ = 1,000. Its weight is ρ · A · h · g, so the pressure it adds is ρ · g · h.",
        "Worked example: at h = 10 m in water, ρ · g · h = 1,000 × 9.8 × 10 ≈ 98,000 Pa, almost exactly one extra atmosphere. So every 10 m of diving adds about one atmosphere, and at 10 m the total is about 2 atmospheres. The pressure depends only on depth, not on the width or shape of the container.",
        "Buoyancy: F_b = ρ_fluid · g · V_sub, where V_sub is the volume of fluid pushed aside. The cube in the model is 0.3 m on each side, so V = 0.027 m³. An iron cube (ρ = 7,870 kg/m³) weighs 0.027 × 7,870 × 9.8 ≈ 2,080 N. Fully under water it feels F_b = 1,000 × 9.8 × 0.027 ≈ 265 N. The net force points down, so it sinks.",
        "A floating block settles where F_b equals its weight. Then the fraction under the surface is ρ_block / ρ_fluid. Pine (600 kg/m³) floats 60% under. Ice (917) floats 92% under, so only 8% of an iceberg shows. Switch the model to mercury (13,600 kg/m³) and even iron floats, because iron is less dense than mercury."
      ],
      key: { label: "Pressure and buoyancy", formula: "P = P₀ + ρ · g · h        F_b = ρ_fluid · g · V_sub", note: "P₀ is the air pressure above, ρ the fluid density (kg/m³), g = 9.8 m/s², h the depth (m) and V_sub the volume of fluid pushed aside (m³)." },
      tryIt: "Choose Iron in Water: the gold weight arrow (2,080 N) beats the blue buoyancy arrow (265 N), so it sinks. Switch to Mercury and drop it again. For any floating block the two arrows are exactly equal.",
      quiz: [
        { q: "How much extra pressure does 30 m of water add (ρ = 1,000 kg/m³, g = 9.8 m/s²)?", options: ["About 30 kPa", "About 100 kPa", "About 294 kPa", "About 3 kPa"], answer: 2, why: "ρ · g · h = 1,000 × 9.8 × 30 = 294,000 Pa ≈ 294 kPa." },
        { q: "A block of density 800 kg/m³ floats in water. How much of it is under the surface?", options: ["20%", "80%", "100%", "125%"], answer: 1, why: "Submerged fraction = ρ_block / ρ_fluid = 800 / 1,000 = 0.8." },
        { q: "A 0.1 m cube is fully under water. What is the buoyant force?", options: ["About 1 N", "About 9.8 N", "About 98 N", "About 980 N"], answer: 1, why: "V = 0.001 m³, so F_b = 1,000 × 9.8 × 0.001 = 9.8 N." },
        { q: "Why does an iron block float on mercury?", options: ["Mercury is hotter", "Iron is less dense than mercury", "Mercury is thicker, so it grips", "Iron is magnetic"], answer: 1, why: "7,870 kg/m³ is less than 13,600 kg/m³, so the buoyant force at full submersion exceeds the weight." }
      ]
    },
    scholar: {
      big: "At rest ∇P = ρg. In motion, Newton's law for a viscous incompressible fluid is the Navier-Stokes equation, and the Reynolds number Re = UD/ν decides whether flow is smooth, periodic or chaotic.",
      analogy: "Water sliding past a rock in a stream. Slowly it hugs the rock and closes up behind it. Faster, it cannot turn the corner at the back, so it peels off and curls into a trail of swirls, like a flag flapping in the wind.",
      story: [
        "Hydrostatics: ∇P = ρ g, so for constant ρ, P = P₀ + ρ g h. Archimedes' principle follows from the divergence theorem: the force on a submerged body is −∮ P dS = −∫ ∇P dV = ρ_f V g, upward, for any shape. A floating body is stable if the centre of buoyancy (the centroid of the displaced volume) lies where a tilt produces a restoring torque, which is the metacentre criterion.",
        "Incompressible Navier-Stokes: ρ(∂u/∂t + u·∇u) = −∇P + μ∇²u + ρg, with ∇·u = 0. Scale lengths by D and speeds by U and it becomes ∂u/∂t + u·∇u = −∇p + (1/Re)∇²u, where Re = UD/ν and ν = μ/ρ is the kinematic viscosity. Re is the ratio of inertial to viscous terms.",
        "Bernoulli's law, ½ρu² + P + ρgz = const along a streamline, is energy conservation for steady inviscid flow. For ideal potential flow past a cylinder the surface speed is 2U sin θ, giving Cp = (P − P∞)/(½ρU²) = 1 − 4 sin²θ, the gold curve in the model. It is symmetric front to back, so it predicts zero drag (d'Alembert's paradox). Viscosity resolves it: Prandtl (1904) showed a thin boundary layer separates from the surface and leaves a low-pressure wake.",
        "Regimes for a circular cylinder: Re below about 5, creeping and attached; 5 to 47, a steady pair of trapped vortices; about 47, a Hopf bifurcation to a periodic Karman vortex street with Strouhal number St = fD/U ≈ 0.198(1 − 19.7/Re); about 190, three-dimensional instabilities; near 3 × 10⁵, the boundary layer itself turns turbulent and drag drops (the drag crisis). The model is a 2D kinematic cartoon, potential flow plus point vortices, not a solution of the equations."
      ],
      key: { label: "Navier-Stokes, Bernoulli, Reynolds", formula: "ρ(∂ₜu + u·∇u) = −∇P + μ∇²u,  ∇·u = 0   ·   P + ½ρu² = const   ·   Re = UD/ν", note: "u is the velocity field, P the pressure, μ the dynamic and ν = μ/ρ the kinematic viscosity, U and D a typical speed and length. Bernoulli needs steady, inviscid flow along one streamline." },
      tryIt: "Sweep Re from 1 up to 400 and find the value near 47 where the wake starts to swing. Then hover over the cylinder: the gold dot is the ideal Bernoulli pressure, the coral dot is measured in the simulated flow. They agree at the front and disagree in the wake.",
      quiz: [
        { q: "In ideal flow past a cylinder with far-field speed U, the speed at the top of the cylinder is…", options: ["U / 2", "U", "2U", "0"], answer: 2, why: "u = 2U sin θ on the surface, which is 2U at θ = 90°, so Cp = 1 − 4 = −3." },
        { q: "The Reynolds number compares…", options: ["Pressure to density", "Inertial to viscous effects", "Speed to the speed of sound", "Weight to buoyancy"], answer: 1, why: "Re = UD/ν = inertial terms over viscous terms in the Navier-Stokes equation." },
        { q: "At roughly what Re does steady flow past a cylinder become a periodic vortex street?", options: ["About 1", "About 47", "About 5,000", "About 3 × 10⁵"], answer: 1, why: "A Hopf bifurcation occurs near Re ≈ 47." },
        { q: "Archimedes' principle follows from which step?", options: ["Conservation of charge", "The divergence theorem applied to the pressure force", "Bernoulli's law", "The Reynolds number"], answer: 1, why: "−∮ P dS = −∫ ∇P dV = ρ_f V g for any shape." }
      ]
    },
    frontier: {
      big: "Turbulence is still not derived from first principles, and whether smooth 3D Navier-Stokes flows can blow up in finite time is a Clay Millennium Prize problem. Computer-assisted work on related equations is moving fast.",
      analogy: "A cascade of whirlpools: big ones break into smaller and smaller ones until friction wipes them out. The open question is whether the mathematics could ever let one whirlpool tighten into a single point of infinite spin.",
      story: [
        "Cascade. Kolmogorov (1941) predicted that in the inertial range E(k) = C ε^(2/3) k^(−5/3) with C ≈ 1.5, ending at η = (ν³/ε)^(1/4). Resolving all scales needs about Re^(9/4) grid points, which is why DNS cannot reach ships or the atmosphere and closure models are needed. Intermittency makes the exponents slightly anomalous, so −5/3 is not exact. On the mathematical side, Isett (2018) proved Onsager's conjecture: Euler weak solutions of Hölder regularity below 1/3 can dissipate energy with no viscosity.",
        "Regularity. For smooth finite-energy data, do 3D Navier-Stokes solutions stay smooth forever? That is open. For the inviscid Euler equations, Chen and Hou (arXiv 2210.07191, 2022, revised 2026) announced computer-assisted proofs of finite-time, nearly self-similar blow-up for 2D Boussinesq and 3D axisymmetric Euler in a domain with boundary. On 17 September 2025, Wang, Lai, Gómez-Serrano, Buckmaster and colleagues at Google DeepMind and universities (arXiv 2509.14185, 21 authors, preprint) used physics-informed neural networks with a high-precision Gauss-Newton optimiser to find new unstable self-similar solutions for porous media and for 3D Euler with boundary, accurate to near double precision, plus an empirical formula linking blow-up rate to order of instability. Unstable singularities are the kind expected to matter without boundaries, but the paper presents no Navier-Stokes blow-up, and the Millennium problem remains unsolved as of December 2026.",
        "Quantum turbulence. In superfluid helium-4 and Bose-Einstein condensates, circulation is quantised in units of κ = h/m ≈ 10⁻⁷ m²/s, so vortices are identical thin lines that reconnect. Above the intervortex spacing ℓ the tangle mimics a classical −5/3 cascade. Below it, energy is thought to flow down a Kelvin-wave cascade, with competing predictions for its spectrum. Stasiak, Baggaley, Barenghi, Krstulovic and Galantucci (arXiv 2503.04450, March 2025, revised November 2025) simulated helium II and found that vortex reconnections inject energy into the normal fluid at small scales that is then moved to larger scales, driven by helical imbalance from mutual friction.",
        "What is established: the −5/3 law to a few percent in experiments and simulations, and the rigorous Euler blow-up results that are computer-assisted. Preliminary: the preprint-stage neural-network singularity families and the superfluid inverse-transfer picture."
      ],
      key: { label: "Kolmogorov spectrum and DNS cost", formula: "E(k) = C ε^(2/3) k^(−5/3),  η = (ν³/ε)^(1/4),  N_grid ~ Re^(9/4)", note: "ε is the energy dissipation rate per mass, k the wavenumber, ν the viscosity and C ≈ 1.5. The inertial range runs from the stirring size L down to η, with L/η ~ Re^(3/4)." },
      tryIt: "Raise the Reynolds number: the straight −5/3 stretch grows and the grid points needed climb steeply. Switch to Superfluid to see the spectrum change slope below the intervortex spacing ℓ.",
      quiz: [
        { q: "What spectral slope does Kolmogorov's 1941 theory predict in the inertial range?", options: ["k^(−1)", "k^(−5/3)", "k^(−3)", "k^(+2)"], answer: 1, why: "E(k) ∝ ε^(2/3) k^(−5/3), shown as the gold dashed line." },
        { q: "How does the number of grid points for a direct simulation scale with Re?", options: ["Re", "Re^(3/4)", "Re^(9/4)", "Re²⁰"], answer: 2, why: "(L/η)³ with L/η ~ Re^(3/4) gives Re^(9/4)." },
        { q: "What did arXiv 2509.14185 (September 2025) report?", options: ["A proof that Navier-Stokes blows up", "New unstable self-similar singularities for porous media and 3D Euler with boundary", "A solution of the Millennium problem", "A new law for the Reynolds number"], answer: 1, why: "The paper finds unstable singularities in related equations. It presents no Navier-Stokes blow-up." },
        { q: "Why are superfluid vortices easy to count and compare?", options: ["They are huge", "Their circulation is quantised at h/m", "They never reconnect", "They have no energy"], answer: 1, why: "Every line carries the same circulation κ = h/m, so vortices are identical." }
      ]
    }
  },
  sources: [
    ["Buoyancy simulation (PhET, University of Colorado)", "https://phet.colorado.edu/en/simulations/buoyancy"],
    ["University Physics Vol. 1, Ch. 14: Fluid Mechanics (OpenStax)", "https://openstax.org/books/university-physics-volume-1/pages/14-introduction"],
    ["Feynman Lectures Vol. II, Ch. 40: The Flow of Dry Water", "https://www.feynmanlectures.caltech.edu/II_40.html"],
    ["Navier-Stokes equation, Millennium Prize Problem (Clay Mathematics Institute)", "https://www.claymath.org/millennium/navier-stokes-equation/"],
    ["A Proof of Onsager's Conjecture (Isett, 2018)", "https://arxiv.org/abs/1608.08301"],
    ["Stable nearly self-similar blowup of 2D Boussinesq and 3D Euler with smooth data I (Chen and Hou)", "https://arxiv.org/abs/2210.07191"],
    ["Discovery of Unstable Singularities (Wang et al., arXiv, September 2025)", "https://arxiv.org/abs/2509.14185"],
    ["Inverse energy transfer in three-dimensional quantum vortex flows (Stasiak et al., 2025)", "https://arxiv.org/abs/2503.04450"]
  ],
  model(host, level) { return level === 3 ? cascade(host) : level === 2 ? cyl(host) : tank(host, level); }
};
