# weapons.py: the 30 weapon types of the game: their shapes, how they are carried, and the moves made with each one.
# Directions are (azimuth, elevation): azimuth 0 = forward, + = to the right; elevation + = up (past 90 = over the head and back).
# Hands are (azimuth, elevation, distance) around the middle of the shoulders.
import math
from model import *
S, C, rad = math.sin, math.cos, math.radians
def sph(az, el, r=1.0): a, e = rad(az), rad(el); return V(C(e) * S(a), C(e) * C(a), S(e)) * r
class Grip:                                        # the frame of a weapon: l along it, e toward its edge, f across its flat
    def __init__(s, M, at, d, e, x): s.M, s.o, s.d, s.e, s.x = M, at, d, e, x; s.ax = np.stack([x, e, d], 1)
    def __call__(s, l, e=0, f=0): return s.o + s.d * l + s.e * e + s.x * f
    def rod(s, m, l0, l1, r0, r1=None, **k): s.M.cone(m, s(l0), s(l1), r0, r0 if r1 is None else r1, **k)
    def line(s, m, a, b, r0, r1=None, **k): s.M.cone(m, s(*a), s(*b), r0, r0 if r1 is None else r1, **k)
    def box(s, m, c, h, **k): s.M.box(m, s(*c), h, ax=s.ax, **k)         # half sizes: across the flat, toward the edge, along
    def ball(s, m, c, h, **k): s.M.ell(m, s(*c), h if isinstance(h, tuple) else (h, h, h), ax=s.ax, **k)
    def blade(s, l0, l1, w, e0=0, tip=5, m=BLADE):
        g = s.M.grp(); s.box(m, ((l0 + l1) / 2, e0), (.45, w, (l1 - l0) / 2), rnd=.35, g=g); s.M.cone(m, s(l1 - .4, e0), s(l1 + tip, e0), w + .2, .3, g=g, flat=(s.x, 2.6))
    def arc(s, m, pts, r, flat=2.4):               # a curved blade through points (l, e), thick to thin
        g = s.M.grp(); n = len(pts) - 1
        for i in range(n): a, b = r[0] + (r[1] - r[0]) * i / n, r[0] + (r[1] - r[0]) * (i + 1) / n; s.line(m, pts[i], pts[i + 1], a, b, g=g, k=.5, flat=(s.x, flat))
def grip(M, at, az, el, roll=0):
    a, e = rad(az), rad(el); s = V(C(a), -S(a), 0); d = sph(az, el); n = np.cross(s, d); c, k = C(rad(roll)), S(rad(roll)); return Grip(M, at, d, -n * c + s * k, s * c + n * k)
def grip_to(M, at, d, flat): d = unit(d); x = unit(flat - d * (flat @ d)); return Grip(M, at, d, np.cross(d, x), x)
WOOD, STONE = 13, 15

# ---------------------------------------------------------------- shapes. st = extra state of the frame
def sword(g, st, k=1.0, w=1.75): g.rod(LEATHER, -3.6, 2.6, 1.15); g.ball(GOLD, (-4.6,), 1.7); g.box(GOLD, (3.4,), (.9, 5, .8), rnd=.5); g.ball(GEM, (3.4,), 1.5); g.blade(4, 28.4 * k, w)
def axe(g, st): g.rod(WOOD, -5, 25, 1.25); g.ball(GOLD, (-5.4,), 1.6); g.box(STEEL, (20.5, 0), (1.5, 2.2, 3)); g.arc(BLADE, [(14, 7), (17.6, 8.8), (21, 9.2), (24.6, 8.6), (28, 6.6)], (1.7, 1.7)); g.box(STEEL, (20.6, 4.6), (.6, 4, 3.4)); g.line(STEEL, (20.5, -2), (20.5, -6), 1.7, .4)
def mace(g, st):
    g.rod(LEATHER, -4, 4, 1.35); g.rod(STEEL, 4, 17, 1.2); g.ball(GOLD, (-4.6,), 1.7); g.ball(STEEL, (20.5,), (4.2, 4.2, 4.6)); g.ball(GOLD, (16,), (2.3, 2.3, 1))
    for e, f in ((1, 0), (-1, 0), (0, 1), (0, -1), (.7, .7), (-.7, -.7), (.7, -.7), (-.7, .7)): g.line(STEEL, (20.5, e * 3.4, f * 3.4), (20.5, e * 7, f * 7), 1.7, .4)
    g.line(STEEL, (24, 0), (28.6, 0), 1.7, .4)
def spear(g, st, lo=-15, hi=30): g.rod(WOOD, lo, hi, 1.15); g.rod(GOLD, hi - 2, hi + .6, 1.7); g.rod(GOLD, lo - 1, lo + 1, 1.6); g.blade(hi + 1, hi + 6, 2.2, tip=7); g.line(CAPE, (hi - 1, 1), (hi - 7, 3.4), 1.6, .6)
def gsword(g, st): g.rod(LEATHER, -11, 2.6, 1.3); g.ball(GOLD, (-12,), 2.1); g.box(GOLD, (4,), (1.2, 7.2, 1.1), rnd=.6); g.ball(GEM, (4,), 2.1); g.blade(5, 42, 3.4, tip=8); g.box(STEEL, (21,), (.95, .9, 15), rnd=.2)
def gaxe(g, st):
    g.rod(WOOD, -15, 33, 1.5); g.rod(GOLD, -16.4, -13.6, 2); g.box(STEEL, (27,), (2, 2.6, 4)); g.line(STEEL, (32, 0), (39, 0), 1.9, .4)
    for s in (1, -1): g.box(STEEL, (27, 6 * s), (.8, 4.4, 4.8)); g.arc(BLADE, [(16.6, 9 * s), (21, 12.4 * s), (27, 13.6 * s), (33, 12.4 * s), (37.4, 9 * s)], (2.1, 2.1))
def hammer(g, st):
    g.rod(WOOD, -15, 28, 1.6); g.rod(GOLD, -16.4, -13.6, 2.1); g.box(STEEL, (29,), (5.4, 9, 5.2), rnd=.9)
    for s in (1, -1): g.box(GOLD, (29, 7.6 * s), (6, 1.1, 5.8), rnd=.6)
    g.ball(GEM, (29, 0, 5.4), (1.2, 2.6, 2.6)); g.ball(GEM, (29, 0, -5.4), (1.2, 2.6, 2.6)); g.ball(GOLD, (35.6,), (2.2, 2.2, 1.2))
def halberd(g, st): spear(g, st, -24, 40); g.arc(BLADE, [(30, 5), (33.4, 8), (37.6, 9), (42, 7.4)], (1.9, 1.2)); g.box(STEEL, (36, 4), (.6, 4, 2.4)); g.line(STEEL, (36, -1.4), (34, -7.6), 1.7, .4)
def scythe(g, st): g.rod(WOOD, -22, 36, 1.35); g.rod(GOLD, -23.4, -21, 1.9); g.rod(GOLD, 33, 37, 2); g.line(WOOD, (-7, 0), (-7, 5), 1.2); g.arc(BLADE, [(36, 1), (38.4, 9), (37.6, 17), (33.6, 24), (27, 29.4)], (3, .5), 2.6); g.ball(GEM, (36.6, .4), 2)
def staff(g, st):
    g.rod(WOOD, -33, 33, 1.45)
    for s in (1, -1): g.rod(GOLD, 26 * s, 34.6 * s, 1.95); g.rod(GEM, 22.6 * s, 24 * s, 1.9)
    g.rod(LEATHER, -6, 6, 1.7)
def twin(g, st): g.rod(LEATHER, -3.4, 2.4, 1.1); g.ball(GOLD, (-4,), 1.5); g.ball(GOLD, (3,), (1.8, 2.8, .9)); g.arc(BLADE, [(3.6, 0), (11, -.4), (18, -.6), (24, 0), (28.6, 1.8)], (1.8, .5))
def dagger(g, st): g.rod(LEATHER, -3, 2, 1.1); g.ball(GEM, (-3.6,), 1.4); g.box(GOLD, (2.6,), (.8, 3, .7), rnd=.4); g.blade(3, 11, 1.45, tip=5)
def sickle(g, st): g.rod(WOOD, -4, 8, 1.25); g.rod(GOLD, 7, 9.4, 1.6); g.arc(BLADE, [(9, .4), (15, -1.4), (20.4, 1.6), (22, 8), (19, 13.4)], (2, .5)); g.line(LEATHER, (-4, 0), (-6.6, 0), 1.6, 1.4)
def knuckle(g, st):
    g.rod(STEEL, -6.4, -1.6, 3.5, 3.9); g.rod(GOLD, -6.8, -5.4, 4); g.box(STEEL, (1.4,), (3.2, 3.2, 2.7), rnd=1)
    for e in (-2.4, 0, 2.4): g.line(GOLD, (4, e), (6.6, e), 1.4, .5)
    g.ball(GEM, (1, 0, 3.6), (1, 1.9, 1.9)); g.ball(GEM, (1, 0, -3.6), (1, 1.9, 1.9))
def claw(g, st):
    g.rod(STEEL, -6, -.6, 3.2, 3.5); g.rod(GOLD, -.4, 1.4, 3.6)
    for f in (-2.8, 0, 2.8): q = g.M.grp(); g.line(BLADE, (1, 0, f), (9, -1, f), 1.15, 1.05, g=q); g.line(BLADE, (9, -1, f), (15.6, 1.4, f), 1.05, .3, g=q)
