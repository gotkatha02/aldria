# sheet.py OUT phases ids...|all  : contact sheet, one row block per gem
import os,sys,base64,io
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw,ImageFont
out,ph,ids=sys.argv[1],sys.argv[2].split(','),sys.argv[3:]
cols=int(ph.pop()) if ph[-1].isdigit() else 4
import glob
fp=(['/usr/share/fonts/opentype/tlwg/Loma-Bold.otf']+glob.glob('/usr/share/fonts/**/*[Tt]hai*.[ot]tf',recursive=True)+glob.glob('/usr/share/fonts/**/*DejaVuSans.ttf',recursive=True))[0]; ft=ImageFont.truetype(fp,15)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); g=b.new_page(viewport={'width':920,'height':470}); er=[]
    g.on('pageerror',lambda e:er.append(e.stack[:500])); g.on('console',lambda m:er.append(m.text) if m.type=='error' else None)
    g.goto('file://'+os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','aldria_skill_vfx.html'))); g.wait_for_timeout(1500)
    if er: print(er[:2]); 
    if ids[0]=='all': ids=g.evaluate('__vfx.DATA.map(d=>d.id)')
    if ids[0]=='range': ids=['%03d'%i for i in range(int(ids[1]),int(ids[2])+1)]
    ims=[]; mv=0; bad=[]
    for i in ids:
        for f in ph:
            try: u=g.evaluate("([i,t])=>{const s=__vfx.seek(i,isNaN(t)?t:+t),d=__vfx.DATA.find(x=>x.id===i);return[document.getElementById('cv').toDataURL('image/jpeg',.9),s,d?d.name:'คอมโบธาตุ']}",[i,f])
            except Exception as e: bad.append((i,f,str(e)[:300])); continue
            mv=max(mv,u[1][1]); m=Image.open(io.BytesIO(base64.b64decode(u[0].split(',')[1]))).convert('RGB'); W,H=m.size; m=m.crop((0,int(H*.10),W,H)); ImageDraw.Draw(m).text((5,2),f'{i} {u[2]} {f}',fill='white',font=ft); ims.append(m)
    print(len(ims),'max verts',mv,'errors',er[:2],bad[:3],len(bad))
    if ims:
        W,H=ims[0].size; c=Image.new('RGB',(W*cols,H*((len(ims)+cols-1)//cols)))
        for k,m in enumerate(ims): c.paste(m,(k%cols*W,k//cols*H))
        c.save(out,quality=88); print(c.size)
    b.close()
