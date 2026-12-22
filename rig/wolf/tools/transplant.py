#!/usr/bin/env python3
"""Transplant new body pieces onto the wolf skeleton.

Each new piece is placed so that its landmarks (found the same way on the wolf piece) land where the wolf's
landmarks are in the setup pose. Meshes are rebuilt as grids over the new piece; each vertex takes its bone
weights from the nearest wolf mesh vertices (inverse distance), so the moves bend the new body the same way.

usage: transplant.py SOURCE_CHAR_DIR NEW_PIECES_DIR OUT_CHAR_DIR LABEL

NEW_PIECES_DIR holds head.png torso.png arm_front.png arm_back.png leg_front.png leg_back.png tail.png
(cut with cut_sheet.py from a parts sheet drawn on template 4). The output is a studio character folder
(char.json + images/) with the source's bones, moves and weapons; bake it with bake_spine.py.
"""
import json, math, os, shutil, sys
import numpy as np
from PIL import Image

src, pieces_dir, out_dir, label = sys.argv[1:5]
C = json.load(open(os.path.join(src, 'char.json')))
SK = C['skeleton']

# ------------------------------------------------------------------ setup pose world transforms (y up)
bones = {b['name']: b for b in SK['bones']}
world = {}
for b in SK['bones']:
    r = math.radians(b.get('rotation', 0)); sx = b.get('scaleX', 1); sy = b.get('scaleY', 1)
    la, lb, lc, ld = math.cos(r) * sx, -math.sin(r) * sy, math.sin(r) * sx, math.cos(r) * sy
    x, y = b.get('x', 0), b.get('y', 0)
    p = world.get(b.get('parent'))
    if p is None:
        world[b['name']] = (np.array([[la, lb], [lc, ld]]), np.array([x, y]))
    else:
        M, o = p
        world[b['name']] = (M @ np.array([[la, lb], [lc, ld]]), M @ np.array([x, y]) + o)
names = [b['name'] for b in SK['bones']]


def to_world(bone, p):
    M, o = world[bone]
    return M @ np.asarray(p, float) + o


def to_local(bone, w):
    M, o = world[bone]
    return np.linalg.solve(M, np.asarray(w, float) - o)


skin0 = SK['skins'][0]['attachments']
SLOT_OF = {'arm_back': 'arm_b', 'arm_front': 'arm_f', 'leg_back': 'leg_b', 'leg_front': 'leg_f',
           'torso': 'torso', 'head': 'head', 'tail': 'tail'}


def wolf_mesh(att):
    """image px (u, v) and world position and weight vector of every vertex of a weighted mesh"""
    uvs = np.array(att['uvs']).reshape(-1, 2) * [att['width'], att['height']]
    v = att['vertices']; i = 0; wpos = []; wts = []
    while i < len(v):
        n = int(v[i]); i += 1; p = np.zeros(2); wv = np.zeros(len(names))
        for _ in range(n):
            bi, x, y, w = int(v[i]), v[i + 1], v[i + 2], v[i + 3]; i += 4
            p += w * to_world(names[bi], (x, y)); wv[bi] += w
        wpos.append(p); wts.append(wv)
    return uvs, np.array(wpos), np.array(wts)


def fit_affine(src_pts, dst_pts):
    A = np.hstack([src_pts, np.ones((len(src_pts), 1))])
    X, *_ = np.linalg.lstsq(A, dst_pts, rcond=None)
    return X  # 3x2: [u v 1] @ X = world


def alpha(path):
    return np.asarray(Image.open(path).convert('RGBA'))[..., 3] / 255.0


def rows_center(a, f0, f1):
    ys, xs = np.where(a > 0.5); y0, y1 = ys.min(), ys.max()
    sel = (ys >= y0 + f0 * (y1 - y0)) & (ys <= y0 + f1 * (y1 - y0))
    return xs[sel].mean()


def landmarks(kind, a):
    """two points (image px) defined the same way on wolf and new pieces"""
    ys, xs = np.where(a > 0.5); y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
    h = y1 - y0
    if kind == 'arm':        # shoulder: sleeve centre at the top; fist: centroid of the bottom 22 %
        top = (rows_center(a, 0.30, 0.45), y0)
        sel = ys >= y1 - 0.22 * h
        return np.array([top, (xs[sel].mean(), ys[sel].mean())])
    if kind == 'leg':        # hip: shaft centre at the top; sole: shaft centre at the bottom
        return np.array([(rows_center(a, 0.10, 0.30), y0), (rows_center(a, 0.55, 0.70), y1)])
    if kind == 'torso':
        return np.array([(rows_center(a, 0.0, 0.06), y0), (rows_center(a, 0.94, 1.0), y1)])
    raise ValueError(kind)


def similarity(src2, dst2):
    """2-point similarity image px -> world (image y down, world y up)"""
    s0 = complex(src2[0][0], -src2[0][1]); s1 = complex(src2[1][0], -src2[1][1])
    d0 = complex(*dst2[0]); d1 = complex(*dst2[1])
    k = (d1 - d0) / (s1 - s0)
    return lambda u, v: (lambda z: np.array([z.real, z.imag]))(d0 + k * (complex(u, -v) - s0)), abs(k)


