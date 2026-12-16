// Cryptography: secret codes from Caesar's wheel to lattices that resist quantum computers.
import { stage2d, C, text, rnd, clamp } from "../kit.js";

const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const ri = (a, b) => Math.floor(rnd(a, b + 1));
const mod = (a, m) => ((a % m) + m) % m;
function caesar(s, k) { return s.toUpperCase().replace(/[A-Z]/g, c => ABC[mod(ABC.indexOf(c) + k, 26)]); }
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
// English letter frequencies (%), A–Z
const ENG = [8.2, 1.5, 2.8, 4.3, 12.7, 2.2, 2.0, 6.1, 7.0, 0.15, 0.77, 4.0, 2.4, 6.7, 7.5, 1.9, 0.095, 6.0, 6.3, 9.1, 2.8, 0.98, 2.4, 0.15, 2.0, 0.074];
const MESSAGES = [
  "MEET ME AT THE TREEHOUSE AFTER SCHOOL",
  "THE TREASURE IS BURIED UNDER THE OLD OAK TREE",
  "COMPUTERS KEEP SECRETS WITH MATHS",
  "BRING SNACKS AND A TORCH TONIGHT",
];
const LONG = "IT WAS THE BEST OF TIMES IT WAS THE WORST OF TIMES IT WAS THE AGE OF WISDOM IT WAS THE AGE OF FOOLISHNESS IT WAS THE EPOCH OF BELIEF IT WAS THE EPOCH OF INCREDULITY IT WAS THE SEASON OF LIGHT IT WAS THE SEASON OF DARKNESS";

// ── Explorer: Caesar wheel
function explorer(api) {
  const { ctx, ui } = api;
  let key = 3, shown = 3, msg = MESSAGES[0], decodeMode = false, drag = null, secretKey = 0, won = false;
  const r = ui.readout();
  function say() {
    if (decodeMode) r.textContent = won ? `Cracked it! The secret shift was ${secretKey}. Only 25 keys to try is why Caesar's code is easy to break.` : `A spy sent this coded message. Turn the wheel until the bottom line makes sense. Your shift: ${key}.`;
    else r.textContent = `Shift ${key}: every letter moves ${key} places along the alphabet. A becomes ${ABC[key % 26]}. Your friend turns their wheel back by ${key} to read it. Drag the inner wheel or use the slider.`;
  }
  const sl = ui.slider("shift", 0, 25, 1, key, v => { key = v; check(); say(); return v; });
  ui.toggle(["Encode", "Crack a spy message"], i => { decodeMode = !!i; if (decodeMode) { secretKey = ri(3, 23); msg = MESSAGES[ri(1, 3)]; won = false; } else msg = MESSAGES[0]; check(); say(); });
  ui.button("New message", () => { msg = MESSAGES[ri(0, 3)]; if (decodeMode) { secretKey = ri(3, 23); won = false; } check(); say(); });
  function check() { if (decodeMode && key === secretKey) won = true; }
  const geo = () => { const { w, h } = api; const R = Math.min(w * 0.42, h * 0.34); return { cx: w / 2, cy: R + 18, R }; };
  api.onDown = m => { const g = geo(); if (Math.hypot(m.x - g.cx, m.y - g.cy) < g.R) drag = { a: Math.atan2(m.y - g.cy, m.x - g.cx), k: key }; };
  api.onMove = m => { if (!drag || !m.down) return; const g = geo(); const a = Math.atan2(m.y - g.cy, m.x - g.cx); let d = a - drag.a; const steps = Math.round((-d / (Math.PI * 2)) * 26); sl.set(mod(drag.k + steps, 26)); };
  api.onUp = () => { drag = null; };
  return (t, dt) => {
    const { w, h } = api, g = geo();
    shown += (((key - shown + 39) % 26) - 13) * Math.min(1, dt * 10);
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
    const fs = clamp(g.R * 0.11, 9, 18);
    ctx.fillStyle = "#12301f"; ctx.beginPath(); ctx.arc(g.cx, g.cy, g.R, 0, 7); ctx.fill();
    ctx.fillStyle = "#1c4630"; ctx.beginPath(); ctx.arc(g.cx, g.cy, g.R * 0.74, 0, 7); ctx.fill();
    ctx.strokeStyle = C.copper; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(g.cx, g.cy, g.R * 0.74, 0, 7); ctx.stroke();
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2 - Math.PI / 2;
      text(ctx, ABC[i], g.cx + Math.cos(a) * g.R * 0.87, g.cy + Math.sin(a) * g.R * 0.87, { align: "center", base: "middle", size: fs, weight: 700, color: i === 0 ? C.gold : C.ink });
      const b = ((i - shown) / 26) * Math.PI * 2 - Math.PI / 2;
      text(ctx, ABC[i], g.cx + Math.cos(b) * g.R * 0.6, g.cy + Math.sin(b) * g.R * 0.6, { align: "center", base: "middle", size: fs, weight: 800, color: i === key % 26 ? C.gold : C.pink });
    }
    text(ctx, decodeMode ? "turn to decode" : `A → ${ABC[key]}`, g.cx, g.cy, { align: "center", base: "middle", size: fs * 1.2, weight: 800, color: C.gold });
    const plain = decodeMode ? caesar(caesar(msg, secretKey), -key) : msg, coded = decodeMode ? caesar(msg, secretKey) : caesar(msg, key);
    const y = g.cy + g.R + 30, size = clamp(w / 34, 10, 17);
    text(ctx, decodeMode ? "Coded:" : "Message:", 14, y, { size: 12, color: C.dim });
    text(ctx, decodeMode ? coded : plain, 14, y + 20, { size, weight: 700, color: decodeMode ? C.pink : C.ink });
    text(ctx, decodeMode ? "Your decoding:" : "Coded:", 14, y + 46, { size: 12, color: C.dim });
    text(ctx, decodeMode ? plain : coded, 14, y + 66, { size, weight: 700, color: decodeMode ? (won ? C.green : C.ink) : C.pink });
  };
}