def bow(g, st):
    pull = st.get('pull', 0); q = 1 + pull * .012; g.rod(LEATHER, -.6, .6, 1.5)
    for s in (1, -1):
        g.arc(WOOD, [(.6, 0), (2.2, 7 * s), (-.6, 14.6 * s), (-5.4 - pull * .22, 21 * s / q)], (1.7, 1.2), 1); g.line(GOLD, (-5 - pull * .2, 20.4 * s / q), (-7 - pull * .22, 23.4 * s / q), 1.3, .5); g.line(GOLD, (1.8, 4.6 * s), (2.3, 7 * s), 1.9)
        g.line(WHITE, (-5.8 - pull * .22, 21.6 * s / q), (-6 - pull, 0), .62)
    if st.get('arrow'): g.rod(WOOD, -6 - pull, 17 - pull, .85); g.rod(BLADE, 17 - pull, 22 - pull, 1.7, .3); g.line(GEM, (-5.4 - pull, 1), (-1.6 - pull, 1), 1); g.line(GEM, (-5.4 - pull, -1), (-1.6 - pull, -1), 1)
def xbow(g, st):
    g.box(WOOD, (5, 0), (1.5, 1.9, 13), rnd=.6); g.box(WOOD, (-10, 1.6), (1.6, 3, 3.6), rnd=.8); g.rod(LEATHER, 0, 0, 1); g.line(WOOD, (-1, 2), (-2.4, 5.6), 1.4); g.box(GOLD, (16.6, 0), (2.2, 2.4, 1.6), rnd=.5); c = st.get('cock', 1) * 8
    for s in (1, -1): u = g.M.grp(); g.line(STEEL, (17, -.6, 0), (15, -.6, 7 * s), 1.6, 1.4, g=u); g.line(STEEL, (15, -.6, 7 * s), (10.6, -.6, 13 * s), 1.4, .9, g=u); g.line(WHITE, (10.8, -1.4, 12.8 * s), (10.6 - c, -1.8, 0), .62)
    if st.get('cock', 1): g.line(WOOD, (2, -2.4), (17, -2.4), .9); g.line(BLADE, (17, -2.4), (22, -2.4), 1.6, .3)
def pistol(g, st): g.line(WOOD, (-.4, 2), (1.8, -1), 1.6, 1.7); g.box(WOOD, (4.4, -1.8), (1.3, 1.4, 4.4), rnd=.5); g.line(STEEL, (4, -3), (15, -3), 1.45); g.line(GOLD, (14, -3), (16, -3), 1.9); g.line(GOLD, (1.4, -3.4), (0, -5.6), 1.1, .8); g.ball(GEM, (3.6, -1.8), (1.9, 1.1, 1.1)); g.ball(GOLD, (-.8, 2.8), 1.6)
def shotgun(g, st):
    p = st.get('pump', 0); g.line(WOOD, (0, 1), (-11, 3.4), 2, 2.8); g.box(STEEL, (3, -.4), (1.7, 2.3, 4.4), rnd=.5); g.box(GOLD, (3, -.6), (2, .8, 2.6), rnd=.3)
    for f in (-1.35, 1.35): g.line(STEEL, (6, -1.2, f), (28, -1.2, f), 1.5)
    g.box(WOOD, (14 - p, .8), (2.5, 1.9, 4.6), rnd=.7); g.box(GOLD, (27.4, -1.2), (3, 1.7, .8), rnd=.4)
def star(g, st):
    if st.get('gone'): return
    a0 = st.get('spin', 0); o = 13
    for i in range(4):
        a = rad(a0 + i * 90); u, v = C(a), S(a); q = g.M.grp(); s = [(o + u * r - v * t, v * r + u * t) for r, t in ((4, 0), (11, 1.6), (18, -1.4))]
        g.line(BLADE, s[0], s[1], 3.6, 2.8, g=q, flat=(g.x, 2.6)); g.line(BLADE, s[1], s[2], 2.8, .3, g=q, flat=(g.x, 2.6)); g.line(STEEL, (o + u * 3, v * 3), (o + u * 10, v * 10 + u * .8), 1.2, .8)
    g.ball(GOLD, (o, 0), (1.5, 4, 4)); g.ball(GEM, (o, 0), (2.1, 2.1, 2.1)); g.rod(LEATHER, -1, 5, 1.2)
def scepter(g, st):
    g.rod(WOOD, -24, 24, 1.35); g.rod(GOLD, -25.4, -23, 1.9); g.rod(GOLD, 20, 25, 2); q = [(o, e) for o, e in ((25, 2), (27.4, 6.6), (33, 8), (38.4, 5.8))]
    for s in (1, -1): g.arc(GOLD, [(a, b * s) for a, b in q], (1.7, .7), 1)
    b = st.get('lit', 0); g.ball(GEM, (32.4,), 3.9 + b); g.rod(GOLD, 37, 41, 1.2, .4)
def orb(g, st):
    b = st.get('lit', 0); o = 9.5 + st.get('up', 0); c = g(0) + V(0, 0, 1) * 9 if st.get('float') else g(o); g.M.ell(GEM, c, (5.4 + b,) * 3)
    a = rad(st.get('ph', 20)); n = V(S(a) * .5, C(a) * .5, .85); u = unit(np.cross(n, V(1, .2, 0))); v = np.cross(unit(n), u); q = g.M.grp()
    for i in range(14): t0, t1 = i * 2 * math.pi / 14, (i + 1) * 2 * math.pi / 14; g.M.cone(GOLD, c + (u * C(t0) + v * S(t0)) * 9.2, c + (u * C(t1) + v * S(t1)) * 9.2, .95, .95, g=q)
    for i in range(3): t0 = a + i * 2.1; g.M.ell(WHITE, c + (u * C(t0) + v * S(t0)) * 9.2, (1.5, 1.5, 1.5))
def tome(g, st):
    if st.get('shut'): g.box(CAPE, (0,), (2.2, 4.6, 6.2), rnd=.4); g.box(WHITE, (.4, .7), (1.6, 4.4, 5.7), rnd=.1); g.box(GOLD, (0,), (2.7, 1, 1.4), rnd=.3); return
    for s in (1, -1):                              # an open book lying on the palm, pages up
        a = rad(24 * s); u = g.x * C(a) + g.e * -S(a) * 1; n = np.cross(u, g.d); ax = np.stack([n, u, g.d], 1); c = g(1.5) + u * 5.4 * s - g.e * 2
        g.M.box(CAPE, c, (.7, 5.6, 7.4), ax=ax, rnd=.3); k = c - g.e * 1.7; g.M.box(WHITE, k, (1, 5, 6.8), ax=ax, rnd=.2)
        for l in (-3.6, -.6, 2.4): g.M.box(PANTS, k - g.e * 1.25 + g.d * l, (.3, 3.2, .45), ax=ax, rnd=.1)
    g.box(GOLD, (1.5, -1.6), (.8, 1, 7.8), rnd=.3); b = st.get('lit', 0)
    if b: g.M.ell(GEM, g(1.5, -13 - b), (2.4 + b * .4,) * 3); g.M.cone(GEM, g(-3, -8), g(-2, -10), 1.2, .5); g.M.cone(GEM, g(6, -9), g(6, -11.6), 1.2, .5)
def lantern(g, st):
    g.rod(WOOD, -8, 14, 1.3); g.rod(GOLD, 13, 16, 1.7); w = st.get('sway', 0); z = unit(V(0, 0, -1) + (g.d * V(1, 1, 0)) * w); t = g(15); ax = np.stack([unit(np.cross(z, V(0, 1, .01))), unit(np.cross(np.cross(z, V(0, 1, .01)), z)), z], 1)
    g.M.cone(GOLD, t, t + z * 4, .9, .9); c = t + z * 11; g.M.ell(GOLD, t + z * 5.4, (4.6, 4.6, 2.2), ax=ax); g.M.ell(GEM, c, (4 + st.get('lit', 0) * .6, 4 + st.get('lit', 0) * .6, 4.6), ax=ax); g.M.box(GOLD, t + z * 16.4, (3.6, 3.6, .7), ax=ax)
    for a in (45, 135, 225, 315): v = ax[:, 0] * C(rad(a)) * 4.8 + ax[:, 1] * S(rad(a)) * 4.8; g.M.cone(GOLD, t + z * 6 + v, t + z * 16 + v, .9, .9)
def bell(g, st): g.rod(LEATHER, -3, 5, 1.2); g.ball(GOLD, (-3.8,), 1.7); g.rod(GOLD, 5, 7, 2.2); g.ball(GOLD, (8.4,), (3.6, 3.6, 2.6)); g.rod(GOLD, 8, 16.6, 3.4, 5.8, clip=(0, 8.6)); g.rod(GOLD, 15, 18, 6.2, 7.4, clip=(0, 2.4)); g.rod(LEATHER, 15, 18.2, 5, 5.8, clip=(0, 2.8)); g.ball(GEM, (18.4,), 2.3); g.line(CAPE, (-3.6, 0), (-9, 3), 1.3, .5); g.line(CAPE, (-3.6, 0), (-10, -1.6), 1.3, .5)
def lute(g, st):                                   # l runs up the neck, the body sits below the picking hand
    g.ball(WOOD, (-3, 0, 1), (3.6, 7.6, 9), g=(q := g.M.grp()), k=2); g.ball(WOOD, (5.6, 0, .6), (3, 5, 6), g=q, k=2); g.ball(LEATHER, (0, 0, -2.2), (1.4, 2.6, 2.6)); g.box(WOOD, (19, 0, -.8), (1, 1.4, 11), rnd=.4); g.box(GOLD, (31.4, 0, -.2), (1.2, 2.6, 3), rnd=.5); g.box(GOLD, (-8, 0, -2.6), (.9, 3, .8), rnd=.3)
    for e in (-3, 3): g.line(GEM, (30, e), (33, e), 1)
    for e in (-.8, .8): g.line(WHITE, (-8, e, -3.2), (29, e * .7, -2.3), .55)
