import { stage3d, C, clamp, ELEM, label3d } from "../kit.js";

// ── Real emission lines (nm, approximate relative brightness). Sources: NIST Atomic Spectra Database.
const EL = {
  H: { name: "Hydrogen", kind: "tube", glow: "#ff6fae", lines: [[656.3, 1], [486.1, 0.55], [434.0, 0.3], [410.2, 0.18]],
    kid: "Hydrogen glows pink. It is the most common stuff in the whole Universe, and its four colours show up in starlight everywhere." },
  He: { name: "Helium", kind: "tube", glow: "#ffd0a8", lines: [[447.1, 0.5], [471.3, 0.2], [492.2, 0.25], [501.6, 0.45], [587.6, 1], [667.8, 0.45], [706.5, 0.35]],
    kid: "Helium was found in the light of the Sun in 1868, years before anyone found it on Earth. Its name comes from Helios, the Greek word for the Sun." },
  Ne: { name: "Neon", kind: "tube", glow: "#ff5a2a", lines: [[540.1, 0.25], [585.2, 0.9], [588.2, 0.4], [594.5, 0.5], [603.0, 0.3], [607.4, 0.5], [614.3, 0.7], [616.4, 0.4], [621.7, 0.4], [626.6, 0.6], [633.4, 0.65], [638.3, 0.65], [640.2, 1], [650.7, 0.6], [659.9, 0.45], [692.9, 0.5], [703.2, 0.6]],
    kid: "Neon makes the red-orange glow of shop signs. Lots of red and orange lines blend into that warm colour." },
  Hg: { name: "Mercury", kind: "tube", glow: "#b9c4ff", lines: [[404.7, 0.5], [435.8, 0.9], [546.1, 1], [577.0, 0.55], [579.1, 0.6]],
    kid: "Mercury vapour glows blue-white. It was used inside old strip lights, where a coating turned its invisible ultraviolet light into white light." },
  Na: { name: "Sodium", kind: "flame", glow: "#ffb43c", lines: [[589.0, 1], [589.6, 0.8], [568.8, 0.06]],
    kid: "Sprinkle a little salt in a flame and it turns bright orange-yellow. That is sodium, the same colour as old orange street lamps." },
  Li: { name: "Lithium", kind: "flame", glow: "#ff2d55", lines: [[670.8, 1], [610.4, 0.12], [460.3, 0.05]],
    kid: "Lithium gives a deep crimson red. Firework makers use lithium and strontium for reds." },
  K: { name: "Potassium", kind: "flame", glow: "#c7a3ff", lines: [[766.5, 1], [769.9, 0.8], [404.4, 0.25], [404.7, 0.2]],
    kid: "Potassium gives a soft lilac flame. Its brightest light is a deep red that our eyes can barely see, plus a little violet." },
  Cu: { name: "Copper", kind: "flame", glow: "#43f0a8", lines: [[510.6, 0.6], [515.3, 0.8], [521.8, 1], [578.2, 0.3]],
    kid: "Copper makes flames green or blue-green. Firework blues usually come from copper compounds too." },
};
const KEYS = Object.keys(EL);

function wl2rgb(w) {
  let r = 0, g = 0, b = 0;
  if (w < 440) { r = -(w - 440) / 60; b = 1; } else if (w < 490) { g = (w - 440) / 50; b = 1; } else if (w < 510) { g = 1; b = -(w - 510) / 20; }
  else if (w < 580) { r = (w - 510) / 70; g = 1; } else if (w < 645) { r = 1; g = -(w - 645) / 65; } else { r = 1; }
  const f = w < 420 ? 0.3 + 0.7 * (w - 380) / 40 : w > 700 ? Math.max(0.15, 0.3 + 0.7 * (780 - w) / 80) : 1;
  return [clamp(r * f, 0, 1), clamp(g * f, 0, 1), clamp(b * f, 0, 1)];
}
const css = (w, a = 1) => { const [r, g, b] = wl2rgb(w); return `rgba(${r * 255 | 0},${g * 255 | 0},${b * 255 | 0},${a})`; };
const L0 = 380, L1 = 780;

// ── IR normal modes. Displacements per atom (x, y, z), roughly momentum-conserving.
const MOL = {
  CO2: {
    atoms: [["O", -1.25, 0, 0], ["C", 0, 0, 0], ["O", 1.25, 0, 0]], bonds: [[0, 1], [1, 2]], q: [-0.35, 0.7, -0.35],
    modes: [
      { name: "Symmetric stretch", wn: 1333, ir: 0, d: [[-1, 0, 0], [0, 0, 0], [1, 0, 0]], note: "both C=O bonds stretch together; the molecule stays symmetric, so the dipole never changes" },
      { name: "Asymmetric stretch", wn: 2349, ir: 1, d: [[1, 0, 0], [-2.67, 0, 0], [1, 0, 0]], note: "one bond stretches while the other shrinks, so a dipole flips back and forth along the axis" },
      { name: "Bend (×2)", wn: 667, ir: 0.55, d: [[0, -1, 0], [0, 2.67, 0], [0, -1, 0]], note: "the molecule flexes; there are two identical bends (in and out of the screen), so they share one peak" },
    ],
  },
  H2O: {
    atoms: [["O", 0, 0.35, 0], ["H", 0.91, -0.35, 0], ["H", -0.91, -0.35, 0]], bonds: [[0, 1], [0, 2]], q: [-0.7, 0.35, 0.35],
    modes: [
      { name: "Symmetric stretch", wn: 3657, ir: 0.25, d: [[0, 0.0765, 0], [0.791, -0.612, 0], [-0.791, -0.612, 0]], note: "both O–H bonds stretch in step; the dipole grows and shrinks along the symmetry axis" },
      { name: "Asymmetric stretch", wn: 3756, ir: 0.8, d: [[-0.099, 0, 0], [0.791, -0.612, 0], [0.791, 0.612, 0]], note: "one O–H lengthens as the other shortens, swinging the dipole sideways" },
      { name: "Bend", wn: 1595, ir: 0.75, d: [[0, 0.099, 0], [-0.612, -0.791, 0], [0.612, -0.791, 0]], note: "the H–O–H angle opens and closes like scissors" },
    ],
  },
};

