import { stage3d, C, rnd, clamp, reduced } from "../kit.js";

// ── Water phase physics used by the model ───────────────────────
const TT = 273.16, PT = 611.657, TC = 647.096, PC = 22.064e6;
// Wagner-Pruss saturation pressure (IAPWS), valid from triple point to critical point.
function psat(T) {
  const tau = 1 - T / TC;
  const s = -7.85951783 * tau + 1.84408259 * tau ** 1.5 - 11.7866497 * tau ** 3 + 22.6807411 * tau ** 3.5 - 15.9618719 * tau ** 4 + 1.80122502 * tau ** 7.5;
  return PC * Math.exp((TC / T) * s);
}
const psub = T => PT * Math.exp(-6141 * (1 / T - 1 / TT));          // Clausius-Clapeyron, ΔH_sub ≈ 51 kJ/mol
const tmelt = P => TT - 7.4e-8 * (P - PT);                           // ice Ih melting line, slope ≈ −0.0074 K/atm
function phaseOf(T, P) {
  if (T >= TC && P >= PC) return "super";
  if (P < PT) return P > psub(Math.min(T, TT)) && T < TT ? "solid" : (T < TT && P >= psub(T) ? "solid" : "gas");
  if (T < tmelt(P)) return "solid";
  if (T < TC) return P >= psat(T) ? "liquid" : "gas";
  return "gas";
}

