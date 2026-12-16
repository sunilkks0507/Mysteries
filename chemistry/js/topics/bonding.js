import { stage3d, C, clamp, molecule, label3d, ELEM } from "../kit.js";

// Pauling electronegativities used to colour partial charges.
const EN = { H: 2.2, C: 2.55, N: 3.04, O: 3.44, Na: 0.93, Cl: 3.16 };
const t4 = 0.63;
const MOLS = {
  H2: {
    name: "H₂", kid: "Hydrogen", atoms: [["H", -0.37, 0, 0], ["H", 0.37, 0, 0]], bonds: [[0, 1]], s: 1.6,
    shape: "linear", angle: "180°", kind: "pure covalent (non-polar)", lone: [],
    say: { explorer: "Two hydrogen atoms share their electrons equally, like two friends holding one ball together.", builder: "A single covalent bond: one shared pair. Both atoms pull equally, so the bond is non-polar.", scholar: "σ bond from 1s + 1s overlap. Bond order 1, bond length 74 pm, bond energy 436 kJ/mol.", frontier: "The simplest bond, yet quantum mechanics is needed to explain it: Heitler and London (1927) showed it comes from electron exchange and kinetic energy lowering." },
  },
  H2O: {
    name: "H₂O", kid: "Water", atoms: [["O", 0, 0.12, 0], ["H", -0.76, -0.47, 0], ["H", 0.76, -0.47, 0]], bonds: [[0, 1], [0, 2]], s: 1.5,
    shape: "bent", angle: "104.5°", kind: "polar covalent", lone: [[0, [-0.55, 0.75, 0.55]], [0, [0.55, 0.75, -0.55]]],
    say: { explorer: "Oxygen is greedy and pulls the shared electrons closer, so it is a little bit negative and the hydrogens are a little bit positive.", builder: "4 electron pairs around O (2 bonding, 2 lone) → bent shape, 104.5°. The O–H bonds are polar, so water is a polar molecule.", scholar: "sp³-like O with two lone pairs. Dipole moment 1.85 D. Lone pairs compress the angle below 109.5°.", frontier: "Photoelectron spectra show water's two lone pairs are not equivalent: hybrid orbitals are a convenient picture, not a physical observable." },
  },
  CO2: {
    name: "CO₂", kid: "Carbon dioxide", atoms: [["C", 0, 0, 0], ["O", -1.16, 0, 0], ["O", 1.16, 0, 0]], bonds: [[0, 1, 2], [0, 2, 2]], s: 1.3,
    shape: "linear", angle: "180°", kind: "polar bonds, non-polar molecule", lone: [],
    say: { explorer: "Each oxygen tugs on the carbon equally from opposite sides, like a tug of war that ends in a draw.", builder: "Two C=O double bonds. Each bond is polar, but they point opposite ways and cancel, so CO₂ has no overall dipole.", scholar: "sp-hybridised C, each C=O is one σ + one π bond. Zero net dipole, but a quadrupole moment. Bending vibration makes it a greenhouse gas.", frontier: "CO₂ is hard to activate because its bonds are strong (≈ 800 kJ/mol). Catalysts that bend it are the key to turning CO₂ back into fuels." },
  },
  NH3: {
    name: "NH₃", kid: "Ammonia", atoms: [["N", 0, 0.3, 0], ["H", 0.94, -0.08, 0], ["H", -0.47, -0.08, 0.81], ["H", -0.47, -0.08, -0.81]], bonds: [[0, 1], [0, 2], [0, 3]], s: 1.5,
    shape: "trigonal pyramidal", angle: "107°", kind: "polar covalent", lone: [[0, [0, 1, 0]]],
    say: { explorer: "Ammonia looks like a little tripod with nitrogen on top.", builder: "3 bonding pairs + 1 lone pair on N → pyramid shape, 107°.", scholar: "The lone pair makes NH₃ a Lewis base. The pyramid inverts like an umbrella about 24 billion times a second (quantum tunnelling).", frontier: "Ammonia's tunnelling inversion powered the first maser (1954). Today NH₃ is studied as a carbon-free fuel and hydrogen carrier." },
  },
  CH4: {
    name: "CH₄", kid: "Methane", atoms: [["C", 0, 0, 0], ["H", t4, t4, t4], ["H", -t4, -t4, t4], ["H", -t4, t4, -t4], ["H", t4, -t4, -t4]], bonds: [[0, 1], [0, 2], [0, 3], [0, 4]], s: 1.5,
    shape: "tetrahedral", angle: "109.5°", kind: "nearly non-polar covalent", lone: [],
    say: { explorer: "Carbon holds four hydrogens as far apart as they can get, like a camera tripod with an extra leg pointing up.", builder: "4 bonding pairs, no lone pairs → tetrahedral, 109.5°. Electron pairs repel and spread out evenly.", scholar: "sp³ hybridisation explains four equal C–H bonds, but photoelectron spectroscopy shows two different energy levels, as MO theory predicts.", frontier: "Breaking a C–H bond in methane selectively (to make methanol) is a famous 'holy grail' of catalysis." },
  },
  NaCl: {
    name: "NaCl", kid: "Table salt", lattice: true, shape: "cubic lattice", angle: "90°", kind: "ionic", lone: [],
    say: { explorer: "Sodium gives an electron away to chlorine. Now one is plus and one is minus, and they stick like magnets in a giant grid.", builder: "Na → Na⁺ + e⁻, Cl + e⁻ → Cl⁻. Ionic bonds are strong electrostatic attractions in every direction, so salt melts at 801 °C.", scholar: "Each ion has 6 nearest neighbours (rock-salt structure). Lattice energy ≈ −787 kJ/mol, from the Born–Haber cycle.", frontier: "Even 'ionic' NaCl has some covalent character. Under high pressure, theorists predicted and experiments found strange salts like Na₃Cl and NaCl₃ (2013)." },
  },
};
const ORDER = ["H2", "H2O", "CO2", "NH3", "CH4", "NaCl"];

