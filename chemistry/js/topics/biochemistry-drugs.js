import { stage3d, C, clamp, label3d } from "../kit.js";

const L = (title, body, key, tr, quiz) => ({ title, body, key, try: tr, quiz });
const RT = 2.479; // kJ/mol at 298 K
// Pocket sites around the cavity (angle in degrees, type). Ligand features pair with complementary sites.
const POCKET = [[0, "acc"], [120, "don"], [240, "hyd"]];
const PAIR = { don: "acc", acc: "don", hyd: "hyd" };
const LIGS = [
  { name: "Candidate A", kid: "Key A", r: 1.0, feats: [[0, "don"], [120, "acc"], [240, "hyd"]], note: "complementary shape and chemistry" },
  { name: "Candidate B", kid: "Key B", r: 1.65, feats: [[0, "don"], [120, "acc"], [240, "hyd"]], note: "right groups, but too bulky for the pocket" },
  { name: "Candidate C", kid: "Key C", r: 1.0, feats: [[0, "hyd"], [120, "hyd"], [240, "hyd"]], note: "fits the shape but can't hydrogen bond" },
];
const FCOL = { don: "#4a7dff", acc: "#ff4d4d", hyd: "#3ee07a" };
const FEL = { don: "N", acc: "O", hyd: "Cl" };

