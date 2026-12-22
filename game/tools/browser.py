#!/usr/bin/env python3
"""browser.py — the real game page in a headless browser with a stepped clock, for tests and pictures.
  python3 game/tools/browser.py [picture folder]      # smoke test: every screen, a fight, the boss, on a phone both ways and a computer
In Python: import browser; g = browser.session(); browser.run(g, 5); g.screenshot(path='x.png')
Needs: pip install playwright && playwright install chromium"""
import os, sys
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
# time only moves when a test says so: 1/60 s per frame, however slow this machine draws
CLOCK = """window.__pn=performance.now.bind(performance);window.__cbs=[];window.__now=1000;
if(!window.__real){window.requestAnimationFrame=f=>{window.__cbs.push(f);return window.__cbs.length};window.cancelAnimationFrame=()=>{};performance.now=()=>window.__now;}
window.__step=(n,dt)=>{for(let i=0;i<n;i++){window.__now+=(dt||1/60)*1000;const c=window.__cbs;window.__cbs=[];for(const f of c)f(window.__now)}};
window.__run=(secs,until)=>{const n=Math.round(secs*60),D=G.drawWorld;G.drawWorld=()=>{};let i=0;try{for(;i<n;i++){window.__step(1);if(!G.W||G.W.over||(until&&until(G.W)))break}}finally{G.drawWorld=D}if(G.stageR)G.stageR.cam.set=false;G.UI.screen.e.say.classList.remove('go');window.__step(2);return i/60};
window.__show=(n)=>{window.__step(n||26)};"""

def session(url=None, vw=844, vh=390, dpr=1.5, touch=True, real=False):
    p = sync_playwright().start()
    b = p.chromium.launch(executable_path=os.environ.get('CHROME') or None, args=['--enable-unsafe-swiftshader'])      # WebGL without a graphics card; 2D drawing stays on the CPU
    c = b.new_context(viewport={'width': vw, 'height': vh}, device_scale_factor=dpr, has_touch=touch, is_mobile=touch)
    g = c.new_page(); g.er = []
    g.on('pageerror', lambda e: g.er.append((e.stack or str(e))[:700]))
    g.on('console', lambda m: g.er.append('console ' + m.text[:400]) if m.type == 'error' and 'ERR_' not in m.text else None)
    g.add_init_script(('window.__real=true;' if real else '') + CLOCK)
    g.goto(url or 'file://' + os.path.join(ROOT, 'game/index.dev.html')); g.wait_for_timeout(700)
    if not real: g.evaluate('__step(3)')
    g.close_all = lambda: (b.close(), p.stop()); return g

def settle(g, ms=8000):
    """wait until the travel screen and any scene have gone (pictures of a dungeon are made in real time; scenes are skipped)"""
    for _ in range(ms // 100):
        g.wait_for_timeout(100); g.evaluate('window.__real||__step(1)')
        if g.evaluate("G.cine?(G.cine.skip(),false):document.getElementById('load').hidden&&!!(G.W||G.scene)"): return True
    return False

def run(g, secs, until=None): return g.evaluate('__run(%s,%s)' % (secs, until or 'null'))

if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else None
    if out: os.makedirs(out, exist_ok=True)
    bad = 0
    for name, vw, vh, touch in [('phone', 844, 390, True), ('upright', 390, 760, True), ('computer', 1280, 720, False)]:
        g = session(vw=vw, vh=vh, touch=touch); shot = lambda n: out and g.screenshot(path=f'{out}/{name}_{n}.jpg', type='jpeg', quality=82)
        g.evaluate('G.upright(%s)' % ('true' if name == 'upright' else 'false')); shot('1_title'); g.evaluate('G.UI.create()'); g.evaluate('__step(20)'); shot('2_create')
        g.evaluate("void G.newGame('โทสะ', G.stylesOf('โทสะ')[0].title)"); settle(g); g.evaluate('__step(30)'); shot('3_town')
        for t in ['hero', 'items', 'ward', 'skills', 'tree', 'pets', 'smith', 'shop', 'gates']: g.evaluate(f"G.UI.town('{t}')"); g.evaluate('__step(8)'); shot('4_' + t)
        g.evaluate('G.UI.closePage()'); g.evaluate('void G.startRun(1,0)'); settle(g, 30000); g.evaluate('G.botOn=true'); run(g, 14, 'W=>W.ents.length>12'); run(g, 1.5); g.evaluate('__show()'); shot('5_fight')
        g.evaluate("G.jumpTo(1,4)"); settle(g, 30000); g.evaluate('G.botOn=true'); run(g, 9); g.evaluate('__show()'); shot('6_boss')
        for e in g.er[:6]: print(name, 'ERROR', e)
        bad += len(g.er); g.close_all()
    print('หน้าเกมเปิดครบทุกหน้า ไม่มีข้อผิดพลาด' if not bad else f'{bad} ข้อผิดพลาด'); sys.exit(1 if bad else 0)
