# model.py: the people, their clothes and hair, built from simple shapes and posed by a small 3D skeleton.
# Character frame: x = the character's right, y = forward, z = up. One unit is about one pixel.
import math, struct
import numpy as np
V = lambda *a: np.array(a, float)
SKIN, HAIR, CLOTH, STEEL, GOLD, PANTS, LEATHER, CAPE, WHITE, BLADE, GEM, GLOVE = 0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12
PITCH = 0.47

HEAD = .66; SLIM = .9                                         # size of the head against the body
TALL = 1.12                                        # length of the spine and arms
def rx(d): c, s = math.cos(math.radians(d)), math.sin(math.radians(d)); return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def ry(d): c, s = math.cos(math.radians(d)), math.sin(math.radians(d)); return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def rz(d): c, s = math.cos(math.radians(d)), math.sin(math.radians(d)); return np.array([[c,-s,0],[s,c,0],[0,0,1]])
unit = lambda v: v / (np.linalg.norm(v) + 1e-9)
def aim(sw, ab):                                   # direction of a limb: swing forward from hanging, then away from the body
    a, b = math.radians(sw), math.radians(ab); return V(math.sin(b), math.sin(a) * math.cos(b), -math.cos(a) * math.cos(b))

class Model:
    def __init__(s, face, fall=0): a = math.radians(face); s.F = rx(-fall); s.up = V(0, abs(math.sin(math.radians(fall))) * 40, max(0, math.sin(math.radians(abs(fall)))) * 5); s.R = np.array([[math.cos(a), math.sin(a), 0], [-math.sin(a), math.cos(a), 0], [0, 0, 1]]); s.L = {}; s.layer = 'body'; s.g = 0
    def w(s, p): return s.R @ s.F @ p
    def pt(s, p): return s.R @ (s.F @ p + s.up)
    def add(s, f, c, r):
        c = s.pt(c); f[28:31] = c; f[31] = r; s.L.setdefault(s.layer, []).append(f)
    def grp(s): s.g += 1; return s.g
    def cone(s, m, a, b, r1, r2, g=None, k=0, flat=None, clip=None):
        if s.layer in ('head', 'hair'): r1, r2, k = r1 * HEAD, r2 * HEAD, k * HEAD
        f = [0.] * 32; a, b = np.asarray(a, float), np.asarray(b, float); f[0:4] = [0, m, s.grp() if g is None else g, k]; f[4:7] = s.pt(a); f[7:10] = s.pt(b); f[10:12] = [r1, r2]
        if flat: f[12:15] = s.w(unit(flat[0])); f[15] = flat[1]
        f[24] = -1
        if clip: f[24:27] = [0, clip[0], clip[1]]
        s.add(f, (a + b) / 2, np.linalg.norm(a - b) / 2 + max(r1, r2) + 1)
    def solid(s, t, m, c, h, ax=None, rnd=0, g=None, k=0, clip=None):
        if s.layer in ('head', 'hair'): h, rnd, k = tuple(x * HEAD * (SLIM if i == 0 else 1) for i, x in enumerate(h)), rnd * HEAD, k * HEAD; clip = clip and (clip[0], clip[1] * HEAD, clip[2] * HEAD)
        f = [0.] * 32; c = np.asarray(c, float); ax = np.eye(3) if ax is None else ax; f[0:4] = [t, m, s.grp() if g is None else g, k]; f[4:7] = s.pt(c)
        for i in range(3): f[7 + i * 3:10 + i * 3] = s.w(ax[:, i])
        f[16:19] = h; f[19] = rnd; f[24] = -1
        if clip: f[24:27] = clip
        s.add(f, c, (max(h) if t == 1 else math.sqrt(sum(x * x for x in h)) + rnd) + 1)
    def ell(s, m, c, h, **k): s.solid(1, m, c, h, **k)
    def box(s, m, c, h, rnd=.4, **k): s.solid(2, m, c, h, rnd=rnd, **k)

