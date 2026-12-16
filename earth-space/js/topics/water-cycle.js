import { stage2d, C, rnd, clamp, text, reduced } from "../kit.js";

// Saturation vapour pressure over water (Bolton/Magnus form), hPa
const esat = T => 6.112 * Math.exp((17.67 * T) / (T + 243.5));

export default {
  id: "water-cycle",
  title: "The water cycle",
  hook: "The water in your glass may once have been dinosaur sweat, a cloud over the Himalaya and an Antarctic iceberg.",
  levels: {
    explorer: {
      story: [
        "Earth has had roughly the same water for billions of years. It never really gets used up. It just keeps moving, changing from liquid to gas to ice and back again. That never-ending journey is called the water cycle.",
        "It starts with the Sun. Sunshine warms the sea, lakes and wet ground, and some water turns into an invisible gas called water vapour. This is evaporation. Plants add more vapour by breathing it out through tiny holes in their leaves.",
        "Warm air carries the vapour up high, where it is cold. The vapour cools and turns back into tiny droplets that hang together as clouds. When the droplets bump and join until they are too heavy to float, they fall as rain, or as snow if it is cold enough.",
        "Rain runs downhill into streams and rivers that flow back to the sea. Some soaks into the ground and hides between rocks as groundwater, sometimes for thousands of years. Then the Sun warms it again and the journey starts over.",
      ],
      analogy: "The water cycle is like a giant solar-powered elevator: the Sun lifts water into the sky for free, and gravity brings it back down as rain and rivers.",
      facts: [
        "About 97 out of every 100 drops of Earth's water are salty sea water.",
        "Most of Earth's fresh water is frozen in ice sheets and glaciers.",
        "A water molecule spends about 9 days in the air before it rains out, on average.",
        "Some groundwater in deep rocks has been underground for over a million years.",
      ],
      quiz: [
        { q: "What powers the water cycle?", a: ["The Moon", "The Sun", "Earth's magnetic field"], c: 1, why: "Sunlight provides the energy that turns liquid water into vapour." },
        { q: "What is a cloud made of?", a: ["Water vapour gas only", "Smoke", "Tiny droplets of water or ice"], c: 2, why: "Clouds are tiny liquid droplets or ice crystals. Vapour itself is invisible." },
        { q: "Where is most of Earth's fresh water?", a: ["Frozen in ice", "In rivers", "In clouds"], c: 0, why: "Ice sheets and glaciers hold about two thirds of all fresh water." },
      ],
    },
    builder: {
      story: [
        "Scientists think of the water cycle as a set of reservoirs (ocean, ice, groundwater, lakes, soil, air, living things) connected by fluxes: evaporation, transpiration, condensation, precipitation, infiltration and runoff. The ocean holds about 1.3 billion cubic kilometres. The atmosphere holds only about 13,000 cubic kilometres at any moment, yet it moves around 500,000 cubic kilometres a year.",
        "Turning water into vapour takes a lot of energy: about 2.5 million joules for every kilogram, called the latent heat of vaporisation. That energy is released again when the vapour condenses into cloud. So the water cycle is also a huge heat conveyor, moving energy from warm sea surfaces into the upper atmosphere and toward the poles.",
        "Clouds form when air rises and cools. Rising air expands because pressure drops with height, and expanding air cools by about 10 °C per kilometre while dry. When it cools to its dew point the vapour condenses on tiny particles like sea salt or dust. Mountains force air upward, which is why their windward sides are wet and their far sides often have dry rain shadows.",
        "On land, water that falls can run off, soak in or be pulled up by roots. Aquifers are layers of rock or sediment that hold groundwater, and they recharge slowly. Many farming regions now pump groundwater faster than rain refills it.",
      ],
      analogy: "Think of the reservoirs as bank accounts and the fluxes as transfers. The ocean is a huge savings account, while the atmosphere is a tiny current account with money flowing in and out very fast.",
      facts: [
        "The atmosphere's water is replaced roughly 40 times a year.",
        "About 86% of global evaporation comes from the oceans.",
        "Plants' transpiration makes up well over half of all evaporation from land.",
        "Condensing one kilogram of vapour releases about 2.5 MJ, enough to boil roughly a kettle of water five times.",
      ],
      maths: [["Residence time = amount stored ÷ flow rate", "13,000 km³ in the air ÷ ~500,000 km³/yr ≈ 0.026 yr ≈ 9–10 days."]],
      quiz: [
        { q: "Why does rising air form clouds?", a: ["It expands and cools to its dew point", "It gets closer to the Sun", "It picks up salt"], c: 0, why: "Lower pressure aloft makes rising air expand and cool until vapour condenses." },
        { q: "What happens to the latent heat when vapour condenses?", a: ["It disappears", "It is released into the air", "It turns into rain"], c: 1, why: "Condensation gives back the energy used for evaporation, warming the surrounding air." },
        { q: "What is a rain shadow?", a: ["A dark storm cloud", "The shade under an umbrella", "The dry side of a mountain range"], c: 2, why: "Air loses its moisture on the windward side, then sinks and warms on the lee side." },
      ],
    },
    scholar: {
      story: [
        "How much vapour air can hold is set by the Clausius–Clapeyron relation, which comes from thermodynamics of the liquid–vapour phase boundary. Saturation vapour pressure rises roughly exponentially with temperature, about 6–7% per kelvin near Earth's surface temperatures. This one curve explains why tropical air is so humid, why polar air is so dry, and why warming matters so much for rainfall.",
        "Global mean precipitation does not rise at the full Clausius–Clapeyron rate, though. Climate models give about 1–3% per kelvin, because total rainfall is limited by the energy budget: the atmosphere must radiate away the latent heat that condensation releases. Extreme downpours, by contrast, draw on moisture converging from a wide area and tend to follow the 7% per kelvin scaling or even exceed it in short convective bursts.",
        "Cloud droplets start at about 10 micrometres across, while raindrops are about 1–2 millimetres, a million times more water. Condensation alone is too slow to bridge that gap. In warm clouds droplets grow by collision and coalescence. In mixed-phase clouds the Bergeron–Findeisen process lets ice crystals grow at the expense of supercooled droplets, because vapour pressure over ice is lower than over water.",
        "Hydrologists close the water budget for a catchment with P = E + Q + ΔS: precipitation equals evaporation plus runoff plus the change in storage. Satellites now help measure every term, from rainfall radar to gravity measurements of storage change.",
      ],
      analogy: "The Clausius–Clapeyron curve is like a sponge that grows as it warms: a 1 °C warmer sponge holds about 7% more water before it starts to drip.",
      facts: [
        "Total column water vapour over the oceans has increased by roughly 1–2% per decade since the late 1980s.",
        "Vapour is Earth's strongest greenhouse gas, and the water vapour feedback roughly doubles the warming from CO₂ alone.",
        "Supercooled cloud droplets can stay liquid down to about −38 °C.",
      ],
      maths: [
        ["d ln eₛ / dT = L / (Rᵥ T²)", "Clausius–Clapeyron: with L ≈ 2.5×10⁶ J/kg and Rᵥ ≈ 461 J/(kg·K), at 288 K this gives about 6.5% per kelvin."],
        ["eₛ(T) ≈ 6.112 · exp(17.67 T / (T + 243.5)) hPa", "A practical (Magnus–Bolton) formula, T in °C."],
        ["P = E + Q + ΔS", "Catchment water balance: precipitation, evapotranspiration, runoff, storage change."],
      ],
      quiz: [
        { q: "Near 15 °C, how fast does saturation vapour pressure rise with temperature?", a: ["About 1% per K", "About 7% per K", "About 50% per K"], c: 1, why: "L/(RᵥT²) ≈ 0.065 per kelvin at 288 K." },
        { q: "Why does global mean rainfall rise more slowly than Clausius–Clapeyron?", a: ["The atmosphere's radiative cooling limits it", "Oceans stop evaporating", "Clouds block all sunlight"], c: 0, why: "Latent heat released by rain must be radiated away, which is energy-limited." },
        { q: "What makes ice crystals grow at the expense of supercooled droplets?", a: ["Ice is heavier", "Gravity", "Lower saturation vapour pressure over ice"], c: 2, why: "This is the Bergeron–Findeisen process." },
      ],
    },
    frontier: {
      story: [
        "The cycle is intensifying, but not uniformly. The old rule 'wet gets wetter, dry gets drier' holds well over oceans and less well over land, where soil moisture, plants and circulation shifts matter. Atmospheric rivers, narrow corridors of vapour transport that can carry more than twenty times the flow of the Mississippi, deliver much of the rain and many of the floods on western coasts. Studies project that their moisture and their most intense events grow with warming.",
        "Satellite gravimetry has changed how we see water on land. GRACE (2002–2017) and GRACE-FO (since 2018) weigh changes in terrestrial water storage by tracking tiny shifts in the distance between two spacecraft. They revealed groundwater depletion in northern India, California's Central Valley and the Middle East, and a sharp drop in global land water storage around 2014–2016 that has not fully recovered, which is still being interpreted.",
        "Pumping has become large enough to show up in planetary physics. One analysis estimated that groundwater moved to the oceans between 1993 and 2010 shifted Earth's rotational pole by roughly 80 centimetres. Since December 2022 the SWOT satellite has mapped the height of rivers, lakes and the sea surface in two dimensions, letting researchers estimate river discharge from space for the first time at global scale.",
        "Big open problems remain: how cloud microphysics and aerosols change extreme rainfall, how plants' water use responds to higher CO₂, how much tropical rainfall belts will shift, and how to represent sub-kilometre convection that drives flash floods. Kilometre-scale global models and machine-learning emulators are being tested against these questions now.",
      ],
      analogy: "GRACE-FO is like two cars driving in a line over a bumpy road: when the front car feels the pull of a heavy region first, the gap between them changes by less than the width of a red blood cell, and that gap tells us how much water is below.",
      facts: [
        "GRACE-FO's laser ranging can sense distance changes of a few tens of nanometres between satellites about 220 km apart.",
        "Atmospheric rivers supply up to about half of annual precipitation along the US West Coast.",
        "Short-duration rainfall extremes have been observed to scale at up to twice the Clausius–Clapeyron rate in some regions ('super-CC').",
        "SWOT measures water heights over swaths about 120 km wide.",
      ],
      maths: [
        ["IVT = (1/g) ∫ q·V dp", "Integrated vapour transport; atmospheric rivers are often defined as long filaments with IVT above about 250 kg m⁻¹ s⁻¹."],
        ["ΔP_extreme / P ≈ 7% K⁻¹ (CC) vs ΔP_mean / P ≈ 1–3% K⁻¹", "Extremes are moisture-limited, means are energy-limited."],
        ["ΔTWS = P − E − Q", "Terrestrial water storage change, what GRACE-FO measures, as equivalent water height."],
      ],
      open: [
        "Why did global land water storage drop so steeply around 2014–2016, and is it a lasting shift?",
        "How will convective rainfall extremes scale with warming at sub-hourly timescales?",
        "How much will CO₂-driven closure of leaf stomata offset increased evaporative demand?",
        "Can kilometre-scale or AI models reliably project regional shifts of the tropical rain belt?",
      ],
      quiz: [
        { q: "What do GRACE and GRACE-FO actually measure?", a: ["Rainfall with radar", "Changes in Earth's gravity from water mass", "Ocean colour"], c: 1, why: "They track tiny gravity changes via the separation between two satellites." },
        { q: "What is 'super-Clausius–Clapeyron' scaling?", a: ["Hourly extremes rising faster than ~7% per K", "Global rain rising at 7% per K", "Oceans evaporating faster than they warm"], c: 0, why: "Convective feedbacks can push short extremes beyond the thermodynamic rate." },
        { q: "What new capability does SWOT bring?", a: ["Measuring cloud droplets", "Weighing groundwater", "2D maps of river, lake and sea surface heights"], c: 2, why: "SWOT's wide-swath radar interferometer maps water heights across swaths." },
      ],
    },
  },
  sources: [
    ["USGS: The Water Cycle", "https://www.usgs.gov/special-topics/water-science-school/science/water-cycle"],
    ["NASA Earth Observatory: The Water Cycle", "https://earthobservatory.nasa.gov/features/Water"],
    ["NOAA: Water cycle education resources", "https://www.noaa.gov/education/resource-collections/freshwater/water-cycle"],
    ["NASA JPL: GRACE-FO mission", "https://gracefo.jpl.nasa.gov/"],
    ["NASA JPL: SWOT mission", "https://swot.jpl.nasa.gov/"],
    ["IPCC AR6 WG1, Chapter 8: Water cycle changes", "https://www.ipcc.ch/report/ar6/wg1/chapter/chapter-8/"],
    ["NOAA: What are atmospheric rivers?", "https://www.noaa.gov/stories/what-are-atmospheric-rivers"],
  ],
  model(host, level) {
    return stage2d(host, api => {
      const { ctx, ui } = api;
      let sun = 0.6, temp = 18, pump = 0, ar = false;
      const vap = [], drops = [], clouds = [], flows = [];
      let ground = 0.55, rainTotal = 0, evapRate = 0, rainRate = 0, snow = 0;
      ui.slider("Sunshine", 0, 1, 0.01, sun, v => { sun = v; return Math.round(v * 100) + "%"; });
      ui.slider("Air temperature", -10, 35, 1, temp, v => { temp = v; return v + " °C"; });
      if (level >= 3) ui.slider("Groundwater pumping", 0, 1, 0.01, 0, v => { pump = v; return v < 0.02 ? "none" : Math.round(v * 100) + "%"; });
      if (level >= 3) ui.button("Send an atmospheric river", b => { ar = true; setTimeout(() => (ar = false), 5000); });
      const r = ui.readout();

      const W = () => api.w, H = () => api.h;
      const seaEnd = () => W() * 0.42, seaY = () => H() * 0.72;
      const groundY = x => {
        const w = W(), h = H();
        if (x < seaEnd()) return seaY() + 2;
        const t = (x - seaEnd()) / (w - seaEnd());
        const peak = Math.exp(-(((t - 0.55) / 0.18) ** 2)) * h * 0.38;
        return seaY() - 6 - t * h * 0.06 - peak - Math.sin(t * 20) * 3;
      };
      const tempAt = y => temp - ((seaY() - y) / H()) * 26; // °C, cooling with height

      return (t, dt) => {
        const w = W(), h = H();
        const es = esat(temp);
        // ── evaporation
        evapRate = sun * es / 20.6; // relative to 18°C full sun
        const nEv = evapRate * dt * 40 * (reduced ? 0.5 : 1);
        for (let i = 0; i < nEv + (Math.random() < nEv % 1 ? 1 : 0); i++) vap.push({ x: rnd(10, seaEnd()), y: seaY(), vy: -rnd(30, 60), life: 0 });
        // plants transpire
        if (Math.random() < sun * dt * 6) { const x = rnd(seaEnd() + 20, w * 0.62); vap.push({ x, y: groundY(x), vy: -rnd(25, 45), life: 0 }); }
        // atmospheric river brings a stream from the left
        if (ar) for (let i = 0; i < 4; i++) vap.push({ x: rnd(-10, 20), y: rnd(h * 0.18, h * 0.28), vy: 0, vx: 160, life: 0, ar: true });
        const cloudBase = h * 0.24 + clamp((temp - 10) * 1.5, -20, 40);
        for (let i = vap.length - 1; i >= 0; i--) {
          const p = vap[i]; p.life += dt; p.y += p.vy * dt; p.x += (p.vx || 22) * dt;
          if (p.y < cloudBase || (p.ar && p.x > w * 0.5)) {
            // condense into nearest cloud
            let cl = clouds.find(c => Math.abs(c.x - p.x) < 70 && Math.abs(c.y - p.y) < 40);
            if (!cl && clouds.length < 7) { cl = { x: p.x, y: Math.min(p.y, cloudBase), water: 0, seed: Math.random() * 9 }; clouds.push(cl); }
            if (cl) cl.water += p.ar ? 2.2 : 1;
            vap.splice(i, 1);
          } else if (p.x > w + 10) vap.splice(i, 1);
        }
        // ── clouds drift with the wind and rain over the mountain
        rainRate *= 0.97;
        for (let i = clouds.length - 1; i >= 0; i--) {
          const c = clouds[i]; c.x += 18 * dt;
          const gy = groundY(c.x), lift = clamp((seaY() - gy) / (h * 0.4), 0, 1);
          c.y += ((Math.min(cloudBase, gy - 60 - c.water * 0.15) ) - c.y) * dt * 0.6;
          const thresh = 45 - lift * 30 - (temp > 25 ? 5 : 0);
          if (c.water > thresh) {
            const n = Math.min(c.water - thresh, 6 * dt * 10);
            for (let k = 0; k < n; k++) {
              const cold = tempAt(c.y + 30) < 0;
              drops.push({ x: c.x + rnd(-30, 30), y: c.y + 10, vy: cold ? 50 : 220, snow: cold });
            }
            c.water -= n * 0.9; rainRate += n * 0.1;
          }
          c.water -= dt * 0.15 * (temp > 25 ? 2 : 1); // a little re-evaporates
          if (c.x > w + 80 || c.water <= 0) clouds.splice(i, 1);
        }
        // ── falling drops
        for (let i = drops.length - 1; i >= 0; i--) {
          const d = drops[i]; d.y += d.vy * dt; if (d.snow) d.x += Math.sin(t * 3 + i) * 0.6;
          const gy = groundY(d.x);
          if (d.y >= gy) {
            drops.splice(i, 1); rainTotal++;
            if (d.x < seaEnd()) continue;
            if (d.snow && tempAt(gy) < 0) { snow = Math.min(1, snow + 0.004); continue; }
            if (Math.random() < 0.35) ground = Math.min(1, ground + 0.0015); else flows.push({ x: d.x, y: gy, s: 0 });
          }
        }
        if (tempAt(groundY(w * 0.65)) > 0) { const melt = snow * dt * 0.08; snow = Math.max(0, snow - melt); if (Math.random() < melt * 400) flows.push({ x: w * 0.66, y: groundY(w * 0.66), s: 0 }); }
        // runoff flows downhill toward the sea
        for (let i = flows.length - 1; i >= 0; i--) {
          const f = flows[i]; const dir = groundY(f.x - 3) > groundY(f.x + 3) ? -1 : 1;
          f.x += (dir < 0 ? -1 : -0.6) * 70 * dt; f.y = groundY(f.x) - 2; f.s += dt;
          if (f.x < seaEnd() || f.s > 8) flows.splice(i, 1);
        }
        ground = Math.max(0.03, ground - dt * (0.004 + pump * 0.05));

        // ── draw
        const sky = ctx.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, `hsl(205, 50%, ${8 + sun * 18}%)`); sky.addColorStop(1, `hsl(${200 - temp}, 45%, ${18 + sun * 22}%)`);
        ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
        // sun
        const sx = w * 0.12, sy = h * 0.13, sr = 16 + sun * 14;
        const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, sr * 3); sg.addColorStop(0, `rgba(255,220,120,${0.4 + sun * 0.6})`); sg.addColorStop(1, "rgba(255,200,90,0)");
        ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx, sy, sr * 3, 0, 7); ctx.fill();
        ctx.fillStyle = C.gold; ctx.globalAlpha = 0.3 + sun * 0.7; ctx.beginPath(); ctx.arc(sx, sy, sr, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
        // sea
        const sea = ctx.createLinearGradient(0, seaY(), 0, h); sea.addColorStop(0, "#2a8fb0"); sea.addColorStop(1, "#0b3a4c");
        ctx.fillStyle = sea; ctx.beginPath(); ctx.moveTo(0, seaY());
        for (let x = 0; x <= seaEnd() + 30; x += 8) ctx.lineTo(x, seaY() + Math.sin(x * 0.05 + t * 2) * 2);
        ctx.lineTo(seaEnd() + 30, h); ctx.lineTo(0, h); ctx.fill();
        // land with groundwater layer
        ctx.beginPath(); ctx.moveTo(seaEnd(), h);
        for (let x = seaEnd(); x <= w; x += 4) ctx.lineTo(x, groundY(x));
        ctx.lineTo(w, h); ctx.closePath();
        const land = ctx.createLinearGradient(0, h * 0.3, 0, h); land.addColorStop(0, "#6c7a45"); land.addColorStop(0.5, "#5a5238"); land.addColorStop(1, "#3a3024");
        ctx.fillStyle = land; ctx.fill();
        // groundwater (aquifer) band
        const gwTop = h - (h - seaY()) * 0.9 * ground - 6;
        ctx.save(); ctx.clip();
        ctx.fillStyle = "rgba(80,170,230,0.45)"; ctx.fillRect(seaEnd(), gwTop, w, h - gwTop);
        ctx.strokeStyle = "rgba(160,220,255,0.7)"; ctx.setLineDash([4, 5]); ctx.beginPath(); ctx.moveTo(seaEnd(), gwTop); ctx.lineTo(w, gwTop); ctx.stroke(); ctx.setLineDash([]);
        ctx.restore();
        // snow cap
        if (snow > 0.01) {
          const px = seaEnd() + (w - seaEnd()) * 0.55; ctx.fillStyle = "rgba(245,250,255,0.92)"; ctx.beginPath();
          const sw = 30 + snow * 80; ctx.moveTo(px - sw, groundY(px - sw)); for (let x = px - sw; x <= px + sw; x += 3) ctx.lineTo(x, groundY(x) - 1);
          for (let x = px + sw; x >= px - sw; x -= 3) ctx.lineTo(x, groundY(x) + 6 + snow * 8); ctx.fill();
        }
        // trees
        for (let i = 0; i < 9; i++) { const x = seaEnd() + 30 + i * (w * 0.2 / 9), y = groundY(x); ctx.fillStyle = "#3f6b3a"; ctx.beginPath(); ctx.moveTo(x, y - 18); ctx.lineTo(x - 6, y); ctx.lineTo(x + 6, y); ctx.fill(); }
        // river runoff
        ctx.fillStyle = "#7fd4ff"; flows.forEach(f => { ctx.globalAlpha = 0.8; ctx.fillRect(f.x - 2, f.y - 1, 4, 3); }); ctx.globalAlpha = 1;
        // vapour
        vap.forEach(p => { ctx.fillStyle = p.ar ? "rgba(255,190,140,0.75)" : "rgba(220,240,255,0.5)"; ctx.beginPath(); ctx.arc(p.x, p.y, p.ar ? 2.5 : 2, 0, 7); ctx.fill(); });
        // clouds
        clouds.forEach(c => {
          const sz = 18 + Math.min(c.water, 80) * 0.6, dark = clamp(c.water / 60, 0, 1);
          ctx.fillStyle = `rgba(${235 - dark * 120},${240 - dark * 120},${250 - dark * 110},0.92)`;
          for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(c.x + (k - 2) * sz * 0.45, c.y + Math.sin(k * 2 + c.seed) * sz * 0.2, sz * (0.55 + 0.25 * Math.sin(k + c.seed)), 0, 7); ctx.fill(); }
        });
        // drops
        drops.forEach(d => { if (d.snow) { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(d.x, d.y, 2, 0, 7); ctx.fill(); } else { ctx.strokeStyle = "#9fdcff"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - 1, d.y - 7); ctx.stroke(); } });

        // labels
        if (level === 0) {
          text(ctx, "evaporation", seaEnd() * 0.5, seaY() - 40, { color: C.ink, align: "center", size: 13 });
          text(ctx, "condensation → clouds", w * 0.3, cloudBase - 50, { color: C.ink, align: "center", size: 13 });
          text(ctx, "rain / snow", w * 0.74, h * 0.12, { color: C.ink, align: "center", size: 13 });
          text(ctx, "groundwater", w * 0.86, h - 14, { color: "#cfeeff", align: "center", size: 13 });
          text(ctx, "river back to the sea", w * 0.5, seaY() + 24, { color: "#cfeeff", align: "center", size: 12 });
        }
        // vapour pressure inset (scholar+)
        if (level >= 2) {
          const bw = Math.min(230, w * 0.34), bh = 120, bx = w - bw - 12, by = 12;
          ctx.fillStyle = "rgba(8,26,32,0.78)"; ctx.fillRect(bx, by, bw, bh);
          text(ctx, "Saturation vapour pressure eₛ(T)", bx + 8, by + 16, { size: 11, color: C.dim });
          const px = T => bx + 10 + ((T + 10) / 45) * (bw - 20), py = e => by + bh - 14 - (e / esat(35)) * (bh - 38);
          ctx.strokeStyle = C.sky; ctx.lineWidth = 2; ctx.beginPath();
          for (let T = -10; T <= 35; T += 1) T === -10 ? ctx.moveTo(px(T), py(esat(T))) : ctx.lineTo(px(T), py(esat(T)));
          ctx.stroke();
          if (level >= 3) { // linear (no-CC) comparison
            ctx.strokeStyle = C.dim; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(px(-10), py(esat(-10))); ctx.lineTo(px(35), py(esat(-10) + (esat(15) - esat(-10)) / 25 * 45)); ctx.stroke(); ctx.setLineDash([]);
          }
          ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(px(temp), py(es), 4.5, 0, 7); ctx.fill();
          text(ctx, `${es.toFixed(1)} hPa at ${temp} °C`, bx + 8, by + 32, { size: 11, color: C.gold });
          text(ctx, "−10 °C", bx + 8, by + bh - 2, { size: 10, color: C.dim }); text(ctx, "35 °C", bx + bw - 8, by + bh - 2, { size: 10, color: C.dim, align: "right" });
        }
        // readout
        if (level === 0) r.innerHTML = `<i style="background:#dff3ff"></i>vapour &nbsp; <i style="background:#9fdcff"></i>rain &nbsp; <i style="background:rgba(80,170,230,.8)"></i>groundwater. Turn up the Sun or the heat and watch the clouds grow.`;
        else {
          const cc = (Math.exp(17.67 * (temp + 1) / (temp + 1 + 243.5)) / Math.exp(17.67 * temp / (temp + 243.5)) - 1) * 100;
          r.innerHTML = `Evaporation ×${evapRate.toFixed(2)} (vs 18 °C full sun) · cloud water ${clouds.reduce((s, c) => s + c.water, 0).toFixed(0)} units · rain rate ${rainRate.toFixed(1)} · groundwater ${(ground * 100).toFixed(0)}%` +
            (level >= 2 ? ` · +1 °C here adds <b>${cc.toFixed(1)}%</b> vapour capacity (Clausius–Clapeyron)` : "") +
            (level >= 3 ? ` · <span style="color:${C.coral}">pumping drains the aquifer faster than recharge</span>` : "");
        }
      };
    });
  },
};
