// Data structures: stacks, queues, arrays, linked lists, trees, hash tables, learned indexes.
import { stage2d, C, text, arrow, rnd, clamp, fmt } from "../kit.js";

const PAL = [C.coral, C.sky, C.leaf, C.gold, C.pink, C.lilac];
function rr(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
const lerp = (a, b, k) => a + (b - a) * k;
const ri = (a, b) => Math.floor(rnd(a, b + 1));
// Show only the controls that belong to the current sub-mode.
function modal(ui) {
  const tags = [];
  return {
    tag(m) { const el = ui.el.lastElementChild; tags.push([el, m]); },
    show(m) { tags.forEach(([el, k]) => { el.style.display = k === m ? "" : "none"; }); },
  };
}

// ── Explorer: stack of plates vs queue at the shop
function explorer(api) {
  const { ctx, ui } = api;
  let kind = 0, items = [], gone = [], count = 0, msg = "";
  const r = ui.readout();
  const say = () => {
    const n = items.length;
    r.textContent = msg || (kind === 0
      ? `Stack of ${n} plate${n === 1 ? "" : "s"}. You can only add or take from the TOP. Last in, first out.`
      : `Queue of ${n} shopper${n === 1 ? "" : "s"}. New people join the BACK, the FRONT person is served first. First in, first out.`);
  };
  function add() {
    if (items.length >= 8) { msg = kind ? "The line is full! Serve someone first." : "The stack is too tall! Take a plate first."; say(); return; }
    count++; const it = { n: count, col: PAL[count % PAL.length], x: kind ? -40 : api.w / 2, y: kind ? 0 : -30, a: 0 };
    items.push(it); msg = ""; say();
  }
  function take() {
    if (!items.length) { msg = kind ? "Nobody is waiting." : "No plates left!"; say(); return; }
    const it = kind ? items.shift() : items.pop();
    gone.push({ ...it, vx: kind ? 160 : 120, vy: kind ? 0 : -200, life: 1 });
    msg = kind ? `Shopper #${it.n} was served. They were waiting the longest.` : `You took plate #${it.n}, the one added most recently.`;
    say();
  }
  ui.toggle(["Stack of plates", "Queue at the shop"], i => {
    kind = i; items = []; gone = []; count = 0; msg = "";
    for (let k = 0; k < 3; k++) add();
    items.forEach(it => { it.a = 1; }); say();
  });
  ui.button("Add one", add);
  ui.button("Take one", take);
  const geo = () => {
    const { w, h } = api;
    const ph = clamp((h - 110) / 9, 14, 30), pw = Math.min(170, w * 0.42);
    const sp = clamp((w - 140) / 8.5, 30, 64), cx = w - 70;
    return { ph, pw, sp, cx, base: h - 40 };
  };
  const target = (i) => {
    const g = geo();
    return kind === 0 ? [api.w / 2, g.base - i * g.ph] : [g.cx - 50 - i * g.sp, api.h * 0.62];
  };
  api.onDown = m => {
    const n = items.length;
    if (n) {
      const t = kind === 0 ? target(n - 1) : target(0);
      if (Math.hypot(m.x - t[0], (m.y - t[1]) * 2) < 60) { take(); return; }
    }
    add();
  };
  function plate(x, y, g, col, n, alpha) {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "#d8d2c4"; ctx.beginPath(); ctx.ellipse(x, y, g.pw / 2, g.ph * 0.42, 0, 0, 7); ctx.fill();
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y - 2, g.pw / 2 - 6, g.ph * 0.3, 0, 0, 7); ctx.fill();
    text(ctx, "#" + n, x, y + 2, { align: "center", base: "middle", size: clamp(g.ph * 0.6, 10, 15), weight: 700, color: "#06140f" });
    ctx.globalAlpha = 1;
  }
  function person(x, y, col, n, alpha, g) {
    const s = clamp(g.sp / 50, 0.7, 1.15);
    ctx.globalAlpha = alpha; ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(x, y - 34 * s, 11 * s, 0, 7); ctx.fill();
    rr(ctx, x - 14 * s, y - 20 * s, 28 * s, 40 * s, 9 * s); ctx.fill();
    text(ctx, "#" + n, x, y + 1, { align: "center", base: "middle", size: 12 * s, weight: 700, color: "#06140f" });
    ctx.globalAlpha = 1;
  }
  return (t, dt) => {
    const { w, h } = api, g = geo();
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
    const k = Math.min(1, dt * 9);
    items.forEach((it, i) => { const [tx, ty] = target(i); it.x = lerp(it.x, tx, k); it.y = lerp(it.y, ty, k); it.a = Math.min(1, it.a + dt * 3); });
    if (kind === 0) {
      ctx.fillStyle = C.copper; rr(ctx, w / 2 - g.pw * 0.7, g.base + g.ph * 0.4, g.pw * 1.4, 10, 4); ctx.fill();
      text(ctx, "table", w / 2, g.base + g.ph * 0.4 + 26, { align: "center", color: C.dim, size: 12 });
      items.forEach(it => plate(it.x, it.y, g, it.col, it.n, it.a));
      if (items.length) { const top = items[items.length - 1]; arrow(ctx, w / 2 + g.pw / 2 + 50, top.y - 20, w / 2 + g.pw / 2 + 12, top.y, C.gold, 2); text(ctx, "top: add and take here", Math.min(w - 8, w / 2 + g.pw / 2 + 52), top.y - 26, { align: w < 480 ? "right" : "left", color: C.gold, size: 12 }); }
      gone.forEach(o => { o.x += o.vx * dt; o.y += o.vy * dt; o.vy += 300 * dt; o.life -= dt * 1.2; plate(o.x, o.y, g, o.col, o.n, Math.max(0, o.life)); });
    } else {
      const y = h * 0.62;
      ctx.fillStyle = C.copper; rr(ctx, g.cx - 18, y - 46, 70, 66, 6); ctx.fill();
      text(ctx, "TILL", g.cx + 17, y - 10, { align: "center", base: "middle", weight: 700, color: "#06140f", size: 13 });
      text(ctx, "front", g.cx - 50, y + 44, { align: "center", color: C.gold, size: 12 });
      if (items.length > 1) text(ctx, "back", items[items.length - 1].x, y + 44, { align: "center", color: C.sky, size: 12 });
      ctx.strokeStyle = C.faint; ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.moveTo(10, y + 24); ctx.lineTo(g.cx - 20, y + 24); ctx.stroke(); ctx.setLineDash([]);
      items.forEach(it => person(it.x, it.y, it.col, it.n, it.a, g));
      gone.forEach(o => { o.x += o.vx * dt; o.y -= 20 * dt; o.life -= dt; person(o.x, o.y, o.col, o.n, Math.max(0, o.life), g); });
    }
    gone = gone.filter(o => o.life > 0);
    text(ctx, kind === 0 ? "Tap the top plate to take it. Tap anywhere else to add one." : "Tap the front shopper to serve them. Tap anywhere else to add one.", w / 2, 22, { align: "center", color: C.dim, size: w < 420 ? 11 : 13 });
  };
}

