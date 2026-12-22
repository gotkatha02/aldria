#!/usr/bin/env python3
"""icons.py — ภาพไอคอนจริงของเกม (ชิ้นเดียวกับที่ใส่บนตัวอัศวิน) สำหรับหน้าทดลอง เขียน demo/icons.webp กับ demo/icons.json
usage: python3 design/world/tools/icons.py     ต้องมี Playwright กับ Pillow   รันใหม่เมื่อชื่อของหรือหน้าตาเปลี่ยน"""
import base64, io, json, os
from PIL import Image
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); ROOT = os.path.dirname(os.path.dirname(HERE)); D = json.load(open(os.path.join(HERE, 'world_data.json'), encoding='utf8')); N, COLS = 96, 16
W, H, items = 'อาวุธ', 'หมวก', {}
def add(name, **o): items.setdefault(name, dict({'name': name, 'type': None, 'lv': 50, 'rar': 2, 'plus': 0, 'aff': [], 'pow': None, 'd': None}, **o))
for u in D['uniques']: add(u['name'], slot=u['slot'], type=u['type'], lv=u['lv'], rar=3); items[u['name']]['name'] = u['look']
for z in D['zones']:
    if z.get('rare_find'): add(z['rare_find']['name'], slot=W, type=z['rare_find']['type'], lv=z['lv'][1])
    for q in z['shop']['special']:
        if q['kind'] != 'use': add(q['name'], slot=W if q['kind'] == 'weapon' else H, type=q.get('type'), lv=(z['lv'] or [50])[0])
    for t in z['weapons']: add('ประเภท ' + t, slot=W, type=t, lv=z['lv'][0], rar=1); items['ประเภท ' + t]['name'] = z['names'][t][0]
    for h in z['hats']: add(h, slot=H, lv=z['lv'][0], rar=1)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME') or None, args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); g = b.new_page(); err = []; g.on('pageerror', lambda e: err.append(str(e)[:200])); g.goto('file://' + os.path.join(ROOT, 'game/index.dev.html')); g.wait_for_timeout(1500)
    if not g.evaluate('typeof AldriaItemIcons !== "undefined"'): g.add_script_tag(path=os.path.join(ROOT, 'game/items/icons.js'))
    names, out = list(items), Image.new('RGBA', (N * COLS, N * -(-(len(items) + 2) // COLS)))
    js = """([it, n]) => { const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); if (it.mat) AldriaItemIcons.mat(x, it.mat, n); else AldriaItemIcons.draw(x, it, n, { badges: false }); return c.toDataURL().split(',')[1]; }"""
    for i, k in enumerate(names + ['gold', 'iron']):
        it = {'mat': k} if k in ('gold', 'iron') else items[k]; out.paste(Image.open(io.BytesIO(base64.b64decode(g.evaluate(js, [it, N])))), (i % COLS * N, i // COLS * N))
    b.close()
out.save(os.path.join(HERE, 'demo/icons.webp'), quality=82, method=6); json.dump({'size': N, 'cols': COLS, 'names': names + ['gold', 'iron']}, open(os.path.join(HERE, 'demo/icons.json'), 'w', encoding='utf8'), ensure_ascii=False); print(len(names) + 2, 'ไอคอน', os.path.getsize(os.path.join(HERE, 'demo/icons.webp')) // 1024, 'KB', err[:3])
