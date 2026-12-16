// Interactive models for: groups (symmetry), chaos (lorenz), infinity (hilbert)
import { stage2d, C, clamp, text, arrow, reduced } from "./kit.js";

const SUP = ["", "", "²", "³", "⁴", "⁵", "⁶", "⁷", "⁸", "⁹", "¹⁰", "¹¹"];

export const models = {
  // ---------- Group theory: dihedral symmetries of a regular polygon ----------
  symmetry(host, { level }) {
    return stage2d(host, api => {
      const { ctx, ui } = api;
      const cols = [C.gold, C.coral, C.sky, C.leaf, C.pink, C.lilac];
      let n = 4, g = [0, 0], found, sel = null, anim = null, cells = [];
      // element (k,f): corner i -> (f ? -i : i) + k (mod n). Rotation R=(1,0), flip F=(0,1).
      const mod = a => ((a % n) + n) % n;
      const comp = (a, b) => [mod(a[0] + (a[1] ? -b[0] : b[0])), a[1] ^ b[1]]; // a after b
      const key = e => e[0] + 2 * n * e[1];
      const name = e => (e[0] === 0 ? (e[1] ? "" : "e") : "r" + SUP[e[0]]) + (e[1] ? "f" : "");
      const order = e => { let x = e, k = 1; while (key(x) !== 0) { x = comp(e, x); k++; } return k; };
      const cyclic = e => { const s = new Set([0]); let x = e; while (key(x) !== 0) { s.add(key(x)); x = comp(e, x); } return s; };
      const reset = m => { n = m; g = [0, 0]; found = new Map([[0, [0, 0]]]); sel = null; anim = null; };
      const move = (m, kind) => {
        if (anim) return; const before = g; g = comp(m, g); found.set(key(g), g);
        anim = { kind, t: reduced ? 1 : 0, before };
      };
      ui.button("Rotate ⟳", () => move([1, 0], "rot"));
      ui.button("Flip ⇋", () => move([0, 1], "flip"));
      ui.toggle(["Triangle", "Square", "Hexagon"], i => reset([3, 4, 6][i]), 1);
      ui.button("Reset", () => reset(n));
      const out = ui.readout();
      api.onDown = m => { for (const c of cells) if (m.x > c.x && m.x < c.x + c.s && m.y > c.y && m.y < c.y + c.s) sel = sel === c.k ? null : c.k; };
      const corner = (cx, cy, R, pos, rot = 0, sx = 1) => {
        const a = -Math.PI / 2 + (2 * Math.PI * pos) / n + rot; return [cx + R * Math.cos(a) * sx, cy + R * Math.sin(a)];
      };
      return (t, dt) => {
        const { w, h } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
        const stack = w < 560, showTable = level !== "explorer";
        const pw = stack ? w : w * 0.48, ph = stack ? h * 0.48 : h;
        const cx = pw / 2, cy = ph / 2 + 8, R = Math.min(pw, ph) * 0.32;
        // animation: draw the previous arrangement, rotated or squashed toward the new one
        let e = g, rot = 0, sx = 1;
        if (anim) {
          anim.t = Math.min(1, anim.t + dt * 1.6); const s = (1 - Math.cos(Math.PI * anim.t)) / 2;
          if (anim.t < 1) { e = anim.before; if (anim.kind === "rot") rot = (s * 2 * Math.PI) / n; else sx = Math.cos(Math.PI * s); }
          if (anim.kind === "flip" && anim.t >= 0.5) { e = g; sx = -Math.cos(Math.PI * s); }
          if (anim.t >= 1) anim = null;
        }
        ctx.setLineDash([5, 6]); ctx.strokeStyle = C.faint; ctx.lineWidth = 2; ctx.beginPath();
        for (let p = 0; p < n; p++) { const [x, y] = corner(cx, cy, R, p); p ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.closePath(); ctx.stroke(); ctx.setLineDash([]);
        ctx.beginPath(); ctx.moveTo(cx, cy - R * 1.25); ctx.lineTo(cx, cy + R * 1.25); ctx.strokeStyle = "rgba(255,158,199,.25)"; ctx.stroke();
        const pts = []; for (let i = 0; i < n; i++) pts[i] = corner(cx, cy, R, mod((e[1] ? -i : i) + e[0]), rot, sx);
        ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath();
        ctx.fillStyle = "rgba(245,155,255,.16)"; ctx.fill(); ctx.strokeStyle = "#f59bff"; ctx.lineWidth = 3; ctx.stroke();
        pts.forEach(([x, y], i) => {
          ctx.beginPath(); ctx.arc(x, y, Math.max(13, R * 0.13), 0, 7); ctx.fillStyle = cols[i]; ctx.fill();
          text(ctx, String(i + 1), x, y + 1, { size: Math.max(13, R * 0.13), color: C.bg, align: "center", weight: 800, base: "middle" });
        });
        text(ctx, `${found.size} of ${2 * n} symmetries found`, cx, 26, { size: 15, align: "center", weight: 700, color: found.size === 2 * n ? C.leaf : C.ink });
        const list = [...found.values()].sort((a, b) => key(a) - key(b));
        const gen = sel !== null ? found.get(sel) : level === "frontier" ? g : null;
        const hi = gen ? cyclic(gen) : null;
        cells = [];
        const ox = stack ? 10 : pw + 10, oy = stack ? ph + 6 : 40, aw = (stack ? w : w - pw) - 20, ah = (stack ? h - ph : h - 50) - 10;
        if (!showTable) {
          text(ctx, "Symmetries found:", ox, oy + 10, { size: 15, weight: 700 });
          const s = Math.min(70, aw / 4 - 8);
          list.forEach((el, j) => {
            const x = ox + (j % 4) * (s + 8), y = oy + 26 + Math.floor(j / 4) * (s + 22);
            ctx.strokeStyle = C.faint; ctx.strokeRect(x, y, s, s);
            for (let i = 0; i < n; i++) { const [px, py] = corner(x + s / 2, y + s / 2, s * 0.34, mod((el[1] ? -i : i) + el[0])); ctx.fillStyle = cols[i]; ctx.beginPath(); ctx.arc(px, py, s * 0.08, 0, 7); ctx.fill(); }
            text(ctx, el[1] ? "flip" : el[0] ? `turn ${(360 / n) * el[0]}°` : "do nothing", x + s / 2, y + s + 15, { size: 12, align: "center", color: C.dim });
          });
        } else {
          const m = list.length, s = Math.min(46, aw / (m + 1), ah / (m + 1.6)), fs = clamp(s * 0.42, 11, 16);
          text(ctx, "Cayley table: row, then column", ox, oy - 12 + (stack ? 14 : 0), { size: 13, color: C.dim });
          const ty = oy + (stack ? 22 : 0);
          const cell = (x, y, str, bg, col = C.ink) => {
            ctx.fillStyle = bg; ctx.fillRect(x + 1, y + 1, s - 2, s - 2);
            text(ctx, str, x + s / 2, y + s / 2 + 1, { size: fs, align: "center", base: "middle", color: col, weight: 600 });
          };
          cell(ox, ty, "∘", "transparent", C.dim);
          list.forEach((a, j) => {
            const k = key(a), on = hi?.has(k), tint = a[1] ? "rgba(255,122,87,.28)" : "rgba(111,211,255,.28)";
            cell(ox + (j + 1) * s, ty, name(a), on ? C.gold : tint, on ? C.bg : C.ink);
            cell(ox, ty + (j + 1) * s, name(a), on ? C.gold : tint, on ? C.bg : C.ink);
            cells.push({ x: ox + (j + 1) * s, y: ty, s, k }, { x: ox, y: ty + (j + 1) * s, s, k });
            list.forEach((b, i) => {
              const p = comp(b, a), both = hi?.has(k) && hi?.has(key(b)); // row a, then column b
              cell(ox + (i + 1) * s, ty + (j + 1) * s, name(p), both ? "rgba(255,207,90,.35)" : "rgba(241,238,252,.06)", found.has(key(p)) ? C.ink : C.dim);
            });
          });
          if (key(g) === key(list[0]) && m === 1) text(ctx, "Press Rotate or Flip to find more", ox, ty + 2 * s + 10, { size: 13, color: C.dim });
        }
        let s = `Current: <b>${name(g)}</b> (${g[1] ? "a flip" : g[0] ? "a rotation by " + (360 / n) * g[0] + "°" : "the identity"}).`;
        if (level !== "explorer") s += ` Blue = rotations, coral = flips. Order of ${name(g)}: <b>${order(g)}</b>.`;
        if (gen) s += ` Highlighted: the cyclic subgroup ⟨${name(gen)}⟩ of size ${hi.size}, which divides ${2 * n}.`;
        if (level === "scholar" || level === "frontier") s += " Click a header to pick a generator. The " + n + " rotations form a subgroup of index 2.";
        if (level === "frontier") s += ` D<sub>${n}</sub> has ${2 * n} elements; the Monster has about 8×10<sup>53</sup>.`;
        if (out.innerHTML !== s) out.innerHTML = s;
      };
    });
  },

  // ---------- Chaos: Lorenz attractor (projected) + logistic bifurcation ----------
  lorenz(host, { level }) {
    return stage2d(host, api => {
      const { ctx, ui } = api;
      const B = 8 / 3, cols = [C.gold, C.sky, C.coral], N = level === "frontier" ? 3 : 2;
      let rho = 28, sig = 10, mode = 0, paths, time, logd, ang = 0.6, drag = null, bif = null, hover = -1;
      const restart = () => { paths = Array.from({ length: N }, (_, i) => ({ p: [1 + i * 1e-4, 1, 1], trail: [] })); time = 0; logd = []; };
      const f = ([x, y, z]) => [sig * (y - x), x * (rho - z) - y, x * y - B * z];
      const rk4 = (p, h) => {
        const ad = (a, b, s) => a.map((v, i) => v + b[i] * s);
        const k1 = f(p), k2 = f(ad(p, k1, h / 2)), k3 = f(ad(p, k2, h / 2)), k4 = f(ad(p, k3, h));
        return p.map((v, i) => v + (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
      };
      const dist = () => { let m = 0; for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) m = Math.max(m, Math.hypot(...paths[i].p.map((v, k) => v - paths[j].p[k]))); return m; };
      ui.slider("ρ", 0, 40, 0.5, rho, v => { rho = v; return v.toFixed(1); });
      ui.slider("σ", 1, 20, 0.5, sig, v => { sig = v; return v.toFixed(1); });
      const rb = ui.button("Restart", restart);
      const vis = () => { rb.style.display = mode ? "none" : ""; ui.el.querySelectorAll(".sl").forEach(l => (l.style.display = mode ? "none" : "")); };
      restart();
      ui.toggle(["Lorenz", "Logistic"], i => { mode = i; vis(); }, 0);
      const out = ui.readout();
      api.onDown = m => (drag = { x: m.x, a: ang });
      api.onMove = m => { if (drag && api.mouse.down) ang = drag.a + (m.x - drag.x) * 0.01; hover = m.x; };
      api.onUp = () => (drag = null);
      api.onResize = () => (bif = null);
      const R0 = 2.5, R1 = 4, marks = [3, 3.449490, 3.544090, 3.564407, 3.568759], rInf = 3.569946;
      const period = r => { let x = 0.5; for (let i = 0; i < 3000; i++) x = r * x * (1 - x); const x0 = x; for (let p = 1; p <= 64; p++) { x = r * x * (1 - x); if (Math.abs(x - x0) < 1e-6) return p; } return 0; };
      return (t, dt) => {
        const { w, h } = api;
        if (mode === 1) {
          const L = 50, T = 30, W = w - L - 20, H = h - T - 50, X = r => L + ((r - R0) / (R1 - R0)) * W;
          if (!bif) {
            bif = document.createElement("canvas"); bif.width = w; bif.height = h; const b = bif.getContext("2d");
            b.fillStyle = C.bg; b.fillRect(0, 0, w, h); b.fillStyle = "rgba(157,140,255,.55)";
            for (let px = 0; px < W; px++) { const r = R0 + (px / W) * (R1 - R0); let x = 0.4; for (let i = 0; i < 400; i++) x = r * x * (1 - x); for (let i = 0; i < 250; i++) { x = r * x * (1 - x); b.fillRect(L + px, T + (1 - x) * H, 1, 1); } }
          }
          ctx.drawImage(bif, 0, 0, w, h);
          ctx.strokeStyle = C.faint; ctx.strokeRect(L, T, W, H);
          for (let r = 2.5; r <= 4.001; r += 0.25) text(ctx, r.toFixed(2), X(r), T + H + 18, { size: 12, align: "center", color: C.dim });
          text(ctx, "r (growth rate) →", L + W, T + H + 38, { size: 13, align: "right", color: C.dim });
          text(ctx, "long-run x", L - 8, T + 12, { size: 12, align: "right", color: C.dim });
          if (level !== "explorer") marks.forEach((r, i) => { if (level === "builder" && i > 2) return; ctx.strokeStyle = "rgba(255,207,90,.5)"; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(X(r), T); ctx.lineTo(X(r), T + H); ctx.stroke(); ctx.setLineDash([]); text(ctx, "r" + (i + 1), X(r) + 3, T + 14 + (i % 2) * 14, { size: 12, color: C.gold }); });
          let s = "Move the pointer across the diagram to read off r.";
          if (hover > L && hover < L + W) {
            const r = R0 + ((hover - L) / W) * (R1 - R0), p = period(r);
            ctx.strokeStyle = C.coral; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(hover, T); ctx.lineTo(hover, T + H); ctx.stroke();
            s = `r = <b>${r.toFixed(4)}</b>: ${p ? `settles into a cycle of period <b>${p}</b>` : "<b>chaos</b> (no short cycle)"}.`;
          }
          if (level === "scholar" || level === "frontier") s += " Period doubles at r = 3, 3.449, 3.544, 3.564, … and chaos starts near r∞ ≈ 3.5699.";
          if (level === "frontier") { const d = i => (marks[i + 1] - marks[i]) / (marks[i + 2] - marks[i + 1]); s += ` Gap ratios: ${d(0).toFixed(3)}, ${d(1).toFixed(3)}, ${d(2).toFixed(3)} → δ ≈ 4.669.`; }
          if (out.innerHTML !== s) out.innerHTML = s;
          return;
        }
        const steps = reduced ? 3 : 6;
        for (let k = 0; k < steps; k++) { for (const q of paths) { q.p = rk4(q.p, 0.005); q.trail.push(q.p); if (q.trail.length > 1600) q.trail.shift(); } time += 0.005; }
        const d = dist(); if (logd.length === 0 || time - logd[logd.length - 1][0] > 0.05) logd.push([time, Math.log10(Math.max(d, 1e-12))]);
        if (!drag && !reduced) ang += dt * 0.15;
        ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
        const sc = Math.min(w, h) / 62, cx = w / 2, cy = h / 2 + 25 * sc - 8, ca = Math.cos(ang), sa = Math.sin(ang);
        const P = ([x, y, z]) => [cx + (x * ca + y * sa) * sc, cy - z * sc];
        paths.forEach((q, i) => {
          ctx.strokeStyle = cols[i]; ctx.globalAlpha = 0.8; ctx.lineWidth = 1.5; ctx.beginPath();
          q.trail.forEach((p, j) => { const [x, y] = P(p); j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); ctx.globalAlpha = 1;
          const [x, y] = P(q.p); ctx.fillStyle = cols[i]; ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill();
        });
        text(ctx, "Drag sideways to turn", w - 12, 22, { size: 12, align: "right", color: C.dim });
        if (level === "scholar" || level === "frontier") {
          const gw = Math.min(230, w * 0.38), gh = 110, gx = 14, gy = 14, tm = 25;
          ctx.fillStyle = "rgba(8,9,32,.8)"; ctx.fillRect(gx, gy, gw, gh); ctx.strokeStyle = C.faint; ctx.strokeRect(gx, gy, gw, gh);
          const Y = v => gy + gh - 8 - ((v + 5) / 7) * (gh - 22), Xg = s => gx + 8 + (s / tm) * (gw - 16);
          ctx.strokeStyle = "rgba(255,207,90,.5)"; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(Xg(0), Y(-4)); ctx.lineTo(Xg(8.5), Y(-4 + 0.906 * 8.5 / Math.LN10)); ctx.stroke(); ctx.setLineDash([]);
          ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.beginPath();
          logd.forEach(([s, v], j) => { if (s > tm) return; const x = Xg(s), y = clamp(Y(v), gy, gy + gh); j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke();
          text(ctx, "log₁₀ distance vs time", gx + 8, gy + 14, { size: 12, color: C.dim });
          text(ctx, "slope λ≈0.9", gx + gw - 8, gy + 30, { size: 12, align: "right", color: C.gold });
        }
        const ds = d < 0.01 ? d.toExponential(1) : d.toFixed(d < 1 ? 3 : 1);
        let s = `${N} paths started 0.0001 apart. Distance now: <b>${ds}</b> (time ${time.toFixed(1)}).`;
        if (d > 5) s += " They have gone separate ways.";
        if (level !== "explorer") s += rho < 24.74 && rho > 1 ? " ρ is low: paths settle onto a resting point." : rho <= 1 ? " ρ ≤ 1: everything falls to the origin." : " ρ is high enough for chaos.";
        if (out.innerHTML !== s) out.innerHTML = s;
      };
    });
  },

  // ---------- Infinity: Hilbert's Hotel + Cantor's diagonal ----------
  hilbert(host, { level }) {
    return stage2d(host, api => {
      const { ctx, ui } = api;
      const NR = 32, primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31], gcol = [C.gold, C.sky, C.coral, C.leaf, C.pink, C.lilac, "#9d8cff", "#7fe3c4", "#ffa94d", "#a3c4ff", "#f7e28b"];
      let mode = 0, guests, anim = null, msg = "", rows, built, step, hiCell = null;
      const resetHotel = () => { guests = Array.from({ length: NR }, (_, i) => ({ room: i + 1, from: i + 1, g: 0, lab: i + 1, a: 1 })); anim = null; msg = "Every room is full. Rooms go on forever →"; };
      const go = (fn, arrivals, m) => {
        if (anim) return;
        for (const q of guests) { q.from = q.room; q.room = fn(q.room); q.a = 1; }
        guests = guests.filter(q => q.from <= NR);
        for (const a of arrivals) guests.push({ ...a, from: -1, a: 0 });
        anim = { t: reduced ? 1 : 0 }; msg = m;
      };
      const newRows = () => { rows = Array.from({ length: 8 }, () => Array.from({ length: 8 }, () => +(Math.random() < 0.5))); built = 0; step = 0; };
      const hotelBtns = [
        ui.button("1 new guest", () => go(n => n + 1, [{ room: 1, g: 1, lab: "new" }], "Guest in room n moves to room n + 1. Room 1 is free for the newcomer.")),
        ui.button("Bus of ∞", () => go(n => 2 * n, Array.from({ length: NR / 2 }, (_, j) => ({ room: 2 * j + 1, g: 1, lab: j + 1 })), "Guest in room n moves to room 2n. Passenger k takes odd room 2k − 1.")),
        ui.button("∞ buses", () => {
          const arr = []; for (let b = 1; b < primes.length; b++) for (let k = 1, r = primes[b]; r <= NR; k++, r *= primes[b]) arr.push({ room: r, g: b, lab: k });
          go(n => 2 ** Math.min(n, 40), arr, "Guest in room n goes to 2ⁿ. Bus k uses the k-th odd prime p: passenger j goes to pʲ. Rooms like 6, 10, 12 stay empty.");
        }),
        ui.button("Reset", resetHotel),
      ];
      const diagBtns = [ui.button("Step", () => { if (step < 8) step++; }), ui.button("New list", newRows)];
      ui.toggle(["Hotel", "Diagonal"], i => { mode = i; hotelBtns.forEach(b => (b.style.display = i ? "none" : "")); diagBtns.forEach(b => (b.style.display = i ? "" : "none")); }, 0);
      const out = ui.readout();
      resetHotel(); newRows();
      const halt = level === "frontier";
      const sym = v => (halt ? (v ? "H" : "∞") : String(v));
      let grid = null;
      api.onDown = m => {
        if (mode !== 1 || !grid) return;
        const c = Math.floor((m.x - grid.x) / grid.s), r = Math.floor((m.y - grid.y) / grid.s);
        if (r >= 0 && r < 8 && c >= 0 && c < 8) rows[r][c] ^= 1;
      };
      return (t, dt) => {
        const { w, h } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
        if (mode === 0) {
          const cw = w < 500 ? 4 : 8, rh = Math.ceil(NR / cw), s = Math.min((w - 40) / cw, (h - 140) / rh), ox = (w - s * cw) / 2, oy = 40;
          const pos = r => r < 1 ? [w / 2 + (r === -1 ? 0 : 0), h - 40] : r > NR ? [w + 30, oy + (rh * s) / 2] : [ox + ((r - 1) % cw) * s + s / 2, oy + Math.floor((r - 1) / cw) * s + s / 2];
          text(ctx, "Hilbert’s Hotel", 16, 26, { size: 16, weight: 700 });
          text(ctx, "→ ∞", w - 14, oy + rh * s + 22, { size: 16, align: "right", color: C.dim });
          for (let r = 1; r <= NR; r++) {
            const [x, y] = pos(r); ctx.strokeStyle = C.faint; ctx.lineWidth = 1.5; ctx.strokeRect(x - s / 2 + 3, y - s / 2 + 3, s - 6, s - 6);
            text(ctx, String(r), x - s / 2 + 8, y - s / 2 + 17, { size: 12, color: C.dim });
          }
          if (anim) anim.t = Math.min(1, anim.t + dt * 0.7);
          const e = anim ? (1 - Math.cos(Math.PI * anim.t)) / 2 : 1;
          for (const q of guests) {
            const [x1, y1] = q.from === -1 ? [w / 2 + ((q.room % 9) - 4) * 14, h - 30] : pos(q.from), [x2, y2] = pos(q.room);
            const x = x1 + (x2 - x1) * e, y = y1 + (y2 - y1) * e;
            const rad = Math.min(s * 0.26, 18);
            ctx.globalAlpha = q.room > NR ? 1 - e : q.from === -1 ? Math.min(1, e * 2) : 1;
            ctx.beginPath(); ctx.arc(x, y + 4, rad, 0, 7); ctx.fillStyle = gcol[q.g]; ctx.fill();
            text(ctx, String(q.lab), x, y + 5, { size: clamp(rad * 0.8, 11, 14), align: "center", base: "middle", color: C.bg, weight: 800 });
            ctx.globalAlpha = 1;
          }
          if (anim && anim.t >= 1) { guests = guests.filter(q => q.room <= NR); anim = null; }
          const empty = NR - guests.filter(q => q.room <= NR).length;
          let s2 = msg + (empty && !anim ? ` (${empty} of the first ${NR} rooms empty.)` : "");
          if (level === "frontier" || level === "scholar") s2 += " The infinitely many buses fit because a countable union of countable sets is countable.";
          if (out.innerHTML !== s2) out.innerHTML = s2;
        } else {
          const s = Math.min((w - 140) / 10, (h - 60) / 11, 52), gx = 100 + (w - 140 - s * 9) / 2, gy = 50;
          grid = { x: gx, y: gy, s };
          text(ctx, halt ? "Programs × inputs (H = halts, ∞ = runs forever)" : "A list of infinite rows of 0s and 1s", 16, 26, { size: 15, weight: 700 });
          for (let c = 0; c < 8; c++) text(ctx, halt ? "in " + (c + 1) : String(c + 1), gx + c * s + s / 2, gy - 8, { size: 12, align: "center", color: C.dim });
          text(ctx, "…", gx + 8 * s + s / 2, gy - 8, { size: 13, align: "center", color: C.dim });
          for (let r = 0; r < 8; r++) {
            text(ctx, halt ? "P" + (r + 1) : "row " + (r + 1), gx - 10, gy + r * s + s / 2 + 5, { size: 13, align: "right", color: C.dim });
            for (let c = 0; c < 8; c++) {
              const diag = r === c, done = diag && r < step, cur = diag && r === step - 1;
              ctx.fillStyle = cur ? "rgba(255,207,90,.45)" : done ? "rgba(255,207,90,.22)" : diag ? "rgba(255,207,90,.08)" : "rgba(241,238,252,.05)";
              ctx.fillRect(gx + c * s + 1, gy + r * s + 1, s - 2, s - 2);
              text(ctx, sym(rows[r][c]), gx + c * s + s / 2, gy + r * s + s / 2 + 1, { size: s * 0.42, align: "center", base: "middle", weight: diag ? 800 : 500, color: diag ? C.gold : C.ink });
            }
            text(ctx, "…", gx + 8 * s + s / 2, gy + r * s + s / 2 + 5, { size: 14, align: "center", color: C.dim });
          }
          text(ctx, "⋮", gx + s * 4, gy + 8 * s + 18, { size: 16, align: "center", color: C.dim });
          const ny = gy + 8 * s + 30;
          text(ctx, halt ? "D" : "new", gx - 10, ny + s / 2 + 5, { size: 14, align: "right", color: C.coral, weight: 700 });
          for (let c = 0; c < 8; c++) {
            ctx.strokeStyle = C.coral; ctx.lineWidth = 2; ctx.strokeRect(gx + c * s + 2, ny + 2, s - 4, s - 4);
            if (c < step) text(ctx, sym(1 - rows[c][c]), gx + c * s + s / 2, ny + s / 2 + 1, { size: s * 0.42, align: "center", base: "middle", weight: 800, color: C.coral });
          }
          if (step > 0 && step <= 8) { const c = step - 1; arrow(ctx, gx + c * s + s / 2, gy + c * s + s * 0.85, gx + c * s + s / 2, ny - 2, "rgba(255,122,87,.7)", 2); }
          let s2 = step === 0 ? "Press ‘Step’ to build a new row by flipping the diagonal, one digit at a time." :
            step < 8 ? `Digit ${step}: row ${step} has ${sym(rows[step - 1][step - 1])} in position ${step}, so the new row gets ${sym(1 - rows[step - 1][step - 1])}.` :
            "The new row differs from row n at position n, for every n. It is not on the list!";
          if (level !== "explorer") s2 += " Click any digit to change the list: the new row still escapes.";
          if (halt) s2 += " D does the opposite of Pn on input n, so no program on the list is D: no halting decider exists.";
          if (out.innerHTML !== s2) out.innerHTML = s2;
        }
      };
    });
  },
};
