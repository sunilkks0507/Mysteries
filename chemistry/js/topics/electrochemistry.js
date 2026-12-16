import { stage3d, C, rnd, clamp, label3d, ELEM, reduced } from "../kit.js";

// ── Data used by the models ──────────────────────────────────────
// Standard reduction potentials at 298 K (V vs SHE), e.g. OpenStax Chemistry 2e Appendix L.
const METALS = {
  Mg: { name: "Magnesium", ion: "Mg²⁺", z: 2, E: -2.37, col: "#c4ccd2", ionCol: "#e7f2ff", sol: "#d9ecff", solA: 0.10 },
  Zn: { name: "Zinc", ion: "Zn²⁺", z: 2, E: -0.76, col: "#8f95c0", ionCol: "#cfd6ff", sol: "#dfe6ff", solA: 0.12 },
  Fe: { name: "Iron", ion: "Fe²⁺", z: 2, E: -0.44, col: "#9a5a3a", ionCol: "#b7f0a8", sol: "#a8e0a0", solA: 0.22 },
  Cu: { name: "Copper", ion: "Cu²⁺", z: 2, E: 0.34, col: "#d0843f", ionCol: "#6fb8ff", sol: "#3f8cff", solA: 0.34 },
  Ag: { name: "Silver", ion: "Ag⁺", z: 1, E: 0.80, col: "#dcdce6", ionCol: "#f4f4ff", sol: "#eef2ff", solA: 0.10 },
};
const KEYS = ["Mg", "Zn", "Fe", "Cu", "Ag"];
const FARADAY = 96485, RGAS = 8.314;
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const fmtC = c => (c >= 0.1 ? c.toFixed(2) : c >= 0.001 ? c.toFixed(4) : c.toExponential(1)) + " M";

function swapLabel(THREE, parent, old, str, opts, pos) {
  if (old) { parent.remove(old); old.material.map.dispose(); old.material.dispose(); }
  const s = label3d(THREE, str, opts); s.position.copy(pos); parent.add(s); return s;
}

