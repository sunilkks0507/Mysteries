// Computation theory: P vs NP, Turing machines, complexity classes, busy beavers.
import { stage2d, C, text, arrow, rnd, clamp, fmt } from "../kit.js";

const COLS = [C.coral, C.sky, C.leaf];
const timeStr = s => s < 1e-3 ? `${(s * 1e6).toFixed(1)} microseconds` : s < 1 ? `${(s * 1000).toFixed(1)} ms` : s < 120 ? `${s.toFixed(1)} seconds` : s < 7200 ? `${(s / 60).toFixed(0)} minutes` : s < 172800 ? `${(s / 3600).toFixed(0)} hours` : s < 3.15e7 * 2 ? `${(s / 86400).toFixed(0)} days` : s < 3.15e10 ? `${fmt(Math.round(s / 3.15e7))} years` : `${(s / 3.15e7).toExponential(1)} years`;
const sup = n => String(n).split("").map(c => "⁰¹²³⁴⁵⁶⁷⁸⁹"[c]).join("");

// ───────── Explorer: colour the map (easy to check, hard to solve) ─────────
function mapPuzzle(host) {
  return stage2d(host, api => {
    const { ctx, ui } = api;
    let nodes = [], edges = [], col = [], brute = null, msg = "", nMore = 30;
    const deal = () => {
      const N = 9; nodes = []; const hidden = [];
      for (let i = 0; i < N; i++) { const gx = i % 3, gy = (i / 3) | 0; nodes.push({ x: (gx + 0.5) / 3 + rnd(-0.08, 0.08), y: (gy + 0.5) / 3 + rnd(-0.08, 0.08), name: "ABCDEFGHI"[i] }); hidden.push((Math.random() * 3) | 0); }
      edges = [];
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
        const a = i % 3, b = (i / 3) | 0, c = j % 3, d = (j / 3) | 0, near = Math.abs(a - c) <= 1 && Math.abs(b - d) <= 1;
        const diag = Math.abs(a - c) === 1 && Math.abs(b - d) === 1;
        if (near && hidden[i] !== hidden[j] && (!diag || (a < c) === (b < d) ? !diag || Math.random() < 0.6 : false)) edges.push([i, j]);
      }
      col = nodes.map(() => -1); brute = null; msg = "Tap a country to change its colour.";
    };
    deal();
    ui.button("New map", deal);
    ui.button("Check my map", () => {
      const t0 = performance.now(); let bad = 0, blank = 0;
      for (let k = 0; k < 200; k++) { bad = 0; blank = 0; for (const [i, j] of edges) if (col[i] >= 0 && col[i] === col[j]) bad++; for (const c of col) if (c < 0) blank++; }
      const ms = (performance.now() - t0) / 200;
      msg = blank ? `${blank} countries still blank. ` : bad ? `${bad} borders clash. ` : "Perfect map! ";
      msg += `Checking all ${edges.length} borders took about ${ms < 0.001 ? "0.001" : ms.toFixed(3)} ms.`;
    });
    ui.button("Let the computer guess", () => { brute = { k: 0, done: false }; col = nodes.map(() => 0); });
    ui.slider("If the map had n countries", 10, 80, 1, 30, v => { nMore = v; return `3${sup(v)} tries ≈ ${timeStr(3 ** v / 1e9)}`; });
    const r = ui.readout();
    const pos = () => {
      const s = Math.min(api.w - 20, api.h - 60), ox = (api.w - s) / 2, oy = 34;
      return nodes.map(n => ({ x: ox + n.x * s, y: oy + n.y * s, r: clamp(s * 0.085, 16, 34) }));
    };
    api.onDown = m => {
      if (brute && !brute.done) return;
      pos().forEach((p, i) => { if (Math.hypot(m.x - p.x, m.y - p.y) < p.r + 6) col[i] = col[i] >= 2 ? -1 : col[i] + 1; });
    };
    return (t, dt) => {
      const { w, h } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
      if (brute && !brute.done) {
        brute.k += dt * 120;
        const k = Math.min(3 ** 9 - 1, brute.k | 0); let x = k; col = nodes.map(() => { const c = x % 3; x = (x / 3) | 0; return c; });
        if (edges.every(([i, j]) => col[i] !== col[j])) { brute.done = true; msg = `Found one after ${fmt(k + 1)} guesses out of ${fmt(3 ** 9)} possible maps.`; }
        else msg = `Guessing... try ${fmt(k + 1)} of ${fmt(3 ** 9)}`;
      }
      const P = pos();
      text(ctx, "Colour the map: neighbours must be different colours", w / 2, 20, { align: "center", weight: 700, size: w < 420 ? 12 : 15 });
      for (const [i, j] of edges) {
        const clash = col[i] >= 0 && col[i] === col[j];
        ctx.strokeStyle = clash ? C.red : C.faint; ctx.lineWidth = clash ? 5 : 3;
        ctx.beginPath(); ctx.moveTo(P[i].x, P[i].y); ctx.lineTo(P[j].x, P[j].y); ctx.stroke();
      }
      P.forEach((p, i) => {
        ctx.fillStyle = col[i] < 0 ? "rgba(243,236,224,.08)" : COLS[col[i]];
        ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath();
        for (let a = 0; a <= 12; a++) { const ang = a / 12 * Math.PI * 2, rr = p.r * (1 + 0.12 * Math.sin(ang * 3 + i)); ctx.lineTo(p.x + rr * Math.cos(ang), p.y + rr * Math.sin(ang)); }
        ctx.closePath(); ctx.fill(); ctx.stroke();
        text(ctx, nodes[i].name, p.x, p.y + 1, { align: "center", base: "middle", weight: 800, size: 15, color: col[i] < 0 ? C.ink : "#10140f" });
      });
      r.textContent = `${msg}  Lines are borders. With 3 colours and ${nodes.length} countries there are 3${sup(9)} = ${fmt(3 ** 9)} ways to colour. With ${nMore} countries: ${fmt(3 ** nMore > 1e15 ? 0 : 3 ** nMore) === "0" ? (3 ** nMore).toExponential(1) : fmt(3 ** nMore)}.`;
    };
  });
}

