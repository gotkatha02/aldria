# วัดกรอบภาพจริงทุกช่วงท่า (วิธีเดียวกับ game/mobs/tools/build_boxes.py) แล้วเขียนท้าย art_z13.js art_z14.js art_z15.js  รันทุกครั้งหลังแก้ภาพหรือท่า
#   python3 game/world/mobs/set5/tools/build_boxes.py
import json, re
from page import *
JS = '''z => { const A = AldriaMobs, res = {}, set = new A.MobSet('zone' + z, 1); A.BOXES = {}; for (const n of set.names) { const D = A.DEFS[n], d = A.DATA.find(x => x.name === n); if (!['normal', 'elite'].includes(d.kind)) continue; const b = [-D.w - 170, -D.h - 150, D.w + 170, 90]; A.BOXES[n] = new Proxy({}, { get: () => b }); const o = res[n] = {}, sh = set.sheets(D); sh.scale = 1;
  for (const [a, s] of sh.atoms(d)) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const v of [1, -1]) { const t = sh.get(a, s, v, 'elite'), q = t.cv.getContext('2d').getImageData(0, 0, t.cv.width, t.cv.height).data; for (let y = 0; y < t.fh; y++) for (let x = 0; x < t.cv.width; x++) if (q[(y * t.cv.width + x) * 4 + 3] > 8) { const u = x % t.fw; x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } if (x0 < 1 || y0 < 1 || x1 > t.fw - 2 || y1 > t.fh - 2) throw new Error('ภาพใหญ่เกินกรอบเผื่อ ' + n + ' ' + a + ' ' + s + ' ' + [x0, y0, x1 - t.fw, y1 - t.fh]); }
    o[a + '|' + s] = [b[0] + x0 - 2, b[1] + y0 - 2, b[0] + x1 + 3, b[1] + y1 + 3]; } } return res; }'''
MARK = '  // กรอบภาพ สร้างโดย set5/tools/build_boxes.py ห้ามแก้มือ\n'; END = "})(typeof self !== 'undefined' ? self : globalThis);\n"
with sync_playwright() as p:
    b, pg, errs = open_page(p, keep_offscreen=False)
    for z in (13, 14, 15):
        r = pg.evaluate(JS, z); f = f'{G}/world/mobs/art_z{z}.js'; s = open(f, encoding='utf8').read(); s = s[:s.index(MARK)] if MARK in s else s[:s.rindex(END)]
        s += MARK + '  Object.assign(A.BOXES = A.BOXES || {}, {\n' + ',\n'.join('    ' + json.dumps(k, ensure_ascii=False) + ': ' + json.dumps(v, ensure_ascii=False, separators=(',', ':')) for k, v in r.items()) + '\n  });\n' + END
        open(f, 'w', encoding='utf8').write(s); print('โซน', z, 'มอน', len(r), 'กรอบ', sum(len(v) for v in r.values()))
    b.close()