BASE = dict(x=0, y=0, z=0, yaw=0, lean=0, side=0, tw=0,                       # hips and spine
            ra=(8, 14), rf=(24, 4), la=(8, 14), lf=(24, 4),                    # arms: upper (swing, out), forearm (swing, out)
            rl=(4.4, -1.0, 0, 0, 10), ll=(4.4, 1.6, 0, 0, 10),                 # feet: x, y, height, toe pitch, toe out
            hp=0, hy=0, hr=0, cape=8, csw=0, w=(100, 10), wr=0, sit=0, sheath=1, fall=0) # head, cape swing, weapon direction

def body(M, P, sex, outfit='knight'):
    f = sex == 'f'; hipz = 41.2 if not f else 40.4; hip = V(P['x'], P['y'], hipz + P['z'])
    B = rz(P['yaw']); T = B @ rx(-P['lean']) @ ry(P['side']); U = T @ rz(P['tw'])      # pelvis, spine, shoulders
    at = lambda r, y, z, A=T: hip + A @ V(r, y, z * (1 if A is B else TALL))
    sx, sy = (1, 1) if not f else (.88, .9)
    M.layer = 'body'
    # legs
    knees = []
    for sgn, key in ((1, 'rl'), (-1, 'll')):
        x, y, h, tp, out = P[key]; hj = hip + B @ V(sgn * 3.9, 0, -1); an = V(P['x'] * .0 + x * sgn, y, 3.4 + h); th, sh = 18.8, 18
        F = B @ rz(-sgn * out); fw = F @ ((V(.2, .2, 1) if sgn > 0 else V(-1, .5, .12)) if P['sit'] else V(0, 1, 0)); d = an - hj; L = np.linalg.norm(d); 
        if L > th + sh - .05: an = hj + d / L * (th + sh - .05); d = an - hj; L = th + sh - .05
        ca = (th * th + L * L - sh * sh) / (2 * th * L); u = d / L; n = unit(fw - u * (fw @ u)); kn = hj + u * th * ca + n * th * math.sqrt(max(0, 1 - ca * ca)); knees.append(kn)
        g = M.grp(); M.cone(PANTS, hj, kn, 4.3 * (1 if not f else .95), 3.1, g=g, k=1.5); M.cone(PANTS, kn, an, 3.1, 2.6, g=g, k=1.5)
        sd = unit(an - kn); M.cone(STEEL, kn + sd * 2.6, an - sd * .2, 3.5 if not f else 3.2, 2.9 if not f else 2.6); M.cone(GOLD, kn + sd * 2.2, kn + sd * 3.3, 3.8 if not f else 3.5, 3.7 if not f else 3.4)
        A = F @ rx(tp); toe = an + A @ V(0, 5.0, -1.3); heel = an + A @ V(0, -1.6, -1.2); M.cone(STEEL, heel, toe, 2.5, 2.2, g=M.grp()); kz = -unit(sd + unit(hj - kn) * -1); ky = unit(n - kz * (n @ kz)); M.ell(STEEL, kn + ky * 1.1, (3.2, 2.7, 3.3), ax=np.stack([np.cross(ky, kz), ky, kz], 1))
        M.box(LEATHER, an + A @ V(0, 1.9, -3.2), (2.2, 4.8, .35), ax=A, rnd=.3)
    st = abs(P['rl'][1] - P['ll'][1]) * .22
    # hips, tunic and belt
    M.ell(PANTS, at(0, 0, 0, B), (7 * sx + .2, 5.2, 5), ax=B)
    fl = 1.13 if f else 1.0; sk = dict(ax=B, g=M.grp()); skz = -13.4 if not f else -11.6
    if not P['sit']:
        M.ell(CLOTH, at(0, 0, 1, B), (8.5 * sx * fl + .3, 6.9 + st + (1 if f else 0), 15), clip=(2, skz, 3), **sk); M.ell(WHITE if f else GOLD, at(0, 0, 1, B), (8.8 * sx * fl + .3, 7.2 + st + (1 if f else 0), 15.2), ax=B, clip=(2, skz - .5, skz + 1.2))
        M.box(WHITE, at(0, 6.0 + st, -4.2, B), (2.5, .7, 8.4), ax=B @ rx(7 + st), rnd=.3); M.ell(GEM, at(0, 7.4 + st * 1.05, -6, B), (1.5, .8, 2), ax=B)
    else: M.ell(CLOTH, at(0, 2, 0, B), (8.8 * sx, 8.4, 6), ax=B)
    M.ell(CLOTH, at(0, 0, 7.4), (6.1 * sx, 4.6 * sy, 8), ax=T)
    M.ell(LEATHER, at(0, 0, 3.2), (7.6 * sx, 6.1 * sy + st * .4, 6), ax=T, clip=(2, -1.3, 1.3)); M.box(GOLD, at(0, 6.1 * sy + st * .4, 3.2), (1.7, .5, 1.5), ax=T, rnd=.3)
    # breastplate
    cw, cd = (8.1, 5.9) if not f else (6.9, 5.4); c = at(0, .3, 16.2, U)
    M.ell(STEEL, c, (cw, cd, 9.6), ax=U, clip=(2, -7.2, 10)); M.ell(GOLD, c, (cw + .5, cd + .5, 9.9), ax=U, clip=(2, -7.8, -5.7))
    if f: M.ell(STEEL, at(0, 2.8, 16.4, U), (6, 4.2, 3.9), ax=U)
    M.cone(GOLD, at(0, .3, 22.4, U), at(0, .5, 24.4, U), 4.1 * sx, 3.6 * sx); M.cone(STEEL, at(0, .3, 21, U), at(0, .5, 22.8, U), 6 * sx, 4.6 * sx)
    fy = 6.2 if not f else 6.6; M.ell(GOLD, at(0, fy - .3, 17.2, U), (2.8, 1, 3.1), ax=U); M.ell(GEM, at(0, fy + .4, 17.2, U), (1.7, 1, 2), ax=U)
    # arms
    hands = {}
    for sgn, a, b, n in ((1, 'ra', 'rf', 'r'), (-1, 'la', 'lf', 'l')):
        sj = at(sgn * (8.3 if not f else 6.9), 0, 20.4, U); d1, d2 = aim(*P[a]), aim(*P[b]); d1[0] *= sgn; d2[0] *= sgn; d1, d2 = U @ d1, U @ d2; el = sj + d1 * 11; ha = el + d2 * 10.6; hands[n] = (ha, d2)
        t = 1 if not f else .88; M.cone(CLOTH, sj, el, 3.2 * t, 2.7 * t); M.cone(STEEL, el - d2 * .2, ha - d2 * 1.4, 3.15 * t, 2.55 * t); M.cone(GOLD, el + d2 * .1, el + d2 * 1.1, 3.6 * t, 3.5 * t); M.ell(GLOVE, ha, (2.5 * t, 2.5 * t, 2.7 * t))
        ax = np.stack([unit(np.cross(d1, V(0, 1, 0.01))), unit(np.cross(np.cross(d1, V(0, 1, 0.01)), d1)), -d1], 1); pc = sj + U @ V(sgn * .7, 0, .9) + d1 * .6; ps = (4.1 * t, 4.4 * t, 4.2 * t)
        M.ell(STEEL, pc, ps, ax=ax, clip=(2, -2.3, 9)); M.ell(GOLD, pc, tuple(q + .45 for q in ps), ax=ax, clip=(2, -2.9, -1.4))
    # cape: a row of long folds
    if not P['sit']:
        g = M.grp(); top = [at(i * 2.7 * sx, -4.6 * sy, 21.6 - abs(i) * .5, U) for i in range(-2, 3)]; n1, n2, n3 = 12, 13, 12
        for i, p in zip(range(-2, 3), top):
            wv = 1.1 * math.sin(i * 2.1 + P['csw'] * .35); q = p; a = P['cape']
            for L, da, sp, r in ((n1, .55, .75, 2.2), (n2, 1.0, .95, 2.5), (n3, 1.55, .8, 2.6)):
                an = math.radians(4 + a * da + wv * 2); e = q + B @ V(i * sp + math.sin(math.radians(P['csw'])) * L * da * .6, -math.sin(an) * L, -math.cos(an) * L); M.cone(CAPE, q, e, r - .25, r, g=g, k=.7, flat=(B @ V(0, 1, .1), 1.35)); q = e
        M.ell(GOLD, at(6.2 * sx, 3.4 * sy, 21.8, U), (1.5, 1.2, 1.5)); M.ell(GOLD, at(-6.2 * sx, 3.4 * sy, 21.8, U), (1.5, 1.2, 1.5))
    # scabbard on the left hip, with the hilt showing while the sword is away
    d = unit(B @ V(-.18, -.82, -.56)); q = at(-7.4 * sx, 1.2, 2.4, B); ax = np.stack([unit(np.cross(d, V(0, 0, 1))), np.cross(unit(np.cross(d, V(0, 0, 1))), d), d], 1)
    if not P['sit']:
        M.box(LEATHER, q + d * 10.5, (.7, 1.9, 11), ax=ax, rnd=.5); M.box(GOLD, q + d * .4, (1, 2.3, 1), ax=ax, rnd=.4); M.box(GOLD, q + d * 21.4, (1, 2.1, 1.2), ax=ax, rnd=.4)
        if P['sheath']: M.box(GOLD, q - d * 1.6, (.8, 4.4, .7), ax=ax, rnd=.4); M.cone(LEATHER, q - d * 2, q - d * 7, 1.1, 1.1); M.ell(GEM, q - d * 8, (1.6, 1.6, 1.6))
    neck = at(0, .7, 25.4, U); return neck, hands, U, B

