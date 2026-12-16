import { stage3d, C, clamp, label3d } from "../kit.js";

// ── Element data: symbol|name|first ionisation energy (kJ/mol)|Pauling electronegativity|covalent radius (pm, Cordero 2008)|year discovered (0 = known since antiquity)
const RAW = "H|Hydrogen|1312|2.20|31|1766;He|Helium|2372||28|1895;Li|Lithium|520|0.98|128|1817;Be|Beryllium|900|1.57|96|1798;B|Boron|801|2.04|84|1808;C|Carbon|1086|2.55|76|0;N|Nitrogen|1402|3.04|71|1772;O|Oxygen|1314|3.44|66|1774;F|Fluorine|1681|3.98|57|1886;Ne|Neon|2081||58|1898;" +
  "Na|Sodium|496|0.93|166|1807;Mg|Magnesium|738|1.31|141|1755;Al|Aluminium|578|1.61|121|1825;Si|Silicon|787|1.90|111|1824;P|Phosphorus|1012|2.19|107|1669;S|Sulfur|1000|2.58|105|0;Cl|Chlorine|1251|3.16|102|1774;Ar|Argon|1521||106|1894;" +
  "K|Potassium|419|0.82|203|1807;Ca|Calcium|590|1.00|176|1808;Sc|Scandium|633|1.36|170|1879;Ti|Titanium|659|1.54|160|1791;V|Vanadium|651|1.63|153|1801;Cr|Chromium|653|1.66|139|1797;Mn|Manganese|717|1.55|139|1774;Fe|Iron|763|1.83|132|0;Co|Cobalt|760|1.88|126|1735;Ni|Nickel|737|1.91|124|1751;Cu|Copper|746|1.90|132|0;Zn|Zinc|906|1.65|122|1746;Ga|Gallium|579|1.81|122|1875;Ge|Germanium|762|2.01|120|1886;As|Arsenic|947|2.18|119|1250;Se|Selenium|941|2.55|120|1817;Br|Bromine|1140|2.96|120|1826;Kr|Krypton|1351|3.00|116|1898;" +
  "Rb|Rubidium|403|0.82|220|1861;Sr|Strontium|549|0.95|195|1790;Y|Yttrium|600|1.22|190|1794;Zr|Zirconium|640|1.33|175|1789;Nb|Niobium|652|1.60|164|1801;Mo|Molybdenum|684|2.16|154|1781;Tc|Technetium|702|1.90|147|1937;Ru|Ruthenium|710|2.20|146|1844;Rh|Rhodium|720|2.28|142|1803;Pd|Palladium|804|2.20|139|1803;Ag|Silver|731|1.93|145|0;Cd|Cadmium|868|1.69|144|1817;In|Indium|558|1.78|142|1863;Sn|Tin|709|1.96|139|0;Sb|Antimony|834|2.05|139|0;Te|Tellurium|869|2.10|138|1782;I|Iodine|1008|2.66|139|1811;Xe|Xenon|1170|2.60|140|1898;" +
  "Cs|Caesium|376|0.79|244|1860;Ba|Barium|503|0.89|215|1808;La|Lanthanum|538|1.10|207|1839;Ce|Cerium|534|1.12|204|1803;Pr|Praseodymium|527|1.13|203|1885;Nd|Neodymium|533|1.14|201|1885;Pm|Promethium|540|1.13|199|1945;Sm|Samarium|545|1.17|198|1879;Eu|Europium|547|1.20|198|1901;Gd|Gadolinium|593|1.20|196|1880;Tb|Terbium|566|1.20|194|1843;Dy|Dysprosium|573|1.22|192|1886;Ho|Holmium|581|1.23|192|1878;Er|Erbium|589|1.24|189|1843;Tm|Thulium|597|1.25|190|1879;Yb|Ytterbium|603|1.10|187|1878;Lu|Lutetium|524|1.27|187|1907;" +
  "Hf|Hafnium|659|1.30|175|1923;Ta|Tantalum|761|1.50|170|1802;W|Tungsten|770|2.36|162|1783;Re|Rhenium|760|1.90|151|1925;Os|Osmium|840|2.20|144|1803;Ir|Iridium|880|2.20|141|1803;Pt|Platinum|870|2.28|136|1735;Au|Gold|890|2.54|136|0;Hg|Mercury|1007|2.00|132|0;Tl|Thallium|589|1.62|145|1861;Pb|Lead|716|2.33|146|0;Bi|Bismuth|703|2.02|148|1753;Po|Polonium|812|2.00|140|1898;At|Astatine|899|2.20|150|1940;Rn|Radon|1037|2.20|150|1899;" +
  "Fr|Francium|393|0.79|260|1939;Ra|Radium|509|0.90|221|1898;Ac|Actinium|499|1.10|215|1899;Th|Thorium|587|1.30|206|1829;Pa|Protactinium|568|1.50|200|1913;U|Uranium|598|1.38|196|1789;Np|Neptunium|605|1.36|190|1940;Pu|Plutonium|585|1.28|187|1940;Am|Americium|578|1.13|180|1944;Cm|Curium|581|1.28|169|1944;Bk|Berkelium|601|1.30||1949;Cf|Californium|608|1.30||1950;Es|Einsteinium|619|1.30||1952;Fm|Fermium|627|1.30||1952;Md|Mendelevium|635|1.30||1955;No|Nobelium|642|1.30||1958;Lr|Lawrencium|479|||1961;" +
  "Rf|Rutherfordium||||1964;Db|Dubnium||||1968;Sg|Seaborgium||||1974;Bh|Bohrium||||1981;Hs|Hassium||||1984;Mt|Meitnerium||||1982;Ds|Darmstadtium||||1994;Rg|Roentgenium||||1994;Cn|Copernicium||||1996;Nh|Nihonium||||2004;Fl|Flerovium||||1999;Mc|Moscovium||||2003;Lv|Livermorium||||2000;Ts|Tennessine||||2010;Og|Oganesson||||2002";
