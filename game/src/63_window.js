// 63_window.js — the passive tree as a stained-glass rose window. The tree's lines are the lead; every pane between
// them is cut into pieces of coloured glass (a colour per sin) that light up as the points around them are spent.
// Drag, pinch or wheel to move; tap a node to see its path, cost and what it does to the build, tap again to take it.
'use strict';
(function () {
  const el = G.el, UI = G.UI, TAU = Math.PI * 2, mix = G.mix, rgba = G.rgba, T = G.D.tree, NODE = G.E.NODE;
  const calm = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const S = UI.tv = { cam: null, sel: null, hover: null, undo: [], pane: 'node', q: '', hits: null, hitAt: 0, seen: false };
  const RW = 17.3, RF = 18.9, RHUB = 1.2, SIZE = { small: 0.17, notable: 0.31, keystone: 0.5, start: 0.44 };

  // the ninja nodes (design/build, ids 707-770) belong to no sin: a flower of violet glass per school at the rim and the
  // chakra ring around the middle, whose glass follows the sin of the player
  const NINJA = 'นินจา', HUB = 'กลาง', GLASS = { [NINJA]: { col: '#a585ff', acc: '#b79bff' }, [HUB]: { col: '#b79bff', acc: '#ffe9b8' } }, glassOf = s => GLASS[s] || G.SIN[s];
  const SIGN = [[/^จักระสูงสุด|^ฟื้นจักระ|หายใจ/, 'wind'], [/^ดาเมจสกิลนินจา|มาแล้วไม่บอก/, 'shuriken'], [/^ดาเมจกระบวนท่า|มือเปล่า/, 'fist'], [/ไม่เคาะประตู/, 'crack'], [/เตะหนัก/, 'kick'], [/^เวลาควบคุม/, 'cage'], [/ฝันซ้อน/, 'eye'], [/ยันต์/, 'seal'], [/ตื่นไม่เป็น/, 'moon'],
    [/^ดาเมจใส่เป้า|เก็บงาน/, 'reaper'], [/เหลือแค่เงา/, 'ghost'], [/^ดาเมจร่างแยก|ร่างที่สี่/, 'clones'], [/อยู่ต่อ/, 'hourglass'], [/ใครตัวจริง/, 'mask'], [/ของว่าง/, 'jaws'], [/ไม่มีก้น/, 'drop'], [/^ดาเมจปฏิกิริยา/, 'burst'], [/ติดมือ/, 'flame'], [/ข้างบ้าน/, 'chain'], [/ฟ้าดิน/, 'bolt'], [/^SP|ถังเดียว/, 'bubble'], [/^ดาบก่อน/, 'sword'], [/^คาถาก่อน/, 'blades']];
  for (const n of T.nodes) if (n.ninja) n._ic = [(SIGN.find(([re]) => re.test(n.name)) || [0, 'shuriken'])[1], n.kind === 'keystone' ? '#fff4dc' : '#d9c8ff'];
  const placeOf = n => (n.ninja ? (n.ninja === 'วงจักระ' ? 'วงจักระกลางต้นไม้' : 'ดอกนินจา ' + n.ninja) : 'แดน' + n.sector + (n.sector2 ? 'กับ' + n.sector2 : ''));

  // ------------------------------------------------------------------ geometry: faces of the graph cut into glass
  let geo = null;
  const polar = (c, r, w) => [c[0] + Math.cos(w) * r, c[1] + Math.sin(w) * r], turn = d => { while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return d; };
  const arc = (c, r, a, b, step) => { const d = turn(b - a), n = Math.max(1, Math.ceil(Math.abs(d) / (step || 0.22))); return Array.from({ length: n + 1 }, (_, i) => polar(c, r, a + d * i / n)); };
  function build() {
    if (geo) return geo;
    const N = T.nodes, adj = new Map(N.map(n => [n.id, []])); for (const [a, b] of T.edges) { adj.get(a).push(b); adj.get(b).push(a); }
    for (const [id, l] of adj) { const n = NODE.get(id); l.sort((p, q) => Math.atan2(NODE.get(p).y - n.y, NODE.get(p).x - n.x) - Math.atan2(NODE.get(q).y - n.y, NODE.get(q).x - n.x)); }
    const seen = new Set(), faces = [];
    for (const [a, l] of adj) for (const b of l) { if (seen.has(a + '>' + b)) continue; const f = []; let u = a, v = b; while (!seen.has(u + '>' + v)) { seen.add(u + '>' + v); f.push(u); const lv = adj.get(v), w = lv[(lv.indexOf(u) + 1) % lv.length]; u = v; v = w; } faces.push(f); }
    const P = id => { const n = NODE.get(id); return [n.x, n.y]; }, small = id => NODE.get(id).kind === 'small', pairs = f => f.map((u, i) => [u, f[(i + 1) % f.length]]);
    const area = f => Math.abs(pairs(f).reduce((s, [u, v]) => { const p = P(u), q = P(v); return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);
    const centroid = f => { let x = 0, y = 0, A = 0; for (const [u, v] of pairs(f)) { const p = P(u), q = P(v), k = p[0] * q[1] - q[0] * p[1]; A += k; x += (p[0] + q[0]) * k; y += (p[1] + q[1]) * k; } return [x / (3 * A), y / (3 * A)]; };
    const holds = (f, x, y) => { let on = false; for (const [u, v] of pairs(f)) { const p = P(u), q = P(v); if ((p[1] > y) !== (q[1] > y) && x < (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]) + p[0]) on = !on; } return on; };
    // the outline of a pane: where the walk comes back to a node, something hangs there (a keystone on its stalk, a wheel on a chain); leave it out
    const outline = f => { for (;;) { const at = new Map(); let i = 0; while (i < f.length && !at.has(f[i])) at.set(f[i], i++); if (i === f.length) return f; const k = at.get(f[i]), a = f.slice(k, i), b = f.slice(i).concat(f.slice(0, k)); f = area(a) > area(b) ? a : b; } };
    const panes = faces.map(f => ({ f, loop: outline(f) })), outer = panes.reduce((m, q) => (area(q.loop) > area(m.loop) ? q : m));
    // the middle: an open round window, or the chakra ring around its notable with seven panes between it and the starts
    const isN = id => !!NODE.get(id).ninja, heart = N.find(n => n.ninja && Math.hypot(n.x, n.y) < 1e-6), hub = heart ? null : panes.find(q => q !== outer && holds(q.loop, 0, 0));
    const core = heart ? panes.filter(q => q !== outer && (q.loop.includes(heart.id) || (q.loop.some(isN) && !q.loop.every(isN)))) : [], petal = q => q.loop.length === 6 && q.loop.every(isN);
    // wheels: rings of small nodes with a notable on them or a keystone inside. Their sides are drawn round
    const wheels = panes.filter(q => q !== outer && q !== hub && !core.includes(q) && (petal(q) || q.loop.filter(id => !small(id)).length < 2)).map(q => {
      const c = [0, 1].map(k => q.loop.reduce((s, id) => s + P(id)[k], 0) / q.loop.length), p = P(q.loop[0]), on = new Set(q.loop), side = r => pairs(r.f).some(([u, v]) => on.has(u) && on.has(v));
      return { q, ring: q.loop, on, c, r: Math.hypot(p[0] - c[0], p[1] - c[1]), key: q.f.find(id => NODE.get(id).kind === 'keystone'), rim: side(outer), hosts: panes.filter(r => r !== q && r !== outer && side(r)) };
    });
    const bend = new Map(), at = (w, p) => Math.atan2(p[1] - w.c[1], p[0] - w.c[0]); const round = heart ? adj.get(heart.id).slice().sort((p, q) => Math.atan2(P(p)[1], P(p)[0]) - Math.atan2(P(q)[1], P(q)[0])) : [];
    for (const w of [...wheels, { ring: round, c: [0, 0], r: RHUB }]) for (const [u, v] of pairs(w.ring)) { bend.set(u + '>' + v, w); bend.set(v + '>' + u, w); }
    const way = ids => ids.flatMap((id, i) => { const w = i && bend.get(ids[i - 1] + '>' + id); return w ? [...arc(w.c, w.r, at(w, P(ids[i - 1])), at(w, P(id))).slice(1, -1), P(id)] : [P(id)]; });
    const link = (path, u, v) => { const w = bend.get(u + '>' + v), p = P(u); path.moveTo(p[0], p[1]); if (w) { const a = at(w, p), b = at(w, P(v)); path.arc(w.c[0], w.c[1], w.r, a, b, turn(b - a) < 0); } else path.lineTo(...P(v)); };

    const rng = G.makeRng(77), pieces = [];
    const L = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    const add = (poly, sector, nodes, o) => {
      const v = rng(), tint = sector === HUB ? s => (o && o.pale ? mix(G.SIN[s].col, '#fff6dc', 0.42) : v < 0.5 ? G.SIN[s].col : mix(G.SIN[s].col, G.SIN[s].acc, 0.35)) : null, { col: base, acc } = glassOf(sector);
      const col = o && o.pale ? mix(acc, '#ffe9b8', 0.18 + rng() * 0.12) : v < 0.4 ? base : v < 0.6 ? mix(base, acc, 0.3) : v < 0.78 ? mix(base, '#3a0a4a', 0.22) : v < 0.9 ? mix(base, '#ffe9b8', 0.2) : mix(base, acc, 0.72);
      let x = 0, y = 0; for (const p of poly) { x += p[0]; y += p[1]; } pieces.push({ poly, col, sector, nodes, tint, c: [x / poly.length, y / poly.length], ang: rng() * TAU, core: !!(o && o.core) });
    };
    const sectorOf = id => (isN(id) ? NINJA : NODE.get(id).sector);
    // a pane cut from its outline towards a round centre. stops: {p, id, cut, via: {ids, a}} in order; a piece goes from one cut to the next
    const around = (stops, c, r) => {
      const ang = s => (s.via ? s.via.a : Math.atan2(s.p[1] - c[1], s.p[0] - c[0])), n = stops.length, cuts = stops.map((s, i) => i).filter(i => stops[i].cut);
      cuts.forEach((i, k) => {
        const j = cuts[(k + 1) % cuts.length], part = []; for (let m = i; ; m = (m + 1) % n) { part.push(stops[m]); if (m === j) break; }
        const s = stops[i], e = stops[j], ids = part.map(q => q.id).filter(id => id != null), near = s.near || e.near || [];
        add([...part.map(q => q.p), ...(e.via ? e.via.ids.map(P) : []), ...arc(c, r, ang(e), ang(s)), ...(s.via ? s.via.ids.slice().reverse().map(P) : [])], s.sector || e.sector || sectorOf(ids[0]), ids.length ? ids : near);
      });
    };
    // a round flower: petals from the ring to a pale middle
    const flower = (c, r, q, cutsAt, sector, nodes, all) => {
      cutsAt.forEach((a, k) => { const b = cutsAt[(k + 1) % cutsAt.length]; add([...arc(c, r, a, b), ...arc(c, r * q, b, a)], sector(k), nodes(k)); });
      add(arc(c, r * q, 0, Math.PI).concat(arc(c, r * q, Math.PI, TAU - 0.001).slice(1)), sector(0), all, { pale: true, core: true });
    };
    for (const w of wheels) flower(w.c, w.r, w.key ? 0.54 : 0.46, w.ring.map(id => at(w, P(id))), k => sectorOf(w.ring[k]), k => [w.ring[k], w.ring[(k + 1) % 6]], w.key ? w.ring.concat(w.key, w.key) : w.ring);
    const taken = new Set([outer, hub, ...core, ...wheels.map(w => w.q)]);
    for (const w of wheels.filter(x => !x.rim)) {                      // panes around a wheel: cut towards the wheel, along the chains that hold it
      const back = new Set(w.hosts.flatMap(q => pairs(q.loop)).map(([u, v]) => v + '>' + u)), next = new Map(); w.hosts.forEach(q => taken.add(q));
      for (const [u, v] of w.hosts.flatMap(q => pairs(q.loop))) if (!back.has(u + '>' + v) && !(w.on.has(u) && w.on.has(v))) next.set(u, v);
      const loop = [[...next.keys()].find(id => !small(id))]; while (next.get(loop[loop.length - 1]) !== loop[0]) loop.push(next.get(loop[loop.length - 1]));
      const reach = new Map(); for (const id of w.ring) for (const v of adj.get(id)) if (!w.on.has(v) && v !== w.key) { const ids = []; let u = id, x = v; while (!next.has(x)) { ids.unshift(x); const y = adj.get(x).find(q => q !== u); u = x; x = y; } reach.set(x, { ids, a: at(w, P(id)) }); }
      const stops = [], bigs = loop.map((id, i) => i).filter(i => !small(loop[i]));
      bigs.forEach((i, k) => { const j = k + 1 < bigs.length ? bigs[k + 1] : loop.length, side = loop.slice(i, j), end = loop[j % loop.length], m = side.length / 2; side.forEach((id, h) => { if (h === m + 0.5 - (side.length % 2 ? 0 : 0.5) && side.length % 2) stops.push({ p: L(P(side[h - 1]), P(id), 0.5), cut: true, sector: sectorOf(end), near: [side[h - 1], id] }); stops.push({ p: P(id), id, cut: h === 0 || reach.has(id) || (side.length % 2 === 0 && h === m), via: reach.get(id), sector: sectorOf(h < m ? loop[i] : end) }); }); });
      around(stops, w.c, w.r);
    }
    for (const { f, loop } of panes.filter(q => !taken.has(q)).sort((p, q) => area(q.loop) - area(p.loop))) {
      const C = centroid(loop), n = loop.length, big = loop.map((id, i) => i).filter(i => !small(loop[i])), star = [];
      big.forEach((i0, k) => {                                      // one side of the pane: notable, small, small, notable
        const i1 = big[(k + 1) % big.length], side = []; for (let i = i0; ; i = (i + 1) % n) { side.push(loop[i]); if (i === i1) break; }
        const h = side.length / 2, m = side.length % 2 ? P(side[h - 0.5]) : L(P(side[h - 1]), P(side[h]), 0.5), p = side.slice(0, Math.ceil(h)), q = side.slice(Math.floor(h));
        const a = L(C, P(side[0]), 0.36), im = L(C, m, 0.56), b = L(C, P(side[side.length - 1]), 0.36);
        add([...way(p), ...(side.length % 2 ? [] : [m]), im, a], sectorOf(side[0]), p); add([...(side.length % 2 ? [] : [m]), ...way(q), b, im], sectorOf(side[side.length - 1]), q);
        star.push(a, im);
      });
      add(star, sectorOf(loop[big[0]]), f, { pale: true, core: true });
    }
    // rim: from the outline of the tree to the round frame. Over each rosette two pieces; between two rosettes a medallion, around a keystone or a falling star
    const O = [0, 0], dir = p => Math.atan2(p[1], p[0]); let rim = outer.loop; if (pairs(rim).reduce((s, [u, v]) => s + turn(dir(P(v)) - dir(P(u))), 0) < 0) rim = rim.slice().reverse();
    const top = rim.map((id, i) => i).filter(i => !small(rim[i]) && bend.has(rim[i] + '>' + rim[(i + 1) % rim.length]));
    top.forEach((i, k) => {
      const id = rim[i], prev = rim[(i + rim.length - 1) % rim.length], next = rim[(i + 1) % rim.length];
      for (const [u, v] of [[prev, id], [id, next]]) add([...way([u, v]), ...arc(O, RW, dir(P(v)), dir(P(u)), 0.06)], sectorOf(id), [u, v]);
      const j = top[(k + 1) % top.length], gap = []; for (let m = (i + 1) % rim.length; m !== j; m = (m + 1) % rim.length) gap.push(rim[m]);
      const bigs = gap.filter(x => !small(x)), key = bigs.length > 1 ? null : adj.get(bigs[0]).map(v => (gap.includes(v) ? null : adj.get(v).find(y => NODE.get(y).kind === 'keystone'))).find(x => x != null), first = P(gap[0]), last = P(gap[gap.length - 1]);
      // between two sins: the ninja flower that grows from the middle of the ring (before there were any: a falling star)
      const root = gap[(gap.length - 1) / 2], stem = bigs.length > 1 ? adj.get(root).find(isN) : null, door = stem != null && adj.get(stem).find(v => v !== root), fl = stem != null && wheels.find(w => w.on.has(door));
      const mid = dir(first) + turn(dir(last) - dir(first)) / 2, c = key != null ? P(key) : fl ? fl.c : polar(O, 15.15, mid), r = key != null ? 0.88 : fl ? fl.r : 1.28;
      const stops = way(gap).map(p => ({ p })); for (const x of gap) { const q = stops.find(y => Math.hypot(y.p[0] - P(x)[0], y.p[1] - P(x)[1]) < 1e-6); q.id = x; q.sector = sectorOf(x); q.cut = !small(x) || bend.has(x + '>' + gap[gap.indexOf(x) + 1]) || bend.has(gap[gap.indexOf(x) - 1] + '>' + x) || (bigs.length > 1 && x === root); if (fl && x === root) q.via = { ids: [stem], a: at(fl, P(door)) }; }
      const n = key != null ? 2 : 4; arc(O, RW, dir(last), dir(first), Math.abs(turn(dir(first) - dir(last))) / (n * 3) + 1e-9).forEach((p, h, l) => { const near = h < l.length / 2 ? bigs[bigs.length - 1] : bigs[0]; stops.push({ p, cut: h % 3 === 0, near: [near], sector: sectorOf(near) }); });
      around(stops, c, r);
      if (key != null) flower(c, r, 0.66, Array.from({ length: 8 }, (_, h) => mid + (h + 0.5) * TAU / 8), () => sectorOf(key), () => [key, bigs[0]], [key]);
      else if (!fl) { const tip = h => mid + h * TAU / 5, near = h => (h < 2.5 ? bigs[1] : bigs[0]); for (let h = 0; h < 5; h++) add([...arc(c, r, tip(h), tip(h + 1)), polar(c, r * 0.86, tip(h + 1)), polar(c, r * 0.4, tip(h + 0.5)), polar(c, r * 0.86, tip(h))], sectorOf(near(h + 0.5)), gap.slice(3, -3)); add(Array.from({ length: 10 }, (_, h) => polar(c, r * (h % 2 ? 0.4 : 0.86), tip(h / 2))), sectorOf(bigs[0]), gap.slice(3, -3), { pale: true, core: true }); }
    });
    if (heart) {
      // seven panes from the starts to the ring, cut where the way in runs and halfway between two sins; inside the ring two rows of glass in the colour of the player's sin
      const loop = [...new Set(core.flatMap(q => q.loop.filter(id => !isN(id))))].sort((p, q) => dir(P(p)) - dir(P(q))), stops = [];
      loop.forEach((id, i) => { const nx = loop[(i + 1) % loop.length]; stops.push({ p: P(id), id, sector: sectorOf(id), cut: !small(id) }); if (small(id) && small(nx)) stops.push({ p: L(P(id), P(nx), 0.5), cut: true, sector: sectorOf(id) }); });
      around(stops, O, RHUB);
      round.forEach((id, i) => { const nx = round[(i + 1) % round.length], a = dir(P(id)), b = a + turn(dir(P(nx)) - a), q = 0.62; add([...arc(O, RHUB, a, b, 0.1), ...arc(O, q, b, a, 0.1)], HUB, [id, nx]); add([O, ...arc(O, q, a, b, 0.1)], HUB, [heart.id, id, nx], { pale: true }); });
    } else { const inner = hub.loop; for (let i = 0; i < inner.length; i += 3) { const ids = [0, 1, 2, 3].map(k => inner[(i + k) % inner.length]).slice(0, Math.min(4, inner.length - i + 1)), p = ids.map(P); add([...p, ...arc(O, RHUB, dir(p[p.length - 1]), dir(p[0]), 0.06)], sectorOf(ids[1] || ids[0]), ids); } }

    // the lines in square parts, so that a close view draws only what it shows
    const parts = new Map(), part = (x, y) => { const k = Math.floor(x / 4.5) + '|' + Math.floor(y / 4.5); let q = parts.get(k); if (!q) parts.set(k, q = { lead: new Path2D(), thin: new Path2D(), box: [99, 99, -99, -99] }); return q; }, grow = (q, p) => { const b = q.box; b[0] = Math.min(b[0], p[0]); b[1] = Math.min(b[1], p[1]); b[2] = Math.max(b[2], p[0]); b[3] = Math.max(b[3], p[1]); };
    for (const [a, b] of T.edges) { const p = P(a), q = P(b), k = part((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); link(k.lead, a, b); grow(k, p); grow(k, q); }
    for (const q of pieces) { const k = part(...q.c); q.path = new Path2D(); q.poly.forEach((p, i) => { q.path[i ? 'lineTo' : 'moveTo'](p[0], p[1]); grow(k, p); }); q.path.closePath(); k.thin.addPath(q.path); }
    const thin = new Path2D(); for (const q of pieces) thin.addPath(q.path);
    return (geo = { pieces, thin, parts: [...parts.values()], adj, P, link, heart, starts: N.filter(n => n.kind === 'start') });
  }

  // for the search box and for test_ninja_glass.js
  Object.assign(S, { RW, build, find: q => T.nodes.filter(n => n.kind !== 'start' && (n.name + ' ' + n.text + (n.ninja ? ' นินจา ' + n.ninja : '')).toLowerCase().includes(q.toLowerCase())).map(n => n.id) });

  // ------------------------------------------------------------------ the glass, painted into a bitmap; a change repaints only the pieces it touches
  const WU = 2 * RW, GS = 52, GP = Math.round(WU * GS); let grain = null, base = null, spare = null; const SHADE = 'rgba(16,4,24,.34)';
  const canvas = n => { const c = document.createElement('canvas'); c.width = c.height = n; return c; };
  function grainTile() {
    if (grain) return grain; const c = canvas(256), x = c.getContext('2d'), r = G.makeRng(5); x.fillStyle = '#808080'; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 26; i++) { const y = r() * 256, w = 10 + r() * 34, a = 0.05 + r() * 0.12, b = (r() - 0.5) * 90, d = (r() - 0.5) * 90, on = r() < 0.5 ? 255 : 0; for (let k = 0; k < 4; k++) { x.strokeStyle = `rgba(${on},${on},${on},${a / 2.2})`; x.lineWidth = w * (1 - k * 0.22); x.beginPath(); for (const o of [-256, 0, 256]) { x.moveTo(-20, y + o); x.bezierCurveTo(80, y + o + b, 170, y + o + d, 276, y + o); } x.stroke(); } }
    for (let i = 0; i < 20; i++) { const a = r() * 256, b = r() * 256, q = 1 + r() * 2.6; x.fillStyle = 'rgba(0,0,0,.22)'; x.beginPath(); x.ellipse(a + 0.8, b + 0.9, q * 1.5, q, 0, 0, TAU); x.fill(); x.fillStyle = 'rgba(255,255,255,.42)'; x.beginPath(); x.ellipse(a, b, q * 1.4, q * 0.9, 0, 0, TAU); x.fill(); }
    return (grain = c);
  }
  const lum = (h, k) => '#' + G.hex2rgb(h).map(v => Math.min(255, Math.round(v * k)).toString(16).padStart(2, '0')).join('');
  const litOf = (q, have) => { let n = 0; for (const id of q.nodes) if (have.has(id)) n++; const f = n / q.nodes.length; return q.core ? G.clamp((f - 0.25) / 0.6, 0, 1) : Math.min(1, f * 1.15); };
  // the lines: the lead between the pieces of glass, and the tree itself (x is scaled to tree units, s = pixels per unit)
  function strokeLead(c, s, parts) {
    c.lineJoin = c.lineCap = 'round'; const all = (k, style, w) => { c.strokeStyle = style; c.lineWidth = w; for (const p of parts) c.stroke(p[k]); };
    all('thin', '#150811', Math.max(0.055, 1 / s)); if (s > 30) all('thin', 'rgba(214,190,204,.28)', 0.016);
    all('lead', '#150811', 0.17); all('lead', '#66525f', 0.1); c.translate(-0.016, -0.016); all('lead', 'rgba(232,212,220,.55)', 0.026); c.translate(0.016, 0.016);
  }
  function paintGlass(have, sin) {
    const g = build(); for (const q of g.pieces) if (q.tint) q.col = q.tint(sin);
    if (!base || base.sin !== sin) base = { sin, c: canvas(GP), lit: g.pieces.map(() => -1) }; const x = base.c.getContext('2d'); x.setTransform(GS, 0, 0, GS, GP / 2, GP / 2); x.lineJoin = 'round';
    const pt = x.createPattern(grainTile(), 'repeat'), glow = canvas(Math.round(GP / 9)), y = glow.getContext('2d'); y.setTransform(GS / 9, 0, 0, GS / 9, glow.width / 2, glow.width / 2);
    const changed = g.pieces.filter((q, i) => { const l = litOf(q, have); if (l > 0.02) { y.fillStyle = rgba(q.col, l); y.fill(q.path); } if (l === base.lit[i]) return false; q.lit = base.lit[i] = l; return true; }), all = changed.length === g.pieces.length;
    for (const q of changed) {
      const l = q.lit, own = q.sector === sin || q.sector === HUB, k = q.sector === NINJA ? 1.4 : own ? 1 : 0.84, dim = mix(lum(q.col, 0.52 * k), '#2a1040', 0.14), dim2 = mix(lum(q.col, 0.33 * k), '#1c0a30', 0.18), hot = mix(lum(q.col, 1.42), '#fff0b8', 0.36), warm = lum(q.col, 1.16);
      let r = 0; for (const p of q.poly) r = Math.max(r, Math.hypot(p[0] - q.c[0], p[1] - q.c[1]));
      const gr = x.createRadialGradient(q.c[0] + Math.cos(q.ang) * r * 0.25, q.c[1] + Math.sin(q.ang) * r * 0.25, 0, q.c[0], q.c[1], r); gr.addColorStop(0, mix(dim, hot, l)); gr.addColorStop(0.55, mix(mix(dim, dim2, 0.5), mix(warm, hot, 0.25), l)); gr.addColorStop(1, mix(dim2, warm, l));
      x.fillStyle = gr; x.fill(q.path);
      // streaks run their own way in every piece, as in hand-made sheet glass
      pt.setTransform(new DOMMatrix().translateSelf(q.c[0], q.c[1]).rotateSelf(q.ang * 180 / Math.PI).scaleSelf(1 / GS)); x.globalCompositeOperation = 'overlay'; x.globalAlpha = 0.42; x.fillStyle = pt; x.fill(q.path); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
      if (!all) { x.save(); x.clip(q.path); x.strokeStyle = SHADE; x.lineWidth = 0.17; x.stroke(q.path); x.restore(); }
    }
    if (all) { x.strokeStyle = SHADE; x.lineWidth = 0.17; x.stroke(g.thin); }      // each piece is darker against its lead
    // lit pieces bleed light over their neighbours
    const c = spare || canvas(GP), k = c.getContext('2d'); spare = null; k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, GP, GP); k.drawImage(base.c, 0, 0);
    const b2 = canvas(Math.round(glow.width / 4)); b2.getContext('2d').drawImage(glow, 0, 0, b2.width, b2.width);
    k.save(); k.globalCompositeOperation = 'lighter'; k.globalAlpha = 0.34; k.imageSmoothingQuality = 'high'; k.beginPath(); k.arc(GP / 2, GP / 2, GP / 2, 0, TAU); k.clip(); k.drawImage(b2, 0, 0, GP, GP); k.restore();
    k.setTransform(GS, 0, 0, GS, GP / 2, GP / 2); strokeLead(k, GS, g.parts);
    // the same light, soft and round, for the wall behind the window
    let w = b2; for (let i = 0; i < 3; i++) { const n = canvas(w.width * 2), z = n.getContext('2d'); z.imageSmoothingQuality = 'high'; z.drawImage(w, 0, 0, n.width, n.width); w = n; }
    const z = w.getContext('2d'), h = w.width / 2, m = z.createRadialGradient(h, h, h * 0.3, h, h, h); m.addColorStop(0, '#000'); m.addColorStop(1, 'rgba(0,0,0,0)'); z.globalCompositeOperation = 'destination-in'; z.fillStyle = m; z.fillRect(0, 0, w.width, w.width);
    c.glow = w; return c;
  }

  // ------------------------------------------------------------------ nodes, as small sprites
  const SPR = new Map();
  function sprite(n, state) {                                       // state: off, next, on
    const [ic, icol] = G.nodeIcon(n), own = n.kind === 'start' || n.kind === 'keystone', key = n.kind + ic + icol + state + (own ? (n.ninja ? NINJA : n.sector + (n.sector2 || '')) : ''); let c = SPR.get(key); if (c) return c;
    const px = n.kind === 'small' ? 72 : 168, h = px / 2, r = h * 0.62; c = document.createElement('canvas'); c.width = c.height = px; const x = c.getContext('2d'); x.translate(h, h); const on = state === 'on', sin = n.ninja ? GLASS[NINJA].col : G.SIN[n.sector].col;
    if (on) { const g = x.createRadialGradient(0, 0, r * 0.6, 0, 0, h); g.addColorStop(0, 'rgba(255,226,140,.85)'); g.addColorStop(1, 'rgba(255,200,90,0)'); x.fillStyle = g; x.fillRect(-h, -h, px, px); }
    const metal = on ? ['#fff6cf', '#f0b63c', '#8a4c10'] : state === 'next' ? ['#fff2d4', '#c9a878', '#5b4030'] : ['#a897a4', '#6b5a68', '#2c1e2c'];
    const mg = x.createLinearGradient(-r, -r, r, r); mg.addColorStop(0, metal[0]); mg.addColorStop(0.5, metal[1]); mg.addColorStop(1, metal[2]);
    const shape = q => { x.beginPath(); if (n.kind === 'small' || n.kind === 'start') x.arc(0, 0, q, 0, TAU); else if (n.kind === 'notable') { for (let i = 0; i < 8; i++) { const a = i * TAU / 8, b = a + TAU / 8; if (!i) x.moveTo(Math.cos(a - TAU / 16) * q * 0.93, Math.sin(a - TAU / 16) * q * 0.93); x.quadraticCurveTo(Math.cos(a) * q * 1.2, Math.sin(a) * q * 1.2, Math.cos(b - TAU / 16) * q * 0.93, Math.sin(b - TAU / 16) * q * 0.93); } } else for (let i = 0; i < 16; i++) { const a = i * TAU / 16 - Math.PI / 2, w = i % 4 === 0 ? 1.34 : i % 2 === 0 ? 1.06 : 0.86; x.lineTo(Math.cos(a) * q * w, Math.sin(a) * q * w); } x.closePath(); };
    shape(r * 1.1); x.fillStyle = '#12060f'; x.fill(); shape(r); x.fillStyle = mg; x.fill();
    const inn = r * (n.kind === 'small' ? 0.74 : 0.78), bg = x.createRadialGradient(-inn * 0.3, -inn * 0.4, 0, 0, 0, inn); const face = own ? sin : on ? '#7a2a3a' : '#33203e'; bg.addColorStop(0, own ? mix(sin, '#ffffff', state === 'off' ? 0 : 0.3) : mix(face, '#ffffff', 0.16)); bg.addColorStop(1, mix(face, '#0c0412', own && state !== 'off' ? 0.3 : 0.55)); shape(inn); x.fillStyle = bg; x.fill();
    if (own && n.sector2 && !n.ninja) { const s2 = G.SIN[n.sector2].col, g2 = x.createRadialGradient(-inn * 0.3, -inn * 0.4, 0, 0, 0, inn); g2.addColorStop(0, mix(s2, '#ffffff', state === 'off' ? 0 : 0.3)); g2.addColorStop(1, mix(s2, '#0c0412', state === 'off' ? 0.55 : 0.3)); x.save(); x.rotate(Math.atan2(n.y, n.x) + Math.PI / 2); x.beginPath(); x.rect(0, -px, px, 2 * px); x.rotate(-Math.atan2(n.y, n.x) - Math.PI / 2); x.clip(); shape(inn); x.fillStyle = g2; x.fill(); x.restore(); shape(inn); }
    x.strokeStyle = 'rgba(10,2,14,.75)'; x.lineWidth = r * 0.06; x.stroke();
    const isz = inn * (n.kind === 'small' ? 1.36 : 1.24); G.icon(x, ic, r * 0.03, r * 0.05, isz, 'rgba(8,2,12,.8)', 2); G.icon(x, ic, 0, 0, isz, on ? '#fff6dc' : own ? (state === 'off' ? mix(sin, '#ffffff', 0.55) : '#fff6dc') : state === 'next' ? icol : mix(icol, '#6a5570', 0.34));
    SPR.set(key, c); return c;
  }

  // ------------------------------------------------------------------ page state
  let cv, cx, wrap, card, sheet, hud, glass, oldGlass, fadeAt = 0, allocPath, prevPath, prevIds = [], raf = 0, W = 0, H = 0, D = 1, inset = { t: 0, r: 0, b: 0, l: 0 }, glide = null, dirty = true, info = null, pl0 = null, wake = 0;
  const startId = pl => G.E.startNode(pl.sin), owned = pl => new Set([startId(pl), ...(pl.nodes || [])]);
  const toScreen = (x, y) => [inset.l + (W - inset.l - inset.r) / 2 + (x - S.cam.x) * S.cam.s, inset.t + (H - inset.t - inset.b) / 2 + (y - S.cam.y) * S.cam.s];
  const toWorld = (sx, sy) => [(sx - inset.l - (W - inset.l - inset.r) / 2) / S.cam.s + S.cam.x, (sy - inset.t - (H - inset.t - inset.b) / 2) / S.cam.s + S.cam.y];
  const fitS = () => Math.min(W - inset.l - inset.r, H - inset.t - inset.b) / (2 * RF + 3.4), MAXS = 125;
  function clampCam(c) { c.s = G.clamp(c.s, fitS() * 0.92, MAXS); const m = RW - 0.6; c.x = G.clamp(c.x, -m, m); c.y = G.clamp(c.y, -m, m); return c; }
  function flyTo(x, y, s, ms) { const to = clampCam({ x, y, s }); if (calm()) { S.cam = to; glide = null; dirty = true; kick(); return; } glide = { a: Object.assign({}, S.cam), b: to, t0: performance.now(), ms: ms || 650 }; kick(); }
  function homeView(pl) { const ids = [startId(pl), ...(pl.nodes || [])], ns = ids.map(id => NODE.get(id)); let x0 = 99, x1 = -99, y0 = 99, y1 = -99; for (const n of ns) { x0 = Math.min(x0, n.x); x1 = Math.max(x1, n.x); y0 = Math.min(y0, n.y); y1 = Math.max(y1, n.y); } const o = NODE.get(startId(pl)); if (ns.length < 4) { x0 = x1 = o.x * 1.7; y0 = y1 = o.y * 1.7; } const w = W - inset.l - inset.r, h = H - inset.t - inset.b; return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, s: G.clamp(Math.min(w / (x1 - x0 + 3), h / (y1 - y0 + 3)), Math.min(40, 1.6 * fitS() + 14), 62) }; }

  function rebuild(pl, animate) {
    const have = owned(pl); info = { have, next: new Set() }; const g = build(); for (const id of have) for (const v of g.adj.get(id)) if (!have.has(v) && NODE.get(v).kind !== 'start') info.next.add(v);      // the start of another sin is never yours
    allocPath = new Path2D(); for (const [a, b] of T.edges) if (have.has(a) && have.has(b)) g.link(allocPath, a, b);
    if (animate && glass && !calm()) { oldGlass = glass; fadeAt = performance.now(); } else spare = glass; glass = paintGlass(have, pl.sin); preview(pl); dirty = true; kick();
  }
  function preview(pl) {
    prevPath = null; prevIds = []; const n = S.hover || S.sel; if (!n || !info) return; const g = build(); let ids;
    if (info.have.has(n.id)) { ids = n.id === startId(pl) ? [] : orphans(pl, n.id); info.mode = 'refund'; } else { ids = G.E.pathTo(n.id, info.have) || []; info.mode = 'take'; }
    prevIds = ids; if (!ids.length) return; prevPath = new Path2D(); const set = new Set(ids); for (const id of ids) for (const v of g.adj.get(id)) if ((set.has(v) && v > id) || (info.have.has(v) && !set.has(v))) g.link(prevPath, id, v);
  }
  const orphans = (pl, id) => { const rest = (pl.nodes || []).filter(x => x !== id), ok = G.E.connectedFrom(startId(pl), rest); return [id, ...rest.filter(x => !ok.has(x))]; };

  // where a name fits: the side of the node that hides the fewest other nodes and names (measured once, at reading zoom)
  function side(n, c) {
    if (n._side) return n._side; const s = 56, put = []; c.font = '600 13.5px Sarabun, "Noto Sans Thai", sans-serif';
    for (const m of T.nodes.filter(q => q.kind === 'keystone').concat(T.nodes.filter(q => q.kind === 'notable'))) {
      const w = c.measureText(m.name).width / s, h = 19 / s, r = SIZE[m.kind] * 1.16; let best = null, bc = 1e9;
      for (const [dx, dy, bias] of [[0, 1, 0], [0, -1, 0.1], [1, 0, 0.3], [-1, 0, 0.3]]) {
        const x0 = m.x + (dx > 0 ? r : dx < 0 ? -r - w : -w / 2), y0 = m.y + (dy > 0 ? r : dy < 0 ? -r - h : -h / 2); let cost = bias;
        const near = (x, y) => Math.hypot(Math.max(x0, Math.min(x, x0 + w)) - x, Math.max(y0, Math.min(y, y0 + h)) - y);
        for (const q of T.nodes) if (q !== m && Math.abs(q.x - m.x) < 3 && Math.abs(q.y - m.y) < 2 && near(q.x, q.y) < SIZE[q.kind] * 1.1) cost += q.kind === 'small' ? 1 : 2;
        for (const b of put) if (x0 < b[2] && x0 + w > b[0] && y0 < b[3] && y0 + h > b[1]) cost += 2.5;
        if (m.kind === 'keystone') { const a = Math.atan2(m.y, m.x), R = (RW + RF) / 2; if (near(Math.cos(a) * R, Math.sin(a) * R) < 1.05) cost += 4; }
        if (cost < bc) { bc = cost; best = [dx, dy, x0, y0, x0 + w, y0 + h]; }
      }
      m._side = best.slice(0, 2); put.push(best.slice(2));
    }
    return n._side;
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
    c.strokeStyle = 'rgba(20,8,26,.55)'; c.lineWidth = 0.045 * s; for (let i = 0; i < 70; i++) { if (i % 10 === 0) continue; const a = -Math.PI / 2 + i * TAU / 70, r = (RW + RF) / 2 * s; c.beginPath(); c.arc(ox + Math.cos(a) * r, oy + Math.sin(a) * r, 0.28 * s, 0, TAU); c.stroke(); }
    // glass (cross-fades when points change)
    const q = RW * s; c.save(); c.beginPath(); c.arc(ox, oy, q, 0, TAU); c.clip(); c.imageSmoothingQuality = 'high'; const f = oldGlass ? Math.min(1, (now - fadeAt) / 620) : 1; if (oldGlass) c.drawImage(oldGlass, ox - q, oy - q, 2 * q, 2 * q); c.globalAlpha = f; c.drawImage(glass, ox - q, oy - q, 2 * q, 2 * q); c.globalAlpha = 1; if (f >= 1 && oldGlass) { spare = oldGlass; oldGlass = null; } c.restore();
    // lead, taken paths, preview
    c.save(); c.translate(ox, oy); c.scale(s, s); c.lineJoin = c.lineCap = 'round';
    if (s * D > GS * 1.15) { const [x0, y0] = toWorld(0, 0), [x1, y1] = toWorld(W, H); strokeLead(c, s, g.parts.filter(p => p.box[0] < x1 && p.box[2] > x0 && p.box[1] < y1 && p.box[3] > y0)); }
    c.beginPath(); c.arc(0, 0, RW, 0, TAU); c.strokeStyle = '#150811'; c.lineWidth = 0.22; c.stroke();
    c.strokeStyle = 'rgba(255,214,120,.32)'; c.lineWidth = 0.42; c.stroke(allocPath); c.strokeStyle = '#ffc64a'; c.lineWidth = 0.15; c.stroke(allocPath); c.strokeStyle = '#fffbe8'; c.lineWidth = 0.055; c.stroke(allocPath);
    if (prevPath) { const bad = info.mode === 'refund'; c.setLineDash([0.26, 0.2]); c.lineDashOffset = calm() ? 0 : -t * 0.9; c.strokeStyle = bad ? '#3a0a14' : '#2a1238'; c.lineWidth = 0.24; c.stroke(prevPath); c.strokeStyle = bad ? '#ff8d7e' : '#ffffff'; c.lineWidth = 0.13; c.stroke(prevPath); c.setLineDash([]); }
    // hub
    if (!g.heart) { const hg = c.createRadialGradient(-0.3, -0.4, 0, 0, 0, RHUB); hg.addColorStop(0, mix(sinCol, '#fff6dc', 0.6)); hg.addColorStop(0.6, sinCol); hg.addColorStop(1, mix(sinCol, '#1a0620', 0.45)); c.beginPath(); c.arc(0, 0, RHUB, 0, TAU); c.fillStyle = hg; c.fill(); c.strokeStyle = '#150811'; c.lineWidth = 0.2; c.stroke(); c.strokeStyle = '#e9b64a'; c.lineWidth = 0.09; c.stroke(); G.icon(c, G.SIN[pl.sin].ic, 0.04, 0.06, 1.42, 'rgba(20,4,20,.6)'); G.icon(c, G.SIN[pl.sin].ic, 0, 0, 1.42, '#fff8e4'); }
    c.restore();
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
    for (const n of g.starts) { const a = Math.atan2(n.y, n.x), R = (RW + RF) / 2, [x, y] = toScreen(Math.cos(a) * R, Math.sin(a) * R), r = Math.max(13, 1.05 * s), sc = G.SIN[n.sector]; if (x < -90 || x > W + 90 || y < -90 || y > H + 90) continue; const me = n.sector === pl.sin;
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
    const find = () => { const q = S.q.trim(); S.hits = q ? new Set(S.find(q)) : null; S.hitAt = -1; count.textContent = S.hits ? S.hits.size + ' โหนด' : ''; nav.hidden = !(S.hits && S.hits.size); dirty = true; kick(); };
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
    box.append(el('div', { class: 'gb-head' }, art, el('div', {}, el('small', {}, KIND[n.kind] + ' ' + placeOf(n)), el('h3', {}, n.name))));
    if (n.kind !== 'small') box.append(el('p', {}, n.text));
    if (!me && (own || n.kind !== 'start')) {                    // an old save may still hold the start of another sin: it can be given back
      const ids = new Set(prevIds); if (cost) box.append(changeOf(pl, { nodes: own ? pl.nodes.filter(x => !ids.has(x)) : (pl.nodes || []).concat(prevIds) }));
      const label = own ? (cost > 1 ? 'คืนโหนดนี้และที่ต่อไปอีก ' + (cost - 1) : 'คืนแต้ม') : cost > left ? 'แต้มไม่พอ ขาดอีก ' + (cost - left) : 'ลงแต้ม ใช้ ' + cost;
      box.append(el('button', { class: own ? '' : 'gold', disabled: !own && cost > left ? 'disabled' : null, onclick: () => { S.sel = n; act(pl, n); } }, label));
    } else if (!me) box.append(el('p', { class: 'dim' }, 'จุดเริ่มของคนที่เลือกบาป' + n.sector + ' ลงแต้มและเดินผ่านไม่ได้'));
  }
  function ascPane(pl, box) {
    const un = G.unlocks(pl), max = un.asc / 2, name = pl.asc || G.fullAscList(pl).asc, a = G.D.ascs.find(x => x.name === name), pick = pl.notables || [], seg = el('div', { class: 'tv-asc' });
    for (const b of G.D.ascs.filter(x => x.sin === pl.sin)) seg.append(el('button', { class: b === a ? 'on' : '', onclick: () => { if (b !== a) change(pl, () => { pl.asc = b.name; pl.notables = []; }); } }, b.name));
    box.append(seg, el('p', { class: 'dim' }, max ? 'เลือกได้ ' + max + ' จาก ' + a.notables.length + ' (เกินแล้วจะแทนอันแรก)' : G.world ? 'ได้แต้มแขนงบาปที่เลเวล 29, 57, 85 และ 99' : 'ได้แต้มแขนงบาปเมื่อปราบบอสดัน 2, 4, 6 และ 7'));
    const list = el('div', { class: 'gb-runes' });
    for (const nb of a.notables) {
      const on = pick.includes(nb.name), g = nb.gem && G.GEM.get(nb.gem), art = g ? G.gemEl(g, 46) : el('span', { class: 'seal', style: '--gc:' + G.SIN[pl.sin].col }, G.iconEl(nb.kind === 'form' ? 'claw' : G.SIN[pl.sin].ic, '#fff8e4'));
      list.append(el('button', { class: 'gb-rune' + (on ? ' on' : ''), 'aria-pressed': on ? 'true' : 'false', disabled: max ? null : 'disabled', onclick: () => change(pl, () => { pl.asc = a.name; pl.notables = on ? pick.filter(x => x !== nb.name) : pick.concat(nb.name).slice(-max); G.sfx(on ? 'dodge' : 'rare'); }) }, art, el('span', { class: 'tx' }, el('b', {}, nb.name + (on ? ' ✓' : '')), el('small', {}, nb.text))));
    }
    box.append(list);
  }
  function sumPane(pl, box) {
    const sum = new Map(), big = []; for (const id of pl.nodes || []) { const n = NODE.get(id); if (n.kind !== 'small') { big.push(n); continue; } const m = n.name.match(/^(.*?)\s*\+?([\d.]+)(%?)(.*)$/); if (m) { const k = m[1] + '|' + m[4], o = sum.get(k) || { a: m[1], u: m[3], z: m[4], v: 0 }; o.v += +m[2]; sum.set(k, o); } }
    if (!sum.size && !big.length) { box.append(el('p', { class: 'hint' }, 'ยังไม่ได้ลงแต้ม โบนัสทั้งหมดที่ได้จากต้นไม้จะรวมไว้ตรงนี้')); return; }
    box.append(el('div', { class: 'tv-sum' }, ...[...sum.values()].sort((p, q) => q.v - p.v).map(o => el('div', {}, el('span', {}, (o.a + o.z).trim()), el('b', {}, '+' + (+o.v.toFixed(1)) + o.u)))));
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
    pl0 = pl; cancelAnimationFrame(raf); raf = 0; pts.clear(); drag = fling = glide = null; S.hover = null; glass = oldGlass = null; if (S.who !== pl.sin + pl.created) { S.who = pl.sin + pl.created; S.undo = []; S.sel = null; S.cam = null; S.seen = false; }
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