// ── Galvanic cell (explorer, builder, scholar) ───────────────────
function galvanic(host, level) {
  const sch = level === "scholar", num = level !== "explorer";
  return stage3d(host, ({ THREE, scene, camera, controls, ui }) => {
    controls.autoRotate = false; camera.position.set(0, 1.6, 13.5); controls.target.set(0, 0, 0);
    let Lk = "Zn", Rk = "Cu", cL = 1, cR = 1, T = 298.15, closed = true;

    const glassMat = new THREE.MeshStandardMaterial({ color: "#cfe9f0", transparent: true, opacity: 0.13, side: THREE.DoubleSide, depthWrite: false, roughness: 0.1 });
    const rimMat = new THREE.MeshBasicMaterial({ color: "#cfe9f0", transparent: true, opacity: 0.5 });
    const beakerGeo = new THREE.CylinderGeometry(1.45, 1.45, 2.8, 40, 1, true), rimGeo = new THREE.TorusGeometry(1.45, 0.025, 6, 48);
    const solGeo = new THREE.CylinderGeometry(1.4, 1.4, 2.1, 40), elGeo = new THREE.BoxGeometry(0.55, 3.2, 0.2);
    const side = [-1, 1].map(s => {
      const g = new THREE.Group(); g.position.x = s * 3; scene.add(g);
      const b = new THREE.Mesh(beakerGeo, glassMat); b.position.y = -1.2; g.add(b);
      const rim = new THREE.Mesh(rimGeo, rimMat); rim.rotation.x = Math.PI / 2; rim.position.y = 0.2; g.add(rim);
      const bot = new THREE.Mesh(new THREE.CircleGeometry(1.45, 40), glassMat); bot.rotation.x = -Math.PI / 2; bot.position.y = -2.6; g.add(bot);
      const solMat = new THREE.MeshStandardMaterial({ color: "#ffffff", transparent: true, opacity: 0.2, depthWrite: false });
      const sol = new THREE.Mesh(solGeo, solMat); sol.position.y = -1.55; g.add(sol);
      const elMat = new THREE.MeshStandardMaterial({ color: "#ffffff", metalness: 0.6, roughness: 0.35 });
      const el = new THREE.Mesh(elGeo, elMat); el.position.y = -0.9; g.add(el);
      return { g, solMat, elMat, el, name: null, role: null, thick: 1 };
    });

    // wire and meter
    const wirePts = [[-3, 0.7], [-3, 2.6], [3, 2.6], [3, 0.7]].map(([x, y]) => new THREE.Vector3(x, y, 0));
    const wire = new THREE.CurvePath(); for (let i = 0; i < 3; i++) wire.add(new THREE.LineCurve3(wirePts[i], wirePts[i + 1]));
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(wire, 90, 0.05, 8, false), new THREE.MeshStandardMaterial({ color: "#c88033", metalness: 0.7, roughness: 0.3 })));
    const meter = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.0, 0.4), new THREE.MeshStandardMaterial({ color: "#16343d", roughness: 0.6 }));
    meter.position.set(0, 2.6, 0); scene.add(meter);
    // salt bridge
    const bp = [[-2.15, -1.7], [-2.15, 0.95], [2.15, 0.95], [2.15, -1.7]].map(([x, y]) => new THREE.Vector3(x, y, 0.55));
    const bridge = new THREE.CurvePath(); for (let i = 0; i < 3; i++) bridge.add(new THREE.LineCurve3(bp[i], bp[i + 1]));
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(bridge, 90, 0.2, 12, false), new THREE.MeshStandardMaterial({ color: "#f3ece0", transparent: true, opacity: 0.22, depthWrite: false })));

    // particles
    const NE = 26, NB = 18, NI = 22;
    const dotGeo = new THREE.SphereGeometry(1, 10, 8);
    const eMesh = new THREE.InstancedMesh(dotGeo, new THREE.MeshBasicMaterial({ color: C.sky }), NE);
    const bMesh = new THREE.InstancedMesh(dotGeo, new THREE.MeshBasicMaterial({ color: "#ffffff" }), NB);
    const iMesh = new THREE.InstancedMesh(dotGeo, new THREE.MeshStandardMaterial({ color: "#ffffff", emissive: "#222222" }), NI * 2);
    scene.add(eMesh, bMesh, iMesh);
    const eU = Array.from({ length: NE }, (_, i) => i / NE);
    const bI = Array.from({ length: NB }, (_, i) => ({ u: rnd(0.05, 0.95), an: i % 2 === 0, w: rnd(0, 6) }));
    const colAn = new THREE.Color(C.pink), colCat = new THREE.Color(C.lilac);
    bI.forEach((b, i) => bMesh.setColorAt(i, b.an ? colAn : colCat));
    const ions = Array.from({ length: NI * 2 }, (_, i) => ({ s: i < NI ? 0 : 1, p: new THREE.Vector3(), v: new THREE.Vector3() }));
    const spawnFar = o => o.p.set((o.s ? 3 : -3) + (Math.random() < 0.5 ? -1 : 1) * rnd(0.55, 1.2), rnd(-2.45, -0.75), rnd(-1.0, 1.0));
    const spawnNear = o => o.p.set((o.s ? 3 : -3) + (Math.random() < 0.5 ? -1 : 1) * 0.36, rnd(-2.4, -0.8), rnd(-0.2, 0.2));
    ions.forEach(spawnFar);

    // labels
    const lab = { name: [null, null], role: [null, null], meter: null, flow: null };
    let shownV = null;
    const read = ui.readout();

    function cellE() {
      const a = METALS[Lk], b = METALS[Rk], f = RGAS * T / FARADAY;
      const EL = a.E + (f / a.z) * Math.log(cL), ER = b.E + (f / b.z) * Math.log(cR);
      return { E0: b.E - a.E, E: ER - EL, EL, ER };
    }
    function relabel() {
      const E = cellE().E, anodeLeft = E >= 0;
      [Lk, Rk].forEach((k, i) => {
        const m = METALS[k], s = side[i];
        s.elMat.color.set(m.col); s.solMat.color.set(m.sol); s.solMat.opacity = m.solA + 0.06;
        const str = num ? `${k} | ${m.ion}` : m.name;
        lab.name[i] = swapLabel(THREE, s.g, lab.name[i], str, { size: 0.42 }, new THREE.Vector3(0, -3.05, 1.2));
        let role = "";
        if (Math.abs(E) > 0.0005) {
          const isAnode = (i === 0) === anodeLeft;
          role = num ? (isAnode ? "anode (−): oxidation" : "cathode (+): reduction") : (isAnode ? "gives electrons" : "takes electrons");
        } else role = num ? "no net reaction" : "tie";
        lab.role[i] = swapLabel(THREE, s.g, lab.role[i], role, { size: 0.32, color: role.includes("anode") || role.includes("gives") ? C.coral : C.sky }, new THREE.Vector3(0, 1.25, 0.4));
      });
      side.forEach(s => { s.thick = 1; s.el.scale.x = 1; });
      ions.forEach(spawnFar);
      update();
    }

    function update() {
      const { E0, E, EL, ER } = cellE(), a = METALS[Lk], b = METALS[Rk];
      const v = closed ? Math.abs(E) : Math.abs(E);
      if (shownV === null || Math.abs(shownV - v) > 0.0005) {
        shownV = v; lab.meter = swapLabel(THREE, scene, lab.meter, `${v.toFixed(num ? 3 : 2)} V`, { size: 0.5, color: C.gold, bg: "rgba(0,0,0,0)" }, new THREE.Vector3(0, 2.6, 0.25));
      }
      const anode = E >= 0 ? a : b, cathode = E >= 0 ? b : a, aK = E >= 0 ? Lk : Rk, cK = E >= 0 ? Rk : Lk;
      const tie = Math.abs(E) < 0.0005;
      if (level === "explorer") {
        read.innerHTML = tie
          ? `<i style="background:${C.gold}"></i>Both sides are the same metal, so neither one wins the tug of war for electrons. The meter reads 0 V and nothing flows.`
          : `<i style="background:${C.sky}"></i>${anode.name} lets go of its electrons more easily than ${cathode.name.toLowerCase()}, so electrons (blue dots) flow through the wire from the ${anode.name.toLowerCase()} to the ${cathode.name.toLowerCase()}. ${closed ? `The meter reads <b>${v.toFixed(2)} V</b>.` : "The switch is open, so the electrons are stuck and nothing flows."} ${v > 1.5 ? "That is more than a AA battery!" : v > 0.8 ? "About as much as a lemon battery." : "A small push."}`;
        return;
      }
      const n = tie ? anode.z : (anode.z * cathode.z) / gcd(anode.z, cathode.z);
      const half = (m, k, ox) => ox ? `${k} → ${m.ion} + ${m.z === 1 ? "" : m.z}e⁻` : `${m.ion} + ${m.z === 1 ? "" : m.z}e⁻ → ${k}`;
      if (level === "builder") {
        read.innerHTML = tie ? `<i style="background:${C.gold}"></i>Same metal on both sides: E = 0 V, no reaction.` :
          `<i style="background:${C.coral}"></i><b>Oxidation</b> (anode): ${half(anode, aK, true)} &nbsp; <i style="background:${C.sky}"></i><b>Reduction</b> (cathode): ${half(cathode, cK, false)}<br>` +
          `${cK} is less reactive than ${aK} (higher E°). E°cell = E°(cathode) − E°(anode) = ${cathode.E.toFixed(2)} − (${anode.E.toFixed(2)}) = <b>${Math.abs(E0).toFixed(2)} V</b>.${closed ? "" : " Switch open: no current."}`;
        return;
      }
      const Qa = E >= 0 ? cL : cR, Qc = E >= 0 ? cR : cL, Q = tie ? Qa / Qc : Math.pow(Qa, n / anode.z) / Math.pow(Qc, n / cathode.z);
      const dG = -n * FARADAY * Math.abs(E) / 1000, E0abs = Math.abs(E0), logK = n * FARADAY * E0abs / (RGAS * T * Math.LN10);
      read.innerHTML = `<i style="background:${C.gold}"></i>E(left) = ${EL.toFixed(3)} V, E(right) = ${ER.toFixed(3)} V (Nernst, each half-cell). ` +
        `E°cell = ${E0abs.toFixed(2)} V; Q = ${Q.toExponential(2)}, n = ${n}: E = E° − (RT/nF) ln Q = <b>${Math.abs(E).toFixed(3)} V</b>. ` +
        `ΔG = −nFE = <b>${dG.toFixed(0)} kJ/mol</b>${E0abs > 0 ? `, log K = nFE°/(RT ln10) ≈ ${logK.toFixed(1)}` : ""}.${tie ? " Equal concentrations: the concentration cell is at equilibrium." : ""}`;
    }

    ui.toggle(KEYS.map(k => (num ? k : METALS[k].name)), i => { Lk = KEYS[i]; relabel(); }, 1);
    ui.toggle(KEYS.map(k => (num ? k : METALS[k].name)), i => { Rk = KEYS[i]; relabel(); }, 3);
    if (sch) {
      ui.slider("Left [ion]", -4, 0, 0.05, 0, v => { cL = 10 ** v; relabel(); return fmtC(cL); });
      ui.slider("Right [ion]", -4, 0, 0.05, 0, v => { cR = 10 ** v; relabel(); return fmtC(cR); });
      ui.slider("Temperature", 273, 373, 1, 298, v => { T = v; update(); return v + " K"; });
    }
    const sw = ui.button(level === "explorer" ? "Open the switch" : "Open circuit", b => {
      closed = !closed; b.textContent = closed ? (level === "explorer" ? "Open the switch" : "Open circuit") : (level === "explorer" ? "Close the switch" : "Close circuit"); update();
    });
    sw.title = "Break or connect the wire";

    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), tmp = new THREE.Vector3();
    return (t, dt) => {
      if (reduced) dt *= 0.4;
      const E = cellE().E, flow = closed && Math.abs(E) > 0.0005, dir = E >= 0 ? 1 : -1;
      const spd = flow ? (0.025 + 0.05 * Math.min(Math.abs(E), 3)) : 0;
      // electrons in wire
      sc.setScalar(0.11);
      for (let i = 0; i < NE; i++) {
        eU[i] = (eU[i] + dir * spd * dt + 1) % 1;
        wire.getPointAt(eU[i], tmp); m4.compose(tmp, q, sc); eMesh.setMatrixAt(i, m4);
      }
      eMesh.instanceMatrix.needsUpdate = true;
      // salt bridge ions: anions drift toward the anode, cations toward the cathode
      sc.setScalar(0.085);
      bI.forEach((b, i) => {
        const toward = b.an ? -dir : dir; b.u += toward * spd * 0.5 * dt + Math.sin(t * 3 + b.w) * 0.0015;
        if (b.u > 0.97) b.u = 0.03; if (b.u < 0.03) b.u = 0.97;
        bridge.getPointAt(b.u, tmp); tmp.z += Math.sin(t * 2 + b.w) * 0.08; tmp.y += Math.cos(t * 2.3 + b.w) * 0.06;
        m4.compose(tmp, q, sc); bMesh.setMatrixAt(i, m4);
      });
      bMesh.instanceMatrix.needsUpdate = true;
      // metal ions in each beaker
      const cA = new THREE.Color(METALS[Lk].ionCol), cB = new THREE.Color(METALS[Rk].ionCol);
      sc.setScalar(0.12);
      ions.forEach((o, i) => {
        const cx = o.s ? 3 : -3, isAnode = flow && ((o.s === 0) === (dir > 0)), isCat = flow && !isAnode;
        const dx = o.p.x - cx, sgn = Math.sign(dx) || 1;
        o.v.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(0.35);
        if (isAnode) o.v.x += sgn * 1.4 * spd * 8; if (isCat) o.v.x -= sgn * 1.4 * spd * 8;
        o.p.addScaledVector(o.v, dt);
        o.p.y = clamp(o.p.y, -2.5, -0.65); o.p.z = clamp(o.p.z, -1.1, 1.1);
        const r = Math.hypot(o.p.x - cx, o.p.z);
        if (isAnode && r > 1.3) spawnNear(o);
        else if (isCat && Math.abs(o.p.x - cx) < 0.34) spawnFar(o);
        else if (r > 1.32) { o.p.x = cx + (o.p.x - cx) * 0.97; o.p.z *= 0.97; }
        else if (Math.abs(o.p.x - cx) < 0.32) o.p.x = cx + sgn * 0.33;
        m4.compose(o.p, q, sc); iMesh.setMatrixAt(i, m4); iMesh.setColorAt(i, o.s ? cB : cA);
      });
      iMesh.instanceMatrix.needsUpdate = true; if (iMesh.instanceColor) iMesh.instanceColor.needsUpdate = true;
      // the anode slowly dissolves and the cathode is plated
      if (flow) side.forEach((s, i) => {
        const an = (i === 0) === (dir > 0); s.thick = clamp(s.thick + (an ? -1 : 1) * spd * 0.12 * dt, 0.45, 1.7); s.el.scale.x = s.thick;
      });
    };
  }, { cam: [0, 1.6, 13.5] });
}

