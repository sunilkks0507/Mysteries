// Galaxies: build a galaxy from 16,000 glowing particles, then test it with real physics.
import { stage3d, C, clamp, rnd, reduced } from "../kit.js";

const N = 16000;
const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

// rotation curves (arbitrary units, radius in kpc-ish units where the disk scale length is 2.5)
const RD = 2.5;
const vDisk = r => { const m = 1 - (1 + r / RD) * Math.exp(-r / RD); const b = 0.35 * (r * r) / ((r + 0.6) * (r + 0.6)); return Math.sqrt((m + b) / Math.max(r, 0.05)); };
const vHalo = r => { const a = 3; return Math.sqrt(0.11 * (1 - (a / r) * Math.atan(r / a))); };
const vTot = (r, dm) => Math.sqrt(vDisk(r) ** 2 + (dm ? vHalo(r) ** 2 : 0));
const VSCALE = 220 / vTot(8, true); // so the Sun's radius (8) is ~220 km/s

export default {
  id: "galaxies",
  title: "Galaxies",
  hook: "Our Sun is one of a few hundred billion stars in a spinning city called the Milky Way, and there are perhaps two trillion more cities out there.",
  levels: {
    explorer: {
      story: [
        "A galaxy is a gigantic family of stars, gas and dust held together by gravity. Our galaxy is called the Milky Way. On a very dark night, far from city lights, you can see it as a pale, misty band across the sky. That band is the light of billions of faraway stars, all part of the flat disc we live inside.",
        "The Milky Way is shaped like a spinning pinwheel with curved arms. Our Sun sits in one of the smaller arms, about halfway out from the middle. The whole galaxy turns slowly. The Sun is racing around the centre at about 230 kilometres every second, yet one lap still takes about 230 million years.",
        "Galaxies come in different shapes. Spiral galaxies have bright arms where new blue stars are born. Elliptical galaxies look like fuzzy eggs full of old, reddish stars. Irregular galaxies are messy clumps with no clear shape. Sometimes galaxies crash into each other and merge into a bigger one.",
        "At the very centre of the Milky Way hides a supermassive black hole called Sagittarius A*. It has about 4 million times the mass of the Sun. In 2022 astronomers showed the first picture of its glowing ring, taken by the Event Horizon Telescope, a team of radio telescopes spread across Earth.",
      ],
      analogy: "If the Sun were a grain of sand, the Milky Way would be a pancake of sand grains as wide as North America, with the grains spaced kilometres apart.",
      facts: [
        "The Milky Way is about 100,000 light-years across.",
        "Our nearest big neighbour, the Andromeda galaxy, can be seen without a telescope from a dark place.",
        "Andromeda and the Milky Way are moving toward each other and may merge in several billion years.",
        "The light you see from Andromeda left it about 2.5 million years ago.",
      ],
      quiz: [
        { q: "What is a galaxy?", a: ["A single very big star", "A huge group of stars, gas and dust held by gravity", "A cloud in Earth's sky"], c: 1, why: "Galaxies contain millions to trillions of stars bound together by gravity." },
        { q: "What shape is the Milky Way?", a: ["A spiral with arms", "A perfect ball", "A long straight line"], c: 0, why: "It is a barred spiral galaxy, and we live inside its flat disc." },
        { q: "What sits at the centre of the Milky Way?", a: ["The Sun", "A giant planet", "A supermassive black hole"], c: 2, why: "Sagittarius A* has about 4 million times the Sun's mass." },
      ],
    },
    builder: {
      story: [
        "Edwin Hubble sorted galaxies by shape in 1926, in what became the 'tuning fork' diagram: ellipticals on the handle, normal and barred spirals on the two prongs. The Milky Way is a barred spiral, with a bar of old stars across its middle. Shape is linked to history: spirals are still forming stars, while big ellipticals mostly stopped billions of years ago.",
        "Spiral arms are not solid structures. They are more like traffic jams. Stars and gas orbit the centre and slow down as they pass through the arms, which squeezes gas clouds and triggers star formation. That is why arms glow blue: they are full of young, hot, short-lived stars and pink clouds of glowing hydrogen.",
        "Distances to galaxies are so big that we measure them in light-years, or in parsecs (1 parsec ≈ 3.26 light-years). Andromeda is about 2.5 million light-years away. The farthest galaxies JWST has confirmed are seen as they were less than 300 million years after the Big Bang, when the universe was about 2% of its current age.",
        "In 1929 Hubble found that more distant galaxies move away from us faster. This is not galaxies flying through space, but space itself stretching, carrying galaxies apart. It is the main evidence that the universe is expanding and began in a hot, dense state about 13.8 billion years ago.",
      ],
      analogy: "Spiral arms are like a traffic jam behind a slow tractor on a ring road: the jam stays in place and looks solid, but the cars inside it are always changing.",
      facts: [
        "The Milky Way contains roughly 100 to 400 billion stars.",
        "There are an estimated 2 trillion galaxies in the observable universe (Conselice et al. 2016), though many are small and faint.",
        "The Local Group contains the Milky Way, Andromeda, Triangulum and dozens of dwarf galaxies.",
        "The Large and Small Magellanic Clouds are dwarf galaxies orbiting the Milky Way, visible from the southern hemisphere.",
      ],
      maths: [["v = H₀ · d", "Hubble's law: a galaxy's recession speed equals the Hubble constant (about 70 km/s per megaparsec) times its distance."]],
      quiz: [
        { q: "Why do spiral arms look blue?", a: ["They are made of ice", "They are full of young, hot, massive stars", "Blue light is reflected from dust"], c: 1, why: "Star formation is concentrated in the arms, and the brightest young stars are hot and blue." },
        { q: "Using v = H₀·d with H₀ = 70 km/s/Mpc, how fast does a galaxy 100 Mpc away recede?", a: ["7,000 km/s", "700 km/s", "70 km/s"], c: 0, why: "70 × 100 = 7,000 km/s." },
        { q: "What kind of galaxy is mostly old, red stars with little new star formation?", a: ["An irregular galaxy", "A spiral galaxy", "An elliptical galaxy"], c: 2, why: "Big ellipticals used up or lost their cold gas long ago." },
      ],
    },
    scholar: {
      story: [
        "Rotation curves measure orbital speed v(r) against distance from the centre, using 21 cm hydrogen emission and optical spectra. If a galaxy's mass were where its light is, speeds should fall off like Kepler's law, v ∝ r^(−1/2), beyond the bright disc. Instead, Vera Rubin, Kent Ford and radio astronomers found curves that stay flat far out. Flat curves imply enclosed mass growing as M(r) ∝ r.",
        "The standard explanation is a dark matter halo, a roughly spherical cloud of non-luminous matter about 5 to 10 times more massive than the stars and gas. Gravitational lensing, galaxy cluster dynamics and the cosmic microwave background independently point to the same thing. The leading alternative, Modified Newtonian Dynamics (MOND), fits individual rotation curves well but struggles with clusters and the CMB.",
        "Spiral structure is explained by density wave theory (Lin and Shu, 1964): a quasi-stationary pattern rotating at a fixed pattern speed, while stars orbit at their own speeds. It solves the winding problem: with differential rotation, material arms would wrap up tightly within a few orbits. Many arms are now thought to be transient and recurrent, driven by swing amplification, bars and tidal encounters.",
        "Galaxies grow hierarchically: small dark matter halos form first and merge into bigger ones, with gas cooling inside them to form stars. Feedback regulates growth. Supernovae blow gas out of small galaxies, and active galactic nuclei, powered by central black holes, can heat or expel gas in big ones, switching off star formation and turning spirals red and dead.",
      ],
      analogy: "Measuring a rotation curve is like watching a merry-go-round where the outer horses move as fast as the inner ones. Unless something invisible is holding them, they should fly off.",
      facts: [
        "The Sun orbits at about 230 km/s, 8.2 kpc (about 26,700 light-years) from the Galactic Centre.",
        "Gaia's data releases have mapped positions and motions for well over a billion Milky Way stars.",
        "The Gaia-Enceladus merger, a dwarf galaxy swallowed about 8 to 11 billion years ago, was revealed in 2018 from Gaia data.",
        "The ratio of black-hole mass to bulge mass is roughly 1 to 500 across many galaxies.",
      ],
      maths: [
        ["v(r)² = G·M(<r) / r", "Circular orbit speed depends only on mass inside the orbit. Flat v means M(<r) grows with r."],
        ["v_obs² = v_stars² + v_gas² + v_halo²", "Mass models add contributions in quadrature. The halo term fills the gap in the outer parts."],
        ["L ∝ v_flat⁴", "Tully–Fisher relation: a spiral's luminosity scales with the fourth power of its flat rotation speed."],
      ],
      quiz: [
        { q: "What does a flat rotation curve imply about the enclosed mass M(<r)?", a: ["It stays constant", "It grows roughly in proportion to r", "It falls to zero"], c: 1, why: "From v² = GM/r, constant v requires M ∝ r." },
        { q: "What problem does density wave theory solve?", a: ["The winding problem of spiral arms", "The origin of black holes", "Why galaxies are flat"], c: 0, why: "Material arms would wind up under differential rotation; a wave pattern does not." },
        { q: "Which evidence for dark matter does NOT come from rotation curves?", a: ["Flat outer orbital speeds", "Outer gas moving too fast", "Gravitational lensing by galaxy clusters"], c: 2, why: "Lensing measures total mass independently by how light is bent." },
      ],
    },
    frontier: {
      story: [
        "JWST overturned expectations for the early universe. It found unexpectedly many bright galaxies within 500 million years of the Big Bang, including JADES-GS-z14-0 at redshift about 14.2. It also found 'little red dots': compact, very red objects with broad emission lines, common about 600 million to 1.5 billion years after the Big Bang. Whether they are growing black holes wrapped in dense gas, sometimes called black hole stars, or extremely dense starbursts is hotly debated.",
        "The Hubble tension is one of cosmology's biggest puzzles. Early-universe measurements from the cosmic microwave background (Planck) give H₀ ≈ 67.4 km/s/Mpc. The distance ladder of Cepheids and type Ia supernovae (SH0ES) gives about 73. JWST confirmed the Cepheid measurements are not fooled by crowding, though a team using tip-of-the-red-giant-branch stars finds values closer to 70. The gap is around 5σ in some analyses.",
        "Dark energy may not be constant. DESI's baryon acoustic oscillation maps of millions of galaxies, released in 2024 and 2025, combined with the CMB and supernovae, prefer dark energy that weakens over time, at about 2.8 to 4.2σ depending on which supernova sample is used. ESA's Euclid mission and the Rubin Observatory will test this with weak lensing and galaxy clustering.",
        "In our own galaxy, Gaia shows the Milky Way's disc is warped and rippling, still ringing from past mergers and the passage of the Sagittarius dwarf galaxy. Its outer rotation curve appears to decline beyond about 20 kpc, which could mean a lighter dark matter halo than thought, around 2×10¹¹ to 10¹² solar masses depending on the method.",
      ],
      analogy: "The Hubble tension is like two careful surveyors measuring a field's length from opposite ends, one by pacing and one by laser, and disagreeing by 8%. Either a ruler is subtly wrong, or the field is stranger than we thought.",
      facts: [
        "JADES-GS-z14-0 is seen about 290 million years after the Big Bang.",
        "DESI's 2025 data release used over 14 million galaxies and quasars.",
        "Euclid released its first big data set (Q1) in March 2025, covering 63 square degrees with about 26 million galaxies.",
        "The Event Horizon Telescope imaged M87* in 2019 and Sagittarius A* in 2022.",
      ],
      maths: [
        ["w(a) = w₀ + w_a·(1 − a)", "CPL parametrisation of dark energy. DESI prefers w₀ > −1 and w_a < 0, a weakening dark energy, over the cosmological constant (w = −1)."],
        ["t_H = 1 / H₀ ≈ 14.5 Gyr (H₀ = 67.4)", "The Hubble time sets the age scale. H₀ = 73 shrinks it to about 13.4 Gyr."],
        ["θ_E = √(4GM/c² · D_ls / (D_l·D_s))", "Einstein radius for gravitational lensing, used to weigh galaxies and clusters including their dark matter."],
      ],
      open: [
        "Is the Hubble tension a sign of new physics before recombination (e.g. early dark energy) or an unrecognised systematic error?",
        "Does dark energy really evolve with time, as DESI hints, or will the signal fade with more data?",
        "What are JWST's little red dots, and how did supermassive black holes grow so big so fast?",
        "What is dark matter made of, and do small-scale problems like the cusp-core issue point to self-interacting or fuzzy dark matter?",
      ],
      quiz: [
        { q: "Roughly what H₀ do Planck CMB measurements give?", a: ["About 73 km/s/Mpc", "About 50 km/s/Mpc", "About 67 km/s/Mpc"], c: 2, why: "Planck 2018 with ΛCDM gives 67.4 ± 0.5 km/s/Mpc." },
        { q: "What did DESI's 2024–2025 results hint at?", a: ["Dark energy may weaken over time", "Dark matter does not exist", "The universe is shrinking"], c: 0, why: "Combined fits prefer w₀ > −1 and w_a < 0 at roughly 3 to 4σ." },
        { q: "What are 'little red dots'?", a: ["Nearby red dwarf stars", "Compact, red early-universe objects of debated nature found by JWST", "Image artefacts from JWST's mirror"], c: 1, why: "They may be buried growing black holes or dense starbursts; the debate is live." },
      ],
    },
  },
  sources: [
    ["NASA: Galaxies", "https://science.nasa.gov/universe/galaxies/"],
    ["ESA Gaia: Mapping the Milky Way", "https://www.esa.int/Science_Exploration/Space_Science/Gaia"],
    ["NASA Webb: Record-breaking galaxy JADES-GS-z14-0", "https://science.nasa.gov/missions/webb/nasas-webb-breaks-new-ground-as-earliest-galaxy-candidate-found/"],
    ["DESI: New DESI results strengthen hints that dark energy may evolve (2025)", "https://www.desi.lbl.gov/2025/03/19/desi-dr2-results-march-19/"],
    ["Quanta: Black holes or black hole stars? Little red dots debate (2026)", "https://www.quantamagazine.org/black-holes-or-black-hole-stars-astronomers-spar-over-webb-telescopes-little-red-dots-20260914/"],
    ["Event Horizon Telescope: First image of Sagittarius A*", "https://eventhorizontelescope.org/blog/astronomers-reveal-first-image-black-hole-heart-our-galaxy"],
    ["ESA Euclid: Quick data release Q1 (2025)", "https://www.esa.int/Science_Exploration/Space_Science/Euclid/Euclid_opens_data_treasure_trove_offers_glimpse_of_deep_fields"],
  ],

  model(host, level) {
    return stage3d(host, ({ THREE, scene, camera, controls, ui }) => {
      camera.position.set(0, 13, 17); controls.autoRotateSpeed = 0.4;
      // round glowing sprite
      const sc = document.createElement("canvas"); sc.width = sc.height = 64; const g = sc.getContext("2d");
      const rg = g.createRadialGradient(32, 32, 0, 32, 32, 32); rg.addColorStop(0, "rgba(255,255,255,1)"); rg.addColorStop(0.25, "rgba(255,255,255,.7)"); rg.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = rg; g.fillRect(0, 0, 64, 64); const tex = new THREE.CanvasTexture(sc);
      const geo = new THREE.BufferGeometry(); const pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
      const mat = new THREE.PointsMaterial({ size: 0.16, map: tex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
      const galaxy = new THREE.Points(geo, mat); scene.add(galaxy);
      // background stars
      const bgN = 1200, bgp = new Float32Array(bgN * 3); for (let i = 0; i < bgN; i++) { const v = new THREE.Vector3(gauss(), gauss(), gauss()).normalize().multiplyScalar(rnd(80, 140)); bgp.set([v.x, v.y, v.z], i * 3); }
      const bgg = new THREE.BufferGeometry(); bgg.setAttribute("position", new THREE.BufferAttribute(bgp, 3));
      scene.add(new THREE.Points(bgg, new THREE.PointsMaterial({ size: 0.5, color: "#c9d6e8", transparent: true, opacity: 0.6, map: tex, depthWrite: false })));

      let morph = 0, pitch = 16, bulge = 0.35, arms = 2, dm = true;
      const cBlue = new THREE.Color("#a9c6ff"), cWhite = new THREE.Color("#fff4e6"), cGold = new THREE.Color("#ffcf8a"), cRed = new THREE.Color("#ff9a6b"), cPink = new THREE.Color("#ff6fa8");
      const setC = (i, c, k = 1) => { col[i * 3] = c.r * k; col[i * 3 + 1] = c.g * k; col[i * 3 + 2] = c.b * k; };
      const tmp = new THREE.Color();
      function build() {
        const tan = Math.tan(pitch * Math.PI / 180);
        for (let i = 0; i < N; i++) {
          let x, y, z; const u = Math.random();
          if (morph === 2) { // elliptical
            const r = Math.pow(Math.random(), 2.2) * 9 + 0.05, v = new THREE.Vector3(gauss(), gauss(), gauss()).normalize().multiplyScalar(r);
            x = v.x; y = v.y * 0.62; z = v.z * 0.8; tmp.copy(cGold).lerp(cRed, Math.random() * 0.6); setC(i, tmp, 0.5 + 0.5 * Math.exp(-r / 3));
          } else if (morph === 3) { // irregular: clumps
            const k = i % 9, cx = Math.sin(k * 2.1) * 4 + Math.cos(k * 5.3) * 2, cz = Math.cos(k * 1.7) * 3.5 + Math.sin(k * 3.1) * 1.5, s = 0.6 + (k % 3) * 0.5;
            x = cx + gauss() * s * 1.4; z = cz + gauss() * s; y = gauss() * 0.6;
            if (Math.random() < 0.15) setC(i, cPink, 1); else { tmp.copy(cBlue).lerp(cWhite, Math.random()); setC(i, tmp, 0.75); }
          } else { // spiral (0) or barred spiral (1)
            if (u < bulge * 0.6) {
              const r = Math.abs(gauss()) * (0.6 + bulge * 1.8); const v = new THREE.Vector3(gauss(), gauss(), gauss()).normalize().multiplyScalar(r);
              x = v.x; y = v.y * 0.7; z = v.z; tmp.copy(cGold).lerp(cWhite, Math.random() * 0.4); setC(i, tmp, 0.9);
            } else if (morph === 1 && u < bulge * 0.6 + 0.12) {
              x = rnd(-3, 3); z = gauss() * 0.45; y = gauss() * 0.2; setC(i, cGold, 0.75);
            } else {
              const r0 = morph === 1 ? 3 : 0.8, r = r0 + -Math.log(1 - Math.random() * 0.985) * RD * 0.9;
              const inArm = Math.random() < 0.72, k = (i % arms);
              let th = k * 2 * Math.PI / arms + Math.log(r / r0) / tan;
              if (inArm) th += gauss() * 0.22; else th = Math.random() * Math.PI * 2;
              x = Math.cos(th) * r; z = Math.sin(th) * r; y = gauss() * 0.12 * (1 + r * 0.03);
              if (inArm) { x += gauss() * 0.15; z += gauss() * 0.15; }
              if (inArm && Math.random() < 0.1) setC(i, cPink, 1.1);
              else if (inArm) { tmp.copy(cBlue).lerp(cWhite, Math.random() * 0.6); setC(i, tmp, 0.8); }
              else { tmp.copy(cWhite).lerp(cGold, Math.random()); setC(i, tmp, 0.35); }
            }
          }
          pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
        }
        geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true;
      }
      // tracer stars to show rotation speed
      const radii = [2, 4, 6, 8, 10], tracers = radii.map((r, i) => {
        const m = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), new THREE.MeshBasicMaterial({ color: i === 3 ? C.gold : C.sky }));
        m.userData = { r, th: i * 1.3 }; scene.add(m); return m;
      });
      const ring = new THREE.Mesh(new THREE.RingGeometry(7.95, 8.05, 96), new THREE.MeshBasicMaterial({ color: C.gold, transparent: true, opacity: 0.25, side: THREE.DoubleSide }));
      ring.rotation.x = -Math.PI / 2; scene.add(ring);

      // overlay chart for scholar/frontier
      const box = host.querySelector(".stagebox"); let ov = null, octx = null, chart = 0, H0 = 70;
      if (level >= 2) {
        ov = document.createElement("canvas"); Object.assign(ov.style, { position: "absolute", right: "10px", top: "10px", width: "min(300px, 46%)", height: "170px", pointerEvents: "none", background: "rgba(8,26,32,.78)", borderRadius: "12px", border: "1px solid rgba(243,236,224,.15)" });
        box.append(ov); octx = ov.getContext("2d");
      }

      const morphNames = ["Spiral", "Barred spiral", "Elliptical", "Irregular"];
      ui.toggle(morphNames, i => { morph = i; build(); });
      ui.slider("Arm winding", 6, 40, 1, pitch, v => { pitch = v; if (morph < 2) build(); return v < 13 ? "tight" : v > 28 ? "open" : "medium"; });
      ui.slider("Bulge", 0, 100, 1, 35, v => { bulge = v / 100; if (morph < 2) build(); return v < 25 ? "small" : v > 65 ? "big" : "medium"; });
      if (level >= 1) ui.slider("Arms", 2, 4, 1, 2, v => { arms = v; if (morph < 2) build(); return String(v); });
      if (level >= 2) ui.toggle(["With dark matter", "Stars and gas only"], i => { dm = i === 0; });
      if (level >= 3) { ui.toggle(["Rotation curve", "Hubble tension"], i => { chart = i; }); ui.slider("Your H₀", 60, 80, 0.1, 70, v => { H0 = v; return v.toFixed(1); }); }
      const out = ui.readout();
      build();

      // fake Hubble-diagram data: distances (Mpc) with SH0ES-like scatter around 73
      const hub = Array.from({ length: 28 }, (_, i) => { const d = 10 + i * 14 + rnd(-5, 5); return [d, d * 73 * (1 + gauss() * 0.04)]; });

      function drawChart() {
        const d = Math.min(devicePixelRatio, 2), W = ov.clientWidth, Hh = ov.clientHeight; if (ov.width !== W * d) { ov.width = W * d; ov.height = Hh * d; }
        const c = octx; c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, Hh);
        const L = 36, B = Hh - 26, R = W - 10, T = 24;
        c.strokeStyle = "rgba(243,236,224,.3)"; c.lineWidth = 1; c.beginPath(); c.moveTo(L, T); c.lineTo(L, B); c.lineTo(R, B); c.stroke();
        c.font = "600 11px 'Inter Tight', system-ui"; c.fillStyle = C.ink; c.textAlign = "left";
        if (chart === 0) {
          c.fillText("Rotation curve", L, 15);
          c.fillStyle = C.dim; c.font = "500 10px 'Inter Tight', system-ui"; c.fillText("radius →", R - 44, B + 16); c.save(); c.translate(12, B); c.rotate(-Math.PI / 2); c.fillText("speed (km/s)", 0, 0); c.restore();
          const xs = r => L + (r / 15) * (R - L), ys = v => B - (v / 300) * (B - T);
          const plot = (fn, color, dash) => { c.strokeStyle = color; c.setLineDash(dash || []); c.lineWidth = 2; c.beginPath(); for (let r = 0.2; r <= 15; r += 0.2) { const v = fn(r) * VSCALE; r < 0.3 ? c.moveTo(xs(r), ys(v)) : c.lineTo(xs(r), ys(v)); } c.stroke(); c.setLineDash([]); };
          plot(r => vTot(r, false), C.coral, [4, 3]); plot(r => vTot(r, true), C.sky);
          // observed points ~ flat
          c.fillStyle = C.ink; for (let r = 1; r <= 14; r += 1.3) { const v = vTot(r, true) * VSCALE * (1 + Math.sin(r * 7) * 0.03); c.beginPath(); c.arc(xs(r), ys(v), 2.2, 0, 7); c.fill(); }
          c.fillStyle = C.sky; c.fillText("with halo", xs(10.5), ys(vTot(10, true) * VSCALE) - 6); c.fillStyle = C.coral; c.fillText("visible only", xs(10), ys(vTot(10, false) * VSCALE) + 14);
          c.fillStyle = C.gold; c.beginPath(); c.arc(xs(8), ys(vTot(8, dm) * VSCALE), 4, 0, 7); c.fill();
        } else {
          c.fillText("Hubble diagram", L, 15);
          const xs = dd => L + (dd / 420) * (R - L), ys = v => B - (v / 32000) * (B - T);
          c.fillStyle = C.dim; c.font = "500 10px 'Inter Tight', system-ui"; c.fillText("distance (Mpc) →", R - 84, B + 16);
          [[67.4, "rgba(255,122,87,.9)", "Planck 67.4"], [73, "rgba(111,211,255,.9)", "SH0ES 73"]].forEach(([h, cc, l], k) => { c.strokeStyle = cc; c.lineWidth = 1.5; c.beginPath(); c.moveTo(xs(0), ys(0)); c.lineTo(xs(420), ys(420 * h)); c.stroke(); c.fillStyle = cc; c.fillText(l, xs(300 - k * 100) + 4, ys((300 - k * 100) * h) + (k ? -6 : 14)); });
          c.fillStyle = C.ink; hub.forEach(([dd, v]) => { c.beginPath(); c.arc(xs(dd), ys(v), 2, 0, 7); c.fill(); });
          c.strokeStyle = C.gold; c.lineWidth = 2.5; c.beginPath(); c.moveTo(xs(0), ys(0)); c.lineTo(xs(420), ys(420 * H0)); c.stroke();
        }
      }
      const desc = ["Spiral: arms of young blue stars and pink nebulas around a golden bulge of old stars.", "Barred spiral, like the Milky Way: the arms start from a bar of old stars across the middle.", "Elliptical: a smooth egg of old reddish stars, with little gas left to make new ones.", "Irregular: no neat shape, often stirred up by a close encounter, full of star-forming clumps."];
      return (t, dt) => {
        const spin = reduced ? 0 : dt;
        galaxy.rotation.y -= spin * 0.05;
        const show = morph < 2; ring.visible = show && level >= 1;
        tracers.forEach(m => { m.visible = show && level >= 1; const { r } = m.userData; m.userData.th -= spin * (vTot(r, dm) / r) * 0.9; m.position.set(Math.cos(m.userData.th) * r, 0.05, Math.sin(m.userData.th) * r); });
        let html = desc[morph];
        if (level >= 1 && show) html += `<br>Gold ring: the Sun's orbit, about 26,000 light-years out, one lap in about 230 million years. Blue dots are tracer stars.`;
        if (level >= 2 && show) html += `<br>Tracer speeds (km/s): ${radii.map(r => Math.round(vTot(r, dm) * VSCALE)).join(" · ")} at radii 2 to 10. ${dm ? "With a dark halo the outer stars keep up: the curve is flat, as observed." : "Without dark matter, outer stars would crawl and the disc would not match observations."}`;
        if (level >= 3 && chart === 1) html += `<br>H₀ = ${H0.toFixed(1)} km/s/Mpc gives a Hubble time 1/H₀ ≈ ${(977.8 / H0).toFixed(1)} billion years. Planck (early universe) says 67.4 ± 0.5; SH0ES Cepheids and supernovae say about 73.0 ± 1.0.`;
        out.innerHTML = html;
        if (ov) drawChart();
      };
    }, { cam: [0, 13, 17] });
  },
};
