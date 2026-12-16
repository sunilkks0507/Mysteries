import { stage3d, C, molecule, label3d } from "../kit.js";

const L = (title, body, key, tr, quiz) => ({ title, body, key, try: tr, quiz });
const STEM = ["meth", "eth", "prop", "but", "pent", "hex", "hept", "oct"];
const BP = {
  alkane: [-162, -89, -42, -1, 36, 69, 98, 126],
  alkene: [null, -104, -48, -6, 30, 63, 94, 121],
  alcohol: [65, 78, 97, 117, 138, 157, 176, 195],
  acid: [101, 118, 141, 164, 186, 205, 223, 239],
};
const SERIES = {
  alkane: { n: "Alkane", kid: "plain chain", g: "C–C single bonds only", use: "fuels like natural gas, petrol and candle wax" },
  alkene: { n: "Alkene", kid: "chain with a double bond", g: "C=C double bond", use: "making plastics such as polythene; ripening fruit (ethene)" },
  alcohol: { n: "Alcohol", kid: "chain with an –OH", g: "–OH hydroxyl group", use: "solvents, hand sanitiser, fuels (ethanol)" },
  acid: { n: "Carboxylic acid", kid: "chain with an acid end", g: "–COOH carboxyl group", use: "vinegar (ethanoic acid), soap-making, flavours" },
};
const sub = n => String(n).replace(/\d/g, d => "₀₁₂₃₄₅₆₇₈₉"[d]);

function nameOf(n, g) {
  const s = STEM[n - 1];
  if (g === "alkane") return s + "ane";
  if (g === "alkene") return n >= 4 ? `${s}-1-ene` : s + "ene";
  if (g === "alcohol") return n >= 3 ? `${s}an-1-ol` : s + "anol";
  return s + "anoic acid";
}
// Build a straight-chain molecule with an optional functional group at carbon 0.
function chain(n, g) {
  const A = [], Bd = [];
  const add = (e, x, y, z) => { A.push([e, x, y, z]); return A.length - 1; };
  if (n === 1) {
    const c = add("C", 0, 0, 0), T = [[0, 1.09, 0], [1.03, -0.36, 0], [-0.51, -0.36, 0.89], [-0.51, -0.36, -0.89]];
    if (g === "alkane") T.forEach(d => Bd.push([c, add("H", ...d)]));
    else if (g === "alcohol") { const o = add("O", -1.43 * 0.94, -0.36 * 1.3, 0); Bd.push([c, o]); Bd.push([o, add("H", -1.9, 0.35, 0)]); [T[0], T[2], T[3]].forEach(d => Bd.push([c, add("H", ...d)])); }
    else { const o1 = add("O", 0, 1.21, 0), o2 = add("O", -1.15, -0.62, 0), h = add("H", -1.9, -0.05, 0); Bd.push([c, o1, 2], [c, o2], [o2, h], [c, add("H", 1.0, -0.6, 0)]); }
    return { A, B: Bd };
  }
  const xs = i => (i - (n - 1) / 2) * 1.27, ys = i => (i % 2 ? 0.42 : -0.42), C0 = [];
  for (let i = 0; i < n; i++) C0.push(add("C", xs(i), ys(i), 0));
  for (let i = 0; i < n - 1; i++) Bd.push([C0[i], C0[i + 1], g === "alkene" && i === 0 ? 2 : 1]);
  for (let i = 0; i < n; i++) {
    const x = xs(i), y = ys(i), s = Math.sign(y);
    const first = i === 0, last = i === n - 1;
    if (first && g === "acid") {
      const o1 = add("O", x, y - 1.21, 0), o2 = add("O", x - 1.15, y + 0.6, 0), h = add("H", x - 1.95, y + 0.1, 0);
      Bd.push([C0[i], o1, 2], [C0[i], o2], [o2, h]); continue;
    }
    if (g === "alkene" && i <= 1) {
      Bd.push([C0[i], add("H", x, y + s * 1.05, 0)]);
      if (first) Bd.push([C0[i], add("H", x - 0.95, y - s * 0.5, 0)]);
      if (last && i === 1) Bd.push([C0[i], add("H", x + 0.95, y - s * 0.5, 0)]);
      continue;
    }
    Bd.push([C0[i], add("H", x, y + s * 0.55, 0.9)], [C0[i], add("H", x, y + s * 0.55, -0.9)]);
    if (first) {
      if (g === "alcohol") { const o = add("O", x - 1.2, y - s * 0.45, 0); Bd.push([C0[i], o], [o, add("H", x - 1.95, y - s * 0.0, 0)]); }
      else Bd.push([C0[i], add("H", x - 1.0, y - s * 0.45, 0)]);
    }
    if (last) Bd.push([C0[i], add("H", x + 1.0, y - s * 0.45, 0)]);
  }
  return { A, B: Bd };
}
function formula(A) { const c = {}; A.forEach(([e]) => (c[e] = (c[e] || 0) + 1)); return ["C", "H", "O"].filter(e => c[e]).map(e => e + (c[e] > 1 ? sub(c[e]) : "")).join(""); }

