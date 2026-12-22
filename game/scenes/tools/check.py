#!/usr/bin/env python3
"""วาดทุกฉากจริงในเบราว์เซอร์จากหน้าทดลอง ทั้งจอนอน จอตั้ง และโหมดลดการเคลื่อนไหว  คืน 3 ถ้าไม่มี playwright หรือ Chrome"""
import os, sys, re
CH = os.environ.get('CHROME', '/usr/bin/google-chrome')
try: from playwright.sync_api import sync_playwright
except ImportError: print('ไม่มี playwright'); sys.exit(3)
if not os.path.exists(CH): print('ไม่พบ Chrome (ตั้ง CHROME=ที่อยู่)'); sys.exit(3)
page = 'file://' + os.path.abspath(os.path.join(os.path.dirname(__file__), '../demo/aldria_scenes.html')); bad = []
RUN = '''([id, o]) => { DEMO.start(id, o); for (let i = 0; i < 60 && !DEMO.scene; i++) DEMO.step(1 / 30); const s = DEMO.scene, ms = []; let lines = 0; const g = document.getElementById('cv').getContext('2d');
  while (DEMO.scene === s && ms.length < 900) { const t = performance.now(); DEMO.step(id.startsWith('story') ? 1 / 4 : 1 / 8); g.getImageData(0, 0, 1, 1); ms.push(performance.now() - t); lines = Math.max(lines, s.lines || 0); if (g.globalAlpha !== 1 || g.globalCompositeOperation !== 'source-over') throw new Error('สถานะ canvas ค้าง ' + id); } ms.sort((a, b) => a - b); return { n: ms.length, mid: ms[ms.length >> 1], lines, end: DEMO.scene !== s }; }'''
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CH, args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    for name, w, h, calm in [('จอนอน', 844, 390, False), ('จอตั้ง', 390, 844, False), ('ลดการเคลื่อนไหว', 844, 390, True)]:
        pg = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=2); pg.on('pageerror', lambda e: bad.append(str(e))); pg.goto(page); pg.wait_for_function('window.DEMO'); pg.evaluate('c => { DEMO.stop = true; DEMO.calm = c; }', calm)
        ids = pg.evaluate('AldriaScenes.list()'); worst = 0; lines = 0; n = 0
        for i in ids:
            for o in ([{}, {'first': False}] if i.startswith('boss') else [{}]):
                try: r = pg.evaluate(RUN, [i, o])
                except Exception as e: bad.append(i + ' ' + str(e)[:300]); continue
                n += 1; worst = max(worst, r['mid']); lines = max(lines, r['lines'])
                if not r['end']: bad.append('ไม่จบ ' + i)
        if lines > (3 if h > w else 2): bad.append(f'{name} คำบรรยาย {lines} บรรทัด')
        print(f'ผ่าน    วาดจริง {name} {w}×{h} — {n} ฉาก คำบรรยายมากสุด {lines} บรรทัด เฟรมกลางของฉากที่ช้าสุด {worst:.0f} ms (ไม่มีการ์ดจอ)'); pg.close()
    b.close()
for x in bad[:10]: print('  ไม่ผ่าน:', x)
sys.exit(1 if bad else 0)
