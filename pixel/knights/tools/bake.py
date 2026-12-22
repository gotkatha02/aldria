# bake.py: renders every layer of every move in 8 directions and packs them into index atlases (R material+1, G tone, B depth).
import json, subprocess, sys, numpy as np
from PIL import Image
import os
HERE = os.path.dirname(os.path.abspath(__file__)); WEB = HERE + '/../web'
from model import *
from anim import MOVES
import props
import weapons as wp
W, H, OX, OY = 208, 208, 104, 150
DIRS = [180, 225, 270, 315, 0, 45, 90, 135]; HAIR_ = ['spiky', 'part', 'knot', 'long', 'pony', 'bob']; VIEW = np.array([0, math.cos(PITCH), -math.sin(PITCH)])
def render(frames):
    out = []
    for a in range(0, len(frames), 600):
        write(frames[a:a + 600], '/tmp/b.bin'); subprocess.run([HERE + '/render', '/tmp/b.bin', '/tmp/bo.bin', str(W), str(H), str(OX), str(OY)], check=True); out.append(np.fromfile('/tmp/bo.bin', np.uint8).reshape(-1, H, W, 4))
    return np.concatenate(out)
def pack(imgs, name, width=1024, webp=False):                  # trim, then place on shelves; returns [x, y, w, h, offset x, offset y] per frame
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
    if webp: S[..., 2] &= 254; S[S[..., 3] == 0] = 0; Image.fromarray(S).save(f'{WEB}/{name}.webp', lossless=True, quality=70, method=4)
    else: Image.fromarray(S).save(f'{WEB}/{name}.png')
    print(name, S.shape, len(imgs), flush=True); return meta
def scr(w): return [round(float(w[0]), 2), round(float(-(w[1] * math.sin(PITCH) + w[2] * math.cos(PITCH))), 2), round(float(w @ VIEW), 2)]
r1 = lambda v: [round(float(x), 1) for x in v]
def tilt(P): return (3 + [-20, -62, -86].index(P['fall'])) if P['fall'] else {0: 0, -11: 1, 12: 2}[P['hp']]
BASEF = [(k, i, f(i)) for k, (f, c, _) in MOVES.items() for i in range(c)]; HIPZ = dict(m=41.2, f=40.4)

def tips(k, w, hands):                             # the business end of the weapon in each hand
    m = k['main']; a = hands[m][0]; d = sph = wp.sph(*k['D']); st = k['st'] or {}
    if 'whip' in st: p = a + V(*st['whip'][-1])
    elif 'doll' in st: p = a + V(*st['doll']) + V(0, 0, 8)
    elif w['id'] == 'orb': p = a + wp.sph(*k['D']) * (9.5 + st.get('up', 0))
    else: p = a + d * w['tip']
    q = hands['l' if m == 'r' else 'r'][0]; return p, (q + wp.sph(*k['LD']) * w['tip'] if k['LD'] is not None else q)
def trail(a, b, w, left):                          # screen path swept by the blade between two frames, for each direction
    h, d, n = ('L', 'LD', 9) if left else ('R', 'D', 9); out = []
    if not isinstance(b[h], tuple) or not isinstance(a[h], tuple) or b[d] is None or a[d] is None: return None
    hz = lambda k: V(k['x'], k['y'], 41.2 + k['z'] + k['air'])
    for face in DIRS:
        pts = []
        for i in range(n):
            t = i / (n - 1); mix = lambda x, y: tuple(u + (v - u) * t for u, v in zip(x, y)); k = {**b, 'lean': a['lean'] + (b['lean'] - a['lean']) * t}
            o = wp.chest(k, hz(a) + (hz(b) - hz(a)) * t) + wp.sph(*mix(a[h], b[h])); e = wp.sph(*mix(a[d], b[d])); M = Model(face - (a['turn'] + (b['turn'] - a['turn']) * t)); L = w['tip']
            if w['id'] == 'staff': L = 34
            pts += r1(scr(M.pt(o + e * (L + 1)))[:2]) + r1(scr(M.pt(o + e * L * .45))[:2])
        out.append(pts)
    return out
