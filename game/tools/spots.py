#!/usr/bin/env python3
"""spots.py — every kind of chest, shrine and event, started in the real page on a phone's screen and left to run its course.
  python3 game/tools/spots.py [picture folder]"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__)); import browser as B
out = sys.argv[1] if len(sys.argv) > 1 else None
if out: os.makedirs(out, exist_ok=True)
FIND = """()=>{const A=AldriaMaps,want={},all=['chest','shrine','event'],C=A.CONFIG||A.C;for(const k in C.CHESTS)want['chest '+k]=0;for(const k in C.SHRINES)want['shrine '+k]=0;for(const k in C.EVENTS)want['event '+k]=0;
for(let s=1;s<400&&Object.values(want).some(v=>!v);s++){const no=1+s%7,m=A.generate({dungeon:no,floor:1+s%3,seed:s+':'+no,level:20});for(const q of m.spots){const k=q.type+' '+q.kind;if(want[k]===0)want[k]=[no,1+s%3,s]}}return want}"""
g = B.session(); found = g.evaluate(FIND); bad = 0
g.evaluate("window.__D=Date.now;G.pl=null;G.pl=G.testHero('โทสะ',30,G.stylesOf('โทสะ')[0].title);G.pl.cleared=6;G.save()")
for k, at in found.items():
    if not at: print('ไม่เจอในแมพ', k); bad += 1; continue
    typ, kind = k.split(' '); g.evaluate("([no,f,s])=>{Date.now=()=>s;void G.jumpTo(no,f)}", at); B.settle(g, 30000); g.evaluate('Date.now=__D')
    ok = g.evaluate("([t,k])=>{const W=G.W,s=W.map.spots.find(q=>q.type===t&&q.kind===k&&!q.state);if(!s)return 'ไม่มีจุด';G.botOn=false;G.hurtPlayer=()=>{};const p=W.player,c=G.freeSpot(W,s.x,s.y,12,{x:s.x,z:s.y});p.x=c.x;p.z=c.z;G.stageR.cam.set=false;__step(8);const u=G.UI.screen.st.use;if(!u)return 'ไม่มีปุ่ม';G.UI.use();G.botOn=true;return u.label}", [typ, kind])
    B.run(g, 6); g.evaluate('__step(3)')
    if out: g.screenshot(path=f'{out}/{typ}_{kind}.jpg', type='jpeg', quality=82)
    B.run(g, 50, "W=>W.map.spots.some(q=>q.type==='%s'&&q.kind==='%s'&&q.state==='done')" % (typ, kind)); st = g.evaluate("([t,k])=>{const s=G.W&&G.W.map.spots.find(q=>q.type===t&&q.kind===k&&q.state);return s?s.state:'-'}", [typ, kind])
    good = st != '-' and not str(ok).startswith('ไม่มี') and not g.er; bad += not good; print('ผ่าน  ' if good else 'ไม่ผ่าน', k, '·', ok, '·', st, *g.er[:2], flush=True); g.er.clear()
g.close_all(); print('ครบทุกแบบ' if not bad else f'ไม่ผ่าน {bad}'); sys.exit(1 if bad else 0)
