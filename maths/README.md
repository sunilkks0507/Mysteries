# The Infinite City (Maths world)

A 3D night city of mathematics. A spiral road runs from the centre (counting) out to the edge (infinity), with 15 towers, one per topic. Every tower has four floors, one per depth level:

- **Explorer** (age 10+), **Builder** (14+), **Scholar** (university), **Frontier** (PhD and research).

Each topic page has a story, an everyday analogy, the key idea, a quiz with explanations, people and sources, plus an interactive 2D or 3D model on the left that changes with the level. Get all three quiz answers right and that floor lights up in the city (saved in the browser).

Topics: numbers and place value, fractions and primes, algebra, geometry, trigonometry, probability, functions, calculus, linear algebra, complex numbers, number theory and cryptography, topology, group theory, chaos and fractals, infinity and Gödel.

## Run it

Static, no build. From the repo root: `python3 -m http.server 8000` and open http://localhost:8000/maths/. Deep links: `maths/index.html#calculus/frontier`.

## Files

- `js/topics.js`: the 15 topics, the 4 levels, colours and model keys.
- `js/content-1.js` … `content-5.js`: all text, quizzes and sources, keyed by topic id.
- `js/models-1.js` … `models-5.js`: one interactive model per topic.
- `js/city.js`: the Three.js city. `js/app.js`: pages, quiz, progress. `js/kit.js`: model helpers.
- `dev-model.html?m=<model>&level=<level>`: a bench for testing one model on its own.
- Uses Three.js from `/vendor` (shared with the Edge of the Known island).
