// Rocks & minerals: grow crystals from a melt, ride the rock cycle, run a scratch test.
import { stage3d, C, clamp } from "../kit.js";

const MOHS = [
  ["Talc", 1, 1, "#e9f1ea"], ["Gypsum", 2, 3, "#f4efe4"], ["Calcite", 3, 9, "#f6e7c4"], ["Fluorite", 4, 21, "#b98be8"],
  ["Apatite", 5, 48, "#7fd1b0"], ["Orthoclase", 6, 72, "#f0b49a"], ["Quartz", 7, 100, "#f3f6fb"], ["Topaz", 8, 200, "#ffcf7a"],
  ["Corundum", 9, 400, "#ff6b7d"], ["Diamond", 10, 1500, "#cfefff"],
];
const TOOLS = [["fingernail", 2.5], ["copper coin", 3.5], ["window glass", 5.5], ["steel knife", 5.5], ["steel file", 6.5]];
const MINERALS = [
  ["quartz", "#ece8e0", 0.32], ["K-feldspar", "#e3a58c", 0.3], ["plagioclase", "#d9d5cc", 0.22], ["biotite mica", "#2b2521", 0.1], ["hornblende", "#3d4a3b", 0.06],
];

function sprite(THREE, str, color = "#f3ece0", h = 0.6) {
  const cv = document.createElement("canvas"), g = cv.getContext("2d");
  g.font = '600 44px "Inter Tight", system-ui, sans-serif';
  const w = Math.ceil(g.measureText(str).width) + 40; cv.width = w; cv.height = 64;
  g.font = '600 44px "Inter Tight", system-ui, sans-serif'; g.fillStyle = "rgba(8,26,32,.72)";
  g.beginPath(); g.roundRect(0, 4, w, 56, 28); g.fill(); g.fillStyle = color; g.textBaseline = "middle"; g.fillText(str, 20, 34);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false }));
  s.scale.set(h * w / 64, h, 1); s.renderOrder = 10; return s;
}

