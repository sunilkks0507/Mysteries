import { stage2d, stage3d, C, rnd, clamp, text, arrow, fmt, reduced } from "../kit.js";

// What each clickable part is and does. Keys are stored on meshes as userData.part.
const PARTS = {
  membrane: ["Cell membrane", "A thin oily double layer (phospholipid bilayer) that wraps the cell. Protein channels and pumps in it decide what gets in and out."],
  nucleus: ["Nucleus", "Holds the DNA, the cell's instruction book, inside a double membrane with pores. Genes are copied into RNA here."],
  nucleolus: ["Nucleolus", "A dense spot inside the nucleus where ribosomal RNA is made and ribosome parts are assembled."],
  mito: ["Mitochondrion", "The power station: burns sugar with oxygen to make most of the cell's ATP. It has its own small DNA because it descends from a bacterium."],
  rer: ["Rough ER", "Folded membrane sheets studded with ribosomes. Proteins meant for membranes or for export are built and folded here."],
  ser: ["Smooth ER", "Tubes with no ribosomes. They make lipids, store calcium and help break down toxins (very busy in liver cells)."],
  golgi: ["Golgi apparatus", "The post office: a stack of flattened sacs that tags, trims and sorts proteins, then ships them off in vesicles."],
  ribo: ["Ribosomes", "Tiny machines that read messenger RNA and join amino acids into proteins. Every living cell has them, millions in a human cell."],
  lyso: ["Lysosome", "A bag of digestive enzymes, kept acidic, that breaks down worn-out parts, food particles and invading bacteria."],
  vesicle: ["Vesicle", "A small bubble of membrane that carries cargo, for example from the Golgi to the cell surface, where it fuses and releases its contents."],
  wall: ["Cell wall", "A stiff box of cellulose outside the membrane. It gives plant cells their shape and stops them bursting when full of water."],
  chloro: ["Chloroplast", "Captures sunlight and uses it to turn carbon dioxide and water into sugar. Like mitochondria, it has its own DNA: it descends from a cyanobacterium."],
  vacuole: ["Central vacuole", "A huge water-filled sac. Its pressure pushes out on the wall and keeps the plant firm; it also stores sugars, pigments and waste."],
  bwall: ["Bacterial cell wall", "A mesh of peptidoglycan around the membrane. Penicillin works by stopping bacteria from building it."],
  bmem: ["Cell membrane", "The bacterium's only membrane. With no mitochondria, its energy-making machinery sits right here in the membrane."],
  nucleoid: ["Nucleoid", "The single loop-shaped chromosome, tangled up in the cytoplasm. There is no nucleus and no membrane around it."],
  plasmid: ["Plasmid", "A small extra ring of DNA. Plasmids often carry antibiotic-resistance genes and can be passed from one bacterium to another."],
  bribo: ["Ribosomes (70S)", "Smaller than ours (70S versus 80S). Many antibiotics jam bacterial ribosomes while leaving human ones alone."],
  flag: ["Flagellum", "A whip spun by a rotary motor in the membrane, powered by a flow of protons. It can spin over a hundred turns per second."],
  pili: ["Pili", "Thin hair-like filaments used to stick to surfaces and, in some cases, to pull DNA in from neighbours."],
};

const MODES = ["Animal", "Plant", "Bacterium"];

