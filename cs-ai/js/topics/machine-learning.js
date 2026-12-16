// Machine learning & neural networks: learning from examples, neurons, gradient descent, backprop, transformers.
import { stage2d, C, text, arrow, rnd, clamp, fmt } from "../kit.js";

const sig = z => 1 / (1 + Math.exp(-clamp(z, -30, 30)));
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const A = hex(C.coral), B = hex(C.sky);
const mix = (p, a = 0.42) => `rgba(${A.map((v, i) => Math.round(v * (1 - p) + B[i] * p)).join(",")},${a})`;

// ───────── Explorer: add dots, computer learns a boundary ─────────
function dots(host) {
  return stage2d(host, api => {
    const { ctx, ui } = api;
    let pts = [], kind = 0, curvy = 1, wts = new Array(10).fill(0), msg = "";
    const feat = (x, y) => curvy ? [1, x, y, x * x, y * y, x * y, x * x * x, y * y * y, x * x * y, x * y * y] : [1, x, y, 0, 0, 0, 0, 0, 0, 0];
    const pred = (x, y) => { const f = feat(x, y); let z = 0; for (let k = 0; k < 10; k++) z += wts[k] * f[k]; return sig(z); };
    const sprinkle = () => {
      pts = []; const cx = rnd(-0.2, 0.2), cy = rnd(-0.2, 0.2), r = rnd(0.35, 0.55);
      for (let i = 0; i < 26; i++) { const x = rnd(-0.95, 0.95), y = rnd(-0.9, 0.9); pts.push({ x, y, c: Math.hypot(x - cx, y - cy) < r ? 1 : 0 }); }
      wts.fill(0);
    };
    ui.toggle(["Add orange dots", "Add blue dots"], i => (kind = i));
    ui.toggle(["Straight line", "Curvy line"], i => { curvy = i; wts.fill(0); }, 1);
    ui.button("Sprinkle examples", sprinkle);
    ui.button("Clear", () => { pts = []; wts.fill(0); });
    const r = ui.readout();
    const box = () => { const pad = 10, top = 30; return { x: pad, y: top, w: api.w - 2 * pad, h: api.h - top - pad }; };
    api.onDown = m => {
      const b = box(); if (m.x < b.x || m.y < b.y || m.x > b.x + b.w || m.y > b.y + b.h) return;
      pts.push({ x: (m.x - b.x) / b.w * 2 - 1, y: (m.y - b.y) / b.h * 2 - 1, c: kind });
    };
    sprinkle();
    return (t, dt) => {
      const { w, h } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
      // learn: a few steps of gradient descent on logistic regression
      if (pts.length) for (let it = 0; it < 40; it++) {
        const g = new Array(10).fill(0);
        for (const p of pts) { const f = feat(p.x, p.y), e = pred(p.x, p.y) - p.c; for (let k = 0; k < 10; k++) g[k] += e * f[k]; }
        for (let k = 0; k < 10; k++) wts[k] -= 0.5 * (g[k] / pts.length + 0.002 * wts[k]);
      }
      const b = box(), nx = 48, ny = Math.max(10, Math.round(nx * b.h / b.w)), cw = b.w / nx, ch = b.h / ny;
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
        const p = pts.length ? pred((i + 0.5) / nx * 2 - 1, (j + 0.5) / ny * 2 - 1) : 0.5;
        ctx.fillStyle = mix(p, 0.08 + 0.32 * Math.abs(p - 0.5) * 2); ctx.fillRect(b.x + i * cw, b.y + j * ch, cw + 0.6, ch + 0.6);
      }
      // the boundary: cells where prediction crosses 0.5
      if (pts.length) {
        ctx.fillStyle = C.ink;
        for (let i = 0; i < nx * 2; i++) for (let j = 0; j < ny * 2; j++) {
          const x = (i + 0.5) / (nx * 2) * 2 - 1, y = (j + 0.5) / (ny * 2) * 2 - 1, p = pred(x, y);
          if (Math.abs(p - 0.5) < 0.05) ctx.fillRect(b.x + (x + 1) / 2 * b.w - 1, b.y + (y + 1) / 2 * b.h - 1, 2, 2);
        }
      }
      ctx.strokeStyle = C.faint; ctx.lineWidth = 1; ctx.strokeRect(b.x, b.y, b.w, b.h);
      let right = 0;
      for (const p of pts) {
        const X = b.x + (p.x + 1) / 2 * b.w, Y = b.y + (p.y + 1) / 2 * b.h, ok = (pred(p.x, p.y) > 0.5) === (p.c === 1); if (ok) right++;
        ctx.fillStyle = p.c ? C.sky : C.coral; ctx.beginPath(); ctx.arc(X, Y, 7, 0, 7); ctx.fill();
        ctx.strokeStyle = ok ? "#0b1410" : C.ink; ctx.lineWidth = ok ? 1.5 : 3; ctx.stroke();
      }
      text(ctx, "Tap to add dots. The computer shades where it thinks each colour belongs.", w / 2, 19, { align: "center", size: w < 460 ? 11 : 13, weight: 700 });
      msg = pts.length ? `The computer gets ${right} of ${pts.length} dots right. Dots with a white ring are ones it still gets wrong.` : "No examples yet, so the computer has no idea. Add some dots!";
      r.textContent = msg + (curvy ? " Curvy mode lets it bend its line." : " Straight mode only allows a straight line, so some patterns are impossible.");
    };
  });
}

