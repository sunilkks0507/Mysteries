import { stage2d, C, clamp, text, arrow, rnd } from "../kit.js";

// ───────────────────────── Model: a box of bouncing gas particles (2D ideal gas, m = 1, k = 1)
// Simulation units: box is SW x SH, speeds in units/s. 300 K corresponds to an rms speed of V300.
const SW = 640, SH = 400, R = 5, V300 = 220, KT300 = V300 * V300 / 2;
const gauss = () => { let u = 0; while (!u) u = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.2831853 * Math.random()); };
const lnC = (n, k) => { let s = 0; for (let i = 1; i <= k; i++) s += Math.log((n - k + i) / i); return s; };
const speedColor = sp => `hsl(${Math.round(215 - 215 * clamp(sp / (2.6 * V300), 0, 1))},90%,62%)`;

function gas(host, level) {
  return stage2d(host, api => {
    const { ctx, ui } = api;
    const xs = [], ys = [], vxs = [], vys = [];
    const hasPiston = level < 3;
    const Lmin = (level === 2 ? 0.55 : 0.35) * SW;
    const XD = level === 2 ? 0.4 * SW : SW / 2;     // divider position
    const GY0 = 0.4 * SH, GY1 = 0.6 * SH;            // door (level 3)
    let L = SW, Lt = SW, vp = 0, dragging = false, hinted = false;
    let Ttar = 300, heated = true, divider = level === 2, demon = false;
    let N = level === 0 ? 70 : level === 3 ? 20 : 100;
    let Jacc = 0, Pema = 0, kTm = KT300, flash = 0, T = 0;
    let bits = 0, trace = [], dist = [], minS = Infinity, tsamp = 0, ent = [], hema = new Array(30).fill(0), eSmooth = 0;
    let box = { x: 14, y: 28, w: 300, h: 200 }, panels = [];

    const kTt = () => KT300 * Ttar / 300;
    const spawn = (kT, leftOnly) => {
      const lim = (leftOnly ? XD : L) - 8;
      xs.push(rnd(8, lim)); ys.push(rnd(8, SH - 8));
      vxs.push(gauss() * Math.sqrt(kT)); vys.push(gauss() * Math.sqrt(kT));
    };
    const resetStats = () => { bits = 0; trace = []; dist = new Array(N + 1).fill(0); minS = Infinity; ent = []; };
    const fill = () => {
      xs.length = ys.length = vxs.length = vys.length = 0;
      for (let i = 0; i < N; i++) spawn(kTt(), level === 2 && divider);
      resetStats();
    };
    const setN = n => {
      N = n;
      if (level === 3) { fill(); return; }
      while (xs.length > N) { xs.pop(); ys.pop(); vxs.pop(); vys.pop(); }
      while (xs.length < N) spawn(kTt(), false);
    };

    // controls
    ui.slider(level === 0 ? "Heater" : "Heater temperature", 100, 900, 10, 300, v => { Ttar = v; return level === 0 ? (v < 200 ? "cold" : v < 450 ? "warm" : "hot") : `${v} K`; });
    if (level === 1) {
      ui.slider("Particles N", 20, 150, 10, 100, v => { setN(v); return `${v}`; });
      ui.toggle(["Walls heated", "Walls insulated"], i => { heated = i === 0; }, 0);
    }
    if (level === 2) {
      ui.button("Remove divider", () => { divider = false; });
      ui.button("Reset: gas in left part", () => { divider = true; N = 100; fill(); });
      ui.button("All same speed", () => { const s = Math.sqrt(2 * kTt()); for (let i = 0; i < xs.length; i++) { const a = rnd(0, 6.2832); vxs[i] = s * Math.cos(a); vys[i] = s * Math.sin(a); } });
    }
    if (level === 3) {
      ui.slider("Particles N", 2, 60, 1, 20, v => { setN(v); return `${v}`; });
      ui.toggle(["Door open", "Demon door"], i => { demon = i === 1; resetStats(); }, 0);
    }
    const read = ui.readout();
    fill();

    const lay = () => {
      const { w, h } = api, pad = hasPiston ? 54 : 0;
      if (level < 2) { box = { x: 14, y: 28, w: w - 28 - pad, h: Math.max(120, h - 28 - 38) }; panels = []; }
      else if (w >= 740) {
        const bw = Math.floor(w * 0.54), px = bw + 22, ph = (h - 28 - 28) / 2;
        box = { x: 14, y: 28, w: bw - 14 - pad, h: Math.max(120, h - 28 - 38) };
        panels = [{ x: px, y: 28, w: w - px - 14, h: ph }, { x: px, y: 28 + ph + 14, w: w - px - 14, h: ph }];
      } else {
        const bh = Math.max(110, Math.floor(h * 0.4)), py = 28 + bh + 34, pw = (w - 38) / 2;
        box = { x: 14, y: 28, w: w - 28 - pad, h: bh };
        panels = [{ x: 14, y: py, w: pw, h: h - py - 8 }, { x: 24 + pw, y: py, w: pw, h: h - py - 8 }];
      }
    };
    const X = x => box.x + x * box.w / SW, Y = y => box.y + y * box.h / SH;
    const toSim = px => (px - box.x) * SW / box.w;

    api.onDown = m => {
      if (!hasPiston) return;
      if (m.x > X(L) - 30 && m.y > box.y - 10 && m.y < box.y + box.h + 30) { dragging = true; hinted = true; Lt = clamp(toSim(m.x), Lmin, SW); }
    };
    api.onMove = m => { if (dragging) Lt = clamp(toSim(m.x), Lmin, SW); };
    api.onUp = () => { dragging = false; };

    const step = hh => {
      L += vp * hh;
      const n = xs.length, Lr = L - 2;
      for (let i = 0; i < n; i++) {
        const ox = xs[i]; let x = ox + vxs[i] * hh, y = ys[i] + vys[i] * hh, vx = vxs[i], vy = vys[i];
        if (y < 2) { y = 4 - y; vy = -vy; Jacc += 2 * Math.abs(vy); } else if (y > SH - 2) { y = 2 * (SH - 2) - y; vy = -vy; Jacc += 2 * Math.abs(vy); }
        if (x < 2) { x = 4 - x; vx = -vx; Jacc += 2 * Math.abs(vx); }
        if (level === 2 && divider && (ox < XD) !== (x < XD)) { x = 2 * XD - x; vx = -vx; }
        if (level === 3 && (ox < XD) !== (x < XD)) {
          if (!(y > GY0 && y < GY1)) { x = 2 * XD - x; vx = -vx; }
          else if (demon) { bits++; flash = 1; if (vx > 0) { x = 2 * XD - x; vx = -vx; } }
        }
        if (x > Lr) { const nv = 2 * vp - vx; Jacc += Math.abs(nv - vx); vx = nv; x = Math.max(2, Math.min(2 * Lr - x, Lr)); }
        xs[i] = x; ys[i] = y; vxs[i] = vx; vys[i] = vy;
      }
      const D = 2 * R, D2 = D * D;
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const dx = xs[j] - xs[i]; if (dx > D || dx < -D) continue;
        const dy = ys[j] - ys[i], d2 = dx * dx + dy * dy; if (d2 >= D2 || d2 === 0) continue;
        const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, rv = (vxs[i] - vxs[j]) * nx + (vys[i] - vys[j]) * ny;
        if (rv <= 0) continue;
        vxs[i] -= rv * nx; vys[i] -= rv * ny; vxs[j] += rv * nx; vys[j] += rv * ny;
      }
    };

    const panel = (r, title, col) => { ctx.strokeStyle = C.faint; ctx.lineWidth = 1; ctx.strokeRect(r.x, r.y, r.w, r.h); text(ctx, title, r.x + 6, r.y + 15, { size: 12, color: col, weight: 700 }); };

    return (t, dt) => {
      const { w, h } = api; lay();
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
      dt = Math.max(dt, 1e-3); T += dt;
      const sub = Math.max(1, Math.ceil(dt / 0.006)), hh = dt / sub;
      vp = hasPiston ? clamp(Lt - L, -400 * dt, 400 * dt) / dt : 0;
      for (let s = 0; s < sub; s++) step(hh);
      const n = xs.length;
      let e = 0; for (let i = 0; i < n; i++) e += vxs[i] * vxs[i] + vys[i] * vys[i];
      kTm = Math.max(1, e / (2 * n));
      if (heated || level === 0) { const f = 1 + (Math.sqrt(kTt() / kTm) - 1) * Math.min(1, 1.5 * dt); for (let i = 0; i < n; i++) { vxs[i] *= f; vys[i] *= f; } kTm *= f * f; }
      Pema += (Jacc / dt / (2 * (L + SH)) - Pema) * Math.min(1, dt); Jacc = 0;
      const Tk = 300 * kTm / KT300;
      flash = Math.max(0, flash - dt * 4);

      // ---- box
      const hot = clamp((Tk - 100) / 800, 0, 1);
      ctx.fillStyle = "rgba(255,255,255,.035)"; ctx.fillRect(box.x, box.y, X(L) - box.x, box.h);
      // heater strip
      const hy = box.y + box.h + 6;
      if (heated || level === 0) {
        const g = ctx.createLinearGradient(0, hy, 0, hy + 20); const tt = clamp((Ttar - 100) / 800, 0, 1);
        g.addColorStop(0, `rgba(255,${Math.round(200 - 140 * tt)},60,${0.25 + 0.6 * tt})`); g.addColorStop(1, "rgba(255,93,108,0)");
        ctx.fillStyle = g; ctx.fillRect(box.x, hy, X(L) - box.x, 20);
        text(ctx, `heater set to ${Ttar} K`, box.x + 8, hy + 14, { size: 11, color: C.ink });
      } else text(ctx, "walls insulated: no heat can enter or leave", box.x + 8, hy + 14, { size: 11, color: C.dim });
      // divider / door
      if (level === 2 && divider) { ctx.strokeStyle = C.gold; ctx.lineWidth = 3; ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.moveTo(X(XD), box.y); ctx.lineTo(X(XD), box.y + box.h); ctx.stroke(); ctx.setLineDash([]); text(ctx, "divider", X(XD) + 5, box.y + 14, { size: 11, color: C.gold }); }
      if (level === 3) {
        ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X(XD), box.y); ctx.lineTo(X(XD), Y(GY0)); ctx.moveTo(X(XD), Y(GY1)); ctx.lineTo(X(XD), box.y + box.h); ctx.stroke();
        if (demon) {
          ctx.fillStyle = flash > 0 ? C.gold : C.lilac; ctx.beginPath(); ctx.arc(X(XD), Y((GY0 + GY1) / 2), 11, 0, 7); ctx.fill();
          ctx.fillStyle = C.bg; for (const o of [-4, 4]) { ctx.beginPath(); ctx.arc(X(XD) + o, Y((GY0 + GY1) / 2) - 2, 2, 0, 7); ctx.fill(); }
          text(ctx, "demon", X(XD), Y(GY0) - 6, { size: 11, color: C.lilac, align: "center" });
        } else text(ctx, "open door", X(XD), Y(GY0) - 6, { size: 11, color: C.dim, align: "center" });
      }
      // particles
      const rp = clamp(R * Math.min(box.w / SW, box.h / SH) * 1.1, 2.6, 5.5);
      for (let i = 0; i < n; i++) {
        const sp = Math.hypot(vxs[i], vys[i]);
        ctx.fillStyle = speedColor(sp); ctx.beginPath(); ctx.arc(X(xs[i]), Y(ys[i]), rp, 0, 7); ctx.fill();
      }
      // frame + piston
      const xp = X(L);
      ctx.strokeStyle = `hsl(${Math.round(215 - 215 * hot)},80%,60%)`; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(xp, box.y); ctx.lineTo(box.x, box.y); ctx.lineTo(box.x, box.y + box.h); ctx.lineTo(xp, box.y + box.h); ctx.stroke();
      if (hasPiston) {
        ctx.fillStyle = dragging ? C.gold : C.lilac; ctx.fillRect(xp - 3, box.y, 7, box.h);
        ctx.fillStyle = C.dim; ctx.fillRect(xp + 4, box.y + box.h / 2 - 3, 28, 6);
        ctx.fillStyle = dragging ? C.gold : C.lilac; ctx.beginPath(); ctx.roundRect(xp + 32, box.y + box.h / 2 - 22, 14, 44, 5); ctx.fill();
        if (!hinted) text(ctx, "drag me", xp + 40, box.y + box.h / 2 - 30, { size: 12, color: C.gold, align: "center" });
      } else { ctx.strokeStyle = `hsl(${Math.round(215 - 215 * hot)},80%,60%)`; ctx.beginPath(); ctx.moveTo(xp, box.y); ctx.lineTo(xp, box.y + box.h); ctx.stroke(); }
      // legend
      const lg = ctx.createLinearGradient(box.x, 0, box.x + 70, 0); for (let k = 0; k <= 6; k++) lg.addColorStop(k / 6, speedColor(k / 6 * 2.6 * V300));
      ctx.fillStyle = lg; ctx.fillRect(box.x + 34, 10, 70, 8);
      text(ctx, "slow", box.x + 30, 18, { size: 11, color: C.dim, align: "right" }); text(ctx, "fast", box.x + 110, 18, { size: 11, color: C.dim });
      text(ctx, `T = ${Tk.toFixed(0)} K`, box.x + box.w, 18, { size: 12, color: C.coral, align: "right", weight: 700 });

      // ---- readouts and panels
      const Vr = L / SW, Pr = Pema / (100 * KT300 / (SW * SH));
      if (level === 0) {
        const sq = L < 0.6 * SW;
        read.textContent = (Tk < 200 ? "Cold gas: slow blue dots, soft taps on the walls." : Tk < 450 ? "Warm gas: dots zip around at medium speed." : "Hot gas: fast red dots hit the walls hard and often.") + (sq ? " Squeezed: the dots hit the wall more often, so the push (pressure) goes up." : "");
      } else if (level === 1) {
        read.textContent = `P = ${Pr.toFixed(2)}, V = ${Vr.toFixed(2)}, T = ${Tk.toFixed(0)} K, N = ${n} (P and V relative to the start). P·V = ${(Pr * Vr).toFixed(2)}, N·T = ${(n / 100 * Tk / 300).toFixed(2)}: they match, so PV = NkT.`;
      }
      if (level === 2) {
        const cols = 16, rows = 10, cnt = new Array(cols * rows).fill(0);
        for (let i = 0; i < n; i++) cnt[clamp(Math.floor(xs[i] / SW * cols), 0, cols - 1) + cols * clamp(Math.floor(ys[i] / SH * rows), 0, rows - 1)]++;
        let S = 0; for (const c of cnt) if (c) S -= c / n * Math.log(c / n);
        eSmooth += (S - eSmooth) * Math.min(1, dt * 6); if (!ent.length) eSmooth = S;
        if (!ent.length || T - ent[ent.length - 1].t > 0.1) { ent.push({ t: T, S: eSmooth }); while (ent.length && ent[0].t < T - 20) ent.shift(); }
        let avail = 0; for (let c = 0; c < cols; c++) if ((c + 0.5) * SW / cols < (divider ? XD : L)) avail++;
        const Smax = Math.log(Math.max(1, avail * rows));
        // histogram
        const bins = 30, vmax = 3 * Math.sqrt(3 * KT300), bw = vmax / bins, cnts = new Array(bins).fill(0);
        for (let i = 0; i < n; i++) { const b = Math.floor(Math.hypot(vxs[i], vys[i]) / bw); if (b < bins) cnts[b]++; }
        for (let b = 0; b < bins; b++) hema[b] += (cnts[b] - hema[b]) * Math.min(1, dt * 4);
        const r = panels[0]; panel(r, "speeds: bars = gas, line = theory", C.sky);
        const ix = r.x + 8, iy = r.y + 24, iw = r.w - 16, ih = r.h - 24 - 18;
        const th = b => { const v = (b + 0.5) * bw; return n * bw * v / kTm * Math.exp(-v * v / (2 * kTm)); };
        let ymax = 6; for (let b = 0; b < bins; b++) ymax = Math.max(ymax, hema[b] * 1.1, th(b) * 1.1);
        ctx.fillStyle = "rgba(111,211,255,.55)";
        for (let b = 0; b < bins; b++) { const bh = hema[b] / ymax * ih; ctx.fillRect(ix + b * iw / bins + 1, iy + ih - bh, iw / bins - 2, bh); }
        ctx.strokeStyle = C.gold; ctx.lineWidth = 2; ctx.beginPath();
        for (let b = 0; b < bins; b++) { const px = ix + (b + 0.5) * iw / bins, py = iy + ih - th(b) / ymax * ih; b ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke();
        ctx.strokeStyle = C.dim; ctx.beginPath(); ctx.moveTo(ix, iy + ih); ctx.lineTo(ix + iw, iy + ih); ctx.stroke();
        text(ctx, "slow", ix, iy + ih + 13, { size: 11, color: C.dim }); text(ctx, "speed", ix + iw / 2, iy + ih + 13, { size: 11, color: C.dim, align: "center" }); text(ctx, "fast", ix + iw, iy + ih + 13, { size: 11, color: C.dim, align: "right" });
        // entropy
        const r2 = panels[1]; panel(r2, "entropy S of the layout", C.mint);
        const jx = r2.x + 8, jy = r2.y + 24, jw = r2.w - 16, jh = r2.h - 24 - 18, Sc = Math.log(cols * rows);
        const yy = s => jy + jh - s / Sc * jh;
        ctx.strokeStyle = C.dim; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(jx, yy(Smax)); ctx.lineTo(jx + jw, yy(Smax)); ctx.stroke(); ctx.setLineDash([]);
        text(ctx, "most spread-out", jx + jw - 2, yy(Smax) - 4, { size: 11, color: C.dim, align: "right" });
        ctx.strokeStyle = C.mint; ctx.lineWidth = 2; ctx.beginPath();
        ent.forEach((p, i) => { const px = jx + (1 - (T - p.t) / 20) * jw, py = yy(p.S); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }); ctx.stroke();
        text(ctx, "time (last 20 s)", jx + jw / 2, jy + jh + 13, { size: 11, color: C.dim, align: "center" });
        const left = xs.filter(x => x < XD).length / n;
        read.textContent = divider ? `Divider in place: all the gas is in the left part. Entropy S = ${eSmooth.toFixed(2)} k. Remove it!` : `S = ${eSmooth.toFixed(2)} k of at most ${Smax.toFixed(2)} k. In the left part: ${(left * 100).toFixed(0)}% (it would take a miracle to gather it again). Speeds follow the Maxwell-Boltzmann curve.`;
      }
      if (level === 3) {
        const nl = xs.filter(x => x < XD).length, S = lnC(N, nl), Smax = lnC(N, Math.floor(N / 2));
        minS = Math.min(minS, S);
        tsamp += dt;
        if (tsamp > 0.1) { tsamp = 0; trace.push(nl); if (trace.length > 200) trace.shift(); dist[nl]++; }
        let r = panels[0]; panel(r, "particles on the left", C.sky);
        let ix = r.x + 8, iy = r.y + 24, iw = r.w - 16, ih = r.h - 24 - 16;
        ctx.strokeStyle = C.dim; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(ix, iy + ih / 2); ctx.lineTo(ix + iw, iy + ih / 2); ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = C.sky; ctx.lineWidth = 2; ctx.beginPath();
        trace.forEach((v, i) => { const px = ix + (i + 200 - trace.length) / 200 * iw, py = iy + ih - v / N * ih; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }); ctx.stroke();
        text(ctx, "all", ix + iw - 2, iy + 11, { size: 11, color: C.dim, align: "right" }); text(ctx, "none", ix + iw - 2, iy + ih - 3, { size: 11, color: C.dim, align: "right" });
        text(ctx, "last 20 s", ix + iw / 2, iy + ih + 13, { size: 11, color: C.dim, align: "center" });
        r = panels[1]; panel(r, "seen (bars) vs chance (line)", C.mint);
        ix = r.x + 8; iy = r.y + 24; iw = r.w - 16; ih = r.h - 24 - 16;
        let tot = 0; for (const c of dist) tot += c; tot = Math.max(1, tot);
        const pb = k => Math.exp(lnC(N, k) - N * Math.LN2);
        let ymax = 0.05; for (let k = 0; k <= N; k++) ymax = Math.max(ymax, pb(k) * 1.15, dist[k] / tot * 1.1);
        const bwid = iw / (N + 1);
        ctx.fillStyle = "rgba(127,240,208,.55)"; for (let k = 0; k <= N; k++) { const bh = dist[k] / tot / ymax * ih; ctx.fillRect(ix + k * bwid + 0.5, iy + ih - bh, Math.max(1, bwid - 1), bh); }
        ctx.strokeStyle = C.gold; ctx.lineWidth = 2; ctx.beginPath(); for (let k = 0; k <= N; k++) { const px = ix + (k + 0.5) * bwid, py = iy + ih - pb(k) / ymax * ih; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke();
        ctx.strokeStyle = C.dim; ctx.beginPath(); ctx.moveTo(ix, iy + ih); ctx.lineTo(ix + iw, iy + ih); ctx.stroke();
        text(ctx, "0 left", ix, iy + ih + 13, { size: 11, color: C.dim }); text(ctx, `${N} left`, ix + iw, iy + ih + 13, { size: 11, color: C.dim, align: "right" });
        const p1 = Math.pow(0.5, N - 1);
        read.textContent = demon
          ? `Demon on. Gas entropy S = ${S.toFixed(1)} k (max ${Smax.toFixed(1)} k): it dropped ${(Smax - S).toFixed(1)} k. But the demon logged ${bits} bits, and erasing them costs at least ${(bits * Math.LN2).toFixed(0)} k·T of entropy. The books balance.`
          : `Door open. S = ${S.toFixed(1)} k (max ${Smax.toFixed(1)} k), lowest so far ${minS.toFixed(1)} k. Chance that all ${N} are on one side at a given moment: ${p1 < 0.001 ? p1.toExponential(1) : (p1 * 100).toFixed(1) + "%"}. Few particles: it happens. Many: never.`;
      }
    };
  });
}

