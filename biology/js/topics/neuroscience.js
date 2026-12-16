import { stage2d, C, rnd, clamp, text, arrow, fmt, reduced } from "../kit.js";

// Neuron model. The soma is a FitzHugh-Nagumo unit (u' = u(u-a)(1-u) - w + I, w' = eps(u - g w)) mapped to millivolts:
// u = 0 is -70 mV rest, a = 0.14 puts threshold near -55 mV, u = 1 is about +40 mV. One FHN time unit = 0.1 ms.
// A spike recorded from the soma becomes the template that every axon compartment replays when the wave reaches it.
// Unmyelinated axon: the wave creeps along at 1 m/s. Myelinated: it jumps between nodes of Ranvier, 10 m/s here
// (real myelinated axons reach up to ~100 m/s; 10 keeps it visible on screen).
const A = 0.14, EPS = 0.012, G = 2;
const mv = u => -70 + (u >= 0 ? 110 * u : 45 * u);
const TPL = (() => {
  let u = 0, w = 0; const raw = [];
  for (let s = 0; s < 1400; s++) {
    const i = s * 0.5 < 10 ? 0.08 : 0;
    u += 0.5 * (u * (u - A) * (1 - u) - w + i); w += 0.5 * EPS * (u - G * w);
    if (s % 2 === 1) raw.push(mv(u));
  }
  return { v: raw, i0: raw.findIndex(x => x > -15) };
})();
const tpl = tau => { const k = TPL.i0 + Math.round(tau * 10); return k < TPL.i0 - 8 || k >= TPL.v.length ? -70 : TPL.v[Math.max(0, k)]; };
const NC = 60, NODE = 6, LEN_MM = 30, V_UN = 1, V_MY = 10; // compartments, node spacing, represented length, m/s (= mm per ms)
const WIN = 26; // ms of trace shown

