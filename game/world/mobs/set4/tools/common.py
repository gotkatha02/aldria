# ใช้ร่วมกันในเครื่องมือของชุดนี้: รายชื่อไฟล์ที่ต้องโหลดตามลำดับ และตัวเปิดเบราว์เซอร์
import os, shutil
HERE = os.path.dirname(os.path.abspath(__file__)); SET = os.path.dirname(HERE); MOBS = os.path.dirname(SET); GAME = os.path.abspath(os.path.join(MOBS, '../..'))
ZONES = [10, 11, 12]
def scripts(boxes=True):
    core = os.path.join(GAME, 'mobs/src'); out = [f'{core}/{n}.js' for n in ('data', 'moves', 'pen', 'fx')] + [f'{GAME}/world/src/mobs.js', f'{MOBS}/roster.js']
    return out + [f'{MOBS}/art_z{z}.js' for z in ZONES if os.path.exists(f'{MOBS}/art_z{z}.js')] + [f'{core}/mobs.js']
def launch(p):
    try: return p.chromium.launch()
    except Exception: return p.chromium.launch(executable_path=os.environ.get('CHROME') or shutil.which('google-chrome') or shutil.which('chromium'))
