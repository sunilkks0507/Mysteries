import { stage2d, C, rnd, text, fmt, reduced } from "../kit.js";

// Modes: 0 monohybrid (complete dominance), 1 dihybrid, 2 incomplete dominance, 3 X-linked
const MODES = ["Colour", "Colour + shape", "Incomplete", "X-linked"];

const COL = { Y: "#ffcf5a", y: "#7fcf82", pale: "#ffeaa8", male: "#6fd3ff", fem: "#ff9ec7", aff: "#ff7a57" };

export default {
  id: "heredity",
  title: "Heredity & genetics",
  station: "molecule",
  hook: "A monk counting peas in a garden worked out the rules of inheritance before anyone had seen a gene.",
  analogy: "Think of each parent handing their child one card from a pair of cards. You cannot choose which card you give, and the child ends up with two. Some cards shout over others, so a loud card plus a quiet card looks exactly like two loud cards. The quiet card is still there, waiting to show up in a grandchild.",
  model: {
    title: "Pea breeder",
    try: "Pick each parent's genotype and watch the Punnett square fill in, then tap a square to see what that combination means. Press Breed 100 offspring to sample real random fertilisations and compare the counts you actually get with the expected 3:1 or 9:3:3:1. Breed again a few times: small samples wander a long way from the textbook ratio.",
  },
  levels: {
    explorer: {
      big: "You get one copy of each instruction from each parent, and some copies hide others.",
      body: [
        "Gregor Mendel grew about 28,000 pea plants in a monastery garden in the 1850s and 1860s and counted what came out. He noticed something strange. Cross a pure yellow-seed pea with a pure green-seed pea and every single child is yellow. The green seems to vanish. But let those children breed with each other and green comes back in about one plant in four.",
        "The explanation is that each plant carries two copies of the seed-colour instruction, one from each parent. The yellow version is dominant: if a plant has even one yellow copy, its seeds are yellow. Green is recessive, so it only shows when a plant has two green copies. A yellow plant can be secretly carrying green.",
        "We can predict the children with a little grid called a Punnett square. Write one parent's two copies across the top and the other parent's down the side, then fill in every combination. If both parents are Yy (one of each), you get YY, Yy, Yy and yy. Three of the four look yellow and one looks green, which is the famous three to one ratio. Real families are not that tidy, because every seed is a fresh roll of the dice.",
      ],
      words: [
        ["gene", "an instruction for one feature, like seed colour"],
        ["allele", "one version of a gene, like yellow or green"],
        ["dominant", "an allele that shows even when there is only one copy"],
        ["recessive", "an allele that only shows when there are two copies"],
        ["Punnett square", "a grid for working out all the combinations two parents can make"],
      ],
      quiz: [
        { q: "Two Yy pea plants are crossed. About what fraction of their seeds will be green?", options: ["One in four", "Half", "None"], answer: 0, why: "Only yy seeds are green, and yy turns up in one of the four Punnett square cells." },
        { q: "A yellow pea plant could have which genotypes?", options: ["Only YY", "YY or Yy", "Only yy"], answer: 1, why: "One dominant Y copy is enough for yellow, so a yellow plant may be YY or secretly Yy." },
      ],
    },
    builder: {
      big: "Mendel's two laws follow from how chromosomes behave in meiosis, and they let you predict ratios for one gene or two.",
      body: [
        "Mendel's law of segregation says the two alleles of a gene separate so that each gamete carries only one. His law of independent assortment says alleles of different genes sort independently of each other. Both fall out of meiosis: homologous chromosomes pair up and are pulled apart in meiosis I, and which member of each pair goes to which pole is random for each chromosome.",
        "That gives the standard ratios. A monohybrid cross Yy by Yy gives a 1:2:1 genotype ratio (YY:Yy:yy) and a 3:1 phenotype ratio. A dihybrid cross YyRr by YyRr gives sixteen equally likely combinations and a 9:3:3:1 phenotype ratio: nine yellow round, three yellow wrinkled, three green round, one green wrinkled. A test cross with a homozygous recessive partner reveals whether a dominant-looking individual is YY (all offspring dominant) or Yy (half recessive).",
        "Not all traits follow simple dominance. In incomplete dominance the heterozygote is intermediate, like pink snapdragons from red and white parents, so phenotypes come out 1:2:1 and match the genotypes. In codominance both alleles show fully, as in human AB blood type. Genes on the X chromosome behave differently again: a human male has only one X, so a single recessive allele, as in red-green colour blindness or haemophilia, shows up in him, which is why these conditions are much more common in males and pass from carrier mothers to sons.",
      ],
      words: [
        ["homozygous", "carrying two identical alleles of a gene"],
        ["heterozygous", "carrying two different alleles of a gene"],
        ["genotype", "which alleles an individual carries"],
        ["phenotype", "the observable trait that results"],
        ["test cross", "a cross with a homozygous recessive partner to reveal a hidden allele"],
      ],
      quiz: [
        { q: "What phenotype ratio does a YyRr by YyRr cross give, if the genes assort independently?", options: ["3:1", "9:3:3:1", "1:2:1"], answer: 1, why: "Sixteen equally likely gamete combinations group into four phenotypes in a 9:3:3:1 pattern." },
        { q: "Why is red-green colour blindness more common in males?", options: ["The allele is dominant in males", "Males have one X, so a single recessive allele is expressed", "The gene is on the Y chromosome"], answer: 1, why: "Males are hemizygous for X-linked genes: there is no second X to carry a working copy." },
      ],
    },
    scholar: {
      big: "Mendelian ratios are a special case; linkage, interaction between genes and many-gene traits all distort them in measurable ways.",
      body: [
        "Independent assortment fails for genes on the same chromosome. Recombination frequency between two loci, measured from the proportion of recombinant offspring in a test cross, estimates map distance in centimorgans (1 cM is about 1 percent recombinants), the basis of Sturtevant's 1913 linkage map of Drosophila. Beyond about 50 cM loci look unlinked. Whether a Mendelian expectation holds is tested with chi-square: for a 3:1 expectation with one degree of freedom, chi-square above 3.84 rejects the model at p = 0.05.",
        "Genes also interact. Epistasis means one locus masks another: in Labrador coat colour, ee at MC1R hides whatever B locus alleles are present, giving 9:3:4 rather than 9:3:3:1. Complementation gives 9:7, duplicate dominant genes give 15:1. Pleiotropy is the reverse, one gene affecting many traits, as in the many effects of a single sickle cell allele. Penetrance (what fraction of carriers show the trait) and expressivity (how strongly) further blur the link between genotype and phenotype, and imprinting, mitochondrial inheritance and anticipation in triplet repeat disorders all break classical pedigree expectations.",
        "Most variation that matters is quantitative. Fisher's 1918 infinitesimal model showed that many small additive loci produce a continuous, roughly normal distribution, reconciling Mendelism with biometry. Narrow-sense heritability h squared is the fraction of phenotypic variance explained by additive genetic variance, estimated from twin, pedigree or SNP data, and it is a population statistic, not a property of an individual. The breeder's equation R = h squared times S predicts response to selection, the backbone of plant and animal breeding.",
      ],
      words: [
        ["recombination frequency", "the fraction of offspring with a new combination of linked alleles, used to map genes"],
        ["epistasis", "an allele at one locus masking the effect of another locus"],
        ["penetrance", "the fraction of individuals with a genotype who show the trait"],
        ["heritability", "the proportion of trait variance in a population due to genetic variance"],
        ["breeder's equation", "R = h squared times S, the predicted response to selection"],
      ],
      quiz: [
        { q: "A dihybrid test cross gives 12 percent recombinant offspring. How far apart are the loci?", options: ["About 12 centimorgans", "About 50 centimorgans", "They are unlinked"], answer: 0, why: "Recombination frequency in percent approximates map distance in centimorgans over short intervals." },
        { q: "A 9:3:4 ratio in a dihybrid cross most likely indicates", options: ["Incomplete dominance", "Recessive epistasis, one locus masking the other", "A lethal allele"], answer: 1, why: "When a homozygous recessive genotype at one locus hides the second locus, two classes merge and 9:3:3:1 collapses to 9:3:4." },
      ],
    },
    frontier: {
      big: "Biobank-scale genetics can now predict some traits statistically, but prediction travels badly between populations and explains far less than it correlates with.",
      body: [
        "Scale arrived first. UK Biobank completed whole-genome sequencing of all 500,000 participants, released to researchers from late 2023, and the All of Us Research Program published short-read genomes for about 245,000 diverse participants in Nature in February 2024. These cohorts turn genome-wide association studies into variant catalogues with hundreds of thousands of associations, and support rare-variant burden tests that implicate specific genes rather than anonymous loci.",
        "Polygenic scores sum thousands of small effects, and their limits are now well characterised. Alicia Martin, Mark Daly and colleagues showed in 2019 that scores trained in European-ancestry cohorts lose much of their accuracy in African-ancestry individuals, because allele frequencies, linkage patterns and environments differ. Within-family studies show that part of a score's apparent predictive power comes from population structure and indirect genetic effects from parents rather than from an individual's own alleles. Scores can be useful for stratifying risk across a population while being weak predictors for any one person, a distinction that marketing often blurs.",
        "That tension is sharpest in reproduction. Companies including Orchid and Genomic Prediction market polygenic screening of IVF embryos; a 2021 New England Journal of Medicine analysis by Turley and colleagues, and later statements from professional societies, concluded the expected gains are small, hard to interpret and ethically fraught, since siblings share so much genome that scores barely distinguish them. Meanwhile functional genetics is attacking the interpretation problem directly: saturation genome editing, pioneered by Gregory Findlay and Jay Shendure for BRCA1 in 2018 and extended to further genes through the Atlas of Variant Effects, measures the effect of essentially every possible variant in a gene and is already reclassifying variants of uncertain significance in the clinic.",
      ],
      words: [
        ["polygenic score", "a weighted sum of many small-effect variants used to estimate trait risk"],
        ["portability", "how well a score trained in one population predicts in another"],
        ["within-family design", "comparing siblings to remove population structure and parental effects"],
        ["saturation genome editing", "measuring the function of every possible variant in a gene experimentally"],
      ],
      quiz: [
        { q: "Why do polygenic scores lose accuracy outside the population they were trained in?", options: ["The underlying biology is different in each population", "Allele frequencies, linkage patterns and environments differ, so tag SNPs predict poorly", "The scores use too few variants"], answer: 1, why: "GWAS variants are usually tags for causal variants, and tagging depends on local linkage disequilibrium, which varies between populations." },
        { q: "What does saturation genome editing provide for clinical genetics?", options: ["Measured functional effects for nearly every possible variant in a gene", "A cheaper way to sequence whole genomes", "A method to edit variants out of patients"], answer: 0, why: "It supplies experimental evidence that can reclassify variants of uncertain significance." },
      ],
      open: [
        "How can polygenic prediction be made to work equally well across ancestries without simply re-running every study in every population?",
        "How much of estimated heritability is due to direct effects of an individual's own alleles rather than parental and population-level effects?",
        "Which of the hundreds of thousands of GWAS associations act through which genes, in which cell types?",
      ],
    },
  },
  sources: [
    ["Biology 2e, Chapter 12: Mendel's Experiments and Heredity — OpenStax, 2018", "https://openstax.org/books/biology-2e/pages/12-introduction"],
    ["Classical genetics — Khan Academy", "https://www.khanacademy.org/science/biology/classical-genetics"],
    ["Polygenic Risk Scores — National Human Genome Research Institute", "https://www.genome.gov/Health/Genomics-and-Medicine/Polygenic-risk-scores"],
    ["Martin et al., Clinical use of current polygenic risk scores may exacerbate health disparities — Nature Genetics, 2019", "https://doi.org/10.1038/s41588-019-0379-x"],
    ["All of Us Research Program Genomics Investigators, Genomic data in the All of Us Research Program — Nature, 2024", "https://doi.org/10.1038/s41586-023-06957-x"],
    ["Turley et al., Problems with Using Polygenic Scores to Select Embryos — NEJM, 2021", "https://doi.org/10.1056/NEJMsr2105065"],
    ["Findlay et al., Accurate classification of BRCA1 variants with saturation genome editing — Nature, 2018", "https://doi.org/10.1038/s41586-018-0461-z"],
  ],

  visual(host) {
    return stage2d(host, api => {
      const { ctx, ui } = api;

      // ── state
      let mode = 0;
      const gt = { p1c: 1, p2c: 1, p1s: 1, p2s: 1, mum: 1, dad: 0 }; // index into option lists
      const COLG = ["YY", "Yy", "yy"], SHG = ["RR", "Rr", "rr"];
      const MUM = ["XA XA", "XA Xa", "Xa Xa"], DAD = ["XA Y", "Xa Y"];
      let offspring = [];     // {ph, geno}
      let target = 0;         // how many are revealed (animation)
      let picked = null;      // {r,c}
      let cells = [];         // punnett cells
      let rowLab = [], colLab = [];
      let geom = null;

      // ── segmented control helper (so groups can be shown/hidden per mode)
      function seg(name, labels, on, start = 0) {
        const wrap = document.createElement("div"); wrap.className = "sl";
        const sp = document.createElement("span"); sp.textContent = name; wrap.append(sp);
        const g = document.createElement("div"); g.className = "seg"; g.setAttribute("role", "radiogroup");
        const bs = labels.map((l, i) => {
          const b = document.createElement("button"); b.textContent = l; b.setAttribute("role", "radio");
          b.onclick = () => set(i); g.append(b); return b;
        });
        function set(i) { bs.forEach((b, j) => b.setAttribute("aria-checked", i === j)); on(i); }
        wrap.append(g); ui.el.append(wrap); set(start);
        return { set, show: v => { wrap.style.display = v ? "" : "none"; } };
      }

      const reset = () => { offspring = []; target = 0; picked = null; buildPunnett(); };

      // ── genetics
      const gametesOf = g => {           // g like "Yy" or "XA Xa"
        if (g.includes(" ")) return g.split(" ");
        return [g[0], g[1]];
      };
      function parents() {
        if (mode === 3) return [MUM[gt.mum], DAD[gt.dad]];
        if (mode === 1) return [COLG[gt.p1c] + SHG[gt.p1s], COLG[gt.p2c] + SHG[gt.p2s]];
        return [COLG[gt.p1c], COLG[gt.p2c]];
      }
      function gametes(p) {
        if (mode === 1) {
          const c = [p[0], p[1]], s = [p[2], p[3]];
          const out = [];
          for (const a of c) for (const b of s) out.push(a + b);
          return out;
        }
        return gametesOf(p);
      }
      function combine(g1, g2) {
        if (mode === 1) {
          const c = [g1[0], g2[0]].sort().join("");
          const s = [g1[1], g2[1]].sort().join("");
          return c + s;
        }
        if (mode === 3) return [g1, g2].sort().join(" ");
        return [g1, g2].sort().join("");
      }
      // phenotype label + colour for a genotype
      function pheno(g) {
        if (mode === 3) {
          const male = g.includes("Y");
          if (male) return g.includes("Xa") ? { k: "affected male", col: COL.aff, male: true, carrier: false }
                                            : { k: "unaffected male", col: COL.male, male: true, carrier: false };
          const n = (g.match(/Xa/g) || []).length;
          if (n === 2) return { k: "affected female", col: COL.aff, male: false, carrier: false };
          if (n === 1) return { k: "carrier female", col: COL.pale, male: false, carrier: true };
          return { k: "unaffected female", col: COL.fem, male: false, carrier: false };
        }
        if (mode === 2) {
          if (g === "YY") return { k: "yellow", col: COL.Y };
          if (g === "yy") return { k: "green", col: COL.y };
          return { k: "pale green-yellow", col: COL.pale };
        }
        if (mode === 1) {
          const yel = g[0] === "Y" || g[1] === "Y";
          const round = g[2] === "R" || g[3] === "R";
          return { k: (yel ? "yellow " : "green ") + (round ? "round" : "wrinkled"), col: yel ? COL.Y : COL.y, wrinkled: !round };
        }
        return g.includes("Y") ? { k: "yellow", col: COL.Y } : { k: "green", col: COL.y };
      }

      let expected = [];   // [{k, col, frac}]
      function buildPunnett() {
        const [p1, p2] = parents();
        rowLab = gametes(p1); colLab = gametes(p2);
        cells = rowLab.map(a => colLab.map(b => combine(a, b)));
        const tally = new Map();
        const n = rowLab.length * colLab.length;
        for (const row of cells) for (const g of row) {
          const ph = pheno(g);
          const e = tally.get(ph.k) || { k: ph.k, col: ph.col, wrinkled: ph.wrinkled, male: ph.male, carrier: ph.carrier, n: 0 };
          e.n++; tally.set(ph.k, e);
        }
        expected = [...tally.values()].map(e => ({ ...e, frac: e.n / n })).sort((a, b) => b.frac - a.frac);
      }

      function breed(n = 100) {
        const [p1, p2] = parents();
        const g1 = gametes(p1), g2 = gametes(p2);
        offspring = [];
        for (let i = 0; i < n; i++) {
          const a = g1[Math.floor(Math.random() * g1.length)];
          const b = g2[Math.floor(Math.random() * g2.length)];
          const geno = combine(a, b);
          offspring.push({ geno, ph: pheno(geno) });
        }
        target = reduced ? n : 0;
      }

      // ── controls
      let sc1, sc2, ss1, ss2, sm, sd;
      function applyMode() {
        if (!sc1) return;
        sc1.show(mode !== 3); sc2.show(mode !== 3);
        ss1.show(mode === 1); ss2.show(mode === 1);
        sm.show(mode === 3); sd.show(mode === 3);
      }
      seg("Trait", MODES, i => { mode = i; applyMode(); reset(); }, 0);
      sc1 = seg("Parent 1 colour", COLG, i => { gt.p1c = i; reset(); }, 1);
      sc2 = seg("Parent 2 colour", COLG, i => { gt.p2c = i; reset(); }, 1);
      ss1 = seg("Parent 1 shape", SHG, i => { gt.p1s = i; reset(); }, 1);
      ss2 = seg("Parent 2 shape", SHG, i => { gt.p2s = i; reset(); }, 1);
      sm = seg("Mother", MUM, i => { gt.mum = i; reset(); }, 1);
      sd = seg("Father", DAD, i => { gt.dad = i; reset(); }, 0);
      ui.button("Breed 100 offspring", () => breed(100));
      ui.button("Clear", () => { offspring = []; target = 0; });
      const read = ui.readout();
      applyMode();
      buildPunnett();

      // ── drawing helpers
      function pea(x, y, r, col, wrinkled) {
        ctx.fillStyle = col; ctx.beginPath();
        if (wrinkled) {
          for (let a = 0; a <= 32; a++) {
            const th = a / 32 * Math.PI * 2, rr = r * (1 + 0.17 * Math.sin(th * 7));
            const px = x + Math.cos(th) * rr, py = y + Math.sin(th) * rr;
            a ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
          }
        } else ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      function person(x, y, r, o) {
        ctx.fillStyle = o.ph.col; ctx.strokeStyle = "rgba(243,236,224,.5)"; ctx.lineWidth = 1;
        ctx.beginPath();
        if (o.ph.male) ctx.rect(x - r, y - r, r * 2, r * 2); else ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      }

      api.onDown = m => {
        if (!geom) return;
        const { gx, gy, cw, ch, nc, nr } = geom;
        const c = Math.floor((m.x - gx) / cw), r = Math.floor((m.y - gy) / ch);
        picked = (c >= 0 && c < nc && r >= 0 && r < nr) ? { r, c } : null;
      };

      function sentence() {
        const [p1, p2] = parents();
        const exp = expected.map(e => `${e.k} ${(e.frac * 100).toFixed(0)}%`).join(", ");
        let s = `Cross ${p1} x ${p2}. Expected: ${exp}.`;
        if (picked && cells[picked.r]) {
          const g = cells[picked.r][picked.c];
          s += ` Selected square: ${rowLab[picked.r]} gamete meets ${colLab[picked.c]} gamete, giving ${g}, which looks ${pheno(g).k}.`;
        }
        const shown = Math.floor(target);
        if (shown > 0) {
          const counts = new Map();
          for (let i = 0; i < shown; i++) counts.set(offspring[i].ph.k, (counts.get(offspring[i].ph.k) || 0) + 1);
          s += ` Observed in ${fmt(shown)} offspring: ` + expected.map(e => `${e.k} ${counts.get(e.k) || 0}`).join(", ") + ".";
          if (shown >= offspring.length) s += " Breed again: the counts will not repeat exactly, because each fertilisation is independent.";
        } else s += " Press Breed 100 offspring to sample real random fertilisations.";
        return s;
      }

      return (t, dt) => {
        const w = api.w, h = api.h;
        ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
        if (offspring.length && target < offspring.length) target = Math.min(offspring.length, target + dt * 90);

        const pad = 14;
        const nr = rowLab.length, nc = colLab.length;
        const topH = Math.min(h * 0.52, w * 0.52);
        const side = Math.min(topH - 34, w * 0.46 - 40);
        const gx = pad + 26, gy = pad + 26, cw = side / nc, ch = side / nr;
        geom = { gx, gy, cw, ch, nc, nr };

        // Punnett square
        text(ctx, "Punnett square", pad, pad + 10, { size: 12, color: C.dim });
        ctx.strokeStyle = C.faint; ctx.lineWidth = 1;
        const lsz = nc > 2 ? 10 : 13;
        for (let c = 0; c < nc; c++) text(ctx, colLab[c], gx + cw * (c + 0.5), gy - 6, { size: lsz, align: "center", color: C.sky, weight: 700 });
        for (let r = 0; r < nr; r++) text(ctx, rowLab[r], gx - 6, gy + ch * (r + 0.5), { size: lsz, align: "right", color: C.pink, weight: 700, base: "middle" });
        for (let r = 0; r < nr; r++) for (let c = 0; c < nc; c++) {
          const g = cells[r][c], ph = pheno(g);
          const x = gx + c * cw, y = gy + r * ch;
          ctx.fillStyle = ph.col; ctx.globalAlpha = 0.22; ctx.fillRect(x, y, cw - 1, ch - 1); ctx.globalAlpha = 1;
          if (picked && picked.r === r && picked.c === c) {
            ctx.strokeStyle = C.gold; ctx.lineWidth = 2.5; ctx.strokeRect(x + 1, y + 1, cw - 3, ch - 3); ctx.lineWidth = 1;
          } else { ctx.strokeStyle = C.faint; ctx.strokeRect(x, y, cw - 1, ch - 1); }
          text(ctx, g, x + cw / 2, y + ch / 2, { size: nc > 2 ? 11 : 15, align: "center", base: "middle", weight: 700, color: C.ink });
        }
        text(ctx, "tap a square", gx, gy + side + 14, { size: 11, color: C.dim });

        // expected vs observed bars
        const bx = gx + side + 30, bw = Math.max(70, w - bx - pad);
        text(ctx, "expected (bar) vs observed (dot)", bx, pad + 10, { size: 12, color: C.dim });
        const shown = Math.floor(target);
        const counts = new Map();
        for (let i = 0; i < shown; i++) counts.set(offspring[i].ph.k, (counts.get(offspring[i].ph.k) || 0) + 1);
        expected.forEach((e, i) => {
          const y = pad + 30 + i * 30;
          ctx.fillStyle = e.col; ctx.globalAlpha = 0.5;
          ctx.fillRect(bx, y, bw * e.frac, 11); ctx.globalAlpha = 1;
          ctx.strokeStyle = C.faint; ctx.strokeRect(bx, y, bw, 11);
          if (shown) {
            const obs = (counts.get(e.k) || 0) / shown;
            ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(bx + bw * obs, y + 5.5, 4, 0, Math.PI * 2); ctx.fill();
          }
          text(ctx, `${e.k}  ${e.n}/${nr * nc}${shown ? "  ->  " + (counts.get(e.k) || 0) : ""}`, bx, y + 24, { size: 11.5, color: C.dim });
        });

        // field of offspring
        const fy = Math.max(gy + side + 24, pad + 30 + expected.length * 30 + 10);
        text(ctx, offspring.length ? `${fmt(shown)} offspring` : "no offspring yet", pad, fy + 10, { size: 12, color: C.dim });
        const cols = 20, rows = 5;
        const availW = w - pad * 2, availH = Math.max(40, h - fy - 28);
        const step = Math.min(availW / cols, availH / rows);
        const r0 = step * 0.36;
        for (let i = 0; i < shown; i++) {
          const o = offspring[i];
          const x = pad + (i % cols) * step + step / 2, y = fy + 24 + Math.floor(i / cols) * step + step / 2;
          if (y > h - 2) break;
          if (mode === 3) person(x, y, r0, o);
          else pea(x, y, r0, o.ph.col, o.ph.wrinkled);
          if (mode === 3 && o.ph.carrier) { ctx.fillStyle = COL.aff; ctx.beginPath(); ctx.arc(x, y, r0 * 0.45, 0, Math.PI * 2); ctx.fill(); }
        }
        if (mode === 3) text(ctx, "square = male, circle = female, orange = affected, dot = carrier", pad, h - 6, { size: 11, color: C.dim });

        read.textContent = sentence();
      };
    });
  },
};
