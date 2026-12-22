# sample.py: a sleeping pumpkin, a drowsy slime and the bear sheriff, drawn with the knights' ink renderer (ink.c + model.py).
# Put this file beside ink.c and model.py (branch order/1-knights, pixel/knights/tools), then:
#   gcc -O3 -march=native -ffast-math -fopenmp ink.c -o ink -lm && python3 monsters_sample.py out.png
# x = the creature's right, y = forward, z = up; a knight is about 75 units tall. Shapes with the same g and k > 0 melt into each other.
import subprocess, numpy as np, math
from PIL import Image
from model import *
hx = lambda s: [int(s[i:i + 2], 16) for i in (1, 3, 5)]; mix = lambda a, b, t: '#' + ''.join('%02x' % round(x * (1 - t) + y * t) for x, y in zip(hx(a), hx(b)))
FUR, MUZ, HAT, VEST, METAL, GOLD, DARK, WOOD, SHIRT, TROU, BAND, BOOT, BUB, PUMP, PUMP2, VINE, SLIME, SACK = range(18); EYE, GLOW, FIRE = 18, 19, 20
PAL = {FUR: '#9a6a45', MUZ: '#dcb98f', HAT: '#5d4a58', VEST: '#4f6f8f', METAL: '#a5a4b0', GOLD: '#d9ab45', DARK: '#4a3540', WOOD: '#a8744a', SHIRT: '#e6d8c0', TROU: '#5f5a70', BAND: '#b4483c', BOOT: '#6e4b3a', BUB: '#bfe3ee', PUMP: '#e2873a', PUMP2: '#c9702c', VINE: '#6f8f4a', SLIME: '#7fc4b0', SACK: '#c9a25e', EYE: '#33232d', GLOW: '#c9b2ff', FIRE: '#ffd97a'}
def pal():
    a = np.zeros((24, 4, 3), np.uint8)
    for m, c in PAL.items(): a[m, :3] = [hx(mix(c, '#43304f', .3)), hx(c), hx(mix(c, '#f8ead0', .35))] if m < 18 else [hx(c)] * 3
    return a.tobytes() + bytes(hx('#33232d'))
def bear(face, breath=0):
    M = Model(face); M.layer = 'body'; b = breath
    for s in (1, -1):                                                     # the rocking chair
        g = M.grp()
        for a, c in (((s*17, -26, 9), (s*17, -10, 2.4)), ((s*17, -10, 2.4), (s*17, 10, 2.4)), ((s*17, 10, 2.4), (s*17, 27, 9))): M.cone(WOOD, a, c, 2, 2, g=g, k=1)
        M.cone(WOOD, (s*16, -13, 3), (s*16, -15, 60), 1.9, 1.7); M.cone(WOOD, (s*16, 12, 3), (s*16, 12, 36), 1.9, 1.7); M.box(WOOD, (s*18, -1, 37), (2.6, 15, 1.4), rnd=1)
    M.box(WOOD, (0, -2, 20), (16, 15, 1.4), rnd=1)
    for x in (-10, -3.4, 3.4, 10): M.box(WOOD, (x, -17, 44), (2.2, 1, 22), rnd=.6)
    M.box(WOOD, (0, -17.5, 68), (18, 1.6, 4), rnd=1.6)
    g = M.grp(); M.ell(VEST, (0, -3, 40), (18.5, 14.5, 19), g=g, k=4); M.ell(VEST, (0, -5, 57), (16, 12, 12), g=g, k=4)
    M.ell(SHIRT, (0, 5 + b, 38), (13.5, 11 + b, 16.5)); M.ell(SHIRT, (0, 5, 56), (7, 6, 9))
    for s in (1, -1):
        g = M.grp(); M.cone(TROU, (s*9, 4, 26), (s*12, 22, 25), 8.5, 7.2, g=g, k=2); M.cone(TROU, (s*12, 22, 25), (s*13, 25, 9), 7, 6, g=g, k=2); M.ell(BOOT, (s*13, 29, 4.6), (6, 10, 4.6))
        g = M.grp(); M.cone(SHIRT, (s*16, -4, 60), (s*22, 5, 45), 7, 6.4, g=g, k=2); M.cone(SHIRT, (s*22, 5, 45), (s*15, 15, 40), 6.4, 5.6, g=g, k=2); M.ell(FUR, (s*11, 18.5, 40), (6.4, 5.6, 5.4))
    M.cone(METAL, (-30, 19.5, 46.5), (8, 20.5, 46), 1.7, 1.7); M.cone(METAL, (-30, 22, 45.6), (8, 23, 45), 1.7, 1.7); M.box(WOOD, (17, 21, 44), (10, 2.2, 3.4), rnd=1.2)
    c = V(9.5, 8.6, 57); g = M.grp()
    for i in range(5): t = math.radians(90 + i * 72); M.cone(GOLD, c, c + V(math.cos(t) * 5, 1.2, math.sin(t) * 5), 2, .3, g=g, k=.6)
    g = M.grp(); M.ell(FUR, (0, 1, 78), (16, 13.5, 12.5), g=g, k=4); M.ell(FUR, (8.5, 7, 73), (7.5, 6.5, 6.5), g=g, k=4); M.ell(FUR, (-8.5, 7, 73), (7.5, 6.5, 6.5), g=g, k=4)
    M.ell(MUZ, (0, 14, 73), (7.4, 6, 5.2)); M.ell(DARK, (0, 19.6, 76.2), (3.1, 1.8, 2))
    for s in (1, -1):
        M.cone(EYE, (s*9.4, 12.3, 79), (s*7, 13.6, 77.9), .75, .75); M.cone(EYE, (s*7, 13.6, 77.9), (s*4.6, 14, 79), .75, .75); M.ell(FUR, (s*16.6, -2, 82), (4.6, 3, 5)); M.ell(MUZ, (s*17.2, -.2, 82), (2.4, 1.9, 2.8))
    M.cone(EYE, (-2.4, 19, 70.8), (2.4, 19, 70.8), .6, .6); M.ell(BUB, (4.4, 22 + b, 74.5), (4 + b * 1.6, 4 + b * 1.6, 4 + b * 1.6))
    R_ = rx(-13); M.ell(HAT, (0, 2, 88.5), (22, 19, 2), ax=R_); M.ell(BAND, (0, 0, 91.4), (12.8, 11.4, 3), ax=R_); M.ell(HAT, (0, -1, 96), (12, 10.5, 8.5), ax=R_)
    g = M.grp(); M.cone(GLOW, (19, -5, 62), (30, -9, 80), 4.6, .4, g=g); M.cone(GLOW, (20, -4, 62), (33, 0, 70), 3.2, .3, g=g)          # the star shard in his back
    return M
