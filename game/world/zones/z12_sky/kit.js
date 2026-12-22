// z12 ตัวช่วยวางแมพของโซน (ไม่แตะ DOM ใช้ได้ทั้งในเกมและตอนตรวจด้วย node)
(function (root) {
  const node = typeof module !== 'undefined' && module.exports, W = root.AldriaWorld || (node && require('../../src/build.js')), A = root.AldriaMaps || (node && require('../../../maps/src')), H = root.AldriaZ12 = {};
  // ของที่ลู่ลมไปทางขวาหรือมีส่วนขยับ ห้ามกลับซ้ายขวา
  const KEEP = /^(wind|kite|cypress|plume|cloudcrop|flag|bunting|laundry|warnsign|airship|isle|drift|up|sky|spill|pipe|fledgling|telescope|ruinarch|bank|lamp$)/;
  H.wind = M => { for (const p of M.props) if (p.flip === undefined && KEEP.test(p.k)) p.flip = false;
    // ทะเลเมฆไม่มีคลื่นน้ำ: บอกตัววาดว่าช่องฟ้าไม่ใช่น้ำ (เลข 250 ขึ้นไป = เดินไม่ได้แต่ไม่วาดระลอก)
    for (let c = 0; c < M.t.length; c++) if (M.t[c] === A.T.LIQUID && M.kind[c] < 250) M.kind[c] = 252; return M; };
  const walk = (M, x, y) => A.isWalk(M.get(x, y));
  // ว่างจริงกลางฟ้า: กรอบกว้าง w ก้าวแต่ละข้าง สูงขึ้นไป up ก้าว ลงไป dn ก้าว ไม่มีที่เดิน
  H.open = (M, x, y, w, up, dn) => { for (let b = y - up; b <= y + dn; b += 1) for (let a = x - w; a <= x + w; a += 1) if (walk(M, a, b)) return false; return true; };
  // โปรยของลงทะเลเมฆ   o = { every, w, up, dn, n: จำนวนมากสุด, gap }
  H.sky = (M, k, o) => { o = Object.assign({ every: 9, w: 3, up: 3, dn: 1, n: 999, gap: 6 }, o); const L = [].concat(k), got = []; for (let y = 1; y < M.h + 3; y += o.every * 0.8) for (let x = -1; x < M.w + 2; x += o.every) { const px = x + M.rng() * o.every, py = y + M.rng() * o.every * 0.8; if (got.length >= o.n || !H.open(M, px, py, o.w, o.up, o.dn) || (o.keep || []).some(q => Math.hypot(q[0] - px, (q[1] - py)) < q[2]) || got.some(q => Math.hypot(q[0] - px, q[1] - py) < o.gap)) continue; got.push([px, py]); M.prop(L[Math.floor(M.rng() * L.length)], px, py, Object.assign({ flip: false }, o.prop)); } return M; };
  // วงในของเกาะ: หดเข้าหาจุดกลาง k (ก้าว)
  H.inset = (P, k) => { const n = P.length, c = P.reduce((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n], [0, 0]); return P.map(p => { const dx = p[0] - c[0], dy = p[1] - c[1], l = Math.hypot(dx, dy); return [p[0] - dx / l * k, p[1] - dy / l * k]; }); };
  // พุ่มกับหญ้าขนนกเรียงตามขอบเกาะ ให้เห็นว่าขอบอยู่ตรงไหน
  H.rim = (M, P, names, every, k) => { const C = W.curve(H.inset(P, k || 1.5), true, every || 3); for (const [x, y] of C) { if (M.rng() < 0.3) continue; const px = x + (M.rng() - 0.5) * 1.2, py = y + (M.rng() - 0.5) * 1.2; if (M.clear(px, py, 0.7)) M.prop(names[Math.floor(M.rng() * names.length)], px, py); } return M; };
  // บันไดหินลอย: แผ่นหินเรียงกลางอากาศจาก a ถึง b เดินได้จริง (ภาพวาดใน over ของ art.js)
  H.steps = (M, a, b, w, o) => { (M.land.z12steps = M.land.z12steps || []).push(Object.assign({ a, b, w }, o)); M.along([a, b], w / 2, c => { M.t[c] = A.T.BRIDGE; M.keep[c] = 2; }); return M; };
  // แอ่งน้ำที่มีปากล้นไหลลงขอบเกาะทางใต้ เป็นผืนเดียวกัน   ends = y ของขอบเกาะ
  H.pond = (M, x, y, rx, ry, end, w) => { const P = []; for (let i = 0; i <= 14; i++) { const t = Math.PI * (0.62 + i / 14 * 1.76); P.push([x + Math.cos(t) * rx, y + Math.sin(t) * ry]); } P.push([x + w * 0.62, y + ry * 1.25], [x + w * 0.5, end - 0.6], [x + w * 0.46, end], [x - w * 0.46, end], [x - w * 0.5, end - 0.6], [x - w * 0.62, y + ry * 1.25]); return M.water({ poly: W.curve(P, true, 0.7) }).prop('spill', x, end - 0.1, { w: w * 29, flip: false }); };
  // เกาะวงรีขอบขรุขระ คืนจุดขอบไว้ใช้ต่อ   q = [x, y, rx, ry, สูง]
  H.isle = (M, q, o) => { const n = 13, P = Array.from({ length: n }, (_, i) => { const t = i / n * 6.2832, k = 1 + W.wave(i * 1.1, Math.round(q[0] * 3 + q[1])) * 0.13; return [q[0] + Math.cos(t) * q[2] * k, q[1] + Math.sin(t) * q[3] * k]; }); M.island(P, Object.assign({ h: q[4] || 0.9, hang: true, rough: 0.4 }, o)); return P; };
  // กันที่ว่างรอบประตู ของที่สุ่มวางจะไม่มาบัง
  H.free = (M, L) => { for (const [x, y, rx, ry] of L) M.each({ c: [x, y], r: [rx, ry] }, c => { M.open[c] = 1; }); return M; };
  // ต้นไม้และของใหญ่ตามจุดที่เลือกเอง ข้ามจุดที่ไม่ว่าง
  H.plant = (M, L) => { for (const [k, x, y, o] of L) if (M.clear(x, y, 0.4)) M.prop(k, x, y, Object.assign({ solid: true, tall: true }, o)); return M; };
  if (node) module.exports = H;
})(typeof self !== 'undefined' ? self : globalThis);
