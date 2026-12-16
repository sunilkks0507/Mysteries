import { stage2d, stage3d, C, rnd, clamp, text, arrow, fmt, reduced } from "../kit.js";

// Peppered-moth style selection model. Each beetle has a colour value c in [0,1] (0 = pale, 1 = sooty).
// The bark has a colour b on the same scale. A bird removes a share of the population each generation,
// choosing beetles with probability proportional to (0.03 + |c - b|)^4, so the most visible go first.
// Survivors breed back to N; each offspring copies a random survivor's colour plus a small random mutation.
const N = 60;
const PALE = [217, 208, 188], SOOT = [38, 34, 31];
const mix = v => PALE.map((p, i) => Math.round(p + (SOOT[i] - p) * clamp(v, 0, 1)));
const col = (v, a = 1) => { const [r, g, b] = mix(v); return `rgba(${r},${g},${b},${a})`; };
const gauss = () => { let u = 0; for (let i = 0; i < 6; i++) u += Math.random(); return (u - 3) * Math.SQRT2; };
const mean = a => a.reduce((s, x) => s + x, 0) / Math.max(1, a.length);
const sd = a => { const m = mean(a); return Math.sqrt(mean(a.map(x => (x - m) * (x - m)))); };
const shade = v => v < 0.2 ? "pale" : v < 0.4 ? "light" : v < 0.6 ? "medium" : v < 0.8 ? "dark" : "sooty";

