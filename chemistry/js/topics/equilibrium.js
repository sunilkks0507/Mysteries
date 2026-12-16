import { stage2d, C, clamp, rnd, text } from "../kit.js";

const L = (title, body, key, tr, quiz) => ({ title, body, key, try: tr, quiz });
const R = 8.314, dH = 57200; // N2O4 → 2NO2, ΔH° ≈ +57.2 kJ/mol
const Kp = T => 0.148 * Math.exp(-dH / R * (1 / T - 1 / 298)); // bar, real-ish
const Kmodel = T => 20 * Math.exp(-dH / R * (1 / T - 1 / 298));

export default {
  id: "equilibrium",
  num: 9,
  title: "Equilibrium",
  icon: "⚖️",
  hook: "In a sealed bottle of fizzy drink, gas is escaping the liquid and dissolving back into it at exactly the same speed. It looks like nothing is happening. Everything is happening.",
  analogy: "Imagine two rooms joined by a door, with people walking both ways. When as many people go left as go right each minute, the crowd in each room stays the same, even though people never stop moving. That is a dynamic equilibrium.",
  levels: {
    explorer: L("Reactions that go both ways", [
      "Most reactions you see go one way. Once toast is burnt, it never turns back into bread! But some reactions can go <b>forwards and backwards</b>. Chemists write them with a special double arrow: ⇌.",
      "In this model there is a gas called dinitrogen tetroxide, which is colourless, and it can split in two to make nitrogen dioxide, which is brown. The brown gas can also join back up again. Both reactions keep happening at the same time.",
      "After a while, the splitting and the joining happen at the same speed. The amount of each gas stops changing, and the colour stays steady. This balance is called <b>equilibrium</b>. It is not that the reaction has stopped. It is like walking up a down escalator at the same speed it moves: you stay in the same place but your legs are busy!",
      "If you change something, the balance shifts. Warm the gas and it turns browner. Cool it and it fades. Squash it into a smaller space and it fades too, because the joined-up form takes up less room. Nature always moves to undo the change you made.",
    ], [["Reversible reaction", "a reaction that can go forwards and backwards"], ["⇌", "the double arrow for reversible reactions"], ["Equilibrium", "forwards and backwards happen at the same speed"], ["Dynamic", "still moving, even though it looks still"]],
      "Warm it up, cool it down and squash the box. Watch the colour and count of brown particles shift and then settle.",
      [
        { q: "At equilibrium, the forward and backward reactions…", a: ["Have both stopped", "Happen at the same speed", "Only go forwards"], c: 1, why: "It is dynamic: both continue at equal rates." },
        { q: "What does the ⇌ symbol mean?", a: ["The reaction is reversible", "The reaction is very fast", "The reaction gives out heat"], c: 0, why: "The double arrow shows it can go both ways." },
        { q: "In this model, heating the gas makes it…", a: ["Browner", "Colourless", "Turn into a liquid"], c: 0, why: "Heat favours the splitting into brown NO₂." },
      ]),
    builder: L("Le Chatelier's principle", [
      "A <b>reversible reaction</b> in a closed system reaches <b>dynamic equilibrium</b> when the rate of the forward reaction equals the rate of the reverse reaction. The concentrations then stay constant, though not necessarily equal. Our example is N₂O₄(g) ⇌ 2NO₂(g), colourless to brown, with ΔH = +57 kJ/mol for the forward direction.",
      "<b>Le Chatelier's principle</b>: if a system at equilibrium is disturbed, the position of equilibrium shifts to oppose the change. <b>Temperature</b>: raising T favours the endothermic direction. Here the forward reaction is endothermic, so heating makes more brown NO₂. <b>Pressure</b>: raising pressure (smaller volume) favours the side with fewer gas molecules. One N₂O₄ versus two NO₂, so squeezing shifts left and the gas pales. <b>Concentration</b>: adding a reactant shifts the equilibrium to use it up.",
      "A <b>catalyst</b> speeds up both directions equally, so equilibrium is reached sooner but its position does not change.",
      "Industry relies on this. In the <b>Haber process</b>, N₂ + 3H₂ ⇌ 2NH₃ (ΔH = −92 kJ/mol): high pressure (about 200 atm) favours ammonia because 4 gas molecules become 2. Low temperature would favour ammonia too, but it would be painfully slow, so a compromise of about 450 °C with an iron catalyst is used, and unreacted gas is recycled.",
    ], [["Dynamic equilibrium", "forward rate = reverse rate, concentrations constant"], ["Position of equilibrium", "how far towards products the mixture lies"], ["Le Chatelier", "a disturbed equilibrium shifts to oppose the change"], ["Compromise conditions", "balancing yield against rate and cost"]],
      "Press 'Add N₂O₄' and watch the graph: the system shifts to make more NO₂ until a new balance is reached. Then change the volume and temperature.",
      [
        { q: "For N₂O₄ ⇌ 2NO₂, increasing pressure shifts equilibrium…", a: ["Right, to more NO₂", "Left, to more N₂O₄", "Not at all"], c: 1, why: "Left has fewer gas molecules (1 vs 2)." },
        { q: "Adding a catalyst to a system at equilibrium…", a: ["Shifts it right", "Shifts it left", "Doesn't change its position"], c: 2, why: "It speeds both directions equally." },
        { q: "The Haber process uses about 450 °C rather than a lower temperature because…", a: ["Yield is highest at 450 °C", "The rate would be too slow at lower temperatures", "Ammonia boils at 450 °C"], c: 1, why: "Lower T gives better yield but too slow a rate: a compromise." },
      ]),
    scholar: L("K, Q and free energy", [
      "For aA + bB ⇌ cC + dD, the <b>equilibrium constant</b> Kc = [C]ᶜ[D]ᵈ/([A]ᵃ[B]ᵇ) at equilibrium. For gases, Kp uses partial pressures, with Kp = Kc(RT)^Δn. Strictly, K is defined with activities and is dimensionless. Large K (≫ 1) means products dominate; small K means reactants dominate. For N₂O₄ ⇌ 2NO₂, Kp ≈ 0.15 at 298 K.",
      "The <b>reaction quotient</b> Q has the same form but uses current concentrations. If Q < K the reaction proceeds forward; if Q > K it proceeds in reverse; Q = K at equilibrium. Le Chatelier's principle is a qualitative summary of what happens to Q when you disturb the system. Only temperature changes K itself; pressure and concentration changes alter Q.",
      "Thermodynamics links them: <b>ΔG = ΔG° + RT ln Q</b>, and at equilibrium ΔG = 0, so <b>ΔG° = −RT ln K</b>. The <b>van 't Hoff equation</b>, d(ln K)/dT = ΔH°/(RT²), shows K rising with T for endothermic reactions. Integrated: ln(K₂/K₁) = −(ΔH°/R)(1/T₂ − 1/T₁). The model uses this with ΔH° = +57.2 kJ/mol to compute real Kp values.",
      "Kinetically, at equilibrium kf[A] = kr[B]ⁿ, so K = kf/kr for an elementary step (the principle of <b>microscopic reversibility</b> or detailed balance). Coupled equilibria (solubility, complex formation, acid-base, redox) can be combined by multiplying their Ks, the basis of much analytical and environmental chemistry.",
    ], [["Kc / Kp", "equilibrium constant in concentrations or pressures"], ["Q", "reaction quotient for the current mixture"], ["ΔG° = −RT ln K", "links thermodynamics and equilibrium"], ["van 't Hoff", "how K changes with temperature"], ["Detailed balance", "K = kf/kr for elementary steps"]],
      "Disturb the system and compare Q with K on the readout. Q moves away from K, then the reaction runs until Q = K again. Check how ΔG° changes with temperature.",
      [
        { q: "If Q > K, the reaction will…", a: ["Proceed forward", "Proceed in reverse", "Already be at equilibrium"], c: 1, why: "Too much product relative to K, so it shifts back." },
        { q: "For a reaction with K = 1, ΔG° is…", a: ["Negative", "Zero", "Positive"], c: 1, why: "ΔG° = −RT ln 1 = 0." },
        { q: "Which change alters the value of K?", a: ["Adding more reactant", "Changing the pressure", "Changing the temperature"], c: 2, why: "K depends only on temperature (for a given reaction)." },
      ]),
    frontier: L("Life, machines and chemistry far from equilibrium", [
      "Equilibrium is where chemistry goes to rest. Living things avoid it: a cell at equilibrium is dead. Modern research asks how to build chemical systems that, like life, are held <b>far from equilibrium</b> by a continuous supply of energy, and use it to do work, store information or self-organise.",
      "<b>Dissipative self-assembly</b> creates structures that exist only while 'fuel' is consumed, similar to how microtubules in cells assemble while burning GTP. Groups such as Job Boekhoven's (TU Munich) and Rafal Klajn's have built chemically fuelled fibres, droplets and gels that disassemble when fuel runs out. Thomas Hermans and others have explored transient, out-of-equilibrium supramolecular materials.",
      "<b>Molecular machines</b>, recognised by the 2016 Nobel Prize (Sauvage, Stoddart, Feringa), include rotaxanes, catenanes and light-driven rotary motors. A key insight, developed by Dean Astumian and David Leigh, is that directional motion needs a <b>ratchet</b> mechanism that breaks detailed balance. Leigh's group reported chemically fuelled molecular motors (2016) and molecular pumps that drive systems away from equilibrium.",
      "Theory is catching up through <b>non-equilibrium thermodynamics</b> and chemical reaction network theory, including thermodynamic uncertainty relations that bound how precise a process can be for a given energy cost. Origin-of-life research asks how early chemical networks could have harvested energy gradients (such as at hydrothermal vents) to escape equilibrium. Whether general design rules for life-like chemistry exist is very much open.",
    ], [["Far from equilibrium", "held away from balance by continuous energy input"], ["Dissipative self-assembly", "structures that persist only while fuel is consumed"], ["Molecular machine", "molecules engineered to move in controlled ways"], ["Ratchet", "mechanism that breaks detailed balance to give directional motion"], ["Thermodynamic uncertainty relation", "precision of a process costs energy"]],
      "Keep adding N₂O₄ in pulses and notice the system always relaxes back to Q = K. Think about what kind of continuous energy input would be needed to hold it away from equilibrium permanently.",
      [
        { q: "Directional motion in a molecular machine requires…", a: ["Detailed balance", "A ratchet mechanism that breaks detailed balance using energy", "A catalyst only"], c: 1, why: "At equilibrium, every step is balanced by its reverse, so there is no net motion." },
        { q: "A dissipative self-assembled structure…", a: ["Lasts forever once formed", "Persists only while fuel is being consumed", "Forms only at absolute zero"], c: 1, why: "It decays back when the energy supply stops." },
        { q: "The 2016 Nobel Prize in Chemistry recognised…", a: ["Molecular machines", "Click chemistry", "Quantum dots"], c: 0, why: "Sauvage, Stoddart and Feringa for the design and synthesis of molecular machines." },
      ]),
  },
  sources: [
    ["OpenStax Chemistry 2e: Fundamental Equilibrium Concepts", "https://openstax.org/books/chemistry-2e/pages/13-introduction"],
    ["LibreTexts: Le Chatelier's Principle", "https://chem.libretexts.org/Bookshelves/Physical_and_Theoretical_Chemistry_Textbook_Maps"],
    ["Nobel Prize in Chemistry 2016: Molecular machines", "https://www.nobelprize.org/prizes/chemistry/2016/summary/"],
    ["Royal Society of Chemistry: Education resources", "https://edu.rsc.org/"],
    ["Khan Academy: Chemical equilibrium", "https://www.khanacademy.org/science/chemistry/chemical-equilibrium"],
  ],
  model(host, level) {
    const kid = level === "explorer", deep = level === "scholar" || level === "frontier";
    return stage2d(host, (api) => {
      const { ctx, ui } = api;
      let T = 298, V = 1, nA = 60, nB = 0, hist = [], acc = 0;
      const kf = 0.6, parts = [];
      const syncParts = () => {
        const want = Math.round(nA) + Math.round(nB);
        while (parts.length < want) parts.push({ x: Math.random(), y: Math.random(), vx: rnd(-1, 1), vy: rnd(-1, 1), a: Math.random() * 6 });
        parts.length = want;
      };
      const r = ui.readout();
      ui.slider(kid ? "Temperature" : "Temperature (K)", 250, 400, 2, T, v => { T = v; return kid ? (v < 280 ? "cold" : v < 330 ? "room" : "hot") : v + " K"; });
      ui.slider(kid ? "Box size" : "Volume (relative)", 0.5, 2, 0.05, V, v => { V = v; return kid ? (v < 0.8 ? "squashed" : v > 1.3 ? "roomy" : "normal") : v.toFixed(2); });
      ui.button(kid ? "Add more colourless gas" : "Add 20 N₂O₄", () => { nA += 20; });
      ui.button("Reset", () => { nA = 60; nB = 0; hist = []; });
      return (t, dt) => {
        const { w, h } = api; ctx.clearRect(0, 0, w, h);
        // kinetics: forward kf·nA, reverse (kf/K)·nB²/V  (mean field)
        const K = Kmodel(T);
        for (let k = 0; k < 6; k++) { const h6 = dt * 1.5 / 6, fwd = kf * nA * h6, rev = (kf / K) * nB * nB / V * h6; const net = clamp(fwd - rev, -nB / 2, nA); nA -= net; nB += 2 * net; }
        acc += dt; if (acc > 0.1) { hist.push([nA, nB]); if (hist.length > 300) hist.shift(); acc = 0; }
        syncParts();
        // box sized by volume
        const graphW = kid ? 0 : Math.min(w * 0.42, 360), maxS = Math.min(h - 60, w - graphW - 80), side = maxS * Math.cbrt(V / 2) * 1.2;
        const bx = 30 + (maxS - side) / 2 + 10, by = 20 + (maxS - side) / 2;
        const brown = clamp(nB / V / 160, 0, 1);
        ctx.fillStyle = `rgba(150,75,20,${0.08 + brown * 0.6})`; ctx.fillRect(bx, by, side, side);
        ctx.strokeStyle = "rgba(243,236,224,.7)"; ctx.lineWidth = 2; ctx.strokeRect(bx, by, side, side);
        const nAi = Math.round(nA);
        parts.forEach((p, i) => {
          const sp = Math.sqrt(T / 298) * 0.25; p.x += p.vx * sp * dt; p.y += p.vy * sp * dt; p.a += dt * 2;
          if (p.x < 0 || p.x > 1) p.vx *= -1; if (p.y < 0 || p.y > 1) p.vy *= -1; p.x = clamp(p.x, 0, 1); p.y = clamp(p.y, 0, 1);
          const x = bx + 8 + p.x * (side - 16), y = by + 8 + p.y * (side - 16);
          if (i < nAi) { const dx = Math.cos(p.a) * 4, dy = Math.sin(p.a) * 4; ctx.fillStyle = "#e8eef0"; ctx.beginPath(); ctx.arc(x - dx, y - dy, 4.5, 0, 7); ctx.arc(x + dx, y + dy, 4.5, 0, 7); ctx.fill(); }
          else { ctx.fillStyle = "#c0601e"; ctx.beginPath(); ctx.arc(x, y, 4.5, 0, 7); ctx.fill(); }
        });
        text(ctx, kid ? "colourless ⇌ brown" : "N₂O₄ (colourless) ⇌ 2 NO₂ (brown)", bx + side / 2, by + side + 22, { size: 13, align: "center" });
        // graph
        if (!kid) {
          const gx = w - graphW - 20, gy = 30, gh = h - 90;
          ctx.strokeStyle = C.faint; ctx.strokeRect(gx, gy, graphW, gh);
          text(ctx, "amount over time", gx, gy - 10, { size: 12, color: C.dim });
          const mx = Math.max(140, ...hist.map(([a, b]) => Math.max(a, b)));
          [[0, "#e8eef0", "N₂O₄"], [1, "#e07a3a", "NO₂"]].forEach(([k, col, nm], j) => {
            ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); hist.forEach((pt, i) => { const x = gx + i / 300 * graphW, y = gy + gh - pt[k] / mx * gh; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke();
            text(ctx, nm, gx + graphW - 40, gy + 16 + j * 16, { size: 11, color: col });
          });
        }
        const Q = nB * nB / (Math.max(nA, 0.01) * V), at = Math.abs(Q / K - 1) < 0.05;
        if (kid) r.innerHTML = `Colourless: <b>${Math.round(nA)}</b> · Brown: <b>${Math.round(nB)}</b> · ${at ? "Balanced (at equilibrium)" : "Shifting towards a new balance…"}`;
        else if (!deep) r.innerHTML = `N₂O₄: <b>${Math.round(nA)}</b> · NO₂: <b>${Math.round(nB)}</b> · ${at ? "at equilibrium: forward rate = reverse rate" : Q < K ? "shifting right (more NO₂)" : "shifting left (more N₂O₄)"}. Forward reaction is endothermic, ΔH = +57 kJ/mol.`;
        else { const kp = Kp(T), dG = -R * T * Math.log(kp) / 1000; r.innerHTML = `Q = [NO₂]²/[N₂O₄] = <b>${Q.toFixed(1)}</b> vs K = <b>${K.toFixed(1)}</b> (model units) → ${at ? "Q = K, equilibrium" : Q < K ? "Q < K, net forward" : "Q > K, net reverse"}<br>Real Kp(${T} K) ≈ <b>${kp < 0.01 ? kp.toExponential(2) : kp.toFixed(3)}</b> bar · ΔG° = −RT ln Kp = <b>${dG.toFixed(1)} kJ/mol</b>`; }
      };
    });
  },
};