const EL = RAW.split(";").map((s, i) => {
  const [sym, name, ie, en, r, yr] = s.split("|"); const Z = i + 1;
  const num = v => (v === "" ? null : +v);
  // position in the 18-column table; f-block in two rows below
  let row, col;
  if (Z <= 2) { row = 1; col = Z === 1 ? 1 : 18; }
  else if (Z <= 18) { row = Z <= 10 ? 2 : 3; const k = Z - (row === 2 ? 2 : 10); col = k <= 2 ? k : k + 10; }
  else if (Z <= 54) { row = Z <= 36 ? 4 : 5; col = Z - (row === 4 ? 18 : 36); }
  else { row = Z <= 86 ? 6 : 7; const k = Z - (row === 6 ? 54 : 86); if (k <= 2) col = k; else if (k <= 17) { row += 2.7; col = k + 1; } else col = k - 14; }
  const period = Z <= 2 ? 1 : Z <= 10 ? 2 : Z <= 18 ? 3 : Z <= 36 ? 4 : Z <= 54 ? 5 : Z <= 86 ? 6 : 7;
  return { Z, sym, name, ie: num(ie), en: num(en), r: num(r), yr: num(yr), row, col, period, f: row > 7 };
});

// Stable isotopes (mass numbers) for Z = 1..20, plus a few famous radioactive ones.
const STABLE = { 1: [1, 2], 2: [3, 4], 3: [6, 7], 4: [9], 5: [10, 11], 6: [12, 13], 7: [14, 15], 8: [16, 17, 18], 9: [19], 10: [20, 21, 22], 11: [23], 12: [24, 25, 26], 13: [27], 14: [28, 29, 30], 15: [31], 16: [32, 33, 34, 36], 17: [35, 37], 18: [36, 38, 40], 19: [39, 41], 20: [40, 42, 43, 44, 46] };
const FAMOUS = { "1-3": "tritium: radioactive, half-life 12.3 years", "4-10": "beryllium-10: radioactive, half-life 1.4 million years", "6-14": "carbon-14: radioactive, half-life 5730 years, used for radiocarbon dating", "19-40": "potassium-40: radioactive but very long-lived (1.25 billion years); it is in bananas", "20-48": "calcium-48: decays so slowly (over 10¹⁹ years) that it counts as stable in practice", "9-18": "fluorine-18: radioactive, half-life 110 minutes, used in PET scans" };
const SUPD = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const sup = n => String(n).split("").map(d => SUPD[+d]).join("");

const NOTES = {
  1: "The only element whose atom has no neutrons in its main isotope.",
  2: "Highest first ionisation energy of all: 2372 kJ/mol.",
  9: "Highest electronegativity (3.98): fluorine pulls bonding electrons hardest.",
  55: "Lowest measured first ionisation energy: one 6s electron far from a well-shielded nucleus.",
  79: "Relativity contracts gold's 6s orbital and expands its 5d, narrowing the 5d to 6s gap so gold absorbs blue light and looks yellow. Silver's gap lies in the ultraviolet.",
  80: "Relativistic 6s contraction weakens metallic bonding: calculations credit relativity with lowering mercury's melting point by about 100 K, which is why it is liquid.",
  82: "Calculations attribute most of the 2.1 V of a lead–acid car battery to relativistic effects on lead's 6s electrons.",
  103: "Its first ionisation energy (4.96 eV) was measured one atom at a time at JAEA in 2015, supporting a 7p electron instead of the 6d expected from lighter analogues.",
  112: "Copernicium is predicted to be unusually volatile, almost noble-gas-like, because of relativistic stabilisation of 7s.",
  114: "Flerovium chemistry experiments at GSI suggest a volatile but metallic element, the least reactive member of group 14.",
  116: "In 2024 Berkeley Lab made two atoms of livermorium-290 with a titanium-50 beam on plutonium-244, testing the route to element 120.",
  117: "Tennessine was made in 2010 with a calcium-48 beam on berkelium-249 shipped from Oak Ridge.",
  118: "Oganesson: only a handful of atoms ever made (Dubna, from 2002). Theory predicts it is a solid semiconductor at room temperature, not a gas.",
};