export default {
  id: "neuroscience",
  title: "Neuroscience & the brain",
  station: "organism",
  hook: "Your brain runs on tiny electrical flashes that race down wires thinner than a hair, and you can zap one and watch it go.",
  analogy: "A neuron is like a long line of dominoes with a catch: a gentle nudge does nothing, but a hard enough push sets off a topple that never gets weaker as it travels. At the end of the line, the last domino does not touch the next line. It throws a handful of messages across a small gap.",
  model: {
    title: "Zap a neuron",
    try: "Set the stimulus and press Zap, or tap the neuron. A weak zap fizzles; a strong one fires a spike that runs down the axon. Switch myelin on to see the spike leap between gaps, and watch the chemical messengers cross the synapse.",
  },
  levels: {
    explorer: {
      big: "Your brain is a network of cells called neurons that pass messages with tiny electrical flashes and chemical squirts.",
      body: [
        "A neuron looks like a tree with a long tail. The branches on one side, called dendrites, listen for messages. The round middle, the soma, adds up everything it hears. The long tail, the axon, carries the answer away. At the tail's end are little buttons that talk to the next cell.",
        "The message itself is an electrical blip called an action potential. It is all or nothing, like a light switch. A weak nudge does nothing at all. A strong enough nudge makes the neuron fire a full blip, and the blip is the same size however it started. Try it in the model: turn the stimulus down and Zap, then turn it up.",
        "Many axons are wrapped in a fatty layer called myelin, a bit like the plastic coating on a wire. The blip leaps along the gaps between the wraps, so it moves much faster. Some signals in your body travel as fast as a racing car. At the end of the axon, the electrical blip turns into chemical messengers that float across a tiny gap to the next cell.",
        "Your brain has about 86 billion neurons, and each one can connect to thousands of others. Together they run on about as much power as a dim light bulb.",
      ],
      words: [["neuron", "a nerve cell that sends messages"], ["action potential", "the electrical blip that travels along an axon"], ["axon", "the long tail of a neuron that carries the message away"], ["synapse", "the tiny gap where one neuron passes a message to the next"], ["myelin", "a fatty wrap around an axon that makes the blip travel faster"]],
      quiz: [
        { q: "In the model, what happens if the zap is too weak?", options: ["A smaller blip travels down the axon", "Nothing travels down the axon", "The blip travels backwards"], answer: 1, why: "Action potentials are all or nothing: below the threshold, no blip is sent at all." },
        { q: "What does myelin do?", options: ["It makes the blip travel faster", "It stores memories", "It makes the blip bigger"], answer: 0, why: "The blip leaps between the gaps in the myelin, so it gets along the axon much faster." },
      ],
    },
    builder: {
      big: "A neuron fires when its membrane voltage rises from about -70 mV to a threshold near -55 mV, which opens sodium channels and triggers a self-renewing spike.",
      body: [
        "At rest, a neuron is about 70 millivolts more negative inside than outside. The sodium-potassium pump keeps sodium high outside and potassium high inside, and open potassium channels let the cell sit near the potassium equilibrium. Input from other neurons nudges the voltage. If the soma reaches threshold, about -55 mV, voltage-gated sodium channels open, sodium rushes in, and the voltage shoots up toward +40 mV.",
        "The spike ends because sodium channels inactivate and slower potassium channels open, letting potassium out. The voltage overshoots below rest, then recovers. During this refractory period the neuron cannot fire again straight away, which is why the spike travels only forward. Zap twice quickly in the model and watch the second zap fail.",
        "Myelin, made by oligodendrocytes in the brain and Schwann cells in nerves, insulates the axon except at gaps called nodes of Ranvier. The spike is regenerated only at the nodes, a process called saltatory conduction. Speeds range from about 1 m/s in thin unmyelinated fibres to over 100 m/s in thick myelinated ones.",
        "At the terminal, the spike opens calcium channels. Calcium makes vesicles of neurotransmitter, such as glutamate or GABA, fuse with the membrane and release across a gap about 20 nanometres wide. The transmitter binds receptors on the next cell, causing an excitatory or inhibitory potential. The cell adds these up in space and time to decide whether to fire.",
      ],
      words: [["resting potential", "the steady voltage of an idle neuron, about -70 mV"], ["threshold", "the voltage at which sodium channels open and a spike starts"], ["refractory period", "the short time after a spike when a neuron cannot fire again"], ["saltatory conduction", "the spike jumping from node to node along a myelinated axon"], ["neurotransmitter", "a chemical released at a synapse to signal the next cell"]],
      quiz: [
        { q: "Which event produces the rising phase of an action potential?", options: ["Potassium leaving the cell", "Sodium entering through voltage-gated channels", "Calcium leaving the terminal"], answer: 1, why: "Sodium channels open at threshold and sodium flows in, driving the voltage up." },
        { q: "Why does an action potential normally travel in only one direction?", options: ["The axon is a one-way tube", "The region just behind it is refractory", "Dendrites block it"], answer: 1, why: "Channels behind the spike are inactivated, so only the region ahead can fire." },
      ],
    },
    scholar: {
      big: "Hodgkin and Huxley showed that spikes follow from voltage-dependent conductances in a membrane, and the same circuit-style equations explain thresholds, refractoriness and conduction speed.",
      body: [
        "Each ion has an equilibrium potential from the Nernst equation, E = (RT/zF) ln([ion]out/[ion]in): about +60 mV for sodium and -90 mV for potassium in a mammalian neuron. In 1952 Alan Hodgkin and Andrew Huxley, working on the squid giant axon, wrote C dV/dt = -gNa m³h (V - ENa) - gK n⁴ (V - EK) - gL (V - EL) + I, with gating variables m, h and n obeying first-order kinetics. They shared the 1963 Nobel Prize with John Eccles. Patch-clamp recording of single channels, by Neher and Sakmann (Nobel 1991), later confirmed the picture.",
        "FitzHugh and Nagumo reduced this to two variables: a fast voltage-like u and a slow recovery w. The model in this page is that: u' = u(u - a)(1 - u) - w + I and w' = ε(u - w γ). It has a threshold, an all-or-nothing spike, a refractory period and a rest state, and it is the standard way to study excitability and travelling waves with phase-plane methods.",
        "Cable theory sets conduction speed. The length constant is λ = √(rm/ri). For unmyelinated axons, speed scales roughly with the square root of diameter. Myelin raises membrane resistance and lowers capacitance, so speed scales nearly linearly with diameter and nodes only need to be spaced within a few length constants for a spike to be regenerated reliably.",
        "Synapses add plasticity. Katz showed that transmitter is released in quanta. Bliss and Lømo found long-term potentiation in rabbit hippocampus in 1973, and NMDA receptors, which need both glutamate and depolarisation, supply the coincidence detection that Hebb's rule ('cells that fire together wire together') requires.",
      ],
      words: [["Nernst potential", "the voltage at which an ion's electrical and concentration forces balance"], ["Hodgkin-Huxley model", "equations for the currents through voltage-gated sodium and potassium channels"], ["length constant", "how far a passive voltage spreads along a cable before falling to about 37%"], ["long-term potentiation", "a lasting strengthening of a synapse after strong paired activity"], ["NMDA receptor", "a glutamate receptor that opens only when the cell is also depolarised"]],
      quiz: [
        { q: "Which approach reduced the Hodgkin-Huxley equations to two variables?", options: ["The Nernst equation", "The FitzHugh-Nagumo model", "The Hebb rule"], answer: 1, why: "FitzHugh and Nagumo kept one fast and one slow variable to capture excitability." },
        { q: "Why do NMDA receptors suit Hebbian learning?", options: ["They detect coincident glutamate and depolarisation", "They release myelin", "They pump sodium out"], answer: 0, why: "They open only when transmitter is bound and the membrane is already depolarised." },
      ],
    },
    frontier: {
      big: "Neuroscience has just crossed from single circuits to whole-brain wiring diagrams and speech-restoring implants, while consciousness and the meaning of the wiring remain open.",
      body: [
        "Connectomics has scaled quickly. In October 2024, the FlyWire consortium published the complete wiring diagram of an adult female fruit fly brain in Nature, around 139,000 neurons and over 50 million chemical synapses, built from electron microscopy with machine-learning segmentation and extensive human proofreading, with companion papers annotating cell types and predicting neurotransmitters. In April 2025, the MICrONS consortium reported in Nature a cubic millimetre of mouse visual cortex, roughly 200,000 cells and half a billion synapses, with the activity of the same neurons recorded in vivo before the tissue was sliced and imaged.",
        "Brain-computer interfaces now restore speech. Willett and colleagues (Nature, 2023) decoded attempted speech from intracortical arrays in a person with ALS at 62 words a minute, and Metzger and colleagues (Nature, 2023) used surface electrodes to drive a text and avatar speech system. Card and colleagues (New England Journal of Medicine, 2024) reported high accuracy over many months of use, and Wairagkar and colleagues (Nature, 2025) demonstrated near-instantaneous synthesis of the user's voice, including intonation.",
        "The adversarial collaboration of the Cogitate Consortium (Nature, 2025) tested integrated information theory against global workspace theory with preregistered predictions; neither theory was clearly vindicated. The broader tension remains: a static wiring diagram does not tell you the cell's physiology, neuromodulators, or the code the circuit uses, which is why connectomes are being paired with large-scale recordings and models.",
      ],
      words: [["connectome", "a complete map of neurons and their synapses in a brain or region"], ["electron microscopy volume", "a 3D stack of ultra-thin slices imaged to trace every cell"], ["intracortical array", "a tiny grid of electrodes placed in the cortex to record single neurons"], ["adversarial collaboration", "rival theorists agree in advance on a test that could embarrass them"]],
      quiz: [
        { q: "What did the FlyWire connectome of 2024 map?", options: ["A whole adult fruit fly brain", "A cubic millimetre of human cortex", "The first mouse brain"], answer: 0, why: "It covered about 139,000 neurons and more than 50 million synapses of an adult fly brain." },
        { q: "What was special about the MICrONS dataset?", options: ["It mapped a human brain", "It linked wiring to recorded activity of the same neurons", "It was made without a microscope"], answer: 1, why: "The same mouse cortex neurons were recorded in vivo and then reconstructed from electron microscopy." },
      ],
      open: [
        "How do wiring, cell types and neuromodulators together determine what a circuit computes, and can a connectome plus a model predict behaviour?",
        "How is memory physically stored across synapses and cells, and how stable is it over decades?",
        "What does a theory of consciousness need to explain, and which experiments could decide between rival theories?",
      ],
    },
  },
  sources: [
    ["OpenStax Biology 2e: How neurons communicate", "https://openstax.org/books/biology-2e/pages/35-2-how-neurons-communicate"],
    ["OpenStax Biology 2e: The nervous system, neurons and glial cells", "https://openstax.org/books/biology-2e/pages/35-1-neurons-and-glial-cells"],
    ["Nobel Prize 1963: Hodgkin, Huxley and Eccles", "https://www.nobelprize.org/prizes/medicine/1963/summary/"],
    ["Dorkenwald et al., Neuronal wiring diagram of an adult brain (FlyWire), Nature, 2024", "https://doi.org/10.1038/s41586-024-07558-y"],
    ["MICrONS Consortium, Functional connectomics spanning multiple areas of mouse visual cortex, Nature, 2025", "https://www.nih.gov/news-events/news-releases/scientists-map-unprecedented-detail-connections-visual-perception-mouse-brain"],
    ["Willett et al., A high-performance speech neuroprosthesis, Nature, 2023", "https://doi.org/10.1038/s41586-023-06377-x"],
  ],
  visual(host) {
    return stage2d(host, api => {
      const { ctx, ui } = api;
      let stim = 55, myel = false, speed = 6, T = 0;
      let u = 0, w = 0, pulse = 0, simAcc = 0, wasUp = false;
      let waves = [], hist = [], hAcc = 0, vesicles = [], post = 0, postV = -70, lastRel = -99, relDone = [];
      let zap = { t: -99, amp: 0, peak: -70 }, msg = "";
      const dend = Array.from({ length: 6 }, (_, i) => { const a = (i - 2.5) * 0.42; return { a, l: rnd(0.8, 1.1), kids: [rnd(-0.6, -0.25), rnd(0.25, 0.6)] }; });
      const vc = new Float64Array(NC);
      const dly = i => myel ? (Math.floor(i / NODE) * NODE * (LEN_MM / NC) / V_MY) + (i % NODE) * 0.01 : i * (LEN_MM / NC) / V_UN;
      const endDelay = () => dly(NC - 1);

      ui.slider("Stimulus", 0, 100, 1, stim, v => { stim = v; return v < 46 ? v + " (weak)" : v + " (strong)"; });
      ui.button("Zap", () => doZap());
      ui.toggle(["Bare axon", "Myelin"], i => { myel = i === 1; waves = []; });
      ui.slider("Slow-motion", 1, 10, 0.5, speed, v => { speed = v; return v + " ms per second"; });
      const r = ui.readout();

      function doZap() { pulse = 10; zap = { t: T, amp: stim, peak: -70 }; msg = "zap"; }
      const L = () => { const w0 = api.w, h0 = api.h; return { sx: w0 * 0.17, sy: h0 * 0.3, ax0: w0 * 0.22, ax1: w0 * 0.69, ty: h0 * 0.3, px: w0 * 0.8 }; };
      api.onDown = m => { if (m.y < api.h * 0.58) doZap(); };

      function axonY(x) { const l = L(); return l.sy + Math.sin((x - l.ax0) / 38) * 5; }
      function compV(i, tNow) {
        const nodeV = k => { let v = -70; for (const ws of waves) { const tau = tNow - ws - dly(k); if (tau > -1 && tau < 8) { const vv = tpl(tau); if (vv > v) v = vv; } } return v; };
        if (!myel) return nodeV(i);
        if (i % NODE === 0) return nodeV(i);
        const k0 = Math.floor(i / NODE) * NODE, k1 = Math.min(NC - 1, k0 + NODE), f = (i - k0) / NODE;
        const a0 = nodeV(k0), a1 = nodeV(k1); return -70 + ((a0 + 70) * (1 - f) + (a1 + 70) * f) * 0.28;
      }
      const mix = v => { const f = clamp((v + 90) / 130, 0, 1); const rr = Math.round(40 + 215 * f), gg = Math.round(90 + 115 * f), bb = Math.round(100 - 10 * f); return `rgb(${rr},${gg},${bb})`; };

      function release() {
        const l = L();
        for (let k = 0; k < 16; k++) vesicles.push({ x: l.ax1 + 22, y: l.ty + rnd(-14, 14), vx: rnd(18, 42), vy: rnd(-18, 18), life: 0, bound: false });
      }

      return (_, dt) => {
        const { w: W, h: H } = api; const l = L();
        const bio = dt * speed * (reduced ? 0.5 : 1);
        // simulate soma in FHN steps of 0.5 units (0.05 ms)
        simAcc += bio / 0.05; let steps = Math.min(400, Math.floor(simAcc)); simAcc -= steps;
        for (let s = 0; s < steps; s++) {
          const i = pulse > 0 ? stim * 0.0006 : 0; pulse = Math.max(0, pulse - 0.5);
          u += 0.5 * (u * (u - A) * (1 - u) - w + i); w += 0.5 * EPS * (u - G * w);
          T += 0.05;
          const up = u > 0.5; if (up && !wasUp) { waves.push(T); if (waves.length > 8) waves.shift(); } wasUp = up;
          const vs = mv(u); if (T - zap.t < 5 && vs > zap.peak) zap.peak = vs;
          // synapse: release when the wave reaches the terminal
          for (const ws of waves) { const key = ws.toFixed(3); if (T >= ws + endDelay() && !relDone.includes(key)) { relDone.push(key); if (relDone.length > 12) relDone.shift(); release(); lastRel = T; } }
          // postsynaptic potential relaxes
          post *= Math.exp(-0.05 / 6);
          hAcc += 0.05; if (hAcc >= 0.1) { hAcc -= 0.1; postV = -70 + 9 * Math.min(1.2, post / 4); hist.push({ t: T, s: vs, a: compV(30, T), p: postV }); }
        }
        while (hist.length && hist[0].t < T - WIN) hist.shift();
        for (const v of vesicles) {
          const d = dt;
          if (!v.bound) { v.life += d; v.x += v.vx * d * (reduced ? 0.6 : 1); v.y += v.vy * d + rnd(-20, 20) * d; v.vx += rnd(-12, 12) * d; v.vy *= 0.97; }
          if (!v.bound && v.x > l.px - 4) { v.bound = true; v.x = l.px - 4; post += 1; v.life = 0; }
          else if (v.bound) v.life += d;
        }
        vesicles = vesicles.filter(v => v.life < (v.bound ? 1.2 : 4) && v.x > l.ax1 - 5);

        // ---------- draw ----------
        ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
        const hTop = H * 0.58;
        // dendrites
        ctx.lineCap = "round"; ctx.lineJoin = "round";
        const soV = mv(u), dg = clamp((soV + 70) / 110, 0, 1);
        ctx.strokeStyle = mix(soV - 12); ctx.lineWidth = 3;
        for (const d of dend) {
          const len = l.sx * 0.78 * d.l; const x1 = l.sx - 14 - Math.cos(d.a) * len, y1 = l.sy + Math.sin(d.a) * len * 1.05;
          ctx.beginPath(); ctx.moveTo(l.sx - 10, l.sy + Math.sin(d.a) * 6); ctx.lineTo(x1, y1); ctx.stroke();
          ctx.lineWidth = 2;
          for (const k of d.kids) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - 16 * d.l, y1 + k * 38); ctx.stroke(); }
          ctx.lineWidth = 3;
        }
        // stimulus bolt at dendrites
        const since = T - zap.t;
        if (since < 2.5 || pulse > 0) { ctx.fillStyle = `rgba(255,207,90,${0.9 - since * 0.2})`; ctx.font = "22px system-ui"; ctx.textAlign = "center"; ctx.fillText("⚡", Math.max(14, l.sx * 0.22), l.sy - 6); }
        // axon
        const x0 = l.ax0, x1 = l.ax1, dx = (x1 - x0) / (NC - 1);
        for (let i = 0; i < NC; i++) vc[i] = compV(i, T);
        ctx.lineWidth = myel ? 5 : 8;
        for (let i = 0; i < NC - 1; i++) {
          ctx.strokeStyle = mix(vc[i]); ctx.beginPath(); ctx.moveTo(x0 + i * dx, axonY(x0 + i * dx)); ctx.lineTo(x0 + (i + 1) * dx + 0.5, axonY(x0 + (i + 1) * dx)); ctx.stroke();
        }
        if (myel) {
          const nodes = Math.floor((NC - 1) / NODE);
          for (let k = 0; k < nodes; k++) {
            const a = x0 + (k * NODE + 0.5) * dx, b = x0 + ((k + 1) * NODE - 0.5) * dx, mx = (a + b) / 2;
            ctx.fillStyle = "rgba(231,179,255,.85)"; const hh = 7;
            ctx.beginPath(); ctx.roundRect(a, axonY(mx) - hh, b - a, hh * 2, 7); ctx.fill();
            ctx.strokeStyle = "rgba(60,30,80,.35)"; ctx.lineWidth = 1; ctx.stroke();
          }
          for (let i = 0; i < NC; i += NODE) { if (vc[i] > -50) { ctx.fillStyle = "rgba(255,240,170,.6)"; ctx.beginPath(); ctx.arc(x0 + i * dx, axonY(x0 + i * dx), 7, 0, 7); ctx.fill(); } }
        }
        // soma
        ctx.fillStyle = mix(soV); ctx.beginPath(); ctx.arc(l.sx, l.sy, 17, 0, 7); ctx.fill();
        ctx.fillStyle = "rgba(0,0,0,.28)"; ctx.beginPath(); ctx.arc(l.sx + 3, l.sy + 1, 6, 0, 7); ctx.fill();
        // terminals
        ctx.strokeStyle = mix(vc[NC - 1]); ctx.lineWidth = 3;
        for (const q of [-14, 0, 14]) { ctx.beginPath(); ctx.moveTo(x1, axonY(x1)); ctx.lineTo(x1 + 18, l.ty + q); ctx.stroke(); ctx.fillStyle = mix(vc[NC - 1]); ctx.beginPath(); ctx.arc(x1 + 22, l.ty + q, 6, 0, 7); ctx.fill(); }
        // postsynaptic cell
        const pg = clamp(post / 5, 0, 1);
        ctx.fillStyle = `rgb(${Math.round(36 + 70 * pg)},${Math.round(70 + 100 * pg)},${Math.round(92 + 100 * pg)})`;
        ctx.beginPath(); ctx.ellipse(l.px + 30, l.ty, 36, 38, 0, 0, 7); ctx.fill();
        ctx.fillStyle = C.sky; for (const q of [-18, -6, 6, 18]) { ctx.fillRect(l.px - 6, l.ty + q - 2, 4, 4); }
        for (const v of vesicles) { ctx.fillStyle = v.bound ? "rgba(139,224,139,.8)" : C.leaf; ctx.beginPath(); ctx.arc(v.x, v.y, v.bound ? 2.5 : 3, 0, 7); ctx.fill(); }
        // labels
        const lab = { size: 11, color: C.dim, align: "center" };
        text(ctx, "dendrites", l.sx * 0.45, l.sy + l.sx * 0.9 + 18, lab);
        text(ctx, "soma", l.sx, l.sy + 34, lab);
        text(ctx, "axon", (x0 + x1) / 2, l.sy + 38, lab);
        if (myel) text(ctx, "myelin sheath", (x0 + x1) / 2 - 60, l.sy - 26, { ...lab, color: C.lilac });
        if (myel) text(ctx, "node of Ranvier", x0 + 2 * NODE * dx + 8, l.sy + 56, { ...lab, color: C.lilac, size: 10 });
        text(ctx, "synapse", l.px - 6, l.sy + 56, { ...lab, size: 11 });
        text(ctx, "next cell", l.px + 32, l.sy - 50, lab);
        text(ctx, "tap here to zap", l.sx, 18, { size: 11, color: C.dim, align: "center" });

        // ---------- voltage trace ----------
        const px0 = 46, px1 = W - 12, py0 = hTop + 18, py1 = H - 22;
        const yv = v => py1 - (v + 90) / 140 * (py1 - py0);
        ctx.strokeStyle = C.faint; ctx.lineWidth = 1; ctx.strokeRect(px0, py0, px1 - px0, py1 - py0);
        for (const v of [-70, 0]) { ctx.beginPath(); ctx.moveTo(px0, yv(v)); ctx.lineTo(px1, yv(v)); ctx.stroke(); text(ctx, v + " mV", px0 - 4, yv(v) + 4, { size: 10, color: C.dim, align: "right" }); }
        ctx.setLineDash([4, 4]); ctx.strokeStyle = "rgba(255,122,87,.6)"; ctx.beginPath(); ctx.moveTo(px0, yv(-55)); ctx.lineTo(px1, yv(-55)); ctx.stroke(); ctx.setLineDash([]);
        text(ctx, "threshold -55", px1 - 4, yv(-55) - 3, { size: 10, color: C.coral, align: "right" });
        text(ctx, "Membrane voltage over the last " + WIN + " ms", px0, py0 - 5, { size: 11, color: C.dim });
        const series = [["s", C.gold, "soma"], ["a", C.coral, "mid-axon"], ["p", C.sky, "next cell"]];
        for (const [k, col, nm] of series) {
          ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); let st = false;
          for (const p of hist) { const x = px1 - (T - p.t) / WIN * (px1 - px0), y = yv(p[k]); if (!st) { ctx.moveTo(x, y); st = true; } else ctx.lineTo(x, y); }
          ctx.stroke();
        }
        let lx = px0 + 6; for (const [, col, nm] of series) { ctx.fillStyle = col; ctx.fillRect(lx, py1 + 8, 10, 3); text(ctx, nm, lx + 14, py1 + 13, { size: 10, color: C.dim }); lx += 22 + nm.length * 6; }

        // ---------- readout ----------
        const spiking = waves.length && T - waves[waves.length - 1] < endDelay() + 3;
        const vel = myel ? V_MY : V_UN;
        if (spiking) {
          const tw = T - waves[waves.length - 1], frac = clamp(tw / endDelay(), 0, 1);
          r.textContent = `Spike on its way: ${Math.round(frac * 100)}% along the axon, travelling at ${vel} m/s${myel ? ", leaping between nodes" : " (slow without myelin)"}. Crossing takes ${endDelay().toFixed(1)} ms.`;
        } else if (zap.amp > 0 && T - zap.t > 5 && T - zap.t < 40) {
          r.textContent = zap.peak > -20 ? `The spike has finished. Soma went from -70 mV to ${Math.round(zap.peak)} mV and back below rest, so the neuron cannot fire again for a few milliseconds.` : `Too weak: the soma only reached ${Math.round(zap.peak)} mV, short of the -55 mV threshold, so nothing travelled. All or nothing.`;
        } else {
          r.textContent = `Resting at -70 mV. Stimulus ${stim}: ${stim < 46 ? "probably below threshold" : "above threshold"}. Press Zap, then try myelin.`;
        }
      };
    });
  },
};
