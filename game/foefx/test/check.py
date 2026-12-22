#!/usr/bin/env python3
"""check.py — เปิดหน้าทดลองในเบราว์เซอร์จริง: python3 game/foefx/test/check.py   (ราว 1 นาที)
1) เล่นครบ 77 ท่า 21 ม็อด 7 กลไกบอส ไม่มีข้อผิดพลาด และเห็นภาพจริงบนจอตอนเตือนกับตอนโดน
2) 30 วงกับลูกยิง 60 ลูก บนพื้นของทั้ง 7 ดัน เวลาโค้ดต่อเฟรมไม่เกิน 3 ms (เครื่องที่มีการ์ดจอ การ์ดจอลงสีให้ เครื่องนี้ไม่มีจึงบอกเวลารวมไว้ด้วย)
3) แปลงเป็นขาวดำแล้วขอบวงยังตัดกับพื้นทุกดัน
ต้องมี: pip install playwright && playwright install chromium"""
import os, subprocess, sys, tempfile
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); page = os.path.join(tempfile.mkdtemp(), 'foefx.html'); subprocess.run(['node', os.path.join(HERE, '../tools/build_demo.js'), page], check=True)
bad = []; ok = 0
def T(name, good, more=''):
    global ok
    if good: ok += 1
    else: bad.append(f'{name}  {more}')
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME') or None); g = b.new_page(viewport={'width': 900, 'height': 400}); er = []; g.on('pageerror', lambda e: er.append(str(e)[:300])); g.on('console', lambda m: er.append(m.text[:300]) if m.type == 'error' else None)
    g.goto('file://' + page); g.wait_for_function('document.documentElement.dataset.ready', timeout=60000); T('หน้าเปิดได้', g.evaluate('document.documentElement.dataset.ready') == '1', g.evaluate('document.documentElement.dataset.ready')); g.evaluate('DEMO.stop();DEMO.R.auto=false')
    # นับพิกเซลที่ต่างจากฉากเดียวกันตอนไม่มีเอฟเฟกต์
    g.evaluate("""()=>{const cv=document.getElementById('cv'),t=document.createElement('canvas');t.width=212;t.height=164;const c=t.getContext('2d',{willReadFrequently:true});window.look=()=>{c.drawImage(cv,0,0,212,164);return c.getImageData(0,0,212,164).data};
      window.diff=()=>{const D=DEMO,fx=D.fx,a=look();fx.ground=fx.top=fx.modBack=fx.modFront=()=>{};fx.actors=()=>[];D.frame(0);for(const n of ['ground','top','actors','modBack','modFront'])delete fx[n];const b=look();let n=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>45)n++;return n}}""")
    for i, m in enumerate(g.evaluate('DEMO.ALL.map(q=>({no:q.no,mon:q.mon,key:q.key,tele:q.tele||0,name:q.name}))')):
        g.evaluate("m=>DEMO.go({tab:'move',no:m.no,mon:m.mon,key:m.key,auto:false})", m); t = max(m['tele'], 0.35); w = 0.1 if m['key'] == 'split' else 0.9 if m['key'] == 'fire_trail' else t * 0.7
        g.evaluate('t=>{const n=Math.max(1,Math.ceil(t*14));DEMO.step(t/n,n)}', w); n1 = g.evaluate('diff()'); g.evaluate('t=>{const n=Math.max(1,Math.ceil(t*14));DEMO.step(t/n,n)}', t - w + 0.16 if t > w else 0.2); n2 = g.evaluate('diff()')
        T(f"{m['mon']} {m['name']} เห็นตอนเตือน", n1 > 60, n1); T(f"{m['mon']} {m['name']} เห็นตอนโดน", n2 > 60, n2)
    for k in g.evaluate('Object.keys(DEMO.F.MOD)'): g.evaluate("k=>DEMO.go({tab:'mod',no:3,mod:k})", k); g.evaluate('DEMO.step(1/15,30)'); n = g.evaluate('diff()'); T('ม็อด ' + k + ' เห็นชัด', n > 40, n)
    for no in range(1, 8): g.evaluate("no=>DEMO.go({tab:'boss',no})", no); g.evaluate('DEMO.step(1/15,28)'); n = g.evaluate('diff()'); T(f'กลไกบอส {no} เห็นชัด', n > 200, n)
    ms = []
    for no in range(1, 8):
        g.evaluate("no=>DEMO.go({tab:'many',no})", no); r = g.evaluate("""()=>{const D=DEMO,fx=D.fx,F=D.F;D.step(1/60,20);let sum=0,all=0;for(let i=0;i<60;i++){fx.update(1/60);while(fx.S.length<60){const a=i*7+fx.S.length;fx.shot({x:D.R.cam.x,y:D.R.cam.y*2,z:40,angle:a,v:200,el:['ไฟ','น้ำ','พิษ'][a%3],life:2})}D.R.g.getImageData(0,0,1,1);const a=performance.now();fx.actors();fx.ground(D.R.g,D.R.ox,D.R.oy,D.R.s);fx.top(D.R.g,D.R.ox,D.R.oy,D.R.s);sum+=performance.now()-a;D.R.g.getImageData(0,0,1,1);all+=performance.now()-a}
          // ขาวดำ: วางวงเดียวบนพื้นเปล่าของดันนี้ แล้วเทียบความสว่างของขอบกับพื้นเดิม
          fx.clear();const g=D.R.g,s=D.R.s;for(let i=0;i<12;i++)D.R.draw({x:D.R.cam.x,y:D.R.cam.y*2+60,dt:0.1,real:0.1,size:0,player:()=>{}});const cx=D.R.cam.x,cy=D.R.cam.y*2,L=d=>0.299*d[0]+0.587*d[1]+0.114*d[2],pts=[];for(let i=0;i<72;i++){const a=i/72*6.283;for(const dr of [-3,-1,0,1,3,5])pts.push([Math.round((cx+Math.cos(a)*(130+dr))*s+D.R.ox),Math.round((cy+Math.sin(a)*(130+dr*1.4))*0.5*s+D.R.oy),i])}
          const rd=()=>{const I=g.getImageData(0,0,D.R.cv.width,D.R.cv.height),o=[];for(const [x,y,i] of pts){const k=(y*I.width+x)*4;(o[i]=o[i]||[]).push(L(I.data.slice(k,k+3)))}return o};const a=rd();fx.warn({shape:'circle',x:cx,y:cy,r:130,dur:9});fx.update(3);fx.ground(g,D.R.ox,D.R.oy,s);const b=rd();const C=b.map((q,i)=>Math.max(...q.map((v,j)=>Math.abs(v-a[i][j])))).sort((x,y)=>x-y);return [sum/60,C[7],C[36],all/60]}"""); ms.append(r[0]); T(f'ขาวดำ ดัน {no}: ขอบวงตัดกับพื้น', r[1] > 34 and r[2] > 60, r); print(f'ดัน {no}: 30 วง 60 ลูก โค้ด {r[0]:.2f} ms ต่อเฟรม (รวมลงสีด้วยซีพียูล้วน {r[3]:.0f} ms)  ขอบวงต่างจากพื้น (ขาวดำ 0-255): จุดแย่สุด 10% {r[1]:.0f}  กลาง {r[2]:.0f}', flush=True)
    T('30 วง 60 ลูก ไม่เกิน 3 ms', sum(ms) / 7 < 3, ms); T('ไม่มีข้อผิดพลาดในหน้า', not er, er[:3]); b.close()
for x in bad[:30]: print('ไม่ผ่าน', x)
print(f'{"ไม่ผ่าน " + str(len(bad)) + " ข้อ  " if bad else ""}ผ่าน {ok} ข้อ'); sys.exit(1 if bad else 0)
