// Stars & their life cycle: a live HR diagram and a star whose mass decides its fate.
import { stage2d, C, clamp, text, rnd, reduced } from "../kit.js";

// ── simple stellar physics (main-sequence scalings, good to a factor of ~2)
const msLum = M => (M < 0.43 ? 0.23 * Math.pow(M, 2.3) : M < 2 ? Math.pow(M, 4) : M < 55 ? 1.4 * Math.pow(M, 3.5) : 32000 * M);
const msRad = M => (M < 1 ? Math.pow(M, 0.8) : Math.pow(M, 0.57));
const tempOf = (L, R) => 5772 * Math.pow(L / (R * R), 0.25);
const lifeGyr = M => 10 * Math.pow(M, -2.5);

const STOPS = [[2400, [255, 96, 52]], [3500, [255, 160, 90]], [5000, [255, 214, 160]], [5800, [255, 244, 228]], [7500, [240, 244, 255]], [10000, [200, 214, 255]], [30000, [150, 176, 255]]];
function tcol(T, a = 1) {
  let c = STOPS[0][1];
  if (T >= STOPS[STOPS.length - 1][0]) c = STOPS[STOPS.length - 1][1];
  else for (let i = 0; i < STOPS.length - 1; i++) if (T >= STOPS[i][0] && T < STOPS[i + 1][0]) {
    const f = (T - STOPS[i][0]) / (STOPS[i + 1][0] - STOPS[i][0]); c = STOPS[i][1].map((v, k) => v + (STOPS[i + 1][1][k] - v) * f);
  }
  return `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
}

// state of a star of mass M at life fraction f (0..1)
function stateAt(M, f) {
  const L0 = msLum(M), R0 = msRad(M);
  const big = M >= 8, tiny = M < 0.5;
  if (f < 0.8 || tiny && f < 0.95) {
    const g = f / 0.8, L = L0 * (1 + 0.6 * Math.min(1, g)), R = R0 * (1 + 0.25 * Math.min(1, g));
    return { L, R, T: tempOf(L, R), phase: "Main sequence", fuse: "hydrogen → helium in the core", kid: tiny ? "A small red dwarf, sipping its fuel very slowly" : "A grown-up star, calmly burning hydrogen" };
  }
  if (tiny) {
    const g = (f - 0.95) / 0.05, L = Math.max(1e-4, L0 * Math.pow(0.02, g)), R = 0.013;
    return { L, R, T: tempOf(L, R), phase: "Helium white dwarf (in the far future)", fuse: "no fusion, slowly cooling", kid: "So slow it outlives the universe's current age many times over", remnant: "wd" };
  }
  if (!big) {
    if (f < 0.85) { const g = (f - 0.8) / 0.05, T = 5772 * Math.pow(M, 0.5) * (1 - 0.35 * g) + 0, L = msLum(M) * (1.6 + 3 * g); const T2 = Math.max(4200, Math.min(T, 9000)); return { L, R: Math.sqrt(L) * Math.pow(5772 / T2, 2), T: T2, phase: "Subgiant", fuse: "hydrogen in a shell around a helium core", kid: "The core runs out of hydrogen and the star starts to swell" }; }
    if (f < 0.93) { const g = (f - 0.85) / 0.08, T = 4300 - 1100 * g, L = msLum(M) * 3 + (300 + 2000 * M) * g * g + 10 * g; return { L, R: Math.sqrt(L) * Math.pow(5772 / T, 2), T, phase: "Red giant", fuse: "hydrogen shell; then helium → carbon in the core", kid: "The star puffs up hundreds of times wider and turns red" }; }
    if (f < 0.97) { const g = (f - 0.93) / 0.04, T = 3200 - 300 * g, L = (2300 + 2000 * M) * (1 + 1.5 * g); return { L, R: Math.sqrt(L) * Math.pow(5772 / T, 2), T, phase: "Asymptotic giant branch", fuse: "helium and hydrogen shells; making carbon and s-process elements", kid: "It pulses and blows its outer layers into space" }; }
    if (f < 0.985) { const g = (f - 0.97) / 0.015, T = 3000 + 120000 * g * g, L = (2300 + 2000 * M) * 2.5 * (1 - 0.2 * g); return { L, R: Math.sqrt(L) * Math.pow(5772 / T, 2), T, phase: "Planetary nebula", fuse: "fusion switching off; hot core exposed", kid: "A glowing bubble of gas around a tiny hot core", nebula: g }; }
    const g = (f - 0.985) / 0.015, T = 100000 * Math.pow(0.08, g), R = 0.012, L = Math.pow(R, 2) * Math.pow(T / 5772, 4);
    return { L, R, T, phase: "White dwarf", fuse: "no fusion; an Earth-sized ember cooling for billions of years", kid: "What is left: a white-hot ball the size of Earth", remnant: "wd" };
  }
  // massive stars
  if (f < 0.9) { const g = (f - 0.8) / 0.1, T = tempOf(L0, R0) * (1 - 0.82 * g * g), L = L0 * (1.6 + 0.6 * g); const T2 = Math.max(3500, T); return { L, R: Math.sqrt(L) * Math.pow(5772 / T2, 2), T: T2, phase: g < 0.5 ? "Blue supergiant" : "Yellow supergiant", fuse: "hydrogen shell, helium core", kid: "A giant star crossing the sky map at top speed" }; }
  if (f < 0.97) { const g = (f - 0.9) / 0.07, T = 3500 - 200 * g, L = L0 * 2.4; return { L, R: Math.sqrt(L) * Math.pow(5772 / T, 2), T, phase: "Red supergiant", fuse: g < 0.5 ? "helium → carbon, then carbon → neon, oxygen" : "neon, oxygen, then silicon → iron in days", kid: "A monster star like Betelgeuse, wide enough to swallow Jupiter's orbit", shells: g }; }
  if (f < 0.985) { const g = (f - 0.97) / 0.015; return { L: L0 * 2.4 * (1 + 4e4 * Math.sin(Math.PI * Math.min(1, g * 1.2))), R: 50, T: 9000, phase: "Core-collapse supernova", fuse: "iron core collapses in under a second; a neutrino burst blasts the star apart", kid: "BOOM. For weeks it can outshine a whole galaxy", boom: g }; }
  const bh = M >= 22;
  return { L: 0, R: 0, T: 0, phase: bh ? "Black hole" : "Neutron star", fuse: bh ? "gravity wins completely; not even light escapes" : "a city-sized ball of neutrons spinning many times a second", kid: bh ? "A black hole: a hole in space with the mass of several Suns" : "A neutron star: a teaspoon would weigh a billion tonnes", remnant: bh ? "bh" : "ns" };
}

export default {
  id: "stars",
  title: "Stars & their life cycle",
  hook: "Every star is a giant ball of gas fighting its own gravity, and how heavy it is at birth decides whether it fades away quietly or explodes.",
  levels: {
    explorer: {
      story: [
        "A star is a huge ball of hot gas, mostly hydrogen. Its own weight squeezes the middle so hard that it gets hotter than 10 million degrees. There, tiny hydrogen particles smash together and join to make helium. Each crash gives off energy, and that energy is the starlight you see. Our Sun is a star, and it does this every second.",
        "Stars are born inside dark clouds of gas and dust called nebulas. Gravity pulls a clump together, it spins and heats up, and when the middle gets hot enough, it switches on. Leftover dust around the new star can clump into planets. That is how our own Earth got started about 4.6 billion years ago.",
        "Weight decides everything. Small red stars burn their fuel so slowly that they can shine for trillions of years. Stars like the Sun live about 10 billion years, then swell into red giants and puff their outer layers into a glowing bubble, leaving a tiny white dwarf. Really big stars live fast and die in a huge explosion called a supernova.",
        "Here is the best part. The carbon in your body, the oxygen you breathe and the iron in your blood were all made inside stars that died long ago. When they exploded or blew off their layers, they scattered those atoms through space. New stars and planets formed from that dust. You are made of star stuff.",
      ],
      analogy: "A star is like a campfire inside a pressure cooker. Gravity is the lid pushing in, the fire pushes out. A small fire burns slowly all night; a huge bonfire roars and is gone in an hour.",
      facts: [
        "The Sun could fit about 1.3 million Earths inside it.",
        "Light from the Sun's surface takes about 8 minutes to reach us.",
        "Most stars in the sky are small red dwarfs too faint to see without a telescope.",
        "A star's colour tells its temperature: red stars are coolest, blue stars are hottest.",
      ],
      quiz: [
        { q: "What powers a star like the Sun?", a: ["Burning coal and wood", "Hydrogen joining together to make helium", "Electricity from lightning"], c: 1, why: "Nuclear fusion in the core turns hydrogen into helium and releases energy." },
        { q: "Which kind of star lives the longest?", a: ["A huge blue star", "A star like the Sun", "A small red dwarf"], c: 2, why: "Small stars use their fuel very slowly, so they last for trillions of years." },
        { q: "What happens to a really massive star at the end?", a: ["It explodes as a supernova", "It turns into a planet", "It just stops shining at once"], c: 0, why: "Giant stars collapse and explode, leaving a neutron star or a black hole." },
      ],
    },
    builder: {
      story: [
        "Astronomers sort stars on a chart called the Hertzsprung-Russell diagram. Temperature goes along the bottom (hot on the left) and brightness goes up the side. About 90% of stars sit on a diagonal band called the main sequence, where they fuse hydrogen in their cores. Where a star sits on that band depends almost entirely on its mass.",
        "A star is in balance. Gravity pulls every layer inward, and the pressure of hot gas and light pushes outward. This is called hydrostatic equilibrium. If the core makes a bit more energy, the star expands and cools slightly, which slows fusion down. That built-in thermostat keeps stars like the Sun steady for billions of years.",
        "Heavier stars are not just a bit brighter, they are enormously brighter. A star with 10 times the Sun's mass shines roughly 3,000 to 10,000 times as bright. Because it burns fuel so much faster, it lives only about 20 to 30 million years instead of 10 billion. Mass is the master switch for a star's colour, size, brightness and lifetime.",
        "When hydrogen runs out in the core, the core shrinks and heats up while the outer layers swell. Sun-like stars become red giants, fuse helium into carbon, then shed their envelopes as planetary nebulas. Stars above about 8 solar masses fuse heavier and heavier elements up to iron, then the iron core collapses and the star explodes.",
      ],
      analogy: "The HR diagram is like a height and weight chart at a doctor's office. Most people fall along one band, and where you sit tells the doctor a lot about you. A star's spot on the chart tells astronomers its mass, age and stage of life.",
      facts: [
        "The Sun's core is about 15 million °C and turns about 600 million tonnes of hydrogen into helium every second.",
        "Spectral types run O, B, A, F, G, K, M from hottest to coolest. The Sun is a G2 star.",
        "Betelgeuse is a red supergiant about 700 times wider than the Sun.",
        "A white dwarf packs about half to one solar mass into a ball the size of Earth.",
      ],
      maths: [["L ≈ M³·⁵ (in Sun units)", "Double a star's mass and it shines about 11 times brighter."]],
      quiz: [
        { q: "On the HR diagram, where are the hottest stars?", a: ["On the right", "On the left", "At the bottom"], c: 1, why: "By tradition temperature increases to the left on the HR diagram." },
        { q: "What does 'hydrostatic equilibrium' mean for a star?", a: ["Gravity inward balances pressure outward", "The star is made of water", "The star stops spinning"], c: 0, why: "A stable star is a tug of war that neither side wins." },
        { q: "Why do massive stars live shorter lives?", a: ["They have less fuel", "They are made of different gas", "They burn fuel far faster than their extra fuel can make up for"], c: 2, why: "Luminosity rises roughly as M³·⁵ while fuel only rises as M, so lifetime falls steeply." },
      ],
    },
    scholar: {
      story: [
        "Stellar structure follows four coupled equations: hydrostatic equilibrium, mass continuity, energy generation and energy transport. Energy moves by radiation where the gas is transparent enough and by convection where the temperature gradient becomes too steep. The Sun is radiative in its inner 70% by radius and convective outside, which is why its surface shows boiling granules.",
        "In stars below about 1.3 solar masses, the proton-proton chain dominates hydrogen burning, with a rate scaling roughly as T⁴. In hotter, heavier stars the CNO cycle takes over, using carbon, nitrogen and oxygen as catalysts and scaling about as T¹⁶ to T²⁰. That steep dependence concentrates energy production in a small convective core.",
        "Combining mass-luminosity scaling with available fuel gives main-sequence lifetimes t ≈ 10 Gyr × (M/M☉)^(−2.5). After core hydrogen exhaustion, a low-mass star's helium core becomes electron-degenerate and ignites helium in a runaway helium flash. Higher-mass stars ignite helium quietly. Each later burning stage is shorter because heavier fuels release less energy per nucleon and neutrino losses climb.",
        "End states are set by degeneracy pressure. Electron degeneracy can hold up a white dwarf only below the Chandrasekhar mass of about 1.4 M☉. Above it, cores collapse until neutron degeneracy and the strong force halt them, forming neutron stars of 1.2 to about 2.3 M☉. Heavier remnants collapse into black holes.",
      ],
      analogy: "Each burning stage is like a family burning through savings in ever smaller notes: hydrogen lasts millions of years, helium hundreds of thousands, carbon centuries, oxygen months and silicon a single day.",
      facts: [
        "In a 25 M☉ star, silicon burning lasts about one day before the iron core collapses.",
        "About 99% of a core-collapse supernova's energy leaves as neutrinos, as seen from SN 1987A.",
        "Photons take somewhere around 100,000 years or more to random-walk out of the Sun's radiative zone.",
        "Iron-56 sits near the peak of the binding-energy curve, so fusing it absorbs energy instead of releasing it.",
      ],
      maths: [
        ["dP/dr = −G·M(r)·ρ / r²", "Hydrostatic equilibrium: pressure must fall outward fast enough to hold up the layers above."],
        ["L = 4π·R²·σ·T⁴", "Stefan–Boltzmann law: luminosity from radius and surface temperature. This places a star on the HR diagram."],
        ["t_MS ≈ 10 Gyr · (M/M☉)^(−2.5)", "Main-sequence lifetime from fuel ∝ M divided by burn rate ∝ M³·⁵."],
        ["M_Ch ≈ 1.4 M☉", "Chandrasekhar mass: the most electron degeneracy pressure can support."],
      ],
      quiz: [
        { q: "Which hydrogen-burning process dominates in stars much heavier than the Sun?", a: ["The proton-proton chain", "The CNO cycle", "The triple-alpha process"], c: 1, why: "The CNO cycle's steep temperature dependence makes it dominant in hotter cores." },
        { q: "What supports a white dwarf against gravity?", a: ["Electron degeneracy pressure", "Ongoing fusion", "Magnetic fields"], c: 0, why: "White dwarfs have no fusion; quantum degeneracy of electrons holds them up below about 1.4 M☉." },
        { q: "Using t ≈ 10 Gyr·M^(−2.5), roughly how long does a 4 M☉ star live?", a: ["About 2.5 billion years", "About 40 billion years", "About 300 million years"], c: 2, why: "4^2.5 = 32, so 10 Gyr / 32 ≈ 0.3 Gyr." },
      ],
    },
    frontier: {
      story: [
        "Betelgeuse's Great Dimming of 2019–2020, when it lost about two-thirds of its visible brightness, turned out to be a dust cloud condensing from a huge burst of surface gas, not a sign of imminent explosion. Its roughly 6-year brightness cycle was then linked to a predicted companion star, and in 2025 astronomers reported imaging that faint companion, nicknamed Siwarha, using speckle imaging with the Gemini North telescope.",
        "How massive stars actually explode is still being worked out. Simple models of core collapse stall: the outgoing shock loses energy and stops. Modern 3D simulations show that neutrino heating, turbulence and sloshing instabilities can revive the shock, and many models now explode. Matching observed explosion energies, nickel masses and neutron-star kicks across the full range of progenitors remains an active problem.",
        "Where the heaviest elements come from was transformed by the neutron-star merger GW170817 in 2017, whose kilonova showed signatures of rapid neutron capture (r-process) material. JWST spectra of the kilonova after GRB 230307A in 2023 found tellurium. Whether mergers alone can explain r-process elements in the oldest stars, or whether rare collapsar or magnetar-driven supernovae also contribute, is debated.",
        "Other frontiers: most massive stars live in binaries that strip, merge or feed each other, rewriting single-star tracks; the black-hole mass gap from pair-instability supernovae is being tested by gravitational-wave events such as GW231123; and JWST is finding enormous early star formation, possibly with very top-heavy initial mass functions, within a few hundred million years of the Big Bang.",
      ],
      analogy: "Modelling a supernova is like predicting whether a pot lid blows off when the pressure is right on the edge: tiny swirls of turbulence and neutrinos decide between a fizzle and an explosion.",
      facts: [
        "Over 70% of O-type stars are thought to interact with a companion during their lives (Sana et al. 2012).",
        "The 2017 kilonova AT2017gfo likely made several Earth masses of r-process elements.",
        "The Vera C. Rubin Observatory's LSST is expected to catch thousands of supernovae per night once fully running.",
        "IceCube and Super-Kamiokande stand ready to catch roughly thousands of neutrinos from the next galactic supernova.",
      ],
      maths: [
        ["E_ν ≈ G·M_NS² / R_NS ≈ 3×10⁴⁶ J", "Gravitational binding energy released by forming a neutron star, carried off mostly by neutrinos."],
        ["dM/dm(M) ∝ M^(−2.35)", "Salpeter initial mass function: how many stars of each mass are born. Whether it holds in the early universe is open."],
        ["τ_KH = G·M² / (R·L)", "Kelvin–Helmholtz timescale: how long gravity alone could power a star (about 30 Myr for the Sun)."],
      ],
      open: [
        "What exactly revives the stalled shock in core-collapse supernovae, and which stars fail to explode and simply vanish into black holes?",
        "Do neutron-star mergers make enough r-process elements fast enough to explain the oldest metal-poor stars?",
        "How does binary interaction change the population of supernovae, black holes and gravitational-wave sources?",
        "Was the initial mass function top-heavy in the first galaxies seen by JWST?",
      ],
      quiz: [
        { q: "What caused Betelgeuse's Great Dimming in 2019–2020?", a: ["A dust cloud from an outburst of surface material", "The start of a supernova", "A planet passing in front"], c: 0, why: "Hubble and VLT observations showed ejected gas cooled into dust, temporarily blocking light." },
        { q: "Which 2017 event confirmed neutron-star mergers make heavy r-process elements?", a: ["SN 1987A", "GW170817 and its kilonova", "The Crab Nebula's birth"], c: 1, why: "The kilonova's light showed the fingerprints of freshly made heavy elements." },
        { q: "In core-collapse simulations, what mainly helps revive the stalled shock?", a: ["Radio waves", "Dark matter annihilation", "Neutrino heating aided by turbulence"], c: 2, why: "Neutrinos deposit energy behind the shock, and 3D turbulence makes this more effective." },
      ],
    },
  },
  sources: [
    ["NASA: Stars, how they form and evolve", "https://science.nasa.gov/universe/stars/"],
    ["ESA: The life cycle of stars (Hubble)", "https://esahubble.org/science/stars/"],
    ["NASA Hubble: The Great Dimming of Betelgeuse explained", "https://science.nasa.gov/missions/hubble/hubble-finds-that-betelgeuses-mysterious-dimming-is-due-to-a-traumatic-outburst/"],
    ["NASA JPL: NASA scientist finds predicted companion star to Betelgeuse (2025)", "https://jpl.nasa.gov/news/nasa-scientist-finds-predicted-companion-star-to-betelgeuse/"],
    ["NASA Webb: Heavy element tellurium found in a kilonova (2023)", "https://science.nasa.gov/missions/webb/nasas-webb-makes-first-detection-of-heavy-element-from-star-merger/"],
    ["Britannica: Hertzsprung-Russell diagram", "https://www.britannica.com/science/Hertzsprung-Russell-diagram"],
    ["Janka, Explosion mechanisms of core-collapse supernovae (Annual Review)", "https://www.annualreviews.org/doi/10.1146/annurev-nucl-102711-094901"],
  ],

  model(host, level) {
    return stage2d(host, api => {
      const { ctx, ui } = api;
      let M = 1, f = 0.3, playing = !reduced, speed = 0.05, flashT = 0;
      // background population for the HR diagram
      const pop = [];
      for (let i = 0; i < 260; i++) { const m = Math.exp(rnd(Math.log(0.12), Math.log(40))) ; const s = stateAt(m, rnd(0, 0.78)); pop.push([s.T * Math.exp(rnd(-0.05, 0.05)), s.L * Math.exp(rnd(-0.3, 0.3))]); }
      for (let i = 0; i < 40; i++) { const T = rnd(3300, 5000); pop.push([T, Math.exp(rnd(Math.log(30), Math.log(3000)))]); }
      for (let i = 0; i < 25; i++) { const T = rnd(6000, 30000); pop.push([T, 1e-4 * Math.pow(T / 6000, 4) * rnd(0.5, 2)]); }
      const trail = [];
      const massSl = ui.slider("Birth mass", 0, 100, 1, 50, v => {
        M = +Math.exp(Math.log(0.15) + (Math.log(40) - Math.log(0.15)) * v / 100).toPrecision(2); trail.length = 0; f = Math.min(f, 0.3);
        return M + " × Sun";
      });
      let internal = false;
      const lifeSl = ui.slider("Life", 0, 1000, 1, 300, v => { if (!internal) { f = v / 1000; if (!playing) trail.length = 0; } return Math.round(f * 100) + "%"; });
      const pb = ui.button(playing ? "Pause" : "Play life", b => { playing = !playing; if (playing && f >= 0.999) { f = 0; trail.length = 0; } b.textContent = playing ? "Pause" : "Play life"; });
      ui.button("Sun", () => { massSl.set(Math.round(100 * (Math.log(1) - Math.log(0.15)) / (Math.log(40) - Math.log(0.15)))); });
      ui.button("Betelgeuse-like", () => { massSl.set(Math.round(100 * (Math.log(18) - Math.log(0.15)) / (Math.log(40) - Math.log(0.15)))); });
      const out = ui.readout();
      // map T, L to HR coords
      const lt0 = Math.log10(40000), lt1 = Math.log10(2300), ll0 = -4.5, ll1 = 6.3;
      let hr = { x: 0, y: 0, w: 0, h: 0 };
      const hx = T => hr.x + (lt0 - Math.log10(clamp(T, 2300, 40000))) / (lt0 - lt1) * hr.w;
      const hy = L => hr.y + hr.h - (clamp(Math.log10(Math.max(L, 1e-5)), ll0, ll1) - ll0) / (ll1 - ll0) * hr.h;
      const stars = Array.from({ length: 120 }, () => [Math.random(), Math.random(), Math.random()]);
      let lastPhase = "";
      return (t, dt) => {
        const { w, h } = api;
        if (playing) {
          const s0 = stateAt(M, f), slow = s0.phase === "Main sequence" ? 1 : 0.18;
          f = Math.min(1, f + dt * speed * slow); internal = true; lifeSl.set(Math.round(f * 1000)); internal = false;
          if (f >= 1) { playing = false; pb.textContent = "Play again"; }
        }
        const s = stateAt(M, f);
        if (s.phase !== lastPhase && s.phase === "Core-collapse supernova") flashT = 1;
        lastPhase = s.phase;
        ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
        stars.forEach(([a, b, c]) => { ctx.fillStyle = `rgba(243,236,224,${0.15 + 0.35 * c * (0.7 + 0.3 * Math.sin(t * 2 + a * 40))})`; ctx.fillRect(a * w, b * h, 1.2, 1.2); });
        const wide = w > h * 1.15;
        hr = wide ? { x: 54, y: 28, w: w * 0.54 - 70, h: h - 70 } : { x: 54, y: h * 0.45 + 10, w: w - 74, h: h * 0.55 - 50 };
        const sv = wide ? { x: w * 0.54, y: 0, w: w * 0.46, h } : { x: 0, y: 0, w, h: h * 0.45 };
        // HR diagram
        ctx.strokeStyle = C.faint; ctx.lineWidth = 1; ctx.strokeRect(hr.x, hr.y, hr.w, hr.h);
        const grd = ctx.createLinearGradient(hr.x, 0, hr.x + hr.w, 0);
        grd.addColorStop(0, "rgba(150,176,255,.10)"); grd.addColorStop(0.5, "rgba(255,244,228,.06)"); grd.addColorStop(1, "rgba(255,96,52,.10)");
        ctx.fillStyle = grd; ctx.fillRect(hr.x, hr.y, hr.w, hr.h);
        pop.forEach(([T, L]) => { ctx.fillStyle = tcol(T, 0.55); ctx.beginPath(); ctx.arc(hx(T), hy(L), 1.8, 0, 7); ctx.fill(); });
        const lab = (s2, x, y, al = "left") => text(ctx, s2, x, y, { size: 11, color: C.dim, align: al });
        lab(level >= 1 ? "Main sequence (hydrogen burning)" : "Main sequence", hx(9000) , hy(4), "left");
        lab("Giants", hx(4200), hy(400), "center"); lab("Supergiants", hx(8000), hy(3e5), "center"); lab("White dwarfs", hx(14000), hy(2e-4), "center");
        text(ctx, level >= 1 ? "← hotter    Surface temperature (K)    cooler →" : "← hotter          colour          cooler →", hr.x + hr.w / 2, hr.y + hr.h + 18, { size: 11, color: C.dim, align: "center" });
        ctx.save(); ctx.translate(hr.x - 12, hr.y + hr.h / 2); ctx.rotate(-Math.PI / 2); text(ctx, level >= 1 ? "Luminosity (Sun = 1)" : "brightness", 0, 0, { size: 11, color: C.dim, align: "center" }); ctx.restore();
        if (level >= 1) {
          [[30000, "30,000"], [10000, "10,000"], [6000, "6,000"], [3000, "3,000"]].forEach(([T, l]) => text(ctx, l, hx(T), hr.y + hr.h + 32, { size: 10, color: C.dim, align: "center" }));
          [[-4, "10⁻⁴"], [-2, "0.01"], [0, "1"], [2, "100"], [4, "10⁴"], [6, "10⁶"]].forEach(([e, l]) => text(ctx, l, hr.x - 4, hy(Math.pow(10, e)) + 3, { size: 10, color: C.dim, align: "right" }));
        }
        // the Sun marker
        ctx.strokeStyle = "rgba(255,207,90,.6)"; ctx.beginPath(); ctx.arc(hx(5772), hy(1), 5, 0, 7); ctx.stroke(); lab("Sun", hx(5772) + 8, hy(1) + 4);
        // track
        if (s.L > 0 && s.phase !== "Core-collapse supernova") { const pt = [hx(s.T), hy(s.L)]; const lp = trail[trail.length - 1]; if (!lp || Math.hypot(lp[0] - pt[0], lp[1] - pt[1]) > 1.5) trail.push(pt); }
        if (trail.length > 1) { ctx.strokeStyle = C.gold; ctx.lineWidth = 2; ctx.beginPath(); trail.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); }
        if (s.L > 0 && s.phase !== "Core-collapse supernova") {
          const x = hx(s.T), y = hy(s.L); ctx.fillStyle = tcol(s.T); ctx.shadowColor = tcol(s.T); ctx.shadowBlur = 14; ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
        }
        // star view
        const cx = sv.x + sv.w / 2, cy = sv.y + sv.h * 0.48, maxR = Math.min(sv.w, sv.h) * 0.36;
        const rDraw = s.R > 0 ? clamp(maxR * (0.18 + 0.82 * (Math.log10(s.R) + 2.2) / 5.4), 3, maxR) : 0;
        if (s.remnant === "wd") {
          ctx.fillStyle = tcol(s.T); ctx.shadowColor = tcol(s.T); ctx.shadowBlur = 30; ctx.beginPath(); ctx.arc(cx, cy, 7, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
        } else if (s.remnant === "ns") {
          ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * 3);
          const bg = ctx.createLinearGradient(0, -maxR, 0, maxR); bg.addColorStop(0, "rgba(111,211,255,0)"); bg.addColorStop(0.5, "rgba(111,211,255,.5)"); bg.addColorStop(1, "rgba(111,211,255,0)");
          ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-10, -maxR); ctx.lineTo(10, -maxR); ctx.closePath(); ctx.moveTo(0, 0); ctx.lineTo(-10, maxR); ctx.lineTo(10, maxR); ctx.fill(); ctx.restore();
          ctx.fillStyle = "#dff4ff"; ctx.shadowColor = C.sky; ctx.shadowBlur = 25; ctx.beginPath(); ctx.arc(cx, cy, 5, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
        } else if (s.remnant === "bh") {
          ctx.save(); ctx.translate(cx, cy); ctx.scale(1, 0.35);
          for (let k = 0; k < 3; k++) { ctx.strokeStyle = `rgba(255,${160 + k * 30},90,${0.6 - k * 0.15})`; ctx.lineWidth = 6 - k * 1.5; ctx.beginPath(); ctx.arc(0, 0, maxR * (0.45 + k * 0.15), 0, 7); ctx.stroke(); }
          ctx.restore(); ctx.strokeStyle = "rgba(255,200,120,.7)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, maxR * 0.24, 0, 7); ctx.stroke();
          ctx.fillStyle = "#000"; ctx.beginPath(); ctx.arc(cx, cy, maxR * 0.22, 0, 7); ctx.fill();
        } else if (s.boom !== undefined) {
          const g = s.boom, rr = maxR * (0.2 + 1.2 * g);
          const rg = ctx.createRadialGradient(cx, cy, 0, cx, cy, rr); rg.addColorStop(0, `rgba(255,255,255,${1 - g * 0.6})`); rg.addColorStop(0.3, `rgba(200,220,255,${0.8 - g * 0.5})`); rg.addColorStop(0.75, `rgba(255,122,87,${0.5 - g * 0.3})`); rg.addColorStop(1, "rgba(255,122,87,0)");
          ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(cx, cy, rr, 0, 7); ctx.fill();
        } else {
          const glow = ctx.createRadialGradient(cx, cy, rDraw * 0.6, cx, cy, rDraw * 1.9); glow.addColorStop(0, tcol(s.T, 0.35)); glow.addColorStop(1, tcol(s.T, 0));
          ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cy, rDraw * 1.9, 0, 7); ctx.fill();
          const body = ctx.createRadialGradient(cx - rDraw * 0.2, cy - rDraw * 0.2, rDraw * 0.1, cx, cy, rDraw); body.addColorStop(0, tcol(s.T * 1.1)); body.addColorStop(0.85, tcol(s.T)); body.addColorStop(1, tcol(s.T * 0.75, 0.9));
          ctx.fillStyle = body; ctx.beginPath(); ctx.arc(cx, cy, rDraw, 0, 7); ctx.fill();
          if (rDraw > 30) for (let k = 0; k < 26; k++) { const a = k * 2.39 + t * 0.05, rr = rDraw * Math.sqrt((k * 0.37) % 1) * 0.9; ctx.fillStyle = `rgba(0,0,0,${0.06 + 0.04 * Math.sin(t * 2 + k)})`; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, rDraw * 0.12, 0, 7); ctx.fill(); }
          // frontier: onion-shell cutaway for massive stars late in life
          if (level >= 3 && s.shells !== undefined) {
            const layers = [["H", "#ff9a6b"], ["He", "#ffcf5a"], ["C", "#8be08b"], ["Ne", "#6fd3ff"], ["O", "#e7b3ff"], ["Si", "#ff9ec7"], ["Fe", "#9aa4b1"]];
            const n = 2 + Math.floor(s.shells * 5.99);
            ctx.save(); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, rDraw, -Math.PI / 2, 0); ctx.closePath(); ctx.clip();
            for (let k = 0; k < n; k++) { const rr = rDraw * (0.55 - k * 0.075); ctx.fillStyle = layers[k][1]; ctx.beginPath(); ctx.arc(cx, cy, rr, 0, 7); ctx.fill(); }
            ctx.restore();
            for (let k = 0; k < n; k++) text(ctx, layers[k][0], cx + rDraw * (0.55 - k * 0.075) * 0.72 - 4, cy - rDraw * (0.55 - k * 0.075) * 0.72 + 12, { size: 10, color: "#13262c", weight: 700 });
          }
        }
        if (s.nebula !== undefined) {
          const g = s.nebula; for (let k = 0; k < 3; k++) { const rr = maxR * (0.3 + g * 0.8 + k * 0.08); ctx.strokeStyle = [`rgba(111,211,255,${0.5 - g * 0.2})`, `rgba(255,158,199,${0.45 - g * 0.2})`, `rgba(139,224,139,${0.35 - g * 0.15})`][k]; ctx.lineWidth = 8 - k * 2; ctx.beginPath(); ctx.ellipse(cx, cy, rr, rr * 0.8, 0.4, 0, 7); ctx.stroke(); }
        }
        if (flashT > 0) { ctx.fillStyle = `rgba(255,255,255,${flashT * 0.7})`; ctx.fillRect(0, 0, w, h); flashT = Math.max(0, flashT - dt * 1.5); }
        text(ctx, s.phase, cx, sv.y + sv.h - (wide ? 70 : 26), { size: 16, color: C.ink, align: "center", weight: 700 });
        if (wide) text(ctx, s.kid, cx, sv.y + sv.h - 48, { size: 12, color: C.dim, align: "center" });
        // readout
        const life = lifeGyr(M), lifeTxt = life >= 1 ? `${(+life.toPrecision(2)).toLocaleString()} billion years` : `${Math.round(life * 1000).toLocaleString()} million years`;
        let html = `<b>${s.phase}.</b> ${s.kid}.`;
        if (level >= 1 && s.L > 0) html += `<br>Brightness ${s.L >= 10 ? Math.round(s.L).toLocaleString() : s.L.toPrecision(2)} × Sun · width ${s.R >= 10 ? Math.round(s.R) : s.R.toPrecision(2)} × Sun · surface ${Math.round(s.T / 10) * 10 >= 1000 ? (Math.round(s.T / 100) * 100).toLocaleString() : Math.round(s.T)} K`;
        if (level >= 1) html += `<br>Main-sequence life for ${M} × Sun: about ${lifeTxt}.`;
        if (level >= 2) html += `<br>Core: ${s.fuse}. L ≈ M³·⁵ ⇒ ${Math.round(msLum(M) >= 10 ? msLum(M) : msLum(M) * 100) / (msLum(M) >= 10 ? 1 : 100)} L☉ on the main sequence. Fate: ${M < 0.5 ? "helium white dwarf" : M < 8 ? "carbon-oxygen white dwarf" : M < 22 ? "neutron star" : "black hole (if it does not lose too much mass)"}.`;
        if (level >= 3) html += `<br>${M >= 8 ? "Watch the red supergiant: the cutaway shows onion shells H, He, C, Ne, O, Si around an iron core that collapses in about a second." : M >= 0.5 ? "AGB stars make about half the elements heavier than iron by the slow neutron-capture s-process and seed galaxies with carbon dust." : "Red dwarfs below about 0.25 M☉ are fully convective and stay on the main sequence for trillions of years."}`;
        out.innerHTML = html;
      };
    });
  },
};
