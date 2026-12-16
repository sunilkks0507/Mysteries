import { stage2d, C, rnd, clamp, text, arrow, fmt, reduced } from "../kit.js";

const HMAX = 120;        // resting protons at full gradient
const CAPN = 3;          // electrons a complex can hold before it is "backed up"
const PUMP = [2, 2, 1];  // protons pumped per electron at complexes I, III, IV
const NCOL = [C.coral, C.sky, C.leaf];
const NNAME = ["I", "III", "IV"];

export default {
  id: "metabolism",
  title: "Metabolism & respiration",
  station: "atom",
  hook: "You breathe in so that tiny turbines inside your cells can spin and make the fuel that keeps you alive.",
  analogy: "Inside each of your cells are mitochondria that work like a hydroelectric dam. Food energy is used to pump water (protons) uphill behind a wall. The water then rushes back through a turbine (ATP synthase), and the spinning turbine makes the cell's rechargeable battery, ATP. Oxygen is the drain at the very end that keeps the water flowing. Block the drain and the whole dam backs up.",
  model: {
    title: "The mitochondrial power plant",
    try: "Watch electrons hop down the chain, gold protons pile up above the membrane, and the golden turbine spin and make ATP. Turn oxygen off or press Add cyanide and see the chain jam. Add an uncoupler and watch the gradient leak away: the electrons rush but no ATP is made, and heat appears instead. Slide the food level to change how fast electrons arrive.",
  },
  levels: {
    explorer: {
      big: "Your cells burn food with oxygen in tiny power stations called mitochondria, and use the energy to charge up a molecule called ATP.",
      body: [
        "Everything you do, from running to thinking, needs energy. Your cells get it from food, mostly sugar called glucose. Breaking glucose down is called metabolism, and the part that uses oxygen is called cellular respiration. That is why you breathe: the oxygen goes to your cells so that they can finish burning their fuel.",
        "The final and biggest part of respiration happens in mitochondria, bean-shaped parts inside nearly every cell. Along the mitochondrion's inner wall is a line of protein machines. Electrons from food are passed along like a bucket line, and each machine uses a little of the energy to push tiny charged particles called protons to one side of the wall. The protons pile up like water behind a dam.",
        "When the protons rush back through a special turbine called ATP synthase, it spins, and each spin snaps together ATP. ATP is like a cell's rechargeable battery: it carries small packets of energy to wherever the cell needs them. At the end of the bucket line the electrons need somewhere to go, and oxygen is that place. When they combine with oxygen and protons, the result is water. If the oxygen is missing, the line backs up and the turbine stops.",
      ],
      words: [
        ["ATP", "a small molecule that carries energy to where a cell needs it, like a rechargeable battery"],
        ["mitochondrion", "the power station of a cell, where most ATP is made"],
        ["proton", "a tiny positively charged particle, here pumped across a membrane"],
        ["oxygen", "the gas we breathe in, which takes the electrons at the end of the chain"],
        ["metabolism", "all the chemical reactions that keep a cell alive"],
      ],
      quiz: [
        { q: "What happens at the very end of the electron chain?", options: ["Electrons leave the body as light", "Electrons are given to oxygen and water forms", "Electrons are turned into sugar"], answer: 1, why: "Oxygen accepts the electrons and, together with protons, forms water." },
        { q: "Why do you stop making most of your ATP if oxygen is missing?", options: ["The electron chain cannot clear its electrons, so it backs up and stops", "Mitochondria turn into stone", "Sugar becomes poisonous"], answer: 0, why: "With no oxygen to take them, electrons pile up, the pumps stop, the gradient fades and the turbine stops." },
      ],
    },
    builder: {
      big: "Cells make most ATP by oxidative phosphorylation: the electron transport chain builds a proton gradient across the inner mitochondrial membrane, and ATP synthase uses it to phosphorylate ADP.",
      body: [
        "Glucose is oxidised in stages. Glycolysis in the cytoplasm splits one glucose into two pyruvate and nets 2 ATP and 2 NADH. Pyruvate enters the mitochondrial matrix and becomes acetyl-CoA, which the Krebs (citric acid) cycle oxidises to CO2, producing NADH, FADH2 and a little ATP or GTP. All these steps harvest high-energy electrons into the carriers NADH and FADH2. Only the next stage uses oxygen.",
        "The electron transport chain is a series of protein complexes in the inner mitochondrial membrane. NADH gives its electrons to Complex I; they pass to ubiquinone (Q), then to Complex III, to cytochrome c, and to Complex IV, which transfers them to O2 to make H2O. Complexes I, III and IV use the released energy to pump protons from the matrix into the intermembrane space. This builds an electrochemical gradient, the proton-motive force. Peter Mitchell proposed this chemiosmotic idea in 1961 and won the 1978 Nobel Prize in Chemistry for it.",
        "ATP synthase (Complex V) lets protons flow back down the gradient. The flow turns a rotor, and the mechanical motion drives ADP + Pi into ATP, about 100 ATP molecules per second per enzyme. Altogether one glucose yields roughly 30 to 32 ATP in aerobic respiration, compared with 2 from glycolysis alone. Cyanide blocks Complex IV, and uncouplers such as 2,4-dinitrophenol carry protons across the membrane and dissipate the gradient as heat, which is why DNP was once used, dangerously, as a weight-loss drug.",
      ],
      words: [
        ["NADH", "an electron carrier that delivers high-energy electrons to the chain"],
        ["proton-motive force", "the stored energy of the proton gradient across a membrane"],
        ["chemiosmosis", "making ATP using the energy of a proton gradient"],
        ["ATP synthase", "a rotary enzyme that turns proton flow into ATP"],
        ["uncoupler", "a chemical that lets protons leak back, wasting the gradient as heat"],
      ],
      quiz: [
        { q: "What does cyanide block?", options: ["Glycolysis in the cytoplasm", "The uptake of glucose", "Complex IV, where electrons are passed to oxygen"], answer: 2, why: "Cyanide binds cytochrome c oxidase (Complex IV), halting the chain and ATP production." },
        { q: "An uncoupler is added to respiring mitochondria. What happens to oxygen use and ATP?", options: ["Oxygen use falls and ATP rises", "Oxygen use rises but ATP falls", "Nothing changes"], answer: 1, why: "Without a gradient there is no back-pressure on the chain, so it runs fast, but the energy is lost as heat rather than ATP." },
      ],
    },
    scholar: {
      big: "Oxidative phosphorylation couples a large redox free-energy drop to a proton-motive force of about 200 mV that drives a rotary ATP synthase, with the chain regulated by the gradient itself.",
      body: [
        "The reduction potential of NAD+/NADH is about -320 mV and that of O2/H2O about +820 mV, so passing two electrons from NADH to oxygen releases about 220 kJ/mol (deltaG = -nF deltaE). The complexes capture this in steps. Complex I (an L-shaped enzyme of around 45 subunits) pumps four protons per two electrons; Complex III does so through Mitchell's Q cycle, four protons per two electrons; Complex IV pumps two. Succinate dehydrogenase (Complex II) feeds electrons from FADH2 into the Q pool but does not pump.",
        "The proton-motive force is deltap = delta-psi - (2.303 RT/F) deltaPH, about 59 mV per pH unit at 25 degrees Celsius, and in mitochondria is mostly membrane potential, around 150 to 180 mV, for a total near 200 mV. The mammalian ATP synthase c-ring has 8 subunits, so each full rotation moves 8 protons and makes 3 ATP: 2.7 protons per ATP, plus about one more for phosphate and nucleotide transport, giving 3.7 to 4 protons per ATP and a P/O ratio of about 2.5 for NADH. Respiratory control (Chance and Williams, 1955) is the observation that an uncoupler or ADP rapidly increases oxygen consumption, because the gradient normally exerts back-pressure on the chain. The model on this page includes exactly this feedback.",
        "When electrons back up, the reduced Q pool can drive electrons backward through Complex I (reverse electron transport), generating superoxide that acts as a signal or as oxidative damage. Complexes organise into supercomplexes, or respirasomes (Complex I, III and IV together), whose structures were resolved by cryo-EM (for example, Letts, Fiedorczuk and Sazanov, 2016). Cells also adjust: hypoxia stabilises HIF, for which Kaelin, Ratcliffe and Semenza won the 2019 Nobel Prize, and many cancer cells favour glycolysis even with oxygen, the Warburg effect, giving up ATP yield for biomass and speed.",
      ],
      words: [
        ["Q cycle", "Mitchell's mechanism by which Complex III pumps protons using ubiquinone"],
        ["respiratory control", "the gradient's back-pressure that slows the chain when ATP demand is low"],
        ["P/O ratio", "ATP made per oxygen atom consumed, about 2.5 for NADH"],
        ["respirasome", "a supercomplex of Complexes I, III and IV"],
        ["Warburg effect", "preferring glycolysis and lactate production even when oxygen is available"],
      ],
      quiz: [
        { q: "The mammalian ATP synthase c-ring has 8 subunits. How many protons are needed for each ATP made by the synthase alone?", options: ["About 8", "About 1", "About 2.7"], answer: 2, why: "One rotation moves 8 protons and makes 3 ATP: 8/3 is about 2.7." },
        { q: "Why does an uncoupler make oxygen consumption go up?", options: ["It removes the proton gradient that normally slows the chain", "It adds more oxygen to the mitochondrion", "It makes Complex IV bigger"], answer: 0, why: "The proton-motive force exerts back-pressure on the proton pumps; without it the chain runs at maximal speed." },
      ],
    },
    frontier: {
      big: "Structural biology is resolving respiration in situ, mitochondrial DNA can now be edited, and metabolism is being reread as a signalling and ageing system, not only an energy supply.",
      body: [
        "Cryo-electron microscopy and cryo-electron tomography are showing respiratory complexes in their native cristae, where ATP synthase dimers sculpt the membrane into folds and supercomplexes arrange themselves in strips. The detailed catalytic mechanism of Complex I, with its long proton channels and quinone tunnel, is still debated, as is how its conformational changes are coupled to pumping. Fine structure like this explains why an apparently simple chemiosmotic story has several hundred proteins attached to it.",
        "Mitochondria also have their own genome, which is hard to edit. Mok and colleagues (Nature, 2020) made a bacterial toxin-derived base editor, DdCBE, that edits mitochondrial DNA without cutting it, opening a route to model and one day correct mtDNA diseases. The organelle's origin is being re-examined too: cultivation of an Asgard archaeon (Imachi et al., 2020) strengthens the symbiosis model, and the 2024 report of the nitroplast, a nitrogen-fixing organelle in a marine alga (Coale et al., Science), shows an endosymbiont becoming an organelle in real time, a modern echo of how mitochondria began.",
        "Metabolism is increasingly viewed as information. Metabolites such as succinate, acetyl-CoA and NAD+ regulate chromatin and immune function, and altered mitochondrial function is one of the hallmarks of ageing (Lopez-Otin et al., Cell, 2023). Cancer metabolism studies the Warburg effect and its alternatives (Vander Heiden et al., Science, 2009). Genome-scale metabolic models and AI virtual cell initiatives try to predict the flux of whole cells from sequence and perturbation data; their predictions still depend on measurements that are scarce at the single-cell level, and kinetics are the main missing piece.",
      ],
      words: [
        ["cryo-electron tomography", "3D imaging of frozen cells that can show molecules in place"],
        ["DdCBE", "a base editor that changes mitochondrial DNA without cutting it"],
        ["cristae", "folds of the inner mitochondrial membrane that hold the chain and ATP synthase"],
        ["flux", "the rate at which material moves through a metabolic pathway"],
      ],
      quiz: [
        { q: "What is notable about the DdCBE tool from Mok et al. (2020)?", options: ["It edits mitochondrial DNA without making double-strand cuts", "It makes mitochondria glow", "It deletes the mitochondrial genome"], answer: 0, why: "It is a bacterial deaminase-based base editor that converts C to T in mitochondrial DNA without cutting." },
        { q: "What does the nitroplast show?", options: ["Plants have no organelles", "Mitochondria can fix nitrogen", "An endosymbiont can become a real organelle, as mitochondria once did"], answer: 2, why: "The nitroplast (UCYN-A in a marine alga) is integrated with its host and may be a modern example of organelle evolution." },
      ],
      open: [
        "How exactly are electron transfer and proton pumping coupled in Complex I?",
        "Can mitochondrial DNA be corrected safely and efficiently in human tissues?",
        "How much of cell behaviour can be predicted from metabolic state alone, given kinetics we cannot yet measure?",
      ],
    },
  },
  sources: [
    ["Biology 2e, Chapter 7: Cellular Respiration — OpenStax", "https://openstax.org/books/biology-2e/pages/7-introduction"],
    ["Cellular respiration — Khan Academy", "https://www.khanacademy.org/science/biology/cellular-respiration-and-fermentation"],
    ["Peter Mitchell, Nobel Prize in Chemistry 1978 — NobelPrize.org", "https://www.nobelprize.org/prizes/chemistry/1978/summary/"],
    ["Letts, Fiedorczuk & Sazanov, The architecture of respiratory supercomplexes — Nature, 2016", "https://doi.org/10.1038/nature19774"],
    ["Mok et al., A bacterial cytidine deaminase toxin enables CRISPR-free mitochondrial base editing — Nature, 2020", "https://doi.org/10.1038/s41586-020-2477-4"],
    ["Vander Heiden, Cantley & Thompson, Understanding the Warburg effect — Science, 2009", "https://doi.org/10.1126/science.1160809"],
    ["Lopez-Otin et al., Hallmarks of aging: an expanding universe — Cell, 2023", "https://doi.org/10.1016/j.cell.2022.11.001"],
  ],
  visual(host) {
    return stage2d(host, api => {
      const { ctx, ui } = api;
      let o2 = true, cn = false, unc = false, food = 0.6;
      let els = [], prot = [], fx = [], nodeCnt = [0, 0, 0];
      let atpM = 0, atpG = 0, atpShown = 0, water = 0, rotor = 0, spawnAcc = 0, flowAcc = 0, leakAcc = 0, backed = false, clock = 0, win = [], rate = 0, readT = 0, H = 0;
      let L = {};

      ui.button("Oxygen: on", b => { o2 = !o2; b.textContent = "Oxygen: " + (o2 ? "on" : "off"); b.classList.toggle("on", !o2); });
      ui.button("Add cyanide", b => { cn = !cn; b.textContent = cn ? "Remove cyanide" : "Add cyanide"; b.classList.toggle("on", cn); });
      ui.button("Add uncoupler", b => { unc = !unc; b.textContent = unc ? "Remove uncoupler" : "Add uncoupler"; b.classList.toggle("on", unc); });
      ui.slider("Food (NADH supply)", 0, 1, 0.05, 0.6, v => { food = v; return Math.round(v * 100) + "%"; });
      const readEl = ui.readout();

      function layout() {
        const w = api.w, h = api.h, top = Math.min(78, h * 0.15);
        const m = top + (h - top) * 0.5;
        const cw = clamp(w * 0.11, 38, 70);
        L = { w, h, top, m, cw, nx: [0.17, 0.39, 0.61].map(f => f * w), sx: w * 0.85, ims: m - top - 30, srcX: w * 0.05 };
      }
      api.onResize = layout;
      ui.button("Reset", () => { els = []; prot = []; fx = []; nodeCnt = [0, 0, 0]; atpM = atpG = atpShown = water = 0; win = []; });
      layout();

      const nodePos = (i, off = 0) => (i < 3 ? [L.nx[i] + off, L.m] : [L.nx[2] + off, L.m + 56]);
      function pump(node) {
        const n = PUMP[node];
        for (let i = 0; i < n; i++) { const x = L.nx[node] + rnd(-10, 10), y = L.m - 14; prot.push({ x, y, sx: x, sy: y, tx: rnd(0.04, 0.96) * L.w, ty: L.m - rnd(14, Math.max(24, L.ims + 14)), st: "in", k: 0 }); }
      }
      function restProt() { return prot.filter(p => p.st === "rest"); }

      function update(dt) {
        clock += dt;
        const w = L.w;
        const hh = prot.filter(p => p.st === "rest" || p.st === "in").length; H = hh;
        const f = clamp(1 - Math.pow(H / HMAX, 3), 0.08, 1);
        const blockedO2 = !o2 || cn;
        // spawn electrons from NADH
        spawnAcc = Math.min(1.5, spawnAcc + dt * food * 8);
        backed = false;
        if (spawnAcc >= 1) { if (nodeCnt[0] < CAPN) { spawnAcc -= 1; nodeCnt[0]++; els.push({ n: -1, moving: true, a: -1, b: 0, k: 0, dwell: 0, ph: rnd(0, 6) }); } else backed = true; }
        // electrons
        for (let i = els.length - 1; i >= 0; i--) {
          const e = els[i];
          if (e.moving) {
            e.k += dt / 0.5;
            if (e.k >= 1) {
              e.moving = false; e.n = e.b; e.dwell = 0;
              if (e.n === 3) { els.splice(i, 1); water += 0.5; if (Math.random() < 0.5) fx.push({ t: "h2o", x: L.nx[2] + rnd(-14, 14), y: L.m + 62, life: 1.4 }); }
            }
          } else {
            e.dwell += dt * f * (unc ? 1.4 : 1);
            if (e.dwell >= 0.3) {
              const nx = e.n + 1;
              if (H >= HMAX) continue;
              if (nx === 3) { if (blockedO2) continue; }
              else if (nodeCnt[nx] >= CAPN) continue;
              nodeCnt[e.n]--; if (nx < 3) nodeCnt[nx]++;
              pump(e.n);
              e.a = e.n; e.b = nx; e.moving = true; e.k = 0;
            }
          }
        }
        // protons: motion
        for (let i = prot.length - 1; i >= 0; i--) {
          const p = prot[i];
          if (p.st === "in") { p.k += dt / 0.6; const e = p.k * p.k * (3 - 2 * p.k); p.x = p.sx + (p.tx - p.sx) * Math.min(1, e); p.y = p.sy + (p.ty - p.sy) * Math.min(1, e); if (p.k >= 1) p.st = "rest"; }
          else if (p.st === "rest") { p.x += rnd(-8, 8) * dt; p.y = clamp(p.y + rnd(-8, 8) * dt, L.m - L.ims - 24, L.m - 12); }
          else if (p.st === "flow") {
            p.k += dt / 0.35;
            if (p.ph === 0) { p.x += (L.sx - p.x) * Math.min(1, dt * 9); p.y += (L.m - 12 - p.y) * Math.min(1, dt * 9); if (Math.abs(p.x - L.sx) < 3 || p.k > 1.2) { p.ph = 1; p.k = 0; } }
            else { p.x = L.sx + Math.sin(p.k * 20) * 2; p.y += dt * 110; if (p.y > L.m + 34) { prot.splice(i, 1); atpM += 0.25; rotor += 0.6; } }
          } else if (p.st === "leak") {
            p.y += dt * 120; if (p.y > L.m + 28) { prot.splice(i, 1); if (unc) fx.push({ t: "heat", x: p.x, y: L.m + 6, life: 0.8 }); }
          }
        }
        // ATP synthase flow and leak
        const frac = restProt().length / HMAX;
        flowAcc += dt * 40 * frac;
        while (flowAcc >= 1) { flowAcc -= 1; const r = restProt(); if (r.length) { const p = r[(Math.random() * r.length) | 0]; p.st = "flow"; p.ph = 0; p.k = 0; } }
        leakAcc += dt * (0.5 + (unc ? 160 : 0)) * frac;
        while (leakAcc >= 1) { leakAcc -= 1; const r = restProt(); if (r.length) { const p = r[(Math.random() * r.length) | 0]; p.st = "leak"; p.y = Math.min(p.y, L.m - 14); } }
        rotor += dt * 0.5 * (flowAcc + 4 * frac);
        // glycolytic ATP trickle
        atpG += dt * food * 0.5;
        // effects
        for (const q of fx) { q.life -= dt; q.y += (q.t === "h2o" ? 14 : q.t === "atp" ? 22 : -16) * dt; }
        fx = fx.filter(q => q.life > 0);
        const tot = atpM + atpG;
        while (Math.floor(tot) > atpShown) { atpShown++; fx.push({ t: "atp", x: L.sx + rnd(-26, 26), y: L.m + 52, life: 1.8 }); if (fx.length > 40) fx.shift(); }
        win.push([clock, tot]); while (win.length && win[0][0] < clock - 3) win.shift();
        rate = win.length > 1 ? (tot - win[0][1]) / Math.max(0.5, clock - win[0][0]) : 0;
        if (prot.length > 400) prot.splice(0, prot.length - 400);
      }

      function bilayer() {
        const { w, m } = L;
        ctx.fillStyle = "rgba(255,207,90,.10)"; ctx.fillRect(0, m - 13, w, 26);
        for (let x = 4; x < w; x += 9) { for (const yy of [m - 13, m + 13]) { ctx.beginPath(); ctx.arc(x, yy, 2.4, 0, 6.3); ctx.fillStyle = "rgba(255,207,90,.55)"; ctx.fill(); } }
      }
      function complex(i) {
        const { m, cw } = L, x = L.nx[i], full = nodeCnt[i] >= CAPN && (!o2 || cn || H >= HMAX * 0.95);
        ctx.save();
        ctx.fillStyle = NCOL[i]; ctx.globalAlpha = 0.85;
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - cw / 2, m - 30, cw, 60, 14) : ctx.rect(x - cw / 2, m - 30, cw, 60); ctx.fill(); ctx.globalAlpha = 1;
        ctx.lineWidth = full ? 3 : 1.5; ctx.strokeStyle = full ? C.coral : "rgba(0,0,0,.4)"; ctx.stroke();
        ctx.restore();
        text(ctx, NNAME[i], x, m + 5, { size: 15, color: "#0c1f24", align: "center", weight: 800 });
        text(ctx, "Complex " + NNAME[i], x, m + 46, { size: 10, color: C.dim, align: "center" });
        if (full) text(ctx, "backed up", x, m - 36, { size: 10, color: C.coral, align: "center", weight: 700 });
      }
      function synthase() {
        const x = L.sx, m = L.m;
        ctx.fillStyle = "rgba(255,207,90,.35)"; ctx.fillRect(x - 6, m - 13, 12, 26);
        ctx.fillStyle = C.gold; ctx.fillRect(x - 3, m + 12, 6, 14);
        ctx.save(); ctx.translate(x, m + 40); ctx.rotate(rotor);
        for (let i = 0; i < 3; i++) { ctx.rotate(2.0944); ctx.beginPath(); ctx.arc(11, 0, 9, 0, 6.3); ctx.fillStyle = C.gold; ctx.globalAlpha = 0.9; ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = "rgba(0,0,0,.4)"; ctx.stroke(); }
        ctx.restore();
        ctx.beginPath(); ctx.arc(x, m - 20, 11, 0, 6.3); ctx.fillStyle = "rgba(255,207,90,.5)"; ctx.fill();
        text(ctx, "ATP synthase", x, m - 40, { size: 10, color: C.gold, align: "center", weight: 600 });
      }
      function drawEl(e) {
        let x, y;
        if (e.moving) {
          const a = e.a < 0 ? [L.srcX, L.m + 52] : nodePos(e.a), b = nodePos(e.b), k = e.k;
          x = a[0] + (b[0] - a[0]) * k; y = a[1] + (b[1] - a[1]) * k;
          if (e.a === 1 && e.b === 2) y -= Math.sin(Math.PI * k) * 22;
          else if (e.a === 0 && e.b === 1) y += Math.sin(Math.PI * k) * 4;
        } else { const p = nodePos(e.n, Math.sin(clock * 3 + e.ph) * 9); x = p[0]; y = p[1] + 14 + Math.cos(clock * 4 + e.ph) * 5; }
        ctx.beginPath(); ctx.arc(x, y, 7, 0, 6.3); ctx.fillStyle = "rgba(111,211,255,.28)"; ctx.fill();
        ctx.beginPath(); ctx.arc(x, y, 3.4, 0, 6.3); ctx.fillStyle = C.sky; ctx.fill();
      }

      function strip() {
        const { w, top } = L, bw = (w - 30) / 4, y = 8, bh = top - 22;
        const labels = [["Glucose", "from food"], ["Glycolysis", "+2 ATP"], ["Krebs cycle", "makes NADH"], ["Electron chain", "~26 ATP"]];
        labels.forEach((l, i) => {
          const x = 6 + i * (bw + 6), jam = (i >= 2 && (!o2 || cn)) ? 1 : 0;
          ctx.fillStyle = jam ? "rgba(255,122,87,.18)" : "rgba(255,207,90,.10)"; ctx.fillRect(x, y, bw, bh);
          ctx.strokeStyle = jam ? C.coral : C.faint; ctx.strokeRect(x, y, bw, bh);
          text(ctx, l[0], x + bw / 2, y + bh / 2 - 1, { size: clamp(w * 0.028, 9, 12), align: "center", weight: 700, color: jam ? C.coral : C.ink });
          text(ctx, l[1], x + bw / 2, y + bh / 2 + 12, { size: clamp(w * 0.025, 8, 10), align: "center", color: C.dim });
          if (i < 3) {
            const ax = x + bw, bx = ax + 6, jam2 = (i === 2 && (!o2 || cn));
            ctx.strokeStyle = jam2 ? C.coral : C.gold; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(ax - 4, y + bh / 2); ctx.lineTo(bx + 1, y + bh / 2); ctx.stroke();
            const n = 2;
            for (let q = 0; q < n; q++) { const ph = ((clock * (0.4 + food * 1.6) * (jam2 ? 0.05 : 1) + q / n) % 1); ctx.beginPath(); ctx.arc(ax - 5 + ph * 12, y + bh / 2, 2.2, 0, 6.3); ctx.fillStyle = jam2 ? C.coral : C.gold; ctx.fill(); }
          }
        });
      }

      function readout() {
        const hf = Math.round(Math.min(1, H / HMAX) * 100);
        const stats = ` ATP so far: ${fmt(Math.floor(atpM + atpG))} (${fmt(Math.floor(atpM))} from the chain, ${fmt(Math.floor(atpG))} from glycolysis).`;
        let s;
        if (food === 0) s = "No food: no electrons arrive, so nothing is pumped and the turbine idles.";
        else if (!o2) s = "No oxygen: electrons have nowhere to go, so Complex IV and the chain back up and pumping stops. Only glycolysis still makes a little ATP (2 per glucose instead of about 30).";
        else if (cn) s = "Cyanide is bound to Complex IV. Oxygen is present but cannot be used, so the chain jams and ATP production collapses, just as with no oxygen.";
        else if (unc) s = `The uncoupler lets protons leak back through the membrane, so the gradient stays low (${hf}%). Electrons flow freely and oxygen is used up quickly, but the turbine barely turns and the energy escapes as heat.`;
        else s = `Electrons hop from Complex I to III to IV and finally to oxygen (water made: ${fmt(Math.floor(water))}). Each hop pumps protons up the gradient (${hf}% full); they flow back through ATP synthase, making about ${rate.toFixed(1)} ATP per second.`;
        return s + stats;
      }

      return (t, dt) => {
        update(reduced ? Math.min(dt, 0.03) : dt);
        const { w, h, m, top } = L; ctx.clearRect(0, 0, w, h);
        // IMS tint by gradient
        const hf = clamp(H / HMAX, 0, 1);
        ctx.fillStyle = `rgba(255,207,90,${0.02 + 0.14 * hf})`; ctx.fillRect(0, top, w, m - 13 - top);
        ctx.fillStyle = "rgba(111,211,255,.04)"; ctx.fillRect(0, m + 13, w, h - m - 13);
        strip();
        text(ctx, "Intermembrane space: protons pile up here", 8, top + 14, { size: 10, color: C.gold });
        text(ctx, "Matrix (inside the mitochondrion)", 8, h - 8, { size: 10, color: C.dim });
        bilayer();
        // Q and cytochrome c labels and paths
        ctx.setLineDash([3, 4]); ctx.strokeStyle = "rgba(243,236,224,.3)";
        ctx.beginPath(); ctx.moveTo(L.nx[0] + L.cw / 2, m + 4); ctx.lineTo(L.nx[1] - L.cw / 2, m + 4); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(L.nx[1] + L.cw / 2, m - 20); ctx.quadraticCurveTo((L.nx[1] + L.nx[2]) / 2, m - 40, L.nx[2] - L.cw / 2, m - 20); ctx.stroke(); ctx.setLineDash([]);
        text(ctx, "Q", (L.nx[0] + L.nx[1]) / 2, m - 2, { size: 10, color: C.dim, align: "center" });
        text(ctx, "cyt c", (L.nx[1] + L.nx[2]) / 2, m - 40, { size: 10, color: C.dim, align: "center" });
        for (let i = 0; i < 3; i++) complex(i);
        synthase();
        // NADH source + oxygen
        ctx.beginPath(); ctx.arc(L.srcX, m + 52, 11, 0, 6.3); ctx.fillStyle = backed ? "rgba(255,122,87,.5)" : "rgba(111,211,255,.3)"; ctx.fill();
        text(ctx, "NADH", L.srcX, m + 56, { size: 9, color: C.ink, align: "center", weight: 700 });
        text(ctx, backed ? "waiting" : "from Krebs", L.srcX, m + 78, { size: 9, color: backed ? C.coral : C.dim, align: "center" });
        for (let i = 0; i < 3 && o2; i++) { const ox = L.nx[2] + Math.sin(clock * 1.3 + i * 2) * 20 + (i - 1) * 16, oy = m + 66 + Math.cos(clock * 1.7 + i) * 4; ctx.beginPath(); ctx.arc(ox, oy, 6, 0, 6.3); ctx.fillStyle = "rgba(139,224,139,.5)"; ctx.fill(); text(ctx, "O₂", ox, oy + 3, { size: 8, color: "#0c1f24", align: "center", weight: 700 }); }
        if (!o2) text(ctx, "no oxygen", L.nx[2], m + 70, { size: 11, color: C.coral, align: "center", weight: 700 });
        if (cn) for (let i = 0; i < 3; i++) { const cx = L.nx[2] + (i - 1) * 22, cy = m - 62 - (i % 2) * 8 + Math.sin(clock * 2 + i) * 2; ctx.beginPath(); ctx.arc(cx, cy, 8, 0, 6.3); ctx.fillStyle = "rgba(231,179,255,.85)"; ctx.fill(); text(ctx, "CN⁻", cx, cy + 3, { size: 8, color: "#0c1f24", align: "center", weight: 800 }); }
        if (unc) for (let i = 0; i < 6; i++) { const ux = (i + 0.5) / 6 * w * 0.95 + 10; ctx.beginPath(); ctx.arc(ux, m + (i % 2 ? -6 : 6), 4.5, 0, 6.3); ctx.fillStyle = C.pink; ctx.fill(); }
        // particles
        for (const p of prot) { const col = p.st === "leak" ? C.pink : C.gold; ctx.beginPath(); ctx.arc(p.x, p.y, 3.2, 0, 6.3); ctx.fillStyle = col; ctx.fill(); if (p.st === "rest" && hf > 0.5) { ctx.fillStyle = "rgba(255,207,90,.15)"; ctx.beginPath(); ctx.arc(p.x, p.y, 6, 0, 6.3); ctx.fill(); } }
        for (const e of els) drawEl(e);
        for (const q of fx) {
          ctx.globalAlpha = clamp(q.life, 0, 1);
          if (q.t === "h2o") text(ctx, "H₂O", q.x, q.y, { size: 10, color: C.sky, align: "center", weight: 700 });
          else if (q.t === "atp") text(ctx, "ATP", q.x, q.y, { size: 11, color: C.gold, align: "center", weight: 800 });
          else { ctx.fillStyle = C.coral; ctx.beginPath(); ctx.arc(q.x + rnd(-6, 6), q.y, 2, 0, 6.3); ctx.fill(); }
          ctx.globalAlpha = 1;
        }
        // gradient bar + counter
        const bx = w - 20, by = top + 12, bh = m - top - 40;
        ctx.strokeStyle = C.faint; ctx.strokeRect(bx, by, 8, bh); ctx.fillStyle = C.gold; ctx.fillRect(bx, by + bh * (1 - hf), 8, bh * hf);
        text(ctx, "gradient", bx + 4, by - 3, { size: 9, color: C.dim, align: "center" });
        text(ctx, "ATP " + fmt(Math.floor(atpM + atpG)), w - 32, h - 24, { size: 20, color: C.gold, align: "right", weight: 800 });
        text(ctx, rate.toFixed(1) + " ATP/s", w - 32, h - 8, { size: 11, color: C.dim, align: "right" });
        readT += dt; if (readT > 0.3) { readT = 0; readEl.textContent = readout(); }
      };
    });
  },
};
