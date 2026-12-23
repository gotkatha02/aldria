#!/usr/bin/env python3
"""play.py — the bot plays whole dungeons in the real page on a phone's screen: gate, three floors, boss, results, town.
  python3 game/tools/play.py [picture folder] [dungeons, e.g. 1,2,3] [difficulty 0-5]
One frame in twelve is drawn, so a dungeon takes a minute or two. Fails on any error on the page, or a dungeon that does not end."""
import json, os, sys, time
sys.path.insert(0, os.path.dirname(__file__)); import browser as B
out = sys.argv[1] if len(sys.argv) > 1 and sys.argv[1] != '-' else None; duns = [int(x) for x in (sys.argv[2] if len(sys.argv) > 2 else '1,2,3,4,5,6,7').split(',')]; dif = int(sys.argv[3]) if len(sys.argv) > 3 else 0
if out: os.makedirs(out, exist_ok=True)
# steps until this floor ends or the time is up; every twelfth frame is really drawn
RUN = """window.__play=secs=>{const D=G.drawWorld,W=G.W;let k=0;G.drawWorld=(...a)=>{if(++k%12===0)D(...a)};try{for(let i=0;i<secs*60;i++){__step(1);if(G.cine)G.cine.skip();if(!G.W||G.W!==W||G.W.over)break}}finally{G.drawWorld=D}return G.W&&!G.W.over?G.W.t:-1};
window.__seen={spot:{},look:{},loot:0,parts:0,kill:0,named:0};G.listen((w,d)=>{const S=__seen;if(w==='spot')S.spot[d.type+' '+d.kind]=1+(S.spot[d.type+' '+d.kind]||0);else if(w==='loot')S.loot+=d.items.length;else if(w==='parts')for(const k in d)S.parts+=d[k];else if(w==='kill')S.kill++;else if(w==='floor')for(const l of G.W?G.W.look:[])S.look[l]=1});"""
SINS = ['เกียจคร้าน', 'ตะกละ', 'โลภ', 'ราคะ', 'ริษยา', 'โทสะ', 'หยิ่งผยอง']
bad, seen = 0, {}
for i, no in enumerate(duns):
    g = B.session(); g.evaluate(RUN); shot = lambda n: out and (g.evaluate('__step(3)'), g.screenshot(path=f'{out}/d{no}_{n}.jpg', type='jpeg', quality=84))
    g.evaluate("([s,no,k])=>{const d=G.dunInfo(no);G.pl=null;G.pl=G.testHero(s,Math.round(d.lv[0]+(d.lv[1]-d.lv[0])*.6),G.stylesOf(s)[k].title);G.pl.cleared=no-1;G.pl.pitBest=70;G.save();}", [SINS[(no + 1) % 7], no, no % 2])
    t0 = time.time(); g.evaluate('void G.enterTown()'); B.settle(g, 30000); g.evaluate('void G.startRun(%d,%d)' % (no, dif)); tries = 0; pics = set(); state = None
    while time.time() - t0 < 1800:
        g.wait_for_timeout(120); g.evaluate('__step(1);if(G.cine)G.cine.skip()')
        state = g.evaluate("G.UI.cur==='results'?G.UI.screen.screen:document.getElementById('load').hidden&&G.W&&!G.W.over?'play'+G.W.floor:'wait'")
        if state == 'result': break
        if state == 'dead':
            tries += 1; shot('dead'); 
            if tries > 4: break
            g.evaluate("(()=>{const b=[...document.querySelectorAll('.ah .dead .bt')].find(b=>/อีกครั้ง/.test(b.textContent));if(b)b.click();else G.startRun(%d,%d)})()" % (no, dif)); continue
        if state.startswith('play'):
            g.evaluate('G.botOn=true'); g.evaluate('__play(20)')
            if state not in pics and g.evaluate('!!G.W&&!G.W.over&&G.W.t>15&&G.enemiesIn(G.W,e=>G.dd(e.x,e.z,G.W.player.x,G.W.player.z)<330).length>2||(G.W&&G.W.kind==="boss"&&G.W.t>15)'): pics.add(state); shot(state)
    shot('result'); s = g.evaluate('__seen'); ok = state == 'result' and not g.er; bad += not ok
    if state == 'result':
        g.evaluate("[...document.querySelectorAll('.ah .res .bt')].pop().click()"); ok2 = False
        for _ in range(200):      # the capital of the open world is loaded a moment after the click
            g.wait_for_timeout(100); g.evaluate('__step(1);if(G.cine)G.cine.skip()'); ok2 = g.evaluate("!!G.W&&G.W.kind==='town'&&G.pl.cleared>=%d" % no)
            if ok2: break
        bad += not ok2
        if not ok2: print(f'ดัน {no} กดกลับเมืองแล้วไม่ถึงเมือง')
    print(f"ดัน {no} {'ผ่าน' if ok else 'ไม่ผ่าน ' + str(state)}  ล้ม {tries} ครั้ง  ใช้ {time.time() - t0:.0f} วิ  ฆ่า {s['kill']} ของ {s['loot']} ชิ้นส่วน {s['parts']}  หน้าตา {' '.join(s['look']) or '-'}", *g.er[:4], flush=True)
    for k in s['spot']: seen[k] = seen.get(k, 0) + s['spot'][k]
    g.close_all()
print('จุดที่ใช้: ' + json.dumps(seen, ensure_ascii=False)); print('ผ่านครบ' if not bad else f'ไม่ผ่าน {bad}'); sys.exit(1 if bad else 0)