// ───────── Builder: one neuron + gradient descent ─────────
const HOURS = [[0.5, 0], [1, 0], [1.5, 0], [2, 0], [2.5, 0], [3, 1], [3.5, 0], [4, 0], [4.5, 1], [5, 1], [5.5, 0], [6, 1], [6.5, 1], [7, 1], [8, 1], [9, 1]];
function neuron(host) {
  return stage2d(host, api => {
    const { ctx, ui } = api;
    let w = -0.5, b = 2, lr = 0.1, run = false, syncing = false, steps = 0;
    const loss = (W, Bb) => { let s = 0; for (const [x, y] of HOURS) { const p = clamp(sig(W * x + Bb), 1e-9, 1 - 1e-9); s -= y * Math.log(p) + (1 - y) * Math.log(1 - p); } return s / HOURS.length; };
    const grad = () => { let gw = 0, gb = 0; for (const [x, y] of HOURS) { const e = sig(w * x + b) - y; gw += e * x; gb += e; } return [gw / HOURS.length, gb / HOURS.length]; };
    const wS = ui.slider("weight w", -2, 4, 0.01, w, v => { if (!syncing) { w = v; steps = 0; } return v.toFixed(2); });
    const bS = ui.slider("bias b", -12, 6, 0.01, b, v => { if (!syncing) { b = v; steps = 0; } return v.toFixed(2); });
    ui.slider("learning rate", 0.01, 0.6, 0.01, lr, v => { lr = v; return v.toFixed(2); });
    const go = ui.button("Roll downhill", () => (run = !run));
    ui.button("One step", () => step());
    ui.button("Random start", () => { w = rnd(-1.5, 3); b = rnd(-10, 4); steps = 0; sync(); });
    const r = ui.readout();
    const sync = () => { syncing = true; wS.set(w); bS.set(b); syncing = false; };
    function step() { const [gw, gb] = grad(); w = clamp(w - lr * gw * 1.0, -2, 4); b = clamp(b - lr * gb * 6, -12, 6); steps++; sync(); }
    return (t, dt) => {
      const { w: W, h: H } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
      if (run) for (let k = 0; k < 3; k++) step();
      go.textContent = run ? "Pause" : "Roll downhill";
      const wide = W > 640, P1 = wide ? { x: 40, y: 34, w: W / 2 - 60, h: H - 80 } : { x: 36, y: 30, w: W - 50, h: H * 0.42 - 40 };
      const P2 = wide ? { x: W / 2 + 30, y: 34, w: W / 2 - 50, h: H - 80 } : { x: 36, y: H * 0.42 + 26, w: W - 50, h: H * 0.58 - 60 };
      // panel 1: data + sigmoid
      text(ctx, "Will they pass? p = σ(w·hours + b)", P1.x, P1.y - 12, { weight: 700, size: 12, color: C.lilac });
      ctx.strokeStyle = C.faint; ctx.strokeRect(P1.x, P1.y, P1.w, P1.h);
      const X1 = x => P1.x + x / 10 * P1.w, Y1 = p => P1.y + (1 - p) * P1.h;
      ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(P1.x, Y1(0.5)); ctx.lineTo(P1.x + P1.w, Y1(0.5)); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = C.lilac; ctx.lineWidth = 3; ctx.beginPath();
      for (let i = 0; i <= 100; i++) { const x = i / 10; ctx.lineTo(X1(x), Y1(sig(w * x + b))); } ctx.stroke();
      for (const [x, y] of HOURS) { ctx.fillStyle = y ? C.leaf : C.red; ctx.beginPath(); ctx.arc(X1(x), Y1(y), 6, 0, 7); ctx.fill(); }
      text(ctx, "pass", P1.x - 4, Y1(1) + 4, { align: "right", size: 10, color: C.leaf }); text(ctx, "fail", P1.x - 4, Y1(0) + 4, { align: "right", size: 10, color: C.red });
      text(ctx, "hours practised →", P1.x + P1.w, P1.y + P1.h + 14, { align: "right", size: 10, color: C.dim });
      // panel 2: loss over w (b held at current value)
      text(ctx, `Loss as w changes (b fixed at ${b.toFixed(2)})`, P2.x, P2.y - 12, { weight: 700, size: 12, color: C.gold });
      ctx.strokeStyle = C.faint; ctx.lineWidth = 1; ctx.strokeRect(P2.x, P2.y, P2.w, P2.h);
      const ls = []; let mx = 0; for (let i = 0; i <= 120; i++) { const v = loss(-2 + i / 20, b); ls.push(v); mx = Math.max(mx, v); }
      mx = Math.min(mx, 6); const X2 = v => P2.x + (v + 2) / 6 * P2.w, Y2 = v => P2.y + P2.h - clamp(v / mx, 0, 1) * (P2.h - 8);
      ctx.strokeStyle = C.gold; ctx.lineWidth = 2.5; ctx.beginPath(); ls.forEach((v, i) => ctx.lineTo(X2(-2 + i / 20), Y2(v))); ctx.stroke();
      const L = loss(w, b), [gw, gb] = grad(), bx = X2(w), by = Y2(L);
      const dx = 0.6, slope = (Y2(L + gw * dx) - by) / (X2(w + dx) - bx);
      ctx.strokeStyle = C.dim; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(bx - 40, by - 40 * slope); ctx.lineTo(bx + 40, by + 40 * slope); ctx.stroke();
      if (Math.abs(gw) > 0.003) arrow(ctx, bx, by - 16, bx - Math.sign(gw) * clamp(Math.abs(gw) * 60, 10, 50), by - 16, C.sky, 2);
      ctx.fillStyle = C.coral; ctx.beginPath(); ctx.arc(bx, by - 7, 7, 0, 7); ctx.fill();
      text(ctx, "w →", P2.x + P2.w, P2.y + P2.h + 14, { align: "right", size: 10, color: C.dim });
      let acc = 0; for (const [x, y] of HOURS) if ((sig(w * x + b) > 0.5) === (y === 1)) acc++;
      r.textContent = `w = ${w.toFixed(3)}, b = ${b.toFixed(3)}, loss = ${L.toFixed(4)}, ∂L/∂w = ${gw.toFixed(4)}, ∂L/∂b = ${gb.toFixed(4)}, accuracy ${acc}/${HOURS.length}, steps ${steps}. The blue arrow points downhill: w ← w − rate × ∂L/∂w.`;
    };
  });
}

