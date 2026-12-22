# look.py: quick contact sheets while modelling
import subprocess, math, numpy as np, sys
from PIL import Image
import os
HERE = os.path.dirname(os.path.abspath(__file__)); WEB = HERE + '/../web'
from model import *
import weapons as wp
W, H, OX, OY = 208, 208, 104, 150
RAMP = {0:('#5a2a2a','#b56a52','#e09a78','#f6c4a0','#ffdcc0','#fff0de'),2:('#2a1410','#5a2a1c','#8a4426','#b9652f','#dd8e45','#f6bf74'),3:('#33101c','#6a1a2a','#9c2838','#c83e44','#e2625a','#f49a86'),4:('#23283c','#4a5470','#74809c','#a2aec4','#d0d8e6','#ffffff'),5:('#4a2a10','#8a5418','#c08428','#e8b440','#fbdc78','#fff6c8'),6:('#17162a','#2a2a46','#3c3d60','#52557c','#6e739a','#9298ba'),7:('#24130e','#4a2a1c','#6e4228','#94603a','#b98454','#dcae7c'),8:('#1c0c1c','#461428','#701e34','#98303e','#ba4c50','#d87a70'),9:('#4a4458','#8a86a0','#b8b4c8','#dcd8e4','#f2f0f4','#ffffff'),10:('#262a40','#5a6684','#8c9ab8','#c0cce0','#e8eef8','#ffffff'),11:('#4a1010','#a01c1c','#e03030','#ff6a4a','#ffb080','#fff0d0'),12:('#20140f','#42281c','#5e3c2a','#7c543a','#9c7250','#c09a74')}
RAMP.update({13:('#2a1a16','#4e3226','#6e4a34','#926848','#b48a60','#d6b286'),15:('#2c3042','#50566c','#757c92','#9aa1b4','#bfc5d2','#e2e6ee')})
PAL = {m: np.array([[int(h[i:i+2], 16) for i in (1, 3, 5)] for h in r], np.uint8) for m, r in RAMP.items()}
def render(frames):
    write(frames, '/tmp/p.bin'); subprocess.run([HERE + '/render', '/tmp/p.bin', '/tmp/o.bin', str(W), str(H), str(OX), str(OY)], check=True); return np.fromfile('/tmp/o.bin', np.uint8).reshape(len(frames), H, W, 4)
def comp(layers, fp=None):
    img = np.zeros((H, W, 4), np.uint8); dep = np.full((H, W), 999)
    for n, a in enumerate(layers):
        z = a[..., 2].astype(int); on = (a[..., 3] > 0) & (z < dep + 0)
        for m in PAL: k = on & (a[..., 0] == m + 1); img[k, :3] = PAL[m][a[k, 1]]
        img[on, 3] = 255; dep[on] = z[on]
        if n == 1 and fp: eyes(img, (None, a), fp)
    return img
DIRS = [180, 225, 270, 315, 0, 45, 90, 135]
def person(P, face, sex, style, wid='sword', name='stand', i=0):          # someone in a base move, weapon put away
    P = {**P, 'sx': sex}; M = Model(face, P['fall']); neck, hands, U, B = body(M, P, sex); H_ = frame_of(P); head(M, neck, H_, sex); hair(M, neck, H_, style)
    hip = V(P['x'], P['y'], (41.2 if sex == 'm' else 40.4) + P['z']); wp.carry(M, wp.BY[wid], name, i, P, hands, U, B, hip); return M.L, face_points(M, neck, H_)
def fighter(k, wid, face, sex, style):             # someone in a weapon move
    w = wp.BY[wid]; P = wp.pose(k, w); M = Model(face - k['turn']); neck, hands, U, B = body(M, P, sex); wp.draw(M, k, w, hands); H_ = frame_of(P); head(M, neck, H_, sex); hair(M, neck, H_, style); return M.L, face_points(M, neck, H_)
K_, E_, W_ = (30, 18, 34), (70, 120, 170), (255, 255, 255)
def eyes(img, lay, pts):
    o, h = lay; f = pts
    for n, (x, y, v) in enumerate(f[:2]):
        if v < .16: continue
        cx, cy = int(math.floor(x + OX)), int(round(y + OY))
        if not (2 < cx < W - 3 and 3 < cy < H - 3): continue
        wide = v > .55
        px = [(0, -2, K_), (1, -2, K_), (0, -1, K_), (1, -1, W_), (0, 0, K_), (1, 0, E_), (0, 1, E_), (1, 1, E_)] if wide else [(0, -2, K_), (0, -1, K_), (0, 0, K_), (0, 1, E_)]
        for a, b, c in px:
            X, Y = cx + a, cy + b
            if h[Y, X, 3] and h[Y, X, 0] == 1: img[Y, X, :3] = c
def sheet(rows, out, sc=3, crop=(39, 40, 169, 170)):
    fr = []; 
    FP = []
    for r in rows:
        for L, fp in r:
            FP.append(fp); fr += [L.get(k, []) for k in ('body', 'head', 'hair', 'weapon')]
    o = render(fr); n = max(map(len, rows)); x0, y0, x1, y1 = crop; S = Image.new('RGB', (n * (x1 - x0), len(rows) * (y1 - y0)), '#6f8f5a'); i = 0
    for y, r in enumerate(rows):
        for x, _ in enumerate(r): S.paste(Image.fromarray(im := comp(o[i:i+4], FP[i // 4])).crop(crop), (x * (x1 - x0), y * (y1 - y0)), Image.fromarray(im[..., 3]).crop(crop)); i += 4
    S.resize((S.width * sc, S.height * sc), Image.NEAREST).save(out); print(S.size)
def moves_sheet(ids, out, d=1, sc=1, per=13):       # every frame of some weapons, one direction
    rows = []
    for n, w in enumerate(ids):
        a = [fighter(k, w, DIRS[d], *(('m', 'spiky'), ('f', 'long'))[n % 2]) for k in wp.BY[w]['ready'][:1] + sum(wp.BY[w]['moves'], [])]; rows += [a[i:i + per] for i in range(0, len(a), per)]
    sheet(rows, out, sc)
if __name__ == '__main__': moves_sheet(sys.argv[2].split(','), sys.argv[1], int(sys.argv[3]) if len(sys.argv) > 3 else 1)      # python3 look.py out.png sword,axe 2
