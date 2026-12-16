import { stage3d, C, clamp } from "../kit.js";

// ───────────────────────── Model: launch a satellite around Earth (3D orbit sandbox)
// Physical units inside: km, km/s, s. Scene unit = 5000 km. Motion lies in the x-z plane.
const GM = 398600.4418, RE = 6371, U = 5000, CLIGHT = 299792.458;

function orbit(host, level) {
  return stage3d(host, api => {
    const { THREE, scene, camera, controls, ui } = api;
    controls.autoRotate = false;
    camera.position.set(0, 11, 8);

    // sky
    const sp = new Float32Array(600);
    for (let i = 0; i < 200; i++) { const a = Math.random() * 6.283, b = Math.acos(2 * Math.random() - 1), r = 90; sp[3 * i] = r * Math.sin(b) * Math.cos(a); sp[3 * i + 1] = r * Math.cos(b); sp[3 * i + 2] = r * Math.sin(b) * Math.sin(a); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(sp, 3));
    scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: "#f3ece0", size: 0.5, sizeAttenuation: false, transparent: true, opacity: 0.5 })));

    // Earth
    const earth = new THREE.Mesh(new THREE.SphereGeometry(RE / U, 40, 28), new THREE.MeshStandardMaterial({ color: "#3d78b8", emissive: "#0c2a55", roughness: 0.8 }));
    scene.add(earth);
    const glow = new THREE.Mesh(new THREE.SphereGeometry(RE / U * 1.12, 32, 20), new THREE.MeshBasicMaterial({ color: "#6fd3ff", transparent: true, opacity: 0.12, side: THREE.BackSide }));
    scene.add(glow);
    // continents-ish blobs so the spin is visible
    const land = new THREE.Group();
    for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.34 + 0.12 * (i % 3), 10, 8), new THREE.MeshStandardMaterial({ color: "#5bb36b", roughness: 1 })); const a = i * 0.9, el = (i % 4 - 1.5) * 0.45; b.scale.set(1, 1, 0.25); b.position.set(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el)).multiplyScalar(RE / U * 0.99); b.lookAt(b.position.clone().multiplyScalar(2)); land.add(b); }
    scene.add(land);

    // satellite, start ring, velocity arrow
    const sat = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), new THREE.MeshBasicMaterial({ color: C.gold }));
    scene.add(sat);
    const satGlow = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), new THREE.MeshBasicMaterial({ color: C.gold, transparent: true, opacity: 0.22 }));
    sat.add(satGlow);
    const ring = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: "#f3ece0", transparent: true, opacity: 0.22 }));
    scene.add(ring);
    const arrowH = new THREE.ArrowHelper(new THREE.Vector3(0, 0, 1), new THREE.Vector3(), 1, 0xff9ec7, 0.25, 0.14);
    arrowH.visible = level >= 1; scene.add(arrowH);

    // trail
    const NT = 1600; const tp = new Float32Array(NT * 3); let tn = 0;
    const tg = new THREE.BufferGeometry(); tg.setAttribute("position", new THREE.BufferAttribute(tp, 3)); tg.setDrawRange(0, 0);
    const tm = new THREE.LineBasicMaterial({ color: C.lilac });
    scene.add(new THREE.Line(tg, tm));

    // equal-area wedges (level 2+): triangles focus - p_i - p_i+1, one per equal time step
    const NW = 22; const wp = new Float32Array(NW * 9), wc = new Float32Array(NW * 9);
    const wg = new THREE.BufferGeometry(); wg.setAttribute("position", new THREE.BufferAttribute(wp, 3)); wg.setAttribute("color", new THREE.BufferAttribute(wc, 3)); wg.setDrawRange(0, 0);
    const wedge = new THREE.Mesh(wg, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false }));
    wedge.visible = level >= 2; scene.add(wedge);
    const fan = []; // {x,z} km at equal time steps
    const colA = new THREE.Color(C.sky), colB = new THREE.Color(C.coral);

    // periapsis markers (level 3)
    const marks = [];
    for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshBasicMaterial({ color: C.coral })); m.visible = false; scene.add(m); marks.push(m); }
    let markI = 0;

    // state
    let speed = [8.2, 6.9, 7.8, 7.6][level], alt = 2000, grLog = 7.4;
    let x = 0, z = 0, vx = 0, vz = 0, simT = 0, nextTrail = 0, nextFan = 0, TS = 700, r0 = RE + alt;
    let status = "flying", hold = 0, cls = "ellipse";
    let rp1 = 0, rp2 = 0, ap1 = 0, lastPeri = null, prec = null, precPred = 0;
    const FAN_DT = 240, TRAIL_DT = 60, RMAX = 80000;

    const setRing = () => { const pts = []; for (let i = 0; i <= 120; i++) { const a = i / 120 * 6.2832; pts.push(new THREE.Vector3(Math.cos(a) * r0 / U, 0, Math.sin(a) * r0 / U)); } ring.geometry.setFromPoints(pts); };
    const vc = () => Math.sqrt(GM / r0);
    const acc = (px, pz, qx, qz) => {
      const r2 = px * px + pz * pz, r = Math.sqrt(r2), k = -GM / (r2 * r);
      let ax = k * px, az = k * pz;
      if (level >= 3) { const hh = px * qz - pz * qx, g = 3 * GM * hh * hh * Math.pow(10, grLog) / (CLIGHT * CLIGHT * r2 * r2 * r); ax -= g * px; az -= g * pz; }
      return [ax, az];
    };
    const launch = () => {
      r0 = RE + alt; setRing();
      x = r0; z = 0; vx = 0; vz = speed; simT = 0; nextTrail = 0; nextFan = 0; tn = 0; fan.length = 0; wg.setDrawRange(0, 0);
      TS = 700 * Math.pow(r0 / 6771, 1.5); status = "flying"; hold = 0; lastPeri = null; prec = null;
      const eps = speed * speed / 2 - GM / r0, e = Math.abs((speed * speed * r0 / GM) - 1);
      cls = eps >= 0 ? "escape" : (e < 0.03 ? "circle" : "ellipse");
      tm.color.set(cls === "escape" ? C.coral : cls === "circle" ? C.leaf : C.lilac);
      rp1 = rp2 = r0; ap1 = 0; marks.forEach(m => { m.visible = false; });
      pushTrail(); pushFan();
    };
    function pushTrail() {
      if (tn >= NT) { tp.copyWithin(0, 3 * 200, 3 * NT); tn -= 200; }
      tp[3 * tn] = x / U; tp[3 * tn + 1] = 0; tp[3 * tn + 2] = z / U; tn++;
      tg.attributes.position.needsUpdate = true; tg.setDrawRange(0, tn);
    }
    function pushFan() { fan.push({ x, z }); if (fan.length > NW + 1) fan.shift(); }
    const wrap = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };

    const slSpeed = ui.slider("Launch speed", 2, 14, 0.01, speed, v => { speed = v; launch(); return `${v.toFixed(2)} km/s`; });
    if (level >= 1) ui.slider("Launch altitude", 300, 20000, 100, alt, v => { alt = v; launch(); return `${v.toFixed(0)} km`; });
    if (level >= 3) ui.slider("GR strength (10^n times real)", 0, 8, 0.1, grLog, v => { grLog = v; launch(); return `10^${v.toFixed(1)}`; });
    ui.button("Circular", () => slSpeed.set(Math.round(vc() * 100) / 100));
    ui.button("Escape", () => slSpeed.set(Math.round(vc() * Math.SQRT2 * 100) / 100 + 0.05));
    ui.button("Launch again", launch);
    const read = ui.readout();
    launch();

    return (t, dt) => {
      earth.rotation.y += dt * 0.15; land.rotation.y += dt * 0.15;
      if (status !== "flying") { hold -= dt; if (hold < 0) launch(); }
      else {
        const total = Math.min(dt, 0.05) * TS, n = Math.ceil(total / 2), h = total / n;
        for (let i = 0; i < n && status === "flying"; i++) {
          const [a0x, a0z] = acc(x, z, vx, vz);
          x += vx * h + 0.5 * a0x * h * h; z += vz * h + 0.5 * a0z * h * h;
          const [a1x, a1z] = acc(x, z, vx + a0x * h, vz + a0z * h);
          vx += 0.5 * (a0x + a1x) * h; vz += 0.5 * (a0z + a1z) * h; simT += h;
          const r = Math.hypot(x, z);
          if (r < RE) { status = "crash"; hold = 1.8; break; }
          if (r > RMAX) { status = "gone"; hold = 1.2; break; }
          while (simT >= nextTrail) { pushTrail(); nextTrail += TRAIL_DT; }
          while (simT >= nextFan) { pushFan(); nextFan += FAN_DT; }
          // periapsis detection for precession
          if (rp1 < rp2 && rp1 < r && simT > 100) {
            const ang = ap1, sg = Math.sign(x * vz - z * vx) || 1;
            if (level >= 3) {
              if (lastPeri !== null) prec = wrap(ang - lastPeri) * sg;
              lastPeri = ang;
              const m = marks[markI++ % marks.length]; m.visible = true; m.position.set(Math.cos(ang) * rp1 / U, 0, Math.sin(ang) * rp1 / U);
            }
          }
          rp2 = rp1; rp1 = r; ap1 = Math.atan2(z, x);
        }
      }
      sat.position.set(x / U, 0, z / U);
      sat.visible = status !== "crash";

      // equal-area wedges
      if (level >= 2 && fan.length > 1) {
        let k = 0;
        const pts = fan.slice(); pts.push({ x, z });
        for (let i = 0; i < pts.length - 1; i++) {
          const c = (i + (fan.length > NW ? 0 : 0)) % 2 ? colA : colB, a = pts[i], b = pts[i + 1];
          const o = k * 9; wp.set([0, 0, 0, a.x / U, 0, a.z / U, b.x / U, 0, b.z / U], o);
          for (let j = 0; j < 3; j++) wc.set([c.r, c.g, c.b], o + 3 * j); k++;
        }
        wg.attributes.position.needsUpdate = true; wg.attributes.color.needsUpdate = true; wg.setDrawRange(0, k * 3);
      }

      // velocity arrow
      const v2 = vx * vx + vz * vz, v = Math.sqrt(v2), r = Math.hypot(x, z);
      if (level >= 1 && v > 0 && status === "flying") { arrowH.visible = true; arrowH.position.set(x / U, 0, z / U); arrowH.setDirection(new THREE.Vector3(vx / v, 0, vz / v)); arrowH.setLength(clamp(v * 0.14, 0.3, 2.2), 0.25, 0.14); } else arrowH.visible = false;

      // readout
      const eps = v2 / 2 - GM / r, hh = x * vz - z * vx;
      const a = eps < 0 ? -GM / (2 * eps) : Infinity, T = eps < 0 ? 2 * Math.PI * Math.sqrt(a * a * a / GM) : 0;
      const e = eps < 0 ? Math.sqrt(Math.max(0, 1 - hh * hh / GM / a)) : 0;
      if (level === 0) {
        read.textContent = status === "crash" ? "Too slow! The satellite falls back and hits the Earth."
          : status === "gone" ? "Gone for good! It was fast enough to escape Earth's pull."
          : cls === "circle" ? "A perfect circle! It keeps falling toward Earth but keeps missing it."
          : cls === "escape" ? "Fast enough to escape. It will never come back."
          : "An egg-shaped orbit: fast and close, slow and far away.";
      } else if (level === 1) {
        const g = GM / (r * r) * 1000;
        read.textContent = (status === "crash" ? "CRASH. " : status === "gone" ? "ESCAPED. " : "") +
          `speed ${v.toFixed(2)} km/s (circular here ${Math.sqrt(GM / r).toFixed(2)}, escape ${Math.sqrt(2 * GM / r).toFixed(2)}), height ${(r - RE).toFixed(0)} km, g = ${g.toFixed(2)} m/s², ` +
          (eps < 0 ? `period ${(T / 60).toFixed(0)} min` : "no period: open path");
      } else if (level === 2) {
        const ke = v2 / 2, pe = -GM / r;
        read.textContent = (status === "crash" ? "CRASH. " : status === "gone" ? "ESCAPED. " : "") +
          `area rate ½|r×v| = ${(Math.abs(hh) / 2 / 1e6).toFixed(3)} million km²/s (constant). ` +
          (eps < 0 ? `a = ${a.toFixed(0)} km, e = ${e.toFixed(2)}, T²/a³ = ${(T * T / (a * a * a)).toFixed(4)} s²/km³ (4π²/GM = ${(4 * Math.PI * Math.PI / GM).toFixed(4)}). ` : "E ≥ 0: not bound. ") +
          `KE ${ke.toFixed(1)} + PE ${pe.toFixed(1)} = E ${eps.toFixed(1)} MJ/kg`;
      } else {
        const pr = prec === null ? "waiting for two periapses…" : `${(prec * 180 / Math.PI).toFixed(1)}° per orbit`;
        const pred = eps < 0 ? (6 * Math.PI * GM * Math.pow(10, grLog) / (CLIGHT * CLIGHT * a * (1 - e * e))) * 180 / Math.PI : 0;
        read.textContent = (status === "crash" ? "CRASH. " : status === "gone" ? "ESCAPED. " : "") +
          `measured precession ${pr}; formula 6πGM/(c²a(1−e²)) = ${pred.toFixed(1)}° per orbit (exaggerated 10^${grLog.toFixed(1)} times; real value for this orbit is only about 0.0025 arcsec per orbit). E = ${eps.toFixed(1)} MJ/kg`;
      }
    };
  }, { cam: [0, 11, 8] });
}