// ── Illustrative transmission spectrum of a hot gas giant, loosely modelled on JWST's WASP-39b (µm, % transit depth).
const FEAT = {
  "H₂O": { c: "#6fd3ff", f: [[0.94, 0.03, 0.04], [1.14, 0.05, 0.05], [1.38, 0.08, 0.07], [1.85, 0.09, 0.09], [2.75, 0.12, 0.15]] },
  "CO₂": { c: "#ff7a57", f: [[4.3, 0.17, 0.11], [2.72, 0.02, 0.05]] },
  "SO₂": { c: "#ffcf5a", f: [[4.05, 0.07, 0.045]] },
  "CO": { c: "#e7b3ff", f: [[4.7, 0.04, 0.12]] },
  "Na": { c: "#ff9ec7", f: [[0.589, 0.035, 0.02]] },
  "K": { c: "#8be08b", f: [[0.768, 0.025, 0.02]] },
};
const BASE = 2.1, TRUE_CLOUD = 0.3, SIG = 0.012;
const depthAt = (x, on, cloud) => { let s = 0; for (const k in FEAT) if (on[k]) for (const [c, a, w] of FEAT[k].f) s += a * Math.exp(-0.5 * ((x - c) / w) ** 2); return BASE + s * (1 - 0.85 * cloud); };
const DATA = (() => {
  let seed = 7; const rn = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const g = () => Math.sqrt(-2 * Math.log(rn() + 1e-9)) * Math.cos(6.2832 * rn());
  const all = {}; for (const k in FEAT) all[k] = 1; const out = [];
  for (let i = 0; i < 90; i++) { const x = 0.5 * Math.pow(11, i / 89); out.push([x, depthAt(x, all, TRUE_CLOUD) + SIG * g()]); }
  return out;
})();

function overlay(host, cssText) {
  const d = document.createElement("div");
  d.style.cssText = "position:absolute;pointer-events:none;background:rgba(8,26,32,.8);border:1px solid rgba(243,236,224,.18);border-radius:12px;padding:8px 10px;font-size:12px;color:#f3ece0;line-height:1.35;" + cssText;
  host.querySelector(".stagebox").append(d); return d;
}
function ovCanvas(ov, w, h) {
  const cv = document.createElement("canvas"); cv.style.cssText = `position:static;display:block;width:${w};height:${h}px`; ov.append(cv); return cv;
}

