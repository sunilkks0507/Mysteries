import { stage2d, stage3d, C, rnd, clamp, text, arrow, fmt, reduced } from "../kit.js";

// Body coordinates: u (left-right, body heights) and v (top 0 to feet 1). Converted to pixels in the frame.
const LUNG_L = [-0.075, 0.285], LUNG_R = [0.075, 0.285], HEART = [0.022, 0.305];
// Pulmonary loop: heart (right side) -> lungs -> heart (left side). [u, v, oxygenated?]
const PULM = [[0.01, 0.30, 0], [-0.03, 0.27, 0], [-0.075, 0.25, 0], [-0.10, 0.29, 0], [-0.07, 0.32, 1], [-0.02, 0.30, 1],
  [0.03, 0.29, 1], [0.08, 0.25, 0], [0.105, 0.29, 0], [0.075, 0.33, 1], [0.035, 0.315, 1]];
// Systemic loop: heart -> head -> heart -> arms/legs -> heart
const SYS = [[0.03, 0.30, 1], [0.012, 0.22, 1], [0.012, 0.15, 1], [0.03, 0.08, 1], [0.0, 0.045, 1], [-0.03, 0.08, 0], [-0.012, 0.15, 0],
  [-0.012, 0.22, 0], [0.0, 0.30, 0], [0.012, 0.31, 1], [0.012, 0.42, 1], [0.03, 0.52, 1], [0.07, 0.62, 1], [0.085, 0.80, 1],
  [0.09, 0.95, 1], [0.065, 0.95, 0], [0.055, 0.80, 0], [0.035, 0.62, 0], [-0.012, 0.52, 0], [-0.012, 0.42, 0], [0.0, 0.33, 0]];
const ARM = [[0.02, 0.30, 1], [0.10, 0.20, 1], [0.17, 0.33, 1], [0.21, 0.47, 1], [0.19, 0.48, 0], [0.15, 0.34, 0], [0.09, 0.22, 0], [0.0, 0.31, 0]];
// Digestive path with organ names and real transit times
const GUT = [
  { name: "mouth", pts: [[0, 0.085], [0, 0.11]], time: "seconds: chewing + saliva (amylase)" },
  { name: "oesophagus", pts: [[0, 0.11], [0.0, 0.2], [0.01, 0.30], [0.03, 0.36]], time: "5 to 10 s: muscle waves (peristalsis)" },
  { name: "stomach", pts: [[0.03, 0.36], [0.07, 0.37], [0.075, 0.41], [0.04, 0.43], [0.01, 0.42]], time: "2 to 4 h: acid + pepsin churn food to chyme" },
  { name: "small intestine", pts: [[0.01, 0.42], [-0.05, 0.45], [0.05, 0.47], [-0.05, 0.49], [0.05, 0.51], [-0.05, 0.53], [0.04, 0.55], [-0.04, 0.565]], time: "3 to 5 h: enzymes + bile, nutrients absorbed" },
  { name: "large intestine", pts: [[-0.04, 0.565], [-0.085, 0.56], [-0.085, 0.44], [0.085, 0.44], [0.085, 0.56], [0.03, 0.585]], time: "12 to 48 h: water absorbed, microbes ferment" },
  { name: "rectum", pts: [[0.03, 0.585], [0.0, 0.61]], time: "stored until you go to the toilet" },
];
// Nerves
const CORD = [[0, 0.13], [0, 0.56]];
const NERVE_HAND = [[0, 0.30], [0.1, 0.24], [0.17, 0.35], [0.205, 0.48]];
const NERVE_FOOT = [[0, 0.56], [0.04, 0.64], [0.075, 0.8], [0.08, 0.96]];

function polyLen(p) { let L = 0; for (let i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return L; }
function polyAt(p, f, closed) {
  const pts = closed ? [...p, p[0]] : p; const L = polyLen(pts) * clamp(f, 0, 1); let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (acc + d >= L || i === pts.length - 1) { const k = d ? (L - acc) / d : 0; return { u: pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, v: pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k, ox: pts[i - 1][2] ?? 1 }; }
    acc += d;
  }
  return { u: pts[0][0], v: pts[0][1], ox: 1 };
}

