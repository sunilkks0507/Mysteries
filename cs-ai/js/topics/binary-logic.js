// Binary & logic gates: bits, gates, adders, and the physics of erasing information.
import { stage2d, C, text, arrow, rnd, clamp } from "../kit.js";

function rr(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
const lerp = (a, b, k) => a + (b - a) * k;
const ri = (a, b) => Math.floor(rnd(a, b + 1));
const bin = (v, n) => v.toString(2).padStart(n, "0");
function modal(ui) {
  const tags = [];
  return {
    tag(m) { const el = ui.el.lastElementChild; tags.push([el, m]); },
    show(m) { tags.forEach(([el, k]) => { el.style.display = k === m ? "" : "none"; }); },
  };
}
// Glowing wire: green and flowing when 1, faint when 0.
function wire(ctx, pts, on, t) {
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  if (on) {
    ctx.strokeStyle = "rgba(61,220,132,.25)"; ctx.lineWidth = 8; ctx.stroke();
    ctx.strokeStyle = C.green; ctx.lineWidth = 3; ctx.stroke();
    ctx.setLineDash([3, 11]); ctx.lineDashOffset = -t * 40; ctx.strokeStyle = "#eafff2"; ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]);
  } else { ctx.strokeStyle = "rgba(243,236,224,.22)"; ctx.lineWidth = 2.5; ctx.stroke(); }
}
// Gate body centred at (cx, cy). Returns {in:[[x,y]...], out:[x,y]}.
function gate(ctx, type, cx, cy, s, on) {
  const W = s * 1.5, H = s * 1.1, l = cx - W / 2, r = cx + W / 2, t = cy - H / 2, b = cy + H / 2;
  const bubble = type === "NOT" || type === "NAND";
  ctx.beginPath();
  if (type === "AND" || type === "NAND") {
    const rb = bubble ? r - 8 : r, mid = rb - H / 2;
    ctx.moveTo(l, t); ctx.lineTo(mid, t); ctx.arc(mid, cy, H / 2, -Math.PI / 2, Math.PI / 2); ctx.lineTo(l, b); ctx.closePath();
  } else if (type === "OR" || type === "XOR") {
    ctx.moveTo(l, t); ctx.quadraticCurveTo(l + W * 0.62, t, r, cy); ctx.quadraticCurveTo(l + W * 0.62, b, l, b); ctx.quadraticCurveTo(l + W * 0.25, cy, l, t); ctx.closePath();
  } else { ctx.moveTo(l, t); ctx.lineTo(r - 8, cy); ctx.lineTo(l, b); ctx.closePath(); }
  ctx.fillStyle = on ? "rgba(61,220,132,.22)" : C.pcb; ctx.fill();
  ctx.strokeStyle = on ? C.green : C.copper; ctx.lineWidth = 2.5; ctx.stroke();
  if (type === "XOR") { ctx.beginPath(); ctx.moveTo(l - 8, t); ctx.quadraticCurveTo(l + W * 0.25 - 8, cy, l - 8, b); ctx.stroke(); }
  if (bubble) { ctx.beginPath(); ctx.arc(r - 4, cy, 4.5, 0, 7); ctx.fillStyle = C.bg; ctx.fill(); ctx.stroke(); }
  const inset = type === "OR" || type === "XOR" ? W * 0.12 : 0;
  const ins = type === "NOT" ? [[l, cy]] : [[l + inset, cy - H * 0.28], [l + inset, cy + H * 0.28]];
  text(ctx, type, cx - (type === "NOT" ? W * 0.12 : 0), cy + 1, { align: "center", base: "middle", size: clamp(s * 0.26, 10, 15), weight: 700, color: on ? C.green : C.copper });
  return { in: ins, out: [r, cy] };
}
function bulb(ctx, x, y, rad, glow, label) {
  if (glow > 0.02) {
    const g = ctx.createRadialGradient(x, y, rad * 0.3, x, y, rad * 2.6);
    g.addColorStop(0, `rgba(255,207,90,${0.55 * glow})`); g.addColorStop(1, "rgba(255,207,90,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rad * 2.6, 0, 7); ctx.fill();
  }
  ctx.fillStyle = "#5b5f58"; rr(ctx, x - rad * 0.45, y + rad * 0.75, rad * 0.9, rad * 0.5, 3); ctx.fill();
  ctx.fillStyle = glow > 0.5 ? `rgb(255,${Math.round(200 + 30 * glow)},${Math.round(90 + 60 * glow)})` : `rgba(243,236,224,${0.1 + glow * 0.5})`;
  ctx.beginPath(); ctx.arc(x, y, rad, 0, 7); ctx.fill();
  ctx.strokeStyle = glow > 0.5 ? C.gold : C.dim; ctx.lineWidth = 1.5; ctx.stroke();
  if (label != null) text(ctx, label, x, y + 1, { align: "center", base: "middle", size: clamp(rad * 0.7, 10, 18), weight: 800, color: glow > 0.5 ? "#4a3300" : C.dim });
}
function lever(ctx, x, y, w, h, ang, on) {
  ctx.fillStyle = "#e9e2d2"; rr(ctx, x - w / 2, y - h / 2, w, h, 8); ctx.fill();
  ctx.fillStyle = "#c9c0ad"; rr(ctx, x - w * 0.22, y - h * 0.36, w * 0.44, h * 0.72, 5); ctx.fill();
  const ly = y - ang * h * 0.22;
  ctx.fillStyle = on ? C.green : "#8d8676"; rr(ctx, x - w * 0.18, ly - h * 0.16, w * 0.36, h * 0.32, 4); ctx.fill();
  text(ctx, on ? "ON" : "OFF", x, y + h / 2 + 14, { align: "center", size: 10, weight: 700, color: on ? C.green : C.dim });
}

// ── Explorer: light switches make a binary number
function explorer(api) {
  const { ctx, ui } = api;
  let n = 4, bits = [], glow = [], ang = [], target = 0, won = false, sparks = [], msg = "";
  const r = ui.readout();
  const value = () => bits.reduce((v, b) => v * 2 + b, 0);
  function newTarget() { const max = 2 ** n - 1; do { target = ri(1, max); } while (target === value()); won = false; say(); }
  function reset(k) { n = k; bits = new Array(n).fill(0); glow = new Array(n).fill(0); ang = new Array(n).fill(-1); newTarget(); }
  function say() {
    const v = value(), parts = bits.map((b, i) => (b ? 2 ** (n - 1 - i) : 0)).filter(x => x);
    r.textContent = msg || (won ? `You made ${target}! In binary that is ${bin(target, n)}. Try a new challenge.`
      : `The bulbs show ${bin(v, n)}, which means ${parts.length ? parts.join(" + ") : "0"} = ${v}. Can you make ${target}? Biggest number with ${n} bulbs: ${2 ** n - 1}.`);
  }
  function flip(i) {
    bits[i] ^= 1; msg = "";
    if (value() === target && !won) {
      won = true; const { w, h } = api;
      for (let k = 0; k < 40; k++) sparks.push({ x: w / 2, y: h * 0.85, vx: rnd(-220, 220), vy: rnd(-360, -120), life: 1, c: [C.gold, C.green, C.pink, C.sky][k % 4] });
    }
    say();
  }
  ui.toggle(["4 bulbs", "8 bulbs"], i => reset(i ? 8 : 4));
  ui.button("New challenge", newTarget);
  ui.button("All off", () => { bits.fill(0); won = false; say(); });
  const geo = () => { const { w, h } = api; const cw = Math.min(96, (w - 16) / n); return { cw, x0: (w - cw * n) / 2, by: h * 0.3, sy: h * 0.62, rad: clamp(Math.min(cw * 0.32, h * 0.08), 9, 26) }; };
  api.onDown = m => { const g = geo(); const i = Math.floor((m.x - g.x0) / g.cw); if (i >= 0 && i < n && m.y > 40 && m.y < api.h * 0.8) flip(i); };
  return (t, dt) => {
    const { w, h } = api, g = geo(), k = Math.min(1, dt * 10);
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
    text(ctx, won ? `Yes! ${target} made!` : `Challenge: make ${target}`, w / 2, 26, { align: "center", size: w < 420 ? 16 : 20, weight: 800, color: won ? C.gold : C.ink });
    // wire bus
    ctx.strokeStyle = C.copper; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(g.x0 + g.cw / 2, g.sy - 46); ctx.lineTo(g.x0 + g.cw * (n - 0.5), g.sy - 46); ctx.stroke();
    for (let i = 0; i < n; i++) {
      const x = g.x0 + (i + 0.5) * g.cw;
      glow[i] = lerp(glow[i], bits[i], k); ang[i] = lerp(ang[i], bits[i] ? 1 : -1, k);
      wire(ctx, [[x, g.sy - 30], [x, g.by + g.rad * 1.3]], bits[i], t);
      bulb(ctx, x, g.by, g.rad, glow[i], bits[i] ? "1" : "0");
      text(ctx, String(2 ** (n - 1 - i)), x, g.by - g.rad - 12, { align: "center", size: clamp(g.cw * 0.22, 10, 17), weight: 700, color: bits[i] ? C.gold : C.dim });
      lever(ctx, x, g.sy, Math.min(g.cw * 0.7, 52), Math.min(64, h * 0.14), ang[i], bits[i]);
    }
    const v = value();
    text(ctx, String(v), w / 2, h * 0.9, { align: "center", base: "middle", size: clamp(h * 0.1, 22, 46), weight: 800, color: won ? C.gold : C.green });
    text(ctx, "tap a switch", w - 8, h - 8, { align: "right", size: 11, color: C.dim });
    sparks.forEach(s => { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 500 * dt; s.life -= dt * 0.8; ctx.globalAlpha = Math.max(0, s.life); ctx.fillStyle = s.c; ctx.fillRect(s.x - 3, s.y - 3, 6, 6); });
    ctx.globalAlpha = 1; sparks = sparks.filter(s => s.life > 0);
  };
}

// ── Builder: logic gates with a live truth table, and a half adder
const GATES = ["AND", "OR", "NOT", "XOR", "NAND", "Half adder"];
const F = { AND: (a, b) => a & b, OR: (a, b) => a | b, NOT: a => 1 - a, XOR: (a, b) => a ^ b, NAND: (a, b) => 1 - (a & b) };
const DESC = {
  AND: "AND: output is 1 only when A AND B are both 1. Like a door with two locks.",
  OR: "OR: output is 1 when A OR B (or both) is 1. Like a doorbell at the front and back door.",
  NOT: "NOT: flips the input. 1 becomes 0, 0 becomes 1. Also called an inverter.",
  XOR: "XOR (exclusive or): output is 1 when the inputs are DIFFERENT. Like a hallway light with a switch at each end.",
  NAND: "NAND = NOT AND: 0 only when both inputs are 1. NAND is universal: every other gate, and so a whole computer, can be built from NAND alone.",
  "Half adder": "Half adder: adds two 1-bit numbers. XOR gives the Sum bit, AND gives the Carry bit. 1 + 1 = 10 in binary: sum 0, carry 1.",
};
function builder(api) {
  const { ctx, ui } = api;
  let g = 0, A = 1, B = 0, flash = 0;
  const r = ui.readout();
  const name = () => GATES[g];
  function say() {
    const nm = name();
    if (nm === "Half adder") r.textContent = `${DESC[nm]} Now: ${A} + ${B} = ${A & B}${A ^ B} (carry ${A & B}, sum ${A ^ B}).`;
    else if (nm === "NOT") r.textContent = `${DESC[nm]} Now: NOT ${A} = ${F.NOT(A)}.`;
    else r.textContent = `${DESC[nm]} Now: ${A} ${nm} ${B} = ${F[nm](A, B)}.`;
  }
  ui.toggle(GATES, i => { g = i; flash = 1; say(); });
  ui.button("Flip A", () => { A ^= 1; say(); });
  ui.button("Flip B", () => { B ^= 1; say(); });
  say();
  let hits = [];
  api.onDown = m => { for (const hb of hits) if (Math.abs(m.x - hb.x) < hb.w / 2 && Math.abs(m.y - hb.y) < hb.h / 2) { hb.fn(); say(); return; } };
  function inputBtn(x, y, s, lab, v) {
    ctx.fillStyle = v ? C.green : "#2a3b33"; rr(ctx, x - s / 2, y - s / 2, s, s, 8); ctx.fill();
    ctx.strokeStyle = v ? "#bfffd9" : C.dim; ctx.lineWidth = 1.5; ctx.stroke();
    text(ctx, String(v), x, y + 1, { align: "center", base: "middle", size: s * 0.45, weight: 800, color: v ? "#06140f" : C.ink });
    text(ctx, lab, x, y - s / 2 - 7, { align: "center", size: 12, weight: 700, color: C.dim });
  }
  function outBulb(x, y, rad, v, lab) { bulb(ctx, x, y, rad, v, String(v)); text(ctx, lab, x, y - rad - 8, { align: "center", size: 12, weight: 700, color: v ? C.gold : C.dim }); }
  function table(x, y, w, h) {
    const nm = name(), one = nm === "NOT", ha = nm === "Half adder";
    const cols = one ? ["A", "out"] : ha ? ["A", "B", "Carry", "Sum"] : ["A", "B", "out"];
    const rows = one ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]];
    const rh = Math.min(34, h / (rows.length + 1)), cw = w / cols.length;
    text(ctx, "Truth table (tap a row)", x + w / 2, y - 8, { align: "center", size: 11, color: C.dim });
    cols.forEach((c, j) => text(ctx, c, x + (j + 0.5) * cw, y + rh / 2, { align: "center", base: "middle", size: 13, weight: 700, color: j >= (one ? 1 : 2) ? C.gold : C.sky }));
    rows.forEach((row, i) => {
      const yy = y + (i + 1) * rh, a = row[0], b = row[1] ?? 0;
      const cur = a === A && (one || b === B);
      const outs = one ? [F.NOT(a)] : ha ? [a & b, a ^ b] : [F[nm](a, b)];
      if (cur) { ctx.fillStyle = "rgba(61,220,132,.18)"; rr(ctx, x, yy, w, rh - 2, 6); ctx.fill(); ctx.strokeStyle = C.green; ctx.lineWidth = 1.5; ctx.stroke(); }
      [...row, ...outs].forEach((v, j) => text(ctx, String(v), x + (j + 0.5) * cw, yy + rh / 2, { align: "center", base: "middle", size: 15, weight: cur ? 800 : 500, color: cur ? C.ink : C.dim }));
      hits.push({ x: x + w / 2, y: yy + rh / 2, w, h: rh, fn: () => { A = a; B = b; } });
    });
  }
  return (t, dt) => {
    const { w, h } = api, nm = name(), wide = w >= 600;
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h); hits = [];
    flash = Math.max(0, flash - dt * 2);
    const dw = wide ? w * 0.6 : w, dh = wide ? h : h * 0.56;
    const s = clamp(Math.min(dw / 5, dh / 3), 34, 80), bs = clamp(s * 0.6, 28, 44);
    const xIn = Math.max(bs / 2 + 10, dw * 0.12), xOut = dw - Math.max(30, dw * 0.12);
    const cy = dh / 2 + 8;
    const one = nm === "NOT";
    const yA = one ? cy : cy - s * 0.7, yB = cy + s * 0.7;
    if (nm === "Half adder") {
      const yX = cy - s * 0.85, yN = cy + s * 0.85, gx = dw * 0.55;
      const sum = A ^ B, car = A & B;
      const gX = gate(ctx, "XOR", gx, yX, s * 0.85, sum), gN = gate(ctx, "AND", gx, yN, s * 0.85, car);
      const jx = xIn + (gx - xIn) * 0.35, jx2 = jx + 14;
      wire(ctx, [[xIn + bs / 2, yA], [jx, yA], [jx, gX.in[0][1]], [gX.in[0][0], gX.in[0][1]]], A, t);
      wire(ctx, [[jx, yA], [jx, gN.in[0][1]], [gN.in[0][0], gN.in[0][1]]], A, t);
      wire(ctx, [[xIn + bs / 2, yB], [jx2, yB], [jx2, gX.in[1][1]], [gX.in[1][0], gX.in[1][1]]], B, t);
      wire(ctx, [[jx2, yB], [jx2, gN.in[1][1]], [gN.in[1][0], gN.in[1][1]]], B, t);
      [[jx, yA, A], [jx2, yB, B]].forEach(([x, y, v]) => { ctx.fillStyle = v ? C.green : C.dim; ctx.beginPath(); ctx.arc(x, y, 3.5, 0, 7); ctx.fill(); });
      wire(ctx, [gX.out, [xOut - 14, yX]], sum, t); wire(ctx, [gN.out, [xOut - 14, yN]], car, t);
      outBulb(xOut, yX, 13, sum, "Sum"); outBulb(xOut, yN, 13, car, "Carry");
      text(ctx, `${A} + ${B} = ${car}${sum}`, dw / 2, dh - 6, { align: "center", size: 14, weight: 700, color: C.gold });
    } else {
      const out = one ? F.NOT(A) : F[nm](A, B), gx = dw * 0.52;
      const gg = gate(ctx, nm, gx, cy, s, out);
      wire(ctx, [[xIn + bs / 2, yA], [gx - s, yA], [gx - s, gg.in[0][1]], gg.in[0]], A, t);
      if (!one) wire(ctx, [[xIn + bs / 2, yB], [gx - s, yB], [gx - s, gg.in[1][1]], gg.in[1]], B, t);
      wire(ctx, [gg.out, [xOut - 16, cy]], out, t);
      outBulb(xOut, cy, clamp(s * 0.22, 12, 18), out, "out");
      if (flash > 0) { ctx.globalAlpha = flash; text(ctx, nm, gx, cy - s * 0.85, { align: "center", size: 18, weight: 800, color: C.green }); ctx.globalAlpha = 1; }
    }
    inputBtn(xIn, yA, bs, "A", A); hits.push({ x: xIn, y: yA, w: bs + 10, h: bs + 10, fn: () => { A ^= 1; } });
    if (!one) { inputBtn(xIn, yB, bs, "B", B); hits.push({ x: xIn, y: yB, w: bs + 10, h: bs + 10, fn: () => { B ^= 1; } }); }
    if (wide) table(w * 0.62 + 10, 40, w * 0.36 - 20, h - 60);
    else table(16, dh + 22, w - 32, h - dh - 30);
  };
}

