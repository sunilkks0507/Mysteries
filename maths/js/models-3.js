// Models for: functions (plotter), calculus (calculus), linear (matrix)
import { stage2d, C, clamp, text, arrow, fmt, reduced } from "./kit.js";

const deepLv = l => l === "scholar" || l === "frontier";
const last = ui => ui.el.lastElementChild;
const show = (el, on) => { if (el) el.style.display = on ? "" : "none"; };
const fact = n => { let f = 1; for (let i = 2; i <= n; i++) f *= i; return f; };

// A simple axes helper: maps maths coords to the canvas.
function axes(ctx, x0, y0, w, h, xr, yr, { grid = true } = {}) {
  const X = x => x0 + (x - xr[0]) / (xr[1] - xr[0]) * w, Y = y => y0 + h - (y - yr[0]) / (yr[1] - yr[0]) * h;
  if (grid) {
    ctx.strokeStyle = "rgba(241,238,252,.06)"; ctx.lineWidth = 1; ctx.beginPath();
    for (let x = Math.ceil(xr[0]); x <= xr[1]; x++) { ctx.moveTo(X(x), y0); ctx.lineTo(X(x), y0 + h); }
    for (let y = Math.ceil(yr[0]); y <= yr[1]; y++) { ctx.moveTo(x0, Y(y)); ctx.lineTo(x0 + w, Y(y)); }
    ctx.stroke();
  }
  ctx.strokeStyle = C.dim; ctx.lineWidth = 1.2; ctx.beginPath();
  if (yr[0] <= 0 && yr[1] >= 0) { ctx.moveTo(x0, Y(0)); ctx.lineTo(x0 + w, Y(0)); }
  if (xr[0] <= 0 && xr[1] >= 0) { ctx.moveTo(X(0), y0); ctx.lineTo(X(0), y0 + h); }
  ctx.stroke();
  return { X, Y, inv: px => xr[0] + (px - x0) / w * (xr[1] - xr[0]) };
}
function curve(ctx, f, X, Y, xr, yr, color, width = 2.5, dash = null) {
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = width; if (dash) ctx.setLineDash(dash);
  ctx.beginPath(); let pen = false; const S = 500;
  for (let i = 0; i <= S; i++) {
    const x = xr[0] + (xr[1] - xr[0]) * i / S, y = f(x);
    if (!isFinite(y) || y > yr[1] + 50 || y < yr[0] - 50) { pen = false; continue; }
    pen ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)); pen = true;
  }
  ctx.stroke(); ctx.restore();
}

