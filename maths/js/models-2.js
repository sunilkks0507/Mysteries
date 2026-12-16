// Models for: geometry (solids), trig (unitCircle), probability (galton)
import { stage2d, stage3d, C, clamp, text, fmt, reduced } from "./kit.js";

const deepLv = l => l === "scholar" || l === "frontier";

export const models = {
  // ---------------- Geometry: the five Platonic solids, duals and kissing spheres ----------------
  solids(host, { level }) {
    return stage3d(host, api => {
      const { THREE, scene, ui } = api;
      const NAMES = ["Tetrahedron", "Cube", "Octahedron", "Dodecahedron", "Icosahedron"];
      const SHORT = ["Tetra", "Cube", "Octa", "Dodeca", "Icosa"];
      const MAKE = [r => new THREE.TetrahedronGeometry(r), r => new THREE.BoxGeometry(r * 1.155, r * 1.155, r * 1.155), r => new THREE.OctahedronGeometry(r), r => new THREE.DodecahedronGeometry(r), r => new THREE.IcosahedronGeometry(r)];
      const FACE = ["triangles", "squares", "triangles", "pentagons", "triangles"];
      const COLS = ["#ff9e6b", "#6fd3ff", "#8be08b", "#c9a6ff", "#ffcf5a"];
      const group = new THREE.Group(); scene.add(group);
      let pick = 1, dual = false, kissing = false;

      // Work out vertices, faces and edges from the triangle soup three.js gives us.
      function analyse(geo) {
        const pos = (geo.index ? geo.toNonIndexed() : geo).attributes.position, key = v => v.toArray().map(x => x.toFixed(3)).join(",");
        const verts = [], vIndex = new Map(), faces = new Map();
        for (let i = 0; i < pos.count; i += 3) {
          const tri = [0, 1, 2].map(j => new THREE.Vector3().fromBufferAttribute(pos, i + j));
          const n = new THREE.Vector3().subVectors(tri[1], tri[0]).cross(new THREE.Vector3().subVectors(tri[2], tri[0])).normalize();
          const fk = key(n.multiplyScalar(100).round());
          if (!faces.has(fk)) faces.set(fk, new Set());
          tri.forEach(v => { const k = key(v); if (!vIndex.has(k)) { vIndex.set(k, verts.length); verts.push(v); } faces.get(fk).add(vIndex.get(k)); });
        }
        const fl = [...faces.values()].map(s => [...s]);
        const E = fl.reduce((s, f) => s + f.length, 0) / 2;
        const centres = fl.map(f => f.reduce((a, i) => a.add(verts[i]), new THREE.Vector3()).divideScalar(f.length));
        const dualEdges = [];
        for (let a = 0; a < fl.length; a++) for (let b = a + 1; b < fl.length; b++) if (fl[a].filter(i => fl[b].includes(i)).length === 2) dualEdges.push(centres[a], centres[b]);
        return { verts, V: verts.length, F: fl.length, E, centres, dualEdges, perVertex: fl.length ? (fl[0].length) : 0 };
      }

      const dotGeo = new THREE.SphereGeometry(0.07, 12, 8);
      function build() {
        group.clear(); group.scale.setScalar(kissing ? 0.65 : 1);
        if (kissing) {
          const mid = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), new THREE.MeshStandardMaterial({ color: "#ffcf5a", roughness: 0.4 }));
          group.add(mid);
          const ico = analyse(new THREE.IcosahedronGeometry(2));
          ico.verts.forEach((v, i) => { const s = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), new THREE.MeshStandardMaterial({ color: i % 2 ? "#6fd3ff" : "#c9a6ff", roughness: 0.5, transparent: true, opacity: 0.85 })); s.position.copy(v); group.add(s); });
          return;
        }
        const geo = MAKE[pick](2.2), info = analyse(geo);
        group.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: COLS[pick], flatShading: true, transparent: true, opacity: dual ? 0.35 : 0.9, roughness: 0.5 })));
        group.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: "#ffffff" })));
        info.verts.forEach(v => { const d = new THREE.Mesh(dotGeo, new THREE.MeshBasicMaterial({ color: "#ffffff" })); d.position.copy(v); group.add(d); });
        if (dual) {
          group.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(info.dualEdges), new THREE.LineBasicMaterial({ color: "#ff9ec7" })));
          info.centres.forEach(v => { const d = new THREE.Mesh(dotGeo, new THREE.MeshBasicMaterial({ color: "#ff9ec7" })); d.position.copy(v); group.add(d); });
        }
        return info;
      }

      const out = ui.readout();
      const DEFECT = [180, 90, 120, 36, 60], MEET = [3, 3, 4, 3, 5], FACEANG = [60, 90, 60, 108, 60];
      function refresh() {
        const info = build();
        if (kissing) {
          out.innerHTML = `<b>Kissing spheres:</b> 12 equal balls touch the gold one, centred on the corners of an icosahedron. There is room left over, but never enough for a 13th (Schütte and van der Waerden, 1953).` +
            (level === "frontier" ? ` Exact kissing numbers are known in only a few dimensions: 240 in 8D and 196,560 in 24D (Levenshtein; Odlyzko and Sloane, 1979), the same E8 and Leech lattice arrangements Viazovska proved are the densest packings.` : "");
          return;
        }
        const { V, E, F } = info;
        let s = `<b>${NAMES[pick]}</b>: ${F} faces (all ${FACE[pick]}), ${MEET[pick]} meet at each corner. ` +
          `<i style="background:#fff"></i>V = ${V} &nbsp; E = ${E} &nbsp; F = ${F} &nbsp; → &nbsp; V − E + F = ${V} − ${E} + ${F} = <b>${V - E + F}</b>`;
        if (deepLv(level)) s += `<br>Angle defect per corner: 360° − ${MEET[pick]} × ${FACEANG[pick]}° = ${DEFECT[pick]}°. Total over ${V} corners = <b>${DEFECT[pick] * V}°</b> (Descartes: always 720°).`;
        if (dual) s += `<br><span style="color:#ff9ec7">Pink: the dual, joining face centres.</span> Its corners = ${F}, faces = ${V}, edges = ${E}.`;
        out.innerHTML = s;
      }
      const opts = deepLv(level) ? [...SHORT, "Kissing"] : SHORT;
      ui.toggle(opts, i => { kissing = i === 5; if (!kissing) pick = i; refresh(); }, level === "frontier" ? 5 : 1);
      if (level !== "explorer") ui.button("Dual on/off", () => { dual = !dual; refresh(); });
      return (t, dt) => { if (!reduced) group.rotation.y += dt * 0.15; };
    }, { cam: [0, 2.5, 8] });
  },

  // ---------------- Trigonometry: unit circle and Fourier epicycles ----------------
  unitCircle(host, { level }) {
    return stage2d(host, api => {
      const { ctx, ui } = api;
      let th = Math.PI / 6, playing = level === "explorer" && !reduced, mode = level === "frontier" ? 1 : 0, N = level === "frontier" ? 25 : 3, trail = [], phase = 0;
      let geom = null;
      const ang = ui.slider("Angle θ", 0, 360, 1, 30, v => { th = v * Math.PI / 180; return v + "°"; });
      ui.button("Play / pause", () => { playing = !playing; });
      if (deepLv(level)) {
        ui.toggle(["Circle", "Fourier"], i => { mode = i; trail = []; }, mode);
        ui.slider("Harmonics", 1, level === "frontier" ? 200 : 40, 1, N, v => { N = v; trail = []; return v + (v === 1 ? " circle" : " circles"); });
      }
      const out = ui.readout();
      api.onDown = api.onMove = m => {
        if (!m.down || !geom || mode) return;
        const a = Math.atan2(-(m.y - geom.cy), m.x - geom.cx); const d = Math.round(((a * 180 / Math.PI) + 360) % 360);
        ang.set(d); playing = false;
      };
      const sq = (x, n) => { let s = 0; for (let k = 1; k <= n; k++) s += Math.sin((2 * k - 1) * x) / (2 * k - 1); return 4 / Math.PI * s; };
      let peakCache = { n: -1, v: 0 };
      const peak = n => { if (peakCache.n === n) return peakCache.v; let m = 0; for (let i = 1; i < 4000; i++) m = Math.max(m, sq(i / 4000 * Math.PI / 2, n)); peakCache = { n, v: m }; return m; };

      function circleView(w, h) {
        const R = Math.min(h * 0.36, w * 0.2), cx = R + 40, cy = h / 2, x0 = cx + R + 50, ww = w - x0 - 20;
        geom = { cx, cy };
        ctx.strokeStyle = C.faint; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(cx - R - 20, cy); ctx.lineTo(x0 + ww, cy); ctx.moveTo(cx, cy - R - 20); ctx.lineTo(cx, cy + R + 20); ctx.stroke();
        ctx.strokeStyle = C.dim; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
        const px = cx + R * Math.cos(th), py = cy - R * Math.sin(th);
        // angle arc
        ctx.strokeStyle = C.gold; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, 24, 0, -th, true); ctx.stroke();
        text(ctx, "θ", cx + 30 * Math.cos(th / 2), cy - 30 * Math.sin(th / 2) + 5, { color: C.gold, size: 14, align: "center" });
        // triangle
        ctx.lineWidth = 3;
        ctx.strokeStyle = C.sky; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(px, cy); ctx.stroke();
        ctx.strokeStyle = C.pink; ctx.beginPath(); ctx.moveTo(px, cy); ctx.lineTo(px, py); ctx.stroke();
        ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(px, py); ctx.stroke();
        if (level !== "explorer") {
          text(ctx, "cos θ", (cx + px) / 2, cy + (Math.sin(th) >= 0 ? 18 : -8), { color: C.sky, size: 13, align: "center" });
          text(ctx, "sin θ", px + (Math.cos(th) >= 0 ? 8 : -8), (cy + py) / 2, { color: C.pink, size: 13, align: Math.cos(th) >= 0 ? "left" : "right" });
          text(ctx, "1", (cx + px) / 2 - 10 * Math.sin(th), (cy + py) / 2 - 8 * Math.cos(th), { size: 13, align: "center" });
        } else {
          text(ctx, "height", px + (Math.cos(th) >= 0 ? 8 : -8), (cy + py) / 2, { color: C.pink, size: 13, align: Math.cos(th) >= 0 ? "left" : "right" });
          text(ctx, "across", (cx + px) / 2, cy + (Math.sin(th) >= 0 ? 18 : -8), { color: C.sky, size: 13, align: "center" });
        }
        ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(px, py, 9, 0, 7); ctx.fill();
        // waves over 0..2π
        const X = a => x0 + ww * a / (2 * Math.PI);
        ctx.strokeStyle = C.faint; ctx.beginPath(); ctx.moveTo(x0, cy - R); ctx.lineTo(x0 + ww, cy - R); ctx.moveTo(x0, cy + R); ctx.lineTo(x0 + ww, cy + R); ctx.stroke();
        [[Math.sin, C.pink], [Math.cos, C.sky]].forEach(([f, col]) => {
          ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.beginPath();
          for (let i = 0; i <= 200; i++) { const a = th * i / 200; const y = cy - R * f(a); i ? ctx.lineTo(X(a), y) : ctx.moveTo(X(a), y); } ctx.stroke();
          ctx.globalAlpha = 0.18; ctx.beginPath(); for (let i = 0; i <= 200; i++) { const a = 2 * Math.PI * i / 200; const y = cy - R * f(a); i ? ctx.lineTo(X(a), y) : ctx.moveTo(X(a), y); } ctx.stroke(); ctx.globalAlpha = 1;
        });
        ctx.setLineDash([4, 4]); ctx.strokeStyle = C.pink; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(X(th), py); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = C.pink; ctx.beginPath(); ctx.arc(X(th), py, 5, 0, 7); ctx.fill();
        ctx.fillStyle = C.sky; ctx.beginPath(); ctx.arc(X(th), cy - R * Math.cos(th), 5, 0, 7); ctx.fill();
        ["0", "90°", "180°", "270°", "360°"].forEach((s, i) => text(ctx, s, X(i * Math.PI / 2), cy + R + 22, { size: 12, color: C.dim, align: "center" }));
        const s = Math.sin(th), c = Math.cos(th), deg = Math.round(th * 180 / Math.PI);
        if (level === "explorer") out.innerHTML = `<i style="background:${C.pink}"></i>Height: ${s.toFixed(2)} &nbsp; <i style="background:${C.sky}"></i>Across: ${c.toFixed(2)} &nbsp; The point goes round and round, so the waves repeat every 360°.`;
        else out.innerHTML = `θ = ${deg}° = ${(th / Math.PI).toFixed(3)}π rad &nbsp; <i style="background:${C.pink}"></i>sin θ = ${s.toFixed(3)} &nbsp; <i style="background:${C.sky}"></i>cos θ = ${c.toFixed(3)} &nbsp; tan θ = ${Math.abs(c) < 1e-6 ? "undefined" : (s / c).toFixed(3)}<br>SOH: sin = opposite/hypotenuse = ${s.toFixed(3)}/1 &nbsp; CAH: cos = adjacent/hypotenuse &nbsp; sin² + cos² = ${(s * s + c * c).toFixed(3)}`;
      }

      function fourierView(w, h, dt) {
        const R = Math.min(h * 0.26, w * 0.14), cx = R * 1.5 + 30, cy = h / 2, x0 = cx + R * 1.6 + 30, ww = w - x0 - 20;
        let x = cx, y = cy;
        for (let k = 1; k <= N; k++) {
          const n = 2 * k - 1, r = R * 4 / (Math.PI * n);
          if (k <= 40) { ctx.strokeStyle = `rgba(201,166,255,${Math.max(0.15, 0.7 - k * 0.04)})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); }
          const nx = x + r * Math.cos(n * phase), ny = y - r * Math.sin(n * phase);
          ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(nx, ny); ctx.stroke(); x = nx; y = ny;
        }
        ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill();
        const X = a => x0 + ww * a / (2 * Math.PI);
        // target square wave
        ctx.strokeStyle = C.faint; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(0), cy - R); ctx.lineTo(X(Math.PI), cy - R); ctx.lineTo(X(Math.PI), cy + R); ctx.lineTo(X(2 * Math.PI), cy + R); ctx.stroke();
        ctx.strokeStyle = C.gold; ctx.lineWidth = 2; ctx.beginPath();
        const S = Math.min(1200, 200 + N * 10);
        for (let i = 0; i <= S; i++) { const a = 2 * Math.PI * i / S, yy = cy - R * sq(a, N); i ? ctx.lineTo(X(a), yy) : ctx.moveTo(X(a), yy); } ctx.stroke();
        const a = phase % (2 * Math.PI);
        ctx.setLineDash([4, 4]); ctx.strokeStyle = C.dim; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(X(a), y); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(X(a), y, 5, 0, 7); ctx.fill();
        text(ctx, "square wave (target)", X(0), cy - R - 12, { size: 12, color: C.dim });
        const p = peak(N);
        out.innerHTML = `Sum of ${N} sine waves: (4/π)(sin x + sin 3x/3 + … + sin ${2 * N - 1}x/${2 * N - 1}). ` +
          `Peak height ${p.toFixed(3)} vs target 1: overshoot ${((p - 1) / 2 * 100).toFixed(1)}% of the jump (Gibbs: tends to about 8.9%, never 0).` +
          (level === "frontier" ? ` Away from the jumps the error shrinks to 0 (at x = π/2: ${Math.abs(sq(Math.PI / 2, N) - 1).toExponential(1)}). Pointwise convergence, but not uniform.` : "");
      }

      return (t, dt) => {
        const { w, h } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
        if (playing) { if (mode) phase += dt * 0.8; else ang.set((Math.round(th * 180 / Math.PI) + 1) % 360); }
        mode ? fourierView(w, h, dt) : circleView(w, h);
      };
    });
  },

  // ---------------- Probability: Galton board ----------------
  galton(host, { level }) {
    return stage2d(host, api => {
      const { ctx, ui } = api;
      let rows = level === "explorer" ? 10 : 12, p = 0.5, bins = [], balls = [], queue = 0, R = 0, L = 0, total = 0;
      const reset = () => { bins = new Array(rows + 1).fill(0); balls = []; queue = 0; R = 0; L = 0; total = 0; };
      ui.slider("Rows", 4, 16, 1, rows, v => { rows = v; reset(); return v; });
      ui.slider("Bias (chance of bouncing right)", 0.1, 0.9, 0.05, 0.5, v => { p = v; return Math.round(v * 100) + "%"; });
      ui.button("Drop 100", () => { queue += 100; });
      if (level !== "explorer") ui.button("Drop 1000", () => { queue += 1000; });
      ui.button("Reset", reset);
      const out = ui.readout();
      reset();
      const launch = () => {
        const path = []; let k = 0;
        for (let i = 0; i < rows; i++) { const r = Math.random() < p; path.push(r); if (r) { k++; R++; } else L++; }
        balls.push({ path, k, t: 0, hue: Math.random() });
      };
      const binom = (n, k) => { let c = 1; for (let i = 1; i <= k; i++) c = c * (n - k + i) / i; return c; };
      return (t, dt) => {
        const { w, h } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
        // launch balls: fast-forward when the queue is big
        const per = queue > 300 ? 25 : queue > 50 ? 4 : 1;
        for (let i = 0; i < per && queue > 0; i++) { if (reduced) { launch(); balls[balls.length - 1].t = rows + 1; } else launch(); queue--; }
        const top = 30, boardH = h * 0.46, gap = Math.min((w - 60) / (rows + 1), boardH / rows), cx = w / 2;
        const pinX = (r, j) => cx + (j - r / 2) * gap, pinY = r => top + r * gap * 0.9;
        ctx.fillStyle = C.dim;
        for (let r = 0; r < rows; r++) for (let j = 0; j <= r; j++) { ctx.beginPath(); ctx.arc(pinX(r, j), pinY(r) + gap * 0.45, 3, 0, 7); ctx.fill(); }
        const binTop = pinY(rows) + gap * 0.3, binBot = h - 20, binW = gap;
        const speed = queue > 50 ? 30 : 9;
        balls = balls.filter(b => {
          b.t += dt * speed;
          if (b.t >= rows + 0.6) { bins[b.k]++; total++; return false; }
          const r = Math.floor(b.t), f = b.t - r; let j = 0; for (let i = 0; i < Math.min(r, rows); i++) j += b.path[i] ? 1 : 0;
          let x = pinX(r, j), y = pinY(r);
          if (r < rows) { const dir = b.path[r] ? 0.5 : -0.5; x += dir * gap * f; y += gap * 0.9 * f - Math.sin(f * Math.PI) * gap * 0.25; }
          ctx.fillStyle = `hsl(${40 + b.hue * 30},100%,65%)`; ctx.beginPath(); ctx.arc(x, y, Math.max(3, gap * 0.16), 0, 7); ctx.fill();
          return true;
        });
        const max = Math.max(5, ...bins), expect = [];
        for (let k = 0; k <= rows; k++) expect.push(binom(rows, k) * p ** k * (1 - p) ** (rows - k));
        const scale = Math.max(max, Math.max(...expect) * total * 1.05);
        for (let k = 0; k <= rows; k++) {
          const x = pinX(rows, k) - binW / 2, bh = (binBot - binTop) * bins[k] / scale;
          ctx.fillStyle = C.faint; ctx.fillRect(x + 2, binTop, binW - 4, binBot - binTop);
          ctx.fillStyle = C.sky; ctx.fillRect(x + 2, binBot - bh, binW - 4, bh);
          if (level !== "explorer" && total > 0) { ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(x + binW / 2, binBot - (binBot - binTop) * expect[k] * total / scale, 4, 0, 7); ctx.fill(); }
        }
        const mu = rows * p, sd = Math.sqrt(rows * p * (1 - p));
        if (deepLv(level) && total > 0) {
          ctx.strokeStyle = C.lilac; ctx.lineWidth = 2; ctx.beginPath();
          for (let i = 0; i <= 200; i++) { const k = -0.5 + (rows + 1) * i / 200; const y = Math.exp(-((k - mu) ** 2) / (2 * sd * sd)) / (sd * Math.sqrt(2 * Math.PI)); const X = pinX(rows, k), Y = binBot - (binBot - binTop) * y * total / scale; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }
          ctx.stroke();
        }
        let m = 0, v = 0; bins.forEach((c, k) => m += c * k); m = total ? m / total : 0; bins.forEach((c, k) => v += c * (k - m) ** 2); v = total ? Math.sqrt(v / total) : 0;
        if (level === "explorer") out.innerHTML = `${fmt(total)} balls landed. Each pin is a coin flip: left or right. Most balls get a mix of lefts and rights, so they pile up in the middle. ${p !== 0.5 ? "With bias, the hill slides over." : ""}`;
        else {
          let s = `${fmt(total)} balls. Measured mean ${m.toFixed(2)} (theory np = ${mu.toFixed(2)}), SD ${v.toFixed(2)} (theory √(np(1−p)) = ${sd.toFixed(2)}). <i style="background:${C.gold}"></i>binomial prediction`;
          if (deepLv(level)) {
            const a = 1 + R, b = 1 + L, pm = a / (a + b), psd = Math.sqrt(a * b / ((a + b) ** 2 * (a + b + 1)));
            s += ` <i style="background:${C.lilac}"></i>normal curve<br>Bayes: from ${fmt(R + L)} bounces (${fmt(R)} right), posterior Beta(${fmt(a)}, ${fmt(b)}) gives p ≈ ${pm.toFixed(3)} ± ${(1.96 * psd).toFixed(3)} (95%).`;
            if (level === "frontier") s += rows <= 5 ? " With so few rows the normal curve is a poor fit: the CLT needs larger n." : " Larger n: the CLT makes the normal curve fit closely.";
          }
          out.innerHTML = s;
        }
      };
    });
  },
};