export default {
  id: "atoms-periodic-table",
  num: 2,
  title: "Atoms & the periodic table",
  icon: "⚛️",
  hook: "Every single thing you have ever touched is built from just three kinds of tiny piece. Change how many of one kind you have, and gold becomes mercury.",
  analogy: "An atom is like a stadium with a pea sitting on the centre spot. The pea is the nucleus, holding nearly all the mass, and the electrons are buzzing somewhere out in the stands. The periodic table is the seating plan for every kind of stadium that can exist.",
  levels: {
    explorer: {
      title: "Three tiny building blocks",
      body: [
        "Everything is made of <b>atoms</b>. They are so small that a million of them lined up would only just stretch across the full stop at the end of this sentence. But atoms are built from even smaller pieces, and there are only three kinds.",
        "In the middle of every atom is a tiny, heavy centre called the <b>nucleus</b>. It holds <b>protons</b>, which carry a positive charge, and <b>neutrons</b>, which carry no charge at all. Whizzing around the outside are much lighter <b>electrons</b>, which carry a negative charge. Opposite charges pull on each other, and that pull keeps the electrons close to the nucleus.",
        "Here is the amazing part: the number of protons decides what the atom is. One proton is always hydrogen. Six protons is always carbon, the stuff of pencil lead and diamonds. Seventy-nine protons is always gold. If you could add just one more proton to gold, it would become mercury, a silvery liquid metal.",
        "Scientists keep all the kinds of atom, called <b>elements</b>, in a chart called the <b>periodic table</b>. There are 118 known elements, lined up in order of how many protons they have. Elements in the same column behave like family members: for example, lithium, sodium and potassium in the first column are all soft, shiny metals that fizz when they touch water.",
      ],
      key: [["Atom", "the tiny building block of everything"], ["Proton", "a positive piece in the nucleus; its number decides the element"], ["Neutron", "a piece in the nucleus with no charge"], ["Electron", "a very light negative piece that moves around the nucleus"], ["Element", "a substance made of only one kind of atom"]],
      try: "Press the proton buttons and watch the name change: can you build carbon (6), oxygen (8) and neon (10)?",
      quiz: [
        { q: "What decides which element an atom is?", a: ["The number of electrons", "The number of neutrons", "The number of protons"], c: 2, why: "The proton count is the atom's identity card: 6 protons is always carbon." },
        { q: "Which piece has no electric charge?", a: ["Neutron", "Proton", "Electron"], c: 0, why: "Neutrons are neutral; protons are positive and electrons are negative." },
        { q: "Where is almost all of an atom's mass?", a: ["In the electrons", "In the tiny nucleus at the centre", "Spread evenly through the atom", "In the empty space"], c: 1, why: "Protons and neutrons are each about 1800 times heavier than an electron, and they sit in the nucleus." },
      ],
    },
    builder: {
      title: "Atomic number, isotopes and electron shells",
      body: [
        "The <b>atomic number</b> Z is the number of protons. The <b>mass number</b> A is protons plus neutrons, so the number of neutrons is A − Z. We write an atom of carbon-12 as ¹²C: it has 6 protons, 12 − 6 = 6 neutrons, and in a neutral atom 6 electrons. Protons and neutrons each have a relative mass of about 1; an electron is about 1/1836.",
        "Atoms of the same element with different numbers of neutrons are <b>isotopes</b>. ¹²C, ¹³C and ¹⁴C are all carbon and react the same way, but ¹⁴C is radioactive, which is why it can be used to date ancient wood and bones. The <b>relative atomic mass</b> on the periodic table is a weighted average. Worked example: chlorine is about 75% ³⁵Cl and 25% ³⁷Cl, so Ar = (75 × 35 + 25 × 37) / 100 = 35.5.",
        "Electrons are arranged in <b>shells</b> (energy levels). For the first 20 elements the shells fill as 2, then 8, then 8, then 2. Sodium, with 11 electrons, is 2,8,1. The electrons in the outer shell decide how an element reacts. Elements in the same <b>group</b> (column) have the same number of outer electrons, and elements in the same <b>period</b> (row) have the same number of shells.",
        "If an atom gains or loses electrons it becomes an <b>ion</b>. Sodium easily loses its single outer electron to become Na⁺ with a full 2,8 shell, while chlorine gains one to become Cl⁻. The group 0 (group 18) noble gases already have full outer shells, which is why helium, neon and argon hardly react at all.",
      ],
      key: [["Atomic number (Z)", "number of protons"], ["Mass number (A)", "protons + neutrons"], ["Isotope", "same element, different number of neutrons"], ["Electron shell", "energy level holding up to 2, 8, 8 … electrons"], ["Ion", "an atom that has gained or lost electrons, so it has a charge"]],
      try: "Build sodium (11 protons, 12 neutrons), then remove one electron and watch the readout change to Na⁺ with a full outer shell.",
      quiz: [
        { q: "How many neutrons are in an atom of ³⁷Cl (Z = 17)?", a: ["17", "37", "54", "20"], c: 3, why: "Neutrons = A − Z = 37 − 17 = 20." },
        { q: "What is the electron arrangement of a magnesium atom (Z = 12)?", a: ["2,8,2", "2,10", "8,4", "2,2,8"], c: 0, why: "Fill 2 in the first shell, 8 in the second, then the remaining 2 in the third." },
        { q: "Why do elements in the same group react in similar ways?", a: ["They have the same mass", "They have the same number of outer-shell electrons", "They have the same number of shells"], c: 1, why: "Reactivity depends mostly on outer electrons, and a group shares the same outer-shell count." },
      ],
    },
    scholar: {
      title: "Orbitals, effective nuclear charge and periodic trends",
      body: [
        "Shells are an approximation to the quantum picture. Each electron occupies an orbital labelled by quantum numbers n, l, m_l and m_s, and by the Pauli principle no two electrons share all four. Orbitals fill roughly in order of increasing n + l (the Madelung or Aufbau rule): 1s 2s 2p 3s 3p 4s 3d 4p 5s 4d 5p 6s 4f 5d 6p…, with Hund's rule maximising unpaired spins in degenerate sets. The blocks of the table (s, p, d, f) are simply the subshell being filled. Exceptions such as Cr [Ar]3d⁵4s¹ and Cu [Ar]3d¹⁰4s¹ reflect the closeness of 3d and 4s energies and exchange stabilisation.",
        "Trends follow the <b>effective nuclear charge</b> felt by the outer electrons, Z_eff = Z − S, where S measures shielding by other electrons (Slater's rules give a quick estimate). Across a period Z rises by one per element while same-shell electrons shield poorly, so Z_eff climbs: atoms shrink and hold their electrons more tightly. Down a group a new shell is added each period, so radius grows and ionisation energy falls despite the higher Z.",
        "First ionisation energy (X(g) → X⁺(g) + e⁻) shows instructive anomalies. Be (900 kJ/mol) beats B (801) because boron's electron comes from a higher-energy 2p orbital; N (1402) beats O (1314) because oxygen's fourth 2p electron is paired, adding repulsion. <b>Electronegativity</b> has several scales: Pauling's, from excess bond energies, Δχ ∝ √(D_AB − ½(D_AA + D_BB)), and Mulliken's, χ = (IE + EA)/2. Fluorine tops the Pauling scale at 3.98.",
        "Heavier elements break the simple pattern. Poorly shielding 4f electrons cause the <b>lanthanide contraction</b>, so hafnium (175 pm) is almost the same size as zirconium (175 pm) and the two are notoriously hard to separate. For gold and beyond, relativistic effects become chemically significant. Keep in mind that 'atomic radius' depends on definition: covalent, metallic and van der Waals radii differ, and this model uses covalent radii.",
      ],
      key: [["Effective nuclear charge", "Z_eff = Z − S, the net pull felt by an outer electron"], ["Aufbau principle", "orbitals fill in order of increasing energy (approximately n + l)"], ["Ionisation energy", "energy to remove the outermost electron from a gaseous atom"], ["Electronegativity", "an atom's tendency to attract bonding electrons"], ["Lanthanide contraction", "smaller than expected radii after the 4f series, due to poor f shielding"]],
      try: "Switch the trend between radius, ionisation energy and electronegativity, then click the bars of Be, B, N and O to spot the ionisation energy anomalies.",
      quiz: [
        { q: "Why is the first ionisation energy of oxygen lower than that of nitrogen?", a: ["Oxygen has fewer protons", "Oxygen's electron is removed from a paired 2p orbital, which has extra repulsion", "Oxygen's outer electron is in a 3s orbital", "Nitrogen is more electronegative"], c: 1, why: "In O (2p⁴) one 2p orbital is doubly occupied; removing one of the pair relieves repulsion, so it is easier." },
        { q: "Using Slater-type reasoning, why does atomic radius decrease across period 3?", a: ["Z_eff increases because same-shell electrons shield poorly", "Electrons are added to new shells", "Neutron number increases", "Electrons become heavier"], c: 0, why: "Each added proton is only partly offset by an added same-shell electron, so the outer electrons are pulled in." },
        { q: "Why are zirconium and hafnium so similar in size?", a: ["They are isotopes", "Relativistic expansion of hafnium", "The lanthanide contraction offsets the extra shell", "Both have half-filled d shells"], c: 2, why: "The 14 poorly shielding 4f electrons before Hf raise Z_eff enough to cancel the expected size increase." },
      ],
    },
    frontier: {
      title: "The edge of the table: superheavy elements and relativity",
      body: [
        "Elements beyond uranium are made in accelerators by fusing nuclei. The heaviest known, <b>oganesson</b> (Z = 118), was made at JINR in Dubna with Lawrence Livermore by firing calcium-48 at californium-249; only a handful of atoms have ever been detected, each lasting under a millisecond. Calcium-48 beams have now been pushed as far as the available targets allow, because einsteinium and fermium cannot be made in large enough quantities to serve as targets for Z = 119 and 120. In 2024 a team at Berkeley Lab's 88-Inch Cyclotron (Gates et al., Physical Review Letters) used a <b>titanium-50</b> beam on plutonium-244 and detected two atoms of livermorium-290. That proved the heavier-beam route works, at a lower but workable rate, and opened a realistic path to element 120 using californium-249. Dubna's Superheavy Element Factory is testing similar heavier beams.",
        "Theory predicts an <b>island of stability</b> around Z ≈ 114 to 126 and the magic neutron number N = 184, where shell effects might give half-lives of minutes or longer. The heaviest isotopes made so far have N ≤ 177, still several neutrons short, so the island's location and height remain open questions. Neutron-rich routes such as multinucleon transfer reactions are being explored to get closer.",
        "Chemistry gets strange at the bottom of the table because inner electrons move at a large fraction of the speed of light. For a 1s electron v/c ≈ Zα, about 0.58 in gold. Relativistic mass increase contracts and stabilises s and p₁/₂ orbitals, while d and f orbitals expand because they are better shielded. In gold the 6s contraction and 5d expansion shrink the 5d to 6s gap to about 2.4 eV, so gold absorbs blue light and reflects yellow; silver's gap is in the ultraviolet. Relativity also explains much of mercury's low melting point and, according to calculations by Ahuja and co-workers (2011), most of the voltage of a lead–acid battery. Large spin–orbit splitting makes oganesson's electrons unusually smeared out, and calculations by Schwerdtfeger's group predict it is a solid semiconductor at room temperature.",
        "Doing chemistry one atom at a time is a field of its own. Lawrencium's first ionisation energy was measured in 2015 (Sato et al., Nature) with a surface ionisation technique. Experiments at GSI on copernicium and flerovium probe how volatile and reactive they are, and researchers are still debating how 'noble' flerovium really is. A deeper question is where the table ends: in the Dirac picture, above roughly Z ≈ 173 the 1s level of a finite nucleus would dive into the negative-energy continuum, though whether such nuclei could ever exist long enough to count as atoms is unknown.",
      ],
      key: [["Superheavy element", "an element with Z ≥ 104, made only in accelerators"], ["Island of stability", "predicted region near Z ≈ 114–126, N = 184 with longer-lived nuclei"], ["Hot fusion", "reactions using neutron-rich beams such as ⁴⁸Ca on actinide targets"], ["Relativistic contraction", "shrinking of s and p₁/₂ orbitals in heavy atoms as inner electrons approach light speed"], ["Single-atom chemistry", "measuring chemical properties using a few atoms produced one at a time"]],
      try: "Choose the discovery-year trend to see the 21st-century elements along the bottom, then click Au, Hg, Lv and Og to read what relativity and recent experiments revealed.",
      quiz: [
        { q: "Why did the 2024 Berkeley livermorium experiment matter for element 120?", a: ["It showed a titanium-50 beam can make superheavy atoms at a measurable rate", "It discovered element 120 directly", "It proved the island of stability exists", "It measured the colour of livermorium"], c: 0, why: "Making element 120 needs a beam heavier than calcium-48; the Lv-290 result showed ⁵⁰Ti reactions work." },
        { q: "What is the main relativistic reason gold looks yellow?", a: ["Gold nuclei emit yellow light", "Contracted 6s and expanded 5d levels narrow the gap so blue light is absorbed", "Gold has more neutrons than silver"], c: 1, why: "The narrowed 5d → 6s transition falls in the visible (blue), so the reflected light looks yellow." },
        { q: "Roughly where is the island of stability predicted?", a: ["Z ≈ 92, N ≈ 146", "Z ≈ 82, N ≈ 126", "Z ≈ 150, N ≈ 250", "Z ≈ 114–126, N ≈ 184"], c: 3, why: "Shell model calculations place closed shells near Z = 114 to 126 and N = 184." },
      ],
    },
  },
  sources: [
    ["IUPAC Periodic Table of Elements", "https://iupac.org/what-we-do/periodic-table-of-elements/"],
    ["OpenStax Chemistry 2e: Periodic variations in element properties", "https://openstax.org/books/chemistry-2e/pages/6-5-periodic-variations-in-element-properties"],
    ["Royal Society of Chemistry: Periodic table", "https://www.rsc.org/periodic-table"],
    ["NIST Atomic Spectra Database: Ionization energies", "https://physics.nist.gov/PhysRefData/ASD/ionEnergy.html"],
    ["Gates et al. (2024) Toward the discovery of new elements: production of livermorium (Z = 116) with ⁵⁰Ti, Phys. Rev. Lett.", "https://doi.org/10.1103/PhysRevLett.133.172502"],
    ["Sato et al. (2015) Measurement of the first ionization potential of lawrencium, Nature", "https://www.nature.com/articles/nature14342"],
  ],
  model(host, level) {
    if (level === "explorer" || level === "builder") return buildAtom(host, level);
    return periodicTable(host, level);
  },
};

