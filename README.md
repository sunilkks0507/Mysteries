# Edge of the Known

An interactive 3D island of knowledge. Every **lighthouse** on its shore is a science mystery that AI recently helped crack. Every **lantern in the fog** is a mystery nobody has solved yet. **Bottles in the surf** are big claims still being checked.

Tap any light to open its case file: a plain-English explanation, an everyday analogy, the honest caveats, sources, and a 2D or 3D model you can play with.

## What's inside (30 mysteries)

**Cracked with AI's help:** protein folding (AlphaFold), how superbug genes borrow phage tails (Google AI co-scientist), AI-designed antibiotics NG1 and DN1, Claude's CRISPR-like ART system, the Herculaneum scrolls, Erdős's unit distance conjecture, the Erdős problem landslide, "impossible" gluon amplitudes (GPT-5.2), unstable fluid singularities, AlphaEvolve's 48-multiplication record, Astra's sphere packing bound, non-reciprocal forces in dusty plasma, the frustrated Potts chain, GNoME's 2.2 million crystals.

**Claimed, under review:** OpenAI's October 2026 claims (local smoothing, the Exponential Time Hypothesis, rigorous QCD).

**Still unsolved:** Riemann Hypothesis, P vs NP, Navier–Stokes, Collatz, twin primes, dark matter, dark energy, the Hubble tension, missing antimatter, quantum gravity, high-temperature superconductivity, origin of life, consciousness, aging, and why we sleep.

Content researched December 2026. Where results are pre-prints or company claims, the case file says so.

## Physics World

A sister site in [`physics/`](physics/): an interactive 3D solar system that teaches 15 physics topics at four depths, from age 10 to PhD. See [physics/README.md](physics/README.md).

## Run it

It's a static site with no build step. Serve the folder with any static server:

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

Opening `index.html` straight from disk won't work, because browsers block ES modules on `file://`.

To publish on GitHub Pages: Settings → Pages → Deploy from branch → `main` / root.

## How it's built

- `js/data.js`: every mystery's text and sources. Add a mystery here and pick a `visual`.
- `js/island.js`: the Three.js island, sea, lighthouses and lanterns.
- `js/visuals-cracked.js`, `js/visuals-open.js`: one small interactive model per mystery.
- `js/kit.js`: shared helpers for the 2D canvas and 3D stages and their controls.
- `vendor/`: Three.js r160 (MIT licence), bundled so the site works without a CDN.

Deep links work: `index.html#riemann` opens that case file directly.
