import { stage3d, C, clamp, molecule, label3d } from "../kit.js";

const t4 = 0.6;
const SP = {
  H2: { f: "H₂", M: 2.016, atoms: [["H", -0.37, 0, 0], ["H", 0.37, 0, 0]], bonds: [[0, 1]] },
  O2: { f: "O₂", M: 32.00, atoms: [["O", -0.6, 0, 0], ["O", 0.6, 0, 0]], bonds: [[0, 1, 2]] },
  H2O: { f: "H₂O", M: 18.02, atoms: [["O", 0, 0.1, 0], ["H", -0.76, -0.5, 0], ["H", 0.76, -0.5, 0]], bonds: [[0, 1], [0, 2]] },
  N2: { f: "N₂", M: 28.02, atoms: [["N", -0.55, 0, 0], ["N", 0.55, 0, 0]], bonds: [[0, 1, 3]] },
  NH3: { f: "NH₃", M: 17.03, atoms: [["N", 0, 0.3, 0], ["H", 0.94, -0.08, 0], ["H", -0.47, -0.08, 0.81], ["H", -0.47, -0.08, -0.81]], bonds: [[0, 1], [0, 2], [0, 3]] },
  CO: { f: "CO", M: 28.01, atoms: [["C", -0.56, 0, 0], ["O", 0.56, 0, 0]], bonds: [[0, 1, 3]] },
  CO2: { f: "CO₂", M: 44.01, atoms: [["C", 0, 0, 0], ["O", -1.16, 0, 0], ["O", 1.16, 0, 0]], bonds: [[0, 1, 2], [0, 2, 2]] },
  Fe2O3: { f: "Fe₂O₃", M: 159.69, atoms: [["Fe", -0.95, 0, 0], ["Fe", 0.95, 0, 0], ["O", 0, 0.75, 0], ["O", 0, -0.4, 0.65], ["O", 0, -0.4, -0.65]], bonds: [[0, 2], [0, 3], [0, 4], [1, 2], [1, 3], [1, 4]] },
  Fe: { f: "Fe", M: 55.85, atoms: [["Fe", 0, 0, 0]], bonds: [] },
};
const RX = [
  { name: "Making water", r: [["H2", 2], ["O2", 1]], p: [["H2O", 2]], want: "H2O", kid: ["hydrogen", "oxygen", "water"] },
  { name: "Making ammonia", r: [["N2", 1], ["H2", 3]], p: [["NH3", 2]], want: "NH3", kid: ["nitrogen", "hydrogen", "ammonia"] },
  { name: "Extracting iron", r: [["Fe2O3", 1], ["CO", 3]], p: [["Fe", 2], ["CO2", 3]], want: "Fe", kid: ["iron ore", "carbon monoxide", "iron"] },
];
const L = (title, body, key, tr, quiz) => ({ title, body, key, try: tr, quiz });