export default {
  id: "spectroscopy",
  num: 14,
  title: "Spectroscopy",
  icon: "🌈",
  hook: "Every element glows with its own secret barcode of colours, and by reading it we can tell what a star billions of kilometres away is made of.",
  analogy: "Think of every kind of atom as a bell that can only ring certain notes. Strike a church bell and a tiny bell and you can tell them apart with your eyes shut. Spectroscopy listens to the notes that atoms and molecules ring with light, and works out who is playing.",
  levels: {
    explorer: {
      title: "Light has a secret barcode",
      body: [
        "When sunlight shines through raindrops, it splits into a rainbow: red, orange, yellow, green, blue and violet. White light is really all of those colours mixed together. A glass prism does the same trick. Spreading light out into its colours like this is called making a <b>spectrum</b>.",
        "Now try something different. Heat a pinch of table salt in a flame and the flame turns bright orange. Copper turns it green, lithium turns it red. Fireworks use exactly this trick: the colours come from metals packed inside, heated until they glow.",
        "Here is the amazing part. If you look at that glowing light through a prism, you do not see a whole rainbow. You see just a few sharp, bright lines of colour, with darkness in between. Each element always makes the same lines, in the same places. It is like a barcode or a fingerprint. No two elements share one.",
        "Why? Inside an atom, electrons can only sit on certain \"steps\" of energy. Heat gives them a kick up the steps, and when they drop back down they give out a tiny flash of light. The size of the drop sets the colour. Because every element has its own set of steps, it has its own colours. Scientists use these barcodes to find out what stars, planets and even fireworks are made of, without ever touching them.",
      ],
      key: [["Spectrum", "light spread out into its separate colours"], ["Prism", "a glass shape that bends each colour a different amount"], ["Flame test", "heating a substance in a flame to see what colour it glows"], ["Line spectrum", "the few sharp colours an element gives out, like a barcode"]],
      try: "Pick an element and look at its barcode on the screen, then switch the prism off to see the single colour your eye would see.",
      quiz: [
        { q: "What makes the colours in fireworks?", a: ["Paint on the rocket", "Metals that glow their own colours when heated", "Coloured smoke from the fuse"], c: 1, why: "Different metals give out different colours of light when they get very hot." },
        { q: "What do you see when a glowing gas is viewed through a prism?", a: ["A few sharp bright lines", "A complete rainbow", "Only white light"], c: 0, why: "A glowing gas only gives out certain colours, so you see separate lines." },
        { q: "Why is an element's line pattern so useful?", a: ["It makes the element heavier", "It changes every day", "It is unique, like a fingerprint"], c: 2, why: "Because no two elements share a pattern, the lines tell you which element is there." },
      ],
    },
    builder: {
      title: "Emission, absorption and the electromagnetic spectrum",
      body: [
        "Visible light is a small slice of the <b>electromagnetic (EM) spectrum</b>. In order of increasing energy: radio waves, microwaves, infrared, visible (about 400 nm violet to 700 nm red), ultraviolet, X-rays and gamma rays. All travel at c = 3.00 × 10⁸ m/s and obey <b>c = fλ</b>. Light comes in packets called <b>photons</b>, each with energy <b>E = hf = hc/λ</b>, where h = 6.63 × 10⁻³⁴ J s. Shorter wavelength means more energy per photon.",
        "Electrons in atoms occupy fixed <b>energy levels</b>. When an electron falls from a higher level to a lower one it emits a photon whose energy exactly equals the gap: ΔE = hf. A hot gas therefore gives an <b>emission spectrum</b> of bright lines on a dark background. Shine white light through a cool gas and the same atoms absorb exactly those photons, leaving dark lines in a rainbow: an <b>absorption spectrum</b>. The lines sit at the same wavelengths either way.",
        "<b>Worked example:</b> hydrogen's red line is at 656 nm. E = hc/λ = (6.63 × 10⁻³⁴ × 3.00 × 10⁸) / (656 × 10⁻⁹) = 3.03 × 10⁻¹⁹ J, or 1.89 eV. That is precisely the gap between hydrogen's level n = 3 (−1.51 eV) and n = 2 (−3.40 eV). The four visible hydrogen lines (656, 486, 434, 410 nm) are all drops to n = 2, called the Balmer series.",
        "This is how we know what the Sun is made of. Its spectrum is crossed by hundreds of dark lines (Fraunhofer lines) from atoms in its outer layers. In 1868 astronomers spotted a yellow line at 587.6 nm that matched no known element. It was named helium and only found on Earth 27 years later. Bunsen and Kirchhoff, inventors of the flame-test spectroscope, discovered caesium and rubidium the same way around 1860.",
      ],
      key: [["E = hc/λ", "photon energy rises as wavelength falls"], ["Emission spectrum", "bright lines from a hot gas as electrons fall to lower levels"], ["Absorption spectrum", "dark lines where a cool gas absorbs the same photons from white light"], ["Balmer series", "hydrogen's visible lines, all ending on level n = 2"], ["EM spectrum", "radio, microwave, IR, visible, UV, X-ray, gamma, in order of rising energy"]],
      try: "Choose hydrogen to see each line matched to an electron jump, then switch to Absorption and check the dark lines land at the same wavelengths.",
      quiz: [
        { q: "Which photon carries the most energy?", a: ["Red light, 700 nm", "Infrared, 1000 nm", "Green light, 520 nm", "Violet light, 400 nm"], c: 3, why: "E = hc/λ, so the shortest wavelength has the most energy." },
        { q: "What causes a dark line in an absorption spectrum?", a: ["Atoms absorbing photons whose energy matches a gap between levels", "The prism blocking that colour", "Electrons leaving the atom completely", "Dust on the screen"], c: 0, why: "Only photons with exactly the right energy are absorbed, which removes that wavelength." },
        { q: "Hydrogen's 486 nm line comes from a drop to which level?", a: ["n = 1", "n = 3", "n = 2", "n = 4"], c: 2, why: "All visible hydrogen lines belong to the Balmer series, which ends on n = 2 (this one starts at n = 4)." },
      ],
    },
    scholar: {
      title: "Molecular spectroscopy: IR, NMR, UV-vis, mass spec and Beer–Lambert",
      body: [
        "<b>Infrared</b> spectroscopy probes bond vibrations. Treating a bond as a harmonic oscillator gives ν̃ = (1/2πc)·√(k/μ), with force constant k and reduced mass μ = m₁m₂/(m₁ + m₂). So stiffer bonds and lighter atoms absorb at higher wavenumber: O–H about 3200–3600 cm⁻¹, C=O about 1700 cm⁻¹, C–O about 1100 cm⁻¹. A molecule of N atoms has 3N − 6 normal modes (3N − 5 if linear). The selection rule is that a mode is IR-active only if the <b>dipole moment changes</b> (∂μ/∂Q ≠ 0). CO₂'s symmetric stretch at 1333 cm⁻¹ is IR-inactive but Raman-active (it changes the polarisability); for centrosymmetric molecules IR and Raman activity are mutually exclusive. Its asymmetric stretch at 2349 cm⁻¹ and bend at 667 cm⁻¹ are the absorptions behind the greenhouse effect.",
        "<b>NMR</b> spectroscopy places nuclei with spin (¹H, ¹³C) in a strong field B₀, where they precess at the Larmor frequency ν = γB₀/2π. Electrons shield the nucleus, so the resonance shifts with chemical environment. The <b>chemical shift</b> δ = (ν − ν_ref)/ν_ref × 10⁶ ppm, relative to TMS, is field-independent: alkyl C–H about 0.9–1.5 ppm, next to O about 3.3–4 ppm, aromatic about 7–8 ppm, aldehyde about 9–10 ppm. Spin–spin coupling splits a signal by n neighbouring equivalent protons into n + 1 lines, and peak areas count protons.",
        "<b>UV-vis</b> spectroscopy measures electronic transitions such as π → π* and n → π*. Conjugation lowers the HOMO–LUMO gap, shifting absorption to longer wavelength: β-carotene's 11 conjugated C=C bonds absorb blue light near 450 nm, so carrots look orange. <b>Mass spectrometry</b> ionises molecules and sorts ions by m/z. The molecular ion M⁺ gives the molar mass, fragments reveal structure, and isotope patterns are diagnostic: one Cl gives M and M+2 peaks in a 3:1 ratio, one Br in about 1:1.",
        "Quantitative absorption follows the <b>Beer–Lambert law</b>: A = log₁₀(I₀/I) = εcl, where ε is the molar absorption coefficient (L mol⁻¹ cm⁻¹), c the concentration and l the path length. Worked example: a dye with ε = 1.5 × 10⁴ L mol⁻¹ cm⁻¹ in a 1.00 cm cell reads A = 0.60, so c = 0.60/(1.5 × 10⁴ × 1.00) = 4.0 × 10⁻⁵ mol/L. Note that transmittance T = 10⁻ᴬ is not linear in c. The law breaks down at high concentration (molecular interactions, refractive index changes), with stray light, or when the absorber associates or dissociates.",
      ],
      key: [["ν̃ = (1/2πc)√(k/μ)", "harmonic estimate of a vibrational wavenumber"], ["IR selection rule", "a mode absorbs only if it changes the dipole moment"], ["Chemical shift δ", "ppm offset of an NMR signal from TMS, set by electron shielding"], ["m/z", "mass-to-charge ratio sorted by a mass spectrometer"], ["A = εcl", "Beer–Lambert law: absorbance proportional to concentration and path length"]],
      try: "Pick a molecule and a vibration: watch the Δμ arrow, see which peak lights up in the IR spectrum, and slide the amount of gas to test Beer–Lambert.",
      quiz: [
        { q: "Why is CO₂'s symmetric stretch absent from its IR spectrum?", a: ["It has too low a frequency", "The dipole moment does not change during the vibration", "Carbon has no nuclear spin", "It is hidden behind water"], c: 1, why: "IR absorption needs ∂μ/∂Q ≠ 0; the symmetric stretch keeps the molecule non-polar throughout." },
        { q: "A C–D bond absorbs at lower wavenumber than C–H mainly because…", a: ["deuterium makes the bond weaker", "C–D bonds are ionic", "deuterium is radioactive", "the reduced mass is larger"], c: 3, why: "ν̃ ∝ √(k/μ); k is almost unchanged, but μ nearly doubles, so ν̃ falls by about √2." },
        { q: "A solution has A = 0.30 in a 1 cm cell. What is A for the same solution in a 2 cm cell?", a: ["0.60", "0.15", "0.09", "0.30"], c: 0, why: "A = εcl is linear in path length, so doubling l doubles A." },
      ],
    },
    frontier: {
      title: "From exoplanet air to single molecules: spectroscopy at the edge",
      body: [
        "<b>Exoplanet atmospheres.</b> When a planet passes in front of its star, a thin ring of atmosphere filters starlight, and molecules make the planet look slightly larger at the wavelengths they absorb. JWST turned this transmission spectroscopy into chemistry. For the hot Saturn-mass planet WASP-39b, the JWST Transiting Exoplanet Early Release Science team reported the first clear detection of CO₂ in an exoplanet atmosphere, a strong feature near 4.3 µm (Nature, 2023), alongside water, sodium, potassium and CO. A feature at 4.05 µm was identified as SO₂, which equilibrium chemistry does not predict; Tsai and colleagues (Nature, 2023) showed it is made by <b>photochemistry</b>, starlight breaking up H₂S and H₂O. Spectra are interpreted by <b>retrievals</b>: Bayesian fits of temperature, abundances and clouds, which can be degenerate (clouds mute features much like lower abundances do). Claims of dimethyl sulfide on K2-18b (2023, 2025) show the stakes: most researchers judge the evidence weak, and the debate is about statistics and model choices as much as data.",
        "<b>Cryo-electron microscopy</b> (Nobel 2017: Dubochet, Frank, Henderson) images flash-frozen biomolecules with electrons. Direct electron detectors and better software drove the \"resolution revolution\"; in 2020 two groups reached about 1.2 Å for apoferritin, resolving individual atoms. Time-resolved and in-cell cryo-electron tomography now aim at molecular machines in their native setting.",
        "<b>Ultrafast spectroscopy</b> follows chemistry as it happens. Zewail's femtosecond pump–probe work (Nobel 1999) caught bonds breaking; attosecond pulses (Physics Nobel 2023: Agostini, Krausz, L'Huillier) can follow electrons themselves. X-ray free-electron lasers such as LCLS-II (first light 2023) add element-specific probes of excited states. <b>Single-molecule spectroscopy</b> removes ensemble averaging: Moerner's optical detection of single molecules led to super-resolution microscopy (Nobel 2014 with Betzig and Hell), and tip-enhanced Raman spectroscopy can map vibrations within a single molecule at sub-nanometre resolution.",
        "<b>AI for spectra.</b> Machine learning now predicts NMR shifts and IR spectra from structures, and works in reverse. In metabolomics, SIRIUS with CSI:FingerID (Böcker and colleagues) scores candidate structures from tandem mass spectra, and transformer models trained on millions of simulated spectra propose structures from IR or NMR data. The open problems are honest ones: training sets are dominated by simulated or narrow chemical space, real spectra carry solvent and instrument artefacts, and models can be confidently wrong on unfamiliar molecules, so calibrated uncertainty and experimental validation remain essential.",
      ],
      key: [["Transmission spectroscopy", "measuring a planet's apparent size versus wavelength as it crosses its star"], ["Retrieval", "Bayesian inference of composition, temperature and clouds from a spectrum"], ["Photochemistry", "reactions driven by light, as in WASP-39b's SO₂"], ["Pump–probe", "one pulse starts a reaction, a delayed pulse reads it out"], ["Cryo-EM", "electron imaging of frozen molecules, now near atomic resolution"]],
      try: "Turn molecules on and off and move the cloud slider until your model curve fits the JWST-style data points; watch χ² tell you how good the fit is.",
      quiz: [
        { q: "Why was the SO₂ feature on WASP-39b scientifically important?", a: ["It proved the planet has oceans", "It was evidence of photochemistry, not predicted by equilibrium chemistry", "It showed the planet has life", "It measured the planet's mass"], c: 1, why: "SO₂ forms when starlight drives reactions of H₂S and H₂O high in the atmosphere." },
        { q: "Why can high clouds make retrievals degenerate?", a: ["Clouds add new molecules", "Clouds make the star brighter", "Clouds flatten features in a way that can mimic lower abundances", "Clouds block JWST's mirrors"], c: 2, why: "A grey cloud deck hides the lower atmosphere, shrinking feature heights much as less absorber would." },
        { q: "What does single-molecule spectroscopy avoid?", a: ["Ensemble averaging, which hides molecule-to-molecule differences", "The need for light", "Quantum effects", "Any use of lasers"], c: 0, why: "Watching one molecule at a time reveals rare states and fluctuations that averages wash out." },
      ],
    },
  },
  sources: [
    ["NIST Atomic Spectra Database", "https://www.nist.gov/pml/atomic-spectra-database"],
    ["OpenStax Chemistry 2e: The Bohr Model", "https://openstax.org/books/chemistry-2e/pages/6-2-the-bohr-model"],
    ["JWST ERS Team, Identification of carbon dioxide in an exoplanet atmosphere, Nature (2023)", "https://www.nature.com/articles/s41586-022-05269-w"],
    ["Tsai et al., Photochemically produced SO₂ in the atmosphere of WASP-39b, Nature (2023)", "https://www.nature.com/articles/s41586-023-05902-2"],
    ["Nobel Prize in Chemistry 2017: cryo-electron microscopy", "https://www.nobelprize.org/prizes/chemistry/2017/summary/"],
    ["Nobel Prize in Chemistry 2014: super-resolved fluorescence microscopy", "https://www.nobelprize.org/prizes/chemistry/2014/summary/"],
  ],
  model(host, level) {
    if (level === "scholar") return irModel(host);
    if (level === "frontier") return exoModel(host);
    return scopeModel(host, level);
  },
};

