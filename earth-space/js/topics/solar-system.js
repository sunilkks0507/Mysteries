import { stage3d, C, rnd, clamp, reduced } from "../kit.js";

// a = semi-major axis (AU), e = eccentricity, P from Kepler's third law (P² = a³), r = display radius
const PLANETS = [
  { n: "Mercury", a: 0.387, e: 0.206, w: 77, c: "#b8a99a", r: 0.22 },
  { n: "Venus", a: 0.723, e: 0.007, w: 131, c: "#f1d29a", r: 0.36 },
  { n: "Earth", a: 1.0, e: 0.017, w: 103, c: "#5fb2ff", r: 0.38 },
  { n: "Mars", a: 1.524, e: 0.093, w: 336, c: "#e0703f", r: 0.28 },
  { n: "Jupiter", a: 5.203, e: 0.048, w: 14, c: "#e2b98c", r: 1.0 },
  { n: "Saturn", a: 9.537, e: 0.054, w: 93, c: "#f0dca0", r: 0.85, ring: true },
  { n: "Uranus", a: 19.19, e: 0.047, w: 173, c: "#9fe6ea", r: 0.6 },
  { n: "Neptune", a: 30.07, e: 0.009, w: 48, c: "#5d82ff", r: 0.58 },
];
const D2R = Math.PI / 180;

