// Electricity & circuits: a battery, a switch and two bulbs, then RC curves, then the quantum Hall effect.
import { stage2d, C, clamp, text } from "../kit.js";

const RK = 25812.807;            // von Klitzing constant h/e², ohms (exact since the 2019 SI)
const H_OVER_E = 4.135667696e-15; // h/e in V·s, so n·h/(eB) is the Landau-level filling factor

// ---------- drawing helpers ----------
function drawBulb(ctx, x, y, r, b) {
  if (b > 0.02) {
    const R2 = r * (1.6 + 2.4 * b), g = ctx.createRadialGradient(x, y, r * 0.2, x, y, R2);
    g.addColorStop(0, `rgba(255,214,90,${0.8 * b})`); g.addColorStop(1, "rgba(255,214,90,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R2, 0, 7); ctx.fill();
  }
  ctx.fillStyle = C.bg; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.fillStyle = `rgba(255,${205 + Math.round(40 * b)},${120 + Math.round(100 * b)},${0.06 + 0.8 * b})`; ctx.fill();
  ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = b > 0.05 ? "#fff6d0" : C.dim; ctx.lineWidth = 2; ctx.beginPath();
  ctx.moveTo(x - r * 0.55, y + r * 0.55); ctx.lineTo(x - r * 0.25, y - r * 0.1); ctx.lineTo(x, y + r * 0.15);
  ctx.lineTo(x + r * 0.25, y - r * 0.1); ctx.lineTo(x + r * 0.55, y + r * 0.55); ctx.stroke();
}
function drawSwitch(ctx, x, y, vertical, closed, d) {
  const a = vertical ? [x, y - d] : [x - d, y], b = vertical ? [x, y + d] : [x + d, y];
  ctx.fillStyle = C.bg; ctx.fillRect(vertical ? x - 6 : x - d, vertical ? y - d : y - 6, vertical ? 12 : 2 * d, vertical ? 2 * d : 12);
  const tip = closed ? b : vertical ? [x + d * 0.9, y + d * 0.55] : [x + d * 0.55, y - d * 0.9];
  ctx.strokeStyle = closed ? C.leaf : C.coral; ctx.lineWidth = 4; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(tip[0], tip[1]); ctx.stroke(); ctx.lineCap = "butt";
  ctx.fillStyle = C.ink; for (const p of [a, b]) { ctx.beginPath(); ctx.arc(p[0], p[1], 4, 0, 7); ctx.fill(); }
}
function drawBattery(ctx, x, y) {
  ctx.fillStyle = C.bg; ctx.fillRect(x - 18, y - 14, 36, 28);
  ctx.strokeStyle = C.gold; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x - 15, y - 6); ctx.lineTo(x + 15, y - 6); ctx.stroke();
  ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - 8, y + 6); ctx.lineTo(x + 8, y + 6); ctx.stroke();
  text(ctx, "+", x + 22, y - 4, { size: 14, color: C.gold, weight: 700 }); text(ctx, "−", x + 22, y + 13, { size: 14, color: C.gold, weight: 700 });
}
function ptAt(pts, cum, s) {
  const L = cum[cum.length - 1]; let d = ((s % 1) + 1) % 1 * L, i = 1;
  while (i < cum.length - 1 && cum[i] < d) i++;
  const f = (d - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]);
  return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f];
}
const cumLen = pts => { const c = [0]; for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return c; };
const num = (v, d = 2) => v.toFixed(d);

