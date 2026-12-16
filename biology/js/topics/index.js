// Topic registry for The Living Scale. One module per topic; each declares its own station.
import evolution from "./evolution.js";
import ecology from "./ecology.js";
import bodySystems from "./body-systems.js";
import neuroscience from "./neuroscience.js";
import immune from "./immune.js";
import plantsPhotosynthesis from "./plants-photosynthesis.js";
import cells from "./cells.js";
import microbesViruses from "./microbes-viruses.js";
import developmentStemCells from "./development-stem-cells.js";
import syntheticBiology from "./synthetic-biology.js";
import dnaGenes from "./dna-genes.js";
import heredity from "./heredity.js";
import proteinsEnzymes from "./proteins-enzymes.js";
import crispr from "./crispr.js";
import metabolism from "./metabolism.js";

// The five scale stations, top (biggest) to bottom (smallest).
export const STATIONS = [
  { id: "planet", name: "The Living Planet", scale: "10⁷ m", blurb: "You are 10,000 km across: one living planet, every ecosystem at once.", color: "#6fd3ff" },
  { id: "organism", name: "Bodies & Plants", scale: "1 m", blurb: "You are about 1 metre across: one body, one plant, trillions of cells working together.", color: "#ff9e8a" },
  { id: "cell", name: "Inside a Cell", scale: "10 µm", blurb: "You are now 10 µm across: one cell, a busy city behind a thin oily wall.", color: "#5fe0c8" },
  { id: "molecule", name: "Molecules of Life", scale: "10 nm", blurb: "You are 10 nanometres across: single molecules, DNA's code and the proteins it builds.", color: "#c9a2ff" },
  { id: "atom", name: "Atoms & Energy", scale: "0.1 nm", blurb: "You are 0.1 nanometres across: one atom, where life's energy is moved electron by electron.", color: "#7fb4ff" },
];

const ALL = [evolution, ecology, bodySystems, neuroscience, immune, plantsPhotosynthesis, cells, microbesViruses,
  developmentStemCells, syntheticBiology, dnaGenes, heredity, proteinsEnzymes, crispr, metabolism];

const rank = id => { const i = STATIONS.findIndex(s => s.id === id); return i < 0 ? STATIONS.length : i; };
// Station order first, then the listed order within a station (stable sort).
export const TOPICS = ALL.filter(Boolean).map((t, i) => ({ t, i }))
  .sort((a, b) => rank(a.t.station) - rank(b.t.station) || a.i - b.i).map(x => x.t);