// ───────── Builder: Turing machine ─────────
const PROGS = [
  { name: "Add 1 (binary)", start: "seek", rules: [
    ["seek", "0", "0", "R", "seek"], ["seek", "1", "1", "R", "seek"], ["seek", "_", "_", "L", "carry"],
    ["carry", "1", "0", "L", "carry"], ["carry", "0", "1", "L", "done"], ["carry", "_", "1", "L", "done"]] },
  { name: "Flip every bit", start: "flip", rules: [
    ["flip", "0", "1", "R", "flip"], ["flip", "1", "0", "R", "flip"], ["flip", "_", "_", "L", "done"]] },
];
function turing(host) {
  return stage2d(host, api => {
    const { ctx, ui } = api;
    let prog = 0, tape, head, state, steps, running = false, acc = 0, num = 11, last = -1, scroll = 0;
    const load = () => { const b = num.toString(2); tape = {}; [...b].forEach((c, i) => (tape[i] = c)); head = 0; state = PROGS[prog].start; steps = 0; last = -1; running = false; scroll = 0; };
    const read = i => tape[i] ?? "_";
    const step = () => {
      if (state === "done") { running = false; return; }
      const R = PROGS[prog].rules, k = R.findIndex(r => r[0] === state && r[1] === read(head));
      if (k < 0) { state = "done"; return; }
      const [, , wr, mv, nx] = R[k]; last = k;
      if (wr === "_") delete tape[head]; else tape[head] = wr;
      head += mv === "R" ? 1 : -1; state = nx; steps++;
    };
    const value = () => { const ks = Object.keys(tape).map(Number); if (!ks.length) return 0; const lo = Math.min(...ks), hi = Math.max(...ks); let s = ""; for (let i = lo; i <= hi; i++) s += read(i) === "_" ? "0" : read(i); return parseInt(s, 2); };
    ui.toggle(PROGS.map(p => p.name), i => { prog = i; load(); });
    ui.slider("Number on the tape", 0, 63, 1, 11, v => { num = v; load(); return `${v} = ${v.toString(2)}₂`; });
    ui.button("Step", step);
    const runB = ui.button("Run", () => { if (state === "done") load(); running = !running; });
    ui.button("Reset", load);
    const r = ui.readout();
    load();
    return (t, dt) => {
      const { w, h } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
      if (running) { acc += dt; if (acc > 0.45) { acc = 0; step(); } }
      runB.textContent = running ? "Pause" : "Run";
      const cw = clamp(w / 13, 26, 44), ty = 46;
      scroll += (head - scroll) * Math.min(1, dt * 8);
      text(ctx, "TAPE", 12, 22, { color: C.dim, size: 11, weight: 700 });
      for (let i = Math.floor(scroll) - 9; i <= Math.ceil(scroll) + 9; i++) {
        const x = w / 2 + (i - scroll) * cw - cw / 2; if (x < -cw || x > w) continue;
        const s = read(i);
        ctx.fillStyle = i === head ? "rgba(255,207,90,.22)" : "rgba(243,236,224,.06)"; ctx.fillRect(x + 2, ty, cw - 4, cw);
        ctx.strokeStyle = i === head ? C.gold : C.faint; ctx.lineWidth = 2; ctx.strokeRect(x + 2, ty, cw - 4, cw);
        text(ctx, s === "_" ? "·" : s, x + cw / 2, ty + cw / 2 + 1, { align: "center", base: "middle", size: cw * 0.5, weight: 800, color: s === "_" ? C.dim : C.ink });
      }
      // head
      const hx = w / 2 + (head - scroll) * cw, hy = ty + cw + 8;
      ctx.fillStyle = C.gold; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx - 10, hy + 14); ctx.lineTo(hx + 10, hy + 14); ctx.fill();
      text(ctx, `head · state: ${state}`, hx, hy + 30, { align: "center", color: state === "done" ? C.leaf : C.gold, weight: 700, size: 13 });
      // rule table
      const R = PROGS[prog].rules, top = hy + 52, narrow = w < 560, tw = narrow ? w - 24 : w * 0.55, rh = clamp((h - top - 10) / (R.length + 1), 16, 26);
      text(ctx, "RULES  (state, read) → (write, move, next state)", 12, top, { color: C.dim, size: 11, weight: 700 });
      R.forEach((rule, k) => {
        const y = top + 8 + k * rh, on = rule[0] === state && rule[1] === read(head);
        ctx.fillStyle = on ? "rgba(255,207,90,.18)" : k === last ? "rgba(61,220,132,.10)" : "transparent"; ctx.fillRect(10, y, tw, rh - 3);
        text(ctx, `${rule[0]}, ${rule[1] === "_" ? "blank" : rule[1]}  →  write ${rule[2] === "_" ? "blank" : rule[2]}, move ${rule[3]}, go to ${rule[4]}`, 16, y + rh / 2, { base: "middle", size: clamp(rh * 0.55, 10, 13), color: on ? C.gold : C.ink });
      });
      // state diagram
      if (!narrow || h - (top + 8 + R.length * rh) > 90) {
        const st = [...new Set(R.flatMap(r => [r[0], r[4]]))];
        const dx = narrow ? 12 : w * 0.6, dw = narrow ? w - 24 : w * 0.38, dy = narrow ? top + 16 + R.length * rh : top + 10, dh = narrow ? h - dy - 6 : Math.min(150, h - dy - 6);
        st.forEach((s, i) => {
          const x = dx + dw * (i + 0.5) / st.length, y = dy + dh / 2, rr = clamp(dh * 0.25, 14, 30);
          if (i < st.length - 1) arrow(ctx, x + rr, y, dx + dw * (i + 1.5) / st.length - rr - 2, y, C.dim, 1.5);
          ctx.strokeStyle = s === state ? C.gold : C.faint; ctx.lineWidth = s === state ? 3 : 1.5; ctx.fillStyle = s === state ? "rgba(255,207,90,.15)" : "rgba(243,236,224,.04)";
          ctx.beginPath(); ctx.arc(x, y, rr, 0, 7); ctx.fill(); ctx.stroke();
          if (s === "done") { ctx.beginPath(); ctx.arc(x, y, rr - 4, 0, 7); ctx.stroke(); }
          text(ctx, s, x, y + 1, { align: "center", base: "middle", size: 11, weight: 700, color: s === state ? C.gold : C.ink });
        });
      }
      r.textContent = `Steps: ${steps}. Tape now reads ${value()} in decimal. ${state === "done" ? "Halted: the machine has finished." : "Each step: read one symbol, look up the rule, write, move one cell, switch state."}`;
    };
  });
}

