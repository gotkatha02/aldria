#!/usr/bin/env python3
"""ตรวจในเบราว์เซอร์จริง: เงาดำไม่ซ้ำ ขนาด ความเร็ว หน้าทดลอง หน้าเลือกตัว และเกมจริง
  python3 game/pets/tools/browser.py [โฟลเดอร์รูป]      ต้องมี: pip install playwright   ใช้ Chrome อื่นได้ด้วย CHROME=ที่อยู่"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tools'))
import browser
ROOT = browser.ROOT; out = sys.argv[1] if len(sys.argv) > 1 else None; bad = 0
if out: os.makedirs(out, exist_ok=True)
def ok(c, t):
    global bad
    if not c: bad += 1; print('  ไม่ผ่าน:', t)
SIL = """()=>{const X=AldriaPets,N=48,shape=(d,rim)=>{const c=document.createElement('canvas');c.width=c.height=240;const g=c.getContext('2d');const K=AldriaMobs.PetKit.ART;X.portrait(g,d.name,0,110,200,1.6,{rim});const a=g.getImageData(0,0,240,240).data,on=(x,y)=>a[(y*240+x)*4+3]>150;let x0=240,x1=0,y0=240,y1=0;for(let y=0;y<240;y++)for(let x=0;x<240;x++)if(on(x,y)){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
const h=(y1-y0+1)/1.6,s=(y1-y0+1)/N,m=new Uint8Array(N*96),cx=(x0+x1)/2;for(let y=0;y<N;y++)for(let x=0;x<96;x++){const px=Math.round(cx+(x-48)*s),py=Math.round(y0+(y+.5)*s);if(px>=0&&px<240&&py<240&&on(px,py))m[y*96+x]=1}return{m,h}};
const L=X.DATA.map(d=>shape(d,false)),P=[];for(let i=0;i<28;i++)for(let j=0;j<i;j++){let a=0,b=0;for(let k=0;k<L[i].m.length;k++){a+=L[i].m[k]&L[j].m[k];b+=L[i].m[k]|L[j].m[k]}P.push([a/b,X.DATA[i].name,X.DATA[j].name])}P.sort((a,b)=>b[0]-a[0]);return{top:P.slice(0,4),h:L.map((q,i)=>[X.DATA[i].name,q.h])}}"""
g = browser.session('file://' + ROOT + '/game/pets/demo/aldria_pets.html', vw=390, vh=844, dpr=2, real=True); g.wait_for_timeout(1500)
r = g.evaluate(SIL); print('  เงาดำที่คล้ายกันสุด:', ' · '.join(f'{a} กับ {b} {k:.2f}' for k, a, b in r['top'])); ok(r['top'][0][0] < 0.86, 'เงาดำคล้ายกันเกินไป'); tall = max(r['h'], key=lambda q: q[1]); print('  ตัวสูงสุด', tall); ok(tall[1] <= 60.5, 'สูงเกินครึ่งตัวผู้เล่น')
t = g.evaluate("""()=>{const X=AldriaPets,c=document.createElement('canvas');c.width=c.height=400;const g=c.getContext('2d'),o=[];for(const d of X.DATA){const p=X.load(d.name),h={x:0,y:0,vx:240,vy:0,hp:1};for(let i=0;i<200;i++){h.x+=4;p.update(1/60,{hero:h});p.draw(g,200,300,2)}const t=performance.now();for(let i=0;i<600;i++){h.x+=4;p.update(1/60,{hero:h});p.draw(g,200,300,2)}g.getImageData(0,0,1,1);o.push((performance.now()-t)/600)}return Math.max(...o)}"""); print(f'  คิดและวาดต่อเฟรม ช้าสุด {t:.3f} ms'); ok(t < 0.5, 'ช้าเกิน 0.5 ms')
if out: g.screenshot(path=out + '/demo_390.png')
g.evaluate("demo.S.pets.on"); g.locator('[data-e=coins]').click(); g.wait_for_timeout(600); g.locator('[data-e=coins]').click(); g.wait_for_timeout(9000); ok(g.evaluate('demo.gold') >= 30, f"คาบเหรียญได้ {g.evaluate('demo.gold')}")
for w, h in [(390, 844), (844, 390), (320, 568), (1280, 760)]:
    g.set_viewport_size({'width': w, 'height': h}); g.wait_for_timeout(300); ok(g.evaluate('document.documentElement.scrollWidth<=innerWidth'), f'{w} ล้นจอ')
g.evaluate("[...document.querySelectorAll('.pets-cell')].find(b=>b.classList.contains('no')).click()"); ok(g.locator('.pets-acts .go').is_enabled(), 'แลกตัวใหม่ไม่ได้'); g.locator('.pets-acts .go').click(); g.locator('.pets-acts .go').click(); ok(g.evaluate("demo.p&&demo.p.name===demo.S.pets.on&&demo.p.d.from==='boss'"), 'แลกแล้วพาไปด้วยไม่ได้')
if out: g.screenshot(path=out + '/demo_1280.png')
for e in g.er[:5]: ok(False, e)
g.close_all()
# เกมจริง: ได้ตัวแรกจากมอน เดินตามในดัน คาบทอง หน้าเลือก และเปิดใหม่แล้วยังอยู่
for name, w, h, touch in [('phone', 844, 390, True), ('computer', 1280, 720, False)]:
    g = browser.session(vw=w, vh=h, touch=touch); g.evaluate("void G.newGame('โทสะ', G.stylesOf('โทสะ')[0].title)"); browser.settle(g); ok(g.evaluate('G.pet.p===null'), 'ตัวใหม่ยังไม่มีสัตว์เลี้ยง')
    g.evaluate("G.pl.inv.pets.luck[1]=499;G.tell('kill',{name:'x',kind:'normal',dungeon:1})"); ok(g.evaluate('!!AldriaPets.current(G.pl.inv)'), 'ตัวแรกไม่มา'); g.evaluate("AldriaPets.gain(G.pl.inv,{name:'หีบสมบัติเดินได้',color:0});AldriaPets.choose(G.pl.inv,'หีบสมบัติเดินได้')"); browser.run(g, 2); g.evaluate('__show(30)'); ok(g.evaluate('G.pet.p&&Math.hypot(G.pet.p.x-G.W.player.x,G.pet.p.y-G.W.player.z)<200'), 'ไม่ตามในเมือง')
    if out: g.screenshot(path=f'{out}/{name}_town.png')
    g.evaluate("G.UI.town('pets')"); g.evaluate('__step(20)'); ok(g.locator('.pets-cell').count() == 28 and g.locator('#town .tabs .on').inner_text() == 'สัตว์เลี้ยง', 'แท็บสัตว์เลี้ยง')
    if out: g.screenshot(path=f'{out}/{name}_page.png')
    ok(g.evaluate("(()=>{const b=document.querySelector('.petbox').getBoundingClientRect();return b.height>200&&document.querySelector('#town').scrollWidth<=innerWidth})()"), 'หน้าเลือกล้น'); g.evaluate("G.UI.town('items')"); ok(g.locator('.pets-cell').count() == 0, 'เปลี่ยนแท็บแล้วยังค้าง'); g.evaluate('G.UI.closePage()')
    g.evaluate('void G.startRun(1,0)'); browser.settle(g, 30000); g.evaluate('G.botOn=true'); browser.run(g, 40, 'W=>G.pet.p.held.length>1&&W.ents.length>6'); g.evaluate('__show(2)')
    if out: g.screenshot(path=f'{out}/{name}_fight.png')
    browser.run(g, 40); print(f"  เกมจริง {name}: คาบมาให้", g.evaluate('G.pet.p.brain.brought'), 'เหรียญ'); ok(g.evaluate('G.pet.p.brain.brought>5'), 'ไม่คาบทองในเกมจริง'); g.evaluate('G.save()'); on = g.evaluate('G.load().inv.pets.on'); ok(on == 'หีบสมบัติเดินได้', 'เซฟไม่ลง')
    for e in g.er[:5]: ok(False, name + ' ' + e)
    g.close_all()
print('ผ่านทุกข้อ' if not bad else f'{bad} ข้อไม่ผ่าน'); sys.exit(1 if bad else 0)
