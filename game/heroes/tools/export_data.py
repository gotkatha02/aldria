# export_data.py: writes src/data.js from the pose lists in pixel/knights/tools/weapons.py.   python3 game/heroes/tools/export_data.py
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE + '/../../../pixel/knights/tools')
import weapons as w
base = w.K(.1, (0, 0, 1), (0, 0)); skip = ('ls_', 'tail', 'main')
def key(k): return {a: v for a, v in k.items() if a not in skip and v != base[a] or a in ('t', 'R', 'D')}
L = [dict(id=x['id'], th=x['th'], group=x['group'], tip=x['tip'], reach=x['reach'], carry=x['carry'], names=x['names'], main=x.get('main', 'r'), st=x.get('st', {}), off=x.get('off', (0, 0)), ready=[key(k) for k in x['ready']], moves=[[key(k) for k in m] for m in x['moves']]) for x in w.LIST]
s = json.dumps(dict(weapons=L, groups=w.GROUPS, feet=w.FEET, ext=w.EXT), ensure_ascii=False, separators=(',', ':'))
open(HERE + '/../src/data.js', 'w', encoding='utf-8').write('// สร้างโดย tools/export_data.py ห้ามแก้มือ: ท่าของอาวุธ 30 แบบ\n(globalThis.AldriaHeroes = globalThis.AldriaHeroes || {}).DATA = ' + s + ';\n'); print(len(L), len(s))