os.makedirs(os.path.join(out_dir, 'images'), exist_ok=True)
new_skin = {}
report = {}
KIND = {'arm_back': 'arm', 'arm_front': 'arm', 'leg_back': 'leg', 'leg_front': 'leg', 'torso': 'torso'}

# global scale from the torso (new px -> world), used for the head and the tail so their size follows the art
wt = skin0['torso']['torso']
uv_t, wp_t, _ = wolf_mesh(wt)
Xt = fit_affine(uv_t, wp_t)
wl = landmarks('torso', alpha(os.path.join(src, 'images', 'torso.png')))
wl_w = np.hstack([wl, np.ones((2, 1))]) @ Xt
nl = landmarks('torso', alpha(os.path.join(pieces_dir, 'torso.png')))
_, S_GLOBAL = similarity(nl, wl_w)

for piece, slot in SLOT_OF.items():
    att = skin0[slot][piece]
    img = Image.open(os.path.join(pieces_dir, piece + '.png')).convert('RGBA')
    a = np.asarray(img)[..., 3] / 255.0
    Hn, Wn = a.shape
    if piece == 'head':
        # region on the head bone. Neck point: below the face, at the skin's centre column, 4 % above its lowest row
        wa = alpha(os.path.join(src, 'images', 'head.png'))
        Hw, Ww = wa.shape
        rot = math.radians(att.get('rotation', 0)); sx, sy = att.get('scaleX', 1), att.get('scaleY', 1)
        def wolf_head_world(u, v):
            lx = (u / Ww - 0.5) * att['width'] * sx; ly = (0.5 - v / Hw) * att['height'] * sy
            p = (att.get('x', 0) + lx * math.cos(rot) - ly * math.sin(rot), att.get('y', 0) + lx * math.sin(rot) + ly * math.cos(rot))
            return to_world('head', p)
        rgb = np.asarray(img)[..., :3].astype(int)
        skin = (a > 0.9) & (rgb[..., 0] > 200) & (rgb[..., 1] > 160) & (rgb[..., 2] > 130) & (rgb[..., 0] - rgb[..., 2] > 25)
        ys, xs = np.where(skin)
        chin_y = np.percentile(ys, 99.5); neck_x = np.median(xs[ys > chin_y - 0.25 * (ys.max() - ys.min())])
        new_neck = np.array([neck_x, chin_y - 0.04 * Hn])
        # the wolf's neck point: the head bone origin, i.e. where the region puts the bone origin
        o = world['head'][1]
        s = S_GLOBAL
        T = lambda u, v: o + s * np.array([u - new_neck[0], -(v - new_neck[1])])
        c = T(Wn / 2, Hn / 2)
        M = world['head'][0]
        loc_c = to_local('head', c)
        dirx = np.linalg.solve(M, np.array([1.0, 0.0]))
        scale_local = s * np.linalg.norm(dirx)
        new_skin.setdefault(slot, {})[piece] = {'x': round(float(loc_c[0]), 3), 'y': round(float(loc_c[1]), 3),
            'rotation': round(math.degrees(math.atan2(dirx[1], dirx[0])), 3),
            'scaleX': round(float(scale_local), 5), 'scaleY': round(float(scale_local), 5),
            'width': Wn, 'height': Hn}
        report[piece] = {'neck_px': new_neck.round(1).tolist(), 'scale': round(s, 4)}
        img.save(os.path.join(out_dir, 'images', piece + '.png'))
        continue

    uv_w, wp_w, wt_w = wolf_mesh(att)
    X = fit_affine(uv_w, wp_w)                       # wolf image px -> world
    if piece == 'tail':
        # base = the end weighted to tail1, tip = the far end; map the new tail's base (right end) and length
        base_i = np.argmax(wt_w[:, names.index('tail1')] - wt_w[:, names.index('tail4')])
        tip_i = np.argmax(wt_w[:, names.index('tail4')])
        ys, xs = np.where(a > 0.5)
        right = xs >= xs.max() - 6
        nb = np.array([xs.max() - 0.14 * Wn, ys[right].mean()])
        nt = np.array([xs.min() + 0.25 * (ys.max() - ys.min()), ys[xs <= xs.min() + 6].mean()])
        T, s = similarity(np.array([nb, nt]), np.array([wp_w[base_i], wp_w[tip_i]]))
    else:
        wl = landmarks(KIND[piece], alpha(os.path.join(src, 'images', piece + '.png')))
        wl_w = np.hstack([wl, np.ones((2, 1))]) @ X
        nl = landmarks(KIND[piece], a)
        T, s = similarity(nl, wl_w)
    report[piece] = {'scale': round(s, 4), 'vs_global': round(s / S_GLOBAL, 3)}

    # grid mesh over the new piece: keep cells that touch the piece
    nx, ny = (10, 10) if piece == 'tail' else (6, 16)
    gx = np.linspace(0, Wn - 1, nx + 1); gy = np.linspace(0, Hn - 1, ny + 1)
    vid = {}; verts = []; tris = []
    def vert(i, j):
        if (i, j) not in vid:
            vid[(i, j)] = len(verts); verts.append((gx[i], gy[j]))
        return vid[(i, j)]
    for j in range(ny):
        for i in range(nx):
            cell = a[int(gy[j]):int(gy[j + 1]) + 1, int(gx[i]):int(gx[i + 1]) + 1]
            if cell.max() < 0.02:
                continue
            v00, v10, v01, v11 = vert(i, j), vert(i + 1, j), vert(i, j + 1), vert(i + 1, j + 1)
            tris += [v00, v10, v11, v00, v11, v01]
    verts = np.array(verts)
    # outer boundary loop first, as Spine expects (hull = its vertex count)
    from collections import Counter, defaultdict
    ec = Counter()
    for t in range(0, len(tris), 3):
        a_, b_, c_ = tris[t:t + 3]
        for e in ((a_, b_), (b_, c_), (c_, a_)):
            ec[tuple(sorted(e))] += 1
    nb = defaultdict(list)
    for (p_, q_), k in ec.items():
        if k == 1:
            nb[p_].append(q_); nb[q_].append(p_)
    loops, seen = [], set()
    for st in list(nb):
        if st in seen:
            continue
        loop = [st]; seen.add(st); prev, cur = None, st
        while True:
            nxt = [x for x in nb[cur] if x != prev and (x not in seen or (x == st and len(loop) > 2))]
            if not nxt:
                break
            if nxt[0] == st:
                break
            prev, cur = cur, nxt[0]; loop.append(cur); seen.add(cur)
        loops.append(loop)
    outer = max(loops, key=len)
    order = outer + [i for i in range(len(verts)) if i not in set(outer)]
    remap = {o: n for n, o in enumerate(order)}
    verts = verts[order]; tris = [remap[t] for t in tris]; hull_n = len(outer)
    wpos = np.array([T(u, v) for u, v in verts])
    # weights: inverse distance from the 4 nearest wolf vertices
    vertices = []
    for p in wpos:
        d = np.linalg.norm(wp_w - p, axis=1); k = np.argsort(d)[:4]
        w = 1.0 / (d[k] + 1e-3) ** 2; wv = (wt_w[k] * w[:, None]).sum(0) / w.sum()
        bi = [b for b in np.argsort(-wv) if wv[b] > 0.02][:3]
        tot = sum(wv[b] for b in bi)
        vertices.append(len(bi))
        for b in bi:
            lx, ly = to_local(names[b], p)
            vertices += [int(b), round(float(lx), 3), round(float(ly), 3), round(float(wv[b] / tot), 4)]
    # hull: boundary edges of the kept cells (Spine needs a hull count; the renderer only uses triangles)
    uvs = (verts / [Wn - 1, Hn - 1]).round(5).flatten().tolist()
    new_skin.setdefault(slot, {})[piece] = {'type': 'mesh', 'path': piece, 'uvs': uvs, 'triangles': tris,
        'vertices': vertices, 'hull': hull_n, 'width': Wn, 'height': Hn}
    img.save(os.path.join(out_dir, 'images', piece + '.png'))

