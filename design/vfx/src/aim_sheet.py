"""ภาพรวมเจม × ทิศ สำหรับไล่ดูด้วยตา: python3 design/vfx/src/aim_sheet.py OUT.jpg fly,hit 0,6,3 001 002 ...   (all = ครบ 230, a-b = ช่วง)
ทิศ 0 ขวา 2 ลง 3 ซ้ายล่าง 6 ขึ้น  แถวละหนึ่งเจม"""
import sys, os, io, base64, glob
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw, ImageFont
out, ph, ds, ids = sys.argv[1], sys.argv[2].split(','), sys.argv[3].split(','), sys.argv[4:]
if ids[0] == 'all': ids = ['001-230']
ids = [j for i in ids for j in (['%03d' % k for k in range(int(i.split('-')[0]), int(i.split('-')[1]) + 1)] if '-' in i else [i])]
fonts = glob.glob('/usr/share/fonts/**/*[Tt]hai*.[ot]tf', recursive=True) + glob.glob('/usr/share/fonts/**/*DejaVuSans.ttf', recursive=True)
WIDE = os.environ.get('WIDE'); S = float(os.environ.get('SIZE', '1')); ft = ImageFont.truetype(fonts[0], max(11, int(15 * S))) if fonts else None
C = (int(286 * S), int(280 * S)); cols = int(os.environ.get('COLS', '2'))
with sync_playwright() as p:
    exe = next((e for e in ('/usr/bin/google-chrome', '/usr/bin/chromium') if os.path.exists(e)), None)
    b = p.chromium.launch(executable_path=exe, args=['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    g = b.new_page(viewport={'width': 900, 'height': 750}); er = []; g.on('pageerror', lambda e: er.append(str(e)[:300]))
    g.goto('file://' + os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'aim_test.html'))); g.wait_for_function('window.TEST'); n = len(ph) * len(ds)
    rows = -(-len(ids) // cols); W = C[0] * n * cols; sheet = Image.new('RGB', (W, C[1] * rows))
    if os.environ.get('MAP'): g.evaluate('m=>TEST.setMap(m)', int(os.environ['MAP']))
    for i, d in enumerate(ids):
        for j, (f, a) in enumerate((f, a) for f in ph for a in ds):
            u = g.evaluate("([i,d,f])=>{const n=TEST.shot(i,+d,f);return[document.getElementById('cv').toDataURL('image/jpeg',.9),n]}", [d, a, f])
            m = Image.open(io.BytesIO(base64.b64decode(u[0].split(',')[1]))).convert('RGB'); w, h = m.size; m = m.crop((int(w * .05), 0, int(w * .95), int(h * .98)) if WIDE else (int(w * .16), int(h * .08), int(w * .84), int(h * .88))).resize(C)
            if j == 0: ImageDraw.Draw(m).text((4, 2), f'{d} {u[1][0]} [{u[1][1]}]', fill='white', font=ft, stroke_width=2, stroke_fill='black')
            sheet.paste(m, ((i % cols * n + j) * C[0], i // cols * C[1]))
    sheet.save(out, quality=int(os.environ.get('Q', '86'))); print(out, sheet.size, 'errors', er[:3]); b.close()