export default {
  id: "cells",
  title: "Cells",
  station: "cell",
  hook: "You are made of about 37 trillion tiny living rooms, each one busier than a city.",
  analogy: "A cell is like a walled factory town. The nucleus is the library where the blueprints are kept, ribosomes are the workers reading copies of the blueprints, mitochondria are the power plants, the Golgi is the post office, and the membrane is the town wall with guarded gates.",
  model: {
    title: "Build-a-cell",
    try: "Drag to spin the cell and tap any part to learn its job. Switch between animal, plant and bacterium to see what changes, then slide the cell size up and watch the surface-to-volume ratio fall.",
  },
  levels: {
    explorer: {
      big: "Every living thing is made of cells, tiny bags of life that take in food, use energy, grow and make more of themselves.",
      body: [
        "A cell is the smallest thing that is alive. Some living things, like bacteria, are just one cell. You are made of tens of trillions of them, and most are far too small to see without a microscope. A line of about fifty typical body cells would only be as wide as this full stop.",
        "Inside a cell there are smaller parts called organelles, a word that means little organs. Each one has a job. The nucleus keeps the cell's instructions, called DNA. Mitochondria release energy from food. Tiny ribosomes build proteins, the cell's main building blocks and machines. A thin skin called the membrane wraps everything up and controls what goes in and out.",
        "Not all cells look alike. Plant cells have a stiff wall around them, green chloroplasts that catch sunlight, and a big water bag that keeps the plant firm. Bacteria are much smaller and simpler: they have no nucleus at all, and their DNA just floats inside. Cells stay small for a good reason: a small cell has lots of skin compared with its inside, so food and oxygen can reach every part quickly.",
      ],
      words: [["cell", "the smallest unit of life"], ["organelle", "a part inside a cell with its own job"], ["nucleus", "the part that holds a cell's DNA instructions"], ["membrane", "the thin skin around a cell that controls what goes in and out"], ["bacterium", "a tiny single-celled living thing with no nucleus"]],
      quiz: [
        { q: "Which part of a plant cell catches sunlight to make food?", options: ["The nucleus", "The chloroplast", "The cell wall"], answer: 1, why: "Chloroplasts hold green chlorophyll, which captures light to make sugar." },
        { q: "What is missing from a bacterium that animal and plant cells have?", options: ["A membrane", "Ribosomes", "A nucleus"], answer: 2, why: "Bacteria keep their DNA loose in the cell; they have no nucleus around it." },
      ],
    },
    builder: {
      big: "Cells come in two basic designs, prokaryotic and eukaryotic, and their size is limited by the ratio of surface area to volume.",
      body: [
        "Cell theory has three parts: all living things are made of cells, the cell is the basic unit of life, and new cells only come from existing cells by division. Prokaryotes (bacteria and archaea) are usually 1 to 5 micrometres long and have no membrane-bound organelles: their single circular chromosome sits in a region called the nucleoid. Eukaryotes (animals, plants, fungi, protists) are typically 10 to 100 micrometres and divide their interior into membrane-bound compartments.",
        "Proteins follow an assembly line through these compartments. DNA in the nucleus is transcribed into messenger RNA, which travels out through nuclear pores. Ribosomes on the rough endoplasmic reticulum translate it into protein, the Golgi apparatus modifies and sorts it, and vesicles carry it to the membrane for export. Mitochondria supply ATP through aerobic respiration, and plant chloroplasts make glucose by photosynthesis.",
        "Why are cells small? For a sphere of radius r, surface area is 4πr² and volume is (4/3)πr³, so surface area divided by volume is 3/r. Double the radius and each unit of volume has only half as much membrane to feed it and remove its waste. That is why large organisms are made of many small cells, and why cells that absorb a lot, like those lining your gut, are covered in tiny folds called microvilli.",
      ],
      words: [["prokaryote", "a cell with no nucleus or membrane-bound organelles (bacteria, archaea)"], ["eukaryote", "a cell with a nucleus and membrane-bound organelles"], ["ATP", "the small molecule cells use as an energy currency"], ["endoplasmic reticulum", "a network of membranes where proteins and lipids are made"], ["surface area to volume ratio", "how much outside surface a cell has for each unit of its inside"]],
      quiz: [
        { q: "A spherical cell's radius triples. What happens to its surface-area-to-volume ratio?", options: ["It triples", "It falls to one third", "It stays the same"], answer: 1, why: "SA/V for a sphere is 3/r, so tripling r divides the ratio by three." },
        { q: "Which route does a protein made for export usually take?", options: ["Rough ER, then Golgi, then vesicle to the membrane", "Nucleus, then mitochondrion, then lysosome", "Golgi, then nucleus, then rough ER"], answer: 0, why: "Secreted proteins are made on rough ER ribosomes, processed in the Golgi and carried out in vesicles." },
      ],
    },
    scholar: {
      big: "The eukaryotic cell is a chimera built by endosymbiosis, and its compartments let incompatible chemistry run side by side under tight molecular control.",
      body: [
        "Mitochondria and chloroplasts descend from free-living bacteria (an alphaproteobacterium and a cyanobacterium) that were engulfed and retained, the endosymbiotic theory championed by Lynn Margulis in the 1960s. The evidence is strong: both organelles have double membranes, circular genomes, 70S-type ribosomes and divide by fission, and their genes branch within bacterial lineages. Most of their original genes moved to the nucleus, so organelle proteins are now imported through TOM/TIM or TOC/TIC translocases.",
        "Compartments make chemistry possible that would clash in one space. Lysosomes hold about pH 4.5 to 5 for acid hydrolases while the cytosol sits near pH 7.2; the mitochondrial inner membrane holds a proton-motive force of roughly 150 to 200 mV that drives ATP synthase. Proteins are routed by signal sequences: an N-terminal signal peptide sends a nascent chain via the signal recognition particle to the ER, mannose-6-phosphate tags direct enzymes to lysosomes, and a nuclear localisation signal admits proteins through the nuclear pore complex, one of the largest machines in the cell (around 1,000 protein subunits).",
        "Not all organisation needs membranes. The nucleolus is a biomolecular condensate, a liquid-like droplet that forms by phase separation of RNA and proteins, as do stress granules and P-bodies. Prokaryotes are also more organised than once thought: bacteria have cytoskeletal homologues (FtsZ is related to tubulin, MreB to actin), protein-shelled carboxysomes, and some, like planctomycetes and magnetotactic bacteria, build internal membrane compartments.",
      ],
      words: [["endosymbiosis", "one cell living inside another, which became permanent for mitochondria and chloroplasts"], ["signal sequence", "a short stretch of a protein that acts as its address label"], ["proton-motive force", "the electrochemical gradient of protons across a membrane that powers ATP synthesis"], ["biomolecular condensate", "a membraneless compartment formed by phase separation"], ["nuclear pore complex", "the huge protein gateway through the nuclear envelope"]],
      quiz: [
        { q: "Which observation does NOT support the endosymbiotic origin of mitochondria?", options: ["They have circular genomes and 70S-like ribosomes", "Most of their proteins are encoded in the nucleus", "They divide by a fission-like process"], answer: 1, why: "Nuclear encoding reflects later gene transfer to the host; the other features are bacterial traits the organelle kept." },
        { q: "Why can the nucleolus exist without a membrane?", options: ["It forms by liquid-liquid phase separation of RNA and proteins", "It is held together by a protein shell like a carboxysome", "It is surrounded by its own lipid bilayer"], answer: 0, why: "The nucleolus is a condensate: multivalent interactions between RNAs and proteins make it separate from the nucleoplasm like oil in water." },
      ],
    },
    frontier: {
      big: "Cell biology is being rewritten by new organelles, new ancestors and whole-body cell atlases, and the next goal is a predictive virtual cell.",
      body: [
        "Organelles are still being discovered. In 2024 Tyler Coale, Jonathan Zehr and colleagues showed in Science that UCYN-A, a nitrogen-fixing cyanobacterium inside the marine alga Braarudosphaera bigelowii, imports host proteins and divides in step with the host cell. They called it the nitroplast, the first known nitrogen-fixing organelle and only the third known case of a primary endosymbiont becoming an organelle, after mitochondria and plastids.",
        "Where did the eukaryotic cell come from? Asgard archaea, first found in deep-sea sediment genomes in 2015, carry genes once thought unique to eukaryotes. In 2023 Christa Schleper's group imaged Lokiarchaeum ossiferum, a cultured Asgard archaeon with an actin cytoskeleton and long branching protrusions, and Laura Eme, Thijs Ettema and colleagues placed eukaryotes as a sister group to Hodarchaeales, within the Heimdallarchaeia. The emerging picture is an archaeal host that partnered with a bacterium, but the timing and order of events (did the nucleus or the mitochondrion come first?) remain debated.",
        "Mapping and modelling cells is the other frontier. The Human Cell Atlas, launched in 2016, published a Nature collection of more than 40 papers in November 2024 charting cell types across tissues with single-cell genomics. Building on such data, groups including the Arc Institute and the Chan Zuckerberg Initiative are training AI 'virtual cell' models to predict how cells respond to genetic or drug perturbations. Arc's first Virtual Cell Challenge (2025) found that models still did not consistently beat simple baselines, a sign of how hard the problem is.",
      ],
      words: [["nitroplast", "a nitrogen-fixing organelle in a marine alga, derived from the cyanobacterium UCYN-A"], ["Asgard archaea", "a group of archaea that are the closest known prokaryotic relatives of eukaryotes"], ["single-cell RNA sequencing", "measuring which genes are active in each individual cell"], ["virtual cell", "a computer model that aims to predict a cell's behaviour from its molecular state"]],
      quiz: [
        { q: "What made researchers call UCYN-A an organelle rather than a symbiont in 2024?", options: ["It photosynthesises inside the host", "It imports proteins made by the host and divides in sync with the host cell", "It has lost all of its own DNA"], answer: 1, why: "Protein import and coordinated division show the host controls it, the key criteria used for mitochondria and plastids." },
        { q: "According to 2023 phylogenomic work, eukaryotes branch closest to which group?", options: ["Hodarchaeales within the Asgard archaea", "Alphaproteobacteria", "Cyanobacteria"], answer: 0, why: "Eme and colleagues placed eukaryotes as sister to Hodarchaeales; alphaproteobacteria gave rise to the mitochondrion, not the host." },
      ],
      open: [
        "In what order did the nucleus, the endomembrane system and the mitochondrion arise during eukaryogenesis?",
        "How many cell types and cell states does a human body really contain, and how should a 'type' be defined?",
        "Can an AI model trained on atlas data predict a cell's response to a perturbation it has never seen?",
      ],
    },
  },
  sources: [
    ["Biology 2e, Chapter 4: Cell Structure — OpenStax, 2018", "https://openstax.org/books/biology-2e/pages/4-introduction"],
    ["Structure of a cell — Khan Academy", "https://www.khanacademy.org/science/biology/structure-of-a-cell"],
    ["The Cell: A Molecular Approach (Cooper) — NCBI Bookshelf", "https://www.ncbi.nlm.nih.gov/books/NBK9839/"],
    ["Coale et al., Nitrogen-fixing organelle in a marine alga — Science, 2024", "https://doi.org/10.1126/science.adk1075"],
    ["Eme et al., Inference and reconstruction of the heimdallarchaeial ancestry of eukaryotes — Nature, 2023", "https://doi.org/10.1038/s41586-023-06186-2"],
    ["Rodrigues-Oliveira et al., Actin cytoskeleton and complex cell architecture in an Asgard archaeon — Nature, 2023", "https://doi.org/10.1038/s41586-022-05550-y"],
    ["Human Cell Atlas achieves leap in understanding of the human body — Human Cell Atlas, 2024", "https://www.humancellatlas.org/news/human-cell-atlas-achieves-leap-in-understanding-of-the-human-body-2721/"],
  ],

  visual(host) {
    return stage3d(host, api => {
      const { THREE, scene, camera, controls, renderer, ui } = api;
      const cv = renderer.domElement;
      controls.autoRotateSpeed = 0.6;
      const pickables = [];
      const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.05, ...o });
      const glassy = (color, opacity) => mat(color, { transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide });
      const tag = (obj, part, shell = false) => { obj.userData.part = part; obj.userData.shell = shell; pickables.push(obj); return obj; };
      const randDir = () => new THREE.Vector3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize();
      const randIn = (r, avoid = [], minD = 0) => {
        for (let k = 0; k < 60; k++) {
          const p = randDir().multiplyScalar(Math.cbrt(Math.random()) * r);
          if (avoid.every(([c, d]) => p.distanceTo(c) > d)) return p;
        }
        return randDir().multiplyScalar(r * 0.9);
      };
      const animators = []; // per-mode animation callbacks

      // ── shared builders
      function mitochondria(g, n, R, avoid) {
        for (let i = 0; i < n; i++) {
          const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.65, 6, 12), mat("#ff8a4c", { emissive: "#000" }));
          m.position.copy(randIn(R, avoid)); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), randDir());
          // cristae hint: a thin inner ridge
          const ridge = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 6, 16), mat("#ffd0a8"));
          ridge.rotation.x = Math.PI / 2; m.add(ridge);
          tag(m, "mito"); g.add(m);
          const ph = rnd(0, 6), base = m.position.clone();
          animators.push((t, list) => { if (list !== g) return; m.position.set(base.x + Math.sin(t * 0.7 + ph) * 0.06, base.y + Math.cos(t * 0.5 + ph) * 0.06, base.z); });
        }
      }
      function freeRibosomes(g, n, R, avoid, part = "ribo", size = 0.05) {
        const im = new THREE.InstancedMesh(new THREE.SphereGeometry(size, 6, 6), mat("#e7b3ff", { emissive: "#000" }), n);
        const M = new THREE.Matrix4();
        for (let i = 0; i < n; i++) { M.makeTranslation(...randIn(R, avoid).toArray()); im.setMatrixAt(i, M); }
        tag(im, part); g.add(im); return im;
      }
      function nucleus(g, pos, r) {
        const nu = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 30), glassy("#6fa8ff", 0.5));
        nu.material.emissive = new THREE.Color("#000"); nu.position.copy(pos); tag(nu, "nucleus"); g.add(nu);
        // pores
        const pores = new THREE.InstancedMesh(new THREE.TorusGeometry(0.07, 0.02, 4, 10), mat("#cfe3ff"), 40); const M = new THREE.Matrix4(), q = new THREE.Quaternion();
        for (let i = 0; i < 40; i++) { const d = randDir(); q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), d); M.compose(d.clone().multiplyScalar(r), q, new THREE.Vector3(1, 1, 1)); pores.setMatrixAt(i, M); }
        nu.add(pores);
        const no = new THREE.Mesh(new THREE.SphereGeometry(r * 0.36, 24, 18), mat("#2f4fd6", { emissive: "#000" }));
        no.position.copy(pos).add(new THREE.Vector3(r * 0.2, r * 0.15, 0)); tag(no, "nucleolus"); g.add(no);
        // chromatin squiggle
        const pts = []; for (let i = 0; i < 40; i++) pts.push(randDir().multiplyScalar(rnd(0.3, 0.85) * r));
        const chrom = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 200, 0.025, 5), mat("#9fc4ff"));
        chrom.position.copy(pos); g.add(chrom);
        return nu;
      }
      function roughER(g, center, r0, n) {
        const grp = new THREE.Group(); grp.position.copy(center);
        for (let i = 0; i < n; i++) {
          const rr = r0 + i * 0.28;
          const sheet = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.07, 8, 60, Math.PI * 1.15), mat("#57c4b0", { emissive: "#000" }));
          sheet.rotation.set(rnd(-0.3, 0.3) + Math.PI / 2, rnd(-0.3, 0.3), 0.6 + i * 0.25); sheet.scale.z = 1.6;
          // ribosome studs
          const studs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.045, 5, 5), mat("#e7b3ff"), 40); const M = new THREE.Matrix4();
          for (let k = 0; k < 40; k++) { const a = Math.PI * 1.15 * k / 40, s = (k % 2 ? 1 : -1) * 0.08; M.makeTranslation(Math.cos(a) * (rr + s), Math.sin(a) * (rr + s), rnd(-0.06, 0.06)); studs.setMatrixAt(k, M); }
          sheet.add(studs); grp.add(sheet);
        }
        tag(grp, "rer"); g.add(grp);
      }
      function smoothER(g, center, n) {
        const grp = new THREE.Group();
        for (let i = 0; i < n; i++) {
          const pts = []; let p = center.clone().add(randDir().multiplyScalar(0.4));
          for (let k = 0; k < 7; k++) { pts.push(p.clone()); p = p.clone().add(randDir().multiplyScalar(0.45)); }
          grp.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.08, 8), mat("#a8e070", { emissive: "#000" })));
        }
        tag(grp, "ser"); g.add(grp);
      }
      function golgi(g, pos, look) {
        const grp = new THREE.Group(); grp.position.copy(pos);
        for (let i = 0; i < 5; i++) {
          const r = 1.1 - i * 0.04;
          const c = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 6, -0.7, 1.4, Math.PI / 2 - 0.45, 0.9), mat(i % 2 ? "#ffcf5a" : "#f0b43a", { side: THREE.DoubleSide, emissive: "#000" }));
          c.position.x = -r + i * 0.13 - 0.3; grp.add(c);
        }
        grp.lookAt(look); grp.rotateY(Math.PI / 2);
        tag(grp, "golgi"); g.add(grp); return grp;
      }
      function lysosomes(g, n, R, avoid) {
        for (let i = 0; i < n; i++) {
          const l = new THREE.Mesh(new THREE.SphereGeometry(rnd(0.2, 0.3), 16, 12), mat("#c06cff", { emissive: "#000" }));
          l.position.copy(randIn(R, avoid)); tag(l, "lyso"); g.add(l);
        }
      }
      function vesicles(g, from, R, n) {
        for (let i = 0; i < n; i++) {
          const v = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), mat("#ffe08a", { emissive: "#000" }));
          tag(v, "vesicle"); g.add(v);
          const dir = randDir(), speed = rnd(0.25, 0.45); let s = rnd(0, 1);
          animators.push((t, list, dt) => {
            if (list !== g) return; s += dt * speed * (reduced ? 0.3 : 1) / R; if (s > 1) s = 0;
            v.position.copy(from).lerp(dir.clone().multiplyScalar(R * 0.95), s); v.scale.setScalar(s > 0.92 ? (1 - s) * 12 : 1);
          });
        }
      }

      // ── ANIMAL
      const animal = new THREE.Group();
      {
        const R = 4;
        tag(animal.add(new THREE.Mesh(new THREE.SphereGeometry(R, 64, 48), glassy("#ff9ec7", 0.16))).children.at(-1), "membrane", true);
        const nPos = new THREE.Vector3(-0.5, 0.2, 0);
        nucleus(animal, nPos, 1.3); roughER(animal, nPos, 1.65, 3);
        const gp = new THREE.Vector3(1.9, -0.6, 0.9); golgi(animal, gp, nPos);
        smoothER(animal, new THREE.Vector3(0.4, 1.9, -1.2), 3);
        const avoid = [[nPos, 2.6], [gp, 1.3]];
        mitochondria(animal, 8, R - 0.6, avoid); lysosomes(animal, 4, R - 0.5, avoid);
        freeRibosomes(animal, 220, R - 0.2, [[nPos, 1.4]]); vesicles(animal, gp.clone().add(new THREE.Vector3(0.6, 0, 0.2)), R, 6);
      }
      // ── PLANT
      const plant = new THREE.Group();
      {
        const W = 9.2, H = 6.6, D = 6.6;
        const wall = new THREE.Mesh(new THREE.BoxGeometry(W, H, D), glassy("#8be08b", 0.12));
        wall.add(new THREE.LineSegments(new THREE.EdgesGeometry(wall.geometry), new THREE.LineBasicMaterial({ color: "#8be08b", transparent: true, opacity: 0.7 })));
        tag(wall, "wall", true); plant.add(wall);
        const mem = new THREE.Mesh(new THREE.BoxGeometry(W - 0.35, H - 0.35, D - 0.35), glassy("#ff9ec7", 0.08)); tag(mem, "membrane", true); plant.add(mem);
        const vac = new THREE.Mesh(new THREE.SphereGeometry(2.4, 40, 30), glassy("#6fd3ff", 0.32)); vac.scale.set(1.35, 0.95, 0.95); vac.position.set(0.6, 0, 0);
        vac.material.emissive = new THREE.Color("#000"); tag(vac, "vacuole", true); plant.add(vac);
        const nPos = new THREE.Vector3(-3.2, 1.3, 1.2); nucleus(plant, nPos, 1.0); roughER(plant, nPos, 1.3, 2);
        const gp = new THREE.Vector3(-3.1, -1.6, -1.4); golgi(plant, gp, nPos);
        smoothER(plant, new THREE.Vector3(-3.4, 0.2, -2.2), 2);
        // chloroplasts circulate around the vacuole (cytoplasmic streaming)
        for (let i = 0; i < 10; i++) {
          const c = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 14), mat("#3fae4a", { emissive: "#000" })); c.scale.set(1.5, 0.75, 1);
          for (let k = 0; k < 3; k++) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.16, 10), mat("#1f7a2c")); st.position.set(-0.22 + k * 0.22, 0, 0.3); c.add(st); }
          tag(c, "chloro"); plant.add(c);
          const a0 = i / 10 * Math.PI * 2, tilt = rnd(-0.5, 0.5), rr = 3.3 + rnd(-0.2, 0.3);
          animators.push((t, list) => {
            if (list !== plant) return; const a = a0 + t * (reduced ? 0.03 : 0.12);
            c.position.set(0.6 + Math.cos(a) * rr * 1.05, Math.sin(a) * 2.75 * Math.cos(tilt), Math.sin(a) * 2.75 * Math.sin(tilt) + (i % 2 ? 1.4 : -1.4)); c.rotation.z = a;
          });
        }
        mitochondria(plant, 5, 3.0, [[new THREE.Vector3(0.6, 0, 0), 3.0], [nPos, 1.6]]);
        freeRibosomes(plant, 120, 3.1, [[new THREE.Vector3(0.6, 0, 0), 3.2]]);
        vesicles(plant, gp, 3.2, 3);
      }
      // ── BACTERIUM (drawn ~1/5 of the animal cell's width, like a 2 µm E. coli beside a 10 µm animal cell)
      const bact = new THREE.Group();
      {
        const ghost = new THREE.Mesh(new THREE.SphereGeometry(4, 32, 24), new THREE.MeshBasicMaterial({ color: "#ff9ec7", wireframe: true, transparent: true, opacity: 0.07 }));
        bact.add(ghost);
        const L = 1.2, r = 0.42;
        const w = new THREE.Mesh(new THREE.CapsuleGeometry(r, L, 10, 28), glassy("#ffcf5a", 0.2)); w.rotation.z = Math.PI / 2; tag(w, "bwall", true); bact.add(w);
        const m = new THREE.Mesh(new THREE.CapsuleGeometry(r - 0.05, L, 10, 28), glassy("#ff9ec7", 0.14)); m.rotation.z = Math.PI / 2; tag(m, "bmem", true); bact.add(m);
        const pts = []; for (let i = 0; i < 30; i++) pts.push(new THREE.Vector3(rnd(-0.45, 0.45), rnd(-0.18, 0.18), rnd(-0.18, 0.18)));
        const nuc = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 300, 0.018, 5, true), mat("#6fa8ff", { emissive: "#000" })); tag(nuc, "nucleoid"); bact.add(nuc);
        const pl = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.016, 6, 20), mat("#ff7a57", { emissive: "#000" })); pl.position.set(0.62, 0.12, 0.1); tag(pl, "plasmid"); bact.add(pl);
        const pl2 = pl.clone(); pl2.material = pl.material; pl2.position.set(-0.55, -0.15, -0.12); pl2.rotation.x = 1; tag(pl2, "plasmid"); bact.add(pl2);
        const ribo = new THREE.InstancedMesh(new THREE.SphereGeometry(0.022, 5, 5), mat("#e7b3ff", { emissive: "#000" }), 160); const M = new THREE.Matrix4();
        for (let i = 0; i < 160; i++) { M.makeTranslation(rnd(-0.95, 0.95), rnd(-0.3, 0.3), rnd(-0.3, 0.3)); ribo.setMatrixAt(i, M); }
        tag(ribo, "bribo"); bact.add(ribo);
        const fp = []; for (let i = 0; i <= 80; i++) { const s = i / 80; fp.push(new THREE.Vector3(1.0 + s * 3.2, Math.sin(s * 14) * 0.14 * Math.min(1, s * 4), Math.cos(s * 14) * 0.14 * Math.min(1, s * 4))); }
        const fl = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(fp), 200, 0.016, 5), mat("#f3ece0", { emissive: "#000" })); tag(fl, "flag"); bact.add(fl);
        animators.push((t, list) => { if (list === bact) fl.rotation.x = t * (reduced ? 2 : 9); });
        const pg = new THREE.Group();
        for (let i = 0; i < 14; i++) { const d = new THREE.Vector3(rnd(-0.6, 0.6), rnd(-1, 1), rnd(-1, 1)); d.y += Math.sign(d.y) * 0.4; d.normalize(); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.35, 4), mat("#ffe7b0")); p.position.set(rnd(-0.6, 0.6), 0, 0).add(new THREE.Vector3(0, d.y, d.z).normalize().multiplyScalar(0.55)); p.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, d.y, d.z).normalize()); pg.add(p); }
        tag(pg, "pili"); bact.add(pg);
      }
      const groups = [animal, plant, bact];
      groups.forEach(g => scene.add(g));

      // ── size readout overlay (SA:V curve)
      const box = host.querySelector(".stagebox:last-of-type") || cv.parentElement;
      const ov = document.createElement("canvas"); ov.width = 200; ov.height = 120;
      Object.assign(ov.style, { position: "absolute", right: "10px", top: "10px", width: "170px", height: "102px", pointerEvents: "none", background: "rgba(8,26,32,.72)", borderRadius: "8px" });
      box.style.position = box.style.position || "relative"; box.append(ov);
      const octx = ov.getContext("2d");
      const label = document.createElement("div");
      Object.assign(label.style, { position: "absolute", left: "10px", top: "10px", pointerEvents: "none", font: "600 13px system-ui, sans-serif", color: C.ink, background: "rgba(8,26,32,.72)", padding: "4px 8px", borderRadius: "6px", maxWidth: "45%" });
      box.append(label);

      let mode = 0, diam = 20, sel = null, camGoal = null;
      const r = ui.readout();
      const setSel = obj => {
        const prev = sel; sel = obj;
        const glow = (o, on) => o?.traverse?.(m => { if (m.material?.emissive) { m.material.emissive.set(on ? "#ffffff" : "#000000"); m.material.emissiveIntensity = on ? 0.35 : 0; } });
        glow(prev, false); glow(sel, true); say();
      };
      let sizeSl = null;
      ui.toggle(MODES, i => {
        mode = i; groups.forEach((g, j) => (g.visible = j === i)); setSel(null);
        camGoal = i === 2 ? 4.2 : 13; sizeSl?.set(i === 2 ? 2 : 20);
      });
      sizeSl = ui.slider("Cell size (diameter)", 0.5, 100, 0.5, 20, v => { diam = v; say(); return `${v} µm`; });
      sizeSl.set(20);

      function say() {
        const sav = 6 / diam, ref = mode === 2 ? 2 : 20;
        const part = sel ? PARTS[sel.userData.part] : null;
        const head = part ? `${part[0]}: ${part[1]} ` : `${MODES[mode]} cell. Tap any part to see what it does. `;
        const comp = diam > ref * 1.05 ? `Bigger than usual: each cubic micrometre now has only ${(sav / (6 / ref) * 100).toFixed(0)}% of the membrane it would have at ${ref} µm, so food and waste struggle to keep up.`
          : diam < ref * 0.95 ? `Smaller than usual: ${(sav / (6 / ref)).toFixed(1)} times more membrane per unit of volume than at ${ref} µm, so diffusion easily keeps up.`
          : `Surface area / volume = 6/d = ${sav.toFixed(2)} per µm. Double the width and this ratio halves.`;
        r.textContent = head + comp;
        label.textContent = part ? part[0] : `${MODES[mode]} cell, ${diam} µm across`;
      }

      function drawOverlay() {
        const W = 200, H = 120, x0 = 30, y0 = 98, gw = 160, gh = 70; octx.clearRect(0, 0, W, H);
        octx.fillStyle = C.dim; octx.font = "600 12px system-ui"; octx.fillText("surface ÷ volume", 10, 16);
        octx.strokeStyle = C.faint; octx.beginPath(); octx.moveTo(x0, y0 - gh); octx.lineTo(x0, y0); octx.lineTo(x0 + gw, y0); octx.stroke();
        const X = d => x0 + gw * Math.log10(d / 0.5) / Math.log10(200), Y = s => y0 - gh * clamp(Math.log10(s / 0.06) / Math.log10(12 / 0.06), 0, 1);
        octx.strokeStyle = C.sky; octx.lineWidth = 2; octx.beginPath();
        for (let i = 0; i <= 60; i++) { const d = 0.5 * Math.pow(200, i / 60); octx.lineTo(X(d), Y(6 / d)); } octx.stroke();
        octx.fillStyle = C.gold; octx.beginPath(); octx.arc(X(diam), Y(6 / diam), 5, 0, 7); octx.fill();
        octx.fillStyle = C.dim; octx.font = "11px system-ui"; octx.fillText("0.5", x0 - 6, y0 + 13); octx.fillText("100 µm", x0 + gw - 40, y0 + 13);
        octx.fillStyle = C.gold; octx.fillText(`${(6 / diam).toFixed(2)} /µm`, Math.min(X(diam) + 8, 140), Math.max(Y(6 / diam) - 6, 30));
      }

      // ── tap to pick (ignore drags)
      const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(); let downAt = null;
      const onDown = e => { downAt = [e.clientX, e.clientY]; };
      const onUp = e => {
        if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 6) return; downAt = null;
        const b = cv.getBoundingClientRect(); ndc.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
        ray.setFromCamera(ndc, camera);
        const live = pickables.filter(o => { let p = o; while (p) { if (!p.visible) return false; p = p.parent; } return true; });
        const hits = ray.intersectObjects(live, true);
        const owner = o => { while (o && !o.userData.part) o = o.parent; return o; };
        let pick = null, shell = null;
        for (const h of hits) { const o = owner(h.object); if (!o) continue; if (o.userData.shell) { shell = shell || o; continue; } pick = o; break; }
        // a tap through the translucent nucleus near its centre picks the nucleolus behind it
        if (pick?.userData.part === "nucleus") { const nx = hits.map(h => owner(h.object)).find(o => o?.userData.part === "nucleolus"); if (nx) pick = nx; }
        setSel(pick || shell);
      };
      cv.addEventListener("pointerdown", onDown); cv.addEventListener("pointerup", onUp);

      return (t, dt) => {
        animators.forEach(f => f(t, groups[mode], dt));
        const ref = mode === 2 ? 2 : 20, s = clamp(diam / ref, 0.25, 2.5);
        const g = groups[mode]; g.scale.setScalar(g.scale.x + (s - g.scale.x) * Math.min(1, dt * 6));
        if (mode === 2) g.children[0].scale.setScalar(1 / g.scale.x); // the ghost animal cell stays a fixed 10 µm reference
        if (camGoal) {
          const d = camera.position.length(), nd = d + (camGoal - d) * Math.min(1, dt * 3);
          camera.position.multiplyScalar(nd / d); if (Math.abs(nd - camGoal) < 0.05) camGoal = null;
        }
        if (sel?.material?.emissive) sel.material.emissiveIntensity = 0.25 + 0.2 * Math.sin(t * 5);
        drawOverlay();
      };
    }, { cam: [0, 3, 13] });
  },
};