// ── Builder: array vs linked list, and a binary search tree
function builder(api) {
  const { ctx, ui } = api;
  const md = modal(ui);
  let mode = 0;
  const r = ui.readout();
  // array vs list state
  let arr = [], lst = [], last = null;
  function resetAL() { arr = []; lst = []; last = null; [12, 27, 35, 48, 61].forEach(v => ins(arr.length, v)); arr.forEach(a => { a.hl = 0; a.dy = 0; }); lst.forEach(a => { a.walk = 0; a.isNew = 0; a.dy = 0; }); last = null; say(); }
  function ins(i, v) {
    if (arr.length >= 10) { resetAL(); i = Math.min(i, arr.length); }
    arr.forEach((o, j) => { if (j >= i) o.hl = 1; });
    arr.splice(i, 0, { v, x: null, dy: -46, hl: 0, isNew: 1 });
    lst.forEach((o, j) => { o.walk = j < i ? 1 : 0; o.isNew = 0; });
    lst.splice(i, 0, { v, x: null, dy: -46, isNew: 1, walk: 0 });
    last = { i, v, shift: arr.length - 1 - i };
    say();
  }
  // BST state
  let root = null, nodes = [], path = [], pathT = 0, query = null, foundNode = null, val = 42, bmsg = "";
  function bstReset() { root = null; nodes = []; path = []; query = null; [50, 30, 70, 20, 40, 60, 80].forEach(v => bstIns(v)); path = []; bmsg = "A tree with 7 numbers. Smaller values go left, bigger go right."; say(); }
  function bstIns(v) {
    if (nodes.some(n => n.v === v)) { bmsg = `${v} is already in the tree.`; searchFor(v); return; }
    let p = root, par = null, d = 0; const pv = [];
    while (p) { pv.push(p); par = p; p = v < p.v ? p.l : p.r; d++; }
    if (d > 6) { bmsg = `That would make level ${d + 1}: too deep for this screen. Try a different number or Reset.`; say(); return; }
    const n = { v, l: null, r: null, d, x: null, y: null };
    if (!par) root = n; else if (v < par.v) par.l = n; else par.r = n;
    nodes.push(n); path = pv.concat([n]); pathT = 0; query = null; foundNode = n;
    bmsg = `Inserted ${v}: compared with ${pv.map(q => q.v).join(" → ") || "nothing (empty tree)"} then attached it.`; say();
  }
  function searchFor(v) {
    let p = root; const pv = [];
    while (p) { pv.push(p); if (p.v === v) break; p = v < p.v ? p.l : p.r; }
    path = pv; pathT = 0; query = v; foundNode = p;
    bmsg = `Search ${v}: ${pv.map(q => q.v).join(" → ")} ${p ? `found it in ${pv.length} comparison${pv.length > 1 ? "s" : ""}.` : `fell off the tree after ${pv.length} comparisons, so ${v} is not there.`}`;
    say();
  }
  function say() {
    if (mode === 0) {
      r.innerHTML = last
        ? `Inserted <b>${last.v}</b> at position ${last.i}. <span style="color:${C.coral}">Array: shifted ${last.shift} item${last.shift === 1 ? "" : "s"} one slot right.</span> <span style="color:${C.sky}">Linked list: walked ${last.i} step${last.i === 1 ? "" : "s"} from the head, then changed just 2 arrows.</span>`
        : `Same 5 numbers stored two ways. Pick where to insert a new number and count the work.`;
    } else r.textContent = bmsg + `  (${nodes.length} nodes)`;
  }
  ui.toggle(["Array vs linked list", "Search tree"], i => { mode = i; md.show(i); say(); });
  ui.button("Insert at front", () => ins(0, ri(10, 99))); md.tag(0);
  ui.button("Insert in middle", () => ins(Math.floor(arr.length / 2), ri(10, 99))); md.tag(0);
  ui.button("Insert at end", () => ins(arr.length, ri(10, 99))); md.tag(0);
  ui.button("Reset", resetAL); md.tag(0);
  const vs = ui.slider("Number", 1, 99, 1, val, v => { val = v; return v; }); md.tag(1);
  ui.button("Insert", () => bstIns(val)); md.tag(1);
  ui.button("Search", () => searchFor(val)); md.tag(1);
  ui.button("Add random", () => { for (let k = 0; k < 20; k++) { const v = ri(1, 99); if (!nodes.some(n => n.v === v)) { bstIns(v); break; } } }); md.tag(1);
  ui.button("Reset", bstReset); md.tag(1);
  resetAL(); bstReset(); md.show(mode); say();
  api.onDown = m => {
    if (mode !== 1) return;
    let best = null, bd = 22;
    nodes.forEach(n => { const d = Math.hypot(n.x - m.x, n.y - m.y); if (d < bd) { bd = d; best = n; } });
    if (best) { vs.set(best.v); searchFor(best.v); }
  };
  function drawAL(t, dt) {
    const { w, h } = api, cell = Math.min(58, (w - 30) / 10.4), x0 = (w - cell * 10) / 2;
    const ya = h * 0.3, yl = h * 0.72, k = Math.min(1, dt * 7);
    text(ctx, "Array: one solid block, every slot numbered", 12, ya - cell * 0.5 - 26, { color: C.coral, size: 13, weight: 600 });
    for (let j = 0; j < 10; j++) { ctx.strokeStyle = C.faint; ctx.lineWidth = 1; ctx.strokeRect(x0 + j * cell, ya - cell * 0.4, cell, cell * 0.8); text(ctx, `[${j}]`, x0 + j * cell + cell / 2, ya - cell * 0.4 - 5, { align: "center", color: C.dim, size: 10 }); }
    arr.forEach((a, j) => {
      const tx = x0 + j * cell; if (a.x === null) a.x = tx; a.x = lerp(a.x, tx, k); a.dy = lerp(a.dy, 0, k); a.hl = Math.max(0, a.hl - dt * 0.5);
      ctx.fillStyle = a.isNew && a.dy < -2 ? C.gold : a.hl > 0 ? `rgba(255,122,87,${0.25 + a.hl * 0.6})` : "rgba(111,211,255,.18)";
      rr(ctx, a.x + 3, ya - cell * 0.4 + 3 + a.dy, cell - 6, cell * 0.8 - 6, 5); ctx.fill();
      text(ctx, a.v, a.x + cell / 2, ya + a.dy, { align: "center", base: "middle", size: clamp(cell * 0.32, 11, 17), weight: 700 });
    });
    text(ctx, "Linked list: separate boxes joined by arrows", 12, yl - cell * 0.5 - 22, { color: C.sky, size: 13, weight: 600 });
    const nw = cell * 0.64;
    text(ctx, "head", x0 - 2, yl - cell * 0.42, { align: "left", color: C.gold, size: 10 });
    lst.forEach((a, j) => {
      const tx = x0 + j * cell; if (a.x === null) a.x = tx; a.x = lerp(a.x, tx, k); a.dy = lerp(a.dy, 0, k); a.walk = Math.max(0, a.walk - dt * 0.4);
      ctx.fillStyle = a.isNew ? C.gold : a.walk > 0 ? `rgba(111,211,255,${0.25 + a.walk * 0.6})` : "rgba(139,224,139,.18)";
      rr(ctx, a.x, yl - cell * 0.3 + a.dy, nw, cell * 0.6, 5); ctx.fill();
      text(ctx, a.v, a.x + nw / 2, yl + a.dy, { align: "center", base: "middle", size: clamp(cell * 0.28, 10, 16), weight: 700, color: a.isNew ? "#06140f" : C.ink });
      const nx = lst[j + 1];
      if (nx) { const hot = a.isNew || nx.isNew; arrow(ctx, a.x + nw + 1, yl + a.dy, nx.x - 2, yl + nx.dy, hot ? C.gold : C.dim, hot ? 2 : 1.2); }
      else text(ctx, "∅", a.x + nw + 6, yl, { base: "middle", color: C.dim, size: 13 });
    });
    if (last && w > 380) text(ctx, `array moves: ${last.shift}   list arrow changes: 2 (after walking ${last.i})`, w / 2, h - 12, { align: "center", color: C.dim, size: 12 });
  }
  function drawBST(t, dt) {
    const { w, h } = api; if (!root) return;
    let rank = 0; const order = [];
    (function walk(n) { if (!n) return; walk(n.l); order.push(n); n.rank = rank++; walk(n.r); })(root);
    const N = order.length, rowH = Math.min(58, (h - 70) / 7), rad = clamp(Math.min(rowH * 0.36, (w - 20) / N * 0.45), 9, 17), k = Math.min(1, dt * 6);
    order.forEach(n => { const tx = 10 + (n.rank + 0.5) * (w - 20) / N, ty = 34 + n.d * rowH; if (n.x === null) { n.x = tx; n.y = ty - 30; } n.x = lerp(n.x, tx, k); n.y = lerp(n.y, ty, k); });
    pathT += dt * 2.2; const shown = Math.min(path.length, Math.floor(pathT) + 1);
    const onPath = new Set(path.slice(0, shown));
    order.forEach(n => [n.l, n.r].forEach(c => { if (!c) return; ctx.strokeStyle = onPath.has(n) && onPath.has(c) ? C.gold : C.faint; ctx.lineWidth = onPath.has(n) && onPath.has(c) ? 3 : 1.5; ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(c.x, c.y); ctx.stroke(); }));
    order.forEach(n => {
      const hot = onPath.has(n), done = shown === path.length && n === foundNode;
      ctx.fillStyle = done ? C.green : hot ? C.gold : C.pcb; ctx.strokeStyle = hot ? C.gold : C.leaf; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(n.x, n.y, rad, 0, 7); ctx.fill(); ctx.stroke();
      text(ctx, n.v, n.x, n.y + 1, { align: "center", base: "middle", size: rad * 0.95, weight: 700, color: hot ? "#06140f" : C.ink });
    });
    const cur = path[shown - 1];
    if (cur && query !== null && shown <= path.length && cur.v !== query) text(ctx, query < cur.v ? `${query} < ${cur.v}: go left` : `${query} > ${cur.v}: go right`, cur.x, cur.y - rad - 6, { align: "center", color: C.gold, size: 12, weight: 600 });
    text(ctx, "Tap a node to search for it", w - 8, h - 10, { align: "right", color: C.dim, size: 11 });
  }
  return (t, dt) => { ctx.fillStyle = C.bg; ctx.fillRect(0, 0, api.w, api.h); (mode === 0 ? drawAL : drawBST)(t, dt); };
}

