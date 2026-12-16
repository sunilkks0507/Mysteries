// Light & optics: prism, refraction bench, thin lens, double slit, single photons, squeezed light.
import { stage2d, C, clamp, text, arrow } from "../kit.js";

// visible wavelength (nm) to rgb string
function wl2rgb(w, a = 1) {
  let r = 0, g = 0, b = 0;
  if (w < 440) { r = -(w - 440) / 60; b = 1; } else if (w < 490) { g = (w - 440) / 50; b = 1; } else if (w < 510) { g = 1; b = -(w - 510) / 20; }
  else if (w < 580) { r = (w - 510) / 70; g = 1; } else if (w < 645) { r = 1; g = -(w - 645) / 65; } else { r = 1; }
  const f = w < 420 ? 0.3 + 0.7 * (w - 380) / 40 : w > 700 ? 0.3 + 0.7 * (780 - w) / 80 : 1;
  return `rgba(${Math.round(255 * r * f)},${Math.round(255 * g * f)},${Math.round(255 * b * f)},${a})`;
}
const nGlass = w => 1.58 + 0.015 / ((w / 1000) ** 2);   // dense flint-like glass
const norm = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
function refractV(d, N, n1, n2) {            // N points against d
  const eta = n1 / n2, ci = -dot(N, d), k = 1 - eta * eta * (1 - ci * ci);
  if (k < 0) return null;
  const s = eta * ci - Math.sqrt(k); return [eta * d[0] + s * N[0], eta * d[1] + s * N[1]];
}
const sinc2 = x => (Math.abs(x) < 1e-6 ? 1 : (Math.sin(x) / x) ** 2);

