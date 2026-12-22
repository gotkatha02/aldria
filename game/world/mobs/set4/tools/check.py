# ตรวจในเบราว์เซอร์จริง: ฝูง 40 ตัว หน่วง CPU 4 เท่า ต้องได้ 30 fps ขึ้นไป, ภาพไม่ล้นกรอบ, หน้าทดลองไม่ล้นจอมือถือ
# ใช้: python3 game/world/mobs/set4/tools/check.py [โฟลเดอร์เก็บภาพหน้าจอ]
import sys, os
from playwright.sync_api import sync_playwright
from common import launch, SET, ZONES
out = sys.argv[1] if len(sys.argv) > 1 else None; bad = 0
EDGE = '''() => { const A = AldriaMobs, out = [], set = __demo.set; for (const n of set.names) { const D = A.DEFS[n], d = A.DATA.find(x => x.name === n); if (d.kind === 'miniboss') continue; const sh = set.sheets(D);
  for (const [a, s] of sh.atoms(d)) for (const v of [1, -1]) { const t = sh.get(a, s, v, 'elite'), c = document.createElement('canvas'); c.width = t.cv.width; c.height = t.cv.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(t.cv, 0, 0); const q = g.getImageData(0, 0, c.width, c.height).data; let hit = 0;
    for (let i = 0; i < t.n; i++) { for (let y = 0; y < c.height; y++) if (q[(y * c.width + i * t.fw) * 4 + 3] > 40 || q[(y * c.width + (i + 1) * t.fw - 1) * 4 + 3] > 40) hit = 1; for (let x = i * t.fw; x < (i + 1) * t.fw; x++) if (q[x * 4 + 3] > 40 || q[((c.height - 1) * c.width + x) * 4 + 3] > 40) hit = 1; } if (hit) out.push(n + ' ' + a + ' ' + s); } } return out; }'''
with sync_playwright() as p:
    b = launch(p)
    # lock = ห้ามหน้าทดลองลดความละเอียดเอง  big = มีตัวซุ่ม 2 กับเจ้าถิ่น 1 (วาดสดทุกเฟรม) ปนในฝูง
    for name, w, h, dpr, slow, lock, big in [('คอม', 1280, 800, 1, 1, 1, 1), ('มือถือ 2x หน่วง CPU 4 เท่า ฝูง 40 ล้วน', 390, 844, 2, 4, 1, 0), ('มือถือ หน่วง CPU 4 เท่า ฝูง 40 ปนตัวซุ่มกับเจ้าถิ่น หน้าทดลองปรับความละเอียดเอง (ดูเป็นข้อมูล ไม่นับผ่านหรือไม่ผ่าน)', 390, 844, 2, 4, 0, 1)]:
        print(name)
        for z in ZONES:
            c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=dpr); pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.route('**/fonts.g*/**', lambda r: r.abort())
            c.new_cdp_session(pg).send('Emulation.setCPUThrottlingRate', {'rate': slow}); pg.goto('file://' + SET + '/index.html' + ('#lock' if lock else '')); pg.wait_for_function('__demo.set')
            v = f'zone{z}'; pg.select_option('#dungeon', v); pg.wait_for_function(f"__demo.set && __demo.set.dungeon == '{v}'"); bake = pg.evaluate('__demo.bake'); pg.click('#t-crowd')
            if not big: pg.click('#c-big')
            pg.wait_for_function('__demo.ready', timeout=90000); pg.wait_for_timeout(1500 if slow == 1 else 6000)      # รออบแผ่นภาพเบื้องหลังเสร็จ
            if not lock:      # รอจนความละเอียดนิ่ง
                while True:
                    d0 = pg.evaluate('__demo.dpr'); pg.wait_for_timeout(8000); pg.wait_for_function('__demo.ready', timeout=90000)
                    if pg.evaluate('__demo.dpr') == d0: break
            def med():
                r = []
                for _ in range(7): pg.wait_for_timeout(600); r.append(pg.evaluate('[__demo.perf.ms, __demo.perf.fps]'))
                return sorted(x[0] for x in r)[3], sorted(x[1] for x in r)[3]
            ms, fps = med(); n = pg.evaluate('__demo.crowd.length'); ok = n >= 40 and (fps >= 29.5 or not lock); bad += not ok
            print(f"  {('ผ่าน' if ok else 'ไม่ผ่าน') if lock else 'ข้อมูล'} โซน {z}: {n} ตัว {fps:.0f} fps ที่ {pg.evaluate('__demo.dpr')}x, คิด+วาด {ms:.1f} ms/เฟรม, อบภาพ {bake/1000:.2f} วิ, แผ่นภาพ {pg.evaluate('__demo.set.pixels')*4/1e6:.0f} MB")
            if out: pg.screenshot(path=f'{out}/crowd_{z}_{w}_{big}.png')
            if slow == 1: e = pg.evaluate(EDGE); bad += len(e); print('     ภาพล้นกรอบ:', e or 'ไม่มี')
            pg.click('#t-one'); sw = pg.evaluate('document.documentElement.scrollWidth'); bad += sw > w or bool(errs)
            if sw > w or errs: print('     กว้างเกินจอ', sw, 'ผิดพลาด', errs)
            if out: pg.screenshot(path=f'{out}/page_{z}_{w}.png', full_page=True)
            c.close()
    b.close()
sys.exit(1 if bad else 0)
