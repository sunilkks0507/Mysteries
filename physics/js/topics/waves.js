// Waves & sound: ripple tank, Fourier string, KdV solitons, gravitational-wave chirp.
import { stage2d, C, clamp, text, arrow } from "../kit.js";

const V = 25;            // ripple speed, cm/s
const TANK = 60;         // tank width, cm
const MINT = [140, 245, 215], MID = [22, 50, 80], DEEP = [4, 10, 30];

// Zabusky-Kruskal style leapfrog for u_t + 6 e u u_x + u_xxx = 0 (periodic).
function makeKdV(N, dx) {
  let prev = new Float64Array(N), cur = new Float64Array(N), nxt = new Float64Array(N);
  const dt = 0.002;
  const at = (a, i) => a[(i + N) % N];
  const step = (eps, first) => {
    for (let i = 0; i < N; i++) {
      const nl = eps * (at(cur, i + 1) + cur[i] + at(cur, i - 1)) * (at(cur, i + 1) - at(cur, i - 1)) / dx;
      const d3 = (at(cur, i + 2) - 2 * at(cur, i + 1) + 2 * at(cur, i - 1) - at(cur, i - 2)) / (2 * dx ** 3);
      nxt[i] = (first ? cur[i] : prev[i]) - (first ? 1 : 2) * dt * (nl + d3) * (first ? 0.5 : 1);
    }
    [prev, cur, nxt] = [cur, nxt, prev];
  };
  return {
    N, dx, get u() { return cur; },
    reset(A) {
      for (let i = 0; i < N; i++) { const x = i * dx - 25; cur[i] = A * Math.exp(-x * x / 18); prev[i] = cur[i]; }
      this.first = true;
    },
    first: true,
    advance(eps, n) { for (let k = 0; k < n; k++) { step(eps, this.first); this.first = false; } },
  };
}

