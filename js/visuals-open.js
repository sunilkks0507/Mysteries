// Interactive models for the mysteries that are still open.
import { stage2d, stage3d, C, rnd, clamp, text, arrow, fmt, reduced } from "./kit.js";

const isPrime = n => { if (n < 2) return false; if (n % 2 === 0) return n === 2; for (let i = 3; i * i <= n; i += 2) if (n % i === 0) return false; return true; };

export const open = {
  // ── Riemann: Hardy Z function along the critical line, zeros as notes
  zetaZeros(host) {
    return stage2d(host, (api) => { const { ctx, ui } = api;
      let T0 = 10, span = 40;
      const theta = t => t / 2 * Math.log(t / (2 * Math.PI)) - t / 2 - Math.PI / 8 + 1 / (48 * t);
      const Z = t => { const N = Math.floor(Math.sqrt(t / (2 * Math.PI))); let s = 0; const th = theta(t); for (let n = 1; n <= N; n++) s += Math.cos(th - t * Math.log(n)) / Math.sqrt(n); return 2 * s; };
      ui.slider("Walk up the line (height t)", 10, 400, 1, 10, v => { T0 = v; return `t = ${v}…${v + span}`; });
      const r = ui.readout();
      return () => {
        const { w, h } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
        const stripW = Math.min(120, w * 0.2), px = stripW + 20, pw = w - px - 12, mid = h * 0.5;
        // critical strip
        ctx.fillStyle = "rgba(111,211,255,.08)"; ctx.fillRect(10, 10, stripW, h - 20);
        ctx.strokeStyle = C.gold; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(10 + stripW / 2, 10); ctx.lineTo(10 + stripW / 2, h - 10); ctx.stroke(); ctx.setLineDash([]);
        text(ctx, "Re = ½", 10 + stripW / 2, h - 16, { align: "center", color: C.gold, size: 11 });
        text(ctx, "critical strip", 10 + stripW / 2, 26, { align: "center", color: C.dim, size: 11 });
        ctx.strokeStyle = C.faint; ctx.beginPath(); ctx.moveTo(px, mid); ctx.lineTo(px + pw, mid); ctx.stroke();
        ctx.strokeStyle = C.sky; ctx.lineWidth = 2; ctx.beginPath(); let prev = null, zeros = [];
        const S = 600, vals = [];
        for (let i = 0; i <= S; i++) { const t = T0 + span * i / S; vals.push(Z(t)); }
        const m = Math.max(3, ...vals.map(Math.abs));
        vals.forEach((v, i) => { const x = px + pw * i / S, y = mid - v / m * h * 0.4; ctx.lineTo(x, y); if (prev !== null && Math.sign(prev) !== Math.sign(v)) zeros.push([x, T0 + span * i / S]); prev = v; });
        ctx.stroke();
        zeros.forEach(([x, t]) => {
          ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(x, mid, 4.5, 0, 7); ctx.fill();
          const sy = 10 + (h - 20) * (1 - (t - T0) / span); ctx.beginPath(); ctx.arc(10 + stripW / 2, sy, 4, 0, 7); ctx.fill();
        });
        text(ctx, "Hardy's Z(t): every crossing of the axis is a zero on the critical line", px, 22, { color: C.dim, size: 12 });
        r.textContent = `${zeros.length} zeros between t=${T0} and ${T0 + span}, all on the line. Trillions checked. Infinitely many to go.`;
      };
    });
  },

  // ── P vs NP: subset sum puzzle + exponential explosion
  subsetSum(host) {
    return stage2d(host, (api) => { const { ctx, ui } = api;
      let nums = [], pick = [], target = 0, brute = null, n = 30;
      const deal = () => { nums = Array.from({ length: 8 }, () => (rnd(3, 60) | 0)); const sel = nums.filter(() => Math.random() < 0.5); target = sel.reduce((a, b) => a + b, 0) || nums[0]; pick = nums.map(() => false); brute = null; };
      deal();
      ui.button("New puzzle", deal);
      ui.button("Let a computer try every combination", () => (brute = { k: 0 }));
      ui.slider("If the puzzle had n numbers", 10, 80, 1, 30, v => { n = v; const s = 2 ** v / 1e9; return s < 60 ? `${s.toFixed(2)} s` : s < 3.15e7 ? `${(s / 3600).toFixed(1)} hours` : `${(s / 3.15e7).toExponential(1)} years`; });
      const r = ui.readout();
      const boxes = () => { const bw = Math.min(70, (api.w - 20) / 8 - 8); return nums.map((_, i) => ({ x: 10 + i * (bw + 8), y: 50, w: bw, h: bw })); };
      api.onDown = m => boxes().forEach((b, i) => { if (m.x > b.x && m.x < b.x + b.w && m.y > b.y && m.y < b.y + b.h) pick[i] = !pick[i]; });
      return (t, dt) => {
        const { w, h } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
        if (brute) { brute.k = Math.min(255, brute.k + dt * 40); pick = nums.map((_, i) => ((brute.k | 0) >> i) & 1); }
        const sum = nums.reduce((a, v, i) => a + (pick[i] ? v : 0), 0), hit = sum === target;
        if (brute && hit) brute.done = true;
        if (brute?.done) brute = null;
        text(ctx, `Pick numbers that add up to exactly ${target}`, 10, 30, { weight: 700, size: 15 });
        boxes().forEach((b, i) => { ctx.fillStyle = pick[i] ? C.gold : "rgba(243,236,224,.08)"; ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 8); ctx.fill(); text(ctx, nums[i], b.x + b.w / 2, b.y + b.h / 2 + 1, { align: "center", base: "middle", weight: 700, size: 18, color: pick[i] ? "#1a1200" : C.ink }); });
        text(ctx, `Your sum: ${sum} ${hit ? "✓ checked instantly!" : ""}`, 10, 150, { color: hit ? C.leaf : C.ink, weight: 600, size: 14 });
        // growth chart
        const gx = 10, gy = h - 20, gw = w - 20, gh = Math.max(40, h - 200);
        ctx.strokeStyle = C.faint; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + gw, gy); ctx.stroke();
        ctx.strokeStyle = C.coral; ctx.lineWidth = 2.5; ctx.beginPath(); for (let k = 1; k <= n; k++) ctx.lineTo(gx + gw * k / n, gy - gh * (2 ** k) / (2 ** n)); ctx.stroke();
        ctx.strokeStyle = C.leaf; ctx.beginPath(); for (let k = 1; k <= n; k++) ctx.lineTo(gx + gw * k / n, gy - Math.max(1, gh * (k * k) / (2 ** n))); ctx.stroke();
        text(ctx, "combinations to try (2ⁿ)", gx + gw - 4, gy - gh + 12, { align: "right", color: C.coral, size: 12 });
        text(ctx, "work to check one answer (tiny)", gx + gw - 4, gy - 8, { align: "right", color: C.leaf, size: 12 });
        r.textContent = brute ? `Brute force: trying combination ${brute.k | 0} of 256…` : "Checking is fast. Finding is slow. Is there always a shortcut? That's P vs NP.";
      };
    });
  },

  // ── Navier–Stokes: swirling particle flow
  turbulence(host) {
    return stage2d(host, (api) => { const { ctx, ui } = api;
      let visc = 0.5, vort = [], P = [];
      ui.slider("Thickness (viscosity)", 0, 100, 1, 50, v => { visc = v / 100; return v < 20 ? "water-thin, chaotic" : v > 80 ? "honey-thick, calm" : ""; });
      const r = ui.readout(); r.textContent = "Tap to stir a whirlpool. Will a swirl ever spin infinitely fast? Nobody can prove it can't.";
      api.onDown = m => vort.push({ x: m.x, y: m.y, s: rnd(0.7, 1.2) * (Math.random() < 0.5 ? -1 : 1), age: 0 });
      api.onResize = () => { P = Array.from({ length: 900 }, () => ({ x: rnd(0, api.w), y: rnd(0, api.h) })); ctx.fillStyle = C.bg; ctx.fillRect(0, 0, api.w, api.h); };
      return (t, dt) => {
        const { w, h } = api; ctx.fillStyle = "rgba(13,38,46,.12)"; ctx.fillRect(0, 0, w, h);
        vort.forEach(v => (v.age += dt * (0.3 + visc))); vort = vort.filter(v => v.age < 5);
        const sc = 0.004 + (1 - visc) * 0.01;
        ctx.fillStyle = C.sky;
        P.forEach(p => {
          let a = Math.sin(p.x * sc + t * 0.3) * 2 + Math.cos(p.y * sc * 1.3 - t * 0.2) * 2 + Math.sin((p.x + p.y) * sc * 2) * (1 - visc) * 2;
          let vx = 40 + Math.cos(a) * 30, vy = Math.sin(a) * 30;
          vort.forEach(v => { const dx = p.x - v.x, dy = p.y - v.y, d2 = dx * dx + dy * dy + 400, k = v.s * 6e4 / d2 * Math.max(0, 1 - v.age / 5); vx += -dy * k / 40; vy += dx * k / 40; });
          p.x += vx * dt; p.y += vy * dt;
          if (p.x > w || p.x < 0 || p.y < 0 || p.y > h) { p.x = rnd(-10, 0) < -5 ? 0 : rnd(0, w * 0.1); p.y = rnd(0, h); }
          ctx.fillRect(p.x, p.y, 1.6, 1.6);
        });
      };
    });
  },

  // ── Collatz hailstones
  collatz(host) {
    return stage2d(host, (api) => { const { ctx, ui } = api;
      let n0 = 27, seq = [];
      const calc = () => { seq = [n0]; let n = n0; while (n !== 1 && seq.length < 5000) { n = n % 2 ? 3 * n + 1 : n / 2; seq.push(n); } };
      const wrap = document.createElement("label"); wrap.className = "sl"; wrap.innerHTML = "<span>Start number</span>";
      const inp = Object.assign(document.createElement("input"), { type: "number", min: 1, max: 1e12, value: 27, inputMode: "numeric" });
      inp.addEventListener("input", () => { const v = Math.floor(+inp.value); if (v >= 1 && v <= 1e12) { n0 = v; calc(); } }); wrap.append(inp); ui.el.append(wrap);
      ui.button("Surprise me", () => { n0 = (rnd(1, 100000) | 0); inp.value = n0; calc(); });
      const r = ui.readout(); calc();
      return (t) => {
        const { w, h } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
        const max = Math.max(...seq), shown = Math.min(seq.length, Math.floor(t * 60) % (seq.length + 60));
        ctx.strokeStyle = C.sky; ctx.lineWidth = 2; ctx.beginPath();
        for (let i = 0; i < Math.max(2, shown); i++) { const x = 12 + (w - 24) * i / (seq.length - 1 || 1), y = h - 16 - (h - 40) * Math.log(seq[i]) / Math.log(max || 2); ctx.lineTo(x, y); }
        ctx.stroke();
        seq.slice(0, shown).forEach((v, i) => { if (v === max) { const x = 12 + (w - 24) * i / (seq.length - 1 || 1); ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(x, 24, 5, 0, 7); ctx.fill(); text(ctx, `peak ${fmt(max)}`, x + 8, 28, { color: C.gold, size: 12 }); } });
        text(ctx, "1", w - 14, h - 20, { color: C.leaf, weight: 700 });
        r.textContent = `${fmt(n0)} reaches 1 after ${seq.length - 1} steps (height on a log scale).`;
      };
    });
  },

  // ── Ulam spiral with twin primes
  ulamTwin(host) {
    return stage2d(host, (api) => { const { ctx, ui } = api;
      let size = 61;
      ui.slider("Spiral size", 21, 201, 2, 61, v => { size = v; return `numbers up to ${fmt(v * v)}`; });
      const r = ui.readout();
      return () => {
        const { w, h } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
        const cell = Math.min(w, h) / size, cx = w / 2, cy = h / 2; let x = 0, y = 0, dx = 1, dy = 0, seg = 1, segc = 0, turns = 0, primes = 0, twins = 0;
        for (let n = 1; n <= size * size; n++) {
          if (isPrime(n)) { primes++; const tw = isPrime(n + 2) || isPrime(n - 2); if (tw) twins++; ctx.fillStyle = tw ? C.gold : "rgba(111,211,255,.55)"; ctx.fillRect(cx + x * cell - cell * 0.4, cy - y * cell - cell * 0.4, Math.max(1, cell * 0.8), Math.max(1, cell * 0.8)); }
          x += dx; y += dy; if (++segc === seg) { segc = 0; [dx, dy] = [-dy, dx]; if (++turns % 2 === 0) seg++; }
        }
        r.innerHTML = `<i style="background:${C.gold}"></i>primes with a twin · <i style="background:${C.sky}"></i>other primes · ${fmt(primes)} primes, ${fmt(twins)} in twin pairs. Do the gold ones go on forever?`;
      };
    });
  },

  // ── Dark matter: galaxy rotation curve
  rotationCurve(host) {
    return stage2d(host, (api) => { const { ctx, ui } = api;
      let mode = 1; const stars = Array.from({ length: 420 }, () => ({ r: Math.sqrt(Math.random()) * 0.95 + 0.03, a: rnd(0, 6.28), arm: Math.random() }));
      const vVis = r => Math.sqrt(r < 0.2 ? r / 0.2 : 0.2 / r) * (r < 0.2 ? 1 : 1), vObs = r => Math.min(1, r / 0.15) ** 0.6;
      ui.toggle(["If only visible matter", "What we actually see"], i => (mode = i), 1);
      const r = ui.readout();
      return (t, dt) => {
        const { w, h } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
        const gw = w > 600 ? w * 0.55 : w, gh = w > 600 ? h : h * 0.62, cx = gw / 2, cy = gh / 2, R = Math.min(gw, gh) * 0.45;
        if (mode) { const gr = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.2); gr.addColorStop(0, "rgba(231,179,255,.18)"); gr.addColorStop(1, "rgba(231,179,255,0)"); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(cx, cy, R * 1.2, 0, 7); ctx.fill(); }
        stars.forEach(s => { const v = mode ? vObs(s.r) : vVis(s.r); s.a += v / s.r * dt * 0.35; const a = s.a + s.r * 3 * (s.arm < 0.5 ? 1 : 1); ctx.fillStyle = s.r < 0.2 ? C.gold : C.ink; ctx.fillRect(cx + Math.cos(a) * s.r * R, cy + Math.sin(a) * s.r * R * 0.6, 2, 2); });
        // curve
        const x0 = w > 600 ? gw + 20 : 16, y0 = w > 600 ? h * 0.8 : h - 14, pw = w > 600 ? w - gw - 36 : w - 32, ph = w > 600 ? h * 0.55 : h * 0.3;
        ctx.strokeStyle = C.faint; ctx.beginPath(); ctx.moveTo(x0, y0 - ph); ctx.lineTo(x0, y0); ctx.lineTo(x0 + pw, y0); ctx.stroke();
        const curve = (f, col) => { ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.beginPath(); for (let i = 1; i <= 60; i++) { const rr = i / 60; ctx.lineTo(x0 + pw * rr, y0 - ph * f(rr)); } ctx.stroke(); };
        curve(vVis, mode ? "rgba(243,236,224,.35)" : C.ink); curve(vObs, mode ? C.lilac : "rgba(231,179,255,.35)");
        text(ctx, "star speed", x0 + 4, y0 - ph - 6, { color: C.dim, size: 11 }); text(ctx, "distance from centre →", x0 + pw, y0 + 14 > h ? y0 - 6 : y0 + 14, { align: "right", color: C.dim, size: 11 });
        r.textContent = mode ? "Observed: outer stars orbit as fast as inner ones. An invisible halo (purple glow) must add mass." : "Visible matter alone: outer stars should crawl, like Neptune compared with Mercury.";
      };
    });
  },

  // ── Dark energy: expansion
  expansion(host) {
    return stage2d(host, (api) => { const { ctx, ui } = api;
      let tt = 0.5, fade = false; const gal = Array.from({ length: 90 }, () => ({ x: rnd(-1, 1), y: rnd(-1, 1), c: Math.random() }));
      const a = (x, f) => { const m = Math.pow(x, 2 / 3) * 0.8; const de = x > 0.55 ? (f ? 0.9 : 1.6) * (x - 0.55) ** 2 : 0; return m + de; };
      ui.slider("Cosmic time", 1, 100, 1, 50, v => { tt = v / 100; return `${(tt * 13.8).toFixed(1)} billion years`; });
      ui.toggle(["Constant dark energy", "Fading (DESI hint)"], i => (fade = !!i));
      const r = ui.readout();
      return () => {
        const { w, h } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
        const s = a(tt, fade) / a(1, false) * Math.min(w * 0.3, h * 0.45), cx = w * 0.3, cy = h / 2;
        gal.forEach(g => { ctx.fillStyle = g.c < 0.3 ? C.gold : g.c < 0.6 ? C.sky : C.ink; ctx.beginPath(); ctx.ellipse(cx + g.x * s, cy + g.y * s, 3, 1.8, g.c * 3, 0, 7); ctx.fill(); });
        const x0 = w * 0.62, y0 = h * 0.85, pw = w * 0.34, ph = h * 0.65;
        ctx.strokeStyle = C.faint; ctx.beginPath(); ctx.moveTo(x0, y0 - ph); ctx.lineTo(x0, y0); ctx.lineTo(x0 + pw, y0); ctx.stroke();
        [[false, C.dim], [true, C.coral]].forEach(([f, col]) => { ctx.strokeStyle = col; ctx.lineWidth = f === fade ? 3 : 1.5; ctx.beginPath(); for (let i = 1; i <= 80; i++) { const x = i / 80 * 1.25; ctx.lineTo(x0 + pw * x / 1.25, y0 - ph * a(x, f) / a(1.25, false)); } ctx.stroke(); });
        ctx.strokeStyle = C.gold; ctx.beginPath(); ctx.moveTo(x0 + pw * tt / 1.25, y0); ctx.lineTo(x0 + pw * tt / 1.25, y0 - ph); ctx.stroke();
        text(ctx, "size of the universe", x0 + 4, y0 - ph - 6, { size: 11, color: C.dim }); text(ctx, "now", x0 + pw / 1.25, y0 + 14, { size: 11, color: C.gold, align: "center" });
        r.innerHTML = `Universe recipe: <b>68%</b> dark energy · <b>27%</b> dark matter · <b>5%</b> everything we can see. Curve beyond "now" is a cartoon of the two futures.`;
      };
    });
  },

  // ── Hubble tension bars
  hubbleBars(host) {
    return stage2d(host, (api) => { const { ctx, ui } = api;
      let H = 70;
      const ms = [["Early universe (Planck + standard model)", 67.4, 0.5, C.sky], ["Nearby stars & supernovae (SH0ES)", 73.0, 1.0, C.coral], ["Some JWST analyses (approx.)", 70, 2, C.lilac]];
      ui.slider("Your Hubble constant", 60, 80, 0.1, 70, v => { H = v; return `${v.toFixed(1)} → universe ≈ ${(977.8 / v * 0.951).toFixed(1)} billion yrs old`; });
      const r = ui.readout(); r.textContent = "km/s per megaparsec. Error bars that don't overlap mean either a hidden mistake or new physics.";
      return () => {
        const { w, h } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
        const x = v => 20 + (w - 40) * (v - 60) / 20;
        for (let v = 60; v <= 80; v += 2) { ctx.strokeStyle = C.faint; ctx.beginPath(); ctx.moveTo(x(v), 20); ctx.lineTo(x(v), h - 30); ctx.stroke(); text(ctx, v, x(v), h - 12, { align: "center", color: C.dim, size: 11 }); }
        ms.forEach(([lab, v, e, col], i) => {
          const y = 50 + i * (h - 100) / 3;
          ctx.fillStyle = col + "44"; ctx.fillRect(x(v - e * 2), y - 10, x(v + e * 2) - x(v - e * 2), 20);
          ctx.fillStyle = col; ctx.fillRect(x(v - e), y - 10, x(v + e) - x(v - e), 20);
          ctx.beginPath(); ctx.arc(x(v), y, 6, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
          text(ctx, `${lab}: ${v}`, 20, y - 18, { size: 12, color: col, weight: 600 });
        });
        ctx.strokeStyle = C.gold; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x(H), 20); ctx.lineTo(x(H), h - 30); ctx.stroke();
      };
    });
  },

  // ── Matter vs antimatter
  annihilation(host) {
    return stage2d(host, (api) => { const { ctx, ui } = api;
      let P = [], flashes = [], bias = 0.1, survivors = 0;
      const spawn = () => { P = []; survivors = 0; for (let i = 0; i < 160; i++) P.push({ x: rnd(0, api.w), y: rnd(0, api.h), vx: rnd(-60, 60), vy: rnd(-60, 60), m: i % 2 === 0 || Math.random() < bias }); };
      ui.slider("Extra matter (exaggerated)", 0, 30, 1, 10, v => { bias = v / 100; return v ? `${v} in 100 (real: ~1 in a billion)` : "perfectly equal"; });
      ui.button("Big Bang again", spawn);
      const r = ui.readout(); api.onResize = spawn;
      return (t, dt) => {
        const { w, h } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
        P.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; if (p.x < 0 || p.x > w) p.vx *= -1; if (p.y < 0 || p.y > h) p.vy *= -1; });
        for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
          const a = P[i], b = P[j]; if (a.dead || b.dead || a.m === b.m) continue;
          if (Math.abs(a.x - b.x) < 12 && Math.abs(a.y - b.y) < 12) { a.dead = b.dead = true; flashes.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, t: 0 }); }
        }
        P = P.filter(p => !p.dead);
        flashes.forEach(f => { f.t += dt; ctx.fillStyle = `rgba(255,255,240,${1 - f.t * 2})`; ctx.beginPath(); ctx.arc(f.x, f.y, 4 + f.t * 40, 0, 7); ctx.fill(); }); flashes = flashes.filter(f => f.t < 0.5);
        P.forEach(p => { ctx.fillStyle = p.m ? C.gold : C.coral; ctx.beginPath(); ctx.arc(p.x, p.y, 4.5, 0, 7); ctx.fill(); });
        const m = P.filter(p => p.m).length, am = P.length - m;
        r.innerHTML = `<i style="background:${C.gold}"></i>matter ${m} · <i style="background:${C.coral}"></i>antimatter ${am}. Opposites that meet vanish in a flash. Leftovers become stars, planets, you.`;
      };
    });
  },

  // ── Quantum gravity: smooth curved space vs quantum foam
  spacetime3d(host) {
    return stage3d(host, ({ THREE, scene, ui }) => {
      const geo = new THREE.PlaneGeometry(16, 16, 70, 70); geo.rotateX(-Math.PI / 2);
      const base = Float32Array.from(geo.attributes.position.array);
      const grid = new THREE.LineSegments(new THREE.WireframeGeometry(geo), new THREE.LineBasicMaterial({ color: C.sky, transparent: true, opacity: 0.5 }));
      scene.add(grid);
      const star = new THREE.Mesh(new THREE.SphereGeometry(0.7, 24, 18), new THREE.MeshBasicMaterial({ color: C.gold })); scene.add(star);
      const planet = new THREE.Mesh(new THREE.SphereGeometry(0.25, 16, 12), new THREE.MeshStandardMaterial({ color: C.coral })); scene.add(planet);
      let M = 1, foam = 0;
      ui.slider("Mass of the star", 0, 100, 1, 50, v => { M = v / 50; return v > 90 ? "almost a black hole" : ""; });
      ui.toggle(["Einstein's smooth space", "Zoom to the Planck scale"], i => (foam = i));
      const r = ui.readout();
      return (t) => {
        const pos = geo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const x = base[i * 3], z = base[i * 3 + 2], d = Math.hypot(x, z);
          let y = -M * 3 / (d + 0.9);
          if (foam) y += (Math.sin(x * 9 + t * 7) * Math.cos(z * 8 - t * 5) + Math.sin((x + z) * 13 + t * 11)) * 0.25;
          pos.setY(i, y);
        }
        grid.geometry.dispose(); grid.geometry = new THREE.WireframeGeometry(geo);
        star.position.y = -M * 3 / 0.9 + 0.7; star.scale.setScalar(0.4 + M * 0.6);
        const a = t * (0.6 + M * 0.4), R = 4.5; planet.position.set(Math.cos(a) * R, -M * 3 / (R + 0.9) + 0.25, Math.sin(a) * R);
        r.textContent = foam ? "At ~10⁻³⁵ m quantum jitter should shake space itself. Relativity's smooth sheet stops making sense here." : "Mass bends space; the planet rolls along the dip. Smooth and predictable, at large scales.";
      };
    }, { cam: [0, 8, 13] });
  },

  // ── Origin of life: homochirality
  soup(host) {
    return stage2d(host, (api) => { const { ctx, ui } = api;
      let M = [], bias = 0.52;
      const reset = () => { M = Array.from({ length: 220 }, () => ({ x: rnd(0, api.w), y: rnd(0, api.h), vx: rnd(-30, 30), vy: rnd(-30, 30), L: Math.random() < bias })); };
      ui.slider("Starting tilt toward left-handed", 50, 60, 1, 52, v => { bias = v / 100; reset(); return `${v}% left`; });
      ui.button("Stir a new soup", reset);
      const r = ui.readout(); api.onResize = reset;
      return (t, dt) => {
        const { w, h } = api; ctx.fillStyle = "#10261f"; ctx.fillRect(0, 0, w, h);
        M.forEach(m => { m.x = (m.x + m.vx * dt + w) % w; m.y = (m.y + m.vy * dt + h) % h; });
        // Frank-style autocatalysis: a molecule meeting the other hand converts to the local majority sometimes
        for (let k = 0; k < 30; k++) {
          const a = M[(Math.random() * M.length) | 0], b = M[(Math.random() * M.length) | 0];
          if (a !== b && a.L !== b.L && Math.hypot(a.x - b.x, a.y - b.y) < 60) { const nl = M.filter(m => m.L).length / M.length; const winL = Math.random() < nl * nl / (nl * nl + (1 - nl) ** 2); a.L = b.L = winL; }
        }
        M.forEach(m => {
          ctx.save(); ctx.translate(m.x, m.y); ctx.scale(m.L ? 1 : -1, 1); ctx.strokeStyle = m.L ? C.leaf : C.pink; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(-5, 5); ctx.lineTo(0, -4); ctx.lineTo(6, -2); ctx.moveTo(0, -4); ctx.lineTo(0, -10); ctx.stroke(); ctx.restore();
        });
        const L = M.filter(m => m.L).length;
        r.innerHTML = `<i style="background:${C.leaf}"></i>left-handed ${L} · <i style="background:${C.pink}"></i>right-handed ${M.length - L}. A tiny tilt can snowball. Is that how life chose one hand? Unknown.`;
      };
    });
  },

  // ── Superconductors: Cooper pairs glide
  cooperPairs(host) {
    return stage2d(host, (api) => { const { ctx, ui } = api;
      let T = 0.3; const Tc = 0.45; let E = [], res = 0;
      ui.slider("Temperature", 0, 100, 1, 30, v => { T = v / 100; return T < Tc ? "below Tc: superconducting" : "above Tc: normal metal"; });
      const r = ui.readout();
      api.onResize = () => (E = Array.from({ length: 16 }, (_, i) => ({ x: rnd(0, api.w), y: rnd(20, api.h - 20), vx: 60, vy: 0, pair: i >> 1 })));
      return (t, dt) => {
        const { w, h } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
        const sc = T < Tc, gap = 38;
        for (let x = gap / 2; x < w; x += gap) for (let y = gap / 2; y < h; y += gap) { const j = T * 6; ctx.fillStyle = "rgba(243,236,224,.25)"; ctx.beginPath(); ctx.arc(x + rnd(-j, j), y + rnd(-j, j), 4, 0, 7); ctx.fill(); }
        let bumps = 0;
        E.forEach((e, i) => {
          if (sc) { const mate = E[i ^ 1], gx = mate.x + (i & 1 ? -16 : 16) - e.x; e.vx += (90 + (Math.abs(gx) < w / 2 ? gx * 2 : 0) - e.vx) * dt * 3; e.vy += ((mate.y + (i & 1 ? -14 : 14)) - e.y) * dt * 4 - e.vy * dt * 2; }
          else if (Math.random() < T * dt * 8) { const a = rnd(0, 6.28); e.vx = Math.cos(a) * 80 + 25; e.vy = Math.sin(a) * 80; bumps++; }
          e.x += e.vx * dt; e.y += e.vy * dt; if (e.x > w) e.x -= w; if (e.y < 10) e.vy = Math.abs(e.vy); if (e.y > h - 10) e.vy = -Math.abs(e.vy);
        });
        if (sc) E.forEach((e, i) => { if (!(i & 1)) { const m = E[i + 1]; if (Math.abs(e.x - m.x) < w / 2) { ctx.strokeStyle = "rgba(255,207,90,.6)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(m.x, m.y); ctx.stroke(); } } });
        E.forEach(e => { ctx.fillStyle = C.sky; ctx.beginPath(); ctx.arc(e.x, e.y, 5, 0, 7); ctx.fill(); });
        res += ((sc ? 0 : T * 100) - res) * dt * 3;
        r.textContent = `Resistance: ${res.toFixed(0)} (arbitrary units). ${sc ? "Electrons pair up and glide past the jiggling atoms." : "Electrons bump into vibrating atoms and lose energy as heat."} Why this happens at 'high' temperature in cuprates is the mystery.`;
      };
    });
  },

  // ── Consciousness: a firing network
  neurons3d(host) {
    return stage3d(host, ({ THREE, scene, ui }) => {
      const N = 160, pts = [];
      for (let i = 0; i < N; i++) { let p; do { p = new THREE.Vector3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)); } while (p.length() > 1); p.multiply(new THREE.Vector3(4.2, 3, 3.4)); pts.push(p); }
      const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.12, 10, 8), new THREE.MeshBasicMaterial(), N);
      const m4 = new THREE.Matrix4(); pts.forEach((p, i) => { m4.makeTranslation(p.x, p.y, p.z); mesh.setMatrixAt(i, m4); mesh.setColorAt(i, new THREE.Color("#45626b")); }); scene.add(mesh);
      const nb = pts.map((p, i) => pts.map((q, j) => [j, p.distanceTo(q)]).filter(([j, d]) => j !== i && d < 1.5).map(([j]) => j));
      const seg = []; nb.forEach((l, i) => l.forEach(j => { if (j > i) seg.push(pts[i], pts[j]); }));
      scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(seg), new THREE.LineBasicMaterial({ color: C.pink, transparent: true, opacity: 0.15 })));
      const act = new Float32Array(N), refr = new Float32Array(N); const col = new THREE.Color(), dim = new THREE.Color("#45626b"), hot = new THREE.Color(C.pink);
      const r = ui.readout(); r.textContent = "We can watch every spark. Where in this is the experience of seeing red?";
      ui.button("Show it a 'red apple'", () => { for (let k = 0; k < 6; k++) act[(Math.random() * N) | 0] = 1; });
      return (t, dt) => {
        if (Math.random() < dt * 5) act[(Math.random() * N) | 0] = 1;
        const next = act.map((a, i) => { refr[i] = Math.max(0, refr[i] - dt); return a * Math.exp(-dt * 4); });
        act.forEach((a, i) => { if (a > 0.9) { nb[i].forEach(j => { if (refr[j] <= 0 && Math.random() < 0.13) next[j] = 1; }); next[i] = 0.89; refr[i] = 2.5; } });
        next.forEach((a, i) => { act[i] = a; col.copy(dim).lerp(hot, a); mesh.setColorAt(i, col); });
        mesh.instanceColor.needsUpdate = true;
      };
    }, { cam: [0, 2, 11] });
  },

  // ── Aging: telomeres shorten each division
  telomeres(host) {
    return stage2d(host, (api) => { const { ctx, ui } = api;
      let div = 0, tags = [];
      ui.button("Cell divides", () => { if (div < 50) { div += 5; for (let i = 0; i < 6; i++) tags.push({ x: rnd(-1, 1), y: rnd(-1, 1) }); } });
      ui.button("Start over (new cell)", () => { div = 0; tags = []; });
      const r = ui.readout();
      return (t) => {
        const { w, h } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
        const cx = w / 2, cy = h / 2, L = Math.min(w, h) * 0.36, cap = Math.max(0, L * 0.35 * (1 - div / 50));
        ctx.lineCap = "round";
        for (const s of [-1, 1]) {
          ctx.save(); ctx.translate(cx, cy); ctx.rotate(s * 0.45);
          ctx.strokeStyle = C.sky; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(0, -L); ctx.lineTo(0, L); ctx.stroke();
          ctx.strokeStyle = C.gold; ctx.lineWidth = 26; for (const e of [-1, 1]) { if (cap > 1) { ctx.beginPath(); ctx.moveTo(0, e * L); ctx.lineTo(0, e * (L + cap)); ctx.stroke(); } }
          ctx.restore();
        }
        ctx.lineCap = "butt";
        tags.forEach(g => { ctx.fillStyle = C.coral; ctx.beginPath(); ctx.arc(cx + g.x * L * 0.5, cy + g.y * L * 0.8, 3, 0, 7); ctx.fill(); });
        text(ctx, "gold = telomere caps · orange dots = chemical tags (epigenetic clock)", w / 2, h - 12, { align: "center", color: C.dim, size: 12 });
        r.textContent = div >= 50 ? "Caps gone: the cell stops dividing (senescence). But is this a cause of aging, or a symptom?" : `${div} divisions. Caps ${Math.round(100 - div * 2)}% left.`;
      };
    });
  },

  // ── Sleep: two-process model
  sleepPressure(host) {
    return stage2d(host, (api) => { const { ctx, ui } = api;
      let bed = 23, dur = 8;
      ui.slider("Bedtime", 19, 28, 0.5, 23, v => { bed = v; const hh = Math.floor(v % 24), mm = v % 1 ? "30" : "00"; return `${String(hh).padStart(2, "0")}:${mm}`; });
      ui.slider("Hours slept", 3, 10, 0.5, 8, v => { dur = v; return `${v} h`; });
      const r = ui.readout();
      return () => {
        const { w, h } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
        const x0 = 30, x1 = w - 12, y0 = h - 30, y1 = 20, X = hr => x0 + (x1 - x0) * hr / 48, Y = v => y0 - (y0 - y1) * v;
        let S = 0.2, pts = [];
        for (let m = 0; m <= 48 * 12; m++) {
          const hr = 7 + m / 12, tod = hr % 24, asleep = [0, 24].some(o => hr >= bed + o && hr < bed + o + dur);
          S = asleep ? S * Math.exp(-1 / 12 / 4.2) : 1 - (1 - S) * Math.exp(-1 / 12 / 18.2);
          pts.push([m / 12, S, asleep, 0.5 + 0.18 * Math.cos((tod - 18) / 24 * 6.283)]);
        }
        pts.forEach(([hr, , as]) => { if (as) { ctx.fillStyle = "rgba(111,211,255,.08)"; ctx.fillRect(X(hr), y1, X(1 / 12) - X(0) + 1, y0 - y1); } });
        ctx.lineWidth = 3; ctx.strokeStyle = C.gold; ctx.beginPath(); pts.forEach(([hr, s]) => ctx.lineTo(X(hr), Y(s))); ctx.stroke();
        ctx.strokeStyle = C.pink; ctx.beginPath(); pts.forEach(([hr, , , c]) => ctx.lineTo(X(hr), Y(c))); ctx.stroke();
        for (let k = 0; k <= 48; k += 6) text(ctx, `${String((7 + k) % 24).padStart(2, "0")}:00`, X(k), h - 10, { align: "center", color: C.dim, size: 11 });
        text(ctx, "sleep pressure (adenosine)", X(1), y1 + 12, { color: C.gold, size: 12 }); text(ctx, "body clock alertness", X(1), y1 + 28, { color: C.pink, size: 12 });
        const lastS = pts.find(p => p[0] >= 24)[1];
        r.textContent = `Next morning you start at pressure ${(lastS * 100).toFixed(0)}% (vs ~20% fully rested). Shaded = asleep. We know the curves, not the deep reason sleep exists.`;
      };
    });
  },
};