def weapon(w):                                     # one atlas per weapon and sex: its own moves, then the weapon put away over the base moves
    ks = w['ready'] + sum(w['moves'], []); at = len(w['ready']); mv = [[0, at]]
    for m in w['moves']: mv.append([at, len(m)]); at += len(m)
    J = dict(mv=mv, t=[round(k['t'], 3) for k in ks], tilt=[tilt(wp.pose(k, w)) for k in ks], turn=[k['turn'] // 45 for k in ks], fx=[k['fx'] for k in ks], tr={}, tip=[])
    for m, (s0, c) in zip(w['moves'], mv[1:]):
        for i in range(c):
            pr = ks[0] if i == 0 else m[i - 1]; o = [trail(pr, m[i], w, 0) if m[i]['s'] == 1 else None, trail(pr, m[i], w, 1) if m[i]['ls'] == 1 else None, 2 * (m[i]['s'] == 2) + 4 * (m[i]['ls'] == 2)]
            if o[0] or o[1] or o[2]: J['tr'][s0 + i] = o
    for sex in 'mf':
        fr, neck = [], []
        for k in ks:
            P = wp.pose(k, w)
            for d in DIRS:
                M = Model(d - k['turn']); nk, hands, U, B = body(M, P, sex); wp.draw(M, k, w, hands); fr.append(M.L['body']); neck.append(scr(M.pt(nk)))
                if sex == 'm': a, b = tips(k, w, hands); J['tip'].append(r1(scr(M.pt(a))[:2] + scr(M.pt(b))[:2] + scr(M.pt(hands[k['main']][0]))[:2]))
        n = len(fr)
        for name, i, P in BASEF:
            P = {**P, 'sx': sex}
            for d in DIRS: M = Model(d, P['fall']); nk, hands, U, B = body(M, P, sex); M.L = {}; wp.carry(M, w, name, i, P, hands, U, B, V(P['x'], P['y'], HIPZ[sex] + P['z'])); fr.append(M.L.get('weapon', []))
        e = pack(render(fr), f"w/{w['id']}_{sex}", 1024, True); J['f' + sex] = e[:n]; J['c' + sex] = e[n:]; J['n' + sex] = neck
    json.dump(J, open(f"{WEB}/w/{w['id']}.json", 'w'), separators=(',', ':'))
os.makedirs(WEB + '/w', exist_ok=True)
open(WEB + '/weapons.js', 'w', encoding='utf-8').write('// Made by bake.py from tools/weapons.py: the weapon list.\nconst WEAPONS = ' + json.dumps([{k: w[k] for k in ('id', 'th', 'group', 'reach', 'names')} for w in wp.LIST], ensure_ascii=False, separators=(',', ':')) + ', GROUPS = ' + json.dumps(wp.GROUPS, ensure_ascii=False) + ';\n')
only = sys.argv[1].split(',') if len(sys.argv) > 1 else None          # python3 bake.py sword,axe   bakes just those weapons
for w in wp.LIST:
    if not only or w['id'] in only: weapon(w)
if only and 'base' not in only: sys.exit()
meta = dict(moves={}, hair=HAIR_)
n = 0
for k, (f, c, fps) in MOVES.items(): meta['moves'][k] = [n, c, fps]; n += c
for sex in 'mf':
    bod, neck, tl = [], [], []
    for k, (f, c, _) in MOVES.items():
        for fr in range(c):
            P = f(fr); tl.append(tilt(P))
            for d in DIRS:
                M = Model(d, P['fall']); nk, hands, U, B = body(M, P, sex)
                bod.append(M.L['body']); neck.append(scr(M.pt(nk)))
    meta['body_' + sex] = pack(render(bod), 'body_' + sex); meta['neck_' + sex] = neck; meta['tilt'] = tl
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
