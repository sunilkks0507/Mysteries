import { stage2d, C, clamp, text, arrow } from "../kit.js";

const PRESETS = [
  { name: "Hand warmer (iron rusting)", dH: -410, Ea: 60, dS: -0.137, kid: "Iron powder rusts and gives out heat. Your hands get warm!" },
  { name: "Cold pack (ammonium nitrate)", dH: 26, Ea: 30, dS: 0.11, kid: "The crystals dissolve and soak up heat from around them. Brrr!" },
  { name: "Burning methane", dH: -890, Ea: 160, dS: -0.24, kid: "Gas burns in a cooker. Lots of heat and light come out." },
  { name: "Photosynthesis", dH: 2800, Ea: 300, dS: -0.26, kid: "Plants store sunlight energy in sugar. They need a big energy input." },
];
const L = (title, body, key, tr, quiz) => ({ title, body, key, try: tr, quiz });

export default {
  id: "energetics",
  num: 7,
  title: "Energy in reactions",
  icon: "🔥",
  hook: "Squeeze a hand warmer and it gets hot. Snap a cold pack and it turns icy. Same idea, opposite direction.",
  analogy: "A reaction is like a ball rolling between two valleys with a hill in the middle. You need a push to get it over the hill (activation energy). If it ends up in a lower valley, energy is released as heat; if it ends up higher, energy had to be put in.",
  levels: {
    explorer: L("Hot reactions and cold reactions", [
      "Some reactions give out heat. A campfire, a burning candle and the hand warmers people use on cold days all warm up their surroundings. These are called <b>exothermic</b> reactions: 'exo' means out, 'thermic' means heat.",
      "Other reactions take heat in. Instant cold packs used for sports injuries contain a chemical that soaks up heat when it dissolves in water, so the pack feels freezing. These are <b>endothermic</b> reactions: heat goes in. Cooking an egg and photosynthesis in plants are endothermic too.",
      "Where does the energy come from? It is stored in the <b>bonds</b> that hold atoms together. Breaking a bond always needs energy, like snapping a stick. Making a new bond always releases energy. If the new bonds are stronger than the old ones, extra energy is left over and escapes as heat.",
      "Even reactions that give out lots of energy usually need a little push to get started. A match needs a strike, wood needs a flame. That starting push is called the <b>activation energy</b>, the hill the reaction must climb before it can roll down the other side.",
    ], [["Exothermic", "gives out heat, surroundings get warmer"], ["Endothermic", "takes in heat, surroundings get colder"], ["Bond energy", "energy stored in the links between atoms"], ["Activation energy", "the starting push a reaction needs"]],
      "Pick a reaction and press Go. Watch the ball climb the hill and see whether the thermometer goes up or down.",
      [
        { q: "A hand warmer is an example of…", a: ["An endothermic reaction", "An exothermic reaction", "No reaction"], c: 1, why: "It gives out heat to your hands." },
        { q: "Breaking a chemical bond…", a: ["Needs energy", "Releases energy", "Uses no energy"], c: 0, why: "You always have to put energy in to pull atoms apart." },
        { q: "Why does a match need striking before it burns?", a: ["To cool it down", "To give it the activation energy", "To add oxygen"], c: 1, why: "Friction provides the starting energy to get over the hill." },
      ]),
    builder: L("Energy profiles and bond energies", [
      "An <b>energy profile diagram</b> plots energy against the progress of a reaction. Reactants sit on the left, products on the right, and a hump in between shows the <b>activation energy</b>, Ea, the minimum energy colliding particles need to react. The difference in height between reactants and products is the <b>enthalpy change</b>, ΔH.",
      "For an <b>exothermic</b> reaction the products are lower, energy is released to the surroundings and <b>ΔH is negative</b>. For an <b>endothermic</b> reaction the products are higher and <b>ΔH is positive</b>. Combustion, respiration and neutralisation are exothermic. Thermal decomposition (like heating limestone, CaCO₃ → CaO + CO₂) and photosynthesis are endothermic.",
      "You can estimate ΔH from <b>bond energies</b>: ΔH = energy to break bonds − energy released making bonds. Worked example for burning methane, CH₄ + 2O₂ → CO₂ + 2H₂O. Broken: 4 C–H (4 × 413) + 2 O=O (2 × 498) = 2648 kJ. Made: 2 C=O (2 × 805) + 4 O–H (4 × 464) = 3466 kJ. ΔH ≈ 2648 − 3466 = −818 kJ/mol, close to the measured −890 kJ/mol (bond energies are averages).",
      "In the lab you measure ΔH with a <b>calorimeter</b>: q = m × c × ΔT, where m is the mass of water, c = 4.18 J/(g·°C) and ΔT the temperature change. Divide q by moles reacted to get kJ/mol. A <b>catalyst</b> lowers Ea by providing a different pathway, but it does not change ΔH.",
    ], [["ΔH", "enthalpy change: negative = exothermic, positive = endothermic"], ["Ea", "activation energy, the height of the hump"], ["Bond energy", "average energy to break one mole of a bond"], ["q = mcΔT", "heat absorbed by water in a calorimeter"]],
      "Use the sliders to change ΔH and Ea. Turn on the catalyst and notice that only the hump moves, not the start or end levels.",
      [
        { q: "If ΔH = −250 kJ/mol, the reaction is…", a: ["Exothermic", "Endothermic", "Neither"], c: 0, why: "Negative ΔH means energy is released." },
        { q: "A catalyst changes…", a: ["ΔH", "The activation energy", "The products"], c: 1, why: "It provides a lower-energy pathway; start and end energies are the same." },
        { q: "Breaking bonds needs 1200 kJ, making bonds releases 1500 kJ. ΔH is…", a: ["+300 kJ", "−300 kJ", "+2700 kJ"], c: 1, why: "ΔH = 1200 − 1500 = −300 kJ." },
      ]),
    scholar: L("Enthalpy, entropy and Gibbs free energy", [
      "<b>Enthalpy</b> H = U + pV, so ΔH equals the heat exchanged at constant pressure. Because H is a <b>state function</b>, <b>Hess's law</b> says ΔH for a reaction is the same whatever route you take. Standard enthalpies of formation give ΔH°rxn = ΣΔfH°(products) − ΣΔfH°(reactants), and Born–Haber cycles use the same idea to find lattice energies that can't be measured directly.",
      "But ΔH alone does not decide whether a reaction happens. Ice melts at room temperature even though melting is endothermic. The missing ingredient is <b>entropy</b>, S, a measure of how many microscopic arrangements (microstates) are consistent with a state: Boltzmann's S = k ln W. The second law says the total entropy of the universe increases in any spontaneous process.",
      "At constant temperature and pressure, both effects combine in the <b>Gibbs free energy</b>: <b>ΔG = ΔH − TΔS</b>. A process is spontaneous when ΔG < 0. If ΔH < 0 and ΔS > 0, it is spontaneous at all T. If ΔH > 0 and ΔS < 0, never. In the mixed cases there is a crossover temperature T = ΔH/ΔS. ΔG also connects to equilibrium (ΔG° = −RT ln K) and to cell voltage (ΔG = −nFE).",
      "'Spontaneous' says nothing about speed. Diamond turning into graphite has ΔG° ≈ −2.9 kJ/mol, yet diamonds last for billions of years because the activation energy is enormous. Thermodynamics tells you where a reaction wants to go; kinetics tells you how fast it gets there.",
    ], [["Hess's law", "ΔH is path-independent"], ["Entropy S", "k ln W, a count of microstates"], ["ΔG = ΔH − TΔS", "negative ΔG means spontaneous"], ["Crossover T", "T = ΔH/ΔS where ΔG changes sign"], ["State function", "depends only on the current state, not the path"]],
      "Set ΔH and ΔS, then slide the temperature. Find the crossover temperature where the reaction flips between spontaneous and non-spontaneous.",
      [
        { q: "ΔH = +40 kJ/mol, ΔS = +0.1 kJ/(mol·K). Above what temperature is it spontaneous?", a: ["40 K", "400 K", "4000 K"], c: 1, why: "T = ΔH/ΔS = 40 / 0.1 = 400 K." },
        { q: "Which combination is never spontaneous?", a: ["ΔH < 0, ΔS > 0", "ΔH > 0, ΔS < 0", "ΔH < 0, ΔS < 0"], c: 1, why: "Both terms make ΔG positive at every temperature." },
        { q: "Diamond → graphite has negative ΔG°, yet diamonds persist because…", a: ["ΔH is positive", "The activation energy is very high", "Entropy decreases"], c: 1, why: "Thermodynamically favoured but kinetically extremely slow." },
      ]),
    frontier: L("Computing energy, storing heat, and living far from equilibrium", [
      "Predicting reaction energies from first principles is a central goal of computational chemistry. <b>Density functional theory</b> (DFT) is the workhorse, but typical functionals have errors of several kJ/mol, enough to get selectivity wrong. <b>Coupled cluster</b> CCSD(T) reaches 'chemical accuracy' (about 4 kJ/mol) but scales steeply with size. Since about 2017, <b>machine-learned interatomic potentials</b> (ANI, MACE, NequIP and large 'foundation' models trained on datasets like Open Catalyst and OMat) promise near-DFT accuracy at a fraction of the cost. How well they extrapolate to unseen chemistry remains an open question.",
      "Thermochemistry is now a climate technology. <b>Thermal energy storage</b> uses molten salts in concentrated solar plants, phase-change materials and thermochemical cycles (for example CaO + H₂O ⇌ Ca(OH)₂) that store heat as chemical bonds and release it on demand. <b>Molecular solar thermal</b> systems, such as norbornadiene-quadricyclane switches studied by Kasper Moth-Poulsen and colleagues, capture sunlight in strained isomers and release the heat later.",
      "Life is the ultimate non-equilibrium chemistry. Cells keep ATP hydrolysis far from equilibrium (ΔG around −50 to −60 kJ/mol in vivo, compared with −30.5 kJ/mol standard) and couple that drive to build order. <b>Stochastic thermodynamics</b> and fluctuation theorems (Jarzynski 1997, Crooks 1999) extend the second law to single molecules, and have been tested by pulling RNA hairpins with optical tweezers.",
      "Open questions include the thermodynamic cost of biological information processing, how accurately ML models capture entropy and free energy (not just energy), and how to design catalysts and storage materials that operate near the thermodynamic limit. Enhanced-sampling methods like metadynamics are used to compute free-energy landscapes of complex reactions.",
    ], [["DFT", "cheap quantum method, errors of a few kJ/mol"], ["CCSD(T)", "the 'gold standard' for small molecules"], ["ML potentials", "neural networks trained on quantum data"], ["Jarzynski equality", "links non-equilibrium work to free energy differences"], ["Molecular solar thermal", "storing sunlight in strained molecules"]],
      "Use the ΔG explorer to model real cases, such as ATP hydrolysis or a thermochemical storage cycle, and find when storage (ΔG > 0) flips to release (ΔG < 0).",
      [
        { q: "CCSD(T) is often called…", a: ["The gold standard of quantum chemistry", "A type of calorimeter", "A catalyst"], c: 0, why: "It gives chemical accuracy for small molecules at high cost." },
        { q: "The Jarzynski equality relates free energy differences to…", a: ["Bond lengths", "Work done in non-equilibrium processes", "pH"], c: 1, why: "⟨e^(−W/kT)⟩ = e^(−ΔG/kT), even far from equilibrium." },
        { q: "A thermochemical storage cycle releases heat when…", a: ["ΔG for the release step is negative", "ΔH is zero", "Entropy is constant"], c: 0, why: "Storage and release switch direction as conditions change the sign of ΔG." },
      ]),
  },
  sources: [
    ["OpenStax Chemistry 2e: Thermochemistry", "https://openstax.org/books/chemistry-2e/pages/5-introduction"],
    ["OpenStax Chemistry 2e: Thermodynamics (Gibbs free energy)", "https://openstax.org/books/chemistry-2e/pages/16-introduction"],
    ["LibreTexts: Physical and Theoretical Chemistry", "https://chem.libretexts.org/Bookshelves/Physical_and_Theoretical_Chemistry_Textbook_Maps"],
    ["NIST Chemistry WebBook (thermochemical data)", "https://webbook.nist.gov/chemistry/"],
    ["Open Catalyst Project", "https://opencatalystproject.org/"],
  ],
  model(host, level) {
    const kid = level === "explorer", gibbs = level === "scholar" || level === "frontier";
    return stage2d(host, (api) => {
      const { ctx, ui } = api;
      let dH = -410, Ea = 60, cat = false, ball = -1, temp = 20, dS = -0.137, T = 298, preset = 0;
      const r = ui.readout();
      let sH, sE, sS;
      ui.toggle(PRESETS.map(p => p.name.split(" (")[0]), i => { const p = PRESETS[i]; preset = i; dH = p.dH; Ea = p.Ea; dS = p.dS; sH?.set(dH); sE?.set(Ea); sS?.set(dS * 1000); ball = -1; temp = 20; });
      if (!kid) {
        sH = ui.slider("ΔH (kJ/mol)", -1000, 1000, 10, dH, v => { dH = v; return (v > 0 ? "+" : "") + v; });
        sE = ui.slider("Ea (kJ/mol)", 10, 400, 5, Ea, v => { Ea = v; return v; });
        ui.button("Catalyst", b => { cat = !cat; b.style.borderColor = cat ? C.gold : ""; });
      }
      if (gibbs) {
        sS = ui.slider("ΔS (J/mol·K)", -400, 400, 5, dS * 1000, v => { dS = v / 1000; return v; });
        ui.slider("T (K)", 100, 2000, 10, T, v => { T = v; return v; });
      }
      ui.button("▶ Go", () => { ball = 0; temp = 20; });
      return (t, dt) => {
        const { w, h } = api; ctx.clearRect(0, 0, w, h);
        const gw = gibbs ? w * 0.52 : w - 150, gx = 60, gy = 40, gh = h - 100;
        const range = Math.max(400, Math.abs(dH) + Ea + 100), top = Math.max(0, dH) + Ea;
        const y0 = gy + gh * (0.25 + 0.5 * (top / range)) - (dH < 0 ? 0 : gh * 0.25 * dH / range);
        const scale = (gh * 0.7) / range, Y = e => clamp(y0 - e * scale, gy, gy + gh);
        const ea = cat ? Ea * 0.5 : Ea, peak = Math.max(0, dH) + ea;
        const curve = (u, pk) => { if (u < 0.25) return 0; if (u > 0.75) return dH; const q = (u - 0.25) / 0.5; return dH * q * q * (3 - 2 * q) + (pk - dH / 2) * Math.sin(Math.PI * q) ** 2; };
        // axes
        ctx.strokeStyle = C.faint; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx, gy + gh); ctx.lineTo(gx + gw, gy + gh); ctx.stroke();
        text(ctx, kid ? "energy" : "Energy (kJ/mol)", gx - 10, gy - 12, { size: 12, color: C.dim });
        text(ctx, kid ? "reaction happening →" : "Reaction progress →", gx + gw, gy + gh + 22, { size: 12, color: C.dim, align: "right" });
        const draw = (pk, col, dash) => { ctx.setLineDash(dash); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i <= 200; i++) { const x = i / 200, e = curve(x, pk); const px = gx + 20 + x * (gw - 40), py = Y(e); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); ctx.setLineDash([]); };
        if (cat) draw(Math.max(0, dH) + Ea, "rgba(243,236,224,.3)", [5, 5]);
        draw(peak, dH < 0 ? C.coral : C.sky, []);
        text(ctx, kid ? "start" : "reactants", gx + 20 + 0.12 * (gw - 40), Y(0) - 10, { size: 12, align: "center" });
        text(ctx, kid ? "finish" : "products", gx + 20 + 0.88 * (gw - 40), Y(dH) - 10, { size: 12, align: "center" });
        if (!kid) {
          const ax = gx + 20 + 0.82 * (gw - 40); ctx.setLineDash([3, 3]); ctx.strokeStyle = C.dim; ctx.beginPath(); ctx.moveTo(gx + 20 + 0.25 * (gw - 40), Y(0)); ctx.lineTo(ax + 30, Y(0)); ctx.stroke(); ctx.setLineDash([]);
          arrow(ctx, ax, Y(0), ax, Y(dH), C.gold, 2); text(ctx, `ΔH = ${dH > 0 ? "+" : ""}${dH}`, ax + 8, (Y(0) + Y(dH)) / 2, { size: 12, color: C.gold });
          const px = gx + 20 + 0.5 * (gw - 40) - 40; arrow(ctx, px, Y(0), px, Y(curve(0.5, peak)), C.pink, 2); text(ctx, `Ea = ${ea.toFixed(0)}${cat ? " (catalysed)" : ""}`, px - 8, Y(curve(0.5, peak)) - 8, { size: 12, color: C.pink, align: "right" });
        }
        // ball
        if (ball >= 0) { ball = Math.min(1, ball + dt * 0.35); if (ball > 0.6) temp += ((20 + clamp(-dH / 25, -18, 40)) - temp) * dt * 2; }
        const bx = ball < 0 ? 0.12 : 0.12 + ball * 0.76, be = curve(bx, peak);
        ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(gx + 20 + bx * (gw - 40), Y(be) - 10, 9, 0, 7); ctx.fill();
        // thermometer
        const tx = gibbs ? gx + gw + 24 : w - 60, ty = gy + 10, th = gh - 40;
        ctx.fillStyle = "rgba(243,236,224,.15)"; ctx.fillRect(tx, ty, 16, th); ctx.beginPath(); ctx.arc(tx + 8, ty + th + 10, 14, 0, 7); ctx.fill();
        const tf = clamp((temp + 10) / 70, 0, 1); ctx.fillStyle = temp >= 20 ? C.coral : C.sky; ctx.fillRect(tx + 4, ty + th * (1 - tf), 8, th * tf + 4); ctx.beginPath(); ctx.arc(tx + 8, ty + th + 10, 10, 0, 7); ctx.fill();
        text(ctx, `${temp.toFixed(0)} °C`, tx + 8, ty - 8, { size: 12, align: "center" });
        // Gibbs panel
        if (gibbs) {
          const px = gx + gw + 70, pw = w - px - 24, py = gy, ph = gh;
          const Tmax = 2000, Gs = TT => dH - TT * dS, gmax = Math.max(Math.abs(Gs(0)), Math.abs(Gs(Tmax)), 50);
          const GY = g => py + ph / 2 - g / gmax * ph * 0.45, TX = TT => px + TT / Tmax * pw;
          ctx.fillStyle = "rgba(139,224,139,.08)"; ctx.fillRect(px, py + ph / 2, pw, ph / 2);
          ctx.strokeStyle = C.faint; ctx.strokeRect(px, py, pw, ph); ctx.beginPath(); ctx.moveTo(px, py + ph / 2); ctx.lineTo(px + pw, py + ph / 2); ctx.stroke();
          text(ctx, "ΔG = ΔH − TΔS", px, py - 12, { size: 12, color: C.ink, weight: 700 }); text(ctx, "spontaneous (ΔG < 0)", px + 6, py + ph - 8, { size: 11, color: C.leaf });
          text(ctx, "T (K) →", px + pw, py + ph + 16, { size: 11, color: C.dim, align: "right" });
          ctx.strokeStyle = C.lilac; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(TX(0), GY(Gs(0))); ctx.lineTo(TX(Tmax), GY(Gs(Tmax))); ctx.stroke();
          const g = Gs(T); ctx.fillStyle = g < 0 ? C.leaf : C.coral; ctx.beginPath(); ctx.arc(TX(T), GY(g), 6, 0, 7); ctx.fill();
          if (dS !== 0) { const Tc = dH / dS; if (Tc > 0 && Tc < Tmax) { ctx.setLineDash([4, 4]); ctx.strokeStyle = C.gold; ctx.beginPath(); ctx.moveTo(TX(Tc), py); ctx.lineTo(TX(Tc), py + ph); ctx.stroke(); ctx.setLineDash([]); text(ctx, `T = ΔH/ΔS = ${Tc.toFixed(0)} K`, TX(Tc) + 4, py + 14, { size: 11, color: C.gold }); } }
          r.innerHTML = `At T = <b>${T} K</b>: ΔG = ${dH} − ${T} × (${dS.toFixed(3)}) = <b>${g.toFixed(0)} kJ/mol</b> → ${g < 0 ? "spontaneous" : "not spontaneous"}. ${dH < 0 ? "Exothermic" : "Endothermic"}, entropy ${dS > 0 ? "increases" : "decreases"}.${cat ? " The catalyst lowers Ea but leaves ΔH and ΔG unchanged." : ""}`;
        } else if (kid) r.innerHTML = `<b>${PRESETS[preset].name}</b>: ${PRESETS[preset].kid} ${dH < 0 ? "This is <b>exothermic</b> (heat out)." : "This is <b>endothermic</b> (heat in)."}`;
        else r.innerHTML = `ΔH = <b>${dH > 0 ? "+" : ""}${dH} kJ/mol</b> (${dH < 0 ? "exothermic, products lower" : "endothermic, products higher"}) · Ea = <b>${ea.toFixed(0)} kJ/mol</b>${cat ? " with catalyst (only the hump changes)" : ""}.`;
      };
    });
  },
};
