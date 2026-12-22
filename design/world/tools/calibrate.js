#!/usr/bin/env node
// calibrate.js — วัดการสู้จริงของ 14 แบบเริ่มต้นที่ 34 เลเวล แล้วหา field_scale ให้ตรงเป้าใน src/rules.js   เขียน calibration.json ของโฟลเดอร์นี้เท่านั้น ไม่แตะ design/ อื่น
//   node design/world/tools/calibrate.js [รอบ] [--fresh]      รอบละราว 3 นาทีบน 2 คอร์
'use strict';
const fs = require('fs'), L = require('./lib.js'), { R } = L, B = require('./build.js'), pool = require('./pool.js'), T = R.target, A = R.anchors, n = A.length, rounds = +process.argv[2] || 1;
const lerp = ([a, b], lv) => a + (b - a) * (lv - 1) / 98;
const smooth = (v, k) => v.map((x, i) => Math.exp((Math.log(v[Math.max(0, i - 1)]) * k + Math.log(x) + Math.log(v[Math.min(n - 1, i + 1)]) * k) / (1 + 2 * k)));
// เวลาที่ตั้งใจให้ใช้ต่อเลเวล (นาที): โซนละเท่ากัน เลเวลแรกๆ เร็วกว่า
const WARM = [0.25, 0.5, 0.8, 1.1, 1.3, 1.45, 1.6], minutesAt = lv => { const z = L.zoneOf(Math.min(98, lv)), k = z.path[1] - z.path[0]; return T.zone_hours * 60 / k * (z.n === 1 ? WARM[lv - 1] || 1 : 1); };
// --pace: เอาเวลาต่อโซนจาก sim.json มาแก้ EXP ให้ทุกโซนใช้เวลาเท่าเป้า
if (process.argv.includes('--pace')) {
  const c = B.cal(), res = JSON.parse(fs.readFileSync(require('path').join(__dirname, '../sim.json'), 'utf8')).runs, zs = L.ZS.filter(z => z.path), f = zs.map((z, i) => { const fixed = 0.03, got = L.median(res.map(q => q.rows[i].secs / 3600)); return (got - fixed) / (T.zone_hours - fixed); }), mid = zs.map(z => (z.path[0] + z.path[1]) / 2);
  c.xp = c.xp.map((x, i) => L.round(x * L.between(mid, f, A[i]), 4)); c.gold_per_kill_min = A.map((lv, i) => { const k = zs.findIndex(z => lv < z.path[1] || z.n === 15), got = L.median(res.map(q => q.rows[k].gold / q.rows[k].secs * 60)); return L.round(got / L.goldAt((zs[k].path[0] + zs[k].path[1]) / 2), 2); }); B.save(c); console.log('ปรับ EXP รายโซน ' + f.map(x => x.toFixed(2)).join(' ')); process.exit(0);
}
(async () => {
  let cal = process.argv.includes('--fresh') ? B.first : B.cal();
  for (let r = 0; r < rounds; r++) {
    const res = await pool('measure', B.build(cal), {}), at = (i, f) => L.median(res.map(q => f(q.rows[i]))), hard = (i, f) => res.map(q => f(q.rows[i])).sort((a, b) => b - a)[2], P = 0.9, c = JSON.parse(JSON.stringify(cal)), show = [];
    for (let i = 0; i < n; i++) {
      const lv = A[i], el = T.elite_role, lo = T.lord_role;
      const h = at(i, q => q.hits), e = at(i, q => q.elite.hits / (T.elite_hits * (el[q.elite.role] || 1))), b = at(i, q => q.lord.secs / (T.lord_secs * (lo[q.lord.role] || 1)));
      const k = hard(i, q => q.field.lost / Math.max(1, q.field.kills)), le = hard(i, q => q.elite.lost), lb = hard(i, q => q.lord.lost), ld = L.mean(res.map(q => q.rows[i].lord.dead / q.rows[i].lord.n)), bn = Math.max(hard(i, q => q.blow), hard(i, q => q.field.blow)), be = hard(i, q => q.elite.blow), bl = hard(i, q => q.lord.blow);
      const lim = (want, got, blow, max) => L.clamp(Math.min(want / Math.max(0.0005, got), max / Math.max(0.01, blow)), 0.6, 1.7);
      c.hp.normal[i] /= Math.pow(L.clamp(h, 0.3, 3), P); c.hp.elite[i] /= Math.pow(L.clamp(e, 0.3, 3), P); c.hp.miniboss[i] /= Math.pow(L.clamp(b, 0.3, 3), P);
      c.dmg.normal[i] *= Math.pow(lim(lerp(T.lost_kill, lv), k, bn, T.max_blow.normal), 0.7); c.dmg.elite[i] *= Math.pow(lim(lerp(T.lost_elite, lv), le, be, T.max_blow.elite), 0.7); c.dmg.miniboss[i] *= Math.min(ld > T.lord_dead ? L.clamp(1 - ld * 2, 0.62, 0.92) : lb < T.lord_lost ? 1.08 : 1, Math.pow(L.clamp(T.max_blow.lord / Math.max(0.01, bl), 0.5, 2), 0.8));
      const xpm = at(i, q => q.field.xp / q.field.t * 60), mins = L.xpNeed(Math.min(98, lv)) / Math.max(1e-6, xpm); c.xp[i] *= Math.pow(L.clamp(mins / minutesAt(lv), 0.2, 5), 0.9); c.gold_per_kill_min[i] = at(i, q => q.field.gold / q.field.t * 60) / L.goldAt(lv);
      show.push(`Lv ${String(lv).padStart(2)} ทีมอน ×${h.toFixed(2)} ตัวซุ่ม ×${e.toFixed(2)} เจ้าถิ่น ×${b.toFixed(2)} | เสียต่อตัว ${(k * 100).toFixed(1)}% ซุ่ม ${(le * 100).toFixed(0)}% เจ้าถิ่น ${(lb * 100).toFixed(0)}% ตาย ${(ld * 100).toFixed(0)}% | แรงสุด ${(bn * 100).toFixed(0)}/${(be * 100).toFixed(0)}/${(bl * 100).toFixed(0)}% | นาทีต่อเลเวล ${mins.toFixed(1)} (เป้า ${minutesAt(lv).toFixed(1)}) ตาย ${res.reduce((s, q) => s + q.rows[i].field.deaths, 0)}`);
    }
    for (const k of ['normal', 'elite', 'miniboss']) c.dmg[k] = smooth(c.dmg[k], k === 'miniboss' ? 0.12 : 0.5); c.gold_per_kill_min = smooth(c.gold_per_kill_min, 0.7);
    for (const g of [c.hp, c.dmg]) for (const k in g) g[k] = g[k].map(x => L.round(x, 4)); c.xp = c.xp.map(x => L.round(x, 4)); c.gold_per_kill_min = c.gold_per_kill_min.map(x => L.round(x, 2)); c.about = 'วัดโดย design/world/tools/calibrate.js ตัวคูณที่ 34 เลเวล (rules.js anchors)'; cal = c; B.save(c); console.log('รอบ ' + (r + 1) + '\n' + show.join('\n'));
  }
})();