export default {
  id: "states-of-matter",
  num: 1,
  title: "States of matter",
  icon: "🧊",
  hook: "The ice in your drink, the water in your glass and the steam from a kettle are made of exactly the same tiny pieces. So what makes them so different?",
  analogy: "Think of a school hall full of children. In a solid they stand in neat rows, holding hands and fidgeting on the spot. In a liquid they let go and shuffle past each other, and in a gas the bell has rung and everyone is sprinting across the playground.",
  levels: {
    explorer: {
      title: "Same stuff, different dance",
      body: [
        "Everything around you is made of particles far too small to see. A single drop of water holds more of them than there are stars in our galaxy. Whether something is a solid, a liquid or a gas depends on how those particles are moving and how tightly they hold on to each other.",
        "In a <b>solid</b>, like an ice cube, the particles are packed close together in a pattern. They cannot move around, but they never sit perfectly still: they wiggle on the spot. That is why a solid keeps its own shape. In a <b>liquid</b>, like water, the particles are still close, but they can slide past each other. That is why water flows and takes the shape of its cup.",
        "In a <b>gas</b>, like steam, the particles are far apart and zoom about in every direction, bumping into each other and the walls. A gas spreads out to fill any space it is in. That is how you can smell cookies baking from the other side of the house.",
        "Heat is the secret switch. Warming something gives its particles more energy, so they wiggle harder until they break free: ice melts into water, then water boils into steam. Cooling does the opposite. Heat a gas enormously, as in lightning or the Sun, and the particles themselves get torn apart into a glowing fourth state called <b>plasma</b>.",
      ],
      key: [["Particles", "the tiny pieces everything is made of"], ["Solid", "particles locked in place, wiggling"], ["Liquid", "particles close but sliding past each other"], ["Gas", "particles far apart and zooming around"], ["Plasma", "a super hot glowing gas, like lightning"]],
      try: "Drag the temperature slider from freezing to boiling and watch the ice break apart, then press the lightning button to make plasma.",
      quiz: [
        { q: "Why does a solid keep its shape?", a: ["Its particles are locked in place and only wiggle", "Its particles are bigger", "Its particles do not move at all"], c: 0, why: "Solid particles are held in a pattern; they vibrate but cannot swap places." },
        { q: "What happens to particles when you heat them?", a: ["They shrink", "They move faster", "They turn into different particles"], c: 1, why: "Heat gives particles more energy, so they move and wiggle faster." },
        { q: "Which of these is a plasma?", a: ["A puddle", "Fog", "Lightning"], c: 2, why: "Lightning is so hot that particles are torn apart into charged pieces: that is plasma." },
      ],
    },
    builder: {
      title: "The particle model and changes of state",
      body: [
        "The <b>particle model</b> (also called kinetic theory) explains states of matter with three ideas: all matter is made of particles, the particles are always moving, and there are attractive forces between them. Temperature measures the average kinetic energy of the particles. At absolute zero, 0 K or −273.15 °C, they would have the least energy possible.",
        "Each change of state has a name. Solid to liquid is <b>melting</b>, liquid to gas is <b>boiling</b> or evaporation, and the reverse steps are <b>condensation</b> and <b>freezing</b>. Some solids skip the liquid stage: dry ice (solid carbon dioxide) turns straight into gas, which is called <b>sublimation</b>. The reverse, gas straight to solid, is deposition, which is how frost forms.",
        "While a substance melts or boils, its temperature stays constant even though you keep heating it. The energy is used to overcome the forces between particles rather than to speed them up. This hidden energy is called <b>latent heat</b>. A heating curve therefore has flat sections at the melting and boiling points.",
        "Worked example: how much energy melts 50 g of ice at 0 °C? The specific latent heat of fusion of water is 334 J/g, so E = m × L = 50 × 334 = 16 700 J, or 16.7 kJ. Boiling the same 50 g at 100 °C needs 50 × 2260 = 113 000 J, almost seven times more, because in boiling the particles must be pulled completely apart. A water molecule in room temperature air moves at about 600 m/s on average, faster than a jet airliner.",
      ],
      key: [["Kinetic energy", "energy of movement; higher temperature means faster particles"], ["Latent heat", "energy taken in or given out during a change of state, at constant temperature"], ["Sublimation", "solid turning directly into gas"], ["Absolute zero", "0 K (−273.15 °C), the lowest possible temperature"], ["Kelvin", "temperature in K = temperature in °C + 273.15"]],
      try: "Move the temperature slider through 273 K and 373 K and watch the readout: the particle speed changes smoothly, but the arrangement changes suddenly.",
      quiz: [
        { q: "Why does the temperature stay at 100 °C while water boils?", a: ["The thermometer stops working", "Energy goes into separating particles, not speeding them up", "Boiling water loses heat as fast as it gains it", "Steam is colder than water"], c: 1, why: "During a change of state the energy supplied is latent heat, used to break attractions." },
        { q: "How much energy melts 20 g of ice at 0 °C? (L = 334 J/g)", a: ["354 J", "16.7 J", "6680 J"], c: 2, why: "E = mL = 20 × 334 = 6680 J." },
        { q: "Frost forming directly from water vapour on a cold window is called…", a: ["Deposition", "Condensation", "Sublimation", "Freezing"], c: 0, why: "Gas going straight to solid is deposition, the reverse of sublimation." },
      ],
    },
    scholar: {
      title: "Intermolecular forces, kinetic theory and phase diagrams",
      body: [
        "Which phase wins is a competition between intermolecular attraction and thermal energy. The forces, from weakest to strongest for small molecules, are London dispersion forces (instantaneous induced dipoles, growing with polarisability), dipole–dipole interactions, and hydrogen bonds (X–H···Y with X, Y = N, O, F; roughly 10 to 40 kJ/mol). Water boils at 373 K while H₂S boils at 213 K purely because of hydrogen bonding. Kinetic theory links temperature to motion: the mean translational energy per molecule is (3/2)k_BT, giving v_rms = √(3RT/M).",
        "Real gases deviate from pV = nRT because molecules attract and occupy space. The van der Waals equation (p + an²/V²)(V − nb) = nRT captures both and, remarkably, predicts a critical point and liquid–gas coexistence. At equilibrium a phase is stable where its molar Gibbs energy is lowest; two phases coexist where μ is equal in both. The slope of any coexistence line obeys the Clapeyron equation dp/dT = ΔH/(TΔV), which for vaporisation (ideal vapour, negligible liquid volume) becomes Clausius–Clapeyron: d ln p / dT = ΔH_vap/(RT²).",
        "A phase diagram maps the stable phase against T and p. For one component, Gibbs' phase rule F = C − P + 2 gives two degrees of freedom inside a region, one along a line and zero at the triple point. Water's triple point is 273.16 K and 611.657 Pa; its critical point is 647.096 K and 22.064 MPa. Ice is less dense than liquid water, so ΔV of melting is negative and the melting line slopes backwards (about −0.0074 K per atm): pressure lowers the melting point slightly.",
        "Beyond the critical point the liquid–gas distinction vanishes and ΔH_vap falls to zero: the fluid is supercritical. Melting and boiling are first-order transitions (discontinuous enthalpy and volume, with latent heat), while the critical point is a continuous transition with diverging compressibility and critical opalescence. Plasma is not on this diagram: it appears when thermal energy becomes comparable to ionisation energies, thousands of kelvin and above.",
      ],
      key: [["Clapeyron equation", "dp/dT = ΔH/(TΔV): the slope of a coexistence line"], ["Phase rule", "F = C − P + 2 degrees of freedom"], ["Triple point", "unique T, p where solid, liquid and gas coexist"], ["Critical point", "end of the liquid–gas line; above it there is one fluid"], ["Hydrogen bond", "strong dipolar attraction X–H···Y involving N, O or F"]],
      try: "Use the pressure slider to drop below 611 Pa, then warm the ice: on the phase diagram the dot skips the liquid region and the solid sublimes.",
      quiz: [
        { q: "Why does water's solid–liquid line have a negative slope?", a: ["ΔH of fusion is negative", "Ice is less dense than water, so ΔV of melting is negative", "Water has a critical point", "Hydrogen bonds break on freezing"], c: 1, why: "By Clapeyron, dp/dT = ΔH/(TΔV); ΔH is positive and ΔV negative, so the slope is negative." },
        { q: "How many degrees of freedom does a pure substance have at its triple point?", a: ["2", "1", "0"], c: 2, why: "F = C − P + 2 = 1 − 3 + 2 = 0: T and p are both fixed." },
        { q: "What is v_rms for N₂ (M = 0.028 kg/mol) at 300 K?", a: ["About 517 m/s", "About 52 m/s", "About 5170 m/s"], c: 0, why: "√(3 × 8.314 × 300 / 0.028) ≈ 517 m/s." },
      ],
    },
    frontier: {
      title: "Exotic phases and open questions",
      body: [
        "Solid, liquid and gas are only the start. In 1995 Eric Cornell and Carl Wieman, and separately Wolfgang Ketterle, cooled dilute atomic gases to around 100 nanokelvin and made the first <b>Bose–Einstein condensates</b>, where a macroscopic fraction of bosons occupies a single quantum state (Nobel Prize 2001). NASA's Cold Atom Lab has produced condensates in orbit on the ISS since 2018. In 2019 groups in Pisa, Innsbruck and Stuttgart reported <b>supersolid</b> states in dipolar quantum gases: matter that is crystalline and superfluid at the same time.",
        "<b>Time crystals</b> break time-translation symmetry. Frank Wilczek's 2012 proposal of an equilibrium version was ruled out by no-go theorems, but periodically driven, many-body localised systems can show a discrete time crystal that responds at a multiple of the drive period. These were seen in trapped ions and diamond NV centres in 2017, and in 2021 on Google's Sycamore quantum processor (Mi et al., Nature 2022). Under extreme pressure water itself does strange things: <b>superionic ice</b>, with an oxygen lattice through which protons flow like a liquid, was confirmed by laser shock experiments at Livermore (Millot et al., Nature 2019) and may be common inside Uranus and Neptune.",
        "<b>Supercritical fluids</b> are now industrial tools. Supercritical CO₂ (above 304 K and 7.38 MPa) decaffeinates coffee and replaces organic solvents, and supercritical water is studied for waste destruction. Research has shown the supercritical region is not featureless: lines such as the Widom line and Frenkel line separate more liquid-like and more gas-like behaviour, though how sharp these crossovers are is still argued.",
        "The biggest open question is in water itself. In 1992 Poole, Sciortino, Essmann and Stanley proposed that deeply supercooled water has a liquid–liquid transition between high and low density liquids, ending in a second critical point near 220 K and of order 100 MPa. It sits in a 'no man's land' where water crystallises almost instantly. Simulations of realistic models support it (Debenedetti, Sciortino and Zerze, Science 2020), and ultrafast X-ray work on evaporatively cooled droplets (Kim et al., Science 2020) reported signatures in real water. Researchers are still debating whether the experiments truly reach equilibrium, so the question is not settled.",
      ],
      key: [["Bose–Einstein condensate", "bosons sharing one quantum state near absolute zero"], ["Time crystal", "a driven many-body phase that repeats in time at a different period from its drive"], ["Superionic ice", "solid oxygen lattice with liquid-like flowing protons"], ["Widom line", "a crossover line extending the liquid–gas boundary into the supercritical region"], ["Second critical point", "proposed end point of a liquid–liquid transition in supercooled water"]],
      try: "Use the preset buttons to jump to the triple point and into the supercritical region, then nudge temperature and pressure to watch the fluid change character without any boiling.",
      quiz: [
        { q: "What makes a discrete time crystal different from an ordinary driven system?", a: ["It never absorbs energy", "Its response locks to a multiple of the drive period, robustly", "It only exists at absolute zero", "It is a crystal that melts periodically"], c: 1, why: "Subharmonic, robust response to a periodic drive is the signature of a discrete time crystal." },
        { q: "Why is the liquid–liquid transition in water so hard to test?", a: ["It would occur in a 'no man's land' where water crystallises almost instantly", "It only happens above the critical point", "Water molecules are too small to image"], c: 0, why: "The predicted second critical point lies where supercooled water freezes very fast, so measurements must be ultrafast." },
        { q: "What is superionic ice?", a: ["Ice containing dissolved salts", "Ice cooled below 1 K", "A gas of water ions", "A solid oxygen lattice with mobile protons"], c: 3, why: "At high pressure and temperature the H⁺ ions diffuse through a fixed oxygen lattice." },
      ],
    },
  },
  sources: [
    ["OpenStax Chemistry 2e: Phase diagrams", "https://openstax.org/books/chemistry-2e/pages/10-4-phase-diagrams"],
    ["NIST Chemistry WebBook: Water", "https://webbook.nist.gov/cgi/cbook.cgi?ID=C7732185"],
    ["Nobel Prize in Physics 2001: Bose–Einstein condensation", "https://www.nobelprize.org/prizes/physics/2001/summary/"],
    ["Mi et al. (2022) Time-crystalline eigenstate order on a quantum processor, Nature", "https://www.nature.com/articles/s41586-021-04257-w"],
    ["Debenedetti, Sciortino & Zerze (2020) Second critical point in two realistic models of water, Science", "https://www.science.org/doi/10.1126/science.abb9796"],
    ["Millot et al. (2019) Nanosecond X-ray diffraction of shock-compressed superionic water ice, Nature", "https://www.nature.com/articles/s41586-019-1114-6"],
  ],
  model(host, level) {
    const adv = level === "scholar" || level === "frontier";
    return stage3d(host, ({ THREE, scene, camera, controls, ui }) => {
      const B = 2.2, R = 0.13;
      // box
      const box = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(B * 2, B * 2, B * 2)), new THREE.LineBasicMaterial({ color: C.ink, transparent: true, opacity: 0.35 }));
      scene.add(box);
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(B * 2, B * 2), new THREE.MeshBasicMaterial({ color: "#1d4a55", transparent: true, opacity: 0.5 }));
      floor.rotation.x = -Math.PI / 2; floor.position.y = -B; scene.add(floor);
      const glow = new THREE.PointLight(C.coral, 0, 12); glow.position.set(0, -B + 0.3, 0); scene.add(glow);

      // particles on a lattice
      const n = 7, N = n * n * n, sp = 0.42;
      const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(R, 14, 10), new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0.05 }), N);
      const elec = new THREE.InstancedMesh(new THREE.SphereGeometry(0.04, 6, 4), new THREE.MeshBasicMaterial({ color: C.gold }), N);
      scene.add(mesh, elec);
      const P = [], home = [];
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) {
        const h = new THREE.Vector3((i - (n - 1) / 2) * sp, -B + R + 0.05 + j * sp, (k - (n - 1) / 2) * sp);
        home.push(h);
        P.push({ x: h.clone(), v: new THREE.Vector3(), mode: "solid", delay: 0, u: Math.random(), ph: rnd(0, 6.28), col: new THREE.Color(C.sky) });
      }
      const E = P.map(() => ({ x: new THREE.Vector3(rnd(-B, B), rnd(-B, B), rnd(-B, B)), v: new THREE.Vector3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize() }));
      const COL = { solid: new THREE.Color(C.sky), liquid: new THREE.Color("#3f8cff"), gas: new THREE.Color(C.ink), super: new THREE.Color(C.lilac), plasma: new THREE.Color(C.pink) };

      // state
      let T = 250, Pr = 101325, plasma = false, phase = "solid";
      const m4 = new THREE.Matrix4(), tmp = new THREE.Vector3();
      const read = ui.readout();

      // phase diagram overlay (scholar, frontier)
      let pd = null, pctx = null;
      if (adv) {
        pd = document.createElement("canvas");
        pd.style.cssText = "inset:auto;left:12px;top:12px;width:270px;height:205px;pointer-events:none;border-radius:12px;";
        host.querySelector(".stagebox").append(pd);
        pd.width = 540; pd.height = 410; pctx = pd.getContext("2d"); pctx.scale(2, 2);
      }
      const TX0 = 200, TX1 = 720, LP0 = 0, LP1 = 8.3;
      function drawPD() {
        const g = pctx, W = 270, H = 205, L = 34, Rr = 8, Tp = 8, Bt = 26;
        const X = T => L + (T - TX0) / (TX1 - TX0) * (W - L - Rr), Y = p => Tp + (1 - (Math.log10(p) - LP0) / (LP1 - LP0)) * (H - Tp - Bt);
        g.clearRect(0, 0, W, H); g.fillStyle = "rgba(8,26,32,.85)"; g.beginPath(); g.roundRect(0, 0, W, H, 12); g.fill();
        // regions by sampling
        for (let px = L; px < W - Rr; px += 3) for (let py = Tp; py < H - Bt; py += 3) {
          const Tv = TX0 + (px - L) / (W - L - Rr) * (TX1 - TX0), pv = 10 ** (LP1 - (py - Tp) / (H - Tp - Bt) * (LP1 - LP0));
          const f = phaseOf(Tv, pv); g.fillStyle = { solid: "rgba(111,211,255,.22)", liquid: "rgba(63,140,255,.32)", gas: "rgba(243,236,224,.07)", super: "rgba(231,179,255,.22)" }[f];
          g.fillRect(px, py, 3, 3);
        }
        g.strokeStyle = C.ink; g.lineWidth = 1.4; g.beginPath();
        for (let t = TT; t <= TC; t += 3) g.lineTo(X(t), Y(psat(t))); g.stroke();
        g.beginPath(); for (let t = TX0; t <= TT; t += 2) g.lineTo(X(t), Y(psub(t))); g.stroke();
        g.beginPath(); g.moveTo(X(TT), Y(PT)); g.lineTo(X(tmelt(10 ** LP1)), Y(10 ** LP1)); g.stroke();
        g.fillStyle = C.gold; for (const [t, p] of [[TT, PT], [TC, PC]]) { g.beginPath(); g.arc(X(t), Y(p), 3, 0, 7); g.fill(); }
        g.font = "600 10px Inter Tight, system-ui"; g.fillStyle = C.dim;
        g.save(); g.translate(X(TT) - 6, Y(3e5)); g.rotate(-Math.PI / 2); g.fillText("solid", 0, 0); g.restore(); g.fillText("liquid", X(400), Y(3e7)); g.fillText("gas", X(500), Y(30)); g.fillText("supercritical", X(560), Y(1e8) + 4);
        g.fillStyle = C.gold; g.fillText("triple", X(TT) + 5, Y(PT) + 11); g.fillText("critical", X(TC) - 40, Y(PC) + 14);
        g.fillStyle = C.dim; g.fillText("T (K)", X(440), H - 10); g.fillText("200", L - 6, H - 12); g.fillText("700", X(700) - 8, H - 12);
        g.save(); g.translate(11, H / 2 + 20); g.rotate(-Math.PI / 2); g.fillText("log p (Pa)", 0, 0); g.restore();
        for (const e of [0, 2, 4, 6, 8]) g.fillText(String(e), L - 10, Y(10 ** e) + 3);
        const dx = X(clamp(T, TX0, TX1)), dy = Y(clamp(Pr, 1, 10 ** LP1));
        g.fillStyle = C.coral; g.strokeStyle = "#fff"; g.lineWidth = 1.5; g.beginPath(); g.arc(dx, dy, 5, 0, 7); g.fill(); g.stroke();
      }

      // controls
      const fmtP = p => p >= 1e6 ? (p / 1e6).toFixed(p >= 1e7 ? 0 : 1) + " MPa" : p >= 1e3 ? (p / 1e3).toFixed(p >= 1e4 ? 0 : 1) + " kPa" : p.toFixed(0) + " Pa";
      let tSl, pSl;
      if (level === "explorer") {
        tSl = ui.slider("Temperature", -60, 160, 1, -20, v => { T = v + 273.15; plasma = false; return `${v} °C`; });
      } else {
        tSl = ui.slider("Temperature", adv ? 200 : 180, adv ? 720 : 560, 1, 250, v => { T = v; plasma = false; return `${v} K (${(v - 273.15).toFixed(0)} °C)`; });
      }
      if (adv) {
        pSl = ui.slider("Pressure", 0, 8.3, 0.01, Math.log10(101325), v => { Pr = 10 ** v; return fmtP(Pr); });
      }
      if (!adv) ui.button("⚡ Zap into plasma", () => { plasma = true; });
      if (level === "frontier") {
        ui.toggle(["1 atm", "Triple point", "Low pressure", "Supercritical"], i => {
          const s = [[290, 101325], [273.16, 611.657], [250, 150], [680, 3e7]][i];
          tSl.set(Math.round(s[0])); pSl.set(Math.log10(s[1])); T = s[0];
        });
      }

      const words = {
        solid: ["Solid: the particles are locked in a pattern and wiggle on the spot.", "Solid: fixed lattice, particles vibrate about fixed positions."],
        liquid: ["Liquid: the particles are still close, but now they slide past each other.", "Liquid: close-packed but disordered, particles diffuse past each other."],
        gas: ["Gas: the particles are far apart and zoom about, filling the whole box.", "Gas: particles far apart, moving fast in straight lines between collisions."],
        super: ["", "Supercritical fluid: fills the box like a gas, dense like a liquid, no boiling."],
        plasma: ["Plasma: so hot that electrons (gold) are torn off the particles. It glows!", "Plasma: atoms ionised into positive ions and free electrons (gold)."],
      };

      return (t, dt) => {
        if (reduced) dt *= 0.5;
        // decide global phase
        let g;
        if (plasma) g = "plasma";
        else if (adv) g = phaseOf(T, Pr);
        else g = T < 273.15 ? "solid" : T < 373.15 ? "liquid" : "gas";
        if (g !== phase) { P.forEach(p => (p.delay = p.u * 1.4)); phase = g; }
        // evaporation fraction when liquid
        const Tm = adv ? tmelt(Pr) : 273.15, Tb = 373.15;
        const vapFrac = g === "liquid" ? clamp(0.015 + 0.12 * ((T - Tm) / Math.max(1, Tb - Tm)) ** 3, 0, 0.25) : 0;
        const speed = Math.sqrt(T / 300) * (plasma ? 4.5 : 2.2);
        const amp = 0.015 + 0.05 * clamp(T / 273, 0, 1.2);
        const liqTop = -B + 1.45;
        let counts = { solid: 0, liquid: 0, gas: 0 };
        for (let i = 0; i < N; i++) {
          const p = P[i];
          let want = g === "liquid" && p.u > 1 - vapFrac ? "gas" : g === "super" || g === "plasma" ? "gas" : g;
          if (p.mode !== want) { p.delay -= dt; if (p.delay <= 0) { p.mode = want; if (want === "gas") p.v.set(rnd(-1, 1), rnd(0.2, 1), rnd(-1, 1)).normalize().multiplyScalar(speed); } }
          counts[p.mode]++;
          if (p.mode === "solid") {
            const h = home[i];
            tmp.set(h.x + Math.sin(t * 9 + p.ph) * amp, h.y + Math.sin(t * 11 + p.ph * 2) * amp, h.z + Math.cos(t * 10 + p.ph) * amp);
            p.x.lerp(tmp, Math.min(1, dt * 3));
          } else if (p.mode === "liquid") {
            const s = Math.sqrt(T / 300) * 5;
            p.v.x += rnd(-1, 1) * s * dt * 6; p.v.y += (rnd(-1, 1) * s - 1.5) * dt * 6; p.v.z += rnd(-1, 1) * s * dt * 6;
            p.v.multiplyScalar(0.92); p.x.addScaledVector(p.v, dt);
            const lim = B - R;
            if (p.x.x > lim || p.x.x < -lim) { p.v.x *= -1; p.x.x = clamp(p.x.x, -lim, lim); }
            if (p.x.z > lim || p.x.z < -lim) { p.v.z *= -1; p.x.z = clamp(p.x.z, -lim, lim); }
            if (p.x.y < -B + R) { p.v.y = Math.abs(p.v.y); p.x.y = -B + R; }
            if (p.x.y > liqTop) { p.v.y = -Math.abs(p.v.y); p.x.y -= (p.x.y - liqTop) * Math.min(1, dt * 6); }
          } else {
            const cur = p.v.length(); if (cur < 0.01) p.v.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1));
            p.v.multiplyScalar(1 + (speed / Math.max(cur, 0.01) - 1) * Math.min(1, dt * 2));
            if (Math.random() < dt * 0.6) p.v.add(tmp.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(speed * 0.6));
            p.x.addScaledVector(p.v, dt);
            const lim = B - R;
            for (const ax of ["x", "y", "z"]) if (p.x[ax] > lim || p.x[ax] < -lim) { p.v[ax] *= -1; p.x[ax] = clamp(p.x[ax], -lim, lim); }
          }
          const target = p.mode === "solid" ? COL.solid : p.mode === "liquid" ? COL.liquid : g === "plasma" ? COL.plasma : g === "super" ? COL.super : COL.gas;
          p.col.lerp(target, Math.min(1, dt * 3));
          m4.makeTranslation(p.x.x, p.x.y, p.x.z); mesh.setMatrixAt(i, m4); mesh.setColorAt(i, p.col);
        }
        mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true;
        // electrons
        elec.visible = g === "plasma";
        if (elec.visible) for (let i = 0; i < N; i++) {
          const e = E[i]; e.x.addScaledVector(e.v, dt * 7);
          for (const ax of ["x", "y", "z"]) if (Math.abs(e.x[ax]) > B) { e.v[ax] *= -1; e.x[ax] = clamp(e.x[ax], -B, B); }
          m4.makeTranslation(e.x.x, e.x.y, e.x.z); elec.setMatrixAt(i, m4);
        }
        elec.instanceMatrix.needsUpdate = true;
        glow.intensity = g === "plasma" ? 6 + Math.sin(t * 20) * 2 : 0;
        // readout
        const w = words[g === "plasma" ? "plasma" : g];
        if (level === "explorer") read.textContent = w[0];
        else {
          const vr = Math.round(Math.sqrt(3 * 8.314 * T / 0.018));
          let s = `${w[1]} Water molecules: average speed ≈ ${vr} m/s.`;
          if (level === "builder" && g === "liquid") s += ` ${counts.gas} of ${N} particles have escaped by evaporation.`;
          if (adv) s += ` p = ${fmtP(Pr)}${g === "liquid" || g === "gas" ? `, vapour pressure at this T = ${T >= TT && T < TC ? fmtP(psat(T)) : "n/a"}` : ""}.`;
          read.textContent = s;
        }
        if (adv) drawPD();
      };
    }, { cam: [5.5, 3.2, 7.5] });
  },
};
