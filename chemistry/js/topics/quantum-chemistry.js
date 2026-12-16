import { stage3d, C, rnd, clamp } from "../kit.js";

// ── Hydrogen-like orbitals, written as radial part × angular part (a0 = 1, Z = 1).
// "Up" in the scene is the physics z axis, so p and d(z²) orbitals point up.
const ORB = {
  "1s": { n: 1, l: 0, R: 6, rad: r => Math.exp(-r), ang: () => 1, amax: 1, m: "m = 0" },
  "2s": { n: 2, l: 0, R: 16, rad: r => (2 - r) * Math.exp(-r / 2), ang: () => 1, amax: 1, m: "m = 0" },
  "2p": { n: 2, l: 1, R: 15, rad: r => r * Math.exp(-r / 2), ang: (x, y) => y, amax: 1, m: "m = 0 (the p<sub>z</sub> orbital)" },
  "3s": { n: 3, l: 0, R: 28, rad: r => (27 - 18 * r + 2 * r * r) * Math.exp(-r / 3), ang: () => 1, amax: 1, m: "m = 0" },
  "3p": { n: 3, l: 1, R: 27, rad: r => r * (6 - r) * Math.exp(-r / 3), ang: (x, y) => y, amax: 1, m: "m = 0 (3p<sub>z</sub>)" },
  "3d": { n: 3, l: 2, R: 24, rad: r => r * r * Math.exp(-r / 3), ang: (x, y) => 3 * y * y - 1, amax: 2, m: "m = 0 (3d<sub>z²</sub>)" },
  "3dxy": { n: 3, l: 2, R: 24, rad: r => r * r * Math.exp(-r / 3), ang: (x, y, z) => x * z, amax: 0.5, m: "real mix of m = +2 and −2 (3d<sub>xy</sub>)" },
  "4s": { n: 4, l: 0, R: 42, rad: r => (1 - 0.75 * r + r * r / 8 - r * r * r / 192) * Math.exp(-r / 4), ang: () => 1, amax: 1, m: "m = 0" },
  "4p": { n: 4, l: 1, R: 42, rad: r => r * (1 - r / 4 + r * r / 80) * Math.exp(-r / 4), ang: (x, y) => y, amax: 1, m: "m = 0 (4p<sub>z</sub>)" },
};
const SC = 4.6; // display radius of every cloud
const NMAX = 5000;

// Exact sampling of |ψ|²: radius from the radial distribution r²R², direction from |Y|² by rejection.
function sample(o, N, slab) {
  const K = 1500, cdf = new Float64Array(K + 1), dr = o.R / K;
  for (let i = 1; i <= K; i++) { const r = i * dr, v = o.rad(r); cdf[i] = cdf[i - 1] + r * r * v * v * dr; }
  const tot = cdf[K], pos = new Float32Array(N * 3), sgn = new Float32Array(N);
  let n = 0, tries = 0;
  while (n < N && tries < 400000) {
    tries++;
    const u = Math.random() * tot; let lo = 0, hi = K;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (cdf[mid] < u) lo = mid; else hi = mid; }
    const r = (lo + Math.random()) * dr;
    let x, y, z, a;
    for (;;) {
      y = Math.random() * 2 - 1; const ph = Math.random() * 6.2832, s = Math.sqrt(1 - y * y);
      x = s * Math.cos(ph); z = s * Math.sin(ph); a = o.ang(x, y, z);
      if (Math.random() * o.amax * o.amax <= a * a) break;
    }
    if (slab && Math.abs(z * r) > o.R * 0.07) continue; // thin slice through the nucleus (front-back)
    const k = SC / o.R;
    pos[n * 3] = x * r * k; pos[n * 3 + 1] = y * r * k; pos[n * 3 + 2] = z * r * k;
    sgn[n] = o.rad(r) * a >= 0 ? 1 : -1; n++;
  }
  return { pos, sgn, n };
}
function radialNodes(o) {
  const out = []; let prev = o.rad(1e-3);
  for (let r = 0.01; r < o.R; r += 0.01) { const v = o.rad(r); if (v * prev < 0) out.push(r); prev = v; }
  return out;
}