// ───────── Scholar: a small MLP trained with backprop ─────────
function makeData(kind) {
  const P = [];
  if (kind === 0) for (let i = 0; i < 200; i++) { const x = rnd(-1, 1), y = rnd(-1, 1); if (Math.abs(x) < 0.06 || Math.abs(y) < 0.06) continue; P.push([x, y, x * y > 0 ? 1 : 0]); }
  else if (kind === 1) for (let i = 0; i < 200; i++) { const c = i % 2, r = c ? rnd(0, 0.42) : rnd(0.6, 0.95), a = rnd(0, 6.283); P.push([r * Math.cos(a), r * Math.sin(a), c]); }
  else for (let i = 0; i < 220; i++) { const c = i % 2, s = (i >> 1) / 110, r = 0.1 + 0.85 * s, a = s * 3.2 * Math.PI + c * Math.PI; P.push([r * Math.cos(a) + rnd(-0.04, 0.04), r * Math.sin(a) + rnd(-0.04, 0.04), c]); }
  return P;
}
function mlp(host) {
  return stage2d(host, api => {
    const { ctx, ui } = api;
    let data = makeData(2), kind = 2, H = 10, lr = 0.02, net, hist = [], epoch = 0, running = true, relu = false;
    const init = () => {
      const S = [2, H, H, 1]; net = { S, W: [], b: [], mW: [], vW: [], mb: [], vb: [], t: 0 };
      for (let l = 0; l < 3; l++) {
        const n = S[l + 1] * S[l], sc = Math.sqrt(2 / (S[l] + S[l + 1]));
        net.W.push(Float64Array.from({ length: n }, () => rnd(-1, 1) * sc * 1.7)); net.b.push(new Float64Array(S[l + 1]));
        net.mW.push(new Float64Array(n)); net.vW.push(new Float64Array(n)); net.mb.push(new Float64Array(S[l + 1])); net.vb.push(new Float64Array(S[l + 1]));
      }
      hist = []; epoch = 0;
    };
    const act = z => relu ? Math.max(0, z) : Math.tanh(z), dact = (z, a) => relu ? (z > 0 ? 1 : 0) : 1 - a * a;
    const forward = (x, y, keep) => {
      let a = [x, y]; const Z = [], As = [a];
      for (let l = 0; l < 3; l++) {
        const { S } = net, o = new Float64Array(S[l + 1]), z = new Float64Array(S[l + 1]);
        for (let j = 0; j < S[l + 1]; j++) { let s = net.b[l][j]; for (let i = 0; i < S[l]; i++) s += net.W[l][j * S[l] + i] * a[i]; z[j] = s; o[j] = l === 2 ? sig(s) : act(s); }
        Z.push(z); As.push(o); a = o;
      }
      return keep ? { Z, As } : a[0];
    };
    const trainStep = () => {
      const { S } = net, gW = net.W.map(w => new Float64Array(w.length)), gb = net.b.map(b => new Float64Array(b.length)); let L = 0;
      for (const [x, y, c] of data) {
        const { Z, As } = forward(x, y, true), p = As[3][0];
        L -= c * Math.log(p + 1e-9) + (1 - c) * Math.log(1 - p + 1e-9);
        let d = [p - c]; // dL/dz at output for sigmoid + cross-entropy
        for (let l = 2; l >= 0; l--) {
          const nd = new Float64Array(S[l]);
          for (let j = 0; j < S[l + 1]; j++) { gb[l][j] += d[j]; for (let i = 0; i < S[l]; i++) { gW[l][j * S[l] + i] += d[j] * As[l][i]; nd[i] += d[j] * net.W[l][j * S[l] + i]; } }
          if (l > 0) for (let i = 0; i < S[l]; i++) nd[i] *= dact(Z[l - 1][i], As[l][i]);
          d = nd;
        }
      }
      // Adam update
      net.t++; const b1 = 0.9, b2 = 0.999, n = data.length, c1 = 1 - b1 ** net.t, c2 = 1 - b2 ** net.t;
      const upd = (P, G, M, V) => { for (let k = 0; k < P.length; k++) { const g = G[k] / n; M[k] = b1 * M[k] + (1 - b1) * g; V[k] = b2 * V[k] + (1 - b2) * g * g; P[k] -= lr * (M[k] / c1) / (Math.sqrt(V[k] / c2) + 1e-8); } };
      for (let l = 0; l < 3; l++) { upd(net.W[l], gW[l], net.mW[l], net.vW[l]); upd(net.b[l], gb[l], net.mb[l], net.vb[l]); }
      epoch++; return L / n;
    };
    ui.toggle(["XOR", "Circle", "Spiral"], i => { kind = i; data = makeData(i); init(); }, 2);
    ui.toggle(["tanh", "ReLU"], i => { relu = !!i; init(); });
    ui.slider("hidden units per layer", 2, 16, 1, H, v => { H = v; init(); return `${v} (${fmt(2 * v + v + v * v + v + v + 1)} params)`; });
    ui.slider("learning rate", -3, -0.7, 0.05, Math.log10(lr), v => { lr = 10 ** v; return lr.toFixed(3); });
    const pb = ui.button("Pause", () => (running = !running));
    ui.button("New random weights", init);
    const r = ui.readout();
    init();
    return (t, dt) => {
      const { w, h } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
      if (running) for (let k = 0; k < 4; k++) { const L = trainStep(); if (epoch % 2 === 0) hist.push(L); }
      if (hist.length > 600) hist = hist.filter((_, i) => i % 2 === 0);
      pb.textContent = running ? "Pause" : "Train";
      const wide = w > 600, s = wide ? Math.min(h - 40, w * 0.55) : Math.min(w - 20, h * 0.62), R = { x: wide ? 14 : (w - s) / 2, y: 28, w: s, h: s };
      const G = 44, cs = s / G;
      for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) { const p = forward((i + 0.5) / G * 2 - 1, 1 - (j + 0.5) / G * 2, false); ctx.fillStyle = mix(p, 0.1 + 0.4 * Math.abs(p - 0.5) * 2); ctx.fillRect(R.x + i * cs, R.y + j * cs, cs + 0.6, cs + 0.6); }
      let acc = 0;
      for (const [x, y, c] of data) { const p = forward(x, y, false); if ((p > 0.5) === (c === 1)) acc++; ctx.fillStyle = c ? C.sky : C.coral; ctx.beginPath(); ctx.arc(R.x + (x + 1) / 2 * s, R.y + (1 - y) / 2 * s, 3.2, 0, 7); ctx.fill(); }
      ctx.strokeStyle = C.faint; ctx.strokeRect(R.x, R.y, s, s);
      text(ctx, "Decision regions of a 2-layer MLP", R.x, 18, { weight: 700, size: 12, color: C.lilac });
      // loss curve
      const Q = wide ? { x: R.x + s + 40, y: 40, w: w - R.x - s - 56, h: h * 0.5 } : { x: 34, y: R.y + s + 24, w: w - 48, h: h - R.y - s - 40 };
      if (Q.h > 30 && Q.w > 60) {
        text(ctx, "Training loss (cross-entropy)", Q.x, Q.y - 8, { weight: 700, size: 12, color: C.gold });
        ctx.strokeStyle = C.faint; ctx.strokeRect(Q.x, Q.y, Q.w, Q.h);
        const mx = Math.max(0.8, ...hist.slice(0, 20));
        ctx.strokeStyle = C.gold; ctx.lineWidth = 2; ctx.beginPath(); hist.forEach((L, i) => ctx.lineTo(Q.x + i / Math.max(1, hist.length - 1) * Q.w, Q.y + Q.h - clamp(L / mx, 0, 1) * Q.h)); ctx.stroke();
        text(ctx, mx.toFixed(2), Q.x - 4, Q.y + 8, { align: "right", size: 10, color: C.dim }); text(ctx, "0", Q.x - 4, Q.y + Q.h, { align: "right", size: 10, color: C.dim });
        if (wide) {
          const eq = ["h₁ = " + (relu ? "ReLU" : "tanh") + "(W₁x + b₁)", "h₂ = " + (relu ? "ReLU" : "tanh") + "(W₂h₁ + b₂)", "ŷ = σ(W₃h₂ + b₃)", "L = −mean[y log ŷ + (1−y) log(1−ŷ)]", "δ₃ = ŷ − y,  δₗ = (Wₗ₊₁ᵀ δₗ₊₁) ⊙ f′(zₗ)", "∂L/∂Wₗ = δₗ hₗ₋₁ᵀ   (backprop)", "update: Adam, full batch"];
          eq.forEach((e, i) => text(ctx, e, Q.x, Q.y + Q.h + 28 + i * 18, { size: 12, color: i > 3 ? C.sky : C.ink }));
        }
      }
      const L = hist[hist.length - 1] ?? 0;
      r.textContent = `Epoch ${fmt(epoch)}  ·  loss ${L.toFixed(4)}  ·  accuracy ${acc}/${data.length}  ·  layers 2 → ${H} → ${H} → 1. Try 2 hidden units on the spiral: too few to bend the boundary enough.`;
    };
  });
}