export default {
  id: "waves", n: 4, color: "#7ff0d0",
  title: "Waves & sound", short: "Waves",
  hook: "Drop a pebble in a pond and watch energy travel while the water mostly stays put.",
  edge: ["quantum-gravity"],
  levels: {
    explorer: {
      big: "A wave carries energy from place to place without carrying the stuff itself along.",
      analogy: "At a football stadium the crowd does a Mexican wave. People only stand up and sit down, but the wave runs all the way round the ground.",
      story: [
        "Throw a pebble into a pond. Rings spread out across the water. But a leaf floating on the pond does not travel with the rings. It just bobs up and down as each ring passes. The wave moves; the water does not. What travels is energy.",
        "Waves have a few simple measurements. The wavelength is the distance from one crest, or high point, to the next. The frequency is how many crests pass you every second. We count frequency in hertz, written Hz. Fast wiggles mean high frequency, and then the crests sit close together, so the wavelength is short. Slow wiggles mean low frequency and long wavelengths. Try it in the model: when you turn the frequency up, the rings squeeze together.",
        "Sound is a wave too. When a guitar string shakes, it pushes the air next to it, and that push passes along from air bit to air bit until it reaches your ear. A high note is a high frequency. A loud note is a big wave, with a large amplitude, which just means how tall the crests are.",
        "Here is the wow fact. In 2015 scientists felt waves in space itself, made when two black holes crashed together a billion years ago. By the time they reached Earth they were so tiny that they stretched a long metal tunnel by less than the width of a proton.",
      ],
      key: { label: "Speed, wavelength and frequency", formula: "faster wiggling → crests closer together", note: "If a wave travels at a steady speed, wiggling the source faster squeezes the crests closer, so the wavelength gets shorter." },
      tryIt: "Slide the frequency up and down and watch the ring spacing. The ruler shows one wavelength. Then drag the glowing dot to move the source.",
      quiz: [
        { q: "A leaf floats on a pond while ripples pass. What does the leaf do?", options: ["Rides along with the ripple", "Bobs up and down in place", "Sinks", "Spins round the source"], answer: 1, why: "The wave carries energy outward, but the water itself just moves up and down." },
        { q: "You wiggle the source faster. What happens to the wavelength?", options: ["It gets longer", "It gets shorter", "It stays the same", "The wave stops"], answer: 1, why: "The wave speed stays the same, so more crests fit into the same distance." },
        { q: "What does the amplitude of a wave tell you?", options: ["How fast it wiggles", "How far apart the crests are", "How tall the crests are", "What colour it is"], answer: 2, why: "Amplitude is the height of a crest. Bigger amplitude means more energy, like a louder sound." },
      ],
    },
    builder: {
      big: "Every wave obeys speed = frequency × wavelength, and two waves that meet simply add together, which makes interference patterns.",
      analogy: "Two kids push a swing together. If both push at the right moment, the swing goes high. If one pushes while the other pulls, they cancel and the swing barely moves.",
      story: [
        "A wave has a frequency f, the number of crests passing a point per second, measured in hertz. It has a wavelength λ, the distance between crests, in metres. And it travels at speed v. These are linked by one equation: v = f × λ. In the model the ripples always travel at 25 cm/s. At f = 5 Hz that gives λ = 25 ÷ 5 = 5 cm.",
        "Sound in air moves at about 343 m/s. A note of 440 Hz, the A that orchestras tune to, has a wavelength of 343 ÷ 440 ≈ 0.78 m. Doubling the frequency to 880 Hz is one octave higher and halves the wavelength to about 0.39 m.",
        "When two waves overlap, they add. This is the principle of superposition. Switch on the second source and you will see dark lines where crest meets trough and the water stays flat. These are nodal lines, from destructive interference. Between them, crest meets crest and the ripples double in height: constructive interference.",
        "Where do the bright lines go? In a direction where one source is a whole number of wavelengths further away than the other. For two sources a distance d apart, bright lines leave at angles with sin θ = m × λ / d, where m = 0, 1, 2 and so on. With λ = 5 cm and d = 15 cm, sin θ = 1/3, so the first bright lines sit at about 19.5 degrees either side of the middle line. Noise-cancelling headphones use the same idea, playing a copy of the noise flipped upside down.",
      ],
      key: { label: "Wave speed and two-source interference", formula: "v = f · λ     and     d · sin θ = m · λ", note: "v is speed in m/s, f is frequency in Hz, λ is wavelength in m. In the second relation, d is the gap between the sources and θ is the angle of the m-th bright line." },
      tryIt: "Set f = 5 Hz and d = 15 cm and check that the first dashed bright line is near 19 degrees. Then make d smaller and see the bright lines spread out.",
      quiz: [
        { q: "A wave has frequency 10 Hz and wavelength 3 cm. What is its speed?", options: ["0.3 cm/s", "13 cm/s", "30 cm/s", "3.3 cm/s"], answer: 2, why: "v = f × λ = 10 × 3 = 30 cm/s." },
        { q: "At a point on a nodal line the two waves arrive with a crest meeting a trough. The water there is:", options: ["Twice as high", "Almost still", "Spinning", "Hotter"], answer: 1, why: "Equal and opposite displacements add to nearly zero: destructive interference." },
        { q: "You push the two sources closer together (smaller d). The bright lines:", options: ["Spread to larger angles", "Squeeze to smaller angles", "Do not move", "Disappear and never return"], answer: 0, why: "sin θ = mλ/d, so a smaller d gives a larger sin θ and wider angles." },
        { q: "A note's frequency is doubled. Its wavelength in air:", options: ["Doubles", "Halves", "Stays the same", "Quadruples"], answer: 1, why: "Sound speed is fixed, so λ = v/f halves." },
      ],
    },
    scholar: {
      big: "Waves solve the wave equation, and any wave on a string is a sum of standing-wave modes, which is Fourier analysis.",
      analogy: "A chord on a piano is many pure notes at once. A Fourier series is the recipe that says how much of each pure note is in the sound.",
      story: [
        "The one-dimensional wave equation is ∂²y/∂t² = v² ∂²y/∂x², with v = √(T/μ) on a string of tension T and mass per length μ. Its general solution is y = f(x − vt) + g(x + vt): shapes that slide without changing. Because the equation is linear, solutions add. That is superposition, and it is why interference works.",
        "Fix the ends of a string at x = 0 and x = L. Separating variables gives standing-wave modes y_n = sin(nπx/L) cos(ω_n t), with frequencies f_n = n v / (2L). Mode 1 is the fundamental; the others are harmonics. Any shape the string can take is a series y(x) = Σ b_n sin(nπx/L), with b_n = (2/L) ∫ y(x) sin(nπx/L) dx. A square wave has odd harmonics with b_n ∝ 1/n, a triangle (a plucked string) has odd harmonics falling as 1/n². A violin and a flute sound different at the same pitch because their harmonic recipes differ. Use the Fourier tab: drag the spectrum bars to design your own timbre.",
        "In two dimensions, a point source gives circular waves whose amplitude falls as 1/√r, so intensity, which goes as amplitude squared, falls as 1/r and energy is conserved around each ring. Two coherent sources give an intensity I(θ) ∝ cos²(π d sin θ / λ).",
        "Where the simple picture breaks: real media are dispersive, meaning ω is not proportional to k, so different wavelengths travel at different speeds, and a pulse spreads. The group velocity v_g = dω/dk tells you how fast the envelope, and the energy, moves. Large amplitudes bend the linear equation too, which leads to shock waves and solitons.",
      ],
      key: { label: "Wave equation and Fourier modes", formula: "∂²y/∂t² = v² ∂²y/∂x²;  y = Σ bₙ sin(nπx/L) cos(ωₙt),  fₙ = n·v/2L", note: "v = √(T/μ). The coefficients bₙ are the amount of each harmonic. The fundamental frequency is v/2L." },
      tryIt: "In the Fourier tab pick Square, then add harmonics with the slider and watch the sum approach a square wave, with an overshoot near the jumps. Try Play tone to hear the timbre change.",
      quiz: [
        { q: "A guitar string has length 0.65 m and wave speed 260 m/s. What is its fundamental?", options: ["100 Hz", "200 Hz", "400 Hz", "169 Hz"], answer: 1, why: "f₁ = v/2L = 260/1.3 = 200 Hz." },
        { q: "Why can two waves pass through each other unchanged?", options: ["They repel", "The wave equation is linear, so solutions add", "They are not real", "They lose energy"], answer: 1, why: "In a linear equation, the sum of two solutions is a solution, so each wave carries on as if the other were absent." },
        { q: "A pulse spreads out as it travels. This suggests the medium is:", options: ["Dispersive", "Frozen", "Non-conducting", "Perfectly elastic"], answer: 0, why: "In a dispersive medium different wavelengths travel at different speeds, so a pulse made of many wavelengths spreads." },
        { q: "A point source makes ripples on a thin sheet of water. How does the amplitude depend on distance r?", options: ["∝ 1/r²", "∝ 1/r", "∝ 1/√r", "Constant"], answer: 2, why: "The ring circumference grows as r, so intensity ∝ 1/r and amplitude ∝ 1/√r." },
      ],
    },
    frontier: {
      big: "Nonlinear, dispersive and engineered media produce waves that classical pictures miss, and spacetime itself now serves as a wave medium we can listen to.",
      analogy: "A solitary wave is a surfer on a tidal bore: the steepening that wants to break the wave and the spreading that wants to flatten it balance perfectly, so it keeps its shape for miles.",
      story: [
        "When nonlinearity (wave speed depends on height) balances dispersion (speed depends on wavelength), you get a soliton. The Korteweg-de Vries equation u_t + 6uu_x + u_xxx = 0 has exact solutions u = (c/2) sech²(√c (x − ct)/2): taller means narrower and faster. Solitons pass through each other and emerge intact, a sign of complete integrability, solved by the inverse scattering transform. Try the Soliton tab: with nonlinearity off the pulse just spreads; turn it on and it sheds solitons.",
        "Gravitational waves are ripples in the metric, with strain h = ΔL/L. GW150914 (14 September 2015, LIGO) peaked near h ≈ 1e-21, and the 2017 Nobel Prize followed. The signal is a chirp whose frequency rises as the binary shrinks. In September 2025 the LIGO-Virgo-KAGRA collaboration reported GW250114, detected on 14 January 2025, the loudest event so far with signal-to-noise ratio around 80 and two black holes of about 32 solar masses each. It tested Hawking's area theorem, that total horizon area cannot shrink, and Kerr ringdown overtones (PRL, Abac et al. 2025). In June 2023, pulsar-timing arrays including NANOGrav reported evidence for a nanohertz gravitational-wave background, probably from supermassive black hole binaries, though the exact source is still debated.",
        "Engineered media bend waves in ways nature does not. Metamaterials with sub-wavelength resonators give negative effective density or modulus, enabling acoustic cloaks, perfect lenses and topological edge states where sound travels one way around a defect. Time-varying media, with properties switched faster than a wave period, create time reflection and temporal interference, now seen in electromagnetic and water-wave experiments.",
        "Analogue gravity makes sound waves see an effective black hole. In a flowing Bose-Einstein condensate, phonons cannot escape a region where the fluid moves faster than sound. Jeff Steinhauer's group at the Technion reported spontaneous Hawking radiation from such a sonic horizon (Nature Physics, 2016, with a thermal spectrum shown in 2019). Open questions: how closely do analogues test real quantum gravity, and can stimulated emission be separated from the genuine vacuum effect? These are measurements in one experiment type, so treat them as suggestive, not settled.",
      ],
      key: { label: "KdV equation and gravitational strain", formula: "uₜ + 6u·uₓ + uₓₓₓ = 0;   h = ΔL / L ~ 10⁻²¹", note: "Soliton height u_max = c/2 sets speed c. Strain h is the fractional stretch of LIGO's 4 km arms, an arm-length change of about 4×10⁻¹⁸ m." },
      tryIt: "In Soliton, set nonlinearity to 1 and pulse height 2 and watch solitons separate by height. Set nonlinearity to 0 for pure spreading. In Chirp, change the mass and see the signal's pitch and duration shift.",
      quiz: [
        { q: "What balance keeps a soliton's shape?", options: ["Friction and gravity", "Nonlinear steepening and dispersive spreading", "Reflection and absorption", "Heat and pressure"], answer: 1, why: "Steepening from height-dependent speed is cancelled by spreading from wavelength-dependent speed." },
        { q: "In KdV, how does a taller soliton move compared with a shorter one?", options: ["Slower", "Faster", "Same speed", "It cannot exist"], answer: 1, why: "Speed c = 2 u_max, so taller solitons are faster and narrower." },
        { q: "GW150914 had strain about 1e-21. Over a 4 km arm that is a length change of about:", options: ["4e-18 m", "4e-9 m", "4e-3 m", "4 m"], answer: 0, why: "ΔL = h × L = 1e-21 × 4000 m = 4e-18 m, far smaller than a proton." },
        { q: "What does an analogue black hole in a condensate test?", options: ["Real spacetime curvature directly", "Hawking-like emission from a sonic horizon", "Dark matter", "Gravitational waves"], answer: 1, why: "It shows that horizons for sound waves emit thermal-like phonons, an analogy with Hawking radiation, not a direct test of gravity." },
      ],
    },
  },
  sources: [
    ["PhET: Wave Interference (University of Colorado)", "https://phet.colorado.edu/en/simulations/wave-interference"],
    ["Feynman Lectures Vol. I, Ch. 47: Sound, the wave equation", "https://www.feynmanlectures.caltech.edu/I_47.html"],
    ["OpenStax University Physics Vol. 2, Ch. 2 introduction", "https://openstax.org/books/university-physics-volume-2/pages/2-introduction"],
    ["The Nobel Prize in Physics 2017 (gravitational waves)", "https://www.nobelprize.org/prizes/physics/2017/press-release/"],
    ["Birmingham: Hawking and Kerr theories confirmed by gravitational wave GW250114 (2025)", "https://www.birmingham.ac.uk/news/2025/hawking-and-kerr-black-hole-theories-confirmed-by-gravitational-wave"],
  ],

  model(host, level) {
    let cleanAudio = () => {};
    const stop = stage2d(host, api => {
      const { ctx, ui } = api;
      let mode = 0;
      let f = 4, amp = 1, d = 15, harm = 6, preset = 1, nl = 1, A0 = 1.5, mc = 28;
      let src = { x: 0.2, y: 0.5 };
      let dragging = false;
      const bars = new Array(12).fill(0);
      const kdv = makeKdV(400, 0.25);
      const setPreset = p => {
        preset = p; bars.fill(0);
        for (let n = 1; n <= 12; n++) {
          if (p === 0) bars[n - 1] = n === 1 ? 1 : 0;
          else if (p === 1) bars[n - 1] = n % 2 ? 1 / n : 0;
          else if (p === 2) bars[n - 1] = 1 / n;
          else if (p === 3) bars[n - 1] = n % 2 ? (((n - 1) / 2) % 2 ? -1 : 1) / (n * n) * 1.2 : 0;
        }
      };
      setPreset(1);
      kdv.reset(A0);
      let phase = 0;
      let actx = null, osc = [], gains = [], master = null;
      const stopAudio = () => { try { osc.forEach(o => o.stop()); actx?.close(); } catch (e) { /* ignore */ } osc = []; gains = []; actx = null; };
      cleanAudio = stopAudio;
      const playBtn = { el: null };

      const cvs = document.createElement("canvas");
      const cx2 = cvs.getContext("2d");
      let img = null, gx = 0, gy = 0;

      const readout = { el: null };
      const modes = level === 2 ? ["Ripple tank", "Fourier string"] : level === 3 ? ["Soliton", "Chirp", "Ripple tank"] : null;
      const tankMode = () => !modes || modes[mode] === "Ripple tank";
      const modeName = () => (modes ? modes[mode] : "Ripple tank");

      function build(m) {
        mode = m; ui.el.replaceChildren(); stopAudio();
        if (modes) ui.toggle(modes, i => { if (i !== mode) build(i); }, mode);
        const nm = modeName();
        if (nm === "Ripple tank") {
          ui.slider("Frequency", 2, 8, 0.5, f, v => { f = v; return v + " Hz"; });
          if (level === 0) ui.slider("Wave height", 0.3, 1.5, 0.1, amp, v => { amp = v; return ""; });
          else ui.slider("Source gap", 4, 30, 1, d, v => { d = v; return v + " cm"; });
        } else if (nm === "Fourier string") {
          ui.toggle(["Pure", "Square", "Saw", "Pluck"], i => { if (i !== preset || i === 1) setPreset(i); }, 1);
          ui.slider("Harmonics", 1, 12, 1, harm, v => { harm = v; return "N = " + v; });
          ui.slider("Pitch", 110, 440, 5, 220, v => { f0 = v; if (actx) retune(); return v + " Hz"; });
          playBtn.el = ui.button("Play tone", b => toggleAudio(b));
        } else if (nm === "Soliton") {
          ui.slider("Nonlinearity", 0, 1, 0.1, nl, v => { nl = v; return v.toFixed(1); });
          ui.slider("Pulse height", 0.5, 3, 0.1, A0, v => { A0 = v; kdv.reset(A0); return v.toFixed(1); });
          ui.button("Restart", () => kdv.reset(A0));
        } else if (nm === "Chirp") {
          ui.slider("Chirp mass", 10, 40, 1, mc, v => { mc = v; return v + " M☉"; });
        }
        readout.el = ui.readout();
      }
      let f0 = 220;
      function retune() { osc.forEach((o, i) => { o.frequency.value = f0 * (i + 1); }); }
      function toggleAudio(b) {
        if (actx) { stopAudio(); b.textContent = "Play tone"; return; }
        try {
          actx = new (window.AudioContext || window.webkitAudioContext)();
          master = actx.createGain(); master.gain.value = 0.12; master.connect(actx.destination);
          for (let n = 1; n <= 12; n++) {
            const o = actx.createOscillator(); o.frequency.value = f0 * n; const g = actx.createGain(); g.gain.value = 0;
            o.connect(g); g.connect(master); o.start(); osc.push(o); gains.push(g);
          }
          b.textContent = "Stop tone";
        } catch (e) { actx = null; }
      }
      build(0);

      api.onDown = m => {
        if (tankMode()) {
          const s = srcPos();
          if (Math.hypot(m.x - s.x, m.y - s.y) < 40 || level > 0) { dragging = true; moveSrc(m); }
        } else if (modeName() === "Fourier string") barEdit(m);
      };
      api.onMove = m => { if (dragging && m.down) moveSrc(m); else if (m.down && modeName() === "Fourier string") barEdit(m); };
      api.onUp = () => { dragging = false; };
      const srcPos = () => ({ x: src.x * api.w, y: src.y * api.h });
      function moveSrc(m) { src.x = clamp(m.x / api.w, 0.05, 0.6); src.y = clamp(m.y / api.h, 0.12, 0.88); }
      function barEdit(m) {
        const r = barRect(); if (m.x < r.x || m.x > r.x + r.w || m.y < r.y - 10 || m.y > r.y + r.h + 10) return;
        const n = clamp(Math.floor((m.x - r.x) / r.w * 12), 0, 11);
        bars[n] = clamp((r.y + r.h - m.y) / r.h * 1.0, 0, 1) * (bars[n] < 0 ? -1 : 1);
        preset = -1;
      }
      function barRect() { return { x: api.w * 0.58, y: api.h * 0.58 + 0, w: api.w * 0.38, h: api.h * 0.3 }; }

      function drawTank(t) {
        const w = api.w, h = api.h, ppc = w / TANK;
        const nx = 150, ny = Math.max(40, Math.round(150 * h / w));
        if (!img || gx !== nx || gy !== ny) { gx = nx; gy = ny; cvs.width = gx; cvs.height = gy; img = cx2.createImageData(gx, gy); }
        const lam = V / f;
        const s0 = srcPos(); const cxp = s0.x / ppc, cyp = s0.y / ppc;
        const sources = level === 0 ? [[cxp, cyp]] : [[cxp, cyp - d / 2], [cxp, cyp + d / 2]];
        const data = img.data; const k = 2 * Math.PI / lam, om = 2 * Math.PI * f;
        for (let j = 0; j < gy; j++) {
          const py = (j + 0.5) / gy * h / ppc;
          for (let i = 0; i < gx; i++) {
            const px = (i + 0.5) / gx * TANK; let val = 0;
            for (const s of sources) {
              const r = Math.hypot(px - s[0], py - s[1]);
              const front = r < V * t; // wave has not reached farther points yet
              if (front) val += Math.sin(k * r - om * t) / Math.sqrt(1 + r / lam * 0.9);
            }
            val *= amp * 0.9;
            const p = (j * gx + i) * 4; let rr, gg, bb;
            if (val > 0) { const a = Math.min(1, val); rr = MID[0] + (MINT[0] - MID[0]) * a; gg = MID[1] + (MINT[1] - MID[1]) * a; bb = MID[2] + (MINT[2] - MID[2]) * a; }
            else { const a = Math.min(1, -val); rr = MID[0] + (DEEP[0] - MID[0]) * a; gg = MID[1] + (DEEP[1] - MID[1]) * a; bb = MID[2] + (DEEP[2] - MID[2]) * a; }
            data[p] = rr; data[p + 1] = gg; data[p + 2] = bb; data[p + 3] = 255;
          }
        }
        cx2.putImageData(img, 0, 0);
        ctx.imageSmoothingEnabled = true; ctx.drawImage(cvs, 0, 0, w, h);
        // sources
        for (const s of sources) {
          const X = s[0] * ppc, Y = s[1] * ppc;
          ctx.fillStyle = C.gold; ctx.shadowColor = C.gold; ctx.shadowBlur = 14; ctx.beginPath(); ctx.arc(X, Y, 6, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
        }
        if (level === 0) {
          // wavelength ruler along +x
          const lp = lam * ppc, X0 = s0.x + 28, Y0 = s0.y + 34;
          ctx.strokeStyle = C.gold; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X0, Y0); ctx.lineTo(X0 + lp, Y0); ctx.moveTo(X0, Y0 - 6); ctx.lineTo(X0, Y0 + 6); ctx.moveTo(X0 + lp, Y0 - 6); ctx.lineTo(X0 + lp, Y0 + 6); ctx.stroke();
          text(ctx, "one wavelength", X0 + lp / 2, Y0 + 20, { align: "center", size: 12, color: C.gold });
          text(ctx, "drag the glowing dot", s0.x, s0.y - 16, { align: "center", size: 12, color: C.dim });
        } else {
          // bright (m) and dark (m+1/2) directions
          ctx.setLineDash([6, 6]); ctx.lineWidth = 1.5;
          for (let m = -4; m <= 4; m++) {
            const sn = m * lam / d; if (Math.abs(sn) >= 1) continue;
            const th = Math.asin(sn); const L = w * 0.9;
            ctx.strokeStyle = m === 0 ? "rgba(255,207,90,.9)" : "rgba(255,207,90,.5)";
            ctx.beginPath(); ctx.moveTo(s0.x, s0.y); ctx.lineTo(s0.x + L * Math.cos(th), s0.y + L * Math.sin(th)); ctx.stroke();
          }
          ctx.setLineDash([]);
          // path-difference annotation
          text(ctx, "dashed = bright lines (sin θ = mλ/d)", 12, h - 12, { size: 12, color: C.gold });
        }
      }

      function drawString(t) {
        const w = api.w, h = api.h;
        const L0 = w * 0.06, L1 = w * 0.52, mid = h * 0.3, S = h * 0.19;
        text(ctx, "String (fixed ends): sum of modes", L0, 22, { size: 13, color: C.dim });
        const nn = Math.round(harm);
        const norm = Math.max(0.0001, bars.slice(0, nn).reduce((s, b) => s + Math.abs(b), 0) * 0.65, Math.abs(bars[0]));
        const shape = (x, tt, upTo) => { let s = 0; for (let n = 1; n <= upTo; n++) s += bars[n - 1] * Math.sin(n * Math.PI * x) * Math.cos(n * tt * 3); return s; };
        // component modes
        for (let n = 1; n <= Math.min(nn, 4); n++) {
          ctx.strokeStyle = "rgba(111,211,255," + (0.25) + ")"; ctx.lineWidth = 1; ctx.beginPath();
          for (let i = 0; i <= 80; i++) { const x = i / 80; const y = mid + 1.55 * h * 0.0 - (bars[n - 1] * Math.sin(n * Math.PI * x) * Math.cos(n * t * 3) / norm) * S * 0.5 + h * 0.2; i ? ctx.lineTo(L0 + x * (L1 - L0), y) : ctx.moveTo(L0 + x * (L1 - L0), y); }
          ctx.stroke();
        }
        ctx.strokeStyle = C.mint; ctx.lineWidth = 3; ctx.shadowColor = C.mint; ctx.shadowBlur = 10; ctx.beginPath();
        for (let i = 0; i <= 200; i++) { const x = i / 200; const y = mid - (shape(x, t, nn) / norm) * S; i ? ctx.lineTo(L0 + x * (L1 - L0), y) : ctx.moveTo(L0 + x * (L1 - L0), y); }
        ctx.stroke(); ctx.shadowBlur = 0;
        ctx.fillStyle = C.gold; for (const x of [L0, L1]) { ctx.beginPath(); ctx.arc(x, mid, 5, 0, 7); ctx.fill(); }
        text(ctx, "faint lines: first four modes", L0, h * 0.7, { size: 12, color: C.dim });
        // spectrum
        const r = barRect();
        text(ctx, "Harmonic recipe (drag bars)", r.x, r.y - 14, { size: 13, color: C.dim });
        const bw = r.w / 12;
        for (let n = 0; n < 12; n++) {
          const a = Math.abs(bars[n]); const on = n < nn; ctx.fillStyle = on ? C.mint : "rgba(127,240,208,.2)";
          ctx.fillRect(r.x + n * bw + 2, r.y + r.h - a * r.h, bw - 4, a * r.h + 1);
          text(ctx, String(n + 1), r.x + n * bw + bw / 2, r.y + r.h + 16, { size: 11, align: "center", color: C.dim });
          if (actx && gains[n]) gains[n].gain.value = on ? bars[n] * 0.9 : 0;
        }
        // reconstruction error line
        text(ctx, "Pitch " + f0 + " Hz, harmonics at " + [1, 2, 3].map(n => n * f0).join(", ") + "...", L0, h - 14, { size: 12, color: C.gold });
        readout.el.textContent = "f₁ = v / 2L = " + f0 + " Hz · harmonic n sounds at n × " + f0 + " Hz · " + nn + " modes in the sum";
      }

      function drawSoliton() {
        const w = api.w, h = api.h; const u = kdv.u;
        kdv.advance(nl, reduceSteps());
        const x0 = 20, x1 = w - 20, base = h * 0.82, S = (h * 0.6) / 3.2;
        ctx.strokeStyle = C.faint; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0, base); ctx.lineTo(x1, base); ctx.stroke();
        let mx = 0; ctx.beginPath(); ctx.moveTo(x0, base);
        for (let i = 0; i < kdv.N; i++) { mx = Math.max(mx, u[i]); ctx.lineTo(x0 + (i / (kdv.N - 1)) * (x1 - x0), base - clamp(u[i], -1.2, 3.6) * S); }
        ctx.lineTo(x1, base); ctx.closePath(); ctx.fillStyle = "rgba(127,240,208,.18)"; ctx.fill();
        ctx.strokeStyle = C.mint; ctx.lineWidth = 2.5; ctx.shadowColor = C.mint; ctx.shadowBlur = 10; ctx.stroke(); ctx.shadowBlur = 0;
        text(ctx, "KdV: u = water height. Each bump is a soliton if nonlinearity is on.", 14, 24, { size: 13, color: C.dim });
        if (isFinite(mx)) readout.el.textContent = "tallest bump u = " + mx.toFixed(2) + " → speed c = 2u = " + (2 * mx).toFixed(2) + " · nonlinearity " + nl.toFixed(1);
        if (!isFinite(mx) || mx > 20) kdv.reset(A0);
      }
      const reduceSteps = () => 25;

      function drawChirp(t) {
        const w = api.w, h = api.h; const G = 4.925e-6; const Mc = mc * G;
        const Mt = mc * Math.pow(4, 0.6), fIsco = 4397 / Mt;
        const x0 = 24, x1 = w - 24, mid = h * 0.5, S = h * 0.3;
        const T = 0.5;
        ctx.strokeStyle = C.faint; ctx.beginPath(); ctx.moveTo(x0, mid); ctx.lineTo(x1, mid); ctx.stroke();
        // find time of merger tm from f=fIsco
        const tau = f => 5 / 256 * Math.pow(Mc, -5 / 3) * Math.pow(Math.PI * f, -8 / 3);
        const tEnd = tau(fIsco);
        const pts = 700; let ph = 0, prevT = null; ctx.strokeStyle = C.mint; ctx.lineWidth = 2; ctx.shadowColor = C.mint; ctx.shadowBlur = 8; ctx.beginPath();
        let fshow = 0;
        for (let i = 0; i < pts; i++) {
          const tm = -T + (i / (pts - 1)) * (T + 0.05); // time relative to coalescence
          const ttm = -tm; let fr, a;
          if (ttm > tEnd) { fr = Math.pow(5 / (256 * ttm), 3 / 8) * Math.pow(Mc, -5 / 8) / Math.PI; a = Math.pow(fr / fIsco, 2 / 3); }
          else { fr = fIsco; a = Math.exp(-(tEnd - ttm) * 0 - (tEnd - ttm) * 120) * 1; if (ttm < 0) a = 0; }
          if (prevT !== null) ph += 2 * Math.PI * fr * (tm - prevT);
          prevT = tm; fshow = fr;
          const y = mid - Math.sin(ph) * a * S * 0.95 * (fr > 0 ? 1 : 0);
          i ? ctx.lineTo(x0 + (i / (pts - 1)) * (x1 - x0), y) : ctx.moveTo(x0, y);
        }
        ctx.stroke(); ctx.shadowBlur = 0;
        text(ctx, "time → merger", x1, mid + S + 28, { align: "right", size: 12, color: C.dim });
        text(ctx, "strain h (peak ~1e-21 at Earth)", 14, 24, { size: 13, color: C.dim });
        // arm picture
        const pulse = 0.5 + 0.5 * Math.sin(t * 6);
        text(ctx, "LIGO arm 4 km → stretch ~4e-18 m (about 1/250 of a proton)", 14, h - 14, { size: 12, color: C.gold });
        void pulse; void fshow;
        readout.el.textContent = "chirp mass " + mc + " M☉ · ends near " + fIsco.toFixed(0) + " Hz · last 0.5 s before merger";
      }

      return (t, dt) => {
        ctx.fillStyle = C.bg; ctx.fillRect(0, 0, api.w, api.h);
        phase += dt;
        const nm = modeName();
        if (nm === "Ripple tank") {
          drawTank(t);
          const lam = V / f;
          if (level === 0) readout.el.textContent = "Frequency " + f + " Hz → wavelength about " + lam.toFixed(1) + " cm. Faster wiggle, shorter wavelength.";
          else if (level === 1) {
            const s1 = Math.asin(Math.min(1, lam / d)); const ok = lam / d < 1;
            readout.el.textContent = "v = f·λ = " + f + " × " + lam.toFixed(1) + " = " + V + " cm/s · d = " + d + " cm · first bright line at " + (ok ? (s1 * 180 / Math.PI).toFixed(1) + "°" : "none (λ > d)");
          } else {
            const k = 2 * Math.PI / lam; const nb = Math.floor(2 * d / lam) + 1;
            readout.el.textContent = "λ = " + lam.toFixed(1) + " cm, k = " + k.toFixed(2) + " rad/cm · I(θ) ∝ cos²(π d sinθ/λ) · " + nb + " bright lines · amplitude ∝ 1/√r";
          }
        } else if (nm === "Fourier string") drawString(t);
        else if (nm === "Soliton") drawSoliton();
        else drawChirp(t);
      };
    });
    return () => { cleanAudio(); stop(); };
  },
};
