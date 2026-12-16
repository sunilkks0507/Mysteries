// Topic 10: Special & general relativity.
// Model: light clock (explorer/builder), Minkowski diagram (scholar), curved spacetime sheet in 3D (frontier).
import { stage2d, stage3d, C, clamp, text, arrow } from "../kit.js";

const GM = 3.986004e14, RE = 6.371e6, CL = 299792458;
const gam = b => 1 / Math.sqrt(1 - b * b);
const tri = p => { p = p - Math.floor(p); return p < 0.5 ? p * 2 : 2 - p * 2; };

// ---------- Level 0/1: light clock ----------
function lightClock(host, level) {
  return stage2d(host, api => {
    const { ctx, ui } = api;
    let beta = 0.6, T = 0, mode = 0, alt = 20200;
    const sl = ui.slider(level === 0 ? "Train speed (% of light)" : "Speed v/c", 0, level === 0 ? 95 : 99, 1, 60, v => { beta = v / 100; return level === 0 ? v + "%" : "β = " + (v / 100).toFixed(2); });
    if (level === 1) {
      ui.toggle(["Light clock", "GPS clocks"], i => { mode = i; });
      ui.slider("Orbit height (km)", 300, 36000, 100, 20200, v => { alt = v; return v.toLocaleString("en-US") + " km"; });
    }
    ui.button("Restart", () => { T = 0; trail.length = 0; });
    const read = ui.readout();
    const trail = [];
    const T0 = 1.6;
    let lastX = 0;
    function clockBox(x, y, w, h, label, col) {
      ctx.strokeStyle = col; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y); ctx.moveTo(x - w / 2, y + h); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
    }
    return (t, dt) => {
      T += dt;
      const { w, h } = api;
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
      const g = gam(beta);
      if (mode === 1) { gps(); return; }
      const ch = Math.min(150, h * 0.42), top = h * 0.2 + 10, pw = w / 2;
      const cPx = 2 * ch / T0; // photon speed in px per second
      // left: your clock at rest
      const lx = pw * 0.5;
      text(ctx, "Your clock (platform)", lx, 24, { size: 13, align: "center", color: C.sky, weight: 700 });
      clockBox(lx, top, 70, ch, "", C.sky);
      const py = top + ch * tri(T / T0);
      ctx.fillStyle = C.gold; ctx.shadowColor = C.gold; ctx.shadowBlur = 14; ctx.beginPath(); ctx.arc(lx, py, 6, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
      ctx.strokeStyle = "rgba(255,207,90,.35)"; ctx.setLineDash([4, 5]); ctx.beginPath(); ctx.moveTo(lx, top); ctx.lineTo(lx, top + ch); ctx.stroke(); ctx.setLineDash([]);
      const n0 = Math.floor(T / T0), n1 = Math.floor(T / (g * T0));
      text(ctx, "ticks: " + n0, lx, top + ch + 32, { size: 18, align: "center", color: C.sky, weight: 700 });
      // right: train clock seen from the platform
      const rx0 = pw + 50, rx1 = w - 50;
      text(ctx, "Train clock (seen from platform)", pw + pw / 2, 24, { size: 13, align: "center", color: C.coral, weight: 700 });
      const vPx = beta * cPx;
      const span = rx1 - rx0; let x = rx0 + ((vPx * T) % span);
      if (x < lastX - 5) trail.length = 0; lastX = x;
      clockBox(x, top, 70, ch, "", C.coral);
      ctx.fillStyle = "rgba(255,122,87,.15)"; ctx.fillRect(x - 38, top - 4, 76, ch + 8);
      const yy = top + ch * tri(T / (g * T0));
      trail.push([x, yy, T]); while (trail.length && T - trail[0][2] > 1.1) trail.shift();
      ctx.strokeStyle = "rgba(255,207,90,.7)"; ctx.lineWidth = 2; ctx.beginPath(); trail.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
      ctx.fillStyle = C.gold; ctx.shadowColor = C.gold; ctx.shadowBlur = 14; ctx.beginPath(); ctx.arc(x, yy, 6, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
      text(ctx, "ticks: " + n1, pw + pw / 2, top + ch + 32, { size: 18, align: "center", color: C.coral, weight: 700 });
      arrow(ctx, pw + 30, top + ch + 54, pw + 30 + 46 * Math.max(0.15, beta), top + ch + 54, C.coral, 2);
      text(ctx, "moving", pw + 36 + 46 * Math.max(0.15, beta), top + ch + 58, { size: 11, color: C.dim });
      ctx.strokeStyle = C.faint; ctx.beginPath(); ctx.moveTo(pw, 40); ctx.lineTo(pw, h - 20); ctx.stroke();
      if (level === 0) {
        read.textContent = beta < 0.02 || n0 < 3 ? "Slide the speed up, then count the ticks for a few seconds." : `Light has a longer, zig-zag road in the train clock, so it ticks slower: ${(n1 / Math.max(1, n0) * 10).toFixed(1)} train ticks for every 10 of yours.`;
      } else {
        read.innerHTML = `γ = 1/√(1−β²) = <b>${g.toFixed(3)}</b> · each train tick lasts ${(g * T0).toFixed(2)} s on your clock (rest tick ${T0.toFixed(1)} s) · 5 s on the train = ${(5 * g).toFixed(2)} s for you`;
      }
    };
    function gps() {
      const { w, h } = api;
      const r = RE + alt * 1000, v2 = GM / r;
      const sr = -v2 / (2 * CL * CL) * 86400e6, gr = GM / (CL * CL) * (1 / RE - 1 / r) * 86400e6, net = sr + gr;
      const bars = [["Speed (SR)", sr, C.coral], ["Gravity (GR)", gr, C.sky], ["Net", net, C.gold]];
      const x0 = 70, bw = Math.min(90, (w - 120) / 3 - 14), zero = h * 0.62, scale = (h * 0.4) / 60;
      text(ctx, "Satellite clock vs ground clock, per day (μs)", w / 2, 24, { size: 13, align: "center", weight: 700 });
      ctx.strokeStyle = C.dim; ctx.beginPath(); ctx.moveTo(x0 - 30, zero); ctx.lineTo(w - 20, zero); ctx.stroke();
      bars.forEach(([lab, val, col], i) => {
        const bx = x0 + i * (bw + 22), hh = val * scale;
        ctx.fillStyle = col; ctx.globalAlpha = 0.85; ctx.fillRect(bx, hh >= 0 ? zero - hh : zero, bw, Math.abs(hh)); ctx.globalAlpha = 1;
        text(ctx, (val >= 0 ? "+" : "") + val.toFixed(1), bx + bw / 2, hh >= 0 ? zero - hh - 8 : zero - hh + 18, { size: 14, align: "center", weight: 700 });
        text(ctx, lab, bx + bw / 2, zero + (val >= 0 ? 20 : -hh + 36 > 0 ? 20 : 20), { size: 12, align: "center", color: C.dim });
      });
      read.innerHTML = `Orbit speed ${(Math.sqrt(v2) / 1000).toFixed(2)} km/s. Without the fix GPS would drift <b>${(Math.abs(net) * 1e-6 * CL / 1000).toFixed(1)} km per day</b>. (Real GPS, 20,200 km: about +38 μs/day. Net zero near 3,200 km.)`;
    }
  });
}

// ---------- Level 2: Minkowski diagram ----------
function minkowski(host) {
  return stage2d(host, api => {
    const { ctx, ui } = api;
    let beta = 0.5, P = { x: 2.2, t: 3.2 }, drag = false;
    ui.slider("Boost β = v/c", -0.95, 0.95, 0.01, 0.5, v => { beta = v; return v.toFixed(2); });
    const read = ui.readout();
    const R = 5;
    let S = 300, ox = 0, oy = 0;
    const toPx = (x, t) => [ox + x / R * S / 2, oy - t / R * S / 2];
    const fromPx = (px, py) => ({ x: (px - ox) / (S / 2) * R, t: (oy - py) / (S / 2) * R });
    api.onResize = () => { S = Math.min(api.w, api.h) - 20; ox = api.w / 2; oy = api.h / 2; };
    api.onDown = m => { drag = true; set(m); };
    api.onMove = m => { if (m.down) set(m); };
    api.onUp = () => { drag = false; };
    function set(m) { const q = fromPx(m.x, m.y); P = { x: clamp(q.x, -R * 0.98, R * 0.98), t: clamp(q.t, -R * 0.98, R * 0.98) }; }
    const line = (x1, t1, x2, t2) => { const a = toPx(x1, t1), b = toPx(x2, t2); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); };
    return () => {
      const { w, h } = api;
      S = Math.min(w, h) - 20; ox = w / 2; oy = h / 2;
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
      const g = gam(beta);
      const [bx, by] = toPx(-R, R), side = S;
      // light cone shading
      ctx.fillStyle = "rgba(255,207,90,.07)";
      ctx.beginPath(); const o = toPx(0, 0); ctx.moveTo(o[0], o[1]); line(0, 0, R, R); ctx.lineTo(...toPx(-R, R)); ctx.fill();
      ctx.beginPath(); ctx.moveTo(o[0], o[1]); ctx.lineTo(...toPx(R, -R)); ctx.lineTo(...toPx(-R, -R)); ctx.fill();
      // frame
      ctx.strokeStyle = C.faint; ctx.lineWidth = 1; ctx.strokeRect(bx, by, side, side);
      ctx.beginPath(); for (let i = -R; i <= R; i++) { line(i, -R, i, R); line(-R, i, R, i); } ctx.stroke();
      // axes
      ctx.strokeStyle = C.dim; ctx.lineWidth = 1.5; ctx.beginPath(); line(-R, 0, R, 0); line(0, -R, 0, R); ctx.stroke();
      // light cone
      ctx.strokeStyle = C.gold; ctx.lineWidth = 2; ctx.beginPath(); line(-R, -R, R, R); line(-R, R, R, -R); ctx.stroke();
      // hyperbolae (unit intervals)
      ctx.strokeStyle = "rgba(127,240,208,.35)"; ctx.lineWidth = 1.2;
      for (const k of [1, 2, 3, 4]) {
        for (const sgn of [1, -1]) {
          ctx.beginPath(); for (let u = -2.4; u <= 2.4; u += 0.05) { const a = k * Math.sinh(u), c = sgn * k * Math.cosh(u); const [px, py] = toPx(a, c); (u === -2.4 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)); } ctx.stroke();
          ctx.beginPath(); for (let u = -2.4; u <= 2.4; u += 0.05) { const a = sgn * k * Math.cosh(u), c = k * Math.sinh(u); const [px, py] = toPx(a, c); (u === -2.4 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)); } ctx.stroke();
        }
      }
      // primed axes
      const L = R / Math.max(1, Math.abs(beta)) * 0.98;
      const e = R / (1 + Math.abs(beta)) * 1.35;
      ctx.strokeStyle = C.coral; ctx.lineWidth = 2.5; ctx.beginPath(); line(-beta * e, -e, beta * e, e); line(-e, -beta * e, e, beta * e); ctx.stroke();
      const lab = toPx(beta * e, e); text(ctx, "ct′", lab[0] + 6, lab[1] + 14, { size: 14, color: C.coral, weight: 700 });
      const lab2 = toPx(e, beta * e); text(ctx, "x′", lab2[0] - 22, lab2[1] - 6, { size: 14, color: C.coral, weight: 700 });
      const t0 = toPx(0, R); text(ctx, "ct", t0[0] + 8, t0[1] + 14, { size: 13, color: C.dim });
      const x0 = toPx(R, 0); text(ctx, "x", x0[0] - 14, x0[1] - 6, { size: 13, color: C.dim });
      // tick marks on primed axes at 1,2,3,4 (interval calibrated by hyperbolae)
      ctx.fillStyle = C.coral;
      for (const k of [1, 2, 3, 4]) {
        for (const p of [toPx(k * g * beta, k * g), toPx(k * g, k * g * beta)]) { ctx.beginPath(); ctx.arc(p[0], p[1], 3, 0, 7); ctx.fill(); }
      }
      // simultaneity line through P (parallel to x')
      ctx.strokeStyle = "rgba(255,158,199,.8)"; ctx.setLineDash([6, 5]); ctx.lineWidth = 1.6; ctx.beginPath();
      line(P.x - 2 * R, P.t - 2 * R * beta, P.x + 2 * R, P.t + 2 * R * beta); ctx.stroke(); ctx.setLineDash([]);
      // event
      const pp = toPx(P.x, P.t);
      ctx.fillStyle = C.pink; ctx.shadowColor = C.pink; ctx.shadowBlur = 14; ctx.beginPath(); ctx.arc(pp[0], pp[1], 8, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
      text(ctx, "P (drag me)", pp[0] + 12, pp[1] - 10, { size: 12, color: C.pink, weight: 700 });
      const xp = g * (P.x - beta * P.t), tp = g * (P.t - beta * P.x), s2 = P.t * P.t - P.x * P.x;
      const kind = Math.abs(s2) < 0.05 ? "light-like (on the light cone)" : s2 > 0 ? "time-like: P can be caused by O" : "space-like: no signal links O and P";
      read.innerHTML = `Rest frame: (x, ct) = (${P.x.toFixed(2)}, ${P.t.toFixed(2)}) · Moving frame: (x′, ct′) = (<b>${xp.toFixed(2)}, ${tp.toFixed(2)}</b>) · s² = c²t²−x² = <b>${s2.toFixed(2)}</b> (same in both) · ${kind}${s2 > 0.05 && P.t > 0 ? ` · proper time to P: ${Math.sqrt(s2).toFixed(2)}` : ""}`;
    };
  });
}

