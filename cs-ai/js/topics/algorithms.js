// Algorithms: recipes for computers, from sorting races to the matrix-multiplication exponent.
import { stage2d, C, text, rnd, clamp } from "../kit.js";

const ri = (a, b) => Math.floor(rnd(a, b + 1));
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function shuffled(n) { const a = Array.from({ length: n }, (_, i) => i + 1); for (let i = n - 1; i > 0; i--) { const j = ri(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// Each sort is recorded as a list of operations so two can race at the same pace.
function bubbleOps(src) {
  const a = src.slice(), ops = [];
  for (let end = a.length - 1; end > 0; end--) {
    let swapped = false;
    for (let i = 0; i < end; i++) {
      ops.push(["cmp", i, i + 1]);
      if (a[i] > a[i + 1]) { [a[i], a[i + 1]] = [a[i + 1], a[i]]; ops.push(["swap", i, i + 1]); swapped = true; }
    }
    ops.push(["done", end]);
    if (!swapped) break;
  }
  return ops;
}
function mergeOps(src) {
  const a = src.slice(), ops = [];
  (function sort(lo, hi) {
    if (hi - lo < 1) return;
    const mid = (lo + hi) >> 1; sort(lo, mid); sort(mid + 1, hi);
    const L = a.slice(lo, mid + 1), R = a.slice(mid + 1, hi + 1); let i = 0, j = 0, k = lo;
    while (i < L.length && j < R.length) { ops.push(["cmp", lo + i, mid + 1 + j]); a[k++] = L[i] <= R[j] ? L[i++] : R[j++]; }
    while (i < L.length) a[k++] = L[i++];
    while (j < R.length) a[k++] = R[j++];
    ops.push(["write", lo, a.slice(lo, hi + 1)]);
  })(0, a.length - 1);
  return ops;
}
function insertionOps(src) {
  const a = src.slice(), ops = [];
  for (let i = 1; i < a.length; i++) {
    let j = i;
    while (j > 0) { ops.push(["cmp", j - 1, j]); if (a[j - 1] > a[j]) { [a[j - 1], a[j]] = [a[j], a[j - 1]]; ops.push(["swap", j - 1, j]); j--; } else break; }
  }
  return ops;
}
function quickOps(src) {
  const a = src.slice(), ops = [];
  (function q(lo, hi) {
    if (lo >= hi) return;
    const p = a[hi]; let i = lo;
    for (let j = lo; j < hi; j++) { ops.push(["cmp", j, hi]); if (a[j] < p) { [a[i], a[j]] = [a[j], a[i]]; ops.push(["swap", i, j]); i++; } }
    [a[i], a[hi]] = [a[hi], a[i]]; ops.push(["swap", i, hi]);
    q(lo, i - 1); q(i + 1, hi);
  })(0, a.length - 1);
  return ops;
}
const SORTS = { Bubble: bubbleOps, Merge: mergeOps, Insertion: insertionOps, Quick: quickOps };

function racer(name, data) {
  return { name, a: data.slice(), ops: SORTS[name](data), pc: 0, cmps: 0, swaps: 0, hi: [], sorted: false };
}
function stepRacer(R) {
  if (R.pc >= R.ops.length) { R.sorted = true; R.hi = []; return; }
  const op = R.ops[R.pc++];
  if (op[0] === "cmp") { R.cmps++; R.hi = [op[1], op[2]]; }
  else if (op[0] === "swap") { R.swaps++; const [_, i, j] = op; [R.a[i], R.a[j]] = [R.a[j], R.a[i]]; R.hi = [i, j]; }
  else if (op[0] === "write") { R.a.splice(op[1], op[2].length, ...op[2]); }
}
function drawBars(ctx, R, x, y, w, h, color, name) {
  const n = R.a.length, bw = w / n;
  rr(ctx, x, y, w, h, 10); ctx.fillStyle = "rgba(255,255,255,.03)"; ctx.fill();
  for (let i = 0; i < n; i++) {
    const v = R.a[i], bh = (v / n) * (h - 44);
    ctx.fillStyle = R.sorted ? C.green : R.hi.includes(i) ? C.gold : color;
    ctx.fillRect(x + i * bw + 1, y + h - 8 - bh, Math.max(1, bw - 2), bh);
  }
  text(ctx, name, x + 10, y + 20, { size: 15, weight: 800, color });
  text(ctx, `${R.cmps} comparisons${R.sorted ? " · done!" : ""}`, x + w - 10, y + 20, { size: 13, align: "right", color: R.sorted ? C.green : C.ink, weight: 600 });
}

// ── Explorer: sorting race
function explorer(api) {
  const { ctx, ui } = api;
  let n = 24, A, B, speed = 8, acc = 0, running = false;
  const r = ui.readout();
  function reset() { const d = shuffled(n); A = racer("Bubble", d); B = racer("Merge", d); running = false; say(); }
  function say() {
    if (A.sorted && B.sorted) r.textContent = `Both finished. Bubble sort needed ${A.cmps} comparisons, merge sort only ${B.cmps}. Same cards, same answer, very different amount of work. That difference is what an algorithm is about.`;
    else r.textContent = `Two robots sort the same ${n} cards. Bubble sort keeps swapping neighbours that are in the wrong order. Merge sort splits the pile in halves, sorts each half, then zips them together. Press Race!`;
  }
  ui.button("Race!", () => { if (A.sorted && B.sorted) reset(); running = true; });
  ui.button("Shuffle", reset);
  ui.toggle(["24 cards", "60 cards"], i => { n = i ? 60 : 24; reset(); });
  ui.slider("speed", 1, 40, 1, speed, v => { speed = v; return v + "×"; });
  reset();
  return (t, dt) => {
    const { w, h } = api;
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
    if (running) {
      acc += dt * speed * 12;
      while (acc >= 1) { acc--; stepRacer(A); stepRacer(B); }
      if (A.sorted && B.sorted) { running = false; say(); }
    }
    const pad = 12, ph = (h - pad * 3) / 2;
    drawBars(ctx, A, pad, pad, w - pad * 2, ph, C.coral, "Bubble sort");
    drawBars(ctx, B, pad, pad * 2 + ph, w - pad * 2, ph, C.sky, "Merge sort");
  };
}

// ── Builder: guessing game, linear vs binary search
function builder(api) {
  const { ctx, ui } = api;
  let N = 100, secret, lo, hi, guesses, log, done, autoMode = null, autoT = 0, linearNext = 1, lastGuess = null;
  const r = ui.readout();
  const best = () => Math.ceil(Math.log2(N + 1));
  function reset() { secret = ri(1, N); lo = 1; hi = N; guesses = 0; log = []; done = false; autoMode = null; linearNext = 1; lastGuess = null; say(); }
  function guess(g) {
    if (done) return; g = clamp(Math.round(g), 1, N); guesses++; lastGuess = g;
    if (g === secret) { done = true; log.push(`${g} ✓`); }
    else if (g < secret) { lo = Math.max(lo, g + 1); log.push(`${g} ↑`); }
    else { hi = Math.min(hi, g - 1); log.push(`${g} ↓`); }
    say();
  }
  function say() {
    const tail = log.slice(-6).join("  ");
    r.textContent = done
      ? `Found ${secret} in ${guesses} guesses. Binary search never needs more than ⌈log₂(${N}+1)⌉ = ${best()} guesses. Linear search (1, 2, 3...) could need up to ${N.toLocaleString()}.`
      : `I'm thinking of a number from 1 to ${N.toLocaleString()}. Tap the line to guess; I'll say higher (↑) or lower (↓). Guesses: ${guesses}. ${tail}`;
  }
  ui.toggle(["1–100", "1–1,000", "1–1,000,000"], i => { N = [100, 1000, 1e6][i]; reset(); });
  ui.button("Auto: linear", () => { if (done) reset(); autoMode = "lin"; });
  ui.button("Auto: binary", () => { if (done) reset(); autoMode = "bin"; });
  ui.button("New number", reset);
  const geo = () => ({ x0: 24, x1: api.w - 24, y: api.h * 0.5 });
  api.onDown = m => { const g = geo(); if (m.y > g.y - 50 && m.y < g.y + 50) { autoMode = null; guess(1 + ((m.x - g.x0) / (g.x1 - g.x0)) * (N - 1)); } };
  reset();
  return (t, dt) => {
    const { w, h } = api, g = geo();
    if (autoMode && !done) {
      autoT += dt;
      const gap = autoMode === "lin" ? (N > 1000 ? 0.004 : 0.03) : 0.6;
      while (autoT > gap && !done) {
        autoT -= gap;
        if (autoMode === "lin") { guess(linearNext++); if (guesses > 3000 && !done) { autoMode = null; r.textContent = `Linear search gave up after 3,000 guesses. The number was ${secret}. It could take up to ${N.toLocaleString()}! Binary search would need at most ${best()}.`; break; } }
        else guess(Math.floor((lo + hi) / 2));
      }
    }
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
    const X = v => g.x0 + ((v - 1) / Math.max(1, N - 1)) * (g.x1 - g.x0);
    ctx.fillStyle = "rgba(255,255,255,.08)"; ctx.fillRect(g.x0, g.y - 14, g.x1 - g.x0, 28);
    ctx.fillStyle = done ? C.green : "rgba(61,220,132,.35)"; ctx.fillRect(X(lo), g.y - 14, Math.max(3, X(hi) - X(lo)), 28);
    if (lastGuess != null) { const x = X(lastGuess); ctx.fillStyle = done ? C.green : C.gold; ctx.fillRect(x - 2, g.y - 34, 4, 68); text(ctx, lastGuess.toLocaleString(), x, g.y - 40, { align: "center", size: 14, weight: 700, color: C.gold }); }
    text(ctx, "1", g.x0, g.y + 36, { size: 12, color: C.dim }); text(ctx, N.toLocaleString(), g.x1, g.y + 36, { size: 12, color: C.dim, align: "right" });
    text(ctx, done ? `Found it in ${guesses}!` : `Still possible: ${(hi - lo + 1).toLocaleString()} numbers`, w / 2, 34, { align: "center", size: w < 420 ? 16 : 20, weight: 800, color: done ? C.green : C.ink });
    text(ctx, w < 560 ? `Halving ${N.toLocaleString()} reaches 1 after ${best()} cuts.` : `Each binary-search guess cuts the green zone in half. Halving ${N.toLocaleString()} reaches 1 after ${best()} cuts.`, w / 2, h - 18, { align: "center", size: 12, color: C.dim });
  };
}

// ── Scholar: growth of functions
const FN = [
  ["O(1)", n => 1, C.ink], ["O(log n)", n => Math.log2(Math.max(2, n)), C.sky], ["O(n)", n => n, C.green],
  ["O(n log n)", n => n * Math.log2(Math.max(2, n)), C.gold], ["O(n²)", n => n * n, C.coral], ["O(2ⁿ)", n => 2 ** n, C.pink],
];
function human(sec) {
  if (sec < 1e-6) return (sec * 1e9).toFixed(0) + " ns"; if (sec < 1e-3) return (sec * 1e6).toFixed(1) + " µs"; if (sec < 1) return (sec * 1e3).toFixed(1) + " ms";
  if (sec < 60) return sec.toFixed(1) + " s"; if (sec < 3600) return (sec / 60).toFixed(1) + " min"; if (sec < 86400) return (sec / 3600).toFixed(1) + " h";
  if (sec < 3.15e7) return (sec / 86400).toFixed(1) + " days"; const y = sec / 3.15e7; return y < 1e6 ? y.toFixed(0) + " years" : y.toExponential(1) + " years";
}
function scholar(api) {
  const { ctx, ui } = api;
  let n = 20, logY = true, show = FN.map(() => true);
  const r = ui.readout();
  function say() {
    r.innerHTML = FN.map(([nm, f, c], i) => show[i] ? `<span style="color:${c}">${nm}</span>: ${f(n) >= 1e6 ? f(n).toExponential(2) : Math.round(f(n)).toLocaleString()} steps ≈ ${human(f(n) / 1e9)}` : "").filter(Boolean).join(" · ") + `  (at 10⁹ steps per second, n = ${n})`;
  }
  ui.slider("n", 1, 100, 1, n, v => { n = v; say(); return v; });
  ui.toggle(["log scale", "linear scale"], i => { logY = !i; });
  ui.button("Hide/show 2ⁿ", () => { show[5] = !show[5]; say(); });
  return (t, dt) => {
    const { w, h } = api, L = 52, R = w - 16, T = 20, B = h - 36;
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
    const nMax = 100, yMax = logY ? 30 : FN[4][1](nMax);
    const Y = v => { const k = logY ? Math.log10(Math.max(1, v)) / yMax : v / yMax; return B - clamp(k, 0, 1.05) * (B - T); };
    const X = v => L + (v / nMax) * (R - L);
    ctx.strokeStyle = C.faint; ctx.lineWidth = 1;
    for (let e = 0; e <= (logY ? 30 : 4); e += logY ? 5 : 1) { const v = logY ? 10 ** e : (yMax * e) / 4, y = Y(v); ctx.beginPath(); ctx.moveTo(L, y); ctx.lineTo(R, y); ctx.stroke(); text(ctx, logY ? `10^${e}` : Math.round(v).toLocaleString(), L - 6, y + 4, { size: 10, align: "right", color: C.dim }); }
    FN.forEach(([nm, f, c], i) => {
      if (!show[i]) return;
      ctx.strokeStyle = c; ctx.lineWidth = 2.5; ctx.beginPath();
      for (let x = 1; x <= nMax; x += 0.5) { const y = Y(f(x)); x === 1 ? ctx.moveTo(X(x), y) : ctx.lineTo(X(x), y); if (y < T - 10) break; }
      ctx.stroke();
      const yy = Y(f(n)); if (yy > T - 5) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(X(n), yy, 5, 0, 7); ctx.fill(); }
      const lx = Math.min(nMax, n + 2); text(ctx, nm, X(nMax) - 4, Math.max(T + 12, Y(f(nMax))) - 4 + (i === 0 ? -6 : 0), { size: 12, weight: 700, color: c, align: "right" });
    });
    ctx.strokeStyle = C.gold; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(X(n), T); ctx.lineTo(X(n), B); ctx.stroke(); ctx.setLineDash([]);
    text(ctx, "input size n →", R, h - 10, { size: 11, align: "right", color: C.dim });
    text(ctx, logY ? "steps (log scale)" : "steps", L, 14, { size: 11, color: C.dim });
  };
}

// ── Frontier: the race to lower ω, plus Strassen's trick
const OMEGA = [
  [1969, 2.8074, "Strassen: 7 multiplications for 2×2 blocks instead of 8"],
  [1978, 2.796, "Pan"], [1979, 2.780, "Bini, Capovani, Romani, Lotti: border rank"],
  [1981, 2.522, "Schönhage: asymptotic sum inequality"], [1982, 2.496, "Coppersmith and Winograd (first version)"],
  [1986, 2.479, "Strassen: laser method"], [1990, 2.3755, "Coppersmith and Winograd"],
  [2010, 2.3737, "Stothers"], [2012, 2.3729, "Vassilevska Williams"], [2014, 2.37286, "Le Gall"],
  [2020, 2.37286, "Alman and Vassilevska Williams (2.3728596)"], [2022, 2.371866, "Duan, Wu and Zhou"],
  [2023, 2.371552, "Vassilevska Williams, Xu, Xu and Zhou"], [2024, 2.371339, "Alman, Duan, Vassilevska Williams, Xu, Xu and Zhou"],
];
function frontier(api) {
  const { ctx, ui } = api;
  let mode = 0, sel = OMEGA.length - 1, depth = 3;
  const r = ui.readout();
  function say() {
    if (mode === 0) { const [y, w, who] = OMEGA[sel]; r.textContent = `${y}: ω < ${w}. ${who}. Tap a dot. Everyone believes ω might be exactly 2 (no better than reading the input), but the best known bound has crept down by only about 0.004 since 1990, and known techniques provably cannot reach 2.`; }
    else { const n = 2 ** depth, naive = 8 ** depth, s = 7 ** depth; r.textContent = `Multiplying two ${n}×${n} matrices by splitting into 2×2 blocks ${depth} times: schoolbook uses 8^${depth} = ${naive.toLocaleString()} block multiplications, Strassen uses 7^${depth} = ${s.toLocaleString()} (${(100 - (100 * s) / naive).toFixed(0)}% fewer). Repeating forever gives O(n^log₂7) = O(n^2.807). AlphaTensor (2022) and AlphaEvolve (2025) used AI search to find new small schemes like this, e.g. 48 multiplications for 4×4 complex matrices instead of 49.`; }
  }
  ui.toggle(["ω timeline", "Strassen's trick"], i => { mode = i; say(); });
  ui.slider("recursion depth", 1, 8, 1, depth, v => { depth = v; say(); return v; });
  api.onDown = m => {
    if (mode !== 0) return;
    let bestD = 1e9; OMEGA.forEach((p, i) => { const d = Math.hypot(m.x - p.px, m.y - p.py); if (d < bestD) { bestD = d; sel = i; } }); say();
  };
  say();
  return (t, dt) => {
    const { w, h } = api;
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
    if (mode === 0) {
      const L = 46, R = w - 16, T = 30, B = h - 34, Y = v => B - ((v - 2) / 1) * (B - T), X = y => L + ((y - 1965) / (2028 - 1965)) * (R - L);
      text(ctx, "Best proven exponent ω for n×n matrix multiplication (time ≈ n^ω)", L, 18, { size: 12, color: C.dim });
      [2, 2.25, 2.5, 2.75, 3].forEach(v => { ctx.strokeStyle = C.faint; ctx.beginPath(); ctx.moveTo(L, Y(v)); ctx.lineTo(R, Y(v)); ctx.stroke(); text(ctx, v.toFixed(2), L - 6, Y(v) + 4, { size: 10, align: "right", color: C.dim }); });
      text(ctx, "schoolbook: 3", R, Y(3) - 6, { size: 11, align: "right", color: C.coral }); text(ctx, "dream: 2", R, Y(2) - 6, { size: 11, align: "right", color: C.green });
      ctx.strokeStyle = C.gold; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(1965), Y(3));
      OMEGA.forEach(p => { p.px = X(p[0]); p.py = Y(p[1]); ctx.lineTo(p.px, Y(ctx._last ?? 3)); ctx.lineTo(p.px, p.py); ctx._last = p[1]; });
      ctx.lineTo(X(2027), Y(OMEGA.at(-1)[1])); ctx.stroke(); ctx._last = undefined;
      OMEGA.forEach((p, i) => { ctx.fillStyle = i === sel ? C.gold : C.copper; ctx.beginPath(); ctx.arc(p.px, p.py, i === sel ? 7 : 4.5, 0, 7); ctx.fill(); });
      [1970, 1980, 1990, 2000, 2010, 2020].forEach(y => text(ctx, String(y), X(y), h - 14, { size: 10, align: "center", color: C.dim }));
    } else {
      const s = Math.min(w / 2 - 30, h * 0.5) / 2, cx1 = w * 0.27, cx2 = w * 0.73, cy = h * 0.45;
      const grid = (cx, cnt, col, label, sub) => {
        const cols = Math.ceil(Math.sqrt(cnt)), cell = (s * 2) / Math.max(cols, 1);
        for (let i = 0; i < Math.min(cnt, 4096); i++) { const x = cx - s + (i % cols) * cell, y = cy - s + Math.floor(i / cols) * cell; ctx.fillStyle = col; ctx.globalAlpha = 0.35 + 0.65 * ((Math.sin(t * 2 + i * 0.37) + 1) / 2); ctx.fillRect(x + 0.5, y + 0.5, Math.max(1, cell - 1), Math.max(1, cell - 1)); }
        ctx.globalAlpha = 1; text(ctx, label, cx, cy - s - 12, { align: "center", size: 15, weight: 800, color: col }); text(ctx, sub, cx, cy + s + 22, { align: "center", size: 13, color: C.ink });
      };
      const sc = 4096 / Math.max(4096, 8 ** depth);
      grid(cx1, Math.round(8 ** depth * sc), C.coral, "Schoolbook", `${(8 ** depth).toLocaleString()} multiplications`);
      grid(cx2, Math.round(7 ** depth * sc), C.green, "Strassen", `${(7 ** depth).toLocaleString()} multiplications`);
      if (sc < 1) text(ctx, `each square = ${Math.round(1 / sc).toLocaleString()} multiplications`, w / 2, h - 12, { align: "center", size: 11, color: C.dim });
    }
  };
}

const quizE = [
  { q: "What is an algorithm?", options: ["A type of computer chip", "A step-by-step recipe for solving a problem", "A computer virus", "A very large number"], answer: 1, why: "An algorithm is a precise list of steps. A recipe for pancakes is an algorithm for people; a sorting method is one for computers." },
  { q: "In the race, why did merge sort usually win?", options: ["Its robot was faster", "It did far fewer comparisons for the same cards", "It skipped some cards", "It was lucky"], answer: 1, why: "Both robots work at the same speed. Merge sort simply needs much less work, and the gap grows as the pile grows." },
  { q: "Which of these is also an algorithm?", options: ["Instructions for building a LEGO model", "A photo of a cat", "The colour blue", "A song's volume"], answer: 0, why: "Building instructions are exact steps that always lead to the same result, which is exactly what an algorithm is." },
];
const quizB = [
  { q: "You are guessing a number from 1 to 1,000 with higher/lower hints. What is the most guesses binary search can need?", options: ["10", "100", "500", "1,000"], answer: 0, why: "Each guess halves the range: 1000 → 500 → 250 → ... reaches 1 after 10 halvings, because 2¹⁰ = 1024." },
  { q: "What does binary search need before it can work?", options: ["The list must be sorted", "The list must be short", "The numbers must be even", "Nothing at all"], answer: 0, why: "Binary search throws away half the list after each comparison, which only makes sense if the list is in order." },
  { q: "Bubble sort on n items does about how many comparisons in the worst case?", options: ["About n", "About n²/2", "About log n", "Exactly 10"], answer: 1, why: "It makes up to n passes of up to n comparisons each, roughly n(n−1)/2. Merge sort needs only about n log₂ n." },
];
const quizS = [
  { q: "Why can no comparison-based sort beat Ω(n log n) in the worst case?", options: ["Computers are too slow", "There are n! possible orders, and each comparison gives at most 1 bit, so you need log₂(n!) ≈ n log₂ n comparisons", "Because of the halting problem", "Merge sort is optimal by definition"], answer: 1, why: "A decision tree that distinguishes n! orderings must have depth at least log₂(n!), which is Θ(n log n) by Stirling's formula." },
  { q: "Merge sort's running time satisfies T(n) = 2T(n/2) + Θ(n). What does that solve to?", options: ["Θ(n)", "Θ(n log n)", "Θ(n²)", "Θ(2ⁿ)"], answer: 1, why: "By the master theorem (case 2): there are log₂ n levels of recursion, each doing Θ(n) total work." },
  { q: "Quicksort is Θ(n²) in the worst case. Why is it still popular?", options: ["Its expected time with random pivots is Θ(n log n) with small constants and good cache behaviour", "It uses no memory at all", "It is always faster than merge sort", "It is easier to prove correct"], answer: 0, why: "Randomised pivots make the bad case vanishingly unlikely; in-place partitioning is cache friendly. Library sorts often use hybrids like introsort or pdqsort." },
];
const quizF = [
  { q: "What is ω, the matrix multiplication exponent?", options: ["The number of matrices", "The smallest exponent such that n×n matrices can be multiplied in about n^(ω+ε) operations for any ε > 0", "Always exactly 3", "A constant from physics"], answer: 1, why: "Schoolbook gives ω ≤ 3. Strassen showed ω ≤ 2.807; the best bound as of 2024 is about 2.3713. It is known that ω ≥ 2." },
  { q: "What did DeepMind's AlphaDev (Nature, 2023) do?", options: ["Proved P = NP", "Found shorter assembly routines for sorting small arrays that were merged into LLVM's C++ standard library", "Invented merge sort", "Built a quantum sorter"], answer: 1, why: "It treated writing assembly as a game, found sort3/sort5 routines with fewer instructions, and these were adopted in libc++." },
  { q: "Why do the laser-method improvements to ω seem to be stalling near 2.37?", options: ["Nobody is working on it", "Researchers proved barriers: variants of the laser method applied to the Coppersmith–Winograd tensor cannot get below about 2.3", "Computers cannot check the proofs", "ω was proved to equal 2.37"], answer: 1, why: "Work by Ambainis, Filmus and Le Gall, and by Alman and Vassilevska Williams, shows limits for these techniques. Reaching ω = 2 would need new ideas." },
];

export default {
  id: "algorithms",
  title: "Algorithms",
  icon: "{ }",
  color: "#ffb000",
  hook: "Two robots sort the same pile of cards at the same speed, yet one finishes hundreds of times sooner. The secret is the recipe.",
  levels: {
    explorer: {
      headline: "Recipes for robots",
      story: [
        "A computer is very fast but has no ideas of its own. It only does exactly what it is told, one tiny step at a time. A list of exact steps that solves a problem is called an algorithm. A recipe, the steps to tie your shoes, or directions to a friend's house are all algorithms for people.",
        "Imagine sorting a messy pile of numbered cards. One way: look at two neighbours, swap them if they are in the wrong order, and keep going until nothing needs swapping. That is called bubble sort. It works, but it is slow, because it keeps comparing the same cards again and again.",
        "A cleverer way: split the pile in half, then in half again, until you have piles of one card. A single card is already sorted! Then merge the little piles back together, always taking the smaller top card. That is merge sort, and on a big pile it does far less work.",
        "Both recipes give exactly the same sorted pile. The difference is how much work they need. Computer scientists spend their lives hunting for recipes that need less work, because when you sort a billion things, a better recipe can turn a week into a second.",
      ],
      analogy: "Finding a word in a dictionary: you could read every page from the start, or open it in the middle and jump left or right. Same dictionary, same word, wildly different effort.",
      ideas: ["An algorithm is a precise, step-by-step recipe.", "Different algorithms can solve the same problem.", "A good algorithm does less work, so it finishes sooner.", "The gap between good and bad grows as the problem grows."],
      tryIt: "Press Race! and watch the comparison counters. Then switch to 60 cards and race again: does the gap get bigger?",
      quiz: quizE,
    },
    builder: {
      headline: "Searching, sorting and counting steps",
      story: [
        "To compare algorithms fairly, we don't time them with a stopwatch, because a faster computer would win anyway. Instead we count the basic steps they take, like comparisons, as the input grows.",
        "Searching is the simplest example. Linear search checks items one by one: on a list of a million names it might check all million. Binary search only works on a sorted list, but it is magic: look at the middle item, decide whether your target is left or right, and throw away the other half. A million items need at most 20 looks, because halving a million twenty times reaches one.",
        "Sorting is the classic test. Bubble sort and insertion sort make roughly n² comparisons for n items: double the list and the work quadruples. Merge sort makes about n × log₂ n comparisons. For a million items that is about 20 million steps instead of half a trillion.",
        "Real programs mix ideas. Python's built-in sort, Timsort, spots runs that are already in order and merges them. Your phone's maps app uses a route-finding algorithm called Dijkstra's (or a faster cousin, A*). Search engines, music recommendations and video compression all rest on clever algorithms.",
      ],
      analogy: "Binary search is the game of 20 questions done perfectly: every question cuts the possibilities in half, so 20 questions can pick one thing out of a million.",
      ideas: ["Count steps, not seconds, to compare algorithms.", "Binary search needs about log₂ n steps but requires sorted data.", "Simple sorts take about n² steps; merge sort about n log n.", "log₂ of a million is only about 20."],
      tryIt: "Play the guessing game yourself, then press Auto: binary. Switch to 1 to 1,000,000 and compare Auto: linear with Auto: binary.",
      quiz: quizB,
    },
    scholar: {
      headline: "Asymptotic analysis and lower bounds",
      story: [
        "We describe running time with asymptotic notation. f(n) = O(g(n)) means f grows no faster than a constant times g for large n; Ω gives a lower bound and Θ a tight bound. Constants and lower-order terms are dropped, because for large inputs the growth rate dominates: 1000·n eventually beats 0.001·n².",
        "Divide-and-conquer algorithms give recurrences. Merge sort satisfies T(n) = 2T(n/2) + Θ(n), which the master theorem solves to Θ(n log n). Binary search gives T(n) = T(n/2) + Θ(1) = Θ(log n). Karatsuba multiplication of n-digit numbers gives T(n) = 3T(n/2) + Θ(n) = Θ(n^log₂3) ≈ Θ(n^1.585).",
        "Lower bounds tell us when to stop searching. Any comparison sort is a decision tree with n! leaves, so it needs at least log₂(n!) = Θ(n log n) comparisons in the worst case. Merge sort and heapsort are therefore optimal among comparison sorts. Counting sort and radix sort escape the bound by not comparing, using the structure of keys instead.",
        "Algorithm design has a toolkit: greedy choice (Dijkstra, Kruskal), dynamic programming (edit distance, knapsack in pseudo-polynomial time), divide and conquer, randomisation (quicksort, hashing), and amortised analysis (dynamic arrays cost O(1) per push on average). Correctness is argued with loop invariants and induction; efficiency with these recurrences and bounds.",
      ],
      analogy: "Big-O is like comparing vehicles by their top speed class rather than by who starts first: a bicycle may lead for the first few metres, but over a long enough road the car always wins.",
      ideas: ["O, Ω and Θ describe growth rates, ignoring constants.", "The master theorem solves divide-and-conquer recurrences.", "Comparison sorting needs Ω(n log n) comparisons: a proven lower bound.", "Exponential algorithms (2ⁿ) become hopeless around n = 60–100."],
      tryIt: "Drag n and read off the step counts and real times at a billion steps per second. Find the n where 2ⁿ passes the age of the universe (about 4×10¹⁷ seconds).",
      quiz: quizS,
    },
    frontier: {
      headline: "Open problems and AI-discovered algorithms",
      story: [
        "Some of the simplest-sounding questions are still open. How fast can we multiply two n×n matrices? The schoolbook method takes n³ multiplications. In 1969 Volker Strassen found a way to multiply 2×2 blocks with 7 multiplications instead of 8, giving O(n^2.807). Decades of work on the 'laser method' pushed the exponent ω down to below 2.3714 by 2024 (Alman, Duan, Vassilevska Williams, Xu, Xu and Zhou). Many believe ω = 2, but there are proven barriers showing that current techniques cannot get there.",
        "AI has started to contribute. DeepMind's AlphaTensor (Nature, 2022) framed finding matrix multiplication schemes as a game and found new small schemes, including 47 multiplications for 4×4 matrices over arithmetic modulo 2. AlphaEvolve (2025), a Gemini-powered evolutionary coding agent, found a way to multiply 4×4 complex-valued matrices with 48 scalar multiplications, beating Strassen's 49 for that setting. AlphaDev (Nature, 2023) discovered shorter assembly routines for sorting 3 to 5 elements, now part of LLVM's libc++.",
        "Fine-grained complexity asks which polynomial times are optimal, assuming conjectures such as SETH (the Strong Exponential Time Hypothesis) or that 3SUM needs about n² time. Under SETH, for example, edit distance cannot be computed in O(n^(2−ε)) time, which explains why decades of attempts failed. Meanwhile there are surprising breakthroughs: in 2022 Chen, Kyng, Liu, Peng, Probst Gutenberg and Sachdeva gave an almost-linear-time algorithm for maximum flow.",
        "Other frontiers include algorithms with predictions (using machine learning advice while keeping worst-case guarantees), sublinear and streaming algorithms for data too big to store, and the question of whether integer factoring or graph isomorphism (quasi-polynomial since Babai, 2015) have truly efficient classical algorithms. Each is a chance for a simple new idea to rewrite the textbook.",
      ],
      analogy: "Lowering ω is like a decades-long high-jump competition where the bar rises a millimetre at a time and everyone suspects the world record is far away, but no one has found the new technique, like the Fosbury flop, that would get there.",
      ideas: ["The matrix multiplication exponent ω is known to lie between 2 and about 2.3713.", "AI search (AlphaTensor, AlphaEvolve, AlphaDev) has found genuinely new small algorithms.", "Fine-grained complexity explains why some problems resist faster algorithms.", "Max flow now has an almost-linear-time algorithm (2022)."],
      tryIt: "Tap the dots on the ω timeline to see who lowered the bound, then switch to Strassen's trick and raise the recursion depth to see how 7 versus 8 compounds.",
      quiz: quizF,
    },
  },
  sources: [
    ["Khan Academy: Algorithms course", "https://www.khanacademy.org/computing/computer-science/algorithms", "explorer"],
    ["Sorting algorithm (Wikipedia)", "https://en.wikipedia.org/wiki/Sorting_algorithm", "builder"],
    ["Binary search (Wikipedia)", "https://en.wikipedia.org/wiki/Binary_search", "builder"],
    ["MIT OpenCourseWare 6.006 Introduction to Algorithms", "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/", "scholar"],
    ["Master theorem (Wikipedia)", "https://en.wikipedia.org/wiki/Master_theorem_(analysis_of_algorithms)", "scholar"],
    ["Computational complexity of matrix multiplication (Wikipedia)", "https://en.wikipedia.org/wiki/Computational_complexity_of_matrix_multiplication", "frontier"],
    ["Quanta: New breakthrough brings matrix multiplication closer to ideal (2024)", "https://www.quantamagazine.org/new-breakthrough-brings-matrix-multiplication-closer-to-ideal-20240307/", "frontier"],
    ["DeepMind: AlphaDev discovers faster sorting algorithms (2023)", "https://deepmind.google/discover/blog/alphadev-discovers-faster-sorting-algorithms/", "frontier"],
    ["DeepMind: AlphaEvolve (2025)", "https://deepmind.google/discover/blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/", "frontier"],
    ["Quanta: Researchers achieve 'absurdly fast' algorithm for network flow (2022)", "https://www.quantamagazine.org/researchers-achieve-absurdly-fast-algorithm-for-network-flow-20220608/", "frontier"],
  ],
  model(host, level) {
    const pick = { explorer, builder, scholar, frontier }[level] || explorer;
    return stage2d(host, pick);
  },
};