def torch(g, st):
    g.rod(WOOD, -6, 14, 1.4, 1.8); g.rod(STEEL, 13, 17.6, 2.8, 3.8); g.rod(GOLD, 16.6, 18.4, 4.1)
    if st.get('out'): return
    f = st.get('flame', 1); w = st.get('ph', 0); q = g.M.grp(); u = unit(V(0, 0, 1) - V(0, .35, 0) * st.get('wind', 0)); c = g(18.4)
    g.M.ell(GEM, c + u * 3.4 * f, (4.4 * f, 4.4 * f, 4.8 * f), g=q, k=2); g.M.cone(GEM, c + u * 5 * f, c + u * 14 * f + V(S(w) * 2, 0, 0), 3.6 * f, .4, g=q, k=2); g.M.cone(GEM, c + u * 3, c + u * 10 * f + V(-S(w) * 4 - 2, 0, 0), 2.6 * f, .3, g=q, k=2); g.M.ell(WHITE, c + u * 3 * f - V(0, 0, 0), (2, 5, 2.6))
def whip(g, st):
    g.rod(LEATHER, -5, 5, 1.5); g.ball(GOLD, (-5.6,), 1.8); g.rod(GOLD, 4.6, 6, 1.9)
    if st.get('coil'):
        for i in range(16): a, b = i * .8, (i + 1) * .8; r = 6 - i * .09; g.M.cone(CAPE, g(0, C(a) * r, S(a) * r * .0 + i * .12) + g.d * S(a) * r, g(0, C(b) * r, i * .12) + g.d * S(b) * r, 1.3, 1.3)
        return
    p = [g(5)] + [g.o + V(*q) for q in st.get('whip', ((0, 6, -8), (2, 10, -20), (6, 6, -34)))]; pts = []; q = g.M.grp()
    for i in range(len(p) - 1):                    # smooth curve through the points
        a, b, c, d = p[max(0, i - 1)], p[i], p[i + 1], p[min(len(p) - 1, i + 2)]
        for t in (0, .25, .5, .75): pts.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    pts.append(p[-1]); n = len(pts) - 1
    for i in range(n): g.M.cone(CAPE, pts[i], pts[i + 1], 1.5 - .6 * i / n, 1.5 - .6 * (i + 1) / n, g=q)
    g.M.ell(GEM, pts[-1], (1.7, 1.7, 1.7))
def thread(g, st): g.rod(STEEL, -5, -2, 3, 3.2); g.rod(GOLD, -2.2, -1, 3.4); g.ball(GEM, (1.4,), (2, 2, 2)); [g.line(GOLD, (2, e), (3.6, e), 1) for e in (-2, 2)]
def puppet(g, st):                                 # a cross bar with strings and a small wooden knight
    g.rod(WOOD, -8, 8, 1.2); g.line(WOOD, (0, 0, -7), (0, 0, 7), 1.2); g.ball(GOLD, (0,), 1.7)
    if st.get('bar'): return
    o = g.o * V(1, 1, 0) * 0 + g.o + V(*st.get('doll', (0, 8, -27))); a = rad(st.get('arm', 40)); t = rad(st.get('face', 0)); X = V(C(t), -S(t), 0); Y = V(S(t), C(t), 0); Z = V(0, 0, 1); M = g.M; j = st.get('leg', 2)
    M.cone(GEM, o + Z * 1, o + Z * 7, 3.8, 3); M.ell(SKIN, o + Z * 12, (3.8, 3.8, 3.8)); M.ell(STEEL, o + Z * 13.4, (4.3, 4.3, 3.8), clip=(2, -.6, 6)); M.cone(GOLD, o + Z * 16.6, o + Z * 19.6, 1.2, .4)
    for s in (1, -1): M.cone(WOOD, o + X * 2 * s, o + X * 2.4 * s - Z * 7 + Y * j * s, 1.5, 1.6); M.cone(WOOD, o + X * 3.8 * s + Z * 6, h := o + X * 5.6 * s + Z * (6 - 6 * C(a)) + Y * 6 * S(a), 1.3, 1.4); M.cone(WHITE, h, g(0, 0, 6.4 * s), .55, .55)
    M.cone(BLADE, h + X * 11.2, h + X * 11.2 + (Y * S(a + .5) - Z * C(a + .5)) * 13, 1.5, .4); M.cone(WHITE, o + Z * 15, g(5), .55, .55); M.cone(WHITE, o + Z * 3 - Y * 2, g(-6), .55, .55)

# ---------------------------------------------------------------- poses
FEET = dict(rdy=((6.2, -9, 0, 0, 34), (4.6, 9, 0, 0, -14)), lungeL=((5, -14, 2.8, -36, 14), (4.4, 15, 0, 0, 2)), lungeR=((4.4, 15, 0, 0, 4), (5, -14, 2.8, -36, 14)), wide=((9.4, -3, 0, 0, 26), (9.4, 4, 0, 0, 20)), close=((4.6, -4, 0, 0, 18), (4.6, 4.6, 0, 0, 6)), side=((7.6, -10, 0, 0, 62), (5, 9, 0, 0, 0)), air=((5, -7, 3, -42, 10), (5, 5, 8, -22, 6)), kneel=((5.4, -12, 1.6, -58, 10), (5.6, 10, 0, 0, 8)), pass_=((4.4, 7, 0, 0, 6), (5, -7, 1.4, -20, 12)))
def K(t, R, D, L=None, LD=None, e=0, le=None, feet='rdy', lean=9, z=-6.6, y=0, air=0, turn=0, s=0, ls=0, fx=None, yaw=None, tw=None, cape=None, st=None, ls_=None, main='r', x=0, tail=0): return dict(locals())
mir = lambda q: (-q[0],) + tuple(q[1:])
def cl(v, a, b): return max(a, min(b, v))
def pose(k, w):                                    # turns a key into a full set of body numbers
    az = k['R'][0] if k['R'] is not None and not isinstance(k['R'], (int, float)) else 0; two = k['LD'] is not None
    if two: az = (az + k['L'][0]) / 2
    yaw = k['yaw'] if k['yaw'] is not None else (-14 if not two else -4) - .3 * az; tw = k['tw'] if k['tw'] is not None else cl(-.36 * az, -36, 38); fr, fl = FEET[k['feet']]; up = lambda q: (q[0], q[1], q[2] + k['air'], q[3], q[4])
    p = {**BASE, 'z': k['z'] + k['air'], 'x': k['x'], 'y': k['y'], 'lean': k['lean'], 'yaw': yaw, 'tw': tw, 'hy': -yaw, 'rl': up(fr), 'll': up(fl), 'cape': k['cape'] if k['cape'] is not None else 12 + abs(k['lean']) * .8 + (20 if k['s'] or k['ls'] else 0) + k['air'] * 1.2, 'csw': cl(-az * .28, -30, 30), 'hp': 12 if k['lean'] < -5 else (-11 if k['lean'] > 17 else 0)}
    p['K'] = dict(main=k['main'], at=lambda n, hip, hands: target(k, w, n, hip, hands)); return p
def chest(k, hip): return hip + rx(-k['lean']) @ V(0, 0, 21.5)
def target(k, w, n, hip, hands):
    q = k['R'] if n == 'r' else k['L']
    if isinstance(q, (int, float)): o = hands['l' if n == 'r' else 'r'][0]; return grip(None, o, *k['D'], k['e'])(q, *(w.get('off', (0, 0)) if n != k['main'] else (0, 0)))
    if q is None: q = (-26, -34, 13) if n == 'l' else (26, -34, 13)
    return chest(k, hip) + sph(*q)
def draw(M, k, w, hands):                          # the weapon in the hands
    st = {**w.get('st', {}), **(k['st'] or {})}; f = SHAPE[w['id']]; m = k['main']; f(grip(M, hands[m][0], *k['D'], k['e']), st)
    if k['LD'] is not None: f(grip(M, hands['l' if m == 'r' else 'r'][0], *k['LD'], -k['e'] if k['le'] is None else k['le']), {**st, **st.get('l', {})})

# ---- building blocks: each returns the frames of one attack
def sw(d=1, L=None, q=1, el=0, r=17, back=165, end=-108, lean=16, fx='hit', y=4, z=-9, low=0, st=None):   # level cut, d 1 = right to left
    a = [K(.09 * q, (66, el + 20 - low, r - 3), (118, el + 28 - low), L, e=-90, lean=4, st=st), K(.11 * q, (88, el + 24 - low, r - 3), (back, el + 20 - low), L, e=-90, lean=-2, y=-2, st=st), K(.05, (8, el - 6, r), (20, el - 3), L, e=-90, lean=lean, y=y, z=z, feet='lungeL', s=1, fx=fx, st=st), K(.06, (-52, el - 18 + low * .5, r - 1), (-66, el - 14 + low * .5), L, e=-90, lean=lean + 4, y=y + 1, z=z - 1, feet='lungeL', s=1, st=st), K(.14 * q, (-60, el - 26 + low * .5, r - 2), (end, el - 20 + low * .5), L, e=-90, lean=lean, y=y + 1, z=z - .6, feet='lungeL', s=1, st=st)]
    if d < 0:
        for k in a: k.update(R=mir(k['R']), D=mir(k['D']), e=90, feet='lungeR' if k['feet'] == 'lungeL' else 'pass_')
    return a