def frame_of(P): return rz(P['yaw'] + P['hy']) @ rx(-P['hp']) @ ry(P['hr'])

def head(M, neck, H, sex):
    M.layer = 'head'; f = sex == 'f'; p = lambda x, y, z: neck + H @ V(x * SLIM, y, z) * HEAD
    M.cone(SKIN, p(0, -1, -3.6), p(0, .2, 6), 4 if not f else 3.4, 3.9 if not f else 3.3); g = M.grp()
    M.ell(SKIN, p(0, 0, 14.2), (10.7, 11.2, 11), ax=H, g=g, k=3); M.ell(SKIN, p(0, 2.9, 8.2), (7.4 if not f else 6.8, 7.4, 6), ax=H, g=g, k=3); M.ell(SKIN, p(0, 5.4, 4), (3.6 if not f else 3, 3.8, 3.2), ax=H, g=g, k=3)
    for s in (1, -1): M.ell(SKIN, p(s * 10.6, -.8, 11.6), (1.5, 2.3, 3), ax=H)

def hair(M, neck, H, style):
    M.layer = 'hair'; p = lambda x, y, z: neck + H @ V(x * SLIM, y, z) * HEAD; g = M.grp()
    lock = lambda a, b, r1, r2=.35: M.cone(HAIR, p(*a), p(*b), r1, r2, g=M.grp())
    cap = lambda z, h=(12.2, 11.7, 11.6), lo=-9: M.ell(HAIR, p(0, -3.0, z), h, ax=H, g=M.grp(), clip=(2, lo, 20))
    top = lambda x, y, r: 17 + 11.6 * math.sqrt(max(.02, 1 - (x / 12.2) ** 2 - ((y + 3) / 11.7) ** 2)) - r * .82        # root of a lock just under the skin of the cap
    fringe = lambda x, y, e, r1, r2=.35: lock((x, y, top(x, y, r1)), e, r1, r2)
    def strands(n, lo, r=1.7):                     # long flat ridges from the crown round the back
        for i in range(n):
            t = math.radians(-118 + 236 * i / (n - 1)); q = None; g2 = M.grp()
            for ph in (14, 42, 70, lo):
                a = math.radians(ph); e = p(12 * math.sin(a) * math.sin(t), -3 - 11.4 * math.sin(a) * math.cos(t), 17 + 11.3 * math.cos(a))
                if q is not None: M.cone(HAIR, q, e, r * (.8 if ph == 42 else 1), r, g=g2)
                q = e
    if style == 'spiky':
        cap(17.2, lo=-7.5)
        for x, dx, z in ((-8.6, -3.4, 13.8), (-5, -2.6, 15.6), (-1, -2.8, 16.8), (3.2, -2.2, 16.4), (7, -.6, 15.2)): fringe(x + 1.6, 4.6, (x + dx, 12.1 - abs(x + dx) * .34, z), 3.3)
        for s in (1, -1): lock((s * 9.9, .8, 19), (s * 11.6, 2, 9), 2.6); lock((s * 10.8, -4, 19), (s * 13.6, -6, 7.2), 3)
        for x, y, z, a, b, c, r in ((-3.4, 4, 26.6, -8, 5, 32.4, 4.2), (3.4, 2, 27, 5.4, 1, 34, 4.6), (-7.6, -2, 24, -14.4, -3, 28, 4.4), (8, -3, 24, 14.8, -4.6, 27, 4.4), (0, -5, 26.6, -1.4, -11, 34, 5), (-5.6, -9, 21.6, -10, -17.6, 23.6, 4.8), (5.6, -9, 21.6, 10, -17.8, 22.6, 4.8), (0, -11.6, 17, 0, -20, 16.6, 5), (-6.4, -9.8, 13, -9.6, -15.4, 8, 4), (6.4, -9.8, 13, 9.6, -15.4, 7.6, 4), (0, -11.4, 10.6, .4, -15.4, 4, 4)): lock((x, y, z), (a, b, c), r)
    if style == 'part':
        cap(16.8, lo=-11)
        for s in (1, -1): fringe(s * .8, 3.4, (s * 8.4, 10.6, 17.4), 3.5, 1.3); fringe(s * 5.4, 4.2, (s * 11.3, 5.2, 12.4), 3.4, .7); lock((s * 9.4, .4, 19.4), (s * 11.8, 1.6, 5.6), 3, .5); lock((s * 10, -3, 18), (s * 11.6, -2.4, 3.4), 3.6, .7); lock((s * 7, -8.6, 16), (s * 9.4, -10.4, 2), 4, .8)
        strands(9, 92); fringe(2, 4, (-3.6, 12.2, 18.8), 2.8, .5); lock((0, -11, 16), (0, -13, .8), 4.4, .9); lock((3.6, -10.6, 15), (4.6, -12.6, 1.6), 3.8, .8); lock((-3.6, -10.6, 15), (-4.6, -12.6, 1.2), 3.8, .8)
    if style == 'knot':
        cap(16.8, lo=-8.6)
        for x, dx, z in ((-6.4, -2.6, 14.6), (6.6, 2.4, 15), (2, 4.6, 17.4)): fringe(x * .6, 4.2, (x + dx, 11.8 - abs(x + dx) * .26, z), 2.7)
        for s in (1, -1): lock((s * 10.5, .6, 19), (s * 11.4, 1.4, 7.4), 2.4)
        strands(8, 98, 1.4); M.cone(GEM, p(0, -10.6, 25.6), p(0, -11.6, 26.4), 3, 3); a = (0, -12, 27)
        for x, y, z in ((-4, -19, 31), (3.4, -20, 32), (0, -22.6, 27), (-2.6, -22, 21.6), (3, -21.4, 20.6), (.4, -20, 14.4)): lock(a, (x, y, z), 3.4, .5)
    if style == 'long':
        cap(17, lo=-11.6)
        for i, x in enumerate((-9, -5.6, -2, 1.8, 5.4, 9)): fringe(x * .8, 4.4, (x * 1.06, 12.1 - abs(x) * .42, 14.8 + (i % 2) * .9), 3, .9)
        strands(9, 96)
        for s in (1, -1): lock((s * 9.8, 1.2, 19), (s * 11, 3.2, -3.6), 2.9, .7); lock((s * 10.8, -3, 19), (s * 12, -3, -9), 3.6, 1)
        for x in (-8.4, -4.4, 0, 4.4, 8.4): lock((x, -9.6 + abs(x) * .3, 18), (x * 1.18, -11.6 + abs(x) * .22, -13.6 + abs(x) * .3), 4.5, 1.7)
    if style == 'pony':
        cap(16.8, lo=-9.4)
        for x, dx, z in ((-8, -2.6, 13.6), (-4, -2.4, 15.2), (0, -2, 16.2), (4, -1, 16), (7.6, .8, 14.4)): fringe(x + 1.4, 4.4, (x + dx, 12 - abs(x + dx) * .36, z), 3, .6)
        for s in (1, -1): lock((s * 10.6, 1, 20), (s * 11, 3, 1.6), 2.3, .5)
        strands(8, 104, 1.4); M.cone(GEM, p(0, -12, 24.6), p(0, -13.8, 25.6), 3.5, 3.5); pts = [(0, -14.4, 25.8), (0, -21, 23), (0, -22.8, 13), (.6, -21, 1.6), (0, -18.6, -8)]; rr = (3.6, 4.7, 4.9, 3.9, .6); g = M.grp()
        for i in range(4): M.cone(HAIR, p(*pts[i]), p(*pts[i + 1]), rr[i], rr[i + 1], g=g, k=1)
        lock((2.4, -21, 22), (4.6, -22, -2), 3.2, .5); lock((-2.4, -21, 22), (-4.6, -22, .6), 3.2, .5)
    if style == 'bob':
        cap(17, lo=-11)
        for i, x in enumerate((-8.4, -5, -1.4, 2.4, 6, 9.2)): fringe(x * .8 + 1, 4.6, (x * 1.02 - 1, 12.2 - abs(x) * .42, 14.6 + (i % 2)), 3.1, 1)
        strands(9, 92)
        for s in (1, -1): lock((s * 9.6, 1, 18.6), (s * 10.6, 4, 3.6), 3.6, 1.1); lock((s * 10.8, -2, 18), (s * 11, 1.4, 1.8), 4.4, 1.3); lock((s * 8.6, -7.6, 17), (s * 8.4, -7.2, .8), 4.8, 1.5)
        for x in (-4, 0, 4): lock((x, -10.6, 17), (x * 1.1, -10.6, .6), 4.8, 1.6)
        M.box(GEM, p(-10.2, 5.4, 19.4), (.6, 2.6, .8), ax=H @ rz(30))

