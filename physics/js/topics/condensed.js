// Topic 14: Condensed matter & superconductors.
// Model (3D): a crystal lattice you can heat (melting), with electrons and band gaps (builder),
// an Ising magnet in Metropolis Monte Carlo (scholar), and Cooper pairs + Meissner levitation (frontier).
import { stage3d, C, rnd, clamp, fmt } from "../kit.js";

const L = (big, analogy, story, key, tryIt, quiz) => ({ big, analogy, story, key, tryIt, quiz });
const SC = [
  ["aluminium", 1.2, "ambient", "1911 onwards: the 'textbook' BCS type"],
  ["niobium", 9.2, "ambient", "used in MRI magnets (as niobium-titanium)"],
  ["MgB₂", 39, "ambient", "found in 2001, a plain two-gap BCS metal"],
  ["YBCO cuprate", 92, "ambient", "first one above liquid nitrogen (77 K), 1987"],
  ["Hg-1223 cuprate", 133, "ambient", "record at normal pressure since 1993"],
  ["LaH₁₀ hydride", 250, "170 GPa", "2019, in a diamond anvil, over 1.5 million atmospheres"],
];

export default {
  id: "condensed", n: 14, color: "#6fe0c0",
  title: "Condensed matter & superconductors",
  short: "Materials",
  hook: "Put a billion billion atoms together and strange new rules appear, like a magnet that floats in mid-air.",
  edge: ["superconductors"],
  levels: {
    explorer: L(
      "When huge numbers of atoms team up, the group behaves in ways no single atom could, like a crystal, a magnet or a superconductor.",
      "One person in a stadium cannot do the wave. Thousands of people, each only watching their neighbours, can. Materials are like that.",
      [
        "Look at salt, a diamond or a metal spoon. Their atoms sit in neat, repeating patterns called crystals, like oranges stacked in a shop. The atoms are never still. They jiggle on their springs, and the warmer the crystal, the harder they jiggle. Heat it enough and the pattern falls apart. That is melting.",
        "Metals conduct electricity because some of their electrons are free to wander between atoms. In glass or plastic, every electron is stuck, so electricity cannot flow. In between is silicon, the stuff of computer chips. It is a semiconductor: a little warmth, light, or a tiny added dose of another element can free some electrons.",
        "Now the wow. In 1911 Heike Kamerlingh Onnes cooled mercury to about four degrees above the coldest possible temperature, and its electrical resistance dropped to exactly zero. It was the first superconductor. A current in a loop of superconductor can run for years without any battery. A superconductor also pushes magnets away, so a magnet can float above it. This is called the Meissner effect.",
        "The catch is the cold. Most superconductors need to be colder than the surface of Pluto. Scientists are hunting for ones that work at room temperature, which could make power cables that waste nothing.",
      ],
      { label: "The idea in a sentence", formula: "many atoms together → new behaviour", note: "Heat makes atoms jiggle more. Cold lets the electrons team up and flow with no resistance." },
      "Slide Heat up and watch the atoms jiggle, then the crystal melt. Cool it down below the dotted line. The magnet should float.",
      [
        { q: "What happens to a crystal when you heat it a lot?", options: ["Atoms stop moving", "The pattern breaks and it melts", "It gets lighter", "It becomes a magnet"], answer: 1, why: "Big jiggling breaks the neat pattern. That is melting." },
        { q: "Why does glass not conduct electricity?", options: ["It is too cold", "Its electrons are stuck and cannot wander", "It has no atoms", "It is see-through"], answer: 1, why: "Conduction needs electrons that are free to move." },
        { q: "What is special about a superconductor?", options: ["It is very hot", "It has zero electrical resistance", "It is very heavy", "It makes light"], answer: 1, why: "A current can flow without losing any energy as heat." },
      ]),
    builder: L(
      "Electrons in a solid live in energy bands. Whether a material is a metal, a semiconductor or an insulator depends on the gap between the filled band and the empty one.",
      "Picture a car park with two floors. If the lower floor is full and the upper floor is empty, cars (electrons) cannot move unless a ramp lets some climb up. The bigger the gap, the harder the ramp.",
      [
        "In a single atom, electrons have separate energy levels. In a solid with 10²³ atoms, the levels spread into bands. The valence band is the top filled one. The conduction band is the next one up. Between them may sit a band gap E_g, an energy range with no allowed states.",
        "In a metal, the top band is partly filled, so electrons can move at once. In an insulator, the gap is large, such as 5.5 eV for diamond, so no electrons can reach the conduction band. In a semiconductor, the gap is smaller, such as 1.12 eV for silicon. Heat can lift a few electrons across.",
        "Worked example. At room temperature (300 K) thermal energy is kT = 0.0259 eV. The fraction of electrons across the gap goes roughly as exp(−E_g / 2kT). For silicon this is exp(−1.12 / 0.0518) = exp(−21.6) ≈ 4 × 10⁻¹⁰. That is small but there are so many electrons that silicon conducts a little. For diamond it is exp(−106) ≈ 10⁻⁴⁶, which is effectively none.",
        "A photon can lift an electron if its energy E = 1240 / λ (E in eV, λ in nm) is at least E_g. For silicon, λ ≤ 1240 / 1.12 = 1107 nm, which is why silicon solar cells can use visible and near-infrared light.",
        "Warming a metal makes it conduct worse, because jiggling atoms get in the way of electrons. Warming a semiconductor makes it conduct better. Cooling some metals past a critical temperature T_c drops the resistance to exactly zero.",
      ],
      { label: "Carriers across a band gap", formula: "fraction ≈ exp(−E_g / 2kT)     λ_max = 1240 / E_g", note: "E_g in eV, k = 8.617 × 10⁻⁵ eV/K, λ in nm. A bigger gap or lower temperature means exponentially fewer free electrons." },
      "Switch between Metal, Semiconductor and Insulator and raise the temperature. Which one gains free electrons (glowing dots) as it heats? Read the fraction in the box.",
      [
        { q: "Silicon has E_g = 1.12 eV. What is the longest wavelength photon that can lift an electron across?", options: ["About 550 nm", "About 1100 nm", "About 3000 nm", "About 300 nm"], answer: 1, why: "λ = 1240 / 1.12 = 1107 nm." },
        { q: "You warm up a semiconductor. Its conductivity:", options: ["Falls", "Rises", "Stays the same", "Becomes zero"], answer: 1, why: "More electrons cross the gap at higher temperature." },
        { q: "What makes diamond an insulator?", options: ["A large band gap of 5.5 eV", "It is transparent", "It has no electrons", "It is cold"], answer: 0, why: "Almost no electrons can be thermally lifted across 5.5 eV." },
        { q: "Why does a metal conduct worse when hot?", options: ["Fewer electrons", "More atom jiggling scatters electrons", "A bigger gap", "It becomes a semiconductor"], answer: 1, why: "Lattice vibrations scatter the electrons." },
      ]),
    scholar: L(
      "A phase transition is a collective switch. The Ising model shows how local rules plus temperature produce sudden global order.",
      "A field of compasses, each nudged by its neighbours. Cold, they all line up. Hot, they point everywhere and cancel out. In between there is a sharp tipping point.",
      [
        "Band structure first. In the tight-binding model, electrons hop between sites with amplitude t, giving E(k) = −2t cos(ka) in one dimension, a band of width 4t. A Bloch wave ψ_k(x) = e^{ikx} u_k(x) is the exact eigenstate form for any periodic potential. Filling bands to the Fermi level gives metals or insulators, and the density of states g(E) controls heat capacity C = (π²/3) g(E_F) k² T.",
        "Interactions give phases. The Ising model puts spins s_i = ±1 on a lattice with energy H = −J Σ⟨ij⟩ s_i s_j. Its partition function is Z = Σ e^{−H/kT}, and the free energy is F = −kT ln Z. In Metropolis Monte Carlo you flip one spin at a time, accepting with probability min(1, e^{−ΔE/kT}). It samples the Boltzmann distribution without needing Z.",
        "Mean-field theory replaces neighbours by their average and gives m = tanh(zJm/kT), so a magnetisation appears below T_c = zJ/k (6J/k on the cubic lattice). It overestimates T_c. Onsager's exact 1944 solution of the 2D square lattice gives T_c = 2J / (k ln(1+√2)) ≈ 2.269 J/k. The 3D cubic lattice has no closed form; numerics give T_c ≈ 4.51 J/k, which is what you see in the model.",
        "Near T_c, m ∝ (T_c − T)^β, with β = 1/8 in 2D and β ≈ 0.326 in 3D. These critical exponents depend only on dimension and symmetry (universality), not on details. Fluctuations grow at every length scale, so the simulation slows down near T_c (critical slowing down). Where this picture breaks: real magnetism needs quantum exchange, and the Ising model cannot give superconductivity, which needs a complex order parameter.",
      ],
      { label: "Ising energy and Metropolis rule", formula: "H = −J Σ s_i s_j     P(flip) = min(1, e^{−ΔE / kT})", note: "J is the coupling, s = ±1 the spins, ΔE the energy change of the flip. T in units of J/k." },
      "Start from all spins up and drag T across 4.5. Watch the magnetisation M collapse and the dots of the M(T) curve fill in. Try sitting right at T_c and notice the slow, patchy domains.",
      [
        { q: "In Metropolis Monte Carlo, a flip that lowers the energy is:", options: ["Always accepted", "Always rejected", "Accepted with probability 1/2", "Accepted only if T = 0"], answer: 0, why: "ΔE < 0 gives e^{−ΔE/kT} > 1, so the move is taken." },
        { q: "Why does mean-field theory overestimate T_c?", options: ["It ignores fluctuations", "It uses the wrong J", "It has too few spins", "It ignores energy"], answer: 0, why: "Fluctuations disorder the system earlier than the average-field picture says." },
        { q: "What does universality mean?", options: ["All materials have the same T_c", "Critical exponents depend only on dimension and symmetry", "All models are equal", "Phase transitions never happen"], answer: 1, why: "Very different systems share the same exponents near T_c." },
        { q: "The 1D tight-binding band E(k) = −2t cos(ka) has total width:", options: ["2t", "4t", "t", "8t"], answer: 1, why: "It runs from −2t to +2t." },
      ]),
    frontier: L(
      "High-temperature superconductivity has no agreed mechanism after nearly 40 years, yet new families keep appearing, from twisted graphene to nickelates and hydrides.",
      "Nobody can yet write down the recipe, so the field is like cooking by taste: try a new combination, measure it, and be careful to check that you did not fool yourself.",
      [
        "Background. BCS theory (1957) explains conventional superconductors: phonons bind electrons into Cooper pairs with gap Δ ≈ 1.76 kT_c. Cuprates (1986) reach 133 K at ambient pressure (Hg-1223, 1993) and about 164 K under pressure. Their d-wave pairing is thought to come from strong repulsion, as in the Hubbard model, but the pairing glue and the strange-metal normal state (resistance linear in T) remain unsettled. Numerical studies of the 2D Hubbard model and cold-atom quantum simulators attack this directly.",
        "Hydrides. H₃S (about 203 K, 2015) and LaH₁₀ (about 250 K at roughly 170 GPa, 2019) are conventional phonon superconductors, found with DFT-guided searches. They need diamond anvil cells, so no practical use yet. A separate claim of room-temperature superconductivity in carbonaceous sulfur hydride (Dias, Nature 2020) and lutetium hydride (Nature 2023) was retracted after data problems and the inability of others to reproduce it.",
        "Nickelates. Superconductivity in infinite-layer Nd₀.₈Sr₀.₂NiO₂ films appeared in 2019. Bulk La₃Ni₂O₇ reached about 80 K under about 14 GPa in 2023 (Sun et al.). In 2025 several groups reported superconductivity with onset above 40 K at ambient pressure in compressively strained La₃Ni₂O₇ thin films, the first nickelate family above liquid-nitrogen-adjacent cuprate-like regimes at no pressure.",
        "Moiré and topological matter. Magic-angle twisted bilayer graphene (about 1.1°, Cao et al., 2018) shows superconductivity and correlated insulators in flat bands. Twisted MoTe₂ shows fractional quantum anomalous Hall states (2023) without a magnetic field, and twisted WSe₂ and rhombohedral graphene have joined the superconductors in 2024 to 2025. Topological phases (Nobel 2016) also promise protected qubits.",
        "Lesson: LK-99. In July 2023 a Korean group posted a claim of room-temperature, ambient-pressure superconductivity in copper-doped lead apatite. Within weeks, groups worldwide found that the resistance drop at about 385 K came from a structural transition of a Cu₂S impurity, and pure crystals are insulators. It was not a superconductor. Zero resistance and the Meissner effect together, reproduced independently, are the standard.",
      ],
      { label: "BCS gap and London penetration depth", formula: "Δ(0) ≈ 1.76 k_B T_c     λ_L = √(m / μ₀ n_s e²)", note: "Δ is the energy to break a Cooper pair. λ_L is how far a magnetic field penetrates a superconductor, typically 100 nm. n_s is the superfluid electron density." },
      "Pick materials with Next material, then sweep T through its T_c. Below T_c the electrons pair up, resistance reads exactly zero and the magnet lifts off. Notice how far apart the Tc values are.",
      [
        { q: "What was the status of LK-99 after replication attempts?", options: ["A confirmed room-temperature superconductor", "Not a superconductor: a Cu₂S impurity transition explained the resistance drop", "A semiconductor with T_c = 400 K", "Not tested"], answer: 1, why: "Independent groups found no zero resistance and no Meissner levitation." },
        { q: "LaH₁₀ reaches about 250 K but is hard to use because:", options: ["It needs about 170 GPa", "It is radioactive", "It is toxic gas", "It is too thin"], answer: 0, why: "It only superconducts at extreme pressure in diamond anvil cells." },
        { q: "Which statement about cuprate pairing is true?", options: ["The mechanism is settled", "It is probably not simple phonon pairing and remains debated", "It is exactly BCS", "It needs no electrons"], answer: 1, why: "d-wave pairing from strong correlations is favoured but not proven." },
        { q: "Which pair of observations is the accepted proof of superconductivity?", options: ["High resistance and heat", "Zero resistance and the Meissner effect", "Colour change and magnetism", "Low density and a gap"], answer: 1, why: "Both together, reproduced independently, show a true superconducting state." },
      ]),
  },
  sources: [
    ["PhET: Band Structure simulation (University of Colorado)", "https://phet.colorado.edu/en/simulations/band-structure"],
    ["OpenStax University Physics Vol. 3, ch. 9: Condensed matter physics", "https://openstax.org/books/university-physics-volume-3/pages/9-introduction"],
    ["The Nobel Prize in Physics 2016: topological phase transitions (popular information)", "https://www.nobelprize.org/prizes/physics/2016/popular-information/"],
    ["Cao et al., Unconventional superconductivity in magic-angle graphene superlattices (Nature, 2018)", "https://www.nature.com/articles/nature26160"],
    ["Drozdov et al., Superconductivity at 250 K in lanthanum hydride (Nature, 2019)", "https://www.nature.com/articles/s41586-019-1201-8"],
    ["Sun et al., Signatures of superconductivity near 80 K in La₃Ni₂O₇ (Nature, 2023)", "https://www.nature.com/articles/s41586-023-06408-7"],
    ["Lee, Kim, Kwon: The first room-temperature ambient-pressure superconductor, LK-99 claim (arXiv, 2023)", "https://arxiv.org/abs/2307.12008"],
    ["Garisto, LK-99 isn't a superconductor (Nature news, 2023)", "https://www.nature.com/articles/d41586-023-02585-7"],
  ],

  model(host, level) {
    return stage3d(host, api => {
      const { THREE, scene, camera, controls, ui } = api;
      const N = 6, M = N * N * N, off = (N - 1) / 2;
      scene.background = new THREE.Color(C.bg);
      const tex = (() => { const c = document.createElement("canvas"); c.width = c.height = 32; const g = c.getContext("2d"); const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, "#fff"); gr.addColorStop(0.4, "rgba(255,255,255,.7)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })();

      // ----- atoms
      const geo = new THREE.SphereGeometry(0.2, 14, 10);
      const mat = new THREE.MeshStandardMaterial({ roughness: 0.4, metalness: 0.1 });
      const atoms = new THREE.InstancedMesh(geo, mat, M); scene.add(atoms);
      const site = [], disp = new Float32Array(M * 3), vel = new Float32Array(M * 3), spin = new Int8Array(M).fill(1);
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let k = 0; k < N; k++) site.push([i - off, j - off, k - off]);
      const idx = (i, j, k) => ((i + N) % N) * N * N + ((j + N) % N) * N + ((k + N) % N);
      const nbr = site.map((_, n) => { const k = n % N, j = Math.floor(n / N) % N, i = Math.floor(n / (N * N)); return [idx(i + 1, j, k), idx(i - 1, j, k), idx(i, j + 1, k), idx(i, j - 1, k), idx(i, j, k + 1), idx(i, j, k - 1)]; });
      // bonds between non-periodic neighbours
      const bonds = []; site.forEach((_, n) => { const k = n % N, j = Math.floor(n / N) % N, i = Math.floor(n / (N * N)); if (i < N - 1) bonds.push([n, idx(i + 1, j, k)]); if (j < N - 1) bonds.push([n, idx(i, j + 1, k)]); if (k < N - 1) bonds.push([n, idx(i, j, k + 1)]); });
      const bpos = new Float32Array(bonds.length * 6), bgeo = new THREE.BufferGeometry(); bgeo.setAttribute("position", new THREE.BufferAttribute(bpos, 3));
      const bmat = new THREE.LineBasicMaterial({ color: "#6fe0c0", transparent: true, opacity: 0.22 }); const lines = new THREE.LineSegments(bgeo, bmat); scene.add(lines);

      // ----- electrons / cooper pairs
      const NE = 60, epos = new Float32Array(NE * 3), evel = new Float32Array(NE * 3);
      for (let i = 0; i < NE * 3; i++) { epos[i] = rnd(-3, 3); evel[i] = rnd(-1, 1); }
      const egeo = new THREE.BufferGeometry(); egeo.setAttribute("position", new THREE.BufferAttribute(epos, 3)); egeo.setDrawRange(0, 0);
      const emat = new THREE.PointsMaterial({ map: tex, size: 0.5, color: "#ffe27a", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
      const elec = new THREE.Points(egeo, emat); scene.add(elec);
      const pairLines = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: "#7ff0d0", transparent: true, opacity: 0.8 }));
      const plpos = new Float32Array((NE / 2) * 6); pairLines.geometry.setAttribute("position", new THREE.BufferAttribute(plpos, 3)); pairLines.visible = false; scene.add(pairLines);

      // ----- magnet (levitates over a superconductor)
      const magnet = new THREE.Group();
      const mN = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.4, 0.9), new THREE.MeshStandardMaterial({ color: "#ff5d6c" })), mS = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.4, 0.9), new THREE.MeshStandardMaterial({ color: "#6fd3ff" }));
      mN.position.x = -0.45; mS.position.x = 0.45; magnet.add(mN, mS); magnet.scale.set(1.1, 1, 1.1); scene.add(magnet);
      magnet.visible = level === 0 || level === 3;
      const restY = off + 0.55; magnet.position.y = restY; let hover = 0;

      // ----- state
      let T = level === 2 ? 0.1 : level === 0 ? 0.5 : 0.3;        // 0..1 "heat" for vibration
      let tJ = 2.0;                                                // Ising T in J/k
      let matIdx = 1, scIdx = 3, TK = 100;                          // builder material, frontier material, kelvin
      const GAP = [0, 1.12, 5.5], NAME = ["Metal", "Semiconductor (silicon)", "Insulator (diamond)"];
      const read = ui.readout(); read.style.lineHeight = "1.35";
      const ema = new Array(31).fill(null);

      if (level === 0) ui.slider("Heat", 0, 1, 0.01, T, v => { T = v; return v < 0.25 ? "very cold" : v < 0.75 ? "solid" : "melting!"; });
      if (level === 1) {
        ui.toggle(["Metal", "Semiconductor", "Insulator"], i => { matIdx = i; }, 1);
        ui.slider("Temperature", 0, 1, 0.01, T, v => { T = v; return `${Math.round(v * 1500)} K`; });
      }
      if (level === 2) {
        ui.slider("T (J/k)", 0.5, 8, 0.05, tJ, v => { tJ = v; return v.toFixed(2); });
        ui.button("All up", () => spin.fill(1)); ui.button("Random", () => { for (let i = 0; i < M; i++) spin[i] = Math.random() < 0.5 ? 1 : -1; });
      }
      if (level === 3) {
        ui.slider("Temperature", 0, 300, 1, TK, v => { TK = v; return `${v} K`; });
        ui.button("Next material", () => { scIdx = (scIdx + 1) % SC.length; });
      }

      const colA = new THREE.Color(), cold = new THREE.Color("#6fd3ff"), hot = new THREE.Color("#ff7a57"), up = new THREE.Color("#ffcf5a"), dn = new THREE.Color("#7b6cf0"), sc = new THREE.Color("#7ff0d0");
      const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3();
      function sweep() { for (let n = 0; n < M; n++) { const s = Math.floor(Math.random() * M); let sum = 0; for (const b of nbr[s]) sum += spin[b]; const dE = 2 * spin[s] * sum; if (dE <= 0 || Math.random() < Math.exp(-dE / tJ)) spin[s] = -spin[s]; } }
      const svg = (pts, xmax, xmin, tc, w = 220, h = 90) => {
        let s = `<svg width="${w}" height="${h}" style="background:rgba(255,255,255,.04);border-radius:6px"><line x1="30" y1="${h - 16}" x2="${w - 6}" y2="${h - 16}" stroke="#888"/><line x1="30" y1="6" x2="30" y2="${h - 16}" stroke="#888"/>`;
        const X = x => 30 + (x - xmin) / (xmax - xmin) * (w - 36), Y = y => h - 16 - y * (h - 24);
        s += `<line x1="${X(tc)}" y1="6" x2="${X(tc)}" y2="${h - 16}" stroke="#ffcf5a" stroke-dasharray="3 3"/><text x="${X(tc) + 3}" y="16" font-size="10" fill="#ffcf5a">T_c</text><text x="4" y="14" font-size="10" fill="#aaa">|M|</text><text x="${w - 28}" y="${h - 3}" font-size="10" fill="#aaa">T</text>`;
        pts.forEach(([x, y]) => { s += `<circle cx="${X(x)}" cy="${Y(y)}" r="2.4" fill="#7ff0d0"/>`; });
        return s + "</svg>";
      };
      let tick = 0;

      return (time, dt) => {
        tick++;
        // effective vibration parameter and melt
        let Tv = T, Kk = 30;
        if (level === 2) Tv = 0.12; if (level === 3) Tv = 0.05 + 0.2 * TK / 300;
        const melted = (level <= 1) && Tv > 0.75; if (melted) Kk = 1.5;
        const varx = 0.03 * Tv / 0.75, kT = 30 * varx, gamma = 3, sig = Math.sqrt(2 * gamma * kT * (1 / 60));
        for (let s = 0; s < 2; s++) for (let i = 0; i < M * 3; i++) {
          const g = (Math.random() + Math.random() + Math.random() + Math.random() - 2) * 1.73;
          vel[i] += (-Kk * disp[i] - gamma * vel[i]) / 120 * 1 + sig * g * 0.7; disp[i] += vel[i] / 120 * 1; disp[i] = clamp(disp[i], -1.4, 1.4);
        }
        if (level === 2) for (let s = 0; s < 2; s++) sweep();
        let mag = 0; for (let i = 0; i < M; i++) mag += spin[i]; mag /= M;
        // colours + transforms
        const tc = level === 3 ? SC[scIdx][1] : 0, superc = level === 3 && TK < tc;
        for (let n = 0; n < M; n++) {
          p.set(site[n][0] + disp[n * 3], site[n][1] + disp[n * 3 + 1], site[n][2] + disp[n * 3 + 2]); m4.compose(p, q, one); atoms.setMatrixAt(n, m4);
          if (level === 2) colA.copy(spin[n] > 0 ? up : dn);
          else if (level === 3) colA.copy(superc ? sc : cold).lerp(hot, superc ? 0 : clamp(TK / 300, 0, 1) * 0.6);
          else colA.copy(cold).lerp(hot, clamp(Tv / 0.9, 0, 1));
          atoms.setColorAt(n, colA);
          if (melted) bmat.opacity = 0.05;
        }
        atoms.instanceMatrix.needsUpdate = true; atoms.instanceColor.needsUpdate = true; bmat.opacity = melted ? 0.05 : 0.22;
        for (let b = 0; b < bonds.length; b++) { const [a, c] = bonds[b]; for (let d = 0; d < 3; d++) { bpos[b * 6 + d] = site[a][d] + disp[a * 3 + d]; bpos[b * 6 + 3 + d] = site[c][d] + disp[c * 3 + d]; } }
        bgeo.attributes.position.needsUpdate = true;

        // electrons
        const f = level === 1 ? (matIdx === 0 ? 1 : Math.exp(-GAP[matIdx] / (2 * 8.617e-5 * Math.max(T * 1500, 1)))) : 1;
        let ne = 0; if (level === 1) ne = matIdx === 0 ? NE : Math.round(NE * clamp(f * 1e3, 0, 1)); else if (level === 3) ne = NE;
        egeo.setDrawRange(0, ne);
        pairLines.visible = level === 3 && superc;
        if (ne) {
          const speed = level === 1 ? 1.2 : 1.6;
          for (let i = 0; i < ne; i++) {
            const pairIdx = i >> 1, partner = (i & 1) ? -1 : 1;
            if (level === 3 && superc) { // coherent flow, paired with partner offset
              if (i & 1) continue;
              epos[i * 3] += 1.4 * dt; if (epos[i * 3] > 3) epos[i * 3] -= 6;
              epos[i * 3 + 1] = Math.sin(time * 0.6 + pairIdx) * 2 + 0 * partner; epos[i * 3 + 2] = Math.cos(pairIdx * 1.7) * 2.2;
              epos[(i + 1) * 3] = epos[i * 3] - 0.55; epos[(i + 1) * 3 + 1] = epos[i * 3 + 1]; epos[(i + 1) * 3 + 2] = epos[i * 3 + 2];
              const pl = pairIdx * 6; plpos[pl] = epos[i * 3]; plpos[pl + 1] = epos[i * 3 + 1]; plpos[pl + 2] = epos[i * 3 + 2]; plpos[pl + 3] = epos[(i + 1) * 3]; plpos[pl + 4] = epos[(i + 1) * 3 + 1]; plpos[pl + 5] = epos[(i + 1) * 3 + 2];
            } else {
              for (let d = 0; d < 3; d++) { const sc2 = 0.6 + Tv * 3; evel[i * 3 + d] += rnd(-1, 1) * 8 * dt * sc2; evel[i * 3 + d] = clamp(evel[i * 3 + d], -speed, speed); if (d === 0 && level === 1) evel[i * 3] += 0.8 * dt; epos[i * 3 + d] += evel[i * 3 + d] * dt * 1.4; if (Math.abs(epos[i * 3 + d]) > 3) epos[i * 3 + d] = -Math.sign(epos[i * 3 + d]) * 2.99; }
            }
          }
          egeo.attributes.position.needsUpdate = true; pairLines.geometry.attributes.position.needsUpdate = true;
          if (level === 3) pairLines.geometry.setDrawRange(0, superc ? NE : 0);
        }

        // magnet
        if (magnet.visible) {
          const cool = level === 0 ? T < 0.25 : superc; hover += ((cool ? 1 : 0) - hover) * Math.min(1, dt * 3);
          magnet.position.y = restY + hover * (1.4 + Math.sin(time * 2) * 0.05); magnet.rotation.y = time * 0.3 * hover;
        }

        // readouts
        if (tick % 6 === 0) {
          if (level === 0) read.textContent = T < 0.25 ? "Ice cold: the electrons team up, resistance vanishes and the magnet floats." : T < 0.75 ? "Warmer: the atoms jiggle harder. The magnet has dropped." : "Too hot! The crystal pattern collapses. This is melting.";
          if (level === 1) {
            const TKk = Math.round(T * 1500), g = GAP[matIdx];
            const fr = matIdx === 0 ? "free electrons everywhere" : `fraction across the gap ≈ ${f.toExponential(1)}`;
            const gh = 60, scale = gh / 6; const cbY = 8, vbY = 8 + (6 - g - 0.6) * scale + 0;
            const cb = matIdx === 0 ? "" : `<rect x="10" y="${6}" width="70" height="14" fill="#ffd84d" opacity=".55"/><rect x="10" y="${20 + g * scale}" width="70" height="14" fill="#6fd3ff" opacity=".6"/><line x1="86" y1="20" x2="86" y2="${20 + g * scale}" stroke="#fff"/><text x="92" y="${20 + g * scale / 2 + 4}" font-size="11" fill="#fff">E_g = ${g} eV</text>`;
            const mt = matIdx === 0 ? `<rect x="10" y="6" width="70" height="40" fill="#ffd84d" opacity=".4"/><text x="90" y="30" font-size="11" fill="#fff">bands overlap</text>` : "";
            read.innerHTML = `<b>${NAME[matIdx]}</b> at ${TKk} K: ${fr}. kT = ${(8.617e-5 * TKk).toFixed(3)} eV.<br><svg width="240" height="${matIdx === 2 ? 66 : 50}" style="background:rgba(255,255,255,.04);border-radius:6px">${cb}${mt}</svg>`;
          }
          if (level === 2) {
            const bi = Math.round((tJ - 0.5) / 0.25); if (bi >= 0 && bi < 31) ema[bi] = ema[bi] == null ? Math.abs(mag) : ema[bi] * 0.85 + Math.abs(mag) * 0.15;
            const pts = ema.map((v, i) => v == null ? null : [0.5 + i * 0.25, v]).filter(Boolean);
            const E = (() => { let e = 0; for (let n = 0; n < M; n++) for (let d = 0; d < 6; d += 2) e -= spin[n] * spin[nbr[n][d]]; return e / M; })();
            read.innerHTML = `T = ${tJ.toFixed(2)} J/k${Math.abs(tJ - 4.51) < 0.3 ? " (near T_c)" : tJ < 4.51 ? " (ordered)" : " (disordered)"}: M = ${mag.toFixed(2)}, E/N = ${E.toFixed(2)} J. Dashed line: T_c ≈ 4.51.<br>${svg(pts, 8, 0.5, 4.51)}`;
          }
          if (level === 3) {
            const m = SC[scIdx], R = superc ? "0 (exactly)" : (TK / 300).toFixed(2) + " R₃₀₀";
            read.innerHTML = `<b>${m[0]}</b>, T_c = ${m[1]} K (${m[2]}). ${m[3]}.<br>T = ${TK} K: ${superc ? "paired and flowing, magnet levitates (Meissner)" : "single electrons scatter, no levitation"}. Resistance ${R}. BCS gap if conventional: Δ ≈ ${(1.76 * 8.617e-2 * m[1]).toFixed(2)} meV.`;
          }
        }
      };
    }, { cam: level === 3 || level === 0 ? [7, 5, 9] : [6, 4, 8] });
  },
};
