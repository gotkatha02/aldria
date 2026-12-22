# props.py: things that stand on the training ground, drawn by the same renderer as the people.
from model import *
import random
WOOD, LEAF, STONE, STRAW, ROPE, LEAF2, BARK = 13, 14, 15, 16, 7, 17, 13
def mk(f, *a):
    M = Model(180); M.layer = 'x'; f(M, *a); return M.L['x']
def tree(M, seed, big=1):
    R = random.Random(seed); h = 34 * big
    M.cone(WOOD, V(0, 0, 0), V(1.5, 0, h), 6 * big, 4 * big)
    for a in range(5): t = a * 1.26 + .4; M.cone(WOOD, V(0, 0, 5), V(math.cos(t) * 11 * big, math.sin(t) * 9 * big, -.5), 3.2 * big, 1.2)
    M.cone(WOOD, V(1, 0, h * .7), V(-13 * big, 2, h + 12 * big), 2.8 * big, 1.4); M.cone(WOOD, V(1, 0, h * .8), V(14 * big, -1, h + 14 * big), 2.6 * big, 1.4)
    for i in range(30):
        t, u = R.random() * 6.28, R.random(); r = 30 * big * math.sqrt(R.random()); z = h + (10 + u * 46) * big; k = 1 - .55 * u; M.ell(LEAF if R.random() < .72 else LEAF2, V(math.cos(t) * r * k, math.sin(t) * r * k * .8, z), ((10 + R.random() * 6) * big, (9 + R.random() * 5) * big, (7.5 + R.random() * 4) * big))
def bush(M, seed):
    R = random.Random(seed)
    for i in range(11): t = R.random() * 6.28; r = R.random() * 13; M.ell(LEAF if i % 3 else LEAF2, V(math.cos(t) * r, math.sin(t) * r * .7, 5 + R.random() * 7), (6 + R.random() * 3, 5.5, 5 + R.random() * 2))
def rock(M, seed):
    R = random.Random(seed)
    for i in range(4): M.box(STONE, V(R.uniform(-8, 8), R.uniform(-4, 4), 3 + R.random() * 4), (4 + R.random() * 4, 4 + R.random() * 2, 3 + R.random() * 4), ax=rz(R.random() * 90) @ rx(R.uniform(-18, 18)) @ ry(R.uniform(-18, 18)), rnd=1.4)
def dummy(M, tilt=0):
    A = ry(tilt); q = lambda x, y, z: A @ V(x, y, z)
    M.cone(WOOD, V(0, 0, 0), q(0, 0, 24), 2.4, 2.2); M.cone(WOOD, V(-9, 0, .8), V(9, 0, .8), 2, 2); M.cone(WOOD, V(0, -8, .8), V(0, 8, .8), 2, 2)
    M.ell(STRAW, q(0, 0, 34), (9.2, 7.4, 13), ax=A); M.ell(ROPE, q(0, 0, 34), (9.6, 7.8, 13.3), ax=A, clip=(2, -5, -3.2)); M.ell(ROPE, q(0, 0, 34), (9.6, 7.8, 13.3), ax=A, clip=(2, 3, 4.8))
    M.cone(STRAW, q(-19, 0, 40), q(19, 0, 40), 3.3, 3.3); M.cone(ROPE, q(-15.6, 0, 40), q(-14, 0, 40), 3.8, 3.8); M.cone(ROPE, q(14, 0, 40), q(15.6, 0, 40), 3.8, 3.8)
    for s in (-1, 1):
        for k in range(3): M.cone(STRAW, q(s * 19, 0, 40), q(s * 24, (k - 1) * 3, 40 + (k - 1) * 2.5), 1.6, .3)
    M.ell(STRAW, q(0, 0, 55), (8.4, 8, 8.6), ax=A); M.cone(ROPE, q(0, 0, 47.4), q(0, 0, 48.8), 5, 5)
    M.cone(STEEL, q(0, 0, 58), q(0, 0, 60), 9, 8); M.ell(STEEL, q(0, 0, 60), (8.6, 8.2, 7), ax=A, clip=(2, 0, 9)); M.cone(STEEL, q(0, 0, 57.4), q(0, 0, 58.4), 11, 11, flat=(A @ V(0, 0, 1), 6))
    M.ell(WHITE, q(0, -7.6, 34), (5, 1.2, 5), ax=A); M.ell(CAPE, q(0, -8.4, 34), (2.6, 1, 2.6), ax=A)
def post(M):
    M.cone(STONE, V(0, 0, 0), V(0, 0, 3), 6, 5); M.cone(WOOD, V(0, 0, 2), V(0, 0, 52), 1.9, 1.6); M.cone(WOOD, V(0, 0, 50), V(12, 0, 52), 1.4, 1.2); M.box(GOLD, V(11, 0, 50), (3.6, 3.6, .7)); M.box(GEM, V(11, 0, 44), (2.8, 2.8, 4.4), rnd=.6); M.box(GOLD, V(11, 0, 38.6), (3.4, 3.4, .7)); M.cone(GOLD, V(11, 0, 50), V(11, 0, 54), 2.6, .5)
def pillar(M):
    M.box(STONE, V(0, 0, 3), (9, 9, 2.6), rnd=.6); M.cone(STONE, V(0, 0, 6), V(0, 0, 26), 6.2, 5.4); M.box(STONE, V(0, 0, 28), (7.6, 7.6, 1.8), rnd=.6); M.ell(GEM, V(0, 0, 37), (4.4, 4.4, 6.6)); M.cone(GOLD, V(0, 0, 29.6), V(0, 0, 31.6), 4.4, 4)
def fence(M):
    for x in (-22, 0, 22): M.box(WOOD, V(x, 0, 10), (2.2, 2, 10), rnd=.6); M.cone(WOOD, V(x, 0, 20), V(x, 0, 23), 2.2, .5)
    M.box(WOOD, V(0, -1.6, 14), (25, .8, 1.7), rnd=.4); M.box(WOOD, V(0, -1.6, 6.6), (25, .8, 1.7), rnd=.4)
def all():
    L = [('tree1', mk(tree, 3)), ('tree2', mk(tree, 11, .82)), ('tree3', mk(tree, 21, 1.08)), ('bush1', mk(bush, 1)), ('bush2', mk(bush, 5)), ('rock1', mk(rock, 2)), ('rock2', mk(rock, 8)), ('dummy0', mk(dummy, 0)), ('dummy1', mk(dummy, 13)), ('dummy2', mk(dummy, -9)), ('post', mk(post)), ('pillar', mk(pillar)), ('fence', mk(fence))]
    return [a for a, _ in L], [b for _, b in L]
