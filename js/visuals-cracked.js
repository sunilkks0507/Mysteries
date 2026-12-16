// Interactive models for the cracked (and claimed) mysteries.
import { stage2d, stage3d, C, rnd, clamp, text, arrow, fmt, reduced } from "./kit.js";

export const cracked = {
  // ── Protein folding: a bead chain that folds into a three-helix bundle
  fold3d(host) {
    return stage3d(host, ({ THREE, scene, ui }) => {
      const N = 60, line = [], fold = [];
      const centers = [[0, 0], [2.6, 0], [1.3, 2.2]];
      for (let i = 0; i < N; i++) {
        line.push(new THREE.Vector3((i - N / 2) * 0.3, Math.sin(i * 0.4) * 0.4, 0));
        const k = Math.min(2, Math.floor(i / 20)), j = i - k * 20, up = k % 2 === 0;
        const a = j * (Math.PI * 2 / 3.6), y = (up ? j : 19 - j) * 0.32 - 3;
        fold.push(new THREE.Vector3(centers[k][0] - 1.3 + Math.cos(a) * 1.1, y, centers[k][1] - 0.7 + Math.sin(a) * 1.1));
      }
      const cen = new THREE.Vector3(0.0, 0, 0.03);
      const oily = fold.map(p => Math.hypot(p.x - cen.x, p.z - cen.z) < 1.25);
      const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.26, 16, 12), new THREE.MeshStandardMaterial({ roughness: 0.4 }), N);
      oily.forEach((o, i) => mesh.setColorAt(i, new THREE.Color(o ? C.gold : C.sky)));
      scene.add(mesh);
      const lg = new THREE.BufferGeometry().setFromPoints(line);
      const tube = new THREE.Line(lg, new THREE.LineBasicMaterial({ color: "#f3ece0", transparent: true, opacity: 0.5 })); scene.add(tube);
      let target = 0, s = 0, auto = true; const m4 = new THREE.Matrix4(), p = new THREE.Vector3();
      const sl = ui.slider("Fold", 0, 100, 1, 0, v => { target = v / 100; auto = false; return v < 5 ? "straight chain" : v > 95 ? "folded" : "folding…"; });
      ui.button("Watch it fold", () => { auto = true; s = 0; });
      auto = true;
      const r = ui.readout(); r.innerHTML = `<i style="background:${C.gold}"></i>oily beads hide inside &nbsp; <i style="background:${C.sky}"></i>water-loving beads face out`;
      return (t, dt) => {
        if (auto) { target = (Math.sin(t * 0.5) + 1) / 2; }
        s += (target - s) * Math.min(1, dt * 4);
        for (let i = 0; i < N; i++) {
          const local = clamp(s * 1.6 - (i / N) * 0.6, 0, 1), e = local * local * (3 - 2 * local);
          p.lerpVectors(line[i], fold[i], e); p.y += Math.sin(t * 3 + i) * 0.03 * (1 - e);
          m4.makeTranslation(p.x, p.y, p.z); mesh.setMatrixAt(i, m4); lg.attributes.position.setXYZ(i, p.x, p.y, p.z);
        }
        mesh.instanceMatrix.needsUpdate = true; lg.attributes.position.needsUpdate = true;
      };
    }, { cam: [0, 3, 18] });
  },

  // ── Superbug genes borrowing phage tails
  phageTails(host) {
    return stage2d(host, (api) => { const { ctx, ui } = api;
      const species = [{ name: "Species A", col: C.leaf }, { name: "Species B", col: C.sky }, { name: "Species C", col: C.lilac }];
      let pick = 1, T = 0;
      ui.toggle(["Borrow a blue tail", "Borrow a purple tail"], i => { pick = i + 1; T = 0; });
      const r = ui.readout();
      const caps = ["1 · Inside Species A, several phages are being assembled with different tails.", "2 · The tailless cf-PICI (orange head) packs its DNA and grabs a spare tail.", "3 · The cell bursts. The hitchhiker now has a tail that fits a new species…", "4 · …and injects its genes into a species it could never reach alone."];
      function cell(x, y, w, h, col, label) {
        ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.fillStyle = col + "22"; ctx.beginPath(); ctx.ellipse(x, y, w, h, 0, 0, 7); ctx.fill(); ctx.stroke();
        for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x + Math.cos(a) * w, y + Math.sin(a) * h, 3.5, 0, 7); ctx.fill(); }
        text(ctx, label, x, y + h + 20, { align: "center", color: col, size: 12 });
      }
      function phage(x, y, s, head, tail, rot = 0) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
        ctx.fillStyle = head; ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + 0.52; ctx.lineTo(Math.cos(a) * 10, Math.sin(a) * 10 - 14); } ctx.fill();
        if (tail) { ctx.strokeStyle = tail; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(0, 14); ctx.stroke(); ctx.lineWidth = 2; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, 14); ctx.lineTo(d * 9, 22); ctx.stroke(); } }
        ctx.restore();
      }
      return (t, dt) => {
        T += dt; const ph = Math.floor(T / 2.6) % 4, f = (T % 2.6) / 2.6, { w, h } = api;
        ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
        const ax = w * 0.22, ay = h * 0.45, cw = Math.min(w * 0.15, 110), ch = cw * 0.7;
        const tx = [0, w * 0.75, w * 0.75], ty = [0, h * 0.27, h * 0.68];
        if (!(ph >= 2)) cell(ax, ay, cw, ch, species[0].col, "Species A (home)"); else { ctx.globalAlpha = 1 - Math.min(1, f * 2); cell(ax, ay, cw * (1 + f * 0.3), ch * (1 + f * 0.3), species[0].col, "burst!"); ctx.globalAlpha = 1; }
        cell(tx[1], ty[1], cw * 0.8, ch * 0.8, species[1].col, "Species B"); cell(tx[2], ty[2], cw * 0.8, ch * 0.8, species[2].col, "Species C");
        if (ph < 2) {
          phage(ax - cw * 0.45, ay - 5, 1, "#cfc6b8", species[1].col); phage(ax + cw * 0.45, ay - 5, 1, "#cfc6b8", species[2].col);
          const grab = ph === 1 ? f : 0;
          phage(ax, ay + 8, 1.1, C.coral, grab > 0.5 ? species[pick].col : null);
          if (ph === 1 && grab <= 0.5) { ctx.setLineDash([4, 4]); ctx.strokeStyle = species[pick].col; ctx.beginPath(); ctx.moveTo(ax, ay + 8); ctx.lineTo(pick === 1 ? ax - cw * 0.45 : ax + cw * 0.45, ay); ctx.stroke(); ctx.setLineDash([]); }
        } else {
          const k = ph === 2 ? f * 0.85 : 0.85 + f * 0.15, x = ax + (tx[pick] - ax) * k, y = ay + (ty[pick] - cw * 0.55 - ay) * k;
          phage(x, y, 1.1, C.coral, species[pick].col, ph === 2 ? Math.sin(t * 4) * 0.2 : 0);
          if (ph === 3) { ctx.strokeStyle = C.coral; ctx.lineWidth = 2; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(tx[pick] + rnd(-20, 20), ty[pick] + rnd(-10, 15), 2, 0, 7); ctx.stroke(); } }
          // the other species stays out of reach
          const other = pick === 1 ? 2 : 1; text(ctx, "no entry", tx[other], ty[other] + 4, { align: "center", color: C.dim, size: 11 });
        }
        r.textContent = caps[ph];
      };
    });
  },

  // ── AI antibiotic funnel
  funnel(host) {
    return stage2d(host, (api) => { const { ctx, ui } = api;
      const sets = [
        [["fragments screened", 45e6], ["molecules generated", 7e6], ["passed AI filters", 1000], ["chosen to make", 80], ["could be made", 2], ["cleared gonorrhoea in mice", 1]],
        [["molecules generated", 29e6], ["passed AI filters", 90], ["made & tested", 22], ["strongly active", 6], ["cleared MRSA in mice", 1]],
      ];
      let S = sets[0], name = "NG1", parts = [];
      ui.toggle(["Gonorrhoea → NG1", "MRSA → DN1"], i => { S = sets[i]; name = i ? "DN1" : "NG1"; parts = []; });
      const r = ui.readout(); r.textContent = "Bar widths use a log scale: each step down is a big cut.";
      return (t, dt) => {
        const { w, h } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
        const top = 24, rowH = (h - 48) / S.length, cx = w * 0.42, maxW = w * 0.6, lg = Math.log10(S[0][1] * 1.2);
        const wOf = n => Math.max(10, maxW * (Math.log10(n + 1) / lg));
        S.forEach(([lab, n], i) => {
          const y = top + i * rowH, bw = wOf(n), last = i === S.length - 1;
          ctx.fillStyle = last ? C.gold : `rgba(111,211,255,${0.18 + i * 0.1})`;
          ctx.beginPath(); ctx.roundRect(cx - bw / 2, y + 4, bw, rowH - 12, 6); ctx.fill();
          text(ctx, (n >= 1e6 ? (n / 1e6) + " million" : fmt(n)), cx, y + rowH / 2 + 2, { align: "center", base: "middle", weight: 700, color: last ? "#1a1200" : C.ink, size: 14 });
          text(ctx, last ? `${lab}: ${name}` : lab, cx + maxW / 2 + 12, y + rowH / 2 + 2, { base: "middle", color: last ? C.gold : C.dim, size: 12 });
        });
        if (!reduced && parts.length < 140) parts.push({ x: cx + rnd(-maxW / 2, maxW / 2), y: top, v: rnd(40, 70), life: 0 });
        parts.forEach(p => {
          p.y += p.v * dt; const row = Math.floor((p.y - top) / rowH);
          if (row >= S.length) p.dead = true; else {
            const bw = wOf(S[row][1]);
            if (Math.abs(p.x - cx) > bw / 2) p.fading = true;
            if (p.fading) p.fade = (p.fade || 0) + dt * 3;
            p.x += (cx - p.x) * dt * 0.15;
          }
          ctx.fillStyle = p.fading ? `rgba(255,122,87,${1 - (p.fade || 0)})` : C.ink; ctx.beginPath(); ctx.arc(p.x, p.y, 2, 0, 7); ctx.fill();
        });
        parts = parts.filter(p => !p.dead && !(p.fade > 1));
      };
    });
  },

  // ── ART: an enzyme next to a CRISPR-like array
  artArray(host) {
    return stage2d(host, (api) => { const { ctx, ui } = api;
      const nRep = 14, spacers = Array.from({ length: nRep - 1 }, () => `hsl(${rnd(0, 360)},70%,65%)`);
      let scan = 0, expressed = 0, exp = false;
      ui.button("Scan like the AI agent", () => { scan = 0.001; exp = false; expressed = 0; });
      ui.button("Read out the array (lab result)", () => { exp = true; expressed = 0; });
      const r = ui.readout();
      return (t, dt) => {
        const { w, h } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
        const y = h * 0.52, x0 = 16, x1 = w - 16; const L = x1 - x0;
        ctx.strokeStyle = C.faint; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
        // genes
        const gW = L * 0.17;
        const gene = (x, wd, col, lab) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y - 14); ctx.lineTo(x + wd - 12, y - 14); ctx.lineTo(x + wd, y); ctx.lineTo(x + wd - 12, y + 14); ctx.lineTo(x, y + 14); ctx.fill(); text(ctx, lab, x + wd / 2 - 6, y - 24, { align: "center", size: 12, color: col }); };
        gene(x0 + 4, gW * 0.7, C.leaf, "partner gene"); gene(x0 + gW * 0.8, gW, C.coral, "RT enzyme");
        const ax = x0 + gW * 2 + 10, step = (x1 - ax) / (nRep * 1.0);
        for (let i = 0; i < nRep; i++) {
          const x = ax + i * step; ctx.fillStyle = C.gold; ctx.beginPath(); ctx.moveTo(x, y - 10); ctx.lineTo(x + 6, y); ctx.lineTo(x, y + 10); ctx.lineTo(x - 6, y); ctx.fill();
          if (i < nRep - 1) { ctx.fillStyle = spacers[i]; ctx.fillRect(x + 8, y - 5, step - 16, 10); }
        }
        text(ctx, "repeat array: identical repeats (gold) with unique spacers between", ax, y + 34, { size: 12, color: C.dim });
        if (scan > 0) {
          scan = Math.min(1, scan + dt * 0.18); const sx = ax + scan * (x1 - ax);
          ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sx, y, 22, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(sx + 16, y + 16); ctx.lineTo(sx + 28, y + 28); ctx.stroke();
          const counted = Math.min(nRep, Math.floor(scan * nRep + 0.5));
          r.textContent = scan < 1 ? `Agent counting… ${counted} repeats, spacing ≈ ${Math.round(step)} px each, evenly spaced` : `Report filed: unusual RT next to ${nRep} evenly spaced repeats + partner gene. Checking literature… not described before.`;
        } else if (!exp) r.textContent = "200,000+ enzymes → 3,500 candidate systems → 20 reports → 1 standout: ART";
        if (exp) {
          expressed = Math.min(1, expressed + dt * 0.4);
          for (let i = 0; i < nRep - 1; i++) {
            const x = ax + i * step + step / 2, yy = y - 30 - expressed * (h * 0.3) * (0.6 + (i % 3) * 0.2);
            ctx.strokeStyle = spacers[i]; ctx.lineWidth = 3; ctx.beginPath();
            for (let k = 0; k < 12; k++) ctx.lineTo(x - 12 + k * 2, yy + Math.sin(k + t * 4) * 3); ctx.stroke();
          }
          r.textContent = "Lab: the array is read out as many distinct short RNAs, as you'd expect from a CRISPR-like system. Its job is still unknown.";
        }
      };
    });
  },

  // ── Herculaneum scroll: unroll a spiral, let 'AI' reveal ink
  scrollUnroll(host) {
    return stage2d(host, (api) => { const { ctx, ui } = api;
      let u = 0.0, ai = false, pts = [], cum = [], letters = [];
      const greek = "ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ";
      ui.slider("Virtually unroll", 0, 100, 1, 25, v => { u = v / 100; return `${v}%`; });
      ui.toggle(["Raw X-ray", "AI ink detection"], i => (ai = !!i));
      const r = ui.readout();
      api.onResize = () => {
        pts = []; cum = [0]; const s = Math.min(api.w, api.h) * 0.0055; let len = 0;
        for (let th = 0.6; th < 13 * Math.PI; th += 0.04) { const rr = s * 3 * th; pts.push([Math.cos(th) * rr, Math.sin(th) * rr]); if (pts.length > 1) { const a = pts.at(-1), b = pts.at(-2); len += Math.hypot(a[0] - b[0], a[1] - b[1]); cum.push(len); } }
        letters = []; for (let d = 6; d < len; d += 9) letters.push({ d, ch: greek[(Math.random() * greek.length) | 0], ink: Math.random() < 0.8 });
      };
      return (t) => {
        const { w, h } = api; ctx.fillStyle = "#120e0b"; ctx.fillRect(0, 0, w, h);
        const total = cum.at(-1), keep = total * (1 - u), cx = w * 0.2, cy = h * 0.5;
        // coiled part
        ctx.strokeStyle = "#3a2c22"; ctx.lineWidth = 5; ctx.beginPath(); let endI = 0;
        for (let i = 0; i < pts.length && cum[i] <= keep; i++) { ctx.lineTo(cx + pts[i][0], cy + pts[i][1]); endI = i; } ctx.stroke();
        const ex = cx + pts[endI][0], ey = cy + pts[endI][1];
        // flat strip from the coil to the right
        const scale = Math.min(1, (w - ex - 20) / Math.max(1, total - keep));
        const sy = cy + Math.min(api.h * 0.3, 90);
        ctx.strokeStyle = "#3a2c22"; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.quadraticCurveTo(ex + 20, sy, ex + 40, sy); ctx.lineTo(ex + 40 + (total - keep) * scale, sy); ctx.stroke();
        ctx.fillStyle = "#2a1f18"; ctx.fillRect(ex + 40, sy - 38, (total - keep) * scale, 76);
        let shown = 0;
        letters.forEach(L => {
          if (L.d > total - keep) return; const x = ex + 40 + L.d * scale; if (x > w - 10) return;
          const row = (L.d * 7) % 3; shown++;
          text(ctx, L.ch, x, sy - 18 + row * 20, { size: 15, color: ai && L.ink ? `rgba(255,207,90,${0.75 + Math.sin(t * 3 + L.d) * 0.2})` : "rgba(70,55,45,.55)", weight: 600, align: "center", base: "middle" });
        });
        r.textContent = ai ? `AI marks ${shown} likely ink letters on the flattened papyrus` : "Carbon ink on carbonised papyrus: almost invisible in the raw scan";
      };
    });
  },

  // ── Erdős unit distance: count equal-distance pairs, drag points
  unitDistance(host) {
    return stage2d(host, (api) => { const { ctx, ui } = api;
      let pts = [], mode = 0, n = 25, drag = -1, best = { d: 0, pairs: [] };
      const build = () => {
        pts = []; const k = Math.ceil(Math.sqrt(n));
        for (let i = 0; i < n; i++) {
          if (mode === 0) pts.push([i % k, Math.floor(i / k)]);
          else if (mode === 1) { const row = Math.floor(i / k); pts.push([(i % k) + (row % 2) * 0.5, row * Math.sqrt(3) / 2]); }
          else pts.push([rnd(0, k), rnd(0, k)]);
        }
        count();
      };
      const count = () => {
        const m = new Map();
        for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
          const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]).toFixed(3);
          if (!m.has(d)) m.set(d, []); m.get(d).push([i, j]);
        }
        best = { d: 0, pairs: [] }; for (const [d, p] of m) if (p.length > best.pairs.length) best = { d, pairs: p };
      };
      ui.toggle(["Square grid", "Triangle grid", "Random"], i => { mode = i; build(); });
      ui.slider("Points", 9, 64, 1, 25, v => { n = v; build(); return v; });
      const r = ui.readout();
      const tf = () => { const k = Math.ceil(Math.sqrt(n)); const s = Math.min(api.w, api.h) * 0.8 / Math.max(1, k); return { s, ox: (api.w - (k - 1) * s) / 2, oy: (api.h - (k - 1) * s * 0.95) / 2 }; };
      api.onDown = m => { const { s, ox, oy } = tf(); drag = pts.findIndex(p => Math.hypot(ox + p[0] * s - m.x, oy + p[1] * s - m.y) < 14); };
      api.onMove = m => { if (drag >= 0 && api.mouse.down) { const { s, ox, oy } = tf(); pts[drag] = [(m.x - ox) / s, (m.y - oy) / s]; count(); } };
      api.onUp = () => (drag = -1);
      return () => {
        const { w, h } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h); const { s, ox, oy } = tf();
        ctx.strokeStyle = C.gold; ctx.lineWidth = 1.5; ctx.globalAlpha = 0.8;
        best.pairs.forEach(([i, j]) => { ctx.beginPath(); ctx.moveTo(ox + pts[i][0] * s, oy + pts[i][1] * s); ctx.lineTo(ox + pts[j][0] * s, oy + pts[j][1] * s); ctx.stroke(); });
        ctx.globalAlpha = 1;
        pts.forEach((p, i) => { ctx.fillStyle = i === drag ? C.coral : C.ink; ctx.beginPath(); ctx.arc(ox + p[0] * s, oy + p[1] * s, 5, 0, 7); ctx.fill(); });
        r.textContent = `${best.pairs.length} pairs share the most common distance. Drag points to try to beat the grid.`;
      };
    });
  },

  // ── Wall of Erdős problems
  erdosWall(host) {
    return stage2d(host, (api) => { const { ctx, ui } = api;
      const solved = 565, open = 652, N = solved + open;
      const order = Array.from({ length: N }, (_, i) => i).sort(() => Math.random() - 0.5);
      const state = new Uint8Array(N); let shown = 0, playing = true;
      const famous = { 728: "#728 factorial divisibility: solved Jan 2026 with GPT-5.2 Pro", 333: "#333: an AI 'solution' that Erdős had already found in 1977", 1196: "#1196 primitive sets: resolved May 2026 with Terence Tao and others" };
      ui.button("Replay", () => { shown = 0; state.fill(0); playing = true; });
      const r = ui.readout(); let hoverMsg = "";
      api.onMove = m => {
        const { cols, sz } = grid(); const c = Math.floor((m.x - 8) / sz), rr = Math.floor((m.y - 8) / sz), i = rr * cols + c + 1;
        hoverMsg = famous[i] || (i > 0 && i <= N ? `Problem #${i}` : "");
      };
      const grid = () => { const cols = Math.ceil(Math.sqrt(N * api.w / api.h)); return { cols, sz: (api.w - 16) / cols }; };
      return (t, dt) => {
        const { w, h } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h); const { cols, sz } = grid();
        if (playing) { shown = Math.min(solved, shown + dt * 260); if (shown >= solved) playing = false; }
        for (let k = 0; k < Math.floor(shown); k++) state[order[k]] = 1;
        for (let i = 0; i < N; i++) {
          const x = 8 + (i % cols) * sz, y = 8 + Math.floor(i / cols) * sz, f = famous[i + 1];
          ctx.fillStyle = f ? C.coral : state[i] ? C.gold : "rgba(243,236,224,.1)";
          ctx.fillRect(x, y, sz - 1.5, sz - 1.5);
        }
        r.textContent = hoverMsg || `${Math.floor(shown)} solved · ${N - Math.floor(shown)} open (totals mid-2026; tile order is illustrative). Hover the orange tiles.`;
      };
    });
  },

  // ── Gluons: the 'zero' amplitude turns on only in a special alignment
  gluonAlign(host) {
    return stage2d(host, (api) => { const { ctx, ui } = api;
      let a = 0; const n = 6; const base = Array.from({ length: n }, (_, i) => i / n * Math.PI * 2 + rnd(-0.3, 0.3));
      ui.slider("Line the gluons up", 0, 100, 1, 0, v => { a = v / 100; return v >= 98 ? "half-collinear!" : "generic"; });
      const r = ui.readout();
      return (t) => {
        const { w, h } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
        const cx = w * 0.38, cy = h * 0.5, L = Math.min(w, h) * 0.34;
        base.forEach((b, i) => {
          const tgt = i < n / 2 ? -0.35 + i * 0.001 : Math.PI - 0.35 + i * 0.25 - 0.75; // half of them squeeze onto one ray
          const ang = b + (tgt - b) * (i < n / 2 ? a : a * 0.3);
          const x = cx + Math.cos(ang) * L, y = cy + Math.sin(ang) * L, minus = i === 0;
          ctx.strokeStyle = minus ? C.coral : C.sky; ctx.lineWidth = 2.5; ctx.beginPath();
          for (let k = 0; k <= 40; k++) { const q = k / 40, px = cx + (x - cx) * q, py = cy + (y - cy) * q, o = Math.sin(q * 30 - t * 6) * 5; ctx.lineTo(px - Math.sin(ang) * o, py + Math.cos(ang) * o); }
          ctx.stroke();
          ctx.beginPath(); ctx.arc(x, y, 11, t * (minus ? -3 : 3), t * (minus ? -3 : 3) + 4.8); ctx.stroke();
          text(ctx, minus ? "−" : "+", x, y + 1, { align: "center", base: "middle", color: minus ? C.coral : C.sky, weight: 800, size: 14 });
        });
        ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(cx, cy, 6, 0, 7); ctx.fill();
        // amplitude meter
        const on = a >= 0.98, mx = w * 0.8, mh = h * 0.6, my = h * 0.2;
        ctx.strokeStyle = C.dim; ctx.lineWidth = 1; ctx.strokeRect(mx - 18, my, 36, mh);
        const val = on ? 0.55 + Math.sin(t * 5) * 0.05 : 0;
        ctx.fillStyle = on ? C.gold : C.dim; ctx.fillRect(mx - 18, my + mh * (1 - val), 36, mh * val || 2);
        text(ctx, "amplitude", mx, my + mh + 18, { align: "center", size: 12, color: C.dim });
        text(ctx, on ? "NOT zero" : "0", mx, my - 10, { align: "center", size: 14, weight: 700, color: on ? C.gold : C.dim });
        r.textContent = on ? "In the half-collinear alignment the textbook argument fails, and the 'impossible' collision has a real, nonzero chance." : "One gluon spins the odd way (−). For generic directions, the amplitude really is zero.";
      };
    });
  },

  // ── Fluid blowups + the pencil-on-tip intuition
  blowup(host) {
    return stage2d(host, (api) => { const { ctx, ui } = api;
      let tt = 0.2, lock = false, eps = 3, pen = 0, pv = 0;
      ui.slider("Time toward blowup", 0, 99, 1, 20, v => { tt = v / 100; return ""; });
      ui.toggle(["Normal view", "Zoom with the blowup"], i => (lock = !!i));
      ui.slider("Pencil precision", 1, 12, 1, 3, v => { eps = v; pen = 0.0; pv = 0; return `1 in 10^${v}`; });
      const r = ui.readout();
      return (t, dt) => {
        const { w, h } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
        const pw = w * 0.62, base = h * 0.82, s = 1 - tt, A = 1 / Math.pow(s, 0.7), B = Math.pow(s, 0.9);
        ctx.strokeStyle = C.faint; ctx.beginPath(); ctx.moveTo(12, base); ctx.lineTo(pw, base); ctx.stroke();
        ctx.strokeStyle = C.sky; ctx.lineWidth = 3; ctx.beginPath();
        for (let i = 0; i <= 200; i++) {
          const x = (i / 200 - 0.5) * 6; const z = lock ? x : x / B; const val = (lock ? 1 : A) / (1 + z * z);
          ctx.lineTo(12 + (i / 200) * (pw - 24), base - Math.min(val * h * 0.18, h * 0.75));
        }
        ctx.stroke();
        text(ctx, lock ? "rescaled: the exploding shape looks frozen" : `peak swirl ×${A.toFixed(1)}`, 16, 22, { color: lock ? C.gold : C.ink, size: 13, weight: 600 });
        text(ctx, "a fluid quantity near the blowup point", 16, 40, { color: C.dim, size: 12 });
        // pencil
        const px = pw + (w - pw) / 2, py = base; pv += Math.sin(pen) * dt * 9; pen += pv * dt;
        if (pen === 0 && pv === 0) pen = Math.pow(10, -eps);
        if (Math.abs(pen) > 1.5) { pen = Math.pow(10, -eps); pv = 0; }
        const L = h * 0.45; ctx.strokeStyle = C.gold; ctx.lineWidth = 6; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + Math.sin(pen) * L, py - Math.cos(pen) * L); ctx.stroke(); ctx.lineCap = "butt";
        text(ctx, "unstable = pencil on its tip", px, py + 22, { align: "center", color: C.dim, size: 12 });
        r.textContent = "More precision keeps the pencil up longer, but it always falls. Unstable blowups need near-perfect starting points, which is why AI-guided precision search was needed.";
      };
    });
  },

  // ── Matrix multiplication coins
  matrixCount(host) {
    return stage2d(host, (api) => { const { ctx, ui } = api;
      let lvl = 1;
      ui.slider("Matrix size (n × n)", 1, 6, 1, 1, v => { lvl = v; return `${4 ** v} × ${4 ** v}`; });
      const r = ui.readout();
      const rows = [["Schoolbook", 64, C.dim], ["Strassen 1969", 49, C.sky], ["AlphaEvolve 2025", 48, C.gold]];
      return (t) => {
        const { w, h } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
        const counts = rows.map(([, k]) => k ** lvl), max = counts[0];
        rows.forEach(([lab, k, col], i) => {
          const y = 30 + i * (h - 50) / 3, bh = (h - 50) / 3 - 18;
          text(ctx, lab, 12, y + 12, { color: col, weight: 700 });
          const bw = (w - 24) * counts[i] / max;
          if (lvl === 1) {
            const per = Math.min(16, (w - 24) / 32); for (let c = 0; c < k; c++) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(18 + (c % 32) * per, y + 26 + Math.floor(c / 32) * per, per * 0.38, 0, 7); ctx.fill(); }
          } else { ctx.fillStyle = col; ctx.fillRect(12, y + 20, bw, Math.max(10, bh - 24)); }
          text(ctx, `${fmt(counts[i])} multiplications`, 12 + Math.min(bw, w - 220) + 8, y + 12, { color: C.ink, size: 12 });
        });
        const save = 1 - counts[2] / counts[1];
        r.textContent = lvl === 1 ? "4×4 complex matrices: 64 → 49 → 48. Each dot is one multiplication." : `Used recursively, the one saved step compounds: ${(save * 100).toFixed(1)}% fewer than Strassen at this size.`;
      };
    });
  },

  // ── Kissing spheres in 3D
  kissing3d(host) {
    return stage3d(host, ({ THREE, scene, ui }) => {
      const g = new THREE.SphereGeometry(1, 32, 24);
      scene.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: C.gold, roughness: 0.3 })));
      const phi = (1 + Math.sqrt(5)) / 2, verts = [];
      for (const a of [-1, 1]) for (const b of [-phi, phi]) verts.push([0, a, b], [a, b, 0], [b, 0, a]);
      const balls = verts.map(v => { const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: C.sky, roughness: 0.35, transparent: true, opacity: 0.6 })); const d = new THREE.Vector3(...v).normalize(); m.userData.d = d; m.position.copy(d).multiplyScalar(2); scene.add(m); return m; });
      let wob = 0; ui.toggle(["Perfect icosahedron", "Let them roll"], i => (wob = i));
      const r = ui.readout();
      r.innerHTML = `Touching balls around one: 2D: <b>6</b> · 3D: <b>12</b> · 8D: <b>240</b> · 11D: <b>593</b> (AlphaEvolve) · 24D: <b>196,560</b>`;
      return (t) => {
        balls.forEach((b, i) => {
          const d = b.userData.d.clone(); if (wob) { d.x += Math.sin(t + i) * 0.15; d.y += Math.cos(t * 0.8 + i * 2) * 0.15; d.normalize(); }
          b.position.copy(d).multiplyScalar(2);
        });
      };
    }, { cam: [0, 2, 11] });
  },

  // ── Dusty plasma: non-reciprocal pair
  plasmaPair(host) {
    return stage2d(host, (api) => { const { ctx, ui } = api;
      let nr = 1, p = [{ x: 0, y: -30, vx: 0, vy: 0 }, { x: 0, y: 30, vx: 0, vy: 0 }], cam = 0, trail = [];
      ui.toggle(["Equal & opposite (old idea)", "Non-reciprocal (what AI found)"], i => { nr = i; p = [{ x: 0, y: -30, vx: 0, vy: 0 }, { x: 0, y: 30, vx: 0, vy: 0 }]; cam = 0; trail = []; }, 1);
      const r = ui.readout();
      return (t, dt) => {
        const { w, h } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
        for (let k = 0; k < 4; k++) {
          const [L, T] = p, dx = L.x - T.x, dy = L.y - T.y, d = Math.max(20, Math.hypot(dx, dy)), ux = dx / d, uy = dy / d;
          const f = 1600 / d;
          // trailer pulled toward leader
          T.vx += ux * f * dt / 4; T.vy += uy * f * dt / 4;
          // leader: pushed away (non-reciprocal) or pulled back (reciprocal)
          const s = nr ? 1 : -1; L.vx += s * ux * f * 0.8 * dt / 4; L.vy += s * uy * f * 0.8 * dt / 4;
          for (const q of p) { q.vx += -q.x * 0.6 * dt / 4; q.vx *= 0.995; q.vy *= 0.995; const spring = (q === L ? -30 : 30) - (q.y - (p[0].y + p[1].y) / 2); q.vy += spring * 0.8 * dt / 4; q.x += q.vx * dt / 4; q.y += q.vy * dt / 4; }
        }
        const my = (p[0].y + p[1].y) / 2; cam += (my - cam) * 0.1;
        trail.push(my); if (trail.length > 200) trail.shift();
        // background flow lines (ion wind)
        ctx.strokeStyle = C.faint; for (let i = 0; i < 12; i++) { const x = (i + 0.5) * w / 12, y0 = ((t * 60 + i * 37) % (h + 40)) - 20; arrow(ctx, x, y0 - 20, x, y0, C.faint, 1); }
        const cx = w / 2, cy = h / 2;
        p.forEach((q, i) => { ctx.fillStyle = i ? C.sky : C.gold; ctx.beginPath(); ctx.arc(cx + q.x, cy + q.y - cam, 12, 0, 7); ctx.fill(); });
        const [L, T] = p;
        arrow(ctx, cx + T.x + 18, cy + T.y - cam, cx + T.x + 18, cy + T.y - cam - 36, C.leaf, 2.5);
        arrow(ctx, cx + L.x + 18, cy + L.y - cam, cx + L.x + 18, cy + L.y - cam + (nr ? -36 : 36), nr ? C.coral : C.leaf, 2.5);
        text(ctx, "leader", cx + L.x - 20, cy + L.y - cam + 4, { align: "right", color: C.gold, size: 12 });
        text(ctx, "trailer", cx + T.x - 20, cy + T.y - cam + 4, { align: "right", color: C.sky, size: 12 });
        text(ctx, `pair drift speed: ${Math.abs(((p[0].vy + p[1].vy) / 2)).toFixed(1)}`, 12, 22, { color: C.ink, size: 13, weight: 600 });
        r.textContent = nr ? "The leader attracts the trailer, the trailer repels the leader. The forces don't cancel, so the pair sets off on its own." : "With equal and opposite forces, the pair just sits there.";
      };
    });
  },

  // ── Frustrated Potts chain
  pottsChain(host) {
    return stage2d(host, (api) => { const { ctx, ui } = api;
      const N = 22; let q = 3, s = Array.from({ length: N }, () => (Math.random() * 3) | 0), T = 0.6, run = true;
      const pal = [C.gold, C.sky, C.coral, C.leaf, C.lilac, C.pink];
      ui.slider("Colours (q)", 3, 6, 1, 3, v => { q = v; s = s.map(x => x % q); return v; });
      ui.slider("Temperature", 0, 100, 1, 30, v => { T = 0.05 + v / 50; return v < 15 ? "cold" : v > 70 ? "hot" : "warm"; });
      ui.button("Pause / shake", () => (run = !run));
      const r = ui.readout();
      const E = (a) => { let e = 0; for (let i = 0; i < N; i++) { if (i + 1 < N) e += a[i] === a[i + 1] ? -1 : 0; if (i + 2 < N) e += a[i] === a[i + 2] ? 1 : 0; } return e; };
      return () => {
        if (run) for (let k = 0; k < 40; k++) {
          const i = (Math.random() * N) | 0, old = s[i], e0 = E(s); s[i] = (Math.random() * q) | 0; const de = E(s) - e0;
          if (de > 0 && Math.random() > Math.exp(-de / T)) s[i] = old;
        }
        const { w, h } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
        const step = (w - 40) / (N - 1), y = h * 0.5; let bad = 0;
        for (let i = 0; i < N; i++) {
          const x = 20 + i * step;
          if (i + 1 < N) { const ok = s[i] === s[i + 1]; if (!ok) bad++; ctx.strokeStyle = ok ? C.leaf : C.coral; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + step, y); ctx.stroke(); }
          if (i + 2 < N) { const ok = s[i] !== s[i + 2]; if (!ok) bad++; ctx.strokeStyle = ok ? "rgba(139,224,139,.4)" : "rgba(255,122,87,.8)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y - 12); ctx.quadraticCurveTo(x + step, y - 50 - (i % 2) * 14, x + 2 * step, y - 12); ctx.stroke(); }
        }
        for (let i = 0; i < N; i++) { ctx.fillStyle = pal[s[i]]; ctx.beginPath(); ctx.arc(20 + i * step, y, Math.min(12, step * 0.35), 0, 7); ctx.fill(); }
        text(ctx, "neighbours want the SAME colour (straight links) · next-neighbours want DIFFERENT colours (arcs)", w / 2, h * 0.82, { align: "center", color: C.dim, size: 12 });
        r.textContent = `Unhappy links: ${bad}. Even when cold, they can never all be happy. That's frustration.`;
      };
    });
  },

  // ── GNoME crystals
  crystal3d(host) {
    return stage3d(host, ({ THREE, scene, ui }) => {
      const group = new THREE.Group(); scene.add(group); const g = new THREE.SphereGeometry(1, 20, 14);
      const pals = [[C.gold, C.sky, C.coral], [C.leaf, C.lilac, C.ink], [C.pink, C.sky, C.gold], [C.coral, C.leaf, C.sky]];
      const types = ["perovskite (ABX₃)", "rock salt", "body-centred cubic", "layered"];
      let k = 0; const r = ui.readout();
      function build() {
        group.clear(); const pal = pals[k % 4], type = k % 4;
        for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
          const add = (px, py, pz, c, s) => { const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: c, roughness: 0.35 })); m.position.set(px * 2, py * 2, pz * 2); m.scale.setScalar(s); group.add(m); };
          if (type === 0) { add(x, y, z, pal[0], 0.35); if (x < 1 && y < 1 && z < 1) { add(x + .5, y + .5, z + .5, pal[1], 0.45); add(x + .5, y + .5, z, pal[2], 0.22); add(x + .5, y, z + .5, pal[2], 0.22); add(x, y + .5, z + .5, pal[2], 0.22); } }
          if (type === 1) { add(x, y, z, (x + y + z) & 1 ? pal[0] : pal[1], (x + y + z) & 1 ? 0.42 : 0.3); }
          if (type === 2) { add(x, y, z, pal[0], 0.35); if (x < 1 && y < 1 && z < 1) add(x + .5, y + .5, z + .5, pal[1], 0.35); }
          if (type === 3) { add(x, y * 1.5, z, y === 0 ? pal[2] : pal[0], y === 0 ? 0.25 : 0.4); }
        }
        r.innerHTML = `Structure type: <b>${types[type]}</b>. Before GNoME: ~48,000 known stable crystals. GNoME: 2.2 million predicted, ~380,000 likely stable.`;
      }
      ui.button("Show another candidate", () => { k++; build(); }); build();
      return (t) => { group.rotation.y = t * 0.2; };
    }, { cam: [6, 4, 9] });
  },

  // ── Waves spreading and smoothing (claims card)
  smoothingWaves(host) {
    return stage2d(host, (api) => { const { ctx, ui } = api;
      let drops = [{ x: 0.5, y: 0.5, t0: 0 }], now = 0;
      api.onDown = m => drops.push({ x: m.x / api.w, y: m.y / api.h, t0: now });
      const r = ui.readout(); r.textContent = "Tap to drop a sharp spike. Waves spread it out and smooth it. The claimed proof is about how much smoothing is guaranteed, in every dimension.";
      return (t) => {
        now = t; const { w, h } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
        drops = drops.filter(d => t - d.t0 < 6).slice(-6);
        drops.forEach(d => {
          const age = t - d.t0;
          for (let k = 0; k < 6; k++) { const rr = age * 80 - k * 16; if (rr <= 0) continue; const a = Math.max(0, 1 - age / 6) * (1 - k / 6) * 3 / Math.sqrt(1 + rr / 30); ctx.strokeStyle = `rgba(111,211,255,${Math.min(1, a)})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(d.x * w, d.y * h, rr, 0, 7); ctx.stroke(); }
          const peak = 1 / (1 + age * 2); ctx.fillStyle = `rgba(255,207,90,${peak})`; ctx.beginPath(); ctx.arc(d.x * w, d.y * h, 4 + peak * 8, 0, 7); ctx.fill();
        });
        text(ctx, "Claim: proved in every dimension · Status: under expert review", 12, h - 14, { color: C.coral, size: 12, weight: 600 });
      };
    });
  },
};
