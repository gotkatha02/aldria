// บอตเดินเก็บทุกกลุ่มแล้วไปทางออก คืนเวลาเป็นวินาที
//   plan 'near'  = ไปกลุ่มที่ใกล้ที่สุดเสมอ (คนที่ไม่รู้แมพ)
//   plan 'route' = จัดลำดับทั้งชั้นก่อนเดิน (คนที่อ่านแผนที่เป็น)
const A = require('../src'); const { CONFIG } = A;
module.exports = function bot(map, plan) {
  const w = map.w, S = CONFIG.TILE, B = CONFIG.BOT, n = map.groups.length, ids = map.groups.map(g => Math.floor(g.v) * w + Math.floor(g.u)), pos = c => A.toWorld((c % w) + 0.5, Math.floor(c / w) + 0.5);
  const from = c => { const p = pos(c), f = A.distField(map, p.x, p.y); return ids.map(i => f.dist[i]).concat(f.dist[map.exitCell]); };   // หน่วย 1/5 ช่อง
  const D = ids.map(from); D.push(from(map.spawnCell)); const s = n, e = n; if (D.some(r => r.some(d => d >= 1e9))) return null;
  // เริ่มสู้ตั้งแต่ระยะ REACH จึงตัดระยะหน้ากลุ่มออก แต่ต้องเดินผ่านกลุ่มไปต่อ
  const order = []; let at = s; const left = new Set(ids.keys()); while (left.size) { let b = -1; for (const i of left) if (b < 0 || D[at][i] < D[at][b]) b = i; left.delete(b); order.push(b); at = b; }
  if (plan === 'route') for (let better = true, r = 0; better && r < 30; r++) { better = false;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const a = i ? order[i - 1] : s, b = order[i], c = order[j], d = j + 1 < n ? order[j + 1] : e; if (D[a][c] + D[b][d] < D[a][b] + D[c][d]) { for (let p = i, q = j; p < q; p++, q--) [order[p], order[q]] = [order[q], order[p]]; better = true; } }
    for (let i = 0; i < n; i++) { const o = order[i], a = i ? order[i - 1] : s, b = i + 1 < n ? order[i + 1] : e, gain = D[a][o] + D[o][b] - D[a][b]; if (gain <= 0) continue; const rest = order.filter(z => z !== o); let bi = -1, bg = gain; for (let k = 0; k <= rest.length; k++) { const p = k ? rest[k - 1] : s, q = k < rest.length ? rest[k] : e, add = D[p][o] + D[o][q] - D[p][q]; if (add < bg) { bg = add; bi = k; } } if (bi >= 0) { rest.splice(bi, 0, o); order.splice(0, n, ...rest); better = true; } } }
  let d = 0; at = s; for (const i of order) { d += D[at][i]; at = i; } d += D[at][e];
  // ทางตัน: ไม่ต้องเข้าไปถึงกลางกลุ่มสุดท้ายของซอย แค่ถึงระยะตี
  let px = d / 5 * S; order.forEach((i, k) => { const a = k ? order[k - 1] : s, b = k + 1 < n ? order[k + 1] : e, detour = (D[a][i] + D[i][b] - D[a][b]) / 5 * S; px -= Math.min(detour, 2 * B.REACH); });
  return { walk: px / CONFIG.PLAYER_SPEED, fight: n * B.FIGHT, total: px / CONFIG.PLAYER_SPEED + n * B.FIGHT };
};