// ── Explorer / Builder: discharge tube or flame → prism → screen.
function scopeModel(host, level) {
  return stage3d(host, ({ THREE, scene, camera, controls, ui }) => {
    controls.autoRotate = false; controls.target.set(0.3, -0.2, -1.2); camera.position.set(0.6, 3.2, 9.5);
    const UP = new THREE.Vector3(0, 1, 0), cyl = new THREE.CylinderGeometry(1, 1, 1, 12);
    const rod = (a, b, r, mat) => { const d = b.clone().sub(a), L = d.length(), m = new THREE.Mesh(cyl, mat); m.scale.set(r, L, r); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(UP, d.normalize()); return m; };
    const SRC = new THREE.Vector3(-5.4, 0, 0), PR = new THREE.Vector3(-2.6, 0, 0), SZ = -3.2;
    const xOf = w => -1.6 + (w - L0) / (L1 - L0) * 7.4;

    // bench
    const bench = new THREE.Mesh(new THREE.BoxGeometry(13, 0.15, 6), new THREE.MeshStandardMaterial({ color: "#123a44", roughness: 0.9 }));
    bench.position.set(0, -1.35, -1); scene.add(bench);
    // source: tube + flame
    const glowMat = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.9 });
    const tube = new THREE.Group();
    const glass = new THREE.Mesh(new THREE.CapsuleGeometry(0.35, 1.8, 8, 20), new THREE.MeshStandardMaterial({ color: "#ffffff", transparent: true, opacity: 0.18, roughness: 0.1 }));
    const core = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 1.7, 8, 16), glowMat);
    const capM = new THREE.MeshStandardMaterial({ color: "#8a8f96", metalness: 0.7, roughness: 0.3 });
    [-1.35, 1.35].forEach(y => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.3, 20), capM); c.position.y = y; tube.add(c); });
    tube.add(glass, core); tube.position.copy(SRC); scene.add(tube);
    const flame = new THREE.Group();
    const burner = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 1.0, 20), capM); burner.position.y = -0.85;
    const fOut = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.9, 24, 1, true), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    const fIn = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.9, 20, 1, true), new THREE.MeshBasicMaterial({ color: "#7fb6ff", transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false }));
    fOut.position.y = 0.6; fIn.position.y = 0.1; flame.add(burner, fOut, fIn); flame.position.copy(SRC); scene.add(flame);
    const lamp = new THREE.PointLight("#ffffff", 6, 9); lamp.position.copy(SRC); scene.add(lamp);
    // gas cell for absorption
    const cell = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.8, 0.8), new THREE.MeshStandardMaterial({ color: "#ffffff", transparent: true, opacity: 0.22 }));
    cell.position.set(-4.0, 0, 0); scene.add(cell);
    // prism
    const prism = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.6, 3), new THREE.MeshPhysicalMaterial({ color: "#cfefff", transparent: true, opacity: 0.35, roughness: 0.05, metalness: 0, clearcoat: 1 }));
    prism.position.copy(PR); prism.rotation.y = Math.PI / 6; scene.add(prism);
    // screen
    const scv = document.createElement("canvas"); scv.width = 1024; scv.height = 200; const sg = scv.getContext("2d");
    const stex = new THREE.CanvasTexture(scv); stex.colorSpace = THREE.SRGBColorSpace;
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 1.64), new THREE.MeshBasicMaterial({ map: stex }));
    screen.position.set(xOf(580), 0.2, SZ); scene.add(screen);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(8.6, 1.84, 0.08), new THREE.MeshStandardMaterial({ color: "#071a20" })); frame.position.set(xOf(580), 0.2, SZ - 0.06); scene.add(frame);
    const inBeamMat = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false });
    scene.add(rod(SRC.clone().add(new THREE.Vector3(0.45, 0, 0)), PR, 0.05, inBeamMat));
    const fan = new THREE.Group(); scene.add(fan);
    if (level === "explorer") {
      [["Glowing stuff", SRC.clone().add(new THREE.Vector3(0, 1.9, 0))], ["Prism", PR.clone().add(new THREE.Vector3(0, 1.2, 0))], ["Screen", new THREE.Vector3(xOf(580), 1.45, SZ)]].forEach(([s, p]) => { const l = label3d(THREE, s, { size: 0.36 }); l.position.copy(p); scene.add(l); });
    }

    let key = "H", absorb = false, prismOn = true;
    const readout = ui.readout();
    let ov = null, ovg = null;
    if (level === "builder") { ov = overlay(host, "left:12px;top:12px;"); ovg = ovCanvas(ov, "230px", 150).getContext("2d"); ov.querySelector("canvas").width = 460; ov.querySelector("canvas").height = 300; }

    function drawScreen() {
      const e = EL[key], W = 1024, H = 200, X = w => (w - L0) / (L1 - L0) * W;
      sg.fillStyle = "#020608"; sg.fillRect(0, 0, W, H);
      const top = 14, bot = level === "builder" ? 150 : 186;
      if (!prismOn) {
        const gr = sg.createRadialGradient(W / 2, (top + bot) / 2, 4, W / 2, (top + bot) / 2, 160);
        gr.addColorStop(0, "#ffffff"); gr.addColorStop(0.25, e.glow); gr.addColorStop(1, "rgba(0,0,0,0)");
        sg.fillStyle = gr; sg.fillRect(0, top, W, bot - top);
      } else if (absorb) {
        for (let x = 0; x < W; x++) { sg.fillStyle = css(L0 + (L1 - L0) * x / W); sg.fillRect(x, top, 1, bot - top); }
        e.lines.forEach(([w, i]) => { sg.fillStyle = `rgba(0,0,0,${0.55 + 0.45 * i})`; sg.fillRect(X(w) - 2.5, top, 5, bot - top); });
      } else {
        sg.globalCompositeOperation = "lighter";
        e.lines.forEach(([w, i]) => {
          const x = X(w), g = sg.createLinearGradient(x - 14, 0, x + 14, 0);
          g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(0.5, css(w, 0.35 * i)); g.addColorStop(1, "rgba(0,0,0,0)");
          sg.fillStyle = g; sg.fillRect(x - 14, top, 28, bot - top);
          sg.fillStyle = css(w, 0.4 + 0.6 * i); sg.fillRect(x - 2.5, top, 5, bot - top);
        });
        sg.globalCompositeOperation = "source-over";
      }
      if (level === "builder") {
        sg.fillStyle = "#9fb3b8"; sg.font = "600 20px system-ui"; sg.textAlign = "center";
        for (let w = 400; w <= 750; w += 50) { sg.fillRect(X(w) - 1, bot, 2, 10); sg.fillText(w + " nm", X(w), bot + 34); }
        if (prismOn) { sg.font = "600 18px system-ui"; let lastX = -99; e.lines.filter(l => l[1] >= 0.5).sort((a, b) => a[0] - b[0]).forEach(([w]) => { const x = X(w); if (x - lastX > 48) { sg.fillStyle = "#ffffff"; sg.fillText(w.toFixed(1), x, top + 22); lastX = x; } }); }
      }
      stex.needsUpdate = true;
    }
    function buildFan() {
      fan.clear(); const e = EL[key];
      if (!prismOn) { fan.add(rod(PR.clone(), new THREE.Vector3(xOf(580), 0, SZ), 0.07, new THREE.MeshBasicMaterial({ color: e.glow, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }))); return; }
      if (absorb) {
        const N = 80, pos = [], col = [];
        for (let i = 0; i < N; i++) {
          const w0 = L0 + (L1 - L0) * i / N, w1 = L0 + (L1 - L0) * (i + 1) / N, c0 = wl2rgb(w0), c1 = wl2rgb(w1);
          pos.push(PR.x, PR.y, PR.z, xOf(w0), 0, SZ, xOf(w1), 0, SZ); col.push(1, 1, 1, ...c0, ...c1);
        }
        const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
        fan.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.45, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })));
        return;
      }
      e.lines.forEach(([w, i]) => {
        const [r, g, b] = wl2rgb(w);
        fan.add(rod(PR.clone(), new THREE.Vector3(xOf(w), 0, SZ), 0.02 + 0.025 * i, new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), transparent: true, opacity: 0.35 + 0.6 * i, blending: THREE.AdditiveBlending, depthWrite: false })));
      });
    }
    function drawLevels() {
      if (!ovg) return; const e = EL[key], g = ovg; g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, 230, 150);
      g.font = "600 12px system-ui"; g.fillStyle = C.gold; g.fillText(key === "H" ? "Hydrogen energy levels" : "Brightest lines: E = hc/λ", 4, 13);
      if (key === "H") {
        const lv = [2, 3, 4, 5, 6], y = n => 140 - (13.6 / 4 - 13.6 / (n * n)) / (13.6 / 4) * 110;
        lv.forEach(n => { g.strokeStyle = "rgba(243,236,224,.5)"; g.lineWidth = 1; g.beginPath(); g.moveTo(60, y(n)); g.lineTo(225, y(n)); g.stroke(); g.fillStyle = C.ink; g.font = "10px system-ui"; g.fillText(`n=${n}  ${(-13.6 / (n * n)).toFixed(2)} eV`, 0, y(n) + 3); });
        [[3, 656.3], [4, 486.1], [5, 434.0], [6, 410.2]].forEach(([n, w], i) => {
          const x = 92 + i * 34; g.strokeStyle = css(w); g.lineWidth = 3; g.beginPath(); g.moveTo(x, y(n)); g.lineTo(x, y(2) - 6); g.stroke();
          g.fillStyle = css(w); g.beginPath(); g.moveTo(x - 5, y(2) - 7); g.lineTo(x + 5, y(2) - 7); g.lineTo(x, y(2)); g.fill();
          g.font = "9px system-ui"; g.fillText(Math.round(w), x - 9, y(2) + 11);
        });
      } else {
        e.lines.slice().sort((a, b) => b[1] - a[1]).slice(0, 5).forEach(([w], i) => {
          const yy = 34 + i * 22; g.fillStyle = css(w); g.fillRect(4, yy - 9, 18, 12);
          g.fillStyle = C.ink; g.font = "12px system-ui"; g.fillText(`${w.toFixed(1)} nm  →  ${(1239.84 / w).toFixed(2)} eV${w > 700 ? "  (near IR)" : ""}`, 30, yy + 1);
        });
      }
    }
    function update() {
      const e = EL[key], col = new THREE.Color(absorb ? "#ffffff" : e.glow);
      tube.visible = absorb || e.kind === "tube"; flame.visible = !absorb && e.kind === "flame"; cell.visible = absorb;
      glowMat.color.copy(col); fOut.material.color.set(e.glow); lamp.color.copy(col); inBeamMat.color.copy(col);
      cell.material.color.set(e.glow);
      drawScreen(); buildFan(); drawLevels();
      if (level === "explorer") readout.innerHTML = `<i style="background:${e.glow}"></i><b>${e.name}</b>. ${prismOn ? "Through the prism its light splits into a few sharp lines: its barcode." : "Without the prism you only see one mixed colour."} ${e.kid}`;
      else {
        const strong = e.lines.filter(l => l[1] >= 0.5).map(l => l[0].toFixed(1)).join(", ");
        readout.innerHTML = `<i style="background:${e.glow}"></i><b>${e.name}</b> ${absorb ? "absorption: white light through cool " + e.name.toLowerCase() + " vapour loses photons at" : "emission: bright lines at"} ${strong} nm. ${key === "H" ? "Every visible hydrogen line is a fall to n = 2 (Balmer series)." : e.kind === "flame" ? "Seen in a flame test." : "Seen in a gas discharge tube."} ${key === "Cu" ? "Real copper flames also glow from CuCl and CuOH molecules, which add green-blue bands." : ""}`;
      }
    }
    ui.toggle(KEYS, i => { key = KEYS[i]; update(); });
    if (level === "explorer") ui.toggle(["Prism on", "Prism off"], i => { prismOn = i === 0; update(); });
    else ui.toggle(["Emission", "Absorption"], i => { absorb = i === 1; update(); });

    return t => {
      const fl = 1 + 0.08 * Math.sin(t * 17) + 0.05 * Math.sin(t * 29);
      fOut.scale.set(1 / fl, fl, 1 / fl); core.material.opacity = 0.8 + 0.15 * Math.sin(t * 40);
      lamp.intensity = 5 + Math.sin(t * 23);
    };
  }, { cam: [0.6, 3.2, 9.5] });
}

