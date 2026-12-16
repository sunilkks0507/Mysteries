# Physics World

An interactive 3D solar system for learning physics, from age 10 to PhD. The Sun is physics itself; each of the 15 planets is a topic. Inner planets are everyday physics (motion, energy, gravity, waves, light, heat), then fields and forces (electricity, magnetism, fluids), modern physics (relativity, quantum, nuclear) and, at the cold edge, the frontier (particles, condensed matter, cosmology and black holes).

Every topic can be read at four depths, switchable at any time:

| Level | Reader | What changes |
|---|---|---|
| Explorer | age 10+ | big ideas, everyday examples, no maths |
| Builder | age 14+ | school algebra, units, worked numbers |
| Scholar | undergrad | calculus, vectors, the real laws |
| Frontier | PhD | open problems and 2023-2026 results |

Each level has a big idea, an analogy, a story, a key equation, an interactive 2D/3D model that gets deeper with the level, a quiz, and sources.

## Run it

Static site, no build. From the repo root:

```sh
python3 -m http.server 8000
# open http://localhost:8000/physics/
```

Deep links: `physics/#quantum` opens a topic, `physics/#quantum/frontier` opens it at a level.

## Structure

- `index.html`, `css/physics.css`: page and styles.
- `js/system.js`: the Three.js solar system (procedural planets, orbits, camera flights).
- `js/app.js`: labels, star map, level switch, topic pages, quizzes, deep links.
- `js/topics/index.js`: topic list (`META`), rings, levels, and the loader.
- `js/topics/<id>.js`: one self-contained module per topic: text for all four levels, sources, and its `model(host, level)`.
- `js/kit.js`: shared helpers for 2D canvas / 3D stages and their controls.
- `tools/check.mjs`: validates topic files and smoke-tests every model in headless Chromium.
- Three.js comes from the shared `../vendor/` folder.

## Add or edit a topic

Follow `CONTRACT.md`, then run `node physics/tools/check.mjs <id> --shots` from the repo root.
