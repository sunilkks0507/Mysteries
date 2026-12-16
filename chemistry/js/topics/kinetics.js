import { stage3d, C, clamp, rnd } from "../kit.js";

const L = (title, body, key, tr, quiz) => ({ title, body, key, try: tr, quiz });
const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

export default {
  id: "kinetics",
  num: 8,
  title: "Reaction rates & catalysts",
  icon: "⏱️",
  hook: "Milk goes sour in days on the counter but lasts weeks in the fridge. A few degrees change how fast molecules meet and react.",
  analogy: "Picture a crowded playground where kids must bump into a partner hard enough to swap hats. Make them run faster (heat), add more kids (concentration), or give them a ramp that makes swapping easier (a catalyst), and hat-swaps happen far more often.",
  levels: {
    explorer: L("Speeding up and slowing down", [
      "Some reactions are lightning fast, like fireworks exploding. Others are painfully slow, like an iron gate rusting over many years. How fast a reaction happens is called its <b>rate</b>.",
      "For particles to react, they have to <b>bump into each other</b>, and hard enough. Most bumps are too gentle and the particles just bounce apart. Only the really energetic crashes lead to a reaction.",
      "There are four main ways to speed a reaction up. <b>Heat it</b>: hot particles zoom around faster, so they crash more often and harder. That's why food goes off slower in the fridge. <b>Crowd it</b>: more particles in the same space means more bumps. <b>Chop it up</b>: a powder reacts faster than a lump because more of its surface is exposed. And add a <b>catalyst</b>.",
      "A catalyst is a helper chemical that makes a reaction go faster without getting used up. Your body is full of catalysts called <b>enzymes</b>; one in your saliva starts breaking down bread into sugar while you chew. Cars have catalytic converters that turn poisonous exhaust gases into safer ones.",
    ], [["Rate", "how fast a reaction happens"], ["Collision", "particles bumping into each other"], ["Catalyst", "a helper that speeds up a reaction and is not used up"], ["Enzyme", "a catalyst made by living things"]],
      "Turn up the heat and add more particles, then switch on the catalyst. Watch how quickly the green product particles appear.",
      [
        { q: "Why does food last longer in the fridge?", a: ["Cold slows down the reactions that spoil it", "The fridge adds catalysts", "Light is turned off"], c: 0, why: "Lower temperature means slower particles and fewer successful collisions." },
        { q: "A catalyst…", a: ["Gets used up in the reaction", "Speeds up a reaction without being used up", "Always slows reactions down"], c: 1, why: "Catalysts are regenerated at the end." },
        { q: "Which reacts fastest with acid?", a: ["A big lump of chalk", "Chalk powder", "They are exactly the same"], c: 1, why: "Powder has much more surface area for particles to hit." },
      ]),
    builder: L("Collision theory and activation energy", [
      "<b>Rate of reaction</b> is the change in amount of reactant or product per unit time, for example cm³ of gas per second or mol/dm³ per second. You can measure it by collecting gas in a syringe, by mass loss on a balance, or by timing how long a solution takes to turn cloudy.",
      "<b>Collision theory</b> says particles react only when they collide with enough energy, at least the <b>activation energy</b> (Ea), and in the right orientation. So anything that raises the frequency of successful collisions raises the rate.",
      "Increasing <b>concentration</b> (or gas pressure) puts more particles in the same volume, so collisions are more frequent. Increasing <b>surface area</b> of a solid exposes more particles. Increasing <b>temperature</b> does two things: particles move faster so they collide more often, and, much more importantly, a larger fraction of collisions have energy above Ea. As a rough rule, a 10 °C rise often about doubles the rate.",
      "A <b>catalyst</b> provides an alternative reaction pathway with a lower activation energy, so more collisions succeed at the same temperature. It is chemically unchanged at the end. Examples: manganese(IV) oxide decomposing hydrogen peroxide, iron in the Haber process, platinum and rhodium in catalytic converters. Rate graphs are steepest at the start and level off as reactants are used up.",
    ], [["Rate", "change in amount per unit time"], ["Activation energy", "minimum collision energy needed to react"], ["Successful collision", "enough energy and the right orientation"], ["Catalyst", "lowers Ea via an alternative pathway"]],
      "Compare the 'successful collisions' count with total collisions. Raise the temperature by 100 K and see how the success fraction changes far more than the collision count.",
      [
        { q: "Raising temperature mainly increases rate because…", a: ["Particles get bigger", "More collisions exceed the activation energy", "The catalyst gets hotter"], c: 1, why: "The fraction with E ≥ Ea grows rapidly with temperature." },
        { q: "Increasing the pressure of a gas reaction increases rate because…", a: ["Particles are closer, so collisions are more frequent", "It lowers Ea", "It raises temperature only"], c: 0, why: "Higher pressure means higher concentration." },
        { q: "A catalyst works by…", a: ["Increasing the energy of particles", "Providing a pathway with lower activation energy", "Changing ΔH"], c: 1, why: "Same start and finish, lower hill." },
      ]),
    scholar: L("Rate laws, Arrhenius and enzymes", [
      "The <b>rate law</b> is found by experiment: rate = k[A]ᵐ[B]ⁿ, where m and n are the <b>orders</b> and k is the rate constant. Orders are not necessarily the stoichiometric coefficients; they reflect the <b>mechanism</b>, especially the slowest, <b>rate-determining step</b>. Integrated rate laws give straight-line plots: ln[A] vs t for first order (half-life t½ = ln2/k, constant), 1/[A] vs t for second order.",
      "Temperature dependence follows the <b>Arrhenius equation</b>: k = A·e^(−Ea/RT), or ln k = ln A − Ea/(RT). Plotting ln k against 1/T gives a straight line of slope −Ea/R. The exponential comes from the <b>Maxwell–Boltzmann distribution</b>: the fraction of molecules with energy above Ea scales roughly as e^(−Ea/RT). For Ea = 50 kJ/mol, going from 298 K to 308 K increases k by about 1.9 times.",
      "<b>Transition state theory</b> (Eyring, Evans and Polanyi, 1935) refines this: k = (k_B T/h)·e^(−ΔG‡/RT), where ΔG‡ is the free energy of activation, linking rates to the enthalpy and entropy of reaching the transition state. Catalysts stabilise the transition state, lowering ΔG‡ without changing the overall ΔG, so they speed up forward and reverse reactions equally.",
      "<b>Enzymes</b> follow <b>Michaelis–Menten kinetics</b>: v = Vmax[S]/(Km + [S]). At low substrate concentration the rate is first order in [S]; at high [S] the enzyme saturates and the rate approaches Vmax. The best enzymes, such as carbonic anhydrase, approach the diffusion limit (k_cat/Km around 10⁸ to 10⁹ M⁻¹s⁻¹), meaning almost every encounter leads to reaction.",
    ], [["Rate law", "rate = k[A]ᵐ[B]ⁿ, found by experiment"], ["Arrhenius", "k = A·e^(−Ea/RT)"], ["Maxwell–Boltzmann", "distribution of molecular energies"], ["Transition state", "the highest-energy arrangement along the path"], ["Michaelis–Menten", "v = Vmax[S]/(Km + [S]) for enzymes"]],
      "Watch the Maxwell–Boltzmann curve: the shaded tail beyond Ea is the fraction that can react. Change T and the catalyst and compare with the measured rate.",
      [
        { q: "In the Arrhenius plot of ln k vs 1/T, the slope equals…", a: ["−Ea/R", "Ea·R", "ln A"], c: 0, why: "ln k = ln A − (Ea/R)(1/T)." },
        { q: "A first-order reaction has k = 0.0693 s⁻¹. Its half-life is…", a: ["0.0693 s", "10 s", "6.93 s"], c: 1, why: "t½ = ln2/k = 0.693/0.0693 = 10 s." },
        { q: "At very high substrate concentration, an enzyme's rate…", a: ["Keeps rising linearly", "Approaches Vmax", "Falls to zero"], c: 1, why: "All active sites are occupied, so it saturates." },
      ]),
    frontier: L("Designing catalysts atom by atom", [
      "About 90% of chemical manufacturing uses catalysts, and the field is being reshaped by atomic-level design. <b>Single-atom catalysts</b>, isolated metal atoms anchored on supports (popularised after a 2011 Pt₁/FeOx study by Zhang, Li and co-workers), aim for maximum efficiency of precious metals and well-defined active sites. Characterising them under real working conditions (operando spectroscopy and microscopy) is an active challenge.",
      "The <b>Haber–Bosch</b> process makes ammonia for fertiliser that feeds roughly half the world, but uses about 1 to 2% of global energy and emits significant CO₂. Researchers are pursuing electrochemical nitrogen reduction (where many early claims were later traced to contamination, prompting strict protocols), lithium-mediated nitrogen reduction, and plasma- and photocatalysis. <b>Scaling relations</b> between adsorption energies, visualised as Sabatier 'volcano plots', limit how good a conventional catalyst can be.",
      "Machine learning is accelerating discovery. The <b>Open Catalyst Project</b> (Meta FAIR and Carnegie Mellon) released large DFT datasets of adsorbates on surfaces to train ML potentials that screen catalysts quickly. Self-driving labs combine robotic synthesis with Bayesian optimisation. A key open problem is that real catalysts restructure under reaction conditions, so a static computed surface may not be what actually works.",
      "Experiments now watch reactions in time. <b>Femtochemistry</b> (Zewail, Nobel 1999) used ultrafast lasers to observe transition states. X-ray free-electron lasers and ultrafast electron diffraction now make 'molecular movies' of bonds breaking. In enzymology, researchers debate how much protein dynamics and quantum tunnelling of hydrogen contribute to enormous enzymatic rate enhancements.",
    ], [["Single-atom catalyst", "isolated metal atoms as active sites"], ["Volcano plot", "activity vs binding strength: best catalysts bind 'just right'"], ["Operando", "studying a catalyst while it works"], ["Open Catalyst Project", "big DFT datasets for ML catalyst screening"], ["Femtochemistry", "watching reactions on 10⁻¹⁵ s timescales"]],
      "Use the model as a toy catalyst screen: for each temperature, how much does lowering Ea raise the rate? Relate this to why a modest improvement in catalyst binding can matter enormously at scale.",
      [
        { q: "The Sabatier principle says the best catalyst binds reactants…", a: ["As strongly as possible", "As weakly as possible", "Neither too strongly nor too weakly"], c: 2, why: "Too weak: nothing sticks. Too strong: products never leave." },
        { q: "Why were many early electrochemical N₂ reduction results questioned?", a: ["Ammonia contamination gave false positives", "The voltage was too low", "Nitrogen is a liquid"], c: 0, why: "Trace ammonia and nitrogen-containing impurities caused misleading signals." },
        { q: "Femtochemistry made it possible to…", a: ["Weigh single atoms", "Observe transition states in real time", "Make ammonia without catalysts"], c: 1, why: "Femtosecond lasers capture bond-breaking motions." },
      ]),
  },
  sources: [
    ["OpenStax Chemistry 2e: Kinetics", "https://openstax.org/books/chemistry-2e/pages/12-introduction"],
    ["LibreTexts: Kinetics (Physical and Theoretical Chemistry)", "https://chem.libretexts.org/Bookshelves/Physical_and_Theoretical_Chemistry_Textbook_Maps"],
    ["Nobel Prize in Chemistry 1999: Ahmed Zewail (femtochemistry)", "https://www.nobelprize.org/prizes/chemistry/1999/summary/"],
    ["Open Catalyst Project", "https://opencatalystproject.org/"],
    ["Khan Academy: Kinetics", "https://www.khanacademy.org/science/chemistry/chem-kinetics"],
  ],
  model(host, level) {
    const kid = level === "explorer", deep = level === "scholar" || level === "frontier";
    return stage3d(host, ({ THREE, scene, ui, controls }) => {
      controls.autoRotateSpeed = 0.4;
      const MAX = 240, B = 3.6;
      let T = 300, nEach = 60, cat = false, made = 0, coll = 0, succ = 0, rateHist = [], tAcc = 0, madeAcc = 0;
      const box = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(B * 2, B * 2, B * 2)), new THREE.LineBasicMaterial({ color: "#f3ece0", transparent: true, opacity: 0.25 })); scene.add(box);
      const plate = new THREE.Mesh(new THREE.BoxGeometry(B * 2, 0.12, B * 2), new THREE.MeshStandardMaterial({ color: "#b9bccc", metalness: 0.8, roughness: 0.3 })); plate.position.y = -B; scene.add(plate);
      const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.17, 12, 10), new THREE.MeshStandardMaterial({ roughness: 0.35 }), MAX); scene.add(mesh);
      const flashes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.5, 12, 10), new THREE.MeshBasicMaterial({ color: "#fff3cf", transparent: true, opacity: 0.6 }), 20); scene.add(flashes);
      const P = []; const fl = Array.from({ length: 20 }, () => ({ p: new THREE.Vector3(), life: 0 })); let fi = 0;
      const sigma = () => Math.sqrt(T / 300) * 1.6;
      function reset() {
        P.length = 0; made = 0; coll = 0; succ = 0; rateHist = [];
        for (let i = 0; i < nEach * 2; i++) { const s = sigma(); P.push({ x: new THREE.Vector3(rnd(-B, B), rnd(-B, B), rnd(-B, B)), v: new THREE.Vector3(gauss() * s, gauss() * s, gauss() * s), k: i % 2, alive: true }); }
      }
      // Reaction threshold on relative kinetic energy, in units of 2σ²(300 K): χ²(3) tail.
      const thr = () => (cat ? 3.6 : 7.8) * 2 * 1.6 * 1.6;
      const r = ui.readout();
      ui.slider(kid ? "Heat" : "Temperature (K)", 200, 700, 10, T, v => { const f = Math.sqrt(v / T); T = v; P.forEach(p => p.v.multiplyScalar(f)); return kid ? (v < 280 ? "cold" : v < 420 ? "warm" : "hot") : v; });
      ui.slider(kid ? "How crowded" : "Particles of each", 10, 110, 10, nEach, v => { nEach = v; reset(); return v; });
      ui.button(kid ? "Add catalyst" : "Catalyst (lower Ea)", b => { cat = !cat; b.style.borderColor = cat ? C.gold : ""; b.textContent = cat ? (kid ? "Remove catalyst" : "Catalyst on") : kid ? "Add catalyst" : "Catalyst (lower Ea)"; });
      ui.button("Reset", reset);
      reset();
      // Maxwell–Boltzmann overlay
      let ov = null, octx = null;
      if (deep) {
        const sb = host.querySelector(".stagebox"); ov = document.createElement("canvas"); ov.style.cssText = "position:absolute;right:12px;top:12px;width:260px;height:150px;pointer-events:none;background:rgba(8,26,32,.75);border-radius:10px"; sb.append(ov);
        ov.width = 520; ov.height = 300; octx = ov.getContext("2d"); octx.scale(2, 2);
      }
      function drawMB() {
        const c = octx, W = 260, H = 150; c.clearRect(0, 0, W, H);
        const kT = T / 300, Ea = cat ? 3.6 : 7.8, Emax = 16, f = E => { const u = E / kT; return Math.sqrt(u) * Math.exp(-u / 2) / Math.sqrt(2 * Math.PI) / kT; };
        const fx = E => 14 + E / Emax * (W - 24), fy = v => H - 22 - v * 380;
        c.fillStyle = "rgba(255,122,87,.35)"; c.beginPath(); c.moveTo(fx(Ea), fy(0)); for (let E = Ea; E <= Emax; E += 0.1) c.lineTo(fx(E), fy(f(E))); c.lineTo(fx(Emax), fy(0)); c.fill();
        c.strokeStyle = C.sky; c.lineWidth = 2; c.beginPath(); for (let E = 0.02; E <= Emax; E += 0.1) { E < 0.1 ? c.moveTo(fx(E), fy(f(E))) : c.lineTo(fx(E), fy(f(E))); } c.stroke();
        c.strokeStyle = C.gold; c.setLineDash([3, 3]); c.beginPath(); c.moveTo(fx(Ea), 18); c.lineTo(fx(Ea), H - 22); c.stroke(); c.setLineDash([]);
        c.font = '600 11px "Inter Tight", system-ui'; c.fillStyle = C.ink; c.fillText("Maxwell–Boltzmann at " + T + " K", 10, 14);
        c.fillStyle = C.gold; c.fillText("Ea", fx(Ea) + 4, 30); c.fillStyle = C.dim; c.fillText("collision energy →", W - 108, H - 6);
      }
      const m4 = new THREE.Matrix4(), col = [new THREE.Color(C.gold), new THREE.Color(C.sky), new THREE.Color(C.leaf)], tmp = new THREE.Vector3(), d2 = new THREE.Vector3();
      return (t, dt) => {
        const s = Math.min(dt, 0.033) * 0.6;
        P.forEach(p => { if (!p.alive) return; p.x.addScaledVector(p.v, s); for (const a of ["x", "y", "z"]) { if (p.x[a] > B) { p.x[a] = B; p.v[a] *= -1; } if (p.x[a] < -B) { p.x[a] = -B; p.v[a] *= -1; } } });
        const th = thr();
        for (let i = 0; i < P.length; i++) {
          const a = P[i]; if (!a.alive || a.k !== 0) continue;
          for (let j = 0; j < P.length; j++) {
            const b = P[j]; if (!b.alive || b.k !== 1) continue;
            if (a.x.distanceToSquared(b.x) < 0.12) {
              const closing = tmp.subVectors(a.v, b.v).dot(d2.subVectors(b.x, a.x)); if (closing <= 0) continue;
              coll++; const ke = tmp.subVectors(a.v, b.v).lengthSq();
              if (ke > th) { succ++; made++; madeAcc++; a.k = 2; b.alive = false; a.v.add(b.v).multiplyScalar(0.5); const f = fl[fi++ % 20]; f.p.copy(a.x); f.life = 1; }
              else { const vv = a.v.clone(); a.v.copy(b.v); b.v.copy(vv); }
              break;
            }
          }
        }
        let n = 0; P.forEach(p => { if (!p.alive) return; m4.makeTranslation(p.x.x, p.x.y, p.x.z); if (p.k === 2) m4.scale(tmp.set(1.35, 1.35, 1.35)); mesh.setMatrixAt(n, m4); mesh.setColorAt(n, col[p.k]); n++; });
        mesh.count = n; mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
        fl.forEach((f, i) => { f.life = Math.max(0, f.life - dt * 2.5); m4.makeTranslation(f.p.x, f.p.y, f.p.z); m4.scale(tmp.setScalar(f.life * 1.2 + 0.0001)); flashes.setMatrixAt(i, m4); }); flashes.instanceMatrix.needsUpdate = true;
        plate.visible = cat;
        tAcc += dt; if (tAcc > 1) { rateHist.push(madeAcc / tAcc); if (rateHist.length > 5) rateHist.shift(); tAcc = 0; madeAcc = 0; }
        const rate = rateHist.length ? rateHist.reduce((x, y) => x + y, 0) / rateHist.length : 0, left = P.filter(p => p.alive && p.k === 0).length;
        if (kid) r.innerHTML = `<i style="background:${C.gold}"></i>A &nbsp;<i style="background:${C.sky}"></i>B &nbsp;<i style="background:${C.leaf}"></i>new product &nbsp;· Made so far: <b>${made}</b> · Speed: <b>${rate.toFixed(1)}</b> per second${cat ? " · catalyst is helping!" : ""}`;
        else {
          const ratio = coll ? (succ / coll * 100).toFixed(1) : "0.0";
          let html = `Collisions A–B: <b>${coll}</b> · successful: <b>${succ}</b> (${ratio}%) · rate ≈ <b>${rate.toFixed(1)}</b> products/s · A left: ${left}`;
          if (deep) { const Ea = cat ? 9.0 : 19.5, k = Math.exp(-Ea * 1000 / (8.314 * T)) / Math.exp(-19500 / (8.314 * 300)); html += `<br>Arrhenius: k/k(300 K, uncatalysed) = e^(−Ea/RT)/e^(−Ea₀/RT₀) ≈ <b>${k < 100 ? k.toFixed(2) : k.toExponential(1)}</b> with Ea = ${Ea} kJ/mol`; }
          r.innerHTML = html;
        }
        if (deep) drawMB();
      };
    }, { cam: [0, 3, 13] });
  },
};