export default {
  id: "moles",
  num: 6,
  title: "Moles & stoichiometry",
  icon: "⚖️",
  hook: "A single drop of water holds more molecules than there are stars in the observable universe. So how do chemists count them?",
  analogy: "Bakers don't count grains of flour, they weigh them. Shopkeepers sell eggs by the dozen. Chemists do both: a mole is a chemist's 'dozen', just a ridiculously big one, and you count moles by weighing.",
  levels: {
    explorer: L("Counting things too small to see", [
      "Atoms and molecules are far too tiny to count one by one. A single teaspoon of water contains about 170,000,000,000,000,000,000,000 molecules. Even if every person on Earth counted one molecule per second, it would take millions of years.",
      "So chemists use a clever trick. They bundle molecules into a giant group called a <b>mole</b>, just like eggs come in a dozen. One mole is about 602,000,000,000,000,000,000,000 things. The best part is that a mole of any substance has a weight you can look up, so chemists can count molecules just by weighing them on a scale.",
      "Reactions follow recipes. To make water, you always need <b>two</b> hydrogen molecules for every <b>one</b> oxygen molecule. It is like making sandwiches: two slices of bread and one slice of cheese make one sandwich. If you have 10 slices of bread but only 3 slices of cheese, you can only make 3 sandwiches, and 4 slices of bread are left over.",
      "The ingredient that runs out first is called the <b>limiting</b> ingredient. It decides how much you can make. Chemists in factories work this out carefully so they don't waste expensive chemicals.",
    ], [["Molecule", "a tiny group of atoms joined together"], ["Mole", "a chemist's giant 'dozen', about 6 × 10²³ things"], ["Recipe", "a reaction always uses ingredients in the same ratio"], ["Limiting ingredient", "the one that runs out first"]],
      "Slide the two ingredients up and down, then press React. Which one runs out first, and what is left over?",
      [
        { q: "Why do chemists use moles?", a: ["Atoms are too small and numerous to count one by one", "Moles are a kind of atom", "To measure temperature"], c: 0, why: "A mole lets you count huge numbers of particles by weighing." },
        { q: "You have 6 hydrogen and 2 oxygen molecules. 2 H₂ + 1 O₂ makes 2 H₂O. Which runs out first?", a: ["Hydrogen", "Oxygen", "Both at once"], c: 1, why: "2 oxygen need only 4 hydrogen, so oxygen runs out and 2 hydrogen are left." },
        { q: "The ingredient that runs out first is called the…", a: ["Excess ingredient", "Limiting ingredient", "Catalyst"], c: 1, why: "It limits how much product you can make." },
      ]),
    builder: L("Molar mass, ratios and the limiting reagent", [
      "One <b>mole</b> contains 6.022 × 10²³ particles, the <b>Avogadro constant</b> (N_A). The <b>molar mass</b> M of a substance is the mass of one mole in grams, found by adding up relative atomic masses from the periodic table. Water, H₂O: 2 × 1.008 + 16.00 = 18.02 g/mol. The key equation is <b>n = m / M</b> (moles = mass ÷ molar mass).",
      "Balanced equations give mole ratios. 2H₂ + O₂ → 2H₂O means 2 mol of hydrogen react with 1 mol of oxygen to give 2 mol of water. Worked example: how much water from 8.0 g of H₂ with plenty of oxygen? n(H₂) = 8.0 / 2.016 = 3.97 mol. The ratio H₂ : H₂O is 1 : 1, so 3.97 mol of water, which is 3.97 × 18.02 = 71.5 g.",
      "When amounts are not in the exact ratio, one reactant is the <b>limiting reagent</b> and the other is in <b>excess</b>. To find which, divide each reactant's moles by its coefficient in the equation: the smallest result is limiting. For 5 mol H₂ and 2 mol O₂: 5/2 = 2.5, 2/1 = 2, so oxygen limits and 1 mol of H₂ is left over.",
      "The amount you calculate is the <b>theoretical yield</b>. Real reactions give less because of side reactions, incomplete reaction and losses when separating products. <b>Percentage yield</b> = actual ÷ theoretical × 100%. Mass is always conserved, so the total mass of reactants used equals the total mass of products.",
    ], [["Avogadro constant", "6.022 × 10²³ particles per mole"], ["Molar mass", "mass of one mole in g/mol"], ["n = m / M", "moles from mass"], ["Limiting reagent", "smallest moles ÷ coefficient"], ["Percentage yield", "actual ÷ theoretical × 100"]],
      "Set amounts in moles, press React, and check the masses: the mass of reactants used always equals the mass of products made.",
      [
        { q: "Molar mass of CO₂ (C = 12.01, O = 16.00) is…", a: ["28.01 g/mol", "44.01 g/mol", "32.00 g/mol"], c: 1, why: "12.01 + 2 × 16.00 = 44.01." },
        { q: "How many moles are in 36.04 g of water (M = 18.02)?", a: ["0.5", "2", "18"], c: 1, why: "n = m / M = 36.04 / 18.02 = 2.00 mol." },
        { q: "N₂ + 3H₂ → 2NH₃ with 2 mol N₂ and 3 mol H₂. The limiting reagent is…", a: ["N₂", "H₂", "NH₃"], c: 1, why: "2/1 = 2 for N₂ but 3/3 = 1 for H₂, so H₂ limits." },
      ]),
    scholar: L("Concentration, gases and the exact mole", [
      "Stoichiometry extends to solutions and gases. <b>Concentration</b> c = n / V (mol/dm³ or M), so a titration links volumes to moles. For gases, the ideal gas law <b>pV = nRT</b> (R = 8.314 J/(mol·K)) means one mole of any ideal gas occupies about 24.8 dm³ at 25 °C and 1 bar (22.7 dm³ at 0 °C and 1 bar). Gay-Lussac's law of combining volumes, which puzzled chemists until Avogadro's hypothesis, follows directly: equal volumes of gases at the same T and p contain equal numbers of molecules.",
      "Since 20 May 2019, the mole has been defined in the revised SI by fixing the Avogadro constant at exactly <b>N_A = 6.02214076 × 10²³ mol⁻¹</b>. Before that, a mole was the number of atoms in exactly 12 g of carbon-12. The kilogram was redefined at the same time via the Planck constant, so the molar mass of ¹²C is now 12 g/mol only to within about a part in 10⁹, an experimentally determined quantity.",
      "Real chemistry needs care with <b>empirical vs molecular formulae</b>, hydrates, and impure reagents. Combustion analysis converts masses of CO₂ and H₂O into moles of C and H to derive formulae. For multistep syntheses, overall yield is the product of step yields: ten steps at 90% each gives only 35% overall, which is why synthetic chemists prize short routes.",
      "Stoichiometry also underpins <b>green chemistry metrics</b>. <b>Atom economy</b> = (molar mass of desired product ÷ total molar mass of reactants) × 100%, a measure built into the balanced equation (Trost, 1991). The <b>E-factor</b> (Sheldon) is kg of waste per kg of product: roughly under 0.1 for bulk petrochemicals but often 25 to over 100 for pharmaceuticals.",
    ], [["c = n / V", "concentration in mol/dm³"], ["pV = nRT", "ideal gas law links moles to volume"], ["N_A (exact)", "6.02214076 × 10²³ mol⁻¹ since 2019"], ["Atom economy", "desired product mass ÷ reactant mass × 100%"], ["E-factor", "kg waste per kg product"]],
      "Try the iron extraction reaction. Notice the CO₂ by-product: the readout shows atom economy, and why even a perfect yield can make lots of waste.",
      [
        { q: "Since 2019 the mole is defined by…", a: ["12 g of carbon-12", "Fixing N_A at exactly 6.02214076 × 10²³ mol⁻¹", "The volume of a gas at STP"], c: 1, why: "The revised SI fixed the numerical value of the Avogadro constant." },
        { q: "Atom economy of Fe₂O₃ + 3CO → 2Fe + 3CO₂ for iron is about…", a: ["46%", "100%", "12%"], c: 0, why: "2 × 55.85 / (159.69 + 3 × 28.01) = 111.7 / 243.7 ≈ 46%." },
        { q: "A 5-step synthesis with 80% yield per step gives an overall yield of about…", a: ["80%", "33%", "64%"], c: 1, why: "0.8⁵ ≈ 0.33." },
      ]),
    frontier: L("Counting atoms one at a time", [
      "Metrology made the mole exact by measuring atoms. The <b>International Avogadro Coordination</b> grew a near-perfect sphere of silicon enriched to over 99.99% ²⁸Si. Its diameter was measured interferometrically to nanometre precision, its lattice spacing by X-ray crystal density methods, and its isotopic composition by mass spectrometry. Counting atoms this way gave N_A with a relative uncertainty around 1 to 2 × 10⁻⁸, which, together with Kibble balance measurements of the Planck constant, enabled the 2019 SI redefinition.",
      "At the other extreme, chemists now observe single molecules. Scanning tunnelling and non-contact atomic force microscopy with CO-functionalised tips (pioneered at IBM Zurich by Gross and colleagues in 2009) image individual bonds and even trigger single reactions on surfaces. Single-molecule fluorescence and nanopore sensing count molecules in solution one at a time. At these scales stoichiometry becomes statistics, and fluctuations that average out in a mole become the main signal.",
      "<b>Mass spectrometry</b> now weighs molecules with parts-per-billion accuracy. Fourier-transform ion cyclotron resonance and Orbitrap instruments resolve isotopic fine structure, and native mass spectrometry measures intact protein complexes, revealing how many subunits bind together, a direct measure of biological stoichiometry. <b>Charge detection mass spectrometry</b> weighs individual ions, even whole viruses, one at a time.",
      "In industry, stoichiometry drives sustainability. Process chemists optimise with <b>process mass intensity</b> (total mass in ÷ mass of product), favoured by the ACS Green Chemistry Institute Pharmaceutical Roundtable. Self-driving labs and flow reactors adjust reagent ratios in real time, and machine-learning models predict yields, although reliable yield prediction from reaction data remains a hard, open problem because published data is biased towards successful reactions.",
    ], [["Avogadro sphere", "²⁸Si sphere used to count atoms and fix N_A"], ["Single-molecule imaging", "AFM/STM that resolves individual bonds"], ["Native mass spec", "weighs intact protein complexes"], ["Process mass intensity", "total input mass ÷ product mass"], ["Yield prediction", "an unsolved machine-learning problem"]],
      "Compare atom economy across the three reactions, then imagine scaling each to a million tonnes. Where does the waste go, and how would you redesign the route?",
      [
        { q: "The silicon sphere method counts atoms by combining…", a: ["Sphere volume, lattice spacing and isotopic composition", "Colour and temperature", "Only the mass of the sphere"], c: 0, why: "N_A = (molar mass × unit-cell volume factor) / (density × lattice volume), all measured." },
        { q: "Native mass spectrometry is used to…", a: ["Measure pH", "Weigh intact protein complexes and their subunit stoichiometry", "Grow crystals"], c: 1, why: "Gentle ionisation keeps complexes intact so their mass reveals composition." },
        { q: "Why is ML yield prediction still hard?", a: ["Computers can't do division", "Published reaction data is biased towards successes and is noisy", "Yields are always 100%"], c: 1, why: "Failed and low-yield reactions are rarely reported, skewing training data." },
      ]),
  },
  sources: [
    ["BIPM: The mole in the revised SI", "https://www.bipm.org/en/measurement-units/si-base-units"],
    ["NIST: Avogadro constant (CODATA)", "https://physics.nist.gov/cgi-bin/cuu/Value?na"],
    ["OpenStax Chemistry 2e: Stoichiometry of Chemical Reactions", "https://openstax.org/books/chemistry-2e/pages/4-introduction"],
    ["ACS: 12 Principles of Green Chemistry", "https://www.acs.org/greenchemistry/principles/12-principles-of-green-chemistry.html"],
    ["Khan Academy: Stoichiometry and the mole", "https://www.khanacademy.org/science/chemistry/chemical-reactions-stoichiome"],
  ],
  model(host, level) {
    const kid = level === "explorer", deep = level === "scholar" || level === "frontier";
    const rxs = deep ? RX : RX.slice(0, 2);
    return stage3d(host, ({ THREE, scene, ui, controls }) => {
      controls.autoRotate = false; controls.target.set(0, 1.2, 0);
      const root = new THREE.Group(); scene.add(root);
      let rx = rxs[0], n = [6, 2], p = 0, running = false, items = [];
      const r = ui.readout();
      const sliders = [];
      function grid(i, cols, x0, y0) { const c = i % cols, rr = Math.floor(i / cols); return new THREE.Vector3(x0 + c * 1.6, y0 - rr * 1.25, 0); }
      function build() {
        root.clear(); items = []; p = 0; running = false;
        const [[a, ca], [b, cb]] = rx.r, ext = Math.floor(Math.min(n[0] / ca, n[1] / cb));
        const used = [ext * ca, ext * cb];
        [[a, n[0], used[0], -5.6], [b, n[1], used[1], 2.4]].forEach(([sp, cnt, u, x0], k) => {
          for (let i = 0; i < cnt; i++) {
            const g = molecule(THREE, SP[sp].atoms, SP[sp].bonds, { scale: 0.9 }); g.scale.setScalar(0.8);
            g.position.copy(grid(i, 3, x0, 4.2)); root.add(g); items.push({ g, from: g.position.clone(), used: i < u, react: true });
          }
          const lb = label3d(THREE, kid ? rx.kid[k] : SP[sp].f, { size: 0.7, color: k ? C.sky : C.gold }); lb.position.set(x0 + 1.6, 5.3, 0); root.add(lb);
        });
        let px = rx.p.length > 1 ? -5.6 : -1.6; rx.p.forEach(([sp, c]) => {
          const cnt = ext * c;
          for (let i = 0; i < cnt; i++) { const g = molecule(THREE, SP[sp].atoms, SP[sp].bonds, { scale: 0.9 }); g.scale.setScalar(0.001); g.position.copy(grid(i, 3, px, -1.6)); root.add(g); items.push({ g, react: false }); }
          const lb = label3d(THREE, kid && sp === rx.want ? rx.kid[2] : SP[sp].f, { size: 0.7, color: C.leaf }); lb.position.set(px + 1.6, -0.5, 0); root.add(lb); px += 8;
        });
        const arrowL = label3d(THREE, "↓", { size: 0.9, bg: "rgba(0,0,0,0)" }); arrowL.position.set(0, 0.6, 0); root.add(arrowL);
        root.userData = { ext, used };
        explain(false);
      }
      function explain(done) {
        const [[a, ca], [b, cb]] = rx.r, { ext, used } = root.userData, left = [n[0] - used[0], n[1] - used[1]];
        const lim = n[0] / ca < n[1] / cb ? 0 : n[1] / cb < n[0] / ca ? 1 : -1;
        const eq = `${ca > 1 ? ca : ""}${SP[a].f} + ${cb > 1 ? cb : ""}${SP[b].f} → ${rx.p.map(([s, c]) => (c > 1 ? c : "") + SP[s].f).join(" + ")}`;
        const limName = lim < 0 ? (kid ? "neither, a perfect match" : "none, exact ratio") : kid ? rx.kid[lim] : SP[rx.r[lim][0]].f;
        if (kid) { r.innerHTML = `Recipe: <b>${eq}</b><br>${done ? `Made <b>${ext * rx.p[0][1]}</b> ${rx.kid[2]} molecules. Runs out first: <b>${limName}</b>. Left over: ${left[0]} ${rx.kid[0]}, ${left[1]} ${rx.kid[1]}.` : "Press React to see what you can make."}`; return; }
        const mIn = used[0] * SP[a].M + used[1] * SP[b].M, prod = rx.p.map(([s, c]) => [s, ext * c]), mOut = prod.reduce((s, [sp, k]) => s + k * SP[sp].M, 0);
        let html = `<b>${eq}</b> · limiting reagent: <b>${limName}</b> · each molecule = 1 mol<br>`;
        html += `In: ${n[0]} mol ${SP[a].f} (${(n[0] * SP[a].M).toFixed(1)} g), ${n[1]} mol ${SP[b].f} (${(n[1] * SP[b].M).toFixed(1)} g)`;
        if (done) html += ` → Out: ${prod.map(([s, k]) => `${k} mol ${SP[s].f} (${(k * SP[s].M).toFixed(1)} g)`).join(", ")}. Excess: ${left[0] ? left[0] + " mol " + SP[a].f : ""}${left[1] ? left[1] + " mol " + SP[b].f : ""}${!left[0] && !left[1] ? "none" : ""}. Mass used ${mIn.toFixed(1)} g = mass made ${mOut.toFixed(1)} g.`;
        if (deep) { const want = rx.p.find(([s]) => s === rx.want), ae = want[1] * SP[rx.want].M / (ca * SP[a].M + cb * SP[b].M) * 100; html += ` · Atom economy for ${SP[rx.want].f}: <b>${ae.toFixed(0)}%</b>`; }
        r.innerHTML = html;
      }
      if (rxs.length > 1) ui.toggle(rxs.map(x => x.name), i => { rx = rxs[i]; const def = [[6, 2], [2, 4], [2, 5]][i]; n = def.slice(); sliders.forEach((s, k) => s.set(n[k])); build(); });
      [0, 1].forEach(k => sliders.push(ui.slider(kid ? `Ingredient ${k + 1}` : `Reactant ${k + 1} (mol)`, 0, 9, 1, n[k], v => { n[k] = v; if (root.userData.used) build(); return v; })));
      ui.button("⚗️ React!", () => { if (!running) { p = 0; running = true; } });
      ui.button("Reset", build);
      build();
      return (t, dt) => {
        if (running) { p = Math.min(1, p + dt * 0.6); if (p >= 1) { running = false; explain(true); } }
        const e = p * p * (3 - 2 * p), target = new THREE.Vector3(0, -2.5, 0);
        items.forEach((it, i) => {
          if (it.react) {
            if (it.used) { it.g.position.lerpVectors(it.from, target, e); it.g.scale.setScalar(0.8 * (1 - clamp((e - 0.6) / 0.4, 0, 1)) + 0.001); }
            else it.g.position.y = it.from.y + (p >= 1 ? Math.sin(t * 4 + i) * 0.08 : 0);
            it.g.rotation.y = t * 0.6 + i;
          } else { it.g.scale.setScalar(0.001 + 0.8 * clamp((e - 0.55) / 0.45, 0, 1)); it.g.rotation.y = t * 0.5 + i; }
        });
      };
    }, { cam: [0, 1.8, 15] });
  },
};
