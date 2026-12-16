// The 15 districts of the Infinite City, in the order you walk the spiral road
// from the centre (counting) out to the edge (infinity).
// Text for each depth level lives in content-*.js, keyed by id.
// visual = the interactive model's key in models-*.js.

export const LEVELS = [
  { id: "explorer", name: "Explorer", age: "Age 10+", color: "#8be08b", blurb: "Stories, pictures and everyday examples. No formulas needed." },
  { id: "builder", name: "Builder", age: "Age 14+", color: "#6fd3ff", blurb: "The school-level ideas, the notation, and why the rules work." },
  { id: "scholar", name: "Scholar", age: "University", color: "#c9a6ff", blurb: "Proper definitions, proofs and the tools a maths or science degree uses." },
  { id: "frontier", name: "Frontier", age: "PhD and research", color: "#ffcf5a", blurb: "Where the subject is today: big theorems, open problems and recent breakthroughs." },
];

export const TOPICS = [
  { id: "numbers", n: 1, title: "Numbers & place value", glyph: "10", color: "#ffcf5a", visual: "placeValue", group: "Foundations" },
  { id: "primes", n: 2, title: "Fractions, ratios & primes", glyph: "⅗", color: "#ff9e6b", visual: "primeSieve", group: "Foundations" },
  { id: "algebra", n: 3, title: "Algebra & equations", glyph: "x", color: "#ff7a9c", visual: "balance", group: "Foundations" },
  { id: "geometry", n: 4, title: "Geometry & shapes", glyph: "△", color: "#c9a6ff", visual: "solids", group: "Shape & space" },
  { id: "trig", n: 5, title: "Trigonometry", glyph: "sin", color: "#8fb6ff", visual: "unitCircle", group: "Shape & space" },
  { id: "probability", n: 6, title: "Probability & statistics", glyph: "⚄", color: "#6fd3ff", visual: "galton", group: "Chance & change" },
  { id: "functions", n: 7, title: "Functions & graphs", glyph: "f(x)", color: "#5fe0c8", visual: "plotter", group: "Chance & change" },
  { id: "calculus", n: 8, title: "Calculus", glyph: "∫", color: "#8be08b", visual: "calculus", group: "Chance & change" },
  { id: "linear", n: 9, title: "Vectors & linear algebra", glyph: "→", color: "#c7e86b", visual: "matrix", group: "Structures" },
  { id: "complex", n: 10, title: "Complex numbers", glyph: "i", color: "#ffd86b", visual: "complexPlane", group: "Structures" },
  { id: "crypto", n: 11, title: "Number theory & cryptography", glyph: "🔑", color: "#ffb35a", visual: "modClock", group: "Structures" },
  { id: "topology", n: 12, title: "Topology", glyph: "◎", color: "#ff8a8a", visual: "surfaces", group: "Abstract worlds" },
  { id: "groups", n: 13, title: "Group theory & symmetry", glyph: "⟳", color: "#f59bff", visual: "symmetry", group: "Abstract worlds" },
  { id: "chaos", n: 14, title: "Chaos & fractals", glyph: "❄", color: "#9d8cff", visual: "lorenz", group: "Abstract worlds" },
  { id: "infinity", n: 15, title: "Infinity, logic & Gödel", glyph: "∞", color: "#ffffff", visual: "hilbert", group: "Abstract worlds" },
];
