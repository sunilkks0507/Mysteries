import { stage3d, C, rnd, clamp, reduced } from "../kit.js";

// ── The standard genetic code (NCBI translation table 1), indexed with base order T,C,A,G.
const CODE = "FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG";
const B4 = { T: 0, C: 1, A: 2, G: 3 };
const AA3 = {
  F: "Phe", L: "Leu", S: "Ser", Y: "Tyr", C: "Cys", W: "Trp", P: "Pro", H: "His",
  Q: "Gln", R: "Arg", I: "Ile", M: "Met", T: "Thr", N: "Asn", K: "Lys", V: "Val",
  A: "Ala", D: "Asp", E: "Glu", G: "Gly", "*": "STOP",
};
const PAIR = { A: "T", T: "A", G: "C", C: "G" };
const BASE_COL = { A: "#ffcf5a", T: "#6fd3ff", G: "#8be08b", C: "#ff7a57" };

function aaOf(codon) {
  if (codon.length !== 3) return null;
  let i = 0;
  for (const ch of codon) { const v = B4[ch]; if (v === undefined) return null; i = i * 4 + v; }
  return CODE[i];
}
// Translate the coding strand: start at the first ATG, stop at the first stop codon.
function translate(seq) {
  const start = seq.indexOf("ATG");
  const out = { start, codons: [], aas: [], stopped: false };
  if (start < 0) return out;
  for (let i = start; i + 3 <= seq.length; i += 3) {
    const c = seq.slice(i, i + 3), a = aaOf(c);
    if (!a) break;
    out.codons.push(c); out.aas.push(a);
    if (a === "*") { out.stopped = true; break; }
  }
  return out;
}
const proteinString = tr => tr.aas.filter(a => a !== "*").map(a => AA3[a]).join("-") || "(none)";

const DEMO_GENES = [
  "ATGGCTAGCAAAGGTTTCTGCGACTAA",
  "ATGGTGCATCTGACTCCTGAGGAGAAGTCTTAA",      // start of human beta-globin (HBB) coding sequence
  "ATGTTCGGCCTGAAACACTGGTCCTGCTAG",
  "ATGAAGACCGCTTATATCGCTAAGCAGCGTCAGATTTAA",
];

