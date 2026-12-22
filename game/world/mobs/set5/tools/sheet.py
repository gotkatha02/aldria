# ภาพรวมทุกท่าไว้ตรวจด้วยตา
#   python3 game/world/mobs/set5/tools/sheet.py 13 out.png [ชื่อมอน] [--floor2] [--gray] [--rage]
#   python3 game/world/mobs/set5/tools/sheet.py all out.png        แผ่นรวม 15 ตัว x ง้างกับตีทุกสกิล
import sys
from page import *
a = [x for x in sys.argv[1:] if not x.startswith('--')]; fl = set(x for x in sys.argv[1:] if x.startswith('--')); zones = [13, 14, 15] if a[0] == 'all' else [int(a[0])]
JS = '''async ([zones, only, mode, floors, rage]) => { const A = AldriaMobs, W = 1900, cells = [], bands = []; let y = 0; A.NOW = () => 1.3;
  for (const z of zones) { const y0 = y, set = await A.load('zone' + z, { scale: 2.4 }); for (const n of set.names.filter(n => A.DEFS[n] && (!only || n.includes(only)))) { const d = A.DATA.find(x => x.name === n), D = A.DEFS[n];
    const c = mode ? [['idle', 1, .3, n]] : [['idle', 1, .3, n], ['idle', 1, .75, 'พัก 2'], ['idle', -1, .3, 'หลัง'], ['walk', 1, .15, 'เดิน'], ['walk', 1, .65, 'เดิน 2'], ['walk', -1, .4, 'เดินหลัง']];
    for (const s of ['melee', ...d.skills.map(s => s.key)]) { const m = A.move(D, d, s), nm = m.name || 'ตี'; if (m.tele) { c.push([s, 1, -.6, nm + ' ง้าง']); if (!mode) c.push([s, -1, -.97, 'หลัง']); } c.push([s, 1, .1, nm + ' โดน']); if (!mode) c.push([s, 1, .5, 'เก็บ']); } if (!mode) c.push(['hurt', 1, .2, 'เจ็บ'], ['die', 1, .3, 'ตาย'], ['die', 1, .6, 'ตาย 2']);
    const [w, h] = { normal: [mode ? 170 : 172, 190], elite: [mode ? 236 : 250, 250], miniboss: [mode ? 300 : 316, 340] }[d.kind]; let x = 0; for (const q of c) { if (x + w > W) { x = 0; y += h; } cells.push([set, n, d, q, x + w / 2, y + h - (d.kind === 'normal' ? 34 : 50)]); x += w; } y += h; } bands.push([y0, y, floors[z]]); }
  const cv = document.createElement('canvas'); cv.width = W; cv.height = y; document.body.append(cv); const g = cv.getContext('2d'); for (const [a, b, c] of bands) { g.fillStyle = c; g.fillRect(0, a, W, b - a); }
  for (const [set, n, d, [c, v, f, lab], x, yy] of cells) { const m = set.make(n); m.time = 1.3; m.view = v; if (rage) m.phase(2).hp(.3); if (c === 'idle' || c === 'walk') { m.play(c); m.st.t = m.st.dur * f; } else if (c === 'hurt') { m.play('hurt'); m.update(.05); m.fl = 0; } else if (c === 'die') { m.play('die'); m.update(m.st.dur * f); } else { const mv = A.move(m.D, d, c); if (f < 0) { m.play('windup', { skill: c }); m.st.t = m.st.dur * -f; } else { m.play('attack', { skill: c }); m.update(A.STRIKE + (mv.atk - A.STRIKE) * f); } }
    m.draw(g, x, yy, 1); g.fillStyle = '#000'; g.font = '12px sans-serif'; g.textAlign = 'center'; g.fillText(lab, x, yy + (d.kind === 'normal' ? 28 : 42)); }
  return [W, y]; }'''
with sync_playwright() as p:
    b, pg, errs = open_page(p); print(pg.evaluate(JS, [zones, a[2] if len(a) > 2 else '', a[0] == 'all', {str(k): v[1 if '--floor2' in fl else 0] for k, v in FLOOR.items()}, '--rage' in fl]), errs)
    if '--gray' in fl: pg.add_style_tag(content='canvas{filter:grayscale(1)}')
    pg.locator('canvas').screenshot(path=a[1]); b.close()
