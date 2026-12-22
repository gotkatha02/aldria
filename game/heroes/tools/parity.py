# parity.py: ตัวเลขรูปทรงจากต้นฉบับ Python ให้ test/run.js เทียบกับ JavaScript   python3 game/heroes/tools/parity.py
import json, os, sys
ROOT = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ROOT + "/../../../pixel/knights/tools")
from inkart import *
out = []
for w, h, sex in (('sword', 'long', 'm'), ('scythe', 'spiky', 'm'), ('pistol', 'pony', 'f'), ('bow', 'long', 'f'), ('star', 'knot', 'm'), ('puppet', 'part', 'm'), ('whip', 'bob', 'f'), ('lantern', 'part', 'm'), ('tome', 'long', 'm'), ('shotgun', 'pony', 'f'), ('bell', 'knot', 'm'), ('torch', 'bob', 'f')):
    K = dict(sex=sex, hair=h, w=w); ks = wp.BY[w]
    for m, i in ((0, 1), (2, 2)): k = ks['moves'][m][i]; out.append(dict(w=w, hair=h, sex=sex, m=m, i=i, face=225, p=[[round(float(v), 2) for v in (*f[:2], *f[4:23], *f[28:32])] for f in fight(K, k, 225)]))
json.dump(out, open(ROOT + '/../test/parity.json', 'w'), separators=(',', ':')); print(len(out))
