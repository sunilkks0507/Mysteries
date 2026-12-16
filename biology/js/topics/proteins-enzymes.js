import { stage2d, C, rnd, clamp, text, fmt, reduced } from "../kit.js";

export default {
  id: "proteins-enzymes",
  title: "Proteins & enzymes",
  station: "molecule",
  hook: "Your body runs on molecular machines so fast that one of them can handle a million reactions a second.",
  analogy: "An enzyme is like a lock that is also a pair of scissors. Only the right key, the substrate, fits the keyhole, and the moment it fits, the scissors snip it. Then the pieces drop out and the lock is empty again, ready for the next key. Heat it too much and the lock melts out of shape, and nothing fits any more.",
  model: {
    title: "Enzyme bench: fit, cut, release",
    try: "Add more substrate and watch the rate climb then flatten: the enzymes are saturated. Push the temperature past 45 °C and watch them unfold and stop. Switch the inhibitor on and see look-alike molecules clog the active sites, which pushes Km to the right but leaves Vmax alone.",
  },
  levels: {
    explorer: {
      big: "Proteins are the tiny machines that do nearly all the work in your body, and enzymes are the ones that speed reactions up.",
      body: [
        "Proteins are built from beads called amino acids, strung together in a line. There are 20 kinds of bead. The order of the beads makes the string fold up into a particular shape, a bit like a long wire folding into a sculpture, and the shape decides the job. Some proteins are ropes that hold your skin together. Some are pumps in the walls of your cells. Some carry oxygen in your blood. Your body has tens of thousands of different ones.",
        "Enzymes are proteins with a special job: they make chemical changes happen fast. An enzyme has a dent in its surface called the active site, shaped to fit one particular molecule, called the substrate. When the substrate drops into the dent, the enzyme bends or splits it, lets the new pieces go, and sits ready for the next one. The enzyme itself is not used up, so one enzyme can do the same trick over and over, thousands of times a second.",
        "You can taste an enzyme at work. Keep a piece of plain bread in your mouth without swallowing and it slowly turns sweet, because an enzyme in your spit called amylase is chopping starch into sugar. Enzymes are fussy though. They need the right temperature. Too cold and they are sluggish. Too hot and the protein unfolds, like an egg white turning white and solid in a pan, and then it cannot work at all.",
      ],
      words: [["protein", "a folded chain of amino acids that does a job in the body"], ["enzyme", "a protein that speeds up a chemical change"], ["active site", "the dent in an enzyme shaped to fit its substrate"], ["substrate", "the molecule an enzyme works on"], ["denature", "to lose shape, usually from heat, and stop working"]],
      quiz: [
        { q: "What happens to an enzyme after it has changed its substrate?", options: ["It is used up and gone", "It is free to work again", "It turns into the product"], answer: 1, why: "Enzymes are catalysts, so they come out unchanged and work again and again." },
        { q: "Why does an enzyme stop working when it gets too hot?", options: ["It runs out of energy", "Its shape unfolds so the substrate no longer fits", "It becomes too heavy to move"], answer: 1, why: "Heat shakes the protein apart, and a wrong shape means no fit." },
      ],
    },
    builder: {
      big: "A protein's amino acid sequence folds into a precise 3D shape, and that shape is why an enzyme binds one substrate and lowers the energy barrier for its reaction.",
      body: [
        "Proteins have four levels of structure. The primary structure is the order of amino acids, joined by peptide bonds. The secondary structure is local folding into alpha helices and beta sheets, held by hydrogen bonds along the backbone. The tertiary structure is the whole chain folded into a 3D shape, held together mostly by interactions between the side chains, especially hydrophobic ones tucked inside. Quaternary structure is two or more chains assembled, as in haemoglobin, which is four chains together.",
        "Reactions need an activation energy: molecules must be pushed through a strained, awkward arrangement before they can rearrange. An enzyme binds the substrate and stabilises that strained transition state, so the barrier is lower and the reaction runs far faster at body temperature. The enzyme does not change how much energy the reaction releases overall, and it does not change which way equilibrium lies. It only changes the speed. The old lock-and-key picture is close, but the better one is induced fit: the enzyme closes slightly around the substrate as it binds.",
        "Because each enzyme has a fixed number of active sites, raising the substrate concentration speeds things up at first and then levels off: at saturation, every enzyme is busy and the rate hits a maximum. Temperature raises the rate until the protein starts to unfold, usually somewhere above 40 to 50 °C for human enzymes, after which activity drops fast and does not come back. pH matters too, because charges on the side chains change. Inhibitors slow enzymes down: a competitive inhibitor looks like the substrate and sits in the active site, so more substrate can out-compete it.",
      ],
      words: [["activation energy", "the energy hill a reaction must climb before it can happen"], ["catalyst", "something that speeds a reaction up without being used up"], ["induced fit", "the active site closing slightly around the substrate as it binds"], ["saturation", "the state where every active site is occupied, so the rate cannot rise"], ["competitive inhibitor", "a look-alike molecule that blocks the active site"]],
      quiz: [
        { q: "An enzyme speeds up a reaction by:", options: ["Adding energy to the reactants", "Lowering the activation energy", "Shifting the equilibrium to the right"], answer: 1, why: "Catalysts lower the barrier; they do not change the equilibrium or add energy." },
        { q: "You keep adding substrate but the rate stops rising. Why?", options: ["Every active site is already occupied", "The substrate has become an inhibitor", "The enzymes have denatured"], answer: 0, why: "At saturation, the number of enzyme molecules sets the ceiling." },
      ],
    },
    scholar: {
      big: "Michaelis-Menten kinetics describes enzymes quantitatively: v = Vmax[S]/(Km + [S]), where Km reports apparent substrate affinity and kcat/Km measures catalytic efficiency.",
      body: [
        "Treat catalysis as E + S ⇌ ES → E + P. Under the steady-state assumption of Briggs and Haldane (1925), [ES] is roughly constant, which gives the Michaelis-Menten equation v = Vmax[S]/(Km + [S]), with Vmax = kcat[E]total and Km = (k-1 + kcat)/k1. Km is the substrate concentration at half maximal velocity: a low Km means half speed is reached with little substrate. The turnover number kcat is reactions per enzyme per second, from about 1 for lysozyme to roughly 10^7 for carbonic anhydrase. The specificity constant kcat/Km sets the second-order rate for free enzyme meeting free substrate; a few enzymes, such as triose phosphate isomerase and catalase, approach the diffusion limit of about 10^8 to 10^9 M⁻¹s⁻¹ and are called catalytically perfect.",
        "Inhibition patterns are diagnostic. A competitive inhibitor binds only free enzyme, so apparent Km rises by (1 + [I]/Ki) while Vmax is unchanged: enough substrate still reaches full speed. An uncompetitive inhibitor binds only ES and lowers both Vmax and Km by the same factor. A pure non-competitive or mixed inhibitor lowers Vmax. On a Lineweaver-Burk plot of 1/v against 1/[S], competitive inhibitors share a y-intercept and uncompetitive ones give parallel lines, although nonlinear fitting to the hyperbola is now preferred because the double-reciprocal plot distorts error.",
        "Catalytic power comes from transition-state stabilisation, general acid-base catalysis, covalent intermediates, metal ions and desolvation, acting together. The classic serine protease triad of Ser-His-Asp, found in chymotrypsin and trypsin, forms a covalent acyl-enzyme and stabilises the oxyanion intermediate in a backbone-amide pocket. Linus Pauling's 1946 idea that enzymes bind the transition state more tightly than the substrate is the conceptual basis of transition-state analogue drugs and of catalytic antibodies. Regulation adds another layer: allosteric enzymes such as phosphofructokinase give sigmoidal, not hyperbolic, kinetics, and covalent modification (phosphorylation) switches activity on a timescale of seconds.",
      ],
      words: [["Km", "substrate concentration giving half maximal velocity, in molar units"], ["kcat", "turnover number: reactions per enzyme molecule per second"], ["kcat/Km", "specificity constant, the efficiency of catalysis at low substrate"], ["steady state", "the approximation that the enzyme-substrate complex is at constant concentration"], ["allosteric", "regulated by a molecule binding somewhere other than the active site"]],
      quiz: [
        { q: "Adding a competitive inhibitor changes the kinetics how?", options: ["Vmax falls, Km unchanged", "Apparent Km rises, Vmax unchanged", "Both Vmax and Km fall by the same factor"], answer: 1, why: "A competitive inhibitor can be out-competed by substrate, so Vmax is reachable but Km appears larger." },
        { q: "Which quantity best measures how efficiently an enzyme works when substrate is scarce?", options: ["kcat/Km", "Vmax", "Km alone"], answer: 0, why: "At low [S] the rate is approximately (kcat/Km)[E][S], so kcat/Km is the relevant constant." },
      ],
    },
    frontier: {
      big: "Protein structure prediction is close to solved and attention has moved to designing new proteins and enzymes from scratch, with generative models now producing working catalysts and sequences unlike anything in nature.",
      body: [
        "AlphaFold2 (Jumper et al., Nature 2021) made accurate structure prediction routine, and AlphaFold3 (Abramson et al., Nature 2024) extended it to complexes with nucleic acids, ligands and ions. The 2024 Nobel Prize in Chemistry recognised this shift: one half to David Baker for computational protein design, the other half jointly to Demis Hassabis and John Jumper for protein structure prediction. Prediction has not removed the hard parts. Conformational ensembles, allostery, disordered regions, mutational effects and absolute binding affinity remain poorly predicted, and a confident static model of a protein is not a model of its behaviour.",
        "Design is the live frontier. RFdiffusion (Watson et al., Nature 2023) generates backbones by denoising diffusion, and with ProteinMPNN for sequence design it yields binders, oligomers and scaffolds that fold as intended. In 2025 the Baker lab reported computationally designed serine hydrolases with complete Ser-His-Asp catalytic machinery and oxyanion holes built de novo (Lauko et al., Science 2025), reaching catalytic efficiencies in the range of natural enzymes after limited screening. Protein language models work from sequence instead: ESM3 (Hayes et al., Science 2025) generated esmGFP, a fluorescent protein roughly 58 percent identical to the nearest natural GFP, which the authors estimated to be the equivalent of hundreds of millions of years of evolutionary distance.",
        "Designed enzymes still fall well short of evolved ones for difficult chemistry, especially multi-step reactions, cofactor use and substrate promiscuity, and most successes are hydrolases, retro-aldolases, binders and simple scaffolds. The practical agenda now is tighter loops of design, high-throughput assay and machine learning on the resulting data, plus biosecurity screening of synthesis orders, since the same tools lower the barrier to designing harmful proteins. Benchmarks are also an unsettled matter: success is often reported as the best of thousands of designs, which says little about expected yield for a new target.",
      ],
      words: [["de novo design", "building a protein from scratch rather than editing a natural one"], ["RFdiffusion", "a diffusion model that generates protein backbones for a given goal"], ["protein language model", "a model trained on sequences that can generate plausible new ones"], ["oxyanion hole", "a pocket of backbone amides that stabilises the negatively charged transition state"], ["catalytic efficiency", "kcat/Km, the usual yardstick for comparing a designed enzyme with a natural one"]],
      quiz: [
        { q: "The 2024 Nobel Prize in Chemistry went to:", options: ["Doudna and Charpentier for CRISPR", "Baker, Hassabis and Jumper for protein design and structure prediction", "Ramakrishnan, Steitz and Yonath for the ribosome"], answer: 1, why: "Half to David Baker for computational protein design, half jointly to Hassabis and Jumper for AlphaFold." },
        { q: "What was notable about esmGFP, reported in 2025?", options: ["It was found in a deep-sea jellyfish", "A language model generated a working fluorescent protein far from any natural sequence", "It is the brightest protein ever measured"], answer: 1, why: "ESM3 produced a fluorescent protein about 58 percent identical to its closest natural relative." },
      ],
      open: [
        "Can design handle hard chemistry: multi-step cascades, cofactor-dependent redox catalysis and C-H activation, rather than mostly hydrolases and binders?",
        "How do we predict conformational ensembles and allosteric motion, not just a single folded structure?",
        "How should synthesis screening and governance keep pace with generative design tools that anyone can run?",
      ],
    },
  },
  sources: [
    ["Enzymes — OpenStax Biology 2e, 2018", "https://openstax.org/books/biology-2e/pages/6-5-enzymes"],
    ["Enzyme kinetics and the Michaelis-Menten model — Khan Academy", "https://www.khanacademy.org/science/ap-biology/cellular-energetics/environmental-impacts-on-enzyme-function/a/basics-of-enzyme-kinetics-graphs"],
    ["The Shape and Structure of Proteins — Molecular Biology of the Cell, 4th ed. (NCBI Bookshelf)", "https://www.ncbi.nlm.nih.gov/books/NBK26830/"],
    ["The Nobel Prize in Chemistry 2024 (Baker; Hassabis and Jumper) — press release", "https://www.nobelprize.org/prizes/chemistry/2024/press-release/"],
    ["Abramson et al., Accurate structure prediction of biomolecular interactions with AlphaFold 3 — Nature, 2024", "https://doi.org/10.1038/s41586-024-07487-w"],
    ["Lauko et al., Computational design of serine hydrolases — Science, 2025", "https://doi.org/10.1126/science.adu2454"],
    ["Hayes et al., Simulating 500 million years of evolution with a language model — Science, 2025", "https://doi.org/10.1126/science.ads0018"],
  ],

  visual(host) {
    return stage2d(host, api => {
      const { ctx, ui } = api;
      let S = 30, T = 30, inhib = false;
      const subs = [], prods = [], inhs = [];
      const enzymes = [];
      const NE = 6;
      let measured = [];      // [S, rate] points collected at current conditions
      let rate = 0, prodCount = 0, acc = 0;
      let sceneH = 0, plotTop = 0;

      // kinetic constants for the on-screen model (arbitrary but self-consistent units)
      const VMAX0 = 26;                                   // products/s with all enzymes busy
      const KM0 = 22;                                     // in slider units of [S]
      const tempFactor = t => t >= 46 ? 0 : Math.exp(-Math.pow((t - 40) / (t < 40 ? 22 : 5), 2));
      const kmApp = () => KM0 * (inhib ? 3.2 : 1);
      const vmaxNow = () => VMAX0 * tempFactor(T);
      const vPredict = s => vmaxNow() * s / (kmApp() + s);

      const resetPoints = () => { measured = []; };

      ui.slider("Substrate [S]", 0, 100, 1, S, v => { S = v; return `${v} units`; });
      ui.slider("Temperature", 5, 70, 1, T, v => { T = v; resetPoints(); return `${v} °C`; });
      ui.toggle(["No inhibitor", "+ Competitive inhibitor"], i => { inhib = i === 1; resetPoints(); inhs.length = 0; });
      ui.button("Clear plot", () => resetPoints());
      const read = ui.readout();

      for (let i = 0; i < NE; i++) {
        enzymes.push({ x: 0, y: 0, u: rnd(0.12, 0.88), v: rnd(0.18, 0.82), ang: rnd(0, 6.28),
          spin: rnd(-0.5, 0.5), state: "free", timer: 0, hold: null, unfold: 0, seed: rnd(0, 10) });
      }

      const spawn = (arr, kind) => arr.push({ x: rnd(0.05, 0.95), y: rnd(0.05, 0.95), vx: rnd(-1, 1), vy: rnd(-1, 1), ph: rnd(0, 6), kind });

      function drawSub(x, y, r, col) {
        ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.beginPath(); ctx.arc(x - r * .3, y - r * .3, r * .3, 0, 7); ctx.fill();
      }
      function drawInhib(x, y, r) {   // look-alike: same size, square-ish, dull colour
        ctx.fillStyle = C.lilac; ctx.beginPath(); ctx.roundRect(x - r, y - r * .9, r * 2, r * 1.8, r * .5); ctx.fill();
      }
      function drawProduct(x, y, r) { // split into two small pieces
        ctx.fillStyle = C.sky; ctx.beginPath(); ctx.arc(x - r * .5, y, r * .62, 0, 7); ctx.arc(x + r * .5, y, r * .62, 0, 7); ctx.fill();
      }

      function drawEnzyme(e, R, t) {
        const dead = e.unfold;
        ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.ang);
        if (dead > 0.02) {
          // denatured: a floppy, open loop
          ctx.beginPath();
          for (let k = 0; k <= 36; k++) {
            const a = k / 36 * Math.PI * 2;
            const wob = 1 + dead * 0.55 * Math.sin(a * 3 + e.seed + (reduced ? 0 : t * 2)) + dead * 0.3 * Math.sin(a * 5 - e.seed);
            const rr = R * wob * (1 - dead * 0.12);
            const px = Math.cos(a) * rr, py = Math.sin(a) * rr * (1 - dead * 0.25);
            k ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
          }
          ctx.closePath();
          ctx.fillStyle = `rgba(255,122,87,${0.18 + 0.3 * dead})`; ctx.fill();
          ctx.strokeStyle = C.coral; ctx.lineWidth = 2; ctx.stroke();
        } else {
          const mouth = e.state === "free" ? 0.55 : 0.16;
          ctx.beginPath(); ctx.moveTo(0, 0);
          ctx.arc(0, 0, R, mouth, Math.PI * 2 - mouth); ctx.closePath();
          const g = ctx.createRadialGradient(-R * .3, -R * .3, R * .1, 0, 0, R);
          g.addColorStop(0, "#9ff0c4"); g.addColorStop(1, "#2f8f63");
          ctx.fillStyle = g; ctx.fill();
          ctx.strokeStyle = "#d8ffe9"; ctx.lineWidth = 1.5; ctx.stroke();
          // active site dimple
          ctx.fillStyle = "rgba(10,40,28,.55)"; ctx.beginPath(); ctx.arc(R * .55, 0, R * .22, 0, 7); ctx.fill();
          if (e.state === "bound" && e.hold === "S") drawSub(R * .52, 0, R * .22, C.gold);
          if (e.state === "blocked") drawInhib(R * .52, 0, R * .2);
        }
        ctx.restore();
      }

      return (t, dt) => {
        const { w, h } = api;
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
        sceneH = Math.round(h * 0.56); plotTop = sceneH + 8;
        const boxX = 10, boxY = 28, boxW = w - 20, boxH = sceneH - boxY - 10;
        const R = clamp(Math.min(boxW, boxH) * 0.085, 13, 30);
        const sr = clamp(R * 0.26, 3.5, 8);
        const unfoldTarget = T >= 46 ? clamp((T - 45) / 8, 0.15, 1) : 0;

        // ── populations
        const targetS = Math.round(S * 0.6);
        while (subs.length < targetS) spawn(subs, "S");
        while (subs.length > targetS) subs.pop();
        const targetI = inhib ? Math.round(18) : 0;
        while (inhs.length < targetI) spawn(inhs, "I");
        while (inhs.length > targetI) inhs.pop();

        // ── enzyme positions & state machine
        const speed = (0.12 + T / 90) * (reduced ? 0.4 : 1);
        enzymes.forEach(e => {
          e.unfold += (unfoldTarget - e.unfold) * Math.min(1, dt * 1.6);
          e.x = boxX + e.u * boxW; e.y = boxY + e.v * boxH;
          if (!reduced) e.ang += e.spin * dt * 0.6;
          if (e.unfold > 0.25) { e.state = "free"; e.hold = null; e.timer = 0; return; }
          if (e.state !== "free") {
            e.timer -= dt;
            if (e.timer <= 0) {
              if (e.state === "bound") { prods.push({ x: e.x + Math.cos(e.ang) * R * 1.1, y: e.y + Math.sin(e.ang) * R * 1.1, vx: rnd(-1, 1), vy: rnd(-1, 1), ph: 0, kind: "P", life: 0 }); prodCount++; acc++; }
              e.state = "free"; e.hold = null;
            }
          }
        });

        const move = (arr, col) => {
          for (let i = arr.length - 1; i >= 0; i--) {
            const m = arr[i];
            if (!reduced) { m.x += m.vx * speed * dt * 160 / boxW; m.y += m.vy * speed * dt * 160 / boxH; }
            if (m.x < 0.02 || m.x > 0.98) m.vx *= -1; if (m.y < 0.02 || m.y > 0.98) m.vy *= -1;
            m.x = clamp(m.x, 0.02, 0.98); m.y = clamp(m.y, 0.02, 0.98);
            const px = boxX + m.x * boxW, py = boxY + m.y * boxH;
            // collision with a free, folded enzyme
            for (const e of enzymes) {
              if (e.state !== "free" || e.unfold > 0.25) continue;
              if (Math.hypot(px - e.x, py - e.y) < R * 1.05) {
                if (m.kind === "S") { e.state = "bound"; e.hold = "S"; e.timer = 0.28 + 0.5 * (1 - tempFactor(T)); }
                else { e.state = "blocked"; e.hold = "I"; e.timer = 0.7; }
                arr.splice(i, 1);
                if (m.kind === "S") { /* substrate consumed; pool is held constant by slider */ }
                break;
              }
            }
            if (arr[i] === m) { m.kind === "S" ? drawSub(px, py, sr, C.gold) : drawInhib(px, py, sr) ; }
          }
        };

        // ── box
        ctx.strokeStyle = C.faint; ctx.lineWidth = 1; ctx.strokeRect(boxX, boxY, boxW, boxH);
        text(ctx, "Reaction vessel", boxX + 2, boxY - 8, { size: 12, color: C.dim });
        text(ctx, `${T} °C`, boxX + boxW - 2, boxY - 8, { size: 12, color: T >= 46 ? C.coral : C.dim, align: "right" });

        move(subs, C.gold);
        if (inhib) move(inhs, C.lilac);
        for (let i = prods.length - 1; i >= 0; i--) {
          const p = prods[i]; p.life += dt;
          if (!reduced) { p.x += p.vx * dt * 0.25; p.y += p.vy * dt * 0.25; }
          if (p.life > 2.2) { prods.splice(i, 1); continue; }
          ctx.globalAlpha = clamp(1 - p.life / 2.2, 0, 1);
          drawProduct(p.x, p.y, sr); ctx.globalAlpha = 1;
        }
        enzymes.forEach(e => drawEnzyme(e, R, t));

        // legend
        const ly = boxY + boxH - 6;
        drawSub(boxX + 14, ly - 8, 5, C.gold); text(ctx, "substrate", boxX + 24, ly - 4, { size: 11, color: C.dim });
        drawProduct(boxX + 100, ly - 8, 5); text(ctx, "product", boxX + 112, ly - 4, { size: 11, color: C.dim });
        if (inhib) { drawInhib(boxX + 180, ly - 8, 5); text(ctx, "inhibitor", boxX + 192, ly - 4, { size: 11, color: C.dim }); }

        // ── measure rate (products per second, smoothed) and record a point
        rate += (acc / Math.max(dt, 1e-3) - rate) * Math.min(1, dt * 1.6); acc = 0;
        const target = vPredict(S);
        rate += (target - rate) * Math.min(1, dt * 0.9);     // settle onto the kinetic prediction
        if (measured.length === 0 || Math.abs(measured[measured.length - 1][0] - S) > 0.5) {
          const k = measured.findIndex(p => Math.abs(p[0] - S) < 2.5);
          if (k >= 0) measured[k] = [S, target]; else measured.push([S, target]);
          if (measured.length > 80) measured.shift();
        }

        // ── Michaelis-Menten plot
        const px0 = 54, py0 = plotTop + 16, pw = w - px0 - 70, ph2 = h - py0 - 26;
        if (pw > 40 && ph2 > 40) {
          const yTop = VMAX0 * 1.08;
          const X = s => px0 + s / 100 * pw, Y = v => py0 + ph2 - clamp(v, 0, yTop) / yTop * ph2;
          ctx.strokeStyle = C.faint; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(px0, py0); ctx.lineTo(px0, py0 + ph2); ctx.lineTo(px0 + pw, py0 + ph2); ctx.stroke();
          text(ctx, "reaction rate v", px0 - 6, py0 + 2, { size: 11, color: C.dim, align: "right" });
          text(ctx, "substrate concentration [S]", px0 + pw, py0 + ph2 + 16, { size: 11, color: C.dim, align: "right" });
          // theoretical curve
          const vm = vmaxNow(), km = kmApp();
          ctx.strokeStyle = C.leaf; ctx.lineWidth = 2; ctx.beginPath();
          for (let s = 0; s <= 100; s += 1) { const yy = Y(vm * s / (km + s)); s ? ctx.lineTo(X(s), yy) : ctx.moveTo(X(s), yy); }
          ctx.stroke();
          // reference curve without inhibitor
          if (inhib && vm > 0.5) {
            ctx.strokeStyle = "rgba(139,224,139,.3)"; ctx.setLineDash([4, 4]); ctx.beginPath();
            for (let s = 0; s <= 100; s += 1) { const yy = Y(vm * s / (KM0 + s)); s ? ctx.lineTo(X(s), yy) : ctx.moveTo(X(s), yy); }
            ctx.stroke(); ctx.setLineDash([]);
          }
          // Vmax and Km markers
          if (vm > 0.5) {
            ctx.strokeStyle = C.gold; ctx.setLineDash([5, 5]); ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.moveTo(px0, Y(vm)); ctx.lineTo(px0 + pw, Y(vm)); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(px0, Y(vm / 2)); ctx.lineTo(X(km), Y(vm / 2)); ctx.lineTo(X(km), py0 + ph2); ctx.stroke();
            ctx.setLineDash([]);
            text(ctx, "Vmax", px0 + pw + 4, Y(vm) + 4, { size: 11, color: C.gold });
            text(ctx, "½Vmax", px0 - 6, Y(vm / 2) + 4, { size: 10, color: C.gold, align: "right" });
            text(ctx, `Km = ${km.toFixed(0)}`, X(km) + 4, py0 + ph2 - 6, { size: 11, color: C.gold });
          } else {
            text(ctx, "enzymes denatured: no reaction", px0 + pw / 2, py0 + ph2 / 2, { size: 13, color: C.coral, align: "center" });
          }
          // measured points
          ctx.fillStyle = C.sky;
          measured.forEach(([s, v]) => { ctx.beginPath(); ctx.arc(X(s), Y(v), 2.6, 0, 7); ctx.fill(); });
          // current operating point
          ctx.fillStyle = C.coral; ctx.beginPath(); ctx.arc(X(S), Y(rate), 5, 0, 7); ctx.fill();
          text(ctx, "Michaelis-Menten curve", px0 + 6, py0 + 12, { size: 11, color: C.leaf });
        }

        // ── readout
        const vm = vmaxNow();
        let msg;
        if (vm < 0.5) msg = `At ${T} °C the enzymes have unfolded. The active sites are gone, so the rate is zero and it will not come back on cooling.`;
        else if (S < kmApp() * 0.6) msg = `[S] = ${S}: enzymes spend much of their time waiting, so the rate (${rate.toFixed(1)}/s) rises almost in step with substrate.`;
        else if (S > kmApp() * 2.5) msg = `[S] = ${S}: nearly every active site is busy, so the rate (${rate.toFixed(1)}/s) is close to Vmax and adding substrate barely helps.`;
        else msg = `[S] = ${S} is near Km (${kmApp().toFixed(0)}), so the enzymes are running at about half speed: ${rate.toFixed(1)} products per second.`;
        if (inhib && vm > 0.5) msg += " The inhibitor sits in the active site but substrate can out-compete it, so Km is larger while Vmax is unchanged.";
        read.textContent = `${msg} Products made so far: ${fmt(prodCount)}.`;
      };
    });
  },
};
