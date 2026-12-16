import { stage2d, C, rnd, clamp, text, reduced } from "../kit.js";

// ── genetic code (table 1), base order T,C,A,G
const CODE = "FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG";
const B4 = { T: 0, C: 1, A: 2, G: 3 };
const PAIR = { A: "T", T: "A", G: "C", C: "G" };
const BC = { A: "#ffcf5a", T: "#6fd3ff", G: "#8be08b", C: "#ff7a57" };
const aaOf = c => { let i = 0; for (const ch of c) { const v = B4[ch]; if (v === undefined) return null; i = i * 4 + v; } return CODE[i]; };
const rc = s => s.split("").reverse().map(ch => PAIR[ch]).join("");
function protein(seq) {
  const out = [];
  for (let i = 0; i + 3 <= seq.length; i += 3) { const a = aaOf(seq.slice(i, i + 3)); if (!a) break; out.push(a); if (a === "*") break; }
  return out;
}

// Healthy codon 11 is CAG (Gln). The disease allele carries T at base 31 (1-based), making TAG, a premature stop.
const HEALTHY = "ATGGCTTTCAAGCTGACCGAAGTCCATTGCCAGCAGGGTTTACCAAAGGACTAA";
const DISEASE = "ATGGCTTTCAAGCTGACCGAAGTCCATTGCTAGCAGGGTTTACCAAAGGACTAA";
const MUT = 30;                      // 0-based index of the mutant base
// A near-match somewhere else in the genome: the same protospacer with two PAM-distal mismatches, next to a TGG PAM.
const OFF = "CCTAAG" + "GTCCGTAGTCCATTGCTAGC" + "TGG" + "CATGAC";

const GUIDES = [
  { name: "Guide A", spacer: DISEASE.slice(14, 34), strand: "coding", note: "designed straight onto the mutation" },
  { name: "Guide B", spacer: DISEASE.slice(8, 28), strand: "coding", note: "a real match, but check what follows it" },
  { name: "Guide C", spacer: "GTCCGTAGTCCATTGCTAGC", strand: "coding", note: "two bases different from guide A" },
  { name: "Guide D", spacer: "TTACGGCATTACGGCATTAC", strand: "coding", note: "a sequence from nowhere in particular" },
  { name: "Base-editor guide", spacer: rc(DISEASE.slice(19, 39)), strand: "template", note: "pairs with the other strand" },
];