// ── Scholar: 4-bit ripple-carry adder with animated carry propagation
function scholar(api) {
  const { ctx, ui } = api;
  const N = 4;
  let A = 11, B = 6, t0 = 0, now = 0, delay = 0.7;
  const r = ui.readout();
  const sA = ui.slider("A", 0, 15, 1, A, v => { A = v; t0 = now; return `${v} = ${bin(v, N)}`; });
  const sB = ui.slider("B", 0, 15, 1, B, v => { B = v; t0 = now; return `${v} = ${bin(v, N)}`; });
  ui.slider("Gate delay", 0.2, 1.5, 0.1, delay, v => { delay = v; return v.toFixed(1) + " s"; });
  ui.button("Add again", () => { t0 = now; });
  ui.button("Worst case 15 + 1", () => { sA.set(15); sB.set(1); t0 = now; });
  function stages() {
    const st = []; let c = 0;
    for (let i = 0; i < N; i++) { const a = (A >> i) & 1, b = (B >> i) & 1, p = a ^ b, s = p ^ c, co = (a & b) | (c & p); st.push({ a, b, c, s, co, p, g: a & b }); c = co; }
    return st;
  }
  let lastSay = "";
  function say(st, done) {
    const sum = A + B, chain = (() => { let best = 0, run = 0; st.forEach(x => { run = x.co ? run + 1 : 0; best = Math.max(best, run); }); return best; })();
    const k = Math.min(N - 1, done);
    const x = st[k];
    const s = `Stage ${k} (bit ${k}): S${k} = A${k} ⊕ B${k} ⊕ C${k} = ${x.a} ⊕ ${x.b} ⊕ ${x.c} = ${x.s};  C${k + 1} = A${k}·B${k} + C${k}·(A${k} ⊕ B${k}) = ${x.g} + ${x.c}·${x.p} = ${x.co}.  ` +
      `${A} + ${B} = ${sum}${sum > 15 ? ` (needs 5 bits: carry out = 1, a 4-bit register would overflow to ${sum - 16})` : ""}. Longest carry chain: ${chain}. Ripple delay grows linearly, about 2n gate delays for n bits; carry-lookahead adders cut it to O(log n).`;
    if (s !== lastSay) { r.textContent = s; lastSay = s; }
  }
  let hits = [];
  api.onDown = m => { for (const hb of hits) if (Math.abs(m.x - hb.x) < hb.r && Math.abs(m.y - hb.y) < hb.r) { hb.fn(); return; } };
  return (t) => {
    now = t; const { w, h } = api, st = stages();
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h); hits = [];
    const tau = (t - t0) / delay;                 // stage i settles once tau > i + 1
    const done = clamp(Math.floor(tau), 0, N);    // number of settled stages
    const margin = 46, bw = Math.min(120, (w - margin * 2) / N), gap = bw * 0.18, boxW = bw - gap;
    const X = i => w - margin - (i + 0.5) * bw;   // bit 0 on the right
    const yBits = h * 0.17, yBox = h * 0.47, boxH = clamp(h * 0.22, 54, 96), ySum = h * 0.8, br = clamp(bw * 0.16, 10, 17);
    text(ctx, "A", X(N - 1) - bw / 2 - 14, yBits - br - 2, { align: "center", size: 12, weight: 700, color: C.sky });
    text(ctx, "B", X(N - 1) - bw / 2 - 14, yBits + br + 12, { align: "center", size: 12, weight: 700, color: C.pink });
    for (let i = 0; i < N; i++) {
      const x = X(i), s = st[i], settled = i < done, active = i === done && done < N;
      // input bits (tap to toggle)
      [[s.a, x - boxW * 0.22, C.sky, () => sA.set(A ^ (1 << i))], [s.b, x + boxW * 0.22, C.pink, () => sB.set(B ^ (1 << i))]].forEach(([v, bx, col, fn]) => {
        ctx.fillStyle = v ? col : "#1f2e28"; ctx.beginPath(); ctx.arc(bx, yBits, br, 0, 7); ctx.fill();
        ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.stroke();
        text(ctx, String(v), bx, yBits + 1, { align: "center", base: "middle", size: br, weight: 800, color: v ? "#06140f" : C.ink });
        hits.push({ x: bx, y: yBits, r: br + 6, fn });
        wire(ctx, [[bx, yBits + br], [bx, yBox - boxH / 2]], v, t);
      });
      text(ctx, `2${"⁰¹²³"[i]}`, x, yBits - br - 8, { align: "center", size: 11, color: C.dim });
      // full adder box
      ctx.fillStyle = active ? "rgba(255,176,0,.18)" : settled ? "rgba(61,220,132,.12)" : C.pcb;
      rr(ctx, x - boxW / 2, yBox - boxH / 2, boxW, boxH, 10); ctx.fill();
      ctx.strokeStyle = active ? C.amber : settled ? C.green : C.copper; ctx.lineWidth = active ? 3 : 2; ctx.stroke();
      text(ctx, "FA", x, yBox - boxH * 0.16, { align: "center", base: "middle", size: clamp(boxW * 0.2, 11, 18), weight: 800, color: active ? C.amber : C.ink });
      text(ctx, settled ? `${s.a}+${s.b}+${s.c}=${s.co}${s.s}` : active ? "thinking..." : "waiting", x, yBox + boxH * 0.2, { align: "center", base: "middle", size: clamp(boxW * 0.13, 9, 13), color: settled ? C.green : C.dim });
      // sum output
      const sv = settled ? s.s : null;
      wire(ctx, [[x, yBox + boxH / 2], [x, ySum - br - 4]], sv === 1, t);
      bulb(ctx, x, ySum, br * 1.05, sv === 1 ? 1 : 0, sv === null ? "?" : String(sv));
      text(ctx, `S${i}`, x, ySum + br * 2 + 6, { align: "center", size: 11, color: C.dim });
      // carry into this stage, from the right
      const cIn = i === 0 ? 0 : st[i - 1].co, known = i === 0 || i - 1 < done;
      const xr = i === 0 ? w - 8 : X(i - 1) - boxW / 2;
      const cy2 = yBox + boxH * 0.05;
      if (known && cIn) wire(ctx, [[xr, cy2], [x + boxW / 2, cy2]], 1, t);
      else { ctx.strokeStyle = known ? "rgba(243,236,224,.3)" : "rgba(255,176,0,.35)"; ctx.setLineDash(known ? [] : [4, 4]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(xr, cy2); ctx.lineTo(x + boxW / 2, cy2); ctx.stroke(); ctx.setLineDash([]); }
      arrow(ctx, x + boxW / 2 + 8, cy2, x + boxW / 2 + 1, cy2, known && cIn ? C.green : C.dim, 1.5);
      text(ctx, i === 0 ? "C0=0" : `C${i}=${known ? cIn : "?"}`, (xr + x + boxW / 2) / 2, cy2 - 8, { align: "center", size: 10, weight: 600, color: known && cIn ? C.green : C.dim });
    }
    // carry out
    const co = st[N - 1].co, coKnown = done >= N, xl = X(N - 1) - boxW / 2, cy2 = yBox + boxH * 0.05;
    wire(ctx, [[xl, cy2], [Math.max(14, xl - 26), cy2], [Math.max(14, xl - 26), ySum - br - 4]], coKnown && co, t);
    bulb(ctx, Math.max(14, xl - 26), ySum, br * 1.05, coKnown && co ? 1 : 0, coKnown ? String(co) : "?");
    text(ctx, "C4", Math.max(14, xl - 26), ySum + br * 2 + 6, { align: "center", size: 11, color: C.dim });
    const sumStr = coKnown ? bin(A + B, 5) : "?????";
    text(ctx, `${bin(A, N)} + ${bin(B, N)} = ${sumStr}   (${A} + ${B} = ${coKnown ? A + B : "..."})`, w / 2, h - 10, { align: "center", size: w < 420 ? 12 : 15, weight: 700, color: coKnown ? C.gold : C.amber });
    text(ctx, `time: ${clamp(tau, 0, N).toFixed(1)} stage delays`, 10, 16, { size: 11, color: C.dim });
    say(st, done);
  };
}