// ---------- the model ----------
function circuit(api, level) {
  const { ctx, ui } = api;
  let on = true, par = false, V = 6, R = 10, Cap = 1000;
  ui.toggle(["Series", "Parallel"], i => { par = i === 1; });
  const swBtn = ui.button("Switch: ON", () => { on = !on; swBtn.textContent = on ? "Switch: ON" : "Switch: OFF"; });
  if (level >= 1) {
    ui.slider("battery V", 1, 12, 0.5, 6, v => { V = v; return num(v, 1) + " V"; });
    ui.slider("bulb R", 5, 40, 1, 10, v => { R = v; return v + " Ω"; });
  }
  if (level === 2) ui.slider("capacitor C", 100, 5000, 100, 1000, v => { Cap = v; return v >= 1000 ? num(v / 1000, 1) + " mF" : v + " µF"; });
  const rd = ui.readout();
  const ph = [0, 0];

  return (t, dt) => {
    const w = api.w, h = api.h;
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
    // geometry
    const x0 = 0.12 * w, x1 = 0.88 * w, W = x1 - x0;
    const y0 = level === 2 ? 0.13 * h : 0.17 * h, y1 = level === 2 ? 0.47 * h : 0.8 * h, ym = (y0 + y1) / 2, bh = 16;
    const r = clamp(Math.min(w * 0.07, (y1 - y0) * 0.11), 12, 24);
    let loops, bulbs, sw;
    const xA = x0 + 0.5 * W, xB = x0 + 0.82 * W;
    if (!par) {
      loops = [[[x0, ym - bh], [x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, ym + bh]]];
      bulbs = [{ x: x0 + 0.6 * W, y: y0, n: "A" }, { x: x0 + 0.4 * W, y: y1, n: "B" }];
      sw = { x: x1, y: ym, v: true };
    } else {
      loops = [[[x0, ym - bh], [x0, y0], [xA, y0], [xA, y1], [x0, y1], [x0, ym + bh]],
               [[x0, ym - bh], [x0, y0], [xB, y0], [xB, y1], [x0, y1], [x0, ym + bh]]];
      bulbs = [{ x: xA, y: ym, n: "A" }, { x: xB, y: ym, n: "B" }];
      sw = { x: x0 + 0.22 * W, y: y0, v: false };
    }
    // physics (ideal battery, identical bulbs of resistance R)
    const Ib = on ? (par ? V / R : V / (2 * R)) : 0;          // current through each bulb
    const Itot = par ? 2 * Ib : Ib, Rtot = par ? R / 2 : 2 * R;
    const Pb = Ib * Ib * R, bright = clamp(Math.sqrt(Pb / 4.5), 0, 1);
    // wires
    ctx.strokeStyle = "rgba(243,236,224,.38)"; ctx.lineWidth = 3; ctx.lineJoin = "round"; ctx.beginPath();
    if (!par) { loops[0].forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); }
    else {
      ctx.moveTo(x0, ym - bh); ctx.lineTo(x0, y0); ctx.lineTo(xB, y0); ctx.lineTo(xB, y1); ctx.lineTo(x0, y1); ctx.lineTo(x0, ym + bh);
      ctx.moveTo(xA, y0); ctx.lineTo(xA, y1);
    }
    ctx.stroke();
    // electrons (they drift against the conventional current)
    const speed = Math.min(300, Ib * 420);
    loops.forEach((pts, k) => {
      const cum = cumLen(pts), L = cum[cum.length - 1], n = Math.max(6, Math.round(L / 26));
      ph[k] -= speed * dt / L;
      for (let i = 0; i < n; i++) {
        const [x, y] = ptAt(pts, cum, ph[k] + i / n);
        const g = ctx.createRadialGradient(x, y, 0, x, y, 8); g.addColorStop(0, "rgba(120,220,255,.55)"); g.addColorStop(1, "rgba(120,220,255,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 8, 0, 7); ctx.fill();
        ctx.fillStyle = "#bff0ff"; ctx.beginPath(); ctx.arc(x, y, 2.6, 0, 7); ctx.fill();
      }
    });
    // components
    drawBattery(ctx, x0, ym); drawSwitch(ctx, sw.x, sw.y, sw.v, on, 18);
    for (const b of bulbs) drawBulb(ctx, b.x, b.y, r, bright);
    text(ctx, "battery", x0 - 4, ym + 34, { size: 11, color: C.dim, align: "center" });
    text(ctx, "switch", sw.v ? sw.x - 14 : sw.x, sw.v ? sw.y + 4 : sw.y - 24, { size: 11, color: C.dim, align: sw.v ? "right" : "center" });
    for (const b of bulbs) {
      if (level >= 1) {
        const vb = Ib * R, lbl = [`${b.n}: ${num(vb, 1)} V`, `${num(Ib, 2)} A`];
        if (par) { text(ctx, lbl[0], b.x + r + 8, b.y - 2, { size: 11, color: C.gold }); text(ctx, lbl[1], b.x + r + 8, b.y + 12, { size: 11, color: C.sky }); }
        else { const up = b.y < ym; text(ctx, lbl[0] + "  " + lbl[1], b.x, up ? b.y - r - 10 : b.y + r + 18, { size: 11, color: C.gold, align: "center" }); }
      } else text(ctx, "bulb " + b.n, b.x + (par ? r + 6 : 0), par ? b.y + 4 : (b.y < ym ? b.y - r - 8 : b.y + r + 16), { size: 11, color: C.dim, align: par ? "left" : "center" });
    }
    // conventional-current arrow hint
    if (level === 1 && on) { text(ctx, "electrons ←  → conventional current", w / 2, 0.06 * h, { size: 11, color: C.dim, align: "center" }); }

    // scholar: RC charging plot under the circuit
    if (level === 2) {
      const px = 0.14 * w, pw = 0.76 * w, py = 0.6 * h, ph2 = 0.28 * h, tau = Rtot * Cap * 1e-6; // seconds
      ctx.strokeStyle = C.faint; ctx.lineWidth = 1; ctx.strokeRect(px, py, pw, ph2);
      text(ctx, "capacitor charged through the same bulbs", px, py - 8, { size: 11, color: C.dim });
      const T = 5 * tau, X = tt => px + (tt / T) * pw, Y = f => py + ph2 - f * ph2 * 0.92 - 2;
      ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(X(tau), py + ph2); ctx.lineTo(X(tau), Y(0.632)); ctx.lineTo(px, Y(0.632)); ctx.stroke(); ctx.setLineDash([]);
      for (const [fn, col] of [[tt => 1 - Math.exp(-tt / tau), C.sky], [tt => Math.exp(-tt / tau), C.coral]]) {
        ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.beginPath();
        for (let i = 0; i <= 80; i++) { const tt = T * i / 80, f = fn(tt); i ? ctx.lineTo(X(tt), Y(f)) : ctx.moveTo(X(tt), Y(f)); }
        ctx.stroke();
      }
      const tc = (t % 5) / 5 * T, vc = 1 - Math.exp(-tc / tau);
      ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(X(tc), Y(vc), 5, 0, 7); ctx.fill();
      text(ctx, "V_C / V", px + pw - 4, Y(1) + 14, { size: 11, color: C.sky, align: "right" });
      text(ctx, "I / I₀", px + 6, Y(1) + 14, { size: 11, color: C.coral });
      text(ctx, "τ", X(tau), py + ph2 + 14, { size: 12, color: C.gold, align: "center" });
      text(ctx, "time, 0 to 5τ", px + pw, py + ph2 + 14, { size: 11, color: C.dim, align: "right" });
    }

    // readouts
    let s;
    if (level === 0) s = !on ? "The switch is open: there is a gap, so nothing flows and the bulbs stay dark."
      : par ? "Side by side: each bulb gets its own full push from the battery, so both glow bright. The battery works hard."
      : "One after another: the push is shared between the bulbs, so both glow dim. Electrons can only take one road.";
    else {
      s = `V = ${num(V, 1)} V · R<sub>total</sub> = ${num(Rtot, 1)} Ω · I = V/R = ${num(Itot, 2)} A<br>each bulb: ${num(Ib * R, 1)} V, ${num(Ib, 2)} A, P = I²R = ${num(Pb, 2)} W · battery gives ${num(V * Itot, 2)} W`;
      if (level === 2) s += `<br>junction rule: I<sub>in</sub> = ${num(Itot, 2)} A = ${par ? num(Ib, 2) + " + " + num(Ib, 2) : num(Ib, 2)} A · τ = R<sub>eq</sub>C = ${num(Rtot * Cap * 1e-3, 1)} ms`;
    }
    if (rd._s !== s) { rd._s = s; rd.innerHTML = s; }
  };
}