export default {
  id: "light", n: 5, color: "#fff08a",
  title: "Light & optics", short: "Light",
  hook: "Light bends, splits into rainbows and sometimes acts like a wave and a particle at once.",
  edge: ["quantum-gravity"],
  levels: {
    explorer: {
      big: "Light travels in straight lines, but it bends when it passes into glass or water, and that bending makes rainbows and lets lenses focus.",
      analogy: "Imagine pushing a shopping trolley from the pavement onto thick grass at an angle. The wheel that hits the grass first slows down, so the whole trolley swings round. Light swings round the same way when it slows down in glass.",
      story: [
        "Light is the fastest thing there is. It travels about 300,000 kilometres every second, fast enough to go seven times round the Earth in one blink. Sunlight takes about eight minutes to reach us, so you always see the Sun as it was eight minutes ago.",
        "In empty space and in air, light goes in straight lines. But when it enters glass or water it slows down, and if it comes in at an angle it bends. This bending is called refraction. A glass prism, a triangle of glass, shows it best. White light is really a mix of all the colours. Each colour slows down by a slightly different amount, so each colour bends by a slightly different amount. Red bends least and violet bends most, and the white beam spreads into a rainbow. A real rainbow is the same trick done by millions of raindrops.",
        "A lens is a curved piece of glass that bends light on purpose. A magnifying glass gathers light and brings it together at one point, called the focus. A camera, a pair of spectacles and your own eye all use lenses to make a sharp picture. Your eye's picture lands upside down on the back of your eye, and your brain simply flips it.",
        "Here is a wow fact. Every colour you can see is only a thin slice of the light that exists. Radio waves, microwaves, X-rays and the light from a TV remote are all the same kind of wave, just with different wiggle lengths.",
      ],
      key: { label: "Bending light", formula: "slower in glass → light bends toward the inside", note: "The more a material slows light down, the more it bends the light. Different colours are slowed by slightly different amounts, so they split apart." },
      tryIt: "In the prism, tilt the beam and watch the rainbow fan out. Then switch to the lens, drag the arrow nearer and farther, and watch the picture flip upside down and change size.",
      quiz: [
        { q: "Why does a prism split white light into colours?", options: ["It paints the light", "Each colour bends by a different amount", "It adds colour from the glass", "It makes light slower for everyone equally"], answer: 1, why: "White light is a mixture. Glass slows each colour by a slightly different amount, so each bends differently." },
        { q: "Which colour bends the most in a prism?", options: ["Red", "Green", "Violet", "They all bend the same"], answer: 2, why: "Violet light is slowed the most in glass, so it bends the most. Red bends the least." },
        { q: "What does a magnifying glass do with sunlight?", options: ["Makes it colder", "Brings it together at a focus", "Turns it into sound", "Stops it"], answer: 1, why: "A convex lens bends light rays toward one point, which is why it can start a very small fire." },
      ],
    },
    builder: {
      big: "When light crosses between materials its direction changes by a rule you can calculate: Snell's law, n₁ sin θ₁ = n₂ sin θ₂.",
      analogy: "A lifeguard sees a swimmer in trouble. Running along the sand is quick, swimming is slow. The fastest route is not a straight line but a bend at the water's edge. Light picks the fastest route too.",
      story: [
        "The refractive index n of a material tells you how much it slows light: n = c / v, where c = 3.0 × 10⁸ m/s is the speed of light in vacuum and v is the speed in the material. Air is about 1.00, water 1.33, glass about 1.5 and diamond 2.42. So light in glass travels at about 3.0 × 10⁸ ÷ 1.5 = 2.0 × 10⁸ m/s.",
        "Snell's law links the angles, measured from the normal, an imaginary line at right angles to the surface: n₁ sin θ₁ = n₂ sin θ₂. Take light from air (n = 1.00) hitting glass (n = 1.5) at 30 degrees. Then sin θ₂ = sin 30° ÷ 1.5 = 0.5 ÷ 1.5 = 0.333, so θ₂ = 19.5 degrees. Entering a denser material bends light toward the normal. Going the other way, from glass to air, the ray bends away from the normal, and past the critical angle it cannot get out at all. sin θc = 1 ÷ 1.5 gives θc = 41.8 degrees. Beyond that the light bounces back inside: total internal reflection. Optical fibres and diamond sparkle both rely on this.",
        "Since n depends slightly on colour, a prism spreads white light. In the model's glass, violet has n ≈ 1.67 and red n ≈ 1.61, so violet turns through a larger angle.",
        "Lenses follow the thin lens equation 1/f = 1/dₒ + 1/dᵢ, where f is the focal length, dₒ the object distance and dᵢ the image distance. With f = 10 cm and an object at 30 cm, 1/dᵢ = 1/10 − 1/30 = 2/30, so dᵢ = 15 cm. The magnification m = −dᵢ/dₒ = −0.5: the image is half size and upside down (the minus sign). Put the object inside the focal length and dᵢ becomes negative: a bigger, upright virtual image, which is what a magnifying glass shows.",
      ],
      key: { label: "Snell's law and the lens equation", formula: "n₁ sin θ₁ = n₂ sin θ₂        1/f = 1/dₒ + 1/dᵢ", note: "Angles are measured from the normal. n is the refractive index. f is the focal length, dₒ the object distance, dᵢ the image distance. Magnification m = −dᵢ / dₒ." },
      tryIt: "In Refraction, set the angle to 30° and n = 1.5 and check the readout gives 19.5°. Flip to Glass → air and raise the angle past 42° to see total internal reflection. In Lens, test 1/f = 1/dₒ + 1/dᵢ on the readout.",
      quiz: [
        { q: "Light goes from air into water (n = 1.33) at 40°. Which is true?", options: ["It bends away from the normal", "It bends toward the normal", "It does not bend", "It speeds up"], answer: 1, why: "Entering a higher n slows light, so the ray bends toward the normal. Here θ₂ ≈ 28.9°." },
        { q: "Speed of light in diamond (n = 2.42)?", options: ["1.24 × 10⁸ m/s", "3.0 × 10⁸ m/s", "7.3 × 10⁸ m/s", "2.0 × 10⁸ m/s"], answer: 0, why: "v = c/n = 3.0 × 10⁸ / 2.42 ≈ 1.24 × 10⁸ m/s." },
        { q: "A lens has f = 20 cm and the object is 40 cm away. Where is the image?", options: ["20 cm", "40 cm", "13 cm", "60 cm"], answer: 1, why: "1/dᵢ = 1/20 − 1/40 = 1/40, so dᵢ = 40 cm, with m = −1." },
        { q: "Why does total internal reflection need light to go from glass to air, not air to glass?", options: ["Glass is colder", "Only when going into a lower n can sin θ₂ exceed 1", "Air is thicker", "It does not matter"], answer: 1, why: "n₁ sin θ₁ / n₂ can only exceed 1 when n₁ > n₂." },
      ],
    },
    scholar: {
      big: "Light is an electromagnetic wave obeying Maxwell's equations; ray optics is its short-wavelength limit and diffraction and interference are what it leaves out.",
      analogy: "Ray optics treats light like marbles rolling in straight lines. Wave optics treats it like water ripples. Marbles work until the gaps they pass through are about the size of a ripple.",
      story: [
        "In vacuum Maxwell's equations give the wave equation ∇²E = (1/c²) ∂²E/∂t², with c = 1/√(μ₀ε₀). In a medium, v = c/n with n = √(εᵣμᵣ). Fermat's principle says light follows a path of stationary optical path length ∫ n ds. Applied to a flat interface it gives Snell's law, and applied to a lens it gives the thin-lens equation. At an interface, matching the tangential fields gives the Fresnel equations. For unpolarised light the reflectance at normal incidence is R = ((n₁ − n₂)/(n₁ + n₂))², about 4% for air-glass, and it rises sharply near grazing incidence.",
        "Two narrow slits a distance d apart, each of width a, illuminated by a plane wave of wavelength λ, give on a distant screen the Fraunhofer intensity I(θ) = I₀ cos²(πd sinθ/λ) · sinc²(πa sinθ/λ). The cos² term is the two-slit interference fringes, spacing Δy = λL/d on a screen at distance L. The sinc² envelope is single-slit diffraction. Narrowing a widens the envelope. Try it in the Double slit tab: for 550 nm, d = 50 μm, L = 1 m, Δy = 11 mm.",
        "Diffraction sets a limit on any imaging system. A circular aperture of diameter D cannot resolve angles smaller than about θ ≈ 1.22 λ/D (the Rayleigh criterion). That is why bigger telescopes see finer detail, and why a visible-light microscope cannot see much below about 200 nm.",
        "Where the simple picture breaks: ray optics fails when features approach the wavelength; scalar waves ignore polarisation, which matters at interfaces; and the wave picture cannot explain why dim light on a detector arrives in clicks. Each photon lands at one place, and the wave only gives the probability. That is the entrance to quantum optics, the next level.",
      ],
      key: { label: "Double-slit with diffraction envelope", formula: "I(θ) = I₀ · cos²(π d sinθ / λ) · sinc²(π a sinθ / λ)", note: "d is the slit spacing, a the slit width, λ the wavelength, and sinc(x) = sin x / x. Fringes are spaced Δy = λL/d on a screen a distance L away." },
      tryIt: "In Double slit, widen the slit separation and see the fringes pack closer. Shrink the slit width and see the envelope widen. Change λ from red to violet and watch the spacing shrink.",
      quiz: [
        { q: "In a double slit, you double the slit spacing d. The fringe spacing:", options: ["Doubles", "Halves", "Stays the same", "Quadruples"], answer: 1, why: "Δy = λL/d, so doubling d halves the spacing." },
        { q: "What does the sinc² envelope come from?", options: ["Interference between the slits", "Diffraction by each slit's finite width", "Absorption in the screen", "Polarisation"], answer: 1, why: "Each slit has width a, and the single-slit diffraction pattern multiplies the two-slit fringes." },
        { q: "What does Fermat's principle say?", options: ["Light takes the shortest distance always", "Light follows a path of stationary optical path length", "Light travels at speed c in all media", "Light always reflects"], answer: 1, why: "Light takes the path where the optical path length ∫ n ds is stationary, usually the quickest, which yields Snell's law." },
        { q: "Why can't an optical microscope resolve 20 nm details?", options: ["The lenses are poor", "The diffraction limit is about λ/2", "Light has no energy", "Samples are too hot"], answer: 1, why: "Diffraction blurs features smaller than about half the wavelength, near 200 nm for visible light." },
      ],
    },
    frontier: {
      big: "Light is quantum: single photons build interference one click at a time, squeezed light beats the vacuum's noise, and attosecond pulses film electrons.",
      analogy: "Think of rain on a tin roof. Each drop is a single sharp tap, yet over minutes the taps outline the pattern of the wind. Single photons do the same: each is a dot, the pile of dots is the wave.",
      story: [
        "Single-photon interference was first seen in 1909 by G. I. Taylor with very dim light, and is routine today with single-photon detectors. Each photon makes one click at a place that is random, but the histogram after thousands of clicks follows I(y) of the wave theory. Learning which slit the photon took destroys the fringes, because the which-path record makes the two routes distinguishable, so there is nothing to interfere. Use the Single photons tab and toggle which-path. Grangier, Roger and Aspect showed in 1986 that a single photon cannot be split between two detectors, and the 2022 Nobel Prize in Physics (Aspect, Clauser, Zeilinger) honoured experiments showing quantum correlations that no local classical theory can mimic.",
        "A vacuum is not empty of noise. Each quadrature of the light field has variance 1/4 (in units with ħ = 1), set by the uncertainty principle. A squeezed state trades noise between quadratures: Var(X₁) = e^(−2r)/4 and Var(X₂) = e^(2r)/4. LIGO measures a tiny phase shift limited at high frequencies by shot noise, so it injects squeezed vacuum. In its fourth observing run the detectors reported broadband quantum noise reduction of up to 5.2 dB at Hanford and 6.1 dB at Livingston, using frequency-dependent squeezing from a filter cavity (Capote et al., arXiv 2411.14607, 2024). The limits now are optical loss and phase jitter: at best a few percent lost kills the squeezing, which is why the Squeezed light tab shows the ellipse shrink as you add loss in your imagination.",
        "Light can also be made extremely short. High-harmonic generation fires an intense infrared laser into a gas. Electrons are pulled out and driven back, emitting odd harmonics that combine into trains of pulses lasting attoseconds (10⁻¹⁸ s). Agostini, Krausz and L'Huillier shared the 2023 Nobel Prize in Physics for this, and it now lets researchers watch electrons move inside atoms and molecules. In November 2025 a group at ICFO (Biegert) reported a soft X-ray pulse of 19.2 attoseconds in Ultrafast Science, a new shortest-pulse record, which is a single-group report that others have yet to repeat.",
        "Open problems include scaling squeezing against loss for next-generation detectors (Einstein Telescope, Cosmic Explorer), photon-number-resolving detectors for photonic quantum computers, and flat metasurface optics that replace lenses with nano-structures. Frontier results here are mostly set by engineering limits, not by new laws.",
      ],
      key: { label: "Squeezed quadrature noise", formula: "Var(X_φ) = ¼ [ e^(−2r) cos²φ + e^(2r) sin²φ ]", note: "r is the squeezing parameter, φ is the angle of the measured quadrature. The reduction in dB is 10 log₁₀(e^(−2r)) ≈ −8.69 r. Vacuum is r = 0." },
      tryIt: "In Squeezed light, raise the squeezing and rotate the angle. The noise readout is lowest when the thin axis lines up with the measured quadrature. In Single photons, let a few hundred dots build up, then turn on which-path and watch the fringes vanish.",
      quiz: [
        { q: "What happens to double-slit fringes if you record which slit each photon took?", options: ["They get brighter", "They vanish", "They shift sideways", "They get narrower"], answer: 1, why: "A which-path record makes the two routes distinguishable, so there is no interference." },
        { q: "What does squeezing reduce, and what does it increase?", options: ["Noise in one quadrature, at the cost of the other", "Total energy to zero", "Photon speed", "The wavelength"], answer: 0, why: "The uncertainty principle forces a trade: less noise in one quadrature means more in the conjugate one." },
        { q: "The 2023 Nobel Prize in Physics honoured:", options: ["Gravitational waves", "Attosecond light pulses", "Bell tests", "The Higgs boson"], answer: 1, why: "Agostini, Krausz and L'Huillier were honoured for generating attosecond pulses to study electron motion." },
        { q: "An attosecond is:", options: ["10⁻⁹ s", "10⁻¹² s", "10⁻¹⁵ s", "10⁻¹⁸ s"], answer: 3, why: "Atto means 10⁻¹⁸. Light travels only about 0.3 nm in one attosecond." },
      ],
    },
  },
  sources: [
    ["PhET: Bending Light (University of Colorado)", "https://phet.colorado.edu/en/simulations/bending-light"],
    ["Feynman Lectures Vol. I, Ch. 26: Optics, the principle of least time", "https://www.feynmanlectures.caltech.edu/I_26.html"],
    ["OpenStax University Physics Vol. 3, Ch. 1 introduction (Optics)", "https://openstax.org/books/university-physics-volume-3/pages/1-introduction"],
    ["The Nobel Prize in Physics 2023: popular information (attosecond pulses)", "https://www.nobelprize.org/prizes/physics/2023/popular-information/"],
    ["The Nobel Prize in Physics 2022 press release (entangled photons)", "https://www.nobelprize.org/prizes/physics/2022/press-release/"],
    ["Capote et al.: Advanced LIGO detector performance in the fourth observing run (arXiv, 2024)", "https://arxiv.org/abs/2411.14607"],
    ["ICFO: Shortest pulse of soft X-ray light, 19.2 attoseconds (EurekAlert, 2025)", "https://www.eurekalert.org/news-releases/1107380"],
  ],

  model(host, level) {
    return stage2d(host, api => {
      const { ctx, ui } = api;
      const modes = level === 0 ? ["Rainbow prism", "Lens"] : level === 1 ? ["Refraction", "Prism", "Lens"] : level === 2 ? ["Double slit", "Refraction", "Lens"] : ["Single photons", "Squeezed light"];
      let mode = 0, readout;
      const S = { tilt: 8, th1: 30, n2: 1.5, dir: 0, f: 12, dobj: 24, hobj: 5, lam: 550, d: 50, a: 10, rate: 20, path: 0, sq: 6, ang: 0, boost: 1 };
      let photons = [], hist = new Array(80).fill(0), npho = 0, acc = 0;
      const unit = Array.from({ length: 500 }, () => { const u = Math.random() || 1e-9, v = Math.random(); const r = Math.sqrt(-2 * Math.log(u)); return [r * Math.cos(2 * Math.PI * v), r * Math.sin(2 * Math.PI * v)]; });
      let dragObj = false;

      function build(m) {
        mode = m; ui.el.replaceChildren();
        ui.toggle(modes, i => { if (i !== mode) build(i); }, mode);
        const nm = modes[mode];
        if (nm === "Rainbow prism" || nm === "Prism") ui.slider("Beam angle", -15, 35, 1, S.tilt, v => { S.tilt = v; return v + "°"; });
        else if (nm === "Refraction") {
          ui.slider("Angle θ₁", 0, 89, 1, S.th1, v => { S.th1 = v; return v + "°"; });
          ui.slider("Glass n", 1.0, 2.5, 0.05, S.n2, v => { S.n2 = v; return "n = " + v.toFixed(2); });
          ui.toggle(["Air → glass", "Glass → air"], i => { S.dir = i; }, S.dir);
        } else if (nm === "Lens") ui.slider("Focal length", 8, 30, 1, S.f, v => { S.f = v; return v + " cm"; });
        else if (nm === "Double slit") {
          ui.slider("Wavelength", 400, 700, 10, S.lam, v => { S.lam = v; return v + " nm"; });
          ui.slider("Slit gap d", 20, 150, 5, S.d, v => { S.d = v; return v + " µm"; });
          ui.slider("Slit width a", 4, 40, 2, S.a, v => { S.a = v; return v + " µm"; });
        } else if (nm === "Single photons") {
          hist.fill(0); npho = 0; photons = [];
          ui.slider("Photons/s", 5, 300, 5, S.rate, v => { S.rate = v; return v + "/s"; });
          ui.toggle(["Both slits, unknown path", "Which-path known"], i => { S.path = i; hist.fill(0); npho = 0; photons = []; }, S.path);
          ui.button("Clear", () => { hist.fill(0); npho = 0; photons = []; });
        } else if (nm === "Squeezed light") {
          ui.slider("Squeezing", 0, 15, 0.5, S.sq, v => { S.sq = v; return v + " dB"; });
          ui.slider("Angle φ", 0, 90, 1, S.ang, v => { S.ang = v; return v + "°"; });
        }
        readout = ui.readout();
      }
      build(0);

      const lensGeom = () => { const s = api.w / 100; return { s, lx: api.w * 0.4, ay: api.h / 2 }; };
      api.onDown = m => {
        if (modes[mode] !== "Lens") return;
        const g = lensGeom(); const ox = g.lx - S.dobj * g.s, oy = g.ay - S.hobj * g.s;
        if (Math.hypot(m.x - ox, m.y - oy) < 36) dragObj = true;
      };
      api.onMove = m => {
        if (!dragObj || !m.down) return; const g = lensGeom();
        S.dobj = clamp((g.lx - m.x) / g.s, 4, 38); S.hobj = clamp((g.ay - m.y) / g.s, 2, 8);
      };
      api.onUp = () => { dragObj = false; };

      // ---------- prism ----------
      function prism() {
        const w = api.w, h = api.h; const cx = w * 0.45, cy = h * 0.5, sd = Math.min(w * 0.3, h * 0.62), H = sd * Math.sqrt(3) / 2;
        const A = [cx, cy - H * 2 / 3], B = [cx - sd / 2, cy + H / 3], Cc = [cx + sd / 2, cy + H / 3];
        const poly = [A, B, Cc]; const cen = [cx, cy];
        const edges = [[A, B], [B, Cc], [Cc, A]].map(([p, q]) => {
          const e = norm([q[0] - p[0], q[1] - p[1]]); let nr = [e[1], -e[0]]; const mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
          if (dot(nr, [mid[0] - cen[0], mid[1] - cen[1]]) < 0) nr = [-nr[0], -nr[1]]; return { p, q, nr };
        });
        ctx.beginPath(); ctx.moveTo(...A); ctx.lineTo(...B); ctx.lineTo(...Cc); ctx.closePath();
        ctx.fillStyle = "rgba(111,211,255,.10)"; ctx.fill(); ctx.strokeStyle = "rgba(220,240,255,.7)"; ctx.lineWidth = 2; ctx.stroke();
        const a = S.tilt * Math.PI / 180; const d0 = [Math.cos(a), Math.sin(a)];
        const P1 = [(A[0] + B[0]) / 2 + 0, (A[1] + B[1]) / 2 + 0];
        const st = [P1[0] - d0[0] * w * 0.5, P1[1] - d0[1] * w * 0.5];
        ctx.lineWidth = 4; ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.shadowColor = "#fff"; ctx.shadowBlur = 10; ctx.beginPath(); ctx.moveTo(...st); ctx.lineTo(...P1); ctx.stroke(); ctx.shadowBlur = 0;
        ctx.globalCompositeOperation = "lighter"; const out = {};
        for (let wl = 400; wl <= 700; wl += 12.5) {
          const n = nGlass(wl); let pos = P1, dir = refractV(d0, edges[0].nr.map(v => -v), 1, n); if (!dir) continue;
          const path = [pos]; let ok = true;
          for (let k = 0; k < 4 && ok; k++) {
            let best = null;
            for (let ei = 1; ei < 3; ei++) {
              const e = edges[ei]; const ex = e.q[0] - e.p[0], ey = e.q[1] - e.p[1]; const den = dir[0] * ey - dir[1] * ex; if (Math.abs(den) < 1e-9) continue;
              const t = ((e.p[0] - pos[0]) * ey - (e.p[1] - pos[1]) * ex) / den; const u = ((e.p[0] - pos[0]) * dir[1] - (e.p[1] - pos[1]) * dir[0]) / den;
              if (t > 1e-3 && u >= 0 && u <= 1 && (!best || t < best.t)) best = { t, e };
            }
            if (!best) { ok = false; break; }
            pos = [pos[0] + dir[0] * best.t, pos[1] + dir[1] * best.t]; path.push(pos);
            const nin = best.e.nr.map(v => -v); const rr = refractV(dir, nin, n, 1);
            if (rr) { dir = rr; path.push([pos[0] + dir[0] * w * 1.2, pos[1] + dir[1] * w * 1.2]); out[wl] = Math.atan2(dir[1], dir[0]); break; }
            const dn = dot(dir, best.e.nr); dir = [dir[0] - 2 * dn * best.e.nr[0], dir[1] - 2 * dn * best.e.nr[1]];
          }
          ctx.strokeStyle = wl2rgb(wl, 0.55); ctx.lineWidth = 3.5; ctx.beginPath(); path.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.stroke();
        }
        ctx.globalCompositeOperation = "source-over";
        text(ctx, "white light in", st[0] + 8, st[1] - 12, { size: 12, color: C.dim });
        const r = out[700], v = out[400];
        if (r !== undefined && v !== undefined) {
          text(ctx, "red", w - 18, h - 14, { align: "right", size: 12, color: "#ff8a7a" });
          const dr = Math.abs(r - a) * 180 / Math.PI, dv = Math.abs(v - a) * 180 / Math.PI;
          readout.textContent = level === 0 ? "Violet bends the most, red the least. The white beam spreads into a rainbow." : "n(red 700 nm) = " + nGlass(700).toFixed(3) + ", n(violet 400 nm) = " + nGlass(400).toFixed(3) + " · red turned " + dr.toFixed(1) + "°, violet " + dv.toFixed(1) + "° · glass is dense flint";
        } else readout.textContent = "Some colours are trapped inside by total internal reflection. Change the beam angle.";
      }

      // ---------- refraction ----------
      function refraction() {
        const w = api.w, h = api.h, cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.4;
        ctx.fillStyle = "rgba(111,211,255,.13)"; ctx.fillRect(0, cy, w, h - cy);
        ctx.strokeStyle = "rgba(220,240,255,.6)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(w, cy); ctx.stroke();
        ctx.setLineDash([5, 6]); ctx.strokeStyle = C.dim; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx, cy - R * 1.1); ctx.lineTo(cx, cy + R * 1.1); ctx.stroke(); ctx.setLineDash([]);
        text(ctx, "air  n = 1.00", 12, cy - 10, { size: 12, color: C.dim }); text(ctx, "glass  n = " + S.n2.toFixed(2), 12, cy + 20, { size: 12, color: C.dim });
        const n1 = S.dir ? S.n2 : 1, n2 = S.dir ? 1 : S.n2; const t1 = S.th1 * Math.PI / 180;
        const s2 = n1 * Math.sin(t1) / n2; const sgn = S.dir ? 1 : -1; // incoming from top (air) or bottom (glass)
        const t2 = s2 <= 1 ? Math.asin(s2) : null;
        // Fresnel
        let Rf = 1; if (t2 !== null) { const c1 = Math.cos(t1), c2 = Math.cos(t2); const rs = ((n1 * c1 - n2 * c2) / (n1 * c1 + n2 * c2)) ** 2, rp = ((n1 * c2 - n2 * c1) / (n1 * c2 + n2 * c1)) ** 2; Rf = (rs + rp) / 2; }
        const inX = cx - R * Math.sin(t1), inY = cy + sgn * R * Math.cos(t1);
        ctx.lineCap = "round"; ctx.shadowColor = C.gold; ctx.shadowBlur = 10; ctx.strokeStyle = C.gold; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(inX, inY); ctx.lineTo(cx, cy); ctx.stroke();
        if (t2 !== null) { ctx.strokeStyle = C.mint; ctx.shadowColor = C.mint; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + R * Math.sin(t2), cy - sgn * R * Math.cos(t2)); ctx.stroke(); }
        ctx.shadowBlur = 0; ctx.strokeStyle = "rgba(255,207,90," + clamp(0.2 + Rf * 2, 0.25, 1) + ")"; ctx.lineWidth = t2 === null ? 4 : 2;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + R * Math.sin(t1), cy + sgn * R * Math.cos(t1)); ctx.stroke(); ctx.lineCap = "butt";
        // arcs
        ctx.lineWidth = 1.5; ctx.strokeStyle = C.gold; ctx.beginPath(); const base1 = sgn < 0 ? -Math.PI / 2 : Math.PI / 2; ctx.arc(cx, cy, 44, sgn < 0 ? -Math.PI / 2 - t1 : Math.PI / 2, sgn < 0 ? -Math.PI / 2 : Math.PI / 2 + t1); ctx.stroke(); void base1;
        text(ctx, "θ₁", cx - 62 * Math.sin(t1 / 2 + 0.05), cy + sgn * 62 * Math.cos(t1 / 2), { size: 13, color: C.gold, align: "center" });
        if (t2 !== null) { ctx.strokeStyle = C.mint; ctx.beginPath(); ctx.arc(cx, cy, 36, sgn < 0 ? Math.PI / 2 - t2 : -Math.PI / 2, sgn < 0 ? Math.PI / 2 : -Math.PI / 2 + t2); ctx.stroke(); text(ctx, "θ₂", cx + 54 * Math.sin(t2 / 2 + 0.1), cy - sgn * 54 * Math.cos(t2 / 2), { size: 13, color: C.mint, align: "center" }); }
        const crit = (S.dir && S.n2 > 1) ? Math.asin(1 / S.n2) * 180 / Math.PI : null;
        let s = "";
        if (t2 === null) s = "n₁ sin θ₁ = " + (n1 * Math.sin(t1)).toFixed(2) + " > n₂ = " + n2.toFixed(2) + " → no refracted ray: total internal reflection";
        else s = n1.toFixed(2) + " × sin " + S.th1 + "° = " + n2.toFixed(2) + " × sin θ₂ → θ₂ = " + (t2 * 180 / Math.PI).toFixed(1) + "°";
        if (level === 1 && crit) s += " · critical angle " + crit.toFixed(1) + "°";
        if (level === 2) s += " · reflected " + (Rf * 100).toFixed(1) + "%" + (crit ? " · θc = " + crit.toFixed(1) + "°" : "") + " · v = c/n = " + (3 / S.n2).toFixed(2) + "×10⁸ m/s";
        readout.textContent = s;
      }

      // ---------- lens ----------
      function lens() {
        const g = lensGeom(), { s, lx, ay } = g, w = api.w, h = api.h; const f = S.f, d = S.dobj, ho = S.hobj;
        ctx.strokeStyle = C.faint; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, ay); ctx.lineTo(w, ay); ctx.stroke();
        // lens shape
        ctx.fillStyle = "rgba(111,211,255,.22)"; ctx.strokeStyle = "rgba(190,230,255,.9)"; ctx.lineWidth = 2; ctx.beginPath(); const LH = h * 0.42;
        ctx.moveTo(lx, ay - LH); ctx.quadraticCurveTo(lx + 22, ay, lx, ay + LH); ctx.quadraticCurveTo(lx - 22, ay, lx, ay - LH); ctx.fill(); ctx.stroke();
        for (const sx of [-1, 1]) { ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(lx + sx * f * s, ay, 4, 0, 7); ctx.fill(); text(ctx, "F", lx + sx * f * s, ay + 18, { size: 12, align: "center", color: C.gold }); }
        const di = Math.abs(1 / f - 1 / d) < 1e-3 ? 1e4 : 1 / (1 / f - 1 / d); const m = -di / d;
        const ox = lx - d * s, oy = ay - ho * s; const xi = lx + clamp(di, -400, 400) * s, yi = ay - m * ho * s;
        const rays = [[ox, oy, lx, oy], [ox, oy, lx, ay], null];
        // ray C through near focus
        const fx = lx - f * s; const slope = (ay - oy) / (fx - ox); const yC = oy + slope * (lx - ox); rays[2] = [ox, oy, lx, yC];
        const cols = ["#ff7a57", "#ffcf5a", "#8be08b"];
        const dirs = [[xi - lx, yi - oy], [lx - ox, ay - oy], [1, 0]];
        const hit = [[lx, oy], [lx, ay], [lx, yC]];
        ctx.lineWidth = 2;
        rays.forEach((r, i) => {
          ctx.strokeStyle = cols[i]; ctx.beginPath(); ctx.moveTo(r[0], r[1]); ctx.lineTo(r[2], r[3]); ctx.stroke();
          let dv;
          if (i === 2) dv = [1, 0]; else if (i === 1) dv = norm(dirs[1]); else { dv = di > 0 ? norm([xi - lx, yi - oy]) : norm([lx - xi, oy - yi]); if (Math.abs(di) >= 1e4) dv = norm([f * s, -(oy - ay)]); }
          if (i === 0 && Math.abs(di) < 1e4) dv = di > 0 ? norm([xi - lx, yi - oy]) : norm([lx - xi, oy - yi]);
          ctx.beginPath(); ctx.moveTo(...hit[i]); ctx.lineTo(hit[i][0] + dv[0] * w * 2, hit[i][1] + dv[1] * w * 2); ctx.stroke();
          if (di < 0) { ctx.setLineDash([4, 5]); ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.moveTo(...hit[i]); ctx.lineTo(hit[i][0] - dv[0] * w * 2, hit[i][1] - dv[1] * w * 2); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; }
        });
        // object and image
        arrow(ctx, ox, ay, ox, oy, C.gold, 4); text(ctx, level === 0 ? "drag me" : "object", ox, ay + 18, { size: 12, align: "center", color: C.gold });
        if (Math.abs(di) < 1e4) {
          ctx.globalAlpha = di > 0 ? 1 : 0.55; if (di < 0) ctx.setLineDash([5, 4]);
          arrow(ctx, xi, ay, xi, yi, C.mint, 4); ctx.setLineDash([]); ctx.globalAlpha = 1;
          if (xi > 8 && xi < w - 8) text(ctx, di > 0 ? "real image" : "virtual image", xi, ay + (yi < ay ? 18 : -10) + (yi < ay ? 0 : -4), { size: 12, align: "center", color: C.mint });
        }
        const kind = di > 0 ? "real, " : "virtual, "; const size = Math.abs(m) > 1.05 ? "bigger" : Math.abs(m) < 0.95 ? "smaller" : "same size";
        if (level === 0) readout.textContent = di > 0 ? "The image is upside down and " + size + ". Move the arrow closer than the F dot and it flips upright." : "Inside the focus you see a bigger, upright image: a magnifying glass!";
        else readout.textContent = "1/f = 1/dₒ + 1/dᵢ → 1/" + f + " = 1/" + d.toFixed(0) + " + 1/dᵢ → dᵢ = " + (Math.abs(di) > 1e3 ? "∞" : di.toFixed(1)) + " cm · m = " + (Math.abs(di) > 1e3 ? "∞" : m.toFixed(2)) + " (" + kind + (m < 0 ? "inverted, " : "upright, ") + size + ")";
        // power for scholar
      }

      // ---------- double slit ----------
      const L = 1.0; // m
      const YM = 30; // mm shown
      const Iy = (ymm, lam, d, a) => { const th = ymm * 1e-3 / L; const x = Math.PI * d * 1e-6 * th / (lam * 1e-9), y = Math.PI * a * 1e-6 * th / (lam * 1e-9); return Math.cos(x) ** 2 * sinc2(y); };
      function slits() {
        const w = api.w, h = api.h; const sx = w * 0.1, scx = w * 0.82, top = 24, bot = h - 24, ppm = (bot - top) / (2 * YM);
        const yc = (top + bot) / 2; const col = wl2rgb(S.lam);
        // barrier
        ctx.fillStyle = "rgba(243,236,224,.55)"; const gap = 18;
        ctx.fillRect(sx - 3, 0, 6, yc - gap - 5); ctx.fillRect(sx - 3, yc - gap + 5, 6, gap * 2 - 10); ctx.fillRect(sx - 3, yc + gap + 5, 6, h - yc - gap - 5);
        for (let i = 0; i < 6; i++) { ctx.strokeStyle = wl2rgb(S.lam, 0.5); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx - 24 - i * 20, yc - 70); ctx.lineTo(sx - 24 - i * 20, yc + 70); ctx.stroke(); }
        // rays to maxima
        const dy = S.lam * 1e-9 * L / (S.d * 1e-6) * 1e3;
        ctx.strokeStyle = wl2rgb(S.lam, 0.25); ctx.lineWidth = 1;
        for (let m = -5; m <= 5; m++) { const y = yc - m * dy * ppm; if (y < top || y > bot) continue; for (const s0 of [-gap, gap]) { ctx.beginPath(); ctx.moveTo(sx, yc + s0); ctx.lineTo(scx, y); ctx.stroke(); } }
        // screen & curve
        ctx.fillStyle = "rgba(243,236,224,.25)"; ctx.fillRect(scx, top, 8, bot - top);
        const cw = w * 0.2; ctx.beginPath(); ctx.moveTo(scx, bot);
        for (let y = bot; y >= top; y -= 1.5) { const I = Iy((yc - y) / ppm, S.lam, S.d, S.a); ctx.lineTo(scx - I * cw, y); } ctx.lineTo(scx, top);
        ctx.fillStyle = wl2rgb(S.lam, 0.22); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
        for (let y = top; y < bot; y += 2) { const I = Iy((yc - y) / ppm, S.lam, S.d, S.a); ctx.fillStyle = wl2rgb(S.lam, I); ctx.fillRect(scx + 8, y, 22, 2); }
        text(ctx, "screen, 1 m away", scx + 4, top - 6, { size: 12, color: C.dim, align: "center" });
        // scale
        text(ctx, "fringe spacing Δy = " + dy.toFixed(1) + " mm", w * 0.4, h - 10, { size: 12, color: C.gold });
        const thEnv = S.lam * 1e-9 / (S.a * 1e-6) * L * 1e3;
        readout.textContent = "Δy = λL/d = " + S.lam + " nm × 1 m / " + S.d + " µm = " + dy.toFixed(1) + " mm · envelope first zero at ±" + thEnv.toFixed(0) + " mm · about " + Math.max(1, Math.floor(2 * thEnv / dy)) + " bright fringes inside";
      }

      // ---------- single photons ----------
      function photonsMode(dt) {
        const w = api.w, h = api.h; const sx = w * 0.1, scx = w * 0.8, top = 24, bot = h - 24, ppm = (bot - top) / (2 * YM), yc = (top + bot) / 2;
        const lam = 633, d = 60, a = 14; const gap = 18;
        ctx.fillStyle = "rgba(243,236,224,.55)"; ctx.fillRect(sx - 3, 0, 6, yc - gap - 5); ctx.fillRect(sx - 3, yc - gap + 5, 6, gap * 2 - 10); ctx.fillRect(sx - 3, yc + gap + 5, 6, h - yc - gap - 5);
        ctx.fillStyle = "rgba(243,236,224,.25)"; ctx.fillRect(scx, top, 6, bot - top);
        acc += dt * S.rate;
        while (acc >= 1) {
          acc -= 1; let y, ok = false, tries = 0;
          while (!ok && tries++ < 200) {
            y = (Math.random() * 2 - 1) * YM; const I = S.path ? sinc2(Math.PI * a * 1e-6 * (y * 1e-3 / L) / (lam * 1e-9)) : Iy(y, lam, d, a);
            ok = Math.random() < I;
          }
          if (ok) { photons.push({ y: yc - y * ppm, t: 0, ym: y }); hist[clamp(Math.floor((y + YM) / (2 * YM) * hist.length), 0, hist.length - 1)]++; npho++; }
        }
        if (photons.length > 6000) photons.splice(0, photons.length - 6000);
        for (const p of photons) { p.t += dt; }
        ctx.fillStyle = "rgba(255,120,100,.9)";
        for (const p of photons) { const age = clamp(1 - p.t / 0.5, 0, 1); if (age > 0) { ctx.beginPath(); ctx.arc(scx - 10, p.y, 2 + 5 * age, 0, 7); ctx.fillStyle = "rgba(255,230,160," + age * 0.6 + ")"; ctx.fill(); } }
        // detector strip: dots persist
        ctx.fillStyle = "rgba(255,170,130,.75)";
        for (const p of photons) ctx.fillRect(scx + 8 + ((p.y * 7.31) % 24 + 24) % 24, p.y - 1, 2.2, 2.2);
        // histogram
        const mx = Math.max(4, ...hist); const bh = (bot - top) / hist.length;
        ctx.fillStyle = "rgba(127,240,208,.45)";
        for (let i = 0; i < hist.length; i++) { const wbar = hist[i] / mx * w * 0.22; ctx.fillRect(scx - wbar, bot - (i + 1) * bh, wbar, bh - 0.5); }
        text(ctx, "counts", scx - 6, top - 6, { size: 12, color: C.dim, align: "right" }); text(ctx, "detector", scx + 20, top - 6, { size: 12, color: C.dim, align: "center" });
        // visibility estimate near center
        text(ctx, S.path ? "which-path known: no fringes, just two blurred spots" : "path unknown: fringes build up photon by photon", w * 0.12, h - 10, { size: 12, color: C.gold });
        readout.textContent = npho + " photons detected, each one a single click · " + (S.path ? "the record of which slit kills interference" : "the pile of dots follows cos²(πd sinθ/λ)");
      }

      // ---------- squeezed ----------
      function squeezed() {
        const w = api.w, h = api.h; const cx = w * 0.3, cy = h * 0.5, sc = Math.min(w * 0.22, h * 0.34);
        const r = S.sq / 8.686; const phi = S.ang * Math.PI / 180;
        ctx.strokeStyle = C.faint; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx - sc * 1.6, cy); ctx.lineTo(cx + sc * 1.6, cy); ctx.moveTo(cx, cy - sc * 1.6); ctx.lineTo(cx, cy + sc * 1.6); ctx.stroke();
        text(ctx, "X₁ (amplitude)", cx + sc * 1.6, cy + 16, { size: 12, align: "right", color: C.dim }); text(ctx, "X₂ (phase)", cx + 6, cy - sc * 1.6 + 6, { size: 12, color: C.dim });
        // vacuum circle
        ctx.setLineDash([4, 4]); ctx.strokeStyle = C.dim; ctx.beginPath(); ctx.arc(cx, cy, sc * 0.5 * 1.6 / 1.6, 0, 7); ctx.stroke(); ctx.setLineDash([]);
        text(ctx, "ordinary vacuum", cx, cy + sc * 0.5 + 18, { size: 12, align: "center", color: C.dim });
        // squeezed ellipse: thin axis along X2 (phase) rotated by squeeze angle
        // axes: thin direction at angle (90° - phi)... measured quadrature at angle 90° (phase); squeeze axis rotated by phi
        const thin = Math.exp(-r), fat = Math.exp(r);
        // random cloud
        for (let k = 0; k < 12; k++) unit[(Math.random() * unit.length) | 0] = [(Math.random() + Math.random() + Math.random() - 1.5) * 1.6, (Math.random() + Math.random() + Math.random() - 1.5) * 1.6];
        ctx.fillStyle = "rgba(255,240,138,.55)";
        for (const u of unit) {
          const a = u[0] * fat * 0.5, b = u[1] * thin * 0.5; // sigma 0.5 unit
          // squeeze axis (b) along direction at angle (pi/2 - phi) from X1 -> rotate frame by -phi
          const ca = Math.cos(phi), sa = Math.sin(phi); const X = a * ca - b * (-sa) * -1, Y = a * (-sa) + b * ca;
          void X; void Y;
          const px = a * ca + b * sa, py = -a * sa + b * ca;
          ctx.fillRect(cx + px * sc, cy - py * sc - 0, 2.2, 2.2);
        }
        // measured quadrature line
        ctx.strokeStyle = C.mint; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, cy - sc * 1.5); ctx.lineTo(cx, cy + sc * 1.5); ctx.stroke();
        // bar graph of noise
        const varM = Math.exp(-2 * r) * Math.cos(phi) ** 2 + Math.exp(2 * r) * Math.sin(phi) ** 2;
        const dB = 10 * Math.log10(varM); const bx = w * 0.62, bw = w * 0.1, base = h * 0.78, sH = h * 0.14;
        text(ctx, "Noise in the measured quadrature", bx + bw * 0.75, h * 0.2, { size: 13, align: "center", color: C.dim });
        ctx.fillStyle = "rgba(243,236,224,.35)"; ctx.fillRect(bx, base - sH, bw, sH); text(ctx, "vacuum", bx + bw / 2, base + 16, { size: 12, align: "center", color: C.dim });
        const bh = clamp(varM * sH, 2, h * 0.5); ctx.fillStyle = dB <= 0 ? C.mint : C.coral; ctx.fillRect(bx + bw * 1.5, base - bh, bw, bh); text(ctx, "squeezed", bx + bw * 2, base + 16, { size: 12, align: "center", color: C.dim });
        text(ctx, (dB <= 0 ? "" : "+") + dB.toFixed(1) + " dB", bx + bw * 2, base - bh - 8, { size: 14, align: "center", color: dB <= 0 ? C.mint : C.coral, weight: 700 });
        readout.textContent = "r = " + r.toFixed(2) + " · Var(X_φ) = ¼[e^(−2r)cos²φ + e^(2r)sin²φ] → " + dB.toFixed(1) + " dB vs vacuum" + (level === 3 ? " · LIGO O4 reported up to 5.2 dB (Hanford), 6.1 dB (Livingston)" : "");
        void arrow;
      }

      return (t, dt) => {
        ctx.fillStyle = C.bg; ctx.fillRect(0, 0, api.w, api.h);
        const nm = modes[mode];
        if (nm === "Rainbow prism" || nm === "Prism") prism();
        else if (nm === "Refraction") refraction();
        else if (nm === "Lens") lens();
        else if (nm === "Double slit") slits();
        else if (nm === "Single photons") photonsMode(dt);
        else squeezed();
      };
    });
  },
};