// ── shared tree helpers for scholar
const ht = n => (n ? n.h : 0);
const upd = n => { n.h = 1 + Math.max(ht(n.l), ht(n.r)); };
function rotR(y) { const x = y.l; y.l = x.r; x.r = y; upd(y); upd(x); return x; }
function rotL(x) { const y = x.r; x.r = y.l; y.l = x; upd(x); upd(y); return y; }
function avlIns(n, v) {
  if (!n) return { v, l: null, r: null, h: 1 };
  if (v < n.v) n.l = avlIns(n.l, v); else n.r = avlIns(n.r, v);
  upd(n); const b = ht(n.l) - ht(n.r);
  if (b > 1) { if (v > n.l.v) n.l = rotL(n.l); return rotR(n); }
  if (b < -1) { if (v < n.r.v) n.r = rotR(n.r); return rotL(n); }
  return n;
}
function plainIns(root, v) {
  const nn = { v, l: null, r: null, h: 1 }; if (!root) return nn;
  let p = root; for (;;) { if (v < p.v) { if (!p.l) { p.l = nn; break; } p = p.l; } else { if (!p.r) { p.r = nn; break; } p = p.r; } }
  return root;
}
function levels(n) { let best = 0; const st = [[n, 1]]; while (st.length) { const [x, d] = st.pop(); if (!x) continue; best = Math.max(best, d); st.push([x.l, d + 1], [x.r, d + 1]); } return best; }

