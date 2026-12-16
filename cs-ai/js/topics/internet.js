// How the internet works: packets, routers, DNS, TCP, routing, layers, QUIC, BGP, satellites.
import { stage2d, C, text, arrow, rnd, clamp, fmt } from "../kit.js";

const PAL = [C.coral, C.sky, C.leaf, C.gold, C.pink, C.lilac];
const lerp = (a, b, k) => a + (b - a) * k;
function rr(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function modal(ui) {
  const tags = [];
  return {
    tag(m) { tags.push([ui.el.lastElementChild, m]); },
    show(m) { tags.forEach(([el, k]) => { el.style.display = k === m ? "" : "none"; }); },
  };
}
const bg = api => { api.ctx.fillStyle = C.bg; api.ctx.fillRect(0, 0, api.w, api.h); };
const small = api => api.w < 440;

// ── shared router map
const NODES = [[0.03, 0.5], [0.22, 0.14], [0.2, 0.86], [0.42, 0.5], [0.52, 0.08], [0.54, 0.92], [0.75, 0.22], [0.77, 0.76], [0.97, 0.5]];
const EDGES = [[0, 1], [0, 2], [1, 3], [2, 3], [1, 4], [2, 5], [3, 4], [3, 5], [3, 6], [3, 7], [4, 6], [5, 7], [6, 7], [6, 8], [7, 8]];
const WTS = [4, 4, 3, 3, 3, 4, 4, 5, 4, 4, 3, 3, 6, 3, 3];
const NAMES = "ABCDEFGHI";
const place = b => NODES.map(([x, y]) => ({ x: b.x + x * b.w, y: b.y + y * b.h }));
function adj(cut) {
  const a = NODES.map(() => []);
  EDGES.forEach(([u, v], i) => { if (cut && cut[i]) return; a[u].push([v, i]); a[v].push([u, i]); });
  return a;
}
// Dijkstra on pixel distances with optional random jitter, skipping broken routers.
function route(P, from, to, broken, noise = 0) {
  const n = P.length, d = Array(n).fill(Infinity), prev = Array(n).fill(-1), done = Array(n).fill(false), A = adj();
  d[from] = 0;
  for (;;) {
    let u = -1; for (let i = 0; i < n; i++) if (!done[i] && d[i] < Infinity && (u < 0 || d[i] < d[u])) u = i;
    if (u < 0 || u === to) break; done[u] = true;
    for (const [v] of A[u]) {
      if (broken[v] && v !== to) continue;
      const w = Math.hypot(P[u].x - P[v].x, P[u].y - P[v].y) * (noise ? rnd(1 - noise, 1 + noise) : 1);
      if (d[u] + w < d[v]) { d[v] = d[u] + w; prev[v] = u; }
    }
  }
  if (d[to] === Infinity) return null;
  const p = [to]; while (p[0] !== from) p.unshift(prev[p[0]]); return p;
}
function drawNet(ctx, P, broken, opt = {}) {
  ctx.lineWidth = 2;
  EDGES.forEach(([u, v]) => { ctx.strokeStyle = "rgba(224,163,106,.35)"; ctx.beginPath(); ctx.moveTo(P[u].x, P[u].y); ctx.lineTo(P[v].x, P[v].y); ctx.stroke(); });
  P.forEach((p, i) => {
    if (i === 0 || i === 8) {
      ctx.fillStyle = i === 0 ? C.sky : C.pink; rr(ctx, p.x - 16, p.y - 13, 32, 22, 4); ctx.fill();
      ctx.fillStyle = C.dim; ctx.fillRect(p.x - 6, p.y + 9, 12, 5);
      text(ctx, opt.ends ? opt.ends[i ? 1 : 0] : (i ? "Friend" : "You"), p.x, p.y + 28, { align: "center", size: 11, color: C.ink, weight: 600 });
      return;
    }
    const b = broken[i];
    ctx.fillStyle = b ? "#3a1414" : C.pcb; ctx.strokeStyle = b ? C.red : C.copper; ctx.lineWidth = 2;
    rr(ctx, p.x - 14, p.y - 11, 28, 22, 5); ctx.fill(); ctx.stroke();
    if (b) { ctx.strokeStyle = C.red; ctx.beginPath(); ctx.moveTo(p.x - 8, p.y - 6); ctx.lineTo(p.x + 8, p.y + 6); ctx.moveTo(p.x + 8, p.y - 6); ctx.lineTo(p.x - 8, p.y + 6); ctx.stroke(); }
    else { for (let k = -1; k <= 1; k++) { ctx.fillStyle = C.green; ctx.beginPath(); ctx.arc(p.x + k * 7, p.y, 2.2, 0, 7); ctx.fill(); } }
    if (opt.names) text(ctx, NAMES[i], p.x, p.y - 15, { align: "center", size: 10, color: C.dim });
  });
}
const hitNode = (P, m, r = 24) => { let b = -1, bd = r; P.forEach((p, i) => { const d = Math.hypot(p.x - m.x, p.y - m.y); if (d < bd) { bd = d; b = i; } }); return b; };

// ── Explorer: a message split into packets that wander and reassemble
function explorer(api) {
  const { ctx, ui } = api;
  const MSGS = ["HELLO GRANDMA!", "PIZZA AT SIX?", "I LOVE CATS", "MEET AT THE PARK", "SEE YOU SOON :)"];
  let mi = 0, pk = [], slots = [], order = [], broken = Array(9).fill(false), P = [], msg = "", total = 0, word = "";
  const r = ui.readout();
  function send() {
    word = MSGS[mi++ % MSGS.length]; const parts = [];
    for (let i = 0; i < word.length; i += 3) parts.push(word.slice(i, i + 3));
    total = parts.length; slots = Array(total).fill(null); order = [];
    pk = parts.map((s, i) => ({ n: i + 1, s, col: PAL[i % PAL.length], from: 0, to: -1, u: 0, delay: i * 0.3, trail: [0], stuck: false }));
    msg = `Your message was chopped into ${total} packets, each with a number. Watch them take different roads.`;
  }
  ui.button("Send a message", send);
  ui.button("Fix all routers", () => { broken.fill(false); msg = "All routers are working again."; });
  api.onDown = m => {
    const i = hitNode(P, m);
    if (i > 0 && i < 8) { broken[i] = !broken[i]; msg = broken[i] ? `Router ${NAMES[i]} broke! Packets will find a way around it.` : `Router ${NAMES[i]} is fixed.`; }
  };
  send();
  return (t, dt) => {
    const { w, h } = api; bg(api);
    P = place({ x: 34, y: 44, w: w - 68, h: h - 44 - 104 });
    // trails
    pk.forEach(p => { if (p.trail.length < 2) return; ctx.strokeStyle = p.col; ctx.globalAlpha = 0.28; ctx.lineWidth = 5; ctx.beginPath(); p.trail.forEach((n, i) => i ? ctx.lineTo(P[n].x, P[n].y) : ctx.moveTo(P[n].x, P[n].y)); ctx.stroke(); ctx.globalAlpha = 1; });
    drawNet(ctx, P, broken);
    const sp = Math.max(90, Math.min(w, h) * 0.32);
    pk.forEach(p => {
      if (p.done) return;
      if (p.delay > 0) { p.delay -= dt; return; }
      if (p.to < 0) { const path = route(P, p.from, 8, broken, 0.75); if (!path) { p.stuck = true; return; } p.stuck = false; p.to = path[1]; p.u = 0; }
      const a = P[p.from], b = P[p.to], L = Math.max(1, Math.hypot(b.x - a.x, b.y - a.y));
      p.u += sp * dt / L;
      if (p.u >= 1) {
        p.trail.push(p.to);
        if (p.to === 8) { p.done = true; slots[p.n - 1] = p; order.push(p.n); if (order.length === total) msg = "All packets arrived! They came in a jumbled order, but their numbers put them back together."; }
        else if (broken[p.to]) { const f = p.from; p.from = p.to; p.to = f; p.u = 0; }
        else { p.from = p.to; p.to = -1; }
      }
    });
    pk.forEach(p => {
      if (p.done || p.delay > 0) return;
      let x = P[p.from].x, y = P[p.from].y;
      if (p.to >= 0) { x = lerp(P[p.from].x, P[p.to].x, p.u); y = lerp(P[p.from].y, P[p.to].y, p.u); }
      ctx.fillStyle = p.col; rr(ctx, x - 17, y - 10, 34, 20, 5); ctx.fill();
      text(ctx, p.s, x, y + 1, { align: "center", base: "middle", size: 11, weight: 700, color: "#06140f" });
      ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(x - 17, y - 10, 7, 0, 7); ctx.fill();
      text(ctx, p.n, x - 17, y - 9.5, { align: "center", base: "middle", size: 9, weight: 700, color: "#06140f" });
      if (p.stuck) text(ctx, "no road!", x, y - 16, { align: "center", size: 10, color: C.red });
    });
    // reassembly tray
    const sw = Math.min(46, (w - 24) / Math.max(1, total)), y0 = h - 72, x0 = (w - sw * total) / 2;
    text(ctx, "Friend's computer puts packets back in number order:", w / 2, y0 - 8, { align: "center", size: small(api) ? 10 : 12, color: C.dim });
    for (let i = 0; i < total; i++) {
      const s = slots[i]; ctx.strokeStyle = C.faint; ctx.lineWidth = 1; rr(ctx, x0 + i * sw + 2, y0, sw - 4, 28, 5); ctx.stroke();
      text(ctx, i + 1, x0 + i * sw + sw / 2, y0 + 40, { align: "center", size: 9, color: C.dim });
      if (s) { ctx.fillStyle = s.col; rr(ctx, x0 + i * sw + 2, y0, sw - 4, 28, 5); ctx.fill(); text(ctx, s.s, x0 + i * sw + sw / 2, y0 + 15, { align: "center", base: "middle", size: clamp(sw * 0.28, 8, 12), weight: 700, color: "#06140f" }); }
    }
    if (order.length === total && total) text(ctx, `"${word}"`, w / 2, h - 12, { align: "center", size: 16, weight: 700, color: C.gold });
    else if (order.length) text(ctx, "arrived: " + order.join(", "), w / 2, h - 12, { align: "center", size: 11, color: C.dim });
    text(ctx, "Tap a router to break it (or fix it).", w / 2, 18, { align: "center", size: small(api) ? 11 : 13, color: C.dim });
    r.textContent = msg;
  };
}

// ── Builder: headers + loss + retransmission, and a DNS / TCP ladder
function builder(api) {
  const { ctx, ui } = api;
  const md = modal(ui);
  let mode = 0, P = [], loss = 0.15, now = 0;
  const r = ui.readout();
  // loss mode state
  const N = 8; let st = [], flying = [], puffs = [], stats = {}, sel = null, lastSend = -9;
  const SRC = "192.168.1.20", DST = "203.0.113.7";
  function resetLoss() { st = Array.from({ length: N }, () => ({ acked: false, got: false, sentAt: -99, tries: 0 })); flying = []; puffs = []; stats = { sent: 0, lost: 0, re: 0, t0: now }; sel = null; lastSend = -9; }
  function launch(seq, ack) {
    let path = route(P, ack ? 8 : 0, ack ? 0 : 8, [], 0.35); if (!path) return;
    const hops = path.length - 1, dead = Math.random() < loss ? Math.floor(rnd(1, hops)) : -1;
    const p = { seq, ack, path, seg: 0, u: 0, dead, ttl: 64 };
    flying.push(p); if (!ack) sel = p; return p;
  }
  // DNS ladder state
  const COLS = ["Your browser", "Resolver", "Root server", ".org server", "example.org name server", "Web server"];
  const SHORT = ["You", "Resolver", "Root", ".org", "Name srv", "Web srv"];
  const STEPS = [
    [0, 1, "where is example.org?", "Your computer asks a DNS resolver (often run by your internet provider) for the IP address of example.org.", 1],
    [1, 2, "who runs .org?", "The resolver does not know yet, so it asks a root server. There are 13 named root servers, copied to over a thousand sites worldwide.", 1],
    [2, 1, "ask the .org servers", "The root server does not know example.org, but it knows who is in charge of .org and points there.", 1],
    [1, 3, "who runs example.org?", "The resolver asks the .org top level domain server.", 1],
    [3, 1, "ask ns1.example.org", "The .org server replies with the name servers for example.org.", 1],
    [1, 4, "IP of example.org?", "Now the resolver asks the domain's own authoritative name server.", 1],
    [4, 1, "203.0.113.7 (keep 1 hour)", "The authoritative answer: an IP address plus a TTL saying how long it may be cached.", 1],
    [1, 0, "203.0.113.7", "The resolver passes the address back and caches it, so the next person to ask gets an instant answer.", 0],
    [0, 5, "SYN  seq=100", "TCP handshake, step 1: your browser says 'let's talk', with a random starting sequence number.", 0],
    [5, 0, "SYN-ACK  seq=300 ack=101", "Step 2: the server agrees, picks its own sequence number, and acknowledges yours plus one.", 0],
    [0, 5, "ACK  ack=301", "Step 3: you acknowledge the server's number. The connection is open after one full round trip. (HTTPS then adds a TLS handshake to agree on encryption keys.)", 0],
    [0, 5, "GET / HTTP/1.1", "Now the real request: please send me the home page.", 0],
    [5, 0, "200 OK + page", "The server sends the page back, split into many TCP segments carried by IP packets.", 0],
  ];
  let step = 0, prog = 1, play = false, warm = 0;
  const steps = () => STEPS.filter(s => !(warm && s[4]));
  function sayDns() {
    const S = steps(); if (step === 0) { r.textContent = warm ? "Warm cache: the resolver already remembers example.org, so the lookup is one quick round trip. Press Next step." : "Cold cache: nobody nearby knows example.org yet. Press Next step to follow the lookup, then the TCP handshake."; return; }
    const s = S[step - 1]; const rt = S.slice(0, step).filter(x => x[0] === 0 || x[1] === 0).length / 2;
    r.textContent = `Step ${step}/${S.length}: ${s[3]}  (your computer has waited about ${Math.ceil(rt)} round trip${Math.ceil(rt) === 1 ? "" : "s"} so far)`;
  }
  ui.toggle(["Packets & loss", "DNS + handshake"], i => { mode = i; md.show(i); if (i) sayDns(); });
  ui.slider("Packet loss", 0, 50, 1, 15, v => { loss = v / 100; return v + "%"; }); md.tag(0);
  ui.button("Send 8 packets", resetLoss); md.tag(0);
  ui.button("Next step", () => { const S = steps(); if (step < S.length) { step++; prog = 0; } else { step = 0; } sayDns(); }); md.tag(1);
  ui.button("Play all", b => { play = !play; b.textContent = play ? "Pause" : "Play all"; if (play && step >= steps().length) step = 0; }); md.tag(1);
  ui.toggle(["Cold cache", "Warm cache"], i => { warm = i; step = 0; sayDns(); }); md.tag(1);
  resetLoss(); md.show(0);
  let playT = 0;
  api.onDown = m => {
    if (mode !== 0) return; let best = null, bd = 22;
    flying.forEach(p => { if (p.ack) return; const q = ppos(p); const d = Math.hypot(q.x - m.x, q.y - m.y); if (d < bd) { bd = d; best = p; } });
    if (best) sel = best;
  };
  function ppos(p) { const a = P[p.path[p.seg]], b = P[p.path[p.seg + 1]] || a; return { x: lerp(a.x, b.x, p.u), y: lerp(a.y, b.y, p.u) }; }
  function drawLoss(dt) {
    const { w, h } = api, top = small(api) ? 92 : 70;
    P = place({ x: 34, y: top, w: w - 68, h: h - top - 84 });
    drawNet(ctx, P, [], { ends: ["Sender " + SRC, "Server " + DST.slice(-5)] });
    // sender logic
    const sp = Math.max(110, Math.min(w, h) * 0.45), timeout = 2.2 * (w / sp) + 0.5;
    if (now - lastSend > 0.22) {
      const i = st.findIndex(s => !s.acked && (s.tries === 0 || now - s.sentAt > timeout));
      if (i >= 0) { const s = st[i]; if (s.tries) stats.re++; s.tries++; s.sentAt = now; stats.sent++; launch(i, false); lastSend = now; }
    }
    flying.forEach(p => {
      const a = P[p.path[p.seg]], b = P[p.path[p.seg + 1]]; p.u += sp * dt / Math.max(1, Math.hypot(b.x - a.x, b.y - a.y));
      if (p.u >= 1) {
        p.seg++; p.u = 0; p.ttl--;
        if (p.seg === p.dead) { p.gone = true; stats.lost++; puffs.push({ ...P[p.path[p.seg]], life: 1, ack: p.ack }); return; }
        if (p.seg >= p.path.length - 1) { p.gone = true; if (p.ack) st[p.seq].acked = true; else { st[p.seq].got = true; launch(p.seq, true); } }
      }
    });
    flying = flying.filter(p => !p.gone);
    puffs.forEach(f => { f.life -= dt * 0.8; ctx.globalAlpha = Math.max(0, f.life); ctx.strokeStyle = C.red; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(f.x, f.y, 10 + (1 - f.life) * 22, 0, 7); ctx.stroke(); text(ctx, f.ack ? "ACK lost" : "lost!", f.x, f.y - 18 - (1 - f.life) * 12, { align: "center", size: 11, color: C.red, weight: 700 }); ctx.globalAlpha = 1; });
    puffs = puffs.filter(f => f.life > 0);
    flying.forEach(p => {
      const q = ppos(p);
      if (p.ack) { ctx.fillStyle = C.green; ctx.beginPath(); ctx.arc(q.x, q.y, 6, 0, 7); ctx.fill(); text(ctx, "A" + (p.seq + 1), q.x, q.y - 9, { align: "center", size: 9, color: C.green }); }
      else { ctx.fillStyle = p === sel ? C.gold : C.sky; rr(ctx, q.x - 12, q.y - 8, 24, 16, 4); ctx.fill(); text(ctx, "#" + (p.seq + 1), q.x, q.y + 1, { align: "center", base: "middle", size: 10, weight: 700, color: "#06140f" }); }
    });
    // header card
    const hw = Math.min(w - 16, 360); ctx.fillStyle = "rgba(11,42,28,.92)"; rr(ctx, 8, 8, hw, top - 22, 8); ctx.fill(); ctx.strokeStyle = C.faint; ctx.stroke();
    if (sel) {
      const f = [["IP src", SRC], ["IP dst", DST], ["TTL", sel.ttl], ["proto", "TCP"], ["seq", 1000 + sel.seq * 1460], ["data", "1460 bytes"]];
      const cols = small(api) ? 2 : 3, cw = (hw - 12) / cols;
      f.forEach(([k, v], i) => { const x = 14 + (i % cols) * cw, y = 26 + Math.floor(i / cols) * 17; text(ctx, k, x, y, { size: 10, color: C.dim }); text(ctx, String(v), x + 38, y, { size: 11, color: k === "TTL" ? C.gold : C.ink, weight: 600 }); });
    } else text(ctx, "Packet header appears here. Tap a flying packet.", 16, 30, { size: 11, color: C.dim });
    // status rows
    const bw = Math.min(30, (w / 2 - 30) / N);
    text(ctx, "sender: waiting for ACK?", 10, h - 46, { size: 10, color: C.dim }); text(ctx, "receiver got", w - 10, h - 46, { size: 10, color: C.dim, align: "right" });
    st.forEach((s, i) => {
      ctx.fillStyle = s.acked ? C.green : s.tries > 1 ? C.amber : s.tries ? "rgba(111,211,255,.5)" : C.faint; rr(ctx, 10 + i * bw, h - 38, bw - 3, 20, 4); ctx.fill();
      text(ctx, i + 1, 10 + i * bw + (bw - 3) / 2, h - 27, { align: "center", base: "middle", size: 10, weight: 700, color: "#06140f" });
      ctx.fillStyle = s.got ? C.pink : C.faint; rr(ctx, w - 10 - (N - i) * bw, h - 38, bw - 3, 20, 4); ctx.fill();
    });
    const done = st.every(s => s.acked); if (!done) stats.t = now - stats.t0;
    r.innerHTML = `Sent <b>${stats.sent}</b> · lost <b style="color:${C.red}">${stats.lost}</b> · retransmitted <b style="color:${C.amber}">${stats.re}</b> · delivered <b>${st.filter(s => s.got).length}/${N}</b>${done ? ` · all ACKed in ${stats.t.toFixed(1)} s` : ""}. Amber = resent after its timer ran out with no ACK. TTL drops by 1 at every router.`;
  }
  function drawDns(dt) {
    const { w, h } = api, S = steps();
    if (play) { playT += dt; if (playT > 1.1) { playT = 0; if (step < S.length) { step++; prog = 0; sayDns(); } else { play = false; } } }
    prog = Math.min(1, prog + dt * 2.2);
    const nc = COLS.length, X = i => 10 + (i + 0.5) * (w - 20) / nc, y0 = 52, dy = (h - y0 - 14) / Math.max(S.length, 8);
    COLS.forEach((c, i) => {
      const lab = w < 640 ? SHORT[i] : c; text(ctx, lab, X(i), 24, { align: "center", size: w < 640 ? 10 : 12, weight: 600, color: i === 0 ? C.sky : i === 5 ? C.pink : C.ink });
      ctx.strokeStyle = C.faint; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(i), 34); ctx.lineTo(X(i), h - 8); ctx.stroke();
    });
    for (let i = 0; i < step; i++) {
      const [f, tt, lab] = S[i], k = i === step - 1 ? prog : 1, x1 = X(f), y1 = y0 + i * dy, x2 = lerp(x1, X(tt), k), y2 = y1 + dy * 0.8 * k;
      const col = S[i][4] || (f === 1 || tt === 1) ? C.lilac : C.gold;
      arrow(ctx, x1, y1, x2, y2, col, i === step - 1 ? 2.5 : 1.5);
      if (k > 0.6) text(ctx, lab, (x1 + X(tt)) / 2, y1 + dy * 0.4 - 4, { align: "center", size: w < 440 ? 9 : 11, color: i === step - 1 ? C.ink : C.dim });
    }
    if (!step) text(ctx, "Press Next step", w / 2, h / 2, { align: "center", size: 14, color: C.dim });
  }
  return (t, dt) => { now += dt; bg(api); if (mode === 0) drawLoss(dt); else drawDns(dt); };
}

