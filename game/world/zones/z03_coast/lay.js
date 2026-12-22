// lay.js — ตัวช่วยวางแมพของโซน 3 (ไม่แตะ DOM): เดินตามชายฝั่ง คลื่นซัด ของเกยหาด
(function (root) {
  const W = root.AldriaWorld || require('../../src/build.js');
  // จุดตามชายฝั่งของรูปน้ำ ห่างกัน gap ก้าว  fn(x, y, nx, ny, i)  n = ทิศชี้ออกทะเล   ข้ามส่วนที่อยู่นอกแมพ
  const shore = (M, sea, gap, fn) => { const C = W.curve(sea, true); let area = 0; for (let i = 0; i < C.length; i++) { const a = C[i], b = C[(i + 1) % C.length]; area += a[0] * b[1] - b[0] * a[1]; } const s = area > 0 ? 1 : -1; let d = gap / 2, k = 0; for (let i = 0; i < C.length; i++) { const a = C[i], b = C[(i + 1) % C.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; d += l; if (d < gap) continue; d -= gap; if (a[0] < 1 || a[1] < 1 || a[0] > M.w - 1 || a[1] > M.h - 1) continue; fn(a[0], a[1], -(b[1] - a[1]) / l * s, (b[0] - a[0]) / l * s, k++); } return M; };
  const wash = (M, sea, gap) => shore(M, sea, gap || 9, (x, y, nx, ny, i) => { const T = [-2.6, -1.3, 0, 1.3, 2.6]; if (T.every(k => M.get(x + nx * 1.6 - ny * k, y + ny * 1.6 + nx * k) === 6) && M.get(x - nx * 1.4, y - ny * 1.4) === 1) M.prop('surf', x + nx * 1.1, y + ny * 1.1, { a: Math.atan2(ny, nx), ph: (i * 0.37) % 1, flip: false }); });
  // ของที่คลื่นพามา: หอย ดาวทะเล ไม้ลอย หญ้าเนินทรายถัดเข้าไป
  const alone = (M, x, y, r) => !M.props.some(p => Math.abs(p.x - x) < r && Math.abs(p.y - y) < r);
  const strand = (M, sea, o) => { o = Object.assign({ gap: 2.6, inner: 6 }, o); return shore(M, sea, o.gap, (x, y, nx, ny) => { const r = M.rng(), d = 1.4 + M.rng() * 2.4, px = x - nx * d, py = y - ny * d; if (r < 0.62 && M.clear(px, py, 0.7) && alone(M, px, py, 1.5)) M.prop(r < 0.16 ? 'star5' : r < 0.3 ? 'bigshell' : r < 0.37 ? 'drift' : r < 0.41 ? 'clam' : r < 0.45 ? 'gull' : r < 0.47 ? 'bottle' : r < 0.5 ? 'crab' : 'cpebble', px, py); const e = o.inner + M.rng() * 5, qx = x - nx * e, qy = y - ny * e; if (M.rng() < 0.7 && M.clear(qx, qy, 1) && alone(M, qx, qy, 1.6)) M.prop(M.rng() < 0.75 ? 'marram' : 'sbush', qx, qy); }); };
  // ของในน้ำ: โขดหิน ปะการังในน้ำตื้น
  const reef = (M, sea, o) => { o = Object.assign({ gap: 13 }, o); return shore(M, sea, o.gap, (x, y, nx, ny) => { const r = M.rng(), d = 3 + M.rng() * 9, px = x + nx * d, py = y + ny * d; for (const [a, b] of [[0, 0], [3, 0], [-3, 0], [0, 2.4], [0, -2.4]]) if (M.get(px + a, py + b) !== 6) return; if (!alone(M, px, py, 5)) return; M.prop(r < 0.5 ? 'skerry' : r < 0.68 ? 'coral' : r < 0.78 ? 'tube' : r < 0.88 ? 'buoy' : 'skerry', px, py); }); };
  // แถวของสองข้างเส้น
  const row = (M, k, P, gap, o) => { const C = W.curve(P, false, 0.5); let d = gap; for (let i = 1; i < C.length; i++) { d += Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1]); if (d >= gap) { d = 0; M.prop(k, C[i][0], C[i][1], Object.assign({}, o)); } } return M; };
  // ปลายผา: หินกับพุ่มบังรอยตัด   P = [[x, y, h], ...]
  const ends = (M, P) => { for (const [x, y, h] of P) { const d = (h || 1) * 4; for (const [a, b, k] of [[-0.6, 0.3, 'chalkrock'], [0.7, d * 0.45, 'chalkrock'], [-0.7, d * 0.8, 'hibis'], [0.4, d + 0.7, 'chalkrock'], [1.7, d + 0.2, 'sbush']]) if (!M.road_(x + a, y + b)) M.prop(k, x + a, y + b); } return M; };
  // กล่องกันเดินเพิ่มสำหรับของฐานกว้าง (ไม่วาดอะไร)
  const wall = (M, q) => M.each(q, c => M.block(c, 9));
  W.LAY3 = { alone, shore, wash, strand, reef, row, wall, ends }; if (typeof module !== 'undefined' && module.exports) module.exports = W.LAY3;
})(typeof self !== 'undefined' ? self : globalThis);
