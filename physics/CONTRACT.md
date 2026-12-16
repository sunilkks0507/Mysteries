# Physics World: topic file contract

Physics World is a static Three.js "solar system" (no build step) living in `/physics/`.
The Sun is Physics; each of the 15 topics is a planet. Tapping a planet opens the
topic page: text on the right, an interactive model on the left, and a level switch
with four depths:

| level index | key        | reader                         |
|-------------|------------|--------------------------------|
| 0           | `explorer` | curious kids, age 10+          |
| 1           | `builder`  | teens, age 14+ (school algebra) |
| 2           | `scholar`  | undergraduates (calculus, vectors) |
| 3           | `frontier` | PhD students / researchers      |

Each topic is ONE self-contained ES module: `physics/js/topics/<id>.js`.
Only write your own topic files. Do not edit `kit.js`, the shell, or other topics.

## Topic ids (fixed; use exactly these)

| n  | id            | title                                   | color     |
|----|---------------|-----------------------------------------|-----------|
| 1  | `motion`      | Motion & Newton's laws                  | `#8fd3ff` |
| 2  | `energy`      | Energy & work                           | `#ffcf5a` |
| 3  | `gravity`     | Gravity & orbits                        | `#c9a7ff` |
| 4  | `waves`       | Waves & sound                           | `#7ff0d0` |
| 5  | `light`       | Light & optics                          | `#fff08a` |
| 6  | `heat`        | Heat & thermodynamics                   | `#ff8a5c` |
| 7  | `electricity` | Electricity & circuits                  | `#ffd84d` |
| 8  | `magnetism`   | Magnetism & electromagnetism            | `#ff6f91` |
| 9  | `fluids`      | Fluids & pressure                       | `#5cc8ff` |
| 10 | `relativity`  | Special & general relativity            | `#b48cff` |
| 11 | `quantum`     | Quantum mechanics                       | `#9b8cff` |
| 12 | `nuclear`     | Atoms & nuclear physics                 | `#8be08b` |
| 13 | `particles`   | Particle physics & the Standard Model   | `#ff9ec7` |
| 14 | `condensed`   | Condensed matter & superconductors      | `#6fe0c0` |
| 15 | `cosmology`   | Cosmology & black holes                 | `#e7b3ff` |

## Shape of the default export

```js
import { stage2d, stage3d, C, rnd, clamp, text, arrow, fmt, reduced } from "../kit.js";

export default {
  id: "motion", n: 1, color: "#8fd3ff",
  title: "Motion & Newton's laws",
  short: "Motion",                 // 1-2 words, used as the planet label
  hook: "One sentence that makes a 10-year-old want to click.",
  edge: ["dark-matter"],           // OPTIONAL: ids of unsolved mysteries on the sister
                                   // "Edge of the Known" site (../index.html#<id>). Allowed ids:
                                   // dark-matter, dark-energy, hubble-tension, antimatter,
                                   // quantum-gravity, superconductors, navier-stokes, gluon,
                                   // dusty-plasma, potts, gnome, fluid-blowups
  levels: {
    explorer: LEVEL, builder: LEVEL, scholar: LEVEL, frontier: LEVEL,
  },
  sources: [["Readable title (publisher, year)", "https://..."], ...],   // 4-8, https only
  model(host, level) { return stage2d(host, api => { ... }); },          // see below
};

// LEVEL =
{
  big: "The one big idea at this depth, one or two sentences.",
  analogy: "An everyday picture that makes the idea click (kids: very concrete).",
  story: ["paragraph", "paragraph", "paragraph", ...],   // 3-5 paragraphs, see word targets
  key: {
    label: "Newton's second law",   // name of the key relation
    formula: "F = m · a",           // plain text + Unicode (·, ², ₀, ∇, ∂, ħ, ψ, →, ≈). NO LaTeX.
                                    // explorer: a word-equation, e.g. "bigger push → faster speed-up"
    note: "What each symbol means / how to read it, in one or two sentences.",
  },
  tryIt: "What to do in the model at THIS level and what to notice (1-3 sentences).",
  quiz: [ { q: "Question?", options: ["A", "B", "C", "D"], answer: 1, why: "Short explanation." }, ... ], // 3-4
}
```

## Writing rules

- Plain, warm English. Short sentences. Explain every new word the first time it appears.
  Avoid em dashes; use commas, colons or full stops. No markdown inside strings (plain text only).
