import { stage2d, C, rnd, clamp, text, arrow, fmt, reduced } from "../kit.js";

// Grass, rabbits and foxes.
//   Grass g (0..1):   g' = rg g (1 - g) - gz R g                       (regrows, is grazed)
//   Rabbits R:        R' = b R (1 - R / Kd) - a R F                    (Kd = 800 x a slowly-lagged grass level, so overshoot is possible)
//   Foxes F:          F' = 0.06 a R F - m F                            (a = 0.07 x hunting success)
// A little demographic noise keeps the cycles alive. The animals on the field are drawn to match the counts.
const YEAR = 3.4, KM = 800, RG = 0.5, GZ = 0.002, EFF = 0.06;
const gauss = () => { let u = 0; for (let i = 0; i < 6; i++) u += Math.random(); return (u - 3) * Math.SQRT2; };
const RMAX = 520, FMAX = 40, WINY = 30;

export default {
  id: "ecology",
  title: "Ecology & ecosystems",
  station: "planet",
  hook: "Take the foxes out of a meadow and the rabbits boom, then the grass is gone and the rabbits starve: everything in nature is tied to everything else.",
  analogy: "An ecosystem is like a huge game of seesaw with many players. If one side gets heavier, the other side rises and then falls back. Take one player off, and the whole seesaw can lurch in surprising ways.",
  model: {
    title: "Rabbits, foxes and grass",
    try: "Watch the numbers rise and fall together in the plots. Slide the birth rate, hunting success and fox death rate. Then press Remove foxes: the rabbits boom, strip the grass, and crash. Reintroduce brings foxes back, like wolves in Yellowstone.",
  },
  levels: {
    explorer: {
      big: "Plants, plant-eaters and hunters are linked in a web, so a change to one of them changes all of them.",
      body: [
        "Look at the meadow in the model. Grass grows. Rabbits eat the grass. Foxes eat the rabbits. This is called a food chain, and a group of living things and the place they share is called an ecosystem. Energy comes from the Sun, is stored by plants, and then passes from one animal to the next as they eat.",
        "When there are lots of rabbits, foxes find food easily and have lots of cubs. Then there are more foxes, so more rabbits get eaten. The rabbits drop in number, so the foxes get hungry and their numbers drop too. Then the rabbits recover, and the cycle begins again. You can see it on the graph as two waves that chase each other.",
        "Now press Remove foxes. With no hunters, the rabbits boom. They eat so much grass that the meadow turns thin, and then the rabbits run out of food. A real example is Yellowstone National Park in the USA. Wolves were removed in the 1920s and brought back in 1995 and 1996, and scientists have seen the park change in many ways since. Ecosystems can be fragile, but they can also recover when we help.",
      ],
      words: [["ecosystem", "all the living things in a place, and the air, water and soil they share"], ["food chain", "who eats whom, starting with plants"], ["predator", "an animal that hunts and eats other animals"], ["prey", "an animal that is hunted and eaten"], ["population", "all the animals of one kind living in a place"]],
      quiz: [
        { q: "What usually happens to the rabbits when foxes are removed?", options: ["They boom, then run short of grass", "They disappear", "Nothing at all"], answer: 0, why: "Without hunters rabbits multiply, overgraze the grass, and then many starve." },
        { q: "In the model, why do fox numbers follow rabbit numbers?", options: ["Foxes need rabbits to eat", "Foxes like grass", "Foxes copy rabbits"], answer: 0, why: "More rabbits means more food for foxes, so fox numbers rise a little later." },
      ],
    },
    builder: {
      big: "Populations are limited by food, space and predators, and these limits create linked cycles and cascades across trophic levels.",
      body: [
        "Ecologists organise ecosystems into trophic levels: producers (plants and algae), primary consumers (herbivores), secondary consumers (carnivores), and decomposers. Only about 10 percent of the energy at one level reaches the next, because most is lost as heat in respiration. This is why there are far fewer foxes than rabbits and far fewer rabbits than blades of grass.",
        "Without limits, a population grows exponentially. In nature, resources set a carrying capacity K, and growth follows the logistic equation dN/dt = rN(1 - N/K). In the model, rabbit capacity depends on the grass, which is itself grazed. Predator and prey numbers rise and fall in linked cycles, the predator peak trailing the prey peak, as in the famous records of snowshoe hare and Canada lynx.",
        "A keystone species has an effect much bigger than its numbers. When Robert Paine removed the starfish Pisaster from tidal pools in 1966, mussels took over and diversity collapsed. When predators are lost, herbivores can surge and damage plants, a trophic cascade. Hunting success, the death rate of predators, and the birth rate of prey are the three sliders that set how big the swings are.",
      ],
      words: [["trophic level", "a feeding step in a food chain"], ["carrying capacity", "the largest population that a place can support over time"], ["keystone species", "a species with a very large effect on its ecosystem compared with its numbers"], ["trophic cascade", "a chain of effects that travels down food chain levels"], ["producer", "an organism, like a plant, that makes its own food using light"]],
      quiz: [
        { q: "About how much energy passes from one trophic level to the next?", options: ["About 90 percent", "About 10 percent", "All of it"], answer: 1, why: "Most energy is lost as heat, so roughly 10 percent is passed on." },
        { q: "What is a trophic cascade?", options: ["A waterfall habitat", "Effects that ripple down the food chain when a predator is added or removed", "Plants moving to new places"], answer: 1, why: "Changes in predators can change herbivores, which then change plants." },
      ],
    },
    scholar: {
      big: "Predator-prey dynamics are described by Lotka-Volterra-type equations, and their stability depends on functional responses, carrying capacity and delays.",
      body: [
        "Lotka and Volterra (1925-1926) proposed dN/dt = rN - aNP for prey and dP/dt = eaNP - mP for predators, giving neutrally stable cycles. Adding prey self-limitation, dN/dt = rN(1 - N/K) - aNP, damps the cycles toward an equilibrium at N* = m/(ea). Holling's type II functional response, in which each predator saturates, can destabilise this, and Rosenzweig and MacArthur (1963, 1971) showed the paradox of enrichment: raising K can make a stable equilibrium turn into a limit cycle with dangerously low troughs.",
        "The model on this page is the three-species version with a delayed food limit, which is why removing foxes causes overshoot and crash: grazing drives the grass down faster than rabbits can respond. Demographic noise, which is built in, sustains cycles that would otherwise fade. Gause's Paramecium and Didinium experiments (1934) showed that simple predator-prey systems in a bottle often go extinct unless prey have refuges.",
        "Real systems add complexity. Hairston, Smith and Slobodkin (1960) argued that the world is green because predators limit herbivores, and Estes and colleagues showed that sea otter decline led to urchin booms and kelp loss. Estes et al. (Science, 2011) reviewed the consequences of the loss of apex predators across land, freshwater and ocean. In Yellowstone, wolves reintroduced in 1995 to 1996 coincided with fewer elk and recovery of some willow and aspen, but the size of the cascade is debated, as elk, bears, drought and beavers all matter.",
      ],
      words: [["functional response", "how many prey a predator eats as prey density changes"], ["paradox of enrichment", "richer food supply can destabilise predator-prey dynamics"], ["limit cycle", "a closed loop of population values that the system settles into"], ["apex predator", "a predator at the top of a food web with no natural predators of its own"], ["demographic stochasticity", "random variation in births and deaths, strong in small populations"]],
      quiz: [
        { q: "What does adding prey self-limitation (carrying capacity) to Lotka-Volterra do?", options: ["It damps cycles toward an equilibrium", "It removes the predator", "It makes cycles larger and larger"], answer: 0, why: "Density dependence in the prey makes the neutral cycles spiral toward a steady state." },
        { q: "What did Paine's Pisaster experiment demonstrate?", options: ["Keystone predation maintains diversity", "Plants need nitrogen", "Prey always win"], answer: 0, why: "Removing the starfish let mussels dominate and reduced species diversity." },
      ],
    },
    frontier: {
      big: "Ecology is now tied to planetary-scale accounting: how much of the Earth's living systems can be changed before they stop working.",
      body: [
        "In 2023, Richardson and colleagues (Science Advances) updated the planetary boundaries framework and found that six of nine boundaries had been transgressed. In September 2025, the Potsdam Institute for Climate Impact Research reported in its Planetary Health Check that ocean acidification had become the seventh. The WWF and Zoological Society of London Living Planet Index (2024) reported an average 73 percent decline in monitored wildlife populations since 1970, though how to weight the index is debated.",
        "Policy has moved. In December 2022, nearly 200 countries adopted the Kunming-Montreal Global Biodiversity Framework, which includes the target to protect 30 percent of land and sea by 2030, the so-called 30 by 30. Monitoring is changing as well: environmental DNA (eDNA) from a water or soil sample reveals which species passed through, and automated acoustic recorders, camera traps and satellites cover places that surveys cannot.",
        "On the theory side, ecologists are looking for early-warning signals before tipping points, such as rising variance and slower recovery after disturbance, and are asking whether rewilding with top predators, as in Yellowstone, can reliably restore ecosystems in places very different from it. Evidence from the field suggests that outcomes depend on the starting state, human land use, and climate.",
      ],
      words: [["planetary boundaries", "limits for nine Earth systems within which humanity can probably live safely"], ["eDNA", "DNA shed by organisms into water, soil or air, used to detect species"], ["30 by 30", "the goal of protecting 30 percent of land and sea by 2030"], ["early-warning signal", "a statistical change, such as slower recovery, that precedes a tipping point"]],
      quiz: [
        { q: "Which became the seventh crossed planetary boundary, according to the 2025 report?", options: ["Ocean acidification", "Ozone layer", "Freshwater use"], answer: 0, why: "The Planetary Health Check (2025) found ocean acidification had passed its safe limit." },
        { q: "What does eDNA monitoring detect?", options: ["Species from traces of DNA in the environment", "Weather patterns", "Soil temperature"], answer: 0, why: "Organisms leave DNA in water, soil and air, so a sample can reveal which species were there." },
      ],
      open: [
        "Can early-warning signals reliably predict collapse of real ecosystems, or only in models and lab systems?",
        "When does reintroducing a top predator produce a strong trophic cascade, and when do other factors dominate?",
        "How can biodiversity be monitored at global scale, cheaply and with the accuracy needed to judge progress on 30 by 30?",
      ],
    },
  },
  sources: [
    ["OpenStax Biology 2e: Population and community ecology", "https://openstax.org/books/biology-2e/pages/45-introduction"],
    ["OpenStax Biology 2e: Ecosystems and the biosphere", "https://openstax.org/books/biology-2e/pages/46-introduction"],
    ["Estes et al., Trophic downgrading of planet Earth, Science, 2011", "https://doi.org/10.1126/science.1205106"],
    ["Richardson et al., Earth beyond six of nine planetary boundaries, Science Advances, 2023", "https://doi.org/10.1126/sciadv.adh2458"],
    ["Stockholm University: Seven of nine planetary boundaries now breached, 2025", "https://www.su.se/english/news/articles/2025-09-25-seven-of-nine-planetary-boundaries-now-breached"],
    ["Convention on Biological Diversity: Kunming-Montreal Global Biodiversity Framework", "https://www.cbd.int/gbf"],
    ["US National Park Service: Wolf restoration in Yellowstone", "https://www.nps.gov/yell/learn/nature/wolf-restoration.htm"],
  ],
  visual(host) {
    return stage2d(host, api => {
      const { ctx, ui } = api;
      let b = 1.6, hs = 0.8, md = 0.5, speed = 1;
      let R = 230, F = 6, g = 0.9, gd = 0.9, yr = 0, hist = [], trail = [], note = "", noteT = 0, removed = false, hAcc = 0;
      let rabbits = [], foxes = [], puffs = [];
      const tufts = Array.from({ length: 220 }, () => ({ u: Math.random(), v: Math.random(), s: rnd(0.7, 1.3) }));
      const field = () => ({ x: 6, y: 6, w: api.w - 12, h: api.h * 0.46 });
      const sync = () => {
        const f = field(), want = Math.round(R), wf = Math.round(F);
        while (rabbits.length < want) { const p = rabbits.length && Math.random() < 0.6 ? rabbits[Math.floor(Math.random() * rabbits.length)] : null; rabbits.push({ x: p ? p.x + rnd(-10, 10) : rnd(f.x + 10, f.x + f.w - 10), y: p ? p.y + rnd(-10, 10) : rnd(f.y + 10, f.y + f.h - 10), vx: rnd(-1, 1), vy: rnd(-1, 1), hop: rnd(0, 6), born: 0 }); }
        while (rabbits.length > want) {
          const k = Math.floor(Math.random() * rabbits.length); let idx = k;
          if (foxes.length) { const fx = foxes[Math.floor(Math.random() * foxes.length)]; let bd = 1e9; rabbits.forEach((q, i) => { const d = Math.hypot(q.x - fx.x, q.y - fx.y); if (d < bd) { bd = d; idx = i; } }); fx.chase = 1; fx.cx = rabbits[idx].x; fx.cy = rabbits[idx].y; }
          puffs.push({ x: rabbits[idx].x, y: rabbits[idx].y, t: 0, col: foxes.length ? C.coral : C.dim });
          rabbits.splice(idx, 1);
        }
        while (foxes.length < wf) foxes.push({ x: rnd(f.x + 20, f.x + f.w - 20), y: f.y + (Math.random() < 0.5 ? 6 : f.h - 6), vx: rnd(-1, 1), vy: rnd(-1, 1), chase: 0, cx: 0, cy: 0, a: 0 });
        while (foxes.length > wf) foxes.splice(Math.floor(Math.random() * foxes.length), 1);
      };
      function reset() { R = 230; F = 6; g = 0.9; gd = 0.9; yr = 0; hist = []; trail = []; removed = false; rabbits = []; foxes = []; puffs = []; note = ""; noteT = 0; sync(); }
      let inited = false;

      ui.slider("Rabbit birth rate", 0.4, 2.4, 0.1, b, v => { b = v; return v.toFixed(1) + " per year"; });
      ui.slider("Fox hunting success", 0.2, 1, 0.05, hs, v => { hs = v; return Math.round(v * 100) + "%"; });
      ui.slider("Fox death rate", 0.2, 1.2, 0.05, md, v => { md = v; return v.toFixed(2) + " per year"; });
      ui.button("Remove foxes", () => { F = 0; foxes = []; removed = true; note = "Foxes removed: no hunters. Watch rabbits boom, then the grass."; noteT = 8; });
      ui.button("Reintroduce", () => {
        removed = false; F = Math.max(F, 8); note = "Reintroduced. In Yellowstone, 31 wolves were released in 1995 and 1996. Elk numbers fell and began to avoid some open valleys; some willow and aspen recovered. The size of that cascade is still debated."; noteT = 12;
      });
      ui.button("Reset", () => reset());
      ui.slider("Speed", 1, 4, 1, speed, v => { speed = v; return v + "x"; });
      const r = ui.readout();

      function step(dtY) {
        const n = Math.max(1, Math.ceil(dtY / 0.004)), dt = dtY / n, sq = Math.sqrt(dt), a = 0.07 * hs;
        for (let i = 0; i < n; i++) {
          const K = Math.max(10, KM * gd);
          const dR = b * R * (1 - R / K) - a * R * F, dF = EFF * a * R * F - md * F, dg = RG * g * (1 - g) - GZ * R * g;
          R = Math.max(0.6, R + dt * dR + 0.06 * R * sq * gauss());
          if (F > 0) F = Math.max(0, F + dt * dF + 0.12 * F * sq * gauss()); if (F < 0.4) F = 0;
          g = clamp(g + dt * dg, 0.03, 1); gd += dt * (g - gd) / 1.0;
          if (R > RMAX) R = RMAX;
        }
        yr += dtY;
      }

      const grass = () => [Math.round(34 + (1 - g) * 70), Math.round(80 + g * 90), Math.round(46 + (1 - g) * 20)];
      function drawRabbit(p, t) {
        const hop = Math.abs(Math.sin(p.hop)) * 3;
        ctx.fillStyle = "#e9e1d2"; ctx.beginPath(); ctx.ellipse(p.x, p.y - hop, 3.6, 2.6, 0, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.arc(p.x + (p.vx >= 0 ? 3 : -3), p.y - hop - 1.5, 1.8, 0, 7); ctx.fill();
        ctx.fillRect(p.x + (p.vx >= 0 ? 2 : -3.4), p.y - hop - 5, 1.2, 3);
      }
      function drawFox(p) {
        ctx.save(); ctx.translate(p.x, p.y); const s = p.vx >= 0 ? 1 : -1; ctx.scale(s, 1);
        ctx.fillStyle = C.coral; ctx.beginPath(); ctx.ellipse(0, 0, 8, 4.2, 0, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.arc(8, -2, 3.4, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.moveTo(8.6, -5); ctx.lineTo(10.4, -9); ctx.lineTo(11.4, -4.4); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-7, 0); ctx.quadraticCurveTo(-15, -4, -14, 3); ctx.quadraticCurveTo(-10, 4, -7, 1); ctx.fill();
        ctx.fillStyle = "#fff4e6"; ctx.beginPath(); ctx.arc(-13, 1, 1.6, 0, 7); ctx.fill();
        ctx.restore();
      }

      return (t, dtReal) => {
        const { w: W, h: H } = api; if (W < 50) return;
        if (!inited) { inited = true; reset(); }
        const dtY = dtReal * speed / YEAR; step(dtY); sync();
        hAcc += dtY; if (hAcc >= 0.06) { hAcc = 0; hist.push({ y: yr, R, F, g }); trail.push({ R, F }); if (hist.length > 2000) hist.shift(); if (trail.length > 700) trail.shift(); }
        noteT = Math.max(0, noteT - dtReal);
        const f = field();
        // field
        const [gr, gg, gb] = grass();
        ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = `rgb(${gr},${gg},${gb})`; ctx.beginPath(); ctx.roundRect(f.x, f.y, f.w, f.h, 12); ctx.fill();
        ctx.save(); ctx.beginPath(); ctx.roundRect(f.x, f.y, f.w, f.h, 12); ctx.clip();
        ctx.strokeStyle = `rgba(150,230,120,${0.25 + 0.5 * g})`; ctx.lineWidth = 1.3;
        for (const tf of tufts) { if (tf.u * tf.v > g * 1.1 && tf.v > g) continue; if ((tf.u + tf.v) / 2 > g + 0.1) continue; const x = f.x + tf.u * f.w, y = f.y + tf.v * f.h, s = 3 + 3 * g * tf.s; ctx.beginPath(); ctx.moveTo(x - 2, y); ctx.lineTo(x - 3, y - s); ctx.moveTo(x, y); ctx.lineTo(x, y - s - 2); ctx.moveTo(x + 2, y); ctx.lineTo(x + 3, y - s); ctx.stroke(); }
        // rabbits move; flee from foxes
        for (const p of rabbits) {
          p.hop += dtReal * 6 * (0.5 + Math.hypot(p.vx, p.vy)); p.vx += rnd(-1, 1) * 40 * dtReal; p.vy += rnd(-1, 1) * 40 * dtReal;
          for (const fx of foxes) { const dx = p.x - fx.x, dy = p.y - fx.y, d = Math.hypot(dx, dy); if (d < 60 && d > 0) { p.vx += dx / d * 120 * dtReal; p.vy += dy / d * 120 * dtReal; } }
          const sp = Math.hypot(p.vx, p.vy), mx = 26; if (sp > mx) { p.vx *= mx / sp; p.vy *= mx / sp; }
          p.x += p.vx * dtReal * speed ** 0.5; p.y += p.vy * dtReal * speed ** 0.5;
          if (p.x < f.x + 6) { p.x = f.x + 6; p.vx = Math.abs(p.vx); } if (p.x > f.x + f.w - 6) { p.x = f.x + f.w - 6; p.vx = -Math.abs(p.vx); }
          if (p.y < f.y + 8) { p.y = f.y + 8; p.vy = Math.abs(p.vy); } if (p.y > f.y + f.h - 4) { p.y = f.y + f.h - 4; p.vy = -Math.abs(p.vy); }
          drawRabbit(p, t);
        }
        for (const fx of foxes) {
          let tx = null; let best = 1e9;
          for (const q of rabbits) { const d = Math.hypot(q.x - fx.x, q.y - fx.y); if (d < best) { best = d; tx = q; } }
          if (tx) { const dx = tx.x - fx.x, dy = tx.y - fx.y, d = Math.hypot(dx, dy) || 1; fx.vx += dx / d * 80 * dtReal; fx.vy += dy / d * 80 * dtReal; }
          fx.vx += rnd(-1, 1) * 30 * dtReal; fx.vy += rnd(-1, 1) * 30 * dtReal;
          const sp = Math.hypot(fx.vx, fx.vy), mx = 36; if (sp > mx) { fx.vx *= mx / sp; fx.vy *= mx / sp; }
          fx.x += fx.vx * dtReal * speed ** 0.5; fx.y += fx.vy * dtReal * speed ** 0.5;
          fx.x = clamp(fx.x, f.x + 8, f.x + f.w - 8); fx.y = clamp(fx.y, f.y + 8, f.y + f.h - 6);
          drawFox(fx);
        }
        for (const p of puffs) { p.t += dtReal * 2; ctx.strokeStyle = p.col; ctx.globalAlpha = Math.max(0, 1 - p.t); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(p.x, p.y, 3 + p.t * 10, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
        puffs = puffs.filter(p => p.t < 1);
        ctx.restore();
        const lab = { size: 10, color: "rgba(10,25,20,.9)" };
        text(ctx, `grass ${Math.round(g * 100)}%`, f.x + 10, f.y + f.h - 8, { size: 11, color: "#d9f5c8", weight: 600 });
        text(ctx, `${Math.round(R)} rabbits   ${Math.round(F)} foxes`, f.x + f.w - 10, f.y + f.h - 8, { size: 11, color: "#fff", align: "right", weight: 600 });

        // ---------- plots ----------
        const py0 = f.y + f.h + 24, py1 = H - 22;
        const tx0 = 40, tx1 = Math.round(W * 0.62), qx0 = tx1 + 44, qx1 = W - 12;
        // time plot
        ctx.strokeStyle = C.faint; ctx.lineWidth = 1; ctx.strokeRect(tx0, py0, tx1 - tx0, py1 - py0);
        text(ctx, "Numbers over time (years)", tx0, py0 - 7, { size: 11, color: C.dim });
        const xmin = Math.max(0, yr - WINY), xr = v => tx0 + (v - xmin) / WINY * (tx1 - tx0), yy = v => py1 - clamp(v / RMAX, 0, 1) * (py1 - py0);
        const yf = v => py1 - clamp(v / FMAX, 0, 1) * (py1 - py0);
        for (let d = Math.ceil(xmin / 10) * 10; d <= xmin + WINY; d += 10) { ctx.strokeStyle = "rgba(243,236,224,.07)"; ctx.beginPath(); ctx.moveTo(xr(d), py0); ctx.lineTo(xr(d), py1); ctx.stroke(); text(ctx, "" + d, xr(d), py1 + 12, { size: 10, color: C.dim, align: "center" }); }
        const ln = (key, fy, col, wd, sc) => { ctx.strokeStyle = col; ctx.lineWidth = wd; ctx.beginPath(); let st = false; for (const p of hist) { if (p.y < xmin - 0.1) continue; const x = xr(p.y), y = fy(key === "g" ? p.g * sc : p[key]); if (!st) { ctx.moveTo(x, y); st = true; } else ctx.lineTo(x, y); } ctx.stroke(); };
        ln("g", yy, "rgba(139,224,139,.8)", 1.6, 500); ln("R", yy, "#e9e1d2", 2); ln("F", yf, C.coral, 2.2);
        text(ctx, "rabbits", tx0 + 6, py0 + 12, { size: 10, color: "#e9e1d2" }); text(ctx, "foxes (right scale 0-40)", tx0 + 52, py0 + 12, { size: 10, color: C.coral }); text(ctx, "grass", tx0 + 6, py0 + 24, { size: 10, color: C.leaf });
        // phase plot
        ctx.strokeStyle = C.faint; ctx.strokeRect(qx0, py0, qx1 - qx0, py1 - py0);
        text(ctx, "Phase plot", qx0, py0 - 7, { size: 11, color: C.dim });
        const qx = v => qx0 + clamp(v / RMAX, 0, 1) * (qx1 - qx0), qy = v => py1 - clamp(v / FMAX, 0, 1) * (py1 - py0);
        ctx.strokeStyle = "rgba(255,207,90,.55)"; ctx.lineWidth = 1.4; ctx.beginPath(); trail.forEach((p, i) => { const x = qx(p.R), y = qy(p.F); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke();
        ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(qx(R), qy(F), 4, 0, 7); ctx.fill();
        text(ctx, "rabbits", (qx0 + qx1) / 2, py1 + 12, { size: 10, color: C.dim, align: "center" });
        ctx.save(); ctx.translate(qx0 - 8, (py0 + py1) / 2); ctx.rotate(-Math.PI / 2); text(ctx, "foxes", 0, 0, { size: 10, color: C.dim, align: "center" }); ctx.restore();

        // ---------- readout ----------
        let s;
        if (noteT > 0 && note) s = note;
        else if (removed && F === 0) s = R > 280 ? `No foxes: rabbits have boomed to ${Math.round(R)} and the grass is down to ${Math.round(g * 100)}%. Food will run out.` : `No foxes. Rabbits ${Math.round(R)}, grass ${Math.round(g * 100)}%: overgrazing keeps the meadow thin.`;
        else if (F === 0) s = "The foxes have died out. Press Reintroduce to bring them back.";
        else s = `Year ${Math.floor(yr)}: ${Math.round(R)} rabbits, ${Math.round(F)} foxes. ${R > 160 ? "Plenty of rabbits, so foxes will soon do well." : R < 70 ? "Few rabbits: foxes will go hungry and decline." : "Look for the fox curve following the rabbit curve."}`;
        r.textContent = s;
      };
    });
  },
};
