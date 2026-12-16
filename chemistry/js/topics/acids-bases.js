import { stage2d, C, clamp, text } from "../kit.js";

const Kw = 1e-14;
// Solve the charge balance  h + Cb = Kw/h + Cs + Ca·Ka/(Ka + h)  for h = [H+] by bisection on log h.
function solveH(Cs, Cb, Ca, Ka) {
  let lo = -15, hi = 1;
  for (let i = 0; i < 80; i++) {
    const m = (lo + hi) / 2, h = 10 ** m, f = h + Cb - Kw / h - Cs - (Ca ? Ca * Ka / (Ka + h) : 0);
    if (f > 0) hi = m; else lo = m;
  }
  return 10 ** ((lo + hi) / 2);
}
// Universal indicator colours from pH 0 to 14
const UI = ["#d7263d", "#e8412f", "#f0662a", "#f59a26", "#f7c624", "#d9d928", "#9cd13a", "#46b649", "#1f9e6e", "#1d8aa0", "#2563c2", "#3a43b8", "#5a33a8", "#6e2a96", "#7a1f86"];
function uiColor(pH) { const p = clamp(pH, 0, 14), i = Math.floor(p), f = p - i, a = UI[i], b = UI[Math.min(14, i + 1)]; const h = s => [1, 3, 5].map(k => parseInt(s.slice(k, k + 2), 16)); const A = h(a), B = h(b); return `rgb(${A.map((v, k) => Math.round(v + (B[k] - v) * f)).join(",")})`; }
const EVERYDAY = [[1, "stomach acid"], [2, "lemon"], [3, "vinegar"], [5, "coffee"], [7, "pure water"], [8.3, "baking soda"], [10, "soap"], [11.5, "ammonia"], [13, "bleach"]];
const L = (title, body, key, tr, quiz) => ({ title, body, key, try: tr, quiz });

