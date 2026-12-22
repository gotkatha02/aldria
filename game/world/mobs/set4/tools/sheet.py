# แผ่นภาพทุกท่าไว้ตรวจด้วยตา  ใช้: python3 game/world/mobs/set4/tools/sheet.py <โซน> <ไฟล์.png> [ชื่อมอน] [--gray] [--mad]
import sys
from playwright.sync_api import sync_playwright
from common import scripts, launch
args = [a for a in sys.argv[1:] if not a.startswith('--')]; no, out = int(args[0]), args[1]; only = args[2] if len(args) > 2 else ''
FLOOR = {10: ['#4f6f86', '#3a2f6a'], 11: ['#a8c890', '#a884e0'], 12: ['#a9dc7a', '#d8c8a4']}[no]
JS = '''async ([no, only, FLOOR, gray, mad]) => { const A = AldriaMobs; A.clock = 1.3; const set = await A.load('zone' + no, { scale: 2 }), names = set.names.filter(n => A.DEFS[n] && (!only || n.includes(only)));
  const cols = d => { const c = [['idle', 1, .4, 'พัก'], ['idle', -1, .4, 'หลัง'], ['walk', 1, .2, 'เดิน'], ['walk', -1, .7, 'เดินหลัง']]; for (const s of ['melee', ...d.skills.map(s => s.key)]) { const m = A.move(A.DEFS[d.name], d, s); if (m.tele) c.push([s, 1, -.6, (m.name || 'ตี') + ' ง้าง'], [s, -1, -.97, 'หลัง']); c.push([s, 1, .1, 'โดน']); if (m.loop) c.push([s, 1, .5, 'ค้าง']); } c.push(['hurt', 1, .2, 'เจ็บ'], ['die', 1, .55, 'ตาย']); if (d.kind === 'miniboss') c.push(['idle', 1, .4, 'เลือดต่ำ', 1], ['idle', -1, .4, 'เลือดต่ำ', 1], ['melee', 1, .1, 'เลือดต่ำ', 1]); return c; };
  const W0 = 1900, cells = []; let y = 0; for (const n of names) { const d = A.DATA.find(x => x.name === n), h = { normal: 185, elite: 270, miniboss: 370 }[d.kind], w = { normal: 210, elite: 316, miniboss: 380 }[d.kind]; let x = 0; for (const c of cols(d)) { if (x + w > W0) { x = 0; y += h; } cells.push([n, d, c, x + w / 2, y + h - (d.kind === 'normal' ? 38 : 54), x, y, w, h]); x += w; } y += h; }
  const cv = document.createElement('canvas'); cv.width = W0; cv.height = y; document.body.append(cv); const g = cv.getContext('2d'); g.fillStyle = FLOOR[0]; g.fillRect(0, 0, W0, y); if (gray) g.filter = 'grayscale(1)';
  for (const [n, d, [c, v, f, lab, low], x, yy, bx, by, w, h] of cells) { g.fillStyle = v < 0 ? FLOOR[1] : FLOOR[0]; g.fillRect(bx, by, w, h); const m = set.make(n); m.time = 1.3; m.view = v; if (low || mad) m.phase(2).hp(.25); if (c === 'idle' || c === 'walk') { m.play(c); m.st.t = m.st.dur * f; } else if (c === 'hurt') { m.play('hurt'); m.update(.05); m.fl = 0; } else if (c === 'die') { m.play('die'); m.update(m.st.dur * f); } else { const mv = A.move(m.D, d, c); if (f < 0) { m.play('windup', { skill: c }); m.st.t = m.st.dur * -f; } else { m.play('attack', { skill: c }); m.update(A.STRIKE + (mv.atk - A.STRIKE) * f); } }
    m.draw(g, x, yy, 1); g.fillStyle = '#000'; g.font = '13px sans-serif'; g.textAlign = 'center'; g.fillText(lab, x, by + h - 5); }
  return [W0, y]; }'''
with sync_playwright() as p:
    b = launch(p); pg = b.new_page(viewport={'width': 1900, 'height': 1000}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.set_content('<body style="margin:0"></body>')
    for s in scripts(): pg.add_script_tag(path=s)
    print(pg.evaluate(JS, [no, only, FLOOR, '--gray' in sys.argv, '--mad' in sys.argv]), errs); pg.locator('canvas').screenshot(path=out); b.close()
