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
  if (node) module.exports = H;
})(typeof self !== 'undefined' ? self : globalThis);
