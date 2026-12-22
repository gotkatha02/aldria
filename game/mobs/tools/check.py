# ตรวจในเบราว์เซอร์จริง: ภาพไม่ล้นกรอบแผ่นภาพ เวลาอบ หน่วยความจำ และความลื่นของฝูง 80 ตัว
# เกณฑ์ความลื่นใช้เวลาบนเธรดหลัก (คิด + สั่งวาด) ส่วน fps พิมพ์ให้ดูเฉยๆ เพราะเครื่องที่ไม่มีการ์ดจอใช้ CPU ลงสีเอง และถูกหน่วงไปด้วย
# ใช้: python3 game/mobs/tools/check.py [โฟลเดอร์เก็บภาพหน้าจอ]
import sys, os
from playwright.sync_api import sync_playwright
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..')); out = sys.argv[1] if len(sys.argv) > 1 else None; bad = 0
EDGE = '''() => { const A = AldriaMobs, out = [], set = __demo.set; for (const n of set.names) { const D = A.DEFS[n], d = A.DATA.find(x => x.name === n); if (!D || !['normal', 'elite'].includes(d.kind)) continue; const sh = set.sheets(D);
  for (const [a, s] of sh.atoms(d)) for (const v of [1, -1]) { const t = sh.get(a, s, v, 'elite'), c = document.createElement('canvas'); c.width = t.cv.width; c.height = t.cv.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(t.cv, 0, 0); const q = g.getImageData(0, 0, c.width, c.height).data, hit = new Set();
    for (let i = 0; i < t.n; i++) { for (let y = 0; y < c.height; y++) { if (q[(y * c.width + i * t.fw) * 4 + 3] > 40) hit.add('ซ้าย'); if (q[(y * c.width + (i + 1) * t.fw - 1) * 4 + 3] > 40) hit.add('ขวา'); } for (let x = i * t.fw; x < (i + 1) * t.fw; x++) { if (q[x * 4 + 3] > 40) hit.add('บน'); if (q[((c.height - 1) * c.width + x) * 4 + 3] > 40) hit.add('ล่าง'); } } if (hit.size) out.push(n + ' ' + a + ' ' + s + ' ' + [...hit]); } } return out; }'''
with sync_playwright() as p:
    b = p.chromium.launch()
    for name, w, h, dpr, slow, need in [('คอม', 1280, 800, 1, 1, 60), ('มือถือ (หน่วง CPU 4 เท่า)', 390, 844, 2, 4, 30)]:
        c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=dpr); pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.route('**/fonts.g*/**', lambda r: r.abort())
        cdp = c.new_cdp_session(pg); cdp.send('Emulation.setCPUThrottlingRate', {'rate': slow}); pg.goto('file://' + R + '/demo/aldria_mobs.html'); pg.wait_for_function('__demo.set')
        for v in pg.eval_on_selector_all('#dungeon option', 'x => x.map(o => o.value)'):
            pg.select_option('#dungeon', v); pg.wait_for_function('__demo.set && __demo.set.dungeon == ' + v); bake = pg.evaluate('__demo.bake'); pg.click('#t-crowd'); pg.click('#c-fight'); pg.wait_for_timeout(2500 if slow == 1 else 9000)
            r = []
            for _ in range(5): pg.wait_for_timeout(600); r.append(pg.evaluate('[__demo.perf.ms, __demo.perf.fps]'))
            ms, fps = sorted(x[0] for x in r)[2], sorted(x[1] for x in r)[2]; n, px = pg.evaluate('[__demo.crowd.length, __demo.set.pixels]'); ok = bake < 2000 and n >= 80 and ms < 1000 / need; bad += not ok
            print(f"{'ผ่าน' if ok else 'ไม่ผ่าน'} {name} ดัน {v}: อบ {bake/1000:.2f} วิ, เดิน {n} ตัว, คิด+วาด {ms:.1f} ms/เฟรม, {fps:.0f} fps ไม่มีการ์ดจอ, แผ่นภาพ {px*4/1e6:.0f} MB")
            pg.click('#c-fight'); pg.click('#c-stat'); pg.wait_for_timeout(2500)
            print('   สุ่มตีและติดสถานะครึ่งฝูง: %.1f ms, %.0f fps' % tuple(pg.evaluate('[__demo.perf.ms, __demo.perf.fps]')))
            if out: pg.screenshot(path=f'{out}/crowd_{v}_{w}.png')
            pg.click('#c-stat'); pg.click('#t-one')
            if slow == 1:
                e = pg.evaluate(EDGE); bad += len(e); print('   ภาพล้นกรอบ:', e or 'ไม่มี')
        sw = pg.evaluate('document.documentElement.scrollWidth'); bad += sw > w or bool(errs); print('   กว้าง', sw, 'ผิดพลาด', errs)
        if out: pg.screenshot(path=f'{out}/page_{w}.png', full_page=True)
    b.close()
sys.exit(1 if bad else 0)