- Each level must stand on its own (a reader may jump straight to Frontier), but should
  go clearly deeper than the level before it, not just repeat it with harder words.
- Word targets for `story` (total): explorer 150-250, builder 200-320, scholar 250-380, frontier 280-420.
- explorer (10+): no algebra; everyday examples (bikes, footballs, rainbows, fridges);
  one "wow" fact. Quiz checks understanding, not memorised numbers.
- builder (14+): school algebra, units, one worked number example in the story
  (e.g. "a 1,000 kg car accelerating at 3 m/s² needs 3,000 N").
- scholar (undergrad): calculus, vectors, the real laws (Lagrangians, Maxwell's equations,
  Schrödinger equation, partition functions...), what an undergrad course would derive, and
  where the simple picture breaks.
- frontier (PhD): where research is now. Name open problems, current methods, and real
  recent results (2023-2026) with dates and who did them. Be honest about what is
  established vs. preliminary (pre-print, single experiment, tension at N sigma).
  Today is 16 December 2026; use WebSearch to check the latest state (your training data
  may be stale) and cite what you use in `sources`.
- Facts must be correct. Prefer standard textbook values. Never invent a paper, quote or URL.

## Sources

4-8 per topic, real and reachable (check each URL with WebFetch). Mix: one kid-friendly
page (NASA Space Place, PhET simulation, BBC Bitesize, Khan Academy), a textbook
(OpenStax University Physics, Feynman Lectures on Physics online), and for frontier the
actual papers / press releases (arXiv, journal DOI, CERN, NASA, nobelprize.org...).

## The model

`model(host, level)` builds one interactive toy inside `host` and MUST return the cleanup
function that `stage2d`/`stage3d` return. It is rebuilt whenever the reader switches level,
so use `level` (0-3) to change what it shows. Same toy, deeper layers, for example:
- 0 explorer: playful, big visuals, 1-2 controls, friendly readout sentence.
- 1 builder: add numbers with units, vectors/arrows, a second control.
- 2 scholar: add graphs (x-t, energy vs time, spectra...), equation overlays, more parameters.
- 3 frontier: add the research twist (e.g. relativistic correction, quantum regime,
  numerical method, real data values, a parameter that breaks the classical picture).

Kit API (read `physics/js/kit.js`, it is short):
- `stage2d(host, api => frame)`: canvas. `api.ctx`, `api.w`, `api.h` (CSS px, change on resize;
  layout relative to them; canvas may be 320x300 on phones up to 1100x800),
  `api.mouse {x,y,down}`, `api.onDown/onMove/onUp`, `api.onResize`. Return `frame(t, dt)`;
  paint the background yourself every frame with `C.bg`.
- `stage3d(host, api => frame, { cam: [x,y,z] })`: Three.js scene with orbit controls
  (auto-rotates; set `api.controls.autoRotate = false` if rotation confuses the toy).
  `api.THREE`, `api.scene`, `api.camera`, `api.controls`, `api.renderer`.
- `api.ui.slider(label, min, max, step, value, onChange)` (onChange returns text shown next
  to it), `api.ui.button(label, onClick)`, `api.ui.toggle([labels], onChange, start)`,
  `api.ui.readout()` (returns a div; set `.textContent` or `.innerHTML` each frame/change).
- helpers: `C` palette (bg, ink, dim, faint, gold, coral, sky, leaf, pink, lilac, violet, mint, red),
  `text(ctx, s, x, y, {size, color, align, weight, base})`, `arrow(ctx, x1,y1,x2,y2,color,w)`,
  `rnd`, `clamp`, `fmt`, `reduced` (prefers-reduced-motion).
- No network, no extra libraries, no DOM outside `host`. Keep each frame cheap.
  Clamp `dt`-driven physics so it never explodes. Text on canvas >= 11px.
- Make it genuinely interactive (drag, sliders, buttons), physically correct, and good-looking:
  dark space background, glowing accent colours, clear labels.

## Testing (required before you finish)

From the repo root:

```sh
node physics/tools/check.mjs <id> [<id> ...] --shots
```

It validates the data shape, mounts the model at all four levels in headless Chromium
(WebGL works) and saves screenshots to `/tmp/physics-shots/<id>-L<level>.png`.
Fix every FAIL, then look at the four screenshots with the Read tool and fix anything ugly,
clipped, overlapping or blank.
