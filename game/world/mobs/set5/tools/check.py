# ตรวจในเบราว์เซอร์จริง: ภาพไม่ล้นกรอบ เวลาอบ ความลื่นของฝูง 40 ตัว และหน้าทดลองบนจอมือถือ
#   python3 game/world/mobs/set5/tools/check.py [โฟลเดอร์เก็บภาพหน้าจอ]      (รัน build_demo.js ก่อน)
# ผ่านเมื่อฝูงเดิน 40 ตัวได้ 30 fps ขึ้นไป ทั้งที่หน่วง CPU 4 เท่าและไม่มีการ์ดจอ (ความละเอียด 1 เท่า ซึ่งหน้าทดลองลดให้เองบนเครื่องช้า)
# ตอนทั้งฝูงสุ่มตี และตอนปนเจ้าถิ่นกับตัวซุ่ม 2 ตัว พิมพ์ให้ดูด้วย (ภาพรอยตีเป็นของ fx.js กลาง)
import sys, os
from playwright.sync_api import sync_playwright
S = os.path.abspath(os.path.join(os.path.dirname(__file__), '..')); out = sys.argv[1] if len(sys.argv) > 1 else None; bad = 0
EDGE = '''() => { const A = AldriaMobs, out = [], set = __demo.set; for (const n of set.names) { const D = A.DEFS[n], d = A.DATA.find(x => x.name === n); if (d.kind === 'miniboss') continue; const sh = set.sheets(D);
  for (const [a, s] of sh.atoms(d)) for (const v of [1, -1]) { const t = sh.get(a, s, v, 'elite'), c = document.createElement('canvas'); c.width = t.cv.width; c.height = t.cv.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(t.cv, 0, 0); const q = g.getImageData(0, 0, c.width, c.height).data, hit = new Set();
    for (let i = 0; i < t.n; i++) { for (let y = 0; y < c.height; y++) { if (q[(y * c.width + i * t.fw) * 4 + 3] > 40) hit.add('ซ้าย'); if (q[(y * c.width + (i + 1) * t.fw - 1) * 4 + 3] > 40) hit.add('ขวา'); } for (let x = i * t.fw; x < (i + 1) * t.fw; x++) { if (q[x * 4 + 3] > 40) hit.add('บน'); if (q[((c.height - 1) * c.width + x) * 4 + 3] > 40) hit.add('ล่าง'); } } if (hit.size) out.push(n + ' ' + a + ' ' + s + ' ' + [...hit]); } } return out; }'''
# แผ่นพักของเจ้าถิ่นต้องครอบทุกท่า
STAGE = '''() => { const A = AldriaMobs, out = []; for (const n of __demo.set.names) { const D = A.DEFS[n], B = D.draw.box; if (!B) continue; const d = A.DATA.find(x => x.name === n), c = document.createElement('canvas'), w = c.width = B[2] - B[0], h = c.height = B[3] - B[1], g = c.getContext('2d', { willReadFrequently: true }), p = new A.Pen(g); p.lw = 4.2; p.k = 0.57;
  for (const s of ['melee', ...d.skills.map(s => s.key)]) { const st = A.move(D, d, s).style; for (const a in A.ATOMS) for (const v of [1, -1]) for (const u of [0, .5, 1]) for (const f of [1, 2]) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.setTransform(1, 0, 0, 1, -B[0], -B[1]); p.begin(); const P = A.pose(D, a, u, st); P.phase = f; A.NOW = () => u * 5 + f; D.draw.raw(p, P, v); delete A.NOW; const q = g.getImageData(0, 0, w, h).data, on = (x, y) => q[(y * w + x) * 4 + 3] > 20; let hit = false; for (let x = 0; x < w; x++) hit = hit || on(x, 0) || on(x, h - 1); for (let y = 0; y < h; y++) hit = hit || on(0, y) || on(w - 1, y); if (hit) out.push(n + ' ' + a + ' ' + st + ' ' + v); } } } return [...new Set(out)]; }'''
with sync_playwright() as p:
    b = p.chromium.launch()
    for name, w, h, slow in [('คอม', 1280, 800, 1), ('มือถือ หน่วง CPU 4 เท่า', 390, 844, 4)]:
        c = b.new_context(viewport={'width': w, 'height': h}); pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.route('**/fonts.g*/**', lambda r: r.abort())
        cdp = c.new_cdp_session(pg); pg.goto('file://' + S + '/index.html#keep'); pg.wait_for_function('__demo.set')
        def med():
            r = []
            for _ in range(9): pg.wait_for_timeout(600); r.append(pg.evaluate('[__demo.perf.ms, __demo.perf.fps]'))
            return sorted(x[0] for x in r)[4], sorted(x[1] for x in r)[4]
        for z in ('13', '14', '15'):
            cdp.send('Emulation.setCPUThrottlingRate', {'rate': slow}); pg.select_option('#zone', z); pg.wait_for_function(f"__demo.set && __demo.set.dungeon == 'zone{z}'"); bake = pg.evaluate('__demo.bake'); cdp.send('Emulation.setCPUThrottlingRate', {'rate': 1}); pg.click('#t-crowd'); pg.wait_for_function('__demo.ready', timeout=120000)
            cdp.send('Emulation.setCPUThrottlingRate', {'rate': slow}); pg.click('#c-big'); pg.click('#c-fight'); pg.wait_for_timeout(2500); n = pg.evaluate('__demo.crowd.length'); ms, fps = med(); ok = fps >= 30 and n == 40; bad += not ok; pg.click('#c-fight'); pg.wait_for_timeout(2500); m1, f1 = med(); pg.click('#c-big'); pg.wait_for_timeout(2500); m2, f2 = med()
            print(f"{'ผ่าน' if ok else 'ไม่ผ่าน'} {name} โซน {z}: อบ {bake/1000:.2f} วิ, {n} ตัวเดิน {fps:.0f} fps คิด+วาด {ms:.1f} ms | สุ่มตี {f1:.0f} fps {m1:.1f} ms | สุ่มตีปนเจ้าถิ่น 1 ตัวซุ่ม 2: {f2:.0f} fps {m2:.1f} ms")
            if out: pg.screenshot(path=f'{out}/crowd_{z}_{w}.png')
            pg.click('#t-one')
            if slow == 1: e = pg.evaluate(EDGE) + pg.evaluate(STAGE); bad += len(e); print('   ภาพล้นกรอบ:', e or 'ไม่มี')
        sw = pg.evaluate('document.documentElement.scrollWidth'); bad += sw > w or bool(errs); print('   กว้าง', sw, 'ผิดพลาด', errs); c.close()
    if out:
        c = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2); pg = c.new_page(); pg.goto('file://' + S + '/index.html#keep'); pg.wait_for_function('__demo.set')
        for z in ('13', '14', '15'): pg.select_option('#zone', z); pg.wait_for_function(f"__demo.set && __demo.set.dungeon == 'zone{z}'"); pg.click('#mobs button:last-child'); pg.wait_for_timeout(700); pg.screenshot(path=f'{out}/one_{z}.png')
    b.close()
sys.exit(1 if bad else 0)