export const models = {
  // ---------------- Functions: a function machine and graph, plus Taylor polynomials ----------------
  plotter(host, { level }) {
    return stage2d(host, api => {
      const { ctx, ui } = api;
      const FAM = [
        { name: level === "explorer" ? "Straight line" : "Line", g: x => x, s: "x" },
        { name: "U shape", g: x => x * x, s: "x²" },
        { name: "Waves", g: x => Math.sin(x), s: "sin x" },
        { name: "Growth", g: x => Math.exp(x), s: "eˣ" },
        { name: "1/x", g: x => 1 / x, s: "1/x" },
      ];
      if (deepLv(level)) FAM.push({ name: "Taylor sin", taylor: "sin" }, { name: "Taylor eˣ", taylor: "exp" });
      let fam = level === "frontier" ? 5 : 1, a = 1, b = 0, c = 0, x = 1.5, n = level === "frontier" ? 9 : 3;
      const els = []; let elN = null;
      ui.toggle(FAM.map(f => f.name), i => { fam = i; sync(); }, fam);
      const sx = ui.slider("x", -8, 8, 0.1, x, v => { x = v; return v.toFixed(1); });
      if (level !== "explorer") {
        ui.slider("a (stretch)", -3, 3, 0.1, a, v => { a = v; return v.toFixed(1); }); els.push(last(ui));
        ui.slider("b (shift right)", -4, 4, 0.1, b, v => { b = v; return v.toFixed(1); }); els.push(last(ui));
        ui.slider("c (shift up)", -4, 4, 0.1, c, v => { c = v; return v.toFixed(1); }); els.push(last(ui));
      }
      if (deepLv(level)) { ui.slider("Degree n", 0, 15, 1, n, v => { n = v; return v; }); elN = last(ui); }
      function sync() { const T = !!FAM[fam].taylor; els.forEach(e => show(e, !T)); if (elN) show(elN, T); }
      sync();
      const out = ui.readout();
      const taylor = (kind, x, n) => { let s = 0; for (let k = 0; k <= n; k++) { if (kind === "exp") s += x ** k / fact(k); else if (k % 2) s += ((k - 1) / 2 % 2 ? -1 : 1) * x ** k / fact(k); } return s; };
      return (t) => {
        const { w, h } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
        const F = FAM[fam], T = F.taylor, mh = 74;
        const xr = T ? [-10, 10] : [-8, 8], ar = (h - mh - 20) / (w - 30), yr = T ? [-4, T === "exp" ? 12 : 4] : [-(xr[1] - xr[0]) * ar / 2, (xr[1] - xr[0]) * ar / 2];
        const { X, Y } = axes(ctx, 15, mh, w - 30, h - mh - 20, xr, yr);
        let f, fx, label;
        if (T) {
          const truef = T === "exp" ? Math.exp : Math.sin;
          curve(ctx, truef, X, Y, xr, yr, C.dim, 2, [6, 5]);
          f = v => taylor(T, v, n); curve(ctx, f, X, Y, xr, yr, C.gold, 3);
          fx = f(x); const err = Math.abs(truef(x) - fx), bound = Math.abs(x) ** (n + 1) / fact(n + 1) * (T === "exp" ? Math.exp(Math.max(0, x)) : 1);
          label = `P${n}(x)`;
          out.innerHTML = `Degree ${n} Taylor polynomial of ${T === "exp" ? "eˣ" : "sin x"} around 0 (gold) vs the true curve (dashed). At x = ${x.toFixed(1)}: true ${truef(x).toFixed(4)}, polynomial ${fx.toFixed(4)}, error ${err.toExponential(2)} (bound ${bound.toExponential(2)}).` +
            (level === "frontier" ? ` Both functions are entire: the series converges for every x, but the further out you go, the higher n must be.` : "");
        } else {
          if (level !== "explorer") curve(ctx, F.g, X, Y, xr, yr, C.dim, 1.5, [6, 5]);
          f = v => a * F.g(v - b) + c; curve(ctx, f, X, Y, xr, yr, C.gold, 3);
          fx = f(x); label = "f(x)";
          if (level === "explorer") out.innerHTML = `Put in ${x.toFixed(1)}, get out ${isFinite(fx) ? fx.toFixed(2) : "nothing (you can't divide by zero)"}. Every input has exactly one output: that is what makes it a function.`;
          else out.innerHTML = `f(x) = ${a.toFixed(1)}·g(x − ${b.toFixed(1)}) + ${c.toFixed(1)} where g(x) = ${F.s} (dashed). f(${x.toFixed(1)}) = ${isFinite(fx) ? fx.toFixed(3) : "undefined"}. a stretches or flips, b slides right, c lifts up.`;
        }
        // the input/output dot
        if (isFinite(fx) && fx < yr[1] && fx > yr[0]) {
          ctx.setLineDash([4, 4]); ctx.strokeStyle = C.sky; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(x), Y(0)); ctx.lineTo(X(x), Y(fx)); ctx.lineTo(X(xr[0]), Y(fx)); ctx.stroke(); ctx.setLineDash([]);
          ctx.fillStyle = C.sky; ctx.beginPath(); ctx.arc(X(x), Y(fx), 7, 0, 7); ctx.fill();
        }
        // the machine
        const mw = Math.min(240, w * 0.4), mx = w / 2 - mw / 2;
        ctx.fillStyle = "#24205a"; ctx.strokeStyle = C.lilac; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(mx, 14, mw, 46, 12); ctx.fill(); ctx.stroke();
        text(ctx, T ? label : (level === "explorer" ? "machine" : label), w / 2, 43, { align: "center", size: 17, weight: 700, color: C.lilac });
        arrow(ctx, mx - 90, 37, mx - 6, 37, C.sky, 2); text(ctx, x.toFixed(1), mx - 96, 42, { align: "right", size: 16, color: C.sky, weight: 700 });
        arrow(ctx, mx + mw + 6, 37, mx + mw + 90, 37, C.gold, 2); text(ctx, isFinite(fx) ? fx.toFixed(2) : "?", mx + mw + 96, 42, { size: 16, color: C.gold, weight: 700 });
      };
    });
  },

  // ---------------- Calculus: slope, area and zooming in ----------------
  calculus(host, { level }) {
    return stage2d(host, api => {
      const { ctx, ui } = api;
      const f = x => 1.4 + 0.8 * Math.sin(1.3 * x) + 0.12 * x, df = x => 1.04 * Math.cos(1.3 * x) + 0.12, F = x => 1.4 * x - 0.8 / 1.3 * Math.cos(1.3 * x) + 0.06 * x * x;
      const A = 0.5, B = 5.5, xr = [0, 6.2], yr = [-0.4, 3.4];
      let mode = level === "frontier" ? 2 : 0, x0 = 1.6, hgap = 1, N = level === "explorer" ? 6 : 10, rule = 0, zoom = 1, geo = null;
      // Brownian path on [0,1] with 2^16 steps
      const M = 65536, BM = new Float32Array(M + 1); for (let i = 1; i <= M; i++) { const g = Math.sqrt(-2 * Math.log(Math.random() + 1e-12)) * Math.cos(2 * Math.PI * Math.random()); BM[i] = BM[i - 1] + g / Math.sqrt(M); }
      const modes = ["Slope", "Area"]; if (deepLv(level)) modes.push("Zoom");
      const els = { h: null, N: null, rule: null, zoom: null };
      ui.toggle(modes, i => { mode = i; sync(); }, mode);
      if (level !== "explorer") { ui.slider("Gap h", 0.01, 2, 0.01, hgap, v => { hgap = v; return v.toFixed(2); }); els.h = last(ui); }
      ui.slider("Rectangles N", 1, 200, 1, N, v => { N = v; return v; }); els.N = last(ui);
      if (deepLv(level)) {
        ui.toggle(["Left", "Midpoint", "Right"], i => { rule = i; }, 0); els.rule = last(ui);
        ui.slider("Zoom", 0, 3, 0.01, 0, v => { zoom = 10 ** v; return "×" + fmt(Math.round(zoom)); }); els.zoom = last(ui);
      }
      function sync() { show(els.N, mode === 1); show(els.h, mode === 0); show(els.rule, mode === 1); show(els.zoom, mode === 2); }
      sync();
      const out = ui.readout();
      api.onDown = api.onMove = m => { if (m.down && mode === 0 && geo) x0 = clamp(geo.inv(m.x), 0.1, 6); };
      return () => {
        const { w, h } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
        if (mode === 2) {
          const half = w / 2 - 20, ph = h - 70, cxp = 1.6;
          const win = 2 / zoom;
          // smooth curve: equal x and y scale, centred on the point
          const a1 = axes(ctx, 10, 40, half, ph, [cxp - win, cxp + win], [f(cxp) - win * ph / half, f(cxp) + win * ph / half], { grid: false });
          curve(ctx, f, a1.X, a1.Y, [cxp - win, cxp + win], [-1e9, 1e9], C.gold, 3);
          text(ctx, "smooth curve, zoomed ×" + fmt(Math.round(zoom)), 10 + half / 2, 28, { align: "center", size: 14, color: C.gold, weight: 600 });
          // Brownian: x window shrinks by zoom, y window by sqrt(zoom) (its natural scaling)
          const t0 = 0.5, tw = 0.5 / zoom, yw = 1.2 * Math.sqrt(tw * 2), mid = BM[M / 2];
          const a2 = axes(ctx, w / 2 + 10, 40, half, ph, [t0 - tw, t0 + tw], [mid - yw, mid + yw], { grid: false });
          ctx.strokeStyle = C.sky; ctx.lineWidth = 1.5; ctx.beginPath();
          const i0 = Math.max(0, Math.floor((t0 - tw) * M)), i1 = Math.min(M, Math.ceil((t0 + tw) * M)), step = Math.max(1, Math.floor((i1 - i0) / 1500));
          for (let i = i0; i <= i1; i += step) { const X = a2.X(i / M), Y = a2.Y(BM[i]); i === i0 ? ctx.moveTo(X, Y) : ctx.lineTo(X, Y); } ctx.stroke();
          text(ctx, "random (Brownian) path, zoomed ×" + fmt(Math.round(zoom)), w / 2 + 10 + half / 2, 28, { align: "center", size: 14, color: C.sky, weight: 600 });
          const m = Math.min(M, Math.round(16 * zoom)), st = M / m; let qv = 0, qf = 0;
          for (let k = 0; k < m; k++) { const i = Math.round(k * st), j = Math.round((k + 1) * st); qv += (BM[j] - BM[i]) ** 2; qf += (f(cxp + j / M) - f(cxp + i / M)) ** 2; }
          out.innerHTML = `Zoom in on a smooth curve and it looks like its tangent line: that is what having a derivative means. The random path stays jagged at every zoom and has no slope anywhere.` +
            (level === "frontier" ? `<br>Sampling [0, 1] at ${fmt(m)} points: Σ(ΔB)² = ${qv.toFixed(3)} (quadratic variation → 1), while for the smooth curve Σ(Δf)² = ${qf.toExponential(2)} → 0. This is why Itô calculus needs the extra ½f″ term.` : "");
          return;
        }
        const g = axes(ctx, 20, 20, w - 40, h - 50, xr, yr); geo = g;
        if (mode === 1) {
          const dx = (B - A) / N; let s = 0;
          for (let i = 0; i < N; i++) {
            const xl = A + i * dx, xs = rule === 0 ? xl : rule === 1 ? xl + dx / 2 : xl + dx, y = f(xs); s += y * dx;
            ctx.fillStyle = "rgba(111,211,255,.28)"; ctx.strokeStyle = C.sky; ctx.lineWidth = N > 80 ? 0.5 : 1;
            ctx.fillRect(g.X(xl), g.Y(y), g.X(xl + dx) - g.X(xl), g.Y(0) - g.Y(y)); ctx.strokeRect(g.X(xl), g.Y(y), g.X(xl + dx) - g.X(xl), g.Y(0) - g.Y(y));
          }
          curve(ctx, f, g.X, g.Y, xr, yr, C.gold, 3);
          const exact = F(B) - F(A);
          if (level === "explorer") out.innerHTML = `${N} rectangles cover about ${s.toFixed(3)} square units. The true area under the curve is ${exact.toFixed(3)}. More, thinner rectangles get closer.`;
          else out.innerHTML = `${["Left", "Midpoint", "Right"][rule]} Riemann sum with N = ${N}: ${s.toFixed(5)}. Exact ∫ from ${A} to ${B} of f(x) dx = F(${B}) − F(${A}) = ${exact.toFixed(5)}. Error ${Math.abs(s - exact).toExponential(2)}` + (deepLv(level) ? ` (left/right shrink like 1/N, midpoint like 1/N²).` : ".");
          return;
        }
        curve(ctx, f, g.X, g.Y, xr, yr, C.gold, 3);
        const y0 = f(x0), m = df(x0), L = 1.6;
        ctx.strokeStyle = C.pink; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(g.X(x0 - L), g.Y(y0 - m * L)); ctx.lineTo(g.X(x0 + L), g.Y(y0 + m * L)); ctx.stroke();
        let sec = null;
        if (level !== "explorer") {
          const x1 = x0 + hgap, y1 = f(x1); sec = (y1 - y0) / hgap;
          ctx.strokeStyle = "rgba(201,166,255,.8)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(g.X(x0 - 1), g.Y(y0 - sec)); ctx.lineTo(g.X(x1 + 1), g.Y(y1 + sec)); ctx.stroke();
          ctx.fillStyle = C.lilac; ctx.beginPath(); ctx.arc(g.X(x1), g.Y(y1), 5, 0, 7); ctx.fill();
        }
        ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(g.X(x0), g.Y(y0), 9, 0, 7); ctx.fill();
        if (level === "explorer") out.innerHTML = `Drag the gold dot. The pink line just touches the curve. Its slope is ${m.toFixed(2)}: ${m > 0.3 ? "uphill" : m < -0.3 ? "downhill" : "nearly flat (a peak or valley is near)"}.`;
        else out.innerHTML = `At x = ${x0.toFixed(2)}: secant slope (f(x+h) − f(x))/h with h = ${hgap.toFixed(2)} is ${sec.toFixed(4)}; tangent slope f′(x) = ${m.toFixed(4)}. As h → 0 they agree: that limit is the derivative.`;
      };
    });
  },

  // ---------------- Linear algebra: a 2×2 matrix bending the plane ----------------
  matrix(host, { level }) {
    return stage2d(host, api => {
      const { ctx, ui } = api;
      let a = 1, b = 0.5, c = 0, d = 1, drag = null, geo = null, strassen = false;
      const S = {};
      const set = (na, nb, nc, nd) => { if (S.a) { S.a.set(na); S.b.set(nb); S.c.set(nc); S.d.set(nd); } else { a = na; b = nb; c = nc; d = nd; } };
      const r = 1, ro = Math.PI / 6;
      ui.button("Rotate 30°", () => { const co = Math.cos(ro), si = Math.sin(ro); set(+(co * a - si * c).toFixed(2), +(co * b - si * d).toFixed(2), +(si * a + co * c).toFixed(2), +(si * b + co * d).toFixed(2)); });
      ui.button("Shear", () => set(1, 1, 0, 1));
      ui.button("Stretch", () => set(2, 0, 0, 0.5));
      ui.button("Flip", () => set(-1, 0, 0, 1));
      ui.button("Reset", () => set(1, 0, 0, 1));
      if (level === "frontier") ui.button("Strassen", () => { strassen = !strassen; });
      if (level !== "explorer") {
        S.a = ui.slider("a", -3, 3, 0.05, a, v => { a = v; return v.toFixed(2); });
        S.b = ui.slider("b", -3, 3, 0.05, b, v => { b = v; return v.toFixed(2); });
        S.c = ui.slider("c", -3, 3, 0.05, c, v => { c = v; return v.toFixed(2); });
        S.d = ui.slider("d", -3, 3, 0.05, d, v => { d = v; return v.toFixed(2); });
      }
      const out = ui.readout();
      api.onDown = m => { if (!geo) return; const { P } = geo; const di = Math.hypot(m.x - P(a, c)[0], m.y - P(a, c)[1]), dj = Math.hypot(m.x - P(b, d)[0], m.y - P(b, d)[1]); drag = di < 30 && di <= dj ? "i" : dj < 30 ? "j" : null; };
      api.onMove = m => {
        if (!m.down || !drag || !geo) return; const [x, y] = geo.inv(m.x, m.y); const q = v => Math.round(v * 20) / 20;
        if (drag === "i") set(q(x), b, q(y), d); else set(a, q(x), c, q(y));
      };
      api.onUp = () => { drag = null; };
      return () => {
        const { w, h } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
        const unit = Math.min(w, h) / 9, ox = w / 2, oy = h / 2;
        const P = (x, y) => [ox + x * unit, oy - y * unit], T = (x, y) => P(a * x + b * y, c * x + d * y);
        geo = { P, inv: (px, py) => [(px - ox) / unit, (oy - py) / unit] };
        // original faint grid
        ctx.strokeStyle = "rgba(241,238,252,.06)"; ctx.lineWidth = 1; ctx.beginPath();
        for (let k = -8; k <= 8; k++) { ctx.moveTo(...P(k, -8)); ctx.lineTo(...P(k, 8)); ctx.moveTo(...P(-8, k)); ctx.lineTo(...P(8, k)); } ctx.stroke();
        // transformed grid
        ctx.strokeStyle = "rgba(111,211,255,.28)"; ctx.beginPath();
        for (let k = -8; k <= 8; k++) { ctx.moveTo(...T(k, -8)); ctx.lineTo(...T(k, 8)); ctx.moveTo(...T(-8, k)); ctx.lineTo(...T(8, k)); } ctx.stroke();
        const det = a * d - b * c;
        ctx.fillStyle = det < 0 ? "rgba(255,158,199,.45)" : "rgba(255,207,90,.4)"; ctx.beginPath(); ctx.moveTo(...T(0, 0)); ctx.lineTo(...T(1, 0)); ctx.lineTo(...T(1, 1)); ctx.lineTo(...T(0, 1)); ctx.closePath(); ctx.fill();
        // eigen + ellipse
        const tr = a + d, disc = tr * tr - 4 * det; let eig = "";
        if (deepLv(level)) {
          ctx.strokeStyle = C.lilac; ctx.lineWidth = 2; ctx.beginPath();
          for (let i = 0; i <= 100; i++) { const t = i / 100 * 2 * Math.PI; const p = T(Math.cos(t), Math.sin(t)); i ? ctx.lineTo(...p) : ctx.moveTo(...p); } ctx.stroke();
          if (disc >= -1e-9) {
            const ls = [(tr + Math.sqrt(Math.max(0, disc))) / 2, (tr - Math.sqrt(Math.max(0, disc))) / 2], vs = [];
            ls.forEach(l => { let v = Math.abs(b) > 1e-9 ? [b, l - a] : Math.abs(c) > 1e-9 ? [l - d, c] : null; if (!v) v = vs.length ? [0, 1] : [1, 0]; const n = Math.hypot(...v); vs.push([v[0] / n, v[1] / n]); });
            const uniq = Math.abs(disc) < 1e-9 && (Math.abs(b) > 1e-9 || Math.abs(c) > 1e-9) ? 1 : 2;
            ctx.strokeStyle = C.pink; ctx.lineWidth = 1.5; ctx.setLineDash([8, 6]);
            vs.slice(0, uniq).forEach(([x, y]) => { ctx.beginPath(); ctx.moveTo(...P(-10 * x, -10 * y)); ctx.lineTo(...P(10 * x, 10 * y)); ctx.stroke(); });
            ctx.setLineDash([]);
            eig = `Eigenvalues λ = ${ls[0].toFixed(2)}${uniq === 2 ? ", " + ls[1].toFixed(2) : " (repeated, one direction)"} (pink lines stay put).`;
          } else eig = `No real eigenvectors: every direction turns (complex λ = ${(tr / 2).toFixed(2)} ± ${(Math.sqrt(-disc) / 2).toFixed(2)}i).`;
        }
        arrow(ctx, ...P(0, 0), ...T(1, 0), C.gold, 3); arrow(ctx, ...P(0, 0), ...T(0, 1), C.sky, 3);
        ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(...T(1, 0), 8, 0, 7); ctx.fill();
        ctx.fillStyle = C.sky; ctx.beginPath(); ctx.arc(...T(0, 1), 8, 0, 7); ctx.fill();
        text(ctx, level === "explorer" ? "drag me" : "î", T(1, 0)[0] + 10, T(1, 0)[1] - 10, { color: C.gold, size: 14, weight: 700 });
        text(ctx, level === "explorer" ? "drag me" : "ĵ", T(0, 1)[0] + 10, T(0, 1)[1] - 10, { color: C.sky, size: 14, weight: 700 });
        const M = `[${a.toFixed(2)} ${b.toFixed(2)} ; ${c.toFixed(2)} ${d.toFixed(2)}]`;
        if (level === "explorer") { out.innerHTML = `The whole grid follows the two arrows. The gold square's area is now ${Math.abs(det).toFixed(2)} times what it was${det < 0 ? ", and it has been flipped over (pink)" : ""}.`; return; }
        let s = `Matrix ${M}. det = ad − bc = ${a.toFixed(2)}×${d.toFixed(2)} − ${b.toFixed(2)}×${c.toFixed(2)} = <b>${det.toFixed(3)}</b> = the square's area${det < 0 ? " (negative: orientation flipped)" : ""}.`;
        if (deepLv(level)) {
          const p = a * a + c * c, q = b * b + d * d, r2 = a * b + c * d, mid = (p + q) / 2, rad = Math.sqrt(((p - q) / 2) ** 2 + r2 * r2);
          const s1 = Math.sqrt(mid + rad), s2 = Math.sqrt(Math.max(0, mid - rad));
          s += `<br>${eig} Singular values σ₁ = ${s1.toFixed(3)}, σ₂ = ${s2.toFixed(3)} (lilac ellipse axes); σ₁σ₂ = ${(s1 * s2).toFixed(3)} = |det|.`;
        }
        if (strassen) {
          const [e, f2, g2, hh] = [2, 1, 1, 3];
          const m1 = (a + d) * (e + hh), m2 = (c + d) * e, m3 = a * (f2 - hh), m4 = d * (g2 - e), m5 = (a + b) * hh, m6 = (c - a) * (e + f2), m7 = (b - d) * (g2 + hh);
          const r11 = m1 + m4 - m5 + m7, r12 = m3 + m5, r21 = m2 + m4, r22 = m1 - m2 + m3 + m6;
          s += `<br><b>Strassen</b>: this matrix × [2 1 ; 1 3] using 7 multiplications M1…M7 instead of 8: result [${r11.toFixed(2)} ${r12.toFixed(2)} ; ${r21.toFixed(2)} ${r22.toFixed(2)}] (check: ${(a * 2 + b * 1).toFixed(2)}, ${(a + 3 * b).toFixed(2)}, ${(2 * c + d).toFixed(2)}, ${(c + 3 * d).toFixed(2)}). Applied recursively: n^2.807 instead of n³.`;
        }
        out.innerHTML = s;
      };
    });
  },
};