// ───────── Scholar: complexity zoo + brute-force explosion ─────────
const ZOO = {
  P: ["P", "Solvable in polynomial time.", "Sorting, shortest paths (Dijkstra), primality testing (AKS, 2002), linear programming, 2-SAT, matching."],
  NP: ["NP", "Yes-answers have certificates checkable in polynomial time.", "Contains P. Also factoring (decision version) and graph isomorphism, neither known to be in P nor NP-complete."],
  NPC: ["NP-complete", "In NP, and every NP problem reduces to it.", "SAT (Cook 1971, Levin 1973), 3-colouring, subset sum, Hamiltonian cycle, clique, Sudoku (n×n). Karp listed 21 in 1972."],
  NPH: ["NP-hard", "At least as hard as everything in NP (may not be in NP).", "Travelling salesman optimisation, and even the halting problem, which is undecidable."],
  PSPACE: ["PSPACE", "Solvable with polynomial memory, any amount of time.", "True quantified Boolean formulas (TQBF), generalised geography, Sokoban. Contains NP."],
  EXP: ["EXP", "Solvable in time 2^poly(n).", "Generalised chess and Go on n×n boards are EXP-complete. P ≠ EXP is proven (time hierarchy theorem)."],
};
function zoo(host) {
  return stage2d(host, api => {
    const { ctx, ui } = api;
    let sel = "NPC", n = 30, world = 0, hover = null;
    ui.toggle(["If P ≠ NP", "If P = NP"], i => (world = i));
    ui.slider("SAT variables n", 1, 100, 1, 30, v => { n = v; return `2${sup(v)} assignments`; });
    const r = ui.readout();
    const geo = () => {
      const narrow = api.w < 620, dw = narrow ? api.w : api.w * 0.56, dh = narrow ? api.h * 0.58 : api.h;
      const cx = dw / 2, cy = dh / 2 + 6, R = Math.min(dw * 0.47, dh * 0.47);
      return { narrow, dw, dh, cx, cy, R };
    };
    // which region is at point (innermost first)
    const hit = (x, y) => {
      const { cx, cy, R } = geo(), d = (rx, ry, ox = 0, oy = 0) => ((x - cx - ox) / rx) ** 2 + ((y - cy - oy) / ry) ** 2;
      if (world === 0) {
        if (d(R * 0.3, R * 0.25, -R * 0.25, R * 0.25) < 1) return "P";
        if (d(R * 0.22, R * 0.2, R * 0.22, -R * 0.02) < 1) return "NPC";
        if (d(R * 0.6, R * 0.5, 0, R * 0.12) < 1) return "NP";
      } else if (d(R * 0.6, R * 0.5, 0, R * 0.12) < 1) return "P";
      if (x > cx + R * 0.05 && y < cy + R * 0.1 && d(R * 0.75, R * 0.7, R * 0.4, -R * 0.35) < 1) return "NPH";
      if (d(R * 0.8, R * 0.72, 0, R * 0.08) < 1) return "PSPACE";
      if (d(R, R * 0.9) < 1) return "EXP";
      return null;
    };
    api.onDown = m => { const k = hit(m.x, m.y); if (k) sel = k; };
    api.onMove = m => (hover = hit(m.x, m.y));
    const ell = (cx, cy, rx, ry, stroke, fill, label, lx, ly, on) => {
      ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, 7); ctx.fillStyle = fill; ctx.fill();
      ctx.strokeStyle = stroke; ctx.lineWidth = on ? 3.5 : 1.8; ctx.stroke();
      text(ctx, label, lx, ly, { align: "center", base: "middle", weight: 800, size: 13, color: stroke });
    };
    return () => {
      const { w, h } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
      const { narrow, dw, dh, cx, cy, R } = geo(), on = k => sel === k || hover === k;
      ell(cx, cy, R, R * 0.9, C.lilac, "rgba(231,179,255,.05)", "EXP", cx, cy - R * 0.8, on("EXP"));
      ell(cx, cy + R * 0.08, R * 0.8, R * 0.72, C.sky, "rgba(111,211,255,.06)", "PSPACE", cx - R * 0.45, cy - R * 0.45, on("PSPACE"));
      // NP-hard: open region upper right
      ctx.save(); ctx.beginPath(); ctx.ellipse(cx + R * 0.4, cy - R * 0.35, R * 0.75, R * 0.7, 0, 0, 7); ctx.clip();
      ctx.beginPath(); ctx.rect(cx + R * 0.05, 0, w, cy + R * 0.1); ctx.fillStyle = on("NPH") ? "rgba(255,93,93,.18)" : "rgba(255,93,93,.08)"; ctx.fill(); ctx.restore();
      text(ctx, "NP-hard", Math.min(cx + R * 0.75, dw - 30), cy - R * 0.62, { align: "center", weight: 800, size: 13, color: C.red });
      if (world === 0) {
        ell(cx, cy + R * 0.12, R * 0.6, R * 0.5, C.amber, "rgba(255,176,0,.07)", "NP", cx - R * 0.05, cy - R * 0.22, on("NP"));
        ell(cx - R * 0.25, cy + R * 0.25, R * 0.3, R * 0.25, C.green, "rgba(61,220,132,.12)", "P", cx - R * 0.25, cy + R * 0.25, on("P"));
        ell(cx + R * 0.22, cy - R * 0.02, R * 0.22, R * 0.2, C.coral, "rgba(255,122,87,.2)", "NP-c", cx + R * 0.22, cy - R * 0.02, on("NPC"));
      } else {
        ell(cx, cy + R * 0.12, R * 0.6, R * 0.5, C.green, "rgba(61,220,132,.1)", "P = NP = NP-complete*", cx, cy + R * 0.12, on("P"));
      }
      text(ctx, "Tap a class", 8, 16, { size: 11, color: C.dim });
      // explosion chart
      const gx = narrow ? 34 : dw + 38, gy = narrow ? dh + 18 : 30, gw = narrow ? w - 46 : w - dw - 50, gh = narrow ? h - dh - 40 : h - 70;
      if (gh > 40) {
        const lmax = 60;
        ctx.strokeStyle = C.faint; ctx.lineWidth = 1; ctx.strokeRect(gx, gy, gw, gh);
        [0, 20, 40, 60].forEach(e => { const y = gy + gh - gh * e / lmax; text(ctx, `10${sup(e)}`, gx - 4, y + 3, { align: "right", size: 9, color: C.dim }); });
        text(ctx, "steps (log scale) vs n", gx + 4, gy + 12, { size: 10, color: C.dim });
        const curve = (f, c, lab) => {
          ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.beginPath();
          for (let i = 1; i <= 100; i++) { const v = Math.min(lmax, f(i)); ctx.lineTo(gx + gw * (i - 1) / 99, gy + gh - gh * v / lmax); }
          ctx.stroke(); text(ctx, lab, gx + gw - 4, gy + gh - gh * Math.min(lmax, f(100)) / lmax + (f(100) > 55 ? 14 : -5), { align: "right", size: 11, color: c, weight: 700 });
        };
        curve(i => 3 * Math.log10(i), C.green, "n³");
        curve(i => i * Math.log10(2), C.red, "2ⁿ (brute-force SAT)");
        const x = gx + gw * (n - 1) / 99; ctx.strokeStyle = C.gold; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x, gy + gh); ctx.stroke(); ctx.setLineDash([]);
        text(ctx, `n=${n}`, x, gy + gh + 13, { align: "center", size: 11, color: C.gold });
      }
      const z = ZOO[sel];
      r.textContent = `${z[0]}: ${z[1]} Examples: ${z[2]}   |   SAT with n=${n}: brute force tries 2${sup(n)} = ${n <= 50 ? fmt(2 ** n) : (2 ** n).toExponential(2)} assignments ≈ ${timeStr(2 ** n / 1e9)} at a billion per second, while an n³ algorithm would need ${fmt(n ** 3)} steps.${world ? "  (*If P = NP, every nontrivial problem in P would be NP-complete under polynomial reductions.)" : ""}`;
    };
  });
}