export default {
  id: "acids-bases",
  num: 5,
  title: "Acids, bases & pH",
  icon: "🍋",
  hook: "Lemon juice and soap are chemical opposites. Mix them in the right amounts and they cancel each other out.",
  analogy: "Think of acids as things that hand out tiny hydrogen ions (H⁺) like sweets, and bases as things that gobble them up. pH is a score of how many sweets are floating around: lots of sweets means a low pH and a sour, acidic drink.",
  levels: {
    explorer: L("Sour, slippery and in between", [
      "Taste a lemon and your face scrunches up. That sour taste comes from an <b>acid</b>. Acids are everywhere: in fruit, vinegar, fizzy drinks and even in your stomach, where a strong acid helps break down food. (Never taste chemicals in a lab, though!)",
      "The opposites of acids are called <b>bases</b>. Bases feel slippery, like soap, and taste bitter. Baking soda, toothpaste and washing powder are all bases. When an acid meets a base they cancel each other out. This is called <b>neutralisation</b>, and it is why a stomach-ache tablet (a base) soothes acid indigestion.",
      "Scientists measure how acidic or basic something is with the <b>pH scale</b>, which runs from 0 to 14. Below 7 is acidic, 7 is neutral (like pure water) and above 7 is basic. The lower the number, the stronger the acid.",
      "You can test pH at home with red cabbage! Boil chopped red cabbage, pour off the purple juice, and add a little of it to different liquids. It turns pink or red in acids, stays purple in neutral water and goes blue, green or even yellow in bases. A chemical that changes colour like this is called an <b>indicator</b>.",
    ], [["Acid", "sour substance with pH below 7"], ["Base", "slippery, bitter substance with pH above 7"], ["pH", "a 0 to 14 score: low is acidic, high is basic"], ["Indicator", "a dye that changes colour with pH"]],
      "Add drops of acid and base to the beaker and watch the indicator colour and the pH score change. Can you get it back to green (neutral)?",
      [
        { q: "Pure water has a pH of…", a: ["0", "7", "14"], c: 1, why: "Pure water is neutral, pH 7." },
        { q: "Which of these is a base?", a: ["Lemon juice", "Vinegar", "Soap"], c: 2, why: "Soap is basic; lemon juice and vinegar are acids." },
        { q: "What happens when an acid and a base react?", a: ["They neutralise each other", "They both get stronger", "Nothing at all"], c: 0, why: "Acid + base → salt + water. That is neutralisation." },
      ]),
    builder: L("H⁺, OH⁻ and the log scale", [
      "In water, acids release <b>hydrogen ions</b>, H⁺ (really H₃O⁺, a proton attached to a water molecule). Bases produce <b>hydroxide ions</b>, OH⁻, or accept H⁺. Neutralisation is simply H⁺ + OH⁻ → H₂O. With hydrochloric acid and sodium hydroxide: HCl + NaOH → NaCl + H₂O, an acid plus a base making a salt plus water.",
      "pH is defined as <b>pH = −log₁₀[H⁺]</b>, where [H⁺] is the concentration in mol/dm³. Because it is a logarithm, each step of 1 pH unit is a <b>tenfold</b> change. A solution at pH 3 has 10 times more H⁺ than pH 4 and 1000 times more than pH 6. Worked example: 0.01 mol/dm³ HCl gives [H⁺] = 0.01 = 10⁻², so pH = 2.",
      "<b>Strong</b> acids (HCl, H₂SO₄, HNO₃) ionise completely in water. <b>Weak</b> acids (ethanoic acid in vinegar, citric acid) only partly ionise, so the same concentration gives a higher pH. Strength is not the same as concentration: a dilute strong acid can have the same pH as a concentrated weak one.",
      "Acids react in predictable ways: with metals to give a salt and hydrogen (Mg + 2HCl → MgCl₂ + H₂), with carbonates to give a salt, water and carbon dioxide (the fizz), and with bases or alkalis to give a salt and water. An <b>alkali</b> is a base that dissolves in water, such as NaOH.",
    ], [["H⁺ / H₃O⁺", "the ion that makes a solution acidic"], ["OH⁻", "hydroxide ion, makes a solution alkaline"], ["pH = −log[H⁺]", "one pH unit is a tenfold change in [H⁺]"], ["Strong vs weak", "fully vs partly ionised in water"], ["Alkali", "a soluble base"]],
      "Add acid and base drops and watch [H⁺] change. Notice how one drop near pH 7 makes the pH jump, because the scale is logarithmic.",
      [
        { q: "A solution has [H⁺] = 0.001 mol/dm³. Its pH is…", a: ["1", "3", "0.001", "11"], c: 1, why: "−log(10⁻³) = 3." },
        { q: "pH 2 has how many times more H⁺ than pH 5?", a: ["3", "30", "1000"], c: 2, why: "Each unit is ×10, so three units is 10³ = 1000." },
        { q: "Acid + carbonate gives a salt, water and…", a: ["Hydrogen", "Carbon dioxide", "Oxygen"], c: 1, why: "Carbonates release CO₂, which is the fizz you see." },
      ]),
    scholar: L("Ka, buffers and titration curves", [
      "In the <b>Brønsted–Lowry</b> picture, an acid is a proton donor and a base is a proton acceptor. Every acid HA has a <b>conjugate base</b> A⁻: HA + H₂O ⇌ H₃O⁺ + A⁻. The <b>Lewis</b> definition is broader: an acid accepts an electron pair (BF₃, Fe³⁺) and a base donates one. Water self-ionises, 2H₂O ⇌ H₃O⁺ + OH⁻, with Kw = [H₃O⁺][OH⁻] = 1.0 × 10⁻¹⁴ at 25 °C, so pH + pOH = 14.",
      "Weak acid strength is measured by the <b>acid dissociation constant</b> Ka = [H₃O⁺][A⁻]/[HA], usually quoted as pKa = −log Ka. Ethanoic acid has Ka = 1.8 × 10⁻⁵ (pKa 4.76). For a weak acid not too dilute, [H⁺] ≈ √(Ka·c). Stronger acids have more stable conjugate bases: electronegativity, resonance and atom size all stabilise A⁻.",
      "A <b>buffer</b> is a mixture of a weak acid and its conjugate base that resists pH change. The <b>Henderson–Hasselbalch</b> equation gives pH = pKa + log([A⁻]/[HA]). Buffers work best within ±1 of the pKa. Your blood uses the carbonic acid/hydrogencarbonate buffer to hold pH at 7.35–7.45.",
      "In a <b>titration</b>, base of known concentration is added to an acid until the <b>equivalence point</b>, where moles of OH⁻ equal moles of acid. For strong acid + strong base, the pH jumps steeply through 7. For a weak acid the curve starts higher, has a flat buffer region and the equivalence point is above 7 (A⁻ is itself basic). At the <b>half-equivalence point</b>, [HA] = [A⁻] so pH = pKa, a practical way to measure pKa. The model here solves the full charge balance numerically, not just the approximations.",
    ], [["Conjugate pair", "HA and A⁻ differ by one proton"], ["Ka, pKa", "measure of weak acid strength; lower pKa = stronger"], ["Kw", "[H⁺][OH⁻] = 10⁻¹⁴ at 25 °C"], ["Henderson–Hasselbalch", "pH = pKa + log([A⁻]/[HA])"], ["Equivalence point", "moles of base added equal moles of acid"]],
      "Titrate 25 cm³ of 0.10 M acid with 0.10 M NaOH. Compare HCl with ethanoic acid: find the buffer region and check that pH = pKa at half-equivalence (12.5 cm³).",
      [
        { q: "At the half-equivalence point of a weak acid titration…", a: ["pH = 7", "pH = pKa", "pH = 14 − pKa"], c: 1, why: "[HA] = [A⁻], so the log term in Henderson–Hasselbalch is zero." },
        { q: "Why is the equivalence point of ethanoic acid + NaOH above pH 7?", a: ["Excess acid remains", "The ethanoate ion is a weak base", "NaOH is weak"], c: 1, why: "CH₃COO⁻ accepts protons from water, making OH⁻." },
        { q: "A buffer of equal [HA] and [A⁻] with pKa 4.76 has pH…", a: ["4.76", "7.00", "9.24", "2.38"], c: 0, why: "log(1) = 0, so pH = pKa." },
      ]),
    frontier: L("Superacids, oceans and the hopping proton", [
      "Beyond water, acidity is measured with the <b>Hammett acidity function</b> H₀. Pure sulfuric acid has H₀ ≈ −12; anything stronger is a <b>superacid</b>. Olah's magic acid (HSO₃F·SbF₅) can protonate hydrocarbons and let chemists observe carbocations directly, work recognised by the 1994 Nobel Prize. Fluoroantimonic acid reaches H₀ around −21 or beyond. Christopher Reed's <b>carborane acids</b> (such as H(CHB₁₁Cl₁₁)) are the strongest isolable acids yet remain gentle because their conjugate base is extremely stable and unreactive.",
      "How does a proton move so fast in water? It does not swim. In the <b>Grotthuss mechanism</b> a proton hops along chains of hydrogen-bonded water molecules, each molecule passing one on. Ultrafast infrared spectroscopy and ab initio molecular dynamics show the excess proton flickering between the Eigen (H₉O₄⁺) and Zundel (H₅O₂⁺) structures on femtosecond to picosecond timescales. The details, including the role of nuclear quantum effects, are still being refined.",
      "pH itself gets strange at small scales. In nanometre pores, water droplets and at the surface of water, local proton activity can differ from the bulk. Whether the air-water interface is acidic or basic has been debated for years, with spectroscopy and simulations giving conflicting answers. In single enzymes, the pKa of an amino acid side chain can shift by several units because of its surroundings, which is crucial for catalysis.",
      "On a planetary scale, the ocean has absorbed roughly a quarter to a third of human CO₂ emissions. Dissolved CO₂ forms carbonic acid, and average surface ocean pH has fallen by about 0.1 units since pre-industrial times, roughly a 30% increase in [H⁺]. This lowers carbonate availability for shell-building organisms like corals and pteropods. Researchers are testing ocean alkalinity enhancement, adding minerals to raise pH and lock away CO₂, but its ecological effects and verification are open questions.",
    ], [["Hammett H₀", "acidity scale for very strong, non-aqueous acids"], ["Superacid", "stronger than 100% sulfuric acid"], ["Grotthuss mechanism", "protons hop through hydrogen-bonded water chains"], ["Eigen / Zundel", "two structures of the hydrated proton"], ["Ocean acidification", "falling seawater pH from absorbed CO₂"]],
      "Run the titration for both acids, then compare the curves to the buffer behaviour that keeps your blood and the oceans stable. Watch how little base it takes to cross the steep jump.",
      [
        { q: "A superacid is defined as an acid stronger than…", a: ["Hydrochloric acid", "100% sulfuric acid", "Water"], c: 1, why: "Superacids have H₀ below about −12, the value for pure H₂SO₄." },
        { q: "In the Grotthuss mechanism, protons move by…", a: ["Diffusing as bare H⁺ through empty space", "Hopping along hydrogen-bonded water chains", "Riding on chloride ions"], c: 1, why: "The charge is passed along like a relay through hydrogen bonds." },
        { q: "A 0.1 drop in ocean pH means [H⁺] has risen by about…", a: ["1%", "10%", "30%"], c: 2, why: "10^0.1 ≈ 1.26, so roughly 26–30% more H⁺." },
      ]),
  },
  sources: [
    ["OpenStax Chemistry 2e: Acid-Base Equilibria", "https://openstax.org/books/chemistry-2e/pages/14-introduction"],
    ["LibreTexts: Acids and Bases", "https://chem.libretexts.org/Bookshelves/General_Chemistry"],
    ["Nobel Prize in Chemistry 1994: George Olah", "https://www.nobelprize.org/prizes/chemistry/1994/summary/"],
    ["NOAA: Ocean acidification", "https://www.noaa.gov/education/resource-collections/ocean-coasts/ocean-acidification"],
    ["Khan Academy: Acids, bases and pH", "https://www.khanacademy.org/science/chemistry/acids-and-bases-topic"],
  ],
  model(host, level) {
    const titr = level === "scholar" || level === "frontier", hi = level !== "explorer";
    return stage2d(host, (api) => {
      const { ctx, ui } = api;
      // explorer/builder: 50 cm³ water, drops of 1 cm³ 0.1 M HCl or NaOH. scholar+: titrate 25 cm³ 0.1 M acid with 0.1 M NaOH.
      let acidMol = 0, baseMol = 0, weak = 0, curve = [], shown = 7, splash = 0;
      const Ka = 1.8e-5;
      const vol = () => titr ? 25 + baseMol / 0.1 * 1000 : 50 + (acidMol + baseMol) / 0.1 * 1000; // cm³
      const pHnow = () => {
        const V = vol() / 1000;
        const h = titr ? solveH(weak ? 0 : 0.0025 / V, baseMol / V, weak ? 0.0025 / V : 0, Ka) : solveH(acidMol / V, baseMol / V, 0, Ka);
        return -Math.log10(h);
      };
      const addCurve = () => { if (titr) curve.push([baseMol / 0.1 * 1000, pHnow()]); };
      function reset() { acidMol = 0; baseMol = 0; curve = []; addCurve(); shown = pHnow(); }
      const r = ui.readout();
      if (titr) {
        ui.toggle(["HCl (strong)", "Ethanoic acid (weak)"], i => { weak = i; reset(); });
        ui.button("+ 0.5 cm³ NaOH", () => { if (baseMol < 0.005) { baseMol += 0.00005; addCurve(); splash = 1; } });
        ui.button("+ 5 cm³ NaOH", () => { for (let k = 0; k < 10 && baseMol < 0.005; k++) { baseMol += 0.00005; addCurve(); } splash = 1; });
        ui.button("Run whole titration", () => { const go = () => { if (baseMol < 0.005 - 1e-9 && api.w) { baseMol += 0.00005; addCurve(); splash = 1; setTimeout(go, 40); } }; go(); });
      } else {
        ui.button(level === "explorer" ? "🍋 Add acid drop" : "+ 1 cm³ 0.1 M HCl", () => { acidMol += 0.0001; splash = 1; });
        ui.button(level === "explorer" ? "🧼 Add base drop" : "+ 1 cm³ 0.1 M NaOH", () => { baseMol += 0.0001; splash = 1; });
      }
      ui.button("Empty beaker", reset);
      reset();
      const dots = Array.from({ length: 60 }, () => [Math.random(), Math.random(), Math.random() * 6.28]);
      return (t, dt) => {
        const { w, h } = api, pH = pHnow(); shown += (pH - shown) * Math.min(1, dt * 6); splash = Math.max(0, splash - dt * 2);
        ctx.clearRect(0, 0, w, h);
        const bw = titr ? Math.min(w * 0.3, 220) : Math.min(w * 0.42, 280), bh = Math.min(h * 0.55, 300);
        const bx = titr ? 40 : w / 2 - bw / 2 - (hi ? 60 : 0), by = h * 0.2;
        // burette / dropper
        ctx.fillStyle = "rgba(243,236,224,.15)"; ctx.fillRect(bx + bw / 2 - 6, by - 60, 12, 50);
        if (splash > 0) { ctx.fillStyle = titr || baseMol ? "#9ab8ff" : "#ffd23f"; ctx.beginPath(); ctx.arc(bx + bw / 2, by - 6 + (1 - splash) * bh * 0.3, 5, 0, 7); ctx.fill(); }
        // liquid
        const fill = clamp(vol() / (titr ? 80 : 90), 0.25, 0.95), ly = by + bh * (1 - fill);
        ctx.fillStyle = uiColor(shown); ctx.globalAlpha = 0.85; ctx.fillRect(bx + 4, ly, bw - 8, by + bh - ly - 4); ctx.globalAlpha = 1;
        // ions
        const nH = Math.round(clamp((7 - shown) * 4, 0, 28)), nOH = Math.round(clamp((shown - 7) * 4, 0, 28));
        dots.forEach((d, i) => {
          const isH = i < nH, isOH = i >= 30 && i < 30 + nOH; if (!isH && !isOH) return;
          const x = bx + 14 + d[0] * (bw - 28) + Math.sin(t * 1.5 + d[2]) * 6, y = ly + 12 + d[1] * (by + bh - ly - 26) + Math.cos(t * 1.3 + d[2]) * 6;
          ctx.fillStyle = isH ? "#fff" : "#1b2a6b"; ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill();
          text(ctx, isH ? "H⁺" : "OH⁻", x, y + 3.5, { size: isH ? 9 : 7, align: "center", color: isH ? "#c4401f" : "#fff", weight: 700 });
        });
        // glass
        ctx.strokeStyle = "rgba(243,236,224,.8)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, by + bh); ctx.lineTo(bx + bw, by + bh); ctx.lineTo(bx + bw, by); ctx.stroke();
        text(ctx, `pH ${shown.toFixed(level === "explorer" ? 0 : 2)}`, bx + bw / 2, by + bh + 34, { size: 24, align: "center", weight: 700, color: C.ink });
        // pH scale bar
        const sx = titr ? bx : bx + bw + 40, sy = titr ? h - 46 : by, sw = titr ? bw : 26, sh = titr ? 16 : bh;
        for (let i = 0; i < 140; i++) { ctx.fillStyle = uiColor(i / 10); if (titr) ctx.fillRect(sx + i / 140 * sw, sy, sw / 140 + 1, sh); else ctx.fillRect(sx, sy + sh - (i + 1) / 140 * sh, sw, sh / 140 + 1); }
        if (!titr) {
          const my = sy + sh - shown / 14 * sh; ctx.fillStyle = C.ink; ctx.beginPath(); ctx.moveTo(sx - 4, my); ctx.lineTo(sx - 14, my - 7); ctx.lineTo(sx - 14, my + 7); ctx.fill();
          EVERYDAY.forEach(([p, n]) => { const y = sy + sh - p / 14 * sh; text(ctx, `${p} ${n}`, sx + sw + 8, y + 4, { size: 11, color: C.dim }); });
        } else { const mx = sx + shown / 14 * sw; ctx.fillStyle = C.ink; ctx.fillRect(mx - 1.5, sy - 5, 3, sh + 10); text(ctx, "0", sx, sy + 30, { size: 10, color: C.dim }); text(ctx, "14", sx + sw, sy + 30, { size: 10, color: C.dim, align: "right" }); }
        // titration curve
        if (titr) {
          const gx = bx + bw + 60, gy = 30, gw = w - gx - 30, gh = h - 90;
          ctx.strokeStyle = C.faint; ctx.lineWidth = 1; ctx.strokeRect(gx, gy, gw, gh);
          for (let p = 0; p <= 14; p += 2) { const y = gy + gh - p / 14 * gh; text(ctx, p, gx - 8, y + 4, { size: 10, align: "right", color: C.dim }); ctx.beginPath(); ctx.moveTo(gx, y); ctx.lineTo(gx + gw, y); ctx.stroke(); }
          for (let v = 0; v <= 50; v += 10) text(ctx, v, gx + v / 50 * gw, gy + gh + 16, { size: 10, align: "center", color: C.dim });
          text(ctx, "NaOH added (cm³)", gx + gw / 2, gy + gh + 34, { size: 11, align: "center", color: C.dim });
          text(ctx, "pH", gx - 26, gy - 10, { size: 11, color: C.dim });
          const ex = gx + 25 / 50 * gw; ctx.setLineDash([4, 4]); ctx.strokeStyle = C.gold; ctx.beginPath(); ctx.moveTo(ex, gy); ctx.lineTo(ex, gy + gh); ctx.stroke();
          if (weak) { const hx = gx + 12.5 / 50 * gw, hy = gy + gh - 4.76 / 14 * gh; ctx.strokeStyle = C.pink; ctx.beginPath(); ctx.moveTo(gx, hy); ctx.lineTo(hx, hy); ctx.lineTo(hx, gy + gh); ctx.stroke(); text(ctx, "pH = pKa 4.76", gx + 6, hy - 6, { size: 11, color: C.pink }); }
          ctx.setLineDash([]); text(ctx, "equivalence", ex + 6, gy + 14, { size: 11, color: C.gold });
          ctx.strokeStyle = C.sky; ctx.lineWidth = 2.5; ctx.beginPath(); curve.forEach(([v, p], i) => { const x = gx + v / 50 * gw, y = gy + gh - p / 14 * gh; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke();
          const last = curve[curve.length - 1]; if (last) { ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(gx + last[0] / 50 * gw, gy + gh - last[1] / 14 * gh, 4, 0, 7); ctx.fill(); }
        }
        const kind = pH < 6.5 ? "acidic" : pH > 7.5 ? "basic (alkaline)" : "neutral";
        if (level === "explorer") r.innerHTML = `The liquid is <b>${kind}</b>. ${pH < 6.5 ? "Lots of H⁺ ions are floating around." : pH > 7.5 ? "OH⁻ ions are mopping up the H⁺." : "Acid and base are balanced, nicely done!"}`;
        else if (!titr) { const H = 10 ** -pH; r.innerHTML = `[H⁺] = <b>${H.toExponential(2)}</b> mol/dm³ → pH = −log[H⁺] = <b>${pH.toFixed(2)}</b> (${kind}). Acid added: ${(acidMol * 1000).toFixed(1)} mmol, base: ${(baseMol * 1000).toFixed(1)} mmol.`; }
        else { const V = baseMol / 0.1 * 1000; r.innerHTML = `${weak ? "CH₃COOH (Ka 1.8×10⁻⁵)" : "HCl"} · NaOH added <b>${V.toFixed(1)} cm³</b> · pH <b>${pH.toFixed(2)}</b> · ${V < 24.9 ? (weak && V > 2 ? "buffer region: pH ≈ pKa + log([A⁻]/[HA])" : "acid in excess") : V < 25.1 ? "equivalence point" : "excess OH⁻"}`; }
      };
    });
  },
};
