#!/usr/bin/env python3
"""ภาพนิ่งของทุกหน้าไว้ตรวจด้วยตา: python3 game/hud/tools/shots.py โฟลเดอร์ [--size 844x390] [--mouse] [--only fight,boss]   ต้องมี playwright และ Chrome รัน build_demo.js ก่อน"""
import os, sys
from playwright.sync_api import sync_playwright
a = sys.argv[1:]; opt = lambda k, d: a[a.index(k) + 1] if k in a else d
out = a[0]; w, h = map(int, opt('--size', '844x390').split('x')); mouse = '--mouse' in a; only = opt('--only', '').split(',') if '--only' in a else None; os.makedirs(out, exist_ok=True)
page = 'file://' + os.path.abspath(os.path.join(os.path.dirname(__file__), '../demo/aldria_hud.html')) + ('?mouse' if mouse else '?touch')
FIGHT = {'fight': ('fight', 1, {}), 'elite': ('elite', 5, {}), 'boss': ('boss', 2, {'status': True}), 'pit': ('pit', 7, {'ninja': True}), 'event': ('event', 4, {'hurt': True, 'status': True, 'ninja': True}), 'empty': ('fight', 6, {'empty': True})}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=1 if mouse else 2); pg.on('pageerror', lambda e: print('ผิดพลาด', e)); pg.on('console', lambda m: m.type == 'error' and print('console', m.text)); pg.goto(page); pg.wait_for_function('window.DEMO && DEMO.hud.screen'); pg.evaluate('DEMO.stop = true')
    for k, (m, d, o) in FIGHT.items():
        if only and k not in only: continue
        pg.evaluate('([m, d, o]) => { DEMO.go(m, d, o); for (let i = 0; i < 150; i++) DEMO.step(1 / 30); }', [m, d, o]); pg.screenshot(path=f'{out}/{k}.png')
    for k in ['title', 'first', 'select', 'pause', 'dead', 'late', 'result', 'pit', 'settings', 'map']:
        if only and 's_' + k not in only: continue
        pg.evaluate('k => { DEMO.go("fight", 3, {}); for (let i = 0; i < 40; i++) DEMO.step(1 / 30); if (k === "map") DEMO.hud.bigMap(true); else DEMO.open[k](); }', k); pg.wait_for_timeout(900); pg.screenshot(path=f'{out}/s_{k}.png')
    b.close()
