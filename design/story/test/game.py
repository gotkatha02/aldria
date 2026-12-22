#!/usr/bin/env python3
"""game.py — โหลดเรื่องของใบ 16 ในเกมจริง (game/index.dev.html) แล้วสู้บอสให้พูดครบทุกช่วง
  CHROME=/usr/bin/google-chrome python3 design/story/test/game.py [โฟลเดอร์ภาพ]      ต้องมี playwright ของ Python เหมือน game/tools/browser.py"""
import json, os, sys
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..')); sys.path.insert(0, os.path.join(R, '../../game/tools')); os.environ.setdefault('CHROME', '/usr/bin/google-chrome'); import browser as B
out = sys.argv[1] if len(sys.argv) > 1 else None; bad = []; n = [0]
if out: os.makedirs(out, exist_ok=True)
T = json.load(open(os.path.join(R, 'story.json'), encoding='utf8')); BOSS = sorted(T['boss'], key=lambda b: T['boss'][b]['no'])
def ok(c, m): n[0] += 1; c or bad.append(m)
for tag, vw, vh in [('landscape', 844, 390), ('upright', 390, 760)]:
    g = B.session(vw=vw, vh=vh); shot = lambda k: out and g.screenshot(path=f'{out}/{tag}_{k}.jpg', type='jpeg', quality=84)
    for f in ('data', 'story', 'plug'): g.add_script_tag(path=os.path.join(R, 'src', f + '.js'))
    g.evaluate('G.upright(%s)' % ('true' if tag == 'upright' else 'false')); ok(g.evaluate('AldriaScenes.TEXT.story.open[0]') == T['scenes']['story']['open'][0], 'ฉากเปิดยังเป็นข้อความร่าง')
    g.evaluate("window.__said=[];new MutationObserver(()=>{const b=document.getElementById('s16say');if(b&&b.classList.contains('on')){const t=b.querySelector('span').textContent;if(__said[__said.length-1]!==t)__said.push(t)}}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class']})")
    said = lambda: g.evaluate('__said.splice(0)')
    def wait(L, ms=6000):
        got = []
        for _ in range(ms // 100):
            g.wait_for_timeout(100); g.evaluate('__step(2)'); got += said()
            if all(t in got for t in L): return True, got
        return False, got
    for no in ((1, 6) if tag == 'landscape' else (4,)):
        name = BOSS[no - 1]; b = T['boss'][name]
        for again in (0, 1):
            g.evaluate(f"void G.debugJump({no},4)") if not again else g.evaluate(f"void G.jumpTo({no},4)"); g.wait_for_timeout(250); tip = g.evaluate("document.querySelector('#load .s16tip')?.textContent||''"); ok(tip in T['tips'], f'{tag} หน้าโหลดไม่มีคำแนะนำ'); again or shot(f'b{no}_load'); B.settle(g, 60000); g.evaluate('G.W.player.hp=G.W.player.maxHp=1e9;G.botOn=true'); [g.evaluate('__step(15)') for _ in range(120) if not g.evaluate('!!G.W.boss')]; g.evaluate('G.botOn=false;G.W.boss.hit=0'); g.wait_for_timeout(300); B.settle(g, 20000)
            r, got = wait([b['again'][0]] if again else b['intro'], 9000); ok(r, f'{tag} {name} ' + ('เจออีกครั้ง' if again else 'เปิดตัว') + f' ไม่พูด ได้ {got}'); again or shot(f'b{no}_intro')
            if again: g.evaluate("(()=>{const p=G.W.player;p.maxHp=10;p.hp=1;G.W.boss.hit=500;G.botOn=false;})()"); r = False; got = []; [(g.evaluate('__step(30)'), g.wait_for_timeout(30)) for _ in range(90) if not g.evaluate('!!G.W.over')]; r, got = wait([b['win'][1 % len(b['win'])]], 5000); ok(r or any(t in got for t in b['win']), f'{tag} {name} ชนะแล้วไม่พูด ได้ {got}'); shot(f'b{no}_win'); continue
            for k, hp in (('phase2', .6), ('phase3', .3), ('low', .1)):
                g.evaluate(f'G.W.boss.hp=G.W.boss.maxHp*{hp}'); r, got = wait([b[k][0]]); ok(r or any(t in got for t in b[k]), f'{tag} {name} {k} ไม่พูด ได้ {got}'); shot(f'b{no}_{k}')
            g.evaluate('G.W.boss.hp=1;G.botOn=true'); [g.evaluate('__step(20)') for _ in range(60) if not g.evaluate('G.W.boss.dead')]; r, got = wait(b['die'], 9000); ok(r, f'{tag} {name} ตายแล้วไม่พูด ได้ {got}'); shot(f'b{no}_die')
        ok(g.evaluate(f"G.pl.inv.story.met[{no}]") == 2, f'{name} จำไม่ได้ว่าเคยเจอ')
    ok(not g.er, tag + ' ' + ' | '.join(g.er[:3])); g.close_all()
print('\n'.join(bad) if bad else 'เรื่องทำงานในเกมจริง บอสพูดครบทุกช่วง'); print(f'ผ่าน {n[0] - len(bad)} จาก {n[0]}'); sys.exit(1 if bad else 0)
