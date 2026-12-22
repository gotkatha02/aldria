#!/usr/bin/env python3
"""perf.py — frames per second of real fights: a computer window at full speed and a phone with the CPU slowed four times.
  python3 game/tools/perf.py [dungeon] [level] [seconds]"""
import sys, json, os
sys.path.insert(0, os.path.dirname(__file__)); import browser as B
no, lv, secs = [int(x) for x in (sys.argv[1:4] + ['1', '6', '16'][len(sys.argv[1:4]):])]
MEASURE = """async s=>{const F=[],D=G.drawWorld,T=G.tickFight,V=[0,0,0];G.drawWorld=(...a)=>{const t=performance.now();D(...a);V[0]+=performance.now()-t};G.tickFight=d=>{const t=performance.now();T(d);V[1]+=performance.now()-t};
let last=performance.now(),peak=0,t0=last;await new Promise(r=>{const f=n=>{F.push(n-last);last=n;if(G.W)peak=Math.max(peak,G.W.ents.length);n-t0<s*1000?requestAnimationFrame(f):r()};requestAnimationFrame(f)});G.drawWorld=D;G.tickFight=T;F.shift();const S=F.slice().sort((a,b)=>a-b),sum=F.reduce((a,b)=>a+b,0);
return {fps:+(1000*F.length/sum).toFixed(1),p95:+S[Math.floor(S.length*.95)].toFixed(0),worst:+S[S.length-1].toFixed(0),draw:+(V[0]/F.length).toFixed(1),rules:+(V[1]/F.length).toFixed(1),peak,quality:G.stageR&&G.stageR.quality,kills:G.W.kills,px:G.stageR.cv.width+'x'+G.stageR.cv.height}}"""
for name, vw, vh, dpr, touch, slow in [('computer', 1280, 720, 1, False, 1), ('phone CPU/4', 844, 390, 2, True, 4)]:
    g = B.session(vw=vw, vh=vh, dpr=dpr, touch=touch, real=True)
    g.evaluate("([s,L,no])=>{G.pl=G.testHero(s,L,G.stylesOf(s)[0].title);G.pl.cleared=no-1;}", ['โทสะ', lv, no])
    g.evaluate(f'void G.jumpTo({no},1)'); B.settle(g, 60000)
    if slow > 1: g.context.new_cdp_session(g).send('Emulation.setCPUThrottlingRate', {'rate': slow})
    g.evaluate('G.botOn=true;G.botSpots=false'); g.wait_for_timeout(3000)
    print(name, json.dumps(g.evaluate(MEASURE, secs)), g.er[:2]); g.close_all()