def chop(L=None, q=1, top=135, r=17, jump=0, fx='hit', y=4, end=-30, az=8, st=None):
    return [K(.09 * q, (az + 8, 44, r - 3), (0, 92), L, lean=2, z=-9 if jump else -5, st=st), K(.13 * q, (az, 76, r - 2), (0, top), L, lean=-9, z=-2, air=jump, feet='air' if jump else 'rdy', st=st), K(.05, (az * .6, 22, r + 1), (0, 38), L, lean=14, z=-5, air=jump * .5, y=y * .6, feet='air' if jump else 'pass_', s=1, st=st), K(.06, (0, -34, r), (0, end + 6), L, lean=26, z=-12, y=y, feet='lungeR', s=1, fx=fx, st=st), K(.18 * q, (0, -38, r - 1), (0, end), L, lean=24, z=-11.4, y=y, feet='lungeR', st=st)]
def thr(L=None, q=1, el=0, r0=11, r1=20.6, az=60, fx='hit', y=6, st=None, side=6, el0=-22):
    return [K(.10 * q, (az, el0, r0), (0, el + 2), L, lean=3, yaw=-46, tw=-16, y=-2, st=st), K(.05, (side, el - 8, r1), (0, el), L, lean=20, yaw=-4, tw=14, y=y, z=-9.6, feet='lungeL', s=2, fx=fx, st=st), K(.09, (side, el - 9, r1), (0, el), L, lean=22, yaw=-2, tw=16, y=y + 1, z=-10, feet='lungeL', st=st), K(.09 * q, (az * .7, el0, (r0 + r1) / 2), (0, el + 1), L, lean=10, yaw=-28, tw=-4, y=2, st=st)]
def rise(L=None, q=1, r=17, fx='hit', top=112, jump=0, st=None):
    return [K(.12 * q, (62, -52, r - 1), (70, -44), L, e=180, lean=20, z=-13, y=-1, st=st), K(.05, (12, -14, r), (6, 2), L, e=180, lean=12, z=-9, y=3, feet='lungeR', s=1, fx=fx, st=st), K(.07, (0, 50, r), (0, 78), L, e=180, lean=-6, z=-1, y=4, air=jump, feet='air' if jump else 'lungeR', s=1, st=st), K(.15 * q, (-4, 58, r - 1), (-6, top), L, e=180, lean=-8, z=-1.4, y=4, air=jump * .7, feet='air' if jump else 'lungeR', s=1, st=st)]
def spin(L=None, q=1, el=-4, r=16, fx='hit', d=(48, 62), st=None, n=2, low=0):
    a = [K(.12 * q, (70, el + 6, r - 2), (110, el + 6), L, e=-90, lean=4, y=-1, z=-9, st=st)]
    for i in range(1, 5): a.append(K(.055, (d[0], el - 6, r), (d[1], el), L, e=-90, lean=9, z=-9 - low, turn=90 * i, feet='wide' if i % 2 else 'close', s=1, fx=fx if i in ((1, 3) if n == 2 else (1,)) else None, cape=46, st=st))
    a.append(K(.17 * q, (-48, el - 16, r), (-80, el - 10), L, e=-90, lean=17, z=-10, turn=360, feet='lungeL', s=1, st=st)); return a
def both(a, b, off=None):                          # right hand from a, left hand from the mirror of b
    o = []; lead = a[0]['t'] == 0                 # when the left hand leads, the body follows the left hand's cut
    for i, k in enumerate(a):
        j = b[min(i, len(b) - 1)]
        if lead: k = {**j, 'R': k['R'], 'D': k['D'], 'e': k['e'], 's': 0, 'feet': {'lungeL': 'lungeR', 'rdy': 'pass_'}.get(j['feet'], j['feet'])}
        o.append({**k, 'L': mir(j['R']), 'LD': mir(j['D']), 'le': -j['e'], 'ls': j['s']})
    return o
def hold(n, R, D, **k): return [K(.1, R, D, s=0, **k)] * n
def guard(R, D, **k):                              # the ready pose: rest, breathe in, breathe out
    o = []
    for b in (0, 1, -1):
        q = {**dict(lean=9, z=-6.6), **k}; q['z'] += b * .8; f = lambda v: (v[0], v[1] + b * 1.6, v[2]) if isinstance(v, tuple) else v; u = {a: q[a] for a in q if a not in ('L', 'LD')}
        o.append(K(.2, f(R), (D[0], D[1] + b * 3), L=f(q.get('L')), LD=(q['LD'][0], q['LD'][1] + b * 3) if q.get('LD') else None, **u))
    return o
def shoot(aim, L, fx, kick=1, hold_=.12, q=1, st0=None, st1=None, **k):   # aim, fire with recoil, settle
    R, D = aim; b = {**dict(lean=6), **k}; r = lambda n: (R[0], R[1] + 5 * n, R[2] - 3.4 * n)
    return [K(hold_ * q, R, D, L, st=st0, **b), K(.05, r(kick), (D[0], D[1] + 9 * kick), L, st=st1, fx=fx, **{**b, 'lean': b['lean'] - 7 * kick}), K(.08, r(kick * .8), (D[0], D[1] + 16 * kick), L, st=st1, **{**b, 'lean': b['lean'] - 9 * kick}), K(.12 * q, r(.2), (D[0], D[1] + 4), L, st=st1, **b)]
def lob(q=1): pass

SHAPE = dict(sword=sword, axe=axe, mace=mace, spear=spear, gsword=gsword, gaxe=gaxe, hammer=hammer, halberd=halberd, scythe=scythe, staff=staff, twin=twin, dagger=dagger, sickle=sickle, knuckle=knuckle, claw=claw, bow=bow, xbow=xbow, pistol=pistol, shotgun=shotgun, star=star, scepter=scepter, orb=orb, tome=tome, lantern=lantern, bell=bell, lute=lute, torch=torch, whip=whip, thread=thread, puppet=puppet)
LIST = []
def W(id, th, group, tip, reach, carry, ready, moves, names, **k): LIST.append(dict(id=id, th=th, group=group, tip=tip, reach=reach, carry=carry, ready=ready, moves=moves, names=names, **k))
GROUPS = [('one', 'ประชิดมือเดียว'), ('two', 'ประชิดสองมือ'), ('dual', 'ถือคู่'), ('range', 'ยิงและขว้าง'), ('magic', 'ร่าย'), ('line', 'เส้น')]
one = (28, -26, 15)
# --- one hand
W('sword', 'ดาบ', 'one', 33, 56, 'hip', guard(one, (-8, 34)), [sw(1), sw(-1), thr()], ['ฟันขวาง', 'ตวัดกลับ', 'พุ่งแทง'])
W('axe', 'ขวาน', 'one', 28, 52, 'belt', guard((34, -8, 14), (30, 78)), [chop(q=1.1), sw(1, q=1.15, el=8), chop(q=1.2, jump=13, fx='heavy')], ['จามลง', 'เหวี่ยงขวาง', 'กระโดดจาม'])
W('mace', 'กระบอง', 'one', 27, 50, 'belt', guard((36, -4, 13), (70, 70)), [sw(1, q=1.05, el=4), rise(q=1.05), chop(q=1.25, fx='shock')], ['หวดข้าง', 'เสยคาง', 'ทุบพื้น'])
W('spear', 'หอก', 'one', 42, 72, 'back', guard((40, -26, 13), (0, 8)), [thr(q=.9), thr(q=.75, el=10, el0=0, az=52), spin(el=-6)], ['แทงตรง', 'แทงซ้ำสูง', 'กวาดรอบตัว'])
# --- two hands
two = (14, -34, 14)
W('gsword', 'ดาบใหญ่', 'two', 49, 74, 'back', guard((22, -34, 14), (-10, 48), L=-7), [sw(1, -7, 1.5, 6, 15), sw(-1, -7, 1.35, 4, 15), chop(-7, 1.6, jump=15, r=16, fx='shock')], ['ฟันกวาดกว้าง', 'ฟันย้อน', 'กระโดดผ่าลง'])
W('gaxe', 'ขวานยักษ์', 'two', 39, 64, 'back', guard((26, -30, 13), (24, 66), L=-9), [sw(1, -9, 1.6, 6, 15), spin(-9, 1.5, 0, 15), chop(-9, 1.75, r=16, fx='shock')], ['เหวี่ยงขวาน', 'หมุนตัวฟัน', 'ผ่าพื้น'])
W('hammer', 'ค้อนยักษ์', 'two', 36, 60, 'back', guard((30, -36, 13), (64, 44), L=-9), [sw(1, -9, 1.7, 0, 15, back=150), rise(-9, 1.5, 15, fx='heavy'), chop(-9, 1.9, r=16, jump=17, fx='quake')], ['เหวี่ยงค้อน', 'งัดเสย', 'ทุบแผ่นดิน'])
W('halberd', 'หอกยาว', 'two', 52, 88, 'back', guard((40, -44, 13), (-16, 14), L=14), [thr(15, 1.1, r0=10, r1=15, az=48, side=16), sw(1, -10, 1.3, 2, 15), chop(-10, 1.45, r=16, fx='heavy')], ['แทงยาว', 'กวาดครึ่งวง', 'สับจากบน'])
W('scythe', 'เคียวใหญ่', 'two', 38, 70, 'back', guard((26, -36, 14), (30, 60), L=-10, e=-90), [sw(1, -11, 1.45, 0, 15, low=34), sw(-1, -11, 1.35, 6, 15), spin(-11, 1.4, 2, 15, n=2)], ['เกี่ยวต่ำ', 'เกี่ยวย้อน', 'หมุนเก็บเกี่ยว'])
def twirl(L=10, q=1): return [K(.1 * q, (20, 40, 13), (90, 20), L, lean=0, z=-4)] + [K(.05, (6, 66, 17), (90 - 90 * i, 4), L, lean=2, z=-4, s=1, fx='hit' if i in (1, 3) else None, yaw=0, tw=0, feet='wide', cape=30) for i in range(1, 6)] + [K(.12 * q, (30, -20, 14), (-40, 10), L, lean=12, z=-9, feet='lungeL')]
W('staff', 'ไม้พลอง', 'two', 34, 62, 'back', guard((28, -34, 13), (-44, 24), L=13), [sw(1, 12, .95, 4, 13), twirl(), thr(14, 1, r0=9, r1=15, az=44, side=14, fx='heavy')], ['ฟาดข้าง', 'ควงเหนือหัว', 'กระทุ้งปลาย'], ends=1)
# --- one in each hand
W('twin', 'ดาบคู่', 'dual', 28, 52, 'cross', guard((32, -30, 15), (-14, 40), L=(-34, -12, 15), LD=(14, 62)), [both(sw(1, q=.85), [K(0, (30, -30, 13), (0, 30))] * 5), both([K(0, (-30, -34, 14), (-60, -10))] * 5, sw(1, q=.85, el=4)), both(sw(1, q=1, el=8), sw(1, q=1, el=8))], ['ฟันดาบขวา', 'ฟันดาบซ้าย', 'กากบาท'])
def stab(d=1, el=0, q=.8):
    R0, R1 = (56, -28, 11), (2, -4 + el, 21); o = [K(.07 * q, R0, (0, 4), (-24, -20, 14), (20, 50), lean=6), K(.045, R1, (0, el), (-50, -34, 12), (10, 30), lean=19, y=5, z=-9.6, feet='lungeR', s=2, fx='hit', tw=26), K(.08, R1, (0, el), (-50, -34, 12), (10, 30), lean=19, y=5, z=-9.6, feet='lungeR', tw=26), K(.06 * q, (36, -24, 14), (0, 10), (-30, -22, 14), (16, 40), lean=11, y=2)]
    if d < 0:
        for k in o: k.update(R=mir(k['L']), D=mir(k['LD']), L=mir(k['R']), LD=mir(k['D']), ls=k['s'], s=0, feet='lungeL' if k['feet'] == 'lungeR' else k['feet']); k['tw'] = -26 if k['tw'] else None
    return o