export default {
  id: "gravity", n: 3, color: "#c9a7ff",
  title: "Gravity & orbits",
  short: "Gravity",
  hook: "The Moon is falling toward you right now, and it will never land. Why?",
  edge: ["dark-matter"],
  levels: {
    explorer: {
      big: "Gravity is a pull between everything that has weight, and an orbit is what happens when something falls around a planet instead of into it.",
      analogy: "Throw a ball. It lands nearby. Throw it harder and it lands farther. Now imagine throwing it so hard that the ground curves away beneath it as fast as it drops. The ball keeps falling and never lands. That is an orbit.",
      story: [
        "Drop a pencil and it falls. The Earth pulls it down. That pull is called gravity, and it is not just Earth's trick. Every object pulls on every other object. You pull on the Earth too, just far too gently to notice, because the Earth is so heavy.",
        "About 340 years ago, Isaac Newton had a big idea. The same pull that drops an apple also keeps the Moon circling the Earth. Imagine a very tall mountain and a cannon on top. A weak shot lands close. A faster shot lands far away. A shot that is fast enough goes all the way around the world and comes back behind the cannon. The cannonball is falling the whole time. It just keeps missing the ground.",
        "That is what the International Space Station does. It is not floating because gravity is switched off up there. Gravity is still almost as strong as on the ground. The astronauts feel weightless because they and the station fall together. The station moves sideways at about 7.7 kilometres every second, so fast that it circles the Earth in about 90 minutes.",
        "Try the model. A middle speed makes a perfect circle. A bit faster gives an egg-shaped path, called an ellipse, where the satellite zooms past Earth and then slows down far away. Too slow and it crashes. Fast enough and it escapes and never returns. Wow fact: you only need about 11 kilometres per second to leave the Earth for good."
      ],
      key: { label: "Newton's pull, in words", formula: "heavier things → stronger pull   |   farther apart → much weaker pull", note: "Double the distance and the pull gets four times weaker. Double the weight of one object and the pull doubles." },
      tryIt: "Slide the speed until you see a circle, or press the Circular button. Then go a bit faster for an egg shape. Press Escape and watch the satellite leave. Drag the picture to look from other sides.",
      quiz: [
        { q: "Why do astronauts on the space station float?", options: ["There is no gravity in space", "They and the station are falling together around the Earth", "The station is too far away", "Air pushes them up"], answer: 1, why: "Gravity is still strong up there. Everything falls together, so nothing pushes on their feet." },
        { q: "A satellite is launched too slowly. What happens?", options: ["It escapes into space", "It orbits in a perfect circle", "It falls back and hits the Earth", "It stops in mid air"], answer: 2, why: "Not enough sideways speed, so the Earth's pull drags it down." },
        { q: "What does a very fast launch (about 11 km/s or more) do?", options: ["The satellite escapes and never returns", "It circles in a small circle", "It crashes at once", "It slows to a stop"], answer: 0, why: "Above the escape speed, gravity can slow the satellite but never pull it back." },
        { q: "You move twice as far from a planet. How does its pull change?", options: ["Twice as strong", "The same", "Half as strong", "Four times weaker"], answer: 3, why: "The pull gets weaker with the square of the distance: 2 × 2 = 4 times weaker." }
      ]
    },
    builder: {
      big: "Every two masses attract with a force F = G·m₁·m₂ / r². Setting that equal to the force needed for a circle gives the orbital speed v = √(G·M / r).",
      analogy: "Gravity is like a light that gets dimmer with distance: at twice the distance it spreads over four times the area, so you get one quarter of the strength. A satellite is a ball on an invisible string whose pull weakens the farther out you go.",
      story: [
        "Newton's law of gravity says two masses m₁ and m₂ a distance r apart pull on each other with a force F = G · m₁ · m₂ / r². The constant G = 6.674 × 10⁻¹¹ N·m²/kg² is tiny, so you only feel gravity when one of the masses is as big as a planet. Near the surface of the Earth this gives the familiar g = 9.8 m/s². Worked example: a 70 kg person feels a weight of 70 × 9.8 ≈ 686 N. At twice the distance from Earth's centre, the force is only 686 / 4 ≈ 172 N.",
        "Gravity weakens with height, though not by much. At the space station's height, 400 km up, g is still 8.7 m/s², about 89 percent of the value on the ground. Astronauts are weightless because they are in free fall, not because gravity has gone.",
        "For a circular orbit, gravity must supply exactly the force that bends the path into a circle: G·M·m / r² = m·v² / r. Cancel the mass m of the satellite and you get v = √(G·M / r). For the station, r = 6,371 + 400 = 6,771 km, and G·M for Earth is 3.986 × 10⁵ km³/s², so v = √(398,600 / 6,771) ≈ 7.67 km/s. The orbit length is 2π·r ≈ 42,500 km, so one lap takes 42,500 / 7.67 ≈ 5,540 s, about 92 minutes.",
        "To escape completely you need 2 times the kinetic energy of a circular orbit, so v_escape = √2 · v_circular ≈ 1.41 × 7.67 ≈ 10.8 km/s from that height. Between the circular and escape speeds the path is an ellipse. Higher orbits are slower: a satellite at 35,786 km altitude moves at only 3.07 km/s and takes exactly 24 hours, so it hangs over one spot on Earth. That is the geostationary orbit used by TV satellites."
      ],
      key: { label: "Gravity and circular orbit speed", formula: "F = G·m₁·m₂ / r²      v = √(G·M / r)", note: "G is the gravitational constant, M the mass of the planet, r the distance from its centre. v is the speed needed to stay in a circle at that distance." },
      tryIt: "Set the altitude to 400 km, press Circular and read the speed: about 7.67 km/s. Raise the altitude to 20,000 km, press Circular again, and watch the speed drop. Then press Escape and compare with the number shown for 'escape'.",
      quiz: [
        { q: "How does gravity change if the distance between two masses doubles?", options: ["Halves", "Becomes 1/4", "Doubles", "Stays the same"], answer: 1, why: "F ∝ 1/r², so (1/2)² = 1/4." },
        { q: "A satellite orbits at r = 6,771 km where G·M = 398,600 km³/s². What is its circular speed?", options: ["About 0.9 km/s", "About 7.7 km/s", "About 59 km/s", "About 300 km/s"], answer: 1, why: "v = √(398,600 / 6,771) ≈ 7.67 km/s." },
        { q: "How does the escape speed compare with the circular speed at the same height?", options: ["Equal", "Half as big", "√2 ≈ 1.41 times bigger", "10 times bigger"], answer: 2, why: "v_escape = √(2GM/r) = √2 · v_circular." },
        { q: "Why is a geostationary satellite so slow (3.07 km/s)?", options: ["It is heavier", "It is much farther out, where v = √(GM/r) is smaller", "It has no gravity there", "It uses brakes"], answer: 1, why: "Farther out, r is larger, so the circular speed is smaller and the lap takes longer." }
      ]
    },
    scholar: {
      big: "A central inverse-square force conserves angular momentum and energy, which produces Kepler's three laws: conic-section orbits, equal areas in equal times, and T² ∝ a³.",
      analogy: "Think of a skater pulling in her arms: she spins faster. A planet near the Sun speeds up in the same way, because angular momentum L = m·r²·θ̇ is fixed. Energy is a bank account that a bound orbit can never overdraw: it shuttles between kinetic and potential, always totalling −GMm/2a.",
      story: [
        "With force F = −G·M·m r̂ / r², the potential energy is U = −GMm/r. The force is central, so torque is zero and L = r × p is constant. The motion stays in a plane, and in polar coordinates L = m·r²·θ̇. The area swept per second is dA/dt = ½r²θ̇ = L / 2m, constant: that is Kepler's second law. The coloured wedges in the model all have equal area, though they are long and thin near the planet.",
        "Using u = 1/r, the equation of motion becomes the Binet equation u″ + u = GMm²/L², with solution r = p / (1 + e·cos θ), where p = L²/(G M m²). That is a conic section: an ellipse for e < 1, a parabola at e = 1, a hyperbola for e > 1 (Kepler's first law). Total energy E = ½mv² − GMm/r is negative for a bound orbit, and E = −GMm / 2a, where a is the semi-major axis. Rearranged, the vis-viva equation reads v² = GM (2/r − 1/a).",
        "The period follows from the area law: the whole ellipse has area πab, so T = πab / (L/2m). With b = a√(1 − e²) this gives T² = 4π²a³ / GM (Kepler's third law). The readout shows T²/a³ equal to 4π²/GM = 9.9 × 10⁻⁵ s²/km³ for every orbit, whatever its shape. Escape needs E ≥ 0, so v_esc = √(2GM/r). Newton's shell theorem says a uniform sphere pulls as if all its mass sat at the centre, which is why we may treat planets as points.",
        "Two caveats. Real bodies orbit their common centre of mass, so in the two-body problem M is replaced by M + m and m by the reduced mass. And only the inverse-square law (and Hooke's law) makes all bound orbits close: by Bertrand's theorem any small change turns the ellipse into a rosette. General relativity adds just such a change, and in the frontier level the model lets you see it."
      ],
      key: { label: "Vis-viva, Kepler III, energy", formula: "v² = GM(2/r − 1/a)     T² = 4π²a³ / GM     E = −GMm / 2a", note: "a is the semi-major axis, r the present distance, GM the gravitational parameter. Bound orbits have E < 0; E = 0 is the escape threshold." },
      tryIt: "Keep the 2,000 km altitude and launch at 7.8 km/s. Watch the wedges: near the planet they are long and thin, far away short and fat, yet the area rate stays fixed in the readout. Compare KE and PE as they trade places while E stays constant.",
      quiz: [
        { q: "Which quantity is conserved because the gravitational force is central?", options: ["Velocity", "Angular momentum", "Kinetic energy alone", "Acceleration"], answer: 1, why: "A central force exerts no torque, so L = r × p is constant. That gives the area law." },
        { q: "A satellite has semi-major axis 4 times larger than another around the same planet. Its period is…", options: ["4 times longer", "8 times longer", "16 times longer", "2 times longer"], answer: 1, why: "T² ∝ a³, so T ∝ a^(3/2) = 4^(3/2) = 8." },
        { q: "At the periapsis (closest point) of an ellipse, the speed is…", options: ["The lowest", "Equal to the average", "The highest", "Zero"], answer: 2, why: "Constant angular momentum means small r gives large speed (v⊥ = L/mr)." },
        { q: "Total energy of a bound orbit with semi-major axis a is…", options: ["+GMm/2a", "0", "−GMm/2a", "−GMm/a"], answer: 2, why: "E = −GMm/2a. It is negative for every bound orbit." }
      ]
    },
    frontier: {
      big: "Newtonian gravity is an approximation to general relativity, and it is tested more precisely every year: equivalence principle at 10⁻¹⁵, gravitational waves from merging black holes, and low-acceleration dynamics where dark matter or modified gravity may hide.",
      analogy: "Orbits are a ruler that nature has lent us. If gravity deviates from Einstein's theory in any way, even at one part in a billion, an orbit will precess, or two falling test masses will separate, or a wave will ring at a wrong pitch. Each experiment is a different way of reading that ruler.",
      story: [
        "Equivalence principle. The final MICROSCOPE results (CNES/ESA, 2022) compared titanium and platinum test masses orbiting the Earth and found an Eötvös parameter of η = (−1.5 ± 2.3 stat ± 1.5 syst) × 10⁻¹⁵, no violation at that level. Free fall is universal to about one part in 10¹⁵.",
        "The big G puzzle. Gravity's constant is the least precisely known fundamental constant. The CODATA 2022 value is 6.67430(15) × 10⁻¹¹ m³kg⁻¹s⁻², a relative uncertainty of 2.2 × 10⁻⁵, yet individual torsion-balance and atom-interferometer results scatter by several times their quoted errors. Li et al. (Nature, 2018) used two independent methods that differ by about 45 ppm. No consensus explanation exists, and most think hidden systematics, not new physics, are the cause.",
        "Gravitational waves. When two compact objects orbit, they radiate away energy and spiral in, which is the relativistic twist of this topic's model. LIGO, Virgo and KAGRA finished their fourth observing run (O4) in November 2025. The catalogue update GWTC-4.0 (2025) added 128 candidates from the first part of O4, bringing the total to 218. GW250114 (detected January 2025, published 2025) is the loudest signal so far, with network signal-to-noise ratio about 80 and component masses of about 34 and 32 solar masses. It allowed a test of Hawking's area theorem (the final horizon area exceeds the sum of the initial ones, found with high credibility) and a clean look at the ringdown's overtones, consistent with a Kerr black hole. Heavier, odd events such as GW231123 (about 225 solar masses in total, 2025) strain stellar-evolution models.",
        "Low accelerations. MOND, proposed by Milgrom in 1983, modifies gravity below a₀ ≈ 1.2 × 10⁻¹⁰ m/s². Wide binary stars observed by Gaia test it. Chae (2023) claimed a deviation near 10σ, while Banik et al. (2023, updated since) find Newton preferred at about 19σ over MOND. Contamination by hidden companions is the main systematic. The matter is unsettled, and it connects to the dark-matter mystery.",
        "In the model, switch on the GR strength: the ellipse rotates (precesses) by Δφ = 6πGM / (c²a(1−e²)) per orbit. This is 43 arcseconds per century for Mercury, and here it is exaggerated by the factor you choose."
      ],
      key: { label: "GR perihelion advance and Eötvös parameter", formula: "Δφ = 6πGM / [c² a (1 − e²)]  per orbit;   η = 2 (a₁ − a₂) / (a₁ + a₂)", note: "a is the semi-major axis, e the eccentricity. η compares the accelerations a₁, a₂ of two test masses of different composition. Einstein predicts η = 0." },
      tryIt: "Keep the speed near 7.6 km/s, then raise the GR strength to about 10^7. The orbit turns into a rosette, and the measured precession per orbit matches the formula in the readout. Lower the strength to 10^3 and the rosette closes up.",
      quiz: [
        { q: "What does MICROSCOPE's η ≈ 10⁻¹⁵ result say?", options: ["Titanium and platinum fall equally to about 1 part in 10¹⁵", "Gravity is much weaker in space", "G is changing", "Dark matter was found"], answer: 0, why: "η measures the relative difference in free-fall acceleration. It is consistent with zero." },
        { q: "GW250114 allowed which test?", options: ["Hawking's area theorem", "The speed of sound in water", "Newton's cannonball", "The age of the universe"], answer: 0, why: "The merged black hole's horizon area was larger than the two originals' sum, as Hawking's theorem predicts." },
        { q: "The precession of a bound orbit under general relativity is Δφ =", options: ["6πGM / (c² a (1 − e²))", "GM / r", "2π / T", "v² / c"], answer: 0, why: "This is the standard first-order post-Newtonian result per orbit." },
        { q: "Why is the wide-binary MOND test contested?", options: ["Hidden companions and sample contamination", "Binaries are too bright", "Gaia has no data", "Newton's law cannot be tested"], answer: 0, why: "Unseen third stars mimic extra acceleration, so different analyses disagree." }
      ]
    }
  },
  sources: [
    ["Gravity and Orbits (PhET Interactive Simulations, University of Colorado)", "https://phet.colorado.edu/en/simulations/gravity-and-orbits"],
    ["Feynman Lectures Vol. I, Ch. 7: The Theory of Gravitation", "https://www.feynmanlectures.caltech.edu/I_07.html"],
    ["University Physics Vol. 1, Ch. 13: Gravitation (OpenStax)", "https://openstax.org/books/university-physics-volume-1/pages/13-introduction"],
    ["MICROSCOPE mission: final results of the test of the Equivalence Principle (Touboul et al., 2022)", "https://arxiv.org/abs/2209.15487"],
    ["Measurements of the gravitational constant using two independent methods (Li et al., Nature, 2018)", "https://www.nature.com/articles/s41586-018-0431-5"],
    ["GW250114: testing Hawking's area law and the Kerr nature of black holes (LIGO-Virgo-KAGRA, 2025)", "https://arxiv.org/abs/2509.08054"],
    ["GWTC-4.0: updating the Gravitational-Wave Transient Catalog with O4a observations (LIGO-Virgo-KAGRA, 2025)", "https://arxiv.org/abs/2508.18082"],
    ["Breakdown of the Newton-Einstein standard gravity at low acceleration in wide binaries (Chae, 2023)", "https://arxiv.org/abs/2305.04613"]
  ],
  model(host, level) { return orbit(host, level); }
};
