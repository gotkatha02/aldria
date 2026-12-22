// ถ่ายภาพอาวุธชิ้นเดียวแบบไอคอน (วางเอียงหันหน้าใบเข้าจอ) คืน { data, w, h, n }  ใช้ใน sheet.js card.js และเทสต์
const H = globalThis.AldriaHeroes, W = globalThis.AldriaWeapons, HERO = {}, S = d => Math.sin(d * Math.PI / 180);
module.exports = function shot(q, px, o) {
  o = o || {}; const id = H.DATA.weapons.find(w => w.th === q.kind).id, h = HERO[id] || (HERO[id] = new H.Hero({ sin: 'โทสะ', weapon: id })); h.lite = h.forIcon = true; h.face(1.05, true); h.play('ready', { blend: 0 });
  const R = h.pose(), fr = h.frames(R, h.solve(R, true), h.rot(R), true), M = new H.Model(), find = W.one[q.kind + '/' + q.name], P = H.paints('#cf4540', '#b9472f', { weapon: find.paint }); M.R = h.M.R; M.map = P.maps.weapon; const dual = fr.length > 1 && !o.solo;
  fr.forEach((f, i) => { if (o.solo && i) return; const d = i ? [-0.62, 0.05, 0.78] : [0.62, 0.05, 0.78], z = { knuckle: 6, claw: 6, thread: 7 }[id] || 9, flat = [0.1, -1, 0.35], cam = v => { const r = M.R; return [0, 1, 2].map(k => r[k] * v[0] + r[3 + k] * v[1] + r[6 + k] * v[2]); }; find.draw(H.gripTo(M, cam([i ? z : dual ? -z : 0, 0, 0]), cam(d), cam(flat)), f.st, { kind: q.kind, name: q.name, rar: o.rar === undefined ? 1 : o.rar, time: o.time || 0, hand: i, X: H.MAT }); });
  const B = H.bounds(M), k = o.k || Math.min(8, px / Math.max(B[2] - B[0], B[3] - B[1])); return Object.assign(H.raster(M, P.pal, k, [0, 0, 0, 0]), { n: M.n, k });
};
