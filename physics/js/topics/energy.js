import { stage2d, C, clamp, text, arrow } from "../kit.js";

// ───────────────────────── Model: roller coaster with energy bars, work, heat, phase space, and a time-varying gravity twist
function coaster(host, level) {
  return stage2d(host, api => {
    const { ctx, ui } = api;
    const WM = 24, YMAX = 10, N = 7, G0 = 9.8;
    const H = [8, 2.5, 6, 1.5, 5, 2, 4];
    const xs = H.map((_, i) => i * WM / (N - 1));
    const S = 481, dx = WM / (S - 1);
    let Y = new Float64Array(S), D1 = new Float64Array(S), D2 = new Float64Array(S);
    const build = () => {
      const hermite = (x) => {
        const k = Math.min(N - 2, Math.floor(x / (WM / (N - 1)))); const h = WM / (N - 1), u = (x - xs[k]) / h;
        const m = i => { const a = Math.max(0, i - 1), b = Math.min(N - 1, i + 1); return (H[b] - H[a]) / ((b - a) * h); };
        const p0 = H[k], p1 = H[k + 1], m0 = m(k) * h, m1 = m(k + 1) * h;
        return (2 * u ** 3 - 3 * u ** 2 + 1) * p0 + (u ** 3 - 2 * u ** 2 + u) * m0 + (-2 * u ** 3 + 3 * u ** 2) * p1 + (u ** 3 - u ** 2) * m1;
      };
      for (let i = 0; i < S; i++) Y[i] = Math.max(0.1, hermite(Math.min(WM - 1e-6, i * dx)));
      for (let i = 0; i < S; i++) { const a = Math.max(0, i - 1), b = Math.min(S - 1, i + 1); D1[i] = (Y[b] - Y[a]) / ((b - a) * dx); }
      for (let i = 0; i < S; i++) { const a = Math.max(0, i - 1), b = Math.min(S - 1, i + 1); D2[i] = (D1[b] - D1[a]) / ((b - a) * dx); }
    };
    build();
    const lerp = (A, x) => { const f = clamp(x, 0, WM) / dx, i = Math.min(S - 2, Math.floor(f)), u = f - i; return A[i] * (1 - u) + A[i + 1] * u; };

    let mu = 0, m = level >= 1 ? 50 : 1, amp = level === 3 ? 0.3 : 0;
    let x = 1, v = 0, Q = 0, T = 0, E0 = 0;
    const hist = [], phase = [];
    const gOf = t => G0 * (1 + amp * Math.sin(t * 2 * Math.PI / 3));
    const drop = xw => { x = clamp(xw, 0.2, WM - 0.2); v = 0; Q = 0; T = 0; hist.length = 0; phase.length = 0; E0 = m * gOf(0) * lerp(Y, x); };
    drop(1);

    if (level === 0) ui.toggle(["No friction", "With friction"], i => { mu = i ? 0.12 : 0; }, 0);
    else ui.slider("Friction μ", 0, 0.3, 0.01, 0, val => { mu = val; return val.toFixed(2); });
    if (level >= 1) ui.slider("Mass m", 10, 500, 10, 50, val => { m = val; drop(x); return `${val} kg`; });
    if (level === 3) ui.slider("Gravity wobble", 0, 0.5, 0.05, 0.3, val => { amp = val; drop(x); return `±${Math.round(val * 100)}%`; });
    ui.button("Reset car", () => drop(1));
    const read = ui.readout();

    const step = dt => {
      const gg = gOf(T), fp = lerp(D1, x), s2 = 1 + fp * fp, c = 1 / Math.sqrt(s2), sn = fp * c;
      const kap = lerp(D2, x) / Math.pow(s2, 1.5);
      const Nm = Math.max(0, gg * c + kap * v * v);
      const fr = mu * Nm, drive = -gg * sn;
      let a;
      if (Math.abs(v) < 0.01) { if (Math.abs(drive) <= fr) { v = 0; a = 0; } else a = drive - Math.sign(drive) * fr; }
      else a = drive - Math.sign(v) * fr;
      const nv = v + a * dt;
      if (v !== 0 && v * nv < 0 && Math.abs(drive) <= fr) { Q += fr * Math.abs(v) * dt; v = 0; } else { Q += fr * Math.abs(nv) * dt; v = nv; }
      x += v * c * dt;
      if (x < 0) { x = 0; v = -v; } if (x > WM) { x = WM; v = -v; }
      T += dt;
    };

    let drag = -1;
    const geom = () => {
      const { w, h } = api; const th = level >= 2 ? h * 0.46 : h * 0.6;
      const ppm = (w - 40) / WM, ppv = Math.min(ppm, (th - 30) / (YMAX + 0.5));
      return { th, ppm, ppv, base: th - 8, x0: 20 };
    };
    api.onDown = ms => {
      const { th, ppm, ppv, base, x0 } = geom();
      drag = H.findIndex((y, i) => Math.hypot(ms.x - (x0 + xs[i] * ppm), ms.y - (base - y * ppv)) < 18);
      if (drag < 0 && ms.y < th) drop((ms.x - x0) / ppm);
    };
    api.onMove = ms => { if (drag >= 0 && ms.down) { const { ppv, base } = geom(); H[drag] = clamp((base - ms.y) / ppv, 0.4, YMAX); build(); drop(1); } };
    api.onUp = () => { drag = -1; };

    return (t, dt) => {
      const { w, h } = api;
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
      const n = 24; for (let i = 0; i < n; i++) step(dt / n);
      const { th, ppm, ppv, base, x0 } = geom();
      const gg = gOf(T), y = lerp(Y, x), KE = 0.5 * m * v * v, PE = m * gg * y, Etot = KE + PE + m * Q;
      hist.push({ t: T, KE, PE, Q: m * Q, E: Etot }); while (hist.length && hist[0].t < T - 14) hist.shift();
      phase.push([x, v]); if (phase.length > 700) phase.shift();

      // track
      const px = i => x0 + i * dx * ppm, py = i => base - Y[i] * ppv;
      const grd = ctx.createLinearGradient(0, base - YMAX * ppv, 0, base); grd.addColorStop(0, "rgba(255,207,90,.22)"); grd.addColorStop(1, "rgba(255,207,90,.02)");
      ctx.fillStyle = grd; ctx.beginPath(); ctx.moveTo(px(0), base + 8); for (let i = 0; i < S; i++) ctx.lineTo(px(i), py(i)); ctx.lineTo(px(S - 1), base + 8); ctx.fill();
      ctx.strokeStyle = C.gold; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i < S; i++) i ? ctx.lineTo(px(i), py(i)) : ctx.moveTo(px(i), py(i)); ctx.stroke();
      // height guide
      ctx.strokeStyle = C.faint; ctx.setLineDash([4, 5]); ctx.beginPath(); ctx.moveTo(x0, base - y * ppv); ctx.lineTo(w - 20, base - y * ppv); ctx.stroke(); ctx.setLineDash([]);
      text(ctx, level ? `h = ${y.toFixed(1)} m` : "height", w - 22, base - y * ppv - 5, { size: 11, color: C.dim, align: "right" });
      // handles
      H.forEach((hh, i) => { ctx.fillStyle = drag === i ? C.ink : "rgba(255,207,90,.9)"; ctx.beginPath(); ctx.arc(x0 + xs[i] * ppm, base - hh * ppv, 6, 0, 7); ctx.fill(); });
      text(ctx, "drag gold dots to reshape the hills, tap the track to drop the car", 14, 20, { size: 12, color: C.dim });
      // car
      const fp = lerp(D1, x), cxp = x0 + x * ppm, cyp = base - y * ppv;
      ctx.save(); ctx.translate(cxp, cyp); ctx.rotate(-Math.atan(fp * ppv / ppm));
      ctx.fillStyle = C.coral; ctx.beginPath(); ctx.roundRect(-16, -19, 32, 14, 5); ctx.fill();
      ctx.fillStyle = C.ink; ctx.fillRect(-9, -17, 18, 5);
      ctx.fillStyle = "#101830"; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; for (const o of [-9, 9]) { ctx.beginPath(); ctx.arc(o, -4, 4, 0, 7); ctx.fill(); ctx.stroke(); }
      ctx.restore();
      if (level >= 1 && Math.abs(v) > 0.3) { const ang = Math.atan2(-fp * ppv / ppm, 1) * (v > 0 ? 1 : 1); const dir = Math.sign(v), L = clamp(Math.abs(v) * 5, 8, 80); arrow(ctx, cxp, cyp - 28, cxp + dir * Math.cos(ang) * L, cyp - 28 + dir * Math.sin(ang) * L * 0, C.sky, 3); }

      // bars
      const by = th + 14, bh = h - by - 26, Emax = m * G0 * (YMAX + 0.5) * (1 + amp);
      const panelW = level >= 2 ? Math.min(230, w * 0.28) : Math.min(380, w - 40);
      const bx = level >= 2 ? 16 : (w - panelW) / 2 - (w > 620 ? 100 : 0);
      const cols = [["Motion", KE, C.sky], ["Height", PE, C.gold], ["Heat", m * Q, C.coral], ["Total", Etot, C.leaf]];
      const cw = panelW / 4;
      ctx.strokeStyle = C.faint; ctx.strokeRect(bx - 4, by - 6, panelW + 8, bh + 40);
      cols.forEach(([lab, val, col], i) => {
        const bhh = clamp(val / Emax, 0, 1) * (bh - 4), xx = bx + i * cw + cw * 0.18;
        ctx.fillStyle = "rgba(243,236,224,.06)"; ctx.fillRect(xx, by, cw * 0.64, bh);
        ctx.fillStyle = col; ctx.fillRect(xx, by + bh - bhh, cw * 0.64, bhh);
        text(ctx, lab, xx + cw * 0.32, by + bh + 14, { size: 12, color: col, align: "center", weight: 700 });
        if (level >= 1) text(ctx, val >= 1000 ? `${(val / 1000).toFixed(1)} kJ` : `${val.toFixed(0)} J`, xx + cw * 0.32, by + bh + 28, { size: 11, color: C.dim, align: "center" });
      });
      if (level === 1 && w > 620) {
        const tx = bx + panelW + 40;
        text(ctx, "Motion energy  KE = ½ m v²", tx, by + 14, { size: 13, color: C.sky });
        text(ctx, "Height energy  PE = m g h", tx, by + 38, { size: 13, color: C.gold });
        text(ctx, "Heat = friction force × distance", tx, by + 62, { size: 13, color: C.coral });
        text(ctx, "KE + PE + Heat = constant", tx, by + 90, { size: 13, color: C.leaf, weight: 700 });
        text(ctx, `Work by friction so far: ${(m * Q).toFixed(0)} J`, tx, by + 118, { size: 12, color: C.dim });
      }

      // scholar+ graphs
      if (level >= 2) {
        const gx = bx + panelW + 28, gw = (w - gx - 16) * 0.55, gy = by - 6, gh = bh + 40;
        ctx.strokeStyle = C.faint; ctx.strokeRect(gx, gy, gw, gh);
        const yy = val => gy + gh - 4 - clamp(val / Emax, 0, 1.05) * (gh - 22);
        const line = (key, col, wd) => { ctx.strokeStyle = col; ctx.lineWidth = wd; ctx.beginPath(); hist.forEach((p, i) => { const xx = gx + gw - (T - p.t) / 14 * gw; i ? ctx.lineTo(xx, yy(p[key])) : ctx.moveTo(xx, yy(p[key])); }); ctx.stroke(); };
        line("KE", C.sky, 1.8); line("PE", C.gold, 1.8); line("Q", C.coral, 1.8); line("E", C.leaf, 2.4);
        text(ctx, level === 3 ? "energy vs time: total (green) wanders when g(t) changes" : "energy vs time: green total stays flat", gx + 6, gy + 14, { size: 11, color: C.dim });
        const qx = gx + gw + 14, qw = w - qx - 16;
        if (qw > 60) {
          ctx.strokeStyle = C.faint; ctx.strokeRect(qx, gy, qw, gh);
          const vmax = Math.sqrt(2 * G0 * YMAX) * 1.1;
          ctx.strokeStyle = C.dim; ctx.beginPath(); ctx.moveTo(qx, gy + gh / 2); ctx.lineTo(qx + qw, gy + gh / 2); ctx.stroke();
          ctx.strokeStyle = C.pink; ctx.lineWidth = 1.6; ctx.beginPath();
          phase.forEach(([a, b], i) => { const xx = qx + a / WM * qw, y2 = gy + gh / 2 - b / vmax * (gh / 2 - 6); i ? ctx.lineTo(xx, y2) : ctx.moveTo(xx, y2); }); ctx.stroke();
          text(ctx, "phase space (x, p)", qx + 6, gy + 14, { size: 11, color: C.pink });
          text(ctx, "x →", qx + qw - 6, gy + gh / 2 - 4, { size: 11, color: C.dim, align: "right" });
        }
      }

      // readout
      if (level === 0) {
        const fast = Math.abs(v) > 1.5;
        read.textContent = mu ? "Rubbing on the track turns some energy into heat, so every hill ends up lower than the last." : (fast ? "Height energy is turning into motion energy. The total never changes." : "No friction: the car climbs back to its starting height, every time.");
      } else if (level === 1) {
        read.textContent = `KE ${KE.toFixed(0)} J + PE ${PE.toFixed(0)} J + heat ${(m * Q).toFixed(0)} J = ${Etot.toFixed(0)} J (start ${E0.toFixed(0)} J). Speed ${Math.abs(v).toFixed(1)} m/s.`;
      } else {
        read.textContent = `E = ${Etot.toFixed(0)} J, started at ${E0.toFixed(0)} J (${((Etot / E0 - 1) * 100).toFixed(1)}%). ${amp ? "g(t) changes, so time-translation symmetry is broken." : "H does not depend on t, so E is conserved."}`;
      }
    };
  });
}

