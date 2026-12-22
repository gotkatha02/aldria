# ground.py: paints the training ground (960 x 720 pixels) as pixel art: grass, a dirt path and a stone plaza with a seven-pointed star.
import numpy as np, math
from PIL import Image
import os
HERE = os.path.dirname(os.path.abspath(__file__)); WEB = HERE + '/../web'
W, H = 960, 720; R = np.random.default_rng(7); K = .62                 # K: how much the ground is squashed by the camera
def noise(s, seed):
    r = np.random.default_rng(seed); g = r.random((H // s + 3, W // s + 3)); y, x = np.mgrid[0:H, 0:W] / s; i, j = y.astype(int), x.astype(int); a, b = y - i, x - j; a, b = a * a * (3 - 2 * a), b * b * (3 - 2 * b)
    return (g[i, j] * (1 - a) + g[i + 1, j] * a) * (1 - b) + (g[i, j + 1] * (1 - a) + g[i + 1, j + 1] * a) * b
hexs = lambda *h: np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in h], np.uint8)
grass = hexs('#3f7a4a', '#4b8c50', '#5b9c56', '#6dad5e', '#84bf6a'); dirt = hexs('#8a6a48', '#a07e56', '#b49268', '#c8a87c'); stone = hexs('#5f6478', '#767c90', '#8d93a6', '#a5abbc', '#bfc4d2', '#d8dce6')
y, x = np.mgrid[0:H, 0:W]; n = .5 * noise(96, 1) + .32 * noise(34, 2) + .18 * noise(9, 3); bay = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16; d = bay[y % 4, x % 4]
img = grass[np.clip(((n - .3) * 9 + (d - .5) * .55).astype(int), 0, 4)]
cx, cy = 480, 372; rr = np.hypot(x - cx, (y - cy) / K); wob = (noise(22, 5) - .5) * 26
path = (np.abs(x - cx + (noise(60, 6) - .5) * 40) < 40 + wob * .5) & (y > cy) | (np.abs((y - cy) / K + (noise(60, 8) - .5) * 40) < 38 + wob * .5)
m = path & (rr > 190); img[m] = dirt[np.clip(((noise(13, 9) * .6 + noise(5, 10) * .4 - .2) * 5.4 + (d - .5) * .5).astype(int), 0, 3)][m]
ed = m & ~(np.roll(m, 1, 0) & np.roll(m, -1, 0) & np.roll(m, 1, 1) & np.roll(m, -1, 1)); img[ed] = hexs('#74593c')[0]
def tuft(px, py, c):                               # little three-blade tufts
    for a, b, k in ((0, 0, 0), (0, -1, 1), (-1, -1, 0), (-2, -2, 1), (1, -1, 0), (2, -2, 1), (0, -2, 1), (0, -3, 2)):
        X, Y = px + a, py + b
        if 0 <= X < W and 0 <= Y < H: img[Y, X] = c[k]
for _ in range(1500):
    px, py = int(R.integers(4, W - 4)), int(R.integers(5, H - 3))
    if not m[py, px] and rr[py, px] > 204: tuft(px, py, hexs('#356b43', '#4f9152', '#93cc74') if R.random() < .6 else hexs('#3f7a4a', '#6dad5e', '#a6d880'))
for _ in range(300):
    px, py = int(R.integers(4, W - 4)), int(R.integers(5, H - 3))
    if not m[py, px] and rr[py, px] > 210 and n[py, px] > .5:
        c = [hexs('#f6f2ff', '#f0c94a'), hexs('#f7a8c4', '#fff0b0'), hexs('#9cc4ff', '#fff0b0'), hexs('#ffd75e', '#c87a2a')][int(R.integers(4))]
        for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)): img[py + b, px + a] = c[0]
        img[py, px] = c[1]; img[min(H - 1, py + 2), px] = grass[0]
for _ in range(420):
    px, py = int(R.integers(4, W - 4)), int(R.integers(5, H - 3))
    if m[py, px]: img[py, px:px + 3] = dirt[3]; img[py + 1 if py + 1 < H else py, px:px + 3] = hexs('#74593c')[0]
# plaza: rings of paving stones
ang = np.arctan2((y - cy) / K, x - cx); ring = [0, 34, 66, 98, 130, 160, 188]; cnt = [7, 14, 21, 28, 35, 42]; r1 = np.random.default_rng(3)
for i in range(6):
    a, b = ring[i], ring[i + 1]; z = (rr >= a) & (rr < b); f = (ang / (2 * math.pi) + .5) * cnt[i] + i * .5; k = f.astype(int) % cnt[i]; t = r1.integers(2, 5, cnt[i])[k]; u = f - np.floor(f); v = (rr - a) / (b - a); w = 2 * math.pi * (a + b) / 2 / cnt[i]
    sh = t + ((v < .16) & (np.sin(ang) < 0)).astype(int) - ((v > .86) & (np.sin(ang) > 0)).astype(int) + (noise(4, 20 + i) > .82).astype(int) - (noise(5, 30 + i) > .84).astype(int); img[z] = stone[np.clip(sh, 1, 5)][z]
    gap = z & ((u * w < 1.3) | (rr - a < 1.4)); img[gap] = stone[0]
edge = (rr >= 188) & (rr < 197); img[edge] = stone[np.where(np.sin(ang) < 0, 4, 2)][edge]; img[(rr >= 197) & (rr < 201)] = stone[0]
# seven-pointed star laid in lighter stone, with a coloured gem set at each point
P = [(cx + math.cos(-math.pi / 2 + i * 2 * math.pi / 7) * 152, cy + math.sin(-math.pi / 2 + i * 2 * math.pi / 7) * 152 * K) for i in range(7)]
for i in range(7):
    (ax, ay), (bx, by) = P[i], P[(i + 3) % 7]; X, Y, AY, BY = x, y / K, ay / K, by / K; L2 = (bx - ax) ** 2 + (BY - AY) ** 2; t = np.clip(((X - ax) * (bx - ax) + (Y - AY) * (BY - AY)) / L2, 0, 1); q = np.hypot(X - ax - t * (bx - ax), Y - AY - t * (BY - AY))
    z = q < 4.6; img[z] = hexs('#e9e2c8')[0]; img[(q >= 4.6) & (q < 6.4) & (rr < 188)] = hexs('#9a8f78')[0]
for i, c in enumerate(['#45b3d6', '#f08a3c', '#e3c22b', '#ec5fa8', '#3fbf72', '#f0444f', '#9b7cf2']):
    px, py = P[i]; q = np.hypot(x - px, (y - py) / K); base = hexs(c)[0].astype(float); img[q < 21] = stone[0]; img[q < 19] = stone[4]; img[q < 15.6] = (base * .45).astype(np.uint8); img[q < 14] = (base * .82).astype(np.uint8); z = q < 14
    img[z & ((x - px) * .6 + (y - py) / K < -4)] = np.minimum(255, base * .7 + 80).astype(np.uint8)
z = rr < 24; img[z] = hexs('#e9e2c8')[0]; img[(rr >= 24) & (rr < 27)] = hexs('#9a8f78')[0]; img[rr < 16] = stone[2]; img[(rr < 16) & (y < cy - 2)] = stone[4]
Image.fromarray(img).convert('P', palette=Image.ADAPTIVE, colors=128, dither=0).save(WEB + '/ground.png'); print('ground', [(round(a), round(b)) for a, b in P])
