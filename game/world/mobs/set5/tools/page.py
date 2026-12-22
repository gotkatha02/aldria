# เปิดมอนโซน 13-15 ในเบราว์เซอร์แบบไม่มีหน้าจอ ใช้ร่วมกันทุกเครื่องมือของใบนี้ (ต้องมี playwright)
import os
from playwright.sync_api import sync_playwright
G = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../../..'))          # โฟลเดอร์ game
SRC = [f'mobs/src/{f}.js' for f in ('data', 'moves', 'pen', 'fx', 'boxes')] + ['world/src/mobs.js', 'world/mobs/roster.js'] + [f'world/mobs/art_z{z}.js' for z in (13, 14, 15)] + ['mobs/src/mobs.js']
# สีพื้นของแต่ละโซน จากใบ 47 48 49: พื้นหลัก พื้นรอง
FLOOR = {13: ['#c8d8b8', '#3fb0b8'], 14: ['#7a4f44', '#a89088'], 15: ['#6a5aa8', '#15103c']}
def open_page(pw, w=1900, h=1000, keep_offscreen=True):
    b = pw.chromium.launch(); pg = b.new_page(viewport={'width': w, 'height': h}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.set_content('<body style="margin:0"></body>')
    if not keep_offscreen: pg.evaluate('() => { delete window.OffscreenCanvas; }')
    for s in SRC:
        if os.path.exists(f'{G}/{s}'): pg.add_script_tag(path=f'{G}/{s}')
    if errs: raise SystemExit('\n'.join(errs))
    return b, pg, errs