// ── Scholar: IR normal modes + spectrum + Beer–Lambert.
function irModel(host) {
  return stage3d(host, ({ THREE, scene, camera, controls, ui }) => {
    controls.autoRotateSpeed = 0.5; controls.target.set(-1.2, 0, 0); camera.position.set(-1.2, 1.2, 8.5);
    const UP = new THREE.Vector3(0, 1, 0), cyl = new THREE.CylinderGeometry(1, 1, 1, 14), sph = new THREE.SphereGeometry(1, 28, 18);
    const grp = new THREE.Group(); grp.position.x = -1.2; scene.add(grp);
    const bondMat = new THREE.MeshStandardMaterial({ color: "#cfc8bd", roughness: 0.5 });
    const arrow = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1.7, 0), 1, new THREE.Color(C.gold), 0.3, 0.2); grp.add(arrow);
    const ghostMat = new THREE.MeshBasicMaterial({ color: C.sky, transparent: true, opacity: 0.18, depthWrite: false });
    let mk = "CO2", mi = 1, amount = 1, atoms = [], bonds = [], ghosts = [], eq = [];
    const readout = ui.readout();
    const ov = overlay(host, "right:12px;top:12px;"); const cv = ovCanvas(ov, "300px", 150); cv.width = 600; cv.height = 300; const g = cv.getContext("2d");

    function build() {
      [...atoms, ...bonds, ...ghosts].forEach(m => grp.remove(m)); const M = MOL[mk];
      eq = M.atoms.map(a => new THREE.Vector3(a[1], a[2], a[3]));
      atoms = M.atoms.map(([el], i) => { const m = new THREE.Mesh(sph, new THREE.MeshStandardMaterial({ color: ELEM[el].c, roughness: 0.35 })); m.scale.setScalar(ELEM[el].r * 0.95); m.position.copy(eq[i]); grp.add(m); return m; });
      ghosts = M.atoms.map(([el], i) => { const m = new THREE.Mesh(sph, ghostMat); m.scale.setScalar(ELEM[el].r * 0.95); m.position.copy(eq[i]); grp.add(m); return m; });
      bonds = M.bonds.map(() => { const m = new THREE.Mesh(cyl, bondMat); grp.add(m); return m; });
    }
    function placeBond(m, a, b) { const d = b.clone().sub(a), L = d.length(); m.scale.set(0.11, L, 0.11); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(UP, d.normalize()); }
    const absAt = (M, x) => M.modes.reduce((s, md) => s + amount * md.ir * 0.9 / (1 + ((x - md.wn) / 22) ** 2), 0);
    function drawIR() {
      const M = MOL[mk], md = M.modes[mi], W = 280, H = 108, x0 = 12, y0 = 22, X = wn => x0 + (4000 - wn) / 3600 * W;
      g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, 300, 150);
      g.font = "600 12px system-ui"; g.fillStyle = C.gold; g.fillText(`IR spectrum of ${mk === "CO2" ? "CO₂" : "H₂O"} (gas, simplified)`, x0, 13);
      g.strokeStyle = "rgba(243,236,224,.25)"; g.strokeRect(x0, y0, W, H);
      g.fillStyle = "rgba(255,207,90,.14)"; g.fillRect(X(md.wn) - 6, y0, 12, H);
      g.strokeStyle = C.sky; g.lineWidth = 1.6; g.beginPath();
      for (let i = 0; i <= 600; i++) { const wn = 4000 - 3600 * i / 600, T = Math.pow(10, -absAt(M, wn)); const y = y0 + (1 - T) * H; i ? g.lineTo(X(wn), y) : g.moveTo(X(wn), y); }
      g.stroke();
      M.modes.forEach((m, i) => {
        if (!m.ir) { g.setLineDash([3, 3]); g.strokeStyle = C.lilac; g.beginPath(); g.moveTo(X(m.wn), y0); g.lineTo(X(m.wn), y0 + H); g.stroke(); g.setLineDash([]); }
        g.fillStyle = i === mi ? C.gold : "rgba(243,236,224,.7)"; g.font = "10px system-ui"; g.textAlign = "center";
        g.fillText(m.wn + (m.ir ? "" : " (Raman)"), X(m.wn), y0 + H - 4 - (i === 2 && mk === "H2O" ? 0 : 0)); g.textAlign = "left";
      });
      g.fillStyle = "rgba(243,236,224,.6)"; g.font = "10px system-ui";
      [4000, 3000, 2000, 1000].forEach(wn => g.fillText(wn, X(wn) - 10, y0 + H + 12)); g.fillText("cm⁻¹", x0 + W - 22, y0 + H + 12);
      g.save(); g.translate(8, y0 + H / 2); g.rotate(-Math.PI / 2); g.textAlign = "center"; g.fillText("T", 0, 0); g.restore();
      const Ap = amount * md.ir * 0.9, T = Math.pow(10, -Ap), lam = 1e4 / md.wn, nu = md.wn * 2.998e10;
      readout.innerHTML = `<b>${md.name}</b> at ν̃ = ${md.wn} cm⁻¹ (λ = ${lam.toFixed(2)} µm, ν = ${(nu / 1e13).toFixed(2)} × 10¹³ Hz): ${md.note}. ` +
        (md.ir ? `<span style="color:${C.leaf}">IR-active</span>, ∂μ/∂Q ≠ 0.` : `<span style="color:${C.coral}">IR-inactive</span> (Δμ = 0) but Raman-active.`) +
        `<br><i style="background:${C.gold}"></i>Beer–Lambert: peak A = εcl = ${Ap.toFixed(2)}, so T = 10⁻ᴬ = ${(T * 100).toFixed(0)}%. Doubling c doubles A, not the dip.`;
    }
    ui.toggle(["CO₂", "H₂O"], i => { mk = i ? "H2O" : "CO2"; build(); drawIR(); });
    const modeT = ui.toggle(["Mode 1", "Mode 2", "Mode 3"], i => { mi = i; drawIR(); }, 1);
    ui.slider("Amount of gas (c)", 0.1, 2.5, 0.05, 1, v => { amount = v; drawIR(); return "×" + v.toFixed(2); });

    const tmp = new THREE.Vector3(), dip = new THREE.Vector3(), dip0 = new THREE.Vector3();
    return t => {
      const M = MOL[mk], md = M.modes[mi], s = Math.sin(t * 2 * Math.PI * md.wn / 1400) * 0.22;
      dip.set(0, 0, 0); dip0.set(0, 0, 0);
      atoms.forEach((a, i) => { const d = md.d[i]; a.position.set(eq[i].x + d[0] * s, eq[i].y + d[1] * s, eq[i].z + d[2] * s); dip.addScaledVector(a.position, M.q[i]); dip0.addScaledVector(eq[i], M.q[i]); });
      M.bonds.forEach(([i, j], k) => placeBond(bonds[k], atoms[i].position, atoms[j].position));
      tmp.subVectors(dip, dip0).multiplyScalar(9); const L = tmp.length();
      arrow.visible = L > 0.05; if (arrow.visible) { arrow.setDirection(tmp.clone().normalize()); arrow.setLength(Math.max(L, 0.3), 0.25, 0.18); }
    };
  }, { cam: [-1.2, 1.2, 8.5] });
}