// ── Builder: frequency analysis + Diffie–Hellman paint
function builder(api) {
  const { ctx, ui } = api;
  let mode = 0, secret = ri(3, 23), guess = 0;
  let pub = [255, 220, 60], a = [200, 30, 60], b = [30, 90, 210];
  const r = ui.readout();
  const cipher = () => caesar(LONG, secret);
  const counts = s => { const c = Array(26).fill(0); let n = 0; for (const ch of s) { const i = ABC.indexOf(ch); if (i >= 0) { c[i]++; n++; } } return c.map(x => (100 * x) / n); };
  const mix = (...cs) => cs[0].map((_, i) => Math.round(cs.reduce((s, c) => s + c[i], 0) / cs.length));
  const rgb = c => `rgb(${c.join(",")})`;
  function say() {
    if (mode === 0) { const top = counts(cipher()).reduce((bi, v, i, arr) => (v > arr[bi] ? i : bi), 0); r.textContent = `In English, E is the most common letter (about 12.7%). In this coded text the most common letter is ${ABC[top]}. Slide your guess until the pink bars line up with the grey English bars. ${guess === secret ? "Matched! Shift " + secret + ". The message is readable below." : ""}`; }
    else r.textContent = "Alice and Bob agree on a public yellow in the open. Each mixes in a secret colour and swaps the mixtures. Each then adds their own secret again. Both end with the same brown, but an eavesdropper who saw only yellow and the two mixtures can't un-mix paint to get it. Real Diffie–Hellman uses modular arithmetic: easy to mix, very hard to un-mix.";
  }
  const gs = ui.slider("guess shift", 0, 25, 1, 0, v => { guess = v; say(); return v; });
  const nb = ui.button("New secret", () => { secret = ri(3, 23); gs.set(0); });
  const ab = ui.button("New secret colours", () => { a = [ri(0, 255), ri(0, 255), ri(0, 255)]; b = [ri(0, 255), ri(0, 255), ri(0, 255)]; say(); });
  function md() { nb.style.display = mode === 0 ? "" : "none"; ab.style.display = mode === 1 ? "" : "none"; ui.el.querySelectorAll(".sl").forEach(x => { x.style.display = mode === 0 ? "" : "none"; }); }
  const tg = ui.toggle(["Frequency attack", "Paint key exchange"], i => { mode = i; md(); say(); });
  ui.el.prepend(ui.el.lastElementChild);
  return (t, dt) => {
    const { w, h } = api;
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
    if (mode === 0) {
      const ct = cipher(), f = counts(ct), L = 14, R = w - 14, T = 30, B = h * 0.62, bw = (R - L) / 26;
      text(ctx, "Letter frequency: grey = normal English, pink = coded text shifted back by your guess", L, 16, { size: 11, color: C.dim });
      for (let i = 0; i < 26; i++) {
        const x = L + i * bw, eh = (ENG[i] / 14) * (B - T), ch = (f[mod(i + guess, 26)] / 14) * (B - T);
        ctx.fillStyle = "rgba(243,236,224,.25)"; ctx.fillRect(x + 1, B - eh, bw * 0.45, eh);
        ctx.fillStyle = guess === secret ? C.green : C.pink; ctx.fillRect(x + bw * 0.5, B - ch, bw * 0.45, ch);
        text(ctx, ABC[i], x + bw / 2, B + 14, { align: "center", size: clamp(bw * 0.55, 8, 13), color: i === 4 ? C.gold : C.dim, weight: 700 });
      }
      const dec = caesar(ct, -guess).slice(0, Math.floor((w - 28) / 8.5));
      text(ctx, "Coded:", L, B + 40, { size: 11, color: C.dim }); text(ctx, ct.slice(0, dec.length), L, B + 58, { size: 13, weight: 700, color: C.pink });
      text(ctx, "Shifted back:", L, B + 82, { size: 11, color: C.dim }); text(ctx, dec, L, B + 100, { size: 13, weight: 700, color: guess === secret ? C.green : C.ink });
    } else {
      const cols = [w * 0.18, w * 0.5, w * 0.82], rows = [h * 0.14, h * 0.4, h * 0.66, h * 0.88], rad = clamp(Math.min(w, h) * 0.06, 14, 30);
      const blob = (x, y, c, label, sub) => { ctx.fillStyle = rgb(c); ctx.beginPath(); ctx.arc(x, y + Math.sin(t * 2 + x) * 2, rad, 0, 7); ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,.3)"; ctx.stroke(); text(ctx, label, x, y + rad + 14, { align: "center", size: 12, weight: 700 }); if (sub) text(ctx, sub, x, y + rad + 28, { align: "center", size: 10, color: C.dim }); };
      text(ctx, "Alice", cols[0], 18, { align: "center", size: 15, weight: 800, color: C.pink }); text(ctx, "Public (Eve sees this)", cols[1], 18, { align: "center", size: 13, weight: 800, color: C.gold }); text(ctx, "Bob", cols[2], 18, { align: "center", size: 15, weight: 800, color: C.sky });
      blob(cols[1], rows[0] + 18, pub, "shared yellow", "public");
      blob(cols[0], rows[1], a, "Alice's secret", "never sent"); blob(cols[2], rows[1], b, "Bob's secret", "never sent");
      const A = mix(pub, a), B2 = mix(pub, b);
      blob(cols[1] - rad * 1.4, rows[2], A, "Alice's mix", "sent →"); blob(cols[1] + rad * 1.4, rows[2], B2, "Bob's mix", "← sent");
      const k1 = mix(pub, a, b);
      blob(cols[0], rows[3] - 10, k1, "shared secret", "Bob's mix + her secret"); blob(cols[2], rows[3] - 10, k1, "shared secret", "Alice's mix + his secret");
    }
  };
}

