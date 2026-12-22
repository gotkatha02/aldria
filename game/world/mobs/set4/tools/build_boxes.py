# วัดกรอบภาพจริงของมอนทั่วไปและตัวซุ่มทุกช่วงท่า แล้วเขียนไว้ท้ายไฟล์ art_zNN.js ของตัวเอง (วิธีเดียวกับ game/mobs/tools/build_boxes.py)  รันทุกครั้งหลังแก้ภาพหรือท่า
# ใช้: python3 game/world/mobs/set4/tools/build_boxes.py
import json, os
from playwright.sync_api import sync_playwright
from common import scripts, launch, ZONES, MOBS
MARK = '\n// กรอบภาพ [ซ้าย บน ขวา ล่าง] สร้างโดย set4/tools/build_boxes.py ห้ามแก้มือ\n'
JS = '''async no => { const A = AldriaMobs, res = {}, set = new A.MobSet('zone' + no, 1); A.BOXES = {}; for (const n of set.names) { const D = A.DEFS[n], d = A.DATA.find(x => x.name === n); if (!D || d.kind === 'miniboss') continue; const o = res[n] = {}, sh = set.sheets(D); sh.scale = 1;
  for (const [a, s] of sh.atoms(d)) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const v of [1, -1]) { const t = sh.get(a, s, v, 'elite'), q = t.cv.getContext('2d').getImageData(0, 0, t.cv.width, t.cv.height).data; for (let y = 0; y < t.fh; y++) for (let x = 0; x < t.cv.width; x++) if (q[(y * t.cv.width + x) * 4 + 3] > 8) { const u = x % t.fw; x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } if (x0 < 1 || y0 < 1 || x1 > t.fw - 2 || y1 > t.fh - 2) throw new Error('ภาพใหญ่เกินกรอบเผื่อ ' + n + ' ' + a); }
    const b = [-D.w - 100, -D.h - 100]; o[a + '|' + s] = [b[0] + x0 - 2, b[1] + y0 - 2, b[0] + x1 + 3, b[1] + y1 + 3]; } } return res; }'''
with sync_playwright() as p:
    b = launch(p); pg = b.new_page(); pg.set_content('<body></body>'); pg.evaluate('() => { delete window.OffscreenCanvas; }')
    for s in scripts(): pg.add_script_tag(path=s)
    for z in ZONES:
        f = f'{MOBS}/art_z{z}.js'
        if not os.path.exists(f): continue
        r = pg.evaluate(JS, z); src = open(f, encoding='utf8').read().split(MARK)[0].rstrip('\n') + '\n'
        body = ',\n'.join('    ' + json.dumps(k, ensure_ascii=False) + ': ' + json.dumps(v, ensure_ascii=False, separators=(',', ':')) for k, v in r.items())
        open(f, 'w', encoding='utf8').write(src + MARK + '(function (root) {\n  const A = root.AldriaMobs; Object.assign(A.BOXES = A.BOXES || {}, {\n' + body + '\n  });\n})(typeof self !== \'undefined\' ? self : globalThis);\n')
        print('โซน', z, 'มอน', len(r), 'กรอบ', sum(len(v) for v in r.values()))
    b.close()
