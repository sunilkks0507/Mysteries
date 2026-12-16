// Plate tectonics & volcanoes: a living slab of crust you can pull apart, crash together or slide past.
import { stage3d, C, clamp } from "../kit.js";

function sprite(THREE, str, color = "#f3ece0", h = 0.55) {
  const cv = document.createElement("canvas"), g = cv.getContext("2d");
  g.font = '600 44px "Inter Tight", system-ui, sans-serif';
  const w = Math.ceil(g.measureText(str).width) + 40; cv.width = w; cv.height = 64;
  g.font = '600 44px "Inter Tight", system-ui, sans-serif'; g.fillStyle = "rgba(8,26,32,.72)";
  g.beginPath(); g.roundRect(0, 4, w, 56, 28); g.fill(); g.fillStyle = color; g.textBaseline = "middle"; g.fillText(str, 20, 34);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false }));
  s.scale.set(h * w / 64, h, 1); s.renderOrder = 10; return s;
}

// a canvas texture painted by fn(g, w, h)
function paint(THREE, w, h, fn, wrap = true) {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h; fn(cv.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  if (wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
function speckle(g, w, h, base, cols, n) {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; g.globalAlpha = 0.25 + Math.random() * 0.5; const r = 1 + Math.random() * 3; g.fillRect(Math.random() * w, Math.random() * h, r, r); }
  g.globalAlpha = 1;
}

export default {
  id: "tectonics",
  title: "Plate tectonics & volcanoes",
  hook: "The ground under your feet is riding on a giant cracked shell that moves about as fast as your fingernails grow.",
  levels: {
    explorer: {
      story: [
        "Earth's outer skin is not one solid piece. It is cracked into about a dozen huge slabs called plates, plus many smaller ones. They fit together like the pieces of a broken eggshell. Continents and oceans sit on top of these plates and ride along with them.",
        "The plates float on a layer of hot rock that is solid but can flow very, very slowly, like thick toffee. Heat from deep inside the Earth keeps that rock churning, and the plates get carried along. They move only a few centimetres a year, but over millions of years that adds up to thousands of kilometres.",
        "Most of the action happens where plates meet. Where they pull apart, hot melted rock wells up and makes new sea floor. Where they push together, one plate can slide under the other, which builds mountains and volcanoes. Where they grind past each other, they get stuck and then suddenly slip, and that sudden jolt is an earthquake.",
        "That is why volcanoes and earthquakes are not spread out randomly. Most of them line up along plate edges. The biggest line circles the Pacific Ocean and is called the Ring of Fire.",
      ],
      analogy: "Imagine crackers floating on a pot of thick, slowly bubbling porridge. The crackers bump, scrape and slide over each other as the porridge churns underneath. The crackers are the plates, and the porridge is the hot rock of the mantle.",
      facts: [
        "About 200 million years ago all the continents were joined in one supercontinent called Pangaea.",
        "The Atlantic Ocean gets a few centimetres wider every year.",
        "Mount Everest is still growing, because India keeps pushing into Asia.",
        "There are around 1,350 volcanoes on land that could erupt again.",
      ],
      quiz: [
        { q: "How fast do tectonic plates usually move?", a: ["A few centimetres a year", "A few metres a day", "About 1 kilometre a year"], c: 0, why: "Plates move a few centimetres a year, roughly as fast as fingernails grow." },
        { q: "What happens where two plates pull apart under the ocean?", a: ["The ocean dries up", "New sea floor is made from rising magma", "A mountain range always forms"], c: 1, why: "Magma rises into the gap, cools and becomes brand new ocean floor." },
        { q: "What causes most earthquakes?", a: ["Thunder", "The Moon pulling on rocks", "Plates that get stuck and then suddenly slip"], c: 2, why: "Stress builds while the plate edges are locked, then releases all at once." },
      ],
    },
    builder: {
      story: [
        "The rigid outer shell is called the lithosphere: the crust plus the very top of the mantle, about 100 km thick under continents and thinner under young ocean floor. Beneath it is the asthenosphere, a hotter, weaker zone where rock creeps. Plates are pieces of lithosphere sliding over the asthenosphere.",
        "There are three kinds of plate boundary. At divergent boundaries, like the Mid-Atlantic Ridge, plates spread apart and basalt magma fills the crack. At convergent boundaries, plates collide. If one is dense oceanic lithosphere, it sinks under the other in a process called subduction, leaving a deep trench, like the Mariana Trench at almost 11 km deep. At transform boundaries, like the San Andreas Fault, plates slide sideways past each other.",
        "Subduction feeds volcanoes. The sinking plate carries water locked inside its minerals. At around 100 km depth that water is squeezed out into the hot mantle above, and water lowers the melting point of rock. The new magma rises and builds a chain of volcanoes such as the Andes, Japan or the Cascades. Where two continents collide, neither sinks easily, so the crust crumples upward into ranges like the Himalayas.",
        "Earthquake size is measured on the moment magnitude scale. Each step up means about 32 times more energy, so a magnitude 7 releases about 1,000 times more energy than a magnitude 5. The largest ever recorded was the magnitude 9.5 Chile earthquake of 1960, on a subduction zone.",
      ],
      analogy: "A subducting plate is like a wet towel being pushed under a hot iron. As it goes in, steam comes out. In the Earth, that 'steam' is water escaping the sinking plate, and it helps melt the rock above into magma.",
      facts: [
        "Spreading speeds range from about 2.5 cm/yr at the Mid-Atlantic Ridge to over 15 cm/yr at parts of the East Pacific Rise.",
        "The oldest ocean floor is only about 180 million years old, because older floor has been recycled by subduction.",
        "Continental crust can be over 4 billion years old.",
        "About 80% of the world's largest earthquakes happen around the Pacific Ring of Fire.",
      ],
      maths: [["distance = speed × time: 5 cm/yr × 1,000,000 yr = 50 km", "Small speeds over geological time make whole oceans open and close."]],
      quiz: [
        { q: "What is the lithosphere?", a: ["The liquid outer core", "The rigid crust plus uppermost mantle", "The layer of air above the oceans"], c: 1, why: "The lithosphere is the stiff outer shell that is broken into plates." },
        { q: "Why does subduction create magma?", a: ["Friction melts the whole plate", "Water released from the sinking plate lowers the mantle's melting point", "The core touches the crust"], c: 1, why: "Adding water lowers the melting temperature of mantle rock, a process called flux melting." },
        { q: "About how much more energy does a magnitude 7 earthquake release than a magnitude 5?", a: ["2 times", "64 times", "About 1,000 times"], c: 2, why: "Each magnitude step is about 32 times the energy, and 32 × 32 ≈ 1,000." },
      ],
    },
    scholar: {
      story: [
        "Plate tectonics joined three lines of evidence in the 1960s. Wegener's continental drift explained matching coastlines and fossils but lacked a mechanism. Seafloor mapping then revealed mid-ocean ridges, and magnetometers towed behind ships found stripes of normal and reversed magnetism lying symmetrically either side of them. Vine, Matthews and Morley realised the stripes are a tape recording of Earth's field reversals, frozen into new crust as it spreads. Global seismology then showed earthquakes outline the plates, and dipping bands of deep quakes, Wadati–Benioff zones, trace slabs sinking up to 700 km.",
        "What drives the plates? The mantle convects because it is heated from below and within and cooled from above. Its Rayleigh number, a measure of how strongly buoyancy beats viscosity, is around 10⁷, far above the threshold for convection. But plates are not just passengers. Slab pull, the weight of cold dense lithosphere sinking at trenches, is the dominant force, which is why plates attached to big slabs, like the Pacific, move fastest. Ridge push, from elevated hot ridges sliding downhill, adds a smaller contribution.",
        "Oceanic lithosphere behaves like a cooling plate. As it moves away from the ridge it loses heat, thickens and becomes denser, so the seafloor deepens with age. The half-space cooling model predicts depth growing with the square root of age, and heat flow falling as one over the square root of age, a fit that works well out to about 80 million years. After roughly 10 to 20 million years, old lithosphere becomes denser than the mantle beneath it, which is why it is ready to sink.",
        "Volcanism comes in three settings: decompression melting at ridges and hotspots, where mantle rises and melts as pressure drops; flux melting above subduction zones; and heat transfer melting crust. Explosivity depends mainly on magma viscosity and dissolved gas. Silica-rich, water-rich arc magmas trap bubbles until they burst, giving eruptions like Pinatubo in 1991, while runny basalts at Hawaii or Iceland erupt more gently.",
      ],
      analogy: "Seafloor magnetic stripes are like a barcode printed by a conveyor belt. Each time Earth's magnetic field flips, the printer switches colour, and the ridge feeds the tape out symmetrically on both sides.",
      facts: [
        "Mantle viscosity is around 10²¹ pascal-seconds, about 10²⁴ times thicker than honey, yet it flows over millions of years.",
        "The last full magnetic reversal, the Brunhes–Matuyama, was about 780,000 years ago.",
        "Slabs can sink through the 660 km boundary and pile up near the core–mantle boundary 2,900 km down.",
        "The Pacific Plate moves northwest at about 7 to 10 cm per year.",
      ],
      maths: [
        ["d(t) ≈ 2500 + 350·√t   (metres, t in millions of years)", "Seafloor depth grows with the square root of age as the plate cools and contracts."],
        ["q(t) ∝ k·ΔT / √(π·κ·t)", "Heat flow out of the seafloor falls as 1/√age (κ is thermal diffusivity)."],
        ["Ra = ρ·g·α·ΔT·D³ / (κ·η)", "Rayleigh number: when buoyancy beats viscosity η and diffusion κ by far, the mantle convects."],
        ["M₀ = μ·A·D,   Mw = (2/3)·(log₁₀M₀ − 9.1)", "Seismic moment from rigidity μ, fault area A and slip D; moment magnitude from M₀ in N·m."],
      ],
      quiz: [
        { q: "Why are seafloor magnetic stripes symmetric about ridges?", a: ["New crust records the field as it forms and spreads out equally on both sides", "Earth's magnetic field is stronger at ridges", "The Moon magnetises the ocean floor"], c: 0, why: "Each stripe is crust that cooled during one polarity interval, then split and moved both ways." },
        { q: "Which force is generally thought to drive plates most strongly?", a: ["Ridge push", "Tidal drag", "Slab pull"], c: 2, why: "Cold dense slabs sinking at subduction zones pull the plates behind them." },
        { q: "In the half-space cooling model, how does seafloor depth change with age t?", a: ["Linearly with t", "As √t", "As t²"], c: 1, why: "Thermal contraction scales with the thickness of the cooled layer, which grows as √(κt)." },
      ],
    },
    frontier: {
      story: [
        "When did plate tectonics begin? Estimates span almost 4 billion years. Zircon crystals from Jack Hills, Australia, preserve hints of water and crust recycling over 4 billion years ago, while others argue for a 'stagnant lid' early Earth with plate tectonics switching on gradually between about 3.2 and 2.5 billion years ago, or even as late as 1 billion years ago. The answer matters because plate tectonics regulates the carbon cycle and may be a key ingredient for long-term habitability, and no other known planet clearly has it.",
        "How do new subduction zones start? Old lithosphere is strong, so breaking it is hard. Proposed triggers include spontaneous foundering of old plates, forced collapse when one plate is pushed into another, and subduction 'invading' a new ocean from a neighbour. In 2024 a modelling study argued that the Gibraltar arc is slowly creeping westward and may eventually start a subduction zone in the Atlantic, a rare look at how a new ring of fire might be born, over tens of millions of years.",
        "The deep interior is still being mapped. Seismic tomography reveals two continent-sized regions of slow seismic waves at the base of the mantle, under Africa and the Pacific, called large low-shear-velocity provinces. Their origin is open: piles of ancient subducted crust, primordial material, or, as a 2023 Nature paper proposed, remnants of Theia, the body that hit Earth to form the Moon. Even the inner core is surprising: studies in 2023 and 2024 using repeating earthquakes suggested the inner core's rotation relative to the mantle slowed and began to lag around 2009 to 2010, and in 2025 the same group reported its surface seems to change shape. These results are still debated.",
        "Volcano science is being transformed by satellites and machine learning. InSAR satellites measure ground swelling of millimetres, dense seismic and GPS networks track magma, and machine learning now detects many more small earthquakes than human analysts could. The 2022 Hunga Tonga–Hunga Haʻapai eruption was the most powerful atmospheric explosion recorded by modern instruments, launched pressure waves that circled the globe several times, and injected so much water vapour into the stratosphere that it raised its water content by about 10%. Forecasting when and how big an eruption will be remains unsolved.",
      ],
      analogy: "Starting a new subduction zone is like trying to tear a thick sheet of rubber: once a tear exists it spreads easily, but making the first rip takes enormous force. Geologists are still arguing about what makes the first rip.",
      facts: [
        "There are earthquakes as deep as about 700 km, where rocks should be too hot and pressurised to break normally. Their mechanism is still debated.",
        "Seismic waves crossing the inner core travel faster along the rotation axis, a puzzle called inner-core anisotropy.",
        "Venus is about Earth's size but shows no clear global plate tectonics, a natural experiment in why planets differ.",
        "The 2023 Türkiye–Syria earthquakes ruptured roughly 350 km of faults in two main shocks hours apart.",
      ],
      maths: [
        ["log₁₀N(≥M) = a − b·M,   b ≈ 1", "Gutenberg–Richter law: each magnitude step up makes earthquakes about 10 times rarer. Changes in b are studied as possible stress indicators."],
        ["E ≈ 10^(1.5·Mw + 4.8) J", "Radiated seismic energy rises about 32 times per magnitude unit."],
        ["τ ≈ η / (Δρ·g·L)", "Viscous relaxation time, used with post-glacial rebound and post-seismic GPS data to infer mantle viscosity."],
      ],
      open: [
        "When and how did plate tectonics start on Earth, and why doesn't Venus have it?",
        "How do new subduction zones initiate in strong, old lithosphere?",
        "What are the large low-shear-velocity provinces, and do they anchor mantle plumes?",
        "Does the inner core really change its rotation and shape, and what does that mean for the geodynamo?",
        "Can eruption size and timing ever be reliably forecast?",
      ],
      quiz: [
        { q: "What did a 2023 Nature study propose for the origin of the large low-shear-velocity provinces?", a: ["Melted ice from comets", "Remnants of Theia, the Moon-forming impactor", "Pockets of liquid iron from the core"], c: 1, why: "The authors argued dense Theian mantle could have sunk and survived at the base of Earth's mantle." },
        { q: "What does the Gutenberg–Richter b-value of about 1 imply?", a: ["Each magnitude step is about 10 times rarer", "All magnitudes are equally common", "Big quakes are more common than small ones"], c: 0, why: "log₁₀N falls by b per unit magnitude, so a factor of 10 per step when b = 1." },
        { q: "What was unusual about the 2022 Hunga Tonga eruption's effect on the stratosphere?", a: ["It removed all stratospheric ozone", "It cooled the planet by 3 °C", "It injected enough water vapour to raise stratospheric water by about 10%"], c: 2, why: "The submarine blast lofted huge amounts of seawater as vapour, rather than the usual sulfur-heavy plume." },
      ],
    },
  },
  sources: [
    ["USGS: Understanding plate motions", "https://pubs.usgs.gov/gip/dynamic/understanding.html"],
    ["USGS: This Dynamic Earth (plate tectonics primer)", "https://pubs.usgs.gov/gip/dynamic/dynamic.html"],
    ["Smithsonian Global Volcanism Program", "https://volcano.si.edu/"],
    ["Britannica: Plate tectonics", "https://www.britannica.com/science/plate-tectonics"],
    ["Yuan et al. 2023, Moon-forming impactor as a source of Earth's basal mantle anomalies (Nature)", "https://www.nature.com/articles/s41586-023-06589-1"],
    ["Wang et al. 2024, Inner core backtracking by seismic waveform change reversals (Nature)", "https://www.nature.com/articles/s41586-024-07536-4"],
    ["NASA Earth Observatory: Hunga Tonga–Hunga Haʻapai eruption", "https://earthobservatory.nasa.gov/images/149474/hunga-tonga-hunga-haapai-erupts"],
    ["USGS: Earthquake magnitude, energy release and shaking intensity", "https://www.usgs.gov/programs/earthquake-hazards/earthquake-magnitude-energy-release-and-shaking-intensity"],
  ],

  model(host, level) {
    return stage3d(host, ({ THREE, scene, camera, controls, ui }) => {
      camera.position.set(0, 7, 14); controls.target.set(0, -1, 0); controls.autoRotateSpeed = 0.5;
      const W = 6, Dz = 6, read = ui.readout();
      const g = new THREE.Group(); scene.add(g);

      // ── textures
      const rockTex = paint(THREE, 256, 256, (c, w, h) => speckle(c, w, h, "#4a5563", ["#2c3440", "#6d7888", "#3a4150"], 2600));
      const landTex = paint(THREE, 256, 256, (c, w, h) => speckle(c, w, h, "#6d7340", ["#8a8a52", "#4f5a30", "#9b8a62"], 2600));
      const stripes = []; { let x = 0; while (x < 512) { const wd = 10 + Math.random() * 46; stripes.push([x, wd]); x += wd; } }
      const stripeTex = paint(THREE, 512, 8, (c, w, h) => { stripes.forEach(([x, wd], i) => { c.fillStyle = i % 2 ? "#e9e2d2" : "#1c2530"; c.fillRect(x, 0, wd + 1, h); }); });
      const ageTex = paint(THREE, 256, 8, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, "#ff3d2e"); gr.addColorStop(0.3, "#ffb13b"); gr.addColorStop(0.55, "#8be08b"); gr.addColorStop(0.8, "#3f8fd9"); gr.addColorStop(1, "#4b3aa8"); c.fillStyle = gr; c.fillRect(0, 0, w, h); }, false);
      const sideTex = (crust) => paint(THREE, 64, 256, (c, w, h) => { const k = h * crust; c.fillStyle = "#7a6a58"; c.fillRect(0, 0, w, k); c.fillStyle = "#4a3b33"; c.fillRect(0, k, w, h - k); c.fillStyle = "rgba(0,0,0,.25)"; c.fillRect(0, k - 2, w, 3); }, false);

      // ── asthenosphere
      const astheno = new THREE.Mesh(new THREE.BoxGeometry(W * 2, 3.2, Dz), new THREE.MeshStandardMaterial({ color: "#a8442a", emissive: "#5a1a0a", roughness: 0.9, transparent: true, opacity: 0.55, depthWrite: false }));
      astheno.position.y = -3.1; scene.add(astheno);
      const asthLab = sprite(THREE, "asthenosphere (hot, slowly flowing rock)", "#ffb08a"); asthLab.position.set(-3.2, -4.2, Dz / 2 + 0.2); scene.add(asthLab);

      // ── plates are rebuilt when the boundary type changes
      const mats = [];
      function plateBox(len, thick, topMap, crust) {
        const side = new THREE.MeshStandardMaterial({ map: sideTex(crust), roughness: 0.9 });
        topMap.needsUpdate = true;
        const top = new THREE.MeshStandardMaterial({ map: topMap, roughness: 0.85 });
        const dark = new THREE.MeshStandardMaterial({ color: "#3a2e28", roughness: 1 });
        const m = new THREE.Mesh(new THREE.BoxGeometry(len, thick, Dz), [dark, dark, top, dark, side, side]);
        mats.push(top); return m;
      }
      let mode = 0, speed = 5, colorBy = 0;
      let movers = [];          // {tex, axis, dir}
      let boundaryParts = new THREE.Group(); g.add(boundaryParts);
      let lava = null, magma = null, labels = [];
      const quakeRing = new THREE.RingGeometry(0.85, 1, 40);
      const quakes = [];
      for (let i = 0; i < 24; i++) { const m = new THREE.Mesh(quakeRing, new THREE.MeshBasicMaterial({ color: C.gold, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.visible = false; scene.add(m); quakes.push({ m, life: 0, max: 1, M: 4 }); }
      const deepQ = new THREE.InstancedMesh(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshBasicMaterial({ color: C.gold, transparent: true, opacity: 0.9 }), 40);
      deepQ.count = 0; scene.add(deepQ);
      const deepList = [];
      const tally = [0, 0, 0, 0]; // M>=4,5,6,7

      function particles(n, color, size) {
        const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
        const p = new THREE.Points(geo, new THREE.PointsMaterial({ color, size, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending }));
        p.userData.v = Array.from({ length: n }, () => ({ x: 0, y: -99, z: 0, vx: 0, vy: 0, vz: 0, life: 0 })); return p;
      }

      function build() {
        g.remove(boundaryParts); boundaryParts.traverse(o => { o.geometry?.dispose?.(); }); boundaryParts = new THREE.Group(); g.add(boundaryParts);
        movers = []; labels.forEach(l => scene.remove(l)); labels = []; lava = magma = null; deepList.length = 0; deepQ.count = 0;
        const oceanTop = () => {
          if (mode === 0 && level >= 2) { if (colorBy === 1) return ageTex.clone(); const t = stripeTex.clone(); t.wrapS = THREE.RepeatWrapping; return t; }
          const t = rockTex.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
        };
        const lab = (s, x, y, z, col) => { const l = sprite(THREE, s, col); l.position.set(x, y, z); scene.add(l); labels.push(l); };
        if (mode === 0) { // divergent: ocean ridge
          const L = plateBox(W - 0.15, 0.7, oceanTop(), 0.25), R = plateBox(W - 0.15, 0.7, oceanTop(), 0.25);
          L.position.set(-W / 2 - 0.075, -1.15, 0); R.position.set(W / 2 + 0.075, -1.15, 0);
          L.rotation.z = -0.03; R.rotation.z = 0.03; L.position.y += 0.1; R.position.y += 0.1;
          boundaryParts.add(L, R);
          const tl = L.material[2].map, tr = R.material[2].map;
          if (!(level >= 2 && colorBy === 1)) { tl.repeat.x = -1; tl.offset.x = 1; movers.push({ tex: tl, axis: "x", dir: 1 }, { tex: tr, axis: "x", dir: 1 }); }
          else { tl.repeat.x = -1; tl.offset.x = 1; }
          const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.8, Dz), new THREE.MeshStandardMaterial({ color: "#ff6a2a", emissive: "#ff4a10", emissiveIntensity: 1.4 }));
          ridge.position.y = -1.15; boundaryParts.add(ridge);
          const pl = new THREE.PointLight("#ff6a2a", 8, 6); pl.position.set(0, -0.3, 0); boundaryParts.add(pl);
          magma = particles(260, "#ffae4a", 0.12); boundaryParts.add(magma);
          lab("mid-ocean ridge: new sea floor", 0, 0.6, 0, "#ffd2a0");
          lab("plate moves ←", -4, -0.2, Dz / 2, "#f3ece0"); lab("→ plate moves", 4, -0.2, Dz / 2, "#f3ece0");
        } else if (mode === 1) { // convergent: ocean under continent
          const ocean = plateBox(W, 0.6, oceanTop(), 0.3); ocean.position.set(-W / 2, -1.3, 0); boundaryParts.add(ocean);
          const slab = plateBox(4.6, 0.6, oceanTop(), 0.3); const ang = -0.62;
          slab.geometry.translate(2.3, -0.3, 0); slab.rotation.z = ang; slab.position.set(0, -1.0, 0); boundaryParts.add(slab);
          const lt = landTex.clone(); lt.wrapS = lt.wrapT = THREE.RepeatWrapping;
          const cont = plateBox(W, 1.4, lt, 0.55); cont.position.set(W / 2 + 0.05, -0.9, 0); boundaryParts.add(cont);
          movers.push({ tex: ocean.material[2].map, axis: "x", dir: 1 }, { tex: slab.material[2].map, axis: "x", dir: 1 }, { tex: cont.material[2].map, axis: "x", dir: -0.35 });
          const trench = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.2, Dz), new THREE.MeshBasicMaterial({ color: "#0a1418" })); trench.position.set(0.02, -0.95, 0); boundaryParts.add(trench);
          // mountains + volcano
          const mMat = new THREE.MeshStandardMaterial({ color: "#7d6f5e", roughness: 0.95, flatShading: true });
          for (let i = 0; i < 9; i++) { const h = 0.5 + Math.random() * 0.9; const m = new THREE.Mesh(new THREE.ConeGeometry(0.5 + Math.random() * 0.4, h, 6), mMat); m.position.set(2.2 + Math.random() * 3, -0.2 + h / 2, (Math.random() - 0.5) * (Dz - 1)); boundaryParts.add(m); }
          const vol = new THREE.Mesh(new THREE.ConeGeometry(0.9, 1.8, 18, 1, true), new THREE.MeshStandardMaterial({ color: "#5a4b42", roughness: 0.9, flatShading: true, side: THREE.DoubleSide }));
          vol.position.set(1.6, 0.7, 0.6); boundaryParts.add(vol);
          const pl = new THREE.PointLight("#ff6a2a", 6, 5); pl.position.set(1.6, 1.8, 0.6); boundaryParts.add(pl);
          lava = particles(220, "#ff8a3a", 0.14); boundaryParts.add(lava);
          magma = particles(160, "#ff6a2a", 0.1); boundaryParts.add(magma);
          lab("trench", 0, -0.55, Dz / 2 + 0.1, "#9fe3ff"); lab("volcano", 1.6, 2.2, 0.6, "#ffd2a0"); lab("ocean plate sinks (subduction)", -3, -0.4, Dz / 2, "#f3ece0"); lab("continent", 4.3, 1.4, Dz / 2, "#d8e8b0");
          if (level >= 1) lab("water leaves slab → mantle melts", 2.2, -2.3, 0, "#ffb08a");
        } else { // transform
          const a = plateBox(W - 0.03, 0.7, oceanTop(), 0.25), b = plateBox(W - 0.03, 0.7, oceanTop(), 0.25);
          a.position.set(-W / 2, -1.15, 0); b.position.set(W / 2, -1.15, 0); boundaryParts.add(a, b);
          movers.push({ tex: a.material[2].map, axis: "y", dir: 1 }, { tex: b.material[2].map, axis: "y", dir: -1 });
          const fault = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.75, Dz), new THREE.MeshBasicMaterial({ color: "#0a1418" })); fault.position.y = -1.15; boundaryParts.add(fault);
          lab("transform fault: plates grind past", 0, 0.5, 0, "#ffd2a0"); lab("↑ away", -3, -0.2, Dz / 2, "#f3ece0"); lab("toward you ↓", 3, -0.2, Dz / 2, "#f3ece0");
        }
        if (level >= 2) { const l = sprite(THREE, mode === 1 ? "convection: cold slab sinks" : mode === 0 ? "convection: hot rock rises at the ridge" : "mantle flow under the plates", "#ffd2a0", 0.45); l.position.set(-3.5, -2.0, Dz / 2 + 0.2); scene.add(l); labels.push(l); }
      }

      // ── mantle convection particles (scholar+)
      const NC = 700, conv = particles(NC, "#ffcf9a", 0.07); conv.material.opacity = 0.7; scene.add(conv);
      const cp = conv.userData.v.map(() => ({ roll: Math.random() < 0.5 ? -1 : 1, th: Math.random() * Math.PI * 2, r: 0.2 + Math.random() * 0.95, z: (Math.random() - 0.5) * Dz * 0.95 }));
      conv.visible = level >= 2;

      // ── controls
      ui.toggle(["Pull apart", "Push together", "Slide past"], i => { mode = i; build(); });
      ui.slider("Plate speed", 1, 15, 0.5, 5, v => { speed = v; return `${v} cm/yr`; });
      if (level >= 2) ui.toggle(["Magnetic stripes", "Seafloor age"], i => { colorBy = i; if (mode === 0) build(); });
      ui.button("Trigger a big quake", () => quake(level >= 3 ? 7 + Math.random() * 1.5 : 7));

      function quake(M) {
        const q = quakes.find(q => q.life <= 0) || quakes[0];
        const z = (Math.random() - 0.5) * (Dz - 0.8);
        let x = 0, y = -0.75;
        if (mode === 1) { x = 0.2 + Math.random() * 0.6; y = -0.3; }
        if (mode === 0) y = -0.7;
        q.m.position.set(x, y, z); q.M = M; q.max = 0.6 + 0.35 * Math.pow(10, 0.5 * (M - 4)) * 0.5; q.life = 1; q.m.visible = true;
        q.m.material.color.set(M >= 7 ? C.coral : M >= 6 ? C.gold : "#fff3cf");
        tally[0]++; if (M >= 5) tally[1]++; if (M >= 6) tally[2]++; if (M >= 7) tally[3]++;
        if (mode === 1 && level >= 2) { // Wadati–Benioff deep event along slab
          const s = Math.random() * 4.2, ang = 0.62;
          deepList.push({ p: new THREE.Vector3(s * Math.cos(ang), -1.0 - s * Math.sin(ang) - 0.3, z), life: 1 });
          if (deepList.length > 40) deepList.shift();
        }
      }

      const m4 = new THREE.Matrix4(); let qTimer = 0;
      return (t, dt) => {
        const v = speed * 0.018; // scene units per second
        for (const mv of movers) mv.tex.offset[mv.axis] -= mv.dir * v * dt / (mv.axis === "x" ? W : Dz);

        // magma rising
        if (magma) {
          const pos = magma.geometry.attributes.position, arr = magma.userData.v;
          arr.forEach((p, i) => {
            p.life -= dt;
            if (p.life <= 0 || p.y > (mode === 0 ? -0.75 : -0.3)) {
              if (mode === 0) { p.x = (Math.random() - 0.5) * 1.4; p.y = -4.2 + Math.random() * 0.6; p.z = (Math.random() - 0.5) * Dz; p.vy = 0.5 + Math.random() * 0.6; }
              else { p.x = 1.4 + Math.random() * 1.2; p.y = -2.6 + Math.random() * 0.4; p.z = 0.6 + (Math.random() - 0.5) * 1.6; p.vy = 0.4 + Math.random() * 0.4; }
              p.life = 6;
            }
            p.y += p.vy * dt * (0.4 + speed / 10);
            if (mode === 0) p.x *= 1 - dt * 0.6; else { p.x += (1.6 - p.x) * dt * 0.6; p.z += (0.6 - p.z) * dt * 0.6; }
            pos.setXYZ(i, p.x, p.y, p.z);
          });
          pos.needsUpdate = true;
        }
        // volcano lava fountain
        if (lava) {
          const pos = lava.geometry.attributes.position, arr = lava.userData.v, rate = 0.3 + speed / 15;
          arr.forEach((p, i) => {
            p.life -= dt * rate;
            if (p.life <= 0) { p.x = 1.6; p.y = 1.6; p.z = 0.6; const a = Math.random() * Math.PI * 2, s = Math.random() * 0.7; p.vx = Math.cos(a) * s; p.vz = Math.sin(a) * s; p.vy = 1.5 + Math.random() * 1.6; p.life = 0.6 + Math.random() * 1.4; }
            p.vy -= 3 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
            if (p.y < 0.2) { p.y = 0.2; p.vx *= 0.5; p.vz *= 0.5; p.vy = 0; }
            pos.setXYZ(i, p.x, p.y, p.z);
          });
          pos.needsUpdate = true;
        }
        // convection rolls
        if (conv.visible) {
          const pos = conv.geometry.attributes.position, w = speed * 0.04;
          cp.forEach((c, i) => {
            // divergent: upwelling at centre (left roll counter-clockwise), convergent: downwelling at centre
            const sense = mode === 1 ? -1 : 1;
            c.th += dt * w * c.roll * sense / (0.4 + c.r);
            const cx = c.roll * 3, x = cx + Math.cos(c.th) * c.r * 2.7, y = -3.1 + Math.sin(c.th) * c.r * 1.35;
            pos.setXYZ(i, x, y, c.z + (mode === 2 ? Math.sin(t * 0.2 + c.th) * 0.3 : 0));
          });
          pos.needsUpdate = true;
        }
        // random quakes (Gutenberg–Richter, b = 1)
        qTimer -= dt;
        if (qTimer <= 0) { qTimer = (0.5 + Math.random()) * (6 / speed) * (mode === 0 ? 2 : 1); quake(clamp(4 - Math.log10(Math.random() + 1e-9), 4, 9)); }
        quakes.forEach(q => {
          if (q.life <= 0) return; q.life -= dt * 0.7;
          const k = 1 - q.life; q.m.scale.setScalar(0.1 + k * q.max); q.m.material.opacity = Math.max(0, q.life);
          if (q.life <= 0) q.m.visible = false;
        });
        deepQ.count = deepList.length;
        deepList.forEach((d, i) => { d.life -= dt * 0.08; const s = 0.6 + 0.8 * Math.max(0, d.life); m4.makeScale(s, s, s).setPosition(d.p); deepQ.setMatrixAt(i, m4); });
        deepQ.instanceMatrix.needsUpdate = true;

        // readout
        if (((t * 4) | 0) !== read._k) {
          read._k = (t * 4) | 0;
          const km = speed * 10; // km per million years
          const kind = ["Divergent boundary. Plates pull apart and magma fills the gap, making new ocean floor (like Iceland and the Mid-Atlantic Ridge).",
            "Convergent boundary. The heavy ocean plate dives under the continent, building a trench, mountains and a chain of volcanoes (like the Andes).",
            "Transform boundary. Plates grind sideways. They lock, build up stress, then slip in earthquakes (like the San Andreas Fault)."][mode];
          let html = `<b>${kind}</b><br>`;
          if (level === 0) html += `At ${speed} cm a year, that is ${speed < 4 ? "about as fast as your fingernails grow" : speed < 9 ? "a little faster than your fingernails grow" : "about as fast as your hair grows"}.`;
          if (level >= 1) html += `At ${speed} cm/yr the plates move <b>${km.toFixed(0)} km</b> in a million years and ${(km * 100).toLocaleString("en-US")} km in 100 million years. `;
          if (level >= 2 && mode === 0) { const d50 = 50 / (speed / 2 * 10); html += `<br>A point 50 km from the ridge is about <b>${d50.toFixed(1)} million years</b> old (half-spreading rate ${(speed / 2).toFixed(1)} cm/yr); depth ≈ 2500 + 350·√t ≈ <b>${(2500 + 350 * Math.sqrt(d50)).toFixed(0)} m</b>.`; }
          if (level >= 2 && mode === 1) html += `<br>Yellow dots inside the slab are deep earthquakes tracing a Wadati–Benioff zone.`;
          if (level >= 3) html += `<br>Quakes so far (Gutenberg–Richter, b = 1): M≥4: ${tally[0]}, M≥5: ${tally[1]}, M≥6: ${tally[2]}, M≥7: ${tally[3]}. Expect roughly 10× fewer per step.`;
          read.innerHTML = html;
        }
      };
    }, { cam: [0, 7, 14] });
  },
};
