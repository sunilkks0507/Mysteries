// Topic 13: Particle physics & the Standard Model.
// Model: Standard Model chart, collider event display (tracks curl in a magnetic field),
// Feynman diagrams (scholar) and a Higgs → 4 lepton mass peak (frontier).
import { stage2d, C, rnd, clamp, text, arrow, fmt } from "../kit.js";

// [symbol, name, mass, charge, spin, kind, col, row, blurb]
const P = [
  ["u", "up quark", "2.2 MeV", "+2/3", "1/2", "quark", 0, 0, "Two ups and a down make a proton."],
  ["c", "charm quark", "1.27 GeV", "+2/3", "1/2", "quark", 1, 0, "A heavier cousin of the up quark, found in 1974."],
  ["t", "top quark", "172.6 GeV", "+2/3", "1/2", "quark", 2, 0, "As heavy as a gold atom, and gone in 10⁻²⁵ s."],
  ["d", "down quark", "4.7 MeV", "−1/3", "1/2", "quark", 0, 1, "One up and two downs make a neutron."],
  ["s", "strange quark", "93 MeV", "−1/3", "1/2", "quark", 1, 1, "Found in cosmic-ray tracks in 1947."],
  ["b", "bottom quark", "4.18 GeV", "−1/3", "1/2", "quark", 2, 1, "Makes B mesons, a great lab for matter vs antimatter."],
  ["e", "electron", "0.511 MeV", "−1", "1/2", "lepton", 0, 2, "Orbits nuclei. Carries all of chemistry."],
  ["μ", "muon", "105.7 MeV", "−1", "1/2", "lepton", 1, 2, "A heavy electron that lives 2.2 millionths of a second."],
  ["τ", "tau", "1.777 GeV", "−1", "1/2", "lepton", 2, 2, "The heaviest lepton. Decays almost at once."],
  ["νe", "electron neutrino", "< 0.45 eV", "0", "1/2", "lepton", 0, 3, "Ghostly: trillions pass through you every second."],
  ["νμ", "muon neutrino", "tiny, not 0", "0", "1/2", "lepton", 1, 3, "Neutrinos change flavour as they fly."],
  ["ντ", "tau neutrino", "tiny, not 0", "0", "1/2", "lepton", 2, 3, "Seen directly in 2000 at Fermilab."],
  ["g", "gluon", "0", "0", "1", "boson", 3, 0, "Carries the strong force. Glues quarks together."],
  ["γ", "photon", "0", "0", "1", "boson", 3, 1, "Particle of light. Carries electromagnetism."],
  ["Z", "Z boson", "91.19 GeV", "0", "1", "boson", 3, 2, "Neutral weak force carrier."],
  ["W", "W boson", "80.37 GeV", "±1", "1", "boson", 3, 3, "Charged weak carrier. Lets one quark change into another."],
  ["H", "Higgs boson", "125.2 GeV", "0", "0", "higgs", 4, 0, "A ripple of the Higgs field, found at CERN in 2012."],
];
const KIND = { quark: C.coral, lepton: C.sky, boson: C.gold, higgs: C.pink };
const MASSES = [["electron", 0.000511], ["muon", 0.1057], ["tau", 1.777], ["charm quark", 1.27], ["bottom quark", 4.18], ["W boson", 80.37], ["Z boson", 91.19], ["Higgs", 125.2], ["top quark", 172.6]];

const L = (big, analogy, story, key, tryIt, quiz) => ({ big, analogy, story, key, tryIt, quiz });

