# ของใช้ร่วมของเครื่องมือชุด 1: ลำดับไฟล์ สีพื้นโซน และการเปิดหน้าใน Chrome แบบไม่มีจอ
import os
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../../..'))          # game/
ZONES = [1, 2, 3]
def src(boxes=True): return ['mobs/src/moves', 'mobs/src/pen', 'mobs/src/fx', 'world/src/mobs', 'world/mobs/roster'] + [f'world/mobs/art_z{z:02d}' for z in ZONES if os.path.exists(f'{R}/world/mobs/art_z{z:02d}.js')] + ['mobs/src/mobs']
FLOOR = {1: ['#93c55f', '#e3c793'], 2: ['#6fa058', '#2f5f5a'], 3: ['#f3e2b0', '#4fc4dc']}
def load(pg):
    pg.set_content('<body style="margin:0"></body>')
    for s in src(): pg.add_script_tag(path=f'{R}/{s}.js')
def launch(p): return p.chromium.launch(args=['--no-sandbox'])
