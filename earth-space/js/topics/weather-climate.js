import { stage3d, C, rnd, clamp, reduced } from "../kit.js";

export default {
  id: "weather-climate",
  title: "Weather & climate",
  hook: "Weather is your mood today. Climate is your personality. And right now Earth's personality is changing fast.",
  levels: {
    explorer: {
      story: [
        "Weather is what the sky is doing right now: sunny, windy, rainy or snowy. Climate is the usual weather of a place over many years. Rome has a sunny climate even though it sometimes rains there.",
        "The Sun heats Earth unevenly. Near the equator sunlight hits almost straight down, so it is hot. Near the poles it comes in at a slant and spreads out, so it is cold. The air tries to even this out by moving. Moving air is wind.",
        "Because Earth spins, winds don't blow straight from the poles to the equator. They curve. That is why there are steady belts of wind around the planet, like the trade winds that carried sailing ships across the oceans.",
        "Earth's air also acts like a cosy blanket. Gases such as carbon dioxide and water vapour trap some of the heat that the ground gives off. Without them Earth would be frozen. But burning coal, oil and gas adds more carbon dioxide, making the blanket thicker, so the planet is warming.",
      ],
      analogy: "The greenhouse effect is like a blanket on a cold night: the blanket doesn't make heat, but it keeps more of your body's heat in. Adding a second blanket makes you warmer.",
      facts: [
        "Without its greenhouse gases, Earth's average temperature would be about −18 °C instead of about +15 °C.",
        "2024 was the warmest year ever measured, about 1.55 °C warmer than before factories.",
        "The trade winds blow from east to west near the equator.",
        "There is more carbon dioxide in the air now than at any time in at least 800,000 years.",
      ],
      quiz: [
        { q: "What is the difference between weather and climate?", a: ["Weather is today, climate is the long-term pattern", "They are the same", "Climate only happens in summer"], c: 0, why: "Climate is weather averaged over decades." },
        { q: "Why is the equator hotter than the poles?", a: ["It is closer to the Sun", "Sunlight hits it more directly", "It has more volcanoes"], c: 1, why: "Direct sunlight concentrates energy on a smaller area." },
        { q: "What does carbon dioxide do in the air?", a: ["Makes clouds", "Blocks all sunlight", "Traps some outgoing heat"], c: 2, why: "CO₂ absorbs infrared heat from the surface and sends some back down." },
      ],
    },
    builder: {
      story: [
        "Warm air at the equator rises, flows toward the poles high up, sinks around 30° latitude and flows back along the surface. This loop is the Hadley cell. Further out are the Ferrel cell (30°–60°) and the polar cell (60°–90°). The sinking air at 30° is dry, which is why many great deserts, like the Sahara, sit there.",
        "The Coriolis effect is the apparent sideways push on anything moving across a spinning planet. It bends winds to the right in the Northern Hemisphere and to the left in the Southern. It turns the returning Hadley flow into the easterly trade winds and the Ferrel flow into the westerlies that carry storms across Europe and North America.",
        "Weather systems are swirls of high and low pressure. Air spirals into lows, rises, cools and forms clouds and rain. Highs bring sinking air and clear skies. Fronts are boundaries between warm and cold air masses, where most mid-latitude rain happens.",
        "The greenhouse effect works with infrared light. Sunlight passes through the air and warms the ground. The ground glows back in infrared, which CO₂, methane and water vapour absorb and re-emit, partly back downward. CO₂ has risen from about 280 parts per million before 1850 to about 424 ppm in 2024, mainly from fossil fuels.",
      ],
      analogy: "The Coriolis effect is like trying to roll a ball straight across a spinning merry-go-round: to someone riding it, the ball seems to curve away even though nothing pushed it sideways.",
      facts: [
        "Doubling CO₂ adds about 3.9 watts of heating per square metre of Earth's surface, before feedbacks.",
        "The jet stream, a fast river of air about 10 km up, can exceed 300 km/h.",
        "Hurricanes spin the opposite way in the Southern Hemisphere because of Coriolis.",
        "Over 90% of the extra heat trapped by greenhouse gases goes into the oceans.",
      ],
      maths: [["Radiative forcing ΔF ≈ 5.35 × ln(C / C₀) W/m²", "Each doubling of CO₂ adds the same extra heating, about 3.7–3.9 W/m²."]],
      quiz: [
        { q: "Why are many deserts near 30° latitude?", a: ["Dry air sinks there at the edge of the Hadley cell", "They are closest to the Sun", "The oceans are far away"], c: 0, why: "Sinking air warms and dries, suppressing rain." },
        { q: "In the Northern Hemisphere, Coriolis deflects moving air to the…", a: ["Left", "Right", "Up"], c: 1, why: "To the right in the north, to the left in the south." },
        { q: "About how much CO₂ was in the air in 2024?", a: ["280 ppm", "1,000 ppm", "About 424 ppm"], c: 2, why: "NOAA measured a global average near 424 ppm in 2024." },
      ],
    },
    scholar: {
      story: [
        "Large-scale winds are close to geostrophic balance: the pressure-gradient force is balanced by the Coriolis force, so air flows along isobars rather than across them. The Coriolis parameter f = 2Ω sin φ vanishes at the equator, which is why hurricanes cannot form right on it. The poleward extent of the Hadley cell is set by angular momentum conservation and baroclinic instability, which generates the mid-latitude storms that carry heat poleward.",
        "A zero-dimensional energy balance shows the greenhouse effect quantitatively. Absorbed sunlight S(1 − α)/4 ≈ 240 W/m² must equal emitted infrared σTₑ⁴, giving an effective emission temperature Tₑ ≈ 255 K. The surface is about 33 K warmer because emission to space happens high in the troposphere, where it is colder. Adding CO₂ raises that emission level, and with a lapse rate of about 6.5 K/km the surface must warm.",
        "Warming from a forcing ΔF is ΔT = λ·ΔF, where the climate feedback parameter combines the Planck response with water vapour, lapse-rate, surface albedo and cloud feedbacks. Equilibrium climate sensitivity (ECS), the eventual warming from doubled CO₂, is assessed by IPCC AR6 as likely 2.5–4 °C, best estimate 3 °C. Transient warming is lower because the deep ocean takes centuries to catch up.",
        "Weather forecasting integrates the primitive equations forward from an analysed initial state. Because the atmosphere is chaotic (Lorenz), small errors double every day or two, limiting deterministic skill to around two weeks. Ensembles of perturbed forecasts turn that into probabilities.",
      ],
      analogy: "Raising the emission height is like a radiator moved up into a colder attic: to dump the same heat from a colder place, the whole house underneath has to get warmer.",
      facts: [
        "Earth's albedo is about 0.29 to 0.30.",
        "The Planck feedback alone would give only about 1.2 °C per CO₂ doubling.",
        "Water vapour and lapse-rate feedbacks combined roughly add another 1 °C or so; clouds are the largest uncertainty.",
      ],
      maths: [
        ["S(1 − α)/4 = σTₑ⁴", "With S = 1361 W/m², α = 0.3: Tₑ ≈ 255 K."],
        ["f = 2Ω sin φ", "Coriolis parameter; Ω = 7.29×10⁻⁵ s⁻¹."],
        ["ΔF = 5.35 ln(C/C₀),  ΔT_eq = S · ΔF / F₂ₓ", "Logarithmic forcing; S is ECS, F₂ₓ ≈ 3.9 W/m²."],
        ["C_eff dT/dt = ΔF − λT", "One-box model: heat capacity times warming rate equals forcing minus restoring."],
      ],
      quiz: [
        { q: "What is Earth's effective emission temperature?", a: ["About 255 K", "About 288 K", "About 300 K"], c: 0, why: "Balancing 240 W/m² absorbed with σT⁴ gives ~255 K." },
        { q: "Why do hurricanes not form on the equator?", a: ["The ocean is too cold", "The Coriolis parameter is zero there", "There is no water vapour"], c: 1, why: "f = 2Ω sin φ = 0 at φ = 0, so no rotation can organise." },
        { q: "IPCC AR6's likely range for ECS is…", a: ["0.5–1 °C", "6–9 °C", "2.5–4 °C"], c: 2, why: "Best estimate 3 °C, likely 2.5–4 °C, very likely 2–5 °C." },
      ],
    },
    frontier: {
      story: [
        "Global surface temperature in 2024 was about 1.55 ± 0.13 °C above the 1850–1900 average according to the WMO, the first calendar year above 1.5 °C. A single year is not a breach of the Paris goal, which refers to multi-decade averages, but 2023–2024 warmed faster than many expected. Proposed contributors include El Niño, reduced sulphate aerosols from shipping fuel rules, the Hunga Tonga eruption's water vapour, a solar maximum, and lower low-cloud cover. How much each matters is actively debated.",
        "Earth's energy imbalance, measured by the CERES satellite instruments and Argo ocean floats, roughly doubled from about 0.5 to around 1 W/m² between the mid-2000s and the early 2020s. Much of the rise comes from more absorbed sunlight as clouds and aerosols change, which ties directly to the cloud feedback, still the biggest source of spread in climate sensitivity.",
        "Machine learning has transformed weather prediction. GraphCast (Science, 2023) beat ECMWF's deterministic model on most medium-range scores. GenCast (Nature, 2024) produced 15-day probabilistic ensembles that outperformed ECMWF's ensemble on about 97% of targets. ECMWF made its own AI forecasting system, AIFS, operational in 2025. These models learn from reanalysis data and run in minutes, but whether they extrapolate to unprecedented extremes remains an open question.",
        "Other frontiers: kilometre-scale climate models that resolve convection, the 'pattern effect' (why the eastern Pacific has warmed less than models predict, which affects near-term sensitivity), possible slowdown of the Atlantic Meridional Overturning Circulation, and attribution science that quantifies how much climate change altered a specific heatwave or flood within days.",
      ],
      analogy: "Measuring Earth's energy imbalance is like checking a bank balance that takes in and spends about 340 units a day and trying to detect a surplus of 1. You need extraordinary bookkeeping, which is why both satellites and thousands of ocean floats are used.",
      facts: [
        "Around 4,000 Argo floats profile the upper 2,000 m of the ocean.",
        "GenCast generates a 15-day ensemble forecast in about 8 minutes on a single TPU.",
        "Only about 1% of the energy imbalance warms the atmosphere; about 90% warms the ocean.",
        "ECS 'very likely' range in AR6 is 2–5 °C, narrower than any previous IPCC assessment.",
      ],
      maths: [
        ["N = ΔF + λΔT,  λ = λ_Planck + λ_WV + λ_LR + λ_albedo + λ_cloud", "Energy imbalance N; feedbacks sum to the net λ (negative for a stable climate)."],
        ["ECS = −F₂ₓ / λ", "With F₂ₓ ≈ 3.9 W/m² and λ ≈ −1.3 W m⁻² K⁻¹ gives ≈ 3 °C."],
        ["TCR ≈ F₂ₓ / (−λ + κ)", "Transient response reduced by ocean heat uptake efficiency κ."],
      ],
      open: [
        "How much did reduced aerosols and low clouds drive the 2023–2024 temperature spike?",
        "Will the eastern Pacific 'pattern effect' reverse, raising effective sensitivity?",
        "Can AI weather models be trusted for record-breaking extremes outside their training data?",
        "Is the AMOC approaching a tipping point this century?",
      ],
      quiz: [
        { q: "What was 2024's global temperature anomaly per WMO?", a: ["About 1.1 °C", "About 1.55 °C", "About 2.5 °C"], c: 1, why: "WMO's consolidated datasets put it near 1.55 ± 0.13 °C." },
        { q: "Which feedback dominates the uncertainty in ECS?", a: ["Clouds", "Planck", "Water vapour"], c: 0, why: "Cloud feedback has the widest spread across lines of evidence." },
        { q: "What did GenCast improve on?", a: ["Hurricane naming", "Seasonal rainfall in Africa only", "15-day probabilistic ensemble forecasts"], c: 2, why: "It beat ECMWF's ENS on about 97% of evaluated targets." },
      ],
    },
  },
  sources: [
    ["WMO: 2024 warmest year on record, about 1.55 °C", "https://wmo.int/media/news/wmo-confirms-2024-warmest-year-record-about-155degc-above-pre-industrial-level"],
    ["IPCC AR6 Working Group I: The Physical Science Basis", "https://www.ipcc.ch/report/ar6/wg1/"],
    ["NOAA Global Monitoring Laboratory: Trends in CO₂", "https://gml.noaa.gov/ccgg/trends/"],
    ["NASA Climate: Evidence and causes", "https://science.nasa.gov/climate-change/"],
    ["NOAA SciJinks: What is the Coriolis effect?", "https://scijinks.gov/coriolis/"],
    ["Google DeepMind: GenCast (Nature, 2024)", "https://deepmind.google/discover/blog/gencast-predicts-weather-and-the-risks-of-extreme-conditions-with-sota-accuracy/"],
    ["NASA CERES: Earth's radiation budget", "https://ceres.larc.nasa.gov/"],
  ],
  model(host, level) {
    let mode = 0, spin = 1, co2 = 424, ecs = 3;
    return stage3d(host, ({ THREE, scene, ui, camera }) => {
      // ── procedural Earth texture
      const tc = document.createElement("canvas"); tc.width = 512; tc.height = 256; const g = tc.getContext("2d");
      const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
      const vn = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
        const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
      const img = g.createImageData(512, 256);
      for (let y = 0; y < 256; y++) for (let x = 0; x < 512; x++) {
        const lat = (0.5 - y / 256) * 180; let n = 0, a = 0.5, f = 1;
        for (let k = 0; k < 5; k++) { n += a * vn((x % 512) / 40 * f, y / 40 * f); a *= 0.5; f *= 2; }
        const land = n > 0.53, ice = Math.abs(lat) > 72 - n * 10, desert = land && Math.abs(Math.abs(lat) - 25) < 9;
        const i = (y * 512 + x) * 4;
        const col = ice ? [235, 242, 248] : land ? (desert ? [200, 170, 110] : [70 + n * 60, 110 + n * 40, 60]) : [20, 70 + n * 50, 120 + n * 50];
        img.data[i] = col[0]; img.data[i + 1] = col[1]; img.data[i + 2] = col[2]; img.data[i + 3] = 255;
      }
      g.putImageData(img, 0, 0);
      const tex = new THREE.CanvasTexture(tc); tex.colorSpace = THREE.SRGBColorSpace;
      const globeMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 });
      const globe = new THREE.Mesh(new THREE.SphereGeometry(3, 64, 48), globeMat); scene.add(globe);
      const atmoMat = new THREE.MeshBasicMaterial({ color: "#7fc8ff", transparent: true, opacity: 0.12, side: THREE.BackSide, depthWrite: false });
      const atmo = new THREE.Mesh(new THREE.SphereGeometry(3.35, 48, 32), atmoMat); scene.add(atmo);
      const blanketMat = new THREE.MeshBasicMaterial({ color: "#ff9a6a", transparent: true, opacity: 0.0, depthWrite: false });
      const blanket = new THREE.Mesh(new THREE.SphereGeometry(3.45, 48, 32), blanketMat); scene.add(blanket);

      // ── wind particles
      const N = reduced ? 700 : 1600, R0 = 3.08;
      const pos = new Float32Array(N * 3), col = new Float32Array(N * 3), P = [];
      for (let i = 0; i < N; i++) P.push({ lat: rnd(-85, 85), lon: rnd(0, 360) });
      const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.BufferAttribute(pos, 3)); pg.setAttribute("color", new THREE.BufferAttribute(col, 3));
      const pts = new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.06, vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false }));
      scene.add(pts);
      const belt = lat => { const a = Math.abs(lat); return a < 30 ? 0 : a < 60 ? 1 : 2; };
      const beltCol = [new THREE.Color(C.gold), new THREE.Color(C.sky), new THREE.Color(C.lilac)];
      // surface wind velocity (deg/s) for a given latitude: meridional (no-spin) vs zonal (spin)
      function wind(lat) {
        const a = Math.abs(lat), s = Math.sign(lat) || 1, b = belt(lat);
        // meridional: toward equator in Hadley/polar, poleward in Ferrel
        const toEq = b === 1 ? s : -s;
        const strength = Math.sin((a % 30) / 30 * Math.PI) * 0.8 + 0.2;
        const v = toEq * strength * 6;
        const u = (b === 1 ? 1 : -1) * strength * 14; // westerlies +, easterlies −
        return { u: u * spin, v: v * (1 - spin * 0.75) };
      }
      // vertical cells on a cut plane (side view loops)
      const cells = new THREE.Group(); scene.add(cells);
      const cellCols = [C.gold, C.sky, C.lilac];
      [1, -1].forEach(s => [0, 1, 2].forEach(k => {
        const a0 = (k * 30) * Math.PI / 180, a1 = ((k + 1) * 30) * Math.PI / 180, pts2 = [];
        const dir = (k === 1 ? -1 : 1);
        for (let i = 0; i <= 40; i++) { const t = (i / 40) * Math.PI * 2, a = (a0 + a1) / 2 + Math.cos(t) * (a1 - a0) * 0.42, rr = 3.55 + Math.sin(t) * 0.35 * dir;
          pts2.push(new THREE.Vector3(Math.cos(a) * rr, s * Math.sin(a) * rr, 0)); }
        const curve = new THREE.CatmullRomCurve3(pts2, true);
        const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 60, 0.035, 6, true), new THREE.MeshBasicMaterial({ color: cellCols[k], transparent: true, opacity: 0.85 }));
        m.userData = { curve, k }; cells.add(m);
        const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.25, 8), new THREE.MeshBasicMaterial({ color: cellCols[k] }));
        arrow.userData = { curve, off: Math.random(), s, dir: k === 1 ? -1 : 1 }; cells.add(arrow);
      }));
      cells.position.x = 0; cells.rotation.y = 0;

      // ── infrared photons for greenhouse mode
      const M = 160, ir = [];
      const irGeo = new THREE.SphereGeometry(0.05, 6, 4);
      for (let i = 0; i < M; i++) { const m = new THREE.Mesh(irGeo, new THREE.MeshBasicMaterial({ color: C.coral, transparent: true })); m.visible = false; scene.add(m); ir.push({ m, r: 3, d: new THREE.Vector3(), out: true, t: Math.random() * 3 }); }
      const sunRays = new THREE.Group(); scene.add(sunRays);
      for (let i = 0; i < 9; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 4, 4), new THREE.MeshBasicMaterial({ color: C.gold, transparent: true, opacity: 0.5 })); l.rotation.z = Math.PI / 2; l.position.set(6, (i - 4) * 0.6, 0); sunRays.add(l); }

      // ── overlay graph for scholar/frontier
      const box = host.querySelector(".stagebox:last-of-type") || host.lastElementChild;
      let ov = null, og = null;
      if (level >= 2) { ov = document.createElement("canvas"); Object.assign(ov.style, { position: "absolute", right: "10px", top: "10px", width: "220px", height: "130px", pointerEvents: "none" }); ov.width = 440; ov.height = 260; box.append(ov); og = ov.getContext("2d"); }

      // ── controls
      let tSurf = 0;
      ui.toggle(["Wind belts", "Greenhouse"], i => { mode = i; }, level >= 2 ? 1 : 0);
      ui.slider("Earth's spin", 0, 1, 0.01, 1, v => { spin = v; return v < 0.05 ? "not spinning" : v > 0.95 ? "real spin" : Math.round(v * 100) + "%"; });
      ui.slider("CO₂", 180, 1200, 1, co2, v => { co2 = v; return v + " ppm"; });
      if (level >= 2) ui.slider("Climate sensitivity", 1.5, 5, 0.1, ecs, v => { ecs = v; return v.toFixed(1) + " °C per doubling"; });
      const r = ui.readout();
      camera.position.set(0, 2.5, 11);

      const v3 = new THREE.Vector3();
      const toXYZ = (lat, lon, rr, out) => { const la = lat * Math.PI / 180, lo = lon * Math.PI / 180; return out.set(Math.cos(la) * Math.cos(lo) * rr, Math.sin(la) * rr, -Math.cos(la) * Math.sin(lo) * rr); };
      let lastR = 0;
      return (t, dt) => {
        const F = 5.35 * Math.log(co2 / 280), dTeq = ecs * F / 3.9;
        tSurf += (dTeq - tSurf) * Math.min(1, dt * 1.2);
        globe.rotation.y += dt * 0.08 * spin;
        const windMode = mode === 0;
        pts.visible = windMode; cells.visible = windMode; sunRays.visible = !windMode;
        cells.rotation.y = -globe.rotation.y * 0 + 0.0;
        if (windMode) {
          for (let i = 0; i < N; i++) {
            const p = P[i], w = wind(p.lat);
            p.lon += w.u * dt / Math.max(0.2, Math.cos(p.lat * Math.PI / 180)); p.lat += w.v * dt;
            if (Math.abs(p.lat) > 87 || Math.abs(p.lat) < 0.5 || Math.random() < 0.002) { p.lat = rnd(-85, 85); p.lon = rnd(0, 360); }
            toXYZ(p.lat, p.lon + globe.rotation.y * 180 / Math.PI, R0, v3);
            pos[i * 3] = v3.x; pos[i * 3 + 1] = v3.y; pos[i * 3 + 2] = v3.z;
            const c = beltCol[belt(p.lat)]; col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
          }
          pg.attributes.position.needsUpdate = true; pg.attributes.color.needsUpdate = true;
          cells.children.forEach(o => { if (o.geometry.type === "ConeGeometry") { const u = ((t * 0.12 * o.userData.dir + o.userData.off) % 1 + 1) % 1; o.position.copy(o.userData.curve.getPointAt(u)); const tg = o.userData.curve.getTangentAt(u).multiplyScalar(o.userData.dir); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tg.normalize()); } });
          blanketMat.opacity = 0; globeMat.color.setRGB(1, 1, 1); ir.forEach(o => (o.m.visible = false));
        } else {
          // greenhouse: blanket thickness and photons
          const trap = clamp(0.25 + 0.18 * Math.log(co2 / 180), 0.05, 0.85);
          blanketMat.opacity = clamp(0.03 + (co2 - 180) / 1500, 0, 0.5);
          const warm = clamp(tSurf / 6, -0.3, 1);
          globeMat.color.setRGB(1, 1 - Math.max(0, warm) * 0.35, 1 - Math.max(0, warm) * 0.5);
          ir.forEach(o => {
            o.t -= dt; const m = o.m;
            if (o.t <= 0 && !m.visible) { m.visible = true; o.r = 3.02; o.out = true; o.d.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize(); o.bounced = false; }
            if (!m.visible) return;
            o.r += (o.out ? 1 : -1) * dt * 1.6;
            if (o.out && o.r > 3.45 && !o.bounced) { o.bounced = true; if (Math.random() < trap) o.out = false; }
            if (o.r < 3.0 || o.r > 6.5) { m.visible = false; o.t = rnd(0, 2); }
            m.position.copy(o.d).multiplyScalar(o.r);
            m.material.color.set(o.out ? C.coral : "#ffb08a"); m.material.opacity = o.r > 5.5 ? (6.5 - o.r) : 1;
          });
          sunRays.children.forEach((l, i) => { l.material.opacity = 0.25 + 0.25 * Math.sin(t * 3 + i); });
        }
        // overlay chart: equilibrium warming vs CO₂ with sensitivity band
        if (og && t - lastR > 0.1) {
          lastR = t; const W = 440, H = 260; og.clearRect(0, 0, W, H); og.fillStyle = "rgba(8,26,32,0.8)"; og.fillRect(0, 0, W, H);
          og.font = "22px Inter Tight, sans-serif"; og.fillStyle = "rgba(243,236,224,.7)"; og.fillText("Equilibrium warming vs CO₂", 14, 30);
          const px = c => 30 + (c - 180) / 1020 * (W - 50), py = d => H - 30 - (d + 2) / 12 * (H - 70);
          const curve = (S, color, wdt) => { og.strokeStyle = color; og.lineWidth = wdt; og.beginPath(); for (let c = 180; c <= 1200; c += 20) { const y = py(S * 5.35 * Math.log(c / 280) / 3.9); c === 180 ? og.moveTo(px(c), y) : og.lineTo(px(c), y); } og.stroke(); };
          if (level >= 3) { // AR6 likely band 2.5–4 and very likely 2–5
            const band = (lo, hi, a) => { og.fillStyle = `rgba(255,122,87,${a})`; og.beginPath(); for (let c = 180; c <= 1200; c += 20) og.lineTo(px(c), py(hi * 5.35 * Math.log(c / 280) / 3.9)); for (let c = 1200; c >= 180; c -= 20) og.lineTo(px(c), py(lo * 5.35 * Math.log(c / 280) / 3.9)); og.fill(); };
            band(2, 5, 0.15); band(2.5, 4, 0.25);
          }
          og.strokeStyle = "rgba(243,236,224,.25)"; og.lineWidth = 1; og.beginPath(); og.moveTo(px(180), py(0)); og.lineTo(px(1200), py(0)); og.stroke();
          curve(ecs, C.gold, 3);
          [280, 424, 560].forEach(c => { og.fillStyle = "rgba(243,236,224,.5)"; og.fillRect(px(c) - 1, H - 34, 2, 8); og.font = "18px Inter Tight, sans-serif"; og.fillText(c, px(c) - 14, H - 8); });
          og.fillStyle = C.gold; og.beginPath(); og.arc(px(co2), py(dTeq), 7, 0, 7); og.fill();
          if (level >= 3) { og.fillStyle = "rgba(255,170,140,.9)"; og.font = "18px Inter Tight, sans-serif"; og.fillText("AR6 likely / very likely ECS", 14, 54); }
        }
        // readout
        if (t - (r._t || 0) > 0.15) {
          r._t = t;
          if (mode === 0) {
            r.innerHTML = level === 0
              ? `<i style="background:${C.gold}"></i>trade winds &nbsp; <i style="background:${C.sky}"></i>westerlies &nbsp; <i style="background:${C.lilac}"></i>polar easterlies. Slow Earth's spin and the winds stop curving.`
              : `<i style="background:${C.gold}"></i>Hadley cell 0–30° &nbsp; <i style="background:${C.sky}"></i>Ferrel cell 30–60° &nbsp; <i style="background:${C.lilac}"></i>polar cell 60–90° · Coriolis parameter at 45°: f = ${(2 * 7.29e-5 * spin * Math.sin(Math.PI / 4)).toExponential(2)} s⁻¹`;
          } else {
            const base = level === 0 ? `CO₂ ${co2} ppm → planet ${tSurf >= 0 ? "warmer" : "cooler"} by about <b>${Math.abs(tSurf).toFixed(1)} °C</b> than before factories (280 ppm). Orange dots are heat escaping; some bounce back.`
              : `CO₂ ${co2} ppm · forcing ΔF = 5.35·ln(${co2}/280) = <b>${F.toFixed(2)} W/m²</b> · equilibrium warming ≈ <b>${dTeq.toFixed(1)} °C</b>`;
            r.innerHTML = base + (level >= 2 ? ` (ECS ${ecs.toFixed(1)} °C)` : "") + (level >= 3 ? ` · AR6 likely range at this CO₂: ${(2.5 * F / 3.9).toFixed(1)}–${(4 * F / 3.9).toFixed(1)} °C` : "");
          }
        }
      };
    }, { cam: [0, 2.5, 11] });
  },
};