W('dagger', 'มีดคู่', 'dual', 16, 40, 'hips', guard((34, -22, 14), (-30, 26), L=(-26, -14, 16), LD=(30, 30), lean=15, z=-9.6), [stab(1), stab(-1), both(chop(q=.9, jump=14, r=16, az=30), chop(q=.9, jump=14, r=16, az=30))], ['แทงขวา', 'แทงซ้าย', 'กระโดดฟันคู่'])
W('sickle', 'เคียวคู่', 'dual', 22, 46, 'hips', guard((40, -18, 14), (10, 60), L=(-40, -18, 14), LD=(-10, 60), lean=13), [both(sw(1, q=.9, low=16), [K(0, (44, 0, 13), (20, 70), e=-90)] * 5), both(sw(1, q=1), sw(1, q=1)), both(rise(q=1, jump=10, r=16), rise(q=1, jump=10, r=16))], ['เกี่ยวข้าง', 'เกี่ยวเข้าหากัน', 'ตวัดขึ้นคู่'])
def punch(d=1, up=0, q=.8):
    gd = ((-20, 4, 13), (-10, 60)); a = [K(.08 * q, (58, -30 - up * .3, 10), (10, 0 if not up else 40), *gd, lean=5, z=-8 - up * .05), K(.045, (2, -2 + up * .6, 20.6), (0, up), (-30, -14, 11), (-10, 50), lean=20 - up * .28, y=6, z=-9 + up * .08, air=up * .12, feet='lungeR' if not up else 'air', s=2, fx='heavy' if up else 'punch', tw=34), K(.10 if not up else .16, (2, -2 + up * .75, 20.6), (0, up), (-30, -14, 11), (-10, 50), lean=20 - up * .32, y=6, z=-9 + up * .08, air=up * .16, feet='lungeR' if not up else 'air', tw=34), K(.07 * q, (30, -18, 14), (0, 30), *gd, lean=11, y=2)]
    if d < 0:
        for k in a: k.update(R=mir(k['L']), D=mir(k['LD']), L=mir(k['R']), LD=mir(k['D']), ls=k['s'], s=0, feet='lungeL' if k['feet'] == 'lungeR' else k['feet']); k['tw'] = -30 if k['tw'] else None
    return a
W('knuckle', 'สนับมือ', 'dual', 8, 36, 'worn', guard((30, -4, 14), (-8, 52), L=(-24, 2, 16), LD=(8, 56), lean=13, z=-8), [punch(-1, q=.75), punch(1), punch(1, 66, 1.2)], ['หมัดแย็บ', 'หมัดตรง', 'อัปเปอร์คัต'])
W('claw', 'กรงเล็บ', 'dual', 16, 40, 'worn', guard((44, -34, 15), (0, 10), L=(-40, -24, 16), LD=(0, 24), lean=22, z=-11, feet='wide'), [both(sw(1, q=.75, end=-80), [K(0, (40, -26, 13), (0, 30), e=-90)] * 5), both([K(0, (-24, -34, 13), (-30, 0), e=90)] * 5, sw(1, q=.75, end=-80)), both(chop(q=.95, jump=17, r=17, az=24, fx='heavy'), chop(q=.95, jump=17, r=17, az=24))], ['ข่วนขวา', 'ข่วนซ้าย', 'กระโจนตะปบ'])
# --- shooting and throwing
BO = dict(main='l', yaw=-66, tw=-12, feet='side')
def pull(p, el=0, t=.1, arrow=1, fx=None, **k): q = {**BO, **dict(lean=2, z=-5.6), **k}; return K(t, -6 - p, (0, el), (-6, -2 + el, 20.4), st=dict(pull=p, arrow=arrow), fx=fx, **q)
W('bow', 'ธนู', 'range', 8, 200, 'back', [K(.2, (30, -36 + b, 13), (-8, -34 + b * 2), (-26, -24 + b, 17), st=dict(pull=0, arrow=0), z=-6 + b * .5, **BO) for b in (0, 1, -1)],
  [[pull(3, t=.07), pull(11, t=.09), pull(16.5, t=.12), pull(0, t=.07, arrow=0, fx='arrow', lean=-1), pull(0, t=.12, arrow=0)], [pull(11, 4, t=.08), pull(15, 4, t=.07), pull(0, 4, t=.06, arrow=0, fx='arrow'), pull(12, -2, t=.08), pull(0, -2, t=.06, arrow=0, fx='arrow'), pull(0, t=.1, arrow=0)], [pull(6, 10, t=.1, z=-11, lean=-2), pull(13, 20, t=.12, z=-12, lean=-6), pull(18, 24, t=.22, z=-12, lean=-9), pull(0, 24, t=.07, arrow=0, fx='rain', z=-6, lean=-7), pull(0, 14, t=.2, arrow=0, z=-6)]], ['ยิงตรง', 'ยิงรัว 2 ดอก', 'ยิงฝนธนู'], main='l')
gun = ((34, -20, 11.5), (-2, 0))
GS = dict(yaw=-44, tw=-6, feet='rdy')
W('xbow', 'หน้าไม้', 'range', 22, 190, 'back', [K(.2, (38, -40 + b, 12), (-22, -18 + b * 2), 9, z=-6.4 + b * .6, lean=9, **GS) for b in (0, 1, -1)],
  [shoot(gun, 9, 'bolt', .7, st1=dict(cock=0), **GS), [K(.10, (38, -34, 11), (-10, 36), 9, st=dict(cock=0), lean=10, **GS), *shoot(gun, 9, 'bolt', .7, .08, st1=dict(cock=0), **GS)], [K(.10, (38, -34, 11), (-10, -40), 9, st=dict(cock=0), lean=14, **GS), *shoot(((34, -20, 11.5), (-2, 2)), 9, 'bolt3', 1.2, .2, 1.2, st1=dict(cock=0), **{**GS, 'feet': 'kneel', 'z': -17})]], ['ยิงลูกดอก', 'ขึ้นสายแล้วยิง', 'คุกเข่ายิงกระจาย'], off=(1.5, 0))
def pis(d=1, el=0):
    a = [K(.07, (10, -4, 18), (0, 0), (-40, -30, 13), (-20, 40), lean=5), K(.045, (12, 4, 16), (0, 20), (-40, -30, 13), (-20, 40), lean=0, fx='bullet', tw=20), K(.07, (12, 8, 15.6), (0, 32), (-34, -20, 14), (-10, 30), lean=0, tw=18), K(.07, (18, -10, 16), (0, 10), (-20, -12, 16), (0, 10), lean=5)]
    if d < 0:
        for k in a: k.update(R=mir(k['L']), D=mir(k['LD']), L=mir(k['R']), LD=mir(k['D']), feet='pass_', fx=k['fx'] and 'bulletL'); k['tw'] = -20 if k['tw'] else None
    return a
