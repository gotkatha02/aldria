#!/usr/bin/env python3
"""ตรวจในเบราว์เซอร์จริง: ตัววาดเร็วได้ภาพเดิม หน้าทดลอง และเกมจริง (คอก จูง ขี่ โดนตี สกิล ดัน เซฟ)
  python3 game/mounts/tools/browser.py [โฟลเดอร์รูป]     ต้องมี playwright  ใช้ Chrome อื่นด้วย CHROME=ที่อยู่
  ใบ 33 ยังไม่รวม เกมจริงจึงยังไม่มีทุ่ง ข้อขี่ใช้แมพดัน 1 ที่ติดป้าย world ให้ชั่วคราว"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tools'))
import browser
ROOT = browser.ROOT; out = sys.argv[1] if len(sys.argv) > 1 else None; bad = 0
if out: os.makedirs(out, exist_ok=True)
def ok(c, t):
    global bad
    if not c: bad += 1; print('  ไม่ผ่าน:', t)
g = browser.session('file://' + ROOT + '/game/mounts/demo/aldria_mounts.html', vw=390, vh=844, dpr=2, real=True); g.wait_for_timeout(1500); g.evaluate('window.HOLD=1')
r = g.evaluate("""()=>{const H=AldriaHeroes,X=AldriaMounts,R=H.renderer();if(R.soft)return null;let top=[0];for(const d of X.DATA){const h=new (H.Base||H.Hero)({sin:'โทสะ'}),m=X.make(d.id,{seed:1});m.ride(h,{now:true});h.play('run',{speed:380});for(let i=0;i<9;i++)h.update(1/60,300,200);const M=h.build(h.pose()),grab=r=>{const c=document.createElement('canvas');c.width=r.w;c.height=r.h;const q=c.getContext('2d');q.drawImage(r.cv,r.sx,r.sy,r.w,r.h,0,0,r.w,r.h);return q.getImageData(0,0,r.w,r.h).data},a=grab(R.render(M,h.pal,2.6,h.amb())),b=grab(X.render(R,M,h.pal,2.6,h.amb()));let n=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])+Math.abs(a[i+3]-b[i+3])>6)n++;const q=n*4/a.length;if(q>top[0])top=[q,d.name]}return[...top,!!R.noFast]}""")
print('  ตัววาดเร็วต่างจากเดิมมากสุด', r); ok(r is None or (r[0] < 0.004 and not r[2]), 'ตัววาดเร็วภาพเพี้ยนหรือใช้ไม่ได้')
g.evaluate("window.HOLD=0;document.getElementById('stable').click()"); g.wait_for_timeout(900); ok(g.locator('.mnt-cell').count() == 16, 'คอกไม่ครบ')
for w, h in [(390, 844), (844, 390), (320, 568), (1280, 760)]:
    g.set_viewport_size({'width': w, 'height': h}); g.wait_for_timeout(250); ok(g.evaluate('document.documentElement.scrollWidth<=innerWidth&&document.getElementById("yard").scrollWidth<=innerWidth'), f'{w} ล้นจอ')
    if out: g.screenshot(path=f'{out}/stable_{w}.png')
g.locator('.mnt-name input').fill('ทดสอบ'); g.locator('.mnt-name input').press('Enter'); g.wait_for_timeout(200); ok(g.evaluate("AldriaMounts.rules.current(demo.S).name") == 'ทดสอบ' , 'ตั้งชื่อ'); g.locator('.mnt-tack button').nth(5).click(); ok(g.evaluate("AldriaMounts.rules.current(demo.S).tack") == 'pink', 'สีอาน'); g.get_by_text('ลองขี่').click(); g.wait_for_timeout(400); g.locator('#shut').click(); g.locator('#ride').click(); g.wait_for_timeout(900); ok(g.evaluate('!!demo.hero.mount'), 'ขึ้นขี่ในหน้าทดลอง'); g.locator('#hit').click(); ok(g.evaluate('!demo.hero.mount'), 'โดนตีแล้วไม่ลง')
for e in g.er[:5]: ok(False, 'หน้าทดลอง ' + e)
g.close_all()
R = 'AldriaMounts.rules'
INK = "[...document.querySelectorAll('.mnt-cell canvas')].every(c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>240)n++;return n>d.length/4*.06})"      # มีตัวอยู่ในรูป ไม่ใช่แค่เงา
for name, w, h, touch in [('phone', 844, 390, True), ('upright', 390, 760, True), ('computer', 1280, 720, False)]:
    g = browser.session(vw=w, vh=h, touch=touch); g.evaluate(f"G.upright({'true' if name == 'upright' else 'false'})"); g.evaluate("void G.newGame('โทสะ', G.stylesOf('โทสะ')[0].title)"); browser.settle(g); g.evaluate('__step(10)'); ok(g.evaluate("(()=>{const b=document.getElementById('rideBtn');return !b||b.hidden})()"), 'ยังไม่มีสัตว์แต่ปุ่มขึ้น')
    g.evaluate("G.pl.inv.gold=600;G.UI.town('mounts')"); g.evaluate('__step(10)'); ok(g.locator('#town .tabs .on').inner_text() == 'คอกสัตว์' and g.locator('.mnt-cell').count() == 16, 'แท็บคอกสัตว์')
    if out: g.screenshot(path=f'{out}/{name}_tab.png')
    ok(g.evaluate(INK), 'รูปย่อในคอกว่าง')
    ok(g.evaluate("document.querySelector('#town').scrollWidth<=innerWidth"), 'คอกในเกมล้น'); g.evaluate("document.querySelector('.mnt-acts .go').click()"); ok(g.evaluate(f'{R}.current(G.pl.inv).id') == 'starhorse' and g.evaluate('G.pl.inv.gold') == 100, 'ซื้อในเกม'); g.evaluate("G.UI.town('items')"); ok(g.locator('.mnt-cell').count() == 0, 'แท็บค้าง'); g.evaluate("G.UI.town('pets')"); g.evaluate("G.UI.town('mounts')"); g.evaluate('G.UI.closePage()'); g.evaluate('__step(6)')
    g.evaluate("document.getElementById('rideBtn').click()"); g.evaluate('__step(5)'); g.evaluate("G.input.keys.add('R')"); browser.run(g, 1.2); g.evaluate("G.input.keys.delete('R')"); g.evaluate('__step(20)'); ok(g.evaluate('!!G.mount.lead&&!G.mount.on'), 'จูงในเมือง')
    if out: g.screenshot(path=f'{out}/{name}_town.png')
    ok(g.evaluate("(()=>{const a=document.getElementById('rideBtn').getBoundingClientRect();return ![...document.querySelectorAll('#hud button')].some(b=>{const q=b.getBoundingClientRect();return q.width&&q.left<a.right&&q.right>a.left&&q.top<a.bottom&&q.bottom>a.top})})()"), 'ปุ่มขี่ทับปุ่มอื่นในเมือง')
    g.evaluate("window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyR'}))"); g.evaluate('__step(4)'); ok(g.evaluate('!G.mount.lead'), 'ส่งกลับคอก')
    g.evaluate('void G.startRun(1,0)'); browser.settle(g, 30000); g.evaluate('__step(4)'); g.evaluate("G.mount.toggle(G.W)"); ok(g.evaluate('!G.mount.on'), 'ในดันต้องขี่ไม่ได้'); g.evaluate('__step(3)'); ok(g.evaluate("document.getElementById('rideBtn').hidden"), 'ในดันปุ่มต้องซ่อน')
    # ทุ่งจำลอง
    g.evaluate("G.W.map.world=true;G.W.ents.length=0;G.W.player.lastHurt=-99;G.W.player.auto=false"); sp = "(()=>{const p=G.W.player;return Math.hypot(p.vx,p.vz)})()"
    go = "(()=>{const p=G.W.player,A=AldriaMaps;let b=['R',0];for(const [k,x,y] of [['R',1,0],['L',-1,0],['U',0,-1],['D',0,1]]){let d=0;while(d<900&&A.walkable(G.W.map,p.x+x*d,p.z+y*d,24))d+=20;if(d>b[1])b=[k,d]}return b[0]})()"
    k = g.evaluate(go); g.evaluate(f"G.input.keys.add('{k}')"); g.evaluate('for(let i=0;i<24;i++){G.W.ents.length=0;G.W.player.sprint=0.8;__step(1)}'); v0 = g.evaluate(sp); g.evaluate("G.input.keys.clear();document.getElementById('rideBtn').click()"); g.evaluate('for(let i=0;i<45;i++){G.W.ents.length=0;__step(1)}'); ok(g.evaluate('G.mount.on&&G.mount.m.up===1'), 'ขึ้นขี่ในทุ่ง')
    k = g.evaluate(go); g.evaluate(f"G.input.keys.add('{k}')"); g.evaluate('for(let i=0;i<24;i++){G.W.ents.length=0;G.W.player.sprint=0.8;__step(1)}'); v1 = g.evaluate(sp); ok(abs(v1 / max(1, v0) - 1.6) < 0.03, f'ความเร็ว {v0:.0f} -> {v1:.0f}')
    if out: g.screenshot(path=f'{out}/{name}_ride.png')
    ok(g.evaluate("(()=>{const a=document.getElementById('rideBtn').getBoundingClientRect();return ![...document.querySelectorAll('#hud button')].some(b=>{const q=b.getBoundingClientRect();return q.width&&q.left<a.right&&q.right>a.left&&q.top<a.bottom&&q.bottom>a.top})})()"), 'ปุ่มขี่ทับปุ่มสกิล')
    g.evaluate("G.input.keys.clear();G.setThrift?G.setThrift(true):0;G.thrift=true;__step(6)"); ok(g.evaluate('G.mount.on') and not g.er, 'โหมดเครื่องช้า')
    if out: g.screenshot(path=f'{out}/{name}_thrift.png')
    g.evaluate("G.thrift=false;G.W.player.lastHurt=G.W.t;__step(2)"); ok(g.evaluate('!G.mount.on'), 'โดนตีแล้วไม่ลง'); g.evaluate('G.mount.toggle(G.W)'); ok(g.evaluate('!G.mount.on'), 'เพิ่งโดนตีต้องขึ้นไม่ได้'); g.evaluate('for(let i=0;i<110;i++){G.W.ents.length=0;__step(1)}'); g.evaluate('G.mount.toggle(G.W);__step(3)'); ok(g.evaluate('G.mount.on'), 'ขึ้นใหม่'); g.evaluate('G.input.skill=0;__step(1)'); ok(g.evaluate('!G.mount.on'), 'กดสกิลแล้วไม่ลง'); g.evaluate('__step(40)')
    g.evaluate('G.save()'); ok(g.evaluate('G.load().inv.mounts.on') == 'starhorse', 'เซฟไม่ลง'); print(f'  เกมจริง {name}: {v0:.0f} -> {v1:.0f} ต่อวินาที')
    for e in g.er[:5]: ok(False, name + ' ' + e)
    g.close_all()
print('ผ่านทุกข้อ' if not bad else f'{bad} ข้อไม่ผ่าน'); sys.exit(1 if bad else 0)