export default {
  id: "solar-system",
  title: "Solar system",
  hook: "Eight planets, hundreds of moons and trillions of icy leftovers all circle one ordinary star, and every one of them follows the same simple rules.",
  levels: {
    explorer: {
      story: [
        "Our solar system is the Sun and everything that travels around it. The Sun is a star, a giant ball of glowing hot gas. It is so big that about a million Earths could fit inside it. Its gravity holds everything else in place, like an invisible string tying each planet to the middle.",
        "Closest to the Sun are four small rocky planets: Mercury, Venus, Earth and Mars. Farther out are four giants. Jupiter and Saturn are mostly gas. Uranus and Neptune are icy giants with a lot of water, ammonia and methane inside. Between Mars and Jupiter sits a belt of rocky asteroids.",
        "Planets close to the Sun race around quickly. Mercury finishes a lap in just 88 days. Neptune is so far away that one of its years lasts 165 Earth years. Beyond Neptune is the Kuiper Belt, a ring of icy worlds where Pluto lives, and far beyond that a giant cloud of comets.",
        "All of this formed about 4.6 billion years ago from a spinning cloud of gas and dust. Most of the cloud fell into the middle and became the Sun. The leftovers flattened into a disc, and the bits stuck together to build planets. That is why the planets all orbit in the same direction and nearly in the same flat plane.",
      ],
      analogy: "If the Sun were a front door, Earth would be a peppercorn about 26 metres away, and Neptune would be a peanut almost a kilometre down the street. Space is mostly empty.",
      facts: [
        "The Sun holds about 99.8% of all the mass in the solar system.",
        "Jupiter is so big that all the other planets could fit inside it.",
        "Saturn has more than 270 known moons, the most of any planet.",
        "Sunlight takes about 8 minutes to reach Earth and about 4 hours to reach Neptune.",
      ],
      quiz: [
        { q: "Which planet takes the shortest time to go around the Sun?", a: ["Earth", "Mercury", "Jupiter"], c: 1, why: "Mercury is closest to the Sun, so it has the shortest path and moves fastest. Its year is 88 days." },
        { q: "What holds the planets in their orbits?", a: ["Magnetism", "Wind from the Sun", "The Sun's gravity"], c: 2, why: "Gravity pulls every planet toward the Sun while its sideways speed keeps it from falling in." },
        { q: "Where is the Kuiper Belt?", a: ["Beyond Neptune", "Between Earth and Mars", "Inside the Sun"], c: 0, why: "The Kuiper Belt is a ring of icy bodies, including Pluto, past Neptune's orbit." },
      ],
    },
    builder: {
      story: [
        "Astronomers measure the solar system in astronomical units (AU). One AU is the average distance from Earth to the Sun, about 150 million kilometres. Mars is 1.5 AU from the Sun, Jupiter 5.2 AU and Neptune about 30 AU. Pluto wanders between about 30 and 49 AU.",
        "In the early 1600s Johannes Kepler studied careful observations of Mars and found three rules. First, orbits are ellipses, slightly squashed circles, with the Sun at one focus. Second, a planet speeds up near the Sun and slows down far away. Third, the farther out a planet is, the longer its year, following a precise pattern.",
        "That pattern is Kepler's third law: the square of the orbital period in years equals the cube of the distance in AU. Jupiter is 5.2 AU away, so its period is the square root of 5.2³, about 11.9 years. The model on the left uses exactly this rule to move every planet at its true relative speed.",
        "Isaac Newton later showed why. Gravity weakens with the square of distance. Far from the Sun the pull is weaker, so a planet needs less speed to stay in orbit, and it also has a longer path. Both effects make outer years much longer. Earth moves at about 30 km/s, Neptune at only about 5.4 km/s.",
      ],
      analogy: "An orbit is like a ball whirled on a string, except the string is gravity and it gets weaker the longer it is. A long, weak string lets the ball swing slowly.",
      facts: [
        "1 AU ≈ 149.6 million km.",
        "Earth's orbital speed is about 30 km/s, roughly 100 times faster than a passenger jet.",
        "Mercury's orbit is the most stretched of the planets, with eccentricity 0.21.",
        "Pluto was reclassified as a dwarf planet in 2006 because it has not cleared its orbit of other objects.",
      ],
      maths: [["P² = a³  (P in years, a in AU)", "Kepler's third law: Jupiter at 5.2 AU has P = √(5.2³) ≈ 11.9 years."]],
      quiz: [
        { q: "A planet orbits at 4 AU. Using P² = a³, what is its period?", a: ["4 years", "8 years", "16 years", "64 years"], c: 1, why: "a³ = 64, and √64 = 8 years." },
        { q: "Where in its orbit does a planet move fastest?", a: ["Farthest from the Sun", "It always moves at the same speed", "Closest to the Sun"], c: 2, why: "Kepler's second law: it sweeps equal areas in equal times, so it moves fastest near the Sun." },
        { q: "What shape are planetary orbits?", a: ["Ellipses with the Sun at one focus", "Perfect circles centred on Earth", "Spirals"], c: 0, why: "Kepler's first law. Most planetary ellipses are very close to circles." },
      ],
    },
    scholar: {
      story: [
        "Newton's law of gravitation turns Kepler's laws into consequences of one force. For two bodies the orbit is a conic section. Bound orbits are ellipses with semi-major axis a and eccentricity e, with closest approach (perihelion) a(1 − e) and farthest (aphelion) a(1 + e). The period depends only on a and the total mass: P² = 4π²a³ / G(M + m).",
        "The second law is conservation of angular momentum. Gravity is a central force, so it exerts no torque about the Sun, and r × v stays constant. The rate at which area is swept, dA/dt = L / 2m, is therefore fixed. Turn on the equal-area wedges in the model: each coloured slice covers the same time and has the same area.",
        "Finding where a planet is at a given time needs Kepler's equation, M = E − e·sin E, linking the mean anomaly M (which grows uniformly with time) to the eccentric anomaly E. It has no closed-form solution, so it is solved numerically, exactly as this model does every frame with Newton's method.",
        "Real orbits are not perfect ellipses. The planets tug on each other, causing slow precession of perihelia and resonances. Neptune and Pluto are locked in a 3:2 resonance that keeps them from colliding. Mercury's perihelion advances by an extra 43 arcseconds per century that Newton could not explain; general relativity accounts for it exactly.",
      ],
      analogy: "Angular momentum works like a figure skater: pulling in close to the Sun, the planet spins along faster; drifting out, it slows, always sweeping the same area per second.",
      facts: [
        "The vis-viva equation gives orbital speed anywhere on the ellipse from r and a alone.",
        "Neptune was found in 1846 from its gravitational pull on Uranus before anyone saw it.",
        "Jupiter's gravity opens Kirkwood gaps in the asteroid belt at resonances such as 3:1 and 2:1.",
        "Earth is closest to the Sun in early January, during northern winter. Seasons come from axial tilt, not distance.",
      ],
      maths: [
        ["P² = 4π²a³ / G(M☉ + m)", "Newton's form of Kepler's third law, used to weigh stars and planets from their satellites."],
        ["v² = GM (2/r − 1/a)", "Vis-viva equation: speed at distance r on an orbit of semi-major axis a."],
        ["M = E − e·sin E", "Kepler's equation, solved numerically to place a planet at a given time."],
        ["dA/dt = L / 2m = constant", "Equal areas in equal times follows from conservation of angular momentum."],
      ],
      quiz: [
        { q: "Kepler's second law is a consequence of which conservation law?", a: ["Energy", "Angular momentum", "Linear momentum", "Mass"], c: 1, why: "Gravity is central, so there is no torque about the Sun and angular momentum is conserved." },
        { q: "An orbit has a = 2 AU and e = 0.5. What is its perihelion distance?", a: ["0.5 AU", "1 AU", "3 AU"], c: 1, why: "q = a(1 − e) = 2 × 0.5 = 1 AU." },
        { q: "What explained the leftover 43″ per century in Mercury's perihelion precession?", a: ["A hidden planet called Vulcan", "Solar wind drag", "General relativity"], c: 2, why: "Einstein's 1915 calculation matched it exactly, an early test of general relativity." },
      ],
    },
    frontier: {
      story: [
        "The solar system is being explored again. NASA's OSIRIS-REx dropped a capsule with about 121.6 grams of asteroid Bennu in September 2023. Studies published in 2025 found amino acids, all five nucleobases used in DNA and RNA, and salty minerals left behind as brine evaporated, suggesting Bennu's parent body once had liquid water and rich chemistry.",
        "The giant icy moons are next. ESA's JUICE launched in 2023 and NASA's Europa Clipper in October 2024, both heading for Jupiter around 2030 to 2031. Clipper will fly past Europa dozens of times to judge whether its hidden ocean could support life; JUICE will eventually orbit Ganymede, the first spacecraft to orbit a moon other than our own.",
        "The outer edge is still a puzzle. A handful of extremely distant Kuiper Belt objects have orbits whose long axes and tilts seem clustered. In 2016 Batygin and Brown proposed that an unseen Planet Nine, perhaps 5 to 10 Earth masses on a wide, tilted orbit hundreds of AU out, shepherds them. Critics argue the clustering could be a selection effect of where surveys happened to look.",
        "The Vera C. Rubin Observatory released its first images in 2025 and began its ten-year Legacy Survey of Space and Time, expected to find millions of asteroids and many thousands of new trans-Neptunian objects. Its far larger and better-understood sample should either strengthen the clustering signal, find Planet Nine directly, or show the pattern was never there.",
      ],
      analogy: "Inferring Planet Nine is like seeing several boats in a lake all pointing the same way and asking whether a hidden current pushes them, or whether you only looked at one corner of the lake.",
      facts: [
        "Bennu's sample is the largest ever returned from an asteroid.",
        "Europa Clipper is NASA's largest planetary spacecraft, with solar arrays spanning over 30 metres.",
        "Only a few dozen extreme trans-Neptunian objects (a > 250 AU, perihelion > 30 AU) were known when Planet Nine was proposed.",
        "Rubin's camera has 3.2 gigapixels, the largest digital camera built for astronomy.",
      ],
      maths: [
        ["ϖ = Ω + ω", "Longitude of perihelion: the orbital angle whose apparent clustering among distant objects motivates Planet Nine."],
        ["P_N ≈ (a/AU)^1.5 yr → a ≈ 500 AU gives P ≈ 11,000 yr", "A wide Planet Nine would crawl across the sky, moving only arcseconds per hour."],
        ["F ∝ 1 / r⁴ (reflected light)", "Sunlight in and reflected light out both fade as 1/r², so a planet at 500 AU is extraordinarily faint."],
      ],
      open: [
        "Is the orbital clustering of extreme Kuiper Belt objects real, or an artefact of survey selection biases?",
        "If Planet Nine exists, did it form where it is, get scattered outward by the giants, or get captured from another star?",
        "Do Europa and Enceladus have ocean chemistry and energy sources that could support life?",
        "What did Bennu's watery parent body reveal about how ingredients for life were delivered to the early Earth?",
      ],
      quiz: [
        { q: "What did analysis of the Bennu sample find?", a: ["Living microbes", "Amino acids and all five nucleobases", "Liquid water still inside it", "Nothing organic"], c: 1, why: "2025 papers reported amino acids, nucleobases and evaporite minerals, not life." },
        { q: "What is the main evidence offered for Planet Nine?", a: ["A direct image", "Clustering of orbits of distant Kuiper Belt objects", "A wobble in the Sun's light"], c: 1, why: "It is inferred from the apparent alignment of extreme trans-Neptunian orbits." },
        { q: "Why will Rubin's LSST help settle the Planet Nine debate?", a: ["It can visit Planet Nine", "It measures dark energy only", "It will discover many more distant objects with well-understood survey biases"], c: 2, why: "A large, uniform sample lets astronomers test whether clustering survives once bias is modelled." },
      ],
    },
  },
  sources: [
    ["NASA: Solar System Exploration", "https://science.nasa.gov/solar-system/"],
    ["NASA: Planetary Fact Sheet", "https://nssdc.gsfc.nasa.gov/planetary/factsheet/"],
    ["NASA: OSIRIS-REx mission", "https://science.nasa.gov/mission/osiris-rex/"],
    ["NASA: Europa Clipper", "https://science.nasa.gov/mission/europa-clipper/"],
    ["ESA: JUICE (Jupiter Icy Moons Explorer)", "https://www.esa.int/Science_Exploration/Space_Science/Juice"],
    ["Rubin Observatory", "https://rubinobservatory.org/"],
    ["Batygin & Brown (2016), Evidence for a distant giant planet", "https://arxiv.org/abs/1601.05438"],
    ["Britannica: Kepler's laws of planetary motion", "https://www.britannica.com/science/Keplers-laws-of-planetary-motion"],
  ],

  model(host, level) {
    return stage3d(host, ({ THREE, scene, camera, controls, ui }) => {
      controls.autoRotate = false;
      let scaleMode = 0; // 0 compressed, 1 true
      const disp = a => (scaleMode === 0 ? 2.4 + Math.sqrt(a) * 4.2 : a * 2.2);

      // background stars
      const sg = new THREE.BufferGeometry(), sp = [];
      for (let i = 0; i < 1500; i++) { const v = new THREE.Vector3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize().multiplyScalar(rnd(250, 400)); sp.push(v.x, v.y, v.z); }
      sg.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3));
      scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: "#ffffff", size: 1.1, sizeAttenuation: false, transparent: true, opacity: 0.6 })));

      // sun with glow sprite
      const sun = new THREE.Mesh(new THREE.SphereGeometry(1.3, 32, 24), new THREE.MeshBasicMaterial({ color: "#ffd56b" }));
      scene.add(sun);
      const gc = document.createElement("canvas"); gc.width = gc.height = 128; const g = gc.getContext("2d");
      const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,220,120,1)"); gr.addColorStop(0.3, "rgba(255,170,60,.45)"); gr.addColorStop(1, "rgba(255,140,40,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(gc), depthWrite: false, blending: THREE.AdditiveBlending }));
      glow.scale.set(7, 7, 1); scene.add(glow);
      scene.add(new THREE.PointLight("#fff2d0", 3, 0, 0));

      const ecc = { boost: 1 }; // eccentricity exaggeration (scholar+)
      const solveE = (M, e) => { let E = e < 0.8 ? M : Math.PI; for (let k = 0; k < 8; k++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); return E; };
      // position on ellipse: Sun at focus, perihelion direction w
      const posAt = (a, e, w, M, out) => {
        const E = solveE(M, e), x = a * (Math.cos(E) - e), y = a * Math.sqrt(1 - e * e) * Math.sin(E);
        const r = Math.hypot(x, y), th = Math.atan2(y, x) + w;
        return out.set(Math.cos(th) * r, 0, Math.sin(th) * r);
      };
      const effE = p => clamp(p.e * ecc.boost, 0, 0.9);

      const bodies = PLANETS.map(p => {
        const m = new THREE.Mesh(new THREE.SphereGeometry(p.r * 0.85, 24, 16), new THREE.MeshStandardMaterial({ color: p.c, roughness: 0.7, emissive: p.c, emissiveIntensity: 0.15 }));
        scene.add(m);
        if (p.ring) { const rg = new THREE.Mesh(new THREE.RingGeometry(p.r * 0.95, p.r * 1.6, 48), new THREE.MeshBasicMaterial({ color: "#e8d6a4", side: THREE.DoubleSide, transparent: true, opacity: 0.55 })); rg.rotation.x = -Math.PI / 2 + 0.45; m.add(rg); }
        const lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(129 * 3), 3));
        const line = new THREE.Line(lg, new THREE.LineBasicMaterial({ color: p.c, transparent: true, opacity: 0.35 })); scene.add(line);
        return { p, m, line, lg, P: Math.pow(p.a, 1.5), M0: rnd(0, Math.PI * 2) };
      });

      // map a true-AU position to display space radially (keeps ellipse shape in true mode)
      const tmp = new THREE.Vector3();
      const toDisp = (v, a) => { const r = v.length(); if (r === 0) return v; const s = scaleMode === 0 ? disp(r) / r : disp(1); return v.multiplyScalar(scaleMode === 0 ? s : s); };
      const rebuildOrbits = () => {
        bodies.forEach(b => {
          const e = effE(b.p), arr = b.lg.attributes.position;
          for (let i = 0; i <= 128; i++) { posAt(b.p.a, e, b.p.w * D2R, (i / 128) * Math.PI * 2, tmp); toDisp(tmp); arr.setXYZ(i, tmp.x, tmp.y, tmp.z); }
          arr.needsUpdate = true;
        });
        kbRebuild?.(); p9Rebuild?.();
      };

      // equal-area wedges for one chosen body (scholar+)
      let areaOn = level >= 2, areaIdx = 3;
      const areaGroup = new THREE.Group(); scene.add(areaGroup);
      const wedgeCols = [C.gold, C.coral, C.sky, C.leaf, C.pink, C.lilac];
      const rebuildWedges = () => {
        areaGroup.children.forEach(o => { o.geometry.dispose(); o.material.dispose(); }); areaGroup.clear();
        if (!areaOn) return;
        const b = bodies[areaIdx], e = effE(b.p), n = 12;
        for (let k = 0; k < n; k += 2) {
          const verts = [0, 0, 0];
          for (let j = 0; j <= 10; j++) { posAt(b.p.a, e, b.p.w * D2R, ((k + j / 10) / n) * Math.PI * 2, tmp); toDisp(tmp); verts.push(tmp.x, 0, tmp.z); }
          const idx = []; for (let j = 1; j <= 10; j++) idx.push(0, j, j + 1);
          const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3)); geo.setIndex(idx);
          areaGroup.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: wedgeCols[(k / 2) % 6], transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false })));
        }
      };

      // Kuiper belt + extreme TNOs + Planet Nine (frontier)
      let kbRebuild = null, p9Rebuild = null, p9On = true;
      const tnos = [];
      if (level >= 3) {
        const KB = 1600, kg = new THREE.BufferGeometry(), kbData = [];
        for (let i = 0; i < KB; i++) kbData.push({ a: rnd(39, 48), th: rnd(0, Math.PI * 2), y: rnd(-1, 1) });
        kg.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(KB * 3), 3));
        scene.add(new THREE.Points(kg, new THREE.PointsMaterial({ color: "#bcd3e6", size: 0.18, transparent: true, opacity: 0.7 })));
        kbRebuild = () => { const arr = kg.attributes.position; kbData.forEach((d, i) => { const r = disp(d.a); arr.setXYZ(i, Math.cos(d.th) * r, d.y * (scaleMode ? 2 : 0.6), Math.sin(d.th) * r); }); arr.needsUpdate = true; };
        // extreme TNOs with clustered perihelion longitudes (illustrative, after Batygin & Brown 2016)
        const ext = [[250, 0.85, 50], [330, 0.82, 66], [450, 0.85, 72], [300, 0.8, 40], [560, 0.88, 58], [270, 0.83, 85]];
        ext.forEach(([a, e, w]) => {
          const lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(129 * 3), 3));
          const ln = new THREE.Line(lg, new THREE.LineBasicMaterial({ color: C.sky, transparent: true, opacity: 0.55 })); scene.add(ln);
          tnos.push({ a, e, w: w * D2R, lg, ln });
        });
        const p9g = new THREE.BufferGeometry(); p9g.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(129 * 3), 3));
        const p9line = new THREE.Line(p9g, new THREE.LineDashedMaterial({ color: C.coral, dashSize: 3, gapSize: 2 })); scene.add(p9line);
        const p9 = new THREE.Mesh(new THREE.SphereGeometry(0.9, 20, 14), new THREE.MeshBasicMaterial({ color: C.coral })); scene.add(p9);
        p9Rebuild = () => {
          tnos.forEach(t => { const arr = t.lg.attributes.position; for (let i = 0; i <= 128; i++) { posAt(t.a, t.e, t.w, (i / 128) * Math.PI * 2, tmp); toDisp(tmp); arr.setXYZ(i, tmp.x, tmp.y, tmp.z); } arr.needsUpdate = true; });
          const arr = p9g.attributes.position; // anti-aligned to the cluster
          for (let i = 0; i <= 128; i++) { posAt(500, 0.25, (60 + 180) * D2R, (i / 128) * Math.PI * 2, tmp); toDisp(tmp); arr.setXYZ(i, tmp.x, tmp.y, tmp.z); }
          arr.needsUpdate = true; p9line.computeLineDistances();
          posAt(500, 0.25, 240 * D2R, 2.6, tmp); toDisp(tmp); p9.position.copy(tmp);
          p9line.visible = p9.visible = p9On; tnos.forEach(t => (t.ln.visible = p9On));
        };
      }

      const fit = () => {
        const far = level >= 3 ? disp(scaleMode ? 60 : 650) : disp(31);
        camera.position.set(0, far * 0.95, far * 1.25); controls.target.set(0, 0, 0);
        controls.maxDistance = far * 4;
      };

      let speed = 1, t = 0;
      ui.slider("Time speed", 0, 100, 1, 30, v => { speed = Math.pow(v / 100, 2) * 8; return speed < 0.01 ? "paused" : `1 s ≈ ${(speed * 1).toFixed(speed < 1 ? 2 : 1)} yr`; });
      ui.toggle(["Squeezed distances", "True distances"], i => { scaleMode = i; rebuildOrbits(); rebuildWedges(); fit(); });
      if (level >= 2) {
        ui.slider("Stretch orbits", 1, 4, 0.1, 1, v => { ecc.boost = v; rebuildOrbits(); rebuildWedges(); return v === 1 ? "real e" : `e × ${v.toFixed(1)}`; });
        ui.toggle(["Equal areas: Mars", "Mercury", "Off"], i => { areaOn = i < 2; areaIdx = i === 1 ? 0 : 3; rebuildWedges(); });
      }
      if (level >= 3) ui.button("Planet Nine: hide", b => { p9On = !p9On; b.textContent = p9On ? "Planet Nine: hide" : "Planet Nine: show"; p9Rebuild(); });
      const out = ui.readout();
      rebuildOrbits(); rebuildWedges(); fit();

      const dot = c => `<i style="background:${c}"></i>`;
      let lastOut = 0;
      return (time, dt) => {
        t += dt * (reduced ? speed * 0.3 : speed);
        sun.rotation.y += dt * 0.2;
        bodies.forEach(b => {
          const e = effE(b.p), M = b.M0 + (t / b.P) * Math.PI * 2;
          posAt(b.p.a, e, b.p.w * D2R, M, tmp); b.r = tmp.length(); toDisp(tmp); b.m.position.copy(tmp); b.m.rotation.y += dt;
        });
        if (time - lastOut > 0.25) {
          lastOut = time;
          const E = bodies[2];
          if (level === 0) out.innerHTML = `${dot("#5fb2ff")}Earth has done ${t.toFixed(1)} laps. In that time Mercury did ${(t / bodies[0].P).toFixed(1)} and Neptune only ${(t / bodies[7].P).toFixed(2)}.`;
          else if (level === 1) out.innerHTML = `Years passed: <b>${t.toFixed(1)}</b> · periods from P² = a³: Mars ${bodies[3].P.toFixed(2)} yr, Jupiter ${bodies[4].P.toFixed(1)} yr, Saturn ${bodies[5].P.toFixed(1)} yr, Neptune ${bodies[7].P.toFixed(0)} yr`;
          else {
            const b = bodies[areaIdx], a = b.p.a, e = effE(b.p), r = b.r, v = 29.78 * Math.sqrt(2 / r - 1 / a);
            out.innerHTML = `${dot(b.p.c)}${b.p.n}: a = ${a.toFixed(3)} AU, e = ${e.toFixed(3)}, r = ${r.toFixed(3)} AU, speed (vis-viva) = <b>${v.toFixed(1)} km/s</b>` +
              (areaOn ? ` · each coloured wedge = 1/12 of its year, all the same area` : "") +
              (level >= 3 ? `<br>${dot(C.sky)}extreme Kuiper Belt objects with clustered perihelia · ${dot(C.coral)}hypothetical Planet Nine (a ≈ 500 AU, P ≈ ${Math.round(Math.pow(500, 1.5)).toLocaleString("en-US")} yr) · ${dot("#bcd3e6")}Kuiper Belt 39–48 AU` : "");
          }
        }
      };
    }, { cam: [0, 30, 40] });
  },
};
