// Registry of the 15 Physics World topics, in orbit order (1 = closest to the Sun).
// Each topic lives in its own module (./<id>.js), see ../../CONTRACT.md.
export const META = [
  { n: 1, id: "motion", short: "Motion", title: "Motion & Newton's laws", color: "#8fd3ff" },
  { n: 2, id: "energy", short: "Energy", title: "Energy & work", color: "#ffcf5a" },
  { n: 3, id: "gravity", short: "Gravity", title: "Gravity & orbits", color: "#c9a7ff" },
  { n: 4, id: "waves", short: "Waves", title: "Waves & sound", color: "#7ff0d0" },
  { n: 5, id: "light", short: "Light", title: "Light & optics", color: "#fff08a" },
  { n: 6, id: "heat", short: "Heat", title: "Heat & thermodynamics", color: "#ff8a5c" },
  { n: 7, id: "electricity", short: "Electricity", title: "Electricity & circuits", color: "#ffd84d" },
  { n: 8, id: "magnetism", short: "Magnetism", title: "Magnetism & electromagnetism", color: "#ff6f91" },
  { n: 9, id: "fluids", short: "Fluids", title: "Fluids & pressure", color: "#5cc8ff" },
  { n: 10, id: "relativity", short: "Relativity", title: "Special & general relativity", color: "#b48cff" },
  { n: 11, id: "quantum", short: "Quantum", title: "Quantum mechanics", color: "#9b8cff" },
  { n: 12, id: "nuclear", short: "Nuclear", title: "Atoms & nuclear physics", color: "#8be08b" },
  { n: 13, id: "particles", short: "Particles", title: "Particle physics & the Standard Model", color: "#ff9ec7" },
  { n: 14, id: "condensed", short: "Materials", title: "Condensed matter & superconductors", color: "#6fe0c0" },
  { n: 15, id: "cosmology", short: "Cosmos", title: "Cosmology & black holes", color: "#e7b3ff" },
];

export const RINGS = [
  { name: "Everyday physics", from: 1, to: 6 },
  { name: "Fields & forces", from: 7, to: 9 },
  { name: "Modern physics", from: 10, to: 12 },
  { name: "The frontier", from: 13, to: 15 },
];

export const LEVELS = [
  { key: "explorer", name: "Explorer", age: "10+", blurb: "Big ideas, everyday examples, no maths", color: "#8be08b" },
  { key: "builder", name: "Builder", age: "14+", blurb: "School algebra, units and real numbers", color: "#6fd3ff" },
  { key: "scholar", name: "Scholar", age: "Undergrad", blurb: "Calculus, vectors and the real laws", color: "#b9a6ff" },
  { key: "frontier", name: "Frontier", age: "PhD", blurb: "Open problems and the latest results", color: "#ff9ec7" },
];

// Loads every topic module that exists. A missing or broken topic is logged and skipped,
// so the world still works while topics are being written.
// `dir` lets tests load stub topics from another folder (relative to this file).
export async function loadTopics(dir = ".") {
  const res = await Promise.allSettled(META.map(m => import(`${dir}/${m.id}.js`)));
  const out = new Map();
  res.forEach((r, i) => {
    const m = META[i];
    if (r.status === "fulfilled" && r.value?.default) out.set(m.id, { ...m, ...r.value.default, n: m.n });
    else console.warn(`[physics] topic "${m.id}" not loaded:`, r.reason?.message || r.reason || "no default export");
  });
  return out;
}
