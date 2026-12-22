# bake.py: renders every layer of every move in 8 directions and packs them into index atlases (R material+1, G tone, B depth).
import json, subprocess, sys, numpy as np
from PIL import Image
import os
HERE = os.path.dirname(os.path.abspath(__file__)); WEB = HERE + '/../web'
from model import *
from anim import MOVES
import props
W, H, OX, OY = 144, 144, 72, 116
DIRS = [180, 225, 270, 315, 0, 45, 90, 135]; HAIR_ = ['spiky', 'part', 'knot', 'long', 'pony', 'bob']; VIEW = np.array([0, math.cos(PITCH), -math.sin(PITCH)])
def render(frames):
    out = []
    for a in range(0, len(frames), 600):
        write(frames[a:a + 600], '/tmp/b.bin'); subprocess.run([HERE + '/render', '/tmp/b.bin', '/tmp/bo.bin', str(W), str(H), str(OX), str(OY)], check=True); out.append(np.fromfile('/tmp/bo.bin', np.uint8).reshape(-1, H, W, 4))
    return np.concatenate(out)
def pack(imgs, name, width=1024):                  # trim, then place on shelves; returns [x, y, w, h, offset x, offset y] per frame
    box = []
    for a in imgs:
        ys, xs = np.nonzero(a[..., 3]); box.append((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1) if len(xs) else None)
    order = sorted((i for i, b in enumerate(box) if b), key=lambda i: -(box[i][3] - box[i][1])); x = y = sh = 0; place = {}
    for i in order:
        w, h = box[i][2] - box[i][0], box[i][3] - box[i][1]
        if x + w > width: x, y, sh = 0, y + sh, 0
        place[i] = (x, y); x += w; sh = max(sh, h)
    S = np.zeros((y + sh, width, 4), np.uint8); meta = []
    for i, b in enumerate(box):
        if not b: meta.append(0); continue
        X, Y = place[i]; S[Y:Y + b[3] - b[1], X:X + b[2] - b[0]] = imgs[i][b[1]:b[3], b[0]:b[2]]; meta.append([int(X), int(Y), int(b[2] - b[0]), int(b[3] - b[1]), int(b[0] - OX), int(b[1] - OY)])
    Image.fromarray(S).save(f'{WEB}/{name}.png'); print(name, S.shape, len(imgs)); return meta
def scr(w): return [round(float(w[0]), 2), round(float(-(w[1] * math.sin(PITCH) + w[2] * math.cos(PITCH))), 2), round(float(w @ VIEW), 2)]
meta = dict(moves={}, hair=HAIR_)
n = 0
for k, (f, c, fps) in MOVES.items(): meta['moves'][k] = [n, c, fps]; n += c
def tilt(P): return (3 + [-20, -62, -86].index(P['fall'])) if P['fall'] else {0: 0, -11: 1, 12: 2}[P['hp']]
for sex in 'mf':
    bod, wea, neck, tl, i = [], [], [], [], 0
    for k, (f, c, _) in MOVES.items():
        for fr in range(c):
            P = f(fr); tl.append(tilt(P))
            for d in DIRS:
                M = Model(d, P['fall']); nk, hands, U, B = body(M, P, sex)
                if not P['sheath']: sword(M, hands['r'][0], B @ aim(*P['w']), B)
                bod.append(M.L['body']); wea.append(M.L.get('weapon', [])); neck.append(scr(M.pt(nk)))
    meta['body_' + sex] = pack(render(bod), 'body_' + sex); meta['weapon_' + sex] = pack(render(wea), 'weapon_' + sex); meta['neck_' + sex] = neck; meta['tilt'] = tl
heads, hairs, face = [], {h: [] for h in HAIR_}, []
TILT = [dict(), dict(hp=-11), dict(hp=12), dict(fall=-20, hp=10), dict(fall=-62, hp=8), dict(fall=-86, hp=-2, hr=8)]
for sex in 'mf':
    for t in TILT:
        P = {**BASE, **t}
        for d in DIRS:
            M = Model(d, P['fall']); M.up = V(0, 0, 0); H_ = frame_of(P); head(M, V(0, 0, 0), H_, sex); heads.append(M.L['head']); face.append(face_points(M, V(0, 0, 0), H_))
for h in HAIR_:
    for t in TILT:
        P = {**BASE, **t}
        for d in DIRS: M = Model(d, P['fall']); M.up = V(0, 0, 0); hair(M, V(0, 0, 0), frame_of(P), h); hairs[h].append(M.L['hair'])
meta['head'] = pack(render(heads), 'head'); meta['face'] = face
meta['hairs'] = pack(render([x for h in HAIR_ for x in hairs[h]]), 'hair')
names, prims = props.all(); W, H, OX, OY = 176, 208, 88, 180; meta['props'] = dict(zip(names, pack(render(prims), 'props')))
open(WEB + '/meta.js', 'w').write('// Made by bake.py: where every frame sits in the atlases, and where necks, eyes and mouths land.\nconst META = ' + json.dumps(meta, separators=(',', ':')) + ';\n')
