// tools/build_boxes.js — วัดกรอบภาพจริงของมอนทั่วไปและตัวซุ่ม (วิธีเดียวกับ game/mobs/tools/build_boxes.py) แล้วเขียนท้ายไฟล์ art_z04–06   รันทุกครั้งหลังแก้ภาพหรือท่า
//   node game/world/mobs/set2/tools/build_boxes.js
'use strict';
const fs = require('fs'), path = require('path'), { open, ZONES, G } = require('./page.js');
const MEASURE = z => { const A = AldriaMobs, res = {}; A.BOXES = {}; const set = new A.MobSet('zone' + z, 1);
  for (const n of set.names) { const D = A.DEFS[n], d = A.DATA.find(x => x.name === n); if (!['normal', 'elite'].includes(d.kind)) continue; const o = res[n] = {}, sh = set.sheets(D); sh.scale = 1;
    for (const [a, s] of sh.atoms(d)) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const v of [1, -1]) { const t = sh.get(a, s, v, 'elite'), q = t.cv.getContext('2d').getImageData(0, 0, t.cv.width, t.cv.height).data; for (let y = 0; y < t.fh; y++) for (let x = 0; x < t.cv.width; x++) if (q[(y * t.cv.width + x) * 4 + 3] > 8) { const u = x % t.fw; x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } if (x0 < 1 || y0 < 1 || x1 > t.fw - 2 || y1 > t.fh - 2) throw new Error(`ภาพใหญ่เกินกรอบเผื่อ ${n} ${a} ${s}`); }
      const b = [-D.w - 100, -D.h - 100]; o[a + '|' + s] = [b[0] + x0 - 2, b[1] + y0 - 2, b[0] + x1 + 3, b[1] + y1 + 3]; } } return res; };
(async () => { const S = await open({ before: () => { delete window.OffscreenCanvas; } }); if (S.err.length) throw new Error(S.err.join('\n')); let n = 0;
  for (const z of ZONES) { const r = await S.p.evaluate(MEASURE, z), f = path.join(G, `world/mobs/art_z0${z}.js`), src = fs.readFileSync(f, 'utf8'), at = src.indexOf('  /*BOXES*/'), end = src.lastIndexOf('})(typeof self'); if (at < 0) throw new Error('ไม่เจอจุดเขียนกรอบใน ' + f);
    fs.writeFileSync(f, src.slice(0, at) + '  /*BOXES*/\n  Object.assign(A.BOXES = A.BOXES || {}, {\n' + Object.entries(r).map(([k, v]) => { n += Object.keys(v).length; return `    '${k}': ${JSON.stringify(v)}`; }).join(',\n') + '\n  });\n' + src.slice(end)); }
  if (S.err.length) throw new Error(S.err.join('\n')); console.log('กรอบ', n); await S.close(); })().catch(e => { console.error(e.message); process.exit(1); });