// ── Lithium-ion cell (frontier) ──────────────────────────────────
function liIon(host) {
  return stage3d(host, ({ THREE, scene, camera, controls, ui }) => {
    controls.autoRotate = false; camera.position.set(1.5, 2.2, 14);
    const N = 36, YS = [-1.6, -0.8, 0, 0.8, 1.6];
    let mode = 0, rate = 1, soc = 0.9, metal = false, dend = 0, dead = 0;

    // collectors
    const cuPlate = new THREE.Mesh(new THREE.BoxGeometry(0.15, 4.6, 3.2), new THREE.MeshStandardMaterial({ color: "#c88033", metalness: 0.7, roughness: 0.3 }));
    cuPlate.position.x = -4.7; scene.add(cuPlate);
    const alPlate = new THREE.Mesh(new THREE.BoxGeometry(0.15, 4.6, 3.2), new THREE.MeshStandardMaterial({ color: "#c9ccd6", metalness: 0.7, roughness: 0.3 }));
    alPlate.position.x = 4.7; scene.add(alPlate);
    // graphite sheets
    const graphite = new THREE.Group(); scene.add(graphite);
    const gMat = new THREE.MeshStandardMaterial({ color: "#5a646b", roughness: 0.5, transparent: true, opacity: 0.85 });
    for (let k = 0; k < 6; k++) { const s = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.07, 2.8), gMat); s.position.set(-2.85, -2.0 + k * 0.8, 0); graphite.add(s); }
    const sei = new THREE.Mesh(new THREE.PlaneGeometry(4.3, 2.9), new THREE.MeshBasicMaterial({ color: C.leaf, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false }));
    sei.rotation.y = Math.PI / 2; sei.position.x = -1.05; graphite.add(sei);
    // layered oxide cathode: transition-metal (TM) and oxygen layers
    const tmGeo = new THREE.SphereGeometry(0.11, 10, 8);
    const slabCount = 6 * 7 * 4 * 3, slab = new THREE.InstancedMesh(tmGeo, new THREE.MeshStandardMaterial({ roughness: 0.4 }), slabCount);
    const m4 = new THREE.Matrix4(), cO = new THREE.Color(ELEM.O.c), cTM = new THREE.Color(ELEM.Co.c); let si = 0;
    for (let k = 0; k < 6; k++) for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) for (let l = -1; l <= 1; l++) {
      m4.makeTranslation(1.25 + i * 0.5 + (l ? 0.25 : 0), -2.0 + k * 0.8 + l * 0.12, -1.05 + j * 0.7 + (l ? 0.35 : 0));
      slab.setMatrixAt(si, m4); slab.setColorAt(si++, l ? cO : cTM);
    }
    scene.add(slab);
    // separator and electrolyte
    const sep = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 4.4, 12, 16), new THREE.MeshBasicMaterial({ color: C.ink, wireframe: true, transparent: true, opacity: 0.25 }));
    sep.rotation.y = Math.PI / 2; scene.add(sep);
    const elyte = new THREE.Mesh(new THREE.BoxGeometry(9.4, 4.6, 3.2), new THREE.MeshBasicMaterial({ color: C.sky, transparent: true, opacity: 0.05, depthWrite: false }));
    scene.add(elyte);
    // dendrites (lithium plating)
    const ND = 7, DS = 22, dGeo = new THREE.SphereGeometry(0.09, 8, 6);
    const dMesh = new THREE.InstancedMesh(dGeo, new THREE.MeshStandardMaterial({ color: "#d9d9e6", metalness: 0.8, roughness: 0.3 }), ND * DS); scene.add(dMesh);
    const dPaths = Array.from({ length: ND }, () => {
      const p = [new THREE.Vector3(-4.55, rnd(-1.9, 1.9), rnd(-1.2, 1.2))];
      for (let s = 1; s < DS; s++) p.push(p[s - 1].clone().add(new THREE.Vector3(0.21, rnd(-0.12, 0.12), rnd(-0.12, 0.12))));
      return p;
    });
    // wire
    const wp = [[-4.7, 2.3], [-4.7, 3.4], [4.7, 3.4], [4.7, 2.3]].map(([x, y]) => new THREE.Vector3(x, y, 0));
    const wire = new THREE.CurvePath(); for (let i = 0; i < 3; i++) wire.add(new THREE.LineCurve3(wp[i], wp[i + 1]));
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(wire, 80, 0.045, 8, false), new THREE.MeshStandardMaterial({ color: "#c88033", metalness: 0.6, roughness: 0.3 })));
    const NE = 22, eU = Array.from({ length: NE }, (_, i) => i / NE);
    const eMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.1, 8, 6), new THREE.MeshBasicMaterial({ color: C.sky }), NE); scene.add(eMesh);
    // labels
    const L = (s, x, y, z, o = {}) => { const sp = label3d(THREE, s, { size: 0.34, ...o }); sp.position.set(x, y, z); scene.add(sp); return sp; };
    const gLab = L("graphite anode (LiC₆)", -2.85, -2.75, 1.7);
    L("layered oxide cathode (NMC)", 2.85, -2.75, 1.7);
    L("separator", 0, 2.6, 1.6, { color: C.dim });
    const seiLab = L("SEI", -1.05, 2.45, 1.4, { color: C.leaf });
    let loadLab = null;

    // lithium sites and ions
    const aSitesG = [], aSitesM = [], cSites = [];
    for (let g = 0; g < 5; g++) for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) {
      aSitesG.push(new THREE.Vector3(-4.1 + i * 0.85, YS[g], -0.7 + j * 1.4));
      cSites.push(new THREE.Vector3(1.45 + i * 0.85, YS[g], -0.7 + j * 1.4));
      aSitesM.push(new THREE.Vector3(-4.45, YS[g] + (j - 0.5) * 0.35, -1.05 + i * 0.7));
    }
    const li = Array.from({ length: N }, (_, i) => ({ side: 0, site: i, from: null, to: null, u: 0, wob: rnd(0, 6) }));
    const occ = { a: new Set(), c: new Set() };
    function assign() {
      occ.a.clear(); occ.c.clear(); const na = Math.round(soc * N);
      li.forEach((o, i) => { o.u = 0; o.from = o.to = null; if (i < na) { o.side = 0; o.site = i; occ.a.add(i); } else { o.side = 1; o.site = i - na; occ.c.add(i - na); } });
    }
    assign();
    const free = set => { const opts = []; for (let k = 0; k < 40; k++) if (!set.has(k)) opts.push(k); return opts[Math.floor(Math.random() * opts.length)]; };
    const siteP = (side, k) => (side === 0 ? (metal ? aSitesM : aSitesG)[k] : cSites[k]);
    const liMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.16, 14, 10), new THREE.MeshStandardMaterial({ color: ELEM.Li.c, emissive: "#5a2a80", roughness: 0.3 }), N);
    scene.add(liMesh);

    const read = ui.readout();
    ui.toggle(["Discharge (power a phone)", "Charge", "Rest"], i => {
      mode = i; loadLab = (() => { if (loadLab) { scene.remove(loadLab); loadLab.material.map.dispose(); loadLab.material.dispose(); } return L(["load: phone 💡", "charger 🔌", "open circuit"][i], 0, 3.4, 0.3, { color: C.gold }); })();
    });
    ui.slider("C-rate", 0.2, 4, 0.1, 1, v => { rate = v; return v.toFixed(1) + "C"; });
    ui.toggle(["Graphite anode", "Lithium-metal anode"], i => { metal = i === 1; graphite.visible = !metal; gLab.visible = !metal; seiLab.visible = !metal; assign(); });
    ui.button("New cell", () => { dend = 0; dead = 0; soc = 0.9; assign(); });

    const volt = s => 3.55 + 0.65 * s - 0.55 * Math.exp(-s / 0.06);
    const q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1), tmp = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3();
    let readT = 0;
    return (t, dt) => {
      if (reduced) dt *= 0.4;
      const dir = mode === 0 ? -1 : mode === 1 ? 1 : 0;
      soc = clamp(soc + dir * rate * 0.035 * dt, 0, 1);
      const stopped = (dir < 0 && soc <= 0) || (dir > 0 && soc >= 1);
      // count lithium on the anode side (including those travelling there)
      const towardA = li.filter(o => (o.to ? o.to.side === 0 : o.side === 0)).length, target = Math.round(soc * N);
      if (towardA < target) {
        const c = li.find(o => !o.to && o.side === 1); if (c) { const k = free(occ.a); if (k !== undefined) { occ.c.delete(c.site); occ.a.add(k); c.from = { side: 1, site: c.site }; c.to = { side: 0, site: k }; c.u = 0; } }
      } else if (towardA > target) {
        const c = li.find(o => !o.to && o.side === 0); if (c) { const k = free(occ.c); if (k !== undefined) { occ.a.delete(c.site); occ.c.add(k); c.from = { side: 0, site: c.site }; c.to = { side: 1, site: k }; c.u = 0; } }
      }
      li.forEach((o, i) => {
        if (o.to) {
          o.u += dt * (0.45 + rate * 0.18);
          const A = siteP(o.from.side, o.from.site), B = siteP(o.to.side, o.to.site);
          const ex = o.from.side === 0 ? -1.0 : 1.0, ix = o.to.side === 0 ? -1.0 : 1.0;
          if (o.u < 0.3) tmp.lerpVectors(A, a.set(ex, A.y, A.z), o.u / 0.3);
          else if (o.u < 0.7) { const f = (o.u - 0.3) / 0.4; tmp.lerpVectors(a.set(ex, A.y, A.z), b.set(ix, B.y, B.z), f); tmp.y += Math.sin(f * Math.PI) * 0.4 * Math.sin(o.wob); }
          else tmp.lerpVectors(b.set(ix, B.y, B.z), B, Math.min(1, (o.u - 0.7) / 0.3));
          if (o.u >= 1) { o.side = o.to.side; o.site = o.to.site; o.to = o.from = null; }
        } else tmp.copy(siteP(o.side, o.site)).addScalar(Math.sin(t * 4 + o.wob) * 0.02);
        m4.compose(tmp, q, one); liMesh.setMatrixAt(i, m4);
      });
      liMesh.instanceMatrix.needsUpdate = true;
      // electrons in the external circuit: anode to cathode on discharge, reverse on charge
      const espd = stopped || !dir ? 0 : 0.05 * rate;
      for (let i = 0; i < NE; i++) { eU[i] = (eU[i] - dir * espd * dt + 1) % 1; wire.getPointAt(eU[i], tmp); m4.compose(tmp, q, one); eMesh.setMatrixAt(i, m4); }
      eMesh.instanceMatrix.needsUpdate = true;
      // lithium plating: fast charging, high state of charge, or a bare lithium-metal anode
      if (dir > 0 && !stopped) {
        const g = metal ? 0.012 * rate * rate : (soc > 0.75 && rate > 2 ? 0.01 * (rate - 2) : 0);
        dend = clamp(dend + g * dt, 0, 1); dead = Math.max(dead, dend * 0.55);
      } else if (dir < 0 && !stopped) dend = Math.max(dead, dend - 0.01 * rate * dt);
      let di = 0;
      dPaths.forEach((p, k) => {
        const len = Math.floor(dend * DS * (0.6 + 0.4 * ((k * 37) % 10) / 10));
        for (let s = 0; s < DS; s++) { m4.compose(p[s], q, tmp.setScalar(s < len ? 1 - s / (DS * 1.6) : 0)); dMesh.setMatrixAt(di++, m4); }
      });
      dMesh.instanceMatrix.needsUpdate = true;
      sei.material.opacity = metal ? 0 : 0.18 + 0.05 * Math.sin(t * 2);
      readT -= dt;
      if (readT <= 0) {
        readT = 0.15;
        const V = volt(soc) + (metal ? 0.1 : 0) + (dir ? dir * 0.06 * rate : 0), short = dend > 0.85;
        read.innerHTML = `<i style="background:${ELEM.Li.c}"></i>State of charge <b>${(soc * 100).toFixed(0)}%</b> · cell ≈ <b>${V.toFixed(2)} V</b> (illustrative graphite/NMC curve) · ` +
          (metal ? `Li plated on the copper current collector. ` : `anode ≈ Li<sub>${soc.toFixed(2)}</sub>C₆, cathode ≈ Li<sub>${(1 - soc * 0.5).toFixed(2)}</sub>MO₂. `) +
          (dir > 0 ? "Charging: Li⁺ de-intercalates from the oxide, crosses the electrolyte and slides between graphene layers while electrons are pushed round the wire. " : dir < 0 ? "Discharging: Li⁺ leaves the graphite and re-inserts into the oxide; electrons do work in the external circuit. " : "Resting. ") +
          (dend > 0.02 ? `<span style="color:${short ? C.coral : C.gold}">Lithium plating / dendrites: ${(dend * 100).toFixed(0)}%${short ? ", close to piercing the separator (short-circuit risk)!" : ". Some becomes 'dead lithium' that never comes back."}</span>` : "");
      }
    };
  }, { cam: [1.5, 2.2, 14] });
}

