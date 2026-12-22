# ตรวจในเบราว์เซอร์จริง: ฝูง 40 ตัวได้ 30 fps ขึ้นไปบนจอมือถือหน่วง CPU 4 เท่า ภาพไม่ล้นกรอบ หน้าไม่ล้นจอ
# ใช้: python3 game/world/mobs/set1/tools/check.py [โฟลเดอร์เก็บภาพหน้าจอ]
import sys
from playwright.sync_api import sync_playwright
from lib import *
out = sys.argv[1] if len(sys.argv) > 1 else None; bad = 0
EDGE = '''() => { const A = AldriaMobs, out = [], set = __demo.set; for (const n of set.names) { const D = A.DEFS[n], d = A.DATA.find(x => x.name === n); if (!['normal', 'elite'].includes(d.kind)) continue; const sh = set.sheets(D);
  for (const [a, s] of sh.atoms(d)) for (const v of [1, -1]) { const t = sh.get(a, s, v, 'elite'), c = document.createElement('canvas'); c.width = t.cv.width; c.height = t.cv.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(t.cv, 0, 0); const q = g.getImageData(0, 0, c.width, c.height).data; let hit = 0;
    for (let i = 0; i < t.n; i++) { for (let y = 0; y < c.height; y++) if (q[(y * c.width + i * t.fw) * 4 + 3] > 40 || q[(y * c.width + (i + 1) * t.fw - 1) * 4 + 3] > 40) hit = 1; for (let x = i * t.fw; x < (i + 1) * t.fw; x++) if (q[x * 4 + 3] > 40 || q[((c.height - 1) * c.width + x) * 4 + 3] > 40) hit = 1; } if (hit) out.push(n + ' ' + a + ' ' + s); } } return out; }'''
with sync_playwright() as p:
    b = launch(p)
    for name, w, h, dpr, slow in [('คอม', 1280, 800, 1, 1), ('มือถือ หน่วง CPU 4 เท่า', 390, 844, 2, 4)]:
        c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=dpr); pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.route('**/fonts.g*/**', lambda r: r.abort())
        pg.goto(f'file://{R}/world/mobs/set1/index.html'); pg.wait_for_function('__demo.set'); c.new_cdp_session(pg).send('Emulation.setCPUThrottlingRate', {'rate': slow})
        for z in ZONES:
            pg.select_option('#dungeon', str(z)); pg.wait_for_function(f'__demo.set && __demo.set.dungeon == "zone{z}"'); bake = pg.evaluate('__demo.bake'); pg.evaluate('__demo.hold = true'); pg.wait_for_timeout(4000); pg.click('#t-crowd'); pg.click('#c-fight')
            # เกณฑ์ใช้มอนทั่วไป 40 ตัวเดิน ความละเอียดเต็มจอ  แบบผสมพิมพ์ให้ดูเฉยๆ
            def meas():
                pg.wait_for_timeout(2500); r = []
                for _ in range(9): pg.wait_for_timeout(600); r.append(pg.evaluate('[__demo.perf.ms, __demo.perf.fps, __demo.dpr]'))
                return sorted(x[0] for x in r)[4], sorted(x[1] for x in r)[4], r[-1][2]
            pg.click('#c-big'); ms, fps, d = meas(); n, px = pg.evaluate('[__demo.crowd.length, __demo.set.pixels]'); ok = fps >= 30 and n >= 40; bad += not ok
            print(f"{'ผ่าน' if ok else 'ไม่ผ่าน'} {name} โซน {z}: มอนทั่วไปเดิน {n} ตัว {fps:.0f} fps คิดและวาด {ms:.1f} ms ความละเอียด x{d} อบภาพ {bake/1000:.2f} วิ แผ่นภาพ {px*4/1e6:.0f} MB")
            pg.click('#c-big'); pg.click('#c-fight'); m2 = meas(); print(f'   ผสมตัวซุ่ม 2 เจ้าถิ่น 1 และสุ่มตี: {m2[1]:.0f} fps คิดและวาด {m2[0]:.1f} ms')
            if out: pg.screenshot(path=f'{out}/crowd_{z}_{w}.png')
            if slow == 1: e = pg.evaluate(EDGE); bad += len(e); print('   ภาพล้นกรอบ:', e or 'ไม่มี')
            pg.click('#t-one')
        sw = pg.evaluate('document.documentElement.scrollWidth'); bad += sw > w or bool(errs); print('   กว้าง', sw, 'ผิดพลาด', errs)
        if out: pg.screenshot(path=f'{out}/page_{w}.png')
    b.close()
sys.exit(1 if bad else 0)
