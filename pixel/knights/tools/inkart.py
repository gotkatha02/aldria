# inkart.py: the knights as smooth ink-line cartoons, to match the drawn maps. Same bodies, moves and weapons as the pixel version.
import os, sys, subprocess, json
import numpy as np
from PIL import Image
import model
from model import *
import weapons as wp
from anim import MOVES
HERE = os.path.dirname(os.path.abspath(__file__)); W, H, OX, OY = 208, 208, 104, 150; DIRS = [180, 225, 270, 315, 0, 45, 90, 135]; HIPZ = dict(m=41.2, f=40.4)
hx = lambda s: [int(s[i:i + 2], 16) for i in (1, 3, 5)]; mix = lambda a, b, t: '#' + ''.join('%02x' % round(x * (1 - t) + y * t) for x, y in zip(hx(a), hx(b)))
model.HEAD = .76                                   # a touch larger than the pixel version, so the face still reads under an ink line
INK = '#33232d'; EYE, SHINE, BLUSH = 18, 19, 20; CAPE = float(os.environ.get('CAPE', 16))      # the cape hangs clear of the tunic in a fight
KNIGHTS = [dict(n='sloth', c='#4aa3bf', sex='m', hair='part', hc='#a98763', w='lantern'), dict(n='gluttony', c='#df8338', sex='m', hair='spiky', hc='#7a4d33', w='scythe'), dict(n='greed', c='#d6b233', sex='f', hair='pony', hc='#ecc66a', w='pistol'), dict(n='lust', c='#d9608f', sex='f', hair='long', hc='#8e4160', w='bow'), dict(n='envy', c='#4aa364', sex='f', hair='bob', hc='#3f6d66', w='dagger'), dict(n='wrath', c='#cf4540', sex='m', hair='knot', hc='#b9472f', w='gsword'), dict(n='pride', c='#8b72cf', sex='m', hair='long', hc='#d9dbe8', w='sword')]
def colours(k):                                    # shadow, base, light for every material
    soft = lambda c, t=.14: mix(c, '#8f7f78', t); sh = lambda c, t=.27: mix(c, '#43304f', t); r = lambda c, l=.16, t=.27: (sh(c, t), c, mix(c, '#f3e3c4', l)); c = soft(k['c'])
    P = {0: r('#e0b591', t=.2), 2: r(soft(k['hc'], .2)), 3: r(c), 4: ('#777588', '#a5a4b0', '#c6c3c4'), 5: r('#cb9c49', .28), 6: r('#5f5a70'), 7: r('#8a6247'), 8: r(mix(c, '#3f2540', .28)), 9: ('#a79c9c', '#cdc1b0', '#d8ccba'), 10: ('#8a8b98', '#b9bac0', '#d2d0cd'), 11: r(mix(c, '#f0dcb0', .26), .3), 12: r('#6b5044'), 13: r('#8d674b'), 14: r('#667f50'), 15: r('#94919b'), 16: r('#c4a266'), 17: r('#879a57'), EYE: (INK,) * 3, SHINE: ('#efe4d6',) * 3, BLUSH: ('#d49a82',) * 3}
    a = np.zeros((24, 4, 3), np.uint8)
    for m, v in P.items(): a[m, :3] = [hx(q) for q in v]
    return a.tobytes() + bytes(hx(INK))