// ── Scholar: Dijkstra, the layer cake, latency vs bandwidth
function scholar(api) {
  const { ctx, ui } = api;
  const md = modal(ui);
  let mode = 0, P = [];
  const r = ui.readout();
  // Dijkstra
  let cut = Array(EDGES.length).fill(false), target = 8, dist, prev, vis, relaxed = [], cur = -1, running = false, tick = 0, log = "";
  function init() { dist = Array(9).fill(Infinity); prev = Array(9).fill(-1); vis = Array(9).fill(false); dist[0] = 0; relaxed = []; cur = -1; log = "Start: dist(A) = 0, every other router ∞. Priority queue = {A:0}."; sayD(); }
  function stepD() {
    let u = -1; for (let i = 0; i < 9; i++) if (!vis[i] && dist[i] < Infinity && (u < 0 || dist[i] < dist[u])) u = i;
    if (u < 0) { running = false; log = "Queue empty: every reachable router is settled."; sayD(); return; }
    vis[u] = true; cur = u; relaxed = [];
    const parts = [];
    adj(cut)[u].forEach(([v, ei]) => { if (vis[v]) return; const nd = dist[u] + WTS[ei]; if (nd < dist[v]) { parts.push(`${NAMES[v]}: ${dist[v] === Infinity ? "∞" : dist[v]} → ${nd}`); dist[v] = nd; prev[v] = u; relaxed.push(ei); } });
    log = `Pop ${NAMES[u]} (dist ${dist[u]}). Relax: ${parts.join(", ") || "no improvements"}.`;
    if (vis.every((x, i) => x || dist[i] === Infinity)) running = false;
    sayD();
  }
  function pathTo(t) { if (dist[t] === Infinity || !vis[t]) return []; const p = [t]; while (prev[p[0]] >= 0) p.unshift(prev[p[0]]); return p; }
  function sayD() {
    if (mode !== 0 || !vis) return;
    const q = []; for (let i = 0; i < 9; i++) if (!vis[i] && dist[i] < Infinity) q.push(`${NAMES[i]}:${dist[i]}`);
    const E = cut.filter(c => !c).length, p = pathTo(target);
    r.textContent = `${log}  Queue: {${q.join(", ")}}.  ${p.length ? `Shortest A → ${NAMES[target]}: ${p.map(i => NAMES[i]).join("-")} cost ${dist[target]}. ` : dist[target] === Infinity && vis.some(v => v) && !running && q.length === 0 ? `${NAMES[target]} is unreachable. ` : ""}V = 9, E = ${E}; with a binary heap Dijkstra costs O((V + E) log V).`;
  }
  // layers
  const LAY = [
    ["Application", "HTTP, DNS", C.pink, "Application layer: the message itself, e.g. 'GET /index.html'. Protocols: HTTP, DNS, SMTP."],
    ["Transport", "TCP / UDP", C.gold, "Transport layer adds ports (which program) and, for TCP, sequence numbers, ACKs and flow control. A 20 byte TCP header."],
    ["Network", "IP", C.sky, "Network layer adds source and destination IP addresses and a TTL. Routers look only at this header to forward packets. A 20 byte IPv4 header (40 for IPv6)."],
    ["Link", "Ethernet, Wi-Fi", C.leaf, "Link layer adds hardware (MAC) addresses for the next hop only, plus a checksum. It is rewritten at every router."],
    ["Physical", "light, radio, volts", C.copper, "Physical layer turns bits into signals: pulses of light in fibre, radio waves, or voltages on copper."],
  ];
  let lt = 0, lpause = false, lsel = -1;
  // latency
  let rtt = 80, bwE = 2, sizeE = 2, proto = 0;
  const bw = () => Math.pow(10, bwE) * 1e6, size = () => Math.pow(10, sizeE) * 1e3;
  function fetchTime(R, B, S) {
    const setup = (proto ? 1 : 2) * R; let rem = S, cw = 14600, ss = 0, rounds = 0;
    while (rem > 0) { if (cw * 8 / B >= R) { ss += rem * 8 / B + R / 2; break; } const s = Math.min(cw, rem); rem -= s; rounds++; ss += rem > 0 ? R : s * 8 / B + R / 2; cw *= 2; }
    return { setup, ss, rounds, tx: S * 8 / B, total: setup + ss };
  }
  const fmtT = s => s < 1 ? (s * 1000).toFixed(s < 0.01 ? 1 : 0) + " ms" : s.toFixed(2) + " s";
  const fmtB = b => b >= 1e9 ? b / 1e9 + " Gbps" : b >= 1e6 ? (b / 1e6).toFixed(b < 1e7 ? 1 : 0) + " Mbps" : b + " bps";
  const fmtS = s => s >= 1e9 ? (s / 1e9).toFixed(1) + " GB" : s >= 1e6 ? (s / 1e6).toFixed(1) + " MB" : (s / 1e3).toFixed(0) + " KB";
  ui.toggle(["Dijkstra routing", "Layers", "Latency vs bandwidth"], i => { mode = i; md.show(i); if (i === 0) sayD(); if (i === 1) r.textContent = "Watch a web request get wrapped in headers going down the stack, cross the wire as bits, and get unwrapped going up. Tap a layer for details."; });
  ui.button("Step", () => { if (cur < 0 && !vis.some(v => v)) init(); stepD(); }); md.tag(0);
  ui.button("Run", () => { init(); running = true; tick = 0; }); md.tag(0);
  ui.button("Restore links", () => { cut.fill(false); init(); }); md.tag(0);
  ui.button("Pause", b => { lpause = !lpause; b.textContent = lpause ? "Play" : "Pause"; }); md.tag(1);
  ui.slider("Round-trip time", 1, 600, 1, rtt, v => { rtt = v; return v + " ms"; }); md.tag(2);
  ui.slider("Bandwidth", 0, 4, 0.1, bwE, v => { bwE = v; return fmtB(Math.round(bw() / 1e5) * 1e5); }); md.tag(2);
  ui.slider("File size", 0, 6, 0.1, sizeE, v => { sizeE = v; return fmtS(size()); }); md.tag(2);
  ui.toggle(["TCP + TLS 1.3", "QUIC"], i => { proto = i; }); md.tag(2);
  init(); md.show(0); sayD();
  api.onDown = m => {
    if (mode === 0) {
      const n = hitNode(P, m, 20); if (n >= 0) { target = n; sayD(); return; }
      let be = -1, bd = 14;
      EDGES.forEach(([u, v], i) => { const a = P[u], b = P[v], dx = b.x - a.x, dy = b.y - a.y, k = clamp(((m.x - a.x) * dx + (m.y - a.y) * dy) / (dx * dx + dy * dy), 0, 1), d = Math.hypot(a.x + k * dx - m.x, a.y + k * dy - m.y); if (d < bd) { bd = d; be = i; } });
      if (be >= 0) { cut[be] = !cut[be]; init(); log = `${cut[be] ? "Cut" : "Restored"} link ${NAMES[EDGES[be][0]]}-${NAMES[EDGES[be][1]]}. Press Run to recompute routes.`; sayD(); }
    } else if (mode === 1) {
      const { h } = api, rh = (h - 60) / 5, i = Math.floor((m.y - 40) / rh);
      if (i >= 0 && i < 5) { lsel = i; r.textContent = LAY[i][3]; }
    }
  };
  function drawD(dt) {
    const { w, h } = api;
    if (running) { tick += dt; if (tick > 0.8) { tick = 0; stepD(); } }
    P = place({ x: 36, y: 40, w: w - 72, h: h - 76 });
    const path = pathTo(target), onP = new Set(); for (let i = 1; i < path.length; i++) { const a = path[i - 1], b = path[i]; onP.add(EDGES.findIndex(([u, v]) => (u === a && v === b) || (u === b && v === a))); }
    EDGES.forEach(([u, v], i) => {
      const a = P[u], b = P[v]; ctx.lineWidth = onP.has(i) ? 5 : relaxed.includes(i) ? 3 : 2;
      ctx.strokeStyle = cut[i] ? "rgba(255,93,93,.35)" : onP.has(i) ? C.gold : relaxed.includes(i) ? C.sky : "rgba(224,163,106,.45)";
      if (cut[i]) ctx.setLineDash([4, 5]); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.setLineDash([]);
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; ctx.fillStyle = C.bg; ctx.beginPath(); ctx.arc(mx, my, 8, 0, 7); ctx.fill();
      text(ctx, cut[i] ? "✕" : WTS[i], mx, my + 1, { align: "center", base: "middle", size: 10, weight: 700, color: cut[i] ? C.red : C.ink });
    });
    P.forEach((p, i) => {
      ctx.fillStyle = i === cur ? C.gold : vis[i] ? C.green : C.pcb; ctx.strokeStyle = i === target ? C.pink : i === 0 ? C.sky : C.leaf; ctx.lineWidth = i === target || i === 0 ? 3 : 1.5;
      ctx.beginPath(); ctx.arc(p.x, p.y, 13, 0, 7); ctx.fill(); ctx.stroke();
      text(ctx, NAMES[i], p.x, p.y + 1, { align: "center", base: "middle", size: 12, weight: 700, color: vis[i] || i === cur ? "#06140f" : C.ink });
      text(ctx, dist[i] === Infinity ? "∞" : dist[i], p.x + 15, p.y - 12, { size: 11, weight: 700, color: C.gold });
    });
    text(ctx, "Tap a link to cut it. Tap a router to choose the destination (pink).", w / 2, 18, { align: "center", size: small(api) ? 10 : 12, color: C.dim });
  }
  function drawL(dt) {
    const { w, h } = api; if (!lpause) lt = (lt + dt * 0.45) % 10;
    const rh = (h - 60) / 5, lw = Math.min(150, w * 0.3), xl = 8, xr = w - 8 - lw;
    LAY.forEach(([n, ex, col], i) => {
      const y = 40 + i * rh;
      [xl, xr].forEach(x => { ctx.fillStyle = i === lsel ? "rgba(255,207,90,.15)" : "rgba(11,42,28,.8)"; rr(ctx, x, y + 3, lw, rh - 6, 6); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.stroke(); text(ctx, n, x + 8, y + rh / 2 - 2, { size: small(api) ? 11 : 13, weight: 700, color: col }); text(ctx, ex, x + 8, y + rh / 2 + 12, { size: 10, color: C.dim }); });
    });
    text(ctx, "sender", xl + lw / 2, 28, { align: "center", size: 11, color: C.sky }); text(ctx, "receiver", xr + lw / 2, 28, { align: "center", size: 11, color: C.pink });
    // phase: 0..4 down (layer index), 4..6 across, 6..10 up
    let layer, x, side;
    if (lt < 4) { layer = lt; side = 0; } else if (lt < 6) { layer = 4; side = (lt - 4) / 2; } else { layer = 4 - (lt - 6); side = 1; }
    const wraps = Math.floor(clamp(layer, 0, 3.999)) + (layer >= 4 ? 1 : 0);
    const segs = [["data", C.pink, 46]];
    if (wraps >= 1) segs.unshift(["TCP", C.gold, 28]); if (wraps >= 2) segs.unshift(["IP", C.sky, 22]); if (wraps >= 3) { segs.unshift(["Eth", C.leaf, 26]); segs.push(["", C.leaf, 8]); }
    const tw = segs.reduce((s, q) => s + q[2], 0), cx = lerp(xl + lw + 10 + tw / 2, xr - 10 - tw / 2, side);
    const y = 40 + clamp(layer, 0, 4) * rh + rh / 2;
    if (layer >= 4 && lt >= 4 && lt < 6) {
      ctx.strokeStyle = C.copper; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(xl + lw, y); ctx.lineTo(xr, y); ctx.stroke();
      let s = ""; for (let i = 0; i < 18; i++) s += ((i * 7 + Math.floor(lt * 20)) % 3) ? "1" : "0";
      text(ctx, s, cx, y - 8, { align: "center", size: 12, weight: 700, color: C.copper });
    } else {
      x = cx - tw / 2; segs.forEach(([l, col, sw]) => { ctx.fillStyle = col; ctx.fillRect(x, y - 10, sw - 1, 20); text(ctx, l, x + sw / 2, y + 1, { align: "center", base: "middle", size: 10, weight: 700, color: "#06140f" }); x += sw; });
    }
    text(ctx, "Each layer only talks to the layer above and below it.", w / 2, h - 8, { align: "center", size: 10, color: C.dim });
  }
  function drawB() {
    const { w, h } = api, B = bw(), S = size(), R = rtt / 1000, ft = fetchTime(R, B, S), bdp = B * R / 8;
    // pipe
    const pw = (w - 40) * clamp(0.25 + Math.log10(rtt) / 3.2, 0.25, 1), ph = clamp(4 + bwE * 9, 4, 42), py = 46;
    ctx.fillStyle = "rgba(111,211,255,.18)"; rr(ctx, 20, py, pw, ph, ph / 2); ctx.fill(); ctx.strokeStyle = C.sky; ctx.lineWidth = 1.5; ctx.stroke();
    text(ctx, `pipe length = latency (${rtt} ms round trip), width = bandwidth (${fmtB(Math.round(B / 1e5) * 1e5)})`, 20, 30, { size: small(api) ? 10 : 12, color: C.dim });
    text(ctx, `bits in flight to fill it (bandwidth × delay): ${fmtS(Math.max(1000, bdp))}`, 20, py + ph + 18, { size: small(api) ? 10 : 12, color: C.sky });
    // breakdown bar
    const by = py + ph + 34, bwid = w - 40, tot = ft.total || 1;
    const parts = [[ft.setup, C.lilac, `handshake ${proto ? 1 : 2} RTT`], [ft.ss - Math.min(ft.ss, ft.tx), C.gold, `waiting on round trips (${ft.rounds} slow-start rounds)`], [Math.min(ft.ss, ft.tx), C.leaf, "pushing bits"]];
    let x = 20; parts.forEach(([v, col]) => { const ww = bwid * v / tot; ctx.fillStyle = col; ctx.fillRect(x, by, ww, 16); x += ww; });
    text(ctx, `total ≈ ${fmtT(ft.total)} for ${fmtS(S)}`, 20, by + 32, { size: 13, weight: 700, color: C.ink });
    parts.forEach(([v, col, l], i) => text(ctx, `■ ${l}: ${fmtT(v)}`, 20, by + 50 + i * 15, { size: 11, color: col }));
    // curve: total time vs bandwidth
    const gx = 50, gy = by + 104, gw = w - 70, gh = h - gy - 30;
    if (gh > 50) {
      ctx.strokeStyle = C.faint; ctx.lineWidth = 1; ctx.strokeRect(gx, gy, gw, gh);
      const pts = []; let mx = 0; for (let i = 0; i <= 60; i++) { const e = i / 15, v = fetchTime(R, Math.pow(10, e) * 1e6, S).total; pts.push([e, v]); mx = Math.max(mx, v); }
      const Yv = v => gy + gh - Math.log10(1 + v * 1000) / Math.log10(1 + mx * 1000) * gh;
      ctx.strokeStyle = C.gold; ctx.lineWidth = 2; ctx.beginPath(); pts.forEach(([e, v], i) => { const px = gx + e / 4 * gw; i ? ctx.lineTo(px, Yv(v)) : ctx.moveTo(px, Yv(v)); }); ctx.stroke();
      ctx.fillStyle = C.coral; ctx.beginPath(); ctx.arc(gx + bwE / 4 * gw, Yv(ft.total), 5, 0, 7); ctx.fill();
      ctx.strokeStyle = C.lilac; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(gx, Yv(ft.setup)); ctx.lineTo(gx + gw, Yv(ft.setup)); ctx.stroke(); ctx.setLineDash([]);
      ["1M", "10M", "100M", "1G", "10G"].forEach((l, i) => text(ctx, l, gx + i / 4 * gw, gy + gh + 13, { align: "center", size: 10, color: C.dim }));
      text(ctx, "time vs bandwidth: it flattens out at the latency floor (dashed)", gx + 4, gy + 12, { size: 10, color: C.dim });
    }
    r.textContent = `Simple model: ${proto ? "QUIC sets up transport and encryption in 1 round trip" : "TCP then TLS 1.3 handshakes cost 2 round trips"}, then TCP-style slow start begins at 10 segments (14.6 KB) and doubles each round trip until the pipe is full. For small files, latency dominates and extra bandwidth barely helps.`;
  }
  return (t, dt) => { bg(api); if (mode === 0) drawD(dt); else if (mode === 1) drawL(dt); else drawB(); };
}

