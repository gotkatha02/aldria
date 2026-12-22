# แยกออกไหม: ขาวดำขนาดจอมือถือ (ซูม 0.5 บนพื้น 2 สีของโซน) และเงาดำสูง 48 พิกเซล   python3 tell.py out.png
import sys
from page import *
JS = '''async F => { const A = AldriaMobs; A.NOW = () => 1.3; const cv = document.createElement('canvas'), Z = [13, 14, 15]; cv.width = 1000; cv.height = 3 * 330; document.body.append(cv); const g = cv.getContext('2d');
  for (const [r, z] of Z.entries()) { const set = await A.load('zone' + z, { scale: 1.2 }), y = r * 330; F[z].forEach((c, i) => { g.fillStyle = c; g.fillRect(i * 500, y, 500, 200); }); g.fillStyle = '#e8e4dc'; g.fillRect(0, y + 200, 1000, 130);
    set.names.forEach((n, i) => { for (const s of [0, 1]) { const m = set.make(n, { elite: false }); m.time = 1; m.face(s ? 2.4 : 0.7); m.st.t = m.st.dur * .3; m.draw(g, 50 + i * 95 + s * 500 + (i > 3 ? 18 : 0), y + 175, 0.5); }
      const c = document.createElement('canvas'); c.width = c.height = 200; const q = c.getContext('2d'), m = set.make(n, { elite: false }); m.st.t = m.st.dur * .3; m.D = Object.assign({}, m.D, { shade: 0.001 }); const tall = m.h * 1.15; m.draw(q, 90, 190, 48 / tall * 2 ); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#1a1420'; q.fillRect(0, 0, 200, 200); g.drawImage(c, 20 + i * 190, y + 200, 130, 130); g.drawImage(c, 150 + i * 190, y + 262, 65, 65); }); } }'''
with sync_playwright() as p:
    b, pg, errs = open_page(p, 1000, 990); pg.evaluate(JS, {str(k): v for k, v in FLOOR.items()}); pg.add_style_tag(content='canvas{filter:grayscale(1)}'); pg.locator('canvas').screenshot(path=sys.argv[1]); print(errs); b.close()