W('pistol', 'ปืนพกคู่', 'range', 16, 170, 'hips', guard((30, -22, 15), (6, 24), L=(-36, -30, 14), LD=(-6, -10), lean=5), [pis(1), pis(-1), [K(.08, (60, -10, 15), (40, 10), (-60, -10, 15), (-40, 10), lean=6, z=-10, feet='wide')] + [K(.055, (70, 0, 18), (80, 2), (-70, 0, 18), (-80, 2), lean=0, z=-8, turn=90 * i, feet='close' if i % 2 else 'wide', yaw=0, tw=0, fx='bullet' if i % 2 else None, cape=44) for i in range(1, 4)] + [K(.06, (8, -4, 19), (0, 0), (-8, -4, 19), (0, 0), lean=10, z=-9, turn=360, feet='wide', yaw=0, tw=0), K(.05, (10, 4, 16), (0, 18), (-10, 4, 16), (0, 18), lean=-2, z=-9, turn=360, feet='wide', yaw=0, tw=0, fx='bullet2'), K(.16, (12, 6, 15), (4, 34), (-12, 6, 15), (-4, 34), lean=0, z=-8, turn=360, feet='wide', yaw=0, tw=0)]], ['ยิงมือขวา', 'ยิงมือซ้าย', 'หมุนตัวยิงรอบทิศ'])
GP = dict(cock=1)
W('shotgun', 'ลูกซอง', 'range', 28, 120, 'back', [K(.2, (38, -40 + b, 12), (-26, -16 + b * 2), 13, z=-6.4 + b * .6, lean=9, **GS) for b in (0, 1, -1)],
  [shoot(gun, 13, 'pellets', 1.3, .13, **GS), [K(.10, (30, -14, 12), (70, 40), 13, lean=2, **GS), K(.05, (10, -12, 15), (-60, 20), 13, lean=18, y=5, z=-9, feet='lungeR', s=1, fx='hit', tw=26), K(.10, (4, -18, 15), (-84, 6), 13, lean=18, y=5, z=-9, feet='lungeR', tw=30), K(.09, (30, -30, 12), (-20, 20), 13, lean=9)], [K(.10, (36, -34, 11), (-6, 30), 13, st=dict(pump=5), lean=9, **GS), K(.08, (36, -34, 11), (-6, 24), 13, lean=9, **GS), K(.11, *gun, 13, lean=12, **{**GS, 'z': -11}), K(.05, (34, -12, 9), (-2, 14), 13, lean=-8, air=9, y=-4, fx='blast', yaw=-44, tw=-6, feet='air'), K(.09, (34, -8, 9), (-2, 28), 13, lean=-10, air=6, y=-8, yaw=-44, tw=-6, feet='air'), K(.14, (36, -30, 11), (-8, 10), 13, lean=8, y=-8, **{**GS, 'z': -11})]], ['ยิงระยะประชิด', 'ฟาดด้วยลำกล้อง', 'ชักลำเลื่อนยิงแรง'], off=(.8, 0))