// ---------- Level 3: curved spacetime sheet, light bending, gravitational waves ----------
function curved(host) {
  return stage3d(host, api => {
    const { THREE, scene, ui, controls } = api;
    let mu = 0.6, mode = 0, tw = 0, phase = 0;
    const N = 45, STEP = 0.5, HALF = (N - 1) * STEP / 2;
    const well = (x, z, m) => -3.2 * m / Math.sqrt(x * x + z * z + 0.8);
    const lines = [];
    const mkLine = (n, col, op) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: op })); scene.add(l); return l; };
    const M = 91;
    for (let i = 0; i < N; i++) { lines.push({ l: mkLine(M, "#9b8cff", 0.55), dir: 0, c: -HALF + i * STEP }); lines.push({ l: mkLine(M, "#9b8cff", 0.55), dir: 1, c: -HALF + i * STEP }); }
    const mass1 = new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 16), new THREE.MeshStandardMaterial({ color: "#ffcf5a", emissive: "#ff9a2a", emissiveIntensity: 0.9 }));
    const mass2 = new THREE.Mesh(new THREE.SphereGeometry(0.4, 24, 16), new THREE.MeshStandardMaterial({ color: "#ff9ec7", emissive: "#ff5d9c", emissiveIntensity: 0.9 }));
    scene.add(mass1, mass2);
    // rays
    const bs = [-4.6, -3.3, -2.2, -1.3, 1.3, 2.2, 3.3, 4.6];
    const rays = bs.map(b => ({ b, l: mkLine(900, "#fff08a", 0.95), n: 0, pts: [] }));
    const photons = bs.map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 8), new THREE.MeshBasicMaterial({ color: "#ffffff" })); scene.add(m); return m; });
    function traceRays() {
      const mp = 0.28 * mu;
      for (const r of rays) {
        let x = -HALF, z = r.b, dx = 1, dz = 0; const pts = [];
        for (let s = 0; s < 900 && x < HALF && Math.abs(z) < HALF; s++) {
          pts.push([x, well(x, z, mu) + 0.12, z]);
          const rr2 = x * x + z * z + 0.3, rr = Math.sqrt(rr2), rx = x / rr, rz = z / rr, dot = rx * dx + rz * dz;
          const a = 2 * mp / rr2;
          dx += -a * (rx - dot * dx) * 0.1 * 1; dz += -a * (rz - dot * dz) * 0.1;
          const nn = Math.hypot(dx, dz); dx /= nn; dz /= nn;
          x += dx * 0.1; z += dz * 0.1;
        }
        r.pts = pts; r.n = pts.length;
        const pos = r.l.geometry.attributes.position; pts.forEach((p, i) => pos.setXYZ(i, ...p)); r.l.geometry.setDrawRange(0, pts.length); pos.needsUpdate = true;
      }
    }
    const sl = ui.slider("Mass (curvature)", 0.1, 1.5, 0.05, 0.6, v => { mu = v; traceRays(); return v.toFixed(2) + " M"; });
    ui.toggle(["Light bends", "Gravitational waves"], i => { mode = i; tw = 0; });
    const read = ui.readout();
    traceRays();
    controls.autoRotateSpeed = 0.6;
    let ro = 3.4, wphase = 0;
    return (t, dt) => {
      // orbit evolution
      let amp = 0, w0 = 0;
      const R0 = 3.4, TC = 26;
      if (mode === 1) {
        tw += dt; if (tw > TC) tw = 0; ro = R0 * Math.pow(1 - tw / TC, 0.25); ro = Math.max(ro, 0.7);
        w0 = 1.3 * Math.pow(R0 / ro, 1.5); wphase += w0 * dt; amp = 0.5 * Math.pow(R0 / ro, 1.2) * 0.45;
      }
      const m1 = mode === 1 ? { x: ro / 2 * Math.cos(wphase), z: ro / 2 * Math.sin(wphase), m: 0.55 } : { x: 0, z: 0, m: mu };
      const m2 = mode === 1 ? { x: -m1.x, z: -m1.z, m: 0.55 } : null;
      const yAt = (x, z) => {
        let y = well(x - m1.x, z - m1.z, m1.m); if (m2) y += well(x - m2.x, z - m2.z, m2.m);
        if (mode === 1) { const r = Math.hypot(x, z), fade = clamp(1 - Math.max(0, r - 8) / 3, 0, 1); y += amp * fade * Math.sin(2 * wphase - 1.0 * (w0 + 0.6) * r * 0.9 + 0.0) / Math.sqrt(r + 2) * clamp((r - 1.2) / 1.5, 0, 1) * 1.8; }
        return y;
      };
      for (const L of lines) {
        const pos = L.l.geometry.attributes.position;
        for (let j = 0; j < M; j++) {
          const u = -HALF + j * (2 * HALF / (M - 1)); const x = L.dir === 0 ? u : L.c, z = L.dir === 0 ? L.c : u;
          pos.setXYZ(j, x, yAt(x, z), z);
        }
        pos.needsUpdate = true;
      }
      mass1.position.set(m1.x, yAt(m1.x, m1.z) + 0.45, m1.z);
      mass2.visible = !!m2; if (m2) mass2.position.set(m2.x, yAt(m2.x, m2.z) + 0.4, m2.z);
      mass1.scale.setScalar(mode === 0 ? 0.6 + mu * 0.8 : 1);
      rays.forEach((r, i) => {
        r.l.visible = photons[i].visible = mode === 0;
        if (mode === 0 && r.n) { const k = Math.floor(((t * 14 + i * 40) % r.n)); const p = r.pts[Math.min(k, r.n - 1)]; photons[i].position.set(...p); }
      });
      if (mode === 0) {
        const mp = 0.28 * mu, b = 2.2, defl = 4 * mp / b;
        read.innerHTML = `Rays that pass close to the mass bend more. Weak-field rule: deflection = 4GM/(bc²). Here b = 2.2 gives <b>${(defl * 57.296).toFixed(0)}°</b>. For the real Sun at its edge it is only 1.75 arc-seconds.`;
      } else read.innerHTML = `Two masses spiral in. Ripples in the sheet are gravitational waves. Gravitational-wave frequency = 2 × orbit frequency: now <b>${(2 * w0 / 6.283).toFixed(2)}</b> (relative units), rising into a chirp, then a merger.`;
    };
  }, { cam: [0, 9, 15] });
}