export default {
  id: "particles", n: 13, color: "#ff9ec7",
  title: "Particle physics & the Standard Model",
  short: "Particles",
  hook: "Smash two beams together and watch the universe's smallest building blocks fly out like sparks.",
  edge: ["antimatter", "gluon", "dark-matter"],
  levels: {
    explorer: L(
      "Everything is made from a short list of tiny particles, and a few more particles carry the forces between them.",
      "Think of the particle chart as a box of Lego. Only a handful of brick types exist, but they snap together into stars, oceans and you.",
      [
        "Cut a piece of chalk in half again and again, and you reach atoms. Inside an atom is a nucleus, and inside that are protons and neutrons. Inside those are even smaller specks called quarks. Quarks and electrons seem to be the end of the line.",
        "The Standard Model is the chart of all the known particles. It is like the periodic table, but for the very smallest things. There are 12 matter particles: six quarks and six leptons. The electron is a lepton. So is the ghostly neutrino: trillions pass through you every second.",
        "Forces work by passing messenger particles back and forth. Light and magnets use photons. The gluon glues quarks together inside a proton. The W and Z carry the weak force, which makes some atoms radioactive. The Higgs is special: it is a ripple in an invisible field that gives particles their mass.",
        "How do we find them? We build a giant racetrack. The Large Hadron Collider at CERN is a ring 27 kilometres around, under France and Switzerland. It sends two beams of protons round in opposite directions and smashes them head-on. Their energy turns into brand new particles, just like E = mc² says it can. Giant detectors, like huge cameras, photograph the crash. A strong magnet bends every track, so you can tell which way each particle was charged.",
        "Wow fact: the Higgs was predicted in 1964 and found in 2012. Physicists searched for 48 years.",
      ],
      { label: "The idea in a sentence", formula: "energy → new particles → we see tracks", note: "Collisions turn movement energy into mass. A bend in a track in a magnetic field tells us the charge and the speed." },
      "Press New collision. Turn the magnet and watch the tracks bend. Do plus and minus bend opposite ways? Then switch to the particle chart and tap a particle.",
      [
        { q: "Which particle gives other particles their mass?", options: ["Photon", "Higgs", "Gluon", "Electron"], answer: 1, why: "The Higgs field gives mass to the W, Z, quarks and electrons." },
        { q: "In the magnet, two tracks bend opposite ways. What does that tell you?", options: ["They are the same speed", "They have opposite charges", "They have the same mass", "They came from different collisions"], answer: 1, why: "A magnetic push on a moving charge depends on the sign of the charge." },
        { q: "What happens to energy in a collision?", options: ["It vanishes", "It can turn into new particles", "It always becomes heat", "It stays as protons"], answer: 1, why: "Energy and mass are two forms of one thing, E = mc²." },
      ]),
    builder: L(
      "Mass is a form of energy, so a collision with enough energy can create heavy particles that did not exist before.",
      "A collider is like smashing two cars to see what flies out, except the energy itself can turn into brand new, heavier parts.",
      [
        "Einstein's E = mc² says that energy and mass are exchangeable. In particle physics we measure mass in units of energy: 1 GeV (giga-electronvolt) is about the mass of a proton. An electron is 0.000511 GeV. The Higgs is 125 GeV, so it is about 125 protons heavy.",
        "To make a particle of mass m from a head-on collision, the total collision energy must be at least mc². Particles are often made in pairs (a particle and its antiparticle, with opposite charge), so you need at least 2mc². Worked example: to make a top quark and an anti-top (172.6 GeV each) you need 2 × 172.6 = 345.2 GeV. The LHC collides at 13,600 GeV, so that is easy.",
        "Detectors catch the debris in a strong magnetic field. A charged particle moving at right angles to a field B moves in a circle of radius r = p / (0.3 B), where p is its momentum in GeV/c, B is in tesla and r is in metres. Worked example: a 6 GeV/c track in the 3.8 T field of the CMS detector has r = 6 / (0.3 × 3.8) = 5.3 m. A 0.6 GeV/c track has r = 0.53 m, a much tighter curl.",
        "The curve gives two facts. Which way it bends tells you the sign of the charge. How tightly it bends tells you the momentum. Neutral particles such as photons leave no track at all, only energy in the calorimeters, the thick blocks that stop and measure particles.",
        "Quarks are never seen alone. They are pulled into sprays of particles called jets.",
      ],
      { label: "Energy needed and track radius", formula: "E ≥ 2mc²     r = p / (0.3 · B)", note: "r in metres, p in GeV/c, B in tesla. A bigger momentum or weaker field gives a straighter track." },
      "Slide the collision energy up and see which particles can be made. Then change B and check that r = p / (0.3 B) matches the readout when you hover a track.",
      [
        { q: "What minimum collision energy makes a particle and antiparticle each of mass 80 GeV/c²?", options: ["40 GeV", "80 GeV", "160 GeV", "6400 GeV"], answer: 2, why: "Two particles, each needing mc²: 2 × 80 = 160 GeV." },
        { q: "A track has p = 3 GeV/c in a 1.5 T field. What is r?", options: ["0.45 m", "6.7 m", "4.5 m", "1.5 m"], answer: 1, why: "r = 3 / (0.3 × 1.5) = 6.7 m." },
        { q: "You double the magnetic field. What happens to the radius?", options: ["Doubles", "Halves", "Unchanged", "Quadruples"], answer: 1, why: "r is inversely proportional to B." },
        { q: "Why does a photon leave no track?", options: ["It is too fast", "It has no charge", "It has no energy", "It decays instantly"], answer: 1, why: "A magnetic field only bends charged particles, and tracking chambers only see charged ones." },
      ]),
    scholar: L(
      "The Standard Model is a quantum field theory with gauge symmetry SU(3) × SU(2) × U(1), and Feynman diagrams are a bookkeeping for its perturbation series.",
      "Gauge symmetry is like agreeing on where you call zero on a ruler. Insisting the physics not depend on that choice, everywhere in space, forces a force field to exist.",
      [
        "Each particle is an excitation of a quantum field. Take a Dirac electron field ψ. The free Lagrangian ψ̄(iγ^μ ∂_μ − m)ψ is invariant under ψ → e^{iα}ψ with constant α. Demand invariance for α(x) that varies from point to point and you must replace ∂_μ by D_μ = ∂_μ + ieA_μ. The photon A_μ appears as the field that makes this local symmetry work. That is gauge symmetry U(1). Using SU(2) and SU(3) in the same way gives the weak force (W, Z) and the strong force (eight gluons, from colour SU(3)).",
        "A mass term for the W and Z would break the symmetry by hand. Instead a scalar doublet φ with potential V = −μ²|φ|² + λ|φ|⁴ takes a vacuum value v = 246 GeV. This spontaneous symmetry breaking gives m_W = gv/2 and m_Z = m_W / cos θ_W, and fermion masses m_f = y_f v/√2 from Yukawa couplings y_f. The leftover scalar is the Higgs boson with m_H² = 2λv².",
        "A Feynman diagram stands for a term in the expansion of the S-matrix. Each vertex carries a coupling, such as e for a photon vertex, and each internal line carries a propagator, i/(p² − m²). Example: e⁺e⁻ → γ* → μ⁺μ⁻ has amplitude M ∝ e² / s, which gives the cross section σ = 4πα² / (3s). Because α ≈ 1/137 is small, higher loops are small corrections. For the strong force α_s runs from about 1 at 1 GeV to 0.118 at m_Z (asymptotic freedom), so quarks are nearly free at high energy and confined at low energy.",
        "In the detector, p_T = 0.3 B r is how we measure momentum, and invariant mass m² = (ΣE)² − |Σp|² shows resonances as bumps. Where the simple picture breaks: the model has 19 free parameters that nothing explains, includes no gravity, and had massless neutrinos until oscillations proved otherwise.",
      ],
      { label: "Gauge covariant derivative and a cross section", formula: "D_μ = ∂_μ + i g A_μ     σ(e⁺e⁻→μ⁺μ⁻) = 4πα² / (3s)", note: "Making the symmetry local forces the gauge field A_μ. The cross section falls as 1/s because dimensional analysis demands it." },
      "Switch to Feynman diagrams and step through the three processes. Count the vertices, then multiply the couplings to see why more vertices mean a smaller rate.",
      [
        { q: "Why does a photon exist, in gauge theory?", options: ["To give electrons mass", "It is needed to keep local U(1) invariance", "Because charge is conserved by accident", "It is the Higgs partner"], answer: 1, why: "Promoting the global symmetry to a local one forces a gauge field into the covariant derivative." },
        { q: "What gives the W boson its mass?", options: ["A mass term in the Lagrangian", "The Higgs field vacuum value v", "Strong force binding", "Its electric charge"], answer: 1, why: "m_W = g v / 2 comes from spontaneous symmetry breaking." },
        { q: "α_s decreases at high energy. This is called:", options: ["Confinement", "Asymptotic freedom", "Renormalisation failure", "Parity violation"], answer: 1, why: "Quarks interact weakly when probed at short distances." },
        { q: "Each extra QED vertex in a diagram multiplies the amplitude by about:", options: ["e ≈ 0.30", "1/137", "137", "1"], answer: 0, why: "Amplitude goes as e per vertex, so the rate goes as α = e²/4π per extra pair." },
      ]),
    frontier: L(
      "The Standard Model passes nearly every test, so the work now is precision: the Higgs potential, the muon's magnetic moment, neutrino masses and the next collider.",
      "It is like checking a perfect-looking watch by tapping it everywhere. The cracks, if any, will be small, so you need enormous numbers of taps.",
      [
        "Higgs self-coupling. Whether the Higgs potential really has the Standard Model shape is untested. The trilinear coupling λ shows up in Higgs pair production, rare at the LHC (about 40 fb at 13.6 TeV, interfering destructively with the top-loop box). ATLAS and CMS combined Run 2 data bound κ_λ = λ/λ_SM to roughly −0.4 to 6.3 at 95% CL. Run 3 and the High-Luminosity LHC (from about 2030) aim for around 50% precision. A hundred-TeV hadron collider or a lepton collider would do better.",
        "Muon g−2. The Fermilab experiment announced its final result on 3 June 2025: a_μ = 116 592 070.5(14.8) × 10⁻¹¹, a precision of 127 parts per billion. The 2020 Theory Initiative prediction was in tension with the 2023 experimental average at about 5σ. Then lattice QCD calculations of hadronic vacuum polarisation, and CMD-3 e⁺e⁻ → π⁺π⁻ data, moved the prediction. The 2025 Theory Initiative white paper, based on lattice, gives a_μ(SM) = 116 592 033(62) × 10⁻¹¹, which agrees with experiment. The old tension was a theory-input problem; the unresolved matter is why older e⁺e⁻ data sets disagree with CMD-3.",
        "Neutrino mass. Oscillations show at least two of three neutrinos have mass, but not the scale or whether they are Majorana. KATRIN's tritium beta-decay spectrum (259 days of data, published in Science, April 2025) sets m_ν < 0.45 eV at 90% CL, the first direct limit below 0.5 eV. DUNE (Fermilab to South Dakota) and Hyper-Kamiokande aim to measure the CP phase δ_CP in the 2030s. Neutrinoless double-beta decay searches (LEGEND, KamLAND-Zen) test the Majorana question.",
        "Next collider. CERN's Future Circular Collider feasibility study, delivered in March 2025, describes a 90.7 km ring: first FCC-ee as a Higgs, Z, W and top factory, later FCC-hh at about 85 TeV. The 2026 update of the European Strategy and a CERN Council decision, expected around 2028, will settle the path. Note that none of the 2025 results shows a clear break in the Standard Model; the evidence for new physics, such as dark matter, still comes only from astrophysics.",
      ],
      { label: "Higgs coupling modifier and the g−2 anomaly", formula: "κ_λ = λ_HHH / λ_SM     a_μ = (g−2)/2", note: "κ_λ = 1 in the Standard Model. a_μ is the muon's anomalous magnetic moment, which probes virtual particles of any mass." },
      "Use the histogram: drag luminosity up and watch the 125 GeV Higgs bump rise out of the ZZ background. How many fb⁻¹ before the bump passes 5σ? The numbers are a toy, not real data.",
      [
        { q: "What did the final Fermilab muon g−2 result (2025) together with updated lattice theory show?", options: ["A 10σ discovery of new physics", "Agreement between experiment and the updated Standard Model prediction", "That the muon is unstable", "That g = 2 exactly"], answer: 1, why: "Lattice QCD hadronic vacuum polarisation moved the prediction towards the measurement." },
        { q: "Which measurement directly probes the Higgs potential shape?", options: ["Higgs pair production", "The W mass", "Neutrino oscillation", "Muon lifetime"], answer: 0, why: "Pair production is sensitive to the trilinear coupling λ." },
        { q: "What did KATRIN (2025) limit?", options: ["The neutron lifetime", "The absolute neutrino mass scale", "The Higgs width", "The proton radius"], answer: 1, why: "From the tritium beta-decay endpoint it finds m_ν < 0.45 eV at 90% CL." },
        { q: "FCC-ee is mainly designed as:", options: ["A neutrino beam", "A Higgs, Z, W and top precision factory", "A dark matter detector", "A proton radius meter"], answer: 1, why: "It collides electrons and positrons at 91 to 365 GeV in a 90.7 km tunnel." },
      ]),
  },
  sources: [
    ["The Standard Model (CERN)", "https://home.cern/science/physics/standard-model"],
    ["The Higgs boson (CERN)", "https://home.cern/science/physics/higgs-boson"],
    ["OpenStax University Physics Vol. 3, ch. 11: particle physics and cosmology", "https://openstax.org/books/university-physics-volume-3/pages/11-introduction"],
    ["Review of Particle Physics (Particle Data Group)", "https://pdg.lbl.gov/"],
    ["Fermilab: Muon g−2 final result (2025)", "https://muon-g-2.fnal.gov/"],
    ["Direct neutrino-mass measurement based on 259 days of KATRIN data (arXiv, 2024)", "https://arxiv.org/abs/2406.13516"],
    ["The anomalous magnetic moment of the muon in the Standard Model: an update (Theory Initiative, 2025)", "https://arxiv.org/abs/2505.21476"],
    ["Future Circular Collider (CERN)", "https://home.cern/science/accelerators/future-circular-collider"],
  ],

  model(host, level) {
    return stage2d(host, api => {
      const { ctx, ui } = api;
      let mode = level === 3 ? 3 : 0;           // chart 0 | collider 1 | feynman 2 | higgs peak 3
      const modes = level === 0 ? ["Particle chart", "Collider"] : level === 1 ? ["Particle chart", "Collider"] : level === 2 ? ["Particle chart", "Collider", "Feynman"] : ["Particle chart", "Collider", "Higgs peak"];
      const map = level === 3 ? [0, 1, 3] : level === 2 ? [0, 1, 2] : [0, 1];
      let B = 3.8, sqrts = 13600, lumi = 60, diag = 0, sel = 0, hov = -1, born = 0, ev = null;
      const read = ui.readout();
      ui.toggle(modes, i => { mode = map[i]; }, level === 3 ? 2 : 0);
      ui.button("New collision", () => { ev = makeEvent(); born = 0; });
      ui.slider("Magnet B", -4, 4, 0.1, 3.8, v => { B = v; return `${v.toFixed(1)} T`; });
      if (level >= 1) ui.slider("Collision energy", 1, 4.15, 0.05, 4.13, v => { sqrts = Math.round(10 ** v); return `${fmt(sqrts)} GeV`; });
      if (level === 2) ui.button("Next diagram", () => { diag = (diag + 1) % 3; });
      if (level === 3) ui.slider("Luminosity", 1, 300, 1, 60, v => { lumi = v; return `${v} fb⁻¹`; });

      // ----- events
      function makeEvent() {
        const n = level === 0 ? 9 : Math.round(clamp(3 + 2.5 * Math.log10(sqrts), 5, 16));
        const tr = [];
        for (let i = 0; i < n; i++) {
          const pt = Math.exp(rnd(Math.log(0.35), Math.log(Math.min(40, 0.3 * sqrts / 40 + 1.5))));
          tr.push({ pt, phi: rnd(0, 2 * Math.PI), q: Math.random() < 0.5 ? 1 : -1, kind: Math.random() < 0.12 ? "e" : "h" });
        }
        if (Math.random() < 0.7 || level === 3) { const a = rnd(0, 6.28), p = rnd(15, 45); tr.push({ pt: p, phi: a, q: 1, kind: "μ" }, { pt: rnd(15, 45), phi: a + rnd(2.2, 4.0), q: -1, kind: "μ" }); }
        for (let i = 0; i < 2 + Math.floor(Math.random() * 3); i++) tr.push({ pt: rnd(2, 20), phi: rnd(0, 6.28), q: 0, kind: "γ" });
        return tr;
      }
      ev = makeEvent();

      // path points for a track at the current field
      function path(t, R) {
        const pts = [[0, 0]]; const k = 0.3 * Math.abs(B), r = k < 0.02 ? 1e9 : t.pt / k; // metres
        const sgn = (B >= 0 ? 1 : -1) * t.q;
        const cx = sgn * r * -Math.sin(t.phi), cy = sgn * r * Math.cos(t.phi);
        const a0 = Math.atan2(-cy, -cx);
        const smax = Math.min(2 * Math.PI * r, 8);
        for (let s = 0.04; s < smax; s += 0.04) {
          let x, y;
          if (r > 1e8) { x = s * Math.cos(t.phi); y = s * Math.sin(t.phi); }
          else { const a = a0 + sgn * s / r; x = cx + r * Math.cos(a); y = cy + r * Math.sin(a); }
          const rr = Math.hypot(x, y);
          if (rr > R) { const f = R / rr; pts.push([x * f, y * f]); break; }
          pts.push([x, y]);
          if (s >= 2 * Math.PI * r - 0.05) break;
        }
        return { pts, r };
      }

      // ----- Higgs → 4ℓ toy pool
      const gauss = () => { let s = 0; for (let i = 0; i < 6; i++) s += Math.random(); return (s - 3) * 1.41; };
      const sigPool = Array.from({ length: 400 }, () => 125.1 + 2.0 * gauss());
      const bkgPool = Array.from({ length: 1500 }, () => { const r = Math.random(); return r < 0.09 ? 91.2 + 2.2 * gauss() : 80 + 90 * Math.pow(Math.random(), 1.35) + 0 * r; });
      const CH = ["#ff9ec7", "#6fd3ff", "#8be08b"];

      // ----- drawing helpers
      function wavy(x1, y1, x2, y2, col, amp = 5, wl = 12) {
        const L2 = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1), n = Math.floor(L2 / 2);
        ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath();
        for (let i = 0; i <= n; i++) { const s = i * 2, o = Math.sin(s / wl * 6.283) * amp; ctx.lineTo(x1 + s * Math.cos(a) - o * Math.sin(a), y1 + s * Math.sin(a) + o * Math.cos(a)); }
        ctx.stroke();
      }
      function curly(x1, y1, x2, y2, col) {
        const L2 = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath();
        for (let s = 0; s <= L2; s += 1.5) { const th = s / 7; const ox = s + 4 * Math.sin(th) * -1 + 5 * Math.cos(th) - 5, oy = 6 * Math.sin(th); ctx.lineTo(x1 + ox * Math.cos(a) - oy * Math.sin(a), y1 + ox * Math.sin(a) + oy * Math.cos(a)); }
        ctx.stroke();
      }
      function dashed(x1, y1, x2, y2, col) { ctx.setLineDash([6, 5]); ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]); }
      function fermion(x1, y1, x2, y2, col, lab) { arrow(ctx, x1, y1, (x1 + x2) / 2 + (x2 - x1) * 0.04, (y1 + y2) / 2 + (y2 - y1) * 0.04, col, 2); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); if (lab) text(ctx, lab, x2 + (x2 > x1 ? 8 : -8), y2 + 4, { color: col, size: 14, align: x2 > x1 ? "left" : "right" }); }

      // ----- mouse
      api.onDown = m => { if (mode === 0) { const g = chartGeom(); P.forEach((p, i) => { const x = g.x0 + p[6] * g.cw, y = g.y0 + p[7] * g.ch; if (m.x > x && m.x < x + g.cw - 8 && m.y > y && m.y < y + g.ch - 8) sel = i; }); } };
      function chartGeom() { const { w, h } = api; const cw = Math.min(110, (w - 24) / 5), ch = Math.min(78, (h - 150) / 4); return { cw, ch, x0: (w - cw * 5) / 2 + 4, y0: 40 }; }

      return (t, dt) => {
        const { w, h } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
        if (mode === 0) {
          const g = chartGeom();
          text(ctx, "The Standard Model", w / 2, 26, { align: "center", size: 15, weight: 700 });
          P.forEach((p, i) => {
            const x = g.x0 + p[6] * g.cw, y = g.y0 + p[7] * g.ch, col = KIND[p[5]];
            ctx.fillStyle = i === sel ? "rgba(255,255,255,.16)" : "rgba(255,255,255,.05)"; ctx.strokeStyle = col; ctx.lineWidth = i === sel ? 2.5 : 1.2;
            ctx.beginPath(); ctx.roundRect(x, y, g.cw - 8, g.ch - 8, 8); ctx.fill(); ctx.stroke();
            text(ctx, p[0], x + (g.cw - 8) / 2, y + (g.ch - 8) * 0.52, { align: "center", size: Math.min(26, g.ch * 0.38), weight: 700, color: col });
            if (g.ch > 60) text(ctx, p[1], x + (g.cw - 8) / 2, y + g.ch - 16, { align: "center", size: 11, color: C.dim });
          });
          const lx = g.x0, ly = g.y0 + g.ch * 4 + 8;
          [["quarks", C.coral], ["leptons", C.sky], ["force carriers", C.gold], ["Higgs", C.pink]].forEach(([l, c], i) => { ctx.fillStyle = c; ctx.fillRect(lx + i * 105, ly, 10, 10); text(ctx, l, lx + i * 105 + 15, ly + 10, { size: 11, color: C.dim }); });
          const p = P[sel];
          const body = level >= 2 ? `${p[1]}: mass ${p[2]}, charge ${p[3]}, spin ${p[4]}. ${p[8]}` : level === 1 ? `${p[1]}: mass ${p[2]}, charge ${p[3]}. ${p[8]}` : `${p[1]}. ${p[8]} Tap another one.`;
          read.textContent = body;
        } else if (mode === 1) {
          born = Math.min(1.4, born + dt * 0.9);
          const cx = w * 0.5, cy = h * 0.5, sc = Math.min(w, h) / 2 / 3.05; // px per metre
          ctx.fillStyle = "rgba(255,255,255,.03)";
          [[2.75, 2.6], [2.0, 1.9], [1.25, 1.2]].forEach(([r1, r2], i) => { ctx.strokeStyle = ["rgba(143,224,143,.4)", "rgba(255,124,87,.4)", "rgba(111,211,255,.35)"][i]; ctx.lineWidth = i === 0 ? 3 : 8; ctx.beginPath(); ctx.arc(cx, cy, r1 * sc - (i ? 4 : 0), 0, 7); ctx.stroke(); });
          text(ctx, "muon chambers", cx, cy - 2.75 * sc - 5, { align: "center", size: 11, color: C.dim });
          text(ctx, "calorimeters", cx, cy - 2.0 * sc - 8, { align: "center", size: 11, color: C.dim });
          text(ctx, "tracker", cx, cy - 1.25 * sc - 8, { align: "center", size: 11, color: C.dim });
          // field symbol
          text(ctx, B > 0.05 ? "B into the page ⊗" : B < -0.05 ? "B out of the page ⊙" : "B = 0", 12, h - 20, { size: 12, color: C.gold });
          // nearest track to mouse
          let best = -1, bd = 14; const paths = ev.map((tk, i) => { const R = tk.kind === "μ" ? 2.7 : tk.q === 0 ? 2.0 : 2.0; return tk.q === 0 ? { pts: [[0, 0], [R * Math.cos(tk.phi), R * Math.sin(tk.phi)]], r: Infinity } : path(tk, R); });
          if (api.mouse.x >= 0) paths.forEach((pa, i) => { if (ev[i].q === 0) return; pa.pts.forEach(([x, y]) => { const d = Math.hypot(cx + x * sc - api.mouse.x, cy - y * sc - api.mouse.y); if (d < bd) { bd = d; best = i; } }); });
          hov = best;
          ev.forEach((tk, i) => {
            const pa = paths[i], n = Math.max(1, Math.floor(pa.pts.length * Math.min(1, born))); const col = tk.q === 0 ? C.gold : tk.q > 0 ? C.coral : C.sky;
            const pts = pa.pts.slice(0, n);
            ctx.strokeStyle = col; ctx.globalAlpha = i === hov ? 1 : 0.85; ctx.lineWidth = i === hov ? 3.5 : tk.kind === "μ" ? 2.6 : 1.8;
            if (tk.q === 0) ctx.setLineDash([4, 4]);
            ctx.beginPath(); pts.forEach(([x, y], j) => (j ? ctx.lineTo : ctx.moveTo).call(ctx, cx + x * sc, cy - y * sc)); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
            if (n === pa.pts.length && born >= 1) { // energy deposit
              const [x, y] = pts[pts.length - 1]; const a = Math.atan2(y, x), e = clamp(tk.pt * 0.06, 0.08, 0.9), Rc = 1.95;
              if (tk.kind !== "μ" || false) { ctx.strokeStyle = tk.kind === "h" ? "#ff7a57" : "#8be08b"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx + Rc * sc * Math.cos(a), cy - Rc * sc * Math.sin(a)); ctx.lineTo(cx + (Rc + e) * sc * Math.cos(a), cy - (Rc + e) * sc * Math.sin(a)); ctx.stroke(); }
            }
          });
          ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(cx, cy, 3, 0, 7); ctx.fill();
          const k = 0.3 * Math.abs(B);
          if (hov >= 0) {
            const tk = ev[hov], r = k < 0.02 ? Infinity : tk.pt / k;
            const turn = (B >= 0 ? 1 : -1) * tk.q > 0 ? "left" : "right";
            if (level === 0) read.textContent = `This track is ${tk.q > 0 ? "positive" : "negative"}. It bends ${turn}.${tk.pt > 8 ? " It is fast, so it is almost straight." : " It is slow, so it curls tightly."}`;
            else read.textContent = `${tk.kind === "μ" ? "muon" : tk.kind === "e" ? "electron-like" : "hadron"}  q = ${tk.q > 0 ? "+" : "−"}1   p_T = ${tk.pt.toFixed(1)} GeV/c   r = p_T/(0.3 B) = ${isFinite(r) ? r.toFixed(2) + " m" : "∞ (B = 0)"}`;
          } else if (level >= 1) {
            const okp = MASSES.filter(m => 2 * m[1] <= sqrts).map(m => m[0]); const last = okp.length ? okp[okp.length - 1] : "none";
            const heavy = MASSES.find(m => 2 * m[1] > sqrts);
            read.textContent = `√s = ${fmt(sqrts)} GeV: pairs up to the ${last} can be made (needs 2mc²)${heavy ? `; next is the ${heavy[0]} at ${(2 * heavy[1]).toFixed(1)} GeV` : ""}. Hover a track.`;
          } else read.textContent = "Red tracks are positive, blue are negative, dashed lines are light (photons). Hover a track, turn the magnet.";
        } else if (mode === 2) {
          const cx = w / 2, cy = h * 0.46, s = Math.min(w / 640, h / 380, 1.2);
          text(ctx, ["e⁺e⁻ → μ⁺μ⁻ (photon exchange)", "e⁺e⁻ → Z H (Higgsstrahlung)", "g g → H (top-quark loop)"][diag], w / 2, 28, { align: "center", size: 15, weight: 700 });
          ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
          if (diag === 0) {
            fermion(-200, 120, -60, 0, C.sky, "e⁻"); fermion(-60, 0, -200, -120, C.sky, ""); text(ctx, "e⁺", -208, -118, { color: C.sky, size: 14, align: "right" });
            wavy(-60, 0, 80, 0, C.gold); text(ctx, "γ / Z", 10, -16, { color: C.gold, size: 14, align: "center" });
            fermion(80, 0, 220, 120, C.coral, "μ⁻"); fermion(220, -120, 80, 0, C.coral, ""); text(ctx, "μ⁺", 228, -118, { color: C.coral, size: 14 });
            [[-60, 0], [80, 0]].forEach(([x, y]) => { ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill(); });
            text(ctx, "vertex factor −ieγ^μ,  propagator −i g_μν / q²", 0, 175, { align: "center", size: 12, color: C.dim });
          } else if (diag === 1) {
            fermion(-200, 120, -70, 0, C.sky, "e⁻"); fermion(-70, 0, -200, -120, C.sky, ""); text(ctx, "e⁺", -208, -118, { color: C.sky, size: 14, align: "right" });
            wavy(-70, 0, 40, 0, C.gold); text(ctx, "Z*", -15, -16, { color: C.gold, size: 14, align: "center" });
            wavy(40, 0, 200, 90, C.gold); text(ctx, "Z", 208, 96, { color: C.gold, size: 14 });
            dashed(40, 0, 200, -90, C.pink); text(ctx, "H", 208, -92, { color: C.pink, size: 15 });
            [[-70, 0], [40, 0]].forEach(([x, y]) => { ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill(); });
            text(ctx, "ZZH vertex: 2 i m_Z² / v · g_μν. The coupling grows with mass.", 0, 175, { align: "center", size: 12, color: C.dim });
          } else {
            curly(-210, -100, -90, -60, C.leaf); curly(-210, 100, -90, 60, C.leaf); text(ctx, "g", -218, -100, { color: C.leaf, size: 14, align: "right" }); text(ctx, "g", -218, 104, { color: C.leaf, size: 14, align: "right" });
            fermion(-90, -60, -90, 60, C.coral, ""); fermion(-90, 60, 20, 0, C.coral, ""); fermion(20, 0, -90, -60, C.coral, ""); text(ctx, "t", -112, 0, { color: C.coral, size: 14, align: "right" });
            dashed(20, 0, 200, 0, C.pink); text(ctx, "H", 208, 5, { color: C.pink, size: 15 });
            text(ctx, "Yukawa vertex  −i m_t / v at each top vertex. Loop: ∫ d⁴k / (2π)⁴", 0, 175, { align: "center", size: 12, color: C.dim });
          }
          ctx.restore();
          read.textContent = ["Two vertices, so the amplitude goes as e² and the rate as α². Time runs left to right.", "The Z boson radiates a Higgs. The Higgs has no vertex with light particles, only with mass.", "Gluons carry no mass, so they reach the Higgs only through a loop of heavy top quarks. That is how most Higgs bosons are made at the LHC."][diag];
        } else {
          // Higgs → 4 lepton toy histogram
          const bins = 36, lo = 80, hi = 170, bw = (hi - lo) / bins, px = 56, py = 40, pw = w - px - 20, ph = h - py - 60;
          const ns = Math.round(lumi * 0.5), nb = Math.round(lumi * 7.5), hs = new Array(bins).fill(0), hb = new Array(bins).fill(0);
          for (let i = 0; i < ns; i++) { const b = Math.floor((sigPool[i % sigPool.length] - lo) / bw); if (b >= 0 && b < bins) hs[b]++; }
          for (let i = 0; i < nb; i++) { const b = Math.floor((bkgPool[i % bkgPool.length] - lo) / bw); if (b >= 0 && b < bins) hb[b]++; }
          const mx = Math.max(6, ...hb.map((v, i) => v + hs[i])) * 1.15;
          text(ctx, "Toy H → ZZ* → 4 leptons", w / 2, 24, { align: "center", size: 15, weight: 700 });
          ctx.strokeStyle = C.faint; ctx.lineWidth = 1; for (let k = 0; k <= 4; k++) { const y = py + ph * k / 4; ctx.beginPath(); ctx.moveTo(px, y); ctx.lineTo(px + pw, y); ctx.stroke(); text(ctx, String(Math.round(mx * (1 - k / 4))), px - 6, y + 4, { align: "right", size: 11, color: C.dim }); }
          for (let i = 0; i < bins; i++) {
            const x = px + pw * i / bins, bwp = pw / bins - 1, hbp = ph * hb[i] / mx, hsp = ph * hs[i] / mx;
            ctx.fillStyle = "rgba(111,211,255,.7)"; ctx.fillRect(x, py + ph - hbp, bwp, hbp); ctx.fillStyle = C.pink; ctx.fillRect(x, py + ph - hbp - hsp, bwp, hsp);
          }
          for (let m = 80; m <= 170; m += 10) { const x = px + pw * (m - lo) / (hi - lo); text(ctx, String(m), x, py + ph + 16, { align: "center", size: 11, color: C.dim }); }
          text(ctx, "m₄ℓ (GeV)", px + pw / 2, py + ph + 36, { align: "center", size: 12, color: C.dim }); text(ctx, "events", px, py - 8, { size: 11, color: C.dim });
          text(ctx, "Z → 4ℓ", px + pw * (91 - lo) / (hi - lo), py + 14, { align: "center", size: 11, color: C.sky }); text(ctx, "Higgs", px + pw * (125 - lo) / (hi - lo), py + 14, { align: "center", size: 12, color: C.pink });
          let S = 0, Bk = 0; for (let i = 0; i < bins; i++) { const m = lo + (i + .5) * bw; if (m > 121 && m < 129) { S += hs[i]; Bk += hb[i]; } }
          const Z = Math.sqrt(2 * ((S + Bk) * Math.log(1 + S / Math.max(Bk, 0.5)) - S));
          read.textContent = `L = ${lumi} fb⁻¹: window 121–129 GeV has ${S} signal over ${Bk} background, about ${Z.toFixed(1)}σ (toy numbers, not real data). Real runs reached 5σ in 2012.`;
        }
      };
    });
  },
};