// ── Frontier: QUIC handshakes, head-of-line blocking, BGP hijacks + RPKI, LEO latency
function frontier(api) {
  const { ctx, ui } = api;
  const md = modal(ui);
  let mode = 0;
  const r = ui.readout();
  // QUIC
  let qrtt = 100, resume = 0, qt = 0;
  const TCP1 = [["SYN", 0], ["SYN-ACK", 1], ["ACK + ClientHello", 0], ["ServerHello … Finished", 1], ["Finished + GET", 0], ["response", 1]];
  const TCP0 = [["SYN", 0], ["SYN-ACK", 1], ["ACK + ClientHello + 0-RTT GET", 0], ["ServerHello + response", 1]];
  const Q1 = [["Initial: ClientHello", 0], ["ServerHello … Finished", 1], ["Finished + GET", 0], ["response", 1]];
  const Q0 = [["Initial + 0-RTT GET", 0], ["ServerHello + response", 1]];
  // HOL
  let lost = 4, ht = 0;
  const NP = 12, GAP = 0.25, HRTT = 1.2;
  // BGP
  const AS = [[0.08, 0.5], [0.25, 0.2], [0.25, 0.8], [0.42, 0.5], [0.45, 0.1], [0.45, 0.9], [0.62, 0.3], [0.62, 0.72], [0.8, 0.15], [0.8, 0.5], [0.8, 0.85], [0.95, 0.32], [0.95, 0.68]];
  const AL = [[0, 1], [0, 2], [1, 3], [2, 3], [1, 4], [2, 5], [3, 6], [3, 7], [4, 6], [5, 7], [6, 8], [6, 9], [7, 9], [7, 10], [8, 11], [9, 11], [9, 12], [10, 12], [4, 8], [11, 12]];
  const LEG = 0, ATK = 12, ROVORDER = [3, 6, 7, 9, 1, 2, 4, 5, 8, 10, 11];
  let atk = 1, rovPct = 0, rov = Array(13).fill(false), routes = [], hij = [];
  function bgp() {
    rov.fill(false); const k = Math.round(rovPct / 100 * ROVORDER.length); ROVORDER.slice(0, k).forEach(i => { rov[i] = true; }); extra.forEach(i => { rov[i] = !rov[i]; });
    const nb = AS.map(() => []); AL.forEach(([a, b]) => { nb[a].push(b); nb[b].push(a); });
    // path-vector: routes for the real /24 (both origins compete only if same prefix)
    const solve = (origins) => {
      let R = AS.map((_, i) => origins.includes(i) ? { o: i, len: 0, nh: -1 } : null);
      for (let it = 0; it < 20; it++) {
        const N2 = R.map((cur, v) => {
          if (origins.includes(v)) return cur; let best = null;
          nb[v].forEach(u => { const q = R[u]; if (!q) return; if (q.o === ATK && rov[v]) return; const c = { o: q.o, len: q.len + 1, nh: u }; if (!best || c.len < best.len || (c.len === best.len && c.o === LEG && best.o !== LEG)) best = c; });
          return best;
        });
        R = N2;
      }
      return R;
    };
    if (atk === 0) { routes = solve([LEG]); hij = []; }
    else if (atk === 1) { routes = solve([LEG, ATK]); hij = []; }
    else { routes = solve([LEG]); hij = solve([ATK]); }
    sayBgp();
  }
  let extra = new Set();
  function sayBgp() {
    if (mode !== 2) return;
    let bad = 0; for (let i = 1; i < 12; i++) { if ((atk === 2 && hij[i]) || (routes[i] && routes[i].o === ATK)) bad++; }
    const nrov = rov.filter((x, i) => x && i !== LEG && i !== ATK).length;
    r.textContent = atk === 0 ? "Normal day: AS 64500 (green, left) announces 198.51.100.0/24 and every network learns a path to it, hop by hop. Gold rings = networks doing RPKI route origin validation (ROV)."
      : `${atk === 1 ? "Same-prefix hijack: AS 64666 (red, right) falsely announces 198.51.100.0/24. Networks closer to it prefer its shorter path." : "More-specific hijack: AS 64666 announces 198.51.100.0/25. Routers always prefer the longest matching prefix, so it wins wherever it spreads."}  Hijacked: ${bad} of 11 networks. ROV on ${nrov} of 11: they drop the announcement because the signed ROA says only AS 64500 may originate this prefix, and they do not pass it on.`;
  }
  // LEO
  let km = 5600;
  ui.toggle(["QUIC", "Head-of-line", "BGP + RPKI", "LEO satellites"], i => { mode = i; md.show(i); if (i === 2) sayBgp(); if (i === 1) r.textContent = "Three streams (say, three images) share one connection. One packet is lost and must be resent a round trip later. TCP delivers one ordered byte stream, so every stream waits. QUIC orders each stream separately."; });
  ui.slider("Round-trip time", 10, 300, 5, qrtt, v => { qrtt = v; return v + " ms"; }); md.tag(0);
  ui.toggle(["First visit", "Return visit (0-RTT)"], i => { resume = i; qt = 0; }); md.tag(0);
  ui.button("Lose a different packet", () => { lost = 1 + Math.floor(rnd(0, NP - 2)); ht = 0; }); md.tag(1);
  ui.toggle(["No attack", "Same-prefix hijack", "More-specific /25"], i => { atk = i; bgp(); }); md.tag(2);
  ui.slider("ROV adoption", 0, 100, 10, 0, v => { rovPct = v; extra = new Set(); bgp(); return v + "%"; }); md.tag(2);
  ui.slider("Distance between cities", 500, 18000, 100, km, v => { km = v; return fmt(v) + " km"; }); md.tag(3);
  md.show(0);
  let AP = [];
  api.onDown = m => {
    if (mode !== 2) return; const i = hitNode(AP, m, 20);
    if (i > 0 && i < 12) { extra.has(i) ? extra.delete(i) : extra.add(i); bgp(); }
  };
  function ladder(x0, x1, y0, dy, steps, title, col, shown) {
    const { w } = api; text(ctx, title, (x0 + x1) / 2, y0 - 26, { align: "center", size: w < 440 ? 11 : 13, weight: 700, color: col });
    text(ctx, "client", x0, y0 - 10, { align: "center", size: 10, color: C.dim }); text(ctx, "server", x1, y0 - 10, { align: "center", size: 10, color: C.dim });
    const H = steps.length * dy; ctx.strokeStyle = C.faint; ctx.lineWidth = 1; [x0, x1].forEach(x => { ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y0 + H + 10); ctx.stroke(); });
    steps.forEach(([l, dir], i) => {
      const k = clamp(shown - i, 0, 1); if (k <= 0) return; const ya = y0 + i * dy, xa = dir ? x1 : x0, xb = dir ? x0 : x1;
      const last = i === steps.length - 1;
      arrow(ctx, xa, ya, lerp(xa, xb, k), ya + dy * k, last ? C.green : /GET/.test(l) ? C.gold : col, last ? 2.5 : 1.6);
      if (k > 0.5) text(ctx, l, (x0 + x1) / 2, ya + dy / 2 - 3, { align: "center", size: w < 440 ? 8.5 : 10.5, color: C.ink });
    });
    const rt = steps.length / 2; text(ctx, `${rt} RTT = ${rt * qrtt} ms`, (x0 + x1) / 2, y0 + H + 26, { align: "center", size: 13, weight: 700, color: C.green });
  }
  function drawQ(dt) {
    const { w, h } = api; qt += dt * 1.6; const L = resume ? TCP0 : TCP1, R = resume ? Q0 : Q1;
    const dy = Math.min(52, (h - 110) / 6), shown = qt % (L.length + 3);
    ladder(w * 0.07, w * 0.43, 54, dy, L, "TCP + TLS 1.3", C.sky, shown);
    ladder(w * 0.57, w * 0.93, 54, dy, R, "QUIC (HTTP/3)", C.pink, shown);
    const saved = (L.length - R.length) / 2;
    r.textContent = `${resume ? "Return visit: both can send the request early (0-RTT) using a key remembered from last time, but TCP still needs its own handshake first." : "First visit: TCP needs a round trip to open the connection, then TLS needs another to agree keys. QUIC merges transport and TLS 1.3 into one handshake."}  QUIC saves ${saved} round trip = ${saved * qrtt} ms before the first byte of the page. (Old TLS 1.2 over TCP: 4 RTT.) QUIC runs over UDP and encrypts almost all of its headers.`;
  }
  function drawH(dt) {
    const { w, h } = api; ht = (ht + dt * 0.9) % 5.5;
    const arr = Array.from({ length: NP }, (_, i) => i * GAP + (i === lost ? HRTT : 0));
    const sCol = [C.coral, C.sky, C.leaf];
    const deliver = q => arr.map((a, j) => { let m = a; for (let k = 0; k < j; k++) if (!q || k % 3 === j % 3) m = Math.max(m, arr[k]); return m; });
    const gx = 70, gw = w - 90, T = 4.5, X = s => gx + s / T * gw;
    [[0, "TCP", deliver(false)], [1, "QUIC", deliver(true)]].forEach(([b, lab, dl]) => {
      const y0 = 40 + b * (h - 60) / 2, rh = Math.min(30, (h - 120) / 6);
      text(ctx, lab, 10, y0 + rh * 1.5, { size: 14, weight: 700, color: b ? C.pink : C.sky, base: "middle" });
      let wait = 0;
      for (let s = 0; s < 3; s++) { const y = y0 + s * rh + rh / 2; ctx.strokeStyle = C.faint; ctx.beginPath(); ctx.moveTo(gx, y); ctx.lineTo(gx + gw, y); ctx.stroke(); text(ctx, "stream " + (s + 1), gx + gw, y - 6, { align: "right", size: 9, color: C.dim }); }
      dl.forEach((d, j) => {
        wait += d - arr[j] > 0.001 ? d - arr[j] : 0;
        const y = y0 + (j % 3) * rh + rh / 2, late = d - (j * GAP) > 0.01;
        if (ht < d) { if (ht > arr[j] && j !== lost) { ctx.strokeStyle = C.amber; ctx.lineWidth = 1.5; ctx.strokeRect(X(arr[j]) - 6, y - 6, 12, 12); } return; }
        ctx.fillStyle = j === lost ? C.red : late ? C.amber : sCol[j % 3]; ctx.beginPath(); ctx.arc(X(d), y, 6, 0, 7); ctx.fill();
        if (late && d - arr[j] > 0.01) { ctx.strokeStyle = C.amber; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(arr[j]), y); ctx.lineTo(X(d) - 6, y); ctx.stroke(); }
      });
      text(ctx, `packets stuck waiting: ${dl.filter((d, j) => d - arr[j] > 0.01).length}, total extra wait ${(wait * 1000 / HRTT * 100 / 1000).toFixed(0)}% of an RTT ×10`, gx, y0 + rh * 3 + 14, { size: 10, color: C.dim });
    });
    ctx.strokeStyle = C.gold; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(ht), 30); ctx.lineTo(X(ht), h - 10); ctx.stroke();
    text(ctx, "time →   red = the lost packet (arrives late), amber = delivered packets held back waiting for it", w / 2, h - 6, { align: "center", size: small(api) ? 8.5 : 10, color: C.dim });
  }
  function drawBgp() {
    const { w, h } = api; AP = AS.map(([x, y]) => ({ x: 30 + x * (w - 60), y: 36 + y * (h - 80) }));
    AL.forEach(([a, b]) => { ctx.strokeStyle = C.faint; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(AP[a].x, AP[a].y); ctx.lineTo(AP[b].x, AP[b].y); ctx.stroke(); });
    AS.forEach((_, i) => {
      const use = atk === 2 && hij[i] ? hij[i] : routes[i];
      if (use && use.nh >= 0) { const bad = use.o === ATK; arrow(ctx, AP[i].x, AP[i].y, lerp(AP[i].x, AP[use.nh].x, 0.55), lerp(AP[i].y, AP[use.nh].y, 0.55), bad ? C.red : C.green, 2); }
    });
    AP.forEach((p, i) => {
      const use = atk === 2 && hij[i] ? hij[i] : routes[i], bad = use && use.o === ATK;
      ctx.fillStyle = i === LEG ? C.green : i === ATK ? (atk ? C.red : "#4a2a2a") : bad ? "rgba(255,93,93,.55)" : use ? "rgba(61,220,132,.35)" : C.pcb;
      ctx.beginPath(); ctx.arc(p.x, p.y, 14, 0, 7); ctx.fill();
      if (rov[i] && i !== LEG && i !== ATK) { ctx.strokeStyle = C.gold; ctx.lineWidth = 3; ctx.stroke(); }
      text(ctx, i === LEG ? "64500" : i === ATK ? "64666" : String(64501 + i), p.x, p.y + 26, { align: "center", size: 9, color: C.dim });
    });
    text(ctx, "Tap a network to switch its ROV filter on or off (gold ring).", w / 2, 16, { align: "center", size: small(api) ? 10 : 12, color: C.dim });
    text(ctx, "green arrow = route toward the real owner, red = toward the hijacker", w / 2, h - 8, { align: "center", size: small(api) ? 9 : 11, color: C.dim });
  }
  function drawLeo() {
    const { w, h } = api, c = 299792, Re = 6371, d = km;
    const fib = 2 * d * 1.4 / (c / 1.47), geo = 2 * (2 * 35786 + d * 0.0) / c, leo = 2 * (2 * 550 + d * (Re + 550) / Re) / c, vac = 2 * d / c;
    // schematic
    const cx = w / 2, R = w * 1.6, cy = h * 0.42 + R, ang = clamp(d / Re, 0.08, 2.8) / (R / (w * 0.9)) * 0.9;
    const a0 = -Math.PI / 2 - Math.min(ang, 1.1) / 2, a1 = -Math.PI / 2 + Math.min(ang, 1.1) / 2;
    ctx.fillStyle = "#0e3b5c"; ctx.beginPath(); ctx.arc(cx, cy, R, Math.PI * 1.2, Math.PI * 1.8); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.fill();
    ctx.strokeStyle = C.sky; ctx.setLineDash([3, 5]); ctx.beginPath(); ctx.arc(cx, cy, R + 24, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke(); ctx.setLineDash([]);
    const pt = (a, rr2) => ({ x: cx + Math.cos(a) * rr2, y: cy + Math.sin(a) * rr2 });
    const A = pt(a0, R), B = pt(a1, R), A2 = pt(a0, R + 24), B2 = pt(a1, R + 24), G = { x: cx, y: 30 };
    ctx.strokeStyle = C.gold; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(G.x, G.y); ctx.lineTo(B.x, B.y); ctx.stroke();
    ctx.strokeStyle = C.leaf; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(A2.x, A2.y); ctx.arc(cx, cy, R + 24, a0, a1); ctx.lineTo(B.x, B.y); ctx.stroke();
    ctx.strokeStyle = C.coral; ctx.lineWidth = 2; ctx.setLineDash([6, 3]); ctx.beginPath(); ctx.arc(cx, cy, R - 6, a0, a1); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = C.gold; ctx.fillRect(G.x - 6, G.y - 4, 12, 8); text(ctx, "GEO satellite, 35,786 km up (not to scale)", G.x + 10, G.y + 4, { size: 10, color: C.gold });
    [A, B].forEach((p, i) => { ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, 7); ctx.fill(); text(ctx, i ? "city B" : "city A", p.x, p.y + 16, { align: "center", size: 10 }); });
    // bars
    const items = [["Light in vacuum, straight along the ground (limit)", vac, C.dim], ["Fibre (glass slows light ~1.47×, cables wander ~1.4×)", fib, C.coral], ["LEO, 550 km, laser links between satellites (ideal)", leo, C.leaf], ["GEO satellite, up and down twice", geo, C.gold]];
    const by = h * 0.5, bh = Math.min(26, (h - by - 20) / 4.5), mx = Math.max(...items.map(i => i[1])), bwid = w - 130;
    items.forEach(([l, v, col], i) => {
      const y = by + i * bh * 1.5; ctx.fillStyle = col; ctx.fillRect(10, y, Math.max(2, bwid * v / mx), bh * 0.6);
      text(ctx, (v * 1000).toFixed(0) + " ms", 14 + Math.max(2, bwid * v / mx), y + bh * 0.45, { size: 11, weight: 700, color: col });
      text(ctx, l, 10, y + bh * 0.6 + 11, { size: small(api) ? 9 : 10, color: C.dim });
    });
    r.textContent = `Best-case round trip over ${fmt(km)} km. Light in vacuum is about 47% faster than in glass, so a low satellite constellation with laser links can beat fibre over long distances, while GEO pays about 480 ms just climbing up and down. Real-world LEO round trips are higher (often 25 to 60 ms even for short hops) because of ground stations, scheduling and routing.`;
  }
  bgp();
  return (t, dt) => { bg(api); [drawQ, drawH, drawBgp, drawLeo][mode](dt); };
}