export default {
  id: "biochemistry-drugs",
  num: 15,
  title: "Biochemistry & drug design",
  icon: "💊",
  hook: "Most medicines work by fitting into a tiny pocket on one particular protein, like a key sliding into a lock. Designing that key is one of chemistry's hardest puzzles.",
  analogy: "Proteins are like locks with oddly shaped keyholes. A good medicine is a key that fits one lock snugly and turns it (or jams it) without fitting the thousands of other locks in your body. Too big and it won't go in; the wrong shape and it just falls out.",
  levels: {
    explorer: L("Keys and locks inside your body", [
      "Your body is run by millions of tiny machines called <b>proteins</b>. Some carry oxygen, some build muscles, and some called <b>enzymes</b> speed up the chemical reactions that keep you alive. Each protein is a long chain folded into a precise 3D shape.",
      "Many proteins have a special pocket on their surface where a particular molecule fits, like a key in a lock. When the right molecule slots in, the protein switches on or off. This is how your body sends signals, digests food and fights germs.",
      "Most <b>medicines</b> work by fitting into one of these pockets. Aspirin, for example, blocks an enzyme that makes chemicals causing pain and swelling. Antibiotics like penicillin jam an enzyme that bacteria need to build their walls, so the bacteria burst.",
      "Designing a new medicine means designing a molecule with exactly the right <b>shape</b> and the right sticky spots to grip the pocket, without sticking to other proteins and causing side effects. It can take more than ten years and lots of testing to make sure a new medicine is safe and works.",
    ], [["Protein", "a folded chain that does a job in your body"], ["Enzyme", "a protein that speeds up a reaction"], ["Active site", "the pocket where a molecule fits"], ["Medicine", "a molecule designed to fit a protein's pocket"]],
      "Pick a key, then slide it into the pocket and turn it. Which key fits best and gets the most stars?",
      [
        { q: "Most medicines work by…", a: ["Fitting into a pocket on a protein", "Changing your DNA permanently", "Heating up the body"], c: 0, why: "Like a key in a lock, they switch a protein on or off." },
        { q: "An enzyme is…", a: ["A type of sugar", "A protein that speeds up reactions", "A kind of vitamin"], c: 1, why: "Enzymes are biological catalysts." },
        { q: "Why might a medicine cause side effects?", a: ["It also fits other proteins' pockets", "It is too cold", "It has no shape"], c: 0, why: "If it sticks to the wrong locks, it changes things it shouldn't." },
      ]),
    builder: L("Proteins, enzymes and active sites", [
      "Proteins are polymers of 20 kinds of <b>amino acids</b>, joined by peptide bonds. The sequence (primary structure) folds into helices and sheets (secondary), then a full 3D shape (tertiary), held by hydrogen bonds, ionic attractions, disulfide bridges and hydrophobic interactions. Change the shape, by heat or extreme pH, and the protein is <b>denatured</b>: it stops working.",
      "<b>Enzymes</b> are biological catalysts. The substrate binds in the <b>active site</b>, which has a complementary shape and chemistry. The old 'lock and key' model has been refined into <b>induced fit</b>: the active site flexes slightly to grip the substrate. Enzymes work best at an optimum temperature (about 37 °C for human enzymes) and pH.",
      "Drugs often act as <b>inhibitors</b>. A <b>competitive inhibitor</b> resembles the substrate and occupies the active site, blocking it. Statins, for example, compete with the natural substrate of HMG-CoA reductase to lower cholesterol. Other drugs bind receptors on cell surfaces, either activating them (agonists) or blocking them (antagonists).",
      "A drug sticks to its target using the same forces you have met in bonding: hydrogen bonds between donors (N–H, O–H) and acceptors (O, N), ionic attractions, and hydrophobic contacts where oily parts of the drug nestle against oily parts of the protein. The better the fit, the more tightly it binds and the lower the dose needed.",
    ], [["Amino acid", "monomer of proteins (20 kinds)"], ["Active site", "region where the substrate binds and reacts"], ["Induced fit", "active site changes shape slightly on binding"], ["Competitive inhibitor", "molecule that blocks the active site"], ["Denaturation", "loss of shape and function"]],
      "Dock each candidate. Turn on the overlay to see hydrogen bonds (dashed) form when donors line up with acceptors.",
      [
        { q: "A competitive inhibitor works by…", a: ["Binding to the active site and blocking the substrate", "Raising the temperature", "Breaking peptide bonds"], c: 0, why: "It competes with the substrate for the same site." },
        { q: "Boiling an enzyme stops it working because…", a: ["It denatures and loses its shape", "It becomes a carbohydrate", "Water is removed"], c: 0, why: "The active site's shape is destroyed." },
        { q: "Which pairing makes a hydrogen bond?", a: ["N–H donor with an O acceptor", "Two oily groups", "Two positive charges"], c: 0, why: "H on N/O is attracted to a lone pair on O or N." },
      ]),
    scholar: L("Affinity, potency and drug-likeness", [
      "Binding is an equilibrium: P + L ⇌ PL, with dissociation constant <b>Kd</b> = [P][L]/[PL]. Lower Kd means tighter binding. It links to free energy: <b>ΔG°bind = RT ln Kd</b> (Kd in mol/L relative to 1 M). At 298 K each tenfold improvement in Kd is about 5.7 kJ/mol. A typical drug has Kd in the nanomolar range (ΔG ≈ −45 to −55 kJ/mol). Potency in assays is often reported as <b>IC₅₀</b>, the concentration giving 50% inhibition, related to the inhibition constant Ki by the Cheng–Prusoff equation.",
      "Binding free energy splits into enthalpy (hydrogen bonds, electrostatics, van der Waals contacts) and entropy (releasing ordered water from the pocket is favourable; freezing a flexible ligand is unfavourable). Isothermal titration calorimetry measures both. <b>Structure-activity relationships</b> (SAR) map how small structural changes affect potency, and medicinal chemists track <b>ligand efficiency</b>, binding energy per heavy atom, to avoid simply making molecules bigger.",
      "A drug must also reach its target. <b>Lipinski's rule of five</b> (1997) flags poor oral absorption if a molecule has more than one violation of: molar mass ≤ 500, logP ≤ 5, ≤ 5 hydrogen bond donors and ≤ 10 acceptors. <b>Pharmacokinetics</b> covers ADME: absorption, distribution, metabolism (often by cytochrome P450 enzymes in the liver) and excretion, summarised by parameters such as half-life, clearance and bioavailability.",
      "Structure-based drug design uses X-ray crystallography or cryo-EM structures of the target and <b>docking</b> programs that score poses by approximate binding energy. Scoring functions are fast but crude; more rigorous <b>free energy perturbation</b> (FEP) calculations can predict relative affinities within about 4 kJ/mol for congeneric series. HIV protease inhibitors in the 1990s were a landmark success of structure-based design.",
    ], [["Kd", "dissociation constant; lower = tighter binding"], ["ΔG = RT ln Kd", "binding free energy from affinity"], ["IC₅₀", "concentration for 50% inhibition"], ["Rule of five", "Lipinski's guide to oral drug-likeness"], ["ADME", "absorption, distribution, metabolism, excretion"]],
      "Dock all three candidates and compare their estimated ΔG and Kd. Notice how one hydrogen bond changes Kd roughly tenfold, and how a steric clash wipes out binding.",
      [
        { q: "A drug with Kd = 1 nM binds with ΔG° of about…", a: ["−51 kJ/mol", "−5 kJ/mol", "+51 kJ/mol"], c: 0, why: "RT ln(10⁻⁹) = 2.479 × (−20.7) ≈ −51 kJ/mol." },
        { q: "A tenfold tighter Kd corresponds to ΔG lower by about…", a: ["0.57 kJ/mol", "5.7 kJ/mol", "57 kJ/mol"], c: 1, why: "RT ln 10 ≈ 5.7 kJ/mol at 298 K." },
        { q: "Which would violate a Lipinski rule?", a: ["Molar mass 350", "8 hydrogen bond donors", "logP of 2"], c: 1, why: "The rule allows at most 5 H-bond donors." },
      ]),
    frontier: L("AI, degraders and the new medicine chest", [
      "Protein structure prediction changed drug discovery. <b>AlphaFold 2</b> (2020) predicted protein structures with near-experimental accuracy, and the 2024 Nobel Prize in Chemistry went to Demis Hassabis and John Jumper for it, shared with David Baker for computational protein design. <b>AlphaFold 3</b> (2024) and open alternatives such as Boltz and Chai extend prediction to protein-ligand, protein-nucleic acid and other complexes. How reliably they predict binding poses for genuinely new chemotypes, and binding affinities, is still being tested.",
      "<b>Generative AI</b> now proposes molecules: diffusion models and language models design ligands, and Baker's lab designs entirely new binding proteins. In 2020 a deep learning model at MIT (Jim Collins and Regina Barzilay's groups) identified <b>halicin</b> as an antibiotic, and in 2023 the team reported <b>abaucin</b>, a narrow-spectrum antibiotic against <i>Acinetobacter baumannii</i>. Several AI-discovered drug candidates have entered clinical trials; whether AI improves overall success rates (historically only about 10% of drugs entering trials are approved) is not yet clear.",
      "New modalities go beyond blocking a pocket. <b>PROTACs</b> and molecular glues recruit the cell's own disposal system (an E3 ubiquitin ligase) to tag a target protein for destruction, allowing 'undruggable' proteins without good pockets to be targeted. Covalent drugs such as sotorasib finally drugged KRAS G12C, long thought undruggable. <b>GLP-1 receptor agonists</b> like semaglutide, peptide drugs originally for diabetes, have transformed obesity treatment.",
      "Open problems include predicting binding affinity accurately from structure, modelling protein flexibility and cryptic pockets, predicting toxicity and pharmacokinetics before synthesis, and the bias in public data. Integrated 'design-make-test-analyse' loops combining AI, automated synthesis and high-throughput testing are being built to shorten the decade-long path from target to medicine.",
    ], [["AlphaFold 3", "predicts structures of protein complexes, including ligands"], ["Generative design", "AI that proposes new molecules"], ["PROTAC", "molecule that tags a protein for destruction"], ["Covalent drug", "forms a chemical bond to its target"], ["GLP-1 agonist", "peptide hormone mimic for diabetes and obesity"]],
      "Use the docking model as a toy scoring function. Think about what it ignores (water, flexibility, entropy) and why AI-predicted poses still need experimental testing.",
      [
        { q: "The 2024 Nobel Prize in Chemistry recognised…", a: ["Protein structure prediction and computational protein design", "Lithium batteries", "Click chemistry"], c: 0, why: "Hassabis and Jumper (AlphaFold) and Baker (protein design)." },
        { q: "A PROTAC works by…", a: ["Blocking an active site permanently", "Recruiting an E3 ligase so the target protein is destroyed", "Replacing a gene"], c: 1, why: "It brings the target and the ubiquitin machinery together." },
        { q: "Halicin and abaucin were notable because they were…", a: ["Antibiotics identified with deep learning", "The first vaccines", "Painkillers from plants"], c: 0, why: "Found by MIT teams using machine learning models." },
      ]),
  },
  sources: [
    ["Nobel Prize in Chemistry 2024: Computational protein design and structure prediction", "https://www.nobelprize.org/prizes/chemistry/2024/summary/"],
    ["Nature (2024): Accurate structure prediction of biomolecular interactions with AlphaFold 3", "https://www.nature.com/articles/s41586-024-07487-w"],
    ["OpenStax Biology 2e: Enzymes", "https://openstax.org/books/biology-2e/pages/6-5-enzymes"],
    ["LibreTexts: Biochemistry", "https://chem.libretexts.org/Bookshelves/Biological_Chemistry"],
    ["Cell (2020): A deep learning approach to antibiotic discovery (halicin)", "https://www.cell.com/cell/fulltext/S0092-8674(20)30102-1"],
  ],
  model(host, level) {
    const kid = level === "explorer", hi = level !== "explorer", deep = level === "scholar" || level === "frontier";
    return stage3d(host, ({ THREE, scene, ui, controls }) => {
      controls.autoRotate = false;
      const PR = 1.3; // pocket radius
      // pocket: a cup of residue spheres open towards +z
      const pocket = new THREE.Group(); scene.add(pocket);
      const resGeo = new THREE.SphereGeometry(0.42, 16, 12), resMat = new THREE.MeshStandardMaterial({ color: "#5d7a86", roughness: 0.7 });
      for (let ring = 0; ring < 4; ring++) {
        const z = -1.2 + ring * 0.55, rad = PR + 0.55 + (ring === 0 ? -0.6 : 0), n = ring === 0 ? 6 : 12;
        for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2 + ring * 0.3; const m = new THREE.Mesh(resGeo, resMat); m.position.set(Math.cos(a) * rad, Math.sin(a) * rad, z); pocket.add(m); }
      }
      const floor = new THREE.Mesh(new THREE.CircleGeometry(PR + 0.6, 32), new THREE.MeshStandardMaterial({ color: "#3d5560", roughness: 0.8 })); floor.position.z = -1.5; pocket.add(floor);
      const siteGeo = new THREE.SphereGeometry(0.34, 16, 12);
      POCKET.forEach(([deg, type]) => { const a = deg * Math.PI / 180, m = new THREE.Mesh(siteGeo, new THREE.MeshStandardMaterial({ color: FCOL[type], emissive: FCOL[type], emissiveIntensity: 0.25 })); m.position.set(Math.cos(a) * (PR + 0.15), Math.sin(a) * (PR + 0.15), -0.25); pocket.add(m); });
      pocket.rotation.x = -0.9;
      // ligand
      const lig = new THREE.Group(); pocket.add(lig);
      const hbGeo = new THREE.BufferGeometry(); hbGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(18), 3));
      const hbLines = new THREE.LineSegments(hbGeo, new THREE.LineDashedMaterial({ color: "#fff3cf", dashSize: 0.12, gapSize: 0.08 })); pocket.add(hbLines);
      let cur = 0, depth = 0, theta = 90, show = hi, auto = false, quiet = false, featMeshes = [];
      function buildLig() {
        lig.clear(); featMeshes = [];
        const Lg = LIGS[cur], ring = Lg.r * 0.55, cMat = new THREE.MeshStandardMaterial({ color: "#3a3f44", roughness: 0.4 });
        for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2, m = new THREE.Mesh(new THREE.SphereGeometry(0.26 * Lg.r, 14, 10), cMat); m.position.set(Math.cos(a) * ring, Math.sin(a) * ring, 0); lig.add(m); }
        Lg.feats.forEach(([deg, type]) => {
          const a = deg * Math.PI / 180, m = new THREE.Mesh(new THREE.SphereGeometry(0.28 * Math.max(1, Lg.r * 0.8), 14, 10), new THREE.MeshStandardMaterial({ color: FCOL[type] }));
          m.position.set(Math.cos(a) * Lg.r * 1.0, Math.sin(a) * Lg.r * 1.0, 0); m.userData = { deg, type }; lig.add(m); featMeshes.push(m);
          const st = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, Lg.r * 0.45, 8), new THREE.MeshStandardMaterial({ color: "#cfc8bd" })); st.position.set(Math.cos(a) * Lg.r * 0.78, Math.sin(a) * Lg.r * 0.78, 0); st.rotation.z = a - Math.PI / 2; lig.add(st);
        });
        if (hi) { const lb = label3d(THREE, LIGS[cur].name, { size: 0.35 }); lb.position.set(0, 0, 1.0); lig.add(lb); }
      }
      function score() {
        const Lg = LIGS[cur]; let dG = 0, hb = 0, hyd = 0, clash = 0; const pairs = [];
        const reach = clamp((depth - 0.55) / 0.45, 0, 1);
        if (Lg.r > PR) clash = clamp((depth - 0.35) / 0.65, 0, 1);
        const contact = reach * (1 - clash);
        dG -= 18 * contact;
        Lg.feats.forEach(([deg, type], i) => {
          POCKET.forEach(([pd, pt], j) => {
            let d = Math.abs(((deg + theta - pd) % 360 + 540) % 360 - 180);
            if (pt === PAIR[type] && d < 25 && contact > 0.5) { const s = (1 - d / 25) * contact; if (type === "hyd") { hyd++; dG -= 6 * s; } else { hb++; dG -= 9 * s; } pairs.push([i, j]); }
          });
        });
        dG += 45 * clash;
        return { dG, hb, hyd, clash, contact, pairs };
      }
      const r = ui.readout();
      ui.toggle(LIGS.map(l => (kid ? l.kid : l.name)), i => { cur = i; buildLig(); });
      const sD = ui.slider(kid ? "Slide in" : "Insert depth", 0, 100, 1, 0, v => { depth = v / 100; if (!quiet) auto = false; return v + "%"; });
      const sT = ui.slider(kid ? "Turn" : "Rotate (°)", 0, 359, 1, theta, v => { theta = v; if (!quiet) auto = false; return v + "°"; });
      ui.button(kid ? "Help me fit it" : "Auto-dock", () => { auto = true; });
      if (hi) ui.button("H-bond overlay", () => { show = !show; });
      buildLig();
      const v = new THREE.Vector3(), w = new THREE.Vector3();
      return (t, dt) => {
        if (auto) {
          let best = 0, bv = 1e9; for (let a = 0; a < 360; a += 5) { const s0 = theta; theta = a; const d0 = depth; depth = 1; const s = score().dG; depth = d0; theta = s0; if (s < bv) { bv = s; best = a; } }
          const dTh = ((best - theta) % 360 + 540) % 360 - 180; theta = (theta + dTh * Math.min(1, dt * 3) + 360) % 360; depth = Math.min(1, depth + dt * 0.5);
          const th0 = theta, d0 = depth; quiet = true; sD.set(Math.round(depth * 100)); sT.set(Math.round(theta)); quiet = false; theta = th0; depth = d0; if (depth >= 1 && Math.abs(dTh) < 0.5) { theta = best; auto = false; }
        }
        const Lg = LIGS[cur], S = score(), stop = Lg.r > PR ? 0.45 : 1;
        const zz = 4.5 - Math.min(depth, stop + (depth - stop) * 0.15) * 4.75;
        lig.position.set(0, 0, zz + (S.clash > 0 ? Math.sin(t * 40) * 0.03 * S.clash : 0)); lig.rotation.z = theta * Math.PI / 180;
        const ha = hbGeo.attributes.position; let k = 0;
        if (show) S.pairs.forEach(([i, j]) => { const fm = featMeshes[i]; if (!fm) return; fm.getWorldPosition(v); pocket.worldToLocal(v); const a = POCKET[j][0] * Math.PI / 180; w.set(Math.cos(a) * (PR + 0.15), Math.sin(a) * (PR + 0.15), -0.25); ha.setXYZ(k++, v.x, v.y, v.z); ha.setXYZ(k++, w.x, w.y, w.z); });
        for (; k < 6; k++) ha.setXYZ(k, 0, 0, 0);
        ha.needsUpdate = true; hbLines.computeLineDistances();
        const stars = clamp(Math.round(-S.dG / 9), 0, 5), Kd = Math.exp(S.dG / RT);
        const kdStr = S.dG > -1 ? "no binding" : Kd < 1e-6 ? (Kd * 1e9).toFixed(Kd < 1e-8 ? 1 : 0) + " nM" : Kd < 1e-3 ? (Kd * 1e6).toFixed(1) + " µM" : (Kd * 1e3).toFixed(1) + " mM";
        if (kid) r.innerHTML = `${LIGS[cur].kid}: ${"★".repeat(stars)}${"☆".repeat(5 - stars)} · ${S.clash > 0.2 ? "Too big! It won't go in." : S.contact < 0.3 ? "Slide it into the pocket." : S.hb + S.hyd === 3 ? "Perfect fit, every sticky spot is touching!" : "It's in, try turning it so the colours match up."}`;
        else {
          let html = `<b>${LIGS[cur].name}</b> (${LIGS[cur].note}) · H-bonds: <b>${S.hb}</b> · hydrophobic contacts: <b>${S.hyd}</b>${S.clash > 0.1 ? " · <b>steric clash!</b>" : ""}`;
          html += deep ? `<br>Estimated ΔG_bind ≈ <b>${S.dG.toFixed(1)} kJ/mol</b> → Kd = e^(ΔG/RT) ≈ <b>${kdStr}</b> (toy scoring function: ignores water, flexibility and entropy)` : ` · fit score ${"★".repeat(stars)}${"☆".repeat(5 - stars)}`;
          r.innerHTML = html;
        }
      };
    }, { cam: [0, 2.5, 9] });
  },
};
