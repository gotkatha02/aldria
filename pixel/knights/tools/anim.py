# anim.py: every move as a list of poses. Speeds are frames per second.
from model import BASE
import math
def P(**k):
    p = {**BASE, **k}; p['hy'] = -p['yaw']; h = p['hp']; p['hp'] = 0 if abs(h) < 6 else (12 if h > 0 else -11); return p
S, C, pi = math.sin, math.cos, math.pi
def stand(i, n=4):                                 # at ease: weight on one leg, a hand resting on the hilt
    b = S(i / n * 2 * pi); return P(z=-.9 + .25 * b, yaw=-9, tw=5, side=-2.4, lean=-1, rl=(3.6, -1.4, 0, 0, 14), ll=(5, 2.6, 0, 0, 16), ra=(2, 17), rf=(26 + b, -2), la=(-14, 30), lf=(40, -18), cape=6 + b)
def foot(u):
    u %= 1
    if u < .5: k = u / .5; return (3.0, 10 - 20 * k, max(0, (k - .7) / .3) ** 1.5 * 3.4, 18 * max(0, 1 - k * 4) - 34 * max(0, (k - .7) / .3), 6)
    k = (u - .5) / .5; e = k * k * (3 - 2 * k); return (3.0, -10 + 20 * e, 3.4 * (1 - k) + 6.6 * S(pi * k), -34 + 52 * e, 6)
def walk(i, n=8):
    u = i / n; c = C(2 * pi * u); s = S(2 * pi * u); a = -30 * c
    return P(z=-.4 - 2.4 * abs(c) ** 1.3, lean=4, yaw=-5 * c, tw=9 * c, side=1.6 * s, rl=foot(u), ll=foot(u + .5), ra=(a - 2, 16), rf=(a + 44 + 14 * max(0, a / 30), -6), la=(-a - 2, 16), lf=(-a + 44 + 14 * max(0, -a / 30), -6), cape=19 + 5 * S(4 * pi * u + .6), csw=12 * s, hy=0, hp=-2)
def run(i, n=8):
    u = i / n; c = C(2 * pi * u); s = S(2 * pi * u); a = -58 * c; f = lambda v: (lambda q: (q[0], q[1] * 1.45, q[2] * 1.9 + (2.5 if q[2] > 3 else 0), q[3] * 1.3, 3))(foot(v))
    return P(z=-.6 + 2.6 * abs(s) - 1.6 * abs(c), lean=17, yaw=-9 * c, tw=15 * c, rl=f(u + .04), ll=f(u + .54), ra=(a, 16), rf=(a + 74, -8), la=(-a, 16), lf=(-a + 74, -8), cape=46 + 7 * S(4 * pi * u), csw=16 * s, hp=-12)
def cast(i, n=6):                                  # sword raised to call the power of a sin
    b = S(i / 3 * 2 * pi); G = dict(z=-8.4, lean=16, hp=10, yaw=-12, tw=6, rl=(5.2, -4, 0, 0, 20), ll=(5, 4.4, 0, 0, 12), ra=(38, 22), rf=(70, -18), la=(42, 18), lf=(84, -34), w=(24, -8), sheath=0, cape=9)
    if i == 0: return P(**G)
    if i == 1: return P(**{**G, 'z': -3, 'lean': 4, 'hp': -4, 'ra': (112, 20), 'rf': (150, 0), 'la': (30, 30), 'lf': (52, 16), 'w': (150, 2), 'cape': 22})
    return P(**{**G, 'z': -1.4 + .5 * b, 'lean': -3, 'hp': -13, 'yaw': -6, 'ra': (164, 15), 'rf': (176, 2), 'la': (12, 38), 'lf': (34, 30), 'w': (178, 2), 'cape': 38 + 9 * b, 'csw': 14 * b})
def hurt(i): return P(**[dict(z=-2, y=-1.4, lean=-13, hp=9, ra=(52, 34), rf=(92, 10), la=(46, 36), lf=(84, 12), rl=(4.6, -5, 0, 0, 14), ll=(4.6, 4.6, 1.4, 14, 8), cape=4), dict(z=-3.4, y=-3, lean=-19, hp=15, tw=-9, ra=(66, 40), rf=(104, 14), la=(58, 42), lf=(96, 16), rl=(4.8, -7, 0, 0, 16), ll=(4.8, 3.4, 2.4, 20, 8), cape=2), dict(z=-3, y=-1.6, lean=9, hp=17, ra=(26, 18), rf=(62, -16), la=(30, 18), lf=(70, -26), rl=(4.8, -6, 0, 0, 16), ll=(4.6, 3, 0, 0, 8), cape=15)][i])
def sit(i, n=2):                                   # one knee up, the other leg folded, leaning back on a hand
    return P(z=-33 + .3 * i, lean=-5, tw=-6, sit=1, rl=(5.4, 13, 0, 0, 12), ll=(1.6, 11.6, -.6, 0, 40), ra=(48, 16), rf=(64, -14), la=(-26, 30), lf=(-10, 12), hp=0, cape=0)
def down(i):                                       # struck, falling back, flat on the ground
    return P(**[dict(z=-9, lean=-12, hp=10, fall=-20, rl=(4.6, 3, 0, 0, 10), ll=(4.6, 5, 0, 0, 10), ra=(70, 40), rf=(110, 20), la=(60, 44), lf=(100, 24)), dict(z=-3, fall=-62, hp=8, ra=(60, 50), rf=(86, 36), la=(50, 54), lf=(80, 40), cape=0), dict(z=-1, fall=-86, hp=-2, hr=8, ra=(20, 62), rf=(30, 70), la=(10, 48), lf=(16, 20), rl=(4.8, 1, 0, -20, 20), ll=(6, 7, 5, -20, 24), cape=0)][i])
MOVES = dict(stand=(stand, 4, 4), walk=(walk, 8, 11), run=(run, 8, 14), cast=(cast, 6, 8), hurt=(hurt, 3, 8), sit=(sit, 2, 1.6), down=(down, 3, 7))
