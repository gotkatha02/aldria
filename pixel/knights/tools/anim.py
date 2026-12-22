# anim.py: every move as a list of poses. Speeds are frames per second.
from model import BASE
import math
def P(**k):
    p = {**BASE, **k}; p['hy'] = -p['yaw']; h = p['hp']; p['hp'] = 0 if abs(h) < 6 else (12 if h > 0 else -11); return p
S, C, pi = math.sin, math.cos, math.pi
def stand(i, n=4): b = S(i / n * 2 * pi); return P(z=-.5 + .5 * b, ra=(6, 15), rf=(20 + 2 * b, 6), la=(4, 15), lf=(18 + 2 * b, 6), cape=7 + 1.5 * b, hp=-1 * b)
def foot(u):
    u %= 1
    if u < .5: k = u / .5; return (3.4, 9.6 - 19.2 * k, max(0, (k - .7) / .3) ** 1.5 * 3.4, 18 * max(0, 1 - k * 4) - 34 * max(0, (k - .7) / .3), 6)
    k = (u - .5) / .5; e = k * k * (3 - 2 * k); return (3.6, -9.6 + 19.2 * e, 3.4 * (1 - k) + 5.6 * S(pi * k), -34 + 52 * e, 6)
def walk(i, n=8):
    u = i / n; c = C(2 * pi * u); s = S(2 * pi * u); a = -34 * c
    return P(z=-.3 - 1.7 * abs(c) ** 1.4, lean=5, yaw=-5 * c, tw=9 * c, side=1.6 * s, rl=foot(u), ll=foot(u + .5), ra=(a + 4, 13), rf=(a + 26 + 8 * max(0, a / 34), 2), la=(-a + 4, 13), lf=(-a + 26 + 8 * max(0, -a / 34), 2), cape=19 + 5 * S(4 * pi * u + .6), csw=12 * s, hy=0, hp=-2)
def run(i, n=8):
    u = i / n; c = C(2 * pi * u); s = S(2 * pi * u); a = -58 * c; f = lambda v: (lambda q: (q[0], q[1] * 1.45, q[2] * 1.9 + (2.5 if q[2] > 3 else 0), q[3] * 1.3, 3))(foot(v))
    return P(z=-.6 + 2.6 * abs(s) - 1.6 * abs(c), lean=17, yaw=-9 * c, tw=15 * c, rl=f(u + .04), ll=f(u + .54), ra=(a, 16), rf=(a + 74, -8), la=(-a, 16), lf=(-a + 74, -8), cape=46 + 7 * S(4 * pi * u), csw=16 * s, hp=-12)
R0 = dict(z=-4.6, yaw=-28, lean=11, tw=8, rl=(5.4, -7.5, 0, 0, 26), ll=(4.2, 7.5, 0, 0, -8), ra=(26, 24), rf=(86, 2), la=(38, 16), lf=(92, -26), w=(128, -14), hy=24, hp=-4, cape=17, sheath=0)
def ready(i, n=4): b = S(i / n * 2 * pi); return P(**{**R0, 'z': -4.6 + .8 * b, 'rf': (86 + 5 * b, 2), 'w': (128 + 6 * b, -14), 'cape': 17 + 3 * b})
def attack(i):
    k = [R0,
         {**R0, 'z': -5.4, 'yaw': -46, 'lean': 0, 'tw': -26, 'ra': (140, 42), 'rf': (196, 4), 'la': (58, 10), 'lf': (84, -20), 'w': (236, 14), 'hy': 52, 'cape': 10, 'y': -2.4},
         {**R0, 'z': -5.8, 'yaw': -50, 'lean': -5, 'tw': -34, 'ra': (150, 44), 'rf': (210, 6), 'la': (62, 8), 'lf': (86, -20), 'w': (254, 18), 'hy': 58, 'cape': 9, 'y': -3},
         {**R0, 'z': -6.6, 'yaw': 4, 'lean': 21, 'tw': 26, 'ra': (92, 10), 'rf': (88, -8), 'la': (-10, 34), 'lf': (10, 24), 'w': (96, -8), 'hy': -14, 'hp': -8, 'cape': 40, 'csw': -14, 'y': 4, 'rl': (5, -11, 2.4, -34, 14), 'll': (4.4, 12, 0, 0, 2)},
         {**R0, 'z': -7.6, 'yaw': 18, 'lean': 27, 'tw': 38, 'ra': (54, -22), 'rf': (42, -44), 'la': (-26, 36), 'lf': (-4, 26), 'w': (34, -58), 'hy': -36, 'hp': -10, 'cape': 34, 'csw': -30, 'y': 5, 'rl': (5, -11, 3, -40, 14), 'll': (4.4, 12.6, 0, 0, 2)},
         {**R0, 'z': -7.2, 'yaw': 18, 'lean': 24, 'tw': 36, 'ra': (48, -24), 'rf': (36, -48), 'la': (-20, 34), 'lf': (0, 24), 'w': (26, -64), 'hy': -34, 'hp': -8, 'cape': 24, 'csw': -16, 'y': 4.6, 'rl': (5, -11, 3, -40, 14), 'll': (4.4, 12.6, 0, 0, 2)},
         {**R0, 'z': -5.6, 'yaw': -8, 'lean': 15, 'tw': 18, 'ra': (36, 6), 'rf': (64, -20), 'w': (84, -38), 'hy': 2, 'cape': 18, 'y': 1.6}]
    return P(**k[i])