export default {
  id: "crispr",
  title: "Gene editing (CRISPR)",
  station: "molecule",
  hook: "Bacteria invented a programmable pair of DNA scissors, and we borrowed it.",
  analogy: "CRISPR is find-and-replace for DNA. The guide RNA is the search term, Cas9 is the cursor that walks along the text looking for it, and the PAM is a tiny mark that has to sit right after the match before the cursor is allowed to stop. Cut the text and the cell repairs the gap, either sloppily (which breaks the word) or from a template you supply (which fixes it).",
  model: {
    title: "Edit a disease gene",
    try: "Pick a guide and watch Cas9 slide along looking for a match with an NGG PAM right after it. Try Guide B, which matches but has no PAM. Then cut, and choose a repair: knock out, fix with a template, or switch to the base editor, which changes one letter without cutting at all. Press Check off-target to see where else in the genome your guide nearly fits.",
  },
  levels: {
    explorer: {
      big: "CRISPR is a tool that can find one exact spot in a cell's DNA and change it.",
      body: [
        "Bacteria get attacked by viruses, so they evolved a defence. They keep snippets of virus DNA in their own genome as a kind of wanted poster, and they build a protein called Cas9 that carries a copy of the snippet as RNA. Cas9 walks along DNA until it finds a stretch that matches its RNA, then cuts it. Scientists realised they could hand Cas9 any RNA they liked, and it would go and cut wherever they wanted.",
        "Cas9 is fussy in a useful way. It only stops if, right next to the match, there are two Gs in a row (a short signal called a PAM). Without that signal it slides straight past, even over a perfect match. That is why choosing a guide is a real puzzle and not just picking any twenty letters.",
        "Once the DNA is cut, the cell panics and repairs the break. If you give it nothing, it glues the ends back together and usually loses or gains a few letters, which breaks the gene. That is how you switch a gene off. If you also hand the cell a correct copy to read from, it can repair the break properly and the spelling mistake is fixed. Newer tools, called base editors, do not cut at all: they chemically change one letter in place.",
      ],
      words: [
        ["CRISPR", "a bacterial defence system borrowed as a gene-editing tool"],
        ["Cas9", "the protein that finds and cuts the matching DNA"],
        ["guide RNA", "the short RNA that tells Cas9 which sequence to look for"],
        ["PAM", "a short signal next to the match that Cas9 must see before it cuts"],
        ["base editor", "a tool that changes one DNA letter without cutting the strand"],
      ],
      quiz: [
        { q: "What does the guide RNA do?", options: ["It cuts the DNA", "It tells Cas9 which sequence to find", "It repairs the break"], answer: 1, why: "The guide is the search term; Cas9 is the part that cuts." },
        { q: "Cas9 finds a perfect match but there is no PAM beside it. What happens?", options: ["It cuts anyway", "It slides past without cutting", "It cuts the wrong strand"], answer: 1, why: "No PAM means Cas9 cannot open the DNA, so a perfect match alone is not enough." },
      ],
    },
    builder: {
      big: "Cas9 plus a 20-base guide makes a double-strand break three bases from an NGG PAM, and the cell's repair pathway decides what the edit becomes.",
      body: [
        "Streptococcus pyogenes Cas9 is loaded with a single guide RNA whose first 20 bases are the spacer. Cas9 first interrogates DNA for its PAM, 5'-NGG-3', then unwinds the neighbouring DNA and tests whether the guide can base-pair with it, starting from the PAM-proximal seed region of about 10 to 12 bases. A good seed match lets the HNH and RuvC nuclease domains cut both strands, producing a blunt double-strand break three base pairs upstream of the PAM.",
        "Repair is where the biology takes over. Non-homologous end joining (NHEJ) religates the ends and frequently leaves small insertions or deletions. In a coding exon an indel that is not a multiple of three shifts the reading frame, so every codon downstream is misread and a premature stop usually appears: an effective knockout. Homology-directed repair (HDR) instead copies from a donor template with matching flanking arms, which allows a precise change, but HDR works mainly in dividing cells in S and G2 phase and is usually far less efficient than NHEJ.",
        "Specificity is the practical limit. Cas9 tolerates mismatches, especially at the PAM-distal end of the spacer, so a guide can also cut near-matches elsewhere in the genome. Guides are chosen with off-target prediction, checked experimentally with methods such as GUIDE-seq or CIRCLE-seq, and used with high-fidelity Cas9 variants (SpCas9-HF1, eSpCas9, HiFi Cas9). Doudna and Charpentier's 2012 paper established programmable Cas9 cutting in vitro and won them the 2020 Nobel Prize in Chemistry; Zhang, Church and others showed it worked in human cells in early 2013.",
      ],
      words: [
        ["protospacer", "the 20-base DNA stretch that the guide pairs with"],
        ["seed region", "the PAM-proximal bases where a mismatch is least tolerated"],
        ["double-strand break", "a cut through both DNA strands"],
        ["NHEJ", "non-homologous end joining, the error-prone repair that causes indels"],
        ["HDR", "homology-directed repair, which copies a donor template for a precise fix"],
      ],
      quiz: [
        { q: "Where does Cas9 cut, relative to the PAM?", options: ["Three base pairs upstream of the PAM", "Inside the PAM", "Twenty base pairs downstream of the PAM"], answer: 0, why: "SpCas9 makes a blunt break three base pairs 5' of the NGG PAM, inside the protospacer." },
        { q: "Why does NHEJ often knock a gene out?", options: ["It deletes the whole gene", "Indels that are not multiples of three shift the reading frame", "It methylates the promoter"], answer: 1, why: "A frameshift misreads every downstream codon and usually creates a premature stop codon." },
      ],
    },
    scholar: {
      big: "Editing has moved beyond cutting: base and prime editors rewrite sequence directly, and delivery, not chemistry, is now the main bottleneck.",
      body: [
        "Base editors fuse a catalytically impaired Cas9 nickase to a deaminase. Cytosine base editors (Komor et al., 2016) convert C-G to T-A; adenine base editors (Gaudelli et al., 2017) use an evolved TadA to convert A-T to G-C, which addresses a large share of known pathogenic point mutations. They act on the single-stranded DNA displaced in the R-loop within a window of roughly protospacer positions 4 to 8, so editing requires a suitably positioned PAM, and bystander edits of nearby identical bases are a real constraint.",
      "Prime editors (Anzalone et al., Nature 2019) go further. They attach a reverse transcriptase to a Cas9 nickase and use a prime editing guide RNA that carries both the target site and the new sequence to be written. The nicked strand is extended from the pegRNA template, so prime editing can make all twelve possible base substitutions plus small insertions and deletions, with no double-strand break and no donor template. Efficiency depends heavily on pegRNA design and on mismatch repair, which the PE4 and PE5 systems suppress deliberately.",
        "Cutting carries risks that nicking and base editing reduce. Double-strand breaks can cause large deletions, chromosomal translocations, chromothripsis, and p53-dependent selection for cells that tolerate damage. Base editors avoid most of that but introduce their own problems: guide-independent deamination of DNA and RNA by the deaminase domain, detected with orthogonal assays, which has driven engineering of narrower, higher-fidelity variants.",
        "Clinically, delivery determines what is possible. Ex vivo editing of haematopoietic stem cells gave the first approved CRISPR medicine, exagamglogene autotemcel (Casgevy), approved in the UK in November 2023 and by the FDA in December 2023 for sickle cell disease and transfusion-dependent beta thalassaemia; it disrupts the BCL11A erythroid enhancer to re-express fetal haemoglobin. In vivo, lipid nanoparticles target the liver well: Intellia's NTLA-2001 (nexiguran ziclumeran) knocks down transthyretin in ATTR amyloidosis and reached phase 3. Reaching other tissues, controlling immune responses to bacterial Cas proteins, and paying for bespoke therapies remain unsolved.",
      ],
      words: [
        ["nickase", "a Cas9 variant that cuts only one DNA strand"],
        ["prime editing", "writing new sequence from an RNA template using a reverse transcriptase fused to Cas9 nickase"],
        ["bystander editing", "unwanted editing of a second identical base inside the editing window"],
        ["lipid nanoparticle", "a fat droplet that carries RNA cargo into cells, mainly liver cells, in vivo"],
        ["BCL11A enhancer", "a regulatory element whose disruption switches fetal haemoglobin back on"],
      ],
      quiz: [
        { q: "What does an adenine base editor do?", options: ["Converts A-T pairs to G-C pairs without a double-strand break", "Inserts a donor template by HDR", "Cuts both strands three bases from the PAM"], answer: 0, why: "ABEs deaminate adenine to inosine in the R-loop, which is read as guanine, giving A-T to G-C." },
        { q: "Why can prime editing make changes that base editing cannot?", options: ["It does not need a PAM", "It copies new sequence from the pegRNA, so it can make any substitution plus small indels", "It works only in dividing cells"], answer: 1, why: "The pegRNA carries the desired edit, which is reverse transcribed into the nicked strand." },
      ],
    },
    frontier: {
      big: "Editing is becoming personal and programmable at scale, from a therapy built for one baby to recombinases that move megabases of DNA.",
      body: [
        "In May 2025 Kiran Musunuru, Rebecca Ahrens-Nicklas and colleagues reported in the New England Journal of Medicine a bespoke in vivo base-editing therapy for a single infant, KJ Muldoon, who had severe CPS1 deficiency. A patient-specific adenine base editor was delivered to the liver in lipid nanoparticles and dosed within about six months of diagnosis, with the baby tolerating increased dietary protein and reduced nitrogen-scavenging medicine afterwards. It is the first n-of-1 in vivo gene editing therapy, and it reframes the regulatory question: how do you evaluate a medicine that will only ever be given to one person? Prime editing has also entered the clinic, with Prime Medicine reporting the first patients dosed for chronic granulomatous disease.",
        "New editing chemistries keep arriving. Patrick Hsu's group at the Arc Institute described bridge recombinases in Nature in June 2024: IS110 insertion sequences encode a bridge RNA with two programmable loops, one binding the target and one the donor, enabling insertion, excision and inversion of DNA without a double-strand break; in 2025 they reported versions optimised for human cells that rearrange megabase-scale segments. Profluent's OpenCRISPR-1, an AI-generated Cas9-like editor described in Nature in 2025 (Jeffrey Ruffolo and colleagues), showed that protein language models can design functional, openly licensed genome editors. Epigenetic editors, which silence or activate genes without changing sequence, have reached first-in-human testing, including Tune Therapeutics' TUNE-401 for chronic hepatitis B.",
        "The hard problems are now delivery, equity and governance. Casgevy costs over two million dollars per patient and requires myeloablative conditioning, so most people with sickle cell disease, who live in sub-Saharan Africa and India, cannot access it; in vivo approaches that skip transplantation are the main hope. Heritable human genome editing remains prohibited in most jurisdictions after the 2018 He Jiankui case. Gene drives that spread an edit through a wild population have been shown to crash caged Anopheles gambiae populations using a doublesex drive (Kyrou et al., 2018) and Target Malaria is working toward field trials, which raises the question of who consents on behalf of an ecosystem.",
      ],
      words: [
        ["n-of-1 therapy", "a medicine designed and manufactured for a single patient"],
        ["bridge recombinase", "an RNA-guided recombinase that joins or rearranges DNA without a double-strand break"],
        ["epigenetic editing", "switching a gene off or on by changing chromatin marks rather than sequence"],
        ["gene drive", "an edit engineered to be inherited by far more than half of offspring, spreading through a population"],
      ],
      quiz: [
        { q: "What was novel about the 2025 treatment of the infant known as KJ?", options: ["It was the first use of CRISPR in humans", "It was a base-editing therapy designed and made for one patient's specific mutation", "It edited embryos"], answer: 1, why: "It was the first bespoke n-of-1 in vivo base-editing therapy, delivered to the liver by lipid nanoparticles." },
        { q: "How do bridge recombinases differ from Cas9?", options: ["They use a bridge RNA with two programmable loops and recombine DNA without a double-strand break", "They need no RNA guide at all", "They only work in bacteria"], answer: 0, why: "One loop specifies the target, the other the donor, so DNA can be inserted, excised or inverted directly." },
      ],
      open: [
        "Can gene editing reach tissues beyond the liver and blood at therapeutic doses, and be redosed safely?",
        "What regulatory and manufacturing framework makes bespoke n-of-1 editing therapies routine rather than heroic?",
        "Should a gene drive ever be released into the wild, and who has standing to decide?",
      ],
    },
  },
  sources: [
    ["What is Genome Editing? — National Human Genome Research Institute", "https://www.genome.gov/about-genomics/policy-issues/what-is-Genome-Editing"],
    ["The Nobel Prize in Chemistry 2020 — NobelPrize.org", "https://www.nobelprize.org/prizes/chemistry/2020/summary/"],
    ["Jinek et al., A programmable dual-RNA-guided DNA endonuclease in adaptive bacterial immunity — Science, 2012", "https://doi.org/10.1126/science.1225829"],
    ["Anzalone et al., Search-and-replace genome editing without double-strand breaks or donor DNA — Nature, 2019", "https://doi.org/10.1038/s41586-019-1711-4"],
    ["FDA approves first gene therapies to treat patients with sickle cell disease — U.S. FDA, 2023", "https://www.fda.gov/news-events/press-announcements/fda-approves-first-gene-therapies-treat-patients-sickle-cell-disease"],
    ["Musunuru et al., Patient-specific in vivo gene editing to treat a rare genetic disease — NEJM, 2025", "https://doi.org/10.1056/NEJMoa2504747"],
    ["Durrant et al., Bridge RNAs direct programmable recombination of target and donor DNA — Nature, 2024", "https://doi.org/10.1038/s41586-024-07552-4"],
  ],

  visual(host) {
    return stage2d(host, api => {
      const { ctx, ui } = api;

      let gene = DISEASE.split("");
      let gi = 0;                         // selected guide index
      let phase = "idle";                 // idle | scan | bound | cut | repaired | failed
      let scanX = 0;                      // scan head, in base units (PAM start, coding coordinates)
      let scanStrand = "gene";            // gene | off
      let hit = null;                     // {start, end, pamStart, mism:[], strand}
      let gap = 0, msg = "Pick a guide, then press Scan.";
      let cutAt = -1, editedIdx = -1, editT = 0;

      const guide = () => GUIDES[gi];
      const strandSeq = which => (which === "gene" ? gene.join("") : OFF);

      // Scan a strand for an NGG PAM whose upstream 20 bases match the spacer within a mismatch budget.
      function findSites(which, spacer, onTemplate) {
        const raw = strandSeq(which);
        const s = onTemplate ? rc(raw) : raw;
        const L = raw.length, out = [];
        for (let p = 20; p + 2 < s.length; p++) {
          if (s[p + 1] !== "G" || s[p + 2] !== "G") continue;
          const proto = s.slice(p - 20, p);
          const mism = [];
          for (let k = 0; k < 20; k++) if (proto[k] !== spacer[k]) mism.push(k);
          if (mism.length > 4) continue;
          const start = onTemplate ? L - p : p - 20;
          const pamStart = onTemplate ? L - 3 - p : p;
          out.push({ start, end: start + 19, pamStart, mism, which, onTemplate, proto });
        }
        return out;
      }
      const sitesFor = which => findSites(which, guide().spacer, guide().strand === "template");

      function describeFailure() {
        const g = guide(), raw = gene.join("");
        const at = g.strand === "template" ? rc(raw).indexOf(g.spacer) : raw.indexOf(g.spacer);
        if (at >= 0) {
          return `${g.name} matches the gene perfectly, but the three bases after the match are not NGG. With no PAM, Cas9 cannot unwind the DNA, so it slides straight past. A perfect match is not enough.`;
        }
        return `${g.name} does not match anywhere in this gene next to an NGG PAM, so Cas9 keeps sliding and never stops. Nothing is cut.`;
      }

      function startScan(which = "gene") {
        scanStrand = which; scanX = 0; phase = "scan"; hit = null; gap = 0; cutAt = -1;
        msg = `Cas9 is sliding along ${which === "gene" ? "the gene" : "a site elsewhere in the genome"}, testing every NGG PAM it meets.`;
        if (reduced) {
          const s = sitesFor(which);
          if (s.length) { hit = s[0]; phase = "bound"; onBind(); } else { phase = "failed"; msg = describeFailure(); }
        }
      }
      function onBind() {
        const m = hit.mism.length;
        const seed = hit.mism.filter(k => k >= 10).length;
        msg = `Bound. The guide pairs with ${20 - m} of 20 bases` +
          (m ? ` (mismatches at positions ${hit.mism.map(k => k + 1).join(", ")} counting from the PAM-distal end${seed ? ", including the seed region next to the PAM, where Cas9 is fussiest" : ", all far from the PAM, where Cas9 is tolerant"})` : " (a perfect match)") +
          `, with an ${strandSeq(hit.which).slice(hit.pamStart, hit.pamStart + 3)} PAM. ` +
          (guide().strand === "template"
            ? "This guide pairs with the template strand, so the displaced single strand is the one a base editor can work on. Press Base editor."
            : "Press Cut to make the double-strand break, three bases from the PAM.");
      }

      // ── controls
      const gseg = (() => {
        const wrap = document.createElement("div"); wrap.className = "sl";
        const sp = document.createElement("span"); sp.textContent = "Guide"; wrap.append(sp);
        const g = document.createElement("div"); g.className = "seg";
        const bs = GUIDES.map((G, i) => {
          const b = document.createElement("button"); b.textContent = G.name.replace("Base-editor guide", "Base-ed.");
          b.setAttribute("role", "radio"); b.onclick = () => set(i); g.append(b); return b;
        });
        function set(i) {
          bs.forEach((b, j) => b.setAttribute("aria-checked", i === j));
          gi = i; phase = "idle"; hit = null; gap = 0; cutAt = -1;
          msg = `${GUIDES[i].name}: 20 bases, ${GUIDES[i].note}. Press Scan to send Cas9 along the DNA.`;
        }
        wrap.append(g); ui.el.append(wrap); set(0);
        return { set };
      })();
      ui.button("Scan", () => startScan("gene"));
      ui.button("Cut", () => {
        if (phase !== "bound") { msg = "Cas9 has to find and bind a site first. Press Scan."; return; }
        if (guide().strand === "template") { msg = "This guide is loaded into a base editor, which is a Cas9 nickase: it does not make a double-strand break. Press Base editor."; return; }
        phase = "cut"; cutAt = hit.pamStart - 3;
        msg = `Double-strand break at base ${cutAt + 1}, three base pairs from the PAM. ` +
          (hit.which === "gene"
            ? "Now the cell must repair it. Choose Knock out, Fix, or see what a base editor would have done instead."
            : "This break is in a healthy gene somewhere else in the genome: a real off-target cut.");
      });
      ui.button("Knock out (NHEJ)", () => {
        if (phase !== "cut" || hit.which !== "gene") { msg = "Make a cut in the gene first."; return; }
        const del = Math.random() < 0.6;
        const n = 1 + Math.floor(rnd(0, 3));
        const before = gene.join("");
        if (del) gene.splice(cutAt - Math.floor(n / 2), n);
        else { const ins = Array.from({ length: n }, () => "ATGC"[Math.floor(rnd(0, 4)) % 4]); gene.splice(cutAt, 0, ...ins); }
        const np = protein(gene.join("")), hp = protein(HEALTHY);
        const shift = (gene.length - before.length) % 3 !== 0;
        let k = 0; while (k < np.length && np[k] === hp[k]) k++;
        const n2 = np.filter(a => a !== "*").length;
        const ended = np[np.length - 1] === "*" ? `translation runs to a stop after ${n2} amino acids` : "translation runs off the end of this fragment without a proper stop";
        msg = `End joining ${del ? "deleted" : "inserted"} ${n} base${n > 1 ? "s" : ""}. ` +
          (shift ? `That is not a multiple of three, so the reading frame shifts. The protein matches the healthy one for its first ${k} amino acids and is wrong from amino acid ${k + 1} onward, and ${ended}. The gene is knocked out.`
                 : `That is a multiple of three, so the reading frame survives: the protein simply ${del ? "loses" : "gains"} ${n / 3} amino acid${n === 3 ? "" : "s"} near the cut. Try again: two indels out of three do shift the frame.`);
        phase = "repaired"; editedIdx = cutAt; editT = 1.6;
      });
      ui.button("Fix (HDR template)", () => {
        if (phase !== "cut" || hit.which !== "gene") { msg = "Make a cut in the gene first."; return; }
        gene[MUT] = "C";
        msg = "Homology-directed repair copied the donor template, so base 31 is T no longer but C. Codon 11 reads CAG (Gln) again and the full 17-amino-acid protein is restored. In real cells HDR only works in dividing cells and usually succeeds in a minority of them.";
        phase = "repaired"; editedIdx = MUT; editT = 1.8;
      });
      ui.button("Base editor", () => {
        if (guide().strand !== "template") { msg = "Switch to the base-editor guide: its PAM sits on the other strand, which puts the mutant base in the editing window."; return; }
        if (phase !== "bound") { msg = "Scan first so the base editor finds its site."; return; }
        const pos = 39 - MUT;   // protospacer position of the target base, counted from the PAM-distal end
        gene[MUT] = "C";
        msg = `No cut. The adenine base editor deaminated the A on the displaced strand at protospacer position ${pos}, so the A-T pair became G-C and the coding strand now reads C. Codon 11 is CAG (Gln) again and the protein is full length. Position ${pos} sits at the outer edge of the usual window of positions 4 to 8, so a real editor would work here only at reduced efficiency.`;
        phase = "repaired"; editedIdx = MUT; editT = 1.8;
      });
      ui.button("Check off-target", () => {
        const s = sitesFor("off");
        if (!s.length) { msg = `${guide().name} has no near-match with a PAM at the off-target site shown below.`; return; }
        startScan("off");
        if (!reduced) msg = "Sending the same Cas9 to a near-match elsewhere in the genome.";
      });
      ui.button("Reset gene", () => { gene = DISEASE.split(""); phase = "idle"; hit = null; gap = 0; cutAt = -1; editedIdx = -1; msg = "Gene reset to the disease sequence."; });
      const read = ui.readout();

      // ── drawing
      function drawStrand(y, seq, sp, x0, opts = {}) {
        const { split = -1, gapPx = 0, dim = 0, mark = [], frame = false } = opts;
        for (let i = 0; i < seq.length; i++) {
          const off = split >= 0 ? (i < split ? -gapPx : gapPx) : 0;
          const x = x0 + i * sp + sp / 2 + off;
          ctx.globalAlpha = 1 - dim;
          text(ctx, seq[i], x, y, { size: Math.min(13, sp * 1.15), align: "center", base: "middle", weight: 700, color: BC[seq[i]] || C.dim });
          text(ctx, PAIR[seq[i]] || "-", x, y + 17, { size: Math.min(13, sp * 1.15), align: "center", base: "middle", weight: 500, color: "rgba(243,236,224,.35)" });
          ctx.globalAlpha = 1;
        }
        // backbone rails
        ctx.strokeStyle = C.faint; ctx.lineWidth = 1;
        for (const yy of [y - 11, y + 28]) {
          ctx.beginPath();
          if (split >= 0 && gapPx > 0) {
            ctx.moveTo(x0 - gapPx, yy); ctx.lineTo(x0 + split * sp - gapPx, yy);
            ctx.moveTo(x0 + split * sp + gapPx, yy); ctx.lineTo(x0 + seq.length * sp + gapPx, yy);
          } else { ctx.moveTo(x0, yy); ctx.lineTo(x0 + seq.length * sp, yy); }
          ctx.stroke();
        }
      }

      return (t, dt) => {
        const w = api.w, h = api.h;
        ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
        const pad = 10;
        const sp = (w - pad * 2) / Math.max(gene.length, OFF.length, 56);
        const x0 = pad;
        const yGene = clamp(h * 0.22, 95, 180);
        const yOff = clamp(h * 0.62, yGene + 140, Math.max(yGene + 140, h - 70));

        // scan animation
        if (phase === "scan") {
          scanX += dt * 26;
          const s = strandSeq(scanStrand);
          const sites = sitesFor(scanStrand);
          const p = Math.floor(scanX);
          const found = sites.find(st => p >= st.pamStart && p <= st.pamStart + 1);
          if (found) { hit = found; phase = "bound"; onBind(); }
          else if (p > s.length) { phase = "failed"; msg = scanStrand === "gene" ? describeFailure() : "Cas9 reached the end of this site without stopping."; }
        }
        if (phase === "cut") gap = Math.min(9, gap + dt * 26);
        if (editT > 0) editT -= dt;

        // ── the gene
        text(ctx, "disease gene (coding strand on top)", pad, yGene - 34, { size: 12, color: C.dim });
        const geneStr = gene.join("");
        drawStrand(yGene, geneStr, sp, x0, { split: phase === "cut" || phase === "repaired" ? cutAt : -1, gapPx: phase === "cut" ? gap : 0 });

        // mutation marker
        if (gene[MUT] === "T") {
          const mx = x0 + MUT * sp + sp / 2;
          ctx.strokeStyle = C.coral; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(mx, yGene, sp * 0.75 + 3, 0, Math.PI * 2); ctx.stroke();
          text(ctx, "disease mutation: CAG -> TAG, a premature stop", pad, yGene - 18, { size: 11.5, color: C.coral });
        } else if (editedIdx === MUT) {
          const mx = x0 + MUT * sp + sp / 2;
          ctx.strokeStyle = C.leaf; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(mx, yGene, sp * 0.75 + 3, 0, Math.PI * 2); ctx.stroke();
          text(ctx, "corrected: CAG restored", pad, yGene - 18, { size: 11.5, color: C.leaf });
        }

        // Cas9 + guide
        const drawCas = (y, seq, pamStart, protoStart, mism, alpha) => {
          const cx = x0 + (pamStart + 1.5) * sp;
          ctx.globalAlpha = alpha; ctx.fillStyle = "rgba(111,211,255,.16)"; ctx.strokeStyle = C.sky; ctx.lineWidth = 1.5;
          const bw = sp * 26, bh = 54;
          ctx.beginPath(); ctx.roundRect?.(cx - bw * 0.88, y - bh / 2, bw, bh, 12);
          if (!ctx.roundRect) ctx.rect(cx - bw * 0.88, y - bh / 2, bw, bh);
          ctx.fill(); ctx.stroke();
          text(ctx, "Cas9", cx - bw * 0.88 + 6, y - bh / 2 + 11, { size: 11, color: C.sky });
          ctx.globalAlpha = 1;
          if (protoStart >= 0) {
            // PAM box
            ctx.fillStyle = "rgba(255,207,90,.25)";
            ctx.fillRect(x0 + pamStart * sp, y - 13, sp * 3, 32);
            text(ctx, "PAM", x0 + (pamStart + 1.5) * sp, y + 30, { size: 10.5, align: "center", color: C.gold });
            // guide letters
            const g = guide().spacer;
            for (let k = 0; k < 20; k++) {
              const idx = guide().strand === "template" ? protoStart + 19 - k : protoStart + k;
              const bad = mism.includes(k);
              text(ctx, g[k], x0 + idx * sp + sp / 2, y - 26, { size: Math.min(12, sp * 1.1), align: "center", base: "middle", weight: 700, color: bad ? C.coral : C.lilac });
              if (bad) { ctx.strokeStyle = C.coral; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0 + idx * sp + 1, y - 18); ctx.lineTo(x0 + (idx + 1) * sp - 1, y - 18); ctx.stroke(); }
            }
            text(ctx, "guide RNA" + (mism.length ? `  (${mism.length} mismatch${mism.length > 1 ? "es" : ""})` : ""), x0, y - 40, { size: 11, color: mism.length ? C.coral : C.lilac });
          }
        };
        if (phase === "scan" && scanStrand === "gene") drawCas(yGene, geneStr, Math.floor(scanX), -1, [], 0.8);
        if ((phase === "bound" || phase === "cut") && hit && hit.which === "gene") drawCas(yGene, geneStr, hit.pamStart, hit.start, hit.mism, 1);

        // cut marker
        if ((phase === "cut" || phase === "repaired") && cutAt >= 0 && hit && hit.which === "gene") {
          const cx = x0 + cutAt * sp;
          ctx.strokeStyle = C.coral; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(cx, yGene - 20); ctx.lineTo(cx + 4, yGene + 4); ctx.lineTo(cx - 4, yGene + 10); ctx.lineTo(cx, yGene + 34); ctx.stroke();
        }

        // protein row
        const p = protein(geneStr);
        text(ctx, "protein", pad, yGene + 48, { size: 11.5, color: C.dim });
        for (let i = 0; i < Math.floor(geneStr.length / 3); i++) {
          const a = i < p.length ? p[i] : null;
          const x = x0 + (i * 3 + 1.5) * sp;
          text(ctx, a === "*" ? "STOP" : (a || "-"), x, yGene + 64, {
            size: a === "*" ? 9 : 12, align: "center", base: "middle", weight: 700,
            color: a === "*" ? C.coral : a ? C.leaf : "rgba(243,236,224,.18)",
          });
        }
        text(ctx, `${p.filter(a => a !== "*").length} amino acids (healthy gene makes 17)`, pad, yGene + 82, { size: 11.5, color: p.filter(a => a !== "*").length === 17 ? C.leaf : C.dim });

        // ── off-target site
        text(ctx, "a near-match elsewhere in the genome (a healthy gene)", pad, yOff - 34, { size: 12, color: C.dim });
        drawStrand(yOff, OFF, sp, x0, { dim: scanStrand === "off" ? 0 : 0.45 });
        {
          // always highlight which bases differ from guide A's intended target
          const ref = GUIDES[0].spacer, proto = OFF.slice(6, 26);
          for (let k = 0; k < 20; k++) if (ref[k] !== proto[k]) {
            const x = x0 + (6 + k) * sp;
            ctx.fillStyle = "rgba(255,122,87,.3)"; ctx.fillRect(x, yOff - 13, sp, 32);
          }
          text(ctx, "orange: the 2 bases that differ from the on-target site", pad, yOff + 46, { size: 11, color: C.coral });
        }
        if (phase === "scan" && scanStrand === "off") drawCas(yOff, OFF, Math.floor(scanX), -1, [], 0.8);
        if ((phase === "bound" || phase === "cut") && hit && hit.which === "off") drawCas(yOff, OFF, hit.pamStart, hit.start, hit.mism, 1);

        if (phase === "failed") text(ctx, "Cas9 reached the end without stopping: no cut", pad, (scanStrand === "gene" ? yGene : yOff) - 52, { size: 12, color: C.coral });
        read.textContent = msg;
      };
    });
  },
};
