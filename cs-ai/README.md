# Circuit City: Computer Science & AI

A 3D circuit board where every chip is one big idea in computer science and AI. Tap a chip to open it.
Each topic has **four depth levels** you can switch between at any time:

| Level | Who it's for |
|---|---|
| Explorer | age 10+ |
| Builder | age 14+ |
| Scholar | undergraduate |
| Frontier | PhD / research |

Every level has a story, an everyday analogy, key ideas, an interactive model that changes with the level, a 3-question quiz and sources.

## The 8 chips

1. Binary & logic gates
2. Algorithms
3. Data structures
4. How the internet works
5. Cryptography
6. Machine learning & neural networks
7. Computation theory: P vs NP
8. Quantum computing

## Run it

Static, no build. Serve the **repo root** (the world loads Three.js from `../vendor/`):

```sh
python3 -m http.server 8000
# open http://localhost:8000/cs-ai/
```

Deep links: `cs-ai/#cryptography/scholar` opens a topic at a level.

## How it's built

- `js/world.js`: the Three.js circuit board, chips, traces and data pulses.
- `js/app.js`: labels, intro, level picker, map, topic view and quizzes.
- `js/topics/<id>.js`: one file per topic (text for all 4 levels, quiz, sources and its model). The format is in `TOPIC-CONTRACT.md`.
- `js/kit.js`: shared 2D/3D stage helpers and controls for models.
- `tools/check-topic.mjs <id>`: validates a topic file. `tools/smoke.mjs [ids]`: headless browser test with screenshots in `/tmp`.

Content researched December 2026.
