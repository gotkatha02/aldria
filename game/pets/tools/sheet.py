#!/usr/bin/env python3
"""ภาพรวมสัตว์เลี้ยงไว้ตรวจด้วยตา
  python3 game/pets/tools/sheet.py all out.png       28 ตัว แถวละดัน
  python3 game/pets/tools/sheet.py back|colors|black out.png     เห็นหลัง / 3 สี / เงาดำ
  python3 game/pets/tools/sheet.py moves:<ดัน> out.png           ทุกท่าของดันนั้น          ใช้ Chrome อื่นได้ด้วย CHROME=ที่อยู่"""
import os, sys
from playwright.sync_api import sync_playwright
G = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); mode, out = sys.argv[1], sys.argv[2]
S = [f'mobs/src/{f}.js' for f in ('data', 'moves', 'pen')] + [f'pets/src/{f}.js' for f in ('data', 'art1', 'art2', 'pets')]
JS = '''mode=>{const X=AldriaPets,FL=['#cfa766','#9aa58c','#b99a74','#8d8478','#8f86a0','#b98a88','#9aa3cc'],cv=document.createElement('canvas');document.body.append(cv);const g=cv.getContext('2d'),T=(t,x,y,z,c)=>{g.fillStyle=c||'#21161f';g.font=(z||17)+'px "Noto Sans Thai",sans-serif';g.textAlign='center';g.fillText(t,x,y)};
if(mode.startsWith('moves')){const no=+mode.slice(6),P=X.DATA.filter(d=>d.no===no),C=[['idle',.1],['walk',.15],['walk',.4],['walk',.65],['walk',.9],['habit',.1],['habit',.3],['habit',.5],['habit',.7],['habit',.9],['cheer',.2],['worry',.2],['sad',.3],['wave',.3],['nap',.2]];cv.width=C.length*150;cv.height=P.length*2*170;g.fillStyle=FL[no-1];g.fillRect(0,0,cv.width,cv.height);P.forEach((d,r)=>[1,-1].forEach((v,b)=>C.forEach(([c,f],i)=>{X.portrait(g,d.name,0,i*150+70,(r*2+b)*170+140,1.6,{clip:c,f,view:v});if(!r&&v>0)T(c+' '+f,i*150+75,16,13)})));return}
if(mode==='colors'){cv.width=1680;cv.height=7*190;X.DATA.forEach((d,i)=>{const r=d.no-1,x=(i%4)*420;g.fillStyle=FL[r];g.fillRect(x,r*190,420,190);for(let k=0;k<3;k++){X.portrait(g,d.name,k,x+75+k*135,r*190+150,1.75);T(d.colors[k][0],x+75+k*135,r*190+180,13)}});return}
const cw=300,ch=250;cv.width=4*cw;cv.height=7*ch;X.DATA.forEach((d,i)=>{const r=d.no-1,x=(i%4)*cw,y=r*ch;g.fillStyle=mode==='black'?'#f4efe6':FL[r];g.fillRect(x,y,cw,ch);g.fillStyle='rgba(25,12,30,.28)';g.beginPath();g.ellipse(x+cw/2,y+194,58,19,0,0,7);g.fill();X.portrait(g,d.name,0,x+cw/2-6,y+194,2.55,{view:mode==='back'?-1:1});if(mode!=='black')T(d.name,x+cw/2,y+236,18)});
if(mode==='black'){const q=g.getImageData(0,0,cv.width,cv.height),a=q.data;for(let i=0;i<a.length;i+=4){const w=Math.abs(a[i]-244)+Math.abs(a[i+1]-239)+Math.abs(a[i+2]-230)<6;a[i]=a[i+1]=a[i+2]=w?244:20}g.putImageData(q,0,0)}}'''
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME') or None); g = b.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e))); g.set_content('<body style="margin:0"></body>')
    for s in S: g.add_script_tag(path=os.path.join(G, s))
    g.evaluate(JS, mode); g.locator('canvas').screenshot(path=out); b.close(); print(out, er)