// ───────── Frontier: busy beaver race ─────────
const BB = [
  { n: 2, m: "1RB1LB_1LA1RZ", S: "6", note: "S(2) = 6 steps, Σ(2) = 4 ones (Radó, 1962)." },
  { n: 3, m: "1RB1RZ_1LB0RC_1LC1LA", S: "21", note: "S(3) = 21 steps (Lin and Radó, 1965)." },
  { n: 4, m: "1RB1LB_1LA0LC_1RZ1LD_1RD0RA", S: "107", note: "S(4) = 107 steps, Σ(4) = 13 ones (Brady, 1983)." },
  { n: 5, m: "1RB1LC_1RC1RB_1RD0LE_1LA1LD_1RZ0LA", S: "47,176,870", note: "S(5) = 47,176,870 steps, 4,098 ones. Champion found by Marxen and Buntrock (1989); proven optimal by the bbchallenge collaboration in 2024, checked in Coq." },
];
function beaver(host) {
  return stage2d(host, api => {
    const { ctx, ui } = api;
    const N = 40000; let which = 3, T, tape, head, q, steps, halted, lo, hi, playing = true, speed = 1;
    const load = () => {
      T = BB[which].m.split("_").map(s => [s.slice(0, 3), s.slice(3, 6)]);
      tape = new Uint8Array(N); head = N / 2; q = 0; steps = 0; halted = false; lo = hi = head;
    };
    const run = k => {
      let h = head, s = q, c = 0;
      while (c < k && s >= 0) { const t = T[s][tape[h]]; tape[h] = t.charCodeAt(0) - 48; h += t.charCodeAt(1) === 82 ? 1 : -1; s = t.charCodeAt(2) === 90 ? -1 : t.charCodeAt(2) - 65; c++; if (h < lo) lo = h; if (h > hi) hi = h; }
      head = h; q = s; steps += c; if (s < 0) halted = true;
    };
    ui.toggle(BB.map(b => `BB(${b.n})`), i => { which = i; load(); });
    ui.slider("Speed", 0, 6, 1, 1, v => { speed = v; return ["pause", "slow", "×10", "×1k", "×100k", "×1M", "max"][v]; });
    ui.button("Restart", load);
    const r = ui.readout();
    load();
    let acc = 0;
    return (t, dt) => {
      const { w, h } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
      if (!halted && speed > 0) {
        if (speed === 1) { acc += dt; if (acc > 0.25) { acc = 0; run(1); } }
        else run([0, 0, 1, 17, 1700, 17000, 2.5e6][speed] * (speed === 2 ? 1 : 1));
      }
      const b = BB[which];
      text(ctx, `${b.n}-state busy beaver champion`, 12, 22, { weight: 800, size: 15, color: C.gold });
      text(ctx, `state ${halted ? "HALT" : "ABCDE"[q]}   steps ${fmt(steps)}   ones ${fmt(countOnes())}`, 12, 44, { size: 13, color: halted ? C.leaf : C.ink });
      // zoomed tape around head
      const cw = clamp(w / 31, 9, 24), ty = 62;
      for (let i = -15; i <= 15; i++) {
        const x = w / 2 + i * cw - cw / 2, v = tape[head + i];
        ctx.fillStyle = v ? C.gold : "rgba(243,236,224,.07)"; ctx.fillRect(x + 1, ty, cw - 2, cw);
        if (i === 0) { ctx.strokeStyle = C.coral; ctx.lineWidth = 2; ctx.strokeRect(x, ty - 2, cw, cw + 4); }
      }
      // whole visited tape as a strip
      const sy = ty + cw + 26, sh = Math.max(20, h - sy - 70);
      text(ctx, `whole tape visited: ${fmt(hi - lo + 1)} cells`, 12, sy - 8, { size: 11, color: C.dim });
      const span = hi - lo + 1, cols = Math.max(1, Math.floor(w - 24));
      for (let x = 0; x < cols; x++) {
        const a = lo + Math.floor(x * span / cols), e = Math.max(a + 1, lo + Math.floor((x + 1) * span / cols));
        let s = 0; for (let i = a; i < e; i++) s += tape[i];
        const f = s / (e - a); if (f > 0) { ctx.fillStyle = `rgba(255,207,90,${0.25 + 0.75 * f})`; ctx.fillRect(12 + x, sy, 1.2, sh); }
      }
      const hx = 12 + (head - lo) / span * cols; ctx.fillStyle = C.coral; ctx.fillRect(hx - 1, sy - 4, 2, sh + 8);
      // table
      const ty2 = sy + sh + 18;
      text(ctx, `Rules: ${b.m.replace(/_/g, "  ")}`, 12, ty2, { size: clamp(w / 48, 9, 12), color: C.dim });
      text(ctx, "BB(6): unknown. A 2025 machine runs longer than 2↑↑↑5 steps.", 12, ty2 + 18, { size: clamp(w / 48, 9, 12), color: C.lilac });
      r.textContent = `${b.note} ${halted ? `Halted after ${fmt(steps)} steps. Every other ${b.n}-state machine either halts sooner or runs forever, and proving which is which is the hard part.` : "Running... no general program can tell, for every machine, whether it will ever stop (Turing, 1936)."}`;
    };
    function countOnes() { let s = 0; for (let i = lo; i <= hi; i++) s += tape[i]; return s; }
  });
}

