import { stage2d, C, clamp, text, arrow } from "../kit.js";

// ───────────────────────── Model: rocket cart on a track (levels 0-2), double pendulum (level 3)
function cart(host, level) {
  return stage2d(host, api => {
    const { ctx, ui } = api;
    let F = 0, m = 2, mu = 0.01, x = 0, v = 0, T = 0;
    const hist = []; // {t, x, v}
    ui.slider(level ? "Push force F" : "Push (rocket engine)", -10, 10, 0.5, 0, val => { F = val; return `${val > 0 ? "+" : ""}${val} N`; });
    if (level >= 1) ui.slider("Cart mass m", 1, 20, 1, 2, val => { m = val; return `${val} kg`; });
    ui.toggle(["Ice (almost no friction)", "Carpet (friction)"], i => { mu = i ? 0.25 : 0.01; }, 0);
    ui.button("Stop and reset", () => { x = 0; v = 0; T = 0; hist.length = 0; });
    const read = ui.readout();
    const g = 9.8;
    let fr = 0, a = 0;

    const step = dt => {
      const fmax = mu * m * g;
      if (Math.abs(v) < 1e-4) {
        if (Math.abs(F) <= fmax) { v = 0; a = 0; fr = -F; return; }
        a = (F - Math.sign(F) * fmax) / m; fr = -Math.sign(F) * fmax;
      } else { fr = -Math.sign(v) * fmax; a = (F + fr) / m; }
      const nv = v + a * dt;
      if (v * nv < 0 && Math.abs(F) <= fmax) { v = 0; a = 0; fr = -F; return; }
      v = nv; x += v * dt;
    };

    return (t, dt) => {
      const { w, h } = api;
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
      const n = 8; for (let i = 0; i < n; i++) step(dt / n);
      T += dt; hist.push({ t: T, x, v }); while (hist.length && hist[0].t < T - 12) hist.shift();

      const graphs = level >= 2;
      const trackY = graphs ? h * 0.36 : h * 0.62;
      const ppm = clamp(w / 22, 18, 40), cx = w * 0.5;
      // stars
      for (let i = 0; i < 40; i++) { const sx = (i * 137.5) % w, sy = (i * 71.3) % (trackY - 40); ctx.fillStyle = "rgba(243,236,224,.25)"; ctx.fillRect(sx, sy, 1.5, 1.5); }
      // ground
      ctx.fillStyle = mu > 0.1 ? "#3a2f2a" : "#1d3a55"; ctx.fillRect(0, trackY, w, h);
      ctx.fillStyle = mu > 0.1 ? "#5c4a3e" : "#8fd3ff"; ctx.fillRect(0, trackY, w, 3);
      const sp = 2; const x0 = x - cx / ppm, x1 = x + (w - cx) / ppm;
      for (let k = Math.ceil(x0 / sp); k * sp < x1; k++) {
        const px = cx + (k * sp - x) * ppm; ctx.fillStyle = C.dim; ctx.fillRect(px - 1, trackY + 3, 2, 7);
        if (graphs || w > 500) text(ctx, `${k * sp} m`, px, trackY + 24, { size: 11, color: C.dim, align: "center" });
      }
      // cart
      const cw = 46 + m * 2.2, ch = 26 + m * 0.6;
      const cy = trackY - ch - 8;
      const dir = Math.sign(F);
      if (dir) { // rocket flame behind cart
        const fl = (14 + Math.abs(F) * 4) * (0.8 + 0.2 * Math.sin(T * 40));
        const bx = dir > 0 ? cx - cw / 2 : cx + cw / 2;
        const grd = ctx.createLinearGradient(bx, 0, bx - dir * fl, 0); grd.addColorStop(0, "#ffcf5a"); grd.addColorStop(1, "rgba(255,93,108,0)");
        ctx.fillStyle = grd; ctx.beginPath(); ctx.moveTo(bx, cy + ch * 0.25); ctx.lineTo(bx - dir * fl, cy + ch * 0.5); ctx.lineTo(bx, cy + ch * 0.75); ctx.fill();
      }
      ctx.fillStyle = C.sky; ctx.beginPath(); ctx.roundRect(cx - cw / 2, cy, cw, ch, 6); ctx.fill();
      ctx.fillStyle = "rgba(10,16,36,.55)"; ctx.fillRect(cx - cw / 2 + 6, cy + 6, cw - 12, ch * 0.35);
      text(ctx, level ? `${m} kg` : "cart", cx, cy + ch * 0.62, { size: 12, color: "#0a1024", align: "center", weight: 700 });
      for (const o of [-1, 1]) { const wx = cx + o * (cw / 2 - 11), wy = trackY - 4 - 3; ctx.fillStyle = "#101830"; ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(wx, wy, 7, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + 6 * Math.cos(x * 1.5), wy + 6 * Math.sin(x * 1.5)); ctx.stroke(); }

      // arrows
      const k = 5;
      if (F) { const y = cy - 12; arrow(ctx, cx, y, cx + F * k * 1.6, y, C.gold, 3); text(ctx, level ? `push ${F} N` : "your push", cx + F * k * 0.8, y - 8, { size: 12, color: C.gold, align: "center" }); }
      if (Math.abs(fr) > 0.05) { const y = cy - 34; arrow(ctx, cx, y, cx + fr * k * 1.6, y, C.coral, 3); text(ctx, level ? `friction ${Math.abs(fr).toFixed(1)} N` : "friction", cx + fr * k * 0.8, y - 8, { size: 12, color: C.coral, align: "center" }); }
      if (level >= 1 && Math.abs(v) > 0.05) { const y = trackY + 46; arrow(ctx, cx, y, cx + clamp(v * 6, -w * 0.4, w * 0.4), y, C.sky, 3); text(ctx, `velocity ${v.toFixed(1)} m/s`, cx, y + 18, { size: 12, color: C.sky, align: "center" }); }

      // readout
      if (level === 0) {
        const mov = Math.abs(v) > 0.1;
        read.textContent = !F ? (mov ? (mu > 0.1 ? "No push, so friction slows the cart down." : "No push, but on ice it keeps gliding. That is Newton's first rule.") : "Nothing pushes it, so it stays still.")
          : (Math.abs(F) <= mu * m * g && !mov ? "Friction is as strong as your push, so nothing moves!" : "Pushing makes it speed up. The longer you push, the faster it goes.");
      } else {
        const Fn = F + fr;
        read.textContent = `Net force ${Fn.toFixed(1)} N, a = F/m = ${a.toFixed(2)} m/s², v = ${v.toFixed(2)} m/s, x = ${x.toFixed(1)} m`;
      }

      // graphs
      if (graphs) {
        const gy = h * 0.55, gh = h - gy - 16, gw = (w - 50) / 2;
        const draw = (gx, key, label, col) => {
          ctx.strokeStyle = C.faint; ctx.lineWidth = 1; ctx.strokeRect(gx, gy, gw, gh);
          let lo = Infinity, hi = -Infinity; for (const p of hist) { lo = Math.min(lo, p[key]); hi = Math.max(hi, p[key]); }
          if (!isFinite(lo)) { lo = -1; hi = 1; } lo = Math.min(lo, 0); hi = Math.max(hi, key === "v" ? 2 : 1);
          const yy = val => gy + gh - 6 - (val - lo) / (hi - lo) * (gh - 12);
          ctx.strokeStyle = C.dim; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(gx, yy(0)); ctx.lineTo(gx + gw, yy(0)); ctx.stroke(); ctx.setLineDash([]);
          ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath();
          hist.forEach((p, i) => { const px = gx + gw - (T - p.t) / 12 * gw; i ? ctx.lineTo(px, yy(p[key])) : ctx.moveTo(px, yy(p[key])); }); ctx.stroke();
          text(ctx, label, gx + 6, gy + 14, { size: 12, color: col, weight: 700 });
          text(ctx, `${hi.toFixed(0)}`, gx + gw - 4, gy + 14, { size: 11, color: C.dim, align: "right" });
          text(ctx, `${lo.toFixed(0)}`, gx + gw - 4, gy + gh - 4, { size: 11, color: C.dim, align: "right" });
          text(ctx, "last 12 s", gx + gw / 2, gy + gh + 13, { size: 11, color: C.dim, align: "center" });
        };
        draw(20, "x", "position x (m) vs time", C.gold);
        draw(30 + gw, "v", "velocity v (m/s) vs time: slope = a", C.sky);
      }
    };
  });
}

