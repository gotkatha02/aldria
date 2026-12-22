// 63_window.js — the passive tree as a stained-glass rose window. The tree's lines are the lead; every pane between
// them is cut into pieces of coloured glass (a colour per sin) that light up as the points around them are spent.
// Drag, pinch or wheel to move; tap a node to see its path, cost and what it does to the build, tap again to take it.
'use strict';
(function () {
  const el = G.el, UI = G.UI, TAU = Math.PI * 2, mix = G.mix, rgba = G.rgba, T = G.D.tree, NODE = G.E.NODE;
  const calm = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const S = UI.tv = { cam: null, sel: null, hover: null, undo: [], pane: 'node', q: '', hits: null, hitAt: 0, seen: false };
  const RW = 11.35, RF = 12.55, RHUB = 1.18, SIZE = { small: 0.17, notable: 0.31, keystone: 0.5, start: 0.44 };

  // ------------------------------------------------------------------ geometry: faces of the graph cut into glass
  let geo = null;
  function build() {
    if (geo) return geo;
    const N = T.nodes, adj = new Map(N.map(n => [n.id, []])); for (const [a, b] of T.edges) { adj.get(a).push(b); adj.get(b).push(a); }
    for (const [id, l] of adj) { const n = NODE.get(id); l.sort((p, q) => Math.atan2(NODE.get(p).y - n.y, NODE.get(p).x - n.x) - Math.atan2(NODE.get(q).y - n.y, NODE.get(q).x - n.x)); }
    const seen = new Set(), faces = [];
    for (const [a, l] of adj) for (const b of l) { if (seen.has(a + '>' + b)) continue; const f = []; let u = a, v = b; while (!seen.has(u + '>' + v)) { seen.add(u + '>' + v); f.push(u); const lv = adj.get(v), w = lv[(lv.indexOf(u) + 1) % lv.length]; u = v; v = w; } faces.push(f); }
    const P = id => { const n = NODE.get(id); return [n.x, n.y]; };
    const area = f => f.reduce((s, id, i) => { const p = P(id), q = P(f[(i + 1) % f.length]); return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
    const centroid = f => { let x = 0, y = 0, A = 0; f.forEach((id, i) => { const p = P(id), q = P(f[(i + 1) % f.length]), k = p[0] * q[1] - q[0] * p[1]; A += k; x += (p[0] + q[0]) * k; y += (p[1] + q[1]) * k; }); return [x / (3 * A), y / (3 * A)]; };
    const rng = G.makeRng(77), pieces = [];
    const L = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    const add = (poly, sector, nodes, o) => {
      const { col: base, acc } = G.SIN[sector], v = rng();
      const col = o && o.pale ? mix(acc, '#ffe9b8', 0.18 + rng() * 0.12) : v < 0.4 ? base : v < 0.6 ? mix(base, acc, 0.3) : v < 0.78 ? mix(base, '#3a0a4a', 0.22) : v < 0.9 ? mix(base, '#ffe9b8', 0.2) : mix(base, acc, 0.72);
      let x = 0, y = 0; for (const p of poly) { x += p[0]; y += p[1]; } pieces.push({ poly, col, sector, nodes, c: [x / poly.length, y / poly.length], ang: rng() * TAU, core: !!(o && o.core) });
    };
    const byArea = faces.slice().sort((p, q) => Math.abs(area(q)) - Math.abs(area(p))), outer = byArea[0], hub = byArea[1];
    for (const f of byArea.slice(2)) {
      const C = centroid(f), n = f.length, big = f.map((id, i) => i).filter(i => NODE.get(f[i]).kind !== 'small'), star = [], starNodes = [];
      big.forEach((i0, k) => {                                      // one side of the pane: notable, small, small, notable
        const i1 = big[(k + 1) % big.length], side = []; for (let i = i0; ; i = (i + 1) % n) { side.push(f[i]); if (i === i1) break; }
        const p = side.map(P), m = p.length % 2 ? p[(p.length - 1) / 2] : L(p[p.length / 2 - 1], p[p.length / 2], 0.5), h = Math.floor(p.length / 2);
        const a = L(C, p[0], 0.36), im = L(C, m, 0.56), b = L(C, p[p.length - 1], 0.36);
        add([...p.slice(0, h), m, im, a], NODE.get(side[0]).sector, side.slice(0, h)); add([m, ...p.slice(p.length - h), b, im], NODE.get(side[side.length - 1]).sector, side.slice(side.length - h));
        star.push(a, im); starNodes.push(side[0]);
      });
      add(star, NODE.get(starNodes[0]).sector, f, { pale: true, core: true });
    }
    // rim: from the outline of the tree to the round frame, leaving the way out to each keystone
    const twig = new Set(); for (const k of N.filter(n => n.kind === 'keystone')) { let u = k.id, prev = null; while (adj.get(u).length < 3) { twig.add(u); const w = adj.get(u).find(v => v !== prev); prev = u; u = w; } }
    const rim = outer.filter((id, i) => !twig.has(id) && id !== outer[(i + 1) % outer.length]).filter((id, i, a) => id !== a[(i + 1) % a.length]);
    const onto = (p, R) => { const d = Math.hypot(p[0], p[1]); return [p[0] / d * R, p[1] / d * R]; }, arc = (a, b, R) => { let p = Math.atan2(a[1], a[0]), q = Math.atan2(b[1], b[0]); while (q - p > Math.PI) q -= TAU; while (p - q > Math.PI) q += TAU; const out = [], n = Math.max(2, Math.ceil(Math.abs(q - p) / 0.06)); for (let i = 0; i <= n; i++) { const w = p + (q - p) * i / n; out.push([Math.cos(w) * R, Math.sin(w) * R]); } return out; };
    for (let i = 0; i < rim.length; i += 3) { const ids = [0, 1, 2, 3].map(k => rim[(i + k) % rim.length]).slice(0, Math.min(4, rim.length - i + 1)), p = ids.map(P); add([...p, ...arc(p[p.length - 1], p[0], RW)], NODE.get(ids[1] || ids[0]).sector, ids); }
    for (let i = 0; i < hub.length; i += 3) { const ids = [0, 1, 2, 3].map(k => hub[(i + k) % hub.length]).slice(0, Math.min(4, hub.length - i + 1)), p = ids.map(P); const s = NODE.get(ids[1] || ids[0]).sector; add([...p, ...arc(p[p.length - 1], p[0], RHUB)], s, ids); }
    const lead = new Path2D(), thin = new Path2D();
    for (const [a, b] of T.edges) { lead.moveTo(...P(a)); lead.lineTo(...P(b)); }
    for (const q of pieces) { q.poly.forEach((p, i) => (i ? thin.lineTo(p[0], p[1]) : thin.moveTo(p[0], p[1]))); thin.closePath(); }
    return (geo = { pieces, lead, thin, adj, P, starts: N.filter(n => n.kind === 'start') });
  }

  // ------------------------------------------------------------------ the glass, painted once per change into a bitmap
  const WU = 2 * RW, GS = 68, GP = Math.round(WU * GS); let grain = null;
  function grainTile() {
    if (grain) return grain; const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), r = G.makeRng(5); x.fillStyle = '#808080'; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 26; i++) { const y = r() * 256, w = 10 + r() * 34, a = 0.05 + r() * 0.12, b = (r() - 0.5) * 90, d = (r() - 0.5) * 90, on = r() < 0.5 ? 255 : 0; for (let k = 0; k < 4; k++) { x.strokeStyle = `rgba(${on},${on},${on},${a / 2.2})`; x.lineWidth = w * (1 - k * 0.22); x.beginPath(); for (const o of [-256, 0, 256]) { x.moveTo(-20, y + o); x.bezierCurveTo(80, y + o + b, 170, y + o + d, 276, y + o); } x.stroke(); } }
    for (let i = 0; i < 20; i++) { const a = r() * 256, b = r() * 256, q = 1 + r() * 2.6; x.fillStyle = 'rgba(0,0,0,.22)'; x.beginPath(); x.ellipse(a + 0.8, b + 0.9, q * 1.5, q, 0, 0, TAU); x.fill(); x.fillStyle = 'rgba(255,255,255,.42)'; x.beginPath(); x.ellipse(a, b, q * 1.4, q * 0.9, 0, 0, TAU); x.fill(); }
    return (grain = c);
  }
  const lum = (h, k) => '#' + G.hex2rgb(h).map(v => Math.min(255, Math.round(v * k)).toString(16).padStart(2, '0')).join('');
  const litOf = (q, have, sin) => { let n = 0; for (const id of q.nodes) if (have.has(id)) n++; const f = n / q.nodes.length; return q.core ? G.clamp((f - 0.25) / 0.6, 0, 1) : Math.min(1, f * 1.15); };
  function paintGlass(have, sin) {
    const g = build(), c = document.createElement('canvas'); c.width = c.height = GP; const x = c.getContext('2d'), glow = document.createElement('canvas'); glow.width = glow.height = Math.round(GP / 9); const y = glow.getContext('2d');
    x.setTransform(GS, 0, 0, GS, GP / 2, GP / 2); y.setTransform(GS / 9, 0, 0, GS / 9, glow.width / 2, glow.width / 2);
    const trace = (k, q) => { k.beginPath(); q.poly.forEach((p, i) => (i ? k.lineTo(p[0], p[1]) : k.moveTo(p[0], p[1]))); k.closePath(); };
    for (const q of g.pieces) {
      const l = litOf(q, have, sin), own = q.sector === sin, k = own ? 1 : 0.84, dim = mix(lum(q.col, 0.52 * k), '#2a1040', 0.14), dim2 = mix(lum(q.col, 0.33 * k), '#1c0a30', 0.18), hot = mix(lum(q.col, 1.42), '#fff0b8', 0.36), warm = lum(q.col, 1.16);
      let r = 0; for (const p of q.poly) r = Math.max(r, Math.hypot(p[0] - q.c[0], p[1] - q.c[1]));
      const gr = x.createRadialGradient(q.c[0] + Math.cos(q.ang) * r * 0.25, q.c[1] + Math.sin(q.ang) * r * 0.25, 0, q.c[0], q.c[1], r); gr.addColorStop(0, mix(dim, hot, l)); gr.addColorStop(0.55, mix(mix(dim, dim2, 0.5), mix(warm, hot, 0.25), l)); gr.addColorStop(1, mix(dim2, warm, l));
      trace(x, q); x.fillStyle = gr; x.fill();
      // streaks run their own way in every piece, as in hand-made sheet glass
      const pt = x.createPattern(grainTile(), 'repeat'); x.save(); x.globalCompositeOperation = 'overlay'; x.globalAlpha = 0.42; x.translate(q.c[0], q.c[1]); x.rotate(q.ang); x.scale(1 / GS, 1 / GS); x.fillStyle = pt; const cs = Math.cos(-q.ang), sn = Math.sin(-q.ang); x.beginPath(); q.poly.forEach((p, i) => { const dx = (p[0] - q.c[0]) * GS, dy = (p[1] - q.c[1]) * GS; x[i ? 'lineTo' : 'moveTo'](dx * cs - dy * sn, dx * sn + dy * cs); }); x.closePath(); x.fill(); x.restore();
      if (l > 0.02) { trace(y, q); y.fillStyle = rgba(q.col, l); y.fill(); }
    }
    // each piece is darker against its lead, and lit pieces bleed light over their neighbours
    x.lineJoin = 'round'; x.strokeStyle = 'rgba(16,4,24,.34)'; x.lineWidth = 0.17; x.stroke(g.thin);
    x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'lighter'; x.globalAlpha = 0.34; x.imageSmoothingQuality = 'high'; x.beginPath(); x.arc(GP / 2, GP / 2, GP / 2, 0, TAU); x.clip(); const b2 = document.createElement('canvas'); b2.width = b2.height = Math.round(glow.width / 4); b2.getContext('2d').drawImage(glow, 0, 0, b2.width, b2.width); x.drawImage(b2, 0, 0, GP, GP); x.restore();
    // the same light, soft and round, for the wall behind the window
    let w = b2; for (let i = 0; i < 3; i++) { const n = document.createElement('canvas'); n.width = n.height = w.width * 2; const k = n.getContext('2d'); k.imageSmoothingQuality = 'high'; k.drawImage(w, 0, 0, n.width, n.width); w = n; }
    const k = w.getContext('2d'), h = w.width / 2, m = k.createRadialGradient(h, h, h * 0.3, h, h, h); m.addColorStop(0, '#000'); m.addColorStop(1, 'rgba(0,0,0,0)'); k.globalCompositeOperation = 'destination-in'; k.fillStyle = m; k.fillRect(0, 0, w.width, w.width);
    c.glow = w; return c;
  }

  // ------------------------------------------------------------------ nodes, as small sprites
  const SPR = new Map();
  function sprite(n, state) {                                       // state: off, next, on
    const [ic, icol] = G.nodeIcon(n), own = n.kind === 'start' || n.kind === 'keystone', key = n.kind + ic + icol + state + (own ? n.sector : ''); let c = SPR.get(key); if (c) return c;
    const px = n.kind === 'small' ? 72 : 168, h = px / 2, r = h * 0.62; c = document.createElement('canvas'); c.width = c.height = px; const x = c.getContext('2d'); x.translate(h, h); const on = state === 'on', sin = G.SIN[n.sector].col;
    if (on) { const g = x.createRadialGradient(0, 0, r * 0.6, 0, 0, h); g.addColorStop(0, 'rgba(255,226,140,.85)'); g.addColorStop(1, 'rgba(255,200,90,0)'); x.fillStyle = g; x.fillRect(-h, -h, px, px); }
    const metal = on ? ['#fff6cf', '#f0b63c', '#8a4c10'] : state === 'next' ? ['#fff2d4', '#c9a878', '#5b4030'] : ['#a897a4', '#6b5a68', '#2c1e2c'];
    const mg = x.createLinearGradient(-r, -r, r, r); mg.addColorStop(0, metal[0]); mg.addColorStop(0.5, metal[1]); mg.addColorStop(1, metal[2]);
    const shape = q => { x.beginPath(); if (n.kind === 'small' || n.kind === 'start') x.arc(0, 0, q, 0, TAU); else if (n.kind === 'notable') { for (let i = 0; i < 8; i++) { const a = i * TAU / 8, b = a + TAU / 8; if (!i) x.moveTo(Math.cos(a - TAU / 16) * q * 0.93, Math.sin(a - TAU / 16) * q * 0.93); x.quadraticCurveTo(Math.cos(a) * q * 1.2, Math.sin(a) * q * 1.2, Math.cos(b - TAU / 16) * q * 0.93, Math.sin(b - TAU / 16) * q * 0.93); } } else for (let i = 0; i < 16; i++) { const a = i * TAU / 16 - Math.PI / 2, w = i % 4 === 0 ? 1.34 : i % 2 === 0 ? 1.06 : 0.86; x.lineTo(Math.cos(a) * q * w, Math.sin(a) * q * w); } x.closePath(); };
    shape(r * 1.1); x.fillStyle = '#12060f'; x.fill(); shape(r); x.fillStyle = mg; x.fill();
    const inn = r * (n.kind === 'small' ? 0.74 : 0.78), bg = x.createRadialGradient(-inn * 0.3, -inn * 0.4, 0, 0, 0, inn); const face = own ? sin : on ? '#7a2a3a' : '#33203e'; bg.addColorStop(0, own ? mix(sin, '#ffffff', state === 'off' ? 0 : 0.3) : mix(face, '#ffffff', 0.16)); bg.addColorStop(1, mix(face, '#0c0412', own && state !== 'off' ? 0.3 : 0.55)); shape(inn); x.fillStyle = bg; x.fill(); x.strokeStyle = 'rgba(10,2,14,.75)'; x.lineWidth = r * 0.06; x.stroke();
    const isz = inn * (n.kind === 'small' ? 1.36 : 1.24); G.icon(x, ic, r * 0.03, r * 0.05, isz, 'rgba(8,2,12,.8)', 2); G.icon(x, ic, 0, 0, isz, on ? '#fff6dc' : own ? (state === 'off' ? mix(sin, '#ffffff', 0.55) : '#fff6dc') : state === 'next' ? icol : mix(icol, '#6a5570', 0.34));
    SPR.set(key, c); return c;
  }

  // ------------------------------------------------------------------ page state
  let cv, cx, wrap, card, sheet, hud, glass, oldGlass, fadeAt = 0, allocPath, prevPath, prevIds = [], raf = 0, W = 0, H = 0, D = 1, inset = { t: 0, r: 0, b: 0, l: 0 }, glide = null, dirty = true, info = null, pl0 = null, wake = 0;
  const startId = pl => G.E.startNode(pl.sin), owned = pl => new Set([startId(pl), ...(pl.nodes || [])]);
  const toScreen = (x, y) => [inset.l + (W - inset.l - inset.r) / 2 + (x - S.cam.x) * S.cam.s, inset.t + (H - inset.t - inset.b) / 2 + (y - S.cam.y) * S.cam.s];
  const toWorld = (sx, sy) => [(sx - inset.l - (W - inset.l - inset.r) / 2) / S.cam.s + S.cam.x, (sy - inset.t - (H - inset.t - inset.b) / 2) / S.cam.s + S.cam.y];
  const fitS = () => Math.min(W - inset.l - inset.r, H - inset.t - inset.b) / (2 * RF + 3.4), MAXS = 125;
  function clampCam(c) { c.s = G.clamp(c.s, fitS() * 0.92, MAXS); const m = 10.8; c.x = G.clamp(c.x, -m, m); c.y = G.clamp(c.y, -m, m); return c; }
  function flyTo(x, y, s, ms) { const to = clampCam({ x, y, s }); if (calm()) { S.cam = to; glide = null; dirty = true; kick(); return; } glide = { a: Object.assign({}, S.cam), b: to, t0: performance.now(), ms: ms || 650 }; kick(); }
  function homeView(pl) { const ids = [startId(pl), ...(pl.nodes || [])], ns = ids.map(id => NODE.get(id)); let x0 = 99, x1 = -99, y0 = 99, y1 = -99; for (const n of ns) { x0 = Math.min(x0, n.x); x1 = Math.max(x1, n.x); y0 = Math.min(y0, n.y); y1 = Math.max(y1, n.y); } const o = NODE.get(startId(pl)); if (ns.length < 4) { x0 = x1 = o.x * 1.7; y0 = y1 = o.y * 1.7; } const w = W - inset.l - inset.r, h = H - inset.t - inset.b; return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, s: G.clamp(Math.min(w / (x1 - x0 + 3), h / (y1 - y0 + 3)), Math.min(40, 1.6 * fitS() + 14), 62) }; }

  function rebuild(pl, animate) {
    const have = owned(pl); info = { have, next: new Set() }; const g = build(); for (const id of have) for (const v of g.adj.get(id)) if (!have.has(v)) info.next.add(v);
    allocPath = new Path2D(); for (const [a, b] of T.edges) if (have.has(a) && have.has(b)) { allocPath.moveTo(...g.P(a)); allocPath.lineTo(...g.P(b)); }
    if (animate && glass && !calm()) { oldGlass = glass; fadeAt = performance.now(); } glass = paintGlass(have, pl.sin); preview(pl); dirty = true; kick();
  }
  function preview(pl) {
    prevPath = null; prevIds = []; const n = S.hover || S.sel; if (!n || !info) return; const g = build(); let ids;
    if (info.have.has(n.id)) { ids = n.id === startId(pl) ? [] : orphans(pl, n.id); info.mode = 'refund'; } else { ids = G.E.pathTo(n.id, info.have) || []; info.mode = 'take'; }
    prevIds = ids; if (!ids.length) return; prevPath = new Path2D(); const set = new Set(ids); for (const id of ids) for (const v of g.adj.get(id)) if ((set.has(v) && v > id) || (info.have.has(v) && !set.has(v))) { prevPath.moveTo(...g.P(id)); prevPath.lineTo(...g.P(v)); }
  }
  const orphans = (pl, id) => { const rest = (pl.nodes || []).filter(x => x !== id), ok = G.E.connectedFrom(startId(pl), rest); return [id, ...rest.filter(x => !ok.has(x))]; };

  // where a name fits: the side of the node that hides the fewest other nodes (measured once, at reading zoom)
  function side(n, c) {
    if (n._side) return n._side; const s = 56; c.font = '600 13.5px Sarabun, "Noto Sans Thai", sans-serif'; const w = c.measureText(n.name).width / s, h = 19 / s, r = SIZE[n.kind] * 1.16; let best = null, bc = 1e9;
    for (const [dx, dy, bias] of [[0, 1, 0], [0, -1, 0.1], [1, 0, 0.3], [-1, 0, 0.3]]) {
      const x0 = n.x + (dx > 0 ? r : dx < 0 ? -r - w : -w / 2), y0 = n.y + (dy > 0 ? r : dy < 0 ? -r - h : -h / 2); let cost = bias;
      for (const m of T.nodes) { if (m === n || Math.abs(m.x - n.x) > 3 || Math.abs(m.y - n.y) > 2) continue; const qx = Math.max(x0, Math.min(m.x, x0 + w)), qy = Math.max(y0, Math.min(m.y, y0 + h)); if (Math.hypot(qx - m.x, qy - m.y) < SIZE[m.kind] * 1.1) cost += m.kind === 'small' ? 1 : 2; }
      if (n.kind === 'keystone') { const a = Math.atan2(n.y, n.x), R = (RW + RF) / 2, mx = Math.cos(a) * R, my = Math.sin(a) * R, qx = Math.max(x0, Math.min(mx, x0 + w)), qy = Math.max(y0, Math.min(my, y0 + h)); if (Math.hypot(qx - mx, qy - my) < 1.05) cost += 4; }
      if (cost < bc) { bc = cost; best = [dx, dy]; }
    }
    return (n._side = best);
  }

  // ------------------------------------------------------------------ drawing one frame
  function draw(now) {
    const g = build(), pl = pl0, s = S.cam.s, c = cx, t = now / 1000, sinCol = G.SIN[pl.sin].col; const [ox, oy] = toScreen(0, 0);
    c.setTransform(D, 0, 0, D, 0, 0); c.globalAlpha = 1; const bg = c.createRadialGradient(ox, oy, 0, ox, oy, Math.max(W, H, RF * s * 1.5)); bg.addColorStop(0, '#3d1a4a'); bg.addColorStop(0.5, '#26102f'); bg.addColorStop(1, '#14081c'); c.fillStyle = bg; c.fillRect(0, 0, W, H);
    // coloured light thrown on the wall around the window
    if (glass && glass.glow) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.24; const q = RW * s * 3.6; c.drawImage(glass.glow, ox - q / 2, oy - q / 2, q, q); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
    // stone frame
    c.beginPath(); c.arc(ox, oy + s * 0.18, RF * s, 0, TAU); c.fillStyle = 'rgba(6,2,10,.55)'; c.fill();
    const fg = c.createLinearGradient(ox - RF * s, oy - RF * s, ox + RF * s, oy + RF * s); fg.addColorStop(0, '#9a8594'); fg.addColorStop(0.45, '#5d4a5e'); fg.addColorStop(1, '#33243a'); c.beginPath(); c.arc(ox, oy, RF * s, 0, TAU); c.fillStyle = fg; c.fill();
    c.lineWidth = 0.05 * s; c.strokeStyle = 'rgba(20,8,26,.7)'; for (const r of [RF - 0.16, RW + 0.2]) { c.beginPath(); c.arc(ox, oy, r * s, 0, TAU); c.stroke(); } c.strokeStyle = 'rgba(255,240,230,.2)'; for (const r of [RF - 0.21, RW + 0.15]) { c.beginPath(); c.arc(ox, oy, r * s, 0, TAU); c.stroke(); }
    c.strokeStyle = 'rgba(20,8,26,.55)'; c.lineWidth = 0.045 * s; for (let i = 0; i < 49; i++) { if (i % 7 === 0) continue; const a = -Math.PI / 2 + i * TAU / 49, r = (RW + RF) / 2 * s; c.beginPath(); c.arc(ox + Math.cos(a) * r, oy + Math.sin(a) * r, 0.24 * s, 0, TAU); c.stroke(); }
    // glass (cross-fades when points change)
    const q = RW * s; c.save(); c.beginPath(); c.arc(ox, oy, q, 0, TAU); c.clip(); c.imageSmoothingQuality = 'high'; const f = oldGlass ? Math.min(1, (now - fadeAt) / 620) : 1; if (oldGlass) c.drawImage(oldGlass, ox - q, oy - q, 2 * q, 2 * q); c.globalAlpha = f; c.drawImage(glass, ox - q, oy - q, 2 * q, 2 * q); c.globalAlpha = 1; if (f >= 1) oldGlass = null; c.restore();
    // lead, taken paths, preview
    c.save(); c.translate(ox, oy); c.scale(s, s); c.lineJoin = c.lineCap = 'round';
    c.strokeStyle = '#150811'; c.lineWidth = Math.max(0.055, 1 / s); c.stroke(g.thin); if (s > 30) { c.strokeStyle = 'rgba(214,190,204,.28)'; c.lineWidth = 0.016; c.stroke(g.thin); }
    c.strokeStyle = '#150811'; c.lineWidth = 0.17; c.stroke(g.lead); c.strokeStyle = '#66525f'; c.lineWidth = 0.1; c.stroke(g.lead); c.translate(-0.016, -0.016); c.strokeStyle = 'rgba(232,212,220,.55)'; c.lineWidth = 0.026; c.stroke(g.lead); c.translate(0.016, 0.016);
    c.beginPath(); c.arc(0, 0, RW, 0, TAU); c.strokeStyle = '#150811'; c.lineWidth = 0.22; c.stroke();
    c.strokeStyle = 'rgba(255,214,120,.32)'; c.lineWidth = 0.42; c.stroke(allocPath); c.strokeStyle = '#ffc64a'; c.lineWidth = 0.15; c.stroke(allocPath); c.strokeStyle = '#fffbe8'; c.lineWidth = 0.055; c.stroke(allocPath);
    if (prevPath) { const bad = info.mode === 'refund'; c.setLineDash([0.26, 0.2]); c.lineDashOffset = calm() ? 0 : -t * 0.9; c.strokeStyle = bad ? '#3a0a14' : '#2a1238'; c.lineWidth = 0.24; c.stroke(prevPath); c.strokeStyle = bad ? '#ff8d7e' : '#ffffff'; c.lineWidth = 0.13; c.stroke(prevPath); c.setLineDash([]); }
    // hub
    const hg = c.createRadialGradient(-0.3, -0.4, 0, 0, 0, RHUB); hg.addColorStop(0, mix(sinCol, '#fff6dc', 0.6)); hg.addColorStop(0.6, sinCol); hg.addColorStop(1, mix(sinCol, '#1a0620', 0.45)); c.beginPath(); c.arc(0, 0, RHUB, 0, TAU); c.fillStyle = hg; c.fill(); c.strokeStyle = '#150811'; c.lineWidth = 0.2; c.stroke(); c.strokeStyle = '#e9b64a'; c.lineWidth = 0.09; c.stroke(); G.icon(c, G.SIN[pl.sin].ic, 0.04, 0.06, 1.42, 'rgba(20,4,20,.6)'); G.icon(c, G.SIN[pl.sin].ic, 0, 0, 1.42, '#fff8e4'); c.restore();
    // nodes
    const near = s < 24, pulse = calm() ? 0.5 : 0.5 + 0.5 * Math.sin(t * 3.4), left = G.unlocks(pl).tree - (pl.nodes || []).length, pv = new Set(prevIds), cur = S.hover || S.sel, hits = S.hits;
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; const names = [];
    for (const n of T.nodes) {
      const [x, y] = toScreen(n.x, n.y), r = SIZE[n.kind] * s * (near && n.kind === 'small' ? 0.8 : near ? 1.1 : 1), pad = r * 3 + 60; if (x < -pad || x > W + pad || y < -pad || y > H + pad) continue;
      const on = info.have.has(n.id), next = info.next.has(n.id), im = sprite(n, on ? 'on' : next || pv.has(n.id) ? 'next' : 'off'), d = r / 0.31;
      if (hits && !hits.has(n.id)) c.globalAlpha = 0.34;
      if (hits && hits.has(n.id)) { c.beginPath(); c.arc(x, y, r * 1.55 + 3 + pulse * 3, 0, TAU); c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.stroke(); c.fillStyle = 'rgba(255,255,255,.2)'; c.fill(); }
      c.drawImage(im, x - d / 2, y - d / 2, d, d);
      if (next && left > 0 && !near && !hits) { c.beginPath(); c.arc(x, y, r * 1.18 + pulse * 2.4, 0, TAU); c.strokeStyle = `rgba(255,244,205,${0.75 - pulse * 0.45})`; c.lineWidth = 1.8; c.stroke(); }
      if (n === cur) { c.beginPath(); c.arc(x, y, r * (n.kind === 'keystone' ? 1.55 : 1.3) + 4, 0, TAU); c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.stroke(); }
      const big = n.kind === 'keystone' ? s > 21 : n.kind === 'notable' ? s > 43 : false; if (big) names.push([n, x, y, r, on]);
      c.globalAlpha = 1;
    }
    for (const [n, x, y, r, on] of names) {
      const px = n.kind === 'keystone' ? Math.min(17, 11 + s * 0.09) : 13.5, [dx, dy] = side(n, c), gap = r * (n.kind === 'keystone' ? 1.4 : 1.16) + 3; c.font = '600 ' + px + 'px Sarabun, "Noto Sans Thai", sans-serif'; c.textAlign = dx > 0 ? 'left' : dx < 0 ? 'right' : 'center';
      const tx = x + dx * gap, ty = y + dy * (gap + px * 0.62); c.globalAlpha = hits && !hits.has(n.id) ? 0.4 : 1; c.strokeStyle = 'rgba(20,6,26,.88)'; c.lineWidth = px * 0.36; c.strokeText(n.name, tx, ty); c.fillStyle = on ? '#ffe9ae' : '#fff3e2'; c.fillText(n.name, tx, ty);
    }
    c.globalAlpha = 1; c.textAlign = 'center';
    // the seven sins' seals on the frame
    for (const n of g.starts) { const a = Math.atan2(n.y, n.x), R = (RW + RF) / 2, [x, y] = toScreen(Math.cos(a) * R, Math.sin(a) * R), r = Math.max(13, 0.82 * s), sc = G.SIN[n.sector]; if (x < -90 || x > W + 90 || y < -90 || y > H + 90) continue; const me = n.sector === pl.sin;
      c.beginPath(); c.arc(x, y, r * 1.14, 0, TAU); c.fillStyle = '#1a0a1c'; c.fill(); const gg = c.createRadialGradient(x - r * 0.3, y - r * 0.4, 0, x, y, r); gg.addColorStop(0, mix(sc.col, '#ffffff', 0.4)); gg.addColorStop(1, mix(sc.col, '#1a0620', 0.35)); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = gg; c.fill(); c.strokeStyle = me ? '#ffe08a' : '#b9a3b0'; c.lineWidth = r * 0.12; c.stroke(); G.icon(c, sc.ic, x, y, r * 1.24, '#fffaf0');
      const px = Math.max(12, Math.min(20, s * 0.42)), up = Math.sin(a) < -0.2, ty = y + (up ? -1 : 1) * (r * 1.2 + px * 0.72); c.font = '400 ' + px + 'px Chonburi, Sarabun, serif'; c.strokeStyle = 'rgba(20,6,26,.9)'; c.lineWidth = px * 0.36; c.strokeText(n.sector, x, ty); c.fillStyle = me ? '#ffe9a8' : '#fff3e2'; c.fillText(n.sector, x, ty); }
  }
  function loop(now) {
    raf = 0; if (!cv || !cv.isConnected || UI.cur !== 'town' || UI.tab !== 'tree') return;
    if (glide) { const k = Math.min(1, (now - glide.t0) / glide.ms), e = k * k * (3 - 2 * k), a = glide.a, b = glide.b; S.cam = { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e, s: a.s * Math.pow(b.s / a.s, e) }; if (k >= 1) glide = null; dirty = true; }
    if (fling && !drag) { S.cam.x -= fling[0]; S.cam.y -= fling[1]; fling[0] *= 0.9; fling[1] *= 0.9; clampCam(S.cam); if (Math.hypot(fling[0], fling[1]) * S.cam.s < 0.3) fling = null; dirty = true; }
    const live = !calm() && (prevPath || S.hits || info.next.size); if (oldGlass) dirty = true;
    if (dirty || (live && now - wake > 40)) { dirty = false; wake = now; draw(now); }
    if (glide || fling || oldGlass || dirty || live) raf = requestAnimationFrame(loop);
  }
  function kick() { if (!raf && cv) raf = requestAnimationFrame(loop); }

  // ------------------------------------------------------------------ touch, mouse, keys
  let drag = null, fling = null; const pts = new Map();
  const nodeAt = (sx, sy, reach) => { let best = null, bd = 1e9; for (const n of T.nodes) { const [x, y] = toScreen(n.x, n.y), r = SIZE[n.kind] * S.cam.s, d = Math.hypot(x - sx, y - sy) - r; if (d < reach && d < bd) { bd = d; best = n; } } return best; };
  function bind(pl) {
    const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const zoomAt = (sx, sy, k) => { const [wx, wy] = toWorld(sx, sy); S.cam.s *= k; clampCam(S.cam); const [nx, ny] = toWorld(sx, sy); S.cam.x += wx - nx; S.cam.y += wy - ny; clampCam(S.cam); glide = null; dirty = true; kick(); };
    S.zoom = k => { glide = null; const s = G.clamp(S.cam.s * k, fitS() * 0.92, MAXS); flyTo(S.cam.x, S.cam.y, s, 220); };
    cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); const p = at(e); pts.set(e.pointerId, p); fling = null; glide = null; if (pts.size === 1) drag = { p, last: p, moved: 0, t: performance.now(), v: [0, 0], type: e.pointerType }; else if (pts.size === 2) { const [a, b] = [...pts.values()]; drag = { pinch: Math.hypot(a[0] - b[0], a[1] - b[1]), mid: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], moved: 99 }; } });
    cv.addEventListener('pointermove', e => {
      const p = at(e);
      if (!pts.has(e.pointerId)) { if (e.pointerType === 'mouse') { const n = nodeAt(p[0], p[1], 8); if (n !== S.hover) { S.hover = n; cv.style.cursor = n ? 'pointer' : 'grab'; preview(pl); if (n) S.pane = 'node'; nodeCard(pl); dirty = true; kick(); } } return; }
      pts.set(e.pointerId, p); if (!drag) return;
      if (pts.size >= 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (drag.pinch) { zoomAt(m[0], m[1], d / drag.pinch); S.cam.x -= (m[0] - drag.mid[0]) / S.cam.s; S.cam.y -= (m[1] - drag.mid[1]) / S.cam.s; clampCam(S.cam); } drag.pinch = d; drag.mid = m; return; }
      if (!drag.last) { drag.last = p; return; }
      const dx = p[0] - drag.last[0], dy = p[1] - drag.last[1]; drag.moved += Math.hypot(dx, dy); drag.last = p; if (drag.moved < 7) return; S.cam.x -= dx / S.cam.s; S.cam.y -= dy / S.cam.s; clampCam(S.cam); drag.v = [drag.v[0] * 0.6 + dx / S.cam.s * 0.4, drag.v[1] * 0.6 + dy / S.cam.s * 0.4]; dirty = true; kick();
    });
    const up = e => { if (!pts.has(e.pointerId)) return; pts.delete(e.pointerId); const d = drag; if (pts.size) { drag = { last: [...pts.values()][0], moved: 99, v: [0, 0] }; return; } drag = null; if (!d || e.type === 'pointercancel') return; if (d.moved < 7) tap(pl, d.p, d.type); else if (d.v && !calm()) { fling = d.v; kick(); } };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('pointerleave', e => { if (S.hover && e.pointerType === 'mouse') { S.hover = null; preview(pl); nodeCard(pl); dirty = true; kick(); } });
    cv.addEventListener('wheel', e => { e.preventDefault(); const p = at(e); zoomAt(p[0], p[1], Math.exp(-G.clamp(e.deltaY, -120, 120) * 0.0024)); }, { passive: false });
    cv.addEventListener('keydown', e => { const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (k) { S.cam.x += k[0] * 60 / S.cam.s; S.cam.y += k[1] * 60 / S.cam.s; clampCam(S.cam); dirty = true; kick(); } else if (e.key === '+' || e.key === '=') S.zoom(1.3); else if (e.key === '-') S.zoom(1 / 1.3); else if (e.key === 'Enter' && S.sel) act(pl, S.sel); else return; e.preventDefault(); e.stopPropagation(); });
  }
  function tap(pl, p, type) {
    const n = nodeAt(p[0], p[1], type === 'mouse' ? 8 : 20);
    if (S.cam.s < 25 && type !== 'mouse') { const [x, y] = n ? [n.x, n.y] : toWorld(p[0], p[1]); if (n) select(pl, n); flyTo(x, y, 50); return; }   // too small to hit a node on purpose: go closer first
    if (!n) { if (S.sel) { S.sel = null; preview(pl); nodeCard(pl); dirty = true; kick(); } return; }
    if (n.id !== startId(pl) && (type === 'mouse' || n === S.sel)) { S.sel = n; act(pl, n); } else select(pl, n);
  }
  function select(pl, n) { S.sel = n; S.pane = 'node'; preview(pl); nodeCard(pl); dirty = true; kick(); }
  const snap = pl => JSON.stringify([pl.nodes || [], pl.asc || null, pl.notables || []]);
  function change(pl, fn) { S.undo.push(snap(pl)); if (S.undo.length > 60) S.undo.shift(); fn(); pl.autoBuild = false; after(pl); }
  function after(pl) { G.stats = G.statsOf(pl); G.save(); rebuild(pl, true); topBar(pl); nodeCard(pl); }
  function act(pl, n) {
    if (n.id === startId(pl)) return; const un = G.unlocks(pl), used = (pl.nodes || []).length;
    if (info.have.has(n.id)) { const gone = new Set(orphans(pl, n.id)); change(pl, () => { pl.nodes = pl.nodes.filter(x => !gone.has(x)); }); G.sfx('dodge'); return; }
    const path = G.E.pathTo(n.id, info.have); if (!path) return; if (used + path.length > un.tree) { UI.toast('แต้มไม่พอ ต้องใช้ ' + path.length + ' แต้ม เหลือ ' + (un.tree - used)); preview(pl); nodeCard(pl); return; }
    change(pl, () => { pl.nodes = (pl.nodes || []).concat(path); }); G.sfx(n.kind === 'small' ? 'item' : 'rare');
  }

  // ------------------------------------------------------------------ panels
  const ratio = (a, b) => (b > 0 ? a / b - 1 : 0);
  const changeOf = (pl, over) => { const a = G.stats, b = G.statsOf(Object.assign({}, pl, over)); return el('div', { class: 'ds' }, G.deltaChip(ratio(b.dps, a.dps), 'เดี่ยว'), G.deltaChip(ratio(b.dpsPack, a.dpsPack), 'ฝูง'), G.deltaChip(ratio(b.maxHp, a.maxHp), 'HP')); };
  const KIND = { small: 'โหนดเล็ก', notable: 'โหนดเด่น', keystone: 'คีย์สโตน', start: 'จุดเริ่ม' };
  function topBar(pl) {
    const un = G.unlocks(pl), used = (pl.nodes || []).length, left = un.tree - used; hud.innerHTML = '';
    const go = d => { if (!S.hits || !S.hits.size) return; const a = [...S.hits]; S.hitAt = (S.hitAt + d + a.length) % a.length; const n = NODE.get(a[S.hitAt]); S.hover = null; select(pl, n); flyTo(n.x, n.y, Math.max(S.cam.s, 52)); };
    const count = el('span', { class: 'cnt' }), inp = el('input', { type: 'search', id: 'tvSearch', placeholder: 'ค้นโบนัส เช่น คริ', 'aria-label': 'ค้นโบนัสในต้นไม้', value: S.q, oninput: e => { S.q = e.target.value; find(); }, onkeydown: e => { if (e.key === 'Enter') { e.preventDefault(); go(S.hitAt < 0 ? 1 : 1); } } });
    const find = () => { const q = S.q.trim().toLowerCase(); S.hits = q ? new Set(T.nodes.filter(n => n.kind !== 'start' && (n.name + ' ' + n.text).toLowerCase().includes(q)).map(n => n.id)) : null; S.hitAt = -1; count.textContent = S.hits ? S.hits.size + ' โหนด' : ''; nav.hidden = !(S.hits && S.hits.size); dirty = true; kick(); };
    const nav = el('button', { class: 'round', 'aria-label': 'ไปโหนดถัดไป', hidden: 'hidden', onclick: () => go(1) }, '›');
    hud.append(el('div', { class: 'tv-pts' + (left > 0 ? ' has' : '') }, el('b', {}, left), el('span', {}, 'แต้มเหลือ', el('small', {}, 'ใช้ไป ' + used + ' จาก ' + un.tree))),
      el('div', { class: 'tv-find' }, inp, count, nav), el('button', { class: 'gold', onclick: () => { S.undo.push(snap(pl)); G.autoBuildTree(pl); after(pl); pl.autoBuild = true; G.save(); const v = homeView(pl); flyTo(v.x, v.y, v.s); G.sfx('rare'); UI.toast('จัดต้นไม้ตามบิ้วตัวอย่างแล้ว กดย้อนกลับได้'); } }, 'จัดให้'));
    find();
  }
  const wide = () => getComputedStyle(card).getPropertyValue('--side').trim() === '1';
  function nodeCard(pl) {
    card.innerHTML = ''; const tabs = el('div', { class: 'tv-tabs' }), un = G.unlocks(pl), nmax = un.asc / 2;
    for (const [k, t] of [['node', 'โหนด'], ['asc', 'แขนงบาป' + (nmax ? ' ' + (pl.notables || []).length + '/' + nmax : '')], ['sum', 'โบนัสรวม']]) tabs.append(el('button', { class: S.pane === k ? 'on' : '', onclick: () => { S.pane = S.pane === k && !wide() && k !== 'node' ? 'node' : k; nodeCard(pl); } }, t));
    const box = el('div', { class: 'tv-body' }); card.append(tabs, box); card.classList.toggle('tall', S.pane !== 'node'); (S.pane === 'asc' ? ascPane : S.pane === 'sum' ? sumPane : nodePane)(pl, box); measure();
  }
  function nodePane(pl, box) {
    const n = S.hover || S.sel; if (!n) { box.append(el('p', { class: 'hint' }, 'แตะโหนดเพื่อดูว่าได้อะไรและใช้กี่แต้ม แตะซ้ำเพื่อลงแต้ม ลากเพื่อเลื่อน จีบนิ้วหรือล้อเมาส์เพื่อซูม')); return; }
    const own = info.have.has(n.id), me = n.id === startId(pl), un = G.unlocks(pl), left = un.tree - (pl.nodes || []).length, cost = prevIds.length, art = G.artEl(sprite(n, own ? 'on' : 'next'), 68);
    box.append(el('div', { class: 'gb-head' }, art, el('div', {}, el('small', {}, KIND[n.kind] + ' แดน' + n.sector), el('h3', {}, n.name))));
    if (n.kind !== 'small') box.append(el('p', {}, n.text));
    if (!me && n.kind !== 'start') {
      const ids = new Set(prevIds); if (cost) box.append(changeOf(pl, { nodes: own ? pl.nodes.filter(x => !ids.has(x)) : (pl.nodes || []).concat(prevIds) }));
      const label = own ? (cost > 1 ? 'คืนโหนดนี้และที่ต่อไปอีก ' + (cost - 1) : 'คืนแต้ม') : cost > left ? 'แต้มไม่พอ ขาดอีก ' + (cost - left) : 'ลงแต้ม ใช้ ' + cost;
      box.append(el('button', { class: own ? '' : 'gold', disabled: !own && cost > left ? 'disabled' : null, onclick: () => { S.sel = n; act(pl, n); } }, label));
    } else if (!me) box.append(el('p', { class: 'dim' }, 'จุดเริ่มของคนที่เลือกบาป' + n.sector + ' เดินผ่านมาถึงแดนนี้ได้'));
  }
  function ascPane(pl, box) {
    const un = G.unlocks(pl), max = un.asc / 2, name = pl.asc || G.fullAscList(pl).asc, a = G.D.ascs.find(x => x.name === name), pick = pl.notables || [], seg = el('div', { class: 'tv-asc' });
    for (const b of G.D.ascs.filter(x => x.sin === pl.sin)) seg.append(el('button', { class: b === a ? 'on' : '', onclick: () => { if (b !== a) change(pl, () => { pl.asc = b.name; pl.notables = []; }); } }, b.name));
    box.append(seg, el('p', { class: 'dim' }, max ? 'เลือกได้ ' + max + ' จาก ' + a.notables.length + ' (เกินแล้วจะแทนอันแรก)' : 'ได้แต้มแขนงบาปเมื่อปราบบอสดัน 2, 4, 6 และ 7'));
    const list = el('div', { class: 'gb-runes' });
    for (const nb of a.notables) {
      const on = pick.includes(nb.name), g = nb.gem && G.GEM.get(nb.gem), art = g ? G.gemEl(g, 46) : el('span', { class: 'seal', style: '--gc:' + G.SIN[pl.sin].col }, G.iconEl(nb.kind === 'form' ? 'claw' : G.SIN[pl.sin].ic, '#fff8e4'));
      list.append(el('button', { class: 'gb-rune' + (on ? ' on' : ''), 'aria-pressed': on ? 'true' : 'false', disabled: max ? null : 'disabled', onclick: () => change(pl, () => { pl.asc = a.name; pl.notables = on ? pick.filter(x => x !== nb.name) : pick.concat(nb.name).slice(-max); G.sfx(on ? 'dodge' : 'rare'); }) }, art, el('span', { class: 'tx' }, el('b', {}, nb.name + (on ? ' ✓' : '')), el('small', {}, nb.text))));
    }
    box.append(list);
  }
  function sumPane(pl, box) {
    const sum = new Map(), big = []; for (const id of pl.nodes || []) { const n = NODE.get(id); if (n.kind !== 'small') { big.push(n); continue; } const m = n.name.match(/^(.*?)\s*\+?([\d.]+)%(.*)$/); if (m) { const k = m[1] + '|' + m[3], o = sum.get(k) || { a: m[1], z: m[3], v: 0 }; o.v += +m[2]; sum.set(k, o); } }
    if (!sum.size && !big.length) { box.append(el('p', { class: 'hint' }, 'ยังไม่ได้ลงแต้ม โบนัสทั้งหมดที่ได้จากต้นไม้จะรวมไว้ตรงนี้')); return; }
    box.append(el('div', { class: 'tv-sum' }, ...[...sum.values()].sort((p, q) => q.v - p.v).map(o => el('div', {}, el('span', {}, (o.a + o.z).trim()), el('b', {}, '+' + (+o.v.toFixed(1)) + '%')))));
    for (const n of big) box.append(el('button', { class: 'gb-rune', onclick: () => { select(pl, n); flyTo(n.x, n.y, 58); } }, G.artEl(sprite(n, 'on'), 46), el('span', { class: 'tx' }, el('b', {}, n.name), el('small', {}, n.text))));
    box.append(el('button', { onclick: () => { change(pl, () => { pl.nodes = []; }); S.sel = null; UI.toast('คืนแต้มทั้งหมดแล้ว กดย้อนกลับได้'); } }, 'คืนแต้มทั้งหมด'));
  }
  // the panel's place decides which part of the canvas is free
  function measure() {
    if (!wrap) return; const r = wrap.getBoundingClientRect(), k = card.getBoundingClientRect(), side = wide(), h = hud.getBoundingClientRect(), o = Object.assign({}, inset);
    inset = { t: Math.max(0, h.bottom - r.top), l: 0, r: side ? r.right - k.left : 0, b: side ? 0 : S.pane === 'node' ? Math.min(r.bottom - k.top, r.height * 0.36) : r.bottom - k.top }; wrap.style.setProperty('--up', (side ? 16 : r.bottom - k.top + 12) + 'px');
    if (S.cam && (o.b !== inset.b || o.r !== inset.r || o.t !== inset.t)) {      // the panel grew or shrank: keep the window where it is under the finger
      S.cam.x += ((inset.l - inset.r) - (o.l - o.r)) / 2 / S.cam.s; S.cam.y += ((inset.t - inset.b) - (o.t - o.b)) / 2 / S.cam.s; dirty = true; kick();
      if (S.sel && !side && S.pane === 'node' && !glide) { const y = toScreen(S.sel.x, S.sel.y)[1], low = H - inset.b - 34; if (y > low) flyTo(S.cam.x, S.cam.y + (y - low) / S.cam.s, S.cam.s, 260); }
    }
  }

  UI.tabTree = (body, pl) => {
    pl0 = pl; cancelAnimationFrame(raf); raf = 0; pts.clear(); drag = fling = glide = null; S.hover = null; glass = oldGlass = null; if (S.who !== pl.sin + pl.look) { S.who = pl.sin + pl.look; S.undo = []; S.sel = null; S.cam = null; S.seen = false; }
    cv = el('canvas', { class: 'tv-cv', tabindex: '0', role: 'application', 'aria-label': 'ต้นไม้แพสซีฟ ใช้ลูกศรเลื่อน เครื่องหมายบวกลบซูม' }); cx = cv.getContext('2d'); hud = el('div', { class: 'tv-hud' }); card = el('div', { class: 'tv-card' });
    const tool = (ic, label, fn) => el('button', { class: 'round', 'aria-label': label, title: label, onclick: fn }, ic);
    const tools = el('div', { class: 'tv-tools' }, tool('+', 'ซูมเข้า', () => S.zoom(1.45)), tool('−', 'ซูมออก', () => S.zoom(1 / 1.45)), tool(G.iconEl('area', '#fff0d2'), 'ดูทั้งบาน', () => flyTo(0, 0, fitS())), tool(G.iconEl(G.SIN[pl.sin].ic, '#fff0d2'), 'ไปที่แต้มของฉัน', () => { const v = homeView(pl); flyTo(v.x, v.y, v.s); }),
      tool('↶', 'ย้อนกลับ', () => { const u = S.undo.pop(); if (!u) { UI.toast('ยังไม่มีอะไรให้ย้อนกลับ'); return; } [pl.nodes, pl.asc, pl.notables] = JSON.parse(u); pl.autoBuild = false; after(pl); G.sfx('dodge'); }));
    wrap = el('div', { class: 'tv' }, cv, hud, tools, card); body.append(wrap);
    const size = () => { const r = wrap.getBoundingClientRect(); if (!r.width) return; W = r.width; H = r.height; D = Math.min(W * H > 9e5 ? 2 : 2.5, window.devicePixelRatio || 1); cv.width = Math.round(W * D); cv.height = Math.round(H * D); measure(); if (S.cam) clampCam(S.cam); dirty = true; if (glass && S.cam) draw(performance.now()); kick(); };
    G.stats = G.stats || G.statsOf(pl); info = { have: owned(pl), next: new Set() }; topBar(pl); nodeCard(pl); size(); S.cam = S.cam || { x: 0, y: 0, s: fitS() }; rebuild(pl, false); draw(performance.now()); bind(pl);
    if (!S.seen) { S.seen = true; const v = homeView(pl), mine = cv; if (calm()) S.cam = clampCam(v); else setTimeout(() => { if (cv === mine && cv.isConnected && !drag && S.cam.s < fitS() * 1.05) flyTo(v.x, v.y, v.s, 1100); }, 900); }
    S.toScreen = toScreen; S._draw = draw; S._rebuild = () => rebuild(pl, false);      // for tests
    if (UI._tvRO) UI._tvRO.disconnect(); UI._tvRO = new ResizeObserver(size); UI._tvRO.observe(wrap); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { dirty = true; kick(); });
  };
  G.autoBuildTree = pl => { const t = G.autoTree(pl); pl.nodes = t.nodes; const fa = G.fullAscList(pl); pl.asc = fa.asc; pl.notables = fa.notables.slice(0, G.unlocks(pl).asc / 2); };
})();
