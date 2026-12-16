// Order = the journey outward, from inside the planet to the edge of the galaxy.
// zone tells world.js where the beacon sits in the 3D scene.
export const TOPIC_LIST = [
  { id: "rocks",        short: "Rocks & minerals",       zone: "crust",      color: "#d9a066" },
  { id: "tectonics",    short: "Plate tectonics & volcanoes", zone: "mantle", color: "#ff7a57" },
  { id: "oceans",       short: "Oceans",                 zone: "ocean",      color: "#3fb6d9" },
  { id: "water-cycle",  short: "Water cycle",            zone: "clouds",     color: "#9fe3ff" },
  { id: "weather-climate", short: "Weather & climate",   zone: "atmosphere", color: "#8be08b" },
  { id: "solar-system", short: "Solar system",           zone: "solar",      color: "#ffcf5a" },
  { id: "stars",        short: "Stars & their life cycle", zone: "stars",    color: "#ff9ec7" },
  { id: "galaxies",     short: "Galaxies",               zone: "galaxy",     color: "#e7b3ff" },
  { id: "exoplanets",   short: "Exoplanets & the search for life", zone: "exo", color: "#7ef0c8" },
];
export const LEVELS = [
  { key: "explorer", name: "Explorer", who: "age 10+" },
  { key: "builder",  name: "Builder",  who: "age 14+" },
  { key: "scholar",  name: "Scholar",  who: "undergrad" },
  { key: "frontier", name: "Frontier", who: "PhD" },
];
