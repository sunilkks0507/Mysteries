import { stage3d, C, clamp, rnd, molecule, label3d } from "../kit.js";

const L = (title, body, key, tr, quiz) => ({ title, body, key, try: tr, quiz });
const CHAIN_COL = ["#ffcf5a", "#6fd3ff", "#ff9ec7", "#8be08b", "#e7b3ff", "#ff7a57"];

export default {
  id: "polymers",
  num: 12,
  title: "Polymers & materials",
  icon: "🧶",
  hook: "A plastic bag, a rubber band, your hair and your DNA are all built the same way: thousands of tiny pieces snapped into one enormous chain.",
  analogy: "A polymer is like a necklace made of thousands of identical beads. Loose necklaces in a pile slide past each other and tangle like spaghetti. Tie the necklaces to each other here and there and the pile becomes springy, like a net.",
  levels: {
    explorer: L("Giant chains", [
      "<b>Polymers</b> are enormous molecules made by joining lots of small molecules, called <b>monomers</b>, into long chains. 'Poly' means many and 'mer' means part. A single polymer chain can contain tens of thousands of monomers.",
      "Nature was making polymers long before people. <b>Cotton</b> and wood contain cellulose, a polymer of sugar. <b>Silk</b>, wool and your hair are made of proteins, which are polymers of amino acids. Your <b>DNA</b> is a polymer too, a chain of four kinds of 'letters' that spell out your genes.",
      "People have learned to make polymers as well. Plastic bags are polythene, made from a gas called ethene. Fleece jackets and drinks bottles are PET. Nylon is used in ropes and toothbrush bristles. Polymers can be soft or hard, stretchy or stiff, depending on how the chains are arranged.",
      "If the chains are free to slide past each other, the material is soft and can be squished or stretched out of shape, like slime or putty. If the chains are <b>tied together</b> in places, called cross-links, the material springs back, like a rubber band. Polymers are useful, but many plastics last for hundreds of years, so recycling and new 'unzippable' plastics are big goals for chemists.",
    ], [["Polymer", "a giant molecule made of many repeating units"], ["Monomer", "one small building block of a polymer"], ["Natural polymer", "made by living things, like DNA, silk and cellulose"], ["Cross-link", "a tie between two chains that makes a material springy"]],
      "Press Polymerise to snap the monomers into chains. Then add cross-links and press Pull to see if the material springs back.",
      [
        { q: "What are the small building blocks of a polymer called?", a: ["Monomers", "Molecules of water", "Crystals"], c: 0, why: "Mono = one part; poly = many parts." },
        { q: "Which of these is a natural polymer?", a: ["Polythene", "DNA", "Nylon"], c: 1, why: "DNA is made by living cells; the others are synthetic." },
        { q: "Why does a rubber band spring back?", a: ["Its chains are cross-linked", "It is made of metal", "It is full of air"], c: 0, why: "Cross-links pull the chains back to where they started." },
      ]),
    builder: L("Addition and condensation polymers", [
      "<b>Addition polymerisation</b> happens when monomers with a C=C double bond join together. The double bond opens up and the monomers link into a long saturated chain with nothing else produced. Ethene makes poly(ethene); chloroethene makes PVC; propene makes poly(propene). We draw the <b>repeat unit</b> in brackets with an n: n CH₂=CH₂ → –[CH₂–CH₂]ₙ–.",
      "<b>Condensation polymerisation</b> joins monomers that each have two reactive functional groups, releasing a small molecule (usually water) at every link. A diol plus a dicarboxylic acid make a <b>polyester</b> such as PET; a diamine plus a dicarboxylic acid make a <b>polyamide</b> such as nylon. Proteins (from amino acids), starch and DNA are natural condensation polymers.",
      "Properties depend on chain length and how chains interact. Longer chains tangle more and have stronger intermolecular forces, so the polymer is tougher and melts at a higher temperature. <b>Thermoplastics</b> (like poly(ethene)) have chains held only by weak forces; they soften on heating and can be remoulded. <b>Thermosets</b> (like melamine and vulcanised rubber) have covalent <b>cross-links</b> and don't melt; they char instead.",
      "Most addition polymers are inert and not biodegradable, which makes them durable but hard to dispose of. Options include mechanical recycling, burning for energy (releasing CO₂), and <b>biodegradable</b> polymers such as PLA made from corn starch. Condensation polymers like polyesters can, in principle, be broken back down by hydrolysis.",
    ], [["Addition polymer", "made from C=C monomers, no by-product"], ["Condensation polymer", "made from two-ended monomers, releases water"], ["Repeat unit", "the part of the chain drawn in brackets with n"], ["Thermoplastic / thermoset", "re-meltable / permanently cross-linked"]],
      "Polymerise, then pull with no cross-links (it stays stretched, like a thermoplastic) and again with lots of cross-links (it snaps back, like a thermoset or rubber).",
      [
        { q: "Which monomer makes PVC?", a: ["Ethene", "Chloroethene", "Propene"], c: 1, why: "PVC is poly(chloroethene)." },
        { q: "Condensation polymerisation releases…", a: ["A small molecule such as water", "Nothing at all", "Oxygen gas"], c: 0, why: "Each new link releases a small molecule." },
        { q: "Why doesn't a thermoset melt when heated?", a: ["Its chains are covalently cross-linked", "It is too thin", "It contains water"], c: 0, why: "Cross-links stop chains from sliding past each other." },
      ]),
    scholar: L("Chains, coils and transitions", [
      "Real polymer samples contain chains of many different lengths. Chemists report the <b>number-average</b> molar mass Mn = ΣNᵢMᵢ/ΣNᵢ and <b>weight-average</b> Mw = ΣNᵢMᵢ²/ΣNᵢMᵢ. The <b>dispersity</b> Đ = Mw/Mn is 1 for perfectly uniform chains and typically 1.5 to 2 or more for conventional radical polymerisation. <b>Controlled radical polymerisations</b> (ATRP, RAFT) and living anionic polymerisation give Đ close to 1 and allow block copolymers.",
      "In solution or melt, a flexible chain adopts a random coil. Its size scales with degree of polymerisation N: R ~ N^0.5 for an ideal chain, R ~ N^0.588 in a good solvent (Flory's excluded-volume result). <b>Rubber elasticity</b> is mainly entropic: stretching a cross-linked network straightens chains and reduces their conformational entropy, so the restoring force rises with temperature, which is why a stretched rubber band contracts when heated.",
      "Amorphous polymers have a <b>glass transition temperature</b> Tg below which chain segments are frozen (glassy and brittle) and above which they move (rubbery). Semicrystalline polymers like poly(ethene) also have a <b>melting temperature</b> Tm for their crystalline lamellae. Tacticity matters: isotactic polypropylene, made with Ziegler–Natta catalysts (Nobel 1963), crystallises, while atactic polypropylene is a soft, sticky solid.",
      "Above the <b>entanglement molecular weight</b>, chains in a melt are tangled and viscosity scales roughly as M^3.4. De Gennes' <b>reptation</b> model (Nobel in Physics 1991) pictures each chain snaking along a tube formed by its neighbours. Polymer mechanics, viscoelasticity and self-assembly of block copolymers into nanoscale patterns are central to materials engineering.",
    ], [["Mn, Mw, Đ", "average molar masses and dispersity"], ["Random coil", "R ∝ N^ν, ν ≈ 0.5 to 0.6"], ["Entropic elasticity", "rubber resists stretching because it lowers chain entropy"], ["Tg", "glass transition temperature"], ["Reptation", "chain motion along a tube of neighbours"]],
      "Vary cross-link density and pull. Low density behaves like a viscous melt (chains reptate and slide); high density behaves like an entropic elastic network.",
      [
        { q: "A polymer with Đ = 1.0 means…", a: ["All chains have the same length", "Chains are cross-linked", "It is crystalline"], c: 0, why: "Mw = Mn only if every chain is identical." },
        { q: "A stretched rubber band contracts when heated because…", a: ["Rubber elasticity is mainly entropic", "Heat breaks the cross-links", "Rubber is a metal"], c: 0, why: "Restoring force ∝ T for an entropic spring." },
        { q: "Below Tg, an amorphous polymer is…", a: ["Rubbery", "Glassy and brittle", "A liquid"], c: 1, why: "Segmental motion is frozen out." },
      ]),
    frontier: L("Materials that unzip, heal and breathe", [
      "Plastic waste is one of chemistry's biggest challenges. <b>Chemical recycling to monomer</b> designs polymers that can be 'unzipped' back to pure building blocks, for example polymers with low ceiling temperatures, and polydiketoenamines (PDKs) developed at Berkeley Lab that depolymerise in acid. <b>Enzymatic recycling</b> of PET has advanced rapidly since the 2016 discovery of PETase in the bacterium <i>Ideonella sakaiensis</i>. Engineered variants such as FAST-PETase (University of Texas at Austin, 2022) and leaf-branch compost cutinase variants used by Carbios break PET down into monomers at industrially useful rates.",
      "<b>Metal-organic frameworks</b> (MOFs) are crystalline networks of metal ions or clusters joined by organic linkers, with enormous internal surface areas (some above 6000 m² per gram, so a teaspoon has the area of a football pitch or more). The 2025 Nobel Prize in Chemistry went to Susumu Kitagawa, Richard Robson and Omar Yaghi for developing MOFs. They are being used to capture CO₂ from flue gas, harvest water from desert air and store gases like hydrogen and methane. Related <b>covalent organic frameworks</b> (COFs) are built entirely from light elements.",
      "<b>Dynamic covalent</b> chemistry creates <b>vitrimers</b> (introduced by Ludwik Leibler's group in 2011): networks whose cross-links swap partners when heated, so they behave like thermosets in use but can be reshaped and recycled like thermoplastics. <b>Self-healing</b> materials use reversible bonds or embedded capsules to repair cracks. <b>Mechanochemistry</b> places force-sensitive 'mechanophores' in chains that change colour or release molecules when stretched.",
      "Open problems include making recyclable polymers that match the cost and performance of today's plastics, scaling MOF synthesis cheaply and stably in humid conditions, predicting polymer properties from structure with machine learning (data is scarce and chains are polydisperse), and understanding microplastic degradation and toxicity in the environment.",
    ], [["Chemical recycling to monomer", "breaking polymers back into reusable monomers"], ["PETase", "an enzyme that digests PET plastic"], ["MOF", "crystalline porous metal-organic framework"], ["Vitrimer", "a network with exchangeable cross-links, recyclable"], ["Mechanophore", "a force-sensitive chemical group in a polymer"]],
      "Switch to the MOF view and raise the gas pressure. Watch CO₂ molecules get trapped in the pores, then compare that structure with the floppy polymer chains.",
      [
        { q: "The 2025 Nobel Prize in Chemistry was awarded for…", a: ["Metal-organic frameworks", "Conducting polymers", "Quantum dots"], c: 0, why: "Kitagawa, Robson and Yaghi for developing MOFs." },
        { q: "PETase is…", a: ["A type of PET bottle", "An enzyme that breaks down PET", "A MOF"], c: 1, why: "Found in Ideonella sakaiensis in 2016, later engineered to be faster." },
        { q: "Vitrimers can be recycled because their cross-links…", a: ["Never form", "Can exchange partners when heated", "Are made of metal"], c: 1, why: "Dynamic covalent bonds rearrange, letting the network flow." },
      ]),
  },
  sources: [
    ["OpenStax Chemistry 2e: Organic polymers", "https://openstax.org/books/chemistry-2e/pages/20-introduction"],
    ["LibreTexts: Polymer Chemistry", "https://chem.libretexts.org/Bookshelves/Organic_Chemistry"],
    ["Nobel Prize in Chemistry 2025: Metal-organic frameworks", "https://www.nobelprize.org/prizes/chemistry/2025/summary/"],
    ["Nature (2022): Machine learning-aided engineering of hydrolases for PET depolymerization", "https://www.nature.com/articles/s41586-022-04599-z"],
    ["Royal Society of Chemistry: Education resources", "https://edu.rsc.org/"],
  ],
  model(host, level) {
    const kid = level === "explorer", front = level === "frontier", deep = level === "scholar" || front;
    return stage3d(host, ({ THREE, scene, ui, controls }) => {
      const NC = 5, NB = 18, N = NC * NB;
      let p = 0, poly = false, xl = 0, stretch = 1, pull = 0, rest = 1, view = 0, gas = 4;
      const start = [], rest0 = [], chainOf = [];
      const walk = () => {
        for (let c = 0; c < NC; c++) {
          let x = -4.5, y = (c - (NC - 1) / 2) * 1.0, z = rnd(-0.6, 0.6);
          for (let b = 0; b < NB; b++) { rest0.push(new THREE.Vector3(x, y, z)); chainOf.push(c); x += 0.5; y += rnd(-0.35, 0.35); z += rnd(-0.35, 0.35); y = clamp(y, -2.6, 2.6); z = clamp(z, -1.5, 1.5); }
        }
        for (let i = 0; i < N; i++) start.push(new THREE.Vector3(rnd(-5, 5), rnd(-3, 3), rnd(-2, 2)));
      };
      walk();
      const polyGroup = new THREE.Group(), mofGroup = new THREE.Group(); scene.add(polyGroup, mofGroup);
      const beads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.2, 14, 10), new THREE.MeshStandardMaterial({ roughness: 0.35 }), N); polyGroup.add(beads);
      for (let i = 0; i < N; i++) beads.setColorAt(i, new THREE.Color(CHAIN_COL[chainOf[i]]));
      const bondGeo = new THREE.BufferGeometry(); bondGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array((N - NC) * 6), 3));
      const bondLines = new THREE.LineSegments(bondGeo, new THREE.LineBasicMaterial({ color: "#f3ece0", transparent: true, opacity: 0.6 })); polyGroup.add(bondLines);
      // candidate cross-link pairs between neighbouring chains
      const pairs = [];
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) if (chainOf[j] === chainOf[i] + 1 && rest0[i].distanceTo(rest0[j]) < 1.15) pairs.push([i, j, Math.random()]);
      pairs.sort((a, b) => a[2] - b[2]);
      const xlGeo = new THREE.BufferGeometry(); xlGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(pairs.length * 6), 3));
      const xlLines = new THREE.LineSegments(xlGeo, new THREE.LineBasicMaterial({ color: C.coral })); polyGroup.add(xlLines);
      // MOF lattice (frontier)
      const nodes = [], cell = 2.2;
      if (front) {
        const nodeMat = new THREE.MeshStandardMaterial({ color: "#8a7fd0", metalness: 0.5, roughness: 0.3 }), linkMat = new THREE.MeshStandardMaterial({ color: "#3a3f44" });
        const nodeGeo = new THREE.OctahedronGeometry(0.32), linkGeo = new THREE.CylinderGeometry(0.07, 0.07, cell, 8);
        for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
          const m = new THREE.Mesh(nodeGeo, nodeMat); m.position.set(x * cell, y * cell, z * cell); mofGroup.add(m); nodes.push(m.position);
          if (x < 1) { const l = new THREE.Mesh(linkGeo, linkMat); l.rotation.z = Math.PI / 2; l.position.set((x + 0.5) * cell, y * cell, z * cell); mofGroup.add(l); }
          if (y < 1) { const l = new THREE.Mesh(linkGeo, linkMat); l.position.set(x * cell, (y + 0.5) * cell, z * cell); mofGroup.add(l); }
          if (z < 1) { const l = new THREE.Mesh(linkGeo, linkMat); l.rotation.x = Math.PI / 2; l.position.set(x * cell, y * cell, (z + 0.5) * cell); mofGroup.add(l); }
        }
      }
      const co2 = [];
      if (front) for (let i = 0; i < 16; i++) {
        const g = molecule(THREE, [["C", 0, 0, 0], ["O", -1.16, 0, 0], ["O", 1.16, 0, 0]], [[0, 1, 2], [0, 2, 2]], { scale: 0.7 }); g.scale.setScalar(0.4);
        const pore = new THREE.Vector3(((i % 2) - 0.5) * cell, ((Math.floor(i / 2) % 2) - 0.5) * cell, ((Math.floor(i / 4) % 2) - 0.5) * cell);
        const free = new THREE.Vector3(rnd(-6, 6), rnd(-4, 4), rnd(4, 7));
        mofGroup.add(g); co2.push({ g, pore, free, ph: Math.random() * 6 });
      }
      mofGroup.visible = false;
      const r = ui.readout();
      if (front) ui.toggle(["Polymer chains", "MOF (2025 Nobel)"], i => { view = i; polyGroup.visible = !i; mofGroup.visible = !!i; });
      ui.button("🔗 Polymerise", () => { poly = !poly; });
      ui.slider(kid ? "Ties between chains" : "Cross-link density", 0, 100, 5, 0, v => { xl = v / 100; return v + "%"; });
      ui.button("↔ Pull", () => { pull = 1; });
      if (front) ui.slider("CO₂ pressure", 0, 16, 1, gas, v => { gas = v; return v; });
      const pos = new THREE.Vector3(), m4 = new THREE.Matrix4();
      return (t, dt) => {
        if (view === 1) {
          co2.forEach((c, i) => { const inside = i < gas, target = inside ? c.pore : c.free; c.g.position.lerp(target, Math.min(1, dt * 1.5)); c.g.position.y += Math.sin(t * 2 + c.ph) * 0.004; c.g.rotation.set(t + c.ph, t * 0.7, 0); });
          r.innerHTML = `A metal-organic framework: metal nodes (purple) joined by organic linkers. <b>${gas}</b> of 16 CO₂ molecules trapped in the pores. Real MOFs can have over 6000 m² of internal surface per gram.`;
          return;
        }
        p += ((poly ? 1 : 0) - p) * Math.min(1, dt * 1.2);
        if (pull > 0) { pull += dt * 0.5; if (pull < 1.6) stretch = 1 + Math.sin(Math.min(1, (pull - 1) / 0.5) * Math.PI / 2) * 0.9; else { rest = 1 + (1 - xl) * 0.75 * p; stretch += (rest - stretch) * Math.min(1, dt * 3); if (pull > 3.5) pull = 0; } }
        else stretch += (rest - stretch) * Math.min(1, dt * 3);
        const pts = [];
        for (let i = 0; i < N; i++) {
          const rr = rest0[i]; pos.set(rr.x * stretch, rr.y / Math.sqrt(stretch), rr.z / Math.sqrt(stretch));
          pos.lerpVectors(start[i].clone().add(new THREE.Vector3(Math.sin(t + i) * 0.15, Math.cos(t * 1.3 + i) * 0.15, 0)), pos, p);
          if (p > 0.95) pos.y += Math.sin(t * 2 + i * 0.4) * 0.04 * (1 - xl);
          pts.push(pos.clone()); m4.makeTranslation(pos.x, pos.y, pos.z); beads.setMatrixAt(i, m4);
        }
        beads.instanceMatrix.needsUpdate = true;
        const colored = p > 0.5; if (colored !== beads.userData.c) { beads.userData.c = colored; for (let i = 0; i < N; i++) beads.setColorAt(i, new THREE.Color(colored ? CHAIN_COL[chainOf[i]] : "#cfc8bd")); beads.instanceColor.needsUpdate = true; }
        const ba = bondGeo.attributes.position; let k = 0;
        for (let i = 0; i < N - 1; i++) if (chainOf[i] === chainOf[i + 1]) { const a = pts[i], b = pts[i + 1]; ba.setXYZ(k++, a.x, a.y, a.z); ba.setXYZ(k++, b.x, b.y, b.z); }
        ba.needsUpdate = true; bondLines.material.opacity = 0.6 * clamp((p - 0.6) / 0.4, 0, 1);
        const nx = Math.round(xl * pairs.length * p), xa = xlGeo.attributes.position;
        for (let q = 0; q < pairs.length; q++) { const [i, j] = pairs[q], a = q < nx ? pts[i] : pts[0], b = q < nx ? pts[j] : pts[0]; xa.setXYZ(q * 2, a.x, a.y, a.z); xa.setXYZ(q * 2 + 1, b.x, b.y, b.z); }
        xa.needsUpdate = true;
        const st = !poly ? (kid ? "Loose monomers floating around." : "Monomers (e.g. ethene, CH₂=CH₂) not yet joined.") : xl < 0.2 ? (kid ? "Chains slide past each other: it stays stretched, like slime." : "Few cross-links: chains slide (viscous flow) and the sample stays deformed, like a thermoplastic above Tg.") : xl < 0.6 ? (kid ? "Some ties: it springs back part of the way." : "Moderate cross-linking: partly elastic, partly permanent deformation.") : (kid ? "Lots of ties: it snaps back like a rubber band!" : "Dense cross-linking: an elastic network (entropic spring) that recovers its shape, like vulcanised rubber.");
        r.innerHTML = `${st}${!kid && poly ? ` · ${NC} chains × ${NB} repeat units shown (real chains: 10³ to 10⁵)${deep ? ` · cross-links: ${nx}` : ""}` : ""} · stretch ×${stretch.toFixed(2)}`;
      };
    }, { cam: [0, 1, 12] });
  },
};