SK['skins'][0]['attachments'] = new_skin
rd = C['rigdef']
for side, piece in (('f', 'leg_front'), ('b', 'leg_back')):
    at = new_skin['leg_' + side][piece]
    uv = np.array(at['uvs']).reshape(-1, 2) * [at['width'] - 1, at['height'] - 1]
    v = at['vertices']; i = 0; wp = []
    while i < len(v):
        n = int(v[i]); i += 1; p = np.zeros(2)
        for _ in range(n):
            bi, x, y, w = int(v[i]), v[i + 1], v[i + 2], v[i + 3]; i += 4
            p += w * to_world(names[bi], (x, y))
        wp.append(p)
    X = fit_affine(uv, np.array(wp))
    al = alpha(os.path.join(out_dir, 'images', piece + '.png'))
    ys, xs = np.where(al > 0.5)
    W_ = np.hstack([np.stack([xs, ys], 1), np.ones((len(xs), 1))]) @ X
    ank = np.array(rd['ankle'][side])
    below = W_[W_[:, 1] <= ank[1] + 2] - ank
    from scipy.spatial import ConvexHull
    hv = ConvexHull(below).vertices
    pts = [[round(float(below[k][0]), 1), round(float(below[k][1]), 1)] for k in hv]
    rd['feet'][side] = {'drop': round(float(-below[:, 1].min()), 3), 'heel': round(float(below[:, 0].min()), 3),
                        'toe': round(float(below[:, 0].max()), 3), 'pts': pts}
    report['foot_' + side] = rd['feet'][side]['drop'], rd['feet'][side]['heel'], rd['feet'][side]['toe']
C['meta']['label'] = label
# weapons and other images come from the wolf for now
for f in os.listdir(os.path.join(src, 'images')):
    dst = os.path.join(out_dir, 'images', f)
    if not os.path.exists(dst):
        shutil.copy(os.path.join(src, 'images', f), dst)
json.dump(C, open(os.path.join(out_dir, 'char.json'), 'w'))
print(json.dumps(report))