// ── Frontier: reversible Toffoli gate vs AND, and the Landauer energy ladder
function frontier(api) {
  const { ctx, ui } = api;
  const md = modal(ui);
  let mode = 0, a = 1, b = 1, c = 0, T = 300, runs = 0, lastIn = null;
  const r = ui.readout();
  const kB = 1.380649e-23;
  function say() {
    if (mode === 0) {
      const c2 = c ^ (a & b);
      r.textContent = `Toffoli (CCNOT): (a, b, c) → (a, b, c ⊕ a·b). Now (${a}, ${b}, ${c}) → (${a}, ${b}, ${c2}). Every output pattern comes from exactly one input pattern, so nothing is forgotten and in principle no heat must be paid. With c = 0 the third output is a AND b, so Toffoli can do any classical logic reversibly. AND alone maps 4 inputs onto 2 outputs: output 0 has 3 possible pasts, which is lost information.` +
        (runs ? ` Ran ${runs} time${runs > 1 ? "s" : ""}: Toffoli is its own inverse, so running twice restores the start.` : "");
    } else {
      const E = kB * T * Math.LN2;
      r.textContent = `Landauer limit at ${T} K: kT ln 2 = ${E.toExponential(2)} J per erased bit (${(E / 1.602e-19 * 1000).toFixed(1)} meV). A modern CMOS logic switch, including its local wiring, dissipates very roughly 10⁻¹⁷ to 10⁻¹⁶ J: about ${Math.round(1e-17 / E).toLocaleString("en-US")} to ${Math.round(1e-16 / E).toLocaleString("en-US")} times the limit at this temperature. Order-of-magnitude figures only; they vary by process and circuit.`;
    }
  }
  ui.toggle(["Reversible gates", "Energy per bit"], i => { mode = i; md.show(i); say(); });
  ui.button("Run Toffoli on its output", () => { const c2 = c ^ (a & b); lastIn = [a, b, c]; c = c2; runs++; say(); }); md.tag(0);
  ui.button("Reset", () => { a = 1; b = 1; c = 0; runs = 0; lastIn = null; say(); }); md.tag(0);
  ui.slider("Temperature", 1, 400, 1, T, v => { T = v; say(); return v + " K"; }); md.tag(1);
  md.show(0); say();
  let hits = [];
  api.onDown = m => { for (const hb of hits) if (Math.hypot(m.x - hb.x, m.y - hb.y) < hb.r) { hb.fn(); runs = 0; lastIn = null; say(); return; } };
  function mapping(x, y, w, h, nIn, outs, curIn, label, col, outBits) {
    const ys = k => y + (k + 0.5) * h / nIn;
    const nOut = Math.max(...outs) + 1, yo = k => y + (k + 0.5) * h / (outBits === 1 ? 2 : nOut);
    text(ctx, label, x + w / 2, y - 8, { align: "center", size: 12, weight: 700, color: col });
    for (let k = 0; k < nIn; k++) {
      const hot = k === curIn, o = outs[k];
      ctx.strokeStyle = hot ? col : "rgba(243,236,224,.18)"; ctx.lineWidth = hot ? 2.5 : 1.2;
      ctx.beginPath(); ctx.moveTo(x + 30, ys(k)); ctx.bezierCurveTo(x + w / 2, ys(k), x + w / 2, yo(o), x + w - 30, yo(o)); ctx.stroke();
      text(ctx, bin(k, nIn === 8 ? 3 : 2), x + 26, ys(k), { align: "right", base: "middle", size: 11, weight: hot ? 800 : 500, color: hot ? C.ink : C.dim });
    }
    const seen = new Set(outs);
    seen.forEach(o => { const hot = outs[curIn] === o; text(ctx, bin(o, outBits), x + w - 26, yo(o), { base: "middle", size: 11, weight: hot ? 800 : 500, color: hot ? C.ink : C.dim }); });
  }
  function drawToffoli(t) {
    const { w, h } = api, wide = w >= 620;
    const pw = wide ? w * 0.5 : w, ph = wide ? h : h * 0.5;
    const top = 30, ys = [top + ph * 0.18, top + ph * 0.4, top + ph * 0.62].map(v => Math.min(v, ph - 16));
    const xIn = 34, xOut = pw - 34, gx = pw / 2, c2 = c ^ (a & b), vals = [a, b, c], outs = [a, b, c2];
    text(ctx, "Toffoli gate: tap the inputs", pw / 2, 18, { align: "center", size: 12, color: C.dim });
    ys.forEach((y, k) => {
      wire(ctx, [[xIn + 14, y], [gx, y]], vals[k], t); wire(ctx, [[gx, y], [xOut - 14, y]], outs[k], t);
      const lab = "abc"[k];
      ctx.fillStyle = vals[k] ? C.green : "#24342d"; ctx.beginPath(); ctx.arc(xIn, y, 14, 0, 7); ctx.fill(); ctx.strokeStyle = C.dim; ctx.lineWidth = 1; ctx.stroke();
      text(ctx, String(vals[k]), xIn, y + 1, { align: "center", base: "middle", size: 13, weight: 800, color: vals[k] ? "#06140f" : C.ink });
      text(ctx, lab, xIn - 22, y + 1, { align: "center", base: "middle", size: 12, color: C.dim });
      hits.push({ x: xIn, y, r: 20, fn: () => { if (k === 0) a ^= 1; else if (k === 1) b ^= 1; else c ^= 1; } });
      bulb(ctx, xOut, y, 12, outs[k], String(outs[k]));
      text(ctx, k === 2 ? "c ⊕ ab" : lab, xOut + 18, y + 1, { base: "middle", size: 11, color: C.dim });
    });
    ctx.strokeStyle = C.lilac; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(gx, ys[0]); ctx.lineTo(gx, ys[2] + 12); ctx.stroke();
    [0, 1].forEach(k => { ctx.fillStyle = C.lilac; ctx.beginPath(); ctx.arc(gx, ys[k], 6, 0, 7); ctx.fill(); });
    ctx.beginPath(); ctx.arc(gx, ys[2], 12, 0, 7); ctx.fillStyle = C.bg; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(gx - 12, ys[2]); ctx.lineTo(gx + 12, ys[2]); ctx.stroke();
    if (lastIn) text(ctx, `previous input (${lastIn.join(", ")}) recovered by running again`, pw / 2, Math.min(ph - 4, ys[2] + 36), { align: "center", size: 11, color: C.lilac });
    // mappings
    const mx = wide ? w * 0.52 : 8, my = wide ? 34 : ph + 22, mw = wide ? w * 0.46 : w - 16, mh = wide ? h - 50 : h - ph - 30;
    const tof = Array.from({ length: 8 }, (_, k) => { const A = k >> 2, Bb = (k >> 1) & 1, Cc = k & 1; return (A << 2) | (Bb << 1) | (Cc ^ (A & Bb)); });
    mapping(mx, my, mw * 0.55, mh, 8, tof, (a << 2) | (b << 1) | c, "Toffoli: 8 → 8, one-to-one", C.lilac, 3);
    mapping(mx + mw * 0.58, my, mw * 0.42, mh * 0.6, 4, [0, 0, 0, 1], (a << 1) | b, "AND: 4 → 2", C.coral, 1);
    text(ctx, "3 pasts merge into 0:", mx + mw * 0.79, my + mh * 0.6 + 16, { align: "center", size: 10, color: C.coral });
    text(ctx, "information erased", mx + mw * 0.79, my + mh * 0.6 + 30, { align: "center", size: 10, color: C.coral });
  }
  function drawEnergy() {
    const { w, h } = api, P = { x: 58, y: 26, w: w - 76, h: h - 52 };
    const lo = -24, hi = -14, Y = e => P.y + P.h - (Math.log10(e) - lo) / (hi - lo) * P.h;
    ctx.strokeStyle = C.faint; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(P.x, P.y); ctx.lineTo(P.x, P.y + P.h); ctx.stroke();
    for (let p = lo; p <= hi; p += 2) { text(ctx, `10${String(p).split("").map(ch => "⁻⁰¹²³⁴⁵⁶⁷⁸⁹"["-0123456789".indexOf(ch)]).join("")} J`, P.x - 6, Y(10 ** p) + 4, { align: "right", size: 10, color: C.dim }); ctx.strokeStyle = "rgba(243,236,224,.06)"; ctx.beginPath(); ctx.moveTo(P.x, Y(10 ** p)); ctx.lineTo(P.x + P.w, Y(10 ** p)); ctx.stroke(); }
    const E = kB * T * Math.LN2, sz = w < 420 ? 10 : 12;
    // CMOS band
    ctx.fillStyle = "rgba(255,122,87,.18)"; ctx.fillRect(P.x + 1, Y(1e-16), P.w, Y(1e-17) - Y(1e-16));
    text(ctx, "today's CMOS logic switch (rough order, incl. wiring)", P.x + 8, Y(1e-16) - 6, { size: sz, color: C.coral, weight: 600 });
    const line = (e, col, lab, dash) => { const y = Y(e); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.setLineDash(dash || []); ctx.beginPath(); ctx.moveTo(P.x, y); ctx.lineTo(P.x + P.w, y); ctx.stroke(); ctx.setLineDash([]); text(ctx, lab, P.x + P.w - 4, y - 6, { align: "right", size: sz, color: col, weight: 600 }); };
    line(1.602e-19, C.sky, "1 electron pushed through 1 volt (1 eV)", [6, 4]);
    line(E, C.gold, `Landauer limit kT ln 2 at ${T} K`);
    line(kB * 300 * Math.LN2, "rgba(139,224,139,.6)", "", [2, 4]);
    text(ctx, "300 K reference", P.x + 8, Y(kB * 300 * Math.LN2) + 14, { size: 10, color: C.leaf });
    // gap arrow
    const xA = P.x + P.w * 0.18; arrow(ctx, xA, Y(E) - 4, xA, Y(1e-17) + 4, C.dim, 1.5);
    text(ctx, `gap ≈ ${Math.log10(1e-17 / E).toFixed(1)} to ${Math.log10(1e-16 / E).toFixed(1)} powers of 10`, xA + 8, (Y(E) + Y(1e-17)) / 2, { base: "middle", size: sz, color: C.ink });
    text(ctx, "Erasing a bit must release at least kT ln 2 of heat. Reversible logic avoids erasing.", P.x, h - 8, { size: w < 420 ? 9 : 11, color: C.dim });
  }
  return t => { const { w, h } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h); hits = []; (mode === 0 ? drawToffoli : drawEnergy)(t); };
}