const SUP = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
const sup = n => String(n).split("").map(d => SUP[d]).join("");
const SYM = "H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr".split(" ");
const NAME = "hydrogen helium lithium beryllium boron carbon nitrogen oxygen fluorine neon sodium magnesium aluminium silicon phosphorus sulfur chlorine argon potassium calcium scandium titanium vanadium chromium manganese iron cobalt nickel copper zinc gallium germanium arsenic selenium bromine krypton".split(" ");
const FILL = [["1s", 2], ["2s", 2], ["2p", 6], ["3s", 2], ["3p", 6], ["4s", 2], ["3d", 10], ["4p", 6]];
function configOf(Z) {
  let left = Z; const occ = {};
  for (const [s, c] of FILL) { const k = Math.min(c, left); occ[s] = k; left -= k; }
  if (Z === 24) { occ["4s"] = 1; occ["3d"] = 5; }
  if (Z === 29) { occ["4s"] = 1; occ["3d"] = 10; }
  return occ;
}

function dotTexture(THREE) {
  const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d");
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(255,255,255,.85)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); return t;
}
function overlay(host, css) {
  const d = document.createElement("div");
  d.style.cssText = "position:absolute;pointer-events:none;background:rgba(8,26,32,.78);border:1px solid rgba(243,236,224,.18);border-radius:12px;padding:10px 12px;font-size:12px;color:#f3ece0;line-height:1.35;" + css;
  host.querySelector(".stagebox").append(d); return d;
}

