#!/usr/bin/env node
// sim.js — ตัวจำลองเดินเก็บเลเวล 14 แบบเริ่มต้น ด้วยโค้ดสู้จริงของเกม   seed ตายตัว รันซ้ำได้ตัวเลขเดิม
//   node design/world/tools/sim.js                 เล่นจริงเลเวลละ 4 นาทีแล้วขยายผล เขียน sim.json กับ sim_report.md
//   node design/world/tools/sim.js --secs 600      เล่นจริงนานขึ้น     --full   เล่นจริงทุกวินาทีของทุกเลเวล
//   node design/world/tools/sim.js --report        เขียน sim_report.md ใหม่จาก sim.json โดยไม่รัน
//   node design/world/tools/sim.js --check         รันใหม่แล้วเทียบกับ sim.json ต้องตรงทุกตัว
'use strict';
const fs = require('fs'), path = require('path'), L = require('./lib.js'), B = require('./build.js'), pool = require('./pool.js'), HERE = path.join(__dirname, '..'), arg = k => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] || true : null; };
const run = secs => pool('walk', JSON.parse(fs.readFileSync(path.join(HERE, 'world_data.json'), 'utf8')), { secs });
function judge(res) {
  const zones = L.ZS.filter(z => z.path), hours = zones.map((z, i) => L.median(res.map(q => q.rows[i].secs / 3600))), avg = L.mean(hours), total = res.map(q => q.last), T = [];
  const t = (ok, text) => T.push({ ok, text });
  const inside = total.filter(x => x >= 35 && x <= 45).length, mid = L.median(total);
  t(mid >= 35 && mid <= 45, `ถึง Lv 99 ด้วยทุ่งล้วนใน 35–45 ชั่วโมง: ค่ากลาง ${mid.toFixed(1)} อยู่ในช่วง ${inside} จาก 14 แบบ (เร็วสุด ${Math.min(...total).toFixed(1)} ช้าสุด ${Math.max(...total).toFixed(1)})`);
  t(hours.every(h => h >= 2 && h <= 3), `โซนละ 2–3 ชั่วโมง (ค่ากลาง): ${Math.min(...hours).toFixed(2)}–${Math.max(...hours).toFixed(2)}`);
  t(hours.every(h => Math.abs(h / avg - 1) <= 0.25), `ไม่มีโซนไหนต่างจากเฉลี่ยเกิน 25%: ต่างมากสุด ${Math.round(Math.max(...hours.map(h => Math.abs(h / avg - 1))) * 100)}%`);
  t(res.every(q => q.rows.every(r => r.lordWin)), `ทุกแบบชนะเจ้าถิ่นครบ 15 ตัว (ลองมากสุด ${Math.max(...res.flatMap(q => q.rows.map(r => r.tries)))} ครั้ง)`);
  const slow = Math.max(...res.flatMap(q => q.rows.map((r, i) => r.secs / 3600 / hours[i]))); t(slow < 2, `ไม่มีแบบไหนติดกำแพง (โซนไหนก็ไม่ใช้เวลาถึง 2 เท่าของค่ากลาง): ช้าสุด ${slow.toFixed(2)} เท่า`);
  return { T, hours, avg, total };
}
module.exports = { judge, run };
if (require.main === module && arg('report')) { const q = JSON.parse(fs.readFileSync(path.join(HERE, 'sim.json'), 'utf8')); require('./docs.js').report(q.runs, judge(q.runs), q.secs); }
else if (require.main === module) (async () => {
  const t0 = Date.now(), old = path.join(HERE, 'sim.json'), was = fs.existsSync(old) ? JSON.parse(fs.readFileSync(old, 'utf8')) : null, secs = arg('full') ? 1e9 : +arg('secs') || (arg('check') && was ? was.secs : 240), res = await run(secs), J = judge(res);
  for (const q of res) console.log(q.style.padEnd(24), q.last.toFixed(1) + ' ชม.', 'ตาย ' + q.rows.reduce((s, r) => s + r.deaths, 0).toFixed(0), '| ' + q.rows.map(r => (r.secs / 3600).toFixed(1) + (r.lordWin ? '' : '✗') + (r.tries > 1 ? '(' + r.tries + ')' : '')).join(' ')); for (const q of J.T) console.log((q.ok ? 'ผ่าน   ' : 'ไม่ผ่าน ') + q.text); console.log(((Date.now() - t0) / 1000).toFixed(0) + ' วิ');
  if (arg('check')) { const same = was && JSON.stringify(was.runs) === JSON.stringify(res); console.log(same ? 'ตรงกับ sim.json ทุกตัวเลข' : 'ไม่ตรงกับ sim.json'); process.exit(same && J.T.every(q => q.ok) ? 0 : 1); }
  if (!arg('dry')) { fs.writeFileSync(old, JSON.stringify({ about: 'ผลเดินเก็บเลเวล 14 แบบ จาก tools/sim.js', secs, runs: res }) + '\n'); try { require('./docs.js').report(res, J, secs); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; } } process.exit(J.T.every(q => q.ok) ? 0 : 1);
})();