def sword(M, hand, d, B, roll=0):
    M.layer = 'weapon'; d = unit(d); s = unit(np.cross(d, V(0, 0, 1) if abs(d[2]) < .93 else B @ V(0, 1, 0))); n = np.cross(s, d); c, k = math.cos(math.radians(roll)), math.sin(math.radians(roll)); s, n = s * c + n * k, n * c - s * k; ax = np.stack([s, n, d], 1)
    M.cone(LEATHER, hand - d * 3.6, hand + d * 2.6, 1.15, 1.15); M.ell(GOLD, hand - d * 4.6, (1.7, 1.7, 1.7)); M.box(GOLD, hand + d * 3.4, (.9, 5, .8), ax=ax, rnd=.5); M.ell(GEM, hand + d * 3.4, (1.5, 1.5, 1.5))
    g = M.grp(); M.box(BLADE, hand + d * 16.4, (.45, 1.75, 12.4), ax=ax, rnd=.35, g=g); M.cone(BLADE, hand + d * 28.4, hand + d * 33, 1.9, .3, g=g, flat=(s, 2.6))

def write(frames, path):                           # frames: list of primitive lists
    with open(path, 'wb') as f:
        f.write(struct.pack('i', len(frames))); f.write(np.array([len(x) for x in frames], np.int32).tobytes())
    with open(path, 'wb') as f:
        f.write(struct.pack('i', len(frames)))
        for x in frames: f.write(struct.pack('i', len(x))); f.write(np.array(x, np.float32).tobytes() if x else b'')

def face_points(M, neck, H):                       # where the eyes and mouth land on screen: x, y, visible 0/1
    out = []; view = np.array([0, -math.cos(PITCH), math.sin(PITCH)])
    for p, n in ((V(4.7, 10.2, 11.2), V(.46, .88, 0)), (V(-4.7, 10.2, 11.2), V(-.46, .88, 0)), (V(0, 10.9, 5.6), V(0, 1, -.1))):
        w = M.pt(neck + H @ (p * V(SLIM, 1, 1)) * HEAD); out.append([round(float(w[0]), 2), round(float(-(w[1] * math.sin(PITCH) + w[2] * math.cos(PITCH))), 2), round(float((M.w(H @ n)) @ view), 2)])
    return out
