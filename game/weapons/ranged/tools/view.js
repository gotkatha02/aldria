// วาดอาวุธเป็นภาพในเครื่อง ไม่ต้องมีเบราว์เซอร์   ใช้ใน sheet.js กับเทสต์
const G = require('../../../gear/src') && globalThis.AldriaGear || globalThis.AldriaGear, H = globalThis.AldriaHeroes;
const idOf = kind => H.weaponId(kind);
// วาดชิ้นเดียวแบบไอคอน: ทางเดียวกับ AldriaGear.piece() แค่เปลี่ยนตัวปั้น   o = { st, time }
function icon(kind, name, o) {
  o = o || {}; const W = globalThis.AldriaWeapons, f = name && W && W.find(kind, name), id = idOf(kind), old = H.SHAPE[id]; let hand = 0; const max = [0, 0];
  if (f) { G.SETS['__' + name] = { weapon: { paint: f.paint } }; H.SHAPE[id] = (g, st) => { const n = g.M.n, h = hand++ % 2; f.draw(g, Object.assign({}, st, o.st), W.info(kind, name, { time: o.time || 0, hand: h })); max[h] = Math.max(max[h], g.M.n - n); }; }
  try { const r = G.piece('weapon', f ? { set: '__' + name } : { set: 'เหล็ก' }, { weapon: kind }); r.max = Math.max(...max); return r; } finally { H.SHAPE[id] = old; if (f) delete G.SETS['__' + name]; }
}
// อัศวินถือจริง
function hold(kind, name, o) {
  o = o || {}; const W = globalThis.AldriaWeapons, f = name && W.find(kind, name), id = idOf(kind), old = H.SHAPE[id], h = H.create({ sin: o.sin || 'โทสะ', weapon: kind }); h.trail = false; let i = 0;
  if (f) { G.SETS['__' + name] = { weapon: { paint: f.paint } }; H.SHAPE[id] = (g, st) => f.draw(g, st, W.info(kind, name, { time: h.time, hand: i++ % 2 })); }
  try { G.wear(h, { top: 'เหล็ก', bottom: 'เหล็ก', weapon: f ? '__' + name : 'เหล็ก' }); h.face(o.dir === undefined ? 1.12 : o.dir, true); h.play(o.clip || 'ready', { blend: 0 }); for (let j = 0; j < (o.n || 10); j++) h.update(o.dt || 0.05); const M = h.build(h.pose()); return { M, pal: h.pal, h }; } finally { H.SHAPE[id] = old; if (f) delete G.SETS['__' + name]; }
}
const ras = (r, k) => H.raster(r.M, r.pal, k, [0, 0, 0, 0]);
// ย่อให้พอดีช่อง px แล้วคืนภาพ RGBA
function fit(r, px, max) { const B = H.bounds(r.M), k = Math.min(max || 9, (px - 6) / Math.max(B[2] - B[0], B[3] - B[1])); return ras(r, k); }
module.exports = { G, H, icon, hold, ras, fit, idOf };