g1 = dict(gone=1)
W('star', 'ดาวยักษ์', 'range', 28, 170, 'back', guard((44, -34, 15), (70, -20), e=60), [[K(.10, (74, -8, 15), (120, 8), e=-70, lean=2), K(.11, (96, -4, 15), (165, 6), e=-70, lean=-3, y=-2, st=dict(spin=20)), K(.05, (6, -4, 19), (10, 0), e=-70, lean=18, y=5, z=-9, feet='lungeL', s=1, fx='star', st=g1), K(.12, (-46, -16, 18), (-50, -10), lean=19, y=5, z=-9.6, feet='lungeL', st=g1), K(.34, (-10, -20, 16), (0, 20), lean=8, st=g1), K(.10, (14, 0, 18), (10, 20), lean=0, y=-2, st=dict(spin=30))], spin(el=0), [K(.11, (20, 46, 15), (0, 100), lean=0, z=-9), K(.14, (12, 78, 16), (0, 150), lean=-10, air=13, feet='air', st=dict(spin=30)), K(.05, (4, 8, 20), (0, 10), lean=20, air=6, y=4, feet='air', s=1, fx='bigstar', st=g1), K(.40, (0, -30, 18), (0, -20), lean=24, z=-12, y=4, feet='lungeR', st=g1), K(.12, (24, 0, 17), (10, 30), lean=2, st=dict(spin=20))]], ['ขว้างไปกลับ', 'หมุนฟันรอบตัว', 'กระโดดขว้างใหญ่'])
# --- magic
lit = dict(lit=1.4); free = (-30, -14, 15)
def point(fx, q=1, r=19, L=None, st=lit): return [K(.12 * q, (50, 10, 12), (20, 70), L or free, lean=0, z=-5, st=None), K(.06, (4, -6, r), (0, 28), L or (-50, -34, 14), lean=16, y=4, z=-9, feet='lungeR', s=1, fx=fx, st=st, tw=24), K(.16 * q, (4, -8, r), (0, 24), L or (-50, -34, 14), lean=15, y=4, z=-9, feet='lungeR', st=st, tw=24), K(.10 * q, (26, -20, 15), (6, 56), L or free, lean=8)]
def lift(fx, q=1, el=88, st=lit, r=19): return [K(.14 * q, (24, -40, 13), (10, 60), (-24, -40, 13), lean=17, z=-12), K(.07, (14, 40, 18), (4, el - 6), (-52, 10, 17), lean=0, z=-3, s=1, st=st, feet='close', yaw=0, tw=0, cape=34), K(.12 * q, (12, 60, r), (2, el), (-54, 26, 18), lean=-7, z=-1, fx=fx, st=st, feet='close', yaw=0, tw=0, cape=48), K(.24 * q, (12, 58, r), (2, el), (-54, 22, 18), lean=-6, z=-1.6, st=st, feet='close', yaw=0, tw=0, cape=40)]
W('scepter', 'คทา', 'magic', 33, 180, 'back', guard((36, -30, 16), (6, 80), L=(-34, -22, 15), z=-4.6, lean=4, feet='close'), [point('bolt1'), sw(1, q=.95, el=8, fx='bolts'), lift('pillar', 1.2)], ['ชี้ยิงลูกเวท', 'กวาดเวท 3 ลูก', 'ชูเรียกลำแสง'])
W('orb', 'ออร์บ', 'magic', 10, 180, 'float', guard((20, -26, 17), (0, 78), L=(-22, -26, 17), z=-4.6, lean=3, feet='close', yaw=-6, tw=0), [[K(.12, (24, -30, 11), (0, 60), (-16, -24, 12), lean=1, z=-6), K(.06, (6, -4, 19), (0, 20), (-10, -6, 19), lean=17, y=4, z=-9, feet='lungeR', s=2, fx='orbs', st=dict(up=5, lit=1), yaw=0, tw=0), K(.16, (8, -4, 19), (0, 24), (-12, -6, 19), lean=16, y=4, z=-9, feet='lungeR', st=dict(up=4), yaw=0, tw=0), K(.09, (20, -24, 16), (0, 66), (-20, -24, 16), lean=6)], [K(.10, (70, 0, 17), (60, 50), (-60, -10, 16), lean=2, z=-5, yaw=0), K(.07, (24, 20, 18), (10, 60), (-70, 4, 17), lean=2, z=-4, yaw=0, fx='orbit', s=1, st=dict(ph=80)), K(.07, (-24, 6, 17), (-20, 50), (-80, 0, 17), lean=4, z=-4, yaw=0, s=1, st=dict(ph=140)), K(.2, (-30, -6, 17), (-20, 50), (-84, -6, 16), lean=5, z=-5, yaw=0, st=dict(ph=200))], lift('nova', 1.2, st=dict(lit=2, up=4))], ['ผลักดวงแก้ว', 'วงโคจร', 'ระเบิดดวงดาว'], st=dict(ph=20))
B = dict(main='l', D=(-14, 12)); bk = (-16, -26, 16)
def bookk(t, R, **k): q = {**dict(L=bk, lean=5, z=-5, feet='close', yaw=-4, tw=0), **k}; L = q.pop('L'); return K(t, R, (-10, 14), L, main='l', **q)
W('tome', 'คัมภีร์', 'magic', 6, 180, 'beltbook', [bookk(.2, (24, -30 + b * 1.6, 14), z=-4.6 + b * .7) for b in (0, 1, -1)], [[bookk(.12, (40, 10, 13), lean=0), bookk(.06, (4, 2, 20), lean=13, y=3, z=-8, feet='lungeR', fx='page', st=dict(lit=1), tw=16), bookk(.17, (4, 2, 20), lean=12, y=3, z=-8, feet='lungeR', st=dict(lit=1), tw=16), bookk(.09, (22, -16, 15))], [bookk(.10, (60, -20, 15)), bookk(.07, (44, 16, 18), st=dict(lit=1)), bookk(.07, (10, 34, 18), st=dict(lit=2), fx='runes'), bookk(.07, (-14, 14, 18), st=dict(lit=2)), bookk(.18, (-6, -4, 18), st=dict(lit=1), lean=9)], [bookk(.14, (20, -40, 12), lean=16, z=-11), bookk(.08, (20, 50, 18), L=(-14, 4, 18), lean=-3, z=-2, st=dict(lit=3), cape=36), bookk(.14, (16, 66, 19), L=(-14, 12, 18), lean=-7, z=-1, st=dict(lit=4), fx='beam', cape=48), bookk(.26, (16, 62, 19), L=(-14, 10, 18), lean=-6, z=-1.6, st=dict(lit=3), cape=40)]], ['ยิงอักษรเวท', 'วงแหวนรูน', 'เปิดผนึกลำแสง'], main='l')
sway = lambda v: dict(sway=v, lit=1 if abs(v) > .3 else 0)
W('lantern', 'ตะเกียง', 'magic', 16, 170, 'hand', guard((26, -12, 18), (0, 14), L=(-44, -36, 14), z=-4.6, lean=4, feet='close'), [[K(.11, (70, -8, 16), (80, 10), free, lean=2, st=sway(.7)), K(.06, (4, 0, 19), (0, 16), (-50, -30, 14), lean=15, y=4, z=-8.6, feet='lungeR', s=1, fx='wisp', st=sway(.9), tw=22), K(.10, (-14, -4, 19), (-14, 14), (-50, -30, 14), lean=14, y=4, z=-8.6, feet='lungeR', st=sway(.5), tw=22), K(.12, (6, -10, 18), (0, 14), free, lean=8, st=sway(-.4))], spin(el=4, q=.9, fx='wisps', st=sway(.9), n=1), lift('ghosts', 1.25, 20, sway(.05))], ['แกว่งปล่อยวิญญาณ', 'หมุนวงไฟ', 'ชูเรียกดวงวิญญาณ'])
def ring(q=1, fx='wave', el=0): return [K(.09 * q, (34, 14 + el, 15), (30, 60), free, lean=2, z=-4.6), K(.06, (20, 4 + el, 18), (-30, 20), free, lean=6, fx=fx), K(.07, (28, 6 + el, 18), (40, 24), free, lean=5), K(.07, (18, 2 + el, 18), (-34, 16), free, lean=6, fx=fx), K(.12 * q, (24, -6 + el, 17), (10, -30), free, lean=6)]
W('bell', 'กระดิ่งวิญญาณ', 'magic', 16, 150, 'belt', guard((26, -10, 17), (6, -56), L=(-14, -8, 15), z=-4.4, lean=4, feet='close'), [ring(.9), [K(.10, (60, 20, 16), (70, 40), free, lean=0), K(.06, (6, -8, 19), (-10, -20), (-50, -30, 14), lean=15, y=3, z=-9, feet='lungeR', s=1, fx='souls', tw=20), K(.16, (4, -10, 19), (-20, -30), (-50, -30, 14), lean=14, y=3, z=-9, feet='lungeR', tw=20), K(.09, (24, -10, 17), (6, -40), free)], lift('toll', 1.3, 60, None)], ['สั่นกระดิ่ง', 'เรียกวิญญาณ', 'ระฆังใหญ่'])
def play(t, a, **k): q = {**dict(lean=4, z=-5, feet='rdy', yaw=8, tw=0), **k}; return K(t, (14 + a, -44 + a * .7, 13), (-66, 24), 22, e=0, **q)
W('lute', 'เครื่องดนตรี', 'magic', 34, 160, 'back', [play(.2, a, z=-5 + b * .8) for a, b in ((0, 0), (3, 1), (-3, -1))], [[play(.08, 10), play(.05, -10, fx='note'), play(.08, 8), play(.05, -10, fx='note'), play(.12, 0)], [play(.10, 14, lean=-3, z=-3), play(.05, -12, lean=13, z=-9, fx='wave', feet='wide'), play(.09, -14, lean=13, z=-9, feet='wide'), play(.12, 2)], [K(.14, (20, 40, 15), (0, 90), -5, lean=-4, z=-4), K(.12, (16, 72, 16), (0, 140), -5, lean=-9, air=12, feet='air', z=-2), K(.05, (8, 20, 18), (0, 40), -5, lean=14, air=6, feet='air', s=1), K(.07, (0, -34, 17), (0, -24), -5, lean=26, z=-12, y=4, feet='lungeR', s=1, fx='chord'), K(.20, (0, -36, 16), (0, -26), -5, lean=24, z=-11.6, y=4, feet='lungeR')]], ['ดีดโน้ต', 'คลื่นเสียง', 'ฟาดคอร์ดใหญ่'])
fl = lambda f=1.0, w=0, p=0: dict(flame=f, wind=w, ph=p)
W('torch', 'คบเพลิง', 'magic', 26, 120, 'belt', [K(.2, (28, -12 + b, 16), (4, 72), (-34, -26, 14), z=-5 + b * .7, lean=5, st=fl(1, .2, 1 + b * 2)) for b in (0, 1, -1)], [sw(1, q=.95, el=6, fx='flames', st=fl(1.3, .6, 2)), [K(.13, (18, -4, 13), (0, 50), (-20, 0, 13), lean=-6, z=-4, st=fl(1.1, .3, 1)), K(.07, (6, -2, 17), (0, 40), (-34, -10, 14), lean=11, y=2, z=-7, fx='breath', st=fl(1.6, -1.6, 2), feet='lungeR'), K(.10, (6, -2, 17), (0, 40), (-34, -10, 14), lean=12, y=2, z=-7, st=fl(1.5, -1.8, 4), feet='lungeR'), K(.16, (6, -2, 17), (0, 42), (-34, -10, 14), lean=11, y=2, z=-7, st=fl(1.4, -1.5, 5), feet='lungeR')], chop(q=1.2, fx='firewall', st=fl(1.4, .6, 1), r=17, end=-20)], ['ฟาดไฟ', 'เป่าเปลวไฟ', 'จุดแนวเพลิง'])
# --- lines
wh = lambda *p: dict(whip=p)
W('whip', 'แส้', 'line', 6, 104, 'belt', [K(.2, (38, -30 + b * 1.6, 15), (0, 10), (-34, -24, 14), z=-6.2 + b * .7, lean=8, st=wh((2, 10, -6), (6, 14 + b, -22), (12, 8, -34), (20, 2 - b, -38))) for b in (0, 1, -1)],
  [[K(.10, (60, 30, 16), (60, 60), free, lean=0, st=wh((10, -8, 8), (14, -26, 6), (20, -40, -8))), K(.09, (40, 60, 17), (0, 110), free, lean=-5, st=wh((0, -14, 14), (2, -34, 14), (4, -52, 2))), K(.05, (6, 4, 20), (0, 14), (-50, -30, 14), lean=18, y=4, z=-9, feet='lungeR', fx='whip', tw=22, st=wh((0, 18, 7), (0, 40, 8), (0, 66, 0), (0, 84, -8))), K(.08, (4, -10, 20), (0, -4), (-50, -30, 14), lean=18, y=4, z=-9, feet='lungeR', tw=22, st=wh((0, 18, -2), (0, 42, 2), (0, 62, -12), (0, 70, -24))), K(.12, (24, -24, 17), (0, 6), free, lean=10, st=wh((2, 14, -8), (2, 34, -22), (6, 44, -30)))],
   [K(.11, (90, 0, 17), (120, 10), free, lean=2, st=wh((16, -8, 2), (30, -26, -6), (30, -46, -14))), K(.05, (30, -6, 19), (30, 0), (-60, -30, 14), lean=12, z=-9, feet='wide', st=wh((18, 14, 0), (44, 26, -4), (66, 20, -8), (76, 4, -10))), K(.05, (-20, -8, 19), (-30, 0), (-60, -30, 14), lean=15, z=-9, feet='wide', fx='whip', st=wh((-4, 20, 0), (4, 46, -4), (26, 62, -8), (44, 62, -10))), K(.06, (-60, -14, 18), (-80, 0), (-70, -30, 13), lean=15, z=-9, feet='wide', st=wh((-18, 8, 0), (-34, 28, -4), (-34, 52, -8), (-20, 64, -10))), K(.13, (-50, -20, 16), (-70, 0), (-70, -30, 13), lean=11, z=-8, feet='wide', st=wh((-14, 2, -4), (-32, 8, -14), (-44, 22, -26)))],
   [K(.13, (20, 70, 18), (0, 90), free, lean=-4, z=-3, st=wh((10, 4, 10), (0, 14, 14), (-10, 4, 12), (0, -8, 10), (12, -2, 8))), K(.08, (10, 74, 18), (0, 100), free, lean=-6, z=-2, st=wh((-10, 0, 10), (-4, -14, 14), (12, -8, 12), (8, 12, 10), (-10, 10, 8))), K(.09, (30, 70, 18), (0, 120), free, lean=-9, air=10, feet='air', st=wh((0, -18, 14), (0, -40, 10), (0, -58, -4))), K(.05, (4, -6, 20), (0, 0), (-50, -30, 14), lean=22, y=5, z=-12, feet='lungeR', fx='crack', st=wh((0, 20, 4), (0, 48, -2), (0, 74, -22), (0, 92, -38))), K(.2, (4, -14, 20), (0, -8), (-50, -30, 14), lean=22, y=5, z=-12, feet='lungeR', st=wh((0, 18, -4), (2, 42, -18), (-2, 64, -34), (2, 82, -38)))]], ['สะบัดแส้', 'หวดครึ่งวง', 'ควงแล้วฟาดพื้น'])
