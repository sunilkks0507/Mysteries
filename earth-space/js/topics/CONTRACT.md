# Topic module contract (Earth & Space world)

Each topic is ONE file: `earth-space/js/topics/<id>.js`, an ES module with a default export.
No build step, no external libraries except Three.js through the import map (`import * as THREE from "three"`)
and the helpers in `../kit.js` (stage2d, stage3d, C, rnd, clamp, text, arrow, fmt, reduced — read kit.js).

```js
import { stage2d, stage3d, C, rnd, clamp, text, arrow, fmt, reduced } from "../kit.js";

export default {
  id: "rocks",                       // must match the file name
  title: "Rocks & minerals",
  hook: "One sentence that makes a 10-year-old curious.",
  levels: {                          // all four keys required
    explorer: Level,                 // age 10+: everyday words, no jargon, no equations
    builder:  Level,                 // age 14+: proper terms, simple numbers and formulas
    scholar:  Level,                 // undergraduate: mechanisms, quantitative, key equations
    frontier: Level,                 // PhD: current research, open problems, named recent results (2020–2026)
  },
  sources: [["Readable title", "https://..."], ...],   // 5–8 real, authoritative URLs (NASA, NOAA, USGS, ESA, IPCC, Nature, Science, Britannica, university pages). Only URLs you are confident exist.
  model(host, level) { ... return cleanup; },          // level is 0..3 (explorer..frontier)
};

// Level = {
//   story:   ["paragraph", "paragraph", ...],   // 3–4 paragraphs, 50–110 words each
//   analogy: "One vivid comparison.",
//   facts:   ["short striking fact", ...],       // 3–4 items
//   maths:   [["formula in plain unicode, e.g. F = G·m₁·m₂ / r²", "what it means in words"], ...], // optional; use at scholar/frontier (builder may have 1 simple one); omit for explorer
//   open:    ["an open question researchers are working on", ...], // required for frontier (3–4), optional elsewhere
//   quiz:    [{ q: "question", a: ["option", "option", "option"], c: 0, why: "one-line explanation" }, ...], // exactly 3 per level, 3–4 options, vary the index of the correct answer
// }
```

## Writing rules
- Plain text only (it is HTML-escaped). Use unicode for maths (², ₂, ·, √, π, ≈, →, Δ, λ, ρ, σ). No markdown, no HTML.
- Each level must genuinely deepen the previous one, not repeat it. Explorer = what and wow; Builder = how and the numbers; Scholar = why, with physics/chemistry and equations; Frontier = what experts still argue about, with named missions, papers, results.
- Be accurate. Use widely accepted figures. If a number is uncertain, say "about". Don't invent papers; name real missions/instruments (e.g. JWST, Argo floats, InSight, Gaia, TESS, GRACE-FO, SWOT, Euclid, LIGO) only where true.
- Friendly, clear English. No em dashes. Short sentences at explorer level.

## Model rules
- `model(host, level)` builds an interactive model inside `host` using `stage2d` or `stage3d` from kit.js and returns the cleanup function they return. Both stages add a controls bar (`ui.slider`, `ui.button`, `ui.toggle`, `ui.readout`).
- It must be genuinely hands-on (sliders/drag/buttons change what happens) and visually beautiful on the dark background (`C` palette: bg #0d262e, ink, gold, coral, sky, leaf, pink, lilac).
- Use `level` to add depth: e.g. explorer shows the picture with friendly labels; builder adds numbers/units in the readout; scholar adds an extra control or a plotted quantity; frontier adds a research-grade overlay (e.g. a data curve, an uncertainty band, a model parameter). It is fine to switch between two related visualisations by level.
- Must run at 60fps on a laptop, no network requests, no textures from URLs (draw procedurally / CanvasTexture). Respect `reduced` (reduced motion) where it matters.
- Size-aware: read api.w/api.h each frame in 2D; never assume a fixed canvas size. Text drawn with `text()` from kit.js.
- Don't touch any file other than your own topic files.
