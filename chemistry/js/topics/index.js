// All topics in learning order.
import t1 from "./states-of-matter.js";
import t2 from "./atoms-periodic-table.js";
import t3 from "./bonding.js";
import t4 from "./reactions.js";
import t5 from "./acids-bases.js";
import t6 from "./moles.js";
import t7 from "./energetics.js";
import t8 from "./kinetics.js";
import t9 from "./equilibrium.js";
import t10 from "./electrochemistry.js";
import t11 from "./organic.js";
import t12 from "./polymers.js";
import t13 from "./quantum-chemistry.js";
import t14 from "./spectroscopy.js";
import t15 from "./biochemistry-drugs.js";
export const TOPICS = [t1, t2, t3, t4, t5, t6, t7, t8, t9, t10, t11, t12, t13, t14, t15].sort((a, b) => a.num - b.num);
export const LEVELS = [
  { id: "explorer", name: "Explorer", age: "age 10+", color: "#8be08b", blurb: "No jargon. Big ideas, everyday examples." },
  { id: "builder", name: "Builder", age: "age 14+", color: "#6fd3ff", blurb: "School chemistry: proper terms, simple equations." },
  { id: "scholar", name: "Scholar", age: "university", color: "#ffcf5a", blurb: "Mechanisms, equations and named laws." },
  { id: "frontier", name: "Frontier", age: "PhD & research", color: "#ff7a57", blurb: "Open problems and the newest research." },
];