TH = dict(LD=(0, 40))
W('thread', 'ด้ายเหล็ก', 'line', 5, 120, 'worn', guard((30, 6, 17), (-10, 60), L=(-30, 6, 17), LD=(10, 60), lean=5, z=-6), [[K(.10, (20, 10, 13), (0, 60), (-34, 0, 15), (10, 50), lean=0), K(.05, (4, 2, 20.6), (0, 10), (-50, -20, 13), (0, 50), lean=16, y=4, z=-9, feet='lungeR', fx='thread', tw=24), K(.12, (6, 0, 20.4), (0, 14), (-50, -20, 13), (0, 50), lean=15, y=4, z=-9, feet='lungeR', tw=24), K(.06, (50, 10, 14), (30, 60), (-40, -10, 14), (0, 50), lean=0, fx='pull', tw=-10), K(.10, (50, 6, 14), (30, 60), (-40, -10, 14), (0, 50), lean=2)], [K(.11, (70, 20, 18), (60, 40), (-70, 20, 18), (-60, 40), lean=-3, z=-5, feet='wide', yaw=0, tw=0), K(.05, (-14, 2, 18), (-30, 20), (14, -6, 18), (30, 20), lean=14, z=-9, feet='wide', yaw=0, tw=0, fx='cross'), K(.17, (-20, -4, 17), (-40, 10), (20, -12, 17), (40, 10), lean=14, z=-9.4, feet='wide', yaw=0, tw=0), K(.08, (24, 0, 16), (0, 50), (-24, 0, 16), (0, 50), lean=6, feet='wide', yaw=0, tw=0)], [K(.14, (30, -40, 13), (10, 20), (-30, -40, 13), (-10, 20), lean=18, z=-13, feet='wide', yaw=0, tw=0), K(.08, (40, 50, 19), (20, 80), (-40, 50, 19), (-20, 80), lean=-5, z=-2, feet='close', yaw=0, tw=0, fx='web', cape=40), K(.34, (44, 54, 19), (24, 80), (-44, 54, 19), (-24, 80), lean=-7, z=-1.6, feet='close', yaw=0, tw=0, cape=44), K(.06, (16, -20, 12), (-10, 40), (-16, -20, 12), (10, 40), lean=10, z=-9, feet='wide', yaw=0, tw=0, fx='tighten'), K(.18, (16, -24, 12), (-10, 40), (-16, -24, 12), (10, 40), lean=11, z=-9.4, feet='wide', yaw=0, tw=0)]], ['ยิงด้ายแล้วดึง', 'ตัดไขว้', 'กรงด้ายรัด'])
def dl(x, y, z, arm=40, leg=2, face=0): return dict(doll=(x, y, z), arm=arm, leg=leg, face=face)
def pup(t, R, D, st, **k): q = {**dict(lean=5, z=-5, feet='rdy', L=(-34, -24, 14)), **k}; return K(t, R, D, st=st, e=0, **q)
W('puppet', 'ไม้เชิดหุ่น', 'line', 4, 96, 'dollback', [pup(.2, (16, -2 + b, 18), (0, 0), dl(0, 4, -28 + b, 30 + b * 6, 2 + b), z=-5 + b * .6) for b in (0, 1, -1)], [[pup(.10, (30, 16, 16), (10, 20), dl(0, -2, -22, 150, 3), lean=0), pup(.06, (6, 2, 20), (0, -14), dl(0, 24, -26, 95, 5), lean=14, y=3, z=-8, feet='lungeR', fx='doll'), pup(.12, (4, -4, 20), (0, -20), dl(0, 27, -26, 50, 5), lean=14, y=3, z=-8, feet='lungeR'), pup(.12, (14, 0, 18), (0, 0), dl(0, 12, -26, 40, 2), lean=8)], [pup(.10, (20, 10, 18), (40, 0), dl(4, 10, -22, 90, 3, 0), lean=4)] + [pup(.055, (8, 6, 19), (40 - 90 * i, 0), dl(0, 20, -24, 90, 4, -90 * i), lean=8, fx='doll' if i % 2 else None) for i in range(1, 5)] + [pup(.12, (12, 0, 18), (0, 0), dl(0, 12, -26, 40, 2), lean=8)], [pup(.12, (16, -26, 14), (0, 10), dl(0, 6, -20, 20, 0), lean=16, z=-11), pup(.10, (14, 56, 19), (0, 30), dl(0, 16, -14, 170, 4), lean=-6, z=-2, feet='close'), pup(.06, (4, 10, 20), (0, -20), dl(0, 30, -30, 80, 5), lean=16, y=3, z=-9, feet='lungeR', fx='dollbig'), pup(.2, (4, 0, 20), (0, -24), dl(0, 32, -30, 40, 5), lean=16, y=3, z=-9, feet='lungeR')]], ['หุ่นฟัน', 'หุ่นหมุนดาบ', 'หุ่นกระโดดฟาด'])
BY = {w['id']: w for w in LIST}; EXT = dict(spear=(-15, 42), gsword=(-12, 49), gaxe=(-16, 38), hammer=(-16, 35), halberd=(-24, 52), scythe=(-22, 38), staff=(-34, 34), bow=(0, 0), xbow=(-13, 22), shotgun=(-12, 28), star=(13, 13), scepter=(-25, 40), lute=(-12, 34))

# ---------------------------------------------------------------- away from battle: on the back, at the hip, on the hands
def carry(M, w, name, i, P, hands, U, B, hip):
    M.layer = 'weapon'; f = SHAPE[w['id']]; how = w['carry']; st = dict(w.get('st', {})); up = lambda x, y, z: hip + U @ V(x, y, z * TALL); lo = lambda x, y, z: hip + B @ V(x, y, z)
    if name == 'cast':
        if how == 'worn': [f(grip_to(M, hands[n][0], hands[n][1], U @ V(1, 0, 0)), st) for n in 'rl']; return
        d = B @ aim(*P['w']); f(grip_to(M, hands['r'][0], d if w['id'] != 'lantern' else d + V(0, 1.2, 0), B @ V(0, 1, .02) if w['id'] in ('bow', 'star', 'lute') else B @ V(1, 0, 0)), {**st, 'bar': 1, 'coil': 1, 'shut': 1}); 
        if w['group'] == 'dual' or w['id'] == 'pistol': f(grip_to(M, hands['l'][0], hands['l'][1], B @ V(1, 0, 0)), st)
        return
    if how == 'worn': [f(grip_to(M, hands[n][0], hands[n][1], U @ V(1, 0, 0)), st) for n in 'rl']; return
    if name in ('sit', 'down') and how in ('back', 'cross', 'dollback') and not (name == 'down' and i == 0):    # laid on the ground
        a, b = EXT.get(w['id'], (-4, 28)); G = Model(0); G.R, G.L, G.g, G.layer = M.R, M.L, M.g, 'weapon'; d = V(.12, 1, 0); c = V(19 if name == 'sit' else 27, 4 if name == 'sit' else -4, 2.2); st = {**st, 'bar': 1}
        f(grip_to(G, c - unit(d) * (a + b) / 2, d, V(0, 0, 1) if w['id'] != 'bow' else V(0, 0, 1)), st)
        if how == 'cross': f(grip_to(G, c + V(7, 3, 0) - unit(d) * (a + b) / 2, V(-.2, 1, 0), V(0, 0, 1)), st)
        M.g = G.g; return
    if how == 'back':
        a, b = EXT[w['id']]; d = U @ unit(V(.5, 0, .87)); y = -9.6 if w['id'] not in ('hammer', 'gaxe') else -11
        if w['id'] == 'bow': f(grip_to(M, up(3, -9, 14), U @ V(.8, 0, .5), U @ V(0, -1, 0)), st); return
        f(grip_to(M, up(0, y, 13) - d * (a + b) / 2, d, U @ V(0, 1, 0)), st); return
    if how == 'cross': [f(grip_to(M, up(s * 9, -9 - (s > 0) * 1.6, 25), U @ V(-s * .62, 0, -.8), U @ V(0, 1, 0)), st) for s in (1, -1)]; return
    if how == 'dollback': f(grip_to(M, up(0, -9, 20), U @ V(1, 0, .1), U @ V(0, 1, 0)), {**st, 'doll': tuple(U @ V(0, -1, -16)), 'arm': 10, 'face': 180}); return
    if how == 'float': f(grip(M, up(15, -2, 25) + V(0, 0, S(i * 1.6) * 1.4), 0, 90), {**st, 'float': 1, 'ph': i * 40}); return
    if how == 'hand': f(grip(M, hands['r'][0], 10, 10 if name not in ('down', 'sit') else 20), {**st, 'sway': .15 * S(i * 1.57)}); return
    if how == 'hips':
        for s in (1, -1): f(grip_to(M, lo(s * 8, 2.6, 2), B @ V(s * .2, -.5, -.84), B @ V(1, 0, 0)), st)
        return
    if how == 'hip':
        if name == 'sit': return
        d = B @ unit(V(-.18, -.82, -.56)); q = lo(-7.4 * (1 if P['sx'] == 'm' else .88), 1.2, 2.4); g = grip_to(M, q, d, B @ V(1, 0, 0)); g.box(LEATHER, (10.5,), (.7, 1.9, 11), rnd=.5); g.box(GOLD, (.4,), (1, 2.3, 1), rnd=.4); g.box(GOLD, (21.4,), (1, 2.1, 1.2), rnd=.4); g.box(GOLD, (-1.6,), (.8, 4.4, .7), rnd=.4); g.rod(LEATHER, -2, -7, 1.1); g.ball(GEM, (-8,), 1.6); return
    if how == 'beltbook': f(grip_to(M, lo(-9.4, 0, -1), B @ V(0, .1, 1), B @ V(1, 0, 0)), {**st, 'shut': 1}); return
    if how == 'belt':
        st.update(coil=1, out=1); b = w['tip']; d = B @ unit(V(-.12, -.3, .95)); f(grip_to(M, lo(-9.4, -1, 3) if w['id'] == 'whip' else lo(-9.4, -.6, 6) - d * b * .8, d, B @ V(1, 0, 0)), st)
