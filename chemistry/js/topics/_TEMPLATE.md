# How to write a topic module (Chemistry "Molecule Lab" world)

One file per topic: `chemistry/js/topics/<id>.js`, an ES module with a default export.
The page is static (no build). Three.js is available as `import * as THREE from "three"` via the import map,
but normally you only use the helpers in `../kit.js` (read that file first: stage2d, stage3d, ui.slider/button/toggle/readout,
text, arrow, C colours, rnd, clamp, ELEM, molecule(), label3d()).

```js
import { stage2d, stage3d, C, rnd, clamp, text, arrow, ELEM, molecule, label3d, reduced } from "../kit.js";

export default {
  id: "states-of-matter",            // must equal the file name
  num: 1,                            // topic number 1..15
  title: "States of matter",
  icon: "🧊",                        // one emoji
  hook: "One sentence that makes a 10-year-old curious.",
  analogy: "One vivid everyday picture (2–3 sentences) that works for every level.",
  levels: {
    explorer: {   // age 10+: no jargon, no equations, short sentences, wonder and everyday examples
      title: "A short level-specific headline",
      body: ["paragraph", "paragraph", "paragraph"],          // 3–4 paragraphs, ~250–350 words total
      key: [["word", "plain meaning"], ...],                   // 3–5 key ideas/terms
      try: "One sentence telling the reader what to do in the model at this level.",
      quiz: [ { q: "question", a: ["option", "option", "option"], c: 0, why: "one-line explanation" }, ... ]  // exactly 3
    },
    builder:  { ... },  // age 14+: GCSE/high-school. Proper terms, simple equations and numbers, worked mini-example.
    scholar:  { ... },  // undergraduate: real mechanisms, equations (plain-text/Unicode like ΔG = ΔH − TΔS, k = A·e^(−Ea/RT)), named laws, limitations.
    frontier: { ... },  // PhD / research: current research questions, methods, open problems, 2023–2026 developments with names. Honest about what is unknown.
  },
  sources: [["Title", "https://..."], ...],   // 4–6 reputable links (textbooks like LibreTexts/OpenStax, RSC, Nobel, Nature/Science, IUPAC, NIST, Khan Academy). Only real URLs you are confident exist.
  model(host, level) {
    // Build ONE interactive model into `host` and return the cleanup function from stage2d/stage3d.
    // `level` is "explorer" | "builder" | "scholar" | "frontier". The model is rebuilt when the level changes,
    // so adapt it: e.g. explorer shows friendly labels only; builder adds numbers; scholar/frontier add
    // equations, graphs or extra controls. Every level must have at least one slider/button/toggle to play with.
    return stage3d(host, ({ THREE, scene, camera, controls, ui }) => { ...; return (t, dt) => { ... }; }, { cam: [0, 2, 12] });
  },
};
```

Rules
- Plain, warm English. No em dashes (use commas, colons or full stops). Short paragraphs.
- Content must be scientifically correct at every level. Frontier level must name real recent work (2020–2026) and only facts you are confident of; say "researchers are still debating…" where unsure.
- Quizzes: exactly 3 per level, 3–4 options each, `c` = index of the correct option, vary the position of the correct answer.
- Models must actually be interactive and visually rich (dark background #0d262e, colours from C / ELEM). Keep them fast: no more than ~2000 instanced objects, reuse geometries, use InstancedMesh for particles.
- Use `ui.readout()` to show a live caption/number explaining what the model currently shows.
- Don't touch any file outside your own topic files. No new dependencies. No network requests.
- After writing, run `node --check chemistry/js/topics/<id>.js` and then `node chemistry/dev/check.mjs <id>` (validates the data shape) and fix any errors. Then run `node chemistry/dev/render.mjs <id>` which opens the topic in headless Chromium for every level, reports console errors, and saves screenshots to /tmp/chem-shots/<id>-<level>.png. Look at at least the explorer and scholar screenshots with the Read tool and fix anything broken or ugly.
