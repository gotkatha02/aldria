// art.js — ชิ้นภาพที่ระบบโลกเปิดใช้เอง: ประตูที่ยังไม่เปิด คนชี้ทาง และของที่เติมให้เมืองหลวงชั่วคราว (เมืองเดิม) จนกว่าใบ 34 จะรวมเข้ามา
// ลงทะเบียนเป็นของกลาง (AldriaMaps.common) ทุกโซนจึงมีโดยไม่ต้องประกาศ   โหลดหลัง world/art/base.js
(function (root) {
  const A = root.AldriaMaps, W = root.AldriaWorld, { tone, ink, fade } = W, { iso } = A;
  // โค้ดของโซนหลับอยู่จนกว่าจะมีใครขอแมพในโซนนั้น (list.js)
  const F = root.AldriaFiles; if (F && F.need) { const has = W.has, load = W.load; W.has = id => has(id) || F.has(id); W.load = id => { if (!has(id) && F.has(id)) F.need(W.MAPS[id].zone); return load(id); }; }
  const guard = o => W.folk(Object.assign({ skin: '#f0c49a', hair: '#7a4a34', style: 'short', wear: 'armor', c: '#4a63b0', c2: '#ffd766', legs: '#3f4468', hold: 'flag', scarf: '#ffd766' }, o));
  A.common({
    // ประตูที่ปลายทางยังไม่มี: วงแสงดับ มีแผงไม้ไขว้กับแม่กุญแจ
    warp_shut: { box: [-116, -112, 116, 62], draw(p) {
      const w = '#a8713f', l = ink(w, 0.62), G = '#ffd15a'; p.ell(0, 0, 92, 46, 'rgba(60,54,84,.2)', 0).ell(0, 0, 84, 42, null, 5, 'rgba(150,146,176,.75)').ell(0, 0, 66, 33, 'rgba(92,86,120,.22)', 3, 'rgba(150,146,176,.5)');
      for (const s of [-1, 1]) p.seg([[s * 62, 8], [s * 62, -66]], 18, l).seg([[s * 62, 8], [s * 62, -66]], 11, w).seg([[s * 62 - 3, 6], [s * 62 - 3, -64]], 3, tone(w, 0.4));
      for (const [a, b] of [[-58, -20], [-22, -56]]) p.path(`M-76 ${a}L78 ${b}L78 ${b + 15}L-76 ${a + 15}Z`, tone(w, 0.1), 5, l).seg([[-70, a + 4], [72, b + 4]], 2.6, tone(w, 0.42));
      p.path('M-9 -46Q-9 -62 0 -62Q9 -62 9 -46', null, 9, ink(G, 0.6)).path('M-9 -46Q-9 -62 0 -62Q9 -62 9 -46', null, 4.4, '#dfe4ee').path('M-16 -48L16 -48L14 -20Q0 -14 -14 -20Z', G, 5, ink(G, 0.6)).path('M-12 -45L-2 -45L-4 -21Q-10 -21 -11 -23Z', tone(G, 0.6), 0).dot(0, -36, 4, '#5a3a14', 0).path('M-2 -35l4 0l2 10l-8 0z', '#5a3a14', 0); } },
    way_guide: guard({}),
    // หีบที่เปิดแล้ว วางทับหีบปิดในแผ่นพื้น
    chest_open: { box: [-66, -124, 66, 38], draw(p) {
      const w = '#b0703a', l = ink(w, 0.62), G = '#ffd15a'; W.box3(p, -0.67, -0.47, 0.67, 0.47, 0, 45, w, 5); p.poly([iso(-0.66, -0.47, 46), iso(0.66, -0.47, 46), iso(0.66, -0.7, 88), iso(-0.66, -0.7, 88)], tone(w, 0.2), 5, l).poly([iso(0.66, -0.47, 46), iso(0.66, -0.7, 88), iso(0.66, -0.94, 82), iso(0.66, -0.74, 44)], tone(w, -0.2), 5, l); for (const u of [-0.42, 0.42]) p.line3([[u, -0.48, 48], [u, -0.7, 86]], 6, G);
      p.poly([iso(-0.58, -0.38, 45), iso(0.58, -0.38, 45), iso(0.58, 0.38, 45), iso(-0.58, 0.38, 45)], '#3a2230', 4, l); for (const [x, y] of [[-20, -45], [-4, -51], [14, -47], [2, -40], [24, -43], [-10, -38]]) p.ell(x, y, 8, 5, G, 2.6, ink(G, 0.6)).ell(x - 2, y - 1.6, 2.8, 1.6, tone(G, 0.7), 0); for (const u of [-0.45, 0.45]) p.line3([[u, 0.48, 2], [u, 0.48, 44]], 6, G); } },
    // เมืองหลวงชั่วคราว: โรงแรม และคนประจำจุดที่เมืองเดิมไม่มี
    comet: W.SPRITES.comet, board: W.SPRITES.board, warp: W.SPRITES.warp,
    inn: W.home({ w: 6, d: 5, h: 188, wall: { kind: 'timber', c: '#f8ead0', beam: '#7a4a34' }, roof: { kind: 'gable', c: '#7a5ac8', h: 140, rows: 8 }, L: [['win', 0.25, 48, { box: ['#ff8fb0', '#ffffff'] }], ['win', 0.75, 48, { box: ['#ffd95a', '#ff8fb0'] }], ['win', 0.25, 124], ['win', 0.75, 124]], R: [['door', 0.5], ['lamp', 0.2, 96], ['lamp', 0.8, 96], ['win', 0.5, 130, { kind: 'round', w: 40, h: 40 }]], chimney: [0.4, -0.5] }),
    npc_inn: W.folk({ skin: '#f2c9a2', hair: '#b8a8b0', style: 'bun', wear: 'dress', c: '#a8568f', c2: '#fff1de', glasses: true, hold: 'lantern' }),
    npc_comet: W.folk({ skin: '#e8b894', hair: '#3f3460', style: 'bob', wear: 'coat', c: '#4a5fc0', c2: '#ffd766', hat: 'cap', hatC: '#4a5fc0', hold: 'flag' }),
    npc_board: W.folk({ skin: '#f6d2b0', hair: '#c98a4a', style: 'short', wear: 'apron', c: '#5a8a5f', c2: '#f3e3c2', glasses: true, hold: 'book' }),
  }); void fade;

  // สีเฉลี่ยของครึ่งบนของชิ้นภาพ (ยอดไม้ หมวกเห็ด หลังคา)   img = canvas ของชิ้นนั้น
  W.hueOf = (img, X, Y) => { const n = 12, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true }), w = img.width; g.drawImage(img, w * 0.22, Y * 0.12, w * 0.56, Math.max(2, Y * 0.5), 0, 0, n, n); const d = g.getImageData(0, 0, n, n).data, S = [0, 0, 0]; let k = 0; for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 200 || d[i] + d[i + 1] + d[i + 2] < 190) continue; for (let j = 0; j < 3; j++) S[j] += d[i + j]; k++; } return k > 8 ? '#' + S.map(v => Math.round(v / k).toString(16).padStart(2, '0')).join('') : null; };
  // ------------------------------------------------------------ แผนที่ย่อ: ภาพย่อของทั้งแมพ วาดครั้งเดียวแล้วใช้ซ้ำ (เธรดหลังบ้านวาดให้ได้)
  //   P = กี่พิกเซลต่อก้าวแนวนอน แนวตั้งครึ่งหนึ่ง   คืน { cv, P, x, y } จุด (x, y) โลก อยู่ที่พิกเซล (0, 0) ของภาพ
  //   look(ชื่อชิ้น, แบบ, ขนาด) คืนสีเฉลี่ยของยอดไม้หรือหลังคาจากภาพจริง (ไม่ส่งก็ได้ ใช้สีกลางๆ)
  W.miniature = (map, P, look) => {
    P = P || 6; const S = 64, { K, T, isWalk } = A, L = map.land, [w, h] = map.size, pad = 2, cv = document.createElement('canvas'); cv.width = Math.ceil((w + pad * 2) * P); cv.height = Math.ceil((h + pad * 2) * P / 2);
    const g = cv.getContext('2d'), set = A.ART[map.dungeon] || {}, lands = set.lands || {}, of = (k, or) => { const l = lands[k]; return !l ? or : typeof l === 'string' ? l : l.bloom ? l.bloom[0] : l.fill || or; }, base = of(L && L.base || 'grass', '#8fc06a'), INKC = '#2a1c2e';
    const steps = () => g.setTransform(P, 0, 0, P / 2, pad * P, pad * P / 2), px = () => g.setTransform(1, 0, 0, 1, 0, 0), at = (x, y) => [((x - map.org.x) / S + pad) * P, ((y - map.org.y) / S + pad) * P / 2]; g.lineJoin = g.lineCap = 'round';
    const poly = (Q, open) => { g.beginPath(); for (let i = 0; i < Q.length; i++) if (i) g.lineTo(Q[i][0], Q[i][1]); else g.moveTo(Q[i][0], Q[i][1]); if (!open) g.closePath(); }, fill = (Q, c, line, lw) => { poly(Q); if (line) { g.lineWidth = lw || 0.7; g.strokeStyle = line; g.stroke(); } g.fillStyle = c; g.fill(); };
    if (L) {
      steps(); g.save(); g.beginPath(); g.roundRect(0, 0, w, h, 5); g.clip(); g.fillStyle = L.sea ? of(L.sea, of('water', '#5fb4cf')) : base; g.fillRect(-2, -2, w + 4, h + 4);
      for (const q of L.islands || []) { fill(q.P.map(p => [p[0], p[1] + (q.h || 0.8) * 4]), tone(of('cliff', '#a8875f'), -0.3)); fill(q.P, of(q.kind || L.base || 'grass', base)); }
      for (const a of L.areas) { const c = of(a.kind); if (c) fill(a.P, c); }
      const cliff = tone(of('cliff', '#b49a78'), -0.14); for (const c of L.cliffs) if (!c.isle) { const D = c.deep || 4; fill(c.C.concat(c.C.slice().reverse().map(p => [p[0], p[1] + D])), cliff); poly(c.C, true); g.lineWidth = 0.9; g.strokeStyle = tone(cliff, -0.5); g.stroke(); }
      for (const q of L.waters) fill(q.P, of(q.kind, of('water', '#5cc3d6')), tone(of('water', '#5cc3d6'), -0.34), 0.9);
      for (const pass of [0, 1]) for (const r of L.roads) if (pass) fill(r.P, of(r.kind, of('road', '#e3c793'))); else fill(r.P, tone(of(r.kind, '#e3c793'), -0.4), tone(of(r.kind, '#e3c793'), -0.4), 0.9);
      for (const s of L.stairs) { g.fillStyle = tone(of('stairs', '#d8ccb6'), 0.1); g.fillRect(s.x - s.w / 2, s.y - 0.8, s.w, s.h / 32 + 1.6); g.strokeStyle = tone(of('stairs', '#d8ccb6'), -0.4); g.lineWidth = 0.4; for (let y = s.y; y < s.y + s.h / 32; y += 1) { g.beginPath(); g.moveTo(s.x - s.w / 2, y); g.lineTo(s.x + s.w / 2, y); g.stroke(); } }
      for (const q of L.decks || []) fill(q.P, of(q.kind, of('bridge', '#b98452')), tone(of('bridge', '#b98452'), -0.5), 0.8); for (const b of L.bridges) for (const [lw, c] of [[b.w + 1.4, tone(of('bridge', '#b98452'), -0.5)], [b.w, tone(of('bridge', '#b98452'), 0.16)]]) { g.lineCap = 'butt'; poly([b.a, b.b], true); g.lineWidth = lw; g.strokeStyle = c; g.stroke(); g.lineCap = 'round'; }
      g.restore(); px();
    } else {
      // เมืองเดิมเป็นช่อง: ระบายทีละช่อง
      const k = K / S * P, dia = (u, v, c, z) => { const x = (u - v) * K, y = (u + v + 1) * K, [a, b] = at(x, y); g.fillStyle = c; g.beginPath(); g.moveTo(a, b - k * z / 2); g.lineTo(a + k * z, b); g.lineTo(a, b + k * z / 2); g.lineTo(a - k * z, b); g.fill(); }, n = map.w, far = (u, v) => { for (let r = 1; r < 5; r++) for (const [a, b] of [[r, 0], [-r, 0], [0, r], [0, -r], [r, r], [-r, -r]]) { const c = (v + b) * n + u + a; if (isWalk(map.cells[c]) || map.cells[c] === T.BUILDING) return r; } return 5; };
      for (let v = 1; v < map.h - 1; v++) for (let u = 1; u < n - 1; u++) { const c = v * n + u, t = map.cells[c]; if (isWalk(t) || t === T.BUILDING || t === T.PILLAR) { dia(u, v, '#98c96b', 1.12); continue; } const r = far(u, v); if (r < 5) dia(u, v, r < 2 ? '#7db35c' : '#5f9a54', 1.16); }
      for (let v = 1; v < map.h - 1; v++) for (let u = 1; u < n - 1; u++) { const c = v * n + u; if (isWalk(map.cells[c]) && map.kind[c]) dia(u, v, map.kind[c] === 1 ? '#e3d0a0' : '#ece2cc', 1.12); }
    }
    // ต้นไม้เป็นจุดกลม บ้านเป็นหลังคาเล็กๆ   สีจากภาพจริงถ้ามี
    const memo = {}, hue = (k, n, size, or) => { const id = k + '|' + n; if (memo[id] === undefined) { let c = null; try { c = look && look(k, n, size); } catch (e) { c = null; } memo[id] = c || or; } return memo[id]; };
    const leaf = W.mix(base, '#2f7440', 0.6), r = Math.max(1.8, P * 0.66), T2 = map.props.filter(p => p.tall).sort((a, b) => a.y - b.y), size = map.world ? 1 : 0.9; for (const p of T2) { const [x, y] = at(p.x, p.y); if (x < 0 || y < 0 || x > cv.width || y > cv.height) continue; const c = hue(map.world ? p.k : 'prop_' + p.k, p.n % 4, 0, leaf), z = r * size; g.fillStyle = tone(c, -0.3); g.beginPath(); g.arc(x, y - z * 0.3, z, 0, 7); g.fill(); g.fillStyle = tone(c, 0.08); g.beginPath(); g.arc(x - z * 0.18, y - z * 0.55, z * 0.68, 0, 7); g.fill(); }
    for (const o of map.objects.slice().sort((a, b) => a.u + a.v - b.u - b.v)) { if (o.size < 3) continue; const q = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([a, b]) => { const z = A.toWorld(o.u + a * o.size, o.v + b * o.size); return at(z.x, z.y); }), hi = (q[1][0] - q[3][0]) * 0.3, c = hue(o.type, o.n || 0, o.size, '#c9604a'), up = q.map(([x, y]) => [x, y - hi * 0.6]), mid = [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2 - hi * 1.7];
      g.lineWidth = Math.max(1.4, P * 0.24); g.strokeStyle = INKC; poly([q[3], q[2], q[1], up[1], mid, up[3]]); g.stroke(); g.fillStyle = '#f6ead0'; g.fill(); poly([up[3], up[2], mid]); g.fillStyle = tone(c, 0.2); g.fill(); poly([up[2], up[1], mid]); g.fillStyle = tone(c, -0.16); g.fill(); }
    return { cv, P, x: map.org.x - pad * S, y: map.org.y - pad * S };
  };
})(typeof self !== 'undefined' ? self : this);
