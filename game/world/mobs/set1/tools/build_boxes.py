# วัดกรอบภาพจริงทุกช่วงท่า แล้วเขียนต่อท้าย art_z01–03.js   รันทุกครั้งหลังแก้ภาพหรือท่า (วิธีเดียวกับ game/mobs/tools/build_boxes.py)
import json, re
from playwright.sync_api import sync_playwright
from lib import *
JS = '''no => { const A = AldriaMobs, res = {}; A.BOXES = {}; const set = new A.MobSet('zone' + no, 1); for (const n of set.names) { const D = A.DEFS[n], d = A.DATA.find(x => x.name === n); if (!D || !['normal', 'elite'].includes(d.kind)) continue; const o = res[n] = {}, sh = set.sheets(D); sh.scale = 1;
  for (const [a, s] of sh.atoms(d)) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const v of [1, -1]) { const t = sh.get(a, s, v, 'elite'), q = t.cv.getContext('2d').getImageData(0, 0, t.cv.width, t.cv.height).data; for (let y = 0; y < t.fh; y++) for (let x = 0; x < t.cv.width; x++) if (q[(y * t.cv.width + x) * 4 + 3] > 8) { const u = x % t.fw; x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } if (x0 < 1 || y0 < 1 || x1 > t.fw - 2 || y1 > t.fh - 2) throw new Error('ภาพใหญ่เกินกรอบเผื่อ ' + n + ' ' + a + ' ' + s); }
    const b = [-D.w - 100, -D.h - 100]; o[a + '|' + s] = [b[0] + x0 - 2, b[1] + y0 - 2, b[0] + x1 + 3, b[1] + y1 + 3]; } } return res; }'''
MARK = '  // กรอบภาพ สร้างโดย set1/tools/build_boxes.py ห้ามแก้มือ'
END = "})(typeof self !== 'undefined' ? self : globalThis);"
with sync_playwright() as p:
    b = launch(p); pg = b.new_page(); pg.set_content('<body></body>'); pg.evaluate('() => { delete window.OffscreenCanvas; }')
    for s in src(): pg.add_script_tag(path=f'{R}/{s}.js')
    for z in ZONES:
        r = pg.evaluate(JS, z); f = f'{R}/world/mobs/art_z{z:02d}.js'; t = open(f, encoding='utf8').read(); t = t[:t.index(MARK)] if MARK in t else t[:t.rindex(END)]
        t += MARK + '\n  Object.assign(A.BOXES = A.BOXES || {}, {\n' + ',\n'.join('    ' + json.dumps(k, ensure_ascii=False) + ': ' + json.dumps(v, separators=(',', ':')) for k, v in r.items()) + '\n  });\n' + END + '\n'
        open(f, 'w', encoding='utf8').write(t); print('โซน', z, 'มอน', len(r), 'กรอบ', sum(len(v) for v in r.values()), 'ใหญ่สุด', max((v[2]-v[0], v[3]-v[1]) for m in r.values() for v in m.values()))
    b.close()
