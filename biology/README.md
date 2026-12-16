# The Living Scale

An interactive biology site: one full-screen 3D world that zooms from a living planet down to a single atom,
through five scale stations (planet 10⁷ m, organism 1 m, cell 10 µm, molecule 10 nm, atom 0.1 nm). Each station's
topics orbit it as glowing orbs. Opening one shows a playable model beside a reading column written at four levels:
Explorer (10+), Builder (14+), Scholar (undergraduate) and Frontier (PhD), each with a big idea, key words, a two
question quiz and sources. It is the sister site of "Edge of the Known" (the repo root) and shares its approach:
static files, ES modules, Three.js from `/vendor`, no build step.

## Run it locally

Serve the repository root with any static server (ES modules need http, not `file://`), then open `/biology/`:

```sh
cd mysteries
python3 -m http.server 8000
# open http://localhost:8000/biology/
```

Deep links: `/biology/#cells` opens a topic, `/biology/#cells/frontier` opens it at a given level.
Keys: PageDown / `]` zoom in a station, PageUp / `[` zoom out, ← → switch topics in a panel, Esc closes.

## Files

```
biology/
  index.html            page shell, import map for three (../vendor), dialogs
  css/style.css         all styles (world UI, intro, field guide, topic panel, phone layout ≤860px)
  js/app.js             UI logic: intro, level picker, zoom ruler, labels, field guide, topic panel, quizzes, hash routing
  js/world.js           the Three.js world: five procedural stations, orbs, camera flights, depth colours, particles
  js/kit.js             helpers for topic models: stage2d, stage3d, palette C, text, arrow, fmt, reduced
  js/topics/index.js    imports every topic and exports TOPICS (station order) and STATIONS
  js/topics/<id>.js     one module per topic (text at four levels, sources, interactive model)
  js/topics/_harness.html  open ?t=<id> to test one topic's model on its own
```

Saved in localStorage (if allowed): the chosen level (`livingscale.level`) and quiz answers (`livingscale.quiz`).
If WebGL is unavailable the world is skipped and the field guide still opens every topic.

## Add a topic

1. Create `js/topics/<id>.js` exporting a default object with `id`, `title`, `station` (planet | organism | cell |
   molecule | atom), `hook`, `analogy`, `model {title, try}`, `levels {explorer, builder, scholar, frontier}`
   (each `{big, body[], words[[term, meaning]], quiz[{q, options[3], answer, why}]}`, plus `open[]` at frontier),
   `sources[[title, url]]` and `visual(host)` returning a cleanup function (use `stage2d` / `stage3d` from `../kit.js`).
   All text is plain (the app escapes it).
2. Import it in `js/topics/index.js` and add it to the `ALL` list. Its orb appears at its station automatically,
   and it shows up in the field guide, prev/next order and "Surprise me".
3. Check it with `node --check`, then open `js/topics/_harness.html?t=<id>` and `/biology/#<id>`, and make sure the
   console stays clean.