export default {
  id: "evolution",
  title: "Evolution & natural selection",
  station: "planet",
  hook: "Watch hungry birds turn a population of pale beetles dark in a few dozen generations, without any beetle trying to change.",
  analogy: "Imagine a game of hide and seek played over and over, where anyone who gets found is out and the hiders who stay hidden get to have children who look like them. After many rounds, almost everyone left is a brilliant hider. Nobody learned to hide: the bad hiders were simply removed, round after round.",
  model: {
    title: "Beetles on bark: be the bird",
    try: "Slide the bark from pale to sooty and press Play: the bird eats the beetles it can see, and the colour graph drifts toward the bark. Set mutation to zero and watch evolution stall. Switch to You hunt and try to find the beetles yourself.",
  },
  levels: {
    explorer: {
      big: "Living things change over many generations because the ones that fit their surroundings best survive and pass on their features.",
      body: [
        "No two beetles are exactly alike, just as no two people are. Some are a little paler and some a little darker. Children tend to look like their parents, so a dark beetle usually has darkish babies. These two facts, differences and inheritance, are the starting point for evolution.",
        "Now add a hungry bird. On pale bark, a dark beetle stands out like a raisin on a plate, so it is more likely to be eaten. The pale ones survive more often, and they have the babies. After many generations, most beetles are pale. If the bark turns dark, for example from soot, the same thing happens in reverse. This is natural selection: nature keeps whatever works best right now.",
        "This really happened. In England in the 1800s, factory smoke blackened tree trunks and a dark form of the peppered moth became common. When the air was cleaned up, the pale moths came back. Over millions of years, the same slow process has produced every living thing, from bacteria to blue whales. All of them are related, because all life shares one very old family tree.",
      ],
      words: [["evolution", "the slow change in living things over many generations"], ["natural selection", "living things that fit their surroundings survive and have more babies"], ["variation", "the small differences between members of a species"], ["inherit", "to get features from your parents"], ["camouflage", "colours or patterns that help an animal blend in"]],
      quiz: [
        { q: "On dark, sooty bark, which beetles are most likely to survive the bird?", options: ["Pale beetles", "Dark beetles", "It makes no difference"], answer: 1, why: "Dark beetles blend in with dark bark, so the bird finds them less often." },
        { q: "Does a single beetle change its colour to hide better?", options: ["Yes, it changes when it sees the bark", "No, the population changes because better-hidden beetles have more babies", "Yes, but only if it tries hard"], answer: 1, why: "Individuals keep the colour they are born with; the mix of colours in the population is what shifts." },
      ],
    },
    builder: {
      big: "Natural selection needs three things: heritable variation, more offspring than can survive, and differences in survival or reproduction linked to that variation.",
      body: [
        "Charles Darwin and Alfred Russel Wallace proposed natural selection in 1858. Their argument has three parts. Individuals vary. Much of that variation is inherited. And more young are born than the environment can support, so there is a struggle to survive. Individuals whose traits suit the environment leave more offspring, so those traits become more common. Biologists call this reproductive success fitness. Fitness is not about strength: a well-hidden beetle that has many young is fitter than a strong one that gets eaten.",
        "Where does variation come from? Mostly from mutations, random changes in DNA, reshuffled each generation by sexual reproduction. Mutations are not caused by need. In the model, set mutation to zero: selection quickly uses up the existing variation and the population stops changing. Mutation supplies the raw material and selection sorts it.",
        "Selection is not the only force. Genetic drift is random change in gene frequencies, strongest in small populations. Gene flow moves genes between populations. Evidence for evolution comes from fossils, shared anatomy, DNA comparisons, and direct observation: the peppered moth, antibiotic-resistant bacteria and beak changes in Galapagos finches measured by Peter and Rosemary Grant across droughts.",
      ],
      words: [["fitness", "how many surviving offspring an individual leaves, compared with others"], ["mutation", "a random change in DNA, the original source of new variation"], ["genetic drift", "random changes in how common a gene is, strongest in small populations"], ["adaptation", "a heritable trait that improves survival or reproduction in a given environment"]],
      quiz: [
        { q: "In the model, mutation is set to zero and the bark changes again. What happens?", options: ["The beetles evolve faster", "Evolution stalls once the existing variation is used up", "The beetles all become sooty at once"], answer: 1, why: "Selection can only sort variation that exists; without new mutations it runs out of options." },
        { q: "Which of these is the best description of biological fitness?", options: ["Number of surviving offspring compared with others", "Physical strength", "How long an individual lives"], answer: 0, why: "Fitness is about reproductive success, though surviving long enough to breed is part of it." },
      ],
    },
    scholar: {
      big: "Evolution is change in allele frequencies, and its speed and direction can be predicted from heritability, selection strength, mutation, drift and population size.",
      body: [
        "Population genetics makes Darwin quantitative. For a trait like colour, the breeder's equation R = h²S says the response to selection per generation equals the heritability times the selection differential, the difference in mean between survivors and the whole population. In the model, the readout compares the mean colour of eaten and surviving beetles: that gap is the selection differential, and because offspring copy parents exactly apart from mutation, heritability is near one.",
        "The peppered moth is the classic test. Bernard Kettlewell's release experiments in the 1950s were criticised, so Michael Majerus ran a large field study from 2001 to 2007 near Cambridge, published by Cook and colleagues in 2012, confirming that birds take conspicuous moths more often. In 2016 van't Hof and colleagues traced the dark carbonaria form to a transposable element inserted into the cortex gene, arising around 1819, just as industrial soot spread.",
        "Experimental evolution watches the process directly. Richard Lenski started 12 populations of Escherichia coli in 1988 from one ancestor; they have passed 80,000 generations. Fitness keeps rising without a ceiling yet, and around generation 31,000 one population evolved the ability to use citrate in oxygen, a rare innovation that Zachary Blount showed depended on earlier, neutral 'potentiating' mutations. Repeatability and history both matter.",
      ],
      words: [["allele frequency", "the share of gene copies in a population that are a particular version"], ["selection differential", "the difference in a trait's mean between those that breed and the whole population"], ["heritability (h²)", "the fraction of trait variation due to genetic differences"], ["transposable element", "a stretch of DNA that can copy or move itself to new places in a genome"], ["historical contingency", "outcomes that depend on the particular earlier events in a lineage"]],
      quiz: [
        { q: "Survivors have mean colour 0.6 while the whole population had 0.5, and heritability is 0.8. What mean does the breeder's equation predict for the offspring?", options: ["0.58", "0.60", "0.52"], answer: 0, why: "R = h²S = 0.8 × 0.1 = 0.08, so the offspring mean is 0.5 + 0.08 = 0.58." },
        { q: "What did the 2016 genetic study of peppered moths find?", options: ["Dark colour came from a diet of soot", "A transposable element inserted in the cortex gene caused the dark form", "Dark and pale moths are separate species"], answer: 1, why: "van't Hof and colleagues mapped carbonaria to a transposon insertion in cortex, dated to the early 1800s." },
      ],
    },
    frontier: {
      big: "Ancient DNA, deep phylogenetics and long-running experiments are rewriting when life began, who our relatives were, and how predictable evolution is.",
      body: [
        "At the deepest scale, Moody and colleagues (Nature Ecology and Evolution, 2024) used gene trees and a molecular clock calibrated by fossils to date the last universal common ancestor, LUCA, to about 4.2 billion years ago, only a few hundred million years after Earth formed. Their reconstruction suggests LUCA was already a fairly complex prokaryote-grade cell with around 2,600 proteins, possibly with an early antiviral defence system, living in an ecosystem with other organisms.",
        "Close to home, ancient DNA and ancient proteins keep reshaping human evolution. In 2025 Qiaomei Fu's team reported in Science and Cell that the Harbin 'Dragon Man' skull, at least 146,000 years old, is Denisovan, using proteins from bone and mitochondrial DNA recovered from dental calculus. For the first time, Denisovans, known mostly from a finger bone, teeth and the genetic traces they left in living people, have a face.",
        "Theory is debated too. Supporters of an extended evolutionary synthesis argue that developmental bias, plasticity, niche construction and non-genetic inheritance deserve a causal role alongside selection on genes; others reply that the standard framework already covers them. Meanwhile experimental evolution in microbes and viruses, and real-time tracking of variants during the SARS-CoV-2 pandemic, are testing how predictable evolution is.",
      ],
      words: [["LUCA", "the last universal common ancestor of all living cells"], ["ancient DNA", "genetic material recovered from old remains, sometimes hundreds of thousands of years old"], ["palaeoproteomics", "reading ancient protein sequences, which survive longer than DNA"], ["niche construction", "organisms changing their own environment and so altering the selection they face"]],
      quiz: [
        { q: "What did Moody and colleagues (2024) conclude about LUCA?", options: ["It lived about 4.2 billion years ago and was already a fairly complex cell", "It was a simple RNA molecule from 2 billion years ago", "It lived on Mars"], answer: 0, why: "Their molecular-clock analysis placed LUCA around 4.2 billion years ago with roughly 2,600 proteins." },
        { q: "How was the Harbin skull identified as Denisovan in 2025?", options: ["From its size alone", "From radiocarbon dating", "From ancient proteins and mitochondrial DNA in dental calculus"], answer: 2, why: "Fu's team matched proteins and mtDNA to known Denisovan sequences." },
      ],
      open: [
        "How repeatable is evolution: if we replayed life's tape, would similar solutions appear?",
        "How much do development, plasticity and niche construction bias the direction of evolution?",
        "What did LUCA's world look like, and how did the first cells arise before it?",
      ],
    },
  },
  sources: [
    ["Population evolution (section 19.1) — OpenStax Biology 2e", "https://openstax.org/books/biology-2e/pages/19-1-population-evolution"],
    ["Cook et al., Selective bird predation on the peppered moth: the last experiment of Michael Majerus — Biology Letters, 2012", "https://doi.org/10.1098/rsbl.2011.1136"],
    ["van't Hof et al., The industrial melanism mutation in British peppered moths is a transposable element — Nature, 2016", "https://doi.org/10.1038/nature17951"],
    ["Blount, Borland & Lenski, Historical contingency and the evolution of a key innovation in an experimental population of E. coli — PNAS, 2008", "https://doi.org/10.1073/pnas.0803151105"],
    ["Moody et al., The nature of the last universal common ancestor and its impact on the early Earth system — Nature Ecology & Evolution, 2024", "https://doi.org/10.1038/s41559-024-02461-1"],
    ["Fu et al., The proteome of the late Middle Pleistocene Harbin individual — Science, 2025", "https://doi.org/10.1126/science.adu9677"],
    ["Laland et al., The extended evolutionary synthesis: its structure, assumptions and predictions — Proc. R. Soc. B, 2015", "https://doi.org/10.1098/rspb.2015.1019"],
  ],

  visual(host) {
    return stage2d(host, api => {
      const { ctx, ui } = api;
      let bark = 0.15, pred = 0.35, mu = 0.04, playing = false, youHunt = false;
      let gen = 0, phase = "idle", phT = 0, victims = [], vi = 0, lastEat = null, note = "";
      let pop = [], history = [], eatenThisGen = [], birdPos = { x: -40, y: -40 }, pecks = [];
      // bark texture, normalised coordinates so it survives resizing
      const streaks = Array.from({ length: 170 }, () => ({ x: Math.random(), y: rnd(-0.1, 1), len: rnd(0.08, 0.35), w: rnd(1, 4), dv: rnd(-0.11, 0.11), bend: rnd(-0.02, 0.02) }));
      const lichen = Array.from({ length: 26 }, () => ({ x: Math.random(), y: Math.random(), r: rnd(4, 14), dv: rnd(-0.14, 0.14) }));
      const place = b => Object.assign(b, { u: rnd(0.04, 0.96), v: rnd(0.08, 0.95), a: rnd(0, 6.28), alive: true, fade: 1, born: 0 });
      function reset() {
        pop = Array.from({ length: N }, () => place({ c: clamp(0.18 + 0.07 * gauss(), 0, 1) }));
        gen = 0; history = [{ m: mean(pop.map(b => b.c)), s: sd(pop.map(b => b.c)), bark }]; phase = "idle"; note = ""; lastEat = null; eatenThisGen = [];
      }
      reset();

      function chooseVictims() {
        const k = Math.round(pred * N), pool = pop.filter(b => b.alive), out = [];
        for (let j = 0; j < k && pool.length > 1; j++) {
          const w = pool.map(b => Math.pow(0.03 + Math.abs(b.c - bark), 4)), tot = w.reduce((a, x) => a + x, 0);
          let r = Math.random() * tot, i = 0; while (i < w.length - 1 && r > w[i]) { r -= w[i]; i++; }
          out.push(pool.splice(i, 1)[0]);
        }
        return out;
      }
      function startGeneration() {
        if (phase !== "idle") return;
        if (youHunt) { breed(); return; }
        victims = chooseVictims(); vi = 0; eatenThisGen = []; phase = victims.length ? "hunt" : "breed"; phT = 0;
        if (!victims.length) breed();
      }
      function eat(b) {
        b.alive = false; eatenThisGen.push(b.c);
        pecks.push({ u: b.u, v: b.v, t: 0 });
      }
      function breed() {
        const surv = pop.filter(b => b.alive);
        if (!surv.length) { reset(); return; }
        const eaten = eatenThisGen.slice();
        lastEat = eaten.length ? { n: eaten.length, me: mean(eaten), ms: mean(surv.map(b => b.c)), who: youHunt ? "You" : "The bird" } : null;
        pop = Array.from({ length: N }, () => place({ c: clamp(surv[Math.floor(Math.random() * surv.length)].c + mu * gauss(), 0, 1) }));
        pop.forEach(b => { b.born = reduced ? 1 : 0; });
        const cs = pop.map(b => b.c); gen++; history.push({ m: mean(cs), s: sd(cs), bark }); if (history.length > 60) history.shift();
        eatenThisGen = []; phase = reduced ? "idle" : "born"; phT = 0;
      }

      ui.slider("Bark colour", 0, 100, 1, bark * 100, v => { bark = v / 100; return v < 35 ? "pale, lichen" : v < 65 ? "mixed" : "sooty"; });
      ui.slider("Predation", 0, 60, 1, pred * 100, v => { pred = v / 100; return `${v}% eaten`; });
      ui.slider("Mutation", 0, 12, 1, mu * 100, v => { mu = v / 100; return v === 0 ? "none" : `±${(v / 100).toFixed(2)}`; });
      ui.button("Run 1 generation", () => startGeneration());
      const playBtn = ui.button("Play", b => { playing = !playing; b.textContent = playing ? "Pause" : "Play"; });
      ui.toggle(["Bird hunts", "You hunt"], i => { youHunt = i === 1; if (youHunt) { playing = false; playBtn.textContent = "Play"; } eatenThisGen = []; });
      ui.button("Reset", () => { reset(); });
      const r = ui.readout();

      let F = { x: 0, y: 0, w: 0, h: 0 }, bs = 8;
      const pos = b => ({ x: F.x + b.u * F.w, y: F.y + b.v * F.h });
      api.onDown = m => {
        if (!youHunt || phase !== "idle") return;
        if (m.y > F.y + F.h) return;
        let best = null, bd = bs * 1.9;
        pop.forEach(b => { if (!b.alive) return; const p = pos(b), d = Math.hypot(p.x - m.x, p.y - m.y); if (d < bd) { bd = d; best = b; } });
        if (best) {
          eat(best);
          const need = Math.max(3, Math.round(pred * N));
          if (eatenThisGen.length >= need) { phase = "wait"; phT = 0; }
        } else note = "Missed! Nothing there you could see.";
      };

      function drawBeetle(b, alpha) {
        const p = pos(b);
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(b.a); ctx.globalAlpha = alpha;
        ctx.strokeStyle = col(b.c + 0.18); ctx.lineWidth = 1;
        for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(k * bs * 0.4, -bs * 0.3); ctx.lineTo(k * bs * 0.55, -bs * 0.85); ctx.moveTo(k * bs * 0.4, bs * 0.3); ctx.lineTo(k * bs * 0.55, bs * 0.85); ctx.stroke(); }
        ctx.fillStyle = col(b.c); ctx.beginPath(); ctx.ellipse(0, 0, bs, bs * 0.62, 0, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.arc(bs * 1.05, 0, bs * 0.32, 0, 7); ctx.fill();
        ctx.strokeStyle = col(b.c + 0.12, 0.8); ctx.beginPath(); ctx.moveTo(-bs, 0); ctx.lineTo(bs * 0.75, 0); ctx.stroke();
        ctx.restore(); ctx.globalAlpha = 1;
      }
      function drawBird(x, y, flap) {
        ctx.save(); ctx.translate(x, y);
        ctx.fillStyle = "#24343c"; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(-22, -8 - flap * 8); ctx.quadraticCurveTo(-8, -4, 0, 2); ctx.quadraticCurveTo(8, -4, 22, -8 - flap * 8); ctx.quadraticCurveTo(8, 4, 0, 8); ctx.quadraticCurveTo(-8, 4, -22, -8 - flap * 8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = C.gold; ctx.beginPath(); ctx.moveTo(-3, 8); ctx.lineTo(3, 8); ctx.lineTo(0, 14); ctx.fill();
        ctx.restore();
      }

      return (t, dt) => {
        const { w, h } = api;
        const fieldH = Math.round(h * 0.6);
        F = { x: 0, y: 0, w, h: fieldH };
        bs = clamp(Math.min(w, fieldH) / 48, 5.5, 10);

        // phases
        phT += dt;
        if (phase === "hunt") {
          const hop = reduced ? 0.06 : 0.2;
          const v = victims[vi];
          if (v) {
            const p = pos(v), k = clamp(phT / hop, 0, 1);
            birdPos = { x: birdPos.x + (p.x - birdPos.x) * Math.min(1, k * 1.6), y: birdPos.y + (p.y - 12 - birdPos.y) * Math.min(1, k * 1.6) };
            if (phT >= hop) { eat(v); vi++; phT = 0; }
          } else if (phT > 0.25) { breed(); }
        } else if (phase === "wait") { if (phT > 0.5) breed(); }
        else if (phase === "born") { pop.forEach(b => { b.born = Math.min(1, b.born + dt * 2); }); if (phT > 0.6) phase = "idle"; }
        else if (phase === "idle") {
          birdPos = { x: birdPos.x + (w + 40 - birdPos.x) * dt * 2, y: birdPos.y + (-30 - birdPos.y) * dt * 2 };
          if (playing && !youHunt && phT > (reduced ? 0.6 : 0.35)) startGeneration();
        }

        // bark
        ctx.fillStyle = col(bark); ctx.fillRect(0, 0, w, fieldH);
        streaks.forEach(s => {
          ctx.strokeStyle = col(bark + s.dv); ctx.lineWidth = s.w; ctx.beginPath();
          const x = s.x * w, y = s.y * fieldH; ctx.moveTo(x, y); ctx.quadraticCurveTo(x + s.bend * w, y + s.len * fieldH / 2, x, y + s.len * fieldH); ctx.stroke();
        });
        lichen.forEach(l => { ctx.fillStyle = col(bark + l.dv, 0.7); ctx.beginPath(); ctx.ellipse(l.x * w, l.y * fieldH, l.r, l.r * 0.7, 0, 0, 7); ctx.fill(); });

        // beetles
        pop.forEach(b => { if (b.alive) drawBeetle(b, phase === "born" ? b.born : 1); });
        for (let i = pecks.length - 1; i >= 0; i--) {
          const k = pecks[i]; k.t += dt; if (k.t > 0.5) { pecks.splice(i, 1); continue; }
          const p = pos(k); ctx.strokeStyle = `rgba(255,122,87,${1 - k.t * 2})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p.x, p.y, bs + k.t * 30, 0, 7); ctx.stroke();
        }
        if (!youHunt && (phase === "hunt" || birdPos.x < w + 30)) drawBird(birdPos.x, birdPos.y, reduced ? 0.5 : Math.sin(t * 18) * 0.5 + 0.5);

        // labels on the field
        ctx.fillStyle = "rgba(12,31,36,.72)"; ctx.beginPath(); ctx.roundRect(8, 8, 230, 40, 8); ctx.fill();
        text(ctx, `Generation ${gen}`, 18, 25, { size: 13, weight: 700 });
        const alive = pop.filter(b => b.alive).length;
        text(ctx, youHunt ? `You are the bird: tap beetles (${eatenThisGen.length}/${Math.max(3, Math.round(pred * N))})` : `${alive} beetles on ${shade(bark)} bark`, 18, 41, { size: 11, color: youHunt ? C.gold : C.dim });

        // ── panel
        const py = fieldH; ctx.fillStyle = C.bg; ctx.fillRect(0, py, w, h - py);
        // histogram of colour now
        const hx = 30, hw = Math.max(120, w * 0.34), hTop = py + 34, hh = h - hTop - 30;
        const bins = new Array(10).fill(0); pop.forEach(b => { if (b.alive || phase === "born") bins[Math.min(9, Math.floor(b.c * 10))]++; });
        const bmax = Math.max(12, ...bins);
        text(ctx, "beetle colours now", hx, py + 18, { size: 12, weight: 600 });
        const bw = hw / 10;
        bins.forEach((n, i) => {
          const bh = hh * n / bmax; ctx.fillStyle = col((i + 0.5) / 10); ctx.fillRect(hx + i * bw + 1, hTop + hh - bh, bw - 2, bh);
          ctx.strokeStyle = C.dim; ctx.lineWidth = 1; ctx.strokeRect(hx + i * bw + 1, hTop + hh - bh, bw - 2, bh);
        });
        ctx.strokeStyle = C.faint; ctx.beginPath(); ctx.moveTo(hx, hTop + hh); ctx.lineTo(hx + hw, hTop + hh); ctx.stroke();
        const bxm = hx + bark * hw; ctx.fillStyle = C.coral; ctx.beginPath(); ctx.moveTo(bxm, hTop + hh + 2); ctx.lineTo(bxm - 6, hTop + hh + 11); ctx.lineTo(bxm + 6, hTop + hh + 11); ctx.fill();
        text(ctx, "bark", bxm, hTop + hh + 23, { size: 10, color: C.coral, align: "center" });
        text(ctx, "pale", hx, hTop + hh + 23, { size: 10, color: C.dim });
        text(ctx, "sooty", hx + hw, hTop + hh + 23, { size: 10, color: C.dim, align: "right" });

        // mean colour over generations
        const gx = hx + hw + 46, gw = w - gx - 16, gTop = py + 34, gh = h - gTop - 30;
        if (gw > 60) {
          text(ctx, "average colour, generation by generation", gx, py + 18, { size: 12, weight: 600 });
          const grd = ctx.createLinearGradient(0, gTop, 0, gTop + gh); grd.addColorStop(0, col(0)); grd.addColorStop(1, col(1));
          ctx.fillStyle = grd; ctx.fillRect(gx - 12, gTop, 6, gh);
          ctx.strokeStyle = C.faint; ctx.strokeRect(gx, gTop, gw, gh);
          const n = Math.max(20, history.length), X = i => gx + gw * i / (n - 1), Y = v => gTop + gh * v;
          ctx.fillStyle = "rgba(255,207,90,.18)"; ctx.beginPath();
          history.forEach((p, i) => (i ? ctx.lineTo(X(i), Y(clamp(p.m - p.s, 0, 1))) : ctx.moveTo(X(i), Y(clamp(p.m - p.s, 0, 1)))));
          for (let i = history.length - 1; i >= 0; i--) ctx.lineTo(X(i), Y(clamp(history[i].m + history[i].s, 0, 1)));
          ctx.fill();
          ctx.strokeStyle = C.coral; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.5; ctx.beginPath();
          history.forEach((p, i) => (i ? ctx.lineTo(X(i), Y(p.bark)) : ctx.moveTo(X(i), Y(p.bark)))); ctx.lineTo(X(history.length - 1) + 8, Y(bark)); ctx.stroke(); ctx.setLineDash([]);
          ctx.strokeStyle = C.gold; ctx.lineWidth = 2.5; ctx.beginPath();
          history.forEach((p, i) => (i ? ctx.lineTo(X(i), Y(p.m)) : ctx.moveTo(X(i), Y(p.m)))); ctx.stroke();
          const lp = history[history.length - 1]; ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(X(history.length - 1), Y(lp.m), 4, 0, 7); ctx.fill();
          text(ctx, "beetles (mean ± spread)", gx + 6, gTop + gh - 6, { size: 10, color: C.gold });
          text(ctx, "bark", gx + gw - 4, gTop + 12, { size: 10, color: C.coral, align: "right" });
          text(ctx, "generations →", gx + gw, gTop + gh + 16, { size: 10, color: C.dim, align: "right" });
        }

        // readout
        const cs = pop.filter(b => b.alive).map(b => b.c), m = mean(cs), s = sd(cs), gap = bark - m;
        let msg = `Generation ${gen}: average beetle is ${shade(m)} (${m.toFixed(2)}) on ${shade(bark)} bark (${bark.toFixed(2)}). `;
        if (lastEat && lastEat.n) msg += `${lastEat.who} ate ${lastEat.n}; eaten beetles averaged ${lastEat.me.toFixed(2)}, survivors ${lastEat.ms.toFixed(2)}. `;
        if (youHunt && phase === "idle" && !eatenThisGen.length) msg += "Find and tap the beetles you can see. Which ones are hardest to spot? ";
        if (note && youHunt) { msg += note + " "; note = ""; }
        if (pred === 0) msg += "With no predator there is no selection: colours just wander a little by chance (drift and mutation).";
        else if (Math.abs(gap) < 0.1) msg += "The beetles now match the bark, so the bird finds few easy targets and the colours stay put.";
        else if (s < 0.025 && mu === 0) msg += "Stuck: everyone is the same colour and mutation is off, so selection has no variation to work with.";
        else msg += `They stand out, so the most visible get eaten first and the average creeps ${gap > 0 ? "darker" : "paler"} each generation.`;
        r.textContent = msg;
      };
    });
  },
};