// ── Build-an-atom (explorer, builder) ───────────────────────────
function buildAtom(host, level) {
  const kid = level === "explorer";
  return stage3d(host, ({ THREE, scene, ui }) => {
    let Z = 6, N = 6, E = 6;
    // nucleon slots: fcc points sorted by distance from centre
    const slots = [], s = 0.3;
    for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) for (let k = -4; k <= 4; k++) if ((i + j + k) % 2 === 0) slots.push(new THREE.Vector3(i * s, j * s, k * s));
    slots.sort((a, b) => a.length() - b.length() || a.x - b.x || a.y - b.y);
    const ball = new THREE.SphereGeometry(0.21, 18, 12);
    const prot = new THREE.InstancedMesh(ball, new THREE.MeshStandardMaterial({ color: C.coral, roughness: 0.35 }), 30);
    const neut = new THREE.InstancedMesh(ball, new THREE.MeshStandardMaterial({ color: "#c9c2b6", roughness: 0.45 }), 30);
    scene.add(prot, neut);
    const glow = new THREE.PointLight(C.gold, 3, 6); scene.add(glow);
    // shells
    const RAD = [1.6, 2.5, 3.4, 4.3], CAP = [2, 8, 8, 2];
    const rings = RAD.map((r, i) => {
      const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 6, 96), new THREE.MeshBasicMaterial({ color: C.sky, transparent: true, opacity: 0.35 }));
      m.rotation.x = Math.PI / 2 + [0.25, -0.18, 0.12, -0.3][i]; m.rotation.y = [0, 0.3, -0.25, 0.15][i]; m.updateMatrix(); scene.add(m); return m;
    });
    const elec = new THREE.InstancedMesh(new THREE.SphereGeometry(0.12, 12, 8), new THREE.MeshBasicMaterial({ color: C.sky }), 24);
    scene.add(elec);
    const halo = new THREE.InstancedMesh(new THREE.SphereGeometry(0.24, 12, 8), new THREE.MeshBasicMaterial({ color: C.sky, transparent: true, opacity: 0.18, depthWrite: false }), 24);
    scene.add(halo);
    let tag = null;
    const read = ui.readout();
    const shellsOf = e => { const out = []; let left = e; for (const c of CAP) { const k = Math.min(c, left); out.push(k); left -= k; } return out; };

    function update() {
      // label
      if (tag) { scene.remove(tag); tag.material.map.dispose(); tag.material.dispose(); }
      const el = Z ? EL[Z - 1] : null;
      tag = label3d(THREE, el ? (kid ? `${el.name} (${el.sym})` : `${sup(Z + N)}${el.sym}  ${el.name}`) : "no element yet", { color: el ? C.gold : C.dim, size: 0.6 });
      tag.position.set(0, 3.4, 0); scene.add(tag);
      // nucleus
      const n = Z + N; let pi = 0, ni = 0; const m4 = new THREE.Matrix4();
      for (let k = 0; k < n; k++) {
        const isP = Math.floor((k + 1) * Z / n) > Math.floor(k * Z / n);
        m4.makeTranslation(slots[k].x, slots[k].y, slots[k].z);
        if (isP) prot.setMatrixAt(pi++, m4); else neut.setMatrixAt(ni++, m4);
      }
      prot.count = pi; neut.count = ni; prot.instanceMatrix.needsUpdate = neut.instanceMatrix.needsUpdate = true;
      // text
      const sh = shellsOf(E).filter((v, i, a) => v > 0 || a.slice(i).some(x => x > 0));
      const charge = Z - E, chs = charge === 0 ? "" : (Math.abs(charge) > 1 ? Math.abs(charge) : "") + (charge > 0 ? "⁺" : "⁻");
      const chSup = chs.replace(/\d/g, d => SUPD[+d]);
      const A = Z + N, stable = Z && STABLE[Z]?.includes(A), famous = FAMOUS[`${Z}-${A}`];
      if (kid) {
        if (!Z) { read.textContent = "No protons yet, so this is not an element. Add a proton to make hydrogen!"; return; }
        let t = `This is ${el.name}! It has ${Z} proton${Z > 1 ? "s" : ""}, and that is what makes it ${el.name.toLowerCase()}. `;
        t += charge === 0 ? "The electrons balance the protons, so the atom has no overall charge." : charge > 0 ? "It has fewer electrons than protons, so it is positively charged (an ion)." : "It has more electrons than protons, so it is negatively charged (an ion).";
        if (!stable && !famous) t += " Its nucleus has an awkward mix of neutrons, so it would be wobbly and break apart.";
        read.textContent = t;
      } else {
        if (!Z) { read.textContent = `Z = 0: a lone ${N ? "bunch of neutrons" : "nothing"} is not an element. Add a proton.`; return; }
        let t = `${el.name}-${A}: ${sup(A)}${el.sym}${chSup}. Z = ${Z}, A = ${A}, neutrons = A − Z = ${N}, electrons = ${E}. Shells: ${sh.join(",") || "none"}. `;
        t += charge === 0 ? "Neutral atom. " : `Ion with charge ${charge > 0 ? "+" : "−"}${Math.abs(charge)}. `;
        if (charge !== 0 && (E === 2 || E === 10 || E === 18)) t += "Its electrons now form full shells, like a noble gas. ";
        t += famous ? famous[0].toUpperCase() + famous.slice(1) + "." : stable ? "This is a stable isotope." : "This isotope is radioactive or too unbalanced to exist for long.";
        read.textContent = t;
      }
    }
    const btn = (lab, f) => ui.button(lab, () => { f(); update(); });
    btn(kid ? "+ Proton" : "+ p⁺", () => { Z = Math.min(20, Z + 1); });
    btn(kid ? "− Proton" : "− p⁺", () => { Z = Math.max(0, Z - 1); });
    btn(kid ? "+ Neutron" : "+ n", () => { N = Math.min(26, N + 1); });
    btn(kid ? "− Neutron" : "− n", () => { N = Math.max(0, N - 1); });
    btn(kid ? "+ Electron" : "+ e⁻", () => { E = Math.min(20, E + 1); });
    btn(kid ? "− Electron" : "− e⁻", () => { E = Math.max(0, E - 1); });
    if (!kid) btn("Make neutral", () => { E = Z; });
    update();

    const m4 = new THREE.Matrix4(), v = new THREE.Vector3(), sc = new THREE.Vector3(1, 1, 1), q = new THREE.Quaternion();
    return (t) => {
      const sh = shellsOf(E); let idx = 0;
      sh.forEach((cnt, si) => {
        rings[si].material.opacity = cnt ? 0.4 : 0.08;
        for (let j = 0; j < cnt; j++) {
          const a = t * (1.6 - si * 0.3) + (j / cnt) * Math.PI * 2;
          v.set(Math.cos(a) * RAD[si], Math.sin(a) * RAD[si], 0).applyMatrix4(rings[si].matrix);
          m4.compose(v, q, sc); elec.setMatrixAt(idx, m4); halo.setMatrixAt(idx, m4); idx++;
        }
      });
      elec.count = halo.count = idx; elec.instanceMatrix.needsUpdate = halo.instanceMatrix.needsUpdate = true;
      const wob = Z && !(STABLE[Z]?.includes(Z + N)) ? 0.06 : 0.015;
      prot.position.set(Math.sin(t * 23) * wob, Math.cos(t * 19) * wob, 0); neut.position.copy(prot.position);
      glow.intensity = 2 + Math.sin(t * 2) * 0.6;
    };
  }, { cam: [0, 2.6, 10.5] });
}

