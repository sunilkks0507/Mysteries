import { stage3d, C, clamp, molecule, label3d, ELEM, reduced } from "../kit.js";

// ── Species and reactions used by the balancing model ───────────
const MASS = { H: 1.008, C: 12.011, O: 15.999, Fe: 55.845 };
const t4 = 0.63;
const SPEC = {
  H2: { f: "H₂", el: { H: 2 }, atoms: [["H", -0.37, 0, 0], ["H", 0.37, 0, 0]], bonds: [[0, 1]], s: 0.62 },
  O2: { f: "O₂", el: { O: 2 }, atoms: [["O", -0.6, 0, 0], ["O", 0.6, 0, 0]], bonds: [[0, 1, 2]], s: 0.55 },
  H2O: { f: "H₂O", el: { H: 2, O: 1 }, atoms: [["O", 0, 0, 0], ["H", -0.76, 0.59, 0], ["H", 0.76, 0.59, 0]], bonds: [[0, 1], [0, 2]], s: 0.58 },
  CH4: { f: "CH₄", el: { C: 1, H: 4 }, atoms: [["C", 0, 0, 0], ["H", t4, t4, t4], ["H", -t4, -t4, t4], ["H", -t4, t4, -t4], ["H", t4, -t4, -t4]], bonds: [[0, 1], [0, 2], [0, 3], [0, 4]], s: 0.55 },
  CO2: { f: "CO₂", el: { C: 1, O: 2 }, atoms: [["C", 0, 0, 0], ["O", -1.16, 0, 0], ["O", 1.16, 0, 0]], bonds: [[0, 1, 2], [0, 2, 2]], s: 0.48 },
  Fe: { f: "Fe", el: { Fe: 1 }, atoms: [["Fe", 0, 0, 0]], bonds: [], s: 0.75 },
  Fe2O3: { f: "Fe₂O₃", el: { Fe: 2, O: 3 }, atoms: [["Fe", -0.95, 0, 0], ["Fe", 0.95, 0, 0], ["O", 0, 0.75, 0], ["O", 0, -0.4, 0.65], ["O", 0, -0.4, -0.65]], bonds: [[0, 2], [0, 3], [0, 4], [1, 2], [1, 3], [1, 4]], s: 0.5 },
  C3H8: {
    f: "C₃H₈", el: { C: 3, H: 8 }, s: 0.42,
    atoms: [["C", -1.27, -0.25, 0], ["C", 0, 0.45, 0], ["C", 1.27, -0.25, 0], ["H", -2.2, 0.3, 0], ["H", -1.27, -0.85, 0.85], ["H", -1.27, -0.85, -0.85], ["H", 2.2, 0.3, 0], ["H", 1.27, -0.85, 0.85], ["H", 1.27, -0.85, -0.85], ["H", 0, 1.05, 0.88], ["H", 0, 1.05, -0.88]],
    bonds: [[0, 1], [1, 2], [0, 3], [0, 4], [0, 5], [2, 6], [2, 7], [2, 8], [1, 9], [1, 10]],
  },
};
const RX = [
  { name: "Hydrogen + oxygen", kid: "Hydrogen burns", sp: [["H2", "O2"], ["H2O"]], bal: [2, 1, 2], type: "synthesis (also a combustion)", dH: -571.6, el: ["H", "O"] },
  { name: "Methane burns", kid: "Gas cooker flame", sp: [["CH4", "O2"], ["CO2", "H2O"]], bal: [1, 2, 1, 2], type: "combustion", dH: -890.4, el: ["C", "H", "O"] },
  { name: "Iron rusts", kid: "Iron rusts", sp: [["Fe", "O2"], ["Fe2O3"]], bal: [4, 3, 2], type: "synthesis (oxidation of iron)", dH: -1648.4, el: ["Fe", "O"] },
  { name: "Propane burns", kid: "Barbecue gas", sp: [["C3H8", "O2"], ["CO2", "H2O"]], bal: [1, 5, 3, 4], type: "combustion", dH: -2219.2, el: ["C", "H", "O"] },
];
const gcd = (a, b) => (b ? gcd(b, a % b) : a);