// ───────── Frontier: attention heatmap + scaling law ─────────
const TOK = ["The", "animal", "didn't", "cross", "the", "street", "because", "it", "was", "too", "tired"];
function scores(head, last) {
  const n = TOK.length, S = Array.from({ length: n }, () => new Array(n).fill(0));
  if (head === 0) for (let i = 0; i < n; i++) { S[i][i] = 1; if (i) S[i][i - 1] = 3.5; }
  else if (head === 1) {
    const noun = last ? 5 : 1, other = last ? 1 : 5;
    for (let i = 0; i < n; i++) S[i][i] = 1.5;
    S[7][noun] = 4.5; S[7][other] = 1.8; S[10][noun] = 3.5; S[10][7] = 2.8; S[8][7] = 2; S[9][10] = 2;
  } else {
    for (let i = 0; i < n; i++) S[i][i] = 0.5;
    S[0][1] = 3; S[4][5] = 3; S[1][3] = 2.2; S[2][3] = 3; S[2][1] = 2; S[3][1] = 2.8; S[3][5] = 2.6; S[5][3] = 2.5;
    S[6][8] = 2.4; S[7][8] = 2.2; S[8][7] = 3; S[9][10] = 3; S[10][7] = 2.2; S[10][9] = 2;
  }
  return S;
}
function frontier(host) {
  return stage2d(host, api => {
    const { ctx, ui } = api;
    let mode = 0, head = 1, last = 0, temp = 1, sel = 7, logN = 9;
    const tok = () => TOK.map((t, i) => (i === 10 ? (last ? "wide" : "tired") : t));
    ui.toggle(["Attention", "Scaling law"], i => (mode = i));
    ui.toggle(["Head A: previous word", "Head B: who is 'it'?", "Head C: grammar links"], i => (head = i), 1);
    ui.toggle(["...too tired", "...too wide"], i => (last = i));
    ui.slider("sharpness (1/temperature)", 0.2, 3, 0.05, 1, v => { temp = 1 / v; return v.toFixed(2); });
    ui.slider("model size N (scaling view)", 6, 12, 0.05, 9, v => { logN = v; return `10^${v.toFixed(1)} params`; });
    const r = ui.readout();
    let cells = null;
    api.onDown = m => {
      if (mode !== 0 || !cells) return;
      const { gx, gy, cs, chips } = cells, n = TOK.length;
      const row = Math.floor((m.y - gy) / cs), col = Math.floor((m.x - gx) / cs);
      if (row >= 0 && row < n && col >= 0 && col < n) { sel = row; return; }
      chips.forEach((c, i) => { if (m.x >= c.x && m.x <= c.x + c.w && Math.abs(m.y - c.y) < 14) sel = i; });
    };
    return (t, dt) => {
      const { w, h } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
      if (mode === 1) return scaling(t);
      const T = tok(), n = T.length, S = scores(head, last);
      const Am = S.map(row => { const e = row.map(v => Math.exp(v / temp)), z = e.reduce((a, b) => a + b, 0); return e.map(v => v / z); });
      // sentence chips with arcs from the selected word
      const fs = w < 460 ? 11 : 13; ctx.font = `600 ${fs}px "Inter Tight", system-ui, sans-serif`;
      const widths = T.map(s => ctx.measureText(s).width + 12), total = widths.reduce((a, b) => a + b + 4, 0);
      const rows = total > w - 20 ? 2 : 1, chips = []; let x = 0, y = 0, rowW = [0, 0];
      T.forEach((s, i) => { const ri = rows === 2 && i >= 6 ? 1 : 0; chips.push({ x: rowW[ri], y: ri, w: widths[i] }); rowW[ri] += widths[i] + 4; });
      chips.forEach(c => { c.x += (w - rowW[c.y]) / 2; c.y = 64 + c.y * 50; });
      text(ctx, "Tap a word (or a row) to see where it looks", w / 2, 16, { align: "center", weight: 700, size: fs });
      for (let j = 0; j < n; j++) {
        const a = Am[sel][j]; if (a < 0.03) continue;
        const c1 = chips[sel], c2 = chips[j], x1 = c1.x + c1.w / 2, x2 = c2.x + c2.w / 2, y1 = c1.y - 12, y2 = c2.y - 12;
        ctx.strokeStyle = `rgba(231,179,255,${0.25 + a * 0.75})`; ctx.lineWidth = 1 + a * 8; ctx.beginPath(); ctx.moveTo(x1, y1);
        ctx.quadraticCurveTo((x1 + x2) / 2, Math.min(y1, y2) - 14 - Math.abs(x2 - x1) * 0.18, x2, y2); ctx.stroke();
      }
      chips.forEach((c, i) => {
        const a = Am[sel][i]; ctx.fillStyle = i === sel ? C.gold : `rgba(231,179,255,${0.1 + a * 0.8})`;
        ctx.beginPath(); ctx.roundRect(c.x, c.y - 11, c.w, 22, 6); ctx.fill();
        text(ctx, T[i], c.x + c.w / 2, c.y + 1, { align: "center", base: "middle", size: fs, weight: 600, color: i === sel || a > 0.4 ? "#10140f" : C.ink });
      });
      // heatmap
      const top = chips[chips.length - 1].y + 30, lab = w < 460 ? 44 : 56, cs = clamp(Math.min((w - lab - 20) / n, (h - top - 40) / n), 10, 34);
      const gx = (w - (lab + cs * n)) / 2 + lab, gy = top + 12;
      for (let i = 0; i < n; i++) {
        text(ctx, T[i], gx - 4, gy + i * cs + cs / 2, { align: "right", base: "middle", size: clamp(cs * 0.45, 8, 11), color: i === sel ? C.gold : C.dim });
        for (let j = 0; j < n; j++) { const a = Am[i][j]; ctx.fillStyle = `rgba(231,179,255,${0.04 + a * 0.96})`; ctx.fillRect(gx + j * cs, gy + i * cs, cs - 1, cs - 1); }
      }
      ctx.strokeStyle = C.gold; ctx.lineWidth = 2; ctx.strokeRect(gx - 1, gy + sel * cs - 1, cs * n + 1, cs + 1);
      text(ctx, "rows = query word, columns = key word, brightness = attention weight", gx + cs * n / 2, gy + cs * n + 14, { align: "center", size: 10, color: C.dim });
      cells = { gx, gy, cs, chips };
      const top3 = Am[sel].map((a, j) => [a, j]).sort((p, q) => q[0] - p[0]).slice(0, 3).map(([a, j]) => `${T[j]} ${(a * 100).toFixed(0)}%`).join(", ");
      r.textContent = `"${T[sel]}" attends to: ${top3}. Each row is softmax(q·k / √d) and sums to 1. These scores are hand-made to mimic heads found in real models; in a real transformer they are learned. Switch "tired" to "wide" and watch Head B move "it" from the animal to the street.`;
    };
    function scaling() {
      const { w, h } = api, P = { x: 50, y: 34, w: w - 70, h: h - 90 };
      text(ctx, "Kaplan et al. 2020: test loss falls as a power law in model size", P.x, 20, { weight: 700, size: w < 460 ? 11 : 13, color: C.lilac });
      ctx.strokeStyle = C.faint; ctx.lineWidth = 1; ctx.strokeRect(P.x, P.y, P.w, P.h);
      const Lf = lg => (10 ** lg / 8.8e13) ** -0.076, lo = Lf(12) * 0.9, hi = Lf(6) * 1.05;
      const X = lg => P.x + (lg - 6) / 6 * P.w, Y = L => P.y + (Math.log(hi) - Math.log(L)) / (Math.log(hi) - Math.log(lo)) * P.h;
      for (let k = 6; k <= 12; k++) { ctx.strokeStyle = C.faint; ctx.beginPath(); ctx.moveTo(X(k), P.y); ctx.lineTo(X(k), P.y + P.h); ctx.stroke(); text(ctx, `10${"⁶⁷⁸⁹"[k - 6] ?? ["¹⁰", "¹¹", "¹²"][k - 10]}`, X(k), P.y + P.h + 14, { align: "center", size: 10, color: C.dim }); }
      ctx.setLineDash([5, 5]); ctx.strokeStyle = C.dim; ctx.beginPath(); ctx.moveTo(X(9.3), P.y); ctx.lineTo(X(9.3), P.y + P.h); ctx.stroke(); ctx.setLineDash([]);
      text(ctx, "largest fitted ≈ 1.5B", X(9.3) + 4, P.y + 14, { size: 10, color: C.dim });
      ctx.strokeStyle = C.lilac; ctx.lineWidth = 3; ctx.beginPath(); for (let lg = 6; lg <= 12.001; lg += 0.05) ctx.lineTo(X(lg), Y(Lf(lg))); ctx.stroke();
      const L = Lf(logN); ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(X(logN), Y(L), 8, 0, 7); ctx.fill();
      text(ctx, `${L.toFixed(2)} nats/token`, X(logN), Y(L) - 14, { align: logN > 11 ? "right" : "center", size: 12, weight: 700, color: C.gold });
      text(ctx, "parameters N (log scale) →", P.x + P.w, P.y + P.h + 30, { align: "right", size: 10, color: C.dim });
      r.textContent = `L(N) = (N / 8.8×10¹³)^−0.076 (non-embedding parameters, data not limiting). Each 10× in size cuts loss by about ${((1 - 10 ** -0.076) * 100).toFixed(0)}%. Right of the dashed line is extrapolation: nobody knows exactly where, or whether, such curves bend, and lower loss does not tell you which abilities appear.`;
    }
  });
}