export default {
  id: "computation-theory",
  title: "Computation theory: P vs NP",
  icon: "P?",
  color: "#ffb000",
  hook: "Some puzzles take a second to check but longer than the age of the universe to solve. Nobody knows if there is a shortcut, and there is a million-dollar prize for finding out.",
  levels: {
    explorer: {
      headline: "Easy to check, hard to find",
      story: [
        "Imagine a friend hands you a finished jigsaw puzzle and asks: is this done right? You can tell in a glance. Now imagine they hand you a box of 1,000 loose pieces. Finding the answer takes hours. Checking an answer is fast. Finding one can be slow.",
        "Computer scientists study this difference. Some problems are like counting sweets in a jar: a computer finishes them quickly even when they get big. Others are like the jigsaw: if someone shows you an answer, you can check it fast, but nobody knows a fast way to find it.",
        "Colouring a map is one of these puzzles. Countries that share a border must get different colours, and you only have three colours. With a few countries you can do it by trial and error. With hundreds, the number of ways to try grows so fast that even every computer on Earth working together could not test them all.",
        "The big question is this: is every puzzle that is easy to check also secretly easy to solve, if only we were clever enough? This is called P versus NP. Nobody knows the answer, and whoever proves it either way wins a prize of one million dollars.",
      ],
      analogy: "Checking a puzzle is like checking that a key opens a lock: one twist. Solving it is like finding that key in a mountain of a billion keys.",
      ideas: [
        "Checking an answer can be much faster than finding one.",
        "Some puzzles get harder incredibly fast as they grow, because the number of guesses multiplies with every new piece.",
        "Nobody knows if there is always a clever shortcut. That mystery is called P vs NP.",
        "Your bank and your messages stay safe partly because some puzzles really do seem hard.",
      ],
      tryIt: "Tap the countries to colour them so no two neighbours match, then press Check to see how fast checking is. Then let the computer guess and watch how many tries it needs. Move the slider to see what happens with bigger maps.",
      quiz: [
        { q: "A friend gives you a filled-in Sudoku. What is usually quicker?", options: ["Solving a fresh Sudoku", "Checking their answer", "They take exactly the same time", "Neither can be done"], answer: 1, why: "You just check each row, column and box. Finding the answer from scratch is the slow part." },
        { q: "Each new country in the map can be one of 3 colours. If you add one more country, the number of possible colourings...", options: ["goes up by 1", "goes up by 3", "is multiplied by 3", "stays the same"], answer: 2, why: "Every old colouring now comes in 3 versions, so the total triples. That is why guessing gets hopeless fast." },
        { q: "What is P vs NP asking?", options: ["Whether computers can be made smaller", "Whether every puzzle that is easy to check is also easy to solve", "Whether maps need four colours", "How fast the internet is"], answer: 1, why: "P is 'easy to solve', NP is 'easy to check'. The question is whether those are really the same." },
      ],
    },
    builder: {
      headline: "What is a computer, really? The Turing machine",
      story: [
        "In 1936, before any electronic computer existed, Alan Turing asked: what does it mean to compute something? His answer was a tiny imaginary machine. It has a long tape divided into cells, a head that reads one cell at a time, and a small rule book.",
        "Each rule says: if I am in this state and I read this symbol, then write this symbol, move one step left or right, and switch to that state. That is all. Yet Turing argued that anything a person could compute by following instructions, this machine can compute too. Every laptop and phone is, in principle, no more powerful than a Turing machine with enough tape.",
        "To compare algorithms we count steps. Adding 1 to a binary number takes about n steps for an n-digit number. Sorting n items can be done in about n log n steps. Trying every true or false setting of n switches takes 2ⁿ steps. When n is 100, n² is 10,000 but 2ⁿ is about 10³⁰, a number with 31 digits.",
        "Problems that can be solved in a number of steps like n, n² or n³ (a polynomial) form the class P. Problems where a proposed answer can be checked in polynomial steps form the class NP. Every problem in P is also in NP, because if you can solve it fast you can check it fast. The open question is whether NP is bigger.",
      ],
      analogy: "A Turing machine is like a very patient clerk with an endless roll of paper, a pencil, an eraser and a short instruction card. Slow, but able to do any calculation at all.",
      ideas: [
        "A Turing machine is a tape, a read/write head, a current state and a table of rules.",
        "We measure an algorithm by how its step count grows with the input size n.",
        "Polynomial growth (n, n², n³) is manageable. Exponential growth (2ⁿ) explodes.",
        "P = solvable in polynomial time. NP = answers checkable in polynomial time. P ⊆ NP.",
      ],
      tryIt: "Pick a number, then press Step to watch the machine add 1 to it in binary, one rule at a time. Notice how the carry ripples left: 1s become 0s until the first 0 becomes a 1. Switch to Flip every bit for a different program on the same machine.",
      quiz: [
        { q: "What does one step of a Turing machine do?", options: ["Reads the whole tape at once", "Reads one cell, writes one symbol, moves one cell, changes state", "Adds two numbers", "Prints the answer"], answer: 1, why: "Every step is tiny and local. Complex behaviour comes from many simple steps." },
        { q: "Adding 1 to binary 1011 (eleven) gives:", options: ["1010", "1100", "10110", "1111"], answer: 1, why: "The last two 1s become 0s (carry), then the 0 becomes 1: 1100, which is twelve." },
        { q: "For n = 50, which is biggest?", options: ["n²", "n³", "2ⁿ", "100 × n"], answer: 2, why: "2⁵⁰ is about 10¹⁵, while 50³ is only 125,000. Exponentials beat polynomials." },
      ],
    },
    scholar: {
      headline: "Complexity classes, reductions and NP-completeness",
      story: [
        "Formally, P is the set of decision problems solvable by a deterministic Turing machine in time O(nᵏ) for some constant k. NP is the set of problems where every yes-instance has a certificate of polynomial length that a polynomial-time verifier accepts. Equivalently, NP is what a nondeterministic machine decides in polynomial time.",
        "A polynomial-time reduction from A to B turns any instance of A into an instance of B with the same answer. If B is in P, so is A. A problem is NP-hard if every NP problem reduces to it, and NP-complete if it is also in NP. The Cook–Levin theorem (1971, 1973) showed that Boolean satisfiability (SAT) is NP-complete. In 1972 Karp reduced SAT to 21 classic problems, including clique, Hamiltonian cycle and 3-colouring. Thousands more followed.",
        "So one fast algorithm for any NP-complete problem would give fast algorithms for all of NP, and P = NP. Most researchers believe P ≠ NP. Ladner's theorem says that if P ≠ NP, there are problems in NP that are neither in P nor NP-complete. Factoring and graph isomorphism are candidates; in 2015 Babai gave a quasi-polynomial algorithm for graph isomorphism.",
        "The wider map: P ⊆ NP ⊆ PSPACE ⊆ EXP. We know P ≠ EXP by the time hierarchy theorem, so at least one of those inclusions is strict, but we cannot prove which. Beyond all of these lie undecidable problems such as the halting problem, which no algorithm solves at all.",
      ],
      analogy: "A reduction is like a universal adaptor: if you can plug problem A into problem B's socket, then a fast charger for B also charges A.",
      ideas: [
        "NP = polynomial-time verifiable certificates. P ⊆ NP ⊆ PSPACE ⊆ EXP, and P ≠ EXP.",
        "Reductions compare difficulty: A ≤ₚ B means B is at least as hard as A.",
        "SAT is NP-complete (Cook–Levin). Thousands of practical problems are too.",
        "If P ≠ NP, NP-intermediate problems exist (Ladner). Factoring is a suspected example.",
      ],
      tryIt: "Tap each class in the diagram to see its definition and example problems, and flip between the P ≠ NP and P = NP worlds. Slide n to compare the 2ⁿ cost of brute-force SAT with a polynomial n³.",
      quiz: [
        { q: "A problem X is NP-complete. What follows if someone finds a polynomial algorithm for X?", options: ["Only X becomes easy", "P = NP", "P ≠ NP", "X was never in NP"], answer: 1, why: "Every NP problem reduces to X in polynomial time, so all of NP would be solvable in polynomial time." },
        { q: "Which separation is actually proven?", options: ["P ≠ NP", "NP ≠ PSPACE", "P ≠ EXP", "PSPACE ≠ EXP"], answer: 2, why: "The time hierarchy theorem proves P ≠ EXP. The others are believed but open." },
        { q: "Why is the halting problem NP-hard but not NP-complete?", options: ["It is in P", "It is undecidable, so it is not in NP", "It has no reductions", "It is only hard for small inputs"], answer: 1, why: "SAT reduces to it, so it is NP-hard, but no algorithm decides it, so it cannot be in NP." },
      ],
    },
    frontier: {
      headline: "Why P vs NP is so hard, and the edge of computability",
      story: [
        "P vs NP is one of the seven Millennium Prize Problems announced by the Clay Mathematics Institute in 2000, each worth one million US dollars. As of 2026 it is unsolved, and we even have theorems explaining why the usual tools fail.",
        "Three barriers stand out. Relativization (Baker, Gill and Solovay, 1975): there are oracles relative to which P = NP and others relative to which P ≠ NP, so any proof technique that works unchanged with oracles, like diagonalization, cannot settle it. Natural proofs (Razborov and Rudich, 1994): most circuit lower-bound arguments are 'natural', and if strong pseudorandom functions exist, natural proofs cannot show NP lacks polynomial-size circuits. Algebrization (Aaronson and Wigderson, 2008): even algebraic techniques like those behind IP = PSPACE are not enough. Programs such as geometric complexity theory try to go around all three.",
        "Progress does happen on neighbouring questions. In 2025 Ryan Williams proved that any multitape Turing machine running in time t can be simulated in space about √(t log t), a big improvement on the 1977 Hopcroft–Paul–Valiant bound and a striking new link between time and memory.",
        "At the far edge sits the busy beaver function. BB(n) is the most steps an n-state, 2-symbol Turing machine can take and still halt. It grows faster than any computable function, because computing it would solve the halting problem. In 2024 the bbchallenge online collaboration proved BB(5) = 47,176,870, with the proof formally verified in the Coq proof assistant. BB(6) is wide open: some 6-state machines behave like unsolved Collatz-style problems, and in 2025 a machine was found that runs for more than 2↑↑↑5 steps before halting.",
      ],
      analogy: "The barriers are like discovering your lock-picking kit is mathematically guaranteed not to open this particular door. You need a whole new kind of tool, not more effort.",
      ideas: [
        "Relativization, natural proofs and algebrization rule out whole families of proof techniques.",
        "Most experts believe P ≠ NP, but belief is not proof. Some think the answer might be independent of standard axioms, though there is no evidence of that.",
        "Time vs space: Williams (2025) showed time t fits in roughly √(t log t) space.",
        "BB(5) = 47,176,870 was proven in 2024 by a large online collaboration with a machine-checked proof. BB(6) is unknown.",
      ],
      tryIt: "Race the busy beaver champions. Watch BB(4) halt after 107 steps, then pick BB(5) and turn the speed to max to watch 47,176,870 steps finish in a few seconds. Each lit cell is a 1 left on the tape.",
      quiz: [
        { q: "What does the relativization barrier show?", options: ["P = NP relative to every oracle", "Techniques that work the same with any oracle cannot resolve P vs NP", "Oracles are impossible to build", "NP is undecidable"], answer: 1, why: "Baker, Gill and Solovay built oracles making P = NP and others making P ≠ NP, so oracle-blind techniques cannot decide it." },
        { q: "What was proven about BB(5) in 2024?", options: ["It is uncomputable", "It equals 47,176,870", "It is larger than BB(6)", "It equals 4,098"], answer: 1, why: "The bbchallenge collaboration proved the champion's 47,176,870 steps is the maximum, verified in Coq. (4,098 is the number of 1s it leaves.)" },
        { q: "Why can no program compute BB(n) for every n?", options: ["It needs too much memory", "Computing it would let you solve the halting problem", "It is not well defined", "Turing machines cannot count"], answer: 1, why: "Knowing BB(n), you could run any n-state machine that many steps and know if it halts, which Turing proved impossible in general." },
      ],
    },
  },
  sources: [
    ["P versus NP problem (Wikipedia)", "https://en.wikipedia.org/wiki/P_versus_NP_problem", "all"],
    ["Clay Mathematics Institute: P vs NP", "https://www.claymath.org/millennium/p-vs-np/", "explorer"],
    ["Turing machine (Wikipedia)", "https://en.wikipedia.org/wiki/Turing_machine", "builder"],
    ["NP-completeness (Wikipedia)", "https://en.wikipedia.org/wiki/NP-completeness", "scholar"],
    ["Scott Aaronson: P =? NP (survey)", "https://www.scottaaronson.com/papers/pnp.pdf", "frontier"],
    ["Busy beaver (Wikipedia)", "https://en.wikipedia.org/wiki/Busy_beaver", "frontier"],
    ["The Busy Beaver Challenge (bbchallenge)", "https://bbchallenge.org/", "frontier"],
    ["Quanta: With Fifth Busy Beaver, Researchers Approach Computation's Limits", "https://www.quantamagazine.org/amateur-mathematicians-find-fifth-busy-beaver-turing-machine-20240702/", "frontier"],
    ["Halting problem (Wikipedia)", "https://en.wikipedia.org/wiki/Halting_problem", "scholar"],
  ],
  model(host, level) {
    if (level === "builder") return turing(host);
    if (level === "scholar") return zoo(host);
    if (level === "frontier") return beaver(host);
    return mapPuzzle(host);
  },
};