// ── Scholar: toy RSA
const PRIMES = [11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97];
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
function egcdInv(e, m) { let [o, r] = [e, m], [s0, s1] = [1, 0]; while (r) { const q = Math.floor(o / r); [o, r] = [r, o - q * r]; [s0, s1] = [s1, s0 - q * s1]; } return o === 1 ? mod(s0, m) : null; }
function modpowSteps(b, e, m) { const steps = []; let res = 1n, base = BigInt(b) % BigInt(m); const M = BigInt(m); let E = e; while (E > 0) { if (E & 1) { res = (res * base) % M; steps.push(`×${base}`); } base = (base * base) % M; E >>= 1; } return { v: Number(res), steps }; }
function scholar(api) {
  const { ctx, ui } = api;
  let pi = 10, qi = 14, e = 17, msg = 42, anim = 0;
  const r = ui.readout();
  function keys() {
    const p = PRIMES[pi], q = PRIMES[qi === pi ? (qi + 1) % PRIMES.length : qi], n = p * q, phi = (p - 1) * (q - 1);
    let E = e; while (gcd(E, phi) !== 1) E += 2;
    const d = egcdInv(E, phi), m = Math.min(msg, n - 1), c = modpowSteps(m, E, n), back = modpowSteps(c.v, d, n);
    return { p, q, n, phi, E, d, m, c, back };
  }
  function say() {
    const k = keys();
    r.textContent = `p = ${k.p}, q = ${k.q} → n = ${k.n}, φ(n) = (p−1)(q−1) = ${k.phi}. Public key (n, e) = (${k.n}, ${k.E}). Private d = e⁻¹ mod φ = ${k.d}, since ${k.E}·${k.d} mod ${k.phi} = 1. Encrypt: c = m^e mod n = ${k.m}^${k.E} mod ${k.n} = ${k.c.v}. Decrypt: c^d mod n = ${k.back.v}. Square-and-multiply needs only ~log₂ e steps. Breaking it means factoring n: easy for ${k.n}, infeasible for a 2048-bit n with classical computers.`;
  }
  ui.slider("p", 0, PRIMES.length - 1, 1, pi, v => { pi = v; anim = 0; say(); return PRIMES[v]; });
  ui.slider("q", 0, PRIMES.length - 1, 1, qi, v => { qi = v; anim = 0; say(); return PRIMES[v === pi ? (v + 1) % PRIMES.length : v]; });
  ui.slider("e", 3, 65, 2, e, v => { e = v; anim = 0; say(); return v; });
  ui.slider("message m", 2, 500, 1, msg, v => { msg = v; anim = 0; say(); return v; });
  return (t, dt) => {
    const { w, h } = api, k = keys();
    anim = Math.min(3, anim + dt);
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
    const bw = Math.min(150, (w - 60) / 3), bh = 56, y1 = h * 0.18, y2 = h * 0.55;
    const box = (x, y, label, val, col) => { rr(ctx, x - bw / 2, y - bh / 2, bw, bh, 12); ctx.fillStyle = "rgba(255,255,255,.05)"; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke(); text(ctx, label, x, y - 8, { align: "center", size: 11, color: C.dim }); text(ctx, String(val), x, y + 16, { align: "center", size: 20, weight: 800, color: col }); };
    const xs = [w / 2 - bw - 20, w / 2, w / 2 + bw + 20];
    box(xs[0], y1, "secret p", k.p, C.pink); box(xs[1], y1, "n = p × q (public)", k.n, C.gold); box(xs[2], y1, "secret q", k.q, C.pink);
    box(xs[0], y2, "message m", k.m, C.ink); box(xs[1], y2, `c = m^${k.E} mod ${k.n}`, anim > 1 ? k.c.v : "…", C.sky); box(xs[2], y2, `c^${k.d} mod ${k.n}`, anim > 2 ? k.back.v : "…", C.green);
    const prog = (from, to, s) => { const f = clamp(anim - s, 0, 1); ctx.strokeStyle = C.faint; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(from + bw / 2, y2); ctx.lineTo(to - bw / 2, y2); ctx.stroke(); ctx.strokeStyle = C.gold; ctx.beginPath(); ctx.moveTo(from + bw / 2, y2); ctx.lineTo(from + bw / 2 + (to - from - bw) * f, y2); ctx.stroke(); };
    prog(xs[0], xs[1], 0); prog(xs[1], xs[2], 1.2);
    text(ctx, "lock with public key", (xs[0] + xs[1]) / 2, y2 - 36, { align: "center", size: 11, color: C.dim });
    text(ctx, "unlock with private d", (xs[1] + xs[2]) / 2, y2 + 46, { align: "center", size: 11, color: C.dim });
    text(ctx, `square-and-multiply: ${k.c.steps.length} multiplications for e = ${k.E}`, w / 2, h * 0.82, { align: "center", size: 12, color: C.dim });
    text(ctx, k.back.v === k.m ? "✓ decrypted message matches" : "", w / 2, h * 0.9, { align: "center", size: 14, weight: 700, color: C.green });
  };
}

