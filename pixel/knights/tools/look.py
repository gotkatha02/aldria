# look.py: quick contact sheets while modelling
import subprocess, math, numpy as np, sys
from PIL import Image
import os
HERE = os.path.dirname(os.path.abspath(__file__)); WEB = HERE + '/../web'
from model import *
W, H, OX, OY = 144, 144, 72, 116
RAMP = {0:('#5a2a2a','#b56a52','#e09a78','#f6c4a0','#ffdcc0','#fff0de'),2:('#2a1410','#5a2a1c','#8a4426','#b9652f','#dd8e45','#f6bf74'),3:('#33101c','#6a1a2a','#9c2838','#c83e44','#e2625a','#f49a86'),4:('#23283c','#4a5470','#74809c','#a2aec4','#d0d8e6','#ffffff'),5:('#4a2a10','#8a5418','#c08428','#e8b440','#fbdc78','#fff6c8'),6:('#17162a','#2a2a46','#3c3d60','#52557c','#6e739a','#9298ba'),7:('#24130e','#4a2a1c','#6e4228','#94603a','#b98454','#dcae7c'),8:('#1c0c1c','#461428','#701e34','#98303e','#ba4c50','#d87a70'),9:('#4a4458','#8a86a0','#b8b4c8','#dcd8e4','#f2f0f4','#ffffff'),10:('#262a40','#5a6684','#8c9ab8','#c0cce0','#e8eef8','#ffffff'),11:('#4a1010','#a01c1c','#e03030','#ff6a4a','#ffb080','#fff0d0'),12:('#20140f','#42281c','#5e3c2a','#7c543a','#9c7250','#c09a74')}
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
def person(P, face, sex, style):
    M = Model(face, P['fall']); neck, hands, U, B = body(M, P, sex); H_ = frame_of(P); head(M, neck, H_, sex); hair(M, neck, H_, style)
    if not P['sheath']: sword(M, hands['r'][0], B @ aim(*P['w']), B, P['wr'])
    return M.L, face_points(M, neck, H_)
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
def sheet(rows, out, sc=3, crop=(14, 12, 130, 134)):
    fr = []; 
    FP = []
    for r in rows:
        for L, fp in r:
            FP.append(fp); fr += [L.get(k, []) for k in ('body', 'head', 'hair', 'weapon')]
    o = render(fr); n = max(map(len, rows)); x0, y0, x1, y1 = crop; S = Image.new('RGB', (n * (x1 - x0), len(rows) * (y1 - y0)), '#6f8f5a'); i = 0
    for y, r in enumerate(rows):
        for x, _ in enumerate(r): S.paste(Image.fromarray(im := comp(o[i:i+4], FP[i // 4])).crop(crop), (x * (x1 - x0), y * (y1 - y0)), Image.fromarray(im[..., 3]).crop(crop)); i += 4
    S.resize((S.width * sc, S.height * sc), Image.NEAREST).save(out); print(S.size)
if __name__ == '__main__':
    from anim import MOVES
    if sys.argv[1] == 'faces':
        rows = [[person(MOVES['stand'][0](1), DIRS[d], x, h) for d in (0, 1, 2, 3, 4)] for x, h in (('m', 'spiky'), ('m', 'part'), ('m', 'knot'), ('f', 'long'), ('f', 'pony'), ('f', 'bob'))]
        sheet(rows[:3], '/tmp/f1.png', 4, (34, 6, 94, 66)); sheet(rows[3:], '/tmp/f2.png', 4, (34, 6, 94, 66)); sys.exit()
    what, sex, style, dirs, sc = sys.argv[1], sys.argv[2], sys.argv[3], [int(x) for x in sys.argv[4].split(',')], int(sys.argv[5]); rows = []
    for m in what.split(','):
        f, n, _ = MOVES[m]
        for d in dirs: rows.append([person(f(i), DIRS[d], sex, style) for i in range(n)])
    if len(rows[0]) <= 4 and len(dirs) == 8: rows = [[rows[k * 8 + d][0] for d in range(8)] for k in range(len(rows) // 8)]
    sheet(rows, sys.argv[6], sc)