export default {
  id: "energy", n: 2, color: "#ffcf5a",
  title: "Energy & work",
  short: "Energy",
  hook: "Nobody has ever made energy or destroyed it. So where did your phone battery's charge go?",
  edge: ["dark-energy"],
  levels: {
    explorer: {
      big: "Energy is what lets things change. It is never made or lost. It only moves around and changes form, like height turning into speed and speed turning into heat.",
      analogy: "Think of energy as money in different pockets. Height is money in the bank, speed is cash in your hand, and heat is money you spent and cannot get back. The total never changes, only which pocket it sits in.",
      story: [
        "Ride a roller coaster. A chain drags the car up the first hill. That slow climb is the machine giving the car lots of stored energy, because it is high up. At the top the car is almost still, but it is ready to go.",
        "Now it drops. As the height shrinks, the speed grows. Stored energy from height changes into moving energy. At the bottom the car is fastest and lowest. Climb the next hill and the movement turns back into height, so the car slows down.",
        "Real coasters never reach the same height twice. Wheels rub the track, and the air pushes back. Rubbing makes things warm, so a little moving energy turns into heat. The energy is not gone: it warms the rails, the wheels and the air. We just cannot easily use it again. That is why the model has a friction switch.",
        "Doing work is just moving energy by pushing something over a distance. When you shove a sled, you give it energy. Wow fact: even sitting still, your body uses about as much power as a bright light bulb, roughly 100 watts, to keep you warm and alive."
      ],
      key: { label: "Energy changes form but is never lost", formula: "height energy + motion energy + heat = the same total", note: "As the car goes down, height energy shrinks and motion energy grows. Friction moves some energy into heat." },
      tryIt: "Release the car with no friction and see it return to the same height again and again. Now switch friction on and watch the red heat bar grow while the hills reached get lower. Drag the gold dots to build a taller hill.",
      quiz: [
        { q: "A car rolls down a hill. What happens to its energy?", options: ["Height energy turns into motion energy", "Energy disappears", "It gains new energy from nowhere", "Motion turns into height"], answer: 0, why: "The total stays the same. Height energy becomes motion energy." },
        { q: "Why can't a real coaster get back to its starting height?", options: ["Energy is destroyed", "Friction and air turn some energy into heat", "Hills are always smaller", "Gravity gets weaker"], answer: 1, why: "Rubbing and air push turn some of the energy into heat." },
        { q: "When is the car moving fastest?", options: ["At the top of a hill", "At the lowest point", "When it stops", "Halfway up"], answer: 1, why: "At the bottom nearly all its energy is motion energy." },
        { q: "You rub your hands together quickly and they feel warm. Where did the warmth come from?", options: ["From nowhere", "From the motion you made", "From the cold air", "From gravity"], answer: 1, why: "Your motion energy turned into heat." }
      ]
    },
    builder: {
      big: "Energy comes in forms you can calculate. Motion energy is ½mv², height energy is mgh, and doing work W = F · d transfers energy. The total stays constant once you count the heat.",
      analogy: "Imagine a bank statement. Every joule that leaves one account (height) shows up in another (motion or heat). If your sums are right, the balance never changes.",
      story: [
        "Energy is measured in joules (J). Kinetic energy (energy of motion) is KE = ½ · m · v². Gravitational potential energy (stored by height) is PE = m · g · h, where g = 9.8 m/s². Work is force times distance in the direction of the force: W = F · d. Power is how fast energy moves: P = W / t, in watts (W).",
        "Worked example: a 500 kg coaster car is lifted to h = 20 m. Its PE is 500 × 9.8 × 20 = 98,000 J. With no friction, all of that becomes KE at the bottom: ½ × 500 × v² = 98,000, so v² = 392 and v ≈ 19.8 m/s, about 71 km/h. Notice that the mass cancels: v = √(2gh) for any car.",
        "Now add friction. Suppose the track pushes back with an average 100 N over 300 m. The work done against friction is 100 × 300 = 30,000 J, which becomes heat. The car arrives with 98,000 − 30,000 = 68,000 J of KE, so v = √(2 × 68,000 / 500) ≈ 16.5 m/s.",
        "Pushing a 50 N force over 4 m does W = 200 J of work. If it takes 2 s, the power is 100 W. The work-energy idea is simple: the work done on an object equals its change in energy. Raise the mass in the model and see all bars scale, while the car's path stays exactly the same."
      ],
      key: { label: "Energy bookkeeping", formula: "KE = ½mv²,  PE = mgh,  W = F · d,  KE + PE + heat = constant", note: "m in kg, v in m/s, h in metres, F in newtons, d in metres. Results are in joules." },
      tryIt: "Set friction to 0 and drop the car from the left hill. Check that KE + PE stays equal to the start value. Then set μ to 0.1 and watch the heat count up as the car moves.",
      quiz: [
        { q: "How much PE does a 2 kg book gain when lifted 3 m? (g = 9.8)", options: ["6 J", "19.6 J", "58.8 J", "5.9 J"], answer: 2, why: "PE = m g h = 2 × 9.8 × 3 = 58.8 J." },
        { q: "A frictionless car falls 5 m from rest. Its speed at the bottom is…", options: ["5 m/s", "9.9 m/s", "49 m/s", "98 m/s"], answer: 1, why: "v = √(2gh) = √(98) ≈ 9.9 m/s." },
        { q: "You push a box with 30 N over 6 m. What work do you do?", options: ["5 J", "36 J", "180 J", "30 J"], answer: 2, why: "W = F · d = 30 × 6 = 180 J." },
        { q: "A machine does 600 J of work in 3 s. What is its power?", options: ["200 W", "1,800 W", "3 W", "600 W"], answer: 0, why: "P = W / t = 600 / 3 = 200 W." }
      ]
    },
    scholar: {
      big: "Work is a line integral, W = ∫ F · dr. For conservative forces F = −∇U, mechanical energy E = T + U is constant, and in Hamiltonian language motion follows level curves of H in phase space.",
      analogy: "Phase space is a map where every point is a complete state: where the car is and how fast it moves. With no friction the car runs along one contour line of constant energy. With friction it slowly spirals inward to the valley floor.",
      story: [
        "The work-energy theorem: along a path, the net work equals the change in kinetic energy, ∫ F · dr = ΔT, from Newton's second law. If F = −∇U (a conservative force, one where work does not depend on the path), then E = T + U is conserved. For the coaster, the bead-on-a-wire equation is s̈ = −g sin θ − μN/m, with N the normal force that includes centripetal and gravity terms. Friction is not conservative: its work depends on path length and shows up as heat Q.",
        "The Hamiltonian formulation: H(q, p) = p²/2m + U(q), and Hamilton's equations q̇ = ∂H/∂p, ṗ = −∂H/∂q. Trajectories lie on the curves H = E. Liouville's theorem says phase-space area is preserved by Hamiltonian flow; with friction the area shrinks and the path spirals to a fixed point. The model's phase portrait shows that directly.",
        "Power is P = F · v and dE/dt = ∂H/∂t for explicit time dependence. If the Hamiltonian does not depend on time, E is conserved: this is Noether's theorem for time-translation symmetry. In the model, turning on a wobbling g(t) breaks that symmetry (as at the frontier level), and the energy curve is no longer flat.",
        "Limits of the simple picture: friction hides microscopic energy exchange, which statistical mechanics handles. At high speed, the relativistic energy E² = (pc)² + (mc²)² replaces ½mv². In quantum systems, energy is quantised and conserved only on average over a measurement outcome."
      ],
      key: { label: "Work-energy theorem and Hamilton's equations", formula: "W = ∫ F · dr = ΔT;   H = p²/2m + U(q);   q̇ = ∂H/∂p,  ṗ = −∂H/∂q", note: "F is the force, dr the path element, T kinetic and U potential energy, q position, p momentum. H is the total energy as a function of q and p." },
      tryIt: "With zero friction, the pink phase-space curve closes into a loop: that is a contour of H. Raise μ to 0.05 and watch it spiral inward while the heat curve (coral) climbs and the total stays flat.",
      quiz: [
        { q: "Which force is conservative?", options: ["Kinetic friction", "Air drag", "Gravity near the ground", "A push that depends on path"], answer: 2, why: "Gravity's work depends only on the start and end heights." },
        { q: "In phase space, a frictionless oscillator moves…", options: ["Along a curve of constant H", "Straight to the origin", "Randomly", "Along a line of constant x"], answer: 0, why: "H is conserved, so the trajectory stays on a level curve of H." },
        { q: "Hamilton's equation for ṗ is…", options: ["∂H/∂p", "−∂H/∂q", "H·q", "−∂H/∂p"], answer: 1, why: "ṗ = −∂H/∂q, which equals F when H = p²/2m + U." },
        { q: "What does Noether's theorem say about energy?", options: ["It is always conserved", "It is conserved if the laws do not change in time", "It is conserved only with friction", "It is never conserved"], answer: 1, why: "Time-translation symmetry corresponds to energy conservation." }
      ]
    },
    frontier: {
      big: "Energy conservation is a theorem about symmetry, not a free-standing law. In an expanding universe time-translation symmetry fails, so the energy of light and matter in a comoving region is not conserved, and the notion of total energy has no general meaning in general relativity.",
      analogy: "Energy conservation holds because the rules of the game do not change with the clock. If the rulebook is edited while you play, as expanding space does, the score is no longer constant.",
      story: [
        "Noether's theorem (1918) ties each continuous symmetry of the action to a conserved quantity. Time-translation invariance gives energy. In general relativity, spacetime is dynamical and generally has no time-translation symmetry, so there is no global conserved energy. What survives is local conservation, ∇_μ T^{μν} = 0, the statement that energy-momentum flows without being created at a point. Energy can be defined for asymptotically flat spacetimes (ADM and Bondi masses) and for spacetimes with a timelike Killing vector.",
        "In an expanding universe the effect is concrete: a photon's wavelength stretches with the scale factor a, so its energy falls as 1/a. Radiation density falls as a⁻⁴, matter as a⁻³, while a cosmological constant has constant density, so total energy in a growing comoving volume rises. Carroll's widely read explanation is the standard reference. This ties to current data: the DESI DR2 analysis (March 2025) found that an evolving dark-energy equation of state fits better than a constant, at 2.8 to 4.2 sigma depending on the supernova sample. That is intriguing but below the 5 sigma threshold, and it is a preference for a model, not a discovery.",
        "Gravitational waves test energy bookkeeping directly. A binary black hole merger converts several solar masses of rest energy into waves. For GW250114 (detected 14 January 2025, network SNR about 80), the LIGO-Virgo-KAGRA analysis found that the final horizon area exceeds the sum of the initial areas with high credibility, supporting Hawking's area law, the second law for black holes. The ringdown agreed with the Kerr spectrum to about 30%.",
        "In the lab, the same symmetry logic runs in reverse. A system driven periodically in time conserves only a quasi-energy, and generic many-body Floquet systems absorb energy and heat towards infinite temperature, unless localisation or prethermal windows intervene. The model's wobbling g(t) is the simplest classical toy of this: the energy of a single car is pumped up or down by a time-dependent Hamiltonian, with dE/dt = ∂H/∂t."
      ],
      key: { label: "Noether and cosmological redshift", formula: "dE/dt = ∂H/∂t;   E_photon ∝ 1/a;   ρ_rad ∝ a⁻⁴,  ρ_m ∝ a⁻³,  ρ_Λ = const", note: "H is the Hamiltonian, a the cosmic scale factor, ρ an energy density. Energy is conserved only when H has no explicit time dependence." },
      tryIt: "Set the gravity wobble to 30% with zero friction and watch the green total energy line drift while the car swings in a valley. Return it to 0% and the line goes flat again. That is Noether in action.",
      quiz: [
        { q: "Why is energy not conserved globally in an expanding universe?", options: ["Energy is destroyed by dark matter", "Spacetime has no time-translation symmetry", "Photons lose mass", "Gravity is too weak"], answer: 1, why: "Noether: no time-translation symmetry, no conserved energy." },
        { q: "What does local conservation ∇_μ T^{μν} = 0 still say?", options: ["Total energy of the universe is fixed", "Energy-momentum is not created at a point", "Energy never moves", "Only matter is conserved"], answer: 1, why: "It is a local continuity equation, valid in GR." },
        { q: "How strong is the DESI DR2 (2025) preference for evolving dark energy?", options: ["Over 10 sigma", "About 2.8 to 4.2 sigma, depending on data", "None at all", "Exactly 5 sigma"], answer: 1, why: "It is a hint below discovery level." },
        { q: "What did GW250114 support?", options: ["A violation of the area theorem", "Hawking's area law for black holes", "Faster-than-light waves", "A fifth force"], answer: 1, why: "The remnant's horizon area exceeded the sum of the initial areas." }
      ]
    }
  },
  sources: [
    ["Energy Skate Park (PhET, University of Colorado)", "https://phet.colorado.edu/en/simulations/energy-skate-park"],
    ["Feynman Lectures Vol. I, Ch. 4: Conservation of Energy", "https://www.feynmanlectures.caltech.edu/I_04.html"],
    ["University Physics Vol. 1, Ch. 7: Work and Kinetic Energy (OpenStax)", "https://openstax.org/books/university-physics-volume-1/pages/7-introduction"],
    ["Noether's theorem (Wikipedia)", "https://en.wikipedia.org/wiki/Noether%27s_theorem"],
    ["Energy Is Not Conserved (Sean Carroll, 2010)", "https://www.preposterousuniverse.com/blog/2010/02/22/energy-is-not-conserved/"],
    ["DESI DR2 Results II: BAO and cosmological constraints (DESI Collaboration, 2025)", "https://arxiv.org/abs/2503.14738"],
    ["GW250114: testing Hawking's area law and the Kerr nature of black holes (LIGO-Virgo-KAGRA, 2025)", "https://arxiv.org/abs/2509.08054"]
  ],
  model(host, level) { return coaster(host, level); }
};
