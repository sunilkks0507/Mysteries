// Exoplanets & the search for life: catch a planet by the shadow it casts, the wobble it causes,
// check whether it could hold liquid water, then read its air like a JWST astronomer.
import { stage2d, C, clamp, text, reduced } from "../kit.js";

const RE_RS = 1 / 109.1;          // Earth radius in solar radii
const AU_RS = 215.03;             // 1 AU in solar radii
const MJ_ME = 317.8;              // Jupiter mass in Earth masses

// area of overlap between a unit circle and a circle of radius k at centre distance d
function overlap(d, k) {
  if (d >= 1 + k) return 0;
  if (d <= 1 - k) return Math.PI * k * k;
  if (d <= k - 1) return Math.PI;
  const a = Math.acos(clamp((d * d + k * k - 1) / (2 * d * k), -1, 1));
  const b = Math.acos(clamp((d * d + 1 - k * k) / (2 * d), -1, 1));
  return k * k * a + b - 0.5 * Math.sqrt(Math.max(0, (-d + k + 1) * (d + k - 1) * (d - k + 1) * (d + k + 1)));
}
const LD = 0.6; // linear limb darkening
const limb = r => 1 - LD * (1 - Math.sqrt(Math.max(0, 1 - r * r)));
const fluxBlocked = (d, k) => overlap(d, k) * limb(Math.min(d, 1)) / (Math.PI * (1 - LD / 3));