function hall(api) {
  const { ctx, ui } = api;
  let B = 5, n = 2;
  ui.slider("magnetic field B", 0.5, 12, 0.05, 5, v => { B = v; return num(v, 2) + " T"; });
  ui.slider("electron density n", 1, 4, 0.05, 2, v => { n = v; return num(v, 2) + "×10¹⁵ m⁻²"; });
  const rd = ui.readout();
  const nuOf = (b, d) => d * 1e15 * H_OVER_E / b;
  const plateau = x => { if (x < 1) return 1; const k = Math.floor(x), s = clamp((x - k - 0.35) / 0.3, 0, 1); return k + s * s * (3 - 2 * s); };
  const rxx = x => { if (x < 1.2) return 0; const d = Math.abs(((x % 1) + 1) % 1 - 0.5); return 0.3 / x * Math.exp(-((d / 0.13) ** 2)); };
  return () => {
    const w = api.w, h = api.h;
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
    const px = 52, py = 34, pw = w - px - 14, ph = h - py - 40;
    const Bx = b => px + (b - 0.5) / 11.5 * pw, Yy = f => py + ph - f / 1.1 * ph;
    text(ctx, "Quantum Hall effect: R_xy = h / (ν e²),  R_K = h/e² = 25 812.807 Ω", px, 18, { size: 12, color: C.ink });
    ctx.strokeStyle = C.faint; ctx.lineWidth = 1; ctx.strokeRect(px, py, pw, ph);
    for (let k = 1; k <= 4; k++) {
      ctx.setLineDash([3, 5]); ctx.beginPath(); ctx.moveTo(px, Yy(1 / k)); ctx.lineTo(px + pw, Yy(1 / k)); ctx.stroke(); ctx.setLineDash([]);
      text(ctx, k === 1 ? "R_K" : "R_K/" + k, px - 6, Yy(1 / k) + 4, { size: 11, color: C.dim, align: "right" });
    }
    // classical Hall line, quantised staircase, Rxx
    const draw = (fn, col, wd, dash) => {
      ctx.strokeStyle = col; ctx.lineWidth = wd; ctx.setLineDash(dash || []); ctx.beginPath();
      for (let i = 0; i <= 200; i++) { const b = 0.5 + 11.5 * i / 200, v = fn(nuOf(b, n)); i ? ctx.lineTo(Bx(b), Yy(Math.min(v, 1.1))) : ctx.moveTo(Bx(b), Yy(Math.min(v, 1.1))); }
      ctx.stroke(); ctx.setLineDash([]);
    };
    draw(x => 1 / x, C.dim, 1.5, [5, 4]);
    draw(x => rxx(x), C.sky, 2);
    draw(x => 1 / plateau(x), C.gold, 3);
    // plateau labels
    for (let k = 1; k <= 6; k++) { const b = n * 1e15 * H_OVER_E / k; if (b > 0.9 && b < 11.6) text(ctx, "ν=" + k, Bx(b), Yy(1 / k) - 8, { size: 11, color: C.gold, align: "center" }); }
    const x = nuOf(B, n), ns = plateau(x), rxy = 1 / ns;
    ctx.fillStyle = C.coral; ctx.beginPath(); ctx.arc(Bx(B), Yy(rxy), 6, 0, 7); ctx.fill();
    ctx.strokeStyle = "rgba(255,122,87,.4)"; ctx.beginPath(); ctx.moveTo(Bx(B), py); ctx.lineTo(Bx(B), py + ph); ctx.stroke();
    text(ctx, "magnetic field B (tesla)", px + pw / 2, h - 8, { size: 11, color: C.dim, align: "center" });
    for (const b of [2, 4, 6, 8, 10, 12]) text(ctx, "" + b, Bx(b), py + ph + 14, { size: 11, color: C.dim, align: "center" });
    text(ctx, "gold: R_xy   blue: R_xx   dashed: classical B/(ne)", px + pw, py + ph - 8, { size: 11, color: C.dim, align: "right" });
    const on = Math.abs(x - Math.round(x)) < 0.3 && x >= 1;
    const s = `ν = n h/(eB) = ${num(x, 2)} · R_xy = ${num(rxy * RK, 1)} Ω ${on ? "(on plateau ν = " + Math.round(x) + ", R_xx ≈ 0)" : "(between plateaus: R_xx large, electrons scatter)"}` + (x < 1 ? "<br>below ν = 1 only fractional plateaus (1/3, 2/5 ...) remain, not drawn here" : "");
    if (rd._s !== s) { rd._s = s; rd.innerHTML = s; }
  };
}