export default {
  id: "dna-genes",
  title: "DNA & genes",
  station: "molecule",
  hook: "Every cell in you carries a two-metre-long instruction tape written in only four letters.",
  analogy: "DNA is a twisted ladder where each rung is a pair of letters. A gene is one recipe written on that tape, and the cell copies out the recipe onto a short note (messenger RNA) before a kitchen machine (the ribosome) reads the note three letters at a time and strings beads together in that order. The beads are amino acids, the finished string is a protein.",
  model: {
    title: "Read your own gene",
    try: "Add bases with the A, T, G and C buttons or press Random gene, then drag to spin the helix. Press Read it to watch the gene copied into mRNA and translated, and notice that reading only starts at the first AUG and ends at a stop codon. Press Mutate one base and see whether the protein shrugs it off (silent), swaps one amino acid (missense) or ends early (nonsense).",
  },
  levels: {
    explorer: {
      big: "DNA is a long chemical message written with four letters, and a gene is one sentence in it that tells the cell how to build one thing.",
      body: [
        "Unwind the DNA from a single human cell and it would stretch about two metres, yet it fits inside a nucleus you cannot see. DNA looks like a ladder that has been twisted into a spiral, a shape called a double helix. The two long sides are made of sugar and phosphate, like the rails of the ladder. The rungs are pairs of chemical letters: A, T, G and C.",
        "The letters always pair up the same way. A sits opposite T, and G sits opposite C. That is why DNA can be copied so neatly: split the ladder down the middle and each half tells you exactly how to rebuild the other half. It is the reason you can inherit a copy of your parents' instructions.",
        "A gene is a stretch of those letters that spells out one recipe, usually for a protein. Proteins do almost everything: they digest your food, carry oxygen in your blood, and make up your hair and muscles. To use a gene, the cell copies it into a short message called RNA, then reads the message three letters at a time. Each group of three names one amino acid, and the amino acids clip together into a protein.",
      ],
      words: [
        ["DNA", "the long chemical that stores life's instructions"],
        ["base", "one of the four letters of DNA: A, T, G or C"],
        ["double helix", "the twisted-ladder shape of DNA"],
        ["gene", "a stretch of DNA that spells out one recipe, usually for a protein"],
        ["protein", "the working molecule a gene tells the cell to build"],
      ],
      quiz: [
        { q: "If one side of a DNA rung is G, what sits opposite it?", options: ["A", "C", "T"], answer: 1, why: "G always pairs with C, and A always pairs with T." },
        { q: "How many DNA letters does the cell read to name one amino acid?", options: ["Three", "One", "Ten"], answer: 0, why: "Letters are read in groups of three, called codons; each codon names one amino acid or says stop." },
      ],
    },
    builder: {
      big: "Genes are transcribed into messenger RNA and translated by ribosomes through a triplet code that is nearly the same in every living thing.",
      body: [
        "Each strand of DNA is a chain of nucleotides: a deoxyribose sugar, a phosphate and one of four bases. The two strands run in opposite directions, one 5' to 3' and the other 3' to 5', held together by hydrogen bonds between the bases. A and T share two hydrogen bonds, G and C share three, which is why GC-rich DNA needs a higher temperature to melt apart. A full turn of the helix is about 10.5 base pairs and 3.4 nanometres long.",
        "To express a gene, RNA polymerase opens the helix and builds a messenger RNA copy of the template strand, so the mRNA matches the coding strand with U in place of T. In eukaryotes the first transcript gets a 5' cap, a poly-A tail, and has its introns spliced out. The mRNA then leaves the nucleus and meets a ribosome, which reads it in codons of three bases. Translation begins at the first AUG (coding for methionine) and runs until it reaches UAA, UAG or UGA, the three stop codons.",
        "Sixty-four codons encode only twenty amino acids plus stop, so the code is redundant: leucine, serine and arginine each have six codons. Most of that redundancy sits in the third base, which is why a change there is often silent. Change a base in the first or second position and you usually swap one amino acid (a missense mutation). Turn a codon into a stop (a nonsense mutation) and the protein is cut short, which is usually far worse. Sickle cell disease comes from a single missense change, GAG to GTG, in the sixth codon of the beta-globin gene.",
      ],
      words: [
        ["nucleotide", "one sugar plus phosphate plus base, the building block of DNA and RNA"],
        ["codon", "a group of three mRNA bases that names one amino acid or stop"],
        ["transcription", "copying a gene's DNA into messenger RNA"],
        ["translation", "a ribosome reading mRNA codons and building a protein"],
        ["missense mutation", "a base change that swaps one amino acid for another"],
      ],
      quiz: [
        { q: "Why does a change in the third base of a codon often have no effect on the protein?", options: ["Ribosomes skip the third base", "The genetic code is redundant, so many third-base changes name the same amino acid", "The third base is never transcribed"], answer: 1, why: "Sixty-four codons cover twenty amino acids, and the redundancy is concentrated in the third position." },
        { q: "Which of these is a stop codon in mRNA?", options: ["AUG", "UGG", "UAG"], answer: 2, why: "UAA, UAG and UGA are stops; AUG is start (methionine) and UGG is tryptophan." },
      ],
    },
    scholar: {
      big: "A gene is a regulated unit of information, and most of what a genome does is control when and where its sequences are read.",
      body: [
        "Watson and Crick's 1953 structure explained replication, but the code itself had to be cracked experimentally. Nirenberg and Matthaei's 1961 poly-U experiment produced polyphenylalanine, assigning UUU to phenylalanine, and Khorana's synthetic copolymers plus Nirenberg and Leder's triplet-binding assay finished the table by 1966. Crick's wobble hypothesis explained the redundancy: non-standard pairing at the third codon position lets one tRNA read several codons, so cells need around 40 tRNAs rather than 61.",
        "Transcription is where most regulation happens. Promoters position RNA polymerase II with general transcription factors; enhancers can sit hundreds of kilobases away and loop to their target within a topologically associating domain, with CTCF and cohesin setting the boundaries. Chromatin state (nucleosome positioning, histone marks such as H3K27ac on active enhancers, and DNA methylation at CpG islands) gates access. Alternative splicing then multiplies output: most human multi-exon genes are alternatively spliced, so roughly 20,000 protein-coding genes yield a far larger proteome.",
        "The protein-coding fraction of the human genome is only about 1.5 percent. ENCODE reported biochemical activity across most of the genome, though how much of that is functional under selection is contested; comparative genomics suggests on the order of 5 to 10 percent is constrained. Much of the rest is transposable element derived, including about a million Alu copies. Non-coding RNAs (microRNAs, long non-coding RNAs such as XIST) add further layers, and ribosome profiling keeps finding translated short open reading frames once dismissed as noise.",
      ],
      words: [
        ["wobble", "loose pairing at the third codon base that lets one tRNA read several codons"],
        ["enhancer", "a distant regulatory DNA element that boosts transcription of its target gene"],
        ["topologically associating domain", "a self-interacting genome region that keeps enhancers with the right promoters"],
        ["alternative splicing", "joining exons in different combinations to make several mRNAs from one gene"],
        ["ribosome profiling", "sequencing ribosome-protected mRNA fragments to see what is actually translated"],
      ],
      quiz: [
        { q: "What did the 1961 poly-U experiment establish?", options: ["That UUU codes for phenylalanine", "That DNA is a double helix", "That introns are spliced out of pre-mRNA"], answer: 0, why: "Nirenberg and Matthaei translated a poly-U template into polyphenylalanine, the first codon assignment." },
        { q: "Roughly what fraction of the human genome codes for protein?", options: ["About 1.5 percent", "About 25 percent", "About 60 percent"], answer: 0, why: "Exons of protein-coding genes make up roughly 1.5 percent; the rest is regulatory, repetitive or non-coding RNA." },
      ],
    },
    frontier: {
      big: "The reference genome has become a graph of many genomes, and sequence-trained AI models are starting to predict and design what DNA does.",
      body: [
        "The human reference was only finished recently. The Telomere-to-Telomere consortium published the first gapless human genome, T2T-CHM13, in Science in April 2022 (Sergey Nurk, Karen Miga, Adam Phillippy and colleagues), adding about 200 million bases including centromeric satellite arrays and the short arms of the acrocentric chromosomes. In May 2023 the Human Pangenome Reference Consortium (Wen-Wei Liao, Ting Wang, Benedict Paten and colleagues) published a draft pangenome built from 47 diverse individuals as a graph rather than a single linear string, recovering structural variation that a linear reference hides. A Y chromosome assembly followed in 2023, and the consortium continues toward hundreds of haplotypes.",
        "Genome-scale machine learning is the other fast-moving front. Arc Institute's Evo 2 (Garyk Brixi, Matthew Durrant, Patrick Hsu, Brian Hie and colleagues, released February 2025) was trained on roughly 9 trillion nucleotides across all domains of life with a context window up to a million bases, and can score variants, including BRCA1 missense variants, without task-specific training. DeepMind's AlphaMissense (2023) classified most possible human missense variants, and AlphaGenome (2025) predicts regulatory tracks from long sequence inputs. These models are useful rankers, but their predictions of regulatory effect still need wet-lab validation, and benchmark leakage is a live concern.",
        "Function is being read out at scale too. Massively parallel reporter assays and CRISPR interference screens such as the ENCODE4 and Perturb-seq efforts map enhancers to genes directly rather than by proximity. Long-read sequencing (PacBio HiFi, Oxford Nanopore) now resolves full-length isoforms and reads DNA methylation off the same molecule, and nanopore sequencing has been used for sub-eight-hour diagnostic genomes in critically ill newborns. The gap between cataloguing variants and explaining them remains the central problem: most genome-wide association hits lie in non-coding DNA with no confirmed target gene.",
      ],
      words: [
        ["telomere-to-telomere assembly", "a chromosome sequence with no gaps, from one end to the other"],
        ["pangenome", "a reference built as a graph of many genomes rather than one linear sequence"],
        ["genome language model", "an AI model trained on raw DNA sequence to predict or generate genomic function"],
        ["massively parallel reporter assay", "testing thousands of candidate regulatory sequences for activity in one experiment"],
      ],
      quiz: [
        { q: "What did T2T-CHM13 (2022) add that earlier human references lacked?", options: ["The first protein-coding gene catalogue", "About 200 million bases, including centromeric satellite DNA", "The first sequence of the mitochondrial genome"], answer: 1, why: "Long reads closed the remaining gaps, mostly highly repetitive regions that short reads could not assemble." },
        { q: "Why is a pangenome represented as a graph?", options: ["Because a graph stores multiple alternative paths through the sequence", "Because graphs compress DNA better than text", "Because RNA folds into graph-like structures"], answer: 0, why: "A graph lets insertions, deletions and divergent haplotypes coexist as alternative paths instead of being forced onto one linear reference." },
      ],
      open: [
        "Can a model predict, from sequence alone, which non-coding variants change gene expression in a given cell type?",
        "How much of the non-coding genome is functional in the sense of being under selection, rather than merely biochemically active?",
        "How should clinical genomics report the millions of variants of uncertain significance that sequencing keeps producing?",
      ],
    },
  },
  sources: [
    ["Biology 2e, Chapter 14: DNA Structure and Function — OpenStax, 2018", "https://openstax.org/books/biology-2e/pages/14-introduction"],
    ["Gene expression and the central dogma — Khan Academy", "https://www.khanacademy.org/science/biology/gene-expression-central-dogma"],
    ["Molecular Biology of the Cell, 4th ed. — NCBI Bookshelf", "https://www.ncbi.nlm.nih.gov/books/NBK21054/"],
    ["Nurk et al., The complete sequence of a human genome — Science, 2022", "https://doi.org/10.1126/science.abj6987"],
    ["Liao et al., A draft human pangenome reference — Nature, 2023", "https://doi.org/10.1038/s41586-023-05896-x"],
    ["Cheng et al., Accurate proteome-wide missense variant effect prediction with AlphaMissense — Science, 2023", "https://doi.org/10.1126/science.adg7492"],
    ["AI can now model and design the genetic code for all domains of life with Evo 2 — Arc Institute, 2025", "https://arcinstitute.org/news/evo2"],
  ],

  visual(host) {
    return stage3d(host, api => {
      const { THREE, scene, controls, renderer, ui } = api;
      controls.autoRotateSpeed = 0.7;

      // ── letter sprites (one canvas texture per base, reused)
      const texCache = {};
      function letterTex(ch, col) {
        const k = ch + col; if (texCache[k]) return texCache[k];
        const c = document.createElement("canvas"); c.width = c.height = 64;
        const x = c.getContext("2d");
        x.font = "bold 44px system-ui, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle";
        x.fillStyle = col; x.fillText(ch, 32, 34);
        const t = new THREE.CanvasTexture(c); texCache[k] = t; return t;
      }
      function sprite(ch, col, scale = 0.7) {
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: letterTex(ch, col), transparent: true, depthWrite: false }));
        s.scale.setScalar(scale); return s;
      }

      const MAXLEN = 42, R = 1.55, RISE = 0.44, TWIST = (Math.PI * 2) / 10.5;
      let seq = DEMO_GENES[0].split("");
      let helix = new THREE.Group(); scene.add(helix);
      let rungs = [];           // { group, mesh[], i }
      let reading = -1;         // -1 idle, else progress in base units
      let flash = -1, flashT = 0;
      const polymerase = new THREE.Mesh(
        new THREE.TorusGeometry(R + 0.42, 0.14, 10, 40),
        new THREE.MeshStandardMaterial({ color: C.gold, emissive: C.gold, emissiveIntensity: 0.5, transparent: true, opacity: 0.9 })
      );
      polymerase.rotation.x = Math.PI / 2; polymerase.visible = false; scene.add(polymerase);

      const yOf = i => (i - (seq.length - 1) / 2) * RISE;

      function clearHelix() {
        helix.traverse(o => { o.geometry?.dispose?.(); if (o.material && o.material !== undefined) o.material.dispose?.(); });
        scene.remove(helix); helix = new THREE.Group(); scene.add(helix); rungs = [];
      }

      function build() {
        clearHelix();
        const n = seq.length;
        const backMat = [new THREE.MeshStandardMaterial({ color: "#9fc4ff", roughness: 0.5 }),
                         new THREE.MeshStandardMaterial({ color: "#ffb0c8", roughness: 0.5 })];
        // sugar-phosphate backbones as tubes through the two strands
        for (let s = 0; s < 2; s++) {
          const pts = [];
          for (let i = 0; i < n; i++) {
            const a = i * TWIST + (s ? Math.PI : 0);
            pts.push(new THREE.Vector3(Math.cos(a) * R, yOf(i), Math.sin(a) * R));
          }
          if (pts.length < 2) pts.push(pts[0].clone().add(new THREE.Vector3(0, RISE, 0)));
          const curve = new THREE.CatmullRomCurve3(pts);
          helix.add(new THREE.Mesh(new THREE.TubeGeometry(curve, Math.max(16, n * 6), 0.15, 10), backMat[s]));
          // phosphate beads
          for (let i = 0; i < n; i++) {
            const b = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 8), backMat[s]);
            b.position.copy(pts[i]); helix.add(b);
          }
        }
        // base pairs
        for (let i = 0; i < n; i++) {
          const base = seq[i], comp = PAIR[base];
          const a = i * TWIST, y = yOf(i);
          const p1 = new THREE.Vector3(Math.cos(a) * R, y, Math.sin(a) * R);
          const p2 = new THREE.Vector3(-Math.cos(a) * R, y, -Math.sin(a) * R);
          const g = new THREE.Group(); const parts = [];
          for (const [p, ch] of [[p1, base], [p2, comp]]) {
            const mid = p.clone().lerp(new THREE.Vector3(0, y, 0), 0.5);
            const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, R, 8),
              new THREE.MeshStandardMaterial({ color: BASE_COL[ch], roughness: 0.4, emissive: "#000" }));
            rod.position.copy(mid);
            rod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p.clone().sub(new THREE.Vector3(0, y, 0)).normalize());
            g.add(rod); parts.push(rod);
            const lab = sprite(ch, BASE_COL[ch], 0.62); lab.position.copy(p).multiplyScalar(1.0); lab.position.y = y;
            lab.position.x *= 1.3; lab.position.z *= 1.3; g.add(lab);
          }
          helix.add(g); rungs.push({ parts, i });
        }
        // 5' / 3' tags
        if (n) {
          const t1 = sprite("5'", C.dim, 0.8); t1.position.set(0, yOf(n - 1) + 0.7, 0); helix.add(t1);
          const t2 = sprite("3'", C.dim, 0.8); t2.position.set(0, yOf(0) - 0.7, 0); helix.add(t2);
        }
        const S = Math.min(1, 11 / Math.max(1, n * RISE));
        helix.scale.setScalar(S); polymerase.scale.setScalar(S);
        refresh();
      }

      // ── readout panel
      const panel = document.createElement("div");
      Object.assign(panel.style, {
        flex: "1 1 100%", font: "500 12.5px ui-monospace, SFMono-Regular, Menlo, monospace",
        whiteSpace: "pre-wrap", wordBreak: "break-all", lineHeight: "1.5", color: C.ink,
      });
      ui.el.append(panel);
      const read = ui.readout();

      let lastEvent = "Build a sequence, then press Read it.";
      function refresh() {
        const s = seq.join("");
        const tr = translate(s);
        const shown = reading >= 0 ? Math.floor(reading) : s.length;
        const mrna = s.slice(0, shown).replace(/T/g, "U");
        // group mRNA into codons from the start site
        let codonLine = "";
        if (tr.start >= 0) {
          const from = tr.start;
          const avail = Math.max(0, shown - from);
          const cs = [];
          for (let i = 0; i + 3 <= avail; i += 3) cs.push(mrna.slice(from + i, from + i + 3));
          codonLine = cs.join(" ");
        }
        const aas = tr.start >= 0 ? tr.aas.slice(0, Math.max(0, Math.floor((Math.max(0, shown - tr.start)) / 3))) : [];
        panel.textContent =
          `DNA 5'->3'   ${s || "(empty)"}\n` +
          `complement   ${s.split("").map(c => PAIR[c]).join("")}\n` +
          `mRNA         ${mrna || "-"}\n` +
          `codons       ${codonLine || (tr.start < 0 ? "no AUG start codon yet" : "-")}\n` +
          `protein      ${aas.length ? aas.map(a => AA3[a]).join("-") : "-"}`;
        read.textContent =
          `${s.length}/${MAXLEN} bases. ` +
          (tr.start < 0
            ? "No AUG in this sequence, so a ribosome would find nothing to start on. Add A, T, G to make an ATG."
            : `Reading starts at base ${tr.start + 1} (the first ATG) and gives ${tr.aas.filter(a => a !== "*").length} amino acids${tr.stopped ? ", ending at a stop codon" : ", with no stop codon yet (the ribosome would run off the end)"}. `) +
          " " + lastEvent;
      }

      // ── controls
      const addBase = ch => {
        if (seq.length >= MAXLEN) { lastEvent = `This model holds ${MAXLEN} bases, enough for 14 codons.`; refresh(); return; }
        seq.push(ch); lastEvent = `Added ${ch}, paired with ${PAIR[ch]} on the other strand.`; reading = -1; polymerase.visible = false; build();
      };
      for (const ch of ["A", "T", "G", "C"]) ui.button("+" + ch, () => addBase(ch));
      ui.button("Delete", () => { if (seq.length > 3) { seq.pop(); reading = -1; polymerase.visible = false; lastEvent = "Removed the last base."; build(); } });
      ui.button("Random gene", () => {
        seq = DEMO_GENES[Math.floor(rnd(0, DEMO_GENES.length)) % DEMO_GENES.length].split("");
        reading = -1; polymerase.visible = false; lastEvent = "Loaded a short gene that starts with ATG and ends with a stop codon."; build();
      });
      ui.button("Read it", () => {
        const tr = translate(seq.join(""));
        if (tr.start < 0) { lastEvent = "Nothing to read: there is no ATG start codon. Try Random gene."; refresh(); return; }
        reading = 0; polymerase.visible = true;
        lastEvent = "RNA polymerase is copying the gene into mRNA; the ribosome reads it three bases at a time.";
        if (reduced) { reading = seq.length; polymerase.visible = false; }
        refresh();
      });
      ui.button("Mutate one base", () => {
        const s0 = seq.join(""), tr0 = translate(s0);
        if (tr0.start < 0) { lastEvent = "Add an ATG first so there is a protein to change."; refresh(); return; }
        const lo = tr0.start, hi = Math.min(s0.length, tr0.start + tr0.codons.length * 3);
        const pos = Math.floor(rnd(lo, hi));
        const others = ["A", "T", "G", "C"].filter(c => c !== seq[pos]);
        const was = seq[pos], now = others[Math.floor(rnd(0, 3)) % 3];
        seq[pos] = now;
        const tr1 = translate(seq.join(""));
        const codonIdx = Math.floor((pos - tr0.start) / 3);
        const a0 = tr0.aas[codonIdx], a1 = tr1.aas[codonIdx];
        let kind;
        if (a1 === undefined || a0 === a1) kind = `silent: codon ${codonIdx + 1} still means ${AA3[a0] || "the same thing"}, because the code is redundant`;
        else if (a1 === "*") kind = `nonsense: codon ${codonIdx + 1} became a stop, so the protein is cut short after ${codonIdx} amino acids`;
        else if (a0 === "*") kind = `read-through: the old stop codon ${codonIdx + 1} now codes for ${AA3[a1]}, so translation carries on`;
        else kind = `missense: codon ${codonIdx + 1} changed from ${AA3[a0]} to ${AA3[a1]}`;
        lastEvent = `Base ${pos + 1} changed ${was} to ${now}. That is a ${kind}.`;
        reading = -1; polymerase.visible = false; flash = pos; flashT = 1.6;
        build();
      });

      build();

      return (t, dt) => {
        if (reading >= 0 && reading < seq.length) {
          reading = Math.min(seq.length, reading + dt * 7);
          polymerase.position.y = yOf(clamp(reading - 0.5, 0, seq.length - 1)) * helix.scale.y;
          polymerase.rotation.z = Math.sin(t * 4) * 0.08;
          refresh();
          if (reading >= seq.length) { polymerase.visible = false; lastEvent = "Done: the whole gene has been transcribed and translated."; refresh(); }
        }
        // highlight: bases already read glow, a mutated base pulses
        for (const r of rungs) {
          const readDone = reading >= 0 && r.i < reading;
          const isFlash = flash === r.i && flashT > 0;
          const e = isFlash ? 0.5 + 0.5 * Math.sin(t * 10) : (readDone ? 0.45 : 0);
          for (const p of r.parts) { p.material.emissive.set(isFlash ? "#ffffff" : C.gold); p.material.emissiveIntensity = e; }
        }
        if (flashT > 0) { flashT -= dt; if (flashT <= 0) flash = -1; }
      };
    }, { cam: [0, 0, 15] });
  },
};
