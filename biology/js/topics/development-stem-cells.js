import { stage3d, C, rnd, clamp, reduced } from "../kit.js";

// Waddington landscape: a hill with branching valleys. Cells are marbles under overdamped Langevin dynamics.
const XF = [-3.6, -1.2, 1.2, 3.6];                      // final valley positions
const FATES = [
  { n: "Blood", col: "#ff6b5a", g: 0 }, { n: "Muscle", col: "#ff9ec7", g: 0 },
  { n: "Nerve", col: "#6fd3ff", g: 1 }, { n: "Skin", col: "#ffcf5a", g: 1 },
];
const GCOL = ["#ff8478", "#8fdcff"];
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
let TILT = 0;

function centers(z) {
  const s1 = sm(-2.4, 0.0, z), s2 = sm(0.6, 3.0, z);
  return XF.map((xf, k) => lerp(lerp(0, k < 2 ? -2.2 : 2.2, s1), xf, s2));
}
function height(x, z) {
  const c = centers(z);
  const w = lerp(1.9, 0.8, sm(-4, 3, z));
  let prod = 1; for (const ck of c) { const d = (x - ck) / w; prod *= 1 - Math.exp(-d * d); }
  const depth = 0.35 + 1.15 * sm(-4.5, 2.5, z);
  let h = 1.5 - 0.3 * z - depth * (1 - prod);
  h -= TILT * 0.2 * x * sm(-5.5, -2, z) * (1 - sm(1.5, 3.2, z));
  
  const ox = Math.max(0, Math.abs(x) - 5.2); h += 3 * ox * ox;
  return h;
}
function fateOf(x) { let b = 0; for (let k = 1; k < 4; k++) if (Math.abs(x - XF[k]) < Math.abs(x - XF[b])) b = k; return b; }