export default {
  id: "binary-logic",
  title: "Binary & logic gates",
  icon: "01",
  color: "#3ddc84",
  hook: "Every photo, song and game on a computer is made of nothing but ons and offs. How can that be enough?",
  levels: {
    explorer: {
      headline: "Light switches that count",
      story: [
        "Deep inside every computer are billions of tiny switches. Each one can only be off or on. We write off as 0 and on as 1. One switch like this is called a bit, short for binary digit. That does not sound like much, but put a few bits in a row and something magical happens: they can stand for numbers.",
        "Imagine a row of light bulbs, each with a label. The bulb on the right is worth 1, the next is worth 2, then 4, then 8. Each bulb is worth double the one to its right. To read the number, add up the labels of the bulbs that are on. If the 8 and the 2 are on, the number is 8 + 2 = 10.",
        "With 4 bulbs you can make every number from 0 to 15. With 8 bulbs you can go all the way to 255. Every extra bulb doubles how many numbers you can show. This counting system is called binary, and computers use it for everything.",
        "Letters, colours and sounds are numbers in disguise. The letter A is stored as 65, a colour is three numbers for red, green and blue, and music is thousands of numbers a second describing how a speaker should wiggle. So a computer really is just a giant box of switches, flicking on and off very, very fast.",
      ],
      analogy: "Binary is like paying with coins worth 1, 2, 4 and 8 pence where you have exactly one of each: you can still pay any amount up to 15.",
      ideas: [
        "A bit is a switch that is either 0 (off) or 1 (on).",
        "In binary each place is worth double the one to its right: 1, 2, 4, 8, 16...",
        "Add up the places that are on to read the number.",
        "Every extra bit doubles how many different numbers you can make.",
      ],
      tryIt: "Flip the switches to make the challenge number. Then switch to 8 bulbs and find the biggest number you can make.",
      quiz: [
        { q: "Bulbs worth 8, 4, 2 and 1. The 4 and the 1 are on. What number is it?", options: ["41", "5", "6", "3"], answer: 1, why: "Add the labels of the bulbs that are on: 4 + 1 = 5." },
        { q: "What is the biggest number you can make with 4 bulbs?", options: ["4", "8", "15", "16"], answer: 2, why: "All on: 8 + 4 + 2 + 1 = 15. Together with 0 that gives 16 different numbers." },
        { q: "What happens when you add one more bulb on the left?", options: ["You can make twice as many numbers", "Nothing changes", "You can make one more number", "The numbers get smaller"], answer: 0, why: "The new bulb is worth double the previous biggest one, so the number of patterns doubles." },
      ],
    },
    builder: {
      headline: "Logic gates: tiny deciders",
      story: [
        "A computer does more than store bits; it combines them. The parts that do this are logic gates. A gate takes one or two input bits and produces an output bit by following a fixed rule. In a chip, each gate is built from a handful of transistors, which are switches controlled by electricity instead of fingers.",
        "The basic rules are simple. AND outputs 1 only if both inputs are 1. OR outputs 1 if at least one input is 1. NOT flips a single bit. XOR, exclusive or, outputs 1 when the two inputs are different. NAND is AND followed by NOT. A truth table lists the output for every possible input, so it describes a gate completely: with two inputs there are only four rows.",
        "Gates can do arithmetic. Adding two single bits gives 0 + 0 = 0, 0 + 1 = 1, 1 + 0 = 1, and 1 + 1 = 10 in binary (that is 2). Look closely: the right-hand sum bit is exactly XOR, and the carry bit is exactly AND. Wire an XOR and an AND to the same two inputs and you have a half adder, the first step towards a calculator.",
        "Here is a surprising fact: NAND on its own is enough. By wiring NAND gates together you can make NOT, AND, OR, XOR, adders, memory and, in the end, a whole processor. That is why NAND is called a universal gate, and why flash memory and many chip designs are built around it.",
      ],
      analogy: "An AND gate is a bank vault that needs two keys turned at once; an OR gate is a room with two doors, either of which lets you in.",
      ideas: [
        "A logic gate turns input bits into an output bit using a fixed rule.",
        "A truth table lists the output for every possible input combination.",
        "AND, OR, NOT, XOR and NAND are the common gates; NAND alone is universal.",
        "A half adder is XOR (sum) plus AND (carry): 1 + 1 = 10.",
      ],
      tryIt: "Pick each gate and tap A and B to fill the truth table in your head before looking. Then open Half adder and make 1 + 1.",
      quiz: [
        { q: "What does XOR output when A = 1 and B = 1?", options: ["0", "1", "2", "It depends on the time"], answer: 0, why: "XOR is 1 only when the inputs differ. Both are 1, so the output is 0." },
        { q: "In a half adder, which gate produces the carry bit?", options: ["OR", "XOR", "AND", "NOT"], answer: 2, why: "There is a carry only when both bits are 1, which is exactly the AND rule." },
        { q: "How many rows does a truth table for a 3-input gate have?", options: ["3", "6", "8", "9"], answer: 2, why: "Each input can be 0 or 1, so there are 2 × 2 × 2 = 8 combinations." },
      ],
    },
    scholar: {
      headline: "Boolean algebra and the ripple-carry adder",
      story: [
        "Boolean algebra treats bits as values in {0, 1} with operations · (AND), + (OR) and ¬ (NOT), plus ⊕ for XOR. It obeys laws you can check from truth tables: distributivity, absorption, and De Morgan's laws ¬(x · y) = ¬x + ¬y and ¬(x + y) = ¬x · ¬y. Any Boolean function of n inputs can be written as an OR of AND terms (sum of products), which is why {AND, OR, NOT} is functionally complete, and since NAND can make all three, so is {NAND}. There are 2^(2ⁿ) distinct functions of n inputs: 16 for n = 2.",
        "A full adder adds three bits: Aᵢ, Bᵢ and an incoming carry Cᵢ. Its outputs are Sᵢ = Aᵢ ⊕ Bᵢ ⊕ Cᵢ and Cᵢ₊₁ = Aᵢ·Bᵢ + Cᵢ·(Aᵢ ⊕ Bᵢ). The term Gᵢ = Aᵢ·Bᵢ says this stage generates a carry, and Pᵢ = Aᵢ ⊕ Bᵢ says it propagates one. Chain n full adders, each carry-out feeding the next carry-in, and you get an n-bit ripple-carry adder.",
        "Ripple-carry is simple but slow in the worst case. The sum bit of stage i is not final until the carry has rippled through every stage below it, so the critical path grows linearly: about 2n gate delays. Adding 1111 + 0001 is the worst case, because every stage propagates. Hardware is a physical circuit, so this delay sets how fast the clock can tick.",
        "Carry-lookahead adders compute every carry directly from the G and P signals, for example C₂ = G₁ + P₁G₀ + P₁P₀C₀, and arrange them as a parallel prefix tree (Kogge-Stone, Brent-Kung). That cuts the delay to O(log n) at the cost of more gates and wiring. The trade-off between depth (speed) and size (area and power) is the central theme of circuit complexity.",
      ],
      analogy: "A ripple-carry adder is a row of dominoes: the last one cannot fall until all the ones before it have; carry-lookahead is a referee who looks at the whole row and shouts the answer for each domino at once.",
      ideas: [
        "Full adder: S = A ⊕ B ⊕ Cin, Cout = A·B + Cin·(A ⊕ B).",
        "Chaining n full adders gives an n-bit ripple-carry adder with O(n) delay.",
        "Generate Gᵢ = AᵢBᵢ and propagate Pᵢ = Aᵢ ⊕ Bᵢ let carries be computed in parallel: O(log n) depth.",
        "{AND, OR, NOT} and {NAND} are functionally complete; De Morgan links them.",
        "A carry out of the top bit means the result overflowed n bits.",
      ],
      tryIt: "Set A and B with the sliders or tap the input bits, then watch the carry ripple from right to left. Press Worst case 15 + 1 and count how many stages the carry crosses.",
      quiz: [
        { q: "For a full adder with A = 1, B = 1, Cin = 1, what are S and Cout?", options: ["S = 0, Cout = 1", "S = 1, Cout = 1", "S = 1, Cout = 0", "S = 0, Cout = 0"], answer: 1, why: "1 + 1 + 1 = 3 = 11 in binary: sum bit 1 and carry 1. Check: 1 ⊕ 1 ⊕ 1 = 1." },
        { q: "How does the worst-case delay of an n-bit ripple-carry adder grow?", options: ["O(1)", "O(log n)", "O(n)", "O(n²)"], answer: 2, why: "A carry may need to pass through all n stages one after another, so delay is linear in n." },
        { q: "By De Morgan's law, ¬(x · y) equals:", options: ["¬x · ¬y", "¬x + ¬y", "x + y", "x ⊕ y"], answer: 1, why: "NOT of an AND is the OR of the NOTs. This is why NAND can build OR: x + y = ¬(¬x · ¬y)." },
      ],
    },
    frontier: {
      headline: "The physics of a bit: heat, reversibility and shrinking switches",
      story: [
        "In 1961 Rolf Landauer argued that information is physical: erasing one bit of information must release at least kT ln 2 of heat into the environment, where k is Boltzmann's constant and T the temperature. At room temperature that is about 3 × 10⁻²¹ joules, absurdly small, but not zero. In 2012 Bérut and colleagues trapped a tiny glass bead in a laser and measured the heat released when they erased a one-bit memory; it approached the Landauer bound, as predicted. Later experiments have tested it in nanomagnets and quantum systems.",
        "Ordinary gates erase information all the time. AND turns four input patterns into two outputs, so if the output is 0 you cannot tell which of three inputs caused it. Charles Bennett showed in 1973 that computation can in principle be done reversibly, keeping enough information to run backwards, so no erasure and no minimum heat is required. Tommaso Toffoli's gate, (a, b, c) → (a, b, c ⊕ ab), is reversible and universal for classical logic, and it is also a standard gate in quantum computing, where all operations except measurement are reversible by nature.",
        "Why does this matter? Today's chips dissipate very roughly thousands to tens of thousands of times more energy per logic switch than the Landauer limit, mostly from charging and discharging wires and transistor gates, plus leakage. Dennard scaling, the rule that shrinking transistors also cut their power so that power density stayed constant, broke down in the mid 2000s, which is why clock speeds stalled and chips went multicore. Node names like 3 nm or 2 nm are now marketing labels rather than any physical length. Industry moved from FinFETs to gate-all-around nanosheet transistors (Samsung from its 3 nm node in 2022, with TSMC's N2 and Intel's 18A following in 2025), and stacked designs such as CFET are under research.",
        "Open questions as of 2026: can adiabatic and reversible circuits save real energy once you count clocks, timing and error correction? Startups and labs are building prototypes, but no reversible processor has yet beaten conventional CMOS on energy for general computing. How far can transistors shrink before atom-scale variability and quantum tunnelling make them unreliable? And which new devices, spintronic, superconducting, or optical, could switch with far less energy? The Landauer limit itself is safe; the engineering gap between it and real chips is where the research is.",
      ],
      analogy: "An ordinary gate is like mixing paint: you cannot unmix it, and that loss costs energy; a reversible gate is like shuffling a deck of cards in a known way, which you can always undo.",
      ideas: [
        "Landauer: erasing one bit releases at least kT ln 2 ≈ 3 × 10⁻²¹ J at room temperature; verified experimentally (Bérut et al., 2012).",
        "Irreversible gates like AND destroy information; reversible gates like Toffoli are one-to-one.",
        "Bennett (1973): any computation can be made reversible, avoiding the Landauer cost in principle.",
        "Real CMOS is still orders of magnitude above the limit; Dennard scaling ended in the mid 2000s.",
        "Gate-all-around transistors are the current frontier; reversible computing is unproven at scale.",
      ],
      tryIt: "Tap the Toffoli inputs and follow the highlighted path in the 8 → 8 map, then run the gate on its own output. Compare the AND map where three inputs crash into one output. In Energy per bit, slide the temperature and watch the limit move.",
      quiz: [
        { q: "According to Landauer's principle, what has an unavoidable minimum energy cost?", options: ["Reading a bit", "Erasing a bit", "Storing a bit forever", "Sending a bit over a wire"], answer: 1, why: "Logically irreversible operations such as erasure must release at least kT ln 2 of heat per bit." },
        { q: "Why is the Toffoli gate reversible while AND is not?", options: ["It uses quantum physics", "It has three outputs and maps the 8 inputs one-to-one onto the 8 outputs", "It runs at a lower voltage", "It never outputs 0"], answer: 1, why: "A one-to-one mapping can always be undone. AND maps 4 inputs to 2 outputs, so information is lost." },
        { q: "What ended around the mid 2000s and stalled clock speeds?", options: ["Moore's law entirely", "Dennard scaling", "The Landauer limit", "Binary arithmetic"], answer: 1, why: "Dennard scaling let smaller transistors use proportionally less power. When it broke down, power density became the limit." },
      ],
    },
  },
  sources: [
    ["Binary number, Wikipedia", "https://en.wikipedia.org/wiki/Binary_number", "explorer"],
    ["Logic gate, Wikipedia", "https://en.wikipedia.org/wiki/Logic_gate", "builder"],
    ["NAND logic, Wikipedia", "https://en.wikipedia.org/wiki/NAND_logic", "builder"],
    ["Adder (electronics), Wikipedia", "https://en.wikipedia.org/wiki/Adder_(electronics)", "scholar"],
    ["Carry-lookahead adder, Wikipedia", "https://en.wikipedia.org/wiki/Carry-lookahead_adder", "scholar"],
    ["Landauer's principle, Wikipedia", "https://en.wikipedia.org/wiki/Landauer%27s_principle", "frontier"],
    ["Bérut et al., Experimental verification of Landauer's principle, Nature (2012)", "https://www.nature.com/articles/nature10872", "frontier"],
    ["Toffoli gate, Wikipedia", "https://en.wikipedia.org/wiki/Toffoli_gate", "frontier"],
    ["Dennard scaling, Wikipedia", "https://en.wikipedia.org/wiki/Dennard_scaling", "frontier"],
    ["International Roadmap for Devices and Systems (IEEE IRDS)", "https://irds.ieee.org/", "frontier"],
  ],
  model(host, level) {
    const pick = { explorer, builder, scholar, frontier }[level] || explorer;
    return stage2d(host, pick);
  },
};