export default {
  id: "electrochemistry",
  num: 10,
  title: "Electrochemistry & batteries",
  icon: "🔋",
  hook: "Push a copper coin and a zinc nail into a lemon and you can make electricity. Where does it come from?",
  analogy: "Electrons are like water held up high in a tank. Some metals hold their electrons on a high shelf and others on a low one. Connect them with a wire and the electrons tumble downhill from one to the other, and that tumbling flow is an electric current you can use.",
  levels: {
    explorer: {
      title: "A tug of war for electrons",
      body: [
        "Every metal is made of atoms, and every atom has tiny charged bits called <b>electrons</b> on the outside. Some metals, like zinc and magnesium, let go of their electrons quite easily. Others, like copper and silver, hold on to theirs tightly.",
        "Put two different metals into something wet and salty or sour, like a lemon, and join them with a wire. The metal that lets go more easily pushes its electrons through the wire to the other metal. A flow of electrons through a wire is an <b>electric current</b>, and it can light a small bulb or run a clock. A lemon with a zinc nail and a copper coin gives just under 1 volt. Line up a few lemons and you can power a little LED.",
        "Every battery in your toys and phone works this way: two different materials, something in between that lets charged particles move, and a path for electrons outside. When the chemicals inside are used up, the battery is flat. A rechargeable battery can be pushed backwards with a charger, ready to go again.",
        "The same electron tug of war happens without any wire. When iron sits in damp air, the oxygen pulls electrons away from the iron and the iron slowly turns into crumbly orange-brown rust. That is why bikes left in the rain go rusty and why ships carry blocks of zinc: the zinc gives up its electrons first and protects the steel.",
      ],
      key: [["Electron", "a tiny charged bit on the outside of every atom"], ["Electric current", "electrons flowing through a wire"], ["Battery", "two different materials that push electrons through a wire"], ["Volt", "how hard the electrons are being pushed"], ["Rusting", "iron losing electrons to oxygen and water"]],
      try: "Choose a metal for each beaker and watch which way the blue electrons flow, then try to find the pair that gives the biggest voltage.",
      quiz: [
        { q: "In a lemon battery, what flows through the wire?", a: ["Lemon juice", "Electrons", "Air"], c: 1, why: "Electrons move through the wire from the zinc to the copper." },
        { q: "Why do you need two different metals?", a: ["One metal must let go of electrons more easily than the other", "So the battery looks nicer", "Because one metal is always magnetic"], c: 0, why: "The difference between how tightly the metals hold electrons is what pushes the current." },
        { q: "What does iron need to rust?", a: ["Only sunlight", "Only heat", "Oxygen and water"], c: 2, why: "Rusting needs both oxygen and water; the oxygen takes electrons from the iron." },
      ],
    },
    builder: {
      title: "Oxidation, reduction and the reactivity series",
      body: [
        "Electrochemistry is about reactions where electrons move from one substance to another, called <b>redox</b> reactions. Remember <b>OIL RIG</b>: Oxidation Is Loss of electrons, Reduction Is Gain. They always happen together: if one atom loses electrons, another must gain them.",
        "In a simple cell, zinc dips in zinc sulfate and copper dips in copper sulfate, joined by a wire and a <b>salt bridge</b>. Zinc is oxidised at the <b>anode</b>: Zn → Zn²⁺ + 2e⁻. The electrons travel through the wire to copper, the <b>cathode</b>, where copper ions are reduced: Cu²⁺ + 2e⁻ → Cu. The salt bridge lets ions drift between the beakers so charge does not build up. Over time the zinc electrode wears away and copper builds up on the cathode.",
        "Which way the electrons go follows the <b>reactivity series</b>: potassium, sodium, calcium, magnesium, aluminium, (carbon), zinc, iron, (hydrogen), copper, silver, gold. A more reactive metal loses electrons more readily. The further apart two metals are, the bigger the voltage. Worked example: using standard electrode potentials, copper is +0.34 V and zinc is −0.76 V, so the cell gives 0.34 − (−0.76) = 1.10 V.",
        "<b>Electrolysis</b> runs this backwards: electricity forces a reaction that would not happen by itself. Melt lead bromide and pass a current: lead forms at the negative electrode and brown bromine at the positive one. Electrolysis of brine makes chlorine, hydrogen and sodium hydroxide, and electrolysis of molten aluminium oxide is how all new aluminium is made. Rusting is also redox: 4Fe + 3O₂ + 2xH₂O → 2Fe₂O₃·xH₂O, and zinc coating (galvanising) protects iron because zinc is oxidised first.",
      ],
      key: [["Oxidation", "loss of electrons (OIL)"], ["Reduction", "gain of electrons (RIG)"], ["Anode / cathode", "where oxidation / reduction happen"], ["Salt bridge", "lets ions flow to keep both beakers neutral"], ["Electrolysis", "using electricity to drive a reaction that would not go by itself"]],
      try: "Set up zinc and copper, read the two half-equations, then swap in magnesium and silver and check the voltage against E°(cathode) − E°(anode).",
      quiz: [
        { q: "In Zn + Cu²⁺ → Zn²⁺ + Cu, which species is oxidised?", a: ["Cu²⁺", "Cu", "Zn", "Zn²⁺"], c: 2, why: "Zinc loses two electrons, so it is oxidised (OIL)." },
        { q: "A cell uses silver (+0.80 V) and iron (−0.44 V). What is its voltage?", a: ["0.36 V", "1.24 V", "−1.24 V"], c: 1, why: "E°cell = 0.80 − (−0.44) = 1.24 V." },
        { q: "In the electrolysis of molten lead bromide, what forms at the negative electrode?", a: ["Lead", "Bromine", "Hydrogen"], c: 0, why: "Pb²⁺ ions are attracted to the negative electrode and gain electrons to form lead." },
      ],
    },
    scholar: {
      title: "Electrode potentials, free energy and the Nernst equation",
      body: [
        "A half-cell potential cannot be measured alone, so all are referenced to the <b>standard hydrogen electrode</b> (SHE: Pt | H₂(1 bar) | H⁺(a = 1)), defined as 0 V at every temperature. Standard reduction potentials E° are tabulated for unit activities at 298 K. For a galvanic cell, E°cell = E°(cathode) − E°(anode), both written as reductions. The cell notation for the Daniell cell is Zn(s) | Zn²⁺(aq) || Cu²⁺(aq) | Cu(s), with E°cell = 1.10 V.",
        "Cell potential is the electrical face of the Gibbs energy: ΔG = −nFE, where n is the number of electrons transferred and F = 96 485 C/mol. A positive E means a spontaneous reaction. Since ΔG° = −RT ln K, E° = (RT/nF) ln K. For the Daniell cell, ΔG° = −2 × 96 485 × 1.10 ≈ −212 kJ/mol and log K = 2 × 1.10/0.0592 ≈ 37, so the reaction goes essentially to completion. Note that E° is intensive: doubling the equation doubles n and ΔG but not E.",
        "Away from standard conditions the <b>Nernst equation</b> applies: E = E° − (RT/nF) ln Q, which at 298 K is E = E° − (0.0592 V/n) log₁₀ Q. Diluting the anode's ions or concentrating the cathode's raises E. A <b>concentration cell</b>, with the same metal on both sides, has E° = 0 and runs only because of the concentration difference; as the cell discharges Q approaches K and E falls to zero. Nernst behaviour underlies the pH electrode (about 59 mV per pH unit) and membrane potentials in nerve cells.",
        "Real cells deviate from these ideals. Concentrations should be activities (Debye–Hückel corrections matter above about 0.01 M), the salt bridge adds a small liquid junction potential, and drawing current costs extra voltage through ohmic resistance and <b>overpotential</b>. The current–overpotential relation is described by the Butler–Volmer equation, i = i₀[exp(αₐFη/RT) − exp(−α꜀Fη/RT)], where the exchange current density i₀ captures how fast the electrode kinetics are. Thermodynamics says whether a cell can work; kinetics says how much power it delivers.",
      ],
      key: [["E°cell", "E°(cathode) − E°(anode), both as reduction potentials"], ["ΔG = −nFE", "links cell voltage to Gibbs energy"], ["Nernst equation", "E = E° − (RT/nF) ln Q"], ["Faraday constant", "F = 96 485 C per mole of electrons"], ["Overpotential", "extra voltage needed to drive current at a finite rate"]],
      try: "Keep zinc and copper, drop the right-hand Cu²⁺ concentration to 10⁻⁴ M and check that E falls by (0.0592/2) × 4 ≈ 0.12 V; then build a Cu|Cu concentration cell.",
      quiz: [
        { q: "What is ΔG° for a cell with n = 2 and E° = 1.10 V?", a: ["−106 kJ/mol", "+212 kJ/mol", "−2.2 kJ/mol", "−212 kJ/mol"], c: 3, why: "ΔG° = −nFE° = −2 × 96 485 × 1.10 J/mol ≈ −212 kJ/mol." },
        { q: "In a Daniell cell at 298 K, [Zn²⁺] = 1 M and [Cu²⁺] = 0.01 M. What is E?", a: ["1.04 V", "1.16 V", "1.10 V"], c: 0, why: "Q = 1/0.01 = 100; E = 1.10 − (0.0592/2) × 2 ≈ 1.04 V." },
        { q: "Why does a concentration cell eventually stop?", a: ["The electrodes dissolve completely", "The concentrations become equal, so Q = K = 1 and E = 0", "The salt bridge freezes", "E° changes sign"], c: 1, why: "With E° = 0, E = −(RT/nF) ln Q falls to zero when Q = 1." },
      ],
    },
    frontier: {
      title: "Inside the lithium-ion era and what comes next",
      body: [
        "A lithium-ion cell is a <b>rocking chair</b>: Li⁺ shuttles between two host lattices while electrons take the external route. On charge, Li⁺ leaves a layered oxide such as LiCoO₂ or NMC (LiNiₓMnᵧCo₂O₂) or olivine LiFePO₄, and intercalates between graphene sheets to form up to LiC₆ (372 mAh/g theoretical). On the first cycles the electrolyte (LiPF₆ in ethylene carbonate based solvents) is reduced at the graphite surface, forming the <b>solid electrolyte interphase</b> (SEI): a nanometres-thick film that conducts Li⁺ but blocks electrons. A good SEI makes thousands of cycles possible; its growth slowly consumes lithium and is a main cause of capacity fade. Whittingham, Goodenough and Yoshino shared the 2019 Nobel Prize in Chemistry for this chemistry.",
        "<b>Lithium metal</b> anodes (3860 mAh/g) promise much higher energy, but lithium tends to plate unevenly into whiskers and <b>dendrites</b>, which crack the SEI, strand electrically isolated 'dead lithium' and can pierce the separator. Graphite can plate lithium too when charged fast or cold. Strategies include localised high-concentration electrolytes, artificial interphases and <b>solid-state</b> designs. Sulfide electrolytes such as Li₁₀GeP₂S₁₂ (Kamaya and coworkers, 2011) and the argyrodites Li₆PS₅X rival liquid conductivities, while garnet oxides such as LLZO are more stable; companies including Toyota, Samsung SDI and QuantumScape are pursuing these cells. The hard problems are interfaces: contact loss as electrodes breathe, the need for stack pressure, and dendrites that still grow along grain boundaries and voids.",
        "<b>Sodium-ion</b> batteries swap scarce lithium for abundant sodium. Na⁺ barely intercalates into graphite, so hard carbon anodes are used with Prussian blue analogue, layered oxide or polyanion cathodes. CATL announced its first sodium-ion cell in 2021 and a second generation in 2025, and sodium-ion packs are entering small cars and grid storage, mainly in China. Energy density is lower than lithium-ion, but cost, low-temperature performance and safety are attractive.",
        "Electrochemistry also makes fuels. <b>Green hydrogen</b> comes from water electrolysis powered by renewables: thermodynamically 1.23 V, in practice 1.7 to 2 V because of the sluggish four-electron oxygen evolution reaction. Alkaline electrolysers are mature; proton exchange membrane (PEM) units respond quickly but use iridium, one of the rarest metals; solid oxide cells run at 700 to 850 °C with higher efficiency; anion exchange membrane designs aim to avoid platinum-group metals. Researchers are still debating how fast costs can fall and which catalysts will be durable enough at scale.",
      ],
      key: [["Intercalation", "reversible insertion of ions between layers of a host lattice"], ["SEI", "passivating film from electrolyte reduction; conducts Li⁺, blocks electrons"], ["Dendrite", "branching lithium deposit that can short a cell"], ["Solid-state battery", "uses a solid ion conductor instead of a liquid electrolyte"], ["PEM electrolyser", "splits water across a proton-conducting membrane, using iridium and platinum catalysts"]],
      try: "Discharge and charge the cell and follow Li⁺ between graphite and oxide, then switch to a lithium-metal anode and fast-charge at 3C to watch dendrites grow toward the separator.",
      quiz: [
        { q: "What does the SEI layer on graphite do?", a: ["Conducts electrons into the electrolyte", "Lets Li⁺ through but blocks electrons, stopping further electrolyte breakdown", "Stores most of the cell's lithium", "Acts as the cathode"], c: 1, why: "The SEI is an ionic conductor and electronic insulator, which passivates the anode." },
        { q: "Why do sodium-ion cells usually use hard carbon rather than graphite?", a: ["Graphite is too expensive", "Hard carbon is a better electron conductor", "Na⁺ barely intercalates into graphite"], c: 2, why: "Sodium forms very little graphite intercalation compound, so disordered hard carbon is used." },
        { q: "Why do real water electrolysers need well above 1.23 V?", a: ["Overpotentials, especially for oxygen evolution, plus resistance", "Water's E° changes with the weather", "Hydrogen gas blocks the membrane"], c: 0, why: "Kinetic overpotentials (mainly the oxygen evolution reaction) and ohmic losses add to the thermodynamic 1.23 V." },
      ],
    },
  },
  sources: [
    ["OpenStax Chemistry 2e: Electrode and cell potentials", "https://openstax.org/books/chemistry-2e/pages/17-3-electrode-and-cell-potentials"],
    ["OpenStax Chemistry 2e: Potential, free energy and equilibrium", "https://openstax.org/books/chemistry-2e/pages/17-4-potential-free-energy-and-equilibrium"],
    ["Nobel Prize in Chemistry 2019: Lithium-ion batteries", "https://www.nobelprize.org/prizes/chemistry/2019/summary/"],
    ["Goodenough & Park (2013) The Li-ion rechargeable battery: a perspective, JACS", "https://pubs.acs.org/doi/10.1021/ja3091438"],
    ["Janek & Zeier (2016) A solid future for battery development, Nature Energy", "https://www.nature.com/articles/nenergy2016141"],
  ],
  model(host, level) {
    return level === "frontier" ? liIon(host) : galvanic(host, level);
  },
};