def pumpkin(face, y=0):
    M = Model(face); M.layer = 'body'; z = 15 + y * 5; g = M.grp()
    for i in range(8): t = math.radians(i * 45 + 22.5); M.ell(PUMP if i % 2 else PUMP2, (math.cos(t) * 8, math.sin(t) * 8, z), (8.6, 8.6, 12.5), g=g, k=.8)
    M.cone(VINE, (0, 0, z + 11), (3, -2, z + 19), 2.6, 1.6); M.cone(VINE, (3, -2, z + 19), (8, 0, z + 20), 1.6, .5); M.ell(VINE, (-6, 2, z + 12.5), (6, 3.4, 1), ax=ry(18))
    M.ell(EYE, (0, 14.2, z - 2), (5 + y, 3.4, 4.6 + 2.6 * y)); M.ell(FIRE, (0, 15.6, z - 4 - y), (3.2 + y, 2.6, 2.4 + y))
    for s in (1, -1):
        M.cone(EYE, (s*9, 12, z + 5.4), (s*5, 14.4, z + 4.4), .8, .8); g = M.grp(); M.cone(VINE, (s*14, 4, z - 4), (s*20, 8, z - 1 + 7 * y), 2, 1.7, g=g, k=1); M.cone(VINE, (s*20, 8, z - 1 + 7 * y), (s*21, 13, z - 9 + 15 * y), 1.7, 2.4, g=g, k=1); M.cone(VINE, (s*6, 2, z - 10), (s*7, 5, 1.6), 2, 2.6)
    return M
def slime(face, y=0):
    M = Model(face); M.layer = 'body'; g = M.grp(); M.ell(SLIME, (0, 0, 8 + y * 2), (15 - y, 14 - y, 10.5 + y * 3), g=g, k=4); M.ell(SLIME, (0, 9, 3.4), (12, 7, 4.4), g=g, k=4)
    M.ell(SACK, (0, -1.6, 9.4 + y * 2), (16 - y, 14.6 - y, 11 + y * 3), clip=(2, .5, 30)); g = M.grp()                                 # a sack for a blanket
    M.cone(VEST, (0, 0, 19 + y * 5), (7, -3, 27 + y * 5), 7.4, 3.4, g=g, k=2); M.cone(VEST, (7, -3, 27 + y * 5), (14, -4, 22 + y * 5), 3.4, 1.4, g=g, k=2); M.ell(SHIRT, (15.4, -4, 20.4 + y * 5), (2.8, 2.8, 2.8))
    for s in (1, -1): M.cone(EYE, (s*7.4, 12.6, 9.4 + y * 3), (s*3.6, 13.8, 8.6 + y * 3), .8, .8)
    M.ell(EYE, (0, 14.6, 4.6 + y * 2), (1.6, 1.2, 1.4 + y * 1.6)); return M
def draw(models, W=128, H=128, OX=64, OY=96):
    open('col', 'wb').write(pal()); write([sum((m.L[k] for k in m.L), []) for m in models], 'in.bin'); subprocess.run(['./ink', 'in.bin', 'out.bin', str(W), str(H), str(OX), str(OY), 'col'], check=True); return np.fromfile('out.bin', np.uint8).reshape(-1, H * 2, W * 2, 4)
if __name__ == '__main__':
    OUT = __import__('sys').argv[1]; S = 1.0                                     # pictures come out at 2 pixels a unit; the boss is drawn 2.5 times life size
    big = draw([bear(225, .8), bear(45)]); small = draw([slime(200), slime(225, 1), pumpkin(200), pumpkin(225, 1)])
    sheet = Image.new('RGBA', (1500, 700), '#d3a75c'); g = Image.new('RGBA', sheet.size); import PIL.ImageDraw as D; d = D.Draw(g)
    def put(a, x, y, k, r): h = int(256 * k); im = Image.fromarray(a).resize((h, h), Image.LANCZOS); d.ellipse((x - r, y - r * .42, x + r, y + r * .42), fill=(60, 30, 20, 70)); L.append((im, int(x - h / 2), int(y - h * .75)))
    L = []; put(small[0], 110, 330, .95, 34); put(small[1], 250, 330, .95, 34); put(small[2], 110, 560, 1.15, 44); put(small[3], 270, 560, 1.15, 44); put(big[0], 760, 600, 2.45, 150); put(big[1], 1230, 600, 2.45, 150)
    sheet.alpha_composite(g); [sheet.alpha_composite(im, (x, y)) for im, x, y in L]; sheet.convert('RGB').save(OUT); print('wrote', OUT)
