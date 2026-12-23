# pairs.py โฟลเดอร์ภาพ โฟลเดอร์ปลายทาง — ต่อภาพ <เลข>_a.jpg กับ <เลข>_b.jpg เป็นคู่ พร้อมป้าย ก่อน/หลัง
import sys, os, glob
from PIL import Image, ImageDraw, ImageFont
src, out = sys.argv[1:3]; os.makedirs(out, exist_ok=True); here = os.path.dirname(os.path.abspath(__file__)); fonts = glob.glob('/usr/share/fonts/**/Loma-Bold.otf', recursive=True) + [f for f in glob.glob(os.path.join(here, '../../../**/*.ttf'), recursive=True) if 'itti' in f or 'anit' in f or 'rompt' in f] + glob.glob('/usr/share/fonts/**/*hai*.ttf', recursive=True) + glob.glob('/usr/share/fonts/**/*oto*hai*.ttf', recursive=True) + glob.glob('/usr/share/fonts/**/*.ttf', recursive=True)
font = ImageFont.truetype(fonts[0], 20) if fonts else ImageFont.load_default()
for a in sorted(glob.glob(os.path.join(src, '*_a.jpg'))):
    b = a[:-6] + '_b.jpg'
    if not os.path.exists(b): continue
    A, B = Image.open(a).convert('RGB'), Image.open(b).convert('RGB'); w = 640 if A.width > A.height else 330
    A, B = [i.resize((w, round(i.height * w / i.width)), Image.LANCZOS) for i in (A, B)]; H = max(A.height, B.height); im = Image.new('RGB', (w * 2 + 12, H + 32), '#1b1020'); d = ImageDraw.Draw(im)
    for i, (p, t, c) in enumerate(((A, 'ก่อน', '#ff9a86'), (B, 'หลัง', '#8fdc7a'))): im.paste(p, (i * (w + 12), 32)); d.text((i * (w + 12) + 10, 2), t, font=font, fill=c)
    n = os.path.join(out, os.path.basename(a)[:-6] + '.jpg'); im.save(n, quality=80); print(n, im.size, os.path.getsize(n) // 1024, 'KB')