export default {
  id: "body-systems",
  title: "Body systems",
  station: "organism",
  hook: "Your heart will beat about 100,000 times today, and you never once have to remind it.",
  analogy: "Your body is like a busy city. The blood vessels are roads with delivery trucks (blood), the lungs are the air station, the gut is the food market, and the nerves are the phone lines. No single department runs the city: they all keep talking to each other so the lights stay on.",
  model: {
    title: "Inside the body: four systems at work",
    try: "Pick a system. Slide the heart rate and breathing rate, then press Exercise and watch the numbers climb together. In Digestive, swallow a bite and follow it. In Nervous, tap the hand to touch something hot and see the reflex beat the brain.",
  },
  levels: {
    explorer: {
      big: "Your body is made of teams of organs, called systems, that each do a job and help each other.",
      body: [
        "An organ is a body part with a job, like your heart or your stomach. Organs that work together form a system. Your circulatory system is the heart and the blood vessels. The heart is a pump about the size of your fist. Every beat pushes blood through tubes that reach every part of you, carrying food and oxygen in and taking waste away.",
        "Your respiratory system is your lungs and airways. When you breathe in, a dome-shaped muscle under your lungs called the diaphragm pulls down and air rushes in. Oxygen moves from the air into your blood, and a waste gas, carbon dioxide, moves out so you can breathe it away. Your digestive system is a long tube from mouth to bottom that breaks food into tiny pieces small enough to pass into your blood.",
        "Your nervous system is your brain, your spinal cord and your nerves. Nerves carry messages as tiny electrical signals, faster than a racing car. Best of all, the systems work as a team. When you run, your muscles need more oxygen, so your brain tells your heart to beat faster and your lungs to breathe harder. Try it: press Exercise in the model.",
      ],
      words: [["organ", "a body part with a special job, like the heart"], ["system", "a team of organs that work together"], ["oxygen", "the gas in air that your cells need to get energy from food"], ["diaphragm", "the dome-shaped muscle under your lungs that helps you breathe"], ["reflex", "a fast action your body does without you deciding, like pulling your hand from a hot pan"]],
      quiz: [
        { q: "Why does your heart beat faster when you run?", options: ["To make you feel scared", "To bring more oxygen to your working muscles", "Because your stomach is full"], answer: 1, why: "Working muscles use more oxygen, so the heart pumps more blood to deliver it." },
        { q: "Which system breaks food into tiny pieces?", options: ["The nervous system", "The respiratory system", "The digestive system"], answer: 2, why: "The digestive system breaks food down so nutrients can pass into the blood." },
      ],
    },
    builder: {
      big: "Organ systems keep the inside of the body steady (homeostasis) by delivering oxygen and nutrients and removing waste, with the nervous and hormone systems coordinating them.",
      body: [
        "Humans have a double circulation. The right side of the heart pumps deoxygenated blood to the lungs (the pulmonary circuit), and the left side pumps oxygen-rich blood to the rest of the body (the systemic circuit). Arteries carry blood away from the heart at high pressure, capillaries are one cell thick so substances can diffuse across, and veins with valves bring it back. Cardiac output is the volume pumped per minute: heart rate × stroke volume, about 70 beats/min × 70 mL ≈ 5 L/min at rest, which is roughly your whole blood volume every minute.",
        "In the lungs, about 300 to 500 million alveoli give a huge, thin, moist surface for gas exchange. Oxygen diffuses into the blood, where it binds to haemoglobin in red blood cells, and carbon dioxide diffuses out. Minute ventilation is breathing rate × tidal volume, about 12 × 0.5 L = 6 L/min at rest. During hard exercise it can rise past 100 L/min, while cardiac output rises four or five times.",
        "Digestion is mechanical (chewing, churning, peristalsis) and chemical (enzymes such as amylase for starch, pepsin and trypsin for proteins, lipase for fats, helped by bile from the liver). Most nutrients are absorbed in the small intestine, whose folds, villi and microvilli give a large surface. The large intestine reclaims water and hosts trillions of gut microbes. The nervous system coordinates it all: sensory neurons carry information in, the brain and spinal cord process it, and motor neurons carry commands out, sometimes as a reflex arc that skips the brain entirely.",
      ],
      words: [["homeostasis", "keeping internal conditions like temperature and blood sugar steady"], ["cardiac output", "blood pumped per minute = heart rate × stroke volume"], ["alveoli", "tiny air sacs in the lungs where gas exchange happens"], ["peristalsis", "waves of muscle contraction that push food along the gut"], ["reflex arc", "the pathway sensory neuron → spinal cord → motor neuron that makes a fast automatic response"]],
      quiz: [
        { q: "A person's heart rate is 100 beats/min and stroke volume is 80 mL. What is the cardiac output?", options: ["8 L/min", "180 mL/min", "0.8 L/min"], answer: 0, why: "100 × 80 mL = 8,000 mL = 8 L per minute." },
        { q: "Why do capillary walls need to be only one cell thick?", options: ["So blood flows faster through them", "So substances can diffuse across a short distance", "So they can carry blood back to the heart"], answer: 1, why: "Diffusion is fast only over short distances, so thin walls let oxygen, nutrients and waste cross quickly." },
      ],
    },
    scholar: {
      big: "Whole-body physiology is a set of coupled control systems: flows obey physical laws (pressure, resistance, diffusion), and neural and hormonal feedback loops tune them to demand.",
      body: [
        "Flow through vessels follows a hydraulic version of Ohm's law: mean arterial pressure ≈ cardiac output × total peripheral resistance. Because resistance in a tube scales with 1/r⁴ (Poiseuille), small changes in arteriole radius redistribute blood powerfully, which is how exercising muscle steals flow from the gut. Stroke volume rises with filling (the Frank–Starling mechanism: a more stretched ventricle contracts more forcefully) and with sympathetic stimulation. The baroreceptor reflex in the carotid sinus and aortic arch adjusts heart rate and vessel tone within seconds; the kidneys and the renin–angiotensin–aldosterone system adjust blood volume over hours to days.",
        "Gas exchange obeys Fick's law: flux ∝ area × partial-pressure difference / membrane thickness. Haemoglobin's sigmoidal oxygen dissociation curve, produced by cooperative binding across its four subunits, loads oxygen in the lungs and unloads it in tissues. The curve shifts right with higher CO₂, acidity and temperature (the Bohr effect), so active muscle gets more oxygen. Breathing is driven mainly by central chemoreceptors that sense CO₂ via pH in the cerebrospinal fluid, not by low oxygen.",
        "The gut has its own enteric nervous system, roughly 400 to 600 million neurons, that can run peristalsis without the brain, while the vagus nerve carries signals both ways. Gut hormones such as gastrin, secretin, cholecystokinin and GLP-1 coordinate secretion, emptying and appetite. Nerve signals travel at about 0.5 to 2 m/s in thin unmyelinated fibres and up to about 120 m/s in thick myelinated ones, so a spinal withdrawal reflex completes in tens of milliseconds, before the pain is consciously felt.",
      ],
      words: [["total peripheral resistance", "the overall resistance to flow in the systemic blood vessels"], ["Frank–Starling mechanism", "the heart pumps out more when it fills more"], ["Bohr effect", "CO₂ and acidity lower haemoglobin's oxygen affinity, releasing O₂ where it is needed"], ["enteric nervous system", "the network of neurons in the gut wall that can control digestion on its own"], ["baroreceptor reflex", "a fast feedback loop that keeps blood pressure steady"]],
      quiz: [
        { q: "An arteriole's radius halves. Roughly how does its resistance change?", options: ["It doubles", "It rises about 16-fold", "It halves"], answer: 1, why: "Resistance scales with 1/r⁴, and (1/2)⁻⁴ = 16." },
        { q: "What mainly drives the urge to breathe in a healthy person?", options: ["Rising CO₂ (falling pH) sensed by chemoreceptors", "Low oxygen sensed in the lungs", "The heart rate"], answer: 0, why: "Central chemoreceptors respond to CO₂ via pH; low-oxygen sensing matters mostly at altitude or in disease." },
      ],
    },
    frontier: {
      big: "Research now treats the body as a networked system, with organs constantly signalling to the brain and to each other, and builds human organ models on chips to study it.",
      body: [
        "Interoception, the brain's sensing of the body's internal state, has become a major field. Genetic tools in mice have mapped distinct vagal and spinal sensory neurons that report stretch in the stomach, nutrients in the intestine, blood pressure and lung inflation, and show that stimulating specific types can change breathing, feeding or heart rate. How the brain merges these streams into feelings like hunger, nausea or a racing heart, and how this goes wrong in disease, is still largely open.",
        "The gut–brain axis moved into medicine through GLP-1 receptor agonists such as semaglutide. Designed for diabetes, they slow stomach emptying and act on brain circuits that control appetite. The SELECT trial (Lincoff and colleagues, NEJM, 2023) found semaglutide reduced major cardiovascular events by about 20% in people with obesity but without diabetes, raising the question of how much of the benefit comes from weight loss and how much from direct effects on vessels, inflammation and the brain.",
        "Organ-on-chip devices grow human cells in small channels with flow and mechanical stretch, for example a breathing lung chip or a gut chip with microbes, and can be linked into multi-organ systems. In April 2025 the US FDA announced a plan to phase out animal-testing requirements for monoclonal antibodies and other drugs, favouring human-based methods such as organ chips, organoids and computer models. Whether these can predict whole-body effects reliably enough is being tested now.",
      ],
      words: [["interoception", "the nervous system's sensing of the body's internal state"], ["gut–brain axis", "two-way nerve, hormone and immune signalling between the gut and the brain"], ["GLP-1", "a gut hormone that boosts insulin release and reduces appetite; drugs mimic it"], ["organ-on-chip", "a small device with living human cells that mimics part of an organ"]],
      quiz: [
        { q: "What did the SELECT trial (2023) show?", options: ["Semaglutide cured type 1 diabetes", "Semaglutide reduced major cardiovascular events by about 20% in people with obesity without diabetes", "GLP-1 drugs have no effect on the heart"], answer: 1, why: "SELECT reported about a 20% reduction in heart attack, stroke or cardiovascular death." },
        { q: "Why are organ-on-chip models attractive to regulators?", options: ["They use human cells and could reduce reliance on animal tests", "They are cheaper than water", "They replace clinical trials completely"], answer: 0, why: "Human-cell models may predict human responses better and reduce animal testing, though they do not replace trials." },
      ],
      open: [
        "How does the brain combine signals from many internal organs into a single sense of bodily state, such as hunger or anxiety?",
        "Which effects of GLP-1 drugs act through the brain, and which act directly on the heart, vessels and immune system?",
        "Can linked organ chips predict whole-body drug effects well enough to replace animal studies?",
      ],
    },
  },
  sources: [
    ["The Circulatory System (chapter 40) — OpenStax Biology 2e", "https://openstax.org/books/biology-2e/pages/40-introduction"],
    ["The Respiratory System (chapter 39) — OpenStax Biology 2e", "https://openstax.org/books/biology-2e/pages/39-introduction"],
    ["Animal Nutrition and the Digestive System (chapter 34) — OpenStax Biology 2e", "https://openstax.org/books/biology-2e/pages/34-introduction"],
    ["Human biology — Khan Academy", "https://www.khanacademy.org/science/biology/human-biology"],
    ["Lincoff et al., Semaglutide and Cardiovascular Outcomes in Obesity without Diabetes — NEJM, 2023", "https://doi.org/10.1056/NEJMoa2307563"],
    ["FDA announces plan to phase out animal testing requirement for monoclonal antibodies and other drugs — US FDA, 2025", "https://www.fda.gov/news-events/press-announcements/fda-announces-plan-phase-out-animal-testing-requirement-monoclonal-antibodies-and-other-drugs"],
  ],

  visual(host) {
    return stage2d(host, api => {
      const { ctx, ui } = api;
      let sys = 0, hrRest = 70, rrRest = 12, exTarget = 0, ex = 0;
      let beatPh = 0, breathPh = 0, beatFlash = 0;
      let bolus = -1, bolusSeg = 0; // digestive progress along GUT (segment index + fraction)
      let nerve = null; // nervous reflex animation state
      const cells = [];
      for (let i = 0; i < 36; i++) cells.push({ loop: i % 3 === 0 ? "pulm" : i % 3 === 1 ? "sys" : (i % 2 ? "arm" : "sys"), f: Math.random() });
      const airDots = [];

      let actBtn;
      const setAct = () => {
        if (!actBtn) return;
        actBtn.textContent = sys <= 1 ? (exTarget ? "Rest" : "Exercise!") : sys === 2 ? "Swallow a bite" : "Touch something hot";
      };
      ui.toggle(["Circulatory", "Respiratory", "Digestive", "Nervous"], i => { sys = i; setAct(); });
      ui.slider("Resting heart rate", 45, 120, 1, hrRest, v => { hrRest = v; return `${v} bpm`; });
      ui.slider("Resting breathing", 6, 30, 1, rrRest, v => { rrRest = v; return `${v} /min`; });
      actBtn = ui.button("Exercise!", () => {
        if (sys <= 1) exTarget = exTarget ? 0 : 1;
        else if (sys === 2) { bolus = 0; bolusSeg = 0; }
        else fireNerve();
        setAct();
      });
      setAct();
      const r = ui.readout();

      function fireNerve() { nerve = { t: 0 }; }

      // geometry
      let G = { cx: 0, top: 0, s: 1 };
      const P = (u, v) => [G.cx + u * G.s, G.top + v * G.s];

      api.onDown = m => {
        const [hx, hy] = P(0.205, 0.49), [fx, fy] = P(0.08, 0.965);
        const near = (x, y) => Math.hypot(m.x - x, m.y - y) < Math.max(26, G.s * 0.06);
        if (sys === 3 && (near(hx, hy) || near(fx, fy))) fireNerve();
        else if (sys === 2) { bolus = 0; bolusSeg = 0; }
      };

      function body() {
        const s = G.s;
        ctx.save();
        ctx.fillStyle = "rgba(243,236,224,.07)"; ctx.strokeStyle = "rgba(243,236,224,.35)"; ctx.lineWidth = 1.5;
        // head
        let [x, y] = P(0, 0.07); ctx.beginPath(); ctx.ellipse(x, y, s * 0.058, s * 0.068, 0, 0, 7); ctx.fill(); ctx.stroke();
        // torso + limbs as one path
        ctx.beginPath();
        const o = [[-0.03, 0.135], [-0.035, 0.16], [-0.13, 0.19], [-0.17, 0.33], [-0.215, 0.48], [-0.19, 0.495], [-0.145, 0.35], [-0.11, 0.26],
          [-0.1, 0.42], [-0.11, 0.58], [-0.1, 0.8], [-0.11, 0.97], [-0.045, 0.975], [-0.04, 0.8], [-0.02, 0.62], [0, 0.6],
          [0.02, 0.62], [0.04, 0.8], [0.045, 0.975], [0.11, 0.97], [0.1, 0.8], [0.11, 0.58], [0.1, 0.42], [0.11, 0.26], [0.145, 0.35],
          [0.19, 0.495], [0.215, 0.48], [0.17, 0.33], [0.13, 0.19], [0.035, 0.16], [0.03, 0.135]];
        o.forEach(([u, v], i) => { const [px, py] = P(u, v); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      }

      function polyline(p, color, w, dash) {
        ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineJoin = ctx.lineCap = "round"; if (dash) ctx.setLineDash(dash);
        ctx.beginPath(); p.forEach(([u, v], i) => { const [x, y] = P(u, v); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); ctx.setLineDash([]);
      }
      function label(s, u, v, du, color = C.ink) {
        const [x, y] = P(u, v); const lx = du > 0 ? G.cx + G.s * 0.26 : G.cx - G.s * 0.26;
        ctx.strokeStyle = "rgba(243,236,224,.3)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(lx, y); ctx.stroke();
        text(ctx, s, lx + (du > 0 ? 4 : -4), y + 4, { size: Math.max(11, G.s * 0.022), color, align: du > 0 ? "left" : "right" });
      }

      function lungs(scale, alpha) {
        [LUNG_L, LUNG_R].forEach(([u, v], k) => {
          const [x, y] = P(u, v);
          ctx.fillStyle = `rgba(255,158,199,${alpha})`; ctx.strokeStyle = C.pink; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.ellipse(x, y, G.s * 0.048 * scale, G.s * 0.075 * (0.85 + 0.15 * scale), k ? 0.12 : -0.12, 0, 7); ctx.fill(); ctx.stroke();
        });
      }
      function heart(pulse) {
        const [x, y] = P(...HEART), R = G.s * 0.028 * (1 + 0.18 * pulse);
        ctx.fillStyle = C.coral; ctx.beginPath();
        ctx.moveTo(x, y + R); ctx.bezierCurveTo(x - R * 1.6, y - R * 0.2, x - R * 0.7, y - R * 1.3, x, y - R * 0.45);
        ctx.bezierCurveTo(x + R * 0.7, y - R * 1.3, x + R * 1.6, y - R * 0.2, x, y + R); ctx.fill();
      }

      return (t, dt) => {
        const { w, h } = api;
        ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
        const wide = w > h * 0.95;
        G.s = Math.min(h * 0.92, (wide ? w * 0.55 : w) * 1.6);
        G.cx = wide ? w * 0.3 : w * 0.5; G.top = h * 0.04;
        if (!wide) { G.s = Math.min(h * 0.62, w * 1.5); G.cx = w * 0.5; }

        // physiology: exercise ramps over a few seconds
        ex += (exTarget - ex) * Math.min(1, dt * 0.6);
        const HR = hrRest + ex * (165 - hrRest), SV = 70 + ex * 35, CO = HR * SV / 1000;
        const RR = rrRest + ex * (38 - rrRest), VT = 0.5 + ex * 1.8, VE = RR * VT;
        beatPh += dt * HR / 60; if (beatPh >= 1) { beatPh -= 1; beatFlash = 1; }
        beatFlash = Math.max(0, beatFlash - dt * 5);
        breathPh += dt * RR / 60; breathPh %= 1;
        const breath = 0.5 - 0.5 * Math.cos(breathPh * 2 * Math.PI); // 0 exhaled, 1 inhaled

        body();
        const dim = 0.18;
        // faint organs always visible for orientation
        if (sys !== 1) lungs(0.95, 0.06);
        if (sys !== 0) heart(0);

        let lines = [];
        if (sys === 0) {
          lungs(0.9 + 0.1 * breath, 0.12);
          polyline(SYS.slice(0, 9), "rgba(255,122,87,.35)", 3); polyline(SYS.slice(8), "rgba(255,122,87,.35)", 3);
          polyline(PULM, "rgba(111,211,255,.35)", 3); polyline(ARM, "rgba(255,122,87,.3)", 3);
          // move cells: speed proportional to cardiac output, pulsing with each beat
          const surge = 0.6 + 0.8 * Math.exp(-beatPh * 6);
          cells.forEach(c => {
            const L = c.loop === "pulm" ? PULM : c.loop === "arm" ? ARM : SYS;
            const len = polyLen([...L, L[0]]);
            if (!reduced || exTarget >= 0) c.f = (c.f + dt * (CO / 5) * 0.09 * surge / len) % 1;
            const q = polyAt(L, c.f, true); const [x, y] = P(q.u, q.v);
            ctx.fillStyle = q.ox ? "#ff4a4a" : "#6f8bff"; ctx.beginPath(); ctx.ellipse(x, y, G.s * 0.008, G.s * 0.0055, 0, 0, 7); ctx.fill();
          });
          heart(beatFlash);
          label("heart", HEART[0] + 0.02, HEART[1], 1, C.coral);
          label("lungs: blood picks up O₂", LUNG_L[0] - 0.03, LUNG_L[1] - 0.04, -1, C.pink);
          label("to the brain", 0.0, 0.05, -1);
          label("to arms", 0.19, 0.42, 1);
          label("to legs and back", 0.08, 0.82, 1);
          text(ctx, "● oxygen-rich", 12, h - 30, { size: 12, color: "#ff6b6b" });
          text(ctx, "● oxygen-poor", 12, h - 12, { size: 12, color: "#8fa5ff" });
          lines = [["Heart rate", `${HR.toFixed(0)} bpm`], ["Stroke volume", `${SV.toFixed(0)} mL`], ["Cardiac output", `${CO.toFixed(1)} L/min`], ["= HR × SV", `${HR.toFixed(0)} × ${SV.toFixed(0)} mL`]];
          r.textContent = `Cardiac output = heart rate × stroke volume = ${HR.toFixed(0)} × ${SV.toFixed(0)} mL ≈ ${CO.toFixed(1)} L/min. ${ex > 0.5 ? "Exercising muscles need more oxygen, so the heart beats faster and harder: output can rise four or five times." : "At rest the heart pumps roughly your whole blood volume (about 5 L) every minute."} Right side → lungs (blue in, red out), left side → body.`;
        } else if (sys === 1) {
          // airways
          polyline([[0, 0.1], [0, 0.22]], "rgba(111,211,255,.8)", G.s * 0.012);
          polyline([[0, 0.22], [-0.05, 0.25]], "rgba(111,211,255,.8)", G.s * 0.008); polyline([[0, 0.22], [0.05, 0.25]], "rgba(111,211,255,.8)", G.s * 0.008);
          lungs(0.72 + 0.32 * breath, 0.3);
          heart(beatFlash * 0.6);
          // diaphragm
          const dv = 0.36 + 0.035 * breath;
          ctx.strokeStyle = C.gold; ctx.lineWidth = 3; ctx.beginPath();
          const [d0x, d0y] = P(-0.12, 0.37), [d1x, d1y] = P(0.12, 0.37), [dcx, dcy] = P(0, dv - 0.05 + 0.03 * breath);
          ctx.moveTo(d0x, d0y); ctx.quadraticCurveTo(dcx, dcy - G.s * 0.04 * (1 - breath), d1x, d1y); ctx.stroke();
          // air dots in (O2) and out (CO2)
          const inhaling = Math.sin(breathPh * 2 * Math.PI) > 0;
          if (Math.random() < dt * (6 + VE * 0.5)) airDots.push({ k: 0, side: Math.random() < 0.5 ? -1 : 1, o2: inhaling });
          for (let i = airDots.length - 1; i >= 0; i--) {
            const d = airDots[i]; d.k += dt * 1.4; if (d.k > 1) { airDots.splice(i, 1); continue; }
            const path = [[0, 0.09], [0, 0.22], [0.06 * d.side, 0.27], [0.08 * d.side, 0.3]];
            const q = polyAt(path, d.o2 ? d.k : 1 - d.k); const [x, y] = P(q.u, q.v);
            ctx.fillStyle = d.o2 ? C.sky : "rgba(200,200,200,.8)"; ctx.beginPath(); ctx.arc(x, y, 2.6, 0, 7); ctx.fill();
          }
          label("trachea (windpipe)", 0, 0.17, -1, C.sky);
          label("lungs: 300 to 500 million alveoli", LUNG_R[0] + 0.03, LUNG_R[1], 1, C.pink);
          label(`diaphragm ${inhaling ? "contracts ↓ (breathe in)" : "relaxes ↑ (breathe out)"}`, 0.1, 0.375, 1, C.gold);
          text(ctx, "● O₂ in", 12, h - 30, { size: 12, color: C.sky });
          text(ctx, "● CO₂ out", 12, h - 12, { size: 12, color: "rgba(220,220,220,.9)" });
          lines = [["Breathing rate", `${RR.toFixed(0)} /min`], ["Tidal volume", `${VT.toFixed(1)} L`], ["Minute ventilation", `${VE.toFixed(1)} L/min`], ["Heart rate", `${HR.toFixed(0)} bpm`]];
          r.textContent = `Minute ventilation = breathing rate × tidal volume = ${RR.toFixed(0)} × ${VT.toFixed(1)} L ≈ ${VE.toFixed(0)} L/min. ${ex > 0.5 ? "Exercise makes more CO₂; your brain senses it and makes you breathe deeper and faster." : "The diaphragm pulls down, the lungs expand, air flows in; it relaxes and air flows out."}`;
        } else if (sys === 2) {
          // organs
          const [lx, ly] = P(-0.055, 0.385); ctx.fillStyle = "rgba(160,80,60,.55)"; ctx.beginPath(); ctx.ellipse(lx, ly, G.s * 0.06, G.s * 0.03, -0.2, 0, 7); ctx.fill();
          GUT.forEach((g, i) => polyline(g.pts, i === bolusSeg && bolus >= 0 ? C.gold : "rgba(255,207,90,.4)", g.name === "large intestine" ? G.s * 0.02 : g.name === "stomach" ? G.s * 0.03 : G.s * 0.01));
          label("mouth + teeth", 0, 0.095, 1, C.ink);
          label("oesophagus", 0, 0.2, -1, C.ink);
          label("liver (bile)", -0.07, 0.385, -1, "#d99a85");
          label("stomach", 0.07, 0.39, 1, C.ink);
          label("small intestine", -0.03, 0.5, -1, C.ink);
          label("large intestine", 0.085, 0.5, 1, C.ink);
          if (bolus >= 0) {
            const seg = GUT[bolusSeg]; const speed = [0.6, 0.5, 0.18, 0.12, 0.12, 0.4][bolusSeg];
            bolus += dt * speed * (reduced ? 0.6 : 1);
            if (bolus >= 1) { bolus = 0; bolusSeg++; if (bolusSeg >= GUT.length) { bolus = -1; bolusSeg = 0; } }
            if (bolus >= 0) {
              const q = polyAt(GUT[bolusSeg].pts, bolus); const [x, y] = P(q.u, q.v);
              const size = G.s * (0.016 - bolusSeg * 0.0018);
              ctx.fillStyle = "#c98b4a"; ctx.strokeStyle = C.gold; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, size, 0, 7); ctx.fill(); ctx.stroke();
              if (bolusSeg === 3 && Math.random() < 0.5) { ctx.fillStyle = C.leaf; ctx.beginPath(); ctx.arc(x + rnd(-12, 12), y + rnd(-12, 12), 2, 0, 7); ctx.fill(); }
              r.textContent = `Now in the ${GUT[bolusSeg].name}: ${GUT[bolusSeg].time}. (Animation hugely sped up: the real trip takes about 1 to 3 days.)`;
            }
          }
          if (bolus < 0) r.textContent = "Press Swallow a bite (or tap the body) to follow food from mouth to rectum. Each organ adds a step: chewing, acid, enzymes, absorption, water recovery.";
          lines = [["Gut length", "≈ 5 to 9 m"], ["Small intestine", "absorbs most food"], ["Large intestine", "absorbs water"], ["Whole trip", "≈ 1 to 3 days"]];
          if (bolus >= 0) lines.unshift(["Now", GUT[bolusSeg]?.name ?? ""]);
        } else {
          // brain, cord, nerves
          const [bx, by] = P(0, 0.065); ctx.fillStyle = "rgba(231,179,255,.35)"; ctx.strokeStyle = C.lilac; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.ellipse(bx, by, G.s * 0.045, G.s * 0.038, 0, 0, 7); ctx.fill(); ctx.stroke();
          polyline(CORD, C.lilac, G.s * 0.01);
          polyline(NERVE_HAND, "rgba(231,179,255,.55)", 2); polyline(NERVE_FOOT, "rgba(231,179,255,.55)", 2);
          polyline([[0, 0.30], [-0.1, 0.24], [-0.17, 0.35], [-0.205, 0.48]], "rgba(231,179,255,.3)", 1.5);
          polyline([[0, 0.56], [-0.04, 0.64], [-0.075, 0.8], [-0.08, 0.96]], "rgba(231,179,255,.3)", 1.5);
          label("brain (≈ 86 billion neurons)", 0.04, 0.06, 1, C.lilac);
          label("spinal cord", 0, 0.42, -1, C.lilac);
          const [hx, hy] = P(0.205, 0.49);
          ctx.fillStyle = nerve && nerve.t < 1.2 ? C.coral : "rgba(255,122,87,.5)"; ctx.beginPath(); ctx.arc(hx, hy + G.s * 0.012, G.s * 0.012, 0, 7); ctx.fill();
          text(ctx, "tap: hot!", hx + 8, hy + G.s * 0.035, { size: 11, color: C.coral });
          let msg = "Tap the hand (or press the button) to touch something hot. Watch the signal race in and out.";
          if (nerve) {
            nerve.t += dt * (reduced ? 0.5 : 0.8);
            const T = nerve.t;
            const back = [...NERVE_HAND].reverse();
            const dot = (path, f, col) => { const q = polyAt(path, f); const [x, y] = P(q.u, q.v); ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 12; ctx.beginPath(); ctx.arc(x, y, G.s * 0.011, 0, 7); ctx.fill(); ctx.shadowBlur = 0; };
            if (T < 1) { dot(back, T, C.gold); msg = "1. Sensory neuron: heat detected, signal races up the arm to the spinal cord."; }
            else if (T < 2) { dot(NERVE_HAND, T - 1, C.coral); dot([[0, 0.3], [0, 0.13]], (T - 1) * 0.9, C.gold); msg = "2. Reflex arc: the spinal cord sends a motor signal straight back. The hand pulls away before you feel anything."; }
            else if (T < 2.6) { dot([[0, 0.3], [0, 0.13]], 0.9 + (T - 2) * 0.17, C.gold); msg = "3. The pain message is still on its way up to the brain..."; }
            else if (T < 4) {
              ctx.strokeStyle = C.gold; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(bx, by, G.s * 0.05, G.s * 0.043, 0, 0, 7); ctx.stroke();
              msg = "4. Brain: \"Ouch!\" You feel the pain only now, after the hand has already moved.";
            } else nerve = null;
            if (T >= 1 && T < 2.2) { ctx.strokeStyle = C.coral; ctx.lineWidth = 2; arrow(ctx, hx, hy, hx - 14, hy - 18, C.coral, 2); }
          }
          r.textContent = `${msg} A nerve signal travels about 1 m from hand to cord and back at up to ~100 m/s: the reflex takes only tens of milliseconds (slowed down here).`;
          lines = [["Fast nerves", "up to ~120 m/s"], ["Slow nerves", "~1 m/s"], ["Hand → cord → hand", "≈ 20 to 50 ms"], ["Heart rate", `${HR.toFixed(0)} bpm`]];
        }

        // numbers panel
        const px = wide ? w * 0.62 : w * 0.04, py = wide ? h * 0.1 : h * 0.68, fs = Math.max(12, Math.min(16, w / 45));
        const sysNames = ["Circulatory system", "Respiratory system", "Digestive system", "Nervous system"];
        const cols = [C.coral, C.sky, C.gold, C.lilac];
        text(ctx, sysNames[sys], px, py, { size: fs + 4, weight: 700, color: cols[sys] });
        lines.forEach(([k, v], i) => {
          const y = py + (fs * 2.1) * (i + 1);
          text(ctx, k, px, y, { size: fs * 0.85, color: C.dim });
          text(ctx, v, px, y + fs * 1.05, { size: fs, weight: 700, color: C.ink });
        });
        if (sys <= 1) {
          const y = py + fs * 2.1 * (lines.length + 1) + 6, bw = Math.min(w * 0.3, 180);
          text(ctx, ex > 0.05 ? `exercise intensity ${(ex * 100).toFixed(0)}%` : "at rest", px, y, { size: fs * 0.85, color: ex > 0.05 ? C.gold : C.dim });
          ctx.fillStyle = C.faint; ctx.fillRect(px, y + 6, bw, 6); ctx.fillStyle = C.gold; ctx.fillRect(px, y + 6, bw * ex, 6);
          // tiny pulse trace
          const ty = y + 34; ctx.strokeStyle = C.coral; ctx.lineWidth = 1.5; ctx.beginPath();
          for (let i = 0; i <= 80; i++) {
            const tt = t - (80 - i) * 0.03; const ph = ((tt * HR / 60) % 1 + 1) % 1;
            const yy = ty - (ph < 0.06 ? Math.sin(ph / 0.06 * Math.PI) * 14 : 0);
            const xx = px + i * bw / 80; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy);
          }
          ctx.stroke(); text(ctx, "pulse", px + bw + 6, ty, { size: 11, color: C.dim });
        }
      };
    });
  },
};