export default {
  id: "heat", n: 6, color: "#ff8a5c",
  title: "Heat & thermodynamics",
  short: "Heat",
  hook: "Why can a hot drink never warm itself back up, and could a tiny demon cheat?",
  levels: {
    explorer: {
      big: "Heat is tiny particles jiggling. Hot things have fast, wild particles. Cold things have slow, lazy ones. Heat always spreads from hot to cold.",
      analogy: "Picture a school hall full of children. In a cold hall they shuffle slowly. Switch on a heater and they start running and bumping into each other. Nobody added a thing called hotness. They just move faster.",
      story: [
        "Everything around you is made of particles too small to see, called atoms and molecules. In the air they fly about, bounce off each other and bounce off the walls. In the model, each dot is a particle. Blue dots are slow and red dots are fast.",
        "Temperature tells you how fast the particles move on average. Turn up the heater and the dots speed up and turn red. That is all hot means. A wall feels each bounce as a tiny tap. Millions of taps a second add up to pressure, the push that keeps a bike tyre hard. Squeeze the gas into a smaller space and the dots hit the wall more often, so the pressure goes up. Heat it and every hit is harder, so the pressure goes up that way too.",
        "Heat flows from hot to cold because fast particles share their speed with slow ones when they bump. That is why your hot chocolate cools down and an ice lolly melts in your hand. It never works backwards by itself. A cold cup does not suddenly heat up while the room cools.",
        "Wow fact: the air molecules around you move at about 500 metres per second, faster than a jet airliner. They go nowhere fast only because they crash into each other billions of times every second. The coldest possible temperature is minus 273 degrees Celsius, where particles have almost nothing left to give."
      ],
      key: { label: "Hot means fast", formula: "hotter → faster particles → harder, more frequent hits → more pressure", note: "Temperature is a measure of how fast the particles move. Pressure is what all their hits on a wall feel like together." },
      tryIt: "Slide the heater up and watch the dots turn from blue to red. Then drag the piston to the left to squeeze the gas, and read how the pressure story changes.",
      quiz: [
        { q: "What does a higher temperature mean for the particles in a gas?", options: ["They get bigger", "They move faster on average", "There are more of them", "They stop moving"], answer: 1, why: "Temperature measures the average speed of the jiggling particles." },
        { q: "You squeeze a gas into half the space. What happens to the hits on the wall?", options: ["They happen more often", "They stop", "They happen less often", "Nothing changes"], answer: 0, why: "The same particles are in a smaller box, so they reach the walls more often. Pressure rises." },
        { q: "A hot cup sits in a cold room. What happens?", options: ["The cup gets hotter", "Heat flows from the cup to the room", "Heat flows from the room to the cup", "Nothing moves at all"], answer: 1, why: "Heat flows from hot to cold, as fast particles share speed with slow ones." },
        { q: "Why do air molecules at 500 m/s not fly across the room in a second?", options: ["They are too light", "They keep crashing into each other", "Gravity stops them", "They are not really moving"], answer: 1, why: "Billions of collisions a second send them zig-zagging, so they get nowhere fast." }
      ]
    },
    builder: {
      big: "For a gas, pressure P, volume V and absolute temperature T are tied together: P · V = N · k · T. Squeeze it, heat it, or add particles, and the numbers follow.",
      analogy: "A gas is like a crowd of bouncy balls in a box. Pressure counts how hard and how often balls hit the wall. Halve the box and hits double. Make the balls twice as energetic and each hit is harder.",
      story: [
        "Scientists use the Kelvin scale, where K = °C + 273. Zero kelvin is the coldest possible point, because particles there have the least energy possible. The average kinetic energy of a particle is proportional to T: double the kelvin temperature and the average energy doubles.",
        "The ideal gas law says P · V = n · R · T for n moles of gas, where R = 8.31 J/(mol·K). Pressure is in pascals (Pa), volume in cubic metres, and T in kelvin. Worked example: one mole of air at 300 K and 101,325 Pa takes up V = nRT/P = 8.31 × 300 / 101,325 ≈ 0.0246 m³, about 25 litres.",
        "Squeezing: at steady temperature, P · V stays the same (Boyle's law). A pump holds 100 mL of air at 100 kPa. Push the plunger to 25 mL and the pressure becomes 100 × 100 / 25 = 400 kPa. Heating: at fixed volume, pressure is proportional to T, so warming air in a sealed can from 300 K to 600 K doubles its pressure.",
        "In the model, the program counts the momentum of every wall hit to measure P. It shows P and V compared with the start, and checks that P · V matches N · T. Heat itself is energy moved because of a temperature difference. To warm 1 kg of water by 10 °C you need Q = m · c · ΔT = 1 × 4,186 × 10 ≈ 41,860 J."
      ],
      key: { label: "Ideal gas law", formula: "P · V = N · k · T   (or P · V = n · R · T)", note: "P pressure in Pa, V volume in m³, N number of particles, k = 1.38 × 10⁻²³ J/K, T in kelvin. n moles and R = 8.31 J/(mol·K) are the same law in chemists' units." },
      tryIt: "Keep the walls heated at 300 K and drag the piston to half the volume: P roughly doubles. Then switch to insulated walls and squeeze again. The gas warms up, which is why a bike pump gets hot.",
      quiz: [
        { q: "What is 27 °C in kelvin?", options: ["27 K", "246 K", "300 K", "373 K"], answer: 2, why: "K = °C + 273, so 27 + 273 = 300 K." },
        { q: "Gas at 100 kPa is squeezed to one fifth of its volume at the same temperature. New pressure?", options: ["20 kPa", "100 kPa", "300 kPa", "500 kPa"], answer: 3, why: "P · V is constant, so the pressure rises five times: 500 kPa." },
        { q: "A sealed can of gas goes from 300 K to 450 K. How does the pressure change?", options: ["It rises by half", "It doubles", "It stays the same", "It falls"], answer: 0, why: "At fixed volume P is proportional to T. 450 / 300 = 1.5." },
        { q: "Why does a bike pump get warm when you pump fast?", options: ["Friction only", "The compressed air gains energy and heats up", "The air gets lighter", "Pressure always cools gas"], answer: 1, why: "Compressing quickly does work on the gas, so the particles move faster. Temperature rises." }
      ]
    },
    scholar: {
      big: "Pressure and temperature come from averages over huge numbers of particles. Entropy, S = k ln W, counts how many microscopic arrangements fit what we see, and the second law says isolated systems drift to the most numerous.",
      analogy: "Shuffle a sorted deck and it ends up messy, not because messy is forced, but because there are astronomically more messy orders than neat ones. A gas spreading into a vacuum is the same story with 10²³ cards.",
      story: [
        "Kinetic theory: in 3D, wall hits give P = N m ⟨v²⟩ / (3V). Compare with PV = NkT and you get ⟨½mv²⟩ = (3/2)kT. Equipartition says every quadratic degree of freedom holds ½kT on average. The model is a 2D gas, where P · A = NkT and ⟨½mv²⟩ = kT.",
        "Speeds follow the Maxwell-Boltzmann distribution. In 3D, f(v) = 4π (m / 2πkT)^(3/2) v² e^(−mv²/2kT). In the 2D model it is f(v) = (m/kT) · v · e^(−mv²/2kT), the curve drawn over the histogram. Press the same-speed start: collisions alone relax the spike into that curve within a few collision times. That is Boltzmann's H-theorem at work.",
        "First law: dU = δQ − P dV. Isothermal compression of an ideal gas costs work W = NkT ln(V₁/V₂). A reversible adiabatic change keeps PV^γ constant, with γ = 5/3 for a monatomic gas. Entropy is S = k ln W, or S = −k Σ pᵢ ln pᵢ. Removing the divider is a free expansion: ΔS = Nk ln(V₂/V₁), which is N k ln 2 for doubling the volume.",
        "The second law is statistical, not absolute. The chance that all N particles return to the left half is 2⁻ᴺ, so for N = 10²³ it never happens, but for N = 5 it happens all the time. The ideal gas also ignores particle size and attraction; real gases follow van der Waals, (P + a n²/V²)(V − nb) = nRT, and condense to liquids. Near the critical point, fluctuations grow so large that the ideal-gas picture fails completely."
      ],
      key: { label: "Kinetic theory and Boltzmann entropy", formula: "PV = NkT,   ⟨½mv²⟩ = (3/2)kT,   S = k ln W = −k Σ pᵢ ln pᵢ", note: "W is the number of microstates matching one macrostate, pᵢ the probability of microstate i. In 2D, ⟨½mv²⟩ = kT." },
      tryIt: "Remove the divider and watch S climb to its ceiling, then try to gather the gas again by waiting: you cannot. Press all same speed and watch the bars relax onto the gold curve. Heat the gas and see the curve shift right and flatten.",
      quiz: [
        { q: "Gas expands freely to twice its volume. What is ΔS for N particles?", options: ["0", "Nk ln 2", "Nk", "−Nk ln 2"], answer: 1, why: "ΔS = Nk ln(V₂/V₁) = Nk ln 2." },
        { q: "In 3D, how much average kinetic energy does one particle have at temperature T?", options: ["½kT", "kT", "(3/2)kT", "3kT²"], answer: 2, why: "Three quadratic degrees of freedom, each ½kT." },
        { q: "What does the Maxwell-Boltzmann curve describe?", options: ["Particle positions", "The spread of particle speeds at equilibrium", "The container's size", "Collision times"], answer: 1, why: "It gives how many particles have each speed once the gas has thermalised." },
        { q: "Ten particles are in a box. What is the chance all ten are in the left half at a given moment?", options: ["1/10", "1/20", "1/512 (2⁻⁹)", "1/1024 (2⁻¹⁰)"], answer: 3, why: "Each particle is on the left with probability ½, so (½)¹⁰ = 1/1024." }
      ]
    },
    frontier: {
      big: "The second law holds on average, but single small systems show brief entropy-decreasing runs. Stochastic thermodynamics turns this into exact equalities, and experiments now test the price of information, Landauer's kT ln 2, even for quantum systems.",
      analogy: "For a crowd, the law of averages is iron. For five dancers, a fluke is common. Stochastic thermodynamics is the rulebook for the small dance floor: flukes happen, but with exactly the right odds.",
      story: [
        "Fluctuation theorems. For a driven system at temperature T, Jarzynski's equality (1997) says ⟨e^(−W/kT)⟩ = e^(−ΔF/kT), tying non-equilibrium work to equilibrium free energy. Crooks (1999) relates forward and reverse work distributions. Seifert's review (2012) formulates the integral theorem ⟨e^(−Δs_tot/k)⟩ = 1: entropy-decreasing trajectories exist, with probability e^(−|Δs|/k). The model at this level shows exactly that for few particles.",
        "Information. Szilard and Landauer showed that erasing one bit costs at least kT ln 2 of heat, the price that rescues the second law from Maxwell's demon. Bérut, Petrosyan and Ciliberto confirmed it with a colloidal bead in a double-well trap (Nature 2012; J. Stat. Mech. 2015), approaching the bound only for slow erasure. Finite-time erasure costs extra, scaling like 1/τ. Toyabe et al. (2010) turned information into work with a feedback-driven particle.",
        "Recent results. In 2025, Aimet, Tajik, Schmiedmayer, Eisert and colleagues (Nature Physics 21, 1326) tested Landauer's principle in a quantum many-body setting, tracking entropy production in an ultracold Bose gas after a quench. In a February 2026 pre-print, Dago and Bellon report erasing a bit in a micro-resonator with over 20% less work than kT ln 2, by hysteresis acting as a built-in demon in a non-equilibrium bath. It is not a second-law violation, since the bath has an effective temperature, but the pre-print is not yet peer reviewed.",
        "Quantum thermodynamics. Single-ion heat engines (Roßnagel et al., Science 2016) and spin engines in diamond have been built. Open problems: how to define work and heat when coherence matters, whether quantum correlations can beat classical engines at finite power, and how fluctuation theorems extend to strong coupling and to measurement back-action."
      ],
      key: { label: "Jarzynski and Landauer", formula: "⟨e^(−W/kT)⟩ = e^(−ΔF/kT),   ⟨e^(−Δs_tot/k)⟩ = 1,   W_erase ≥ kT ln 2", note: "W is the work in a single run, ΔF the free-energy change, Δs_tot the total entropy produced along one trajectory, and kT ln 2 the least heat to erase one bit at temperature T." },
      tryIt: "Start with the door open and N = 4: the left count often hits zero or all, a brief entropy dip. Raise N to 60 and it never does. Now turn on the demon: the gas entropy drops, but watch the bit counter and its erasure bill.",
      quiz: [
        { q: "What is the minimum heat to erase one bit at temperature T (Landauer)?", options: ["0", "kT", "kT ln 2", "2kT"], answer: 2, why: "Landauer's bound is kT ln 2, about 3 × 10⁻²¹ J at room temperature." },
        { q: "What does the integral fluctuation theorem ⟨e^(−Δs_tot/k)⟩ = 1 imply?", options: ["Entropy never decreases in any run", "Rare entropy-decreasing runs must occur, balanced by larger increases", "Entropy is conserved", "The system is in equilibrium"], answer: 1, why: "To average to one, some trajectories need Δs < 0, with exponentially small probability." },
        { q: "How did Dago and Bellon (2026 pre-print) get below Landauer's bound without breaking the second law?", options: ["They cooled the bit to zero", "They used a non-equilibrium bath with an effective temperature", "They ignored memory", "They erased very quickly"], answer: 1, why: "Hysteresis creates a non-equilibrium steady state, so the bound applies at its effective temperature." },
        { q: "What system did Aimet et al. (2025) use to probe Landauer's principle?", options: ["A single trapped ion", "A colloidal bead", "An ultracold Bose gas quantum simulator", "A superconducting qubit"], answer: 2, why: "They used a quantum field simulator of ultracold Bose gases and tracked entropy production after a quench." }
      ]
    }
  },
  sources: [
    ["Gas Properties: pressure, volume, temperature simulation (PhET, University of Colorado)", "https://phet.colorado.edu/en/simulations/gas-properties"],
    ["Feynman Lectures Vol. I, Ch. 39: The Kinetic Theory of Gases", "https://www.feynmanlectures.caltech.edu/I_39.html"],
    ["University Physics Vol. 2, Ch. 2: The Kinetic Theory of Gases (OpenStax)", "https://openstax.org/books/university-physics-volume-2/pages/2-introduction"],
    ["Stochastic thermodynamics, fluctuation theorems, and molecular machines (Seifert, 2012)", "https://arxiv.org/abs/1205.4176"],
    ["Information and thermodynamics: experimental verification of Landauer's erasure principle (Bérut, Petrosyan, Ciliberto, 2015)", "https://arxiv.org/abs/1503.06537"],
    ["Experimentally probing Landauer's principle in the quantum many-body regime (Aimet et al., Nature Physics 2025)", "https://arxiv.org/abs/2407.21690"],
    ["Fooling the Landauer bound with a demon biased thermal bath (Dago and Bellon, 2026 pre-print)", "https://arxiv.org/abs/2602.06560"]
  ],
  model(host, level) { return gas(host, level); }
};
