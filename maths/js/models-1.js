// Models for: numbers (placeValue), primes (primeSieve), algebra (balance)
import { stage2d, C, clamp, text, fmt, reduced } from "./kit.js";

const DIG = "0123456789ABCDEF";
const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return Math.abs(a); };
// Show or hide the last control added to the bar.
const last = ui => ui.el.lastElementChild;
const show = (el, on) => { el.style.display = on ? "" : "none"; };

export const models = {
  // ---------------- Numbers: place value in any base ----------------
  placeValue(host, { level }) {
    return stage2d(host, api => {
      const { ctx, ui } = api;
      const deep = level === "scholar" || level === "frontier";
      let base = level === "explorer" ? 10 : level === "builder" ? 2 : 10, n = 347, mode = 0, p = 1, q = 7, flash = 0, changed = new Set();
      const digitsOf = (v, b) => { const d = []; do { d.push(v % b); v = Math.floor(v / b); } while (v > 0); return d; };
      const sBase = ui.slider("Base", 2, 16, 1, base, v => { base = v; return "base " + v; });
      const sNum = ui.slider("Number", 0, 4095, 1, n, v => { n = v; return fmt(v); }); const elNum = last(ui);
      ui.button("+1", () => { const before = digitsOf(n, base); sNum.set(Math.min(4095, n + 1)); const after = digitsOf(n, base); changed = new Set(after.map((d, i) => d !== before[i] ? i : -1)); flash = 1; });
      const elPlus = last(ui);
      let elP, elQ;
      if (deep) {
        ui.slider("Top p", 1, 30, 1, p, v => { p = v; return v; }); elP = last(ui);
        ui.slider("Bottom q", 2, 30, 1, q, v => { q = v; return v; }); elQ = last(ui);
        ui.toggle(["Columns", "Fraction p/q"], i => { mode = i; [elNum, elPlus].forEach(e => show(e, i === 0)); [elP, elQ].forEach(e => show(e, i === 1)); }, 0);
      }
      const out = ui.readout();
      const columns = (w, h) => {
        const d = digitsOf(n, base), k = d.length, pad = 16;
        const cw = Math.min(110, (w - pad * 2) / k), x0 = (w - cw * k) / 2;
        const top = 70, bot = h - 110, maxBeads = base - 1, bead = Math.min(cw * 0.6, (bot - top) / Math.max(maxBeads, 9) - 2);
        text(ctx, `${fmt(n)} written in base ${base}`, w / 2, 34, { size: 18, align: "center", weight: 700 });
        for (let i = 0; i < k; i++) {
          const col = k - 1 - i, x = x0 + i * cw, cx = x + cw / 2, dg = d[col];
          const hot = flash > 0 && changed.has(col);
          ctx.fillStyle = hot ? `rgba(255,207,90,${0.25 * flash})` : C.faint; ctx.fillRect(x + 4, top, cw - 8, bot - top);
          for (let j = 0; j < dg; j++) {
            const y = bot - 6 - (j + 0.5) * (bead + 2);
            ctx.beginPath(); ctx.arc(cx, y, bead / 2, 0, 7); ctx.fillStyle = [C.gold, C.sky, C.pink, C.leaf, C.lilac, C.coral][col % 6]; ctx.fill();
          }
          text(ctx, DIG[dg], cx, bot + 36, { size: Math.min(34, cw * 0.6), align: "center", weight: 700, color: hot ? C.gold : C.ink });
          const pv = base ** col;
          text(ctx, col === 0 ? "ones" : pv <= 99999 ? fmt(pv) + "s" : base + "^" + col, cx, top - 10, { size: cw < 50 ? 11 : 13, align: "center", color: C.dim });
          text(ctx, base + "^" + col, cx, bot + 60, { size: 12, align: "center", color: C.dim });
        }
        const terms = d.map((dg, i) => [dg, i]).reverse().filter(([dg]) => dg).map(([dg, i]) => `${dg}×${fmt(base ** i)}`);
        out.innerHTML = `<b>${d.slice().reverse().map(x => DIG[x]).join("")}</b><sub>${base}</sub> = ${terms.join(" + ") || "0"} = <b>${fmt(n)}</b>. A column is full at ${base - 1}; one more bead makes a carry.`;
      };
      const fraction = (w, h) => {
        // long division of p/q in the chosen base, tracking remainders to find the repeating block
        let r = p % q; const whole = Math.floor(p / q), seen = new Map(), ds = [], rs = [];
        while (r && !seen.has(r) && ds.length < 60) { seen.set(r, ds.length); rs.push(r); r *= base; ds.push(Math.floor(r / q)); r %= q; }
        const start = r ? seen.get(r) : -1, period = r ? ds.length - start : 0;
        text(ctx, `${p}/${q} in base ${base}`, w / 2, 34, { size: 18, align: "center", weight: 700 });
        const s = ds.map(x => DIG[x]); const size = Math.min(30, (w - 40) / (s.length + 3));
        let x = 20; text(ctx, DIG[whole] !== undefined && whole < base ? DIG[whole] + "." : whole.toString(base).toUpperCase() + ".", x, 90, { size, weight: 700 }); x += size * 1.4;
        s.forEach((c, i) => { const rep = start >= 0 && i >= start; text(ctx, c, x, 90, { size, weight: 700, color: rep ? C.gold : C.ink }); if (rep) { ctx.fillStyle = C.gold; ctx.fillRect(x - 1, 90 - size - 4, size * 0.62, 2); } x += size * 0.62; });
        // remainder clock: remainders 1..q-1 on a circle, path visits them in order
        const R = Math.min(w, h - 150) * 0.33, cx = w / 2, cy = 130 + R + 10;
        ctx.strokeStyle = C.faint; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
        const pos = v => { const a = -Math.PI / 2 + (v / q) * Math.PI * 2; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; };
        ctx.strokeStyle = C.sky; ctx.lineWidth = 2; ctx.beginPath(); rs.forEach((v, i) => { const [a, b] = pos(v); i ? ctx.lineTo(a, b) : ctx.moveTo(a, b); }); if (r) { const [a, b] = pos(r); ctx.lineTo(a, b); } ctx.stroke();
        for (let v = 0; v < q; v++) { const [a, b] = pos(v), on = rs.includes(v); ctx.beginPath(); ctx.arc(a, b, on ? 6 : 3, 0, 7); ctx.fillStyle = on ? C.gold : C.dim; ctx.fill(); if (q <= 20) text(ctx, String(v), cx + (R + 16) * Math.cos(-Math.PI / 2 + v / q * 6.283), cy + (R + 16) * Math.sin(-Math.PI / 2 + v / q * 6.283) + 4, { size: 12, align: "center", color: C.dim }); }
        text(ctx, "remainders visited", cx, cy + 5, { size: 13, align: "center", color: C.dim });
        out.innerHTML = r ? `Repeats with period <b>${period}</b> (gold). Only ${q - 1} non-zero remainders exist, so a repeat must come: period ≤ ${q - 1}.` : `Terminates: every prime factor of ${q / gcd(p, q)} divides base ${base}.`;
      };
      return (t, dt) => {
        const { w, h } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
        flash = Math.max(0, flash - dt * (reduced ? 3 : 1.2));
        mode === 0 ? columns(w, h) : fraction(w, h);
      };
    });
  },

  // ---------------- Primes: sieve, Ulam spiral, fractions ----------------
  primeSieve(host, { level }) {
    return stage2d(host, api => {
      const { ctx, ui } = api;
      const deep = level === "scholar" || level === "frontier";
      const N = deep ? 200 : 100;
      let mark, cur, playing = false, timer = 0, mode = 0, a = 12, b = 18;
      const reset = () => { mark = new Array(N + 1).fill(0); cur = 1; playing = false; };
      const step = () => { // find the next unmarked number and cross off its multiples
        let p = cur + 1; while (p <= N && mark[p]) p++;
        if (p * p > N) { for (let k = 2; k <= N; k++) if (!mark[k]) mark[k] = -1; cur = N; playing = false; return; }
        cur = p; mark[p] = -1; for (let m = p * p; m <= N; m += p) if (!mark[m]) mark[m] = p;
      };
      reset();
      const elStep = ui.button("Step", () => step()), elPlay = ui.button("Play", () => { playing = !playing; }), elReset = ui.button("Reset", reset);
      ui.slider("Fraction top a", 1, 60, 1, a, v => { a = v; return v; }); const elA = last(ui);
      ui.slider("Bottom b", 1, 60, 1, b, v => { b = v; return v; }); const elB = last(ui);
      ui.toggle(["Sieve", "Ulam spiral", "Fractions"], i => { mode = i; [elStep, elPlay, elReset].forEach(e => show(e, i === 0)); [elA, elB].forEach(e => show(e, i === 2)); }, 0);
      const out = ui.readout();
      const isP = n => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
      const pcol = { 2: C.coral, 3: C.sky, 5: C.leaf, 7: C.lilac, 11: C.pink, 13: C.pink };
      const sieve = (w, h) => {
        const cols = 10, rows = N / cols, cs = Math.min((w - 20) / cols, (h - 20) / rows), x0 = (w - cs * cols) / 2, y0 = (h - cs * rows) / 2;
        const done = cur >= N, twins = deep && done;
        for (let k = 1; k <= N; k++) {
          const i = (k - 1) % cols, j = Math.floor((k - 1) / cols), x = x0 + i * cs, y = y0 + j * cs, m = mark[k];
          let fill = C.faint;
          if (m === -1) fill = twins && (isP(k + 2) || isP(k - 2)) ? C.pink : C.gold; else if (m > 0) fill = "rgba(255,255,255,.05)";
          ctx.fillStyle = fill; ctx.fillRect(x + 1, y + 1, cs - 2, cs - 2);
          if (m > 0) { ctx.strokeStyle = pcol[m] || C.dim; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 4, y + cs - 4); ctx.lineTo(x + cs - 4, y + 4); ctx.stroke(); }
          text(ctx, String(k), x + cs / 2, y + cs / 2 + 1, { size: Math.max(10, Math.min(15, cs * 0.38)), align: "center", base: "middle", color: m === -1 ? C.bg : m > 0 ? C.dim : C.ink, weight: m === -1 ? 700 : 500 });
        }
        const found = mark.filter(v => v === -1).length;
        out.innerHTML = done ? `Done: <b>${found}</b> primes up to ${N}. We could stop at √${N} ≈ ${Math.floor(Math.sqrt(N))}, since every composite ≤ ${N} has a factor that small.` + (twins ? " Pink = twin primes (p and p + 2 both prime)." : "")
          : cur < 2 ? "Press Step: the first unmarked number, 2, is prime. Cross out its multiples." : `Crossed out the multiples of <b>${cur}</b> (from ${cur}² = ${cur * cur}). Primes so far: ${found}.`;
      };
      const spiral = (w, h) => {
        const cs = Math.max(3, Math.floor(Math.min(w, h) / 120)), side = Math.floor(Math.min(w, h) / cs) - 2;
        let x = 0, y = 0, dx = 1, dy = 0, len = 1, cnt = 0, turns = 0, primes = 0;
        const cx = w / 2, cy = h / 2;
        for (let k = 1; k <= side * side; k++) {
          if (isP(k)) { primes++; ctx.fillStyle = level === "frontier" && isP(k + 2) ? C.pink : C.gold; ctx.fillRect(cx + x * cs, cy + y * cs, cs - 0.5, cs - 0.5); }
          x += dx; y += dy; if (++cnt === len) { cnt = 0; [dx, dy] = [dy, -dx]; if (++turns % 2 === 0) len++; }
        }
        ctx.fillStyle = C.coral; ctx.fillRect(cx, cy, cs, cs);
        out.innerHTML = `Ulam spiral: 1 in the centre (coral), counting outwards in a square spiral up to ${fmt(side * side)}. ${fmt(primes)} primes in gold. Notice the diagonal streaks: quadratics like 4n² + bn + c that hit many primes.` + (level === "frontier" ? " Pink: lower member of a twin prime pair." : "");
      };
      const fractions = (w, h) => {
        const g = gcd(a, b), steps = []; let x = Math.max(a, b), y = Math.min(a, b);
        while (y) { steps.push(`${x} = ${Math.floor(x / y)}×${y} + ${x % y}`); [x, y] = [y, x % y]; }
        text(ctx, `${a}/${b}  =  ${a / g}/${b / g}`, w / 2, 44, { size: 26, align: "center", weight: 700 });
        // bar picture: whole bars of b equal parts, a parts shaded; thick lines group parts in blocks of g
        const bw = w - 60, x0 = 30, bars = Math.max(1, Math.ceil(a / b)), bh = Math.min(50, (h * 0.45) / bars - 10);
        for (let r = 0; r < bars; r++) {
          const y0 = 80 + r * (bh + 10);
          for (let i = 0; i < b; i++) { const idx = r * b + i; ctx.fillStyle = idx < a ? C.gold : C.faint; ctx.fillRect(x0 + i * bw / b + 0.5, y0, bw / b - 1, bh); }
          ctx.strokeStyle = C.coral; ctx.lineWidth = 3;
          for (let i = 0; i <= b; i += g) { ctx.beginPath(); ctx.moveTo(x0 + i * bw / b, y0 - 4); ctx.lineTo(x0 + i * bw / b, y0 + bh + 4); ctx.stroke(); }
        }
        const ty = 80 + bars * (bh + 10) + 30;
        text(ctx, `Coral lines group the ${b} parts into ${b / g} blocks of ${g}.`, w / 2, ty, { size: 14, align: "center", color: C.dim });
        if (level !== "explorer") { text(ctx, "Euclid’s algorithm for gcd(" + a + ", " + b + "):", 30, ty + 34, { size: 14, color: C.sky }); steps.slice(0, 8).forEach((s, i) => text(ctx, s, 30, ty + 58 + i * 20, { size: 14 })); }
        const fp = n => { const f = []; for (let d = 2; n > 1; d++) while (n % d === 0) { f.push(d); n /= d; } return f.join("×") || "1"; };
        out.innerHTML = `gcd(${a}, ${b}) = <b>${g}</b>. Divide top and bottom by ${g}. Prime factors: ${a} = ${fp(a)}, ${b} = ${fp(b)}.`;
      };
      return (t, dt) => {
        const { w, h } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
        if (playing && mode === 0) { timer += dt; if (timer > (reduced ? 1.5 : 0.7)) { timer = 0; step(); } }
        elPlay.textContent = playing ? "Pause" : "Play";
        [sieve, spiral, fractions][mode](w, h);
      };
    });
  },

  // ---------------- Algebra: pan balance and quadratics ----------------
  balance(host, { level }) {
    return stage2d(host, api => {
      const { ctx, ui } = api;
      const deep = level === "scholar" || level === "frontier";
      let a = 3, b = 4, c = 19, x = 2, mode = 0, tilt = 0, qb = -2, qc = -3;
      let L = null; // current equation state: { k, m, r } meaning k·x + m = r
      const restart = () => { L = { k: a, m: b, r: c }; };
      ui.slider("a (boxes)", 1, 5, 1, a, v => { a = v; restart(); return v; }); const elA = last(ui);
      ui.slider("b (weights)", 0, 10, 1, b, v => { b = v; restart(); return v; }); const elB = last(ui);
      ui.slider("c (right side)", 0, 40, 1, c, v => { c = v; restart(); return v; }); const elC = last(ui);
      ui.slider("Your guess x", deep ? -10 : 0, 10, 0.5, x, v => { x = v; return v; });
      const e1 = ui.button("Subtract b from both sides", () => { L.r -= L.m; L.m = 0; });
      const e2 = ui.button("Divide both sides by a", () => { L.r /= L.k; L.k = 1; });
      const e3 = ui.button("Reset", restart);
      let elQB, elQC;
      if (deep) {
        ui.slider("Quadratic b", -10, 10, 1, qb, v => { qb = v; return v; }); elQB = last(ui);
        ui.slider("Quadratic c", -10, 10, 1, qc, v => { qc = v; return v; }); elQC = last(ui);
        ui.toggle(["Balance", "Quadratic"], i => { mode = i; [elB, elC, e1, e2, e3].forEach(e => show(e, i === 0)); [elQB, elQC].forEach(e => show(e, i === 1)); elA.querySelector("span").textContent = i ? "a (x² coefficient)" : "a (boxes)"; }, 0);
      }
      restart();
      const out = ui.readout();
      const f2 = v => Number.isInteger(v) ? String(v) : v.toFixed(2).replace(/0+$/, "");
      const pan = (cx, cy, items) => { // items: list of {w:size,label,color,neg}
        ctx.strokeStyle = C.dim; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - 70, cy); ctx.lineTo(cx + 70, cy); ctx.stroke();
        let px = cx - 64, row = 0;
        items.forEach(it => { if (px + it.w > cx + 66) { px = cx - 64; row++; } const y = it.neg ? cy - 90 - row * 20 : cy - it.h - row * 26;
          ctx.fillStyle = it.color; if (it.neg) { ctx.beginPath(); ctx.arc(px + 8, y, 8, 0, 7); ctx.fill(); ctx.strokeStyle = C.dim; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px + 8, y + 8); ctx.lineTo(px + 8, cy); ctx.stroke(); }
          else ctx.fillRect(px, y, it.w - 2, it.h);
          if (it.label) text(ctx, it.label, px + (it.w - 2) / 2, y + (it.neg ? 4 : it.h / 2 + 5), { size: 13, align: "center", weight: 700, color: C.bg });
          px += it.w; });
      };
      const units = v => { const items = [], n = Math.abs(v), whole = Math.floor(n + 1e-9);
        if (n > 24) return [{ w: 60, h: 30, color: v < 0 ? C.coral : C.sky, label: f2(v), neg: v < 0 }];
        for (let i = 0; i < whole; i++) items.push({ w: 16, h: 14, color: v < 0 ? C.coral : C.sky, neg: v < 0 });
        if (n - whole > 1e-6) items.push({ w: 34, h: 14, color: v < 0 ? C.coral : C.sky, label: f2(n - whole), neg: v < 0 });
        return items; };
      const balanceView = (w, h, dt) => {
        const left = L.k * x + L.m, right = L.r, target = clamp((right - left) * 0.04, -0.35, 0.35);
        tilt += (target - tilt) * Math.min(1, dt * (reduced ? 20 : 4));
        const cx = w / 2, cy = h * 0.42, arm = Math.min(w * 0.36, 220), ok = Math.abs(left - right) < 1e-9;
        ctx.fillStyle = C.faint; ctx.beginPath(); ctx.moveTo(cx - 40, h * 0.82); ctx.lineTo(cx + 40, h * 0.82); ctx.lineTo(cx, cy); ctx.fill();
        const lx = cx - arm * Math.cos(tilt), ly = cy - arm * Math.sin(tilt), rx = cx + arm * Math.cos(tilt), ry = cy + arm * Math.sin(tilt);
        ctx.strokeStyle = ok ? C.leaf : C.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(rx, ry); ctx.stroke();
        const panY = 70;
        [[lx, ly], [rx, ry]].forEach(([px, py]) => { ctx.strokeStyle = C.dim; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - 60, py + panY); ctx.moveTo(px, py); ctx.lineTo(px + 60, py + panY); ctx.stroke(); });
        const boxes = Array.from({ length: L.k }, () => ({ w: 30, h: 26, color: C.gold, label: "x" }));
        pan(lx, ly + panY, boxes.concat(units(L.m)));
        pan(rx, ry + panY, units(L.r));
        const eq = `${L.k === 1 ? "" : L.k}x${L.m ? " + " + f2(L.m) : ""} = ${f2(L.r)}`;
        text(ctx, eq, w / 2, 40, { size: 28, align: "center", weight: 700, color: ok ? C.leaf : C.ink });
        text(ctx, `with x = ${f2(x)}: left weighs ${f2(left)}, right weighs ${f2(right)}`, w / 2, h - 24, { size: 14, align: "center", color: C.dim });
        const sol = (c - b) / a;
        out.innerHTML = ok ? `<b>Balanced!</b> x = ${f2(x)} solves ${a}x + ${b} = ${c}.` : `${left > right ? "Left" : "Right"} side is heavier, so x = ${f2(x)} is ${left > right ? "too big" : "too small"}. ` + (L.k === 1 && L.m === 0 ? `The scale now says x = ${f2(sol)}.` : "Use the buttons to undo what was done to x.");
      };
      const quadView = (w, h) => {
        const A = a, B = qb, Cc = qc, D = B * B - 4 * A * Cc, S = Math.min(w, h) / 24, ox = w / 2, oy = h * 0.55;
        const X = v => ox + v * S, Y = v => oy - v * S;
        ctx.strokeStyle = C.faint; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, oy); ctx.lineTo(w, oy); ctx.moveTo(ox, 0); ctx.lineTo(ox, h); ctx.stroke();
        for (let k = -10; k <= 10; k += 5) if (k) text(ctx, String(k), X(k), oy + 16, { size: 12, align: "center", color: C.dim });
        ctx.strokeStyle = C.pink; ctx.lineWidth = 3; ctx.beginPath();
        for (let px = 0; px <= w; px += 2) { const v = (px - ox) / S, y = A * v * v + B * v + Cc; px ? ctx.lineTo(px, Y(y)) : ctx.moveTo(px, Y(y)); } ctx.stroke();
        const gy = A * x * x + B * x + Cc; ctx.fillStyle = Math.abs(gy) < 1e-9 ? C.leaf : C.gold; ctx.beginPath(); ctx.arc(X(x), Y(gy), 7, 0, 7); ctx.fill();
        ctx.strokeStyle = C.gold; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(X(x), oy); ctx.lineTo(X(x), Y(gy)); ctx.stroke(); ctx.setLineDash([]);
        const vx = -B / (2 * A); text(ctx, "vertex", X(vx), Y(A * vx * vx + B * vx + Cc) + (A > 0 ? 20 : -10), { size: 12, align: "center", color: C.dim });
        let roots = "";
        if (D >= 0) { const r1 = (-B - Math.sqrt(D)) / (2 * A), r2 = (-B + Math.sqrt(D)) / (2 * A); [r1, r2].forEach(r => { ctx.fillStyle = C.leaf; ctx.beginPath(); ctx.arc(X(r), oy, 6, 0, 7); ctx.fill(); }); roots = D ? `two real roots ${f2(+r1.toFixed(3))} and ${f2(+r2.toFixed(3))}` : `one double root ${f2(+r1.toFixed(3))}`; }
        else { const re = -B / (2 * A), im = Math.sqrt(-D) / (2 * A); roots = `no real roots; complex roots ${f2(+re.toFixed(3))} ± ${f2(+im.toFixed(3))}i`;
          if (level === "frontier") { const bx = w - 120, by = 90; ctx.strokeStyle = C.faint; ctx.strokeRect(bx - 60, by - 60, 120, 120); text(ctx, "ℂ", bx - 52, by - 44, { size: 13, color: C.dim }); ctx.beginPath(); ctx.moveTo(bx - 60, by); ctx.lineTo(bx + 60, by); ctx.moveTo(bx, by - 60); ctx.lineTo(bx, by + 60); ctx.stroke(); const s = 50 / Math.max(Math.abs(re), im, 1); [1, -1].forEach(sg => { ctx.fillStyle = C.lilac; ctx.beginPath(); ctx.arc(bx + re * s, by - sg * im * s, 5, 0, 7); ctx.fill(); }); } }
        text(ctx, `${A === 1 ? "" : A}x² ${B < 0 ? "−" : "+"} ${Math.abs(B)}x ${Cc < 0 ? "−" : "+"} ${Math.abs(Cc)} = 0`, 20, 34, { size: 22, weight: 700 });
        text(ctx, `discriminant b² − 4ac = ${D}`, 20, 58, { size: 14, color: C.sky });
        out.innerHTML = `x = (−b ± √(b² − 4ac)) / 2a gives ${roots}. Your guess x = ${f2(x)} gives ${f2(+gy.toFixed(3))}.` + (level === "frontier" ? " Degree 5 and up: no such formula in radicals exists (Abel–Ruffini)." : "");
      };
      return (t, dt) => { const { w, h } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h); mode ? quadView(w, h) : balanceView(w, h, dt); };
    });
  },
};
