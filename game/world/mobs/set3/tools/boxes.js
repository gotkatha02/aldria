// วัดกรอบภาพของมอนที่อบเป็นแผ่น แล้วเขียนท้าย art_z07 z08 z09.js  วิธีเดียวกับ game/mobs/tools/build_boxes.py   รันทุกครั้งหลังแก้ภาพหรือท่า
//   node boxes.js
'use strict';
const fs = require('fs'), path = require('path'), { open, R } = require('./page.js'), MARK = '\n// กรอบภาพ สร้างโดย set3/tools/boxes.js ห้ามแก้มือ';
(async () => {
  const S = await open({ plain: true });
  const r = await S.p.evaluate(() => { const A = AldriaMobs, all = {}; A.BOXES = {}; for (const z of [7, 8, 9]) { const set = new A.MobSet('zone' + z, 1), res = all[z] = {}; for (const n of set.names) { const D = A.DEFS[n], d = A.DATA.find(x => x.name === n); if (d.kind === 'miniboss') continue; const o = res[n] = {}, sh = set.sheets(D); sh.scale = 1;
    for (const [a, s] of sh.atoms(d)) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const v of [1, -1]) { const t = sh.get(a, s, v, 'elite'), W = t.cv.width, q = t.cv.getContext('2d').getImageData(0, 0, W, t.cv.height).data; for (let y = 0; y < t.fh; y++) for (let x = 0; x < W; x++) if (q[(y * W + x) * 4 + 3] > 8) { const u = x % t.fw; x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } if (x0 < 1 || y0 < 1 || x1 > t.fw - 2 || y1 > t.fh - 2) throw new Error('ภาพใหญ่เกินกรอบเผื่อ ' + n + ' ' + a + ' ' + s); }
      const b = [-D.w - 100, -D.h - 100]; o[a + '|' + s] = [b[0] + x0 - 2, b[1] + y0 - 2, b[0] + x1 + 3, b[1] + y1 + 3]; } } } return all; });
  for (const z in r) { const f = path.join(R, `world/mobs/art_z0${z}.js`), s = fs.readFileSync(f, 'utf8').split(MARK)[0].trimEnd() + '\n'; fs.writeFileSync(f, s + MARK + '\n(function (A) { Object.assign(A.BOXES = A.BOXES || {}, {\n' + Object.entries(r[z]).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n') + '\n}); })((typeof self !== \'undefined\' ? self : globalThis).AldriaMobs);\n'); console.log(path.basename(f), Object.keys(r[z]).length, 'ตัว'); }
  await S.b.close();
})().catch(e => { console.error(e); process.exit(1); });