export default {
  id: "rocks",
  title: "Rocks & minerals",
  hook: "Every pebble you kick is a time capsule: some were melted, squeezed and buried for millions of years before reaching your shoe.",
  levels: {
    explorer: {
      story: [
        "Pick up any rock and you are holding a mix of tiny crystals called minerals. A mineral is a natural solid where the atoms line up in a neat, repeating pattern, like soldiers on parade. Salt is a mineral. So is the quartz in sand and the graphite in your pencil. Rocks are made of one or more minerals stuck together.",
        "Geologists sort rocks into three families. Igneous rocks form when hot melted rock, called magma or lava, cools and hardens. Sedimentary rocks form when sand, mud and shells settle in layers and slowly get glued together. Metamorphic rocks are rocks that got squeezed and heated deep underground until they changed into something new, without melting.",
        "Here is a neat trick. If magma cools slowly, deep underground, its crystals have lots of time to grow, so you get big sparkly grains like in granite. If lava cools fast at the surface, the crystals stay tiny. If it cools super fast, like lava hitting the sea, there is no time for crystals at all and you get black glass called obsidian.",
        "Rocks never stay the same forever. Rain and wind break them down, rivers carry the bits away, and the Earth's heat melts and remakes them. This never-ending recycling is called the rock cycle. The atoms in a beach pebble may once have been part of a mountain or a volcano.",
      ],
      analogy: "Making rocks is like making ice. Freeze water slowly in a quiet pond and you get big clear crystals. Freeze it fast and you get frosty little ones. Magma does exactly the same.",
      facts: [
        "Scientists have named about 6,000 different minerals, but just a handful make up most rocks.",
        "The oldest bits of Earth ever found are tiny zircon crystals from Australia, about 4.4 billion years old.",
        "Diamond and pencil graphite are both pure carbon. Only the way the atoms are arranged is different.",
        "Pumice is a volcanic rock so full of gas bubbles that it can float on water.",
      ],
      quiz: [
        { q: "Which family of rocks forms when magma or lava cools?", a: ["Sedimentary", "Igneous", "Metamorphic"], c: 1, why: "Igneous comes from the Latin word for fire. These rocks start out molten." },
        { q: "Magma cools very slowly deep underground. What kind of crystals form?", a: ["Big crystals", "No crystals at all", "Tiny crystals"], c: 0, why: "Slow cooling gives atoms time to join a few growing crystals, so they get big." },
        { q: "What is obsidian?", a: ["A soft rock made of shells", "A rock squeezed deep underground", "Volcanic glass from lava that cooled very fast"], c: 2, why: "Lava that cools in seconds or minutes has no time to build crystals, so it freezes as glass." },
      ],
    },
    builder: {
      story: [
        "A mineral has four defining features: it is natural, solid, has a definite chemical formula, and has an ordered internal crystal structure. Quartz is SiO₂, halite is NaCl, calcite is CaCO₃. Most of Earth's crust is made of silicates, minerals built from tiny pyramids of one silicon atom bonded to four oxygen atoms, linked together in chains, sheets or 3D frameworks.",
        "Geologists identify minerals by their properties. Hardness is measured with the Mohs scale from 1 (talc) to 10 (diamond): a harder mineral scratches a softer one. They also check lustre (glassy, metallic, dull), streak colour (the powder left on unglazed porcelain), cleavage (how it splits along flat planes), and density. Colour alone is unreliable because tiny impurities change it.",
        "Igneous rocks are named by grain size and chemistry. Granite and rhyolite have the same silica-rich chemistry, but granite cooled slowly underground (intrusive, coarse grains) while rhyolite erupted and cooled quickly (extrusive, fine grains). Basalt, the dark rock of the ocean floor, is the fine-grained twin of gabbro. Sedimentary rocks like sandstone, shale and limestone record ancient rivers, seas and reefs, and are where we find most fossils.",
        "Metamorphism happens roughly 10 to 30 km down, at temperatures of about 200 to 800 °C and high pressure. Shale turns into slate, then schist, then gneiss as conditions intensify. Limestone becomes marble. New minerals such as garnet grow, and flat minerals line up at right angles to the squeeze, giving the rock bands or a layered look called foliation.",
      ],
      analogy: "The Mohs scale is like a playground pecking order. Each mineral can push around everyone below it on the list, but gets pushed around by everyone above.",
      facts: [
        "Oxygen and silicon together make up about 75% of the mass of Earth's crust.",
        "Feldspar minerals are the most common group in the crust, making up roughly half of it.",
        "Quartz (hardness 7) is harder than window glass (about 5.5), which is why sand slowly frosts glass.",
        "Marble in ancient statues started out as limestone made from the skeletons of sea creatures.",
      ],
      maths: [["density ρ = mass / volume", "Quartz is about 2.65 g/cm³, pyrite about 5.0 g/cm³. Weighing a sample in air and in water gives you its density and helps identify it."]],
      quiz: [
        { q: "Granite and rhyolite have the same chemistry. Why do they look different?", a: ["Rhyolite contains fossils", "Granite cooled slowly underground, rhyolite cooled fast at the surface", "Granite was squeezed by mountains"], c: 1, why: "Same melt, different cooling rate: slow gives coarse crystals, fast gives fine ones." },
        { q: "A mineral scratches glass but not quartz. What is its Mohs hardness about?", a: ["Between 5.5 and 7", "Below 3", "Above 9"], c: 0, why: "It beats glass (about 5.5) but loses to quartz (7)." },
        { q: "What does limestone become after metamorphism?", a: ["Slate", "Basalt", "Sandstone", "Marble"], c: 3, why: "Heat and pressure recrystallise the calcite in limestone into interlocking grains of marble." },
      ],
    },
    scholar: {
      story: [
        "Crystal size is a competition between nucleation and growth. As a melt cools below its liquidus it becomes undercooled. The nucleation rate I rises steeply with undercooling, while the growth rate G rises more gently and then falls as the melt becomes viscous. Slow cooling keeps undercooling small, so few nuclei form and each grows large. Rapid quenching pushes past the window where either works, freezing the liquid as glass, a disordered solid with no long-range order.",
        "Magmas crystallise in a predictable order described by Bowen's reaction series. Olivine and calcium-rich plagioclase crystallise first at about 1200 °C, followed by pyroxene, amphibole, biotite, then sodium-rich plagioclase, K-feldspar and quartz near 650 to 750 °C. Removing early crystals (fractional crystallisation) drives the remaining melt towards higher silica, which is one way basaltic parent magmas produce granites.",
        "Metamorphic reactions are governed by thermodynamics. At each pressure and temperature, the stable mineral assemblage minimises the Gibbs free energy. The aluminosilicate polymorphs kyanite, andalusite and sillimanite share the formula Al₂SiO₅ but are stable in different P–T fields, so their presence in a rock acts as a built-in thermometer and barometer. Geothermobarometry combines such reactions to reconstruct the burial path of mountain belts.",
        "Sedimentary rocks are archives. Grain size records current energy, cross-bedding records flow direction, and isotopes in carbonates track ancient seawater and temperature. Radiometric dating uses decay such as ²³⁸U → ²⁰⁶Pb in zircon, a mineral that locks in uranium but rejects lead when it forms, giving ages with precision better than 0.1% for some rocks.",
      ],
      analogy: "Nucleation and growth are like a party where guests either start new conversation circles or join existing ones. If people arrive slowly, they join a few big circles. If a crowd floods in at once, hundreds of tiny circles appear.",
      facts: [
        "Silicates are classified by how their SiO₄ tetrahedra link: isolated (olivine), chains (pyroxene), double chains (amphibole), sheets (mica) and frameworks (quartz, feldspar).",
        "Zircon U–Pb dating uses two independent decay chains (²³⁸U and ²³⁵U), which lets geologists check whether a crystal has stayed closed.",
        "Natural glass is unstable over geological time and slowly devitrifies into crystals, so obsidian older than a few tens of millions of years is rare.",
      ],
      maths: [
        ["ΔG = ΔH − TΔS", "A mineral assemblage is stable where its Gibbs free energy is lowest. Reactions occur where ΔG of the reaction crosses zero."],
        ["N(t) = N₀·e^(−λt)  →  t = (1/λ)·ln(1 + D/P)", "Radiometric age from the ratio of daughter D to parent P atoms, with decay constant λ."],
        ["grain size ∝ (G / I)^(1/4)", "In nucleation-growth (JMAK/Avrami) models, the final grain size grows with the ratio of growth rate to nucleation rate."],
      ],
      quiz: [
        { q: "Why does very rapid quenching produce glass?", a: ["Glass is a high-pressure mineral", "The melt passes the temperature window for nucleation and growth before crystals can form", "Water dissolves the crystals"], c: 1, why: "Viscosity rises so fast that atoms cannot reorganise into a lattice." },
        { q: "Kyanite, andalusite and sillimanite are useful because they…", a: ["Are the main ore of iron", "Only form in meteorites", "Share one formula but are stable in different pressure–temperature fields"], c: 2, why: "Polymorphs act as a natural barometer and thermometer." },
        { q: "Which mineral crystallises first from a typical basaltic melt in Bowen's series?", a: ["Olivine", "Quartz", "Muscovite", "K-feldspar"], c: 0, why: "Olivine is at the high-temperature top of the discontinuous branch." },
      ],
    },
    frontier: {
      story: [
        "The most common mineral on Earth is one you will never hold. Bridgmanite, a dense magnesium silicate with a perovskite structure, makes up most of the lower mantle, roughly 38% of Earth's volume. It was only formally named in 2014 after being found in a shocked meteorite. In 2021 researchers reported davemaoite, a calcium silicate perovskite, trapped inside a diamond from the deep mantle, the first time it had been seen in nature.",
        "Diamonds are deep-Earth sample capsules. A ringwoodite inclusion reported in 2014 held about 1% water by weight, suggesting the transition zone between 410 and 660 km depth may store a large amount of water as hydrogen in minerals. How much, and whether this zone is wet everywhere, is still debated using seismic conductivity models and more inclusions.",
        "Mineralogy is going planetary and data-driven. Robert Hazen's mineral evolution framework shows how Earth's mineral diversity grew from about a dozen minerals in pre-solar dust to about 6,000 today, with roughly two-thirds linked to life and oxygen. Network analysis and machine learning on mineral databases are now used to predict where undiscovered minerals and ore deposits should occur. Returned samples add new chapters: Chang'e-5 lunar soil yielded the new mineral changesite-(Y), and NASA's OSIRIS-REx samples from asteroid Bennu revealed sodium-rich salts and phosphates formed from evaporating brines.",
        "Rocks are also part of the climate toolbox. In Iceland's CarbFix project, CO₂ dissolved in water and injected into basalt turned into carbonate minerals within about two years, far faster than expected. Enhanced rock weathering, spreading crushed basalt on farmland, is being field-tested to draw down CO₂, but measuring how much carbon is really locked away remains a hard open problem.",
      ],
      analogy: "A diamond with a mantle mineral inside is like a sealed bottle washed up from a sea no ship can reach. The message inside is tiny, but it is the only direct sample we have.",
      facts: [
        "The International Mineralogical Association approves on the order of 100 new mineral species every year.",
        "Bridgmanite only stays stable at pressures above about 24 GPa. Brought to the surface, it breaks down within seconds to hours unless locked inside something strong like a diamond.",
        "Of the roughly 6,000 known minerals, about a fifth are known from only one place on Earth.",
      ],
      maths: [
        ["Pressure at depth: P ≈ ρ·g·h", "At the 660 km boundary, P ≈ 24 GPa, about 240,000 times air pressure. Phase transitions there (ringwoodite → bridgmanite + ferropericlase) create the seismic discontinuity."],
        ["Clapeyron slope dP/dT = ΔS / ΔV", "The sign of the slope for mantle phase changes controls whether sinking slabs are helped or blocked at 410 and 660 km."],
      ],
      open: [
        "How much water is really stored in the mantle transition zone, and is it the same everywhere?",
        "Can machine-learning predictions of mineral occurrence reliably find new critical-mineral deposits for batteries and electronics?",
        "How permanent and how measurable is carbon locked away by enhanced rock weathering on farmland?",
        "What do Bennu and Ryugu salts tell us about liquid water and organic chemistry in the early Solar System?",
      ],
      quiz: [
        { q: "What is the most abundant mineral in Earth as a whole?", a: ["Quartz", "Bridgmanite", "Feldspar", "Olivine"], c: 1, why: "Bridgmanite dominates the lower mantle, the biggest layer by volume." },
        { q: "Why are mineral inclusions in diamonds so valuable to researchers?", a: ["They are the only way to date diamonds", "They preserve deep-mantle minerals that would otherwise break down at the surface", "They contain fossils"], c: 1, why: "The rigid diamond keeps inclusions near their original pressure." },
        { q: "What did the CarbFix project in Iceland show?", a: ["Granite melts at low temperature", "Diamonds form in basalt", "CO₂ injected into basalt can mineralise into carbonate within about two years"], c: 2, why: "Reactive basalt turned most of the injected carbon into stable minerals quickly." },
      ],
    },
  },
  sources: [
    ["USGS: What are igneous rocks?", "https://www.usgs.gov/faqs/what-are-igneous-rocks"],
    ["National Geographic: The rock cycle", "https://education.nationalgeographic.org/resource/rock-cycle/"],
    ["Britannica: Mohs hardness", "https://www.britannica.com/science/Mohs-hardness"],
    ["Tschauner et al. (2021), Discovery of davemaoite, Science", "https://www.science.org/doi/10.1126/science.abl8568"],
    ["Pearson et al. (2014), Hydrous mantle transition zone indicated by ringwoodite in diamond, Nature", "https://www.nature.com/articles/nature13080"],
    ["Matter et al. (2016), Rapid carbon mineralization (CarbFix), Science", "https://www.science.org/doi/10.1126/science.aad8132"],
    ["NASA: OSIRIS-REx Bennu sample findings", "https://science.nasa.gov/mission/osiris-rex/"],
    ["Hazen et al. (2008), Mineral evolution, American Mineralogist", "https://pubs.geoscienceworld.org/msa/ammin/article/93/11-12/1693/45213/Mineral-evolution"],
  ],

  model(host, level) {
    return stage3d(host, ({ THREE, scene, camera, controls, ui }) => {
      controls.autoRotateSpeed = 0.6;
      const views = [new THREE.Group(), new THREE.Group(), new THREE.Group()];
      views.forEach(g => scene.add(g));
      const read = ui.readout();
      const ctrlFor = [[], [], []];
      const grab = (v, fn) => { const r = fn(); ctrlFor[v].push(ui.el.lastElementChild); return r; };

      // ── View 0: crystals growing from a melt
      const n = 16, cell = 0.5, half = (n - 1) * cell / 2, total = n * n * n;
      const box = new THREE.InstancedMesh(new THREE.BoxGeometry(cell * 0.96, cell * 0.96, cell * 0.96), new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0.08 }), total);
      views[0].add(box);
      const melt = new THREE.Mesh(new THREE.BoxGeometry(n * cell, n * cell, n * cell), new THREE.MeshBasicMaterial({ color: "#ff7a2a", transparent: true, opacity: 0.35, depthWrite: false }));
      views[0].add(melt);
      const meltGlow = new THREE.PointLight("#ff8a3a", 6, 20); views[0].add(meltGlow);
      const vox = []; for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) for (let z = 0; z < n; z++) vox.push([x * cell - half, y * cell - half, z * cell - half]);
      let owner = new Int32Array(total), dist = new Float32Array(total), maxD = 1, grow = 0, nNuc = 10, glass = false, cool = 40;
      const m4 = new THREE.Matrix4(), col = new THREE.Color();
      const grainMin = [];
      function seed() {
        glass = cool > 93;
        nNuc = glass ? 0 : Math.round(2 + Math.pow(cool / 93, 2.4) * 420);
        const nuc = []; grainMin.length = 0;
        for (let i = 0; i < nNuc; i++) {
          let r = Math.random(), k = 0; while (k < MINERALS.length - 1 && r > MINERALS[k][2]) { r -= MINERALS[k][2]; k++; }
          nuc.push({ p: [(Math.random() - 0.5) * n * cell, (Math.random() - 0.5) * n * cell, (Math.random() - 0.5) * n * cell], k, shade: 0.85 + Math.random() * 0.3, aniso: [0.7 + Math.random() * 0.6, 0.7 + Math.random() * 0.6, 0.7 + Math.random() * 0.6] });
          grainMin.push(k);
        }
        maxD = 0;
        for (let i = 0; i < total; i++) {
          const v = vox[i];
          if (glass) { owner[i] = -1; dist[i] = Math.abs(v[0]) + Math.abs(v[1]) + Math.abs(v[2]); }
          else {
            let best = 1e9, bi = 0;
            for (let j = 0; j < nNuc; j++) { const q = nuc[j], dx = (v[0] - q.p[0]) * q.aniso[0], dy = (v[1] - q.p[1]) * q.aniso[1], dz = (v[2] - q.p[2]) * q.aniso[2], d = dx * dx + dy * dy + dz * dz; if (d < best) { best = d; bi = j; } }
            owner[i] = bi; dist[i] = Math.sqrt(best);
            const q = nuc[bi]; col.set(MINERALS[q.k][1]).multiplyScalar(q.shade * (0.94 + Math.random() * 0.08));
          }
          if (glass) col.set("#14121a").offsetHSL(0, 0, Math.random() * 0.04);
          box.setColorAt(i, col);
          if (dist[i] > maxD) maxD = dist[i];
        }
        box.instanceColor.needsUpdate = true; grow = 0;
      }
      const RANGE = [[15, "slow: deep underground, over 100,000s of years"], [45, "medium: a shallow intrusion"], [75, "fast: lava flow at the surface"], [93, "very fast: thin lava, quick chill"], [101, "instant: lava hits the sea"]];
      grab(0, () => ui.slider("Cooling speed", 0, 100, 1, cool, v => { cool = v; return RANGE.find(r => v < r[0])[1]; }));
      grab(0, () => ui.button("Cool the magma again", () => seed()));
      let lastCool = cool;

      // ── View 1: the rock cycle
      const NODES = {
        igneous: [-3.4, -1.6, 0], sedimentary: [3.4, -1.6, 0], metamorphic: [0, 3.2, 0], magma: [0, -0.2, 0],
      };
      const rockMeshes = {};
      const ign = new THREE.Mesh(new THREE.IcosahedronGeometry(0.95, 1), new THREE.MeshStandardMaterial({ color: "#5a5653", roughness: 0.8, flatShading: true }));
      const sed = new THREE.Group(); ["#d8b47a", "#b98b55", "#e3c992", "#a87745", "#d1a96e"].forEach((c, i) => { const s = new THREE.Mesh(new THREE.BoxGeometry(2, 0.28, 1.4), new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 })); s.position.y = i * 0.29 - 0.6; s.position.x = Math.sin(i) * 0.08; sed.add(s); });
      const met = new THREE.Group(); for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.TorusGeometry(0.75 - i * 0.02, 0.07, 8, 40, Math.PI * 1.3), new THREE.MeshStandardMaterial({ color: i % 2 ? "#e7b3ff" : "#6b5a7a", roughness: 0.5 })); s.position.z = i * 0.16 - 0.4; s.rotation.z = 0.3 + i * 0.05; met.add(s); }
      const mag = new THREE.Mesh(new THREE.SphereGeometry(0.8, 32, 24), new THREE.MeshStandardMaterial({ color: "#ff6a1a", emissive: "#ff4a00", emissiveIntensity: 1.4, roughness: 0.4 }));
      Object.entries({ igneous: ign, sedimentary: sed, metamorphic: met, magma: mag }).forEach(([k, m]) => { m.position.set(...NODES[k]); views[1].add(m); rockMeshes[k] = m; });
      const NAMES = { igneous: "Igneous", sedimentary: "Sedimentary", metamorphic: "Metamorphic", magma: "Magma" };
      Object.entries(NODES).forEach(([k, p]) => { const s = sprite(THREE, NAMES[k], k === "magma" ? "#ffb48a" : "#f3ece0", 0.5); s.position.set(p[0], p[1] + (k === "magma" ? -1.3 : 1.45), p[2]); views[1].add(s); });
      const PATHS = [
        ["igneous", "sedimentary", "weather"], ["metamorphic", "sedimentary", "weather"], ["igneous", "metamorphic", "squeeze"], ["sedimentary", "metamorphic", "squeeze"],
        ["igneous", "magma", "melt"], ["sedimentary", "magma", "melt"], ["metamorphic", "magma", "melt"], ["magma", "igneous", "cool"],
      ];
      const PCOL = { weather: C.sky, squeeze: C.lilac, melt: C.coral, cool: C.gold };
      const curves = PATHS.map(([a, b, kind], i) => {
        const A = new THREE.Vector3(...NODES[a]), B = new THREE.Vector3(...NODES[b]);
        const mid = A.clone().add(B).multiplyScalar(0.5); const off = new THREE.Vector3(-(B.y - A.y), B.x - A.x, 0).normalize().multiplyScalar(0.6);
        mid.add(off); mid.z += (i % 2 ? 0.6 : -0.6);
        const cv = new THREE.QuadraticBezierCurve3(A, mid, B);
        const tube = new THREE.Mesh(new THREE.TubeGeometry(cv, 40, 0.025, 6), new THREE.MeshBasicMaterial({ color: PCOL[kind], transparent: true, opacity: 0.35 }));
        views[1].add(tube);
        const dots = []; for (let j = 0; j < 5; j++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: PCOL[kind] })); views[1].add(d); dots.push(d); }
        return { a, b, kind, cv, tube, dots };
      });
      const token = new THREE.Mesh(new THREE.OctahedronGeometry(0.28), new THREE.MeshStandardMaterial({ color: C.gold, emissive: "#ffb300", emissiveIntensity: 0.8 }));
      views[1].add(token);
      let state = "igneous", trip = null, cycleMsg = "";
      token.position.set(...NODES.igneous).add(new THREE.Vector3(0, 0, 1.2));
      const COND = [
        { weather: "Rain, ice and wind break it into grains. Rivers carry them to the sea where they settle in layers and harden.", squeeze: "Buried deep, heat and pressure slowly change its minerals without melting it.", melt: "It sinks deep enough to melt into magma.", cool: "The magma cools and crystals grow. It is igneous rock again." },
        { weather: "Weathering and erosion, then deposition, compaction and cementation. Sand becomes sandstone over thousands to millions of years.", squeeze: "Metamorphism at about 200 to 800 °C and 10 to 30 km depth. New minerals like garnet and mica grow.", melt: "Partial melting begins around 650 °C for wet granite rock, about 1,100 °C for dry basalt.", cool: "Crystallisation: slow cooling underground gives granite, fast cooling at the surface gives basalt or rhyolite." },
        { weather: "Chemical weathering: feldspar + CO₂-rich water → clay + dissolved ions. The ions end up building limestone in the sea.", squeeze: "Reactions move to the minimum Gibbs free energy assemblage for the new P–T, e.g. shale → slate → schist → gneiss.", melt: "Melting is promoted by heat, decompression (at ridges) or added water (above subduction zones), which lowers the solidus.", cool: "Bowen's series: olivine and pyroxene first, then amphibole, mica, feldspar and finally quartz." },
        { weather: "Silicate weathering is Earth's long-term thermostat: it pulls CO₂ from the air over ~100,000-year timescales.", squeeze: "Ultra-high-pressure rocks with coesite and microdiamond show crust can be dragged below 100 km and return.", melt: "Subducting slabs carry water and carbon into the mantle; how much returns via volcanoes is still uncertain.", cool: "Crystal zoning and diffusion profiles record how long magma sat in storage before eruption, often months to millennia." },
      ];
      function go(kind) {
        if (trip) return;
        const p = curves.find(c => c.a === state && c.kind === kind);
        if (!p) {
          cycleMsg = kind === "cool" ? "Only magma can cool into new igneous rock. Melt your rock first." : state === "magma" ? "Magma has to cool and harden before anything else can happen to it." : kind === "weather" && state === "sedimentary" ? "It is already sedimentary. Try squeezing it or melting it." : kind === "squeeze" && state === "metamorphic" ? "It is already metamorphic. More squeezing just makes it a higher grade. Try melting or weathering it." : "That can't happen from here.";
          return;
        }
        trip = { p, t: 0 }; cycleMsg = COND[level][kind];
      }
      grab(1, () => ui.button("Weather it", () => go("weather")));
      grab(1, () => ui.button("Squeeze & heat", () => go("squeeze")));
      grab(1, () => ui.button("Melt it", () => go("melt")));
      grab(1, () => ui.button("Cool it", () => go("cool")));

      // ── View 2: scratch test
      const bars = [];
      MOHS.forEach(([name, , , c], i) => {
        const m = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1, 6), new THREE.MeshStandardMaterial({ color: c, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.92, emissive: c, emissiveIntensity: 0.05 }));
        m.position.x = (i - 4.5) * 1.05; views[2].add(m);
        const s = sprite(THREE, name, "#f3ece0", 0.36); views[2].add(s);
        bars.push({ m, s });
      });
      let mine = 3, tool = 7, trueScale = false;
      grab(2, () => ui.slider("Your mineral", 1, 10, 1, mine, v => { mine = v; return MOHS[v - 1][0]; }));
      grab(2, () => ui.slider("Scratch it with", 1, 10, 1, tool, v => { tool = v; return MOHS[v - 1][0]; }));
      if (level >= 1) grab(2, () => ui.toggle(["Mohs number", "True hardness"], i => { trueScale = i === 1; }));
      const heights = MOHS.map(() => 1);

      // ── switching views
      let view = 0;
      const CAM = [[[9, 7, 11], [0, 0, 0]], [[0, 0.8, 11], [0, 0.6, 0]], [[0, 3, 12], [0, 2, 0]]];
      ui.toggle(["Grow crystals", "Rock cycle", "Scratch test"], i => {
        view = i; views.forEach((g, j) => (g.visible = i === j));
        ctrlFor.forEach((els, j) => els.forEach(e => (e.style.display = j === i ? "" : "none")));
        camera.position.set(...CAM[i][0]); controls.target.set(...CAM[i][1]);
        controls.autoRotate = i === 0 && !matchMedia("(prefers-reduced-motion: reduce)").matches;
      });
      // put the view toggle first in the bar
      ui.el.prepend(ui.el.lastElementChild);
      seed();

      return (t, dt) => {
        if (view === 0) {
          if (cool !== lastCool) { lastCool = cool; seed(); }
          grow = Math.min(maxD * 1.02, grow + dt * maxD / 4.5);
          let filled = 0;
          for (let i = 0; i < total; i++) {
            const on = dist[i] <= grow;
            const s = on ? 1 : 0;
            if (on) filled++;
            m4.makeScale(s, s, s).setPosition(vox[i][0], vox[i][1], vox[i][2]); box.setMatrixAt(i, m4);
          }
          box.instanceMatrix.needsUpdate = true;
          const frac = filled / total;
          melt.material.opacity = 0.38 * (1 - frac) + 0.02; meltGlow.intensity = 8 * (1 - frac);
          melt.visible = frac < 0.995;
          const rock = glass ? "Obsidian (volcanic glass)" : cool < 45 ? "Granite" : cool < 75 ? "Microgranite / porphyry" : "Rhyolite";
          const grainMM = glass ? 0 : 80 / Math.cbrt(nNuc);
          let s = glass ? `No crystals at all: the lava froze before atoms could line up. You made <b>${rock}</b>.` : `<b>${nNuc}</b> crystals growing. Rock: <b>${rock}</b>. ${cool < 45 ? "Slow cooling = big crystals." : "Faster cooling = more, smaller crystals."}`;
          if (!glass) s += ` &nbsp; ${MINERALS.map(m => `<i style="background:${m[1]}"></i>${m[0]}`).join(" &nbsp; ")}`;
          if (level >= 1 && !glass) s += `<br>Block is 8 cm across, so the average crystal is about <b>${grainMM < 10 ? grainMM.toFixed(1) : Math.round(grainMM)} mm</b>. ${Math.round(frac * 100)}% solid.`;
          if (level >= 2) s += `<br>Grain size ∝ (G/I)^¼: faster cooling means more undercooling, so the nucleation rate I rises much faster than the growth rate G.`;
          if (level >= 3) s += `<br>Research use: crystal size distributions and diffusion zoning in real crystals act as clocks for how long magma was stored before eruption.`;
          read.innerHTML = s;
        } else if (view === 1) {
          mag.scale.setScalar(1 + Math.sin(t * 3) * 0.04);
          ign.rotation.y += dt * 0.3; sed.rotation.y += dt * 0.25; met.rotation.y += dt * 0.2;
          curves.forEach(c => {
            const hot = trip && trip.p === c;
            c.tube.material.opacity = hot ? 0.9 : 0.28;
            c.dots.forEach((d, j) => { const u = ((t * (hot ? 0.6 : 0.15)) + j / 5) % 1; d.position.copy(c.cv.getPoint(u)); d.scale.setScalar(hot ? 1.6 : 1); });
          });
          if (trip) {
            trip.t += dt / 2.2; const u = clamp(trip.t, 0, 1), e = u * u * (3 - 2 * u);
            token.position.copy(trip.p.cv.getPoint(e)).add(new THREE.Vector3(0, 0, 1.2 * (1 - Math.sin(e * Math.PI) * 0.3)));
            if (u >= 1) { state = trip.p.b; trip = null; }
          } else token.position.set(...NODES[state]).add(new THREE.Vector3(Math.sin(t * 2) * 0.1, Math.cos(t * 2) * 0.1, 1.2));
          token.rotation.y += dt * 2;
          read.innerHTML = `Your rock is now <b>${NAMES[state].toLowerCase()}${state === "magma" ? "" : " rock"}</b>. ${cycleMsg || "Press a button to send it around the cycle."}`;
        } else {
          bars.forEach((b, i) => {
            const target = trueScale ? 0.4 + Math.log10(MOHS[i][2]) * 2.4 : 0.4 + MOHS[i][1] * 0.75;
            heights[i] += (target - heights[i]) * Math.min(1, dt * 5);
            b.m.scale.y = heights[i]; b.m.position.y = heights[i] / 2;
            b.s.position.set(b.m.position.x, heights[i] + 0.45, 0);
            const sel = i === mine - 1 || i === tool - 1;
            b.m.material.emissiveIntensity = sel ? 0.55 + Math.sin(t * 5) * 0.15 : 0.04;
            b.m.position.z = sel ? 0.5 : 0; b.s.position.z = b.m.position.z;
          });
          const [mn, mh, ma] = MOHS[mine - 1], [tn, th, ta] = MOHS[tool - 1];
          const res = th > mh ? `<b>${tn}</b> (${th}) scratches <b>${mn}</b> (${mh}).` : th < mh ? `<b>${tn}</b> (${th}) is too soft. It just leaves powder on <b>${mn}</b> (${mh}).` : `Same hardness: they barely scratch each other.`;
          const beats = TOOLS.filter(([, h]) => h > mh).map(([n2]) => n2);
          let s = res + ` &nbsp; Everyday test: ${beats.length ? `a ${beats[0]} can scratch ${mn}.` : `nothing in your kitchen can scratch ${mn}.`}`;
          if (level >= 1) s += `<br>${trueScale ? `True (absolute) hardness: ${mn} ≈ ${ma}, ${tn} ≈ ${ta} on a scale where quartz = 100. Bars use a log scale: diamond is about 4× harder than corundum, even though Mohs says 10 vs 9.` : `Mohs is a ranking, not a measurement. Switch to true hardness to see how uneven the steps are.`}`;
          if (level >= 2) s += `<br>Hardness reflects bond strength and density: diamond's 3D network of short covalent C–C bonds beats corundum's ionic–covalent Al–O lattice.`;
          if (level >= 3) s += `<br>Frontier: materials scientists search for superhard phases (e.g. boron nitride, carbon nitrides, lonsdaleite in meteorite impacts) using machine-learned models of bonding.`;
          read.innerHTML = s;
        }
      };
    }, { cam: [9, 7, 11] });
  },
};