export default {
  id: "reactions",
  num: 4,
  title: "Reactions & equations",
  icon: "⚗️",
  hook: "When a log burns away to a small pile of ash, where did all the wood go? Not one single atom has vanished.",
  analogy: "A chemical reaction is like taking apart a LEGO castle and building a spaceship from the same bricks. The model looks completely different, but if you count the bricks before and after, every single one is still there.",
  levels: {
    explorer: {
      title: "Atoms swap partners",
      body: [
        "A <b>chemical reaction</b> happens when substances change into brand new substances. You see reactions every day: a cake rising in the oven, a bike chain going rusty, a candle burning, fireworks bursting in the sky. Chemists look for clues that a reaction has happened: fizzing bubbles of gas, a change of colour, heat or light given out, a new smell, or a cloudy solid suddenly appearing in a clear liquid.",
        "Here is the big secret. In a reaction, atoms are never made and never destroyed. They just let go of their old partners and hold hands with new ones. That means the total mass stays exactly the same. In the 1770s the French chemist Antoine Lavoisier proved this by weighing reactions inside sealed containers. A burning candle seems to get lighter only because the new substances it makes are invisible gases that float away into the air.",
        "Chemists write reactions as <b>equations</b>. The starting substances, called reactants, go on the left. An arrow means 'turns into'. The new substances, called products, go on the right. Because no atoms can appear or disappear, both sides must have the same number of each kind of atom. Making them match is called <b>balancing</b>. You do it by changing the big numbers in front, which tell you how many molecules there are. You must never change the small numbers inside a formula, because that would turn it into a different substance.",
        "Reactions come in a few families. In <b>burning</b>, a fuel joins with oxygen and gives out heat and light. In joining reactions, two things combine into one. In breaking reactions, one thing splits apart. Once you can count atoms, you can understand all of them.",
      ],
      key: [["Reaction", "substances changing into new substances"], ["Reactants", "what you start with, written on the left"], ["Products", "what you end up with, written on the right"], ["Conservation of mass", "atoms are never lost, so the total mass stays the same"], ["Balancing", "making the number of each atom match on both sides"]],
      try: "Pick a reaction, then change the numbers with the sliders until every kind of atom matches and the scale stops tipping.",
      quiz: [
        { q: "Which of these is a sign that a chemical reaction has happened?", a: ["Ice melting into water", "Bubbles of a new gas appearing", "Sugar being cut into smaller pieces"], c: 1, why: "A new gas means a new substance has formed. Melting and cutting do not make new substances." },
        { q: "A candle gets lighter as it burns. Why?", a: ["Atoms are destroyed by the flame", "Heat has no mass", "The new substances are gases that escape into the air"], c: 2, why: "The atoms are all still there, but they leave as carbon dioxide and water vapour." },
        { q: "When balancing an equation, what are you allowed to change?", a: ["The big numbers in front of each formula", "The small numbers inside a formula", "The arrow"], c: 0, why: "Changing small numbers would make a different substance, so you only change how many molecules there are." },
      ],
    },
    builder: {
      title: "Writing and balancing equations",
      body: [
        "A reaction can be written as a word equation (methane + oxygen → carbon dioxide + water) or a symbol equation. <b>State symbols</b> show the physical state: (s) solid, (l) liquid, (g) gas, (aq) dissolved in water. The <b>law of conservation of mass</b> says the total mass of products equals the total mass of reactants, because atoms are only rearranged. For example, 4 g of hydrogen burns with 32 g of oxygen to make exactly 36 g of water.",
        "Worked example: balance CH₄ + O₂ → CO₂ + H₂O. Carbon: 1 on each side, fine. Hydrogen: 4 on the left, 2 on the right, so put a 2 in front of H₂O. Now the right has 2 + 2 = 4 oxygen atoms but the left has 2, so put a 2 in front of O₂. The result is CH₄(g) + 2O₂(g) → CO₂(g) + 2H₂O(l). A good routine is to balance elements that appear in only one substance on each side first, and leave elements on their own (like O₂ or Fe) until last.",
        "Most reactions fit a handful of types. <b>Synthesis</b>: A + B → AB, such as 4Fe + 3O₂ → 2Fe₂O₃. <b>Decomposition</b>: AB → A + B, such as CaCO₃ → CaO + CO₂ in a lime kiln. <b>Displacement</b>: a more reactive element pushes out a less reactive one, as in Zn + CuSO₄ → ZnSO₄ + Cu. <b>Precipitation</b>: two solutions make an insoluble solid, as in AgNO₃ + NaCl → AgCl(s) + NaNO₃. <b>Combustion</b>: a fuel burns in oxygen, and <b>neutralisation</b>: acid + base → salt + water.",
        "Reactions also transfer energy. <b>Exothermic</b> reactions, like burning, give heat out to the surroundings. <b>Endothermic</b> reactions, like the one in an instant cold pack, take heat in. Many reactions are also <b>redox</b> reactions, where electrons move from one substance to another. A handy memory aid is OIL RIG: oxidation is loss of electrons, reduction is gain.",
      ],
      key: [["State symbols", "(s), (l), (g) and (aq) show the state of each substance"], ["Coefficient", "the number in front of a formula: how many molecules or formula units"], ["Exothermic", "gives out heat energy"], ["Endothermic", "takes in heat energy"], ["Redox", "a reaction where electrons are transferred: oxidation and reduction together"]],
      try: "Balance all four reactions. Watch the atom table and the mass totals: the scale only levels out when every element matches.",
      quiz: [
        { q: "What is the balanced equation for hydrogen burning?", a: ["H₂ + O₂ → H₂O", "2H₂ + O₂ → 2H₂O", "H₂ + O₂ → H₂O₂", "H₂ + O → H₂O"], c: 1, why: "Two H₂ give 4 H and one O₂ gives 2 O, matching two H₂O." },
        { q: "Zn + CuSO₄ → ZnSO₄ + Cu is an example of…", a: ["Decomposition", "Combustion", "Displacement"], c: 2, why: "Zinc is more reactive than copper and displaces it from its compound." },
        { q: "12 g of carbon burns completely in 32 g of oxygen. What mass of carbon dioxide forms?", a: ["44 g", "20 g", "32 g", "12 g"], c: 0, why: "Mass is conserved: 12 + 32 = 44 g." },
      ],
    },
    scholar: {
      title: "Stoichiometry, mechanisms and curly arrows",
      body: [
        "A balanced equation is a statement about stoichiometry, not about how the reaction happens. Balancing is linear algebra: write a composition matrix A (elements × species, with products counted negative) and find integer vectors x with Ax = 0. If the null space is one-dimensional the balance is unique up to scaling. Some equations have a two-dimensional null space, for example H₂ + O₂ → H₂O + H₂O₂, which can be balanced in infinitely many independent ways: then the mathematics cannot choose and only experiment can. Redox equations in solution are balanced with half-equations, for example MnO₄⁻ + 8H⁺ + 5e⁻ → Mn²⁺ + 4H₂O, adding H⁺, H₂O and electrons to balance O, H and charge.",
        "The <b>mechanism</b> is the sequence of elementary steps that actually occur. For an elementary step, molecularity (uni-, bi-, rarely termolecular) sets the rate law, and the slowest step limits the overall rate. In the S<sub>N</sub>2 reaction HO⁻ + CH₃Br → CH₃OH + Br⁻, a lone pair on hydroxide attacks the σ* orbital of C–Br from the back side as the bromide leaves, passing through one five-coordinate transition state with inversion of configuration: rate = k[CH₃Br][HO⁻]. A tertiary halide instead ionises first to a planar carbocation intermediate (S<sub>N</sub>1), so rate = k[RBr] and stereochemistry is scrambled.",
        "<b>Curly arrows</b>, introduced by Robert Robinson and Christopher Ingold in the 1920s, track electron pairs: each arrow starts at a lone pair or bond and ends where the new bond or lone pair forms. Half-headed fish-hook arrows move single electrons in radical chains, such as the photochlorination of methane (initiation Cl₂ → 2Cl•, propagation Cl• + CH₄ → HCl + CH₃•, then CH₃• + Cl₂ → CH₃Cl + Cl•, and termination by radical recombination).",
        "Why do some reactions go fast? <b>Collision theory</b> says rate = Z·p·e^(−Ea/RT): molecules must collide (Z), in the right orientation (steric factor p), with at least the activation energy. Arrhenius wrote k = A·e^(−Ea/RT). Transition state theory refines this with the Eyring equation, k = (k_BT/h)·e^(−ΔG‡/RT). Thermodynamics (ΔG) says whether products are favoured; kinetics (ΔG‡) says how quickly they form. Methane and oxygen are very favoured to react (ΔH° = −890 kJ/mol) yet sit together harmlessly until a spark supplies the activation energy.",
      ],
      key: [["Null space balancing", "solving Ax = 0 for the composition matrix to find stoichiometric coefficients"], ["Elementary step", "a single molecular event; its molecularity gives its rate law"], ["Rate-determining step", "the slowest step, which limits the overall rate"], ["Curly arrow", "shows movement of an electron pair (fish-hook arrow: one electron)"], ["Eyring equation", "k = (k_BT/h)·e^(−ΔG‡/RT), from transition state theory"]],
      try: "Balance propane combustion, then try doubling every coefficient: it is still balanced, the enthalpy doubles, and the readout tells you it is not in lowest terms.",
      quiz: [
        { q: "An S<sub>N</sub>2 reaction of a chiral secondary bromide with hydroxide gives…", a: ["A racemic mixture", "Retention of configuration", "Inversion of configuration", "No reaction"], c: 2, why: "Back-side attack through a single transition state flips the stereocentre (Walden inversion)." },
        { q: "Why can H₂ + O₂ → H₂O + H₂O₂ not be balanced uniquely?", a: ["Its composition matrix has a two-dimensional null space", "Hydrogen peroxide is unstable", "It is a redox reaction"], c: 0, why: "Two elements and four species give rank 2 and nullity 2, so there are two independent balances." },
        { q: "In collision theory, what does the steric factor p account for?", a: ["The temperature", "The activation energy", "The concentration", "The need for colliding molecules to be correctly oriented"], c: 3, why: "Only collisions with a suitable geometry can lead to reaction, so p is usually less than 1." },
      ],
    },
    frontier: {
      title: "Watching, predicting and automating reactions",
      body: [
        "For most of history chemists saw only the start and end of a reaction. Ahmed Zewail changed that with femtochemistry (Nobel Prize 1999): a pump laser pulse starts a reaction and a delayed probe pulse, tens of femtoseconds later, records where the atoms are, revealing the wavepacket of NaI oscillating between covalent and ionic forms before it falls apart. Today, ultrafast electron diffraction (for example at SLAC's MeV-UED facility) and X-ray free-electron lasers such as LCLS and the European XFEL record 'molecular movies' of ring opening and bond breaking with sub-ångström resolution. Attosecond pulses, recognised by the 2023 Physics Nobel Prize to Agostini, Krausz and L'Huillier, follow the electrons themselves. A major target is the conical intersection, where potential energy surfaces meet and the Born–Oppenheimer picture breaks down.",
        "Predicting how to make a molecule is also being automated. E. J. Corey formalised retrosynthetic analysis (Nobel 1990): work backwards from the target by imagined disconnections. Programs now search this tree. Chematica (now Synthia) from Bartosz Grzybowski's group uses expert-coded rules, while Segler, Preuss and Waller (Nature 2018) combined neural networks trained on millions of published reactions with Monte Carlo tree search. Open tools such as ASKCOS (MIT) and AiZynthFinder (AstraZeneca) followed. Known weaknesses: literature data rarely include failed reactions, predicting conditions and yields is much harder than predicting which bonds to form, and novelty is limited by the training set.",
        "<b>Self-driving laboratories</b> close the loop between planning, robotic experiment and analysis, usually with Bayesian optimisation choosing the next experiment. A mobile robot chemist at Liverpool (Burger et al., Nature 2020) ran 688 experiments in 8 days and found photocatalyst mixtures about six times more active than the starting point. Coscientist (Boiko et al., Nature 2023) used the GPT-4 language model to plan and execute palladium-catalysed cross-couplings on automated hardware. Berkeley's A-Lab (Szymanski et al., Nature 2023) reported 41 new inorganic compounds from 58 targets in 17 days, but a 2024 critique by Leslie Schoop, Robert Palgrave and colleagues argued that many phases were misidentified or not new: characterisation, not robotics, is often the bottleneck.",
        "Open questions remain. Can automated systems discover genuinely new reaction types rather than optimise known ones? Computational exploration of reaction networks, such as the ab initio nanoreactor of Lee-Ping Wang, Todd Martínez and colleagues (Nature Chemistry 2014), hints that they can, but such methods are costly and their accuracy depends on the electronic structure method. How to share negative data, ensure reproducibility and handle safety and dual-use risks of autonomous chemistry are actively debated.",
      ],
      key: [["Femtochemistry", "pump-probe study of reactions on the 10⁻¹⁵ s timescale of atomic motion"], ["Conical intersection", "a point where electronic potential energy surfaces touch, enabling ultrafast nonradiative change"], ["Retrosynthesis", "planning a synthesis backwards from the target molecule"], ["Self-driving lab", "robotic experiments chosen by an algorithm in a closed loop"], ["Bayesian optimisation", "choosing the next experiment that best balances exploring and exploiting"]],
      try: "Press the Auto-solve button to let a brute-force algorithm search the coefficients, then compare the number of combinations it tried with how quickly you found the answer.",
      quiz: [
        { q: "What does a pump-probe experiment in femtochemistry measure?", a: ["Only the final product yield", "The positions of atoms at controlled delays after a reaction is triggered", "The mass of the products", "The equilibrium constant"], c: 1, why: "The pump starts the reaction and the probe, delayed by femtoseconds, takes a snapshot." },
        { q: "Which is a recognised weakness of data-driven retrosynthesis tools?", a: ["They cannot handle aromatic rings", "They only work for inorganic compounds", "Training data contain few failed reactions, and conditions are hard to predict"], c: 2, why: "Published reaction data are biased towards successes, and solvent, temperature and yield prediction lag behind bond-disconnection prediction." },
        { q: "What was the main criticism of the A-Lab results?", a: ["Many claimed new phases may have been misidentified or not new", "The robot was too slow", "It used no computation", "It only made organic molecules"], c: 0, why: "Critics argued that the automated analysis of X-ray diffraction patterns was not reliable enough to support the claims." },
      ],
    },
  },
  sources: [
    ["OpenStax Chemistry 2e: Writing and balancing chemical equations", "https://openstax.org/books/chemistry-2e/pages/4-1-writing-and-balancing-chemical-equations"],
    ["Nobel Prize in Chemistry 1999: Ahmed Zewail, femtochemistry", "https://www.nobelprize.org/prizes/chemistry/1999/summary/"],
    ["Segler, Preuss & Waller (2018) Planning chemical syntheses with deep neural networks and symbolic AI, Nature", "https://www.nature.com/articles/nature25978"],
    ["Burger et al. (2020) A mobile robotic chemist, Nature", "https://www.nature.com/articles/s41586-020-2442-2"],
    ["Boiko et al. (2023) Autonomous chemical research with large language models, Nature", "https://www.nature.com/articles/s41586-023-06792-0"],
  ],
  model(host, level) {
    const lv = ["explorer", "builder", "scholar", "frontier"].indexOf(level);
    return stage3d(host, ({ THREE, scene, camera, controls, ui }) => {
      controls.autoRotate = false; controls.target.set(0, 0.6, 0); camera.lookAt(0, 0.6, 0);
      const metal = new THREE.MeshStandardMaterial({ color: "#c9a86a", metalness: 0.65, roughness: 0.3 });
      const dark = new THREE.MeshStandardMaterial({ color: "#21505b", roughness: 0.7 });
      const PIV = 2.6, ARM = 4.2, HANG = 2.7;
      const base = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.6, 0.3, 40), dark); base.position.y = -3.4;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.17, 6, 16), metal); post.position.y = -0.4;
      const beam = new THREE.Group(); beam.position.y = PIV;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(ARM * 2 + 0.3, 0.16, 0.24), metal); beam.add(bar);
      const needleMat = new THREE.MeshStandardMaterial({ color: C.gold, emissive: C.gold, emissiveIntensity: 0.3 });
      const needle = new THREE.Mesh(new THREE.ConeGeometry(0.09, 1.1, 10), needleMat); needle.position.y = 0.6; beam.add(needle);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 14), metal); knob.position.y = PIV;
      scene.add(base, post, beam, knob);
      // dial arc behind the needle
      const arc = new THREE.Mesh(new THREE.RingGeometry(1.15, 1.25, 40, 1, Math.PI * 0.3, Math.PI * 0.4), new THREE.MeshBasicMaterial({ color: C.ink, transparent: true, opacity: 0.35, side: THREE.DoubleSide }));
      arc.position.set(0, PIV, -0.2); scene.add(arc);
      const glow = new THREE.PointLight(C.leaf, 0, 14); glow.position.set(0, PIV + 1.5, 2); scene.add(glow);

      function makePan(title) {
        const g = new THREE.Group();
        const pan = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 1.85, 0.14, 48), metal); g.add(pan);
        const rimMat = new THREE.MeshStandardMaterial({ color: "#2f6f7d", roughness: 0.5 });
        const rim = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.05, 8, 48), rimMat); rim.rotation.x = Math.PI / 2; rim.position.y = 0.07; g.add(rim);
        const pts = [];
        for (let k = 0; k < 3; k++) { const a = k * Math.PI * 2 / 3 + Math.PI / 6; pts.push(2.1 * Math.cos(a), 0.07, 2.1 * Math.sin(a), 0, HANG, 0); }
        const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
        g.add(new THREE.LineSegments(sg, new THREE.LineBasicMaterial({ color: C.ink, transparent: true, opacity: 0.6 })));
        const lab = label3d(THREE, title, { size: 0.42 }); lab.position.set(0, -0.6, 1.2); g.add(lab);
        const content = new THREE.Group(); content.position.y = 0.07; g.add(content);
        g.userData.content = content; scene.add(g); return g;
      }
      const pans = [makePan(lv === 0 ? "Before (reactants)" : "Reactants"), makePan(lv === 0 ? "After (products)" : "Products")];

      // molecule pools: 6 of each species
      const pools = {};
      for (const k in SPEC) {
        const sp = SPEC[k], tmpl = molecule(THREE, sp.atoms, sp.bonds, { stick: 0.1 });
        pools[k] = Array.from({ length: 6 }, (_, i) => { const m = tmpl.clone(); m.scale.setScalar(0.001); m.visible = false; m.userData = { s: 0, ph: i * 1.7 + k.length, base: sp.s }; return m; });
      }

      // status label
      let status = null, statusTxt = "";
      function setStatus(txt, color) {
        if (txt === statusTxt) return; statusTxt = txt;
        if (status) { scene.remove(status); status.material.map.dispose(); status.material.dispose(); }
        status = label3d(THREE, txt, { color, size: 0.55 }); status.position.set(0, PIV + 2.1, 0); scene.add(status);
      }

      // overlay atom table
      const ov = document.createElement("canvas");
      ov.style.cssText = "inset:auto;left:12px;top:12px;width:270px;height:200px;pointer-events:none;";
      host.querySelector(".stagebox").append(ov); ov.width = 540; ov.height = 400;
      const g2 = ov.getContext("2d"); g2.scale(2, 2);

      // state
      const list = lv === 0 ? [0, 1, 2] : [0, 1, 2, 3];
      let rx = RX[0], coef = [1, 1, 1, 1], tilt = 0, solverNote = "", ready = false;
      const read = ui.readout();
      ui.toggle(list.map(i => (lv === 0 ? RX[i].kid : RX[i].name)), i => { if (ready) applyRx(list[i]); });
      const sls = [0, 1, 2, 3].map(j => ui.slider("x", 1, 6, 1, 1, v => { coef[j] = v; solverNote = ""; return String(v); }));
      const slEls = [...ui.el.querySelectorAll(".sl")];
      const allSp = () => [...rx.sp[0], ...rx.sp[1]];
      function applyRx(i) {
        rx = RX[i];
        for (const k in pools) pools[k].forEach(m => { m.visible = false; m.userData.s = 0; m.scale.setScalar(0.001); });
        rx.sp.forEach((side, si) => side.forEach(k => pools[k].forEach(m => pans[si].userData.content.add(m))));
        const sp = allSp();
        slEls.forEach((el, j) => {
          el.style.display = j < sp.length ? "" : "none";
          if (j < sp.length) el.querySelector("span").textContent = (lv === 0 ? "How many " : "") + SPEC[sp[j]].f + (j < rx.sp[0].length ? "" : " (product)");
        });
        sls.forEach(s => s.set(1)); solverNote = "";
      }
      if (lv === 3) ui.button("🤖 Auto-solve", () => {
        const n = allSp().length, t0 = performance.now(); let tried = 0, best = null;
        const v = new Array(n).fill(1);
        outer: for (let sum = n; sum <= 6 * n; sum++) {
          const rec = (j, left) => {
            if (j === n - 1) { if (left < 1 || left > 6) return false; v[j] = left; tried++; return isBal(v); }
            for (let a = 1; a <= 6; a++) { v[j] = a; if (rec(j + 1, left - a)) return true; }
            return false;
          };
          if (rec(0, sum)) { best = v.slice(); break outer; }
        }
        const ms = (performance.now() - t0).toFixed(2);
        if (best) best.forEach((b, j) => sls[j].set(b));
        solverNote = ` Solver: tested ${tried} combinations in ${ms} ms, searching smallest totals first. Real software instead finds the null space of the composition matrix directly.`;
      });
      ui.button("↺ Reset", () => { sls.forEach(s => s.set(1)); });
      ready = true; applyRx(list[0]);

      function counts(v) {
        const L = {}, R = {};
        rx.sp[0].forEach((k, j) => { for (const e in SPEC[k].el) L[e] = (L[e] || 0) + v[j] * SPEC[k].el[e]; });
        rx.sp[1].forEach((k, j) => { const c = v[j + rx.sp[0].length]; for (const e in SPEC[k].el) R[e] = (R[e] || 0) + c * SPEC[k].el[e]; });
        return [L, R];
      }
      function isBal(v) { const [L, R] = counts(v); return rx.el.every(e => L[e] === R[e]); }
      const molM = k => Object.entries(SPEC[k].el).reduce((s, [e, n]) => s + n * MASS[e], 0);
      const eq = v => rx.sp.map((side, si) => side.map((k, j) => { const c = v[j + (si ? rx.sp[0].length : 0)]; return (c > 1 || lv === 0 ? c + " " : "") + SPEC[k].f; }).join(" + ")).join("  →  ");

      function drawTable(L, R, bal, mL, mR) {
        const W = 270, H = 200; g2.clearRect(0, 0, W, H);
        g2.fillStyle = "rgba(8,26,32,.85)"; g2.beginPath(); g2.roundRect(0, 0, W, H, 12); g2.fill();
        g2.font = "700 13px Inter Tight, system-ui"; g2.fillStyle = C.ink; g2.textAlign = "left";
        g2.fillText(eq(coef), 12, 22);
        g2.font = "600 10px Inter Tight, system-ui"; g2.fillStyle = C.dim;
        g2.fillText(lv === 0 ? "ATOMS BEFORE" : "LEFT", 46, 42); g2.fillText(lv === 0 ? "ATOMS AFTER" : "RIGHT", 150, 42);
        rx.el.forEach((e, r) => {
          const y = 62 + r * (lv === 0 ? 40 : 28), ok = L[e] === R[e];
          g2.fillStyle = ELEM[e].c; g2.beginPath(); g2.arc(22, y - 4, 10, 0, 7); g2.fill();
          g2.fillStyle = e === "H" ? "#222" : "#fff"; g2.font = "700 10px Inter Tight, system-ui"; g2.textAlign = "center"; g2.fillText(e, 22, y);
          g2.textAlign = "left";
          if (lv === 0) {
            [L[e], R[e]].forEach((n, s) => {
              const x0 = 46 + s * 104;
              for (let d = 0; d < n; d++) { g2.fillStyle = ELEM[e].c; g2.strokeStyle = "rgba(255,255,255,.5)"; g2.lineWidth = 0.6; g2.beginPath(); g2.arc(x0 + (d % 12) * 7.5, y - 10 + Math.floor(d / 12) * 8, 3, 0, 7); g2.fill(); g2.stroke(); }
              g2.fillStyle = C.ink; g2.font = "700 11px Inter Tight, system-ui"; g2.fillText(String(n), x0, y + 14);
            });
          } else {
            g2.font = "700 14px Inter Tight, system-ui"; g2.fillStyle = C.ink;
            g2.fillText(String(L[e]), 52, y); g2.fillText(String(R[e]), 156, y);
          }
          g2.font = "700 15px Inter Tight, system-ui"; g2.fillStyle = ok ? C.leaf : C.coral; g2.fillText(ok ? "✓" : "✗", 236, y);
        });
        if (lv > 0) {
          const y = 62 + rx.el.length * 28 + 4;
          g2.font = "600 11px Inter Tight, system-ui"; g2.fillStyle = C.dim;
          g2.fillText(`Mass: ${mL.toFixed(2)} → ${mR.toFixed(2)} g/mol`, 12, y);
          if (lv >= 2) g2.fillText(`Type: ${rx.type}`, 12, y + 16);
        }
        g2.font = "700 12px Inter Tight, system-ui"; g2.fillStyle = bal ? C.leaf : C.gold;
        g2.fillText(bal ? "Balanced!" : "Not balanced yet", 12, H - 12);
      }

      const sp0 = rx.sp[0];
      return (t, dt) => {
        const sp = allSp(), nL = rx.sp[0].length;
        const [L, R] = counts(coef), bal = rx.el.every(e => L[e] === R[e]);
        let mL = 0, mR = 0; sp.forEach((k, j) => { const m = coef[j] * molM(k); if (j < nL) mL += m; else mR += m; });
        // scale tilt: right side heavier pushes right pan down
        const target = bal ? 0 : clamp((mR - mL) / Math.max(mL, mR) * 0.6, -0.32, 0.32);
        tilt += (target - tilt) * Math.min(1, dt * 3);
        const wob = bal ? Math.sin(t * 3) * 0.01 * Math.exp(-0) : 0;
        beam.rotation.z = -(tilt + wob);
        const c = Math.cos(tilt), s = Math.sin(tilt);
        pans[0].position.set(-ARM * c, PIV + ARM * s - HANG, 0);
        pans[1].position.set(ARM * c, PIV - ARM * s - HANG, 0);
        glow.intensity = bal ? 8 + Math.sin(t * 4) * 2 : 0;
        needleMat.color.set(bal ? C.leaf : C.gold); needleMat.emissive.set(bal ? C.leaf : C.gold);
        // molecules
        rx.sp.forEach((side, si) => side.forEach((k, j) => {
          const n = coef[j + (si ? nL : 0)], two = side.length === 2;
          pools[k].forEach((m, i) => {
            const show = i < n, u = m.userData;
            u.s += ((show ? 1 : 0) - u.s) * Math.min(1, dt * (reduced ? 20 : 7));
            m.visible = u.s > 0.02; if (!m.visible) return;
            const col = i % 3, row = Math.floor(i / 3);
            const z = two ? (j === 0 ? -1.3 + row * 0.75 : 0.35 + row * 0.75) : -0.6 + row * 1.2;
            m.position.set((col - 1) * 1.28, 0.55 + Math.sin(t * 1.6 + u.ph) * (reduced ? 0 : 0.06), z);
            m.rotation.set(0.3, (reduced ? 0 : t * 0.5) + u.ph, 0.15);
            m.scale.setScalar(u.base * u.s);
          });
        }));
        setStatus(bal ? (lv === 0 ? "Balanced! Same atoms, new partners" : "Balanced") : (lv === 0 ? "Keep counting atoms..." : "Not balanced"), bal ? C.leaf : C.gold);
        drawTable(L, R, bal, mL, mR);
        // readout
        const diff = rx.el.filter(e => L[e] !== R[e]);
        const k = coef[0] / rx.bal[0];
        const lowest = coef.slice(0, sp.length).reduce(gcd) === 1;
        let msg;
        if (lv === 0) {
          msg = bal ? "Balanced! Every atom on the left is also on the right, just with new partners. Nothing was made and nothing was destroyed, so the scale is level."
            : `Not balanced yet. ${diff.map(e => `${e}: ${L[e]} before but ${R[e]} after`).join("; ")}. Change the numbers until they match.`;
        } else {
          msg = `${eq(coef)}. ${rx.el.map(e => `${e} ${L[e]}→${R[e]}${L[e] === R[e] ? " ✓" : " ✗"}`).join(", ")}. Mass ${mL.toFixed(2)} vs ${mR.toFixed(2)} g/mol.`;
          if (bal) msg += lowest ? " Balanced in lowest whole numbers." : " Balanced, but not in lowest whole numbers: divide through.";
          if (lv >= 2 && bal) msg += ` ΔH° ≈ ${(rx.dH * k).toFixed(0)} kJ for the equation as written${rx.sp[1].includes("H2O") ? " (liquid water)" : ""}: doubling the coefficients doubles ΔH.`;
          if (lv >= 2 && !bal) msg += " Unbalanced, so this is not a valid stoichiometric statement.";
        }
        read.textContent = msg + solverNote;
      };
    }, { cam: [0, 2.6, 15] });
  },
};
