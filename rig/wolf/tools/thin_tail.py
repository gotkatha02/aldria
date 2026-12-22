#!/usr/bin/env python3
"""Hang a thin tail (monkey, cat) from the hips instead of on the wolf's bushy-tail line.

The tail piece is a straight shaft (base at the right end) with an optional curl at the left end. The shaft is bent
along a curve that starts hidden behind the hips, droops and rises again; the four tail bones are moved onto that
curve, so every move swings the tail from its real root and the base can never come off the body.

usage: thin_tail.py CHAR_DIR [--curl-px 115]   (run after transplant.py; edits char.json)
"""
import argparse, json, math, os
import numpy as np
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument('char_dir')
ap.add_argument('--curl-px', type=float, default=115)
ap.add_argument('--curve', default='-10,262,-115,190,-215,250', help='start, control, end in rig units (y up)')
A = ap.parse_args()
path = os.path.join(A.char_dir, 'char.json')
C = json.load(open(path)); SK = C['skeleton']; W = C['rigdef']['W']
bones = {b['name']: b for b in SK['bones']}; names = [b['name'] for b in SK['bones']]
q = [float(v) for v in A.curve.split(',')]
P0, P1, P2 = (np.array(q[i:i + 2]) for i in (0, 2, 4))
bez = lambda t: (1 - t) ** 2 * P0 + 2 * t * (1 - t) * P1 + t * t * P2
ts = np.linspace(0, 1, 400); pts = np.array([bez(t) for t in ts])
arc = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]); L = arc[-1]
def frame(s):
    """point and unit tangent at arc length s (straight on past both ends)"""
    k = min(max(s, 0), L); p = np.array([np.interp(k, arc, pts[:, i]) for i in (0, 1)])
    t = np.interp(k, arc, ts); d = 2 * (1 - t) * (P1 - P0) + 2 * t * (P2 - P1); d /= np.linalg.norm(d)
    return p + d * (s - k), d

# bones along the curve; tail4 carries the curl rigidly
joints = [0, 0.3 * L, 0.6 * L, 0.88 * L, L + 40]
root = bones['root']; prev = 0.0; world = []
for i in range(4):
    a, b = frame(joints[i])[0], frame(joints[i + 1])[0]
    ang = math.degrees(math.atan2(*(b - a)[::-1])); b_ = bones['tail%d' % (i + 1)]
    ln = float(np.linalg.norm(b - a))
    b_['rotation'] = round((ang - prev + 180) % 360 - 180, 3)
    if i == 0: b_['x'], b_['y'] = round(a[0] - root['x'], 3), round(a[1] - root['y'], 3)
    else: b_['x'] = round(world[-1][2], 3); b_['y'] = 0
    b_['length'] = round(ln, 3); prev = ang; world.append((a, math.radians(ang), ln))
    if 'tail%d' % (i + 1) in W: W['tail%d' % (i + 1)] = [float(a[0]), float(a[1]), ang]

img = Image.open(os.path.join(A.char_dir, 'images', 'tail.png')); wpx, hpx = img.size
al = np.asarray(img)[..., 3] > 127
mid = np.where(al[:, int(wpx * 0.7)])[0].mean()                 # centre line of the shaft
base_u = np.where(al.any(0))[0].max()
s = L / (base_u - A.curl_px)                                    # curl centre sits at the end of the curve
print('scale', round(s, 3), 'curve length', round(L, 1))
nx, ny = 22, 8
gx = np.linspace(0, wpx - 1, nx + 1); gy = np.linspace(0, hpx - 1, ny + 1)
vid = {}; V = []; tris = []
def vert(i, j):
    if (i, j) not in vid: vid[(i, j)] = len(V); V.append((gx[i], gy[j]))
    return vid[(i, j)]
for j in range(ny):
    for i in range(nx):
        if not np.asarray(img)[int(gy[j]):int(gy[j + 1]) + 1, int(gx[i]):int(gx[i + 1]) + 1, 3].any(): continue
        a, b, c, d = vert(i, j), vert(i + 1, j), vert(i, j + 1), vert(i + 1, j + 1); tris += [a, b, d, a, d, c]
# outer boundary first (Spine hull)
edges = {}
for k in range(0, len(tris), 3):
    t = tris[k:k + 3]
    for e in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])): edges[tuple(sorted(e))] = edges.get(tuple(sorted(e)), 0) + 1
nb = {}
for (a, b), n in edges.items():
    if n == 1: nb.setdefault(a, []).append(b); nb.setdefault(b, []).append(a)
assert all(len(v) == 2 for v in nb.values()), 'outline touches itself: change the grid'
loops = []; seen = set()
for st in nb:
    if st in seen: continue
    lp = [st]; seen.add(st); cur = st
    while True:
        n = [x for x in nb[cur] if x not in seen]
        if not n: break
        cur = n[0]; lp.append(cur); seen.add(cur)
    loops.append(lp)
hull = max(loops, key=len); order = hull + [i for i in range(len(V)) if i not in set(hull)]
re = {o: n for n, o in enumerate(order)}; V = np.array(V)[order]; tris = [re[t] for t in tris]
smooth = lambda x: min(1, max(0, x)) ** 2 * (3 - 2 * min(1, max(0, x)))
vs = []
for u, v in V:
    along = (base_u - u) * s; p, d = frame(along)
    up = np.array([d[1], -d[0]]) ; up = up if up[1] > 0 else -up
    p = p + up * (mid - v) * s
    w = np.zeros(4); r = 1.0
    for i in range(3, 0, -1):                                   # soft joints: +/- 22 units
        k = smooth((along - joints[i] + 22) / 44); w[i] = r * k; r *= 1 - k
    w[0] = r; bi = [i for i in range(4) if w[i] > 0.01]; tot = w[bi].sum(); vs.append(len(bi))
    for i in bi:
        o, an, _ = world[i]; q_ = p - o; ca, sa = math.cos(an), math.sin(an)
        vs += [names.index('tail%d' % (i + 1)), round(float(ca * q_[0] + sa * q_[1]), 3), round(float(-sa * q_[0] + ca * q_[1]), 3), round(float(w[i] / tot), 4)]
att = SK['skins'][0]['attachments']['tail']['tail']
att.update(uvs=(V / [wpx - 1, hpx - 1]).round(5).flatten().tolist(), triangles=tris, vertices=vs, hull=len(hull), width=wpx, height=hpx)
json.dump(C, open(path, 'w'), separators=(',', ':'))
