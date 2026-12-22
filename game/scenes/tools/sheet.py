#!/usr/bin/env python3
"""ภาพนิ่งของฉากไว้ตรวจด้วยตา: python3 game/scenes/tools/sheet.py out.jpg 'boss:หมีนายอำเภอหลับใหล' 0.5 1.5 2.6 ... [--size 844x390] [--calm] [--again]
ต้องมี playwright และ Chrome  รัน build_demo.js ก่อน"""
import sys, os, io
from playwright.sync_api import sync_playwright
from PIL import Image
a = sys.argv[1:]; size = (844, 390); calm = '--calm' in a; again = '--again' in a
if '--size' in a: i = a.index('--size'); size = tuple(map(int, a[i + 1].split('x'))); del a[i:i + 2]
a = [x for x in a if not x.startswith('--')]; out, sid, ts = a[0], a[1], [float(x) for x in a[2:]]
page = 'file://' + os.path.abspath(os.path.join(os.path.dirname(__file__), '../demo/aldria_scenes.html'))
with sync_playwright() as p:
    b = p.chromium.launch(channel=None, executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_page(viewport={'width': size[0], 'height': size[1]}, device_scale_factor=1.5); bad = []
    pg.on('pageerror', lambda e: bad.append(str(e))); pg.goto(page); pg.wait_for_function('window.DEMO && document.fonts.check("600 40px Mitr","ก")'); pg.evaluate('DEMO.stop = true')
    pg.evaluate('([id, calm, again]) => { DEMO.calm = calm; DEMO.start(id, Object.assign(again ? { first: false } : {}, id.startsWith("gate") ? { min: 99 } : {})); for (let i = 0; i < 40 && !DEMO.scene; i++) DEMO.step(1 / 30); }', [sid, calm, again]); ims = []
    for t in ts:
        ok = pg.evaluate('t => { const s = DEMO.scene; while (DEMO.scene === s && (s.key === undefined || true) && s.t < t) { if (s.t < t - 0.12) s.update(1 / 30); else DEMO.step(1 / 60); } return !!DEMO.scene; }', t)
        ims.append(Image.open(io.BytesIO(pg.screenshot(type='jpeg', quality=88))).convert('RGB'))
        if not ok: DEMO = None
    b.close()
n = 2 if size[0] > size[1] else 4; w, h = ims[0].size; k = 0.75 if size[0] > size[1] else 0.6; w, h = int(w * k), int(h * k)
W = Image.new('RGB', (w * n, h * ((len(ims) + n - 1) // n)))
for i, im in enumerate(ims): W.paste(im.resize((w, h), Image.LANCZOS), (i % n * w, i // n * h))
W.save(out, quality=86); print(out, W.size, *bad[:3])