def cast(i, n=6):                                  # sword raised to call the power of a sin
    b = S(i / 3 * 2 * pi); G = dict(z=-6.4, lean=16, hp=10, yaw=-12, tw=6, rl=(5.2, -4, 0, 0, 20), ll=(5, 4.4, 0, 0, 12), ra=(38, 22), rf=(70, -18), la=(42, 18), lf=(84, -34), w=(24, -8), sheath=0, cape=9)
    if i == 0: return P(**G)
    if i == 1: return P(**{**G, 'z': -3, 'lean': 4, 'hp': -4, 'ra': (112, 20), 'rf': (150, 0), 'la': (30, 30), 'lf': (52, 16), 'w': (150, 2), 'cape': 22})
    return P(**{**G, 'z': -1.4 + .5 * b, 'lean': -3, 'hp': -13, 'yaw': -6, 'ra': (164, 15), 'rf': (176, 2), 'la': (12, 38), 'lf': (34, 30), 'w': (178, 2), 'cape': 38 + 9 * b, 'csw': 14 * b})
def hurt(i): return P(**[dict(z=-2, y=-1.4, lean=-13, hp=9, ra=(52, 34), rf=(92, 10), la=(46, 36), lf=(84, 12), rl=(4.6, -5, 0, 0, 14), ll=(4.6, 4.6, 1.4, 14, 8), cape=4), dict(z=-3.4, y=-3, lean=-19, hp=15, tw=-9, ra=(66, 40), rf=(104, 14), la=(58, 42), lf=(96, 16), rl=(4.8, -7, 0, 0, 16), ll=(4.8, 3.4, 2.4, 20, 8), cape=2), dict(z=-3, y=-1.6, lean=9, hp=17, ra=(26, 18), rf=(62, -16), la=(30, 18), lf=(70, -26), rl=(4.8, -6, 0, 0, 16), ll=(4.6, 3, 0, 0, 8), cape=15)][i])
def sit(i, n=2): return P(z=-26.6 + .4 * i, lean=9, sit=1, rl=(6.6, 14.4, 0, 8, 22), ll=(6.6, 13.2, 0, 8, 26), ra=(34, 20), rf=(66, -8), la=(34, 20), lf=(66, -8), hp=2 + i, cape=0)
def down(i):                                       # out of strength: knees give way, then slumped on the ground
    return P(**[dict(z=-6, lean=-9, hp=12, ra=(40, 34), rf=(70, 14), la=(34, 34), lf=(62, 14), rl=(4.8, -5, 0, 0, 14), ll=(4.8, 4, 0, 0, 10), cape=6), dict(z=-15, y=-3, lean=24, hp=12, ra=(20, 24), rf=(30, 6), la=(20, 24), lf=(30, 6), rl=(5.4, -6, 0, 0, 18), ll=(5.4, 6, 0, 0, 14), cape=20), dict(z=-26.6, lean=34, sit=1, hp=12, rl=(7.4, 15, 0, 8, 26), ll=(6.8, 11.6, 0, 8, 26), ra=(16, 26), rf=(24, 10), la=(12, 28), lf=(22, 10), cape=0)][i])
MOVES = dict(stand=(stand, 4, 4), walk=(walk, 8, 11), run=(run, 8, 14), ready=(ready, 4, 6), attack=(attack, 7, 12), cast=(cast, 6, 8), hurt=(hurt, 3, 8), sit=(sit, 2, 1.6), down=(down, 3, 7))