function label(THREE, txt, col, w = 2.6, h = 0.62, size = 56) {
  const cv = document.createElement("canvas"); cv.width = 512; cv.height = Math.round(512 * h / w);
  const g = cv.getContext("2d"); g.font = `700 ${size}px system-ui, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
  g.shadowColor = "rgba(0,0,0,.8)"; g.shadowBlur = 8; g.fillStyle = col; g.fillText(txt, 256, cv.height / 2);
  const tex = new THREE.CanvasTexture(cv);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  sp.scale.set(w, h, 1); sp.renderOrder = 10; return sp;
}

export default {
  id: "development-stem-cells",
  title: "Development & stem cells",
  station: "cell",
  hook: "Every cell in your body, from a nerve to a drop of blood, descends from a single fertilised egg that could become any of them.",
  analogy: "Picture a ball at the top of a mountain with valleys running down its sides. At the top the ball could roll anywhere. As it rolls it chooses a valley, and once it is deep in one, it is very hard to climb out and into another. That is how a stem cell becomes a blood cell, a nerve cell or a skin cell, and why scientists need a special trick to push cells back up the hill.",
  model: {
    title: "Waddington's marbles",
    try: "Press Release cells and watch the marbles roll down, splitting at each fork into blood, muscle, nerve or skin valleys. Drag the signal slider to tilt the landscape and bias the first choice. Then press Reprogram to lift every marble back to the top, and release again. Drag the model to look from other angles.",
  },
  levels: {
    explorer: {
      big: "Every cell in your body has the same instruction book, but each one reads only the pages for its own job, and stem cells are the ones that have not yet chosen.",
      body: [
        "You began as a single cell, a fertilised egg, smaller than a full stop. That one cell divided again and again, and its descendants became around thirty-seven trillion cells of more than two hundred different kinds: nerve cells, muscle cells, skin cells, blood cells, and more. Every one of them carries the same set of instructions, called DNA. What differs is which instructions are switched on.",
        "Cells that can still become many kinds of cell are called stem cells. The earliest embryo cells are the most flexible. As the embryo grows, cells make choices and the choices narrow their options. A stem cell in your bone marrow, for example, can make red blood cells, white blood cells and platelets, but it cannot make a nerve. Scientist Conrad Waddington imagined this as marbles rolling down a hilly landscape, which is the model you can play with here.",
        "In 2006 the Japanese scientist Shinya Yamanaka showed that adult skin cells could be pushed back up the hill. By switching on just four genes, he turned them into cells almost as flexible as embryo cells. These are called induced pluripotent stem cells. Doctors hope to use them to grow replacement cells for people with damaged hearts, eyes or brains, without needing an embryo.",
      ],
      words: [
        ["stem cell", "a cell that can divide and has not yet chosen its final job"],
        ["differentiation", "when a cell chooses a job and becomes a specialised type"],
        ["pluripotent", "able to become almost any kind of cell in the body"],
        ["embryo", "a living thing in its earliest stage of growth"],
        ["reprogramming", "pushing a specialised cell back to a flexible, stem-cell-like state"],
      ],
      quiz: [
        { q: "Do your skin cells and nerve cells have different DNA?", options: ["Yes, nerve cells lose the skin genes", "No, they have the same DNA but use different parts of it", "Only nerve cells have DNA"], answer: 1, why: "Almost all your cells carry the same DNA; they differ in which genes are switched on." },
        { q: "In the model, what does the Reprogram button imitate?", options: ["Turning an adult cell back into a flexible stem-cell-like cell", "Killing the cells", "Making the cells divide"], answer: 0, why: "Yamanaka's method resets cells back toward the top of the hill, a stem-cell-like state." },
      ],
    },
    builder: {
      big: "Development is the progressive restriction of cell potential, driven by changes in gene expression rather than changes in DNA, and it can be reversed in the lab.",
      body: [
        "The fertilised egg is totipotent: it can produce every cell of the embryo and the extra-embryonic tissues such as the placenta. After a few days, the blastocyst has an inner cell mass of pluripotent cells that can form all three germ layers (ectoderm, mesoderm, endoderm) but not the placenta. Adult tissues keep multipotent stem cells, such as haematopoietic stem cells in bone marrow, which can only make cells of their own lineage. Unipotent cells make just one type, such as the spermatogonial stem cell.",
        "Fate is controlled by transcription factors, proteins that switch sets of genes on and off, and by signals from neighbouring cells. Morphogens such as Sonic hedgehog spread from a source and form a concentration gradient; cells read the concentration and choose accordingly. As a cell commits, chromatin changes (DNA methylation and histone modifications) lock some genes in the off state, which is why the choice is stable and is passed on to daughter cells.",
        "Two classic experiments showed that this commitment is reversible. In 1962 John Gurdon transplanted the nucleus of a tadpole intestine cell into an egg whose own nucleus had been removed, and produced a living frog. In 2006 Kazutoshi Takahashi and Shinya Yamanaka made mouse induced pluripotent stem cells (iPS cells) from skin fibroblasts by expressing four transcription factors, Oct4, Sox2, Klf4 and c-Myc. Gurdon and Yamanaka shared the 2012 Nobel Prize in Physiology or Medicine.",
      ],
      words: [
        ["totipotent", "able to form the whole embryo plus the placenta"],
        ["multipotent", "able to form several related cell types, such as all blood cells"],
        ["transcription factor", "a protein that switches particular genes on or off"],
        ["morphogen", "a signalling molecule whose concentration tells cells which fate to take"],
        ["iPS cell", "induced pluripotent stem cell, an adult cell reprogrammed to a pluripotent state"],
      ],
      quiz: [
        { q: "Which kind of cell can form a placenta as well as the embryo?", options: ["Multipotent", "Unipotent", "Totipotent"], answer: 2, why: "Only totipotent cells, such as the zygote and the earliest blastomeres, can make both embryo and extra-embryonic tissue." },
        { q: "What did Gurdon's 1962 frog experiment show?", options: ["Frogs have no DNA in their gut", "A specialised cell's nucleus still holds all the genes needed to make a whole animal", "Stem cells do not exist in tadpoles"], answer: 1, why: "A nucleus from a differentiated cell could direct normal development, so differentiation does not delete genes." },
      ],
    },
    scholar: {
      big: "Cell fates are stable attractor states of a gene regulatory network, shaped by epigenetic barriers and signalling, and reprogramming means driving cells over those barriers.",
      body: [
        "Waddington drew the epigenetic landscape in 1957 as a metaphor, but it has a precise form. A gene regulatory network with positive feedback and mutual repression has multiple stable steady states, called attractors, and each attractor corresponds to a cell type. The classic example is the mutual antagonism between GATA1 (erythroid and megakaryocyte fates) and PU.1 (myeloid and lymphoid fates): a bistable switch in which noise at the progenitor stage can tip a cell one way. In the model the valley walls are those barriers, the ridge at a fork is an unstable state, and the noise term lets cells pick a side.",
        "The Yamanaka factors work because Oct4, Sox2 and Klf4 act as pioneer factors that bind closed chromatin and open up enhancers of the pluripotency network, while c-Myc increases proliferation and global transcription. Reprogramming is slow and inefficient, typically well below one percent of cells, and happens in stochastic steps with a late, nearly deterministic phase; barriers include H3K9me3 heterochromatin and the CAF-1 histone chaperone. Related approaches include direct transdifferentiation, such as MyoD converting fibroblasts to muscle (Davis, Weintraub, 1987) and the 2008 conversion of exocrine pancreas cells to beta-like cells in mice (Zhou and Melton).",
        "Signalling adds spatial order. Neural tube cells read a ventral Sonic hedgehog gradient and a dorsal BMP/Wnt gradient and express nested transcription factor domains (Olig2, Nkx2.2, Pax6) that set neuron identity, with mutual repression sharpening the boundaries. Notch-Delta lateral inhibition makes neighbouring cells diverge, giving the salt-and-pepper patterns seen in neurogenesis. Single-cell RNA-seq now lets researchers reconstruct these trajectories, using methods such as RNA velocity (La Manno et al., 2018) and optimal-transport models (Schiebinger et al., 2019).",
      ],
      words: [
        ["attractor", "a stable steady state of a regulatory network, matching a cell type"],
        ["pioneer factor", "a transcription factor able to bind closed chromatin and open it"],
        ["transdifferentiation", "converting one specialised cell type directly into another"],
        ["lateral inhibition", "neighbouring cells use Notch-Delta signalling to take different fates"],
        ["RNA velocity", "inferring a cell's direction of change from spliced and unspliced RNA counts"],
      ],
      quiz: [
        { q: "In the attractor view, what is a cell type?", options: ["A random pile of proteins", "A region of the genome that is deleted", "A stable steady state of the gene regulatory network"], answer: 2, why: "Positive feedback and mutual repression create stable expression patterns that cells remain in." },
        { q: "Why are Oct4, Sox2 and Klf4 called pioneer factors?", options: ["They bind condensed chromatin and open it for other factors", "They digest DNA", "They are made only in embryos"], answer: 0, why: "Pioneer factors can access nucleosome-bound sites and make enhancers available, enabling reprogramming." },
      ],
    },
    frontier: {
      big: "Stem cells are now used to build whole-embryo models, to treat disease in early clinical trials, and, through partial reprogramming, to try to reverse features of ageing.",
      body: [
        "Stem-cell-derived embryo models have advanced rapidly. In 2023 two groups (Weatherbee et al., Zernicka-Goetz lab, and Oldak et al., Hanna lab) reported human embryo models made from pluripotent cells that go on to form structures resembling the early post-implantation embryo, and mouse models have been grown to organogenesis stages. They shed light on a period of development that cannot normally be studied. International guidance from the ISSCR holds that such models must not be transferred to a uterus, and governance of the technology is still being written.",
        "Therapies are moving into patients. In 2025 Nature published first-in-human reports of dopamine neuron precursors derived from stem cells and transplanted into people with Parkinson's disease, with early safety data and signs of graft survival, and trials of iPS cell-derived heart and eye tissue continue. Partial reprogramming tries to use short, controlled bursts of Yamanaka factors to restore youthful cell state without erasing identity: Ocampo and colleagues (Cell, 2016) extended the lifespan of progeroid mice, and Lu and colleagues (Nature, 2020) used OSK to restore vision in aged and glaucomatous mice. Safety, in particular the risk of teratomas and loss of identity, remains the main barrier.",
        "Atlases and models are changing how the landscape is studied. The Human Cell Atlas, including Tabula Sapiens (Science, 2022), is cataloguing cell types across organs. Lineage tracing combined with single-cell sequencing measures actual fate decisions rather than inferring them. Machine-learning initiatives, among them the Arc Institute's State model and 2025 Virtual Cell Challenge, aim to predict how a cell responds to perturbations, a computational version of tilting the landscape and seeing where the marble goes. These models are still limited by data and by how poorly they generalise to unseen cell types.",
      ],
      words: [
        ["embryo model", "a stem-cell-derived structure that mimics part of an early embryo"],
        ["partial reprogramming", "briefly applying reprogramming factors to rejuvenate cells without losing identity"],
        ["teratoma", "a tumour of mixed tissues that pluripotent cells can form if they persist"],
        ["Human Cell Atlas", "an international effort to map every human cell type"],
      ],
      quiz: [
        { q: "What is the aim of partial reprogramming?", options: ["To reset age-related features of a cell while keeping its identity", "To turn every cell into a stem cell", "To delete the genome"], answer: 0, why: "Short bursts of OSK or OSKM are used to rejuvenate cells without going all the way to pluripotency." },
        { q: "What does ISSCR guidance say about embryo models?", options: ["They should be transferred into a uterus to test them", "They are not subject to any guidance", "They must not be transferred to a uterus"], answer: 2, why: "The ISSCR guidelines prohibit transferring embryo models to a human or animal uterus." },
      ],
      open: [
        "How can partial reprogramming be made safe and controllable in a living tissue?",
        "How faithfully do embryo models reproduce real development, and what ethical limits should apply to them?",
        "Can AI models learn the landscape well enough to predict the effect of an untested perturbation in a new cell type?",
      ],
    },
  },
  sources: [
    ["Biology 2e, Cell Differentiation and Stem Cells — OpenStax", "https://openstax.org/books/biology-2e/pages/1-introduction"],
    ["The Nobel Prize in Physiology or Medicine 2012: Gurdon and Yamanaka — NobelPrize.org", "https://www.nobelprize.org/prizes/medicine/2012/press-release/"],
    ["Takahashi & Yamanaka, Induction of pluripotent stem cells from mouse embryonic and adult fibroblast cultures — Cell, 2006", "https://doi.org/10.1016/j.cell.2006.07.024"],
    ["Weatherbee et al., Pluripotent stem cell-derived model of the post-implantation human embryo — Nature, 2023", "https://doi.org/10.1038/s41586-023-06368-y"],
    ["Oldak et al., Complete human day 14 post-implantation embryo models from naive ES cells — Nature, 2023", "https://doi.org/10.1038/s41586-023-06604-5"],
    ["Ocampo et al., In vivo amelioration of age-associated hallmarks by partial reprogramming — Cell, 2016", "https://doi.org/10.1016/j.cell.2016.11.052"],
    ["Lu et al., Reprogramming to recover youthful epigenetic information and restore vision — Nature, 2020", "https://doi.org/10.1038/s41586-020-2975-4"],
  ],
  visual(host) {
    return stage3d(host, api => {
      const { THREE, scene, camera, controls, ui } = api;
      controls.autoRotate = false; controls.target.set(0, 0.2, 0.2); controls.maxPolarAngle = 1.5;
      camera.position.set(0, 9, 13);
      const NX = 72, NZ = 84, X0 = -5.6, X1 = 5.6, Z0 = -5.6, Z1 = 5.6;
      const geo = new THREE.BufferGeometry();
      const pos = new Float32Array(NX * NZ * 3), col = new Float32Array(NX * NZ * 3), idx = [];
      const cA = new THREE.Color("#1c4a52"), cB = new THREE.Color("#3f8f86"), tmp = new THREE.Color();
      const fcol = FATES.map(f => new THREE.Color(f.col));
      for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
        const k = j * NX + i, x = lerp(X0, X1, i / (NX - 1)), z = lerp(Z0, Z1, j / (NZ - 1));
        pos[k * 3] = x; pos[k * 3 + 2] = z;
        // vertex colour: base teal by depth; valley floors tinted by fate group and fate
        const cs = centers(z), s1 = sm(-2.4, 0.4, z), s2 = sm(0.6, 3.2, z);
        let best = 0, bd = 9; cs.forEach((c, q) => { const d = Math.abs(x - c); if (d < bd) { bd = d; best = q; } });
        const w = lerp(1.9, 0.8, sm(-4, 3, z)), near = Math.exp(-((bd / w) ** 2));
        tmp.copy(cA).lerp(cB, clamp(0.5 - 0.15 * z, 0, 1) * (1 - near));
        const gc = new THREE.Color(GCOL[FATES[best].g]);
        tmp.lerp(gc, near * s1 * 0.38).lerp(fcol[best], near * s2 * 0.5);
        col[k * 3] = tmp.r; col[k * 3 + 1] = tmp.g; col[k * 3 + 2] = tmp.b;
      }
      for (let j = 0; j < NZ - 1; j++) for (let i = 0; i < NX - 1; i++) { const a = j * NX + i; idx.push(a, a + NX, a + 1, a + 1, a + NX, a + NX + 1); }
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.BufferAttribute(col, 3)); geo.setIndex(idx);
      function rebuild() {
        for (let k = 0; k < NX * NZ; k++) pos[k * 3 + 1] = height(pos[k * 3], pos[k * 3 + 2]);
        geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
      }
      TILT = 0; rebuild();
      const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, metalness: 0.05, side: THREE.DoubleSide }));
      const wire = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: "#c9f2ea", wireframe: true, transparent: true, opacity: 0.07 }));
      scene.add(mesh, wire);

      // labels
      FATES.forEach((f, k) => { const s = label(THREE, f.n, f.col); s.position.set(XF[k], height(XF[k], 5.0) - 0.1, 6.0); scene.add(s); });
      const zones = [["PLURIPOTENT", -4.2], ["MULTIPOTENT", -0.2], ["UNIPOTENT", 4.0]];
      zones.forEach(([n, z]) => { const s = label(THREE, n, "rgba(243,236,224,.75)", 2.4, 0.4, 44); s.position.set(-5.4, height(-5.2, z) + 0.5, z); scene.add(s); });
      const top = label(THREE, "start: a stem cell", "#f3ece0", 3.2, 0.5, 46); top.position.set(0, height(0, -5) + 1.6, -5); scene.add(top);
      const oskm = label(THREE, "Oct4 · Sox2 · Klf4 · c-Myc", C.gold, 4.2, 0.6, 50); oskm.position.set(0, height(0, -4.6) + 2.6, -4.6); oskm.material.opacity = 0; scene.add(oskm);
      const rings = []; // reprogramming pulses

      // marbles
      const mg = new THREE.SphereGeometry(0.17, 18, 14);
      const marbles = []; const MAXM = 60;
      function addMarble(delay) {
        if (marbles.length >= MAXM) { const o = marbles.shift(); scene.remove(o.mesh); o.mesh.material.dispose(); }
        const m = new THREE.Mesh(mg, new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.25, metalness: 0.1, emissive: "#000000" }));
        const mb = { mesh: m, x: rnd(-0.9, 0.9), z: rnd(-5.0, -4.4), yo: 3.5, delay, lift: -1, from: null, to: null };
        m.visible = false; scene.add(m); marbles.push(mb);
      }
      function release() { for (let i = 0; i < 14; i++) addMarble(i * 0.12 + rnd(0, 0.2)); }
      function reprogram() {
        oskmT = 3;
        for (const m of marbles) { m.lift = 0; m.from = { x: m.x, z: m.z, y: height(m.x, m.z) + 0.17 + m.yo }; m.to = { x: rnd(-0.9, 0.9), z: rnd(-5.0, -4.4) }; m.delay = 0; m.visible = true; }
        rings.push(0);
      }
      let oskmT = 0;
      ui.button("Release cells", release);
      ui.button("Reprogram (Yamanaka factors)", reprogram);
      ui.button("Clear", () => { for (const m of marbles) { scene.remove(m.mesh); m.mesh.material.dispose(); } marbles.length = 0; });
      let signal = 0;
      ui.slider("Signal", -10, 10, 1, 0, v => {
        signal = v / 10; if (signal !== TILT) { TILT = signal; rebuild(); }
        return v === 0 ? "none" : v < 0 ? "left " + Math.abs(v) : "right " + v;
      });
      const read = ui.readout();
      let rt = 0;

      function colorFor(m) {
        const s1 = sm(-2.4, 0.4, m.z), s2 = sm(0.6, 3.2, m.z), f = fateOf(m.x);
        const c = new THREE.Color("#ffffff").lerp(new THREE.Color(GCOL[FATES[f].g]), s1).lerp(fcol[f], s2);
        return c;
      }
      function readout() {
        const cnt = [0, 0, 0, 0]; let pl = 0, mu = 0, un = 0, n = 0;
        for (const m of marbles) {
          if (!m.mesh.visible) continue; n++;
          if (m.z < -2.0) pl++; else if (m.z < 2.4) mu++; else { un++; cnt[fateOf(m.x)]++; }
        }
        const tilt = TILT === 0 ? "No signal: the first choice is close to a coin flip." : TILT < 0 ? "The signal tilts the hill to the left, biasing cells toward blood and muscle." : "The signal tilts the hill to the right, biasing cells toward nerve and skin.";
        if (n === 0) return "Press Release cells. Each marble is one cell, and the height of the landscape is how hard it is to change state. " + tilt;
        return `Potency now: ${pl} pluripotent (top), ${mu} multipotent (between forks), ${un} committed. Fates so far: blood ${cnt[0]}, muscle ${cnt[1]}, nerve ${cnt[2]}, skin ${cnt[3]}. ` + tilt + " Once a marble is deep in a valley, tilting no longer changes its fate; only reprogramming lifts it back up.";
      }

      return (t, dt) => {
        const step = dt / 3;
        for (const m of marbles) {
          if (m.delay > 0) { m.delay -= dt; if (m.delay > 0) continue; m.mesh.visible = true; }
          m.mesh.visible = true;
          if (m.lift >= 0) {
            m.lift += dt / 1.8; const k = clamp(m.lift, 0, 1), e = k * k * (3 - 2 * k);
            const x = lerp(m.from.x, m.to.x, e), z = lerp(m.from.z, m.to.z, e);
            m.mesh.position.set(x, lerp(m.from.y, height(m.to.x, m.to.z) + 0.17, e) + Math.sin(Math.PI * k) * 3.2, z);
            m.mesh.material.emissive.set("#ffcf5a"); m.mesh.material.emissiveIntensity = 0.8 * Math.sin(Math.PI * k) + 0.1;
            if (m.lift >= 1) { m.lift = -1; m.x = m.to.x; m.z = m.to.z; m.yo = 0; m.mesh.material.emissiveIntensity = 0; }
            continue;
          }
          for (let s = 0; s < 3; s++) {
            const e = 0.02, gx = (height(m.x + e, m.z) - height(m.x - e, m.z)) / (2 * e), gz = (height(m.x, m.z + e) - height(m.x, m.z - e)) / (2 * e);
            const sq = Math.sqrt(step) * 0.7;
            m.x += -4 * gx * step + sq * rnd(-1, 1) * 0.9; m.z += -4 * gz * step + sq * rnd(-1, 1) * 0.5;
            m.x = clamp(m.x, -5.3, 5.3); m.z = clamp(m.z, -5.4, 4.9);
          }
          if (m.yo > 0) m.yo = Math.max(0, m.yo - dt * 6);
          m.mesh.position.set(m.x, height(m.x, m.z) + 0.17 + m.yo, m.z);
          m.mesh.material.color.copy(colorFor(m));
        }
        if (oskmT > 0) { oskmT -= dt; oskm.material.opacity = clamp(oskmT, 0, 1); oskm.position.y = height(0, -4.6) + 2.6 + (3 - oskmT) * 0.3; }
        rt += dt; if (rt > 0.3) { rt = 0; read.textContent = readout(); }
      };
    }, { cam: [0, 9, 13] });
  },
};