const L = (title, body, key, tr, quiz) => ({ title, body, key, try: tr, quiz });

export default {
  id: "bonding",
  num: 3,
  title: "Chemical bonding",
  icon: "🔗",
  hook: "Why do atoms stick together at all? And why is water bent while carbon dioxide is perfectly straight?",
  analogy: "Atoms are like people at a party who each want a full set of friends. Some share (covalent), some give a gift away and become best friends with whoever took it (ionic), and metal atoms throw all their spare electrons into one big shared pool.",
  levels: {
    explorer: L("Atoms holding hands", [
      "Everything around you, from your shoes to the air, is made of atoms stuck together. The glue that holds them is called a <b>chemical bond</b>, and the secret ingredient of every bond is the <b>electron</b>, the tiny particle that zooms around the outside of every atom.",
      "Atoms are happiest when their outer layer of electrons is full. To get there they have three tricks. They can <b>share</b> electrons, like two kids holding the same ball. That is a <b>covalent bond</b>, and it makes molecules like water and sugar. They can <b>give and take</b>: sodium hands one electron to chlorine, both become charged, and opposites attract. That is an <b>ionic bond</b>, and it makes table salt. Metal atoms do something different again: they let their outer electrons wander freely through the whole lump, which is why metals carry electricity.",
      "Sharing is not always fair. Oxygen is greedy and pulls shared electrons closer to itself. In water this makes the oxygen end slightly negative and the hydrogen ends slightly positive. That tiny imbalance is why water molecules cling to each other, why water forms droplets, and why ice floats.",
      "Bonds also give molecules their <b>shape</b>. Electrons push each other away, so the atoms spread out as far as they can. That is why methane looks like a tripod and why water is bent like a boomerang.",
    ], [["Bond", "the glue that holds atoms together"], ["Covalent", "atoms share electrons"], ["Ionic", "one atom gives electrons to another, then they attract"], ["Metallic", "a shared sea of electrons in a metal"]],
      "Switch between molecules and turn on the electron cloud to see who is greedy (red) and who is giving (blue).",
      [
        { q: "What do atoms share in a covalent bond?", a: ["Protons", "Electrons", "Neutrons"], c: 1, why: "Covalent bonds are shared pairs of electrons." },
        { q: "Table salt is held together by…", a: ["Ionic bonds between Na⁺ and Cl⁻", "Sharing water", "Metallic bonds"], c: 0, why: "Sodium gives an electron to chlorine and the ions attract." },
        { q: "Why is a water molecule slightly negative at the oxygen end?", a: ["Oxygen has more atoms", "Hydrogen is heavier", "Oxygen pulls the shared electrons closer"], c: 2, why: "Oxygen is more electronegative, so it hogs the shared electrons." },
      ]),
    builder: L("Ionic, covalent, metallic and shape", [
      "Atoms bond to reach a stable electron arrangement, usually a full outer shell of eight (the <b>octet rule</b>), or two for hydrogen. Which type of bond forms depends on <b>electronegativity</b>, how strongly an atom attracts shared electrons (fluorine is top at 4.0, caesium near 0.8).",
      "If the electronegativity difference is large (roughly above 1.7), electrons are effectively transferred: <b>ionic bonding</b>. Na (0.93) and Cl (3.16) form Na⁺ and Cl⁻ ions in a giant lattice. Ionic compounds have high melting points and conduct electricity when molten or dissolved, because the ions can move. If the difference is small, electrons are shared: <b>covalent bonding</b>. Equal sharing (H₂, Cl₂) is non-polar; unequal sharing (O–H, difference 1.24) is <b>polar</b>, with partial charges δ+ and δ−.",
      "Molecular shape comes from <b>VSEPR theory</b> (valence shell electron pair repulsion): electron pairs around a central atom repel and spread out. Count bonding pairs and lone pairs. CH₄ has 4 bonding pairs, so it is tetrahedral (109.5°). NH₃ has 3 bonding plus 1 lone pair: pyramidal, 107°. H₂O has 2 plus 2: bent, 104.5°. Lone pairs repel more strongly than bonding pairs, squeezing the angle. A double bond counts as one region, so CO₂ is linear (180°).",
      "Shape decides polarity. CO₂ has polar bonds but they point in opposite directions and cancel, so the molecule is non-polar. Water's bent shape means its bond dipoles add up. Polar molecules attract each other; when H is bonded to N, O or F you get extra-strong <b>hydrogen bonds</b>, which is why water boils at 100 °C while similar-sized methane boils at −162 °C.",
    ], [["Electronegativity", "how strongly an atom pulls shared electrons"], ["Polar bond", "unequal sharing, gives δ+ and δ− ends"], ["VSEPR", "electron pairs repel, so molecules take shapes that keep them apart"], ["Lone pair", "a pair of outer electrons not used in bonding"], ["Hydrogen bond", "strong attraction between H on N/O/F and a lone pair on another N/O/F"]],
      "Pick each molecule and read its shape, bond angle and bond type. Compare H₂O and CO₂: both have polar bonds, but only one is a polar molecule.",
      [
        { q: "NH₃ has 3 bonding pairs and 1 lone pair. Its shape is…", a: ["Trigonal planar", "Tetrahedral", "Trigonal pyramidal", "Linear"], c: 2, why: "The lone pair pushes the three H atoms down into a pyramid." },
        { q: "Why is CO₂ non-polar even though C=O bonds are polar?", a: ["The dipoles point opposite ways and cancel", "Carbon has no electrons", "Double bonds are never polar"], c: 0, why: "CO₂ is linear, so its two bond dipoles cancel out." },
        { q: "Which pair is most likely to form an ionic bond?", a: ["C and H", "K and F", "O and O", "N and H"], c: 1, why: "K (0.82) and F (3.98) have a huge electronegativity difference." },
      ]),
    scholar: L("Orbitals, hybrids and molecular orbitals", [
      "<b>Valence bond theory</b> describes a bond as the overlap of two half-filled atomic orbitals. Head-on overlap gives a <b>σ bond</b>; side-on overlap of p orbitals gives a <b>π bond</b>. A double bond is σ + π, a triple bond σ + 2π. To explain the four equal bonds of methane, Pauling introduced <b>hybridisation</b>: one 2s and three 2p orbitals mix into four sp³ hybrids at 109.5°. sp² gives trigonal planar (ethene, 120°), sp gives linear (ethyne, CO₂).",
      "<b>Molecular orbital (MO) theory</b> is more powerful. Atomic orbitals combine into molecular orbitals spread over the whole molecule: in-phase combinations give lower-energy <b>bonding</b> MOs, out-of-phase give higher-energy <b>antibonding</b> MOs (marked *). Bond order = ½(bonding electrons − antibonding electrons). For O₂ the two highest electrons sit unpaired in degenerate π* orbitals, so MO theory correctly predicts O₂ is <b>paramagnetic</b> (liquid oxygen sticks to a magnet), something simple Lewis structures miss.",
      "Bond <b>polarity</b> is quantified by the dipole moment μ = q × d (debye). Ionic and covalent are ends of a continuum; Fajans' rules predict covalent character in ionic compounds when the cation is small and highly charged and the anion is large and polarisable. In ionic solids, <b>lattice energy</b> scales roughly with z⁺z⁻/(r⁺ + r⁻) (Born–Landé), which is why MgO (2+/2−) melts at 2852 °C and NaCl at 801 °C.",
      "In metals, the overlapping orbitals of ~10²³ atoms merge into continuous <b>bands</b>. A partly filled band lets electrons move freely, giving conductivity and lustre. A full band separated from the next by a gap gives an insulator; a small gap gives a semiconductor. Intermolecular forces (London dispersion, dipole-dipole, hydrogen bonds, typically 1–40 kJ/mol) are much weaker than covalent bonds (150–1000 kJ/mol) but control boiling points, solubility and protein folding.",
    ], [["σ / π bond", "head-on vs side-on orbital overlap"], ["Hybridisation", "mixing s and p orbitals (sp³, sp², sp) to explain shapes"], ["Bond order", "½(bonding − antibonding electrons)"], ["Antibonding MO", "out-of-phase combination that weakens a bond"], ["Band theory", "MO theory for a whole solid, explains metals and semiconductors"]],
      "Turn on lone pairs and the cloud. Look at how water's two lone pairs squeeze the H–O–H angle, and how NaCl has no molecules at all, just a lattice.",
      [
        { q: "What is the bond order of O₂ according to MO theory?", a: ["1", "2", "3", "2.5"], c: 1, why: "8 bonding − 4 antibonding valence electrons gives ½(8 − 4) = 2." },
        { q: "MO theory explains which property of O₂ that Lewis structures miss?", a: ["Its colourless gas form", "Its paramagnetism", "Its bond angle"], c: 1, why: "Two unpaired electrons in π* orbitals make O₂ magnetic." },
        { q: "The carbon atoms in ethene (C₂H₄) are best described as…", a: ["sp³", "sp", "sp²", "dsp³"], c: 2, why: "Three σ bonds in a plane at 120° plus one unhybridised p orbital for the π bond." },
      ]),
    frontier: L("Bonds at the edge of the rules", [
      "Textbook bonding is a set of models, and research keeps finding molecules that break them. Modern quantum chemistry computes bonding directly, and tools like <b>QTAIM</b> (Bader's atoms in molecules), <b>natural bond orbitals</b> and <b>energy decomposition analysis</b> split the energy into electrostatics, Pauli repulsion, orbital interaction and dispersion. Different schemes sometimes disagree about what counts as a bond, which is an active debate.",
      "<b>Charge-shift bonding</b>, developed by Shaik, Hiberty and co-workers using valence bond theory, is proposed as a third family alongside covalent and ionic. In bonds like F–F, the stability comes mostly from resonance between covalent and ionic forms rather than simple sharing. Metal-metal multiple bonds stretch the rules too: Cotton's [Re₂Cl₈]²⁻ has a <b>quadruple bond</b> (σ, two π and a δ), and in 2005 Power's group made a chromium compound with a <b>quintuple bond</b>.",
      "In 2024 a team led by Takuya Shimajiri and Yusuke Ishigaki at Hokkaido University reported in <i>Nature</i> a stable carbon-carbon <b>single-electron bond</b>, a σ bond holding just one electron instead of two, characterised by X-ray diffraction and Raman spectroscopy. Noble gases also bond: since Bartlett's XePtF₆ (1962), chemists have made xenon fluorides, oxides and even compounds with gold.",
      "Weak bonds now get engineered on purpose. <b>Halogen bonding</b>, chalcogen bonding and London dispersion are used to design crystals, catalysts and drugs. Dispersion, once ignored, explains why some crowded molecules are surprisingly stable. Under extreme pressure, atoms rearrange into exotic compounds such as superconducting hydrides like LaH₁₀. Machine-learned interatomic potentials trained on quantum data now let researchers simulate bond breaking in millions of atoms, though their reliability far from training data is still an open question.",
    ], [["Charge-shift bond", "bond stabilised mainly by covalent-ionic resonance"], ["Quintuple bond", "five shared electron pairs between two metal atoms"], ["Single-electron bond", "a σ bond made of one electron, now seen between carbons"], ["QTAIM", "dividing a molecule's electron density into atoms to locate bonds"], ["Halogen bond", "attraction between an electron-poor region on a halogen and a lone pair"]],
      "Explore each molecule with every overlay on. Ask yourself which picture (Lewis, VSEPR, hybrid or MO) best explains what you see, and where each one breaks down.",
      [
        { q: "In charge-shift bonding, the bond is stabilised mainly by…", a: ["Resonance between covalent and ionic forms", "Metallic electron sea", "Hydrogen bonding"], c: 0, why: "Valence bond calculations show the covalent-ionic resonance energy dominates." },
        { q: "The 2024 Nature report described a stable C–C bond containing…", a: ["Three electrons", "One electron", "No electrons"], c: 1, why: "It was a single-electron σ bond between two carbon atoms." },
        { q: "Which bond components make up Cotton's quadruple bond in [Re₂Cl₈]²⁻?", a: ["Four σ bonds", "One σ, two π, one δ", "Two σ, two π"], c: 1, why: "A δ bond from d-orbital face-to-face overlap adds the fourth component." },
      ]),
  },
  sources: [
    ["LibreTexts: Chemical bonding (General Chemistry)", "https://chem.libretexts.org/Bookshelves/General_Chemistry"],
    ["OpenStax Chemistry 2e: Chemical Bonding and Molecular Geometry", "https://openstax.org/books/chemistry-2e/pages/7-introduction"],
    ["Khan Academy: Chemical bonds", "https://www.khanacademy.org/science/chemistry/chemical-bonds"],
    ["Royal Society of Chemistry: Education resources", "https://edu.rsc.org/"],
    ["Nature (2024): Direct evidence for a carbon–carbon one-electron σ-bond", "https://www.nature.com/articles/s41586-024-07965-1"],
  ],
  model(host, level) {
    const hi = level !== "explorer", deep = level === "scholar" || level === "frontier";
    return stage3d(host, ({ THREE, scene, ui }) => {
      const root = new THREE.Group(); scene.add(root);
      let cur = "H2O", showCloud = level === "explorer", showLone = deep, showAngle = hi;
      const r = ui.readout();
      function build() {
        root.clear();
        const M = MOLS[cur];
        if (M.lattice) {
          const sph = new THREE.SphereGeometry(1, 20, 14), d = 1.25;
          const na = new THREE.MeshStandardMaterial({ color: ELEM.Na.c, roughness: 0.4 }), cl = new THREE.MeshStandardMaterial({ color: ELEM.Cl.c, roughness: 0.4 });
          for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
            const isNa = (x + y + z + 3) % 2 === 0, m = new THREE.Mesh(sph, isNa ? na : cl);
            m.scale.setScalar(isNa ? 0.32 : 0.55); m.position.set(x * d, y * d, z * d); root.add(m);
            if (showCloud) { const c = new THREE.Mesh(sph, new THREE.MeshBasicMaterial({ color: isNa ? "#4a7dff" : "#ff4d4d", transparent: true, opacity: 0.18, depthWrite: false })); c.scale.setScalar(isNa ? 0.45 : 0.72); c.position.copy(m.position); root.add(c); }
          }
          if (hi) { const a = label3d(THREE, "Na⁺", { size: 0.35 }); a.position.set(-1.25, 1.95, -1.25); root.add(a); const b = label3d(THREE, "Cl⁻", { size: 0.35 }); b.position.set(0, 1.95, -1.25); root.add(b); }
        } else {
          const atoms = M.atoms.map(([e, x, y, z]) => [e, x * M.s, y * M.s, z * M.s]);
          const g = molecule(THREE, atoms, M.bonds, { scale: 1.1 }); root.add(g);
          if (showCloud) {
            const nb = atoms.map(() => []); M.bonds.forEach(([i, j]) => { nb[i].push(j); nb[j].push(i); });
            atoms.forEach(([e, x, y, z], i) => {
              const avg = nb[i].reduce((s, j) => s + EN[atoms[j][0]], 0) / Math.max(1, nb[i].length), dq = clamp((EN[e] - avg) / 1.3, -1, 1);
              const col = new THREE.Color("#cfc8bd").lerp(new THREE.Color(dq > 0 ? "#ff4d4d" : "#4a7dff"), Math.abs(dq));
              const c = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.22, depthWrite: false }));
              c.scale.setScalar((ELEM[e].r + 0.55) * 1.2 * (1 + dq * 0.25)); c.position.set(x, y, z); root.add(c);
              if (hi && Math.abs(dq) > 0.15) { const lb = label3d(THREE, dq > 0 ? "δ−" : "δ+", { size: 0.32, color: dq > 0 ? "#ff9a9a" : "#9ab8ff" }); lb.position.set(x, y + ELEM[e].r * 1.6 + 0.35, z + 0.4); root.add(lb); }
            });
          }
          if (showLone) M.lone.forEach(([i, dir]) => {
            const v = new THREE.Vector3(...dir).normalize(), lobe = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshStandardMaterial({ color: C.lilac, transparent: true, opacity: 0.55, roughness: 0.3 }));
            lobe.scale.set(0.28, 0.6, 0.28); lobe.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v);
            lobe.position.set(...atoms[i].slice(1)).addScaledVector(v, 0.85); root.add(lobe);
            [-1, 1].forEach(s => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshBasicMaterial({ color: C.sky })); const side = new THREE.Vector3(1, 0, 0).applyQuaternion(lobe.quaternion).multiplyScalar(0.1 * s); e.position.copy(lobe.position).add(side).addScaledVector(v, 0.15); root.add(e); });
          });
          if (showAngle && atoms.length > 2) { const lb = label3d(THREE, M.angle, { size: 0.4, color: C.gold }); lb.position.set(0, -1.6, 0); root.add(lb); }
        }
        const ttl = label3d(THREE, level === "explorer" ? M.kid : `${M.name} · ${M.shape}`, { size: 0.45 }); ttl.position.set(0, 2.6, 0); root.add(ttl);
        r.innerHTML = `<b>${M.kid} (${M.name})</b>${hi ? ` · ${M.kind} · shape: ${M.shape}, angle ${M.angle}` : ""}<br>${M.say[level]}`;
      }
      ui.toggle(ORDER.map(k => MOLS[k].name), i => { cur = ORDER[i]; build(); }, 1);
      ui.button(level === "explorer" ? "Electron cloud" : "Partial charges", b => { showCloud = !showCloud; b.style.borderColor = showCloud ? C.gold : ""; build(); });
      if (hi) ui.button("Lone pairs", () => { showLone = !showLone; build(); });
      if (hi) ui.button("Bond angle", () => { showAngle = !showAngle; build(); });
      build();
      return t => { root.position.y = Math.sin(t * 0.8) * 0.05; };
    }, { cam: [0, 1.2, 8] });
  },
};
