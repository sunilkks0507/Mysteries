// Oceans: dive through the layers, steer waves onto a beach, and spin the great ocean conveyor.
import { stage2d, C, clamp, text, arrow } from "../kit.js";

const g = 9.81;
// solve ω² = g·k·tanh(k·h) for k
function kFor(omega, h) {
  let k = omega * omega / g; // deep-water guess
  for (let i = 0; i < 40; i++) { const th = Math.tanh(k * h), f = g * k * th - omega * omega, df = g * th + g * k * h * (1 - th * th); k -= f / df; if (k <= 0) k = 1e-6; }
  return k;
}
const ZONES = [
  [0, 200, "Sunlight zone", "#2aa7c9", "#147a9c"],
  [200, 1000, "Twilight zone", "#147a9c", "#0b3f63"],
  [1000, 4000, "Midnight zone", "#0b3f63", "#071c33"],
  [4000, 6000, "Abyss", "#071c33", "#050f1f"],
  [6000, 11000, "Hadal zone (trenches)", "#050f1f", "#03070f"],
];
const CREATURES = [
  [30, "dolphins & sea turtles"], [120, "coral reefs, kelp, tuna"], [500, "lanternfish glow"], [900, "giant squid hunt"],
  [2000, "anglerfish lure"], [3800, "Titanic wreck (3,800 m)"], [4500, "sea cucumbers, nodules"], [8200, "deepest fish seen (snailfish)"], [10935, "Challenger Deep"],
];
// approximate reconstruction of 0–2000 m ocean heat content, ZJ relative to 1958
const OHC = (() => {
  const out = []; let v = 0;
  for (let y = 1958; y <= 2025; y++) {
    let r = y < 1990 ? 1.5 : y < 2005 ? 1.5 + (y - 1990) * 0.3 : y < 2020 ? 6 + (y - 2005) * 0.23 : 10;
    if (y === 2024) r = 16; if (y === 2025) r = 23;
    v += r + (y < 2020 ? Math.sin(y * 1.7) * 3 : 0);
    out.push([y, v]);
  }
  return out;
})();

