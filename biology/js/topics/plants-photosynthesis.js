import { stage2d, stage3d, C, rnd, clamp, text, arrow, fmt, reduced } from "../kit.js";

// Photosynthesis rate model: three "caps" (light, CO2, temperature/enzyme capacity) combined with a soft minimum,
// so the rate rises with whichever factor is scarcest and plateaus when another factor takes over (Blackman-style).
const capLight = L => 110 * (1 - Math.exp(-L / 30));                 // L: 0-100 % full sun
const capCO2 = c => 150 * c / (c + 520);                              // c: CO2 reaching the chloroplast, ppm
const capTemp = T => 120 * Math.exp(-Math.pow((T - 30) / (T < 30 ? 13 : 6.5), 2)); // enzymes: optimum ~30 C
const softMin = (a, b, c, k = 7) => Math.pow(Math.pow(Math.max(a, 1e-3), -k) + Math.pow(Math.max(b, 1e-3), -k) + Math.pow(Math.max(c, 1e-3), -k), -1 / k);

export default {
  id: "plants-photosynthesis",
  title: "Plants & photosynthesis",
  station: "organism",
  hook: "Every breath you take was made by a plant turning sunlight, air and water into sugar.",
  analogy: "A leaf is a solar-powered kitchen. Sunlight is the oven's power, carbon dioxide from the air and water from the roots are the ingredients, and sugar is the meal. Oxygen is the steam that drifts out of the kitchen window, and it happens to be the gas we breathe.",
  model: {
    title: "Leaf lab: what is holding this leaf back?",
    try: "Change light, carbon dioxide and temperature and watch the oxygen bubbles and the graph. Turn one factor up until the curve goes flat: something else is now the limiting factor. Try a drought, or tap the chloroplast to zoom in.",
  },
  levels: {
    explorer: {
      big: "Plants make their own food from light, air and water, and give us oxygen as a bonus.",
      body: [
        "You eat food to get energy. A plant cannot walk to the fridge, so it makes its own food. It does this in its leaves, using three simple things: sunlight, a gas from the air called carbon dioxide, and water pulled up from the soil by its roots. This food-making is called photosynthesis, which means putting things together using light.",
        "Inside each leaf are millions of tiny green parts called chloroplasts. They are green because they are packed with a pigment called chlorophyll, which is very good at catching red and blue light. The chloroplast uses that captured light energy to join carbon dioxide and water into sugar. The plant uses the sugar to grow, to build wood and leaves, and to store energy in fruits, seeds and roots.",
        "There is a leftover: oxygen. The plant lets it out through tiny holes on the underside of its leaves, called stomata. Almost all the oxygen in the air you breathe was made this way, by plants on land and by tiny floating algae in the sea. A plant also needs enough of every ingredient. If one runs short, like light at dusk, the whole kitchen slows down, no matter how much of the others it has.",
      ],
      words: [["photosynthesis", "how plants make sugar from light, carbon dioxide and water"], ["chlorophyll", "the green pigment that catches light"], ["chloroplast", "a tiny green part of a plant cell where photosynthesis happens"], ["stomata", "tiny holes in a leaf that let gases in and out"]],
      quiz: [
        { q: "Which gas do plants take in from the air to make sugar?", options: ["Oxygen", "Carbon dioxide", "Helium"], answer: 1, why: "Plants take in carbon dioxide and give out oxygen." },
        { q: "A plant has lots of water and air but it is nearly dark. What happens?", options: ["Photosynthesis slows down because light is short", "It makes more sugar than ever", "It makes oxygen faster"], answer: 0, why: "The scarcest ingredient sets the pace, so in dim light the plant slows down." },
      ],
    },
    builder: {
      big: "Photosynthesis stores light energy in the chemical bonds of glucose, and its rate is set by whichever factor is in shortest supply.",
      body: [
        "The overall equation is 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂, powered by light. It happens in two linked stages inside the chloroplast. In the light-dependent reactions, on stacked membranes called thylakoids, chlorophyll absorbs light, water is split, oxygen is released, and the energy is captured as two carrier molecules, ATP and NADPH. In the light-independent reactions (the Calvin cycle), in the fluid around the stacks called the stroma, ATP and NADPH are used to turn carbon dioxide into sugar.",
        "A surprising fact: the oxygen comes from the water, not from the carbon dioxide. Scientists showed this in the 1940s by feeding plants water containing a heavy form of oxygen and finding it in the oxygen gas the plants released. The carbon and oxygen atoms of carbon dioxide end up in the sugar instead. So every molecule of oxygen you breathe was once part of a water molecule inside a leaf or an alga.",
        "The rate of photosynthesis depends on light intensity, carbon dioxide concentration and temperature. At any moment one of these is the limiting factor: increasing it speeds things up, but increasing the others does nothing. Raise the limiting factor far enough and the graph levels off, because now a different factor is limiting. Temperature is different: the Calvin cycle runs on enzymes, so warming helps up to an optimum (around 25 to 35 °C for many plants) and then the rate falls as enzymes work less well and stomata close. In drought, a plant closes its stomata to save water, which also starves it of carbon dioxide.",
      ],
      words: [["thylakoid", "flattened membrane sacs in the chloroplast where light is captured"], ["stroma", "the fluid inside the chloroplast where the Calvin cycle runs"], ["ATP and NADPH", "energy and electron carriers made in the light reactions"], ["limiting factor", "the factor in shortest supply, which sets the overall rate"], ["Calvin cycle", "the cycle of reactions that fixes carbon dioxide into sugar"]],
      quiz: [
        { q: "Where does the oxygen released in photosynthesis come from?", options: ["Carbon dioxide", "Glucose", "Water"], answer: 2, why: "Water is split in the light reactions, releasing its oxygen as O₂." },
        { q: "On a graph, the rate rises with light then becomes flat. What does the flat part mean?", options: ["Something other than light is now limiting", "The plant has died", "Light is still the limiting factor"], answer: 0, why: "Once the curve plateaus, extra light does not help because CO₂ or temperature now limits the rate." },
      ],
    },
    scholar: {
      big: "Two photosystems drive electrons from water to NADP⁺ and pump protons for ATP, while RuBisCO fixes CO₂ with a costly side reaction that shapes plant evolution.",
      body: [
        "In the Z-scheme, photosystem II (P680) uses light to pull electrons from water at the manganese-calcium oxygen-evolving complex, releasing O₂ and protons into the thylakoid lumen. Electrons pass through plastoquinone, the cytochrome b₆f complex and plastocyanin to photosystem I (P700), which re-energises them to reduce ferredoxin and then NADP⁺. The proton gradient drives ATP synthase. Cyclic flow around photosystem I adds ATP without NADPH, balancing the roughly 3 ATP to 2 NADPH needed per CO₂ fixed.",
        "In the Calvin–Benson–Bassham cycle, the enzyme RuBisCO adds CO₂ to ribulose-1,5-bisphosphate, making two molecules of 3-phosphoglycerate, which are reduced to triose phosphate; most is recycled to regenerate RuBP. Melvin Calvin mapped this pathway with radioactive carbon-14 and won the 1961 Nobel Prize in Chemistry. RuBisCO is slow, a few reactions per second, and it also reacts with O₂. That oxygenation produces 2-phosphoglycolate, which must be salvaged by photorespiration, losing previously fixed carbon and energy. The loss grows with temperature, because O₂ competes better as it gets warmer.",
        "Plants have evolved carbon-concentrating mechanisms. C₄ plants such as maize and sugarcane first fix carbon with PEP carboxylase in mesophyll cells and deliver it as a 4-carbon acid to bundle-sheath cells (Kranz anatomy), raising CO₂ around RuBisCO. CAM plants such as cacti open stomata at night and store carbon as malate. The limiting-factor curves in the model echo the Farquhar–von Caemmerer–Berry model (1980), in which net assimilation is the minimum of a RuBisCO-limited rate and a light (electron transport)-limited rate.",
      ],
      words: [["photosystem II", "light-driven complex that splits water and releases O₂"], ["RuBisCO", "the enzyme that fixes CO₂ onto RuBP; probably the most abundant protein on Earth"], ["photorespiration", "salvage pathway after RuBisCO grabs O₂ instead of CO₂, wasting carbon and energy"], ["C₄ photosynthesis", "a CO₂-pumping system that boosts RuBisCO efficiency in hot, bright conditions"], ["Z-scheme", "the zig-zag path of electrons through two photosystems"]],
      quiz: [
        { q: "Why does photorespiration increase on hot days in C₃ plants?", options: ["Light is weaker in heat", "O₂ competes more effectively with CO₂ at RuBisCO as temperature rises", "Chlorophyll breaks down instantly"], answer: 1, why: "Warmth lowers CO₂ solubility relative to O₂ and lowers RuBisCO's preference for CO₂, so oxygenation rises." },
        { q: "What does cyclic electron flow around photosystem I mainly provide?", options: ["Extra NADPH", "Extra O₂", "Extra ATP"], answer: 2, why: "Cyclic flow pumps protons for ATP without reducing NADP⁺, topping up the ATP:NADPH ratio." },
      ],
    },
    frontier: {
      big: "Crop photosynthesis runs well below its theoretical efficiency, and synthetic biology is now trying to fix its slowest and leakiest steps.",
      body: [
        "Most crops convert under 1 to 2 percent of incoming sunlight into biomass over a season, far below the theoretical limit of roughly 4.6 percent for C₃ and 6 percent for C₄ plants. The RIPE project (Realizing Increased Photosynthetic Efficiency) has tested fixes in field trials. In 2019 South and colleagues reported in Science that a synthetic photorespiratory bypass in tobacco, which processes glycolate inside the chloroplast, raised biomass by over 40 percent in field plots. Earlier work from the same programme sped up the recovery of leaves from light-protection mode when clouds pass.",
        "Engineering RuBisCO itself remains hard because speed and CO₂ specificity trade off. Labs are using directed evolution in microbes to find faster or more selective variants; in 2025 an MIT team reported improved bacterial RuBisCO variants from continuous directed evolution, though moving such gains into crops is still ahead. Another route is to borrow algal or cyanobacterial CO₂-concentrating machinery, such as carboxysomes or the pyrenoid, and assemble it in plant chloroplasts.",
        "The C₄ Rice Project, led from Oxford, aims to give rice the more efficient C₄ pathway. It is a long programme: in 2017 Wang and colleagues reported that expressing maize GOLDEN2-LIKE genes in rice increased chloroplasts and mitochondria in bundle-sheath cells, an early step towards Kranz anatomy, but a working C₄ rice crop does not yet exist. Meanwhile machine learning and high-throughput phenotyping are being used to model canopy photosynthesis and screen thousands of crop varieties for photosynthetic traits.",
      ],
      words: [["photorespiratory bypass", "engineered pathway that recycles glycolate more cheaply than natural photorespiration"], ["directed evolution", "repeated rounds of mutation and selection in the lab to improve a protein"], ["pyrenoid", "an algal structure that concentrates RuBisCO and CO₂"], ["Kranz anatomy", "the wreath-like leaf structure of C₄ plants, with bundle-sheath cells around veins"]],
      quiz: [
        { q: "What did the 2019 RIPE field trial in tobacco engineer?", options: ["A shortcut that processes photorespiration's by-product inside the chloroplast", "A plant that needs no water", "Chlorophyll that absorbs green light"], answer: 0, why: "South et al. installed a glycolate-processing bypass in the chloroplast and saw large biomass gains." },
        { q: "Why is RuBisCO hard to improve by simple mutation?", options: ["It is too small to change", "Gains in speed tend to cost specificity for CO₂ over O₂", "It is not encoded by DNA"], answer: 1, why: "Natural RuBisCOs show a trade-off between turnover rate and CO₂/O₂ specificity." },
      ],
      open: [
        "Can a working C₄ pathway, with its anatomy, be engineered into a C₃ crop like rice?",
        "Will photosynthesis gains seen in field plots translate into reliably higher grain yields across climates?",
        "Is there a RuBisCO, natural or designed, that escapes the speed-versus-specificity trade-off?",
      ],
    },
  },
  sources: [
    ["Photosynthesis (chapter 8) — OpenStax Biology 2e", "https://openstax.org/books/biology-2e/pages/8-introduction"],
    ["Photosynthesis in plants — Khan Academy", "https://www.khanacademy.org/science/biology/photosynthesis-in-plants"],
    ["Chloroplasts and photosynthesis — Molecular Biology of the Cell, NCBI Bookshelf", "https://www.ncbi.nlm.nih.gov/books/NBK26819/"],
    ["The Nobel Prize in Chemistry 1961: Melvin Calvin — NobelPrize.org", "https://www.nobelprize.org/prizes/chemistry/1961/summary/"],
    ["South et al., Synthetic glycolate metabolism pathways stimulate crop growth and productivity in the field — Science, 2019", "https://doi.org/10.1126/science.aat9077"],
    ["Wang et al., Re-creation of a key step in the evolutionary switch from C3 to C4 leaf anatomy — Current Biology, 2017", "https://doi.org/10.1016/j.cub.2017.09.040"],
  ],

  visual(host) {
    return stage2d(host, api => {
      const { ctx, ui } = api;
      let L = 60, CO2 = 420, T = 22, drought = false, xVar = "light", zoom = false;
      const bubbles = [], gas = [], photons = [];
      let spawnAcc = 0, phase = 0, inset = { x: 0, y: 0, r: 0 };

      ui.slider("Light", 0, 100, 1, L, v => { L = v; xVar = "light"; return `${v}% sun`; });
      ui.slider("CO₂", 0, 1600, 10, CO2, v => { CO2 = v; xVar = "co2"; return `${v} ppm`; });
      ui.slider("Temperature", 0, 45, 1, T, v => { T = v; xVar = "temp"; return `${v} °C`; });
      ui.toggle(["Watered", "Drought"], i => { drought = i === 1; });
      ui.button("Zoom chloroplast", () => { zoom = !zoom; });
      const r = ui.readout();

      const ci = c => drought ? c * 0.2 : c; // closed stomata: little CO2 gets in
      const rate = (l, c, t) => softMin(capLight(l), capCO2(ci(c)), capTemp(t));
      const limiting = () => {
        const caps = [["light", capLight(L)], ["carbon dioxide", capCO2(ci(CO2))], ["temperature", capTemp(T)]];
        caps.sort((a, b) => a[1] - b[1]); return caps;
      };

      api.onDown = m => {
        const d = Math.hypot(m.x - inset.x, m.y - inset.y);
        if (d < inset.r) zoom = !zoom;
      };

      const leafPath = (cx, cy, s, ang) => {
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
        ctx.beginPath(); ctx.moveTo(-s, 0);
        ctx.bezierCurveTo(-s * 0.5, -s * 0.62, s * 0.5, -s * 0.55, s, 0);
        ctx.bezierCurveTo(s * 0.5, s * 0.55, -s * 0.5, s * 0.62, -s, 0);
        ctx.closePath();
      };

      function drawChloroplast(cx, cy, R, big, P) {
        ctx.save();
        ctx.beginPath(); ctx.ellipse(cx, cy, R, R * 0.62, 0, 0, 7);
        ctx.fillStyle = "#1d4a2a"; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = "#7fcf7f"; ctx.stroke();
        ctx.beginPath(); ctx.ellipse(cx, cy, R * 0.93, R * 0.56, 0, 0, 7); ctx.lineWidth = 1.2; ctx.strokeStyle = "rgba(139,224,139,.6)"; ctx.stroke();
        ctx.clip();
        // grana stacks (thylakoids)
        const stacks = [[-0.55, -0.12], [-0.2, 0.2], [0.18, -0.18], [0.52, 0.12], [-0.05, -0.38], [0.1, 0.36]];
        const sw = R * 0.24, sh = R * 0.05;
        stacks.forEach(([u, v], k) => {
          const x = cx + u * R, y = cy + v * R;
          for (let j = 0; j < 5; j++) { ctx.fillStyle = j % 2 ? "#3fa64f" : "#56c060"; ctx.beginPath(); ctx.roundRect(x - sw / 2, y - 2.5 * sh + j * sh, sw, sh * 0.85, sh / 2); ctx.fill(); }
          if (k < stacks.length - 1) { const [u2, v2] = stacks[k + 1]; ctx.strokeStyle = "#3fa64f"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(cx + u2 * R, cy + v2 * R); ctx.stroke(); }
        });
        // Calvin cycle wheel in the stroma, spinning at the photosynthesis rate
        const wx = cx + R * 0.55, wy = cy - R * 0.32, wr = R * 0.14;
        ctx.strokeStyle = C.gold; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(wx, wy, wr, phase, phase + 5.2); ctx.stroke();
        const ea = phase + 5.2; arrow(ctx, wx + wr * Math.cos(ea - 0.3), wy + wr * Math.sin(ea - 0.3), wx + wr * Math.cos(ea), wy + wr * Math.sin(ea), C.gold, 2);
        // photons hitting the stacks
        if (big) photons.forEach(p => { ctx.fillStyle = C.gold; ctx.globalAlpha = 1 - p.k; ctx.beginPath(); ctx.arc(cx + p.u * R, cy + p.v * R - (1 - p.k) * R * 0.7, 3, 0, 7); ctx.fill(); ctx.globalAlpha = 1; });
        ctx.restore();
        if (big) {
          const sz = Math.max(11, R * 0.06);
          text(ctx, "thylakoid stacks (grana): light reactions", cx - R * 0.95, cy + R * 0.62 + sz * 1.6, { size: sz, color: C.leaf });
          text(ctx, "light + H₂O → O₂ + ATP + NADPH", cx - R * 0.95, cy + R * 0.62 + sz * 3, { size: sz, color: C.dim });
          text(ctx, "stroma: Calvin cycle, RuBisCO fixes CO₂ → sugar", cx - R * 0.95, cy - R * 0.62 - sz * 0.8, { size: sz, color: C.gold });
          text(ctx, `cycle speed ∝ rate (${P.toFixed(0)})`, wx, wy + wr + sz * 1.3, { size: sz * 0.9, color: C.gold, align: "center" });
        } else {
          text(ctx, "chloroplast (tap)", cx, cy + R * 0.62 + 14, { size: 11, color: C.leaf, align: "center" });
        }
      }

      return (t, dt) => {
        const { w, h } = api;
        const P = rate(L, CO2, T), lim = limiting();
        const sceneH = Math.round(h * 0.6), gy0 = sceneH;
        phase += dt * P / 25;

        // ── scene: sky brightness follows light
        const sky = ctx.createLinearGradient(0, 0, 0, sceneH);
        const b = L / 100;
        sky.addColorStop(0, `rgb(${12 + 70 * b},${31 + 110 * b},${36 + 150 * b})`);
        sky.addColorStop(1, `rgb(${12 + 30 * b},${31 + 60 * b},${36 + 60 * b})`);
        ctx.fillStyle = sky; ctx.fillRect(0, 0, w, sceneH);
        // sun
        const sx = w * 0.12, sy = sceneH * 0.18, sr = 10 + 22 * b;
        if (L > 0) {
          const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, sr * 3);
          g.addColorStop(0, `rgba(255,220,120,${0.25 + 0.5 * b})`); g.addColorStop(1, "rgba(255,220,120,0)");
          ctx.fillStyle = g; ctx.fillRect(sx - sr * 3, sy - sr * 3, sr * 6, sr * 6);
          ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(sx, sy, sr, 0, 7); ctx.fill();
        }
        // ground
        ctx.fillStyle = "#1c3a22"; ctx.fillRect(0, sceneH - 18, w, 18);
        // leaf + stem
        const lx = w * 0.42, ly = sceneH * 0.55, ls = Math.min(w * 0.22, sceneH * 0.38);
        ctx.strokeStyle = "#4f8a3f"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(lx - ls * 0.95, ly + ls * 0.25); ctx.quadraticCurveTo(lx - ls * 1.2, sceneH - 30, lx - ls * 1.1, sceneH - 18); ctx.stroke();
        // light rays onto leaf
        if (L > 0 && !reduced) {
          ctx.strokeStyle = `rgba(255,207,90,${0.15 + 0.35 * b})`; ctx.lineWidth = 1.5; ctx.setLineDash([6, 8]); ctx.lineDashOffset = -t * 30;
          for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(sx + sr, sy + k * 4); ctx.lineTo(lx + k * ls * 0.3, ly - ls * 0.2); ctx.stroke(); }
          ctx.setLineDash([]);
        }
        leafPath(lx, ly, ls, -0.18);
        const health = drought ? 0.75 : 1;
        const lg = ctx.createLinearGradient(-ls, 0, ls, 0);
        lg.addColorStop(0, `rgb(${60 * health + (drought ? 40 : 0)},${150 * health},${60 * health})`); lg.addColorStop(1, `rgb(${90 * health + (drought ? 40 : 0)},${200 * health},${80 * health})`);
        ctx.fillStyle = lg; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = "#2e6b2e"; ctx.stroke();
        ctx.strokeStyle = "rgba(220,255,200,.55)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-ls, 0); ctx.lineTo(ls * 0.95, 0); ctx.stroke();
        for (let k = -3; k <= 3; k++) { if (!k) continue; const x0 = k * ls * 0.22; ctx.beginPath(); ctx.moveTo(x0, 0); ctx.lineTo(x0 + ls * 0.18, -ls * 0.3 * (1 - Math.abs(k) / 4.5)); ctx.moveTo(x0, 0); ctx.lineTo(x0 + ls * 0.18, ls * 0.3 * (1 - Math.abs(k) / 4.5)); ctx.stroke(); }
        // stomata dots along the underside
        for (let k = -4; k <= 4; k++) { const x0 = k * ls * 0.18; ctx.fillStyle = drought ? "#2b4d22" : "#c9f5b0"; ctx.beginPath(); ctx.ellipse(x0, ls * 0.28 * (1 - Math.abs(k) / 5.5), 3, drought ? 0.8 : 2, 0, 0, 7); ctx.fill(); }
        ctx.restore();
        text(ctx, drought ? "stomata closed (saving water)" : "stomata open", lx, ly + ls * 0.55, { size: 11, color: drought ? C.coral : C.dim, align: "center" });

        // CO2 molecules drifting in
        const targetGas = Math.round(CO2 / 40);
        while (gas.length < targetGas) gas.push({ x: rnd(0, w), y: rnd(10, sceneH - 30), vx: rnd(-8, 8), vy: rnd(-6, 6) });
        while (gas.length > targetGas) gas.pop();
        gas.forEach(g => {
          if (!reduced) { g.x += g.vx * dt; g.y += g.vy * dt; }
          if (g.x < 0) g.x += w; if (g.x > w) g.x -= w; if (g.y < 10 || g.y > sceneH - 25) g.vy *= -1;
          ctx.fillStyle = "rgba(200,200,200,.7)"; ctx.beginPath(); ctx.arc(g.x, g.y, 2.2, 0, 7); ctx.fill();
          ctx.fillStyle = "rgba(255,122,87,.75)"; ctx.beginPath(); ctx.arc(g.x - 3, g.y, 1.6, 0, 7); ctx.arc(g.x + 3, g.y, 1.6, 0, 7); ctx.fill();
        });
        text(ctx, "CO₂ in the air", w * 0.03, sceneH - 26, { size: 11, color: C.dim });

        // O2 bubbles at the computed rate (bubbles per second = P/14)
        spawnAcc += dt * P / 14;
        while (spawnAcc > 1) {
          spawnAcc -= 1; const u = rnd(-0.8, 0.8);
          bubbles.push({ x: lx + u * ls * Math.cos(-0.18), y: ly + u * ls * Math.sin(-0.18) - 4, r: rnd(2.5, 5), ph: rnd(0, 6) });
        }
        for (let i = bubbles.length - 1; i >= 0; i--) {
          const q = bubbles[i]; q.y -= dt * (reduced ? 25 : 45); q.x += Math.sin(t * 3 + q.ph) * 0.4;
          if (q.y < 4) { bubbles.splice(i, 1); continue; }
          ctx.strokeStyle = "rgba(111,211,255,.9)"; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, 7); ctx.stroke();
        }
        text(ctx, "O₂ bubbles", lx + ls * 0.6, ly - ls * 0.65, { size: 12, color: C.sky });

        // photons for the chloroplast view
        if (Math.random() < dt * L / 12) photons.push({ u: rnd(-0.6, 0.6), v: rnd(-0.4, 0.4), k: 0 });
        for (let i = photons.length - 1; i >= 0; i--) { photons[i].k += dt * 1.5; if (photons[i].k > 1) photons.splice(i, 1); }

        // equation banner
        text(ctx, "6CO₂ + 6H₂O  →  C₆H₁₂O₆ + 6O₂", w - 12, 24, { size: Math.max(13, Math.min(18, w / 32)), align: "right", weight: 700, color: C.ink });
        text(ctx, "light energy, in the chloroplast", w - 12, 42, { size: 11, align: "right", color: C.gold });
        // thermometer
        const tx = w - 22, ty0 = 60, th = Math.min(90, sceneH * 0.32);
        ctx.fillStyle = C.faint; ctx.beginPath(); ctx.roundRect(tx - 4, ty0, 8, th, 4); ctx.fill();
        ctx.fillStyle = T > 35 ? C.coral : T < 10 ? C.sky : C.gold; const fh = th * T / 45; ctx.beginPath(); ctx.roundRect(tx - 4, ty0 + th - fh, 8, fh, 4); ctx.fill();
        text(ctx, `${T}°C`, tx - 10, ty0 + th + 2, { size: 11, align: "right", color: C.dim, base: "top" });

        // chloroplast inset (small) or zoomed
        if (zoom) {
          ctx.fillStyle = "rgba(8,20,24,.92)"; ctx.fillRect(0, 0, w, sceneH);
          const R = Math.min(w * 0.4, sceneH * 0.55);
          inset = { x: w / 2, y: sceneH * 0.5, r: R };
          drawChloroplast(w / 2, sceneH * 0.48, R, true, P);
          text(ctx, "Inside one chloroplast (a leaf cell holds dozens). Tap to zoom out.", 12, 20, { size: 12, color: C.dim });
        } else {
          const R = Math.min(w * 0.11, sceneH * 0.16);
          inset = { x: w - R - 50, y: sceneH * 0.62, r: R };
          ctx.strokeStyle = "rgba(243,236,224,.35)"; ctx.setLineDash([3, 4]); ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(lx + ls * 0.3, ly); ctx.lineTo(inset.x - R, inset.y); ctx.stroke(); ctx.setLineDash([]);
          drawChloroplast(inset.x, inset.y, R, false, P);
        }

        // ── graph: rate vs the factor most recently changed
        ctx.fillStyle = C.bg; ctx.fillRect(0, gy0, w, h - gy0);
        const gx = 46, gw = w - gx - 16, gTop = gy0 + 26, gh = h - gTop - 30;
        const spec = { light: { lab: "light intensity (% full sun)", min: 0, max: 100, cur: L, f: x => rate(x, CO2, T) },
          co2: { lab: "CO₂ (ppm)", min: 0, max: 1600, cur: CO2, f: x => rate(L, x, T) },
          temp: { lab: "temperature (°C)", min: 0, max: 45, cur: T, f: x => rate(L, CO2, x) } }[xVar];
        const ymax = 120, X = x => gx + gw * (x - spec.min) / (spec.max - spec.min), Y = y => gTop + gh * (1 - y / ymax);
        ctx.strokeStyle = C.faint; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(gx, gTop); ctx.lineTo(gx, gTop + gh); ctx.lineTo(gx + gw, gTop + gh); ctx.stroke();
        text(ctx, "photosynthesis rate", gx, gy0 + 16, { size: 12, weight: 600 });
        text(ctx, `vs ${spec.lab}, other factors held where they are`, gx + 130, gy0 + 16, { size: 11, color: C.dim });
        text(ctx, spec.lab, gx + gw, gTop + gh + 18, { size: 11, color: C.dim, align: "right" });
        text(ctx, String(spec.min), gx, gTop + gh + 18, { size: 10, color: C.dim });
        // caps from the other two factors as dashed ceilings
        const ceilings = [];
        if (xVar !== "light") ceilings.push(["light", capLight(L), C.gold]);
        if (xVar !== "co2") ceilings.push(["CO₂", capCO2(ci(CO2)), "#c8c8c8"]);
        if (xVar !== "temp") ceilings.push(["temperature", capTemp(T), C.coral]);
        ceilings.forEach(([n, v, col]) => { if (v > ymax) return; ctx.strokeStyle = col; ctx.globalAlpha = 0.6; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.moveTo(gx, Y(v)); ctx.lineTo(gx + gw, Y(v)); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; text(ctx, `${n} ceiling`, gx + gw - 2, Y(v) - 4, { size: 10, color: col, align: "right" }); });
        ctx.strokeStyle = C.leaf; ctx.lineWidth = 2.5; ctx.beginPath();
        for (let i = 0; i <= 120; i++) { const x = spec.min + (spec.max - spec.min) * i / 120; const y = spec.f(x); i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)); }
        ctx.stroke();
        ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(X(spec.cur), Y(P), 6, 0, 7); ctx.fill();
        ctx.strokeStyle = C.leaf; ctx.lineWidth = 2; ctx.stroke();
        text(ctx, "you are here", X(spec.cur) + (X(spec.cur) > gx + gw * 0.7 ? -10 : 10), Y(P) - 10, { size: 11, align: X(spec.cur) > gx + gw * 0.7 ? "right" : "left" });

        // readout
        const [first, second] = lim;
        const close = second[1] - first[1] < 6;
        let msg = `Rate ${P.toFixed(0)} (about ${Math.round(P / 14 * 60)} O₂ bubbles a minute). `;
        if (P < 2) msg += first[0] === "light" ? "It is dark: no light, no photosynthesis." : first[0] === "temperature" ? "Too cold or too hot: the enzymes have almost stopped." : "Almost no CO₂ is reaching the chloroplasts.";
        else if (first[0] === "temperature" && T > 32) msg += "Limiting factor: temperature. It is too hot; enzymes slow and the leaf loses carbon to photorespiration.";
        else if (close) msg += `${cap(first[0])} and ${second[0]} are both nearly limiting: raising either alone helps only a little.`;
        else msg += `Limiting factor: ${first[0]}. Raise it and the rate climbs; raise the others and nothing changes.`;
        if (drought && first[0] === "carbon dioxide") msg += " Drought closed the stomata, so even plenty of CO₂ in the air cannot get in.";
        r.textContent = msg;
      };
      function cap(s) { return s[0].toUpperCase() + s.slice(1); }
    });
  },
};
