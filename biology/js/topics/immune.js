import { stage2d, C, rnd, clamp, text, arrow, fmt, reduced } from "../kit.js";

// Agent-based infection model with an ODE-style adaptive arm.
// Germs divide logistically (about 1.3 per day, capped at K). Neutrophils and macrophages chase and eat them.
// B cells need time to respond: after a delay, plasma cells P grow, and antibodies Ab = a*P - decay*Ab are released.
// Antibody "tags" germs: tagged germs are eaten much more reliably and grow more slowly.
// Memory M (0..1) from vaccination or a past infection gives a shorter delay, a larger starting P, faster growth and a higher ceiling.
const K = 300, DAY = 2.4; // germ cap; real seconds per simulated day
const WINDOW = 16;
const AB_MAX = 1000, G_MAX = 320;

export default {
  id: "immune",
  title: "Immune system",
  station: "organism",
  hook: "Right now, tiny hunters in your body are eating germs you will never know you met, and they remember every enemy they have beaten.",
  analogy: "Your immune system is like a city's emergency services. Police patrols (neutrophils and macrophages) respond in minutes but cannot be everywhere. Detectives (B cells) take days to work out who the culprit is, then print wanted posters (antibodies) for everyone to use. After that, the case file stays on record, so next time the posters come out in a day.",
  model: {
    title: "Infection in a patch of tissue",
    try: "Press Infect and watch germs multiply while blue and purple eaters chase them. The first time, antibodies (Y shapes) arrive late. Then press Reset body, press Vaccinate first, and Infect again: the response is faster and bigger. The faint dashed lines show the previous run.",
  },
  levels: {
    explorer: {
      big: "Your body has fast hunters that eat germs straight away, and slower specialists that learn each germ and remember it for next time.",
      body: [
        "Germs, such as bacteria and viruses, are always trying to get into your body. Your skin keeps most out. When some get in through a cut, your first helpers arrive within minutes. They are white blood cells called neutrophils and macrophages, and they chase germs and gobble them up. You can see them doing it in the model.",
        "But germs multiply very fast, and the hunters can get overwhelmed. So your body also has B cells. They take a few days to figure out exactly what the germ looks like. Then they make antibodies, tiny Y-shaped proteins that stick to the germ like a label that says: eat me. Germs with antibodies on them get eaten far more easily.",
        "Here is the clever part. Some B cells become memory cells and stay for years. If the same germ comes back, they respond in a day or two with a much bigger crowd of antibodies. A vaccine works by showing your body a harmless piece or copy of a germ, so you build the memory without being ill. Try it: Vaccinate first, then Infect.",
      ],
      words: [["germ", "a tiny living thing, like a bacterium, or a virus, that can make you ill"], ["white blood cell", "a cell of the immune system that protects the body"], ["antibody", "a Y-shaped protein that sticks to a germ and marks it for removal"], ["memory cell", "an immune cell that remembers a germ for a long time"], ["vaccine", "a safe way to teach your body about a germ before it meets the real one"]],
      quiz: [
        { q: "What do antibodies do in the model?", options: ["Stick to germs so they are eaten more easily", "Make germs multiply", "Carry food to cells"], answer: 0, why: "Antibodies tag germs, so the eater cells catch and eat them much more reliably." },
        { q: "Why is the second infection easier to beat after vaccination?", options: ["The germs are smaller", "Memory cells make antibodies sooner and in larger amounts", "Eater cells get bigger"], answer: 1, why: "Memory B cells already know the germ, so the antibody response is faster and stronger." },
      ],
    },
    builder: {
      big: "Innate immunity responds within minutes to general danger signals; adaptive immunity takes days but recognises specific antigens and builds memory.",
      body: [
        "Innate defences include barriers, inflammation, and phagocytes. Neutrophils are the most abundant white blood cells and arrive first, usually dying after a few hours of feeding. Macrophages live longer, eat germs, clean up debris, and send chemical signals called cytokines that call in more cells. They spot common microbial patterns, such as bacterial cell wall parts, with receptors like Toll-like receptors.",
        "Adaptive immunity uses lymphocytes. Each B cell carries a unique receptor. When a B cell meets its matching antigen, a molecule on the germ, and gets help from a T cell, it multiplies and becomes plasma cells that secrete thousands of antibodies per second. Antibodies neutralise germs, tag them for phagocytes (opsonisation), and activate complement, a set of proteins that can punch holes in microbes.",
        "The first, primary response takes about 5 to 7 days to rise. Afterwards, memory B and T cells remain. On the second exposure, the secondary response starts within 1 to 3 days and reaches antibody levels often 10 to 100 times higher, which is what the model shows. Vaccines exploit this by giving antigen without the disease, sometimes with an adjuvant to boost the response.",
      ],
      words: [["antigen", "a molecule that the immune system can recognise, usually on a germ"], ["phagocyte", "a cell that engulfs and digests germs and debris"], ["plasma cell", "an activated B cell that secretes large amounts of antibody"], ["primary and secondary response", "the slow first reaction to a germ and the fast, large reaction on re-exposure"], ["opsonisation", "coating a germ with antibodies so that phagocytes can grab it"]],
      quiz: [
        { q: "Which part of the immune system acts first against a new germ?", options: ["Innate immunity", "Memory B cells", "Vaccines"], answer: 0, why: "Phagocytes and inflammation respond in minutes; adaptive immunity needs days the first time." },
        { q: "Compared with the primary response, the secondary response is:", options: ["Slower and smaller", "Faster and larger", "The same"], answer: 1, why: "Memory cells are already primed, so antibody appears within days and reaches higher levels." },
      ],
    },
    scholar: {
      big: "Adaptive immunity works by clonal selection: random receptors are generated, and cells that bind antigen are expanded and refined, leaving memory.",
      body: [
        "Burnet's clonal selection theory (1957-1959) proposed that each lymphocyte carries one receptor specificity, generated before any antigen is met. Susumu Tonegawa showed that this diversity arises by somatic V(D)J recombination of gene segments (Nobel 1987), supplemented by junctional diversity. In germinal centres, B cells undergo somatic hypermutation of their antibody genes by activation-induced cytidine deaminase (AID) and compete for antigen and T follicular helper cell help, so average affinity rises: affinity maturation. Class switching changes IgM to IgG, IgA or IgE.",
        "T cells recognise peptides presented on MHC molecules: CD8 T cells on MHC class I (killing infected cells), CD4 T helper cells on MHC class II (directing B cells and macrophages). Pattern-recognition receptors of innate cells, such as TLRs (Nobel 2011: Beutler, Hoffmann, Steinman), tell dendritic cells whether to activate the adaptive system. The model compresses this into a delay, a growth rate and a ceiling, in the logistic form dP/dt = rP(1 - P/Pmax), with antibody dAb/dt = aP - kAb. Memory raises P at the start and shortens the delay.",
        "Regulation matters as much as attack. Regulatory T cells expressing the transcription factor FOXP3 restrain autoimmunity, and immune checkpoint molecules such as CTLA-4 and PD-1 set activation thresholds (Allison and Honjo, Nobel 2018). mRNA vaccines (Karikó and Weissman, Nobel 2023) work because nucleoside modification reduces innate sensing of the mRNA, letting cells make antigen without disabling inflammation.",
      ],
      words: [["clonal selection", "antigen picks out the lymphocytes whose receptors fit it and makes them multiply"], ["V(D)J recombination", "random joining of gene segments that creates diverse receptors"], ["affinity maturation", "mutation and selection in germinal centres that improves antibody binding"], ["MHC", "molecules that display peptide fragments to T cells"], ["regulatory T cell", "a T cell that limits immune responses, marked by FOXP3"]],
      quiz: [
        { q: "What generates the huge diversity of antibody specificities before any infection?", options: ["Somatic V(D)J recombination", "Vaccination", "Complement"], answer: 0, why: "Random joining of gene segments creates a vast repertoire of receptors in each person." },
        { q: "What does affinity maturation do?", options: ["Raises the average binding strength of antibodies", "Makes T cells kill faster", "Deletes memory cells"], answer: 0, why: "Hypermutation plus selection in germinal centres favours B cells with better-fitting antibodies." },
      ],
    },
    frontier: {
      big: "Immunology is turning its basic rules, tolerance, memory in innate cells, and B cell reset, into therapies for autoimmunity, cancer and infection.",
      body: [
        "In 2025 the Nobel Prize in Physiology or Medicine went to Mary Brunkow, Fred Ramsdell and Shimon Sakaguchi for discoveries on peripheral immune tolerance. Sakaguchi identified regulatory T cells in the 1990s, and Brunkow and Ramsdell found that mutations in the Foxp3 gene cause the fatal autoimmune disease of scurfy mice and the human disorder IPEX. Trials now try to expand or engineer Tregs for transplant and autoimmune disease, and to unblock them in cancer.",
        "mRNA vaccine technology (Karikó and Weissman, Nobel 2023) is being redirected to personalised cancer vaccines and to new infectious targets. Another trend is trained immunity: after certain stimuli, such as BCG vaccination, innate cells carry lasting epigenetic and metabolic changes and respond more strongly to unrelated challenges, a concept developed by Mihai Netea and colleagues. How much of it matters clinically is still being tested.",
        "CAR-T cells designed to remove CD19-positive B cells, first used in blood cancers, have produced drug-free remission in small series of patients with refractory lupus (Mackensen and colleagues, Nature Medicine, 2022; Müller and colleagues, New England Journal of Medicine, 2024), with further studies from 2024 to 2025 extending this to other autoimmune diseases. The idea is that depleting the B cell lineage lets the immune system rebuild itself without the autoreactive clones.",
      ],
      words: [["peripheral tolerance", "ways that mature immune cells outside the thymus are kept from attacking the body"], ["Foxp3", "the master transcription factor of regulatory T cells"], ["trained immunity", "lasting heightened responsiveness of innate cells after earlier stimulation"], ["CAR-T cell", "a T cell engineered with an artificial receptor to attack a chosen cell type"]],
      quiz: [
        { q: "What was the 2025 Nobel Prize in Physiology or Medicine awarded for?", options: ["Discovering CRISPR", "Peripheral immune tolerance and regulatory T cells", "Developing mRNA vaccines"], answer: 1, why: "Brunkow, Ramsdell and Sakaguchi were honoured for work on regulatory T cells and Foxp3." },
        { q: "Why is CD19 CAR-T therapy being tried for lupus?", options: ["It removes the B cells that make autoantibodies", "It replaces the thymus", "It boosts neutrophils"], answer: 0, why: "Depleting B cells can allow the immune system to reset without autoreactive clones." },
      ],
      open: [
        "How durable and safe is a B cell reset by CAR-T in autoimmune disease, and which patients need it?",
        "How can regulatory T cells be expanded or engineered to treat disease without causing broad immunosuppression?",
        "How much does trained immunity change real-world protection against infection, and how long does it last?",
      ],
    },
  },
  sources: [
    ["OpenStax Biology 2e: Innate immune response", "https://openstax.org/books/biology-2e/pages/42-1-innate-immune-response"],
    ["OpenStax Biology 2e: Adaptive immune response", "https://openstax.org/books/biology-2e/pages/42-2-adaptive-immune-response"],
    ["The Nobel Prize in Physiology or Medicine 2025: press release", "https://www.nobelprize.org/prizes/medicine/2025/press-release/"],
    ["The Nobel Prize in Physiology or Medicine 2023: press release (mRNA vaccines)", "https://www.nobelprize.org/prizes/medicine/2023/press-release/"],
    ["Mackensen et al., Anti-CD19 CAR T cell therapy for refractory systemic lupus erythematosus, Nature Medicine, 2022", "https://doi.org/10.1038/s41591-022-02017-5"],
  ],
  visual(host) {
    return stage2d(host, api => {
      const { ctx, ui } = api;
      let day = 0, infected = false, tInf = -1, M = 0, memNote = "", speed = 1;
      let germs = [], phags = [], ys = [], P = 0, Ab = 0, hist = [], ghost = null, histAcc = 0, flash = 0, vacFlash = 0, peakAb = 0, cleared = false, clearedAt = -1;
      let recruitAcc = 0, divAcc = 0;
      const vessel = () => api.h * 0.58 * 0.92;
      const tissue = () => ({ x: 8, y: 8, w: api.w - 16, h: api.h * 0.58 - 12 });
      const lymph = () => { const t = tissue(); return { x: t.x + 38, y: t.y + 42, r: 30 }; };

      const newGerm = (x, y) => ({ x, y, vx: rnd(-8, 8), vy: rnd(-8, 8), tag: 0, dead: 0, a: rnd(0, 6.28) });
      const newPhag = (type, x, y) => ({ type, x, y, vx: 0, vy: 0, tgt: null, eat: 0, eaten: 0, life: type === "n" ? rnd(3, 4.5) : 99, a: 0, hold: 0 });
      function reset(full) {
        if (hist.length > 20 && peakAb > 5) ghost = hist.map(p => ({ ...p }));
        germs = []; ys = []; infected = false; tInf = -1; day = 0; P = 0; Ab = 0; hist = []; cleared = false; clearedAt = -1; peakAb = 0; flash = 0;
        if (full) { M = 0; memNote = ""; }
        const t = tissue(); phags = [];
        for (let i = 0; i < 4; i++) phags.push(newPhag("m", rnd(t.x + 120, t.x + t.w - 40), rnd(t.y + 30, t.y + t.h - 40)));
      }
      function infect() {
        const t = tissue();
        if (!infected || cleared) {
          if (hist.length > 20 && (cleared || germs.length === 0) && peakAb > 5) ghost = hist.map(p => ({ ...p }));
          if (cleared) { hist = []; day = 0; P = 0; Ab = 0; peakAb = 0; cleared = false; clearedAt = -1; ys = []; phags = phags.filter(p => p.type === "m"); }
          tInf = day;
        }
        infected = true; const cx = rnd(t.x + t.w * 0.45, t.x + t.w * 0.8), cy = rnd(t.y + t.h * 0.3, t.y + t.h * 0.7);
        for (let i = 0; i < 8; i++) germs.push(newGerm(cx + rnd(-24, 24), cy + rnd(-24, 24)));
        flash = 1;
      }
      reset(true);

      ui.button("Infect", () => infect());
      ui.button("Vaccinate first", () => { M = Math.max(M, 0.9); memNote = "vaccinated"; vacFlash = 1; });
      ui.button("Reset body", () => reset(true));
      ui.slider("Speed", 1, 4, 1, speed, v => { speed = v; return v + "x"; });
      const r = ui.readout();

      const rate = perDay => perDay * speed / DAY; // per real second
      api.onDown = m => { const t = tissue(); if (m.y < t.y + t.h && m.x > t.x + 70) { infected = infected || false; if (germs.length < G_MAX - 10) { if (!infected || cleared) infect(); else for (let i = 0; i < 4; i++) germs.push(newGerm(m.x + rnd(-10, 10), m.y + rnd(-10, 10))); } } };

      function step(dt) {
        const t = tissue(); const d = dt * speed / DAY; // days elapsed
        if (infected) day += d;
        const G = germs.filter(g => !g.dead).length;
        const nCount = phags.filter(p => p.type === "n").length, mCount = phags.filter(p => p.type === "m").length;
        // adaptive arm
        const delay = 4.5 - 3.5 * M, p0 = 1 + 40 * M, gr = 1.5 + 1.0 * M, pmax = 100 + 150 * M;
        if (infected && !cleared) {
          if (day - tInf >= delay && P < 1) P = p0;
          if (P >= 1) P += gr * P * (1 - P / pmax) * d;
        } else if (P > 0) P = Math.max(0, P - 0.3 * P * d);
        if (P >= 1 && G < 2 && infected && !cleared) { P -= 0.35 * P * d; }
        Ab += (1.2 * P - 0.3 * Ab) * d; if (Ab < 0.05) Ab = 0; peakAb = Math.max(peakAb, Ab);
        const frac = Ab / (Ab + 100);
        // recruitment
        if (infected && !cleared) {
          const wantN = Math.min(18, Math.round(G / 7)), wantM = G > 40 ? 8 : 4;
          if (nCount < wantN && Math.random() < dt * speed * 3.5) phags.push(newPhag("n", rnd(t.x + 100, t.x + t.w - 20), t.y + t.h - 8));
          if (mCount < wantM && Math.random() < dt * speed * 0.9) phags.push(newPhag("m", rnd(t.x + 100, t.x + t.w - 20), t.y + t.h - 8));
        }
        // germs
        const born = [];
        for (const g of germs) {
          if (g.dead) { g.dead += dt * 4; continue; }
          g.tag += (frac - g.tag) * Math.min(1, dt * 2);
          g.a += dt * 0.5; g.vx += rnd(-30, 30) * dt; g.vy += rnd(-30, 30) * dt; g.vx *= 0.96; g.vy *= 0.96;
          g.x += g.vx * dt; g.y += g.vy * dt;
          if (g.x < t.x + 70) { g.x = t.x + 70; g.vx = Math.abs(g.vx); }
          if (g.x > t.x + t.w - 6) { g.x = t.x + t.w - 6; g.vx = -Math.abs(g.vx); }
          if (g.y < t.y + 6) { g.y = t.y + 6; g.vy = Math.abs(g.vy); }
          if (g.y > t.y + t.h - 6) { g.y = t.y + t.h - 6; g.vy = -Math.abs(g.vy); }
          const pDiv = rate(1.3) * (1 - G / K) * (1 - 0.9 * g.tag) * dt;
          if (germs.length + born.length < G_MAX && Math.random() < pDiv) born.push(newGerm(g.x + rnd(-6, 6), g.y + rnd(-6, 6)));
        }
        germs.push(...born);
        germs = germs.filter(g => g.dead < 1);
        // phagocytes
        for (const p of phags) {
          const sp = (p.type === "n" ? 95 : 62) * (reduced ? 0.7 : 1) * Math.min(1.8, 0.8 + speed * 0.3);
          if (p.type === "n") { p.life -= d; }
          if (p.tgt && (p.tgt.dead || !germs.includes(p.tgt))) p.tgt = null;
          if (p.hold > 0) { p.hold -= dt; }
          if (p.eat > 0) {
            p.eat -= dt;
            if (p.eat <= 0 && p.tgt && !p.tgt.dead) {
              const ok = 0.5 + 0.5 * p.tgt.tag;
              if (Math.random() < ok) { p.tgt.dead = 0.01; p.eaten++; p.tgt = null; p.hold = 0.06 / speed; }
              else { p.tgt.vx += rnd(-120, 120); p.tgt.vy += rnd(-120, 120); p.tgt = null; p.hold = 0.2 / speed; }
            }
            continue;
          }
          if (!p.tgt) {
            let best = null, bs = 1e9;
            for (const g of germs) { if (g.dead) continue; const dd = Math.hypot(g.x - p.x, g.y - p.y) / (1 + 2.5 * g.tag); if (dd < bs) { bs = dd; best = g; } }
            p.tgt = best;
          }
          if (p.tgt && p.hold <= 0) {
            const dx = p.tgt.x - p.x, dy = p.tgt.y - p.y, dist = Math.hypot(dx, dy) || 1;
            p.a = Math.atan2(dy, dx);
            const pr = p.type === "n" ? 9 : 13;
            if (dist < pr + 3) { p.eat = 0.12 / speed; }
            else { p.x += dx / dist * sp * dt; p.y += dy / dist * sp * dt; }
          } else if (!p.tgt) { p.a += rnd(-2, 2) * dt; p.x += Math.cos(p.a) * 14 * dt; p.y += Math.sin(p.a) * 14 * dt; }
          p.x = clamp(p.x, t.x + 70, t.x + t.w - 8); p.y = clamp(p.y, t.y + 8, t.y + t.h - 8);
        }
        phags = phags.filter(p => !(p.type === "n" && (p.life <= 0 || p.eaten >= 6)));
        // antibodies as Y agents: match count to level
        const want = Math.min(130, Math.round(Ab * 0.2)), L = lymph();
        while (ys.length < want) ys.push({ x: L.x + rnd(-8, 8), y: L.y + rnd(-8, 8), vx: rnd(10, 40), vy: rnd(-10, 25), a: rnd(0, 6.28), w: rnd(-1, 1), born: 0 });
        while (ys.length > want) ys.splice(Math.floor(Math.random() * ys.length), 1);
        for (const y of ys) {
          y.born += dt; y.a += y.w * dt; y.vx += rnd(-25, 25) * dt; y.vy += rnd(-25, 25) * dt; y.vx = clamp(y.vx, -30, 40); y.vy = clamp(y.vy, -30, 30);
          y.x += y.vx * dt; y.y += y.vy * dt;
          if (y.x < t.x + 60) { y.x = t.x + 60; y.vx = Math.abs(y.vx); } if (y.x > t.x + t.w - 6) { y.x = t.x + t.w - 6; y.vx = -Math.abs(y.vx); }
          if (y.y < t.y + 6) { y.y = t.y + 6; y.vy = Math.abs(y.vy); } if (y.y > t.y + t.h - 6) { y.y = t.y + t.h - 6; y.vy = -Math.abs(y.vy); }
        }
        // finish
        if (infected && !cleared && G === 0 && day > tInf + 0.5) {
          cleared = true; clearedAt = day;
          if (P >= 1) M = Math.max(M, 1);
          memNote = memNote || "infected";
        }
        // history
        if (infected) { histAcc += d; if (histAcc >= 0.08) { histAcc -= 0.08; hist.push({ d: day, g: G, a: Ab }); if (hist.length > 2500) hist.shift(); } }
        flash = Math.max(0, flash - dt * 1.2); vacFlash = Math.max(0, vacFlash - dt * 0.8);
      }

      function Y(x, y, a, s, col) {
        ctx.strokeStyle = col; ctx.lineWidth = 1.6; ctx.lineCap = "round"; ctx.beginPath();
        const c = Math.cos(a), si = Math.sin(a), f = (px, py) => [x + (px * c - py * si) * s, y + (px * si + py * c) * s];
        let p = f(0, 5); ctx.moveTo(...p); p = f(0, 0); ctx.lineTo(...p); p = f(-3.5, -4.5); ctx.lineTo(...p); ctx.moveTo(...f(0, 0)); ctx.lineTo(...f(3.5, -4.5)); ctx.stroke();
      }

      return (_, dt) => {
        const { w: W, h: H } = api; if (W < 50) return;
        step(dt);
        const t = tissue(), L = lymph();
        ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
        // tissue patch
        const gr = ctx.createLinearGradient(0, t.y, 0, t.y + t.h); gr.addColorStop(0, "#3a2a33"); gr.addColorStop(1, "#4a3036");
        ctx.fillStyle = gr; ctx.beginPath(); ctx.roundRect(t.x, t.y, t.w, t.h, 14); ctx.fill();
        ctx.strokeStyle = "rgba(255,158,199,.12)"; ctx.lineWidth = 1;
        for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(t.x + 110 + (i * 97) % (t.w - 130), t.y + 20 + (i * 53) % (t.h - 40), 20 + (i % 3) * 8, 0, 7); ctx.stroke(); }
        // blood vessel along bottom
        ctx.fillStyle = "rgba(255,90,80,.28)"; ctx.fillRect(t.x + 60, t.y + t.h - 8, t.w - 60, 8);
        text(ctx, "blood vessel", t.x + t.w - 8, t.y + t.h - 12, { size: 10, color: "rgba(255,170,160,.7)", align: "right" });
        // lymph node
        ctx.fillStyle = "rgba(255,207,90,.12)"; ctx.beginPath(); ctx.arc(L.x, L.y, L.r + 8, 0, 7); ctx.fill();
        ctx.strokeStyle = "rgba(255,207,90,.5)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(L.x, L.y, L.r + 8, 0, 7); ctx.stroke();
        const nB = P >= 1 ? Math.min(16, 3 + Math.round(P / 9)) : 3;
        for (let i = 0; i < nB; i++) { const a = i * 2.4, rr = 6 + (i % 4) * 5.5; const act = P >= 1; ctx.fillStyle = act ? C.gold : "rgba(255,207,90,.5)"; ctx.beginPath(); ctx.arc(L.x + Math.cos(a) * rr, L.y + Math.sin(a) * rr, act ? 4.5 : 3.5, 0, 7); ctx.fill(); }
        const nMem = Math.round(M * 6);
        for (let i = 0; i < nMem; i++) { const a = i * 1.05 + 0.4; ctx.strokeStyle = C.lilac; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(L.x + Math.cos(a) * (L.r - 2), L.y + Math.sin(a) * (L.r - 2), 3, 0, 7); ctx.stroke(); }
        text(ctx, "lymph node", L.x, L.y + L.r + 24, { size: 10, color: C.gold, align: "center" });
        text(ctx, M > 0 ? "B cells + memory rings" : "B cells", L.x, L.y + L.r + 36, { size: 10, color: M > 0 ? C.lilac : C.dim, align: "center" });
        // germs
        for (const g of germs) {
          const sc = g.dead ? 1 - g.dead : 1;
          ctx.save(); ctx.translate(g.x, g.y); ctx.rotate(g.a); ctx.scale(sc, sc);
          ctx.fillStyle = g.tag > 0.3 ? "#d4e37d" : C.leaf; ctx.beginPath(); ctx.roundRect(-5, -2.8, 10, 5.6, 3); ctx.fill(); ctx.restore();
          if (g.tag > 0.25 && !g.dead) { const n = Math.min(5, Math.ceil(g.tag * 5)); for (let i = 0; i < n; i++) { const a = i / n * 6.28 + g.a; Y(g.x + Math.cos(a) * 8, g.y + Math.sin(a) * 8, a + 3.14, 0.9, C.sky); } }
        }
        // antibodies
        for (const y of ys) Y(y.x, y.y, y.a, 1, "rgba(111,211,255,.95)");
        // phagocytes
        for (const p of phags) {
          if (p.type === "n") {
            ctx.fillStyle = "#5fc2f0"; for (let k = 0; k < 3; k++) { const a = k * 2.1 + p.a; ctx.beginPath(); ctx.arc(p.x + Math.cos(a) * 4, p.y + Math.sin(a) * 4, 4.6, 0, 7); ctx.fill(); }
            ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(p.x, p.y, 8.5, 0, 7); ctx.stroke();
          } else {
            ctx.fillStyle = "rgba(231,179,255,.85)"; ctx.beginPath(); ctx.ellipse(p.x, p.y, 13 + (p.eat > 0 ? 2 : 0), 11, p.a, 0, 7); ctx.fill();
            ctx.fillStyle = "rgba(90,40,120,.55)"; ctx.beginPath(); ctx.arc(p.x + 2, p.y - 1, 4, 0, 7); ctx.fill();
            for (let k = 0; k < Math.min(5, p.eaten); k++) { ctx.fillStyle = "rgba(139,224,139,.75)"; ctx.beginPath(); ctx.arc(p.x - 6 + k * 3, p.y + 5, 1.6, 0, 7); ctx.fill(); }
          }
        }
        if (flash > 0) { ctx.fillStyle = `rgba(139,224,139,${flash * 0.18})`; ctx.fillRect(t.x, t.y, t.w, t.h); }
        if (vacFlash > 0) { ctx.fillStyle = `rgba(231,179,255,${vacFlash * 0.22})`; ctx.beginPath(); ctx.arc(L.x, L.y, L.r + 8 + (1 - vacFlash) * 30, 0, 7); ctx.fill(); text(ctx, "vaccine: harmless germ pieces, memory built", t.x + t.w / 2, t.y + 22, { size: 12, color: C.lilac, align: "center" }); }
        // legend
        const lg = (x, col, s) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, t.y + t.h - 22, 4, 0, 7); ctx.fill(); text(ctx, s, x + 8, t.y + t.h - 18, { size: 10, color: C.dim }); };
        lg(t.x + 80, C.leaf, "germ"); lg(t.x + 126, "#5fc2f0", "neutrophil"); lg(t.x + 200, C.lilac, "macrophage");
        Y(t.x + 288, t.y + t.h - 22, 0, 1.2, C.sky); text(ctx, "antibody", t.x + 298, t.y + t.h - 18, { size: 10, color: C.dim });

        // ---------- chart ----------
        const cx0 = 46, cx1 = W - 44, cy0 = t.y + t.h + 26, cy1 = H - 24;
        ctx.strokeStyle = C.faint; ctx.lineWidth = 1; ctx.strokeRect(cx0, cy0, cx1 - cx0, cy1 - cy0);
        const xmin = Math.max(0, day - WINDOW), xr = v => cx0 + (v - xmin) / WINDOW * (cx1 - cx0);
        const yg = v => cy1 - clamp(v / G_MAX, 0, 1.02) * (cy1 - cy0), ya = v => cy1 - clamp(v / AB_MAX, 0, 1.02) * (cy1 - cy0);
        text(ctx, "Germs (left, coral) and antibody level (right, blue) by day", cx0, cy0 - 7, { size: 11, color: C.dim });
        for (let dd = Math.ceil(xmin / 2) * 2; dd <= xmin + WINDOW; dd += 2) { ctx.strokeStyle = "rgba(243,236,224,.06)"; ctx.beginPath(); ctx.moveTo(xr(dd), cy0); ctx.lineTo(xr(dd), cy1); ctx.stroke(); text(ctx, "" + dd, xr(dd), cy1 + 12, { size: 10, color: C.dim, align: "center" }); }
        text(ctx, "day", cx1, cy1 + 12, { size: 10, color: C.dim, align: "right" });
        text(ctx, "0", cx0 - 6, cy1 + 3, { size: 10, color: C.dim, align: "right" }); text(ctx, G_MAX - 20 + "", cx0 - 6, cy0 + 8, { size: 10, color: C.coral, align: "right" });
        text(ctx, "" + AB_MAX, cx1 + 6, cy0 + 8, { size: 10, color: C.sky });
        const line = (arr, key, fy, col, wd, dash) => { if (!arr || arr.length < 2) return; ctx.setLineDash(dash || []); ctx.strokeStyle = col; ctx.lineWidth = wd; ctx.beginPath(); let st = false; for (const p of arr) { if (p.d < xmin - 0.1) continue; const x = xr(p.d), y = fy(p[key]); if (!st) { ctx.moveTo(x, y); st = true; } else ctx.lineTo(x, y); } ctx.stroke(); ctx.setLineDash([]); };
        if (ghost && xmin === 0) { line(ghost, "g", yg, "rgba(255,122,87,.28)", 1.5, [4, 4]); line(ghost, "a", ya, "rgba(111,211,255,.4)", 1.5, [4, 4]); text(ctx, "dashed: previous run", cx1 - 4, cy0 + 12, { size: 10, color: C.dim, align: "right" }); }
        line(hist, "g", yg, C.coral, 2); line(hist, "a", ya, C.sky, 2.4);
        if (infected) { const x = xr(day); ctx.strokeStyle = "rgba(243,236,224,.25)"; ctx.beginPath(); ctx.moveTo(x, cy0); ctx.lineTo(x, cy1); ctx.stroke(); }

        // ---------- readout ----------
        const G = germs.filter(g => !g.dead).length, sec = M > 0.5 ? "secondary" : "primary";
        if (!infected) r.textContent = M > 0 ? `Memory is in place (${memNote}). Press Infect: B cells should respond in about a day.` : "Healthy tissue. Press Infect (or tap the tissue) to release germs. This body has never met them.";
        else if (cleared) r.textContent = `Germs cleared on day ${clearedAt.toFixed(1)}. Peak antibody ${Math.round(peakAb)}. ${ghost ? "Compare with the dashed line from the previous run. " : "Press Infect again to see a faster secondary response. "}Memory is now stored.`;
        else if (P < 1) r.textContent = `Day ${day.toFixed(1)}, ${G} germs. Eaters are doing what they can, but B cells have not yet made antibody (${sec} response: ${(4.5 - 3.5 * M).toFixed(1)} day wait).`;
        else r.textContent = `Day ${day.toFixed(1)}, ${G} germs, antibody ${Math.round(Ab)}. B cells are producing antibody (${sec} response): Y shapes tag germs, which are eaten more easily.`;
      };
    });
  },
};