export default {
  id: "oceans",
  title: "Oceans",
  hook: "We have better maps of the Moon than of our own sea floor, yet the ocean makes half the oxygen you breathe.",
  levels: {
    explorer: {
      story: [
        "Oceans cover about 71% of Earth. If you could drain them you would find mountain ranges longer than any on land, flat plains, and trenches so deep that Mount Everest would fit inside with room to spare. The deepest spot, the Challenger Deep, is about 11 km down.",
        "Sunlight only reaches the top couple of hundred metres. That sunny layer is where tiny drifting plants called phytoplankton live. They make food from sunlight, just like trees, and together they make roughly half the oxygen on Earth. Below that is the twilight zone, and then the midnight zone, where it is pitch black, freezing cold and the water pushes down with crushing pressure.",
        "Even so, the deep is full of life. Fish make their own light, a trick called bioluminescence. Giant squid hunt in the dark. Around hot springs on the sea floor, whole communities of worms, crabs and bacteria live without any sunlight at all, getting energy from chemicals.",
        "The ocean is always moving. Wind makes waves and surface currents, the Moon makes tides, and slow, giant currents carry warm and cold water around the whole planet. This moving water spreads the Sun's heat around Earth and helps keep the climate steady.",
      ],
      analogy: "The ocean is like a giant layered drink. The warm, light layer floats on top, and the cold, salty, heavy water sinks to the bottom. Big currents slowly stir the drink from the top to the bottom and back again.",
      facts: [
        "More than 80% of the ocean has never been mapped, explored or seen by people in detail.",
        "Every 10 metres you dive, the water pressure goes up by about the weight of the whole atmosphere.",
        "The ocean holds about 97% of all the water on Earth.",
        "The longest mountain range on Earth, the mid-ocean ridge, is about 65,000 km long and mostly underwater.",
      ],
      quiz: [
        { q: "About how much of Earth's surface is covered by ocean?", a: ["About a quarter", "About 71%", "About 95%"], c: 1, why: "Oceans cover roughly 71% of the planet." },
        { q: "Why do most ocean plants live near the surface?", a: ["That is where the sunlight is", "The water is saltier there", "Fish keep them there"], c: 0, why: "Plants need sunlight, and sunlight fades away within the top couple of hundred metres." },
        { q: "How do animals see in the dark midnight zone?", a: ["The sea floor glows from lava everywhere", "Many make their own light", "Moonlight reaches all the way down"], c: 1, why: "Many deep-sea animals use bioluminescence, light made by chemical reactions in their bodies." },
      ],
    },
    builder: {
      story: [
        "The ocean is layered by density. A warm, well-mixed surface layer sits on top, typically tens of metres thick. Below it, temperature drops quickly through the thermocline, down to the cold deep water, which is between about 0 and 4 °C almost everywhere. Saltier water is denser too, so temperature and salinity together decide which water sinks. Oceanographers call this the thermohaline ('heat and salt') structure.",
        "Surface currents are driven mainly by wind, and steered by Earth's rotation through the Coriolis effect. In each ocean basin they form huge rotating loops called gyres. The Gulf Stream is the western edge of the North Atlantic gyre and carries warm water from the tropics toward Europe at speeds of up to about 2 metres per second.",
        "In the far North Atlantic and around Antarctica, surface water gets very cold and salty (sea ice formation leaves salt behind), so it becomes dense enough to sink kilometres down. That deep water then spreads through the world's ocean basins and slowly rises again elsewhere. This global overturning circulation, nicknamed the ocean conveyor belt, takes roughly 1,000 years for one full loop.",
        "Waves are energy moving through water, not water travelling with them. In deep water, longer waves travel faster. When waves reach shallow water they slow down, bunch together and grow taller until they break. A tsunami is a wave so long, often over 100 km, that even the deep ocean counts as shallow for it, so it races across at the speed of a jet aircraft.",
      ],
      analogy: "A wave is like a stadium Mexican wave: the people stay in their seats, standing and sitting, while the wave races around the stadium. Water particles move in little circles and stay roughly in place while the wave's energy travels on.",
      facts: [
        "Average ocean salinity is about 35 grams of salt per kilogram of seawater.",
        "The ocean has absorbed over 90% of the extra heat trapped by greenhouse gases since the 1970s.",
        "It has also absorbed roughly a quarter of the carbon dioxide humans emit, making seawater more acidic.",
        "A tsunami in 4,000 m of water travels at about 700 km/h.",
      ],
      maths: [["shallow-water wave speed: c = √(g·d)", "With g = 9.8 m/s² and depth d = 4,000 m, c ≈ 198 m/s ≈ 710 km/h."]],
      quiz: [
        { q: "What two properties mostly control seawater density?", a: ["Colour and depth", "Temperature and salinity", "Wave height and wind speed"], c: 1, why: "Colder and saltier water is denser, which drives thermohaline circulation." },
        { q: "Why does a tsunami travel so fast in the open ocean?", a: ["Its wavelength is so long that the deep ocean acts as shallow water, so c = √(g·d) is large", "It is pushed by hurricane winds", "It is a current, not a wave"], c: 0, why: "For very long waves speed depends on depth only, and the deep ocean is about 4 km deep." },
        { q: "Where does deep water mainly form?", a: ["Along the equator", "In the North Atlantic and around Antarctica", "At the mouths of big rivers"], c: 1, why: "Cold, salty water becomes dense enough to sink in these polar regions." },
      ],
    },
    scholar: {
      story: [
        "Seawater density is set by an equation of state: to first order ρ decreases with temperature and increases with salinity and pressure. The real equation (TEOS-10) is nonlinear, which produces effects like cabbeling, where mixing two waters of equal density makes denser water. Density differences of only a part in a thousand drive the deep circulation.",
        "Large-scale currents are close to geostrophic balance: the pressure gradient from sloping sea surfaces balances the Coriolis force, so water flows along lines of equal pressure rather than down them. Wind stress drives Ekman transport in the top tens of metres at 90° to the wind (right in the north). Converging Ekman transport piles water up in the middle of gyres, and Sverdrup balance links the curl of the wind to the basin-wide flow. Western intensification, explained by Stommel and Munk, makes currents like the Gulf Stream and Kuroshio narrow and fast.",
        "Surface gravity waves obey the dispersion relation ω² = g·k·tanh(k·h). In deep water (kh ≫ 1) the phase speed √(g/k) depends on wavelength, so swell sorts itself out by period as it travels from distant storms. In shallow water (kh ≪ 1) all waves travel at √(g·h). As waves shoal, energy flux is conserved, so amplitude grows as the group velocity drops, until the height reaches about 0.8 times the depth and the wave breaks.",
        "The Atlantic Meridional Overturning Circulation (AMOC) carries about 1 petawatt of heat northward. Stommel's 1961 two-box model showed that a salt-driven overturning can have two stable states: adding freshwater weakens the sinking, which reduces the salt carried north, which weakens it further. Past a threshold the strong state disappears. This salt-advection feedback is why scientists worry about melting Greenland ice.",
      ],
      analogy: "Geostrophic flow is like a marble rolling around the inside of a spinning bowl. Instead of rolling straight down to the bottom, it gets deflected sideways and ends up circling around the slope.",
      facts: [
        "One sverdrup (Sv) is a flow of 1 million cubic metres per second, about 5 times the flow of all the world's rivers.",
        "The AMOC at 26.5°N averages roughly 17 Sv in the RAPID array record since 2004.",
        "Ekman transport is why winds blowing along some coasts cause cold, nutrient-rich water to upwell, creating rich fisheries off Peru and California.",
        "Swell from Southern Ocean storms can be detected on beaches in Alaska, over 10,000 km away.",
      ],
      maths: [
        ["ω² = g·k·tanh(k·h)", "Dispersion relation of surface gravity waves; k = 2π/λ, h = depth."],
        ["ρ ≈ ρ₀·[1 − α·(T − T₀) + β·(S − S₀)]", "Linearised equation of state, α ≈ 2×10⁻⁴ K⁻¹, β ≈ 7.6×10⁻⁴ per g/kg."],
        ["f·v = (1/ρ)·∂p/∂x,   f = 2Ω·sin φ", "Geostrophic balance between the Coriolis force and the pressure gradient."],
        ["β·V = curl(τ)/ρ₀", "Sverdrup balance: wind stress curl sets the depth-integrated meridional transport V."],
      ],
      quiz: [
        { q: "In deep water, how does wave phase speed depend on wavelength λ?", a: ["c ∝ √λ", "c is independent of λ", "c ∝ 1/λ"], c: 0, why: "Deep-water c = √(g/k) = √(gλ/2π)." },
        { q: "What is the direction of net Ekman transport relative to the wind in the Northern Hemisphere?", a: ["Directly downwind", "90° to the left", "90° to the right"], c: 2, why: "Coriolis deflects the integrated wind-driven layer 90° to the right in the north." },
        { q: "What feedback in Stommel's box model can make the overturning collapse?", a: ["Ice–albedo feedback", "Salt-advection feedback", "Water vapour feedback"], c: 1, why: "A weaker overturning carries less salt north, making northern water fresher and lighter, weakening it further." },
      ],
    },
    frontier: {
      story: [
        "Ocean heat content is one of the clearest measures of global warming because the ocean stores most of the extra energy. Analyses of the upper 2,000 m have set a new record every year for nearly a decade. A study led by Lijing Cheng reported that the ocean gained about 16 zettajoules in 2024 and about 23 zettajoules in 2025, and the rate of warming has roughly doubled since the early 1990s. The backbone of these numbers is Argo, a fleet of around 4,000 robotic floats that dive to 2,000 m and surface every 10 days, now being extended with Deep Argo floats down to 6,000 m.",
        "Is the AMOC slowing? Climate models project weakening this century, and proxy reconstructions such as sea-surface 'fingerprints' south of Greenland suggest it is at its weakest in over a millennium. Some 2023 to 2024 studies using early-warning statistics even suggested a collapse could come within decades. But the direct RAPID record only began in 2004, and a 2025 study using air–sea heat fluxes found no significant decline over the past 60 years. Whether the AMOC has a tipping point within reach, and how close it is, remains one of the most argued questions in climate science.",
        "New eyes are arriving. The SWOT satellite, launched in December 2022, maps sea-surface height in two-dimensional swaths with centimetre precision, revealing ocean eddies and fronts 10 to 100 km across, the 'weather' of the ocean, that older altimeters blurred. Combined with machine-learning ocean models, this is sharpening estimates of how eddies carry heat and carbon. Meanwhile, uncrewed vehicles have filmed fish at over 8,300 m in the Izu–Ogasawara Trench, the deepest ever recorded.",
        "The deep sea floor is now at the centre of a mining debate. Fields of potato-sized polymetallic nodules rich in nickel, cobalt and manganese cover parts of the Pacific's Clarion–Clipperton Zone. In 2024 a Nature Geoscience paper by Andrew Sweetman and colleagues reported oxygen being produced on the dark sea floor near nodules, possibly by electrolysis of seawater, which they called 'dark oxygen'. The claim has been strongly disputed, with critics pointing to measurement artefacts such as trapped air bubbles and thermodynamic objections, and follow-up expeditions are testing it.",
      ],
      analogy: "Measuring the ocean with Argo is like checking a patient's temperature with 4,000 thermometers scattered over a body the size of a planet, every 10 days, for 20 years. Only with that many readings can a fever of a few hundredths of a degree be seen clearly.",
      facts: [
        "One zettajoule is 10²¹ joules. 23 ZJ in a year is roughly 40 times humanity's annual primary energy use.",
        "About 25% of the ocean floor had been mapped at high resolution by mid-2024, under the Seabed 2030 project.",
        "Marine heatwaves have become several times more frequent than in the early 1980s.",
        "Global mean sea level has risen about 10 cm since satellite altimetry began in 1993, and the rate has roughly doubled.",
      ],
      maths: [
        ["OHC = ∫ ρ·c_p·T(z) dz dA", "Ocean heat content integrates temperature over volume; c_p ≈ 3,990 J/(kg·K)."],
        ["dΔS/dt = F − |q|·ΔS,   q = k·(α·ΔT − β·ΔS)", "Stommel's box model: freshwater forcing F against the salt carried by the overturning q."],
        ["N² = −(g/ρ₀)·∂ρ/∂z", "Buoyancy frequency, a measure of stratification. Warming surfaces increase N², which reduces vertical mixing."],
      ],
      open: [
        "Is the AMOC already weakening, and is a collapse threshold within reach this century?",
        "How much heat is the deep ocean below 2,000 m taking up, where data are still sparse?",
        "Is 'dark oxygen' real, and what would deep-sea mining do to abyssal ecosystems?",
        "How do submesoscale eddies and fronts, now visible to SWOT, control ocean heat and carbon uptake?",
      ],
      quiz: [
        { q: "What does the Argo array mainly measure?", a: ["Sea-floor earthquakes", "Temperature and salinity profiles down to 2,000 m", "Wave heights from orbit"], c: 1, why: "Argo floats profile the upper 2,000 m every 10 days, and Deep Argo is extending this to 6,000 m." },
        { q: "Why is the trend in AMOC strength hard to pin down?", a: ["Direct monitoring only began in 2004 and proxies disagree", "The AMOC cannot be measured in principle", "It reverses every year"], c: 0, why: "Short direct records plus indirect proxies with different assumptions give conflicting answers." },
        { q: "What was the main criticism of the 2024 'dark oxygen' result?", a: ["It was published without data", "The oxygen could come from measurement artefacts such as trapped air, and the thermodynamics looked implausible", "The nodules were artificial"], c: 1, why: "Critics argued the oxygen signal may come from the experimental chambers rather than the sea floor." },
      ],
    },
  },
  sources: [
    ["NOAA Ocean Exploration: How much of the ocean has been explored?", "https://oceanexplorer.noaa.gov/facts/explored.html"],
    ["NOAA: Ocean currents and the global conveyor belt", "https://oceanservice.noaa.gov/education/tutorial_currents/05conveyor2.html"],
    ["Argo program", "https://argo.ucsd.edu/"],
    ["Eos: In 2025 the ocean stored more heat than we've ever recorded", "https://eos.org/research-and-developments/in-2025-the-ocean-stored-more-heat-than-weve-ever-recorded"],
    ["RAPID-AMOC monitoring at 26°N", "https://rapid.ac.uk/"],
    ["WHOI: New study finds that critical ocean current has not declined in the last 60 years", "https://www.whoi.edu/press-room/news-release/no-amoc-decline/"],
    ["NASA JPL: SWOT mission", "https://swot.jpl.nasa.gov/"],
    ["Live Science: 'Dark oxygen' discovery disputed", "https://www.livescience.com/planet-earth/rivers-oceans/dark-oxygen-discovery-on-the-seafloor-is-fundamentally-at-odds-with-thermodynamics-and-should-be-retracted-experts-say"],
  ],

  model(host, level) {
    return stage2d(host, api => {
      const { ctx, ui } = api;
      const views = ["Dive the layers", "Waves", ...(level >= 1 ? ["Ocean conveyor"] : []), ...(level >= 3 ? ["Heat record"] : [])];
      let view = 0, diveZ = 150, surfT = 22;
      let waveMode = 0, lambda = 100, height = 1.5, wv = null;
      let fresh = 0.05, x = 0.05; // Stommel nondimensional salinity difference
      const read = ui.readout();
      const extra = document.createElement("div"); extra.style.cssText = "display:contents";
      ui.toggle(views, i => { view = i; rebuildCtrls(); });
      ui.el.append(extra);

      function rebuildCtrls() {
        extra.innerHTML = "";
        const holder = ui.el; const before = [...holder.children];
        if (views[view] === "Dive the layers") {
          if (level >= 1) ui.slider("Surface temperature", 0, 30, 1, surfT, v => { surfT = v; return `${v} °C`; });
          ui.button("Dive to the bottom", () => { diveTarget = 10900; });
          ui.button("Back up", () => { diveTarget = 20; });
        } else if (views[view] === "Waves") {
          ui.toggle(["Wind waves", "Tsunami"], i => { waveMode = i; wv = null; });
          ui.slider("Wavelength", 20, 300, 5, lambda, v => { lambda = v; wv = null; return waveMode ? "~200 km" : `${v} m`; });
          ui.slider("Wave height", 0.5, 4, 0.1, height, v => { height = v; wv = null; return `${v.toFixed(1)} m`; });
        } else if (views[view] === "Ocean conveyor") {
          ui.slider("Meltwater added", 0, 0.35, 0.005, fresh, v => { fresh = v; return level >= 2 ? `F = ${v.toFixed(3)}` : v < 0.1 ? "a little" : v < 0.22 ? "a lot" : "huge"; });
          ui.button("Reset", () => { fresh = 0.05; x = 0.05; rebuildCtrls(); });
        }
        // move freshly added controls into the extra holder so they are cleared next time
        [...holder.children].filter(c => !before.includes(c)).forEach(c => extra.append(c));
        api.dirty = true;
      }
      let diveTarget = diveZ;

      // depth mapping for the dive view: sqrt to stretch the upper ocean
      const ymap = (z, top, H) => top + H * Math.sqrt(z / 11000);
      const tempAt = z => { const deep = 1.5 + 2.5 * Math.exp(-z / 1500), ml = 50; if (z < ml) return surfT; const k = Math.exp(-(z - ml) / 350); return deep + (surfT - deep) * k; };
      const saltAt = z => 34.7 + 0.5 * Math.exp(-z / 120) - 0.35 * Math.exp(-((z - 800) ** 2) / (2 * 300 ** 2));
      const rhoAt = z => 1027 * (1 - 2e-4 * (tempAt(z) - 10) + 7.6e-4 * (saltAt(z) - 35)) + 0.0045 * z;

      // conveyor particles
      const NP = 260, parts = Array.from({ length: NP }, () => ({ s: Math.random(), off: Math.random() }));

      // wave field precompute
      function buildWaves() {
        const N = 420, L = waveMode ? 400000 : 1600, h0 = waveMode ? 4000 : 60;
        const lam = waveMode ? 200000 : lambda, k0 = kFor(Math.sqrt(g * (2 * Math.PI / lam) * Math.tanh(2 * Math.PI / lam * h0)), h0);
        const omega = Math.sqrt(g * k0 * Math.tanh(k0 * h0)), A0 = waveMode ? 0.5 : height / 2;
        const depth = [], k = [], K = [], A = [], cg = [];
        let acc = 0;
        for (let i = 0; i < N; i++) {
          const f = i / (N - 1), d = f < 0.35 ? h0 : Math.max(0.3, h0 * Math.pow((1 - f) / 0.65, 1.4));
          const kk = kFor(omega, d), th = Math.tanh(kk * d), c = omega / kk, n = 0.5 * (1 + 2 * kk * d / Math.sinh(Math.min(50, 2 * kk * d)));
          depth.push(d); k.push(kk); cg.push(n * c);
          if (i > 0) acc += kk * L / (N - 1); K.push(acc);
        }
        let broke = -1;
        for (let i = 0; i < N; i++) { let a = A0 * Math.sqrt(cg[0] / cg[i]); if (a > 0.39 * depth[i]) { a = 0.39 * depth[i]; if (broke < 0) broke = i; } A.push(a); }
        wv = { N, L, h0, omega, depth, k, K, A, cg, broke, c0: omega / k[0], cShore: omega / k[Math.floor(N * 0.9)], T: 2 * Math.PI / omega, lam };
      }

      let lastRead = "";
      const setRead = h => { if (h !== lastRead) { read.innerHTML = h; lastRead = h; } };
      api.onDown = m => { if (views[view] === "Dive the layers") diveTarget = clamp(((m.y - 40) / (api.h - 70)) ** 2 * 11000, 0, 11000); };
      api.onMove = m => { if (m.down && views[view] === "Dive the layers") diveTarget = clamp(((m.y - 40) / (api.h - 70)) ** 2 * 11000, 0, 11000); hoverX = m.x; };
      let hoverX = -1;

      return (t, dt) => {
        const W = api.w, H = api.h; ctx.clearRect(0, 0, W, H);
        const v = views[view];

        if (v === "Dive the layers") {
          diveZ += (diveTarget - diveZ) * Math.min(1, dt * 1.5);
          const top = 40, Hh = H - 70, colW = level >= 1 ? W * 0.62 : W;
          // sky + bands
          ctx.fillStyle = "#0d262e"; ctx.fillRect(0, 0, W, top);
          ZONES.forEach(([a, b, name, c1, c2]) => {
            const y1 = ymap(a, top, Hh), y2 = ymap(b, top, Hh), gr = ctx.createLinearGradient(0, y1, 0, y2);
            gr.addColorStop(0, c1); gr.addColorStop(1, c2); ctx.fillStyle = gr; ctx.fillRect(0, y1, colW, y2 - y1 + 1);
            ctx.strokeStyle = "rgba(243,236,224,.18)"; ctx.beginPath(); ctx.moveTo(0, y1); ctx.lineTo(colW, y1); ctx.stroke();
            text(ctx, name, 12, y1 + 18, { size: 13, weight: 600, color: "rgba(243,236,224,.85)" });
            text(ctx, `${a.toLocaleString("en-US")}–${b.toLocaleString("en-US")} m`, 12, y1 + 34, { size: 11, color: C.dim });
          });
          // sunlight rays
          for (let i = 0; i < 7; i++) { const x0 = colW * (0.25 + i * 0.1) + Math.sin(t * 0.4 + i) * 8, gr = ctx.createLinearGradient(0, top, 0, ymap(250, top, Hh)); gr.addColorStop(0, "rgba(255,240,190,.22)"); gr.addColorStop(1, "rgba(255,240,190,0)"); ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(x0, top); ctx.lineTo(x0 + 20, top); ctx.lineTo(x0 + 50, ymap(250, top, Hh)); ctx.lineTo(x0 + 10, ymap(250, top, Hh)); ctx.fill(); }
          // surface waves
          ctx.strokeStyle = "rgba(255,255,255,.6)"; ctx.lineWidth = 2; ctx.beginPath(); for (let px = 0; px <= colW; px += 6) ctx.lineTo(px, top + Math.sin(px * 0.05 + t * 2) * 2); ctx.stroke();
          // creatures and glows
          CREATURES.forEach(([z, s], i) => {
            const y = ymap(z, top, Hh), x0 = colW * 0.55 + (i % 2 ? 40 : -10);
            if (z > 400) { ctx.fillStyle = `rgba(126,240,200,${0.4 + 0.4 * Math.sin(t * 2 + i)})`; ctx.beginPath(); ctx.arc(x0 - 8, y - 4, 3, 0, 7); ctx.fill(); }
            else { ctx.fillStyle = "rgba(255,255,255,.7)"; ctx.beginPath(); ctx.ellipse(x0 - 10, y - 4, 7, 3, 0, 0, 7); ctx.fill(); }
            text(ctx, s, x0, y, { size: 11, color: "rgba(243,236,224,.75)" });
          });
          // submarine
          const sy = ymap(diveZ, top, Hh), sx = colW * 0.28;
          if (diveZ > 250) { const gr = ctx.createRadialGradient(sx + 30, sy, 0, sx + 30, sy, 70); gr.addColorStop(0, "rgba(255,240,190,.35)"); gr.addColorStop(1, "rgba(255,240,190,0)"); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(sx + 30, sy, 70, 0, 7); ctx.fill(); }
          ctx.fillStyle = C.gold; ctx.beginPath(); ctx.ellipse(sx, sy, 22, 10, 0, 0, 7); ctx.fill(); ctx.fillRect(sx - 6, sy - 16, 12, 8);
          ctx.fillStyle = "#0d262e"; ctx.beginPath(); ctx.arc(sx + 9, sy, 4, 0, 7); ctx.fill();
          text(ctx, "drag up or down to dive", sx - 40, sy + 26, { size: 11, color: C.dim });
          // profiles (builder+)
          const T = tempAt(diveZ), S = saltAt(diveZ), P = 1 + diveZ / 10, light = 100 * Math.exp(-0.03 * diveZ);
          if (level >= 1) {
            const px0 = colW + 16, pw = W - px0 - 14;
            ctx.fillStyle = "rgba(8,26,32,.8)"; ctx.fillRect(colW, 0, W - colW, H);
            const plot = (fn, lo, hi, col, label, yi) => {
              ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath();
              for (let z = 0; z <= 11000; z += 25) { const xx = px0 + pw * (fn(z) - lo) / (hi - lo), yy = ymap(z, top, Hh); z === 0 ? ctx.moveTo(xx, yy) : ctx.lineTo(xx, yy); }
              ctx.stroke(); text(ctx, label, px0, 16 + yi * 14, { size: 11, color: col, weight: 600 });
            };
            plot(tempAt, 0, 31, C.coral, "temperature 0–31 °C", 0);
            plot(saltAt, 34.2, 35.4, C.sky, "salinity 34.2–35.4 g/kg", 1);
            if (level >= 2) plot(rhoAt, 1020, 1080, C.leaf, "density 1020–1080 kg/m³ (with pressure)", 2);
            ctx.strokeStyle = C.gold; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(colW, sy); ctx.lineTo(W, sy); ctx.stroke(); ctx.setLineDash([]);
            if (level >= 1 && surfT > 8) text(ctx, "thermocline", px0 + pw * 0.45, ymap(300, top, Hh), { size: 11, color: "rgba(255,122,87,.9)" });
          }
          const zone = ZONES.find(([a, b]) => diveZ >= a && diveZ < b) || ZONES[4];
          let h = `<b>${Math.round(diveZ).toLocaleString("en-US")} m down</b>, ${zone[2]}. `;
          if (level === 0) h += light > 1 ? `There is still some sunlight here. ` : `It is completely dark. `, h += `The water presses on you about ${Math.round(P)} times harder than air at the beach.`;
          else h += `Pressure ≈ <b>${P.toFixed(0)} atm</b>${level >= 2 ? ` (${(P * 0.1013).toFixed(1)} MPa)` : ""}, temperature ≈ <b>${T.toFixed(1)} °C</b>, salinity ≈ ${S.toFixed(2)} g/kg, sunlight ≈ ${light < 0.01 ? "0" : light.toFixed(light < 1 ? 2 : 0)}% of the surface.`;
          if (level >= 2) h += ` Density ρ ≈ ${rhoAt(diveZ).toFixed(1)} kg/m³ (linear equation of state plus compression).`;
          setRead(h);
        }

        else if (v === "Waves") {
          if (!wv) buildWaves();
          const top = H * 0.18, base = H - 30, speedUp = waveMode ? 120 : 1;
          const tt = t * speedUp;
          // depth scale: vertical exaggeration
          const dmax = wv.h0, yOf = d => top + 40 + (base - top - 40) * Math.pow(d / dmax, waveMode ? 0.5 : 0.8);
          const vis = waveMode ? 22 : 14;
          // water body
          ctx.fillStyle = "#0b3f63";
          ctx.beginPath(); ctx.moveTo(0, top + 40);
          const surf = [];
          for (let i = 0; i < wv.N; i++) { const xx = W * i / (wv.N - 1), eta = wv.A[i] * Math.cos(wv.K[i] - wv.omega * tt); surf.push(eta); ctx.lineTo(xx, top + 40 - eta * vis); }
          ctx.lineTo(W, base); ctx.lineTo(0, base); ctx.fill();
          const gr = ctx.createLinearGradient(0, top, 0, base); gr.addColorStop(0, "rgba(63,182,217,.65)"); gr.addColorStop(1, "rgba(5,15,31,.2)"); ctx.fillStyle = gr; ctx.fill();
          // sea floor
          ctx.fillStyle = "#c8a874"; ctx.beginPath(); ctx.moveTo(0, base);
          for (let i = 0; i < wv.N; i++) ctx.lineTo(W * i / (wv.N - 1), yOf(wv.depth[i]));
          ctx.lineTo(W, top + 30); ctx.lineTo(W, base); ctx.fill();
          // foam where breaking
          if (wv.broke > 0) { for (let i = wv.broke; i < wv.N; i += 3) { const xx = W * i / (wv.N - 1); if (surf[i] > wv.A[i] * 0.6) { ctx.fillStyle = "rgba(255,255,255,.8)"; ctx.beginPath(); ctx.arc(xx, top + 40 - surf[i] * vis - 2, 2.5, 0, 7); ctx.fill(); } } }
          // orbit dots (particles stay in place)
          [0.15, 0.7].forEach(f => { const i = Math.floor(f * (wv.N - 1)), xx = W * f, ph = wv.K[i] - wv.omega * tt, a = wv.A[i] * vis; for (let j = 0; j < 3; j++) { const decay = waveMode ? 1 : Math.exp(-j * 0.9); ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(xx + Math.sin(ph) * a * decay * (waveMode ? 2 : 1), top + 40 + j * 22 - Math.cos(ph) * a * decay, 3, 0, 7); ctx.fill(); } });
          text(ctx, waveMode ? "deep ocean, 4,000 m" : "deeper water", 12, top + 64, { size: 12, color: C.ink, weight: 600 });
          text(ctx, "beach →", W - 70, top + 20, { size: 12, color: C.ink, weight: 600 });
          text(ctx, waveMode ? "(heights exaggerated, time sped up 120×)" : "(heights exaggerated)", 12, top + 80, { size: 11, color: C.dim });
          // dispersion inset (scholar+)
          if (level >= 2) {
            const bx = W - 220, by = 14, bw = 200, bh = 90;
            ctx.fillStyle = "rgba(8,26,32,.85)"; ctx.fillRect(bx, by, bw, bh);
            ctx.strokeStyle = C.faint; ctx.strokeRect(bx, by, bw, bh);
            ctx.strokeStyle = C.sky; ctx.lineWidth = 2; ctx.beginPath();
            for (let i = 0; i <= 60; i++) { const kh = Math.pow(10, -2 + i * 4 / 60), r = Math.sqrt(Math.tanh(kh) / kh); const xx = bx + 10 + (bw - 20) * i / 60, yy = by + bh - 12 - (bh - 30) * r; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
            ctx.stroke();
            const khNow = wv.k[0] * wv.h0, xi = clamp((Math.log10(khNow) + 2) / 4, 0, 1);
            ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(bx + 10 + (bw - 20) * xi, by + bh - 12 - (bh - 30) * Math.sqrt(Math.tanh(khNow) / khNow), 4, 0, 7); ctx.fill();
            text(ctx, "c / √(g·h) vs k·h (log)", bx + 8, by + 14, { size: 11, color: C.ink });
            text(ctx, "shallow", bx + 8, by + bh - 2, { size: 10, color: C.dim }); text(ctx, "deep", bx + bw - 30, by + bh - 2, { size: 10, color: C.dim });
          }
          const kmh = c => (c * 3.6).toFixed(0);
          let h;
          if (waveMode) h = `<b>Tsunami.</b> In 4,000 m of water it races at about <b>${kmh(wv.c0)} km/h</b> but is only about 1 m tall. Near shore it slows to ${kmh(wv.cShore)} km/h and piles up into a wall of water.`;
          else h = `<b>Wind waves.</b> Out at sea they travel at about <b>${kmh(wv.c0)} km/h</b>, near the beach about ${kmh(wv.cShore)} km/h. They slow down, bunch up and grow taller until they break.`;
          if (level >= 1) h += ` Period T ≈ ${wv.T < 120 ? wv.T.toFixed(1) + " s" : (wv.T / 60).toFixed(0) + " min"}. Shallow-water speed c = √(g·d)${waveMode ? ` = √(9.8 × 4000) ≈ ${(Math.sqrt(g * 4000)).toFixed(0)} m/s` : ""}.`;
          if (level >= 2) h += ` Offshore k·h = ${(wv.k[0] * wv.h0).toFixed(2)}: ${wv.k[0] * wv.h0 > 3 ? "deep-water regime, c ≈ √(g/k)" : wv.k[0] * wv.h0 < 0.3 ? "shallow-water regime, c ≈ √(g·h)" : "intermediate, full ω² = g·k·tanh(k·h)"}. Group velocity offshore ${wv.cg[0].toFixed(1)} m/s.`;
          setRead(h);
        }

        else if (v === "Ocean conveyor") {
          // Stommel box model, nondimensional: dx/dt = F − |1 − x|·x, q = 1 − x
          for (let i = 0; i < 4; i++) x += (fresh - Math.abs(1 - x) * x) * dt * 0.6;
          const q = 1 - x, Sv = 18 * q;
          const L = 40, R = W - 40, T0 = 50, B = H - 40;
          // basin
          const gr = ctx.createLinearGradient(0, T0, 0, B); gr.addColorStop(0, "#1a6f8f"); gr.addColorStop(0.25, "#0b3f63"); gr.addColorStop(1, "#050f1f");
          ctx.fillStyle = gr; ctx.fillRect(L, T0, R - L, B - T0);
          text(ctx, "Southern Ocean", L, T0 - 10, { size: 12, color: C.dim }); text(ctx, "Equator", (L + R) / 2 - 24, T0 - 10, { size: 12, color: C.dim }); text(ctx, "North Atlantic", R - 90, T0 - 10, { size: 12, color: C.dim });
          // ice/greenland
          ctx.fillStyle = "#e9f1f5"; ctx.beginPath(); ctx.moveTo(R - 70, T0); ctx.lineTo(R, T0 - 30); ctx.lineTo(R, T0); ctx.fill();
          if (fresh > 0.02) for (let i = 0; i < 18 * fresh / 0.35 + 2; i++) { const yy = T0 + ((t * 30 + i * 13) % 40); ctx.fillStyle = "rgba(200,240,255,.7)"; ctx.fillRect(R - 50 - (i % 5) * 8, yy, 3, 3); }
          // flow loop path
          const pathPt = s => {
            const segs = [[L + 20, T0 + 18, R - 20, T0 + 18], [R - 20, T0 + 18, R - 20, B - 20], [R - 20, B - 20, L + 20, B - 20], [L + 20, B - 20, L + 20, T0 + 18]];
            const lens = [R - L - 40, B - T0 - 38, R - L - 40, B - T0 - 38], tot = lens.reduce((a, b) => a + b);
            let d = ((s % 1) + 1) % 1 * tot;
            for (let i = 0; i < 4; i++) { if (d <= lens[i]) { const f = d / lens[i], sg = segs[i]; return [sg[0] + (sg[2] - sg[0]) * f, sg[1] + (sg[3] - sg[1]) * f, i]; } d -= lens[i]; }
            return [L, T0, 0];
          };
          parts.forEach(p => {
            p.s += dt * 0.05 * q;
            const [px, py, seg] = pathPt(p.s), jitter = (p.off - 0.5) * 26;
            const xx = px + (seg % 2 ? jitter : 0), yy = py + (seg % 2 ? 0 : jitter);
            const warm = seg === 0 ? 1 - ((px - L) / (R - L)) * 0.6 : seg === 3 ? 0.4 : 0;
            ctx.fillStyle = warm > 0.2 ? `rgba(255,${120 + 80 * warm | 0},87,${0.5 + 0.4 * Math.abs(q)})` : `rgba(111,211,255,${0.4 + 0.4 * Math.abs(q)})`;
            ctx.beginPath(); ctx.arc(xx, yy, 2.4, 0, 7); ctx.fill();
          });
          if (Math.abs(q) > 0.15) {
            arrow(ctx, (L + R) / 2 - 40 * Math.sign(q), T0 + 18, (L + R) / 2 + 40 * Math.sign(q), T0 + 18, C.coral, 3);
            arrow(ctx, (L + R) / 2 + 40 * Math.sign(q), B - 20, (L + R) / 2 - 40 * Math.sign(q), B - 20, C.sky, 3);
          }
          text(ctx, "warm surface water flows north", L + 40, T0 + 42, { size: 12, color: "#ffd2c4" });
          text(ctx, "cold deep water returns south", L + 40, B - 30, { size: 12, color: "#c6efff" });
          text(ctx, q > 0.4 ? "sinks here ↓" : "sinking fades", R - 110, (T0 + B) / 2, { size: 12, color: C.ink, weight: 600 });
          // hysteresis inset (scholar+)
          if (level >= 2) {
            const bx = L + 14, by = (T0 + B) / 2 - 50, bw = Math.min(220, (R - L) * 0.4), bh = 100;
            ctx.fillStyle = "rgba(8,26,32,.88)"; ctx.fillRect(bx, by, bw, bh);
            const X = F => bx + 10 + (bw - 20) * F / 0.35, Y = qq => by + bh / 2 - qq * (bh / 2 - 12);
            ctx.strokeStyle = C.leaf; ctx.lineWidth = 2; ctx.beginPath(); for (let s = 0; s <= 0.5; s += 0.01) { const F = (1 - s) * s; s ? ctx.lineTo(X(F), Y(1 - s)) : ctx.moveTo(X(F), Y(1 - s)); } ctx.stroke();
            ctx.setLineDash([3, 3]); ctx.strokeStyle = C.dim; ctx.beginPath(); for (let s = 0.5; s <= 1; s += 0.01) { const F = (1 - s) * s; s > 0.5 ? ctx.lineTo(X(F), Y(1 - s)) : ctx.moveTo(X(F), Y(1 - s)); } ctx.stroke(); ctx.setLineDash([]);
            ctx.strokeStyle = C.coral; ctx.beginPath(); for (let s = 1; s <= 1.6; s += 0.01) { const F = (s - 1) * s; s > 1 ? ctx.lineTo(X(Math.min(0.35, F)), Y(1 - s)) : ctx.moveTo(X(F), Y(1 - s)); } ctx.stroke();
            ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(X(fresh), Y(clamp(q, -0.6, 1)), 4.5, 0, 7); ctx.fill();
            text(ctx, "overturning q vs freshwater F", bx + 8, by + 13, { size: 11, color: C.ink });
            text(ctx, "tipping point", X(0.25) - 30, Y(0.5) - 8, { size: 10, color: C.dim });
          }
          let h = q > 0.5 ? `<b>The conveyor is running strongly.</b> ` : q > 0.05 ? `<b>The conveyor is weakening.</b> ` : `<b>The conveyor has collapsed into a weak, reversed state.</b> `;
          h += level >= 2 ? `Stommel box model: overturning q = ${q.toFixed(2)} (≈ ${Sv.toFixed(1)} Sv if today's ~18 Sv is q = 1). Past F ≈ 0.25 the strong branch vanishes, and turning the meltwater back down does not restore it straight away: that is hysteresis.`
            : `Meltwater makes northern seawater fresher and lighter, so it sinks less, which slows the whole conveyor. Overturning strength ≈ ${Math.max(0, Sv).toFixed(0)} million cubic metres per second.`;
          setRead(h);
        }

        else if (v === "Heat record") {
          const L = 56, R = W - 20, T0 = 30, B = H - 40, y0 = 1958, y1 = 2025, vmax = 320;
          const X = y => L + (R - L) * (y - y0) / (y1 - y0), Y = v => B - (B - T0) * v / vmax;
          ctx.fillStyle = "rgba(111,211,255,.07)"; ctx.fillRect(X(2005), T0, R - X(2005), B - T0);
          text(ctx, "Argo era", X(2005) + 6, T0 + 14, { size: 11, color: C.sky });
          ctx.strokeStyle = C.faint; ctx.lineWidth = 1;
          for (let v = 0; v <= vmax; v += 50) { ctx.beginPath(); ctx.moveTo(L, Y(v)); ctx.lineTo(R, Y(v)); ctx.stroke(); text(ctx, String(v), L - 8, Y(v) + 4, { size: 11, color: C.dim, align: "right" }); }
          for (let y = 1960; y <= 2020; y += 10) text(ctx, String(y), X(y), B + 16, { size: 11, color: C.dim, align: "center" });
          // uncertainty band shrinking with time
          ctx.fillStyle = "rgba(255,122,87,.18)"; ctx.beginPath();
          OHC.forEach(([y, v], i) => { const u = y < 2005 ? 25 - (y - 1958) * 0.3 : 8; i ? ctx.lineTo(X(y), Y(v + u)) : ctx.moveTo(X(y), Y(v + u)); });
          [...OHC].reverse().forEach(([y, v]) => { const u = y < 2005 ? 25 - (y - 1958) * 0.3 : 8; ctx.lineTo(X(y), Y(v - u)); }); ctx.fill();
          ctx.strokeStyle = C.coral; ctx.lineWidth = 2.5; ctx.beginPath(); OHC.forEach(([y, v], i) => (i ? ctx.lineTo(X(y), Y(v)) : ctx.moveTo(X(y), Y(v)))); ctx.stroke();
          text(ctx, "Heat added to the upper 2,000 m of ocean since 1958 (ZJ, approximate)", L, T0 - 12, { size: 12, color: C.ink, weight: 600 });
          const last = OHC[OHC.length - 1]; ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(X(last[0]), Y(last[1]), 4, 0, 7); ctx.fill();
          let pick = last;
          if (hoverX > L && hoverX < R) { const y = Math.round(y0 + (hoverX - L) / (R - L) * (y1 - y0)); pick = OHC.find(o => o[0] === y) || last; ctx.strokeStyle = C.dim; ctx.beginPath(); ctx.moveTo(X(pick[0]), T0); ctx.lineTo(X(pick[0]), B); ctx.stroke(); ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(X(pick[0]), Y(pick[1]), 4, 0, 7); ctx.fill(); }
          const prev = OHC.find(o => o[0] === pick[0] - 1);
          const gain = prev ? pick[1] - prev[1] : 0;
          setRead(`<b>${pick[0]}</b>: about ${pick[1].toFixed(0)} ZJ above 1958${prev ? `, a gain of about ${gain.toFixed(0)} ZJ that year (≈ ${(gain * 1e21 / 5.8e20).toFixed(0)}× world annual primary energy use)` : ""}. Move across the chart to read other years. Curve is a smoothed reconstruction of the published trend (IAP/NOAA-style analyses, record gains of ~16 ZJ in 2024 and ~23 ZJ in 2025), for illustration rather than official data.`);
        }
      };
    });
  },
};