// ── Frontier: exoplanet transit + retrieval toy.
function exoModel(host) {
  return stage3d(host, ({ THREE, scene, camera, controls, ui }) => {
    controls.autoRotate = false; camera.position.set(0, 1.6, 8); controls.target.set(0, 1.2, 0);
    const star = new THREE.Mesh(new THREE.SphereGeometry(12, 48, 32), new THREE.MeshBasicMaterial({ color: "#ffd98a" })); star.position.set(0, 1, -40); scene.add(star);
    const halo = new THREE.Mesh(new THREE.SphereGeometry(13.5, 48, 32), new THREE.MeshBasicMaterial({ color: "#ff9a3c", transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false })); halo.position.copy(star.position); scene.add(halo);
    const planet = new THREE.Mesh(new THREE.SphereGeometry(1.1, 40, 28), new THREE.MeshStandardMaterial({ color: "#2a3640", roughness: 0.9 })); scene.add(planet);
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.1, 1.42, 64), new THREE.MeshBasicMaterial({ color: C.sky, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); scene.add(ring);
    const on = { "H₂O": 1, "CO₂": 0, "SO₂": 0, "CO": 0, "Na": 1, "K": 0 }; let cloud = 0;
    const readout = ui.readout();
    const ov = overlay(host, "left:12px;right:12px;bottom:12px;"); const cv = ovCanvas(ov, "100%", 175); const g = cv.getContext("2d");
    function draw() {
      const Wc = cv.clientWidth || 640; cv.width = Wc * 2; cv.height = 350; g.setTransform(2, 0, 0, 2, 0, 0);
      const x0 = 40, y0 = 18, W = Wc - 52, H = 128, ymin = 2.04, ymax = 2.36;
      const X = l => x0 + Math.log(l / 0.5) / Math.log(11) * W, Y = d => y0 + (1 - (d - ymin) / (ymax - ymin)) * H;
      g.font = "600 12px system-ui"; g.fillStyle = C.gold; g.fillText("Transit depth vs wavelength (illustrative, WASP-39b-like)", x0, 12);
      g.strokeStyle = "rgba(243,236,224,.25)"; g.strokeRect(x0, y0, W, H);
      g.fillStyle = "rgba(243,236,224,.6)"; g.font = "10px system-ui";
      [0.5, 1, 2, 3, 4, 5].forEach(l => g.fillText(l + " µm", X(l) - 10, y0 + H + 12));
      [2.1, 2.2, 2.3].forEach(d => g.fillText(d.toFixed(1) + "%", 4, Y(d) + 3));
      for (const k in FEAT) if (on[k]) FEAT[k].f.forEach(([c, a]) => { if (a < 0.03) return; g.fillStyle = FEAT[k].c; g.fillText(k, X(c) - 8, Y(depthAt(c, on, cloud)) - 6); });
      let chi = 0;
      DATA.forEach(([x, d]) => {
        const m = depthAt(x, on, cloud); chi += ((d - m) / SIG) ** 2;
        g.strokeStyle = "rgba(243,236,224,.35)"; g.beginPath(); g.moveTo(X(x), Y(d - SIG)); g.lineTo(X(x), Y(d + SIG)); g.stroke();
        g.fillStyle = C.ink; g.beginPath(); g.arc(X(x), Y(d), 1.8, 0, 6.3); g.fill();
      });
      g.strokeStyle = C.coral; g.lineWidth = 1.8; g.beginPath();
      for (let i = 0; i <= 400; i++) { const x = 0.5 * Math.pow(11, i / 400), yy = Y(depthAt(x, on, cloud)); i ? g.lineTo(X(x), yy) : g.moveTo(X(x), yy); }
      g.stroke(); g.lineWidth = 1;
      const red = chi / (DATA.length - Object.values(on).filter(Boolean).length - 1);
      const missing = Object.keys(FEAT).filter(k => !on[k]);
      readout.innerHTML = `<i style="background:${C.coral}"></i>Model fit: reduced χ² = <b>${red.toFixed(1)}</b> ${red < 1.6 ? "<span style='color:" + C.leaf + "'>(good: consistent with the noise)</span>" : "(poor: the model misses real features)"}. ` +
        (missing.length ? `Not in model: ${missing.join(", ")}. ` : "All six absorbers included. ") + `Clouds mute every feature equally, so they trade off against abundances: that is a retrieval degeneracy.`;
      const cols = Object.keys(FEAT).filter(k => on[k]).map(k => new THREE.Color(FEAT[k].c));
      const mix = new THREE.Color(0, 0, 0); cols.forEach(c => mix.add(c.multiplyScalar(1 / Math.max(1, cols.length)))); ring.material.color.copy(cols.length ? mix : new THREE.Color("#555"));
      ring.material.opacity = 0.25 + 0.4 * (1 - cloud);
    }
    Object.keys(FEAT).forEach(k => {
      const b = ui.button("", () => { on[k] = on[k] ? 0 : 1; paint(); draw(); });
      const paint = () => { b.textContent = (on[k] ? "✓ " : "+ ") + k; b.style.opacity = on[k] ? 1 : 0.55; b.style.borderColor = on[k] ? FEAT[k].c : ""; };
      paint();
    });
    ui.slider("Cloud deck", 0, 1, 0.05, 0, v => { cloud = v; draw(); return Math.round(v * 100) + "%"; });
    requestAnimationFrame(draw);
    return (t) => {
      const x = Math.sin(t * 0.25) * 3.2; planet.position.set(x, 1.2, 0); ring.position.copy(planet.position); ring.lookAt(camera.position);
    };
  }, { cam: [0, 1.6, 8] });
}