def face(M, neck, Hd, sex, look=''):
    M.layer = 'head'; p = lambda x, y, z: neck + Hd @ V(x * SLIM, y, z) * model.HEAD
    for s in (1, -1):
        ax = Hd @ rz(-26 * s)
        if look == 'shut': M.box(EYE, p(4.9 * s, 9.7, 10.6), (1.9, .8, .35), ax=ax @ ry(-10 * s), rnd=.3)
        else: M.ell(EYE, p(4.7 * s, 9.5, 11.2), (2, 1.5, 3.3), ax=ax); M.ell(SHINE, p(4.1 * s, 10.9, 12.8), (.95, .6, 1.1), ax=ax)
        if sex == 'f' and look != 'shut': M.cone(EYE, p(6 * s, 9.3, 13), p(7.6 * s, 8.3, 13.8), .55, .3)
        M.ell(BLUSH, p(6.9 * s, 8.4, 7.6), (1.7, .7, .9), ax=ax)
    if look == 'shout': M.ell(EYE, p(0, 10, 5.4), (1.5, 1, 1.5), ax=Hd)
    else: M.box(EYE, p(0, 10, 5.7), (1.1, .7, .3), ax=Hd, rnd=.25)
def tidy(M):                                       # fewer, bolder shapes: long ridges of hair melt into the cap, tiny trims go
    o = []
    for k in ('body', 'head', 'hair', 'weapon'):
        for f in M.L.get(k, []):
            if k == 'body' and f[0] == 1 and f[1] in (5, 11) and max(f[16:19]) < 3.2: continue
            f[2] += {'body': 0, 'head': 2000, 'hair': 4000, 'weapon': 6000}[k]; o.append(f)
    return o
def base(K, name, i, P, d):
    sex = K['sex']; P = {**P, 'sx': sex}; M = Model(d, P['fall']); nk, hands, U, B = body(M, P, sex); Hd = frame_of(P); head(M, nk, Hd, sex); face(M, nk, Hd, sex, 'shut' if name in ('down', 'hurt') else 'shout' if name == 'cast' and i > 1 else ''); hair(M, nk, Hd, K['hair'])
    wp.carry(M, wp.BY[K['w']], name, i, P, hands, U, B, V(P['x'], P['y'], HIPZ[sex] + P['z'])); return tidy(M)
def fight(K, k, d):
    w = wp.BY[K['w']]; P = wp.pose(k, w); P['cape'] += CAPE if P['cape'] < 30 else 0; M = Model(d - k['turn']); nk, hands, U, B = body(M, P, K['sex']); wp.draw(M, k, w, hands); Hd = frame_of(P); head(M, nk, Hd, K['sex']); face(M, nk, Hd, K['sex'], 'shout' if k['s'] or k['ls'] or k['fx'] else ''); hair(M, nk, Hd, K['hair']); return tidy(M)
def render(frames, K):
    open('/tmp/ink.col', 'wb').write(colours(K)); out = []
    for a in range(0, len(frames), 100): write(frames[a:a + 100], '/tmp/ink.bin'); subprocess.run([HERE + '/ink', '/tmp/ink.bin', '/tmp/ink.out', str(W), str(H), str(OX), str(OY), '/tmp/ink.col'], check=True); out.append(np.fromfile('/tmp/ink.out', np.uint8).reshape(-1, H * 2, W * 2, 4))
    return np.concatenate(out)

