#!/usr/bin/env python3
# build.py — เกมทั้งไฟล์ + แผงลองฟ้า (เลื่อนเวลา เลือกอากาศ)   python3 game/world/sky/demo/build.py [ไฟล์ปลายทาง]
import subprocess, sys, pathlib
here = pathlib.Path(__file__).resolve().parent; root = here.parents[3]; out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else here / 'aldria_sky.html')
subprocess.run([sys.executable, str(root / 'game/tools/assemble.py'), str(out)], check=True)
t = out.read_text(encoding='utf8'); i = t.rindex('</body>') if '</body>' in t else len(t); out.write_text(t[:i] + '<script>addEventListener("DOMContentLoaded",()=>{' + (here / 'lab.js').read_text(encoding='utf8') + '});</script>\n' + t[i:], encoding='utf8'); print(out)