// ── Scholar: hash table with collisions, and balanced vs unbalanced heights
function scholar(api) {
  const { ctx, ui } = api;
  const md = modal(ui);
  let mode = 0, m = 11, keys = [], strat = 0, lastK = null, lastProbe = [], hmsg = "";
  let n = 15, sorted = 1, order = [], plain = null, avl = null;
  const r = ui.readout();
  const hash = k => k % m;
  function table() {
    if (strat === 0) { const b = Array.from({ length: m }, () => []); keys.forEach(k => b[hash(k)].push(k)); return b; }
    const s = new Array(m).fill(null); const probes = [];
    keys.forEach(k => { let i = hash(k), c = 1; while (s[i] !== null) { i = (i + 1) % m; c++; } s[i] = k; probes.push(c); });
    return { s, probes };
  }
  function addKey() {
    if (strat === 1 && keys.length >= m) { hmsg = `Table full (n = m = ${m}). Open addressing cannot hold more than m keys. Grow m or clear.`; say(); return; }
    let k; do { k = ri(0, 999); } while (keys.includes(k));
    keys.push(k); lastK = k;
    if (strat === 1) { const tb = table(); lastProbe = []; let i = hash(k); for (let c = 0; c < tb.probes[tb.probes.length - 1]; c++) { lastProbe.push(i); i = (i + 1) % m; } }
    hmsg = ""; say();
  }
  function rebuild() {
    order = Array.from({ length: n }, (_, i) => i + 1);
    if (!sorted) for (let i = n - 1; i > 0; i--) { const j = ri(0, i); [order[i], order[j]] = [order[j], order[i]]; }
    plain = null; avl = null; order.forEach(v => { plain = plainIns(plain, v); avl = avlIns(avl, v); }); say();
  }
  function say() {
    if (mode === 0) {
      const a = keys.length / m;
      let s = `n = ${keys.length} keys, m = ${m} buckets, load factor α = n/m = ${a.toFixed(2)}. `;
      if (lastK !== null) s += `Last key ${lastK}: h(k) = ${lastK} mod ${m} = ${hash(lastK)}. `;
      if (strat === 0) {
        const b = table(), longest = Math.max(...b.map(x => x.length)), col = b.reduce((t, x) => t + Math.max(0, x.length - 1), 0);
        s += `Chaining: longest chain ${longest}, ${col} collision${col === 1 ? "" : "s"}. Expected chain length = α; search costs O(1 + α).`;
      } else {
        const tb = table(), avg = tb.probes.length ? tb.probes.reduce((x, y) => x + y, 0) / tb.probes.length : 0;
        s += `Linear probing: average ${avg.toFixed(2)} probes per stored key. Knuth: successful ≈ ½(1 + 1/(1−α)) = ${a < 1 ? (0.5 * (1 + 1 / (1 - a))).toFixed(2) : "∞"}, unsuccessful ≈ ½(1 + 1/(1−α)²) = ${a < 1 ? (0.5 * (1 + 1 / (1 - a) ** 2)).toFixed(1) : "∞"}.`;
      }
      r.textContent = hmsg || s;
    } else {
      const hp = levels(plain), ha = levels(avl), lg = Math.ceil(Math.log2(n + 1));
      r.innerHTML = `n = ${n}. <span style="color:${C.coral}">Plain BST height ${hp}</span>, <span style="color:${C.leaf}">AVL height ${ha}</span>, best possible ⌈log₂(n+1)⌉ = ${lg}. AVL guarantees height < 1.44·log₂(n+2), so search, insert and delete stay O(log n). Sorted input turns a plain BST into a linked list: O(n).`;
    }
  }
  ui.toggle(["Hash table", "Tree heights"], i => { mode = i; md.show(i); say(); });
  ui.toggle(["Chaining", "Linear probing"], i => { strat = i; while (strat === 1 && keys.length > m) keys.pop(); lastProbe = []; hmsg = ""; say(); }); md.tag(0);
  ui.slider("Buckets m", 5, 17, 1, m, v => { m = v; if (strat === 1) while (keys.length > m) keys.pop(); lastProbe = []; hmsg = keys.length ? "Changing m rehashes every key: that is what resizing costs." : ""; say(); return v; }); md.tag(0);
  ui.button("Add key", addKey); md.tag(0);
  ui.button("Add 5", () => { for (let i = 0; i < 5; i++) addKey(); }); md.tag(0);
  ui.button("Clear", () => { keys = []; lastK = null; lastProbe = []; hmsg = ""; say(); }); md.tag(0);
  ui.slider("Keys n", 3, 63, 1, n, v => { n = v; rebuild(); return v; }); md.tag(1);
  ui.toggle(["Sorted input", "Random input"], i => { sorted = i === 0 ? 1 : 0; rebuild(); }); md.tag(1);
  ui.button("Shuffle again", () => { sorted = 0; rebuild(); }); md.tag(1);
  md.show(0); rebuild(); for (let i = 0; i < 7; i++) addKey(); say();
  function drawHash() {
    const { w, h } = api, cw = Math.min(60, (w - 20) / m), x0 = (w - cw * m) / 2, top = 46;
    if (strat === 0) {
      const b = table(), rowH = clamp((h - top - 40) / 7, 16, 26), maxRows = Math.floor((h - top - 30) / rowH) - 1;
      for (let i = 0; i < m; i++) {
        const x = x0 + i * cw, hot = lastK !== null && hash(lastK) === i;
        ctx.fillStyle = hot ? C.gold : C.pcb; rr(ctx, x + 2, top, cw - 4, rowH, 4); ctx.fill();
        text(ctx, i, x + cw / 2, top + rowH / 2 + 1, { align: "center", base: "middle", size: 11, weight: 700, color: hot ? "#06140f" : C.dim });
        b[i].slice(0, maxRows).forEach((k, j) => {
          const y = top + (j + 1) * rowH + 4;
          ctx.strokeStyle = C.faint; ctx.beginPath(); ctx.moveTo(x + cw / 2, y - 4); ctx.lineTo(x + cw / 2, y); ctx.stroke();
          ctx.fillStyle = k === lastK ? C.gold : j > 0 ? "rgba(255,122,87,.45)" : "rgba(111,211,255,.3)";
          rr(ctx, x + 3, y, cw - 6, rowH - 4, 4); ctx.fill();
          text(ctx, k, x + cw / 2, y + rowH / 2 - 1, { align: "center", base: "middle", size: clamp(cw * 0.28, 8, 13), weight: 600, color: k === lastK ? "#06140f" : C.ink });
        });
        if (b[i].length > maxRows) text(ctx, `+${b[i].length - maxRows}`, x + cw / 2, h - 8, { align: "center", color: C.coral, size: 11 });
      }
      text(ctx, "bucket = key mod m;  orange boxes are collisions in a chain", w / 2, 24, { align: "center", color: C.dim, size: w < 420 ? 10 : 12 });
    } else {
      const { s } = table(), y = h * 0.42, sh = Math.min(54, cw * 1.1);
      for (let i = 0; i < m; i++) {
        const x = x0 + i * cw, k = s[i], probed = lastProbe.indexOf(i);
        ctx.fillStyle = k === lastK ? C.gold : probed >= 0 ? "rgba(255,122,87,.5)" : k !== null ? "rgba(111,211,255,.3)" : C.pcb;
        rr(ctx, x + 2, y, cw - 4, sh, 5); ctx.fill();
        text(ctx, i, x + cw / 2, y - 6, { align: "center", color: C.dim, size: 10 });
        if (k !== null) text(ctx, k, x + cw / 2, y + sh / 2, { align: "center", base: "middle", size: clamp(cw * 0.28, 8, 14), weight: 600, color: k === lastK ? "#06140f" : C.ink });
        if (probed >= 0 && probed < lastProbe.length - 1) { const nx = lastProbe[probed + 1]; if (nx > i) arrow(ctx, x + cw / 2, y + sh + 10, x0 + nx * cw + cw / 2, y + sh + 10, C.coral, 1.5); }
      }
      if (lastProbe.length) text(ctx, `key ${lastK} probed ${lastProbe.length} slot${lastProbe.length > 1 ? "s" : ""}: ${lastProbe.join(" → ")}`, w / 2, y + sh + 36, { align: "center", color: C.coral, size: 12 });
      // clustering bar
      const occ = s.map(x => x !== null); let run = 0, maxRun = 0; for (let i = 0; i < 2 * m; i++) { run = occ[i % m] ? run + 1 : 0; maxRun = Math.max(maxRun, Math.min(run, m)); }
      text(ctx, `longest cluster of full slots: ${maxRun}  (clusters make linear probing slow as α → 1)`, w / 2, 24, { align: "center", color: C.dim, size: w < 420 ? 10 : 12 });
    }
  }
  function drawTree(rt, px, pw, top, ph, col, label) {
    let rank = 0; const pts = []; let maxD = 0;
    (function walk(x, d) { if (!x) return; walk(x.l, d + 1); x.rank = rank++; x.dd = d; maxD = Math.max(maxD, d); pts.push(x); walk(x.r, d + 1); })(rt, 0);
    const N = pts.length, dy = Math.min(44, ph / Math.max(1, maxD)), rad = N <= 15 ? clamp(pw / N * 0.4, 6, 12) : clamp(pw / N * 0.45, 2.5, 6);
    const P = x => [px + (x.rank + 0.5) * pw / N, top + x.dd * dy];
    ctx.strokeStyle = col + "88"; ctx.lineWidth = 1;
    pts.forEach(x => [x.l, x.r].forEach(c => { if (!c) return; const a = P(x), b = P(c); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }));
    pts.forEach(x => { const [X, Y] = P(x); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(X, Y, rad, 0, 7); ctx.fill(); if (rad >= 8) text(ctx, x.v, X, Y + 1, { align: "center", base: "middle", size: rad, weight: 700, color: "#06140f" }); });
    text(ctx, label, px + pw / 2, top - 18, { align: "center", color: col, size: 13, weight: 600 });
  }
  return () => {
    const { w, h } = api; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
    if (mode === 0) drawHash();
    else {
      const gap = 16, pw = (w - gap * 3) / 2;
      drawTree(plain, gap, pw, 44, h - 64, C.coral, `plain BST: height ${levels(plain)}`);
      drawTree(avl, gap * 2 + pw, pw, 44, h - 64, C.leaf, `AVL tree: height ${levels(avl)}`);
      ctx.strokeStyle = C.faint; ctx.beginPath(); ctx.moveTo(w / 2, 20); ctx.lineTo(w / 2, h - 10); ctx.stroke();
    }
  };
}