const TET = [[0, 1, 0], [0.943, -0.333, 0], [-0.471, -0.333, 0.816], [-0.471, -0.333, -0.816]];
const CHIRAL = ["Br", "F", "Cl", "H"];

export default {
  id: "organic",
  num: 11,
  title: "Organic chemistry",
  icon: "🧬",
  hook: "Carbon is in every living thing, from your DNA to a tree's leaves. Over a hundred million carbon compounds are known. Why is one element so good at building?",
  analogy: "Carbon is the LEGO brick of chemistry. Each carbon has four studs, so it can click onto four other atoms, including other carbons. Snap them into chains, branches and rings, add a few special pieces, and you can build almost anything.",
  levels: {
    explorer: L("The LEGO atom", [
      "<b>Organic chemistry</b> is the chemistry of carbon. Long ago people thought these chemicals could only be made by living things, which is where the name comes from. Today we know you can make them in a lab too, but the name stuck.",
      "Carbon is special because each carbon atom can hold hands with <b>four</b> other atoms, and it loves linking to other carbons. That means carbon can form long <b>chains</b>, branched trees and even <b>rings</b>. No other element builds such a huge variety of shapes.",
      "The simplest organic molecules contain only carbon and hydrogen. They are called <b>hydrocarbons</b>. Methane (one carbon) is the gas in a kitchen cooker. Propane (three carbons) is barbecue gas. Octane (eight carbons) is in petrol. Longer chains make oils and candle wax.",
      "Swap in a different small group of atoms and the molecule gets a new personality. Add an oxygen and hydrogen (–OH) and you get an <b>alcohol</b>, like the ethanol in hand sanitiser. Add a –COOH group and you get an <b>acid</b>, like the ethanoic acid that makes vinegar sour. These special groups are called <b>functional groups</b>.",
    ], [["Organic", "chemistry of carbon compounds"], ["Hydrocarbon", "a molecule made only of carbon and hydrogen"], ["Chain", "carbons linked one after another"], ["Functional group", "a small group of atoms that gives a molecule its personality"]],
      "Slide to make the carbon chain longer, then swap the end group. Watch the name and the boiling point change.",
      [
        { q: "How many bonds does a carbon atom usually make?", a: ["Two", "Four", "Six"], c: 1, why: "Carbon has four outer electrons to share, so four bonds." },
        { q: "Methane, propane and octane are all…", a: ["Hydrocarbons", "Acids", "Metals"], c: 0, why: "They contain only carbon and hydrogen." },
        { q: "Vinegar gets its sour taste from…", a: ["An alcohol", "Ethanoic acid", "Methane"], c: 1, why: "Ethanoic acid is a carboxylic acid." },
      ]),
    builder: L("Homologous series and naming", [
      "A <b>homologous series</b> is a family of compounds with the same functional group and general formula, where each member differs by CH₂. <b>Alkanes</b> (CₙH₂ₙ₊₂) have only single bonds and are <b>saturated</b>. <b>Alkenes</b> (CₙH₂ₙ) contain a C=C double bond, are <b>unsaturated</b>, and decolourise bromine water. <b>Alcohols</b> (CₙH₂ₙ₊₁OH) have –OH. <b>Carboxylic acids</b> (CₙH₂ₙ₊₁COOH) have –COOH.",
      "IUPAC names have a <b>stem</b> for the number of carbons (meth 1, eth 2, prop 3, but 4, pent 5, hex 6, hept 7, oct 8) and a <b>suffix</b> for the functional group: -ane, -ene, -ol, -oic acid. Numbers show positions: propan-1-ol has the –OH on carbon 1, propan-2-ol on carbon 2. Molecules with the same formula but different structures are <b>isomers</b>.",
      "Physical properties change steadily along a series. Longer chains have stronger London (dispersion) forces between molecules, so boiling points rise: methane boils at −162 °C, octane at 126 °C. Alcohols and acids boil much higher than alkanes of similar size because they form <b>hydrogen bonds</b>. Short alcohols and acids mix with water; long-chain ones don't.",
      "Key reactions: alkanes burn (combustion) and react with halogens in UV light. Alkenes undergo <b>addition</b> reactions: with H₂ (hydrogenation, used to make margarine), H₂O (making ethanol) and Br₂, and they <b>polymerise</b> into plastics. Alcohols oxidise to carboxylic acids. An alcohol plus a carboxylic acid gives an <b>ester</b>, the source of many fruity smells.",
    ], [["Homologous series", "a family differing by CH₂ each step"], ["Saturated / unsaturated", "only single C–C bonds / contains C=C"], ["IUPAC name", "stem (chain length) + suffix (functional group)"], ["Isomers", "same molecular formula, different structure"], ["Addition reaction", "atoms add across a C=C double bond"]],
      "Build each member from C₁ to C₈ for one series and watch the boiling point climb. Then compare an alkane and an alcohol of the same length.",
      [
        { q: "What is the formula of butane?", a: ["C₄H₈", "C₄H₁₀", "C₄H₉OH"], c: 1, why: "Alkanes are CₙH₂ₙ₊₂: n = 4 gives C₄H₁₀." },
        { q: "Why does ethanol boil far higher than propane, though they have similar mass?", a: ["Ethanol forms hydrogen bonds", "Ethanol has more carbons", "Propane is a liquid"], c: 0, why: "The –OH group lets ethanol molecules hydrogen bond to each other." },
        { q: "Which test tells an alkene from an alkane?", a: ["Litmus paper", "Bromine water decolourises", "Flame colour"], c: 1, why: "Br₂ adds across the C=C bond, removing the orange colour." },
      ]),
    scholar: L("Isomers, chirality and mechanisms", [
      "<b>Stereoisomers</b> have the same connectivity but different 3D arrangements. Alkenes show <b>E/Z isomerism</b> because rotation about C=C is restricted. A carbon with four different groups is a <b>stereocentre</b> and the molecule is <b>chiral</b>: it has a non-superimposable mirror image, like your left and right hands. The two mirror forms, <b>enantiomers</b>, are named R or S by the Cahn–Ingold–Prelog priority rules and rotate plane-polarised light in opposite directions.",
      "Chirality matters enormously in biology because enzymes and receptors are themselves chiral. (R)-carvone smells of spearmint and (S)-carvone of caraway. The thalidomide disaster of the late 1950s and early 1960s led to far stricter drug testing; it also showed that separating enantiomers is not always enough, since thalidomide's enantiomers interconvert in the body.",
      "Reactions proceed by <b>mechanisms</b> drawn with curly arrows showing electron-pair movement. <b>Nucleophilic substitution</b>: SN2 is a one-step backside attack with inversion of configuration, rate = k[RX][Nu⁻], favoured for primary substrates. SN1 goes via a carbocation, rate = k[RX], favoured for tertiary substrates, and tends to racemise. <b>Eliminations</b> (E1, E2) compete, especially with strong, bulky bases and heat.",
      "<b>Aromatic</b> compounds such as benzene have a cyclic, planar ring of 4n + 2 π electrons (Hückel's rule) delocalised around the ring, giving extra stability. Instead of addition they undergo <b>electrophilic aromatic substitution</b>, which keeps the aromatic ring intact. Carbonyl chemistry (nucleophilic addition to C=O, enolate reactions like the aldol) is the backbone of synthesis.",
    ], [["Chiral", "non-superimposable on its mirror image"], ["Enantiomers", "the two mirror-image forms (R and S)"], ["SN1 / SN2", "substitution via carbocation / one-step backside attack"], ["Aromaticity", "planar ring with 4n + 2 delocalised π electrons"], ["Curly arrow", "shows movement of an electron pair"]],
      "Switch to the mirror test. Rotate the two forms of CHFClBr any way you like, then press 'Try to superimpose'. They never match: that is chirality.",
      [
        { q: "An SN2 reaction at a stereocentre gives…", a: ["Retention of configuration", "Inversion of configuration", "A racemic mixture"], c: 1, why: "Backside attack flips the centre like an umbrella in the wind." },
        { q: "Benzene has how many π electrons in its ring?", a: ["4", "6", "8"], c: 1, why: "6 = 4n + 2 with n = 1, so benzene is aromatic." },
        { q: "A molecule is chiral if it…", a: ["Contains oxygen", "Is non-superimposable on its mirror image", "Has a double bond"], c: 1, why: "That is the definition of chirality." },
      ]),
    frontier: L("Editing molecules like text", [
      "Modern organic chemistry is about making bonds that were once impossible, quickly and cleanly. <b>Click chemistry</b>, introduced by K. Barry Sharpless, uses reliable, high-yield reactions such as the copper-catalysed azide-alkyne cycloaddition (developed by Sharpless and Morten Meldal independently). Carolyn Bertozzi created <b>bioorthogonal</b> reactions that work inside living organisms without disturbing them. All three shared the 2022 Nobel Prize in Chemistry.",
      "<b>Asymmetric organocatalysis</b>, using small organic molecules like the amino acid proline instead of metals or enzymes to make one enantiomer selectively, earned Benjamin List and David MacMillan the 2021 Nobel Prize. It made the synthesis of chiral drugs cheaper and greener.",
      "<b>C–H activation</b> aims to treat the ubiquitous C–H bond as a functional group, letting chemists modify complex molecules late in a synthesis. Groups such as Jin-Quan Yu's, John Hartwig's and others have developed directed and undirected methods using palladium, rhodium and iridium. <b>Skeletal editing</b> goes further, inserting or deleting single atoms in a molecule's core. Mark Levin's group at Chicago and others have reported methods to delete a nitrogen atom from a ring, or convert one ring type into another, which lets medicinal chemists explore new scaffolds directly.",
      "Automation and AI are changing how syntheses are planned. Retrosynthesis software (for example Synthia, ASKCOS and AiZynthFinder) proposes routes, and automated platforms run reactions overnight. Challenges include predicting selectivity and yield reliably, and the bias in published data towards reactions that worked. Photoredox and electrochemical methods are opening new radical-based disconnections under mild conditions.",
    ], [["Click chemistry", "reliable, modular, high-yield bond-forming reactions"], ["Bioorthogonal", "reactions that work inside living systems"], ["Organocatalysis", "small organic molecules as catalysts"], ["C–H activation", "turning inert C–H bonds into reactive handles"], ["Skeletal editing", "inserting or deleting single atoms in a molecular core"]],
      "Build a chain, then imagine 'editing' it: which single atom would you insert or delete to change its properties most? Use the mirror test to see why selective synthesis of one enantiomer matters.",
      [
        { q: "The 2022 Nobel Prize in Chemistry was for…", a: ["Click and bioorthogonal chemistry", "Lithium-ion batteries", "Molecular machines"], c: 0, why: "Sharpless, Meldal and Bertozzi." },
        { q: "Organocatalysis uses…", a: ["Large metal clusters", "Small organic molecules as catalysts", "Only enzymes"], c: 1, why: "For example, proline catalysing asymmetric aldol reactions." },
        { q: "Skeletal editing refers to…", a: ["Changing a molecule's colour", "Inserting or deleting single atoms in a molecular framework", "Breaking all bonds"], c: 1, why: "It edits the core skeleton rather than peripheral groups." },
      ]),
  },
  sources: [
    ["OpenStax Organic Chemistry", "https://openstax.org/details/books/organic-chemistry"],
    ["LibreTexts: Organic Chemistry", "https://chem.libretexts.org/Bookshelves/Organic_Chemistry"],
    ["Nobel Prize in Chemistry 2022: Click and bioorthogonal chemistry", "https://www.nobelprize.org/prizes/chemistry/2022/summary/"],
    ["Nobel Prize in Chemistry 2021: Asymmetric organocatalysis", "https://www.nobelprize.org/prizes/chemistry/2021/summary/"],
    ["IUPAC: Nomenclature of Organic Chemistry", "https://iupac.org/what-we-do/nomenclature/"],
  ],
  model(host, level) {
    const kid = level === "explorer", deep = level === "scholar" || level === "frontier";
    return stage3d(host, ({ THREE, scene, ui, controls }) => {
      const root = new THREE.Group(); scene.add(root);
      let n = 3, g = "alkane", mode = 0, sup = 0, supT = 0, right = null;
      const r = ui.readout();
      const groups = ["alkane", "alkene", "alcohol", "acid"];
      function build() {
        root.clear(); right = null; sup = 0; supT = 0;
        if (mode === 1) {
          const atomsL = [["C", 0, 0, 0], ...TET.map((d, i) => [CHIRAL[i], ...d.map(v => v * 1.6)])];
          const atomsR = atomsL.map(([e, x, y, z]) => [e, -x, y, z]);
          const bonds = [[0, 1], [0, 2], [0, 3], [0, 4]];
          const left = molecule(THREE, atomsL, bonds, { scale: 1.1 }); left.position.x = -2.6; root.add(left);
          right = molecule(THREE, atomsR, bonds, { scale: 1.1 }); right.position.x = 2.6; root.add(right);
          const mirror = new THREE.Mesh(new THREE.PlaneGeometry(0.02, 1).scale(1, 1, 1), new THREE.MeshBasicMaterial({ color: C.sky, transparent: true, opacity: 0.15, side: THREE.DoubleSide }));
          mirror.geometry = new THREE.PlaneGeometry(5, 5); mirror.rotation.y = Math.PI / 2; root.add(mirror);
          const l1 = label3d(THREE, "original", { size: 0.4 }); l1.position.set(-2.6, 2.6, 0); root.add(l1);
          const l2 = label3d(THREE, "mirror image", { size: 0.4 }); l2.position.set(2.6, 2.6, 0); root.add(l2);
          r.innerHTML = `<b>Bromochlorofluoromethane, CHFClBr</b>: one carbon with four different groups (Br, Cl, F, H). The mirror image looks the same, but try to superimpose it.`;
          return;
        }
        if (n === 1 && g === "alkene") g = "alkane";
        const { A, B } = chain(n, g), m = molecule(THREE, A, B, { scale: 1 }); root.add(m);
        const nm = nameOf(n, g), S = SERIES[g], bp = BP[g][n - 1];
        const lb = label3d(THREE, nm, { size: 0.55 }); lb.position.set(0, 2.4, 0); root.add(lb);
        if (kid) r.innerHTML = `<b>${nm}</b> · ${n} carbon${n > 1 ? "s" : ""} · ${S.kid} · boils at <b>${bp} °C</b> · used for ${S.use}`;
        else r.innerHTML = `<b>${nm}</b> · ${formula(A)} · ${S.n} (${S.g}) · bp <b>${bp} °C</b>${deep && g === "alcohol" && n >= 3 ? ` · isomer: ${STEM[n - 1]}an-2-ol has the OH on carbon 2${n >= 4 ? " and is chiral" : ""}` : ""} · uses: ${S.use}`;
      }
      if (deep) ui.toggle(["Chain builder", "Mirror test (chirality)"], i => { mode = i; build(); });
      const sl = ui.slider(kid ? "Carbons in the chain" : "Chain length", 1, 8, 1, n, v => { n = v; if (mode === 0 && root.children.length) build(); return v; });
      ui.toggle(kid ? ["Plain", "Double bond", "–OH", "Acid end"] : ["Alkane", "Alkene", "Alcohol", "Carboxylic acid"], i => { g = groups[i]; if (g === "alkene" && n === 1) sl.set(2); if (mode === 0) build(); });
      if (deep) ui.button("Try to superimpose", () => { if (mode === 1 && right) { sup = 1; supT = 0; } });
      build();
      return (t, dt) => {
        if (mode === 1 && right && sup) {
          supT = Math.min(1, supT + dt * 0.6); const e = supT * supT * (3 - 2 * supT);
          right.position.x = 2.6 - e * 5.2; right.rotation.y = e * Math.PI; right.position.z = e * 0.02;
          if (supT >= 1 && sup === 1) { sup = 2; r.innerHTML = `Rotated 180° and slid on top: Br and F line up, but <b>Cl and H land in each other's places</b>. However you turn it, two groups always mismatch. The two forms are <b>enantiomers</b>: the molecule is <b>chiral</b>.`; }
        }
      };
    }, { cam: [0, 1.5, 11] });
  },
};
