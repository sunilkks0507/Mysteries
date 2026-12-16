import { pathToFileURL } from "node:url";
import path from "node:path";
const V = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../../vendor");
export async function resolve(spec, ctx, next) {
  if (spec === "three") return { url: pathToFileURL(V + "/three.module.min.js").href, shortCircuit: true };
  if (spec === "three/addons/controls/OrbitControls.js") return { url: pathToFileURL(V + "/OrbitControls.js").href, shortCircuit: true };
  return next(spec, ctx);
}