export default {
  id: "machine-learning",
  title: "Machine learning & neural networks",
  icon: "AI",
  color: "#e7b3ff",
  hook: "What if, instead of writing every rule, you could show a computer examples and let it figure out the rules by itself?",
  levels: {
    explorer: {
      headline: "Learning from examples",
      story: [
        "How did you learn to tell a cat from a dog? Nobody gave you a rulebook saying 'pointy ears plus whiskers equals cat'. You simply saw lots of cats and lots of dogs, and your brain worked out the difference. Machine learning is a way to make computers learn like that: from examples instead of rules.",
        "Here is the trick. The computer starts with a guess that is almost random. It looks at an example and checks whether its guess was right. If it was wrong, it nudges its insides a tiny bit so the guess would have been a little better. Then it does that again, thousands or millions of times.",
        "Many learning programs are called neural networks, because they were inspired by the brain's neurons. Each tiny 'neuron' is really just a little calculator that adds up numbers and passes the answer on. Stack thousands of them in layers and they can recognise faces, translate languages or chat with you.",
        "But computers do not understand the world the way you do. If every cat picture they saw was on a sofa, they might decide that sofas mean cat! Good examples matter a lot, and people have to check what the computer has really learned.",
      ],
      analogy: "It is like learning to throw a ball into a basket: you miss, notice whether you threw too far or too short, adjust a little, and try again until you score most of the time.",
      ideas: [
        "Machine learning means learning rules from examples instead of being told them.",
        "The computer improves by making a guess, measuring its mistake, and adjusting a little, over and over.",
        "More, better and fairer examples usually lead to a better learner.",
        "A learned model can be wrong in surprising ways, so people must test it.",
      ],
      tryIt: "Tap to add orange dots and blue dots, or press Sprinkle. Watch the computer shade the picture to show where it thinks each colour belongs. Try making a ring of blue inside orange, then switch to Straight line and see why it gets stuck.",
      quiz: [
        { q: "How does a machine learning program usually get better?", options: ["Someone types in every rule", "It learns from lots of examples and fixes its mistakes", "It reads its own code", "It gets a faster battery"], answer: 1, why: "It guesses, checks how wrong it was, and adjusts itself a little, many many times." },
        { q: "Every dog photo a computer saw was taken on grass. What might go wrong?", options: ["Nothing at all", "It might think grass means dog", "It will refuse to learn", "It will learn to bark"], answer: 1, why: "Computers latch onto any pattern that helps, even a silly one like the background. That is why varied examples matter." },
        { q: "Why are they called neural networks?", options: ["They are made of real brain cells", "They were inspired by how neurons in the brain connect", "They only work on brains", "They were invented by a neuron"], answer: 1, why: "The idea came from the brain, but each artificial neuron is just a simple calculation." },
      ],
    },
    builder: {
      headline: "A single neuron rolls downhill",
      story: [
        "The simplest neural network is one neuron. It takes inputs, multiplies each by a weight, adds a bias, and squashes the total through a function. With one input x it computes z = w·x + b, then p = σ(z), where the sigmoid σ(z) = 1 / (1 + e⁻ᶻ) turns any number into a probability between 0 and 1.",
        "To learn, we need a way to score mistakes. This score is called the loss. For yes or no questions we use cross-entropy: if the right answer was yes and the neuron said p, the loss is −log(p). Saying 0.99 when the answer is yes costs almost nothing; saying 0.01 costs a lot.",
        "Now picture the loss as a landscape: every pair of values (w, b) is a spot on the map, and the height is how wrong the neuron is there. Learning means finding the lowest valley. We do that with gradient descent: measure the slope (the gradient) where we stand and take a small step downhill. Repeat.",
        "The step size is the learning rate. Too small and training crawls. Too big and you overshoot the valley and bounce around, or even fly off. Choosing it well is a real skill, and modern tools adjust it automatically.",
        "One neuron can only draw a straight dividing line (or a single threshold in one dimension). To learn curves, circles and spirals you need many neurons in layers, which is the next level.",
      ],
      analogy: "Gradient descent is like walking down a foggy hill: you cannot see the bottom, but you can feel which way the ground slopes under your feet, so you keep stepping that way.",
      ideas: [
        "A neuron computes p = σ(w·x + b): weight, bias, squash.",
        "The loss measures how wrong the predictions are; cross-entropy punishes confident mistakes hard.",
        "Gradient descent updates w ← w − η·∂L/∂w, where η is the learning rate.",
        "Learning rate too small means slow; too large means overshooting.",
      ],
      tryIt: "Drag the weight and bias sliders yourself and watch the curve and the loss. Then press Random start and Roll downhill to let gradient descent do it. Try a learning rate of 0.6 and see it wobble.",
      quiz: [
        { q: "What does the sigmoid function do?", options: ["Sorts the data", "Turns any number into a value between 0 and 1", "Adds the bias", "Counts the examples"], answer: 1, why: "σ(z) = 1/(1+e⁻ᶻ) squashes the line into a probability." },
        { q: "The gradient ∂L/∂w is positive. Which way should w move to reduce the loss?", options: ["Increase w", "Decrease w", "Leave it", "Set it to zero"], answer: 1, why: "Positive slope means loss goes up as w increases, so step the other way: w ← w − η·∂L/∂w." },
        { q: "What usually happens if the learning rate is far too large?", options: ["Training is perfectly smooth", "The steps overshoot and the loss bounces or explodes", "The model gets more neurons", "Nothing changes"], answer: 1, why: "Big steps jump across the valley instead of settling into it." },
      ],
    },
    scholar: {
      headline: "Multilayer perceptrons and backpropagation",
      story: [
        "A multilayer perceptron (MLP) stacks layers: h₁ = f(W₁x + b₁), h₂ = f(W₂h₁ + b₂), ŷ = σ(W₃h₂ + b₃), where f is a nonlinearity such as tanh or ReLU(z) = max(0, z). Without f the whole stack collapses into one linear map, so the nonlinearity is what lets the network bend its decision boundary. The universal approximation theorem says one wide enough hidden layer can approximate any continuous function on a bounded region, though it says nothing about how many units you need or how to find the weights.",
        "Training minimises the average loss L(θ) over the data by gradient descent. Computing ∂L/∂θ for every weight efficiently is the job of backpropagation, which is just the chain rule applied in reverse order through the computation graph. Define δₗ = ∂L/∂zₗ. For sigmoid output with cross-entropy, δ₃ = ŷ − y; then δₗ = (Wₗ₊₁ᵀ δₗ₊₁) ⊙ f′(zₗ), and ∂L/∂Wₗ = δₗ hₗ₋₁ᵀ. One backward pass costs about the same as one forward pass, which is what makes training networks with billions of weights possible.",
        "The loss surface of a network is not convex, so gradient descent has no guarantee of finding the global minimum. In practice, for large overparameterised networks, it finds solutions that fit the training data and still generalise well. Explaining why is an active research area involving implicit regularisation, flat minima, and phenomena like double descent.",
        "Practical training uses stochastic mini-batches (SGD) and adaptive optimisers like Adam, which keeps running averages of each gradient and its square to give every parameter its own step size. Initialisation matters too: Xavier or He scaling keeps signals from shrinking or exploding as they pass through layers.",
        "The XOR problem is the classic reason for depth: no single straight line separates the four XOR corners, which is part of why Minsky and Papert's 1969 critique of single-layer perceptrons stung. Rumelhart, Hinton and Williams popularised backpropagation for multilayer networks in 1986, and the idea had earlier roots in work by Linnainmaa and Werbos.",
      ],
      analogy: "Backpropagation is like a company tracing a customer complaint backwards through every department, giving each one a share of the blame proportional to how much it contributed, so everyone knows exactly how to adjust.",
      ideas: [
        "Nonlinear activations between layers let an MLP represent curved decision boundaries.",
        "Backprop computes all gradients with the chain rule in one backward pass, at roughly the cost of a forward pass.",
        "Loss landscapes are non-convex, yet large networks trained by SGD or Adam generalise surprisingly well.",
        "Capacity (width and depth), learning rate, initialisation and data all shape what is learned.",
      ],
      tryIt: "Watch the network learn the spiral, then switch to XOR and Circle. Set hidden units to 2 and see the boundary fail; raise it and see it succeed. Push the learning rate up and watch the loss curve become noisy.",
      quiz: [
        { q: "Why do MLPs need a nonlinear activation between layers?", options: ["To make training faster", "Otherwise all the layers combine into one linear function", "To reduce memory", "Because GPUs require it"], answer: 1, why: "A product of linear maps is linear, so a stack without nonlinearity can only draw straight boundaries." },
        { q: "For a sigmoid output and cross-entropy loss, the error signal at the output pre-activation is...", options: ["ŷ(1 − ŷ)", "ŷ − y", "log ŷ", "(ŷ − y)²"], answer: 1, why: "The σ′ term cancels with the derivative of cross-entropy, leaving δ = ŷ − y. That neat cancellation is one reason this pairing is standard." },
        { q: "What is backpropagation, mathematically?", options: ["A random search over weights", "Reverse-mode application of the chain rule", "A kind of decision tree", "Solving a linear system exactly"], answer: 1, why: "It computes gradients by passing derivatives backwards through the graph, which is reverse-mode automatic differentiation." },
      ],
    },
    frontier: {
      headline: "Transformers, scaling and looking inside",
      story: [
        "Most of today's large AI systems are transformers, introduced in 'Attention Is All You Need' (Vaswani et al., 2017). The key operation is attention: each token builds a query q, a key k and a value v, and its output is a weighted average of all values, with weights softmax(q·k / √d). Many such heads run in parallel and many layers are stacked. Because attention compares every token with every other, it costs O(n²) in sequence length n, which drives research on long-context methods such as sparse and linear attention, state-space models and memory tricks like FlashAttention.",
        "Kaplan et al. (2020) found that language-model loss falls as a smooth power law in parameters, data and compute over many orders of magnitude. DeepMind's Chinchilla paper (Hoffmann et al., 2022) revised the recipe: for a fixed compute budget, models had been too big and undertrained, and roughly 20 training tokens per parameter was closer to optimal. Since 2024, a second axis has become prominent: spending more compute at inference time, letting models reason step by step before answering, as in OpenAI's o1 and DeepSeek-R1. Whether high-quality data will run out, and how far these curves continue, are open questions.",
        "Mechanistic interpretability tries to reverse-engineer what networks compute. Researchers have found 'induction heads' that copy patterns seen earlier in the context (Olsson et al., 2022). Neurons are often polysemantic, mixing several unrelated concepts, possibly because of superposition: storing more features than there are dimensions. Sparse autoencoders can pull out cleaner features; Anthropic's 'Scaling Monosemanticity' (2024) extracted millions of features from a production model, and 2025 work on attribution graphs traced multi-step computations inside a model. These tools are promising but still explain only part of what large models do.",
        "Big open problems remain, as of 2026. Why does overparameterised deep learning generalise so well when classical theory says it should overfit? Why do some abilities seem to appear suddenly with scale, and are such 'emergent' jumps real or an artefact of how we measure? How do we make models reliable, honest about uncertainty, and aligned with what people actually want? Nobody has complete answers, and that is exactly what makes the field exciting.",
      ],
      analogy: "Attention is like a room full of students where each word raises a question card, every other word holds up an answer card, and each word listens most to whoever's card best matches its question.",
      ideas: [
        "Attention(Q,K,V) = softmax(QKᵀ/√d)V lets every token gather information from every other token.",
        "Loss scales as a smooth power law in parameters, data and compute; Chinchilla showed data matters as much as size.",
        "Interpretability finds circuits and features inside models, but much remains unexplained.",
        "Generalisation, emergence, reliability and alignment are major open questions.",
      ],
      tryIt: "Tap different words to see where they attend. Pick Head B and flip the sentence ending between 'tired' and 'wide' to see 'it' switch its target. Change the sharpness slider, then open the Scaling law view and slide the model size.",
      quiz: [
        { q: "In attention, why divide q·k by √d?", options: ["To save memory", "To keep the dot products from growing with dimension, so softmax does not saturate", "To make it run on GPUs", "It has no effect"], answer: 1, why: "Dot products of random d-dimensional vectors grow like √d. Scaling keeps softmax in a range with useful gradients." },
        { q: "What was Chinchilla's main finding?", options: ["Bigger is always better regardless of data", "For a fixed compute budget, many models were too big and trained on too little data", "Transformers cannot scale", "Attention is unnecessary"], answer: 1, why: "It found roughly balanced scaling of parameters and tokens, around 20 tokens per parameter, beat earlier recipes." },
        { q: "What is superposition in interpretability research?", options: ["A quantum effect in GPUs", "A network storing more features than it has neurons by overlapping them", "Two models trained together", "Averaging two checkpoints"], answer: 1, why: "Features share directions in activation space, which helps explain polysemantic neurons and motivates sparse autoencoders." },
      ],
    },
  },
  sources: [
    ["3Blue1Brown: Neural networks (video series)", "https://www.3blue1brown.com/topics/neural-networks", "explorer"],
    ["TensorFlow Playground: train a network in your browser", "https://playground.tensorflow.org/", "builder"],
    ["Wikipedia: Backpropagation", "https://en.wikipedia.org/wiki/Backpropagation", "scholar"],
    ["Rumelhart, Hinton & Williams (1986): Learning representations by back-propagating errors", "https://www.nature.com/articles/323533a0", "scholar"],
    ["Vaswani et al. (2017): Attention Is All You Need", "https://arxiv.org/abs/1706.03762", "frontier"],
    ["Kaplan et al. (2020): Scaling Laws for Neural Language Models", "https://arxiv.org/abs/2001.08361", "frontier"],
    ["Hoffmann et al. (2022): Training Compute-Optimal Large Language Models (Chinchilla)", "https://arxiv.org/abs/2203.15556", "frontier"],
    ["Distill: Feature Visualization", "https://distill.pub/2017/feature-visualization/", "scholar"],
    ["Anthropic (2024): Scaling Monosemanticity", "https://transformer-circuits.pub/2024/scaling-monosemanticity/", "frontier"],
    ["Wikipedia: Machine learning", "https://en.wikipedia.org/wiki/Machine_learning", "all"],
  ],
  model(host, level) {
    if (level === "builder") return neuron(host);
    if (level === "scholar") return mlp(host);
    if (level === "frontier") return frontier(host);
    return dots(host);
  },
};