SP, CP = math.sin(.5236), math.cos(.5236); scr = lambda w: [round(float(w[0]), 1), round(float(-(w[1] * SP + w[2] * CP)), 1)]
def pack(imgs, name, width=2048, q=88):
    box = []
    for a in imgs: ys, xs = np.nonzero(a[..., 3]); box.append((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    order = sorted(range(len(box)), key=lambda i: -(box[i][3] - box[i][1])); x = y = sh = 0; pl = {}
    for i in order:
        w, h = box[i][2] - box[i][0] + 2, box[i][3] - box[i][1] + 2
        if x + w > width: x, y, sh = 0, y + sh, 0
        pl[i] = (x, y); x += w; sh = max(sh, h)
    S = np.zeros((y + sh, width, 4), np.uint8); me = []
    for i, b in enumerate(box): X, Y = pl[i]; S[Y:Y + b[3] - b[1], X:X + b[2] - b[0]] = imgs[i][b[1]:b[3], b[0]:b[2]]; me.append([int(v) for v in (X, Y, b[2] - b[0], b[3] - b[1], b[0] - OX * 2, b[1] - OY * 2)])
    Image.fromarray(S).save(f'{INKD}/{name}.webp', quality=q, method=4); print(name, S.shape, len(imgs), flush=True); return me
def trail(a, b, w, left):
    h, d = ('L', 'LD') if left else ('R', 'D')
    if not isinstance(b[h], tuple) or not isinstance(a[h], tuple) or b[d] is None or a[d] is None: return None
    hz = lambda k: V(k['x'], k['y'], 41.2 + k['z'] + k['air']); out = []; mx = lambda x, y, t: tuple(u + (v - u) * t for u, v in zip(x, y))
    for f in DIRS:
        p = []
        for i in range(9):
            t = i / 8; o = wp.chest({**b, 'lean': a['lean'] + (b['lean'] - a['lean']) * t}, hz(a) + (hz(b) - hz(a)) * t) + wp.sph(*mx(a[h], b[h], t)); e = wp.sph(*mx(a[d], b[d], t)); M = Model(f - (a['turn'] + (b['turn'] - a['turn']) * t)); p += scr(M.pt(o + e * (w['tip'] + 1))) + scr(M.pt(o + e * w['tip'] * .45))
        out.append(p)
    return out
if __name__ == '__main__':
    INKD = HERE + '/../ink'; J = dict(base={}, k=[]); n = 0
    for k, (f, c, fps) in MOVES.items(): J['base'][k] = [n, c, fps]; n += c
    idle = []
    for K in KNIGHTS:
        w = wp.BY[K['w']]; ks = w['ready'] + sum(w['moves'], []); at = len(w['ready']); mv = [[0, at]]
        for m in w['moves']: mv.append([at, len(m)]); at += len(m)
        fr = [base(K, k, i, f(i), d) for k, (f, c, _) in MOVES.items() for i in range(c) for d in DIRS] + [fight(K, k, d) for k in ks for d in DIRS]; im = render(fr, K); idle += list(im[:32]); tr, tip = {}, []
        for m, (s0, c) in zip(w['moves'], mv[1:]):
            for i in range(c):
                pr = ks[0] if i == 0 else m[i - 1]; o = [trail(pr, m[i], w, 0) if m[i]['s'] == 1 else None, trail(pr, m[i], w, 1) if m[i]['ls'] == 1 else None]
                if o[0] or o[1]: tr[s0 + i] = o
        for k in ks:
            P = wp.pose(k, w)
            for d in DIRS:
                M = Model(d - k['turn']); _, hands, U, B = body(M, P, K['sex']); m = k['main']; e = wp.sph(*k['D']) * w['tip'] if w['id'] != 'lantern' else wp.sph(*k['D']) * 15 - V(0, 0, 11); l = hands['l' if m == 'r' else 'r'][0]; tip.append(scr(M.pt(hands[m][0] + e)) + scr(M.pt(l + (wp.sph(*k['LD']) * w['tip'] if k['LD'] else V(0, 0, 0)))))
        J['k'].append(dict(n=K['n'], w=w['id'], reach=w['reach'], names=w['names'], mv=mv, t=[round(k['t'], 3) for k in ks], fx=[k['fx'] for k in ks], tr=tr, tip=tip, f=pack(im, K['n'])))
    J['idle'] = pack(idle, 'idle'); import props; names, prims = props.all(); keep = [i for i, a in enumerate(names) if a[:4] in ('tree', 'bush', 'rock', 'post', 'pill', 'fenc', 'dumm')]
    W, H, OX, OY = 208, 216, 104, 184; J['prop'] = dict(zip([names[i] for i in keep], pack(render([prims[i] for i in keep], KNIGHTS[5]), 'props')))
    open(INKD + '/meta.js', 'w').write('// Made by tools/inkart.py: where every drawn frame sits, and the path of each swing.\nconst INK = ' + json.dumps(J, separators=(',', ':')) + ';\n')
