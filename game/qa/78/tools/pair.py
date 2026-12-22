#!/usr/bin/env python3
# pair.py out.jpg "คำก่อน" before.jpg "คำหลัง" after.jpg [ความกว้างต่อรูป] : ภาพก่อนกับหลังคู่กัน
import sys
from PIL import Image, ImageDraw, ImageFont
o,a,fa,b,fb=sys.argv[1:6]; w=int(sys.argv[6]) if len(sys.argv)>6 else 640
import glob
F='/usr/share/fonts/opentype/tlwg/Loma-Bold.otf'
f=ImageFont.truetype(F,20)
I=[Image.open(x).convert('RGB') for x in (fa,fb)]; I=[i.resize((w,round(i.height*w/i.width)),Image.LANCZOS) for i in I]; h=max(i.height for i in I)
c=Image.new('RGB',(w*2+12,h+34),(20,16,26)); d=ImageDraw.Draw(c)
for k,(t,i) in enumerate(zip((a,b),I)): c.paste(i,(k*(w+12),34)); d.text((k*(w+12)+8,5),t,font=f,fill=(255,224,138) if k else (255,170,150))
c.save(o,quality=84); print(o,c.size,F)