export default {
  id: "relativity", n: 10, color: "#b48cff",
  title: "Special & general relativity",
  short: "Relativity",
  hook: "Why does a clock on a speeding train tick slower, and why must your phone's GPS know it?",
  edge: ["quantum-gravity"],
  levels: {
    explorer: {
      big: "Nothing can go faster than light, and because of that, time and space bend a little when you move fast or sit near something heavy.",
      analogy: "Picture a bouncing ball inside a train. For you on board, it goes straight up and down. For a friend on the platform, the ball also drifts forward, so its path is longer. Now swap the ball for light, which always travels at the same speed for everyone. A longer path at the same speed takes more time.",
      story: [
        "A hundred years ago, Albert Einstein asked a strange question: what if the speed of light is the same for everybody, no matter how fast they move? It sounds simple, but it changes everything.",
        "Build a clock from two mirrors with a flash of light bouncing between them. Each bounce is one tick. If this clock rides on a fast train, a person on the platform sees the light zig-zag, because the train moves while the light travels. The zig-zag path is longer. Light cannot speed up to make up for it, so each tick takes longer. The train clock runs slow. This is called time dilation.",
        "You can try it in the model. At everyday speeds the effect is far too small to notice. Near the speed of light it becomes huge.",
        "Here is the wow fact: the satellites that run the GPS in your phone move fast and sit high above Earth, so their clocks drift away from ours. Engineers correct for this every day. Without the fix, your map would be wrong by about ten kilometres after just one day.",
        "Einstein later saw that heavy things such as planets and stars also slow clocks and bend the path of light. He pictured space as a stretchy sheet, and heavy objects as bowling balls pressing dents into it.",
      ],
      key: { label: "Moving clocks run slow", formula: "faster speed → slower clock", note: "The faster the train goes, the fewer ticks its clock makes compared with yours." },
      tryIt: "Drag the speed slider up and watch the train clock's light zig-zag. Count the ticks on both clocks. At what speed does the train clock tick only half as often as yours?",
      quiz: [
        { q: "Why does the light clock on the fast train tick slowly, as seen from the platform?", options: ["The mirrors get heavier", "The light has a longer path but cannot go faster", "Light slows down on trains", "The platform clock is broken"], answer: 1, why: "Light always travels at the same speed, so a longer zig-zag path simply takes more time per tick." },
        { q: "At bicycle or car speeds, how big is time dilation?", options: ["Huge", "Exactly zero", "Real but far too tiny to notice", "It only happens in space"], answer: 2, why: "The effect depends on how close you are to the speed of light, so everyday speeds give a tiny change." },
        { q: "Why do GPS satellites need relativity corrections?", options: ["They are very cold", "Their clocks run at a different rate from clocks on the ground", "They carry heavy batteries", "Radio waves are slow"], answer: 1, why: "Speed and height both change how fast their clocks tick compared with ours." },
      ],
    },
    builder: {
      big: "Moving clocks run slow by a factor gamma, gravity also slows clocks, and GPS only works because engineers add both effects together.",
      analogy: "Think of a spaceship's speed as being shared between moving through space and moving through time. The more speed you spend on space, the less is left over for time, so your clock ticks more slowly as seen by everyone else.",
      story: [
        "In 1905 Einstein built special relativity on two rules: the laws of physics are the same for everyone moving at steady speed, and the speed of light, c = 300,000 km/s, is the same for all of them.",
        "Use the light clock. Mirrors sit a distance d apart, so a rest tick takes t₀ = 2d/c. Seen from the platform, the train moves at speed v, and the light travels along a slanted path. Pythagoras gives (ct)² = (vt)² + (ct₀)². Solving, t = γ·t₀, where γ = 1 / √(1 − v²/c²).",
        "Worked example: at v = 0.8c, γ = 1/√(1 − 0.64) = 1/0.6 = 1.67. A 5 second trip on the train clock lasts 5 × 1.67 = 8.3 seconds on the platform. At 0.99c, γ is 7.1.",
        "GPS satellites orbit at 20,200 km height with a speed of 3.9 km/s. Their speed makes their clocks lose about 7 microseconds (μs) a day. But general relativity says clocks run faster higher up where gravity is weaker, adding about 46 μs a day. The net is about +38 μs a day. Radio signals travel 300 m in 1 μs, so 38 μs is 11 km of error per day. Switch the model to GPS clocks and move the height slider to see both effects.",
        "Special relativity covers steady motion. General relativity, finished in 1915, adds gravity: mass tells space-time how to curve, and curved space-time tells mass how to move.",
      ],
      key: { label: "Time dilation", formula: "t = γ · t₀,   γ = 1 / √(1 − v²/c²)", note: "t₀ is the time on the moving clock, t is the time on yours, v is the speed and c the speed of light. γ is always 1 or more." },
      tryIt: "Set β = 0.8 and check that γ = 1.67 and the train clock ticks 1.67 times slower. Then switch to GPS clocks and find the height where the two effects cancel (about 3,200 km).",
      quiz: [
        { q: "A spaceship flies at 0.6c, so γ = 1.25. A trip takes 8 s on its own clock. How long does it take on Earth's clock?", options: ["6.4 s", "8 s", "10 s", "12.5 s"], answer: 2, why: "t = γ × t₀ = 1.25 × 8 = 10 s." },
        { q: "What does the factor γ do as v gets closer to c?", options: ["Goes to 0", "Stays at 1", "Grows without limit", "Becomes negative"], answer: 2, why: "As v → c, the square root in the bottom of γ goes to 0, so γ grows without limit." },
        { q: "For a GPS satellite, which statement is correct?", options: ["Only speed matters", "Only gravity matters", "Speed slows its clock, gravity speeds it up, gravity wins", "The two effects cancel exactly"], answer: 2, why: "About −7 μs/day from speed and +46 μs/day from weaker gravity, giving a net +38 μs/day." },
        { q: "About how far would GPS drift in a day without the correction?", options: ["1 metre", "11 kilometres", "11,000 kilometres", "Not at all"], answer: 1, why: "38 μs × 300,000 km/s ≈ 11 km." },
      ],
    },
    scholar: {
      big: "Relativity says events live in a four-dimensional spacetime with an invariant interval, and Lorentz boosts are rotations of that geometry in which the speed of light is the only speed everyone agrees on.",
      analogy: "Rotating a map changes the north and east coordinates of a town but not its distance from you. A Lorentz boost changes time and position coordinates of an event but not the spacetime interval.",
      story: [
        "Postulate that the speed of light c is the same in every inertial frame. Then the quantity s² = c²t² − x² (in 1+1 dimensions) is invariant, and the transformation between frames moving at relative velocity v along x is the Lorentz boost: x′ = γ(x − vt), ct′ = γ(ct − βx), with β = v/c and γ = (1 − β²)^(−1/2).",
        "In a Minkowski diagram the primed axes are tilted towards the light cone: the ct′ axis is the worldline x = vt and the x′ axis is the line ct = βx. Events on one line of simultaneity in one frame are not simultaneous in the other. Time dilation Δt = γΔτ and length contraction L = L₀/γ follow, where τ is the proper time, the time on a clock carried along the worldline, dτ² = dt² − dx²/c².",
        "Rapidity φ with β = tanh φ makes boosts add like angles, which keeps relativistic velocity addition w = (u + v)/(1 + uv/c²) tidy. Energy and momentum combine into a four-vector with E² = (pc)² + (mc²)², and the invariant interval generalises to ds² = −c²dt² + dx² + dy² + dz² (or its sign-flipped version) with metric ημν.",
        "General relativity replaces η by a dynamical metric gμν obeying Einstein's field equations Gμν + Λgμν = (8πG/c⁴)Tμν. Free particles follow geodesics, d²xμ/dτ² + Γμαβ (dxα/dτ)(dxβ/dτ) = 0. For a spherical mass the Schwarzschild solution gives gravitational time dilation dτ = dt·√(1 − 2GM/rc²) and light deflection 4GM/(bc²), which is 1.75″ for starlight grazing the Sun, as measured in 1919 and now far more precisely.",
        "Where does the simple picture break? Near singularities and at the Planck scale, where quantum effects should matter. Also, Lorentz boosts mix up time and space but are only global symmetries of flat spacetime; in curved spacetime there is no global notion of simultaneity.",
      ],
      key: { label: "Lorentz boost and invariant interval", formula: "x′ = γ(x − vt),   ct′ = γ(ct − βx),   s² = c²t² − x²", note: "x, t are coordinates in one frame, x′, t′ in a frame moving at v. The interval s² is the same in both: positive means time-like, negative space-like, zero light-like." },
      tryIt: "Drag event P and change β. Notice that (x′, ct′) change but s² does not. Drag P across the yellow light cone to see the sign of s² flip, which means cause and effect become frame-dependent only outside the cone.",
      quiz: [
        { q: "Two events have s² = c²Δt² − Δx² < 0. What is true?", options: ["One can cause the other", "They are space-like: some frame has them simultaneous", "They lie on a light ray", "Time dilation is infinite"], answer: 1, why: "Negative interval means space-like separation, so a boost exists in which Δt′ = 0, and no signal can connect them." },
        { q: "In a Minkowski diagram, the x′ axis (ct′ = 0) of a frame moving at +β is the line…", options: ["ct = βx", "ct = x/β", "x = 0", "ct = x"], answer: 0, why: "Setting ct′ = γ(ct − βx) = 0 gives ct = βx, a line tilted towards the light cone." },
        { q: "A particle's proper time between two events on its worldline is…", options: ["The coordinate time Δt", "√(Δt² − Δx²/c²), the same for all observers", "Always larger than Δt", "Zero"], answer: 1, why: "dτ is the invariant interval along the worldline divided by c, and is never longer than coordinate time." },
        { q: "Light grazing the Sun is deflected by GR by about…", options: ["0.0175″", "1.75″", "175″", "17.5°"], answer: 1, why: "4GM/(Rc²) ≈ 8.5 × 10⁻⁶ rad ≈ 1.75 arcseconds, twice the Newtonian value." },
      ],
    },
    frontier: {
      big: "General relativity has passed every test so far, from black-hole mergers heard in gravitational waves to optical clocks that notice a one-millimetre height change, so the live questions are where it must break and how it joins quantum theory.",
      analogy: "A ruler that is right on every desk you have ever tried is still not proven right inside a black hole or at the Big Bang. Physicists now push on it at both extremes, loudest and quietest, hoping to hear it crack.",
      story: [
        "Gravitational-wave astronomy is the main new laboratory. LIGO-Virgo-KAGRA's catalogue GWTC-4.0 (released in 2025) added around 128 new candidates from the first part of the fourth run, taking the running total to roughly 300 candidates. In January 2025 they heard GW250114, a signal so loud (signal-to-noise near 80) that it allowed a clean test of Hawking's area theorem, which says horizon area cannot shrink in a merger. The combined analysis (PRL, September 2025) found it holds, and found that at least two ringdown modes match the Kerr black hole prediction to within tens of percent for the overtone and a few percent for the quadrupole frequency.",
        "A far heavier event, GW231123 (reported July 2025), came from black holes of roughly 100 and 130 solar masses, inside the range where stellar models say no black holes should form, and with rapid spins. Waveform modelling there is still difficult. In 2023 pulsar-timing arrays, including NANOGrav, reported evidence at about 3 to 4 sigma for a nanohertz gravitational-wave background; its source (supermassive black-hole binaries versus new physics) is open.",
        "Tabletop and space tests keep tightening. The MICROSCOPE satellite found the weak equivalence principle holds at a few parts in 10¹⁵ (2022). Optical lattice clocks now resolve gravitational redshift across a millimetre of height, a fractional shift near 10⁻¹⁹ or better, which turns clocks into relativistic geodesy sensors. Event Horizon Telescope images of M87* and Sgr A* test the Kerr shadow at the ten percent level.",
        "Where theory strains: singularities, the information paradox, and the cosmological constant. Approaches to quantum gravity (strings, loops, asymptotic safety, causal sets, holography) predict at most tiny departures, such as Lorentz-violation, modified dispersion, or non-Kerr ringdown echoes. So far, none seen: gamma-ray burst photons from different energies arrive together, and echo searches report no confirmed signal. Anything here is preliminary until replicated.",
        "The model shows a schematic of the geometry: a sheet whose dents stand for gravitational potential, light bending along it, and the ripples from an inspiral. The embedding is illustrative; real spacetime curvature involves time too.",
      ],
      key: { label: "Einstein field equations", formula: "Gμν + Λgμν = (8πG / c⁴) Tμν", note: "Gμν is the curvature of spacetime (built from the metric gμν), Λ the cosmological constant, and Tμν the energy and momentum of matter and fields. Gravitational waves are small ripples hμν obeying □hμν = −(16πG/c⁴)Tμν in a suitable gauge." },
      tryIt: "Raise the mass and watch the light rays curve more. Then switch to gravitational waves and watch the ripple wavelength shrink and the amplitude rise as the pair spirals in, the chirp that LIGO hears for the last fraction of a second.",
      quiz: [
        { q: "What did GW250114 test in particular?", options: ["Hawking's area theorem and the Kerr nature of the remnant", "The neutron lifetime", "Dark matter decay", "The speed of sound in water"], answer: 0, why: "Its very high signal-to-noise let the team check that horizon area did not decrease and that ringdown modes fit Kerr." },
        { q: "What is a main hint that general relativity is incomplete?", options: ["Planets move wrongly", "Singularities and the need for a quantum theory of gravity", "GPS stopped working", "Light is too fast"], answer: 1, why: "GR predicts its own breakdown at singularities, and cannot be combined with quantum field theory in the usual way." },
        { q: "How do optical lattice clocks test GR?", options: ["They measure the speed of light directly", "They detect gravitational redshift across millimetre height differences", "They weigh black holes", "They count neutrinos"], answer: 1, why: "Clock rates shift with gravitational potential, and today's clocks are precise enough to see a millimetre of height." },
        { q: "In the weak-field limit the deflection of light passing mass M at impact parameter b is…", options: ["2GM/(bc²)", "4GM/(bc²)", "GM/(bc²)", "8GM/(bc²)"], answer: 1, why: "It is twice the Newtonian value because space curvature doubles the effect of the time part of the metric." },
      ],
    },
  },
  sources: [
    ["Feynman Lectures Vol. I, Ch. 15: The Special Theory of Relativity (Caltech)", "https://www.feynmanlectures.caltech.edu/I_15.html"],
    ["OpenStax University Physics Vol. 3, Ch. 5: Relativity (2016)", "https://openstax.org/books/university-physics-volume-3/pages/5-introduction"],
    ["What are Gravitational Waves? (LIGO Lab, Caltech)", "https://www.ligo.caltech.edu/page/what-are-gw"],
    ["GW250114: Black hole spectroscopy and tests of GR (LIGO-Virgo-KAGRA, arXiv 2509.08099, 2025)", "https://arxiv.org/abs/2509.08099"],
  ],
  model(host, level) {
    if (level <= 1) return lightClock(host, level);
    if (level === 2) return minkowski(host);
    return curved(host);
  },
};
