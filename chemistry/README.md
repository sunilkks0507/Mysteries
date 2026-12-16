# Molecule Lab (Chemistry world)

An interactive 3D chemistry lab: 15 stations along a learning path, each explained at four depths
(Explorer 10+, Builder 14+, Scholar university, Frontier PhD) with an interactive model, key ideas,
a 3-question quiz per level and sources. Static site, no build step. Uses Three.js from `/vendor`.

- `index.html`, `css/chem.css`, `js/app.js` (UI, quizzes, progress in localStorage), `js/lab.js` (3D lab)
- `js/topics/*.js`: one module per topic (format in `js/topics/_TEMPLATE.md`), listed in `js/topics/index.js`
- `js/kit.js`: shared helpers (2D/3D stages, controls, ball-and-stick molecules, 3D labels)
- `dev/`: `node chemistry/dev/check.mjs` validates every topic; `node chemistry/dev/render.mjs <id>` screenshots a topic at all levels

Open `chemistry/index.html` through any static server. Deep links: `index.html#bonding--scholar`.