// ── Frontier: LWE picture + post-quantum timeline
function frontier(api) {
  const { ctx, ui } = api;
  let mode = 0, noise = 0.25, basisGood = true, pts = [], target = null;
  const r = ui.readout();
  function say() {
    if (mode === 0) r.textContent = `A lattice is a grid of points made from two basis arrows. Tap anywhere: the challenge is to find the nearest lattice point. With a nice short basis (the private key) it's easy; with a long skewed basis (the public key) it's hard, and in 500+ dimensions nobody, quantum or classical, knows a fast method. Learning With Errors hides a secret by adding small noise: noise ${noise.toFixed(2)}.`;
    else r.textContent = "Shor's algorithm (1994) would break RSA and elliptic-curve crypto on a large fault-tolerant quantum computer. Attackers can record traffic today and decrypt later, so the switch is happening now. NIST published FIPS 203 (ML-KEM, from CRYSTALS-Kyber), FIPS 204 (ML-DSA, from Dilithium) and FIPS 205 (SLH-DSA, from SPHINCS+) in August 2024, and chose HQC as a backup KEM in March 2025.";
  }
  ui.toggle(["Lattice & noise", "Quantum threat timeline"], i => { mode = i; say(); });
  ui.toggle(["Private (good) basis", "Public (bad) basis"], i => { basisGood = !i; });
  ui.slider("noise", 0, 0.5, 0.01, noise, v => { noise = v; pts = []; say(); return v.toFixed(2); });
  api.onDown = m => { if (mode === 0) target = { x: m.x, y: m.y }; };
  say();
  return (t, dt) => {
    const { w, h } = api;
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
    if (mode === 0) {
      const s = Math.min(w, h) / 9, O = { x: w / 2, y: h / 2 };
      const b1 = { x: s, y: 0.25 * s }, b2 = { x: 0.35 * s, y: s };
      const B1 = basisGood ? b1 : { x: b1.x * 3 + b2.x * 2, y: b1.y * 3 + b2.y * 2 }, B2 = basisGood ? b2 : { x: b1.x * 4 + b2.x * 3, y: b1.y * 4 + b2.y * 3 };
      const P = (i, j) => ({ x: O.x + i * b1.x + j * b2.x, y: O.y + i * b1.y + j * b2.y });
      if (!pts.length) for (let k = 0; k < 60; k++) { const i = ri(-5, 5), j = ri(-4, 4); pts.push({ i, j, dx: rnd(-1, 1) * noise * s, dy: rnd(-1, 1) * noise * s }); }
      for (let i = -12; i <= 12; i++) for (let j = -10; j <= 10; j++) { const p = P(i, j); if (p.x < -10 || p.x > w + 10 || p.y < -10 || p.y > h + 10) continue; ctx.fillStyle = "rgba(243,236,224,.35)"; ctx.beginPath(); ctx.arc(p.x, p.y, 2.5, 0, 7); ctx.fill(); }
      pts.forEach(q => { const p = P(q.i, q.j); ctx.fillStyle = C.pink; ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.arc(p.x + q.dx, p.y + q.dy, 3.5, 0, 7); ctx.fill(); });
      ctx.globalAlpha = 1;
      const arrowTo = (v, col, lbl) => { ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(O.x, O.y); ctx.lineTo(O.x + v.x, O.y + v.y); ctx.stroke(); text(ctx, lbl, O.x + v.x + 6, O.y + v.y, { size: 13, weight: 800, color: col }); };
      arrowTo(B1, C.gold, "b₁"); arrowTo(B2, C.sky, "b₂");
      if (target) {
        // nearest lattice point by solving in the good basis (rounding)
        const dx = target.x - O.x, dy = target.y - O.y, det = b1.x * b2.y - b2.x * b1.y;
        const u = (dx * b2.y - dy * b2.x) / det, v = (b1.x * dy - b1.y * dx) / det, np = P(Math.round(u), Math.round(v));
        ctx.strokeStyle = C.green; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(target.x, target.y, 6, 0, 7); ctx.stroke();
        if (basisGood) { ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(target.x, target.y); ctx.lineTo(np.x, np.y); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = C.green; ctx.beginPath(); ctx.arc(np.x, np.y, 6, 0, 7); ctx.fill(); text(ctx, "nearest point found by rounding", 12, h - 12, { size: 12, color: C.green }); }
        else { const det2 = B1.x * B2.y - B2.x * B1.y, U = (dx * B2.y - dy * B2.x) / det2, V = (B1.x * dy - B1.y * dx) / det2, wp = { x: O.x + Math.round(U) * B1.x + Math.round(V) * B2.x, y: O.y + Math.round(U) * B1.y + Math.round(V) * B2.y }; ctx.strokeStyle = C.red; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(target.x, target.y); ctx.lineTo(wp.x, wp.y); ctx.stroke(); ctx.setLineDash([]); text(ctx, "rounding with the long basis lands on a far point", 12, h - 12, { size: 12, color: C.red }); }
      }
      text(ctx, "pink = lattice points plus small noise (LWE samples)", 12, 18, { size: 11, color: C.dim });
    } else {
      const ev = [[1976, "Diffie–Hellman key exchange published"], [1977, "RSA invented"], [1994, "Shor's quantum factoring algorithm"], [2005, "Regev introduces Learning With Errors"], [2016, "NIST post-quantum competition opens"], [2019, "Gidney & Ekerå: ~20M noisy qubits for RSA-2048"], [2022, "NIST picks Kyber, Dilithium, Falcon, SPHINCS+"], [2024, "FIPS 203, 204, 205 published (Aug)"], [2025, "Gidney: under 1M noisy qubits, about a week"], [2025.3, "HQC selected as backup KEM (Mar)"]];
      const L = 30, R = w - 20, Y = h / 2, X = y => L + ((y - 1972) / (2030 - 1972)) * (R - L);
      ctx.strokeStyle = C.copper; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(L, Y); ctx.lineTo(R, Y); ctx.stroke();
      const pulse = (t * 6) % 58 + 1972; ctx.fillStyle = C.green; ctx.beginPath(); ctx.arc(X(pulse), Y, 5, 0, 7); ctx.fill();
      ev.forEach(([y, s], i) => { const x = X(y), up = i % 2 === 0, yy = Y + (up ? -1 : 1) * (36 + (i % 4 >= 2 ? 52 : 0)); ctx.strokeStyle = C.faint; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, Y); ctx.lineTo(x, yy); ctx.stroke(); ctx.fillStyle = y >= 2016 ? C.green : y === 1994 || y >= 2019 ? C.coral : C.gold; ctx.beginPath(); ctx.arc(x, Y, 5, 0, 7); ctx.fill(); text(ctx, String(Math.floor(y)), x, yy + (up ? -16 : 14), { align: "center", size: 11, weight: 700, color: C.gold }); const fs = w < 600 ? 9 : 11; text(ctx, s, clamp(x, 60, w - 60), yy + (up ? -2 : 28), { align: "center", size: fs, color: C.ink }); });
    }
  };
}

