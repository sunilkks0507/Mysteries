import { stage2d, C, clamp, text, arrow, reduced } from "../kit.js";

const NAMES = ["LacI", "TetR", "cI"];
const COLS = [C.coral, C.sky, C.leaf];

export default {
  id: "synthetic-biology",
  title: "Systems & synthetic biology",
  station: "cell",
  hook: "Scientists have built a clock and a memory switch out of genes, and put them inside living bacteria.",
  analogy: "Imagine three friends in a circle. When the first one talks, the second is forced to be silent. While the second is silent, the third is free to talk, and that silences the first. Then the first can talk again. The talking passes around and around like a rhythm. The repressilator is exactly this, but the friends are genes and the talking is making a protein.",
  model: {
    title: "A clock and a switch made of genes",
    try: "In Repressilator mode, watch the three proteins take turns rising and falling and the ring glow around. Lower the promoter strength or the Hill coefficient until the rhythm dies out. Then switch to Toggle switch, press IPTG or Heat to flip it, and notice that it remembers its state after the pulse is gone.",
  },
  levels: {
    explorer: {
      big: "Genes can switch each other on and off, so engineers can wire them into circuits that keep time or remember things, like tiny machines made of life.",
      body: [
        "A gene is a recipe for a protein. Some proteins can sit on another gene and stop it from being used. They are called repressors. That means genes can control each other, a bit like switches in an electronic circuit. A living cell has thousands of genes wired into a huge web, and studying how the whole web behaves is called systems biology.",
        "In the year 2000, two teams built brand new circuits and put them in bacteria. One team made a clock called the repressilator. It uses three genes arranged in a ring, each one switching off the next. The result is a rhythm: the three proteins take turns being high, and the cell flashes a glowing green protein, slowly on and off, like a lamp. The other team built a toggle switch, two genes that switch each other off. It sits in one of two states, and a short pulse of a chemical flips it. It stays flipped, which means the cell has a one-bit memory.",
        "This idea is called synthetic biology: designing living things on purpose, with parts you can mix and match. Today it is used to make medicines and fuels, to build sensors that detect poisons, and even to rewrite the genome of yeast. Researchers also carefully think about safety, because designs that work in the lab should not cause harm outside it.",
      ],
      words: [
        ["repressor", "a protein that switches a gene off"],
        ["circuit", "a set of parts wired together so the output depends on the input"],
        ["oscillator", "something that goes up and down over and over like a clock"],
        ["toggle switch", "a circuit with two stable states that remembers which one it was last put in"],
        ["synthetic biology", "designing and building new biological parts and systems on purpose"],
      ],
      quiz: [
        { q: "In the repressilator, why do the three proteins rise and fall in turn?", options: ["A light flashes on and off outside the cell", "Each one switches off the next in a ring, so the control chases around", "The cell divides every few seconds"], answer: 1, why: "Gene A represses B, B represses C and C represses A, which produces a repeating rhythm." },
        { q: "What does the toggle switch let a cell do?", options: ["Keep a memory of a past pulse", "Make light for ever", "Change the colour of its DNA"], answer: 0, why: "Because it is bistable, it stays in whichever state the last pulse put it in." },
      ],
    },
    builder: {
      big: "A repressor protein binding a promoter turns a gene off, and wiring repressors in loops produces oscillators and memory, which can be predicted by simple equations.",
      body: [
        "A promoter is the DNA switch that RNA polymerase binds to start transcription. A repressor protein can bind near the promoter and block it. Repression is rarely linear: several repressor molecules usually must bind together, so the output falls steeply over a narrow concentration range. This steepness is captured by the Hill coefficient n, in the formula rate = alpha / (1 + (p/K)^n). A larger n makes a sharper switch.",
        "Elowitz and Leibler's repressilator (Nature, 2000) wires three repressors in a ring in E. coli: LacI represses the gene for TetR, TetR represses cI from phage lambda, and cI represses lacI. A green fluorescent protein reporter lets you watch the rhythm. The period was about 150 minutes, longer than the cell division time, so the clock is inherited by daughter cells. Gardner, Cantor and Collins built the toggle switch in the same year (Nature, 2000): LacI and a temperature-sensitive cI repress each other, making two stable states that can be flipped by IPTG or by a brief heat pulse.",
        "These circuits show two basic motifs. Negative feedback with a delay produces oscillation, as in the ring here: each protein inhibits a gene that eventually inhibits it, after a delay while mRNA and protein build up. Double-negative (positive overall) feedback produces bistability, the basis of memory and of cell fate decisions. In the model on this page you can see the three required ingredients for oscillation: strong promoters, cooperative repression (n at least 2) and protein lifetimes that are not too different from those of the mRNA.",
      ],
      words: [
        ["promoter", "the DNA region where transcription starts and where repressors can bind"],
        ["Hill coefficient", "a number describing how sharp a switch-like response is"],
        ["negative feedback", "an output that reduces its own production"],
        ["bistable", "having two stable states, so it can store one bit"],
        ["reporter", "an easy-to-see protein such as GFP that shows what a circuit is doing"],
      ],
      quiz: [
        { q: "What happens to the repressilator if the Hill coefficient is lowered to 1?", options: ["It oscillates faster", "It becomes a toggle switch", "Oscillations die out into a steady state"], answer: 2, why: "Without cooperative repression the feedback is too gentle to sustain oscillation." },
        { q: "What does a toggle switch need to be able to hold a memory?", options: ["A very slow clock", "Two genes that repress each other cooperatively", "Three genes in a ring"], answer: 1, why: "Mutual repression with enough cooperativity gives two stable states, high-A or high-B." },
      ],
    },
    scholar: {
      big: "Gene circuits are nonlinear dynamical systems whose behaviour, such as limit cycles and bistability, is set by bifurcations in parameters like cooperativity and promoter strength.",
      body: [
        "The repressilator can be modelled with six differential equations (Elowitz and Leibler, 2000): for each repressor i, dm_i/dt = -m_i + alpha / (1 + p_j^n) + alpha0 and dp_i/dt = -beta (p_i - m_i), with time in units of the mRNA lifetime and protein in units of the repression constant. Here j is the repressor of gene i, alpha is the maximal transcription rate, alpha0 the leak, and beta the ratio of protein to mRNA decay rates. The symmetric steady state loses stability through a Hopf bifurcation when n and alpha are large enough, giving a stable limit cycle; the model on this page integrates these equations by a fourth-order Runge-Kutta method.",
        "The toggle switch follows du/dt = alpha1/(1 + v^beta) - u and dv/dt = alpha2/(1 + u^gamma) - v. Bistability appears through a saddle-node bifurcation when the product of cooperativities and the promoter strengths is large enough: the nullclines then cross three times, two stable states with an unstable saddle between them. The experimental system showed hysteresis, meaning the state depends on the history of the inducer. Real circuits are stochastic: the original repressilator oscillated noisily with phases drifting between cells. In 2016, Potvin-Trottier, Paulsson and colleagues rebuilt it using stochastic simulation guided design and a microfluidic mother machine, giving stable oscillations that lasted for many generations.",
        "Systems biology adds the networks around these circuits. Uri Alon described network motifs such as the feed-forward loop, which acts as a persistence detector. Whole-cell models integrate metabolism, gene expression and replication, and in 2022 a model of the minimal cell JCVI-syn3A simulated a full cell cycle (Thornburg et al., Cell). Circuits are limited by context: expression burden, crosstalk, resource competition and host growth rate change behaviour, and automated design tools such as Cello (Nielsen et al., Science, 2016) address this by composing logic gates with characterised parts.",
      ],
      words: [
        ["Hopf bifurcation", "a parameter change where a steady state becomes unstable and a stable oscillation appears"],
        ["saddle-node bifurcation", "where steady states are created or destroyed, giving bistability"],
        ["hysteresis", "behaviour that depends on the history of the input"],
        ["network motif", "a small wiring pattern that appears more often than chance in networks"],
        ["limit cycle", "a closed trajectory the system settles into, a sustained oscillation"],
      ],
      quiz: [
        { q: "What does beta represent in the repressilator equations?", options: ["The Hill coefficient", "The leak transcription", "The ratio of protein decay rate to mRNA decay rate"], answer: 2, why: "Time is scaled by the mRNA lifetime and beta compares the protein degradation rate to it." },
        { q: "How does a bistable toggle switch arise mathematically?", options: ["A saddle-node bifurcation creating two stable states", "A Hopf bifurcation", "A single steady state with noise"], answer: 0, why: "Strong cooperative mutual repression makes the nullclines cross three times, two stable and one unstable." },
      ],
    },
    frontier: {
      big: "Synthetic biology has moved from single circuits to rewritten genomes and minimal cells, and from hand design to AI-assisted design, while the community debates how to keep it safe.",
      body: [
        "Genomes are now being written. The Sc2.0 consortium, which began with the design of a synthetic yeast genome (Richardson et al., Science, 2017), published most of its synthetic chromosomes by 2023 and the final one, synXVI, in January 2025, completing the first synthetic eukaryotic genome with thousands of designed changes, including loxPsym sites for the SCRaMbLE method that scrambles genes to create diversity on demand. Minimal cells are the bacterial counterpart: JCVI-syn3.0 (Hutchison et al., Science, 2016) has 473 genes, and its relative JCVI-syn3A has been simulated in four dimensions as a whole cell (Thornburg et al., Cell, 2022), although the function of a few dozen essential genes is still unknown. Recoded E. coli with only 61 codons (Fredens et al., Nature, 2019) make a virus-resistant chassis for new amino acids.",
        "Circuits are moving into medicine. Synthetic Notch receptors let engineered T cells respond to a combination of antigens (Roybal et al., Cell, 2016; Morsut et al., Cell, 2016), and phage and bacterial therapies are being engineered with logic that senses a tumour or an infection. Genome-language models such as Evo and Evo 2 from Arc Institute are being used to design whole phage-sized genomes and regulatory elements; a 2025 preprint from that group reported viable AI-designed phages. These results are early, and design from first principles still fails more often than not, so the field depends on cycles of build and test.",
        "The same power raises safety questions. In December 2024, Adamala and many colleagues warned in Science that mirror-image bacteria could escape normal ecological and immune checks, and asked researchers not to create them. The 2020s have also seen AI virtual cell initiatives, which try to learn a cell's behaviour from perturbation data, as a data-driven counterpart to mechanistic models like those on this page. A central open problem is predictable composition: parts rarely behave identically in a new host or alongside other parts.",
      ],
      words: [
        ["Sc2.0", "the international project to build a redesigned synthetic yeast genome"],
        ["SCRaMbLE", "an inducible system that shuffles synthetic yeast chromosomes to create variants"],
        ["minimal cell", "a cell with the smallest gene set found to support independent life"],
        ["genome language model", "an AI model trained on DNA sequences to predict or design genomes"],
        ["context dependence", "parts behaving differently depending on the host and neighbouring parts"],
      ],
      quiz: [
        { q: "What is JCVI-syn3.0?", options: ["A minimal bacterial cell with 473 genes", "A synthetic virus", "A plant with a rewritten genome"], answer: 0, why: "Hutchison et al. (2016) built a minimal Mycoplasma cell with 473 genes, many essential for life." },
        { q: "What risk did the 2024 Science paper by Adamala et al. highlight?", options: ["Yeast genomes become unstable", "Gene circuits always fail in humans", "Mirror-image bacteria could evade immune and ecological controls"], answer: 2, why: "They argued that organisms built from mirror-image molecules could pose unprecedented risks and should not be made." },
      ],
      open: [
        "How can we design circuits whose behaviour holds up across different cell types, growth rates and environments?",
        "What is the right governance for technologies such as mirror life and AI-designed genomes?",
        "Can whole-cell models, mechanistic or learned, predict the effects of unseen genome edits?",
      ],
    },
  },
  sources: [
    ["Biology 2e, Chapter 16: Gene Expression — OpenStax", "https://openstax.org/books/biology-2e/pages/16-introduction"],
    ["Elowitz & Leibler, A synthetic oscillatory network of transcriptional regulators — Nature, 2000", "https://doi.org/10.1038/35002125"],
    ["Gardner, Cantor & Collins, Construction of a genetic toggle switch in Escherichia coli — Nature, 2000", "https://doi.org/10.1038/35002131"],
    ["Potvin-Trottier et al., Synchronous long-term oscillations in a synthetic gene circuit — Nature, 2016", "https://doi.org/10.1038/nature19841"],
    ["Hutchison et al., Design and synthesis of a minimal bacterial genome — Science, 2016", "https://doi.org/10.1126/science.aad6253"],
    ["Richardson et al., Design of a synthetic yeast genome — Science, 2017", "https://doi.org/10.1126/science.aaf4597"],
    ["Adamala et al., Confronting risks of mirror life — Science, 2024", "https://doi.org/10.1126/science.ads9158"],
  ],
  visual(host) {
    return stage2d(host, api => {
      const { ctx, ui } = api;
      let mode = 0, alpha = 200, beta = 5, n = 2.5;
      let m = [0, 0, 0], p = [10, 2, 40];       // repressilator state
      let u = 150, v = 1;                          // toggle state
      let pulse = [0, 0];                          // remaining IPTG / heat pulse time
      let hist = [], tt = 0, hAcc = 0, ymax = 50, crossT = [], lastAbove = false, period = 0, readT = 0;
      const WIN = 70;
      let btnA, btnB, readEl;

      ui.toggle(["Repressilator", "Toggle switch"], i => { mode = i; resetState(); if (btnA) { btnA.style.display = btnB.style.display = i ? "" : "none"; } });
      ui.slider("Promoter strength", 10, 1000, 10, 200, x => { alpha = x; return x; });
      ui.slider("Protein degradation (beta)", 0.5, 20, 0.5, 5, x => { beta = x; return x + "x mRNA"; });
      ui.slider("Hill coefficient", 1, 4, 0.5, 2.5, x => { n = x; return "n = " + x; });
      btnA = ui.button("IPTG pulse (LacI off)", () => { pulse[0] = 3; });
      btnB = ui.button("Heat pulse (cI off)", () => { pulse[1] = 3; });
      ui.button("Restart", () => resetState());
      btnA.style.display = btnB.style.display = "none";
      readEl = ui.readout();

      function resetState() {
        hist = []; tt = 0; crossT = []; period = 0; ymax = alpha * 0.3;
        m = [rnd(0, 5), rnd(0, 5), rnd(0, 5)]; p = [rnd(0, 30), rnd(0, 30), rnd(0, 30)];
        u = alpha; v = 0.5; pulse = [0, 0];
      }
      function rnd(a, b) { return a + Math.random() * (b - a); }
      const a0 = () => alpha * 0.001;

      function derivRep(s) {
        const d = new Array(6);
        for (let i = 0; i < 3; i++) {
          const r = Math.max(0, s[3 + (i + 1) % 3]);
          d[i] = -s[i] + alpha / (1 + Math.pow(r, n)) + a0();
          d[3 + i] = -beta * (s[3 + i] - s[i]);
        }
        return d;
      }
      function derivTog(s) {
        const uu = Math.max(0, s[0]), vv = Math.max(0, s[1]);
        const iptg = pulse[0] > 0 ? 0.03 : 1, heat = pulse[1] > 0 ? 0.03 : 1;   // pulses inactivate a repressor
        return [alpha / (1 + Math.pow(vv * heat, n)) - uu, alpha / (1 + Math.pow(uu * iptg, n)) - vv];
      }
      function rk4(f, s, h) {
        const k1 = f(s), s2 = s.map((x, i) => x + h / 2 * k1[i]), k2 = f(s2), s3 = s.map((x, i) => x + h / 2 * k2[i]), k3 = f(s3), s4 = s.map((x, i) => x + h * k3[i]), k4 = f(s4);
        return s.map((x, i) => x + h / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
      }

      function advance(dt) {
        const sim = dt * (reduced ? 2 : 3.2);
        const h = 0.02, steps = Math.max(1, Math.round(sim / h));
        for (let k = 0; k < steps; k++) {
          if (mode === 0) { const s = rk4(derivRep, [...m, ...p], h); m = s.slice(0, 3).map(x => Math.max(0, x)); p = s.slice(3).map(x => Math.max(0, x)); }
          else { const s = rk4(derivTog, [u, v], h); u = Math.max(0, s[0]); v = Math.max(0, s[1]); }
          pulse = pulse.map(x => Math.max(0, x - h));
          tt += h; hAcc += h;
          if (hAcc >= 0.15) {
            hAcc = 0; const y = mode === 0 ? [...p] : [u, v];
            hist.push({ t: tt, y });
            while (hist.length && hist[0].t < tt - WIN) hist.shift();
            if (mode === 0) {
              const above = p[0] > Math.max(alpha * 0.08, ymax * 0.5);
              if (above && !lastAbove) { crossT.push(tt); if (crossT.length > 4) crossT.shift(); if (crossT.length >= 2) period = crossT[crossT.length - 1] - crossT[crossT.length - 2]; }
              lastAbove = above;
            }
          }
        }
        const cur = mode === 0 ? Math.max(...p) : Math.max(u, v);
        ymax += (Math.max(cur, ...hist.map(q => Math.max(...q.y))) * 1.15 - ymax) * Math.min(1, dt * 2);
        ymax = Math.max(ymax, 1);
      }

      function range0() {
        if (hist.length < 20) return 1;
        let lo = Infinity, hi = 0; for (const q of hist.slice(-200)) { lo = Math.min(lo, q.y[0]); hi = Math.max(hi, q.y[0]); }
        return hi - lo > 0.1 * Math.max(hi, 1) ? 1 : 0;
      }

      function glow(x, y, r, col, lvl) {
        const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.4);
        g.addColorStop(0, col); g.addColorStop(clamp(0.25 + 0.2 * lvl, 0, 1), col + "88"); g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.globalAlpha = 0.25 + 0.75 * lvl; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.4, 0, 6.3); ctx.fill(); ctx.globalAlpha = 1;
        ctx.beginPath(); ctx.arc(x, y, r, 0, 6.3); ctx.fillStyle = "#0c1f24"; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = col; ctx.stroke();
        ctx.globalAlpha = 0.2 + 0.8 * lvl; ctx.beginPath(); ctx.arc(x, y, r * 0.75, 0, 6.3); ctx.fillStyle = col; ctx.fill(); ctx.globalAlpha = 1;
      }
      function repress(x1, y1, x2, y2, col, str) {
        const a = Math.atan2(y2 - y1, x2 - x1), px = -Math.sin(a), py = Math.cos(a);
        ctx.strokeStyle = col; ctx.lineWidth = 1 + 4 * str; ctx.globalAlpha = 0.25 + 0.75 * str;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x2 + px * 9, y2 + py * 9); ctx.lineTo(x2 - px * 9, y2 - py * 9); ctx.stroke(); ctx.globalAlpha = 1;
      }

      function drawRing(cx, cy, R, lvl) {
        const nr = Math.max(16, R * 0.17);
        const pts = [0, 1, 2].map(i => { const a = -Math.PI / 2 + i * 2.0944; return [cx + Math.cos(a) * R, cy + Math.sin(a) * R]; });
        // gene i is repressed by protein (i+1)%3: draw bar from node (i+1) to node i
        for (let i = 0; i < 3; i++) {
          const j = (i + 1) % 3, a = pts[j], b = pts[i], ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
          const str = 1 / (1 + Math.pow(Math.max(0, p[j]), n));
          repress(a[0] + Math.cos(ang) * nr * 1.3, a[1] + Math.sin(ang) * nr * 1.3, b[0] - Math.cos(ang) * nr * 1.25, b[1] - Math.sin(ang) * nr * 1.25, COLS[j], 1 - str);
        }
        for (let i = 0; i < 3; i++) { glow(pts[i][0], pts[i][1], nr, COLS[i], lvl[i]); text(ctx, NAMES[i], pts[i][0], pts[i][1] + 4, { size: 11, color: "#fff", align: "center", weight: 700 }); }
        text(ctx, "bars show repression, thicker = stronger", cx, cy + 4, { size: 10, color: C.dim, align: "center" });
        // GFP reporter lamp (on when LacI high-ish)
        const gl = lvl[0];
        ctx.globalAlpha = 0.3 + 0.7 * gl; ctx.fillStyle = C.leaf; ctx.beginPath(); ctx.arc(cx, cy + R * 1.38, 10, 0, 6.3); ctx.fill(); ctx.globalAlpha = 1;
        text(ctx, "GFP reporter follows LacI", cx, cy + R * 1.38 + 26, { size: 10, color: C.dim, align: "center" });
      }
      function drawToggle(cx, cy, R, lvl) {
        const nr = Math.max(18, R * 0.2), a = [cx - R * 0.8, cy], b = [cx + R * 0.8, cy];
        const sa = 1 - 1 / (1 + Math.pow(Math.max(0, u), n)), sb = 1 - 1 / (1 + Math.pow(Math.max(0, v), n));
        repress(a[0] + nr * 1.2, a[1] - 14, b[0] - nr * 1.2, b[1] - 14, COLS[0], sa);
        repress(b[0] - nr * 1.2, b[1] + 14, a[0] + nr * 1.2, a[1] + 14, COLS[2], sb);
        glow(a[0], a[1], nr, COLS[0], lvl[0]); glow(b[0], b[1], nr, COLS[2], lvl[1]);
        text(ctx, "LacI", a[0], a[1] + 4, { size: 11, color: "#fff", align: "center", weight: 700 });
        text(ctx, "cI(ts)", b[0], b[1] + 4, { size: 11, color: "#fff", align: "center", weight: 700 });
        if (pulse[0] > 0) text(ctx, "IPTG!", a[0], a[1] - nr - 22, { size: 12, color: C.gold, align: "center", weight: 700 });
        if (pulse[1] > 0) text(ctx, "HEAT!", b[0], b[1] - nr - 22, { size: 12, color: C.coral, align: "center", weight: 700 });
        const st = u > v ? "LacI high: cI off" : "cI high: LacI off";
        text(ctx, "State: " + st, cx, cy + R * 0.95, { size: 13, color: C.gold, align: "center", weight: 600 });
        ctx.globalAlpha = 0.3 + 0.7 * lvl[1]; ctx.fillStyle = C.leaf; ctx.beginPath(); ctx.arc(cx, cy + R * 1.35, 10, 0, 6.3); ctx.fill(); ctx.globalAlpha = 1;
        text(ctx, "reporter lamp (on when cI is high)", cx, cy + R * 1.35 + 26, { size: 10, color: C.dim, align: "center" });
      }

      function drawPlot(px, py, pw, ph) {
        ctx.strokeStyle = C.faint; ctx.lineWidth = 1; ctx.strokeRect(px, py, pw, ph);
        text(ctx, mode === 0 ? "Protein levels over time" : "Protein levels over time (toggle)", px, py - 9, { size: 12, weight: 600 });
        text(ctx, "time (mRNA lifetimes) →", px + pw, py + ph + 15, { size: 10, color: C.dim, align: "right" });
        text(ctx, "amount", px - 4, py + 4, { size: 10, color: C.dim, align: "right" });
        text(ctx, Math.round(ymax) + "", px - 4, py + 14, { size: 10, color: C.dim, align: "right" });
        const tMax = Math.max(WIN, tt), t0 = tMax - WIN;
        const X = t => px + (t - t0) / WIN * pw, Y = val => py + ph - clamp(val / ymax, 0, 1.02) * ph;
        const ser = mode === 0 ? [0, 1, 2] : [0, 1];
        const cols = mode === 0 ? COLS : [COLS[0], COLS[2]], nm = mode === 0 ? NAMES : ["LacI", "cI(ts)"];
        ser.forEach(k => {
          ctx.strokeStyle = cols[k]; ctx.lineWidth = 2; ctx.beginPath();
          hist.forEach((q, i) => { const x = X(q.t), y = Y(q.y[k]); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke();
          ctx.fillStyle = cols[k]; ctx.fillRect(px + 8 + k * 62, py + 8, 10, 3); text(ctx, nm[k], px + 22 + k * 62, py + 13, { size: 10, color: C.dim });
        });
      }

      function readout() {
        if (mode === 0) {
          const osc = range0();
          if (!osc) return "The three repressors settle to a steady level: the feedback is too weak or too gentle to sustain a clock. Raise the promoter strength or the Hill coefficient, or move the degradation rate toward the middle.";
          return `Oscillating: each protein switches off the next in a ring, so the peaks chase around ${period > 0 ? "(period about " + period.toFixed(0) + " mRNA lifetimes; in the real E. coli circuit about 150 minutes)" : ""}. Stronger promoters and sharper (higher Hill) repression make bigger, cleaner swings.`;
        }
        const bistable = n >= 2 && alpha >= 20;
        return `Toggle switch: ${u > v ? "LacI is high, so cI is held off" : "cI is high, so LacI is held off"}. ` + (bistable ? "Press IPTG to switch LacI off (cI takes over) or Heat to switch cI off (LacI takes over). After the pulse the state stays: that is memory." : "With a Hill coefficient this low or promoters this weak there is only one stable state, so any flip fades back. Increase both to restore memory.");
      }

      resetState();
      return (t, dt) => {
        advance(dt);
        const w = api.w, h = api.h; ctx.clearRect(0, 0, w, h);
        let rx, ry, rR, px, py, pw, ph;
        if (w > h * 1.15) { rR = Math.min(h * 0.3, w * 0.17); rx = w * 0.24; ry = h * 0.46; px = w * 0.5; py = 36; pw = w * 0.47; ph = h - 80; }
        else { rR = Math.min(w * 0.22, h * 0.17); rx = w / 2; ry = h * 0.2; px = 36; py = h * 0.5; pw = w - 52; ph = h * 0.5 - 42; }
        const lvl = mode === 0 ? p.map(x => clamp(x / ymax, 0, 1)) : [clamp(u / Math.max(alpha, 1), 0, 1), clamp(v / Math.max(alpha, 1), 0, 1)];
        mode === 0 ? drawRing(rx, ry, rR, lvl) : drawToggle(rx, ry, rR * 1.15, lvl);
        drawPlot(px, py, pw, ph);
        readT += dt; if (readT > 0.3) { readT = 0; readEl.textContent = readout(); }
      };
    });
  },
};