// ── 3D periodic table (scholar, frontier) ───────────────────────
function periodicTable(host, level) {
  const fr = level === "frontier";
  return stage3d(host, ({ THREE, scene, camera, controls, renderer, ui }) => {
    controls.autoRotate = false; controls.target.set(0, 0, 0.6); camera.lookAt(controls.target);
    const S = 1.05, geo = new THREE.BoxGeometry(0.9, 1, 0.9); geo.translate(0, 0.5, 0);
    const bars = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.4, metalness: 0.1 }), EL.length);
    scene.add(bars);
    const base = new THREE.Mesh(new THREE.PlaneGeometry(21, 12.5), new THREE.MeshBasicMaterial({ color: "#123640", transparent: true, opacity: 0.6 }));
    base.rotation.x = -Math.PI / 2; base.position.set(0, -0.01, 0.8); scene.add(base);
    const posOf = e => [(e.col - 9.5) * S, (e.row - 5) * S];
    const labels = EL.map(e => { const l = label3d(THREE, e.sym, { size: 0.44, bg: "rgba(8,26,32,.55)" }); const [x, z] = posOf(e); l.position.set(x, 0.5, z); scene.add(l); return l; });
    const sel = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: C.gold }));
    scene.add(sel);
    const TR = [
      { k: "r", name: "Covalent radius", unit: "pm", lo: 28, hi: 260, note: "Radius shrinks across a period as Z_eff rises, and grows down a group as shells are added." },
      { k: "ie", name: "First ionisation energy", unit: "kJ/mol", lo: 370, hi: 2372, note: "Ionisation energy rises across a period and falls down a group: noble gases top each row, alkali metals sit at the bottom." },
      { k: "en", name: "Electronegativity", unit: "(Pauling)", lo: 0.7, hi: 3.98, note: "Electronegativity rises towards fluorine at the top right. Helium, neon and argon have no Pauling value." },
    ];
    if (fr) TR.push({ k: "yr", name: "Discovery year", unit: "", lo: 1650, hi: 2010, note: "Every element after 1940 was made artificially; Z ≥ 104 came from accelerators in Berkeley, Dubna, Darmstadt and RIKEN." });
    let tr = TR[1], cur = 2;
    const cA = new THREE.Color(C.sky), cB = new THREE.Color(C.gold), cC = new THREE.Color(C.coral), none = new THREE.Color("#3a5660");
    const hNow = EL.map(() => 0.1), hTo = EL.map(() => 0.1), col = EL.map(() => new THREE.Color());
    function apply() {
      EL.forEach((e, i) => {
        let v = e[tr.k];
        if (tr.k === "yr" && v === 0) v = tr.lo;
        if (v == null) { hTo[i] = 0.08; col[i].copy(none); return; }
        const u = clamp((v - tr.lo) / (tr.hi - tr.lo), 0, 1);
        hTo[i] = 0.2 + 3.2 * u;
        col[i].copy(u < 0.5 ? cA.clone().lerp(cB, u * 2) : cB.clone().lerp(cC, (u - 0.5) * 2));
      });
    }
    const read = ui.readout();
    const fmtv = (e, k) => {
      const v = e[k]; if (v == null) return "no data";
      if (k === "yr") return v === 0 ? "known since antiquity" : String(v);
      return `${v} ${k === "r" ? "pm" : k === "ie" ? "kJ/mol" : ""}`.trim();
    };
    function show() {
      const e = EL[cur - 1];
      const grp = e.f ? (e.Z < 89 ? "lanthanide" : "actinide") + ", f-block" : `group ${e.col}`;
      let s = `${e.name} (${e.sym}), Z = ${e.Z}, period ${e.period}, ${grp}. IE₁ = ${fmtv(e, "ie")}, χ = ${fmtv(e, "en")}, r_cov = ${fmtv(e, "r")}`;
      if (fr) s += `, discovered: ${fmtv(e, "yr")}`;
      s += ". ";
      if (NOTES[e.Z] && (fr || e.Z <= 56)) s += NOTES[e.Z] + " ";
      s += `Showing: ${tr.name}. ${tr.note}`;
      read.textContent = s;
    }
    ui.toggle(TR.map(x => x.name.replace("First ionisation energy", "Ionisation energy").replace("Covalent radius", "Radius")), i => { tr = TR[i]; apply(); show(); }, 1);
    const zs = ui.slider("Element", 1, 118, 1, fr ? 79 : 7, v => { cur = v; show(); return EL[v - 1].sym; });
    // click to pick
    const ray = new THREE.Raycaster(), pt = new THREE.Vector2(); let down = null;
    const cv = renderer.domElement;
    cv.addEventListener("pointerdown", e => { down = [e.clientX, e.clientY]; });
    cv.addEventListener("pointerup", e => {
      if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
      const r = cv.getBoundingClientRect(); pt.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(pt, camera); const hit = ray.intersectObject(bars)[0];
      if (hit && hit.instanceId != null) zs.set(hit.instanceId + 1);
    });
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3();
    return (t, dt) => {
      for (let i = 0; i < EL.length; i++) {
        hNow[i] += (hTo[i] - hNow[i]) * Math.min(1, dt * 5);
        const [x, z] = posOf(EL[i]); const pop = i === cur - 1 ? 1.08 : 1;
        m4.compose(p.set(x, 0, z), q, sc.set(pop, hNow[i], pop)); bars.setMatrixAt(i, m4); bars.setColorAt(i, col[i]);
        labels[i].position.y = hNow[i] + 0.3;
      }
      bars.instanceMatrix.needsUpdate = true; bars.instanceColor.needsUpdate = true;
      const e = EL[cur - 1], [x, z] = posOf(e), h = hNow[cur - 1];
      sel.position.set(x, h / 2, z); sel.scale.set(1.02, h + 0.04, 1.02);
      sel.material.color.set(Math.sin(t * 5) > 0 ? C.gold : "#ffffff");
    };
  }, { cam: [0, 13.5, 14.5] });
}