const quizE = [
  { q: "With a Caesar shift of 3, what does CAT become?", options: ["DBU", "FDW", "BZS", "ZXQ"], answer: 1, why: "C→F, A→D, T→W. Every letter moves 3 places along the alphabet." },
  { q: "Why is Caesar's code easy to break?", options: ["It uses numbers", "There are only 25 possible shifts to try", "It is written backwards", "It needs a computer"], answer: 1, why: "A spy can simply try all 25 shifts until the message makes sense." },
  { q: "What is the 'key' in a secret code?", options: ["The message itself", "The secret setting that locks and unlocks the message", "The alphabet", "The envelope"], answer: 1, why: "Everyone can know how the code works; only the key (like the shift number) must stay secret." },
];
const quizB = [
  { q: "How does frequency analysis crack a substitution cipher?", options: ["By guessing the password", "Common letters like E stay common after encoding, so the most frequent coded letter probably stands for E", "By reversing the message", "By counting words"], answer: 1, why: "Al-Kindi described this in the 9th century: letter frequencies leak through simple substitution." },
  { q: "In Diffie–Hellman key exchange, what is sent in the open?", options: ["Both secret colours", "Only the public colour and the two mixtures", "The final shared secret", "Nothing at all"], answer: 1, why: "The secrets never travel. Eve sees the mixtures but can't separate them, just as un-mixing paint is impractical." },
  { q: "What does the padlock in your browser mean?", options: ["The website is safe from all scams", "Your connection is encrypted with TLS so others on the network can't read or change it", "The website is government approved", "Your computer has no viruses"], answer: 1, why: "HTTPS protects the connection. It doesn't promise the site itself is honest." },
];
const quizS = [
  { q: "In RSA with p = 61, q = 53, what is φ(n)?", options: ["3233", "3120", "114", "60"], answer: 1, why: "φ(n) = (p−1)(q−1) = 60 × 52 = 3120. n itself is 3233." },
  { q: "Why does RSA decryption work: (m^e)^d ≡ m (mod n)?", options: ["Because e = d", "Because ed ≡ 1 (mod φ(n)) and Euler's theorem gives m^φ(n) ≡ 1 for m coprime to n", "Because n is prime", "It only works for m = 1"], answer: 1, why: "ed = 1 + kφ(n), so m^(ed) = m·(m^φ(n))^k ≡ m. The Chinese remainder theorem covers the remaining cases." },
  { q: "Why is square-and-multiply essential?", options: ["It makes keys shorter", "Computing m^e mod n by repeated squaring takes O(log e) multiplications instead of e", "It factors n", "It removes the need for primes"], answer: 1, why: "With e or d around 2²⁰⁴⁸, naive repeated multiplication would never finish; squaring needs about 2048 steps." },
];
const quizF = [
  { q: "Which NIST standard (August 2024) specifies a lattice-based key-encapsulation mechanism?", options: ["FIPS 197 (AES)", "FIPS 203 (ML-KEM)", "FIPS 205 (SLH-DSA)", "FIPS 180 (SHA)"], answer: 1, why: "ML-KEM, derived from CRYSTALS-Kyber, is based on Module Learning With Errors. FIPS 205 is a hash-based signature." },
  { q: "What is the 'harvest now, decrypt later' threat?", options: ["Stealing passwords from farms", "Recording encrypted traffic today to decrypt it once a large quantum computer exists", "Brute-forcing AES", "Phishing"], answer: 1, why: "Data that must stay secret for decades is already at risk, which is why migration to post-quantum key exchange started before such machines exist." },
  { q: "What does a zero-knowledge proof let you do?", options: ["Encrypt faster", "Convince someone a statement is true (e.g. you know a secret) without revealing anything else about it", "Compress data", "Break RSA"], answer: 1, why: "Introduced by Goldwasser, Micali and Rackoff (1985). Succinct versions (zk-SNARKs/STARKs) now verify computations and protect privacy in practice." },
];