// ── Frontier: learned index, and the 2025 open-addressing result
function frontier(api) {
  const { ctx, ui } = api;
  const md = modal(ui);
  const N = 256;
  let mode = 0, dist = 0, keys = [], segs = 4, model = [], maxErr = 0, q = null;
  const DN = ["uniform", "clustered", "skewed (lognormal)"];
  const r = ui.readout();
  const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.283 * v); };
  function data() {
    const cs = [rnd(0.1, 0.3), rnd(0.35, 0.5), rnd(0.55, 0.7), rnd(0.75, 0.92)];
    keys = Array.from({ length: N }, () => dist === 0 ? Math.random() : dist === 1 ? cs[ri(0, 3)] + gauss() * 0.025 : Math.exp(gauss() * 0.8));
    keys.sort((a, b) => a - b); const lo = keys[0], hi = keys[N - 1]; keys = keys.map(k => (k - lo) / (hi - lo)); fit();
  }
  function fit() {
    model = []; maxErr = 0;
    for (let j = 0; j < segs; j++) {
      const s = Math.floor(j * (N - 1) / segs), e = Math.floor((j + 1) * (N - 1) / segs);
      const ks = keys[s], ke = keys[e], seg = { s, e, ks, ke, err: 0 };
      for (let i = s; i <= e; i++) seg.err = Math.max(seg.err, Math.abs(pred(seg, keys[i]) - i));
      seg.err = Math.ceil(seg.err); maxErr = Math.max(maxErr, seg.err); model.push(seg);
    }
    say();
  }
  function pred(seg, k) { return seg.ke > seg.ks ? seg.s + (k - seg.ks) / (seg.ke - seg.ks) * (seg.e - seg.s) : seg.s; }
  const segFor = k => model.find(s => k <= s.ke) || model[model.length - 1];
  // hash simulation
  const M = 4096; let probes = null, fill = 0.99;
  function simulate() {
    const occ = new Uint8Array(M); probes = new Float32Array(M);
    for (let i = 0; i < M; i++) { let c = 0, s; do { c++; s = (Math.random() * M) | 0; } while (occ[s]); occ[s] = 1; probes[i] = c; }
    say();
  }
  function say() {
    if (mode === 0) {
      const bs = Math.ceil(Math.log2(N)), ls = Math.ceil(Math.log2(2 * maxErr + 1));
      let s = `${N} sorted keys (${DN[dist]}). Model: ${segs} straight-line piece${segs > 1 ? "s" : ""} (${segs * 2} numbers to store). Worst error ±${maxErr} positions, so a lookup is: compute the model, then binary search a window of ${2 * maxErr + 1}: about ${ls} steps vs ${bs} for plain binary search.`;
      if (q) s += ` Query key ${q.k.toFixed(3)}: predicted position ${q.p.toFixed(0)}, true position ${q.i}.`;
      r.textContent = s;
    } else {
      const d = 1 - fill, i = Math.min(M - 1, Math.floor(fill * M));
      let sim = 0, c = 0; for (let j = Math.max(0, i - 40); j <= Math.min(M - 1, i + 40); j++) { sim += probes[j]; c++; }
      const l2 = Math.log2(1 / d);
      r.textContent = `At ${(fill * 100).toFixed(1)}% full (δ = ${d.toFixed(4)}): random probing needs about 1/δ = ${(1 / d).toFixed(0)} probes for the next insert (simulated here: ${(sim / c).toFixed(0)}). Funnel hashing (2025) has worst-case expected cost growing only like log²(1/δ) ≈ ${(l2 * l2).toFixed(0)}, ignoring constants. The curve shapes are the point, not the exact numbers.`;
    }
  }
  ui.toggle(["Learned index", "Full hash tables"], i => { mode = i; md.show(i); say(); });
  ui.slider("Model pieces", 1, 16, 1, segs, v => { segs = v; fit(); return v; }); md.tag(0);
  ui.button("New data shape", () => { dist = (dist + 1) % 3; q = null; data(); }); md.tag(0);
  ui.slider("How full", 500, 999, 1, 990, v => { fill = v / 1000; if (probes) say(); return (v / 10).toFixed(1) + "%"; }); md.tag(1);
  ui.button("Re-run simulation", simulate); md.tag(1);
  data(); simulate(); md.show(0); say();
  const plot = () => { const { w, h } = api; return { x: 46, y: 30, w: w - 66, h: h - 74 }; };
  api.onDown = m => {
    if (mode !== 0) return; const P = plot();
    const k = clamp((m.x - P.x) / P.w, 0, 1); let lo = 0, hi = N - 1; while (lo < hi) { const mid = (lo + hi) >> 1; if (keys[mid] < k) lo = mid + 1; else hi = mid; }
    const sg = segFor(k); q = { k, i: lo, p: pred(sg, k), err: sg.err }; say();
  };
  function axes(P, xl, yl) {
    ctx.strokeStyle = C.faint; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(P.x, P.y); ctx.lineTo(P.x, P.y + P.h); ctx.lineTo(P.x + P.w, P.y + P.h); ctx.stroke();
    text(ctx, xl, P.x + P.w, P.y + P.h + 26, { align: "right", color: C.dim, size: 11 });
    ctx.save(); ctx.translate(14, P.y + P.h / 2); ctx.rotate(-Math.PI / 2); text(ctx, yl, 0, 0, { align: "center", color: C.dim, size: 11 }); ctx.restore();
  }
  function drawLI() {
    const P = plot(), X = k => P.x + k * P.w, Y = i => P.y + P.h - i / (N - 1) * P.h;
    axes(P, "key value →", "position in sorted array ↑");
    model.forEach((s, j) => {
      ctx.fillStyle = j % 2 ? "rgba(255,207,90,.10)" : "rgba(111,211,255,.10)";
      ctx.beginPath(); ctx.moveTo(X(s.ks), Y(s.s + s.err)); ctx.lineTo(X(s.ke), Y(s.e + s.err)); ctx.lineTo(X(s.ke), Y(s.e - s.err)); ctx.lineTo(X(s.ks), Y(s.s - s.err)); ctx.fill();
    });
    ctx.fillStyle = C.sky; keys.forEach((k, i) => { ctx.fillRect(X(k) - 1.2, Y(i) - 1.2, 2.4, 2.4); });
    ctx.strokeStyle = C.gold; ctx.lineWidth = 2; model.forEach(s => { ctx.beginPath(); ctx.moveTo(X(s.ks), Y(s.s)); ctx.lineTo(X(s.ke), Y(s.e)); ctx.stroke(); });
    if (q) {
      const x = X(q.k); ctx.strokeStyle = C.coral; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(x, P.y + P.h); ctx.lineTo(x, Y(q.p)); ctx.lineTo(P.x, Y(q.p)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = "rgba(255,122,87,.35)"; ctx.fillRect(P.x - 8, Y(q.p + q.err), 8, Math.max(2, Y(q.p - q.err) - Y(q.p + q.err)));
      ctx.fillStyle = C.green; ctx.beginPath(); ctx.arc(X(keys[q.i]), Y(q.i), 4.5, 0, 7); ctx.fill();
    }
    text(ctx, "Tap the plot to look up a key. Gold = model, band = error window.", P.x + 6, 18, { color: C.dim, size: api.w < 420 ? 10 : 12 });
  }
  function drawHT() {
    const P = plot(), xmax = Math.log10(M), X = d => P.x + Math.log10(1 / d) / xmax * P.w, Y = v => P.y + P.h - Math.log10(Math.max(1, v)) / xmax * P.h;
    axes(P, "fuller →  (δ = fraction still empty, log scale)", "probes (log)");
    [1, 10, 100, 1000].forEach(v => { text(ctx, v, P.x - 6, Y(v) + 4, { align: "right", color: C.dim, size: 10 }); ctx.strokeStyle = "rgba(243,236,224,.05)"; ctx.beginPath(); ctx.moveTo(P.x, Y(v)); ctx.lineTo(P.x + P.w, Y(v)); ctx.stroke(); });
    [0.5, 0.9, 0.99, 0.999].forEach(f => text(ctx, (f * 100) + "%", X(1 - f), P.y + P.h + 13, { align: "center", color: C.dim, size: 10 }));
    // simulated bins
    const B = 40; ctx.fillStyle = C.sky;
    for (let b = 0; b < B; b++) {
      const lo = Math.pow(10, -b / B * xmax), hi = Math.pow(10, -(b + 1) / B * xmax); let s = 0, c = 0;
      for (let i = Math.floor((1 - lo) * M); i < Math.min(M, Math.floor((1 - hi) * M)); i++) { s += probes[i]; c++; }
      if (c) { ctx.beginPath(); ctx.arc(X(Math.sqrt(lo * hi)), Y(s / c), 3, 0, 7); ctx.fill(); }
    }
    const curve = (f, col, lab, dash) => {
      ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.setLineDash(dash); ctx.beginPath();
      for (let x = 0; x <= 60; x++) { const d = Math.pow(10, -x / 60 * xmax); const px = X(d), py = Y(f(d)); x ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
      ctx.stroke(); ctx.setLineDash([]); const d = 1 / M; text(ctx, lab, X(d) - 4, Y(f(d)) - 6, { align: "right", color: col, size: 11, weight: 600 });
    };
    curve(d => 1 / d, C.coral, "1/δ (uniform probing)", []);
    curve(d => Math.max(1, Math.log2(1 / d) ** 2), C.leaf, "log²(1/δ) shape (funnel)", [6, 4]);
    curve(d => Math.max(1, Math.log2(1 / d)), C.lilac, "log(1/δ) shape (elastic)", [2, 4]);
    const fx = X(1 - fill); ctx.strokeStyle = C.gold; ctx.beginPath(); ctx.moveTo(fx, P.y); ctx.lineTo(fx, P.y + P.h); ctx.stroke();
    text(ctx, "blue dots: simulated random probing, 4096 slots", P.x + 6, 18, { color: C.dim, size: api.w < 420 ? 10 : 12 });
  }
  return () => { ctx.fillStyle = C.bg; ctx.fillRect(0, 0, api.w, api.h); (mode === 0 ? drawLI : drawHT)(); };
}

export default {
  id: "data-structures",
  title: "Data structures",
  icon: "[ ]",
  color: "#6fd3ff",
  hook: "Why can a computer find one name among a billion in a blink, while you take ages to find your other sock?",
  levels: {
    explorer: {
      headline: "Ways to keep things tidy",
      story: [
        "Imagine your bedroom floor covered in toys. Finding one special car takes forever. Now imagine the same toys sorted into labelled boxes. Suddenly it is easy. Computers have the same problem with information, and the clever ways they keep it tidy are called data structures.",
        "One of the simplest is a stack. Think of a pile of plates in a kitchen. You put a clean plate on the top, and when you need one you take it from the top. The last plate you put on is the first one you take off. Your browser's Back button works like this: it remembers the pages you visited in a stack.",
        "Another is a queue, like the line at a shop. New people join at the back, and the person at the front gets served first. Whoever waited longest goes next, which feels fair. Printers use a queue so pages come out in the order you sent them.",
        "A stack and a queue can hold exactly the same things. The only difference is the rule for which one comes out next. Choosing the right rule makes a program fast and fair, and choosing the wrong one can make it slow or confusing.",
      ],
      analogy: "A stack is a pile of pancakes you eat from the top; a queue is a water slide where whoever climbed the ladder first slides down first.",
      ideas: [
        "A data structure is a way of organising information so it is easy to use.",
        "Stack: last in, first out, like a pile of plates.",
        "Queue: first in, first out, like a line at a shop.",
        "The same items can be stored in different ways, and the best way depends on the job.",
      ],
      tryIt: "Add three plates, then take one. Which number came off? Now switch to the shop queue, add people and serve one. Who left first?",
      quiz: [
        { q: "You put plates 1, 2 and 3 on a stack. Which plate do you take first?", options: ["Plate 1", "Plate 2", "Plate 3", "A random one"], answer: 2, why: "A stack is last in, first out, so the newest plate, number 3, is on top." },
        { q: "Which of these works like a queue?", options: ["A pile of books on your desk", "People waiting for a bus", "The Back button in a web browser", "A stack of pancakes"], answer: 1, why: "The first person to arrive at the bus stop should get on first: first in, first out." },
        { q: "Why do computers bother organising data at all?", options: ["To use more electricity", "So they can find and use it quickly", "Because it looks pretty", "They don't, they just guess"], answer: 1, why: "Good organisation turns a slow search through everything into a quick, direct lookup." },
      ],
    },
    builder: {
      headline: "Arrays, linked lists and search trees",
      story: [
        "Inside a computer, memory is one long row of numbered slots, called addresses. An array stores items side by side in neighbouring slots. Because every item is the same size, the computer can jump straight to item number 7 with one quick sum: start address plus 7 times the item size. That is called constant time, written O(1).",
        "The catch: inserting into the middle of an array means shifting every later item one slot to the right to make room. With a million items that can mean a million moves. A linked list avoids this. Each item lives in its own box with an arrow (a pointer) to the next box. To insert, you just redirect two arrows. But to reach item number 7 you must follow the arrows from the start, one by one.",
        "So neither is simply better. Arrays are great for jumping to a position and for reading things in order very fast, because neighbouring slots load into the processor's cache together. Linked lists are good when you insert and delete in the middle a lot, as long as you already know where.",
        "A binary search tree mixes the best of both for searching. Each node holds a number, everything smaller goes in its left branch and everything bigger in its right. To find a number you start at the top and go left or right at each step, throwing away about half of what is left every time. In a well shaped tree with a million numbers that takes only about 20 steps, because 2²⁰ is about a million.",
      ],
      analogy: "An array is a row of numbered lockers where you can walk straight to locker 42; a linked list is a treasure hunt where each clue tells you where the next one is hidden.",
      ideas: [
        "Array: instant access by index, O(1), but inserting in the middle shifts items, O(n).",
        "Linked list: insert by changing 2 pointers, but finding position k means walking k steps.",
        "Binary search tree: smaller left, bigger right; each comparison halves the search.",
        "A balanced tree with n items needs about log₂ n comparisons to find one.",
      ],
      tryIt: "Insert at the front a few times and compare how many array items shift with how many list arrows change. Then open Search tree, insert numbers and search for one: watch the gold path go left or right.",
      quiz: [
        { q: "An array holds 10 items. You insert a new item at the front. How many items must shift?", options: ["0", "1", "5", "10"], answer: 3, why: "Every existing item moves one slot right to make room at position 0." },
        { q: "Why is reaching item 500 slow in a linked list?", options: ["The items are encrypted", "You must follow 500 pointers from the head", "Linked lists are stored on disk", "It is not slow"], answer: 1, why: "Nodes are scattered in memory, so the only way there is to follow the chain of arrows." },
        { q: "In a binary search tree, you look for 35 and reach a node holding 50. Where next?", options: ["Left branch", "Right branch", "Back to the root", "Stop, it is not there"], answer: 0, why: "35 is smaller than 50, and smaller values always live in the left branch." },
      ],
    },
    scholar: {
      headline: "Hashing, load factors and balanced trees",
      story: [
        "A hash table aims for O(1) expected time for insert, delete and lookup. A hash function h maps each key to one of m buckets, here simply h(k) = k mod m. Two keys landing in the same bucket is a collision, and collisions are unavoidable: by the pigeonhole principle once n > m, and by the birthday paradox much earlier (with m = 365 buckets, 23 keys already give a better than even chance of a collision).",
        "With separate chaining, each bucket keeps a list. If h spreads keys uniformly, the expected chain length is the load factor α = n/m, so a search costs O(1 + α). Keep α bounded, for example by doubling m whenever α exceeds a threshold, and the amortized cost per operation stays O(1) even though each resize rehashes every key. With open addressing, keys live in the array itself and a collision triggers a probe sequence. For linear probing Knuth showed the expected probes are about ½(1 + 1/(1−α)) for a hit and ½(1 + 1/(1−α)²) for a miss, which blows up as α → 1 because full slots clump into clusters.",
        "Search trees give ordered operations (minimum, range queries, successor) that hash tables cannot. A binary search tree costs O(h) per operation where h is its height. Insert keys in sorted order and h = n: the tree degenerates into a linked list. Random insertion order gives expected height O(log n), about 4.31 ln n for large n, but you cannot count on random input.",
        "Self-balancing trees enforce the bound. An AVL tree keeps the heights of every node's two subtrees within 1 of each other, repairing violations with O(1) rotations per level; this forces h < 1.44 log₂(n + 2). Red-black trees use a looser colour rule (h ≤ 2 log₂(n + 1)) with fewer rotations, and B-trees widen each node to hundreds of keys so a lookup touches only a few disk or cache blocks. Databases and file systems are built on them.",
      ],
      analogy: "A hash table is a cloakroom where your ticket number tells the attendant exactly which hook to check; a balanced tree is a well run tournament bracket where nobody plays more than a handful of rounds.",
      ideas: [
        "Hash table: expected O(1) operations if the hash spreads keys evenly and α = n/m stays bounded.",
        "Collisions are inevitable; chaining costs O(1 + α), linear probing degrades sharply as α → 1.",
        "Resizing by doubling gives amortized O(1) insertion despite occasional O(n) rehashes.",
        "A plain BST can degenerate to height n; AVL and red-black trees guarantee O(log n).",
        "Pick by need: hashing for fast exact lookup, balanced trees when order matters.",
      ],
      tryIt: "Add keys until α passes 1 with chaining and watch the chains grow. Switch to linear probing and fill the table to see clusters and long probe runs. In Tree heights, compare sorted and random input as n grows.",
      quiz: [
        { q: "A chained hash table has 1,000 keys in 250 buckets. What is the expected chain length under uniform hashing?", options: ["0.25", "4", "250", "log₂ 1000 ≈ 10"], answer: 1, why: "The load factor α = n/m = 1000/250 = 4, which is the expected chain length." },
        { q: "You insert 1, 2, 3, ..., 1000 into a plain (unbalanced) BST. What is its height?", options: ["About 10", "About 20", "About 500", "1000"], answer: 3, why: "Each new key is larger than all before it, so it always goes right: the tree becomes a chain of 1000 nodes." },
        { q: "Why does linear probing slow down so much as the table gets nearly full?", options: ["The hash function changes", "Occupied slots form clusters that every nearby key must walk past", "Keys get deleted automatically", "It uses more buckets"], answer: 1, why: "Primary clustering: runs of full slots grow and merge, and the expected miss cost grows like 1/(1−α)²." },
      ],
    },
    frontier: {
      headline: "Learned indexes and a 40-year-old conjecture",
      story: [
        "Classic data structures assume nothing about the data. In 2018 Tim Kraska and colleagues at MIT and Google asked: what if an index learned the shape of the data instead? A sorted array maps each key to its position, which is just the cumulative distribution function (CDF) of the keys scaled by n. If a small model, even a few straight-line pieces, predicts that position within ±e, you only need to binary search a window of 2e + 1 slots instead of all n. Their paper, The Case for Learned Index Structures, reported indexes that were faster and far smaller than tuned B-trees on some real datasets.",
        "The idea is debated. Learned indexes shine on smooth, static data and struggle with inserts, adversarial or shifting distributions, and worst-case guarantees. Follow-up work such as the PGM-index gives provable error bounds using optimal piecewise linear approximation, and systems research keeps testing where the gains are real. Open questions include update-friendly designs, robust guarantees, and when the cost of a model evaluation beats a few cache misses.",
        "Hashing had its own surprise. In 1985 Andrew Yao conjectured that for greedy open addressing (each key takes the first free slot on its probe sequence and nothing is ever moved), uniform probing is optimal, so filling a table to a fraction 1 − δ forces about 1/δ expected probes for late insertions. In a paper posted in January 2025, Martín Farach-Colton, Andrew Krapivin (then an undergraduate at Rutgers) and William Kuszmaul disproved it. Their funnel hashing is greedy yet achieves worst-case expected probe complexity O(log² 1/δ), and they prove this is optimal for greedy schemes. Their elastic hashing, which drops greediness but still never reorders keys, achieves O(1) amortized expected probes and O(log 1/δ) in the worst case.",
        "As of 2026 these results are mostly theoretical: constant factors, cache behaviour and real workloads decide whether they beat today's highly engineered tables, which rely on SIMD group probing and careful memory layout. Other active fronts include cache-oblivious structures that are efficient for every level of the memory hierarchy without knowing its sizes, succinct structures that use close to the information-theoretic minimum of bits, concurrent lock-free structures, and data structures designed for GPUs and persistent memory.",
      ],
      analogy: "A learned index is like guessing a word's page in a dictionary from its first letter, then flipping a few pages; funnel hashing is like a car park where you try a sequence of ever smaller overflow levels instead of circling the main floor forever.",
      ideas: [
        "Position in a sorted array = n × CDF(key), so an index is a model of the data's distribution.",
        "Learned indexes trade worst-case guarantees for speed and size on well behaved data; robustness is open research.",
        "Yao's 1985 conjecture on greedy open addressing was disproved in 2025: O(log² 1/δ) is achievable and optimal.",
        "Elastic hashing reaches O(1) amortized expected probes without ever moving keys.",
        "Theory and practice can disagree: hardware details often decide which structure wins.",
      ],
      tryIt: "In Learned index, raise the number of model pieces and watch the error window shrink; try the clustered and skewed data shapes. In Full hash tables, push How full towards 99.9% and compare the 1/δ curve with the log² shape.",
      quiz: [
        { q: "What does a learned index actually learn?", options: ["The meaning of each key", "An approximation of the cumulative distribution of the keys", "How to compress the values", "The best hash function for passwords"], answer: 1, why: "Predicting a key's position in sorted order is the same as approximating the CDF of the key distribution." },
        { q: "What did Farach-Colton, Krapivin and Kuszmaul show in 2025?", options: ["Hash tables cannot exceed 50% load", "Uniform probing is optimal, confirming Yao", "Greedy open addressing can achieve O(log² 1/δ) worst-case expected probes, disproving Yao's conjecture", "Learned indexes always beat B-trees"], answer: 2, why: "Funnel hashing beats the 1/δ bound Yao conjectured was optimal, and they proved a matching lower bound for greedy schemes." },
        { q: "A model predicts positions within ±8 in an array of a million keys. Roughly how many binary search steps remain?", options: ["About 4", "About 20", "About 1,000", "About 1,000,000"], answer: 0, why: "A window of 17 slots needs about log₂ 17 ≈ 4 steps, versus about 20 for the whole array." },
      ],
    },
  },
  sources: [
    ["Stack (abstract data type), Wikipedia", "https://en.wikipedia.org/wiki/Stack_(abstract_data_type)", "explorer"],
    ["Queue (abstract data type), Wikipedia", "https://en.wikipedia.org/wiki/Queue_(abstract_data_type)", "explorer"],
    ["Linked list, Wikipedia", "https://en.wikipedia.org/wiki/Linked_list", "builder"],
    ["Binary search tree, Wikipedia", "https://en.wikipedia.org/wiki/Binary_search_tree", "builder"],
    ["Hash table, Wikipedia", "https://en.wikipedia.org/wiki/Hash_table", "scholar"],
    ["AVL tree, Wikipedia", "https://en.wikipedia.org/wiki/AVL_tree", "scholar"],
    ["Kraska et al., The Case for Learned Index Structures (arXiv 2017/2018)", "https://arxiv.org/abs/1712.01208", "frontier"],
    ["Farach-Colton, Krapivin, Kuszmaul, Optimal Bounds for Open Addressing Without Reordering (arXiv 2025)", "https://arxiv.org/abs/2501.02305", "frontier"],
    ["Quanta: Undergraduate Upends a 40-Year-Old Data Science Conjecture (2025)", "https://www.quantamagazine.org/undergraduate-upends-a-40-year-old-data-science-conjecture-20250210/", "frontier"],
    ["Cache-oblivious algorithm, Wikipedia", "https://en.wikipedia.org/wiki/Cache-oblivious_algorithm", "frontier"],
  ],
  model(host, level) {
    const pick = { explorer, builder, scholar, frontier }[level] || explorer;
    return stage2d(host, pick);
  },
};
