# sheet.py out.jpg cols width files...  รวมภาพเป็นแผ่นเดียว
import sys, os
from PIL import Image, ImageDraw, ImageFont
FT = ImageFont.truetype('/usr/share/fonts/opentype/tlwg/Loma-Bold.otf', 13)
out, cols, w = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); fs = sys.argv[4:]
ims = [Image.open(f).convert('RGB') for f in fs]; hs = [round(i.height * w / i.width) for i in ims]; h = max(hs); rows = -(-len(ims) // cols)
o = Image.new('RGB', (cols * (w + 4), rows * (h + 20)), (20, 20, 24)); d = ImageDraw.Draw(o)
for k, i in enumerate(ims):
    x, y = (k % cols) * (w + 4), (k // cols) * (h + 20); o.paste(i.resize((w, hs[k]), Image.LANCZOS), (x, y + 18)); d.text((x + 3, y + 1), os.path.basename(fs[k])[:-4], font=FT, fill=(255, 230, 150))
o.save(out, quality=88); print(o.size)
