# Topic module contract (Circuit City: Computer Science & AI world)

Each topic is ONE file: `cs-ai/js/topics/<id>.js`, an ES module with a default export.
Static site, no build, no npm deps. Three.js is available via the import map as `"three"`
(r160, vendored at /vendor). Import helpers from `"../kit.js"`.

```js
import { stage2d, stage3d, C, text, arrow, rnd, clamp, fmt, reduced } from "../kit.js";

export default {
  id: "binary-logic",            // must match filename
  title: "Binary & logic gates",  // shown on the chip
  icon: "01",                     // 1–3 chars printed on the chip
  color: "#3ddc84",               // accent
  hook: "One sentence that makes a 10-year-old curious.",
  levels: {
    explorer: Level,  // age 10+: no jargon, stories, everyday analogies, wonder
    builder:  Level,  // age 14+: real terms, simple numbers/maths, how it actually works
    scholar:  Level,  // undergrad: formal definitions, complexity, proofs sketches, equations
    frontier: Level,  // PhD: open problems, recent results (2023–2026), research directions
  },
  sources: [ ["Readable title", "https://...", "explorer|builder|scholar|frontier|all"] ],  // 5–10, real, stable URLs only
  model(host, level) { /* build an interactive model inside host (a flex column div); return cleanup fn */ },
};
```

`Level` =
```js
{
  headline: "Short title for this level",
  story: ["para", "para", "para"],       // 3–5 paragraphs, plain English for that age
  analogy: "One vivid everyday comparison.",
  ideas: ["Key idea 1", "Key idea 2", "Key idea 3"],   // 3–5 bullet takeaways
  tryIt: "What to do in the model at this level (1–2 sentences).",
  quiz: [ { q: "Question?", options: ["a","b","c","d"], answer: 1, why: "Short explanation." } ],  // exactly 3 per level
}
```

Text rules: plain strings only (no HTML; the app escapes it). Simple, warm, accurate English.
No em dashes. Frontier must be honest about what is unknown and cite recent real work
(only things you are confident are real; say "as of 2025/2026" where relevant).
Use `$...$`-free text; write maths inline in Unicode (e.g. O(n log n), 2ⁿ, √n, ≤).

## The model

- `model(host, level)` is called each time the topic opens or the level changes (cleanup is called first).
- Use `stage2d(host, api => frame)` or `stage3d(host, api => frame, { cam:[x,y,z] })` from kit.js;
  each returns a cleanup function, return it (or wrap it).
- The model should ADAPT to the level: Explorer = playful and simple; Builder = shows real values;
  Scholar = shows the formal machinery (counts, complexity, truth tables, matrices...);
  Frontier = a harder mode or an open-problem view. One model with level-dependent modes is fine.
- Controls: `api.ui.slider(label,min,max,step,val,fn)`, `api.ui.button(label,fn)`,
  `api.ui.toggle([labels], fn, start)`, `api.ui.readout()` (a div; set its textContent/innerHTML).
- 2D: `api.ctx`, `api.w`, `api.h` (CSS px), `api.mouse {x,y,down}`, hooks `api.onDown/onMove/onUp(mouse)`.
  Draw every frame in the returned `frame(t, dt)`. Use `text(ctx, s, x, y, {size,color,align,weight,base})`.
- Must be interactive (click/drag/sliders), look good on a dark background (#06140f), work at 360px wide
  and on touch, and never throw. Keep each file under ~45 KB.
- Palette in `C`: pcb, copper, green, amber, red, ink, dim, faint, gold, coral, sky, leaf, pink, lilac.

## Checking your work

`node --check cs-ai/js/topics/<id>.js` for syntax. Then
`node cs-ai/tools/check-topic.mjs <id>` validates structure (levels, 3 quiz Qs each, answers in range, sources).
A browser smoke test: `node cs-ai/tools/smoke.mjs <id>` (headless Chromium via Playwright) opens the topic
at all 4 levels and reports console errors and a screenshot path in /tmp.