export default {
  id: "internet",
  title: "How the internet works",
  icon: "@",
  color: "#6fd3ff",
  hook: "When you send a video to a friend, it gets chopped into thousands of tiny pieces that race around the world by different roads, and still arrive in perfect order. How?",
  levels: {
    explorer: {
      headline: "A message in many little envelopes",
      story: [
        "When you send a message across the internet, it does not travel as one big lump. Your computer chops it into small pieces called packets. Each packet is like an envelope with a few letters inside, plus a label saying where it is going and which number piece it is.",
        "The envelopes travel through special computers called routers. A router is like a helpful crossroads sign. It looks at the label on each packet and sends it one step closer to where it needs to go. Your packets might hop through ten or twenty routers, some of them in other countries, in less than a blink.",
        "Here is the clever part: packets from the same message can take different roads! If one road is busy or a router breaks, the next packet simply goes another way. That is why the internet keeps working even when parts of it go wrong.",
        "Because the packets can arrive in a jumbled order, your friend's computer uses the numbers on them to put the pieces back together, like a jigsaw puzzle with numbered pieces. If a piece goes missing, the computers notice and ask for it to be sent again.",
      ],
      analogy: "Sending a message online is like posting a long letter as a stack of numbered postcards: each postcard can go by a different van, and your friend sorts them by number when they arrive.",
      ideas: [
        "Messages are split into small numbered pieces called packets.",
        "Routers pass packets along, one step at a time, toward their destination.",
        "Different packets can take different paths, so a broken road does not stop the message.",
        "The receiving computer puts packets back in order using their numbers.",
      ],
      tryIt: "Press Send a message and watch the coloured packets take different roads. Then tap one or two routers to break them and send again: do the packets still get through?",
      quiz: [
        { q: "What happens to a message before it travels over the internet?", options: ["It is printed out", "It is chopped into small packets", "It is turned into a picture", "Nothing, it goes in one piece"], answer: 1, why: "Messages are split into packets, small pieces that each carry an address label and a number." },
        { q: "A router in the middle of the network breaks. What happens to the packets?", options: ["The whole internet stops", "They wait forever", "They find another path around it", "They turn back home"], answer: 2, why: "The internet has many roads between places, so routers send packets another way." },
        { q: "Packets arrive in the order 3, 1, 2. How does the computer fix that?", options: ["It throws them away", "It uses the number on each packet to sort them", "It asks you to sort them", "It cannot fix it"], answer: 1, why: "Each packet carries a sequence number, so the receiver can put them back in the right order." },
      ],
    },
    builder: {
      headline: "IP addresses, DNS and the TCP handshake",
      story: [
        "Every device on the internet has an IP address, a number such as 203.0.113.7 (IPv4, 32 bits) or a much longer IPv6 address (128 bits). Each packet starts with a header: the source and destination IP addresses, a TTL (time to live) counter that every router lowers by 1 so lost packets cannot loop forever, and a note saying which protocol is inside.",
        "Humans prefer names like example.org, so the Domain Name System (DNS) acts as the internet's phone book. Your computer asks a resolver, which may ask a root server, then the .org server, then the domain's own name server, until it gets the IP address. Answers are cached for a while, so most lookups are instant.",
        "IP itself makes no promises: packets can be lost, duplicated or arrive out of order. TCP (Transmission Control Protocol) builds a reliable stream on top. It starts with a three-way handshake (SYN, SYN-ACK, ACK), numbers every byte it sends, and expects acknowledgements (ACKs) back. If an ACK does not come back in time, the sender assumes the packet was lost and sends it again.",
        "This is why a bad Wi-Fi connection feels slow rather than broken: TCP keeps quietly resending lost pieces. It also slows down when it detects loss, because loss usually means a router somewhere is overloaded. That politeness, called congestion control, is what stops the internet from jamming up.",
      ],
      analogy: "DNS is the contacts app that turns a friend's name into their phone number; TCP is a careful courier who numbers every parcel and resends any that the receiver does not sign for.",
      ideas: [
        "An IP header carries source and destination addresses and a TTL that drops by 1 at each router.",
        "DNS turns names into IP addresses through a chain of servers, with caching.",
        "TCP opens with a 3-way handshake: SYN, SYN-ACK, ACK.",
        "Lost packets are detected by missing ACKs and retransmitted after a timeout.",
        "More loss means more retransmissions and a slower, but still correct, transfer.",
      ],
      tryIt: "In Packets & loss, tap a flying packet to read its header and watch the TTL fall. Raise the loss slider to 30% and count retransmissions. Then step through DNS + handshake with a cold and a warm cache.",
      quiz: [
        { q: "A packet leaves your computer with TTL = 64 and passes 5 routers. What is its TTL now?", options: ["64", "69", "59", "0"], answer: 2, why: "Each router subtracts 1, so 64 − 5 = 59. If it ever hits 0, the packet is dropped." },
        { q: "What does DNS do?", options: ["Encrypts your messages", "Turns a name like example.org into an IP address", "Speeds up your Wi-Fi", "Stores web pages"], answer: 1, why: "DNS is a distributed directory that maps human-friendly names to IP addresses." },
        { q: "How does TCP know a packet was lost?", options: ["The router sends an apology", "No acknowledgement arrives before the timer runs out (or duplicate ACKs pile up)", "The packet glows red", "It never finds out"], answer: 1, why: "The sender waits for ACKs; silence past the timeout, or repeated ACKs for an earlier byte, signals loss." },
      ],
    },
    scholar: {
      headline: "Routing algorithms, layering and the speed of light",
      story: [
        "Inside one network (an autonomous system), link-state protocols such as OSPF flood the map of links and costs to every router, and each router runs Dijkstra's algorithm to build a shortest-path tree. Dijkstra keeps a priority queue of tentative distances, repeatedly settles the closest unsettled node and relaxes its edges: if d(u) + w(u,v) < d(v), update d(v). With non-negative weights this is correct, and with a binary heap it runs in O((V + E) log V). Distance-vector protocols instead use distributed Bellman-Ford.",
        "The internet is organised in layers. The application layer (HTTP, DNS) hands data to the transport layer (TCP or UDP, which adds ports and, for TCP, reliability), which hands segments to the network layer (IP, which adds addresses), then to the link layer (Ethernet, Wi-Fi) and the physical layer. Each layer wraps the one above in its own header, called encapsulation. The narrow waist of IP lets any application run over any link technology.",
        "Two numbers describe a path: latency (how long one bit takes to cross, bounded below by the speed of light, about 200 km per millisecond in fibre) and bandwidth (how many bits per second fit). Their product, the bandwidth-delay product, is how much data must be in flight to keep the pipe full. TCP grows its congestion window gradually (slow start, then additive increase and multiplicative decrease, or newer algorithms such as CUBIC and BBR), so short transfers rarely reach full speed.",
        "The result surprises people: for a typical web page of a few hundred kilobytes, cutting round-trip time helps far more than adding bandwidth. That is why companies put servers close to users (content delivery networks), and why newer protocols work so hard to remove round trips.",
      ],
      analogy: "Bandwidth is the width of a motorway and latency is its length: adding lanes does not get one car to the far city any sooner.",
      ideas: [
        "Dijkstra: settle the closest node, relax its edges; O((V + E) log V) with a binary heap; needs non-negative weights.",
        "Link-state routing (OSPF, IS-IS) floods the topology and runs Dijkstra at every router.",
        "Encapsulation: each layer adds its own header; routers only read up to the IP header.",
        "Bandwidth-delay product = bits in flight needed to fill the pipe.",
        "Small transfers are latency bound: round trips, not bandwidth, dominate.",
      ],
      tryIt: "Run Dijkstra, then cut a link on the gold path and run again to see routes heal. In Latency vs bandwidth, fix a 200 KB page and compare raising bandwidth with lowering round-trip time.",
      quiz: [
        { q: "Why does Dijkstra's algorithm require non-negative edge weights?", options: ["Negative numbers cannot be stored", "Once a node is settled, a negative edge found later could still make its distance shorter", "It would run in exponential time", "Routers forbid negative numbers"], answer: 1, why: "Dijkstra assumes a settled node's distance is final; a negative edge could later undercut it. Bellman-Ford handles negative weights." },
        { q: "A link has 100 Mbps bandwidth and a 40 ms round-trip time. What is its bandwidth-delay product?", options: ["4 Mbit (500 KB)", "40 Mbit", "100 Mbit", "2.5 Mbit"], answer: 0, why: "100 × 10⁶ bit/s × 0.04 s = 4 × 10⁶ bits, which is 500 kilobytes in flight." },
        { q: "Which header does a router need to read to forward a packet?", options: ["The HTTP header", "The TCP header", "The IP header", "None"], answer: 2, why: "Forwarding uses the destination IP address; transport and application headers are end-to-end." },
      ],
    },
    frontier: {
      headline: "New transports, routing security and networks in orbit",
      story: [
        "QUIC, standardised as RFC 9000 in 2021, rebuilds the transport layer on top of UDP. It merges the transport and TLS 1.3 handshakes into one round trip (zero on a resumed connection), encrypts nearly all of its headers, multiplexes independent streams so one lost packet only stalls its own stream, and lets a connection survive a change of IP address, for example when your phone moves from Wi-Fi to mobile data. HTTP/3 (RFC 9114, 2022) runs on QUIC and by the mid 2020s carried a large share of web traffic. Open questions include CPU cost compared with kernel TCP, middlebox interference, and multipath QUIC.",
        "Between networks, routes are exchanged with BGP, a protocol that largely trusts what neighbours announce. Accidental or malicious hijacks happen: in 2008 a Pakistani ISP's announcement took YouTube offline globally, and in 2018 a hijack of Amazon DNS addresses was used to steal cryptocurrency. RPKI lets address holders sign Route Origin Authorizations, and route origin validation (RFC 6811) lets networks drop announcements from the wrong origin. As of 2025 roughly half or more of routed prefixes are covered by ROAs, but origin checks cannot stop a forged path; path validation (BGPsec, and the newer ASPA drafts) remains limited in deployment.",
        "Low Earth orbit constellations such as Starlink, at roughly 550 km, cut satellite latency from about 600 ms (geostationary) to tens of milliseconds, and laser links between satellites send light through vacuum, which is about 47% faster than through glass. Researchers study routing over a topology that moves every second, congestion control for rapidly changing paths, and whether space links could beat fibre for long-haul, latency-sensitive traffic.",
        "Further out is the quantum internet: networks that distribute entanglement rather than bits, enabling quantum key distribution with security from physics, and eventually linking quantum computers. Milestones include a three-node entanglement network at QuTech in Delft (2021) and entanglement of quantum memories across tens of kilometres of city fibre in Boston (2024). Quantum repeaters that work at scale do not exist yet, and photon loss in fibre makes distance the central open problem.",
      ],
      analogy: "QUIC is like a courier who brings the contract and the parcel on the first visit; RPKI is a notarised land deed that lets neighbours reject someone claiming your street.",
      ideas: [
        "QUIC (RFC 9000) + HTTP/3 (RFC 9114): 1-RTT setup, 0-RTT resumption, per-stream ordering, encrypted headers, connection migration.",
        "BGP trusts announcements; RPKI ROV filters wrong origins, but path forgery needs BGPsec or ASPA.",
        "More-specific prefix hijacks win wherever they propagate because routers use longest-prefix match.",
        "LEO constellations trade fibre's slower glass for vacuum, but routing over moving topologies is still young.",
        "Quantum networks distribute entanglement; scalable quantum repeaters remain an open challenge as of 2026.",
      ],
      tryIt: "Compare QUIC and TCP + TLS handshakes at different RTTs. In BGP + RPKI, launch a more-specific hijack and raise ROV adoption until it stops spreading. In LEO satellites, find the distance where laser-linked LEO beats fibre.",
      quiz: [
        { q: "Why does QUIC avoid TCP's head-of-line blocking?", options: ["It never loses packets", "It orders data per stream, so a loss only delays the stream it belongs to", "It uses larger packets", "It turns off encryption"], answer: 1, why: "TCP delivers one ordered byte stream, so a single loss holds back everything after it; QUIC keeps streams independent." },
        { q: "Route origin validation is on everywhere, but an attacker announces your prefix with a forged path ending in your real AS number. What happens?", options: ["ROV blocks it", "ROV cannot detect it, because the origin looks valid", "The prefix is deleted", "BGP shuts down"], answer: 1, why: "ROV only checks the origin AS against the ROA. Detecting forged paths needs path validation such as BGPsec or ASPA." },
        { q: "Why can a laser-linked LEO path beat fibre over very long distances?", options: ["Satellites compress data", "Light travels about 47% faster in vacuum than in glass, and the path can be straighter", "Radio waves are faster than light", "Fibre is limited to 1 Mbps"], answer: 1, why: "Fibre slows light to about c/1.47 and cables follow detours, while vacuum links run at c along near-great-circle paths." },
      ],
    },
  },
  sources: [
    ["Packet switching, Wikipedia", "https://en.wikipedia.org/wiki/Packet_switching", "explorer"],
    ["Domain Name System, Wikipedia", "https://en.wikipedia.org/wiki/Domain_Name_System", "builder"],
    ["Transmission Control Protocol, Wikipedia", "https://en.wikipedia.org/wiki/Transmission_Control_Protocol", "builder"],
    ["Dijkstra's algorithm, Wikipedia", "https://en.wikipedia.org/wiki/Dijkstra%27s_algorithm", "scholar"],
    ["Internet protocol suite, Wikipedia", "https://en.wikipedia.org/wiki/Internet_protocol_suite", "scholar"],
    ["RFC 9000: QUIC, A UDP-Based Multiplexed and Secure Transport", "https://www.rfc-editor.org/rfc/rfc9000", "frontier"],
    ["RFC 9114: HTTP/3", "https://www.rfc-editor.org/rfc/rfc9114", "frontier"],
    ["RFC 6811: BGP Prefix Origin Validation", "https://www.rfc-editor.org/rfc/rfc6811", "frontier"],
    ["Starlink, Wikipedia", "https://en.wikipedia.org/wiki/Starlink", "frontier"],
    ["Quantum network, Wikipedia", "https://en.wikipedia.org/wiki/Quantum_network", "frontier"],
  ],
  model(host, level) {
    const pick = { explorer, builder, scholar, frontier }[level] || explorer;
    return stage2d(host, pick);
  },
};
