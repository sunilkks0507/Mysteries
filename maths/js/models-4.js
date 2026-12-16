// Models for: complex (complexPlane), crypto (modClock), topology (surfaces)
import { stage2d, stage3d, C, clamp, text, arrow, reduced } from "./kit.js";

const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const sup = n => String(n).split("").map(d => SUP[d]).join("");
const cfmt = (a, b, dp = 2) => `${a.toFixed(dp)} ${b < 0 ? "−" : "+"} ${Math.abs(b).toFixed(dp)}i`;
const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return Math.abs(a); };
const modpow = (b, e, m) => { let r = 1; b %= m; while (e > 0) { if (e & 1) r = (r * b) % m; b = (b * b) % m; e = Math.floor(e / 2); } return r; };
const modinv = (a, m) => { let [r0, r1, s0, s1] = [m, a % m, 0, 1]; while (r1) { const q = Math.floor(r0 / r1); [r0, r1] = [r1, r0 - q * r1]; [s0, s1] = [s1, s0 - q * s1]; } return ((s0 % m) + m) % m; };

export const models = {
  // ---------- Complex numbers ----------
  complexPlane(host, { level }) {
    const deep = level !== "explorer";
    return stage2d(host, api => {
      const { ctx, ui } = api;
      let mode = 0, N = 8, z = { x: 0.95, y: 0.35 }, w = { x: -0.3, y: 0.9 }, drag = null, c = null, orbit = [], info = "";
      let mimg = null;
      const R = 2.3;
      const P = () => { const s = Math.min(api.w, api.h) / (2 * R); return { s, ox: api.w / 2, oy: api.h / 2 }; };
      const M = () => { const s = Math.min(api.w / 3.3, api.h / 2.7); return { s, ox: api.w / 2 + 0.65 * s, oy: api.h / 2 }; };
      const toS = (p, T) => [T.ox + p.x * T.s, T.oy - p.y * T.s];
      const toW = (m, T) => ({ x: (m.x - T.ox) / T.s, y: (T.oy - m.y) / T.s });
      const read = ui.readout();
      ui.toggle(["Plane", "Mandelbrot"], i => { mode = i; update(); }, level === "frontier" ? 1 : 0);
      ui.slider("powers", 1, 12, 1, N, v => { N = v; return `z … z${sup(v)}`; });
      ui.button("z on circle", () => { const a = Math.atan2(z.y, z.x); z = { x: Math.cos(a), y: Math.sin(a) }; update(); });
      api.onResize = () => { mimg = null; };

      function renderSet() {
        const T = M(), W = Math.ceil(api.w), H = Math.ceil(api.h);
        const oc = document.createElement("canvas"); oc.width = W; oc.height = H;
        const ox = oc.getContext("2d"), img = ox.createImageData(W, H);
        for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
          const cx = (px - T.ox) / T.s, cy = (T.oy - py) / T.s; let a = 0, b = 0, k = 0;
          for (; k < 80 && a * a + b * b < 4; k++) { const t = a * a - b * b + cx; b = 2 * a * b + cy; a = t; }
          const i = 4 * (py * W + px), f = k / 80;
          if (k === 80) { img.data[i] = 20; img.data[i + 1] = 16; img.data[i + 2] = 50; }
          else { img.data[i] = 30 + 200 * f ** 0.5; img.data[i + 1] = 30 + 120 * f; img.data[i + 2] = 80 + 120 * f ** 0.3; }
          img.data[i + 3] = 255;
        }
        ox.putImageData(img, 0, 0); mimg = oc;
      }
      function runOrbit() {
        orbit = [{ x: 0, y: 0 }]; let a = 0, b = 0, k = 0;
        for (; k < 200; k++) { const t = a * a - b * b + c.x; b = 2 * a * b + c.y; a = t; orbit.push({ x: a, y: b }); if (a * a + b * b > 4) break; }
        if (k < 200) { info = `escapes after ${k + 1} steps: c is <b>outside</b> the Mandelbrot set`; return; }
        // look for a cycle
        for (let j = 0; j < 800; j++) { const t = a * a - b * b + c.x; b = 2 * a * b + c.y; a = t; }
        let p = 0, x = a, y = b;
        for (let j = 1; j <= 32; j++) { const t = x * x - y * y + c.x; y = 2 * x * y + c.y; x = t; if (Math.hypot(x - a, y - b) < 1e-6) { p = j; break; } }
        info = `stays bounded for 200 steps: c is <b>in</b> the set` + (p === 1 ? " (spirals in to a fixed point, main cardioid)" : p ? ` (settles into a cycle of period ${p}, a bulb)` : " (no short cycle found)");
      }
      function update() {
        if (mode === 1) { read.innerHTML = c ? `c = ${cfmt(c.x, c.y)} · orbit 0 → c → c² + c → … ${info}` : "Click anywhere to choose c and draw its orbit under z ↦ z² + c."; return; }
        const r = Math.hypot(z.x, z.y), a = Math.atan2(z.y, z.x) * 180 / Math.PI;
        let s = `<i style="background:${C.gold}"></i>z = ${cfmt(z.x, z.y)} · length |z| = ${r.toFixed(2)} · angle ${a.toFixed(0)}°`;
        if (level === "scholar" || level === "frontier") s += ` · z = ${r.toFixed(2)}·e<sup>i·${(a * Math.PI / 180).toFixed(2)}</sup>`;
        if (deep) {
          const rw = Math.hypot(w.x, w.y), aw = Math.atan2(w.y, w.x) * 180 / Math.PI, p = { x: z.x * w.x - z.y * w.y, y: z.x * w.y + z.y * w.x };
          s += `<br><i style="background:${C.sky}"></i>w: |w| = ${rw.toFixed(2)}, ${aw.toFixed(0)}° &nbsp; <i style="background:${C.pink}"></i>z·w = ${cfmt(p.x, p.y)}: |z·w| = ${r.toFixed(2)}×${rw.toFixed(2)} = ${(r * rw).toFixed(2)}, angle ${a.toFixed(0)}° + ${aw.toFixed(0)}° = ${(((a + aw + 540) % 360) - 180).toFixed(0)}°`;
        }
        read.innerHTML = s + (r > 1.02 ? " · |z| > 1: powers spiral out" : r < 0.98 ? " · |z| < 1: powers spiral in" : " · on the circle: powers go round");
      }
      api.onDown = m => {
        if (mode === 1) { c = toW(m, M()); runOrbit(); update(); return; }
        const T = P(), dz = Math.hypot(...toS(z, T).map((v, i) => v - [m.x, m.y][i])), dw = Math.hypot(...toS(w, T).map((v, i) => v - [m.x, m.y][i]));
        drag = deep && dw < 28 && dw < dz ? "w" : "z"; api.onMove(m);
      };
      api.onMove = m => {
        if (!api.mouse.down || !drag || mode === 1) return;
        const p = toW(m, P()); p.x = clamp(p.x, -R, R); p.y = clamp(p.y, -R, R);
        if (Math.abs(Math.hypot(p.x, p.y) - 1) < 0.04) { const a = Math.atan2(p.y, p.x); p.x = Math.cos(a); p.y = Math.sin(a); }
        if (drag === "z") z = p; else w = p; update();
      };
      api.onUp = () => { drag = null; };
      update();

      const dot = (p, col, r, T, lab) => { const [x, y] = toS(p, T); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); if (lab) text(ctx, lab, x + r + 4, y - r - 2, { size: 15, color: col, weight: 700 }); };
      return t => {
        const { w: W, h: H } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
        if (mode === 1) {
          if (!mimg) renderSet(); ctx.drawImage(mimg, 0, 0, W, H);
          const T = M();
          text(ctx, "Mandelbrot set: click a point c", 14, 26, { size: 15, weight: 700 });
          if (c && orbit.length) {
            ctx.strokeStyle = C.gold; ctx.lineWidth = 1.5; ctx.beginPath();
            orbit.forEach((p, i) => { const [x, y] = toS({ x: clamp(p.x, -6, 6), y: clamp(p.y, -6, 6) }, T); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke();
            orbit.slice(0, 60).forEach(p => { if (Math.abs(p.x) < 6 && Math.abs(p.y) < 6) dot(p, C.gold, 2.5, T); });
            dot(c, C.coral, 6, T, "c");
          }
          return;
        }
        const T = P(), { s, ox, oy } = T;
        ctx.strokeStyle = C.faint; ctx.lineWidth = 1;
        for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(ox + i * s, 0); ctx.lineTo(ox + i * s, H); ctx.moveTo(0, oy - i * s); ctx.lineTo(W, oy - i * s); ctx.stroke(); }
        ctx.strokeStyle = C.dim; ctx.beginPath(); ctx.moveTo(0, oy); ctx.lineTo(W, oy); ctx.moveTo(ox, 0); ctx.lineTo(ox, H); ctx.stroke();
        text(ctx, "real", W - 10, oy - 8, { size: 13, color: C.dim, align: "right" }); text(ctx, "imaginary", ox + 8, 18, { size: 13, color: C.dim });
        text(ctx, "1", ox + s + 4, oy + 16, { size: 13, color: C.dim }); text(ctx, "i", ox + 6, oy - s - 6, { size: 13, color: C.dim });
        ctx.strokeStyle = "rgba(255,207,90,.35)"; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.arc(ox, oy, s, 0, 7); ctx.stroke(); ctx.setLineDash([]);
        // angle arc for z
        const az = Math.atan2(z.y, z.x); ctx.strokeStyle = C.gold; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(ox, oy, 0.25 * s, 0, -az, az > 0); ctx.stroke();
        // powers spiral
        let p = { x: 1, y: 0 }; const pts = [p];
        for (let n = 1; n <= N; n++) { p = { x: p.x * z.x - p.y * z.y, y: p.x * z.y + p.y * z.x }; pts.push(p); }
        ctx.strokeStyle = "rgba(255,207,90,.55)"; ctx.lineWidth = 1.5; ctx.beginPath();
        pts.forEach((q, i) => { const [x, y] = toS({ x: clamp(q.x, -9, 9), y: clamp(q.y, -9, 9) }, T); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke();
        pts.forEach((q, n) => { if (n > 1 && Math.abs(q.x) < R * 1.5 && Math.abs(q.y) < R * 1.5) dot(q, `hsl(${45 - n * 3},100%,${70 - n * 2}%)`, 5, T, "z" + sup(n)); });
        dot({ x: 1, y: 0 }, C.dim, 4, T);
        arrow(ctx, ox, oy, ...toS(z, T), C.gold, 2);
        if (deep) {
          const zw = { x: z.x * w.x - z.y * w.y, y: z.x * w.y + z.y * w.x };
          arrow(ctx, ox, oy, ...toS(w, T), C.sky, 2); arrow(ctx, ox, oy, ...toS(zw, T), C.pink, 2);
          dot(w, C.sky, 9, T, "w"); dot(zw, C.pink, 6, T, "z·w");
        }
        const pulse = reduced ? 0 : Math.sin(t * 3) * 1.5;
        dot(z, C.gold, 10 + pulse, T, "z");
      };
    });
  },

  // ---------- Number theory & cryptography ----------
  modClock(host, { level }) {
    const PR = [3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47];
    const big = level === "scholar" || level === "frontier", kid = level === "explorer";
    return stage2d(host, api => {
      const { ctx, ui } = api;
      let n = big ? 300 : 100, k = 2, p = 5, q = 11, m = 7, encT = null, shor = null, shorA = 1;
      const read = ui.readout();
      ui.slider("clock size n", 10, big ? 400 : 200, 1, n, v => { n = v; return v; });
      ui.slider("times k", 2, big ? 30 : 10, 1, k, v => { k = v; return "× " + v; });
      if (!kid) {
        ui.slider("prime p", 0, PR.length - 1, 1, 1, v => { p = PR[v]; reset(); return p; });
        ui.slider("prime q", 0, PR.length - 1, 1, 3, v => { q = PR[v]; reset(); return q; });
        ui.slider("message m", 2, 99, 1, m, v => { m = v; reset(); return v; });
      }
      ui.button("Encrypt 🔒", () => { if (kid) m = 2 + Math.floor(Math.random() * 50); encT = reduced ? 9 : 0; describe(); });
      if (level === "frontier") ui.button("Factor (Shor)", () => { shorA++; shor = runShor(); describe(); });
      function reset() { encT = null; shor = null; shorA = 1; describe(); }
      function keys() {
        const N = p * q, phi = (p - 1) * (q - 1); let e = 3; while (gcd(e, phi) !== 1) e += 2;
        const d = modinv(e, phi), mm = m % N, c = modpow(mm, e, N);
        return { N, phi, e, d, mm, c, back: modpow(c, d, N) };
      }
      function runShor() {
        const N = p * q; if (p === q) return { msg: "p = q: Shor needs two different primes here." };
        for (let tries = 0; tries < N; tries++, shorA++) {
          const a = 2 + (shorA - 2) % (N - 3), g = gcd(a, N);
          if (g > 1) return { a, msg: `a = ${a} already shares a factor: gcd(${a}, ${N}) = ${g}. Lucky guess!`, f: [g, N / g] };
          let r = 1; while (modpow(a, r, N) !== 1) r++;
          const seq = Array.from({ length: Math.min(r + 1, 14) }, (_, x) => modpow(a, x, N));
          if (r % 2) { shorA++; continue; }
          const h = modpow(a, r / 2, N); if (h === N - 1) continue;
          const f1 = gcd(h - 1, N), f2 = gcd(h + 1, N);
          return { a, r, seq, h, f: [f1, f2], msg: `a = ${a}: powers of ${a} mod ${N} repeat with period r = ${r} (the quantum step finds this). ${a}${sup(r / 2)} ≡ ${h}, so gcd(${h - 1}, ${N}) = ${f1} and gcd(${h + 1}, ${N}) = ${f2}.` };
        }
        return { msg: "No good a found." };
      }
      function describe() {
        const K = keys();
        if (kid) { read.innerHTML = encT === null ? "Press <b>Encrypt</b> to lock a secret number." : `Secret <b>${K.mm}</b> was locked into <b>${K.c}</b>. Only the private key unlocks it: back to <b>${K.back}</b>.`; return; }
        let s = `p = ${p}, q = ${q} → n = ${K.N}, φ(n) = ${K.phi}, public e = ${K.e}, private d = ${K.d} (e·d = ${K.e * K.d} ≡ 1 mod ${K.phi})`;
        if (big && K.e !== 3) s += `<br>e = 3 shares a factor with φ(n) = ${K.phi}, so the model moved on to e = ${K.e}.`;
        if (p === q) s += `<br>p = q is not allowed in real RSA (n would be easy to factor): pick two different primes.`;
        s += `<br>message m = ${K.mm}${m >= K.N ? ` (m must be below n, so m mod n)` : ""} → c = m<sup>e</sup> mod n = <b>${K.c}</b> → c<sup>d</sup> mod n = <b>${K.back}</b> ${K.back === K.mm ? "✓" : ""}`;
        if (shor) s += `<br>${shor.msg}`;
        read.innerHTML = s;
      }
      describe();

      return (t, dt) => {
        const { w: W, h: H } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
        if (encT !== null && encT < 9) encT += dt;
        const wide = W > H * 1.15, cr = wide ? Math.min(H * 0.44, W * 0.29) : Math.min(W * 0.42, H * 0.3);
        const cx = wide ? cr + 24 : W / 2, cy = wide ? H / 2 : cr + 22;
        // times-table chords
        ctx.lineWidth = n > 200 ? 0.7 : 1;
        const pt = i => [cx - cr * Math.cos(2 * Math.PI * i / n), cy - cr * Math.sin(2 * Math.PI * i / n)];
        for (let i = 0; i < n; i++) {
          const j = (k * i) % n; if (i === j) continue;
          ctx.strokeStyle = `hsla(${(i / n) * 300 + 20},90%,65%,.6)`; ctx.beginPath(); ctx.moveTo(...pt(i)); ctx.lineTo(...pt(j)); ctx.stroke();
        }
        ctx.strokeStyle = C.dim; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, cr, 0, 7); ctx.stroke();
        for (let i = 0; i < n; i++) { const [x, y] = pt(i); ctx.fillStyle = C.ink; ctx.fillRect(x - 1, y - 1, 2, 2); }
        if (n <= 40) for (let i = 0; i < n; i++) { const [x, y] = pt(i); text(ctx, i, cx + (x - cx) * 1.09, cy + (y - cy) * 1.09 + 4, { size: 12, color: C.dim, align: "center" }); }
        // highlight one chord moving around
        const hi = reduced ? 1 : Math.floor(t * 2) % n, hj = (k * hi) % n;
        arrow(ctx, ...pt(hi), ...pt(hj), C.gold, 2.5);
        text(ctx, `${hi} × ${k} = ${hi * k} → ${hj} (mod ${n})`, cx, cy + cr + 22, { size: 14, color: C.gold, align: "center", weight: 700 });
        text(ctx, `Times ${k} table on a clock of ${n}`, wide ? 14 : cx, 22, { size: 14, color: C.dim, align: wide ? "left" : "center" });
        // RSA panel
        const K = keys();
        const px = wide ? cx + cr + 40 : 16, py = wide ? 40 : cy + cr + 44, pw = wide ? W - px - 16 : W - 32;
        if (pw < 120 || py > H - 60) return;
        ctx.fillStyle = "rgba(255,255,255,.05)"; ctx.strokeStyle = C.faint; ctx.beginPath(); ctx.roundRect(px, py, pw, Math.min(H - py - 16, wide ? H - 80 : 200), 14); ctx.fill(); ctx.stroke();
        text(ctx, "Toy RSA code", px + 14, py + 26, { size: 16, weight: 700, color: C.gold });
        const ln = (s, i, col = C.ink) => text(ctx, s, px + 14, py + 52 + i * 22, { size: 14, color: col });
        if (kid) { ln("Public lock: anyone can lock a box.", 0, C.dim); ln("Private key: only you can open it.", 1, C.dim); }
        else { ln(`n = ${p} × ${q} = ${K.N}`, 0); ln(`φ = ${p - 1} × ${q - 1} = ${K.phi}`, 1); ln(`lock e = ${K.e}   key d = ${K.d}`, 2); }
        const by = py + (kid ? 112 : 134), bw = Math.min(110, (pw - 60) / 3);
        const steps = [["message", K.mm, C.sky], ["locked", K.c, C.coral], ["unlocked", K.back, C.leaf]];
        steps.forEach(([lab, val, col], i) => {
          const x = px + 14 + i * (bw + 16), show = i === 0 ? encT !== null : encT !== null && encT > i * 1.2;
          ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x, by, bw, 54, 10); ctx.stroke();
          text(ctx, lab, x + bw / 2, by + 18, { size: 12, color: col, align: "center" });
          text(ctx, show ? String(val) : "?", x + bw / 2, by + 44, { size: 20, weight: 700, align: "center" });
          if (i) arrow(ctx, x - 14, by + 27, x - 2, by + 27, C.dim, 1.5);
        });
        if (!kid) text(ctx, `c = m^${K.e} mod ${K.N}   m = c^${K.d} mod ${K.N}`, px + 14, by + 78, { size: 13, color: C.dim });
        if (shor && shor.seq && py + 260 < H) {
          text(ctx, `${shor.a}^x mod ${K.N}: ${shor.seq.join(", ")}${shor.r > 13 ? ", …" : ""}`, px + 14, by + 106, { size: 13, color: C.lilac });
          text(ctx, `period r = ${shor.r} → factors ${shor.f[0]} × ${shor.f[1]}`, px + 14, by + 128, { size: 14, color: C.lilac, weight: 700 });
        } else if (shor && shor.f && py + 260 < H) text(ctx, `factors ${shor.f[0]} × ${shor.f[1]}`, px + 14, by + 106, { size: 14, color: C.lilac, weight: 700 });
      };
    });
  },

  // ---------- Topology ----------
  surfaces(host, { level }) {
    return stage3d(host, api => {
      const { THREE, scene, ui } = api;
      const { cos, sin, PI } = Math;
      const shapes = [
        { name: "Sphere", f: (u, v) => [cos(u) * sin(v), cos(v), sin(u) * sin(v)], u: [0, 2 * PI], v: [0.001, PI - 0.001], lap: 2 * PI, path: s => [s, PI / 2 + 0.5 * sin(s)], chi: 2, ori: true, holes: "0 (genus 0)" },
        { name: "Torus", f: (u, v) => [(2 + 0.8 * cos(v)) * cos(u), 0.8 * sin(v), (2 + 0.8 * cos(v)) * sin(u)], u: [0, 2 * PI], v: [0, 2 * PI], lap: 2 * PI, path: s => [s, PI / 2 + s * 0], chi: 0, ori: true, holes: "1 (genus 1)" },
        { name: "Möbius", f: (u, v) => [(1 + v / 2 * cos(u / 2)) * cos(u), v / 2 * sin(u / 2), (1 + v / 2 * cos(u / 2)) * sin(u)], u: [0, 2 * PI], v: [-1, 1], lap: 2 * PI, path: s => [s, 0], chi: 0, ori: false, holes: "one edge (a single boundary circle)" },
        { name: "Klein", f: (u, v) => { const c = cos(u), s = sin(u), cv = cos(v), sv = sin(v);
            return [-2 / 15 * c * (3 * cv - 30 * s + 90 * c ** 4 * s - 60 * c ** 6 * s + 5 * c * cv * s),
              -1 / 15 * s * (3 * cv - 3 * c * c * cv - 48 * c ** 4 * cv + 48 * c ** 6 * cv - 60 * s + 5 * c * cv * s - 5 * c ** 3 * cv * s - 80 * c ** 5 * cv * s + 80 * c ** 7 * cv * s),
              2 / 15 * (3 + 5 * c * s) * sv]; }, u: [0, PI], v: [0, 2 * PI], lap: PI, path: s => [s, PI / 2], chi: 0, ori: false, holes: "no edge; non-orientable genus 2 (needs 4D to sit without crossing itself)" },
        { name: "Trefoil", knot: true, chi: 0, ori: true, holes: "it is a circle (χ = 0), but knotted" },
      ];
      const grp = new THREE.Group(); scene.add(grp);
      const ant = new THREE.Group(); grp.add(ant);
      ant.add(new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), new THREE.MeshStandardMaterial({ color: "#1a1020", roughness: 0.4 })));
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), new THREE.MeshStandardMaterial({ color: "#1a1020" })); head.position.set(0.14, 0, 0); ant.add(head);
      const flag = new THREE.ArrowHelper(new THREE.Vector3(0, 1, 0), new THREE.Vector3(), 0.6, 0xff3b3b, 0.2, 0.13); grp.add(flag);
      const trailN = 300, trailPos = new Float32Array(trailN * 3);
      const trailGeo = new THREE.BufferGeometry(); trailGeo.setAttribute("position", new THREE.BufferAttribute(trailPos, 3));
      const trail = new THREE.Line(trailGeo, new THREE.LineBasicMaterial({ color: C.gold })); grp.add(trail);
      let cur, mesh = [], X, phase = 0, n0 = null, laps = 0, flipped = false, tIdx = 0;
      const read = ui.readout();

      function paramGeo(sh, nu = 120, nv = 40) {
        const pos = [], idx = [];
        for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
          const u = sh.u[0] + (sh.u[1] - sh.u[0]) * i / nu, v = sh.v[0] + (sh.v[1] - sh.v[0]) * j / nv; pos.push(...sh.f(u, v));
        }
        for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
        const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
      }
      class Trefoil extends THREE.Curve { getPoint(t, o = new THREE.Vector3()) { const a = 2 * PI * t; return o.set(sin(a) + 2 * sin(2 * a), cos(a) - 2 * cos(2 * a), -sin(3 * a)); } }

      function choose(i) {
        cur = shapes[i]; mesh.forEach(m => { grp.remove(m); m.geometry.dispose(); m.material.dispose(); }); mesh = [];
        let geo;
        if (cur.knot) { cur.curve = new Trefoil(); geo = new THREE.TubeGeometry(cur.curve, 300, 0.32, 20, true); cur.frames = cur.curve.computeFrenetFrames(600, true); }
        else geo = paramGeo(cur);
        geo.computeBoundingBox(); const bb = geo.boundingBox, ctr = bb.getCenter(new THREE.Vector3()), sz = bb.getSize(new THREE.Vector3());
        X = { c: ctr, s: 4.6 / Math.max(sz.x, sz.y, sz.z) };
        const front = new THREE.MeshStandardMaterial({ color: "#ff8a8a", side: THREE.FrontSide, roughness: 0.55, transparent: true, opacity: 0.82 });
        const back = new THREE.MeshStandardMaterial({ color: "#6fd3ff", side: THREE.BackSide, roughness: 0.55, transparent: true, opacity: 0.82 });
        for (const mat of [front, back]) { const m = new THREE.Mesh(geo, mat); m.position.copy(ctr).multiplyScalar(-X.s); m.scale.setScalar(X.s); grp.add(m); mesh.push(m); }
        phase = 0; laps = 0; flipped = false; n0 = null; tIdx = 0; trailPos.fill(0); trailGeo.setDrawRange(0, 0);
        place(0); describe();
      }
      const toW = a => new THREE.Vector3(...a).sub(X.c).multiplyScalar(X.s);
      function frameAt(ph) {
        if (cur.knot) {
          const s = ((ph / (2 * PI)) % 1 + 1) % 1, p = cur.curve.getPoint(s), k = Math.round(s * 600) % 600;
          const nrm = cur.frames.binormals[k].clone(), tan = cur.frames.tangents[k].clone();
          return { p: toW(p.toArray()).add(nrm.clone().multiplyScalar(0.32 * X.s)), n: nrm, tan };
        }
        const [u, v] = cur.path(ph), e = 1e-4, f = cur.f;
        const p = new THREE.Vector3(...f(u, v)), fu = new THREE.Vector3(...f(u + e, v)).sub(p), fv = new THREE.Vector3(...f(u, v + e)).sub(p);
        const [u2, v2] = cur.path(ph + 1e-3), tan = new THREE.Vector3(...f(u2, v2)).sub(p).normalize();
        return { p: toW(p.toArray()), n: fu.cross(fv).normalize(), tan };
      }
      function place(ph) {
        const F = frameAt(ph);
        if (!n0) n0 = F.n.clone();
        const pos = F.p.clone().add(F.n.clone().multiplyScalar(0.12));
        ant.position.copy(pos);
        const side = new THREE.Vector3().crossVectors(F.n, F.tan).normalize(), tan = new THREE.Vector3().crossVectors(side, F.n);
        ant.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(tan, F.n, side));
        flag.position.copy(pos); flag.setDirection(F.n);
        trailPos.set([F.p.x, F.p.y, F.p.z], (tIdx % trailN) * 3); tIdx++;
        if (tIdx <= trailN) trailGeo.setDrawRange(0, tIdx); trailGeo.attributes.position.needsUpdate = true;
        const lapsNow = Math.floor(ph / (cur.knot ? 2 * PI : cur.lap));
        if (lapsNow !== laps) { laps = lapsNow; flipped = F.n.dot(n0) < 0; describe(); }
      }
      function describe() {
        let s = `<b>${cur.name === "Klein" ? "Klein bottle" : cur.name === "Möbius" ? "Möbius strip" : cur.name}</b> · Euler characteristic χ = ${cur.chi} · orientable: ${cur.ori ? "yes" : "<b>no</b>"} · holes: ${cur.holes}`;
        s += `<br>Ant laps: ${laps}. Red arrow ${laps === 0 ? "marks which way is ‘up’ for the ant" : flipped ? "has <b>flipped</b>: the ant is back where it started but upside down" : "points the same way as at the start"}.`;
        if (level === "frontier" && cur.knot) s += " No continuous wiggle in 3D turns this into a plain circle.";
        read.innerHTML = s + " <span style='color:#ff8a8a'>■</span> one side <span style='color:#6fd3ff'>■</span> other side";
      }
      let speed = 1;
      const start = { explorer: 0, builder: 2, scholar: 1, frontier: 4 }[level] ?? 0;
      ui.toggle(["Sphere", "Torus", "Möbius", "Klein bottle", "Trefoil"], choose, start);
      ui.slider("ant speed", 0, 3, 0.25, 1, v => { speed = v; return v ? v + "×" : "paused"; });
      ui.button("Restart ant", () => { phase = 0; laps = 0; flipped = false; n0 = null; tIdx = 0; trailGeo.setDrawRange(0, 0); place(0); describe(); });
      api.controls.autoRotateSpeed = 0.6;
      api.camera.position.set(0, 3.2, 8.5);
      return (t, dt) => { phase += dt * speed * (reduced ? 0.5 : 1) * (cur.knot ? 0.6 : 0.9); place(phase); };
    }, { cam: [0, 3.2, 8.5] });
  },
};