export default {
  id: "quantum-chemistry",
  num: 13,
  title: "Quantum chemistry & orbitals",
  icon: "☁️",
  hook: "An electron is not a tiny planet whizzing round the nucleus. It is more like a cloud that is everywhere and nowhere at once.",
  analogy: "Imagine taking a photo of a hummingbird every second for an hour and stacking all the photos on top of each other. You would never see the bird's path, but you would see a fuzzy patch showing where it likes to hover. An orbital is that fuzzy patch for an electron.",
  levels: {
    explorer: {
      title: "Electrons live in clouds, not on tracks",
      body: [
        "You may have seen pictures of atoms that look like a tiny solar system, with electrons zooming round the middle like planets. It is a lovely picture, but it is not what really happens. Electrons are so small and so strange that they do not follow a neat path at all.",
        "Instead, scientists describe each electron with a cloud. The cloud does not show where the electron <b>is</b>. It shows where the electron is <b>likely to be</b> if you could look. Where the cloud is thick, you would often find it. Where the cloud is thin, you would hardly ever find it.",
        "These clouds come in different shapes. The simplest is a round ball. Others look like a ball inside a ball, a dumbbell, or a four-leaf clover. Chemists call each cloud shape an <b>orbital</b>. The shape matters a lot: it decides which way atoms join together, which is why water is bent and why diamonds are so hard.",
        "Here is the most surprising part. Nobody chose these shapes. They come out of the rules of nature for very tiny things, the rules called quantum physics. When scientists first worked them out about 100 years ago, the answers matched the colours of light that atoms give off almost perfectly.",
      ],
      key: [["Electron", "a tiny particle with negative charge that lives around the middle of an atom"], ["Nucleus", "the heavy centre of the atom"], ["Orbital", "the cloud shape that shows where an electron is likely to be"], ["Quantum", "the special rules that very tiny things follow"]],
      try: "Pick a cloud shape, then press \"Look again\" and watch the dots pile up: each dot is one place the electron was spotted.",
      quiz: [
        { q: "What does the cloud around an atom show?", a: ["The exact path of the electron", "Where the electron is likely to be found", "Smoke coming out of the atom"], c: 1, why: "The cloud is a map of chances, thick where the electron is often found." },
        { q: "Which of these is a real orbital shape?", a: ["A square box", "A long straight line", "A dumbbell"], c: 2, why: "p orbitals look like dumbbells, with two lobes either side of the nucleus." },
        { q: "Why is the 'tiny solar system' picture not quite right?", a: ["Electrons do not follow neat paths like planets", "Atoms have no electrons", "Electrons are bigger than the nucleus"], c: 0, why: "Electrons behave like spread-out waves, so they have no fixed track." },
      ],
    },
    builder: {
      title: "Shells, subshells and electron configuration",
      body: [
        "Electrons in an atom sit in <b>shells</b>, numbered n = 1, 2, 3 and so on, going outwards and upwards in energy. Each shell can hold at most 2n² electrons: 2 in the first, 8 in the second, 18 in the third. Each shell is split into <b>subshells</b> called s, p, d and f. An s subshell has 1 orbital, p has 3, d has 5 and f has 7, and every orbital holds up to 2 electrons. So s holds 2, p holds 6, d holds 10 and f holds 14.",
        "To build an atom, add electrons one at a time into the lowest energy space available. This is the <b>Aufbau principle</b> (German for \"building up\"). The filling order is 1s, 2s, 2p, 3s, 3p, 4s, 3d, 4p. Notice that 4s fills before 3d, because in potassium and calcium the 4s orbital is slightly lower in energy.",
        "Two more rules. The <b>Pauli exclusion principle</b> says two electrons in the same orbital must have opposite spins (drawn as ↑↓). <b>Hund's rule</b> says that within a subshell, electrons spread out one per orbital, with parallel spins, before they pair up. That is why nitrogen's 2p shows ↑ ↑ ↑ rather than ↑↓ ↑.",
        "<b>Worked example:</b> sodium has 11 electrons. Fill 1s² (2), 2s² (4), 2p⁶ (10), then the last one goes in 3s¹. So sodium is 1s² 2s² 2p⁶ 3s¹, or [Ne] 3s¹ in shorthand. That single outer electron is easy to lose, which explains why sodium forms Na⁺ ions and reacts so violently with water. Two famous exceptions: chromium is [Ar] 3d⁵ 4s¹ and copper is [Ar] 3d¹⁰ 4s¹, because half-full and full d subshells are extra stable.",
      ],
      key: [["Shell (n)", "an energy level holding up to 2n² electrons"], ["Subshell", "s, p, d or f, holding 2, 6, 10 or 14 electrons"], ["Aufbau principle", "fill the lowest energy orbitals first"], ["Pauli principle", "at most two electrons per orbital, with opposite spins"], ["Hund's rule", "spread out singly in a subshell before pairing"]],
      try: "Slide the electron count from 1 to 36 and watch the boxes fill; the cloud shows the shape of the subshell that the last electron went into.",
      quiz: [
        { q: "What is the electron configuration of magnesium (12 electrons)?", a: ["1s² 2s² 2p⁸", "1s² 2s² 2p⁶ 3s²", "1s² 2s² 2p⁶ 3p²", "2, 10"], c: 1, why: "2 + 2 + 6 fills to neon, and the last two go into 3s." },
        { q: "How many electrons can a full d subshell hold?", a: ["2", "6", "14", "10"], c: 3, why: "A d subshell has 5 orbitals, each holding 2 electrons." },
        { q: "Why does 4s fill before 3d in potassium?", a: ["4s is slightly lower in energy at that point", "4s is closer to the nucleus than 1s", "3d orbitals cannot hold electrons"], c: 0, why: "For potassium and calcium the 4s level lies just below 3d, so it fills first." },
      ],
    },
    scholar: {
      title: "The Schrödinger equation and the hydrogen atom",
      body: [
        "In quantum mechanics a stationary state of an electron is described by a wavefunction ψ(r, θ, φ) that solves the time-independent Schrödinger equation Ĥψ = Eψ, with Ĥ = −(ħ²/2mₑ)∇² + V(r). For hydrogen, V = −e²/(4πε₀r), and the equation separates exactly into ψₙₗₘ = Rₙₗ(r)·Yₗₘ(θ, φ). Requiring ψ to be finite and single-valued forces quantisation: Eₙ = −13.6 eV/n², which reproduces the Balmer lines (n → 2) exactly.",
        "The quantum numbers are n = 1, 2, 3…; l = 0 … n−1 (s, p, d, f); mₗ = −l … +l; and the spin mₛ = ±½. By the <b>Born interpretation</b>, |ψ|² dV is the probability of finding the electron in volume dV. The radial distribution P(r) = r²R² peaks at r = a₀ = 52.9 pm for 1s, the old Bohr radius, even though |ψ|² itself is largest at the nucleus. An orbital has n − 1 nodes in total: l angular nodes (planes or cones) and n − l − 1 radial nodes (spheres). The lobes of ψ carry opposite signs, and that phase decides whether overlapping orbitals bond (in phase) or antibond.",
        "Real p and d orbitals such as p<sub>x</sub> or d<sub>xy</sub> are linear combinations of the complex ±mₗ solutions, chosen because they are real and point along axes. In hydrogen all orbitals with the same n are degenerate. In many-electron atoms, shielding and penetration lift this: s electrons penetrate the core more than p, which penetrate more than d, so ns < np < nd in energy.",
        "With more than one electron the electron–electron repulsion makes exact solutions impossible. <b>Hartree–Fock</b> theory writes ψ as a single Slater determinant (which builds in Pauli antisymmetry) and solves for orbitals in the average field of the others, iterating to self-consistency (SCF). It recovers about 99% of the total energy but misses the <b>correlation energy</b>, which is comparable to bond energies. <b>Density functional theory</b> (Hohenberg–Kohn 1964, Kohn–Sham 1965) instead proves the ground-state energy is a functional of the electron density ρ(r). The catch: the exact exchange–correlation functional is unknown and must be approximated (LDA, GGAs such as PBE, hybrids such as B3LYP). Kohn and Pople shared the 1998 Chemistry Nobel for these methods.",
      ],
      key: [["Ĥψ = Eψ", "time-independent Schrödinger equation; E are the allowed energies"], ["Born rule", "|ψ|² is a probability density"], ["Quantum numbers", "n, l, mₗ, mₛ label each state"], ["Nodes", "n − l − 1 radial and l angular surfaces where ψ = 0"], ["Correlation energy", "E(exact) − E(Hartree–Fock): what a mean-field picture misses"]],
      try: "Switch on Slice to cut the cloud open and reveal radial nodes, compare 2s with 3s, and use the colours to spot where ψ changes sign.",
      quiz: [
        { q: "How many radial and angular nodes does a 3p orbital have?", a: ["2 radial, 0 angular", "0 radial, 2 angular", "1 radial, 1 angular", "1 radial, 2 angular"], c: 2, why: "Radial nodes = n − l − 1 = 1, angular nodes = l = 1." },
        { q: "The 1s radial distribution r²|R|² peaks at a₀, but where is |ψ|² largest?", a: ["At the nucleus", "At a₀", "At 2a₀", "It is the same everywhere"], c: 0, why: "|ψ|² ∝ e^(−2r/a₀) is largest at r = 0; the r² volume factor pushes P(r) out to a₀." },
        { q: "What does Hartree–Fock theory leave out by construction?", a: ["The Pauli principle", "Electron correlation beyond the mean field", "The kinetic energy", "The nuclear attraction"], c: 1, why: "A single determinant in an averaged field misses the instantaneous correlation of electron motions." },
      ],
    },
    frontier: {
      title: "Solving the many-electron problem: functionals, coupled cluster, neural networks and qubits",
      body: [
        "Practical quantum chemistry is a trade-off between accuracy and cost. <b>DFT</b> is the workhorse, used in a large share of all computational chemistry papers, with formal scaling of roughly N³ to N⁴ in system size. Its weaknesses are well mapped. Approximate functionals suffer <b>self-interaction</b> or <b>delocalisation error</b> (too-low reaction barriers, underestimated band gaps, wrongly spread-out charges), they fail for <b>strong static correlation</b> (stretched bonds, many transition-metal complexes, diradicals), and plain GGAs miss dispersion, which is patched with empirical D3 or D4 corrections. Perdew's \"Jacob's ladder\" orders functionals from LDA up through meta-GGAs such as SCAN to hybrids and double hybrids, but no rung is reliably better for everything.",
        "<b>CCSD(T)</b>, coupled cluster with singles, doubles and perturbative triples, is called the \"gold standard\" because near the equilibrium geometry of well-behaved molecules it typically reaches about 1 kcal/mol accuracy. The price is N⁷ scaling. Local correlation methods such as DLPNO-CCSD(T) (Neese and co-workers) cut this to near-linear cost for large molecules, and CCSD(T) energies now train machine-learned potentials. Coupled cluster still struggles where a single reference determinant is a poor start, which is exactly where multireference methods (CASSCF, DMRG, selected CI) are needed.",
        "Neural networks are now used as the wavefunction itself. <b>FermiNet</b> (Pfau and colleagues at DeepMind, 2020) and <b>PauliNet</b> (Hermann, Schätzle and Noé, 2020) build antisymmetric neural ansätze optimised by variational Monte Carlo, reaching near-exact energies for small molecules without a basis set. Follow-ups include the Psiformer (2023) and neural excited-state methods (2024). On the DFT side, DeepMind's DM21 (Science, 2021) learned a functional trained with fractional charge and spin constraints, and Microsoft reported a deep-learned functional called Skala in 2025. Researchers are still debating how well learned functionals transfer beyond their training chemistry.",
        "Quantum computers promise polynomial cost for problems that need exponentially large classical wavefunctions. The iconic target is <b>FeMoco</b>, the iron–molybdenum cofactor of nitrogenase: Reiher et al. (PNAS 2017) and later resource estimates suggest it would need on the order of a million or more physical qubits with error correction. Near-term <b>VQE</b> (variational quantum eigensolver, Peruzzo et al. 2014) has so far only handled tiny molecules, limited by noise and measurement cost. A 2023 analysis by Lee and colleagues questioned whether exponential quantum advantage exists for typical ground-state chemistry, since classical methods often handle those states well. Where the real crossover lies is an open and lively question.",
      ],
      key: [["Exchange–correlation functional", "the unknown piece of DFT that every approximation guesses"], ["Static correlation", "near-degenerate electronic states that one determinant cannot describe"], ["CCSD(T)", "coupled cluster gold standard, about 1 kcal/mol, N⁷ cost"], ["Neural wavefunction", "an antisymmetric neural network optimised by variational Monte Carlo"], ["VQE", "hybrid quantum–classical algorithm that minimises ⟨ψ(θ)|Ĥ|ψ(θ)⟩"]],
      try: "Choose a method and slide the number of basis functions: the bars show how fast each method's cost explodes, and full CI soon outruns the age of the Universe.",
      quiz: [
        { q: "Which failure is most typical of common approximate density functionals?", a: ["Delocalisation (self-interaction) error", "Violating the Pauli principle", "Ignoring the kinetic energy", "Giving no bonds at all"], c: 0, why: "Approximate functionals let an electron partly repel itself, over-spreading charge and lowering barriers." },
        { q: "Why is CCSD(T) not used for every molecule?", a: ["It ignores electron correlation", "It is only valid for hydrogen", "Its cost scales roughly as N⁷", "It needs a quantum computer"], c: 2, why: "Doubling the system size makes canonical CCSD(T) about 128 times more expensive." },
        { q: "What did FermiNet and PauliNet introduce?", a: ["New basis sets for DFT", "Neural networks as many-electron wavefunctions trained by variational Monte Carlo", "A quantum computer for FeMoco", "A dispersion correction"], c: 1, why: "Both use antisymmetric neural ansätze whose parameters minimise the variational energy." },
      ],
    },
  },
  sources: [
    ["OpenStax Chemistry 2e: Development of Quantum Theory", "https://openstax.org/books/chemistry-2e/pages/6-3-development-of-quantum-theory"],
    ["OpenStax Chemistry 2e: Electron Configurations", "https://openstax.org/books/chemistry-2e/pages/6-4-electronic-structure-of-atoms-electron-configurations"],
    ["Nobel Prize in Chemistry 1998 (Kohn and Pople)", "https://www.nobelprize.org/prizes/chemistry/1998/summary/"],
    ["Pfau et al., FermiNet, Physical Review Research (2020)", "https://journals.aps.org/prresearch/abstract/10.1103/PhysRevResearch.2.033429"],
    ["Kirkpatrick et al., DM21 functional, Science (2021)", "https://www.science.org/doi/10.1126/science.abj6511"],
    ["Reiher et al., Reaction mechanisms on quantum computers (FeMoco), PNAS (2017)", "https://www.pnas.org/doi/10.1073/pnas.1619152114"],
  ],
  model(host, level) {
    return stage3d(host, ({ THREE, scene, ui, controls }) => {
      controls.autoRotateSpeed = 0.6;
      const geo = new THREE.BufferGeometry();
      const P = new Float32Array(NMAX * 3), COL = new Float32Array(NMAX * 3);
      geo.setAttribute("position", new THREE.BufferAttribute(P, 3));
      geo.setAttribute("color", new THREE.BufferAttribute(COL, 3));
      const mat = new THREE.PointsMaterial({ size: 0.13, map: dotTexture(THREE), vertexColors: true, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending });
      const pts = new THREE.Points(geo, mat); scene.add(pts);
      const nuc = new THREE.Mesh(new THREE.SphereGeometry(0.12, 20, 14), new THREE.MeshStandardMaterial({ color: C.gold, emissive: C.gold, emissiveIntensity: 0.6 }));
      scene.add(nuc);
      // faint axes
      const axG = new THREE.BufferGeometry().setFromPoints([[-5.5, 0, 0], [5.5, 0, 0], [0, -5.5, 0], [0, 5.5, 0], [0, 0, -5.5], [0, 0, 5.5]].map(a => new THREE.Vector3(...a)));
      scene.add(new THREE.LineSegments(axG, new THREE.LineBasicMaterial({ color: "#f3ece0", transparent: true, opacity: level === "explorer" ? 0.06 : 0.16 })));
      const nodes = new THREE.Group(); scene.add(nodes);
      const nodeMat = new THREE.MeshBasicMaterial({ color: C.leaf, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false });
      const nodeWire = new THREE.MeshBasicMaterial({ color: C.leaf, wireframe: true, transparent: true, opacity: 0.18 });

      const cPlus = new THREE.Color(C.coral), cMinus = new THREE.Color(C.sky), cSky = new THREE.Color(C.sky), cWhite = new THREE.Color("#ffffff"), cGold = new THREE.Color(C.gold), tmp = new THREE.Color();
      let key = "1s", count = 0, shown = 0, target = level === "explorer" ? 2500 : 4200, slab = false, showNodes = true;

      function build() {
        const o = ORB[key], s = sample(o, NMAX, slab); count = s.n;
        for (let i = 0; i < count; i++) {
          P[i * 3] = s.pos[i * 3]; P[i * 3 + 1] = s.pos[i * 3 + 1]; P[i * 3 + 2] = s.pos[i * 3 + 2];
          if (level === "explorer") tmp.copy(cSky).lerp(cWhite, Math.random() * 0.45);
          else if (level === "builder") tmp.copy(cGold).lerp(cWhite, Math.random() * 0.3);
          else tmp.copy(s.sgn[i] > 0 ? cPlus : cMinus);
          COL[i * 3] = tmp.r; COL[i * 3 + 1] = tmp.g; COL[i * 3 + 2] = tmp.b;
        }
        geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true;
        geo.computeBoundingSphere(); shown = 0;
        mat.size = slab ? 0.17 : 0.13;
        // nodal surfaces
        nodes.clear();
        if (level === "scholar" || level === "frontier") {
          const k = SC / o.R;
          radialNodes(o).forEach(r => { const m = new THREE.Mesh(new THREE.SphereGeometry(r * k, 28, 16), nodeWire); nodes.add(m); });
          const plane = (rx, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), nodeMat); m.rotation.set(rx, ry, 0); nodes.add(m); };
          if (o.l === 1) plane(Math.PI / 2, 0);
          if (key === "3dxy") { plane(0, 0); plane(0, Math.PI / 2); }
          if (key === "3d") {
            const h = 4.5, rr = h * Math.tan(Math.acos(1 / Math.sqrt(3)));
            [1, -1].forEach(sg => { const cg = new THREE.ConeGeometry(rr, h, 40, 1, true); const m = new THREE.Mesh(cg, nodeMat); m.position.y = sg * h / 2; m.rotation.x = sg > 0 ? Math.PI : 0; nodes.add(m); });
          }
          nodes.visible = showNodes;
        }
        drawRadial?.();
      }

      let drawRadial = null, readout = ui.readout();

      if (level === "explorer") {
        const names = [["1s", "Ball"], ["2s", "Ball in a ball"], ["2p", "Dumbbell"], ["3d", "Clover"]];
        const blurb = {
          "1s": "The simplest cloud: a round ball, thickest right next to the nucleus.",
          "2s": "A bigger ball with a smaller ball hidden inside it, and an empty gap between them.",
          "2p": "Two lobes, one on each side of the nucleus. The electron is almost never found in the middle.",
          "3d": "A fancier shape with lobes and a ring. Shapes like this help metals make colourful compounds.",
        };
        ui.toggle(names.map(n => n[1]), i => { key = names[i][0]; build(); });
        ui.slider("How many looks", 200, 5000, 100, target, v => { target = v; return v + " dots"; });
        ui.button("Look again", () => build());
        const upd = () => { readout.innerHTML = `<i style="background:${C.sky}"></i>Each dot is one place we spotted the electron. Thick parts of the cloud are where it is most likely to be. ${blurb[key]}`; };
        drawRadial = upd;
      } else if (level === "builder") {
        const box = overlay(host, "left:12px;top:12px;font-family:ui-monospace,Menlo,monospace;");
        const rows = ["4p", "3d", "4s", "3p", "3s", "2p", "2s", "1s"];
        const nBox = s => ({ s: 1, p: 3, d: 5 }[s[1]]);
        const setZ = Z => {
          const occ = configOf(Z);
          let last = "1s"; for (const [s] of FILL) if (occ[s] > 0) last = s;
          if (Z === 24 || Z === 29) last = "3d";
          box.innerHTML = `<div style="font:600 13px system-ui;margin-bottom:6px;color:${C.gold}">Orbital boxes (energy ↑)</div>` + rows.map(s => {
            const b = nBox(s), k = occ[s];
            const cells = Array.from({ length: b }, (_, i) => { const up = i < Math.min(k, b), dn = i < k - b; return `<span style="display:inline-block;width:22px;height:20px;border:1px solid ${s === last ? C.gold : "rgba(243,236,224,.35)"};margin-right:2px;text-align:center;line-height:20px;color:${C.sky}">${up ? "↑" : ""}${dn ? "↓" : ""}</span>`; }).join("");
            return `<div style="margin:2px 0;opacity:${k ? 1 : 0.45}"><span style="display:inline-block;width:26px;color:${s === last ? C.gold : C.ink}">${s}</span>${cells}</div>`;
          }).join("");
          const order = Z === 24 || Z === 29 ? ["1s", "2s", "2p", "3s", "3p", "4s", "3d"] : FILL.map(f => f[0]);
          const str = order.filter(s => occ[s] > 0).map(s => s + sup(occ[s])).join(" ");
          const shells = [1, 2, 3, 4].map(n => Object.keys(occ).filter(s => +s[0] === n).reduce((a, s) => a + occ[s], 0)).filter(x => x > 0);
          readout.innerHTML = `<b>${NAME[Z - 1][0].toUpperCase() + NAME[Z - 1].slice(1)} (${SYM[Z - 1]})</b>, ${Z} electron${Z > 1 ? "s" : ""}: ${str} &nbsp;·&nbsp; shells ${shells.join(", ")} ${Z === 24 || Z === 29 ? "&nbsp;·&nbsp; <span style='color:" + C.coral + "'>exception: a half-full or full 3d is extra stable</span>" : ""}<br><i style="background:${C.gold}"></i>Cloud: the shape of the ${last} subshell, where the last electron went.`;
          if (last !== key || !count) { key = last; build(); }
        };
        ui.slider("Electrons", 1, 36, 1, 11, v => { setZ(v); return SYM[v - 1]; });
      } else {
        const keys = level === "scholar" ? ["1s", "2s", "2p", "3s", "3p", "3d", "3dxy"] : ["1s", "2s", "2p", "3p", "3d", "3dxy"];
        const label = k => k === "3d" ? "3d z²" : k === "3dxy" ? "3d xy" : k;
        const describe = () => {
          const o = ORB[key], E = (-13.6 / (o.n * o.n)).toFixed(2);
          return `<b>${label(key)}</b>: n = ${o.n}, l = ${o.l}, ${o.m} · radial nodes ${o.n - o.l - 1}, angular nodes ${o.l} · E = −13.6/${o.n}² = ${E} eV<br><i style="background:${C.coral}"></i>ψ &gt; 0 &nbsp; <i style="background:${C.sky}"></i>ψ &lt; 0 &nbsp; <i style="background:${C.leaf}"></i>nodal surfaces (ψ = 0)`;
        };
        ui.toggle(keys.map(label), i => { key = keys[i]; build(); });
        ui.toggle(["Whole cloud", "Slice"], i => { slab = i === 1; build(); });
        ui.button("Nodes on/off", () => { showNodes = !showNodes; nodes.visible = showNodes; });
        if (level === "scholar") {
          const ov = overlay(host, "right:12px;top:12px;padding:8px;");
          const cv = document.createElement("canvas"); cv.width = 440; cv.height = 250; cv.style.cssText = "position:static;width:220px;height:125px;display:block"; ov.append(cv);
          const g = cv.getContext("2d");
          drawRadial = () => {
            const o = ORB[key]; g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, 220, 125);
            const W = 200, H = 90, x0 = 12, y0 = 104, Rm = o.R * 0.85; let mx = 0; const ys = [];
            for (let i = 0; i <= 200; i++) { const r = Rm * i / 200, v = o.rad(r), p = r * r * v * v; ys.push(p); mx = Math.max(mx, p); }
            g.strokeStyle = "rgba(243,236,224,.3)"; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + W, y0); g.stroke();
            g.fillStyle = "rgba(255,207,90,.18)"; g.strokeStyle = C.gold; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x0, y0);
            ys.forEach((p, i) => g.lineTo(x0 + W * i / 200, y0 - H * p / mx)); g.lineTo(x0 + W, y0); g.closePath(); g.fill(); g.stroke();
            radialNodes(o).forEach(r => { const x = x0 + W * r / Rm; g.strokeStyle = C.leaf; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y0 - H); g.stroke(); g.setLineDash([]); });
            g.font = "600 11px system-ui"; g.fillStyle = C.ink; g.fillText("radial distribution P(r) = r²R²", x0, 12);
            g.font = "10px system-ui"; g.fillStyle = "rgba(243,236,224,.6)"; g.fillText("r →  0 … " + Math.round(Rm) + " a₀", x0 + W - 70, y0 + 13);
            readout.innerHTML = describe();
          };
        } else {
          const ov = overlay(host, "right:12px;top:12px;width:250px;");
          const M = [["HF", 4, "Hartree–Fock: mean field, no correlation"], ["DFT", 3, "Kohn–Sham DFT (hybrid ≈ N⁴)"], ["MP2", 5, "2nd-order perturbation theory"], ["CCSD(T)", 7, "coupled cluster gold standard"], ["FCI", 0, "full CI: exact within the basis"]];
          let mi = 3, N = 200;
          const lf = n => { let s = 0; for (let i = 2; i <= n; i++) s += Math.log10(i); return s; };
          const logOps = (m, N) => { if (m[1]) return m[1] * Math.log10(N); const ne = Math.max(2, Math.round(N / 5)), k = Math.round(ne / 2); return 2 * (lf(N) - lf(k) - lf(N - k)) + 2 * Math.log10(N); };
          const human = lg => { const s = lg - 15; if (s < -3) return "< 1 ms"; if (s < 0) return Math.round(10 ** (s + 3)) + " ms"; if (s < 1.78) return (10 ** s).toFixed(1) + " s"; if (s < 3.56) return Math.round(10 ** s / 60) + " min"; if (s < 4.94) return Math.round(10 ** s / 3600) + " h"; if (s < 7.5) return Math.round(10 ** s / 86400) + " days"; if (s < 17.64) return "10^" + (s - 7.5).toFixed(0) + " years"; return "≫ age of Universe"; };
          const draw = () => {
            ov.innerHTML = `<div style="font:600 13px system-ui;margin-bottom:6px;color:${C.gold}">Cost at N = ${N} basis functions</div>` + M.map((m, i) => {
              const lg = logOps(m, N), w = clamp(lg / 60, 0.02, 1) * 100;
              return `<div style="margin:4px 0;opacity:${i === mi ? 1 : 0.6}"><div style="display:flex;justify-content:space-between"><span>${m[0]}</span><span>~10^${lg.toFixed(0)} ops · ${human(lg)}</span></div><div style="height:7px;border-radius:4px;background:rgba(243,236,224,.12)"><div style="height:7px;border-radius:4px;width:${w}%;background:${i === mi ? C.coral : C.sky}"></div></div></div>`;
            }).join("") + `<div style="margin-top:6px;color:rgba(243,236,224,.55)">Illustrative: formal scaling at 10¹⁵ operations per second. FCI counts determinants for N/5 electrons.</div>`;
            const m = M[mi];
            readout.innerHTML = describe() + `<br><b>${m[0]}</b>: ${m[2]}; ${m[1] ? "cost grows as N" + sup(m[1]) + ", so doubling N costs " + 2 ** m[1] + "× more." : "cost grows combinatorially, which is why exact answers need new ideas (neural wavefunctions, DMRG, quantum computers)."}`;
          };
          ui.toggle(M.map(m => m[0]), i => { mi = i; draw(); }, 3);
          ui.slider("Basis functions N", 20, 2000, 10, N, v => { N = v; draw(); return v; });
          drawRadial = draw;
        }
      }
      if (!count) build(); else drawRadial?.();

      return (t, dt) => {
        shown = Math.min(Math.min(target, count), shown + dt * (level === "explorer" ? 900 : 3000));
        geo.setDrawRange(0, Math.floor(shown));
        const pulse = 1 + Math.sin(t * 3) * 0.12; nuc.scale.setScalar(pulse);
      };
    }, { cam: [0, 3.5, 12.5] });
  },
};