export default {
  id: "cryptography",
  title: "Cryptography",
  icon: "KEY",
  color: "#ff9ec7",
  hook: "Every time you send a message, your phone and a stranger's computer agree on a secret, in public, in a fraction of a second. How?",
  levels: {
    explorer: {
      headline: "Secret codes",
      story: [
        "People have always wanted to send messages that only friends can read. More than 2,000 years ago, Julius Caesar wrote letters where every letter was moved three places along the alphabet: A became D, B became E, and so on. Anyone who grabbed the letter saw nonsense.",
        "Writing a message in code is called encrypting it. Turning it back is decrypting. The secret setting that does the locking, here the number of places to shift, is called the key. You and your friend both need the key, and nobody else should have it.",
        "Caesar's code has a weakness: there are only 25 shifts to try. A patient spy could test them all in a few minutes. Modern codes have so many possible keys that trying them all would take every computer on Earth longer than the age of the universe.",
        "Today cryptography protects your chats, your passwords, online shopping and bank cards. The little padlock in your web browser means your messages are locked with a code that even the people running the network can't read.",
      ],
      analogy: "A code is like a lockbox. The method of building the box can be public; what keeps your note safe is the one key that opens it.",
      ideas: ["Encrypting scrambles a message; decrypting unscrambles it.", "The key is the secret part.", "A good code has too many keys to try them all.", "Your phone uses codes every time it goes online."],
      tryIt: "Turn the wheel to encode a message. Then switch to Crack a spy message and turn it until the hidden message appears.",
      quiz: quizE,
    },
    builder: {
      headline: "Breaking codes and sharing keys",
      story: [
        "Replacing each letter with another, in any mixed-up order, gives 26! ≈ 4 × 10²⁶ possible keys, far too many to try. Yet these codes were broken for centuries using a trick first described by the Arab scholar Al-Kindi in the 800s: frequency analysis. In English, E is the most common letter, then T, A and O. Encoding doesn't change how often letters appear, so the most common coded letter is probably E.",
        "Modern ciphers like AES scramble blocks of 128 bits through many rounds of mixing, so no letter patterns survive. With a 256-bit key, there are 2²⁵⁶ possibilities. AES protects your Wi-Fi, your phone's storage and most internet traffic.",
        "But there is a puzzle. To use AES, both sides need the same key. How do you agree on a key with a website you've never met, when anyone can listen? In 1976 Whitfield Diffie and Martin Hellman published a brilliant answer: key exchange. Both sides mix public numbers with private ones and swap the results, and both end up with the same secret that the eavesdropper can't compute.",
        "This is public-key cryptography, and it also gives digital signatures: a way to prove a message really came from you. Every HTTPS connection, using a protocol called TLS, does a key exchange, checks a signature, and then switches to fast AES.",
      ],
      analogy: "Diffie–Hellman is like mixing paint: it's easy to stir yellow and red into orange, but nobody can take orange apart again to find out which red you used.",
      ideas: ["Frequency analysis broke simple substitution ciphers for centuries.", "AES is the modern workhorse for scrambling data.", "Diffie–Hellman lets strangers agree on a secret in public.", "HTTPS = key exchange + signatures + fast symmetric encryption."],
      tryIt: "Slide the guess until the pink bars match the grey English bars, and the message appears. Then try the paint key exchange with new secret colours.",
      quiz: quizB,
    },
    scholar: {
      headline: "Number theory, RSA and hardness assumptions",
      story: [
        "Public-key cryptography rests on one-way functions: easy to compute, believed hard to invert. Multiplying two large primes is easy; factoring their product is believed hard. Computing g^x mod p is easy by repeated squaring; recovering x (the discrete logarithm) is believed hard for well-chosen groups.",
        "RSA (Rivest, Shamir and Adleman, 1977): pick primes p and q, let n = pq and φ(n) = (p−1)(q−1). Choose e coprime to φ(n) and compute d = e⁻¹ mod φ(n) with the extended Euclidean algorithm. Publish (n, e). Encrypt c = m^e mod n; decrypt m = c^d mod n. Correctness follows from Euler's theorem. Anyone who factors n can compute φ(n) and d.",
        "Real systems never use 'textbook RSA' directly: it is deterministic and malleable. Padding schemes like OAEP add randomness, and security is proven by reduction, for example 'breaking this scheme is at least as hard as factoring' in an idealised model. Elliptic-curve cryptography (ECDH, Ed25519) gives the same security with much smaller keys: a 256-bit curve key is roughly as strong as 3072-bit RSA.",
        "The best classical factoring algorithm, the general number field sieve, runs in sub-exponential time exp(O((log n)^(1/3) (log log n)^(2/3))). The largest RSA challenge number factored publicly is RSA-250 (829 bits, in 2020). No one has proven factoring is hard; cryptography's security is a bet on unproven conjectures that are closely tied to P vs NP.",
      ],
      analogy: "RSA is like a mailbox with a slot: anyone can drop a letter in (the public key), but only the owner has the key that opens the back (the private key). Building the box needs the two primes; seeing the box shows only their product.",
      ideas: ["One-way functions: easy forwards, believed hard backwards.", "RSA: c = m^e mod n, m = c^d mod n, with ed ≡ 1 mod φ(n).", "Security rests on factoring being hard; this is unproven.", "Elliptic curves give equal security with far smaller keys."],
      tryIt: "Change p, q, e and the message and watch n, φ, d, the ciphertext and the decryption update. Notice that decryption always gives the message back.",
      quiz: quizS,
    },
    frontier: {
      headline: "Post-quantum cryptography and proofs without secrets",
      story: [
        "In 1994 Peter Shor showed that a large, error-corrected quantum computer could factor and compute discrete logarithms in polynomial time, breaking RSA, Diffie–Hellman and elliptic curves. Estimates have fallen sharply: Gidney and Ekerå (2019) estimated about 20 million noisy qubits to factor RSA-2048 in 8 hours; Gidney (2025) brought this to under a million noisy qubits in under a week. Today's machines have around a thousand physical qubits and are not close, but encrypted data recorded today could be decrypted later.",
        "Post-quantum cryptography uses problems believed hard even for quantum computers. The leading family is lattices. In Learning With Errors (Regev, 2005), you get noisy linear equations b = A·s + e mod q and must find s; Regev showed this is as hard as worst-case lattice problems. NIST standardised ML-KEM (FIPS 203) and ML-DSA (FIPS 204), both lattice-based, and the hash-based signature SLH-DSA (FIPS 205) in August 2024, and selected HQC (code-based) as a backup in 2025.",
        "Deployment is already under way. Chrome, Firefox and Cloudflare use hybrid X25519 + ML-KEM key exchange in TLS, and Apple's iMessage PQ3 and Signal's PQXDH add post-quantum protection. There have been surprises: SIKE, an isogeny-based finalist, was broken in 2022 by Castryck and Decru using a classical laptop, a reminder that 'believed hard' must be tested hard.",
        "Other frontiers: zero-knowledge proofs let you prove a statement without revealing why it is true, and succinct versions (SNARKs and STARKs) can verify huge computations with tiny proofs. Fully homomorphic encryption (Gentry, 2009) lets a server compute on data it cannot read, and is getting faster each year. And cryptographers still cannot prove that one-way functions exist at all, a question tied to P ≠ NP.",
      ],
      analogy: "LWE is like a long list of slightly wrong sums: each one is nearly true, but the small errors scramble the pattern so well that finding the hidden numbers is like finding the nearest tree in a forest of a million dimensions.",
      ideas: ["Shor's algorithm would break RSA and elliptic curves on a large fault-tolerant quantum computer.", "NIST published lattice- and hash-based post-quantum standards in August 2024.", "Hybrid post-quantum key exchange is already deployed in major browsers.", "Zero-knowledge proofs and homomorphic encryption are moving into practice."],
      tryIt: "Tap the lattice to find the nearest point with the good basis, then switch to the bad basis and see rounding fail. Raise the noise to see how LWE hides the structure.",
      quiz: quizF,
    },
  },
  sources: [
    ["Caesar cipher (Wikipedia)", "https://en.wikipedia.org/wiki/Caesar_cipher", "explorer"],
    ["Khan Academy: Cryptography", "https://www.khanacademy.org/computing/computer-science/cryptography", "explorer"],
    ["Frequency analysis (Wikipedia)", "https://en.wikipedia.org/wiki/Frequency_analysis", "builder"],
    ["Diffie–Hellman key exchange (Wikipedia)", "https://en.wikipedia.org/wiki/Diffie%E2%80%93Hellman_key_exchange", "builder"],
    ["RSA (cryptosystem) (Wikipedia)", "https://en.wikipedia.org/wiki/RSA_(cryptosystem)", "scholar"],
    ["Dan Boneh & Victor Shoup: A Graduate Course in Applied Cryptography", "https://toc.cryptobook.us/", "scholar"],
    ["NIST: first three finalised post-quantum encryption standards (Aug 2024)", "https://www.nist.gov/news-events/news/2024/08/nist-releases-first-3-finalized-post-quantum-encryption-standards", "frontier"],
    ["FIPS 203: ML-KEM standard", "https://csrc.nist.gov/pubs/fips/203/final", "frontier"],
    ["Gidney (2025): How to factor 2048-bit RSA with less than a million noisy qubits", "https://arxiv.org/abs/2505.15917", "frontier"],
    ["Learning with errors (Wikipedia)", "https://en.wikipedia.org/wiki/Learning_with_errors", "frontier"],
    ["Zero-knowledge proof (Wikipedia)", "https://en.wikipedia.org/wiki/Zero-knowledge_proof", "frontier"],
  ],
  model(host, level) {
    const pick = { explorer, builder, scholar, frontier }[level] || explorer;
    return stage2d(host, pick);
  },
};
