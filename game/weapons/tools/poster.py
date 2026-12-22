#!/usr/bin/env python3
"""ภาพรวมพร้อมชื่อ: python3 game/weapons/tools/poster.py ดาบ out.png [คอลัมน์] [หัวเรื่อง]   ต้องมี playwright กับ Chrome"""
import sys, os, json, subprocess, base64, tempfile
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.abspath(__file__)); kind, out = sys.argv[1], sys.argv[2]; n = int(sys.argv[3]) if len(sys.argv) > 3 else 10; px = 150; tmp = tempfile.mktemp('.png')
subprocess.run(['node', os.path.join(D, 'sheet.js'), kind, tmp, f'--px={px}', f'--n={n}'], check=True, stdout=subprocess.DEVNULL); names = json.loads(subprocess.run(['node', '-e', f'process.stdout.write(JSON.stringify(require({json.dumps(os.path.join(D, "sheet.js"))}).names({json.dumps(kind)})))'], capture_output=True, text=True).stdout)
F = os.path.join(D, '../../scenes/demo/fonts'); face = ''.join("@font-face{font-family:Mitr;font-weight:%d;src:url(data:font/woff2;base64,%s);unicode-range:%s}" % (w, base64.b64encode(open(f'{F}/mitr-{s}-{w}-normal.woff2', 'rb').read()).decode(), r) for w in (500, 600) for s, r in (('thai', 'U+0E01-0E5B'), ('latin', 'U+0000-00FF')))
img = base64.b64encode(open(tmp, 'rb').read()).decode(); c = px + 6
html = f'<meta charset=utf-8><style>{face}body{{margin:0;background:#f4ead4;color:#33232d;font:500 14px/1.25 Mitr;width:{c*n+24}px;padding:14px 12px;box-sizing:border-box}}h1{{font-size:26px;font-weight:600;margin:0 0 8px}}main{{display:grid;grid-template-columns:repeat({n},{c}px);row-gap:6px}}i{{display:block;width:{c}px;height:{c}px;background:url(data:image/png;base64,{img})}}p{{margin:0;text-align:center;padding:0 4px;min-height:36px}}</style><h1>{sys.argv[4] if len(sys.argv) > 4 else kind + " " + str(len(names)) + " ชื่อ"}</h1><main>' + ''.join(f'<div><i style="background-position:-{i%n*c}px -{i//n*c}px"></i><p>{x}</p></div>' for i, x in enumerate(names)) + '</main>'
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome')); g = b.new_page(viewport={'width': c * n + 24, 'height': 800}); g.set_content(html); g.evaluate('document.fonts.ready'); g.wait_for_timeout(300); g.screenshot(path=out, full_page=True); b.close()
print(out)
