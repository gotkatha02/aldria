# ถ่ายภาพรวมทุกท่าไว้ตรวจด้วยตา  ใช้: python3 game/mobs/tools/sheet.py <ดัน> <ไฟล์.png> [ชื่อมอน]
import sys, os, json
from playwright.sync_api import sync_playwright
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..')); no = int(sys.argv[1]); out = sys.argv[2]; only = sys.argv[3] if len(sys.argv) > 3 else ''
S = ['data', 'moves', 'pen', 'fx', 'boxes'] + ['art%d' % i for i in range(1, 8) if os.path.exists(f'{R}/src/art{i}.js')] + ['mobs']
JS = '''async ([no, only]) => { const A = AldriaMobs, set = await A.load(no, { scale: 2 }), names = set.names.filter(n => A.DEFS[n] && (!only || n.includes(only)));
  const rows = []; for (const n of names) { const d = A.DATA.find(x => x.name === n); rows.push([n, d]); }
  const cols = d => { const c = [['idle', 1, .4, 'พัก'], ['idle', -1, .4, 'หลัง'], ['walk', 1, .15, 'เดิน'], ['walk', -1, .4, 'เดินหลัง']]; for (const s of ['melee', ...d.skills.map(s => s.key)]) { const m = A.move(A.DEFS[d.name], d, s); if (m.tele) c.push([s, 1, -.6, (m.name || 'ตี') + ' ง้าง'], [s, -1, -.97, 'หลัง']); c.push([s, 1, .1, 'โดน']); if (m.loop) c.push([s, 1, .5, 'ค้าง']); } c.push(['hurt', 1, .2, 'เจ็บ'], ['die', 1, .55, 'ตาย']); return c; };
  const cw = 190, W = 10, cells = []; let y = 0; for (const [n, d] of rows) { const h = { normal: 150, elite: 235, miniboss: 290, boss: 330 }[d.kind], w = { normal: 150, elite: 240, miniboss: 290, boss: 330 }[d.kind], sc = d.kind === 'boss' ? .85 : d.kind === 'normal' ? 1.1 : 1; let x = 0; for (const c of cols(d)) { if (x + w > 1900) { x = 0; y += h; } cells.push([n, d, c, x + w / 2, y + h - (d.kind === 'normal' ? 34 : 50), sc]); x += w; } y += h; }
  const cv = document.createElement('canvas'); cv.width = 1900; cv.height = y; document.body.append(cv); const g = cv.getContext('2d'); g.fillStyle = '#c9a56a'; g.fillRect(0, 0, 1900, y);
  for (const [n, d, [c, v, f, lab], x, yy, sc] of cells) { const m = set.make(n); m.time = 1.3; m.view = v; m.ls = {}; if (c === 'idle' || c === 'walk') { m.play(c); m.st.t = m.st.dur * f; } else if (c === 'hurt') { m.play('hurt'); m.update(.05); m.fl = 0; } else if (c === 'die') { m.play('die'); m.update(m.st.dur * f); } else { const mv = A.move(m.D, d, c); if (f < 0) { m.play('windup', { skill: c }); m.st.t = m.st.dur * -f; } else { m.play('attack', { skill: c }); m.update(A.STRIKE + (mv.atk - A.STRIKE) * f); } }
    m.draw(g, x, yy, sc); g.fillStyle = '#000'; g.font = '12px sans-serif'; g.textAlign = 'center'; g.fillText(lab, x, yy + (d.kind === 'normal' ? 28 : 42)); }
  return [1900, y]; }'''
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1900, 'height': 1000}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.set_content('<body style="margin:0"></body>')
    for s in S: pg.add_script_tag(path=f'{R}/src/{s}.js')
    print(pg.evaluate(JS, [no, only]), errs); pg.locator('canvas').screenshot(path=out); b.close()