// Double pendulum with a twin started a hair away: Lagrangian mechanics and chaos.
function chaos(host) {
  return stage2d(host, api => {
    const { ctx, ui } = api;
    let th0 = 120, eps = 6;
    const G = 9.81;
    const mk = d => ({ a: th0 * Math.PI / 180 + d, b: 0, wa: 0, wb: 0, tr: [] });
    let A = mk(0), B = mk(Math.pow(10, -eps)), T = 0; const gap = []; let e0 = 0;
    const energy = p => { const c = Math.cos(p.a - p.b); return 0.5 * (2 * p.wa * p.wa + p.wb * p.wb + 2 * p.wa * p.wb * c) - G * (2 * Math.cos(p.a) + Math.cos(p.b)) * 1; };
    const reset = () => { A = mk(0); B = mk(Math.pow(10, -eps)); T = 0; gap.length = 0; e0 = energy(A); };
    const deriv = (a, b, wa, wb) => {
      const d = a - b, den = 3 - Math.cos(2 * d);
      const al = (-G * 3 * Math.sin(a) - G * Math.sin(a - 2 * b) - 2 * Math.sin(d) * (wb * wb + wa * wa * Math.cos(d))) / den;
      const be = (2 * Math.sin(d) * (wa * wa * 2 + G * 2 * Math.cos(a) + wb * wb * Math.cos(d))) / den;
      return [wa, wb, al, be];
    };
    const rk = (p, h) => {
      const s = [p.a, p.b, p.wa, p.wb], f = q => deriv(q[0], q[1], q[2], q[3]);
      const add = (q, k, c) => q.map((z, i) => z + k[i] * c);
      const k1 = f(s), k2 = f(add(s, k1, h / 2)), k3 = f(add(s, k2, h / 2)), k4 = f(add(s, k3, h));
      [p.a, p.b, p.wa, p.wb] = s.map((z, i) => z + h / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
    };
    ui.slider("Start angle", 20, 170, 5, 120, v => { th0 = v; reset(); return `${v}°`; });
    ui.slider("Twin offset", 2, 10, 1, 6, v => { eps = v; reset(); return `1e-${v} rad`; });
    ui.button("Restart", reset);
    const read = ui.readout();
    reset();
    return (t, dt) => {
      const { w, h } = api;
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
      const n = 10; for (let i = 0; i < n; i++) { rk(A, dt / n); rk(B, dt / n); }
      T += dt;
      const dd = Math.hypot(A.a - B.a, A.b - B.b) + 1e-16; gap.push({ t: T, d: dd });
      const px = w * 0.5, py = h * 0.27, L = Math.min(h * 0.17, w * 0.2);
      const pos = p => { const x1 = px + L * Math.sin(p.a), y1 = py + L * Math.cos(p.a); return [x1, y1, x1 + L * Math.sin(p.b), y1 + L * Math.cos(p.b)]; };
      for (const [p, col] of [[A, C.sky], [B, C.coral]]) {
        const q = pos(p); p.tr.push([q[2], q[3]]); if (p.tr.length > 260) p.tr.shift();
        ctx.strokeStyle = col; ctx.globalAlpha = 0.35; ctx.lineWidth = 2; ctx.beginPath(); p.tr.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.globalAlpha = 1;
      }
      for (const [p, col] of [[B, C.coral], [A, C.sky]]) {
        const q = pos(p); ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(q[0], q[1]); ctx.lineTo(q[2], q[3]); ctx.stroke();
        ctx.fillStyle = col; for (const [bx, by] of [[q[0], q[1]], [q[2], q[3]]]) { ctx.beginPath(); ctx.arc(bx, by, 7, 0, 7); ctx.fill(); }
      }
      ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(px, py, 4, 0, 7); ctx.fill();
      text(ctx, "blue and coral start 1e-" + eps + " rad apart", 12, 20, { size: 12, color: C.dim });
      // gap graph (log10)
      const gx = 40, gy = h * 0.55, gw = w - 56, gh = h - gy - 22;
      ctx.strokeStyle = C.faint; ctx.strokeRect(gx, gy, gw, gh);
      const lo = -10, hi = 1, yy = d => gy + gh - (clamp(Math.log10(d), lo, hi) - lo) / (hi - lo) * gh;
      for (let e = -9; e <= 0; e += 3) { ctx.strokeStyle = C.faint; ctx.beginPath(); ctx.moveTo(gx, yy(10 ** e)); ctx.lineTo(gx + gw, yy(10 ** e)); ctx.stroke(); text(ctx, `1e${e}`, gx - 4, yy(10 ** e) + 4, { size: 11, color: C.dim, align: "right" }); }
      const span = Math.max(30, T); ctx.strokeStyle = C.gold; ctx.lineWidth = 2; ctx.beginPath();
      gap.forEach((p, i) => { const x = gx + p.t / span * gw, y = yy(p.d); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke();
      if (gap.length > 4000) gap.splice(0, 2000);
      text(ctx, "gap between the twins (rad, log scale) vs time", gx + 6, gy + 14, { size: 12, color: C.gold, weight: 700 });
      text(ctx, `t = ${T.toFixed(0)} s`, gx + gw, gy + gh + 15, { size: 11, color: C.dim, align: "right" });
      read.textContent = `gap ${dd.toExponential(1)} rad. Energy drift ${(Math.abs(energy(A) - e0) / (Math.abs(e0) + 1e-9)).toExponential(0)} (numerics are fine: the divergence is physics).`;
    };
  });
}

export default {
  id: "motion", n: 1, color: "#8fd3ff",
  title: "Motion & Newton's laws",
  short: "Motion",
  hook: "Why does a spaceship never need its engine to keep moving, but your bike does?",
  edge: ["dark-matter"],
  levels: {
    explorer: {
      big: "Things keep doing what they are already doing until a push or a pull changes it. A bigger push changes motion more, and a heavier thing changes more slowly.",
      analogy: "Think of a shopping trolley. An empty one jumps forward when you shove it. A full one barely moves. And once it rolls, it wants to keep rolling, so you need a push to stop it.",
      story: [
        "Push a shopping trolley and it starts to roll. Push harder and it speeds up faster. Fill it with heavy bags and it is much harder to get going. That is nearly all of Newton's story.",
        "About 340 years ago, Isaac Newton wrote down three rules. Rule one: a thing that is still stays still, and a thing that is moving keeps moving in a straight line at the same speed, unless a push or pull acts on it. Rule two: a bigger push makes a bigger change in speed, and a heavier thing changes more slowly. Rule three: when you push on something, it pushes back on you just as hard.",
        "Rule three is why a swimmer moves forward by pushing water backward. It is also how a rocket works. The rocket shoves hot gas down, and the gas shoves the rocket up.",
        "So why does a ball stop rolling on the grass? Because of friction, a hidden push from the ground that always works against the motion. On ice, friction is tiny, so a puck glides a long way. In space there is almost none at all. Wow fact: the spacecraft Voyager 1 switched its main engines off long ago and has coasted since 1977. It is now more than 24 billion kilometres from home."
      ],
      key: { label: "Newton's second rule, in words", formula: "bigger push → faster speed-up   |   heavier thing → slower speed-up", note: "A push makes the speed change. More push means more change. More weight means less change." },
      tryIt: "Slide the push to the right and watch the cart speed up. Set the push back to zero on ice: it keeps gliding! Now switch to carpet and try again.",
      quiz: [
        { q: "You push a cart on ice, then stop pushing. What happens?", options: ["It stops at once", "It keeps gliding at about the same speed", "It slowly speeds up", "It turns around"], answer: 1, why: "With almost no friction nothing slows it, so it keeps moving (Newton's first rule)." },
        { q: "Why does a rolling ball on grass slowly stop?", options: ["Moving things naturally get tired", "Friction pushes against the motion", "Gravity switches off", "The ball runs out of speed"], answer: 1, why: "Friction is a push from the ground that works against the motion." },
        { q: "A rocket is pushing gas out of its back. What pushes the rocket forward?", options: ["The gas pushes back on the rocket", "The air behind it", "Nothing, it just floats", "The Moon"], answer: 0, why: "Rule three: the rocket pushes the gas, so the gas pushes the rocket." },
        { q: "Same push on an empty trolley and a full one. Which speeds up more?", options: ["The full one", "The empty one", "Both the same", "Neither"], answer: 1, why: "A heavier thing changes speed more slowly for the same push." }
      ]
    },
    builder: {
      big: "Force, mass and acceleration are tied together by one equation, F = m · a, and every push has an equal and opposite push back.",
      analogy: "A force is like a tug-of-war score. Add up all the tugs to the right, subtract all the tugs to the left, and the leftover (the net force) tells you how fast the speed changes.",
      story: [
        "Newton's second law says: net force = mass × acceleration, or F = m · a. Force is measured in newtons (N), mass in kilograms (kg), and acceleration in metres per second squared (m/s²). Acceleration just means how quickly your velocity changes each second. One newton is the push that makes 1 kg speed up by 1 m/s every second.",
        "Worked example: a 1,000 kg car accelerates at 3 m/s². It needs a net force of F = 1,000 × 3 = 3,000 N. Rearranged, a = F / m. If the same 3,000 N pushes a 1,500 kg car, it only manages a = 2 m/s². More mass, less acceleration.",
        "Friction is a force too. A rough estimate is f = μ · m · g, where μ (a number called the friction coefficient) says how grippy two surfaces are and g = 9.8 m/s² is gravity's pull near Earth. A 20 kg crate on a floor with μ = 0.3 has friction of 0.3 × 20 × 9.8 ≈ 59 N. Push with 80 N and the net force is 21 N, so a = 21 / 20 ≈ 1.05 m/s².",
        "Once you know the acceleration, speed follows: v = u + a·t, where u is the starting speed. Distance follows too: s = u·t + ½·a·t². Newton's first law is the special case where the net force is zero, so acceleration is zero and velocity stays constant. Newton's third law says forces come in pairs on different objects: if you push a wall with 50 N, the wall pushes you back with 50 N."
      ],
      key: { label: "Newton's second law", formula: "F_net = m · a", note: "F_net is the sum of all forces (in newtons), m the mass (kg), a the acceleration (m/s²). Forces in opposite directions subtract." },
      tryIt: "Pick a mass of 10 kg, push with 5 N on ice and read the acceleration (about 0.5 m/s²). Then double the mass and see the acceleration halve. Try carpet: how big must the push be before the cart moves at all?",
      quiz: [
        { q: "A 5 kg trolley gets a net force of 20 N. What is its acceleration?", options: ["0.25 m/s²", "4 m/s²", "15 m/s²", "100 m/s²"], answer: 1, why: "a = F / m = 20 / 5 = 4 m/s²." },
        { q: "You push a crate with 40 N and friction is 40 N. What happens to its speed?", options: ["It speeds up", "It slows down", "It stays constant", "It reverses"], answer: 2, why: "The net force is zero, so the acceleration is zero and velocity does not change." },
        { q: "The same 100 N force acts on a 10 kg and a 20 kg object. How do the accelerations compare?", options: ["Equal", "10 kg object is twice as large", "20 kg object is twice as large", "Cannot tell"], answer: 1, why: "a = F/m: 10 m/s² for the 10 kg one and 5 m/s² for the 20 kg one." },
        { q: "A skater pushes a wall with 60 N. What force does the wall put on the skater?", options: ["0 N", "30 N", "60 N, opposite direction", "60 N, same direction"], answer: 2, why: "Newton's third law: equal size, opposite direction, acting on the other object." }
      ]
    },
    scholar: {
      big: "Newton's laws are vector equations, F = dp/dt, valid in inertial frames. They follow from a single scalar, the Lagrangian L = T − V, and each conservation law comes from a symmetry.",
      analogy: "Instead of tracking every push on every part, the Lagrangian view asks nature to pick, among all possible paths from A to B, the one that makes a certain total (the action) stationary. It is like light finding the quickest route.",
      story: [
        "In vector form the second law is F = dp/dt with p = m·v. For constant mass this is m·a. The first law defines inertial frames: those in which a force-free body moves at constant velocity. Galilean boosts map one inertial frame to another and leave F = m·a unchanged. In a rotating frame you must add fictitious terms: −2m Ω × v (Coriolis) and −m Ω × (Ω × r) (centrifugal).",
        "Kinematics is calculus: v = dx/dt, a = dv/dt, so x(t) = x₀ + ∫ v dt. In the model's graphs, the slope of the velocity curve is the acceleration, and the slope of the position curve is the velocity. Constant force on a cart with kinetic friction gives a = (F − μ m g)/m, a straight v-t line. Static friction is not a fixed number: it matches the push up to a maximum μₛ·N.",
        "The Lagrangian formulation uses generalised coordinates q. With L = T − V, the Euler-Lagrange equations d/dt(∂L/∂q̇) = ∂L/∂q reproduce F = m·a but work unchanged in any coordinates and with constraints. Noether's theorem links symmetry to conservation: invariance under translation gives momentum conservation, under rotation angular momentum, and under time shifts energy. Newton's third law is momentum conservation for an isolated pair.",
        "Where does it break down? Near the speed of light, p = γ m v replaces m·v. For atoms, you need quantum mechanics (Ehrenfest's theorem gives Newton's law only for average values). And even in pure Newtonian mechanics, two coupled pendulums can be chaotic: tiny differences in start grow exponentially, as the frontier-level model shows."
      ],
      key: { label: "Newton II and Euler-Lagrange", formula: "F = dp/dt   ⇔   d/dt(∂L/∂q̇) − ∂L/∂q = 0,  L = T − V", note: "p is momentum, L the Lagrangian (kinetic minus potential energy), q a coordinate and q̇ its rate of change. Both forms give the same motion." },
      tryIt: "Apply a steady push on ice and compare the graphs: x(t) curves upward like a parabola while v(t) is a straight line whose slope is a = F/m. Raise the mass and check that the slope drops in proportion.",
      quiz: [
        { q: "In the v-t graph of a cart under constant net force, the slope equals…", options: ["Position", "Acceleration", "Momentum", "Friction"], answer: 1, why: "a = dv/dt is the slope of the velocity-time graph." },
        { q: "Which symmetry gives conservation of momentum (Noether)?", options: ["Time translation", "Rotation", "Space translation", "Mirror reflection"], answer: 2, why: "If the laws do not depend on where you are, total momentum is conserved." },
        { q: "What is the Euler-Lagrange equation for L = ½mẋ² − V(x)?", options: ["mẍ = −dV/dx", "mẋ = V", "ẍ = V", "m = −dV/dx"], answer: 0, why: "d/dt(mẋ) = −∂V/∂x, which is m·a = F." },
        { q: "A frame rotates at constant Ω. Which extra term acts on a body moving with velocity v?", options: ["Coriolis, −2m Ω × v", "Gravity", "Magnetic force", "None"], answer: 0, why: "Rotating frames need Coriolis and centrifugal terms in addition to real forces." }
      ]
    },
    frontier: {
      big: "Classical mechanics is exact only as a limit. Its foundations are tested at 10⁻¹⁵ precision (equivalence principle), questioned at tiny accelerations (MOND), and bent by systems with non-reciprocal forces.",
      analogy: "Newton's laws are like a map that is perfect in your town. Researchers now check the edges: the extremely slow (tiny accelerations in wide binary stars), the extremely precise, and the extremely messy (active matter).",
      story: [
        "Equivalence principle. Newton's second law only gives universal free fall if inertial mass equals gravitational mass. The MICROSCOPE satellite (CNES/ESA, final results 2022) compared titanium and platinum test masses in orbit and found an Eötvös parameter of η = (−1.5 ± 2.3 stat ± 1.5 syst) × 10⁻¹⁵, no violation at that level. That tightened the ground-based bounds by roughly an order of magnitude. Next-generation proposals aim for 10⁻¹⁷ or better.",
        "Modified inertia or gravity. In 1983 Milgrom proposed MOND: below an acceleration a₀ ≈ 1.2 × 10⁻¹⁰ m/s², the effective law changes, which fits many galaxy rotation curves without dark matter. A key test uses Gaia wide binary stars, where internal accelerations are near a₀. Chae (2023, ~26,600 binaries) reported a deviation from Newton at roughly 10σ. Banik et al. (2023, revised through 2026, ~8,600 binaries) argue Newtonian dynamics is preferred at about 19σ over MOND, and Pittordis, Sutherland and Shepherd (2025) also favour Newton but caution that hidden third stars and contamination are the main systematics. This is an active, contested debate, not a settled result.",
        "Non-reciprocity. In active and driven matter (robots, colloids, living cells, dusty plasmas) effective forces between species need not obey Newton's third law, because the environment supplies momentum. Fruchart, Hanai, Littlewood and Vitelli (Nature, 2021) showed this yields phase transitions with travelling states and exceptional points, with no equilibrium analogue. The underlying laws still conserve momentum once the bath is included.",
        "Chaos and numerics. Two copies of the double pendulum separate at a rate set by the largest Lyapunov exponent, so predictions fail after a few Lyapunov times regardless of precision. Long simulations rely on symplectic integrators, which keep the energy error bounded instead of drifting. The model runs RK4 with small steps; the energy drift readout confirms that the separation you see is physical, not numerical."
      ],
      key: { label: "MOND limit and Lyapunov growth", formula: "a ≈ √(a_N · a₀)  for a_N ≪ a₀;   δ(t) ≈ δ₀ · e^(λt)", note: "a_N is the Newtonian acceleration, a₀ ≈ 1.2 × 10⁻¹⁰ m/s². δ is the gap between two nearby trajectories and λ the Lyapunov exponent." },
      tryIt: "Keep the twin offset at 1e-6 and watch the gap climb along a nearly straight line on the log plot. Shrink the offset to 1e-9: you gain only a few seconds before the same blow-up.",
      quiz: [
        { q: "What did MICROSCOPE (2022) find?", options: ["A violation of the equivalence principle", "No violation down to about 10⁻¹⁵", "A new fifth force", "That G varies in time"], answer: 1, why: "η(Ti, Pt) = (−1.5 ± 2.3 ± 1.5) × 10⁻¹⁵, consistent with zero." },
        { q: "MOND changes the law at accelerations below about…", options: ["10 m/s²", "1 m/s²", "10⁻⁴ m/s²", "10⁻¹⁰ m/s²"], answer: 3, why: "The scale a₀ ≈ 1.2 × 10⁻¹⁰ m/s²." },
        { q: "Why is the wide-binary test hard to call?", options: ["Binaries are too bright", "Hidden companions and contamination bias the sample", "Gaia cannot measure motion", "Newton's law is untestable"], answer: 1, why: "Unresolved third stars mimic extra acceleration, so analyses disagree." },
        { q: "A positive Lyapunov exponent means…", options: ["Energy is not conserved", "Nearby trajectories separate exponentially", "Orbits are periodic", "The motion is random noise"], answer: 1, why: "Deterministic yet unpredictable at long times." }
      ]
    }
  },
  sources: [
    ["Forces and Motion: Basics (PhET, University of Colorado)", "https://phet.colorado.edu/en/simulations/forces-and-motion-basics"],
    ["Feynman Lectures Vol. I, Ch. 9: Newton's Laws of Dynamics", "https://www.feynmanlectures.caltech.edu/I_09.html"],
    ["University Physics Vol. 1, Ch. 5: Newton's Laws of Motion (OpenStax)", "https://openstax.org/books/university-physics-volume-1/pages/5-introduction"],
    ["MICROSCOPE mission: final results of the test of the Equivalence Principle (Touboul et al., 2022)", "https://arxiv.org/abs/2209.15487"],
    ["Breakdown of the Newton-Einstein standard gravity at low acceleration in wide binaries (Chae, 2023)", "https://arxiv.org/abs/2305.04613"],
    ["Strong constraints on the gravitational law from Gaia DR3 wide binaries (Banik et al.)", "https://arxiv.org/abs/2311.03436"],
    ["Wide binaries from Gaia DR3: testing GR vs MOND (Pittordis, Sutherland, Shepherd, 2025)", "https://arxiv.org/abs/2504.07569"],
    ["Non-reciprocal phase transitions (Fruchart, Hanai, Littlewood, Vitelli, Nature 2021)", "https://www.nature.com/articles/s41586-021-03375-9"]
  ],
  model(host, level) { return level === 3 ? chaos(host) : cart(host, level); }
};
