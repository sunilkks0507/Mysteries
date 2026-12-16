import { stage2d, C, rnd, clamp, text, fmt, reduced } from "../kit.js";

// Petri-dish model. Cells live in a logical dish of radius DR; drawing scales it to the canvas.
const DR = 160;          // dish radius (logical units)
const SPEED = 9;         // simulated minutes per real second
const CAP = 380;         // divisions the food can support
const LAT = 2.4;         // phage latent period (real seconds)
const LAG = 28;          // lag time in minutes
const MUT = 0.012;       // chance a daughter of a susceptible cell is a resistant mutant
const MAXC = 700, MAXP = 260;

function capsule(ctx, l, w) {
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(-l / 2, -w / 2, l, w, w / 2); else ctx.rect(-l / 2, -w / 2, l, w);
}

export default {
  id: "microbes-viruses",
  title: "Microbes & viruses",
  station: "cell",
  hook: "One bacterium can become a billion in ten hours, and the viruses that hunt it may be the most numerous things on Earth.",
  analogy: "A bacterium is like a copy machine that copies itself: one becomes two, two become four, and the numbers explode like a rumour spreading through a school. An antibiotic is a flood that washes away most of them, but if one cell happened to be wearing a raincoat, it survives and soon the whole dish is raincoat-wearers. A bacteriophage is a tiny pirate that sneaks into a cell, turns it into a pirate factory, and bursts out with a new crew.",
  model: {
    title: "A dish of dividing bacteria",
    try: "Watch the blue cells divide and the growth curve on the right: flat, then steeply rising, then flat again as the food runs out. Press Add antibiotic and see which cells survive (the rare gold ones). Press Add phage to see viruses attach and burst cells. Slide the generation time to speed up or slow down the whole colony.",
  },
  levels: {
    explorer: {
      big: "Microbes are living things too small to see, and viruses are even smaller pieces of code that can only copy themselves by borrowing a living cell.",
      body: [
        "Bacteria are single living cells, so small that a thousand of them in a row would still be thinner than a pencil line. They live everywhere: in soil, in the sea, on your skin, and in your gut. Most are harmless and many are helpful, such as the ones that help you digest food. A few cause illness.",
        "Bacteria multiply by splitting in two. Under perfect conditions, one kind of gut bacterium can divide every twenty minutes. That means one cell becomes two, then four, then eight. After ten hours there could be more than a billion. In real life the food and space run out long before that, so the numbers level off. That pattern is why the curve on the model rises and then flattens.",
        "Viruses are different. A virus is not a cell. It has no body to eat or grow with, only a coat and a set of instructions. It must get inside a living cell and trick it into building new viruses. Viruses that infect bacteria are called phages, and there are probably more of them on Earth than anything else alive or almost alive. Antibiotics are medicines that stop bacteria, but they do nothing against viruses.",
      ],
      words: [
        ["bacterium", "a living cell with no nucleus, one of the smallest forms of life"],
        ["antibiotic", "a medicine that kills or stops bacteria (but not viruses)"],
        ["resistant", "able to survive a medicine that kills most others"],
        ["virus", "a tiny package of instructions that can only copy itself inside a living cell"],
        ["phage", "a virus that infects bacteria"],
      ],
      quiz: [
        { q: "If a bacterium splits every 20 minutes, how many do you have after 1 hour starting from one cell?", options: ["3", "8", "20"], answer: 1, why: "Three splittings in an hour: 1 becomes 2, then 4, then 8." },
        { q: "Why do antibiotics not work against a cold virus?", options: ["Viruses are not bacteria, so the medicine has nothing to target", "Viruses are too big", "Antibiotics only work at night"], answer: 0, why: "Antibiotics attack bacterial parts such as their walls or ribosomes. Viruses are not cells and do not have those parts." },
      ],
    },
    builder: {
      big: "Bacteria grow exponentially until a resource runs out, antibiotics select for the resistant few that chance mutation already produced, and viruses replicate by hijacking a host cell.",
      body: [
        "Bacteria reproduce by binary fission: the cell grows, copies its single circular chromosome, and pinches into two. The time for the population to double is the generation time, about 20 minutes for Escherichia coli in rich medium at 37 degrees Celsius, and far longer for most species. Starting from N0 cells, the number after time t is N = N0 x 2^(t/g). A batch culture shows four phases: a lag phase while cells adjust, a log phase of exponential growth, a stationary phase when a nutrient runs out and births balance deaths, and a death phase.",
        "Resistance is a matter of selection, not of cells deciding to change. Mutations in a gene or the uptake of a resistance gene (by conjugation, transformation or transduction) give a few cells the ability to survive the drug, for example by making an enzyme that destroys it or by pumping it out. In a large population such cells already exist at low frequency. The antibiotic kills the susceptible majority, and the survivors regrow into a population that is entirely resistant. This is natural selection happening in days.",
        "A virus particle (virion) is a nucleic acid genome inside a protein coat, sometimes with a lipid envelope. It has no metabolism and does nothing until it meets a host. A phage attaches to a receptor on a bacterium, injects its DNA, and in the lytic cycle makes hundreds of copies that burst the cell open. In the lysogenic cycle the phage DNA instead inserts into the host chromosome and is copied quietly until a stress signal triggers the lytic cycle.",
      ],
      words: [
        ["binary fission", "a cell copying its DNA and splitting into two identical cells"],
        ["generation time", "the time a population takes to double"],
        ["selection", "survivors leaving more descendants, so the population shifts toward the survivors' traits"],
        ["lytic cycle", "a virus replicating in a cell and bursting it open"],
        ["horizontal gene transfer", "passing genes between cells that are not parent and child"],
      ],
      quiz: [
        { q: "A culture has 1,000 cells and a generation time of 30 minutes. How many cells after 2 hours, ignoring limits?", options: ["4,000", "60,000", "16,000"], answer: 2, why: "Four generations in two hours gives 1,000 x 2^4 = 16,000." },
        { q: "How does an antibiotic cause a population to become resistant?", options: ["It makes cells mutate on purpose to survive", "It kills susceptible cells and leaves the resistant ones to grow", "It teaches cells to make a defence"], answer: 1, why: "Resistant mutants arise by chance beforehand; the drug simply selects them." },
      ],
    },
    scholar: {
      big: "Microbial growth follows Monod kinetics, resistance mutations pre-exist selection (Luria and Delbruck), and phage and bacteria coevolve in an arms race of receptors, restriction systems and CRISPR.",
      body: [
        "The specific growth rate of a culture limited by one nutrient is described by Monod's equation, mu = mu_max S / (K_s + S), with mu = ln 2 / g during exponential growth. As S falls toward K_s, mu declines and the culture drifts into stationary phase, where cells switch on stress regulons controlled by the sigma factor RpoS. The model on this page uses the same logic: a division uses a fixed amount of food, and the growth rate falls as the food does. Lag is not simply waiting; cells are synthesising ribosomes and enzymes appropriate to the new medium.",
        "In 1943 Luria and Delbruck asked whether resistance to phage T1 is induced by exposure or is present beforehand. If induced, the number of survivors per culture should follow a Poisson distribution with variance equal to the mean. They found a variance far larger than the mean: mutations occurring early in some cultures produce large jackpot clones. So mutations are spontaneous and random with respect to the selecting agent. Typical E. coli point-mutation rates are of the order of 10^-10 per base pair per generation, but a single resistance gene target gives roughly 10^-8 to 10^-9 per cell, so a culture of 10^9 cells already holds resistant cells. Persisters, a non-growing tolerant subpopulation described by Bigger in 1944 and quantified by Balaban in 2004, can survive without any mutation.",
        "Phages impose strong selection too. Bacteria evolve receptor loss, restriction-modification, abortive infection and CRISPR-Cas, an adaptive immune system that stores snippets of past invaders as spacers (Barrangou et al., 2007). Phages respond with anti-CRISPR proteins. Phage lambda's choice between lysis and lysogeny depends on the CI and Cro proteins and the multiplicity of infection, a decision studied by Ptashne for decades. Over the Lenski long-term evolution experiment, which began in 1988, E. coli populations have passed more than 75,000 generations, showing that adaptation can continue for decades under constant conditions.",
      ],
      words: [
        ["Monod equation", "growth rate rising with nutrient concentration toward a maximum, mu = mu_max S/(K_s + S)"],
        ["fluctuation test", "the Luria-Delbruck experiment showing mutations arise before selection"],
        ["persister", "a non-growing tolerant cell that survives antibiotics without a resistance mutation"],
        ["CRISPR-Cas", "a bacterial adaptive immune system that remembers phage DNA"],
        ["lysogeny", "a phage genome integrated quietly into the host chromosome"],
      ],
      quiz: [
        { q: "What result of the Luria-Delbruck experiment showed that mutations are random?", options: ["Every culture had exactly the same number of resistant colonies", "Resistance only appeared after the phage was added", "The variance in resistant colonies was much larger than the mean"], answer: 2, why: "Early mutations create jackpot cultures, giving a variance far above the Poisson expectation that induced resistance would produce." },
        { q: "In Monod's equation, what happens to growth rate when S equals K_s?", options: ["It is half of mu_max", "It is zero", "It is equal to mu_max"], answer: 0, why: "With S = K_s the fraction is K_s/(2K_s) = 1/2." },
      ],
    },
    frontier: {
      big: "Antimicrobial resistance is a growing global toll, phages are returning as engineered therapies, and discoveries about archaea, giant viruses and organelle origins keep redrawing the microbial tree.",
      body: [
        "The Global Burden of Disease analysis in The Lancet (Naghavi et al., September 2024) estimated 1.14 million deaths directly attributable to bacterial antimicrobial resistance in 2021 and 4.71 million associated with it, and forecast 1.91 million attributable and 8.22 million associated deaths a year by 2050 if trends continue. Responses include new classes such as zosurabalpin against carbapenem-resistant Acinetobacter (Zampaloni et al., Nature, 2024) and machine-learning screens that found halicin and abaucin. Phage therapy has moved from compassionate use toward trials: Dedrick, Hatfull and colleagues treated a teenager with a disseminated Mycobacterium abscessus infection using a cocktail of engineered phages in 2019, and the question is now standardisation, dosing and bacterial escape through phage resistance.",
        "The microbial tree keeps changing. Cultivation of Prometheoarchaeum syntrophicum, an Asgard archaeon, by Imachi and colleagues (Nature, 2020) supports a model in which the eukaryotic cell arose from a symbiosis between an Asgard-related archaeon and a bacterium. Coale and colleagues (Science, 2024) showed that UCYN-A, a nitrogen-fixing cyanobacterium living in the alga Braarudosphaera bigelowii, divides in step with its host and imports host proteins, which makes it the first known nitrogen-fixing organelle, the nitroplast. This is a rare observation of an endosymbiont crossing the line to organelle in modern times.",
        "Synthetic and safety frontiers are active. Minimal cells such as JCVI-syn3.0 and its relatives carry only about 470 genes, and a few dozen of those still have no known function. In December 2024 a group including Katarzyna Adamala and many other scientists wrote in Science that mirror bacteria, built from mirror-image biomolecules, could evade immune and ecological controls and called for restraint before any such organism is made. AI-based virtual cell and protein-design efforts are being used to predict phage-host interactions and to design new phage genomes, but predicting evolution of resistance during treatment remains difficult.",
      ],
      words: [
        ["antimicrobial resistance", "the ability of microbes to survive drugs designed to kill them"],
        ["phage therapy", "using phages as a treatment for bacterial infection"],
        ["Asgard archaea", "archaea most closely related to the host cell that gave rise to eukaryotes"],
        ["nitroplast", "a nitrogen-fixing organelle derived from the cyanobacterium UCYN-A"],
        ["mirror life", "hypothetical organisms made of mirror-image molecules"],
      ],
      quiz: [
        { q: "What makes the nitroplast notable?", options: ["It is the first known nitrogen-fixing organelle, from a cyanobacterium in an alga", "It is a new kind of virus", "It is an organelle found only in animals"], answer: 0, why: "Coale et al. (2024) showed UCYN-A is integrated with its algal host's division and protein import, the hallmarks of an organelle." },
        { q: "What was the main message of the 2024 Science paper on mirror life?", options: ["Mirror bacteria should be engineered quickly for medicine", "Mirror bacteria cannot exist even in theory", "Mirror bacteria could pose serious risks and should not be created without strong precautions"], answer: 2, why: "The authors argued that mirror organisms could evade immune and ecological defences and called for restraint." },
      ],
      open: [
        "How can phage cocktails be standardised and dosed so that resistance does not simply emerge during treatment?",
        "What is the full diversity of Earth's viruses, and how much of it influences ocean and soil chemistry?",
        "Which other endosymbionts are on the way to becoming organelles, and what are the necessary steps?",
      ],
    },
  },
  sources: [
    ["Microbiology, bacterial growth and the growth curve — OpenStax", "https://openstax.org/books/microbiology/pages/9-2-oxygen-ph-and-osmotic-requirements-for-microbial-growth"],
    ["Biology 2e, Chapter 22: Prokaryotes and Viruses — OpenStax", "https://openstax.org/books/biology-2e/pages/22-introduction"],
    ["Antibiotic resistance — Khan Academy", "https://www.khanacademy.org/science/ap-biology"],
    ["Naghavi et al., Global burden of bacterial antimicrobial resistance 1990-2021 — The Lancet, 2024", "https://doi.org/10.1016/S0140-6736(24)01867-1"],
    ["Dedrick et al., Engineered bacteriophages for treatment of a patient with a disseminated drug-resistant Mycobacterium abscessus — Nature Medicine, 2019", "https://doi.org/10.1038/s41591-019-0437-z"],
    ["Coale et al., Nitrogen-fixing organelle in a marine alga — Science, 2024", "https://doi.org/10.1126/science.adk1075"],
    ["Adamala et al., Confronting risks of mirror life — Science, 2024", "https://doi.org/10.1126/science.ads9158"],
  ],
  visual(host) {
    return stage2d(host, api => {
      const { ctx, ui } = api;
      let gen = 20, abx = false, t = 0, F = 1, lagOn = true, t0 = 0;
      let cells = [], phages = [], fx = [], hist = [], phases = [], lastPhase = "", hAcc = 0, readT = 0, phageMax = 0;
      let L = { dx: 0, dy: 0, R: 100, S: 1, px: 0, py: 0, pw: 100, ph: 100 };
      const hit = { cells: 0 };
      let readEl;

      function layout() {
        const w = api.w, h = api.h;
        if (w > h * 1.15) {
          const R = Math.min(h / 2 - 14, w * 0.3);
          L = { dx: R + 12, dy: h / 2, R, S: R / DR, px: 2 * R + 48, py: 34, pw: w - 2 * R - 66, ph: h - 74 };
        } else {
          const R = Math.min(w / 2 - 10, h * 0.31);
          L = { dx: w / 2, dy: R + 8, R, S: R / DR, px: 40, py: 2 * R + 40, pw: w - 56, ph: h - 2 * R - 74 };
        }
      }
      api.onResize = layout;

      function mk(x, y, res) { return { x, y, a: rnd(0, 6.28), p: Math.random() * 0.5, res, inf: -1, dead: false, fade: 0 }; }
      function reset() {
        t = 0; F = 1; cells = []; phages = []; fx = []; hist = []; phases = []; lastPhase = ""; hAcc = 0; phageMax = 0;
        for (let i = 0; i < 4; i++) cells.push(mk(rnd(-14, 14), rnd(-14, 14), 0));
      }
      function kill(c) { if (!c.dead) { c.dead = true; c.fade = 0; F = Math.min(1, F + 0.25 / CAP); } }
      function burst(c) {
        kill(c); fx.push({ x: c.x, y: c.y, r: 4, life: 1 });
        for (let i = 0; i < 8 && phages.length < MAXP; i++) phages.push({ x: c.x + rnd(-3, 3), y: c.y + rnd(-3, 3), a: rnd(0, 6.28) });
      }

      const bAbx = ui.button("Add antibiotic", b => { abx = !abx; b.textContent = abx ? "Remove antibiotic" : "Add antibiotic"; b.classList.toggle("on", abx); });
      ui.button("Add phage", () => {
        const alive = cells.filter(c => !c.dead);
        for (let i = 0; i < 7 && phages.length < MAXP; i++) {
          const c = alive.length ? alive[(Math.random() * alive.length) | 0] : { x: 0, y: 0 };
          const a = rnd(0, 6.28); phages.push({ x: c.x + Math.cos(a) * 16, y: c.y + Math.sin(a) * 16, a });
        }
      });
      ui.button("Fresh food", () => { F = 1; });
      ui.button("Reset dish", () => { abx = false; bAbx.textContent = "Add antibiotic"; bAbx.classList.remove("on"); reset(); });
      ui.slider("Generation time", 10, 60, 1, 20, v => { gen = v; return v + " min"; });
      readEl = ui.readout();
      layout(); reset();

      function physics() {
        const n = cells.length;
        for (let it = 0; it < 2; it++) {
          for (let i = 0; i < n; i++) {
            const a = cells[i]; if (a.dead) continue;
            const ra = 3 + 2.2 * a.p;
            for (let j = i + 1; j < n; j++) {
              const b = cells[j]; if (b.dead) continue;
              const dx = b.x - a.x; if (dx > 16 || dx < -16) continue;
              const dy = b.y - a.y; if (dy > 16 || dy < -16) continue;
              const d2 = dx * dx + dy * dy, rr = ra + 3 + 2.2 * b.p;
              if (d2 < rr * rr && d2 > 1e-6) {
                const d = Math.sqrt(d2), push = (rr - d) * 0.5 / d;
                a.x -= dx * push; a.y -= dy * push; b.x += dx * push; b.y += dy * push;
              }
            }
          }
        }
        for (const c of cells) { const r = Math.hypot(c.x, c.y); if (r > DR - 8) { c.x *= (DR - 8) / r; c.y *= (DR - 8) / r; } }
      }

      function step(dt) {
        const dtm = dt * SPEED; t += dtm;
        const lagf = clamp(t / LAG, 0, 1) ** 2;
        const mon = Math.min(1, F / (0.1 + F) * 1.1);
        const grow = mon * lagf;
        const born = [];
        for (const c of cells) {
          if (c.dead) { c.fade += dt; continue; }
          if (c.inf >= 0) { c.inf += dt; if (c.inf > LAT) burst(c); continue; }
          if (abx && !c.res && Math.random() < dt * 0.9 * (0.25 + 0.75 * grow)) { kill(c); continue; }
          if (F < 0.03 && Math.random() < dt * 0.012) { kill(c); continue; }
          c.p += dtm * grow * (c.res ? 0.88 : 1) / gen;
          c.x += rnd(-1, 1) * dt * 6; c.y += rnd(-1, 1) * dt * 6;
          if (c.p >= 1 && F > 0.002 && cells.length + born.length < MAXC) {
            F = Math.max(0, F - 1 / CAP);
            const ca = Math.cos(c.a), sa = Math.sin(c.a), o = 3.5;
            const m = !c.res && Math.random() < MUT ? 1 : c.res;
            const d = mk(c.x + ca * o, c.y + sa * o, m); d.a = c.a + rnd(-0.3, 0.3); d.p = 0;
            c.x -= ca * o; c.y -= sa * o; c.p = 0; c.a += rnd(-0.3, 0.3);
            born.push(d);
          } else if (c.p > 1) c.p = 1;
        }
        for (const d of born) cells.push(d);
        cells = cells.filter(c => !(c.dead && c.fade > 1.1));
        physics();
        // phages: random walk, attach to living uninfected cells
        for (let i = phages.length - 1; i >= 0; i--) {
          const p = phages[i];
          p.a += rnd(-1.2, 1.2); p.x += Math.cos(p.a) * dt * 55; p.y += Math.sin(p.a) * dt * 55;
          const r = Math.hypot(p.x, p.y); if (r > DR - 4) { p.x *= (DR - 4) / r; p.y *= (DR - 4) / r; p.a += 3; }
          for (const c of cells) {
            if (c.dead || c.inf >= 0) continue;
            const dx = c.x - p.x, dy = c.y - p.y;
            if (dx * dx + dy * dy < 49) { c.inf = 0; fx.push({ x: p.x, y: p.y, tx: c.x, ty: c.y, r: 0, life: 0.5, inj: true }); phages.splice(i, 1); break; }
          }
        }
        phageMax = Math.max(phageMax, phages.length);
        for (const f of fx) { f.life -= dt * (f.inj ? 2 : 1.6); f.r += dt * 40; }
        fx = fx.filter(f => f.life > 0);
        // history
        hAcc += dtm;
        const counts = tally();
        if (hAcc >= 3) { hAcc = 0; hist.push({ t, n: counts.n, r: counts.r, p: phages.length }); }
        const ph = phaseName(lagf);
        if (ph !== lastPhase) { lastPhase = ph; phases.push({ t, ph }); }
      }
      function tally() {
        let n = 0, r = 0, s = 0, inf = 0;
        for (const c of cells) if (!c.dead) { n++; if (c.res) r++; else s++; if (c.inf >= 0) inf++; }
        return { n, r, s, inf };
      }
      function phaseName(lagf) {
        if (lagf < 0.9 && cells.length < 12) return "lag";
        if (F > 0.3) return "log";
        if (F > 0.04) return "slowing";
        return "stationary";
      }

      function drawCell(c, S) {
        const len = (7 + 6 * c.p), w = 4.2;
        ctx.save(); ctx.translate(L.dx + c.x * S, L.dy + c.y * S); ctx.rotate(c.a); ctx.scale(S, S);
        let col = c.res ? C.gold : C.sky;
        if (c.dead) { ctx.globalAlpha = Math.max(0, 1 - c.fade / 1.1) * 0.7; col = "#7c8a90"; }
        else if (c.inf >= 0) col = C.lilac;
        capsule(ctx, len, w); ctx.fillStyle = col; ctx.fill();
        ctx.lineWidth = 0.8; ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.stroke();
        if (!c.dead && c.inf >= 0) {
          const k = c.inf / LAT; ctx.fillStyle = "#fff";
          const nn = Math.floor(2 + k * 8);
          for (let i = 0; i < nn; i++) { ctx.beginPath(); ctx.arc(((i * 37) % 9 - 4.5) * 0.6, (((i * 53) % 5) - 2) * 0.5, 0.7 + k * 0.4, 0, 6.3); ctx.fill(); }
          ctx.translate(rnd(-1, 1) * k, rnd(-1, 1) * k);
        }
        ctx.restore();
      }
      function drawPhage(p, S) {
        const x = L.dx + p.x * S, y = L.dy + p.y * S, s = Math.max(2.2, 3.4 * S);
        ctx.save(); ctx.translate(x, y); ctx.rotate(p.a + 1.57);
        ctx.strokeStyle = C.pink; ctx.fillStyle = C.pink; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(0, -s * 0.2); ctx.lineTo(0, s * 1.5); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-s * 0.9, s * 1.5); ctx.lineTo(s * 0.9, s * 1.5); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, -s * 1.3); ctx.lineTo(s * 0.8, -s * 0.6); ctx.lineTo(s * 0.8, s * 0.2); ctx.lineTo(0, s * 0.7); ctx.lineTo(-s * 0.8, s * 0.2); ctx.lineTo(-s * 0.8, -s * 0.6); ctx.closePath(); ctx.fill();
        ctx.restore();
      }

      function drawPlot(counts) {
        const { px, py, pw, ph } = L;
        ctx.strokeStyle = C.faint; ctx.lineWidth = 1; ctx.strokeRect(px, py, pw, ph);
        text(ctx, "Population (log scale)", px, py - 10, { size: 12, color: C.ink, weight: 600 });
        const ymax = 3.1, tmax = Math.max(360, t * 1.03);
        const X = tt => px + (tt / tmax) * pw, Y = v => py + ph - (Math.log10(Math.max(1, v)) / ymax) * ph;
        for (const v of [1, 10, 100, 1000]) {
          ctx.strokeStyle = C.faint; ctx.beginPath(); ctx.moveTo(px, Y(v)); ctx.lineTo(px + pw, Y(v)); ctx.stroke();
          text(ctx, fmt(v), px - 5, Y(v) + 4, { size: 10, color: C.dim, align: "right" });
        }
        const hours = tmax / 60, stepH = hours > 10 ? 2 : hours > 5 ? 1 : 0.5;
        for (let hh = 0; hh <= hours; hh += stepH) text(ctx, hh + "h", X(hh * 60), py + ph + 14, { size: 10, color: C.dim, align: "center" });
        text(ctx, "time", px + pw / 2, py + ph + 28, { size: 10, color: C.dim, align: "center" });
        // phase markers
        const names = { lag: "lag", log: "log", slowing: "slowing", stationary: "stationary" };
        phases.forEach((p, i) => {
          if (i === 0 && p.ph === "lag") { text(ctx, "lag", X(2), py + ph - 6, { size: 10, color: C.gold }); return; }
          ctx.setLineDash([3, 4]); ctx.strokeStyle = "rgba(255,207,90,.45)";
          ctx.beginPath(); ctx.moveTo(X(p.t), py); ctx.lineTo(X(p.t), py + ph); ctx.stroke(); ctx.setLineDash([]);
          text(ctx, names[p.ph], X(p.t) + 3, py + 12 + (i % 3) * 12, { size: 10, color: C.gold });
        });
        const line = (key, col, w) => {
          ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); let first = true;
          for (const h of hist) { const x = X(h.t), y = Y(h[key]); if (first) { ctx.moveTo(x, y); first = false; } else ctx.lineTo(x, y); }
          ctx.lineTo(X(t), Y(key === "n" ? counts.n : key === "r" ? counts.r : phages.length)); ctx.stroke();
        };
        line("p", C.pink, 1.6); line("n", C.ink, 2.2); line("r", C.gold, 2);
        // legend
        const lg = [[C.ink, "all living cells"], [C.gold, "resistant"], [C.pink, "phages"]];
        lg.forEach((l, i) => { ctx.fillStyle = l[0]; ctx.fillRect(px + 8, py + ph - 52 + i * 14 - 4, 10, 3); text(ctx, l[1], px + 24, py + ph - 52 + i * 14, { size: 10, color: C.dim }); });
      }

      function readout(c) {
        const food = Math.round(F * 100);
        let s;
        if (c.n === 0) s = "Every cell is gone. Press Reset dish, or add fresh food to see how fast a single survivor can rebuild a colony.";
        else if (c.inf > 0 || (phages.length > 0 && c.n > 0 && phageMax > 0 && phages.length > c.n * 0.3)) s = "Phages are attaching, injecting their DNA and bursting cells, " + phages.length + " free phages now. Each burst releases about eight new ones, so a dense colony is a feast.";
        else if (abx && c.s > 0) s = "The antibiotic is killing the blue susceptible cells. " + c.r + " gold resistant cell" + (c.r === 1 ? "" : "s") + " have survived and will divide into the space left behind.";
        else if (abx && c.s === 0) s = "Only resistant cells are left: " + c.r + ". The drug did not make them resistant, it just removed their competitors. Take the antibiotic away, or reset, and compare.";
        else if (lastPhase === "lag") s = "Lag phase: the cells are waking up and building the machinery to eat this food. Nothing seems to happen yet, but the population is getting ready.";
        else if (lastPhase === "log") s = "Log phase: every cell splits about every " + gen + " minutes, so the population doubles over and over. Food left: " + food + " percent. Gold cells are rare mutants that resist the antibiotic even though you have not added any.";
        else if (lastPhase === "slowing") s = "Food is running low (" + food + " percent), so the cells divide more slowly and the curve bends over.";
        else s = "Stationary phase: food is almost gone, births roughly equal deaths, and the curve flattens. Press Fresh food to restart growth, or add antibiotic and see what happens to the " + c.r + " gold mutant" + (c.r === 1 ? "" : "s") + ".";
        return s + "  Cells: " + c.n + ", mutants: " + c.r + ".";
      }

      return (tm, dt) => {
        step(reduced ? Math.min(dt, 0.03) : dt);
        const w = api.w, h = api.h; ctx.clearRect(0, 0, w, h);
        const { dx, dy, R, S } = L;
        // dish
        const k = clamp(F, 0, 1);
        const agar = `rgb(${Math.round(30 + 60 * k)},${Math.round(52 + 34 * k)},${Math.round(50 - 10 * k)})`;
        ctx.beginPath(); ctx.arc(dx, dy, R, 0, 6.3); ctx.fillStyle = agar; ctx.fill();
        ctx.lineWidth = 3; ctx.strokeStyle = "rgba(243,236,224,.35)"; ctx.stroke();
        ctx.beginPath(); ctx.arc(dx, dy, R + 4, 0, 6.3); ctx.lineWidth = 1; ctx.strokeStyle = C.faint; ctx.stroke();
        const counts = tally();
        for (const c of cells) drawCell(c, S);
        for (const p of phages) drawPhage(p, S);
        for (const f of fx) {
          if (f.inj) { ctx.strokeStyle = C.pink; ctx.globalAlpha = f.life * 2; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(dx + f.x * S, dy + f.y * S); ctx.lineTo(dx + f.tx * S, dy + f.ty * S); ctx.stroke(); ctx.globalAlpha = 1; }
          else { ctx.strokeStyle = C.pink; ctx.globalAlpha = f.life; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(dx + f.x * S, dy + f.y * S, f.r * S, 0, 6.3); ctx.stroke(); ctx.globalAlpha = 1; }
        }
        if (abx) { ctx.fillStyle = "rgba(255,122,87,.10)"; ctx.beginPath(); ctx.arc(dx, dy, R, 0, 6.3); ctx.fill(); text(ctx, "antibiotic on", dx, dy - R + 16, { size: 11, color: C.coral, align: "center", weight: 600 }); }
        text(ctx, "agar plate (food " + Math.round(F * 100) + "%)", dx, dy + R + 14 > h - 4 ? h - 4 : dy + R + 14, { size: 10, color: C.dim, align: "center" });
        // food bar
        ctx.fillStyle = C.faint; ctx.fillRect(dx - R * 0.6, dy + R - 14, R * 1.2, 4);
        ctx.fillStyle = C.leaf; ctx.fillRect(dx - R * 0.6, dy + R - 14, R * 1.2 * k, 4);
        drawPlot(counts);
        readT += dt; if (readT > 0.25) { readT = 0; readEl.textContent = readout(counts); }
      };
    });
  },
};