// star temperature → luminosity, mass, colour (rough main-sequence table)
const STAR = [[2600, 0.0006, 0.09], [3000, 0.004, 0.15], [3500, 0.03, 0.4], [4500, 0.2, 0.7], [5200, 0.5, 0.85], [5778, 1, 1], [6500, 3, 1.3], [7500, 8, 1.7]];
function starOf(T) {
  for (let i = 0; i < STAR.length - 1; i++) if (T <= STAR[i + 1][0]) {
    const f = (T - STAR[i][0]) / (STAR[i + 1][0] - STAR[i][0]);
    return { L: Math.exp(Math.log(STAR[i][1]) + f * (Math.log(STAR[i + 1][1]) - Math.log(STAR[i][1]))), M: STAR[i][2] + f * (STAR[i + 1][2] - STAR[i][2]) };
  }
  return { L: 8, M: 1.7 };
}
function starCol(T, a = 1) {
  const s = [[2600, [255, 110, 60]], [3500, [255, 165, 100]], [4500, [255, 205, 150]], [5778, [255, 244, 226]], [7500, [205, 220, 255]]];
  let c = s[s.length - 1][1];
  for (let i = 0; i < s.length - 1; i++) if (T <= s[i + 1][0]) { const f = clamp((T - s[i][0]) / (s[i + 1][0] - s[i][0]), 0, 1); c = s[i][1].map((v, j) => v + (s[i + 1][1][j] - v) * f); break; }
  return `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
}
const typeOf = T => (T < 3900 ? "red dwarf (M)" : T < 5300 ? "orange dwarf (K)" : T < 6000 ? "yellow dwarf (G), like the Sun" : "white-yellow (F)");

// molecular bands for the transmission spectrum: [centre µm, width µm, strength]
const MOL = {
  "H₂O": { col: C.sky, bands: [[1.15, 0.05, 0.35], [1.4, 0.08, 0.65], [1.9, 0.1, 0.7], [2.7, 0.15, 1]] },
  "CH₄": { col: C.leaf, bands: [[1.7, 0.06, 0.35], [2.3, 0.1, 0.65], [3.3, 0.14, 1]] },
  "CO₂": { col: C.coral, bands: [[2.0, 0.04, 0.25], [2.7, 0.06, 0.4], [4.3, 0.12, 1]] },
  "CO": { col: C.gold, bands: [[2.35, 0.04, 0.2], [4.65, 0.12, 0.7]] },
  "SO₂": { col: C.lilac, bands: [[4.05, 0.08, 0.6]] },
  "DMS": { col: C.pink, bands: [[3.42, 0.08, 0.45], [2.45, 0.05, 0.15]] },
};

export default {
  id: "exoplanets",
  title: "Exoplanets & the search for life",
  hook: "Every star you see at night probably has planets, and right now telescopes are sniffing their air for signs that something is alive.",
  levels: {
    explorer: {
      story: [
        "An exoplanet is a planet that goes around a star other than our Sun. For thousands of years people wondered if other stars had planets. The first ones around a Sun-like star were found in 1995. Today astronomers have confirmed more than 6,000 of them, and that number keeps growing every week.",
        "Planets are tiny and dark next to their bright stars, so we almost never see them directly. Instead we look for clues. When a planet passes in front of its star, the star gets a tiny bit dimmer, like a moth flying past a street lamp. This is called a transit. A planet also tugs its star, making it wobble back and forth a little.",
        "Some planets are giant balls of gas hotter than an oven. Some are rocky like Earth. Some might be covered in a deep ocean. Scientists are most excited about rocky planets in the habitable zone. That is the distance from a star where it is not too hot and not too cold, so water could stay liquid.",
        "Liquid water does not mean there is life. So scientists use powerful telescopes like the James Webb Space Telescope to study the gases around these planets. Some gases, like oxygen and methane together, could be clues that living things are breathing out gas. Nobody has found proof of alien life yet.",
      ],
      analogy: "Spotting an exoplanet by its transit is like noticing a fruit fly crossing a car headlight from 100 kilometres away, just by measuring how much dimmer the light gets.",
      facts: [
        "More than 6,000 exoplanets have been confirmed, and most stars in our galaxy probably have at least one planet.",
        "If Earth passed in front of the Sun, an alien would see the Sun dim by less than one part in 10,000.",
        "The TRAPPIST-1 star has seven Earth-sized planets, more than any other system we know.",
        "Some exoplanets go around their star in less than a day. Their 'year' is shorter than your school day.",
      ],
      quiz: [
        { q: "What is an exoplanet?", a: ["A planet around a star other than the Sun", "A planet that has no moons", "A dwarf planet in our solar system"], c: 0, why: "Exo means outside: these planets are outside our solar system." },
        { q: "What happens to a star's light when a planet passes in front of it?", a: ["It gets brighter", "It dims a tiny bit", "It changes into a rainbow"], c: 1, why: "The planet blocks a small part of the star's light. That dip is called a transit." },
        { q: "What makes the habitable zone special?", a: ["Planets there are made of gold", "It is where the star is brightest", "Water could stay liquid there"], c: 2, why: "Not too hot and not too cold, so water does not all boil or all freeze." },
      ],
    },
    builder: {
      story: [
        "Most exoplanets are found with two methods. The transit method watches thousands of stars for repeating dips in brightness. NASA's Kepler telescope (2009 to 2018) found thousands this way, and TESS, launched in 2018, now scans almost the whole sky. The depth of the dip tells you the planet's size compared with its star.",
        "The radial velocity method uses colour. As a planet pulls its star toward us, the starlight is squashed to slightly bluer wavelengths. As the star moves away, the light stretches redder. This Doppler shift tells you how hard the planet is tugging, which gives its mass. Jupiter makes the Sun wobble at about 12.5 metres per second, but Earth only at about 9 centimetres per second.",
        "Put the two methods together and you get a planet's size and mass, so you can work out its density. A density like rock means a rocky world. A low density means lots of gas or water. This is how we learned that the most common planets in the galaxy are between Earth and Neptune in size, a type our own solar system does not have.",
        "The habitable zone depends on the star. A hot, bright star has a wide zone far away. A small red dwarf is so dim that its habitable zone is closer than Mercury is to our Sun. Red dwarfs are the most common stars, which makes them good places to look, but they also blast their planets with flares.",
      ],
      analogy: "A star and a planet are like a hammer thrower and the hammer: the heavy thrower still leans and circles a little, and that small lean is the wobble we measure.",
      facts: [
        "Transit depth = (planet radius ÷ star radius)². A Jupiter around the Sun gives a dip of about 1%.",
        "Only a small fraction of planets are lined up so that they transit as seen from Earth. For an Earth twin it is about 1 in 200.",
        "Super-Earths and mini-Neptunes, 1 to 4 times Earth's size, are the most common planets found so far.",
        "Proxima Centauri, the nearest star to the Sun, has a planet in its habitable zone, Proxima b, 4.2 light-years away.",
      ],
      maths: [["Transit depth δ = (Rₚ / R★)²", "Earth (1/109 of the Sun's radius) blocks about 84 parts per million of sunlight."]],
      quiz: [
        { q: "What does the depth of a transit dip tell you?", a: ["The planet's mass", "The planet's size compared with its star", "The planet's temperature"], c: 1, why: "δ = (Rₚ/R★)², so a bigger planet blocks more light." },
        { q: "Why does a star's light shift bluer and redder for the radial velocity method?", a: ["The planet's clouds change colour", "The star is getting hotter and cooler", "The Doppler effect as the star moves toward and away from us"], c: 2, why: "Motion toward us squashes light waves, motion away stretches them." },
        { q: "Why is the habitable zone of a red dwarf very close to the star?", a: ["Red dwarfs are dim, so a planet must be close to stay warm", "Red dwarfs have stronger gravity", "Red dwarfs have no planets far out"], c: 0, why: "Less light means you need to sit closer to receive Earth-like warmth." },
      ],
    },
    scholar: {
      story: [
        "A transit light curve holds more than a depth. Its total duration depends on the orbit's size and the star's density: for a circular orbit T ≈ (P/π)·(R★/a). The rounded bottom comes from limb darkening, because the star's edge is cooler and dimmer than its centre. Combining the period from repeated transits with Kepler's third law gives the orbital distance a.",
        "Radial velocity measures the semi-amplitude K of the star's motion. For a circular orbit, K ≈ 28.4 m/s · (Mₚ sin i / M_Jup) · (P / 1 yr)^(−1/3) · (M★ / M☉)^(−2/3). Because we usually do not know the tilt i, RV alone gives a minimum mass. A transiting planet has i close to 90°, which breaks the degeneracy. Modern spectrographs like ESPRESSO reach about 10 to 30 cm/s, but stellar spots and surface convection add 'jitter' of order 1 m/s.",
        "A planet's equilibrium temperature comes from balancing absorbed starlight with emitted heat: Tₑq = T★·√(R★/2a)·(1−A)^(1/4). For Earth this gives about 255 K, 33 K colder than reality because of the greenhouse effect. The habitable zone edges are set by climate models: the inner edge by a runaway greenhouse when the oceans boil, the outer edge by the maximum warming a thick CO₂ atmosphere can provide.",
        "Atmospheres are studied by transmission spectroscopy. During transit, a thin ring of atmosphere filters starlight. At wavelengths where a molecule absorbs, the atmosphere is opaque higher up, so the planet looks bigger. The feature size scales with the scale height H = kT/(μg): puffy hydrogen atmospheres give strong signals, while dense CO₂ or N₂ atmospheres on small rocky planets give tiny ones, and high clouds can flatten everything.",
      ],
      analogy: "Transmission spectroscopy is like holding a soap bubble against a lamp: the thin film is invisible straight on, but at the edge it colours the light passing through, and the colours reveal what the film is made of.",
      facts: [
        "Transit probability for a randomly oriented circular orbit is about R★/a.",
        "Hot Jupiters were the first exoplanets found around Sun-like stars, yet only about 1% of such stars have one.",
        "The 'radius valley' near 1.5 to 2 Earth radii suggests many small planets lost their hydrogen envelopes to stellar radiation or internal heat.",
        "A feature of a few scale heights on a hot Jupiter can reach 100 to 1,000 ppm; on an Earth twin around a Sun-like star it is under 1 ppm.",
      ],
      maths: [
        ["δ = (Rₚ/R★)²,   T_dur ≈ (P/π)·(R★/a)", "Depth gives relative size; duration constrains the orbit and star density."],
        ["K = (2πG/P)^(1/3) · Mₚ sin i / (M★ + Mₚ)^(2/3) / √(1−e²)", "Radial-velocity semi-amplitude; larger, closer planets around lighter stars wobble them more."],
        ["Tₑq = T★ · √(R★ / 2a) · (1 − A)^(1/4)", "Equilibrium temperature with Bond albedo A, assuming heat is spread around the whole planet."],
        ["ΔD ≈ 2·n·H·Rₚ / R★²,   H = k·T / (μ·m_H·g)", "Size of a spectral feature spanning n scale heights in the transmission spectrum."],
      ],
      quiz: [
        { q: "Why does radial velocity alone usually give only a minimum mass?", a: ["The star's mass is unknown", "We measure Mₚ·sin i and do not know the orbital tilt i", "The planet reflects light"], c: 1, why: "Only motion along our line of sight shows up in the Doppler shift." },
        { q: "Which atmosphere gives the largest transmission features, all else equal?", a: ["Hydrogen-rich (low μ)", "Pure CO₂ (high μ)", "Pure N₂"], c: 0, why: "H = kT/(μg), so a low mean molecular weight gives a puffier atmosphere." },
        { q: "Earth's equilibrium temperature is about 255 K but its average surface is about 288 K. Why?", a: ["Earth's core heats the surface", "The Sun is hotter than models assume", "The greenhouse effect"], c: 2, why: "Greenhouse gases trap outgoing infrared radiation, adding about 33 K." },
      ],
    },
    frontier: {
      story: [
        "The census crossed 6,000 confirmed planets in 2025, according to the NASA Exoplanet Archive, with thousands more TESS candidates waiting. Demographics now matter as much as discoveries: how common are Earth-sized planets in the habitable zones of Sun-like stars (η⊕)? Estimates from Kepler data range from a few percent to above 50%, because Kepler saw few true Earth analogues and the result depends on how you extrapolate and correct for false positives.",
        "JWST changed atmospheric science from 2022. Its first results on the hot Saturn WASP-39b gave a clear CO₂ detection and then SO₂, a product of photochemistry driven by starlight. For rocky worlds the key question is whether planets around M dwarfs keep atmospheres at all. Thermal emission from TRAPPIST-1 b and c (2023) points to no thick CO₂-rich atmosphere, consistent with stripping by stellar activity, while results for the habitable-zone planet TRAPPIST-1 e are still inconclusive.",
        "The sub-Neptune K2-18b became the most debated planet. In 2023 JWST showed methane and CO₂ with little water, which one team read as a 'Hycean' ocean world under hydrogen. In April 2025 the Cambridge team led by Nikku Madhusudhan reported a roughly 3σ signal of dimethyl sulfide or dimethyl disulfide, molecules that on Earth come mostly from life. Independent reanalyses found the evidence weak or model-dependent, and other studies argued K2-18b could be a gas-rich mini-Neptune or a magma-ocean world. The episode shows how hard biosignatures are: overlapping bands, stellar contamination, and abiotic chemistry all compete.",
        "The next step is direct imaging of Earth twins. NASA's planned Habitable Worlds Observatory, a large ultraviolet-optical-infrared space telescope recommended by the Astro2020 decadal survey for launch around the 2040s, aims to block starlight with a coronagraph to 1 part in 10 billion and survey about 25 nearby Sun-like stars for oxygen, ozone, water and methane. In the meantime, ESA's PLATO (planned launch 2026) and Ariel (about 2029) and the ground-based Extremely Large Telescopes will refine the targets.",
      ],
      analogy: "Hunting biosignatures today is like trying to identify a perfume from one sniff of a crowded train carriage: the scent might be there, but so are dozens of others that smell almost the same.",
      facts: [
        "JWST's NIRSpec and MIRI instruments cover roughly 0.6 to 28 µm, the range where H₂O, CH₄, CO₂, CO, NH₃ and SO₂ have strong bands.",
        "Starspots crossed or not crossed by the planet can imprint fake water features on transmission spectra (the transit light source effect).",
        "An Earth twin around a Sun-like star reflects about 10⁻¹⁰ of the star's light, which sets the coronagraph contrast target for HWO.",
        "LHS 1140 b (2024) and 55 Cancri e (2024) are among the strongest JWST hints of atmospheres on rocky or near-rocky planets.",
      ],
      maths: [
        ["η⊕ = ∫∫ f(R, P) dR dP over the habitable zone", "Occurrence rate integral; the answer depends strongly on extrapolation beyond Kepler's completeness limit."],
        ["σ_N = √N, need S/N ≈ (ΔD / σ_ppm) · √(N_transits · T_dur) ≥ 5", "Why rocky-planet atmospheres need tens of JWST transits: features are a few ppm to tens of ppm."],
        ["Bayes: P(life | data) ∝ P(data | life) · P(life)", "A biosignature claim needs both a strong signal and a well-understood false-positive rate from abiotic chemistry."],
      ],
      open: [
        "Do rocky planets around M dwarfs keep atmospheres, given the flares and winds of their young stars (the 'cosmic shoreline')?",
        "Is K2-18b a Hycean water world, a gas-rich mini-Neptune, or a magma ocean, and is there any DMS at all?",
        "What sculpts the radius valley: photoevaporation, core-powered mass loss, or formation without envelopes?",
        "Which combinations of gases (for example O₂ + CH₄ out of equilibrium) would count as convincing biosignatures, and how do we rule out geology and photochemistry?",
      ],
      quiz: [
        { q: "What did JWST thermal emission suggest about TRAPPIST-1 b?", a: ["It has a thick Venus-like CO₂ atmosphere", "It likely has no thick CO₂ atmosphere", "It is a gas giant"], c: 1, why: "Its dayside was close to a bare-rock temperature, pointing to little or no thick atmosphere." },
        { q: "Why was the 2025 DMS claim for K2-18b disputed?", a: ["The planet turned out not to exist", "JWST was not pointed at it", "The signal was weak and depended on modelling choices; other molecules can mimic it"], c: 2, why: "Reanalyses found low significance, and DMS bands overlap those of other hydrocarbons like methane." },
        { q: "What contrast must the Habitable Worlds Observatory reach to image an Earth twin around a Sun-like star?", a: ["About 1 in 10 billion", "About 1 in 1,000", "About 1 in a million"], c: 0, why: "An Earth twin reflects roughly 10⁻¹⁰ of its star's light in visible wavelengths." },
      ],
    },
  },
  sources: [
    ["NASA Exoplanet Archive (Caltech/IPAC): the official count and data", "https://exoplanetarchive.ipac.caltech.edu/"],
    ["NASA Science: Exoplanets", "https://science.nasa.gov/exoplanets/"],
    ["NASA Webb mission page", "https://science.nasa.gov/mission/webb/"],
    ["JWST ERS team (2023), Identification of carbon dioxide in an exoplanet atmosphere, Nature", "https://www.nature.com/articles/s41586-022-05269-w"],
    ["Greene et al. (2023), Thermal emission from the Earth-sized exoplanet TRAPPIST-1 b using JWST, Nature", "https://www.nature.com/articles/s41586-023-05951-7"],
    ["University of Cambridge (2025): K2-18b and the DMS/DMDS claim", "https://www.cam.ac.uk/research/news/strongest-hints-yet-of-biological-activity-outside-the-solar-system"],
    ["Nobel Prize in Physics 2019: Mayor and Queloz, the first exoplanet around a Sun-like star", "https://www.nobelprize.org/prizes/physics/2019/summary/"],
    ["MIT TESS mission", "https://tess.mit.edu/"],
  ],

  model(host, level) {
    return stage2d(host, api => {
      const { ctx, ui } = api;
      const views = level >= 3 ? ["Transit", "Wobble", "Habitable zone", "Air (spectrum)"] : level >= 1 ? ["Transit", "Wobble", "Habitable zone"] : ["Transit", "Habitable zone"];
      let view = 0, phase = 0;
      const S = { rp: 11.2, rs: 1, P: 12, mp: 318, T: 5778, a: 1, mu: 2.3, cloud: 0.1, mols: new Set(["H₂O", "CO₂"]) };
      const groups = { Transit: [], Wobble: [], "Habitable zone": [], "Air (spectrum)": [] };
      const add = (names, el) => names.forEach(n => groups[n].push(el));
      const last = () => ui.el.lastElementChild;
      const logSl = (lo, hi, v) => Math.exp(Math.log(lo) + (Math.log(hi) - Math.log(lo)) * v / 100);
      const toV = (lo, hi, x) => 100 * Math.log(x / lo) / Math.log(hi / lo);

      ui.toggle(views, i => { view = i; phase = 0; show(); api.dirty = true; }, 0);
      ui.slider("Planet size", 0, 100, 1, toV(0.5, 20, S.rp), v => { S.rp = +logSl(0.5, 20, v).toPrecision(2); return S.rp + " × Earth" + (S.rp > 9 ? " (Jupiter-ish)" : S.rp > 3 ? " (Neptune-ish)" : S.rp < 1.6 ? " (rocky)" : ""); });
      add(["Transit"], last());
      ui.slider("Star size", 0, 100, 1, toV(0.1, 2.5, S.rs), v => { S.rs = +logSl(0.1, 2.5, v).toPrecision(2); return S.rs + " × Sun"; });
      add(["Transit"], last());
      ui.slider("Orbit time", 0, 100, 1, toV(0.5, 1000, S.P), v => { S.P = +logSl(0.5, 1000, v).toPrecision(2); return S.P + " days"; });
      add(["Transit", "Wobble"], last());
      ui.slider("Planet mass", 0, 100, 1, toV(0.5, 5000, S.mp), v => { S.mp = +logSl(0.5, 5000, v).toPrecision(2); return S.mp + " × Earth" + (Math.abs(S.mp - 318) < 30 ? " (≈ Jupiter)" : ""); });
      add(["Wobble"], last());
      ui.slider("Star temperature", 2600, 7500, 50, S.T, v => { S.T = v; return v + " K, " + typeOf(v); });
      add(["Habitable zone"], last());
      ui.slider("Planet distance", 0, 100, 1, toV(0.01, 10, S.a), v => { S.a = +logSl(0.01, 10, v).toPrecision(2); return S.a + " AU"; });
      add(["Habitable zone"], last());
      let muSl, cloudSl;
      if (level >= 3) {
        muSl = ui.slider("Atmosphere", 0, 100, 1, 0, v => { S.mu = +(2.3 * Math.pow(44 / 2.3, v / 100)).toFixed(1); return `μ = ${S.mu} ${S.mu < 4 ? "(puffy hydrogen)" : S.mu > 25 ? "(dense CO₂/N₂)" : "(mixed)"}`; });
        add(["Air (spectrum)"], last());
        cloudSl = ui.slider("High clouds", 0, 100, 1, 10, v => { S.cloud = v / 100; return v < 10 ? "clear" : v > 80 ? "thick haze" : v + "%"; });
        add(["Air (spectrum)"], last());
        const molWrap = document.createElement("div"); molWrap.className = "seg"; molWrap.setAttribute("aria-label", "Molecules in the air");
        const mb = {};
        Object.keys(MOL).forEach(m => {
          const b = document.createElement("button"); b.textContent = m; mb[m] = b;
          const sync = () => { b.setAttribute("aria-pressed", S.mols.has(m)); b.style.background = S.mols.has(m) ? MOL[m].col : "transparent"; b.style.color = S.mols.has(m) ? "#13262c" : ""; };
          b.onclick = () => { S.mols.has(m) ? S.mols.delete(m) : S.mols.add(m); sync(); }; b._sync = sync; sync(); molWrap.append(b);
        });
        ui.el.append(molWrap); add(["Air (spectrum)"], molWrap);
        const preset = (mols, mu, cl) => { S.mols = new Set(mols); Object.values(mb).forEach(b => b._sync()); muSl.set(100 * Math.log(mu / 2.3) / Math.log(44 / 2.3)); cloudSl.set(cl); };
        ui.button("K2-18b-like", () => preset(["CH₄", "CO₂"], 2.3, 15)); add(["Air (spectrum)"], last());
        ui.button("Hot gas giant (WASP-39b-like)", () => preset(["H₂O", "CO₂", "CO", "SO₂"], 2.3, 30)); add(["Air (spectrum)"], last());
        ui.button("Bare rock", () => preset([], 44, 0)); add(["Air (spectrum)"], last());
      }
      const out = ui.readout();
      function show() { Object.entries(groups).forEach(([k, els]) => els.forEach(e => (e.style.display = k === views[view] ? "" : "none"))); }
      show();

      // fixed noise so data points don't jump around
      const noise = Array.from({ length: 64 }, () => { let u = 0, v = 0; while (!u) u = Math.random(); v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); });
      const stars = Array.from({ length: 70 }, () => [Math.random(), Math.random(), Math.random()]);
      const bgStars = (w, h) => { ctx.fillStyle = "rgba(243,236,224,.35)"; stars.forEach(([x, y, s]) => ctx.fillRect(x * w, y * h, s * 1.6 + 0.4, s * 1.6 + 0.4)); };
      const glowStar = (x, y, r, col) => {
        const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 2.4); g.addColorStop(0, col(0.45)); g.addColorStop(1, col(0));
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.4, 0, 7); ctx.fill();
      };
      let lastOut = "";
      const setOut = h => { if (h !== lastOut) { out.innerHTML = h; lastOut = h; } };
      const panel = (x, y, w, h) => { ctx.fillStyle = "rgba(8,26,32,.55)"; ctx.strokeStyle = C.faint; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill(); ctx.stroke(); };

      // ───────── views
      function drawTransit(t, dt, w, h) {
        const k = (S.rp * RE_RS) / S.rs, depth = k * k;
        const Ms = Math.pow(S.rs, 1.25), aAU = Math.cbrt((S.P / 365.25) ** 2 * Ms), aRs = aAU * AU_RS / S.rs;
        const dur = (S.P * 24 / Math.PI) * Math.asin(clamp((1 + k) / aRs, 0, 1));
        if (!reduced) phase += dt / 5; else phase = 0.5;
        const u = (phase % 1) * 2 - 1, span = 2.3; // planet centre goes from −2.3 to +2.3 star radii
        const topH = h * 0.5, cx = w / 2, cy = topH * 0.55;
        const base = Math.min(w * 0.2, topH * 0.36), Rpx = base * (0.45 + 0.55 * Math.sqrt(S.rs / 2.5));
        const col = a => starCol(5778 * Math.pow(S.rs, 0.12), a);
        glowStar(cx, cy, Rpx, col);
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Rpx); g.addColorStop(0, col(1)); g.addColorStop(0.8, col(0.92)); g.addColorStop(1, starCol(3600, 0.85));
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, Rpx, 0, 7); ctx.fill();
        const px = cx + u * span * Rpx, pr = Math.max(1.4, k * Rpx);
        ctx.fillStyle = "#0b1418"; ctx.beginPath(); ctx.arc(px, cy, pr, 0, 7); ctx.fill();
        if (k * Rpx < 3) { ctx.strokeStyle = C.gold; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(px, cy, 8, 0, 7); ctx.stroke(); text(ctx, "planet (true size)", px, cy - 14, { size: 11, color: C.gold, align: "center" }); }
        text(ctx, level === 0 ? "A planet crosses its star" : `Planet ${S.rp}× Earth, star ${S.rs}× Sun (to scale)`, 16, 22, { size: 13, color: C.dim });

        // light curve
        const x0 = 56, x1 = w - 20, y0 = topH + 26, y1 = h - 30;
        panel(x0 - 46, y0 - 18, x1 - x0 + 58, y1 - y0 + 40);
        const lo = 1 - Math.max(depth * 1.35, 150e-6), X = uu => x0 + (uu + 1) / 2 * (x1 - x0), Y = f => y0 + 10 + (1 - f) / (1 - lo) * (y1 - y0 - 10);
        ctx.strokeStyle = C.faint; ctx.beginPath(); ctx.moveTo(x0, Y(1)); ctx.lineTo(x1, Y(1)); ctx.stroke();
        const fl = uu => 1 - fluxBlocked(Math.abs(uu * span), k); // limb darkening makes the centre ~25% deeper than δ
        if (level >= 2) {
          ctx.fillStyle = "rgba(111,211,255,.55)";
          const sig = 40e-6;
          for (let i = 0; i < 64; i++) { const uu = -1 + 2 * (i + 0.5) / 64; const f = fl(uu) + noise[i] * sig; ctx.fillRect(X(uu) - 1.5, Y(f) - 1.5, 3, 3); }
        }
        ctx.strokeStyle = C.gold; ctx.lineWidth = 2.2; ctx.beginPath();
        for (let i = 0; i <= 240; i++) { const uu = -1 + 2 * i / 240; const f = fl(uu); i ? ctx.lineTo(X(uu), Y(f)) : ctx.moveTo(X(uu), Y(f)); }
        ctx.stroke();
        ctx.fillStyle = C.coral; ctx.beginPath(); ctx.arc(X(u), Y(fl(u)), 5, 0, 7); ctx.fill();
        text(ctx, "brightness", x0 - 40, y0 - 4, { size: 11, color: C.dim });
        text(ctx, "100%", x0 - 6, Y(1) + 4, { size: 11, color: C.dim, align: "right" });
        const pct = depth * 100;
        text(ctx, (100 - pct).toPrecision(pct < 0.1 ? 6 : 4) + "%", x0 - 6, Y(1 - depth) + 4, { size: 11, color: C.dim, align: "right" });
        text(ctx, level === 0 ? "time →" : `time → (window ≈ ${(dur * span / (1 + k)).toPrecision(2)} h)`, x1, y1 + 22, { size: 11, color: C.dim, align: "right" });
        if (level >= 2) text(ctx, "dots: simulated data with 40 ppm noise", x0, y1 + 22, { size: 11, color: C.sky });

        const ppm = depth * 1e6, prob = 100 / aRs;
        const nT = Math.max(1, Math.ceil((5 / ((ppm / 100) * Math.sqrt(Math.max(dur, 0.1)))) ** 2));
        setOut(level === 0
          ? `The star dims by <b>${pct < 0.01 ? pct.toFixed(4) : pct.toFixed(2)}%</b>. That is about 1 part in ${Math.round(1 / depth).toLocaleString("en-US")}. ${S.rp < 1.6 ? "Rocky planets make tiny dips, which is why they are hard to find." : "Big planets make deep, easy-to-spot dips."}`
          : level === 1
          ? `Depth δ = (Rₚ/R★)² = (${S.rp}/109 ÷ ${S.rs})² ≈ <b>${ppm < 1e4 ? Math.round(ppm).toLocaleString("en-US") + " ppm" : pct.toFixed(2) + "%"}</b>. Orbit ≈ ${aAU.toPrecision(2)} AU, transit lasts ≈ ${dur.toPrecision(2)} hours.`
          : `δ ≈ <b>${Math.round(ppm).toLocaleString("en-US")} ppm</b>, a ≈ ${aAU.toPrecision(2)} AU (${aRs.toPrecision(3)} R★), T_dur ≈ ${dur.toPrecision(2)} h, chance of a transiting geometry ≈ R★/a ≈ ${prob.toPrecision(2)}%.` +
            (level >= 3 ? ` With 100 ppm per hour of noise you need about <b>${nT > 9999 ? "10,000+" : nT}</b> transit${nT > 1 ? "s" : ""} for a 5σ detection.` : ""));
      }

      function drawWobble(t, dt, w, h) {
        const K = 28.43 * (S.mp / MJ_ME) * Math.pow(S.P / 365.25, -1 / 3);
        if (!reduced) phase += dt / 5; else phase = 0.15;
        const th = phase * Math.PI * 2;
        const topH = h * 0.52, cx = w / 2, cy = topH * 0.5, orb = Math.min(w * 0.3, topH * 0.38);
        const off = clamp(Math.log10(1 + K) * 9, 1.5, 34);
        // planet orbit
        ctx.strokeStyle = C.faint; ctx.setLineDash([4, 5]); ctx.beginPath(); ctx.ellipse(cx, cy, orb, orb * 0.42, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]);
        const ppx = cx + Math.cos(th) * orb, ppy = cy + Math.sin(th) * orb * 0.42;
        const sx = cx - Math.cos(th) * off, sy = cy - Math.sin(th) * off * 0.42;
        const vr = Math.cos(th); // +: star moving toward viewer at bottom? star velocity y-component ∝ -cos(th)·(-1)
        // star velocity along line of sight (viewer is at the bottom of the screen): dy/dθ of star = -cos(th)·off·0.42 → moving up (away) when cos>0
        const away = vr > 0;
        const shift = Math.abs(vr);
        const sc = away ? `rgba(255,${(200 - 90 * shift) | 0},${(170 - 110 * shift) | 0},` : `rgba(${(200 - 90 * shift) | 0},${(215 - 20 * shift) | 0},255,`;
        const col = a => sc + a + ")";
        const r = Math.min(26, orb * 0.22);
        const behind = Math.sin(th) < 0;
        const drawPlanet = () => { ctx.fillStyle = S.mp > 50 ? "#d9a066" : "#6fa8c8"; ctx.beginPath(); ctx.arc(ppx, ppy, clamp(3 + Math.log10(S.mp) * 2.5, 3, 12), 0, 7); ctx.fill(); };
        if (behind) drawPlanet();
        glowStar(sx, sy, r, col); ctx.fillStyle = col(1); ctx.beginPath(); ctx.arc(sx, sy, r, 0, 7); ctx.fill();
        if (!behind) drawPlanet();
        ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(cx, cy, 2, 0, 7); ctx.fill();
        text(ctx, "+ balance point", cx + 6, cy - 6, { size: 10, color: C.dim });
        text(ctx, "↓ to our telescope", cx, topH - 4, { size: 12, color: C.dim, align: "center" });
        text(ctx, away ? "moving away: light stretched redder" : "moving toward us: light squashed bluer", 16, 22, { size: 13, color: away ? C.coral : C.sky });
        // RV curve: positive = away (redshift)
        const x0 = 60, x1 = w - 20, y0 = topH + 24, y1 = h - 30, mid = (y0 + y1) / 2;
        panel(x0 - 50, y0 - 16, x1 - x0 + 62, y1 - y0 + 38);
        const amp = (y1 - y0) / 2 - 8, X = p => x0 + p * (x1 - x0);
        ctx.strokeStyle = C.faint; ctx.beginPath(); ctx.moveTo(x0, mid); ctx.lineTo(x1, mid); ctx.stroke();
        ctx.lineWidth = 2.2; ctx.beginPath();
        for (let i = 0; i <= 200; i++) { const p = i / 200, y = mid - Math.cos(p * Math.PI * 2) * amp; i ? ctx.lineTo(X(p), y) : ctx.moveTo(X(p), y); }
        const gr = ctx.createLinearGradient(0, mid - amp, 0, mid + amp); gr.addColorStop(0, C.coral); gr.addColorStop(1, C.sky); ctx.strokeStyle = gr; ctx.stroke();
        const p = phase % 1; ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(X(p), mid - Math.cos(p * Math.PI * 2) * amp, 5, 0, 7); ctx.fill();
        const kTxt = K >= 1 ? K.toPrecision(3) + " m/s" : (K * 100).toPrecision(2) + " cm/s";
        text(ctx, "+" + kTxt, x0 - 6, mid - amp + 4, { size: 11, color: C.coral, align: "right" });
        text(ctx, "−" + kTxt, x0 - 6, mid + amp + 4, { size: 11, color: C.sky, align: "right" });
        text(ctx, "star's speed toward / away from us over one orbit →", x1, y1 + 22, { size: 11, color: C.dim, align: "right" });
        const det = K > 1 ? "easy for today's best spectrographs" : K > 0.3 ? "near the limit of the best spectrographs (ESPRESSO ≈ 0.1–0.3 m/s)" : "below what any instrument can yet pull out of stellar noise";
        setOut(level === 1
          ? `The star sways at <b>${kTxt}</b> (a walking person moves at about 1.4 m/s). Jupiter gives the Sun about 12.5 m/s; Earth only about 9 cm/s. This one is ${det}.`
          : `K ≈ 28.4 m/s · (${(S.mp / MJ_ME).toPrecision(2)} M_J) · (${(S.P / 365.25).toPrecision(2)} yr)^(−1/3) = <b>${kTxt}</b> (Sun-mass star, edge-on, circular). This is ${det}.` +
            (level >= 3 ? " Stellar granulation, spots and magnetic cycles add ~1 m/s of 'jitter', so Earth twins need Gaussian-process noise models and hundreds of nights." : ""));
      }

      function drawHZ(t, dt, w, h) {
        const st = starOf(S.T), inner = Math.sqrt(st.L / 1.107), outer = Math.sqrt(st.L / 0.356);
        const maxAU = Math.max(outer * 1.5, S.a * 1.15), cx = w * 0.5, cy = h * 0.52, Rmax = Math.min(w * 0.47, h * 0.46);
        const sc = a => Math.sqrt(a / maxAU) * Rmax; // square-root scale so close-in orbits stay visible
        const zone = S.a < inner ? 0 : S.a > outer ? 2 : 1;
        // too hot / just right / too cold rings
        ctx.fillStyle = "rgba(255,122,87,.14)"; ctx.beginPath(); ctx.arc(cx, cy, sc(inner), 0, 7); ctx.fill();
        ctx.fillStyle = "rgba(139,224,139,.26)"; ctx.beginPath(); ctx.arc(cx, cy, sc(outer), 0, 7); ctx.arc(cx, cy, sc(inner), 0, 7, true); ctx.fill();
        ctx.fillStyle = "rgba(111,211,255,.07)"; ctx.beginPath(); ctx.arc(cx, cy, Rmax, 0, 7); ctx.arc(cx, cy, sc(outer), 0, 7, true); ctx.fill();
        if (level >= 2) {
          const tl = 0.4 * Math.cbrt(st.M); // rough tidal-locking distance over a few billion years
          ctx.strokeStyle = "rgba(231,179,255,.7)"; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.arc(cx, cy, sc(tl), 0, 7); ctx.stroke(); ctx.setLineDash([]);
          text(ctx, "tidal locking likely inside", cx + sc(tl) * 0.71 + 4, cy + sc(tl) * 0.71 + 12, { size: 10, color: C.lilac });
        }
        text(ctx, "too hot", cx, cy - sc(inner) + 14, { size: 11, color: C.coral, align: "center" });
        text(ctx, "habitable zone", cx, cy - (sc(inner) + sc(outer)) / 2 + 4, { size: 12, color: C.leaf, align: "center", weight: 700 });
        text(ctx, "too cold", cx, cy - sc(outer) - 8, { size: 11, color: C.sky, align: "center" });
        // 1 AU reference
        if (1 < maxAU) { ctx.strokeStyle = "rgba(243,236,224,.25)"; ctx.setLineDash([2, 6]); ctx.beginPath(); ctx.arc(cx, cy, sc(1), 0, 7); ctx.stroke(); ctx.setLineDash([]); text(ctx, "Earth–Sun distance", cx - sc(1) * 0.71 - 4, cy + sc(1) * 0.71 + 12, { size: 10, color: C.dim, align: "right" }); }
        const col = a => starCol(S.T, a), sr = clamp(4 + 10 * Math.sqrt(st.L), 4, 22);
        glowStar(cx, cy, sr, col); ctx.fillStyle = col(1); ctx.beginPath(); ctx.arc(cx, cy, sr, 0, 7); ctx.fill();
        // planet orbit + planet
        const per = Math.sqrt(S.a ** 3 / st.M); // years
        if (!reduced) phase += dt * 0.25 / Math.max(0.15, Math.pow(per, 0.3));
        const pr = sc(S.a), th = phase * Math.PI * 2;
        ctx.strokeStyle = "rgba(243,236,224,.4)"; ctx.beginPath(); ctx.arc(cx, cy, pr, 0, 7); ctx.stroke();
        const pc = [C.coral, C.leaf, C.sky][zone];
        const px = cx + Math.cos(th) * pr, py = cy + Math.sin(th) * pr;
        ctx.fillStyle = pc; ctx.beginPath(); ctx.arc(px, py, 7, 0, 7); ctx.fill();
        ctx.strokeStyle = "#0d262e"; ctx.lineWidth = 2; ctx.stroke(); ctx.lineWidth = 1;
        const Teq = 278.6 * Math.pow(st.L, 0.25) / Math.sqrt(S.a) * Math.pow(0.7, 0.25);
        const verdict = ["Too hot: oceans would boil away", "Just right: liquid water is possible", "Too cold: water would freeze"][zone];
        text(ctx, verdict, 16, 22, { size: 14, color: pc, weight: 700 });
        text(ctx, `${typeOf(S.T)}, ${st.L < 0.01 ? st.L.toExponential(1) : st.L.toPrecision(2)} × Sun's brightness`, 16, 42, { size: 12, color: C.dim });
        setOut(level === 0
          ? `Slide the planet in and out. For this star the "just right" zone runs from about <b>${inner.toPrecision(2)}</b> to <b>${outer.toPrecision(2)} AU</b> (1 AU = Earth to Sun). Try a cool red star: its zone shrinks right up close.`
          : `Habitable zone ≈ ${inner.toPrecision(2)}–${outer.toPrecision(2)} AU (d = √(L/S), S from 1.1 to 0.36 × Earth's sunlight). Planet: year ≈ ${per < 0.1 ? (per * 365.25).toPrecision(2) + " days" : per.toPrecision(2) + " years"}, equilibrium temperature Tₑq ≈ <b>${Math.round(Teq)} K (${Math.round(Teq - 273)} °C)</b> with albedo 0.3, before any greenhouse warming.` +
            (level >= 2 ? " Close to a red dwarf, a planet is likely tidally locked: one side in permanent day." : "") +
            (level >= 3 ? " Real HZ edges shift with planet mass, clouds and CO₂ cycling (Kopparapu et al. 2013 limits used here)." : ""));
      }

      function drawSpectrum(t, dt, w, h) {
        const x0 = 64, x1 = w - 20, y0 = 40, y1 = h - 40;
        const lmin = 0.6, lmax = 5.2, X = l => x0 + (l - lmin) / (lmax - lmin) * (x1 - x0);
        const base = 2900, Hamp = 140 * (2.3 / S.mu); // ppm per "unit" of band strength (K2-18b-like geometry)
        const capLevel = (1 - S.cloud) * 3.5;
        const model = l => {
          let s = 0.25 * Math.pow(0.6 / l, 4) + 0.12; // Rayleigh scattering slope + continuum
          S.mols.forEach(m => MOL[m].bands.forEach(([c, wd, st]) => { s += 3 * st * Math.exp(-0.5 * ((l - c) / wd) ** 2); }));
          return base + Hamp * Math.min(s, capLevel + 0.12 * (1 - S.cloud));
        };
        const vals = []; for (let i = 0; i <= 300; i++) { const l = lmin + (lmax - lmin) * i / 300; vals.push(model(l)); }
        const lo = base - 40, hi = Math.max(base + 200, Math.max(...vals) + 60), Y = v => y1 - (v - lo) / (hi - lo) * (y1 - y0);
        panel(x0 - 54, y0 - 26, x1 - x0 + 66, y1 - y0 + 58);
        // molecule band markers
        Object.entries(MOL).forEach(([m, { col, bands }]) => {
          const on = S.mols.has(m);
          bands.forEach(([c, wd, st]) => { if (st < 0.3) return; ctx.fillStyle = col; ctx.globalAlpha = on ? 0.16 : 0.05; ctx.fillRect(X(c - wd * 1.5), y0, X(c + wd * 1.5) - X(c - wd * 1.5), y1 - y0); ctx.globalAlpha = 1; if (on && st >= 0.6) text(ctx, m, X(c), y0 + 12, { size: 11, color: col, align: "center", weight: 700 }); });
        });
        // grid
        ctx.strokeStyle = C.faint; ctx.lineWidth = 1;
        for (let l = 1; l <= 5; l++) { ctx.beginPath(); ctx.moveTo(X(l), y1); ctx.lineTo(X(l), y1 + 5); ctx.stroke(); text(ctx, l + " µm", X(l), y1 + 18, { size: 11, color: C.dim, align: "center" }); }
        const step = (hi - lo) > 800 ? 200 : 100;
        for (let v = Math.ceil(lo / step) * step; v < hi; v += step) { ctx.beginPath(); ctx.moveTo(x0, Y(v)); ctx.lineTo(x1, Y(v)); ctx.stroke(); text(ctx, v.toLocaleString("en-US"), x0 - 6, Y(v) + 4, { size: 10, color: C.dim, align: "right" }); }
        text(ctx, "transit depth (ppm) — bigger = air absorbs more", x0 - 48, y0 - 10, { size: 11, color: C.dim });
        // data
        const sig = 25;
        for (let i = 0; i < 40; i++) {
          const l = lmin + 0.06 + (lmax - lmin - 0.12) * i / 39, v = model(l) + noise[i] * sig;
          ctx.strokeStyle = "rgba(243,236,224,.55)"; ctx.beginPath(); ctx.moveTo(X(l), Y(v - sig)); ctx.lineTo(X(l), Y(v + sig)); ctx.stroke();
          ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(X(l), Y(v), 2.6, 0, 7); ctx.fill();
        }
        ctx.strokeStyle = C.gold; ctx.lineWidth = 2.2; ctx.beginPath();
        vals.forEach((v, i) => { const l = lmin + (lmax - lmin) * i / 300; i ? ctx.lineTo(X(l), Y(v)) : ctx.moveTo(X(l), Y(v)); }); ctx.stroke();
        text(ctx, "wavelength →", x1, y1 + 34, { size: 11, color: C.dim, align: "right" });
        const feat = Math.max(...vals) - Math.min(...vals);
        const has = m => S.mols.has(m);
        setOut(`Simulated JWST-style transmission spectrum, 25 ppm error bars. Feature size ≈ <b>${Math.round(feat)} ppm</b> (H ∝ 1/μ, so μ = ${S.mu} ${S.mu < 4 ? "gives big features" : "squashes them"}${S.cloud > 0.5 ? "; clouds flatten everything" : ""}). ` +
          (has("DMS") && has("CH₄") ? "Notice how the DMS band at 3.4 µm hides in methane's 3.3 µm band: this overlap is at the heart of the K2-18b debate." :
           has("DMS") ? "DMS on its own is a weak signal; add methane and see how easily it disappears into the CH₄ band." :
           S.mols.size === 0 ? "A bare rock shows only a flat line: no air, no features." : "Toggle DMS to see why a biosignature claim needs more than one small bump."));
      }

      return (t, dt) => {
        const w = api.w, h = api.h;
        ctx.clearRect(0, 0, w, h);
        bgStars(w, h);
        const v = views[view];
        if (v === "Transit") drawTransit(t, dt, w, h);
        else if (v === "Wobble") drawWobble(t, dt, w, h);
        else if (v === "Habitable zone") drawHZ(t, dt, w, h);
        else drawSpectrum(t, dt, w, h);
      };
    });
  },
};
