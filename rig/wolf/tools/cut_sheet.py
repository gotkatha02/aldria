#!/usr/bin/env python3
"""Cut a parts sheet drawn on template 4 (portrait, flat green background) into the 7 piece images.

usage: cut_sheet.py SHEET.png OUT_DIR

Row 1: head, torso.  Row 2 (left to right): arm_front, arm_back, leg_front, leg_back.  Row 3: tail.
Rows are found from the pieces' own centres, so the sheet may be any size.
"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

sheet, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
im = np.asarray(Image.open(sheet).convert('RGB')).astype(float)
H, W, _ = im.shape
border = np.concatenate([im[0], im[-1], im[:, 0], im[:, -1]]); bg = np.median(border, 0)
a = np.clip((np.linalg.norm(im - bg, axis=2) - 45) / (125 - 45), 0, 1)
rgb = im.copy(); m = a > 0.01
rgb[m] = np.clip((im[m] - (1 - a[m, None]) * bg) / a[m, None], 0, 255)
if bg[1] > bg[0] and bg[1] > bg[2]:                     # green screen: despill
    rgb[..., 1] = np.minimum(rgb[..., 1], np.maximum(rgb[..., 0], rgb[..., 2]) + 12)
lab, n = ndi.label(a > 0.35)
sizes = ndi.sum(np.ones_like(a), lab, range(1, n + 1))
keep = [i + 1 for i, s in enumerate(sizes) if s > 0.0015 * H * W]
if len(keep) != 7:
    sys.exit('expected 7 pieces, found %d (merge or clean the sheet)' % len(keep))
kept = np.isin(lab, keep)
_, (iy, ix) = ndi.distance_transform_edt(~kept, return_indices=True)
owner = lab[iy, ix]; owner[a <= 0.01] = 0                # specks join the nearest piece
cent = {i: ndi.center_of_mass(lab == i) for i in keep}
by_y = sorted(keep, key=lambda i: cent[i][0])
rows = [by_y[:2], by_y[2:6], by_y[6:]]
names = {}
for nm, i in zip(['head', 'torso'], sorted(rows[0], key=lambda i: cent[i][1])): names[nm] = i
for nm, i in zip(['arm_front', 'arm_back', 'leg_front', 'leg_back'], sorted(rows[1], key=lambda i: cent[i][1])): names[nm] = i
names['tail'] = rows[2][0]
rgba = np.dstack([rgb, a * 255]).astype(np.uint8)
for nm, i in names.items():
    mk = owner == i
    ys, xs = np.where(mk); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    pad = 4
    o = np.zeros((y1 - y0 + 2 * pad, x1 - x0 + 2 * pad, 4), np.uint8)
    crop = rgba[y0:y1, x0:x1].copy(); crop[..., 3] = np.where(mk[y0:y1, x0:x1], crop[..., 3], 0)
    o[pad:-pad, pad:-pad] = crop
    Image.fromarray(o).save(os.path.join(out, nm + '.png'))
    print(nm, o.shape[1], o.shape[0])