export default {
  id: "electricity", n: 7, color: "#ffd84d",
  title: "Electricity & circuits",
  short: "Electricity",
  hook: "Flip a switch and a whole room lights up at once, but the electrons behind it crawl slower than a snail. How?",
  edge: ["superconductors"],
  levels: {
    explorer: {
      big: "Electricity is a crowd of tiny electrons being pushed round a loop by a battery, and they only flow if the loop is complete.",
      analogy: "Think of a bicycle chain. The battery is the pedal, the chain is the wire, and the bulb is the wheel it drives. Push the pedal and the whole chain moves at once, even though each link moves only a little.",
      story: [
        "Everything electric starts with something very small: electrons. These are tiny specks of electric charge inside every atom. In a metal wire, some electrons are free to wander. A battery works like a pump. It pushes those free electrons round and round a loop, and that flowing is what we call an electric current.",
        "Look at the model. There is a loop of wire, a battery, a switch and two bulbs. When the switch is closed, the loop is complete and the electrons flow. Open the switch and you make a gap. The flow stops and the bulbs go dark. That is all a switch does: it opens or closes the loop.",
        "Now try the two ways of connecting the bulbs. Put them one after another, called series, and the electrons must squeeze through both bulbs, so they glow dim. Put them on side-by-side roads, called parallel, and each bulb gets its own full-strength push, so both glow bright. Your home is wired in parallel, so one broken bulb does not switch off the whole house.",
        "Here is the wow fact. The electrons in a wire drift slower than a snail, maybe a millimetre every few seconds. The light still comes on at once because the wire is already full of electrons, like a tube packed with marbles. Push one marble in at one end and another pops out of the far end straight away.",
      ],
      key: { label: "The rule of the loop", formula: "complete loop + a push → current flows", note: "No gap anywhere in the loop, and a battery to push, and the electrons flow. Break the loop anywhere and it stops everywhere." },
      tryIt: "Click the switch to open and close the loop, then flip between Series and Parallel. Watch how bright the bulbs get and how fast the blue electrons move.",
      quiz: [
        { q: "You open the switch in a simple loop. What happens?", options: ["The bulbs get brighter", "The loop is broken, so the electrons stop and the bulbs go dark", "Only the first bulb goes out", "The battery pushes harder"], answer: 1, why: "A gap anywhere stops the current in the whole loop." },
        { q: "Why do two bulbs glow brighter in parallel than in series?", options: ["Parallel bulbs are bigger", "Each bulb gets its own full push from the battery", "The electrons are heavier", "The wires are shorter"], answer: 1, why: "In series the push is shared. In parallel each branch gets the full push." },
        { q: "Why do lights come on the instant you flip a switch?", options: ["Electrons travel at the speed of light", "The electrons were already in the wire, so they all start moving together", "The bulb stores electricity", "Electrons come from the wall socket"], answer: 1, why: "The wire is already full of electrons, like a tube of marbles, so they all move together." },
        { q: "Why is a house wired in parallel?", options: ["It uses less wire", "One broken bulb does not stop the others", "Electricity likes branches", "Bulbs last longer"], answer: 1, why: "Each bulb sits on its own branch, so breaking one branch leaves the others complete." },
      ],
    },
    builder: {
      big: "Voltage pushes, resistance resists, and the current you get is the push divided by the resistance: I = V / R.",
      analogy: "Water in pipes: voltage is the water pressure, current is how many litres flow past each second, and resistance is how narrow and rough the pipe is. A skinnier pipe lets less through for the same pressure.",
      story: [
        "Three quantities run every circuit. Voltage V, in volts, is the push that the battery gives to each unit of charge: one volt means one joule of energy per coulomb. Current I, in amperes, is how much charge passes each second: one amp is one coulomb per second. Resistance R, in ohms, says how hard it is to push charge through a part. Georg Ohm found that for most metals they obey V = I × R.",
        "Worked example in the model. A 6 V battery drives two identical 10 Ω bulbs in series. The resistances add: R = 10 + 10 = 20 Ω. So I = 6 / 20 = 0.30 A, the same everywhere in the single loop. Each bulb gets V = 0.30 × 10 = 3 V, which is half of the battery, and burns P = I × V = 0.30 × 3 = 0.9 W.",
        "Now switch to parallel. Each bulb is connected straight across the 6 V, so each carries I = 6 / 10 = 0.60 A and burns 6 × 0.60 = 3.6 W, four times more power. The battery supplies 1.2 A in total. The two branches together act like a single 5 Ω resistor, which is less than either bulb because you gave the current two roads instead of one.",
        "This is why parallel bulbs glow bright but drain the battery four times faster. It is also why plugging too many gadgets into one socket is dangerous: each new branch adds current, and the thick wire in the wall can overheat. A fuse or circuit breaker is simply a weak link that breaks the loop before that happens.",
      ],
      key: { label: "Ohm's law and power", formula: "V = I · R    P = I · V = I² · R", note: "V in volts, I in amperes, R in ohms, P in watts. Series resistances add. Parallel branches share the voltage and their currents add." },
      tryIt: "Set the battery to 6 V and bulb R to 10 Ω and check the readout against the worked example. Then double V and watch the current and power change in series and in parallel.",
      quiz: [
        { q: "A 12 V battery is connected to a 4 Ω heater. What is the current?", options: ["3 A", "48 A", "0.33 A", "8 A"], answer: 0, why: "I = V / R = 12 / 4 = 3 A." },
        { q: "Two 10 Ω bulbs are in series on 6 V. What voltage does each bulb get?", options: ["6 V", "3 V", "12 V", "0.3 V"], answer: 1, why: "Equal resistors share the voltage equally: 3 V each." },
        { q: "Two identical bulbs are moved from series to parallel on the same battery. What happens to the current drawn from the battery?", options: ["It halves", "It stays the same", "It goes up four times", "It drops to zero"], answer: 2, why: "Series: R = 20 Ω, I = 0.3 A. Parallel: R = 5 Ω, I = 1.2 A. That is four times as much." },
        { q: "Power is P = I² R. If you double the current through a fixed resistor, the heat produced goes up by", options: ["2 times", "4 times", "8 times", "it stays the same"], answer: 1, why: "P depends on the square of I, so doubling I gives four times the power." },
      ],
    },
    scholar: {
      big: "Circuit laws are conservation laws: charge conservation gives the junction rule, a curl-free static electric field gives the loop rule, and a capacitor adds the time dependence e^(−t/RC).",
      analogy: "A capacitor charging through a resistor is like filling a tank through a narrow tap: the fuller the tank gets, the weaker the push, so the last bit takes longest. The curve is an exponential.",
      story: [
        "Microscopically (the Drude model), conduction electrons accelerate in the field E, scatter every τ_s on average, and settle at a drift velocity v_d = −(eτ_s/m)E. The current density is J = n(−e)v_d = σE with σ = ne²τ_s/m. For copper n ≈ 8.5×10²⁸ m⁻³, so 1 A through a 1 mm² wire gives v_d = I/(neA) ≈ 0.07 mm/s. Integrating J over the cross-section gives V = IR with R = ρL/A.",
        "Kirchhoff's rules are conservation laws in disguise. Steady current means ∇·J = 0 (charge conservation, ∂ρ/∂t = 0), so the currents at any junction sum to zero. A static field has ∇×E = 0, so ∮E·dl = 0 around any loop and the voltage rises and drops add to zero. N unknown currents then follow from N linear equations, which is why circuit analysis is linear algebra. Resistors in series add; in parallel their conductances add, so two equal bulbs give R/2.",
        "Add a capacitor and time enters. With charge q on the plates, R dq/dt + q/C = V, so q(t) = CV(1 − e^(−t/RC)) and I(t) = (V/R)e^(−t/RC). The time constant τ = RC is when the capacitor reaches 63% of V. Whatever R is, the battery delivers QV = CV², of which exactly half is stored as ½CV² and half is dissipated in R. The plot shows both curves.",
        "Two places where the lumped picture breaks. Energy does not flow inside the wire: the Poynting vector S = E × B / μ₀ carries it through the space around the wire and into the resistor from the sides. And when wire length approaches a wavelength, you must treat the line as a transmission line with characteristic impedance Z₀ = √(L′/C′), and the skin effect pushes AC current into a layer of depth δ = √(2ρ/ωμ).",
      ],
      key: { label: "RC charging", formula: "V_C(t) = V (1 − e^(−t/RC)),   I(t) = (V/R) e^(−t/RC)", note: "τ = RC has units of seconds (ohm times farad). After one τ the capacitor holds 63.2% of V, after five τ over 99%." },
      tryIt: "Change the capacitor and the series or parallel setting. Watch τ in the readout move, and check that the curve crosses 63% at the dashed line.",
      quiz: [
        { q: "In the Drude model, what sets the drift velocity?", options: ["The speed of light", "Acceleration by E balanced by scattering every τ_s", "The temperature only", "The battery size only"], answer: 1, why: "v_d = (eτ_s/m)E comes from acceleration between collisions." },
        { q: "A 1 kΩ resistor charges a 100 µF capacitor. What is τ?", options: ["0.1 s", "10 s", "1 ms", "100 s"], answer: 0, why: "τ = RC = 1000 × 100×10⁻⁶ = 0.1 s." },
        { q: "A capacitor is charged to V through a resistor from a battery. How much of the energy delivered by the battery is dissipated in the resistor?", options: ["None", "Half, whatever R is", "Depends on R", "All of it"], answer: 1, why: "The battery gives CV². Half is stored as ½CV² and the other half is lost as heat, independent of R." },
        { q: "Kirchhoff's loop rule follows from", options: ["∇·E = ρ/ε₀", "∇×E = 0 for static fields", "∇·B = 0", "F = ma"], answer: 1, why: "A curl-free field has zero line integral around a closed loop." },
      ],
    },
    frontier: {
      big: "Electrical standards are now defined by quantum effects, and the frontier is making them work at zero magnetic field while superconducting circuits turn whole circuits into quantum objects.",
      analogy: "A ruler that cannot stretch or wear: the quantum Hall plateau gives the same resistance in every lab on Earth because it counts only fundamental constants, like counting whole steps on a staircase.",
      story: [
        "In 1980 Klaus von Klitzing found that the Hall resistance of a 2D electron gas at low temperature and high field sits on plateaus R_xy = h/(νe²) with integer ν, reproducible at the parts-per-billion level whatever the sample. The origin is topological: filled Landau levels have an integer Chern number (Thouless, Kohmoto, Nightingale and den Nijs, 1982) and carry dissipationless chiral edge states. Nobel Prize 1985. Since the 2019 SI redefinition fixed h and e, R_K = h/e² = 25 812.807 Ω is exact, so this effect is how the ohm is realised.",
        "The practical cost is roughly 5 to 10 tesla and about 1 K. The quantum anomalous Hall effect (QAHE) in magnetic topological insulators such as Cr- or V-doped (Bi,Sb)₂Te₃ gives quantisation with no external field (first seen 2013). In a preprint of October 2024, Patel et al. (PTB and Würzburg) reported agreement with R_K at the 10⁻⁹ level without applied field: (4.4 ± 8.7) nΩ/Ω at about 34 mK. In August 2025 NIST described a prototype that realises voltage, resistance and current standards in one cryostat. Open issues: millikelvin operation, small critical currents, sample-to-sample reproducibility.",
        "Fractional versions are newer. In 2023 several groups reported fractional quantum anomalous Hall states in twisted MoTe₂ at zero field. Whether any such state hosts non-Abelian anyons, useful for topological qubits, is open and under debate.",
        "The 2025 Nobel Prize in Physics (Clarke, Devoret, Martinis) honoured experiments from 1984 to 1985 showing that a circuit variable, the phase across a Josephson junction, tunnels out of a metastable state and has quantised energy levels, even though the circuit is macroscopic. That is the physics behind superconducting qubits, where the open problem is now scaling error correction rather than showing quantum behaviour.",
      ],
      key: { label: "Quantum Hall resistance", formula: "R_xy = h / (ν e²),   R_K = h/e² ≈ 25 812.807 Ω", note: "ν is an integer (or special fraction) set by the topology of the filled bands. h and e are fixed by definition, so R_K is a defined number, and the plateau realises it." },
      tryIt: "Sweep B and watch R_xy lock onto plateaus while R_xx dips to zero. Raise the electron density n and see the plateaus move to higher fields.",
      quiz: [
        { q: "Why is the quantum Hall plateau a good resistance standard?", options: ["It is very large", "It depends only on h and e, not on the sample", "It needs no cooling", "It changes with temperature"], answer: 1, why: "R_K = h/e² is a combination of fundamental constants." },
        { q: "What is new about the quantum anomalous Hall effect?", options: ["It works with no applied magnetic field", "It works at room temperature", "It has no edge states", "It needs no sample"], answer: 0, why: "Magnetic order in the material replaces the external field, though millikelvin temperatures are still needed." },
        { q: "The 2025 Physics Nobel recognised what idea?", options: ["Quantum Hall plateaus", "Macroscopic quantum tunnelling in a superconducting circuit", "Neutrino mass", "The Higgs boson"], answer: 1, why: "Clarke, Devoret and Martinis showed a whole electric circuit can behave quantum mechanically." },
        { q: "Between two plateaus, what happens to R_xx?", options: ["It stays zero", "It peaks, because bulk states conduct and electrons scatter", "It becomes negative", "It equals R_K"], answer: 1, why: "On a plateau the bulk is gapped and R_xx ≈ 0; between plateaus the Fermi level crosses a Landau level and R_xx rises." },
      ],
    },
  },
  sources: [
    ["PhET: Circuit Construction Kit DC (University of Colorado)", "https://phet.colorado.edu/en/simulations/circuit-construction-kit-dc"],
    ["OpenStax University Physics Vol. 2: Current and Resistance", "https://openstax.org/books/university-physics-volume-2/pages/9-introduction"],
    ["Feynman Lectures Vol. II, Ch. 22: AC Circuits", "https://www.feynmanlectures.caltech.edu/II_22.html"],
    ["Nobel Prize in Physics 1985 (von Klitzing, quantum Hall effect)", "https://www.nobelprize.org/prizes/physics/1985/summary/"],
    ["Patel et al.: Zero external magnetic field quantum standard of resistance at the 10⁻⁹ level (arXiv, 2024)", "https://arxiv.org/abs/2410.13365"],
    ["NIST: all-in-one device realises electrical standards (2025)", "https://nist.gov/news-events/news/2025/08/all-one-nist-develops-single-device-realize-electrical-standards"],
    ["Nobel Prize in Physics 2025 (Clarke, Devoret, Martinis)", "https://www.nobelprize.org/prizes/physics/2025/summary/"],
  ],
  model(host, level) {
    return stage2d(host, api => (level === 3 ? hall(api) : circuit(api, level)));
  },
};
