#!/usr/bin/env python3
"""Add a weapon image (blade up, handle down, on a flat green background) to a studio character.

usage: add_weapon.py CHAR_DIR IMAGE NAME [--reach PX] [--type sword1] [--kind 1h] [--grip-frac F]

- keys the background (median border colour), crops, saves CHAR_DIR/images/NAME.png
- grip: below the guard (the widest row of the lower half) by --grip-frac of the handle length (default 0.3);
  with no guard, the middle of the lower half
- scale: so that grip -> tip is --reach bone units (default 330, the reach the move set keeps off the ground)
- writes rigdef.weapons, meta.weapons and the skins weapon_f/NAME and weapon_b/NAME
"""
import argparse, json, os
import numpy as np
from PIL import Image
from scipy.spatial import ConvexHull

ap = argparse.ArgumentParser()
ap.add_argument('char_dir'); ap.add_argument('image'); ap.add_argument('name')
ap.add_argument('--reach', type=float, default=330); ap.add_argument('--type', default='sword1')
ap.add_argument('--kind', default='1h'); ap.add_argument('--grip-frac', type=float, default=0.3)
A = ap.parse_args()

im = np.asarray(Image.open(A.image).convert('RGB')).astype(float)
border = np.concatenate([im[0], im[-1], im[:, 0], im[:, -1]]); bg = np.median(border, 0)
a = np.clip((np.linalg.norm(im - bg, axis=2) - 45) / 80, 0, 1)
rgb = im.copy(); m = a > 0.01
rgb[m] = np.clip((im[m] - (1 - a[m, None]) * bg) / a[m, None], 0, 255)
if bg[1] > bg[0] and bg[1] > bg[2]:
    rgb[..., 1] = np.minimum(rgb[..., 1], np.maximum(rgb[..., 0], rgb[..., 2]) + 12)
ys, xs = np.where(a > 0.35)
pad = 3
y0, y1, x0, x1 = ys.min() - pad, ys.max() + pad + 1, xs.min() - pad, xs.max() + pad + 1
out = np.dstack([rgb, a * 255]).astype(np.uint8)[y0:y1, x0:x1]
out[..., 3][out[..., 3] < 8] = 0
Image.fromarray(out).save(os.path.join(A.char_dir, 'images', A.name + '.png'))
al = out[..., 3] / 255.0
H, W = al.shape

# grip
widths = np.array([(r > 0.5).sum() for r in al])
cols = [np.where(r > 0.5)[0] for r in al]
top = int(np.argmax(widths > 0)); bot = H - 1 - int(np.argmax(widths[::-1] > 0))
lower = np.arange((top + bot) // 2, bot + 1)
handle_w = np.median(widths[lower[len(lower) // 2:]])
g = lower[np.argmax(widths[lower])]
if widths[g] > 2.2 * handle_w:                     # a guard: go below it
    gb = g
    while gb < bot and widths[gb] > 1.4 * handle_w:
        gb += 1
    gy = gb + A.grip_frac * (bot - gb)
else:
    gy = (top + bot) / 2 + 0.5 * ((bot - top) / 2)
gr = int(round(gy)); gx = cols[gr].mean() if len(cols[gr]) else W / 2
s = A.reach / (gy - top)

# hull in bone coords: x along the blade from the grip, y = -(u - grip_u)
pts = np.argwhere(al > 0.5)[:, ::-1].astype(float)
hv = ConvexHull(pts).vertices
hull_px = [[round(gy - pts[i][1], 1), round(-(pts[i][0] - gx), 1)] for i in hv]
hull = [[round(x * s, 1), round(y * s, 1)] for x, y in hull_px]

path = os.path.join(A.char_dir, 'char.json')
C = json.load(open(path))
C['rigdef']['weapons'][A.name] = {'w': W, 'h': H, 'grip': [float(gx), float(gy)], 'kind': A.kind, 'hull': hull,
                                  'scale': round(s, 5), 'aspd': 1, 'type': A.type}
C['meta'].setdefault('weapons', {})[A.name] = {'w': W, 'h': H, 'grip': [float(gx), float(gy)], 'kind': A.kind, 'hull': hull_px}
att = {'path': A.name, 'x': round((gy - H / 2) * s, 3), 'y': round((gx - W / 2) * s, 3), 'rotation': -90,
       'width': round(W * s, 3), 'height': round(H * s, 3)}
skins = C['skeleton']['skins']
for side in ('f', 'b'):
    nm = 'weapon_%s/%s' % (side, A.name)
    skins[:] = [k for k in skins if k['name'] != nm]
    skins.append({'name': nm, 'attachments': {'weapon_' + side: {'weapon': dict(att)}}})
json.dump(C, open(path, 'w'))
print(json.dumps({'size': [W, H], 'grip': [round(gx, 1), round(gy, 1)], 'scale': round(s, 4), 'reach': A.reach,
                  'guard_row': int(g), 'handle_w': float(handle_w)}))
