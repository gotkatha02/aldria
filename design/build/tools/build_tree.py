# -*- coding: utf-8 -*-
"""Build the Aldria passive tree from tree_spec.py.

Writes design/build/passive_tree.json and design/build/passive_tree.png.
Layout: 7 sectors clockwise from the top. In each sector (angle offsets in degrees, clockwise +):
  S start (2.2, 0) -> A1/A2 (3.6, -/+13) -> B1/B2/B3 (5.4, -19/0/+19) -> C1/C2 (7.2, -/+11)
  -> D1/D2/D3 (9.0, -19/0/+19) -> K keystone (10.6, 0)
Rings to the next sector: A2->A1, B3->B1, D3->D1.

usage (repo root):  python3 design/build/tools/build_tree.py
"""
import json
import math
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
BUILD_DIR = os.path.dirname(HERE)
REPO = os.path.dirname(os.path.dirname(BUILD_DIR))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(REPO, 'design', 'skills', 'tools'))
import build_skills as BS  # noqa: E402
from tree_spec import SECTORS, TREE, SMALL  # noqa: E402

STEP = 360 / len(SECTORS)
ANCHORS = {
    'S': (2.2, 0), 'A1': (3.6, -13), 'A2': (3.6, 13),
    'B1': (5.4, -19), 'B2': (5.4, 0), 'B3': (5.4, 19),
    'C1': (7.2, -11), 'C2': (7.2, 11),
    'D1': (9.0, -19), 'D2': (9.0, 0), 'D3': (9.0, 19), 'K': (10.6, 0),
}
INNER = [('S', 'A1', 2), ('S', 'A2', 2),
         ('A1', 'B1', 2), ('A1', 'B2', 2), ('A2', 'B2', 2), ('A2', 'B3', 2),
         ('B1', 'C1', 2), ('B2', 'C1', 2), ('B2', 'C2', 2), ('B3', 'C2', 2),
         ('C1', 'D1', 2), ('C1', 'D2', 2), ('C2', 'D2', 2), ('C2', 'D3', 2),
         ('D2', 'K', 1)]
RINGS = [('A2', 'A1', 2), ('B3', 'B1', 1), ('D3', 'D1', 2)]
POINTS_AT_99 = 98


def proc_text(text, mods):
    """Fill {dmg} / {dmg_each} from the first proc mod: damage per trigger = share x D0 x period."""
    pr = next((m for m in mods if m[0] == 'proc'), None)
    if not pr:
        return text
    total = pr[1] * BS.D0 * pr[4] * 100
    count = pr[6] if len(pr) > 6 else 1
    return text.replace('{dmg_each}', f'{total / count:.0f}').replace('{dmg}', f'{total:.0f}')


def build():
    nodes, edges = [], []
    index = {}

    def add(kind, sector, name, text, mods, r, ang, slot=None):
        nid = len(nodes)
        a = math.radians(ang)
        nodes.append({'id': nid, 'kind': kind, 'sector': sector, 'slot': slot, 'name': name,
                      'text': proc_text(text, mods), 'mods': [list(m) for m in mods],
                      'x': round(r * math.sin(a), 3), 'y': round(-r * math.cos(a), 3)})
        return nid

    # anchors
    for i, sin in enumerate(SECTORS):
        base = i * STEP
        t = TREE[sin]
        for slot, (r, d) in ANCHORS.items():
            if slot == 'S':
                nid = add('start', sin, f'จุดเริ่ม{sin}', f'บาป{sin}: จุดเริ่มของผู้เล่นที่เลือกบาปนี้', [], r, base + d, slot)
            elif slot == 'K':
                name, text, mods = t['keystone']
                nid = add('keystone', sin, name, text, mods, r, base + d, slot)
            else:
                name, text, mods, _ = t['notables'][slot]
                nid = add('notable', sin, name, text, mods, r, base + d, slot)
            index[(sin, slot)] = nid

    def small_key(sin, dst_slot, k, cyc):
        if dst_slot in ('K', 'S'):
            return 'all'
        dst = TREE[sin]['notables'][dst_slot][3]
        return dst if k % 2 == 1 else cyc

    def path(a, b, n, keys, sector):
        na, nb = nodes[a], nodes[b]
        ra, rb = math.hypot(na['x'], na['y']), math.hypot(nb['x'], nb['y'])
        aa = math.atan2(na['x'], -na['y'])
        ab = math.atan2(nb['x'], -nb['y'])
        while ab - aa > math.pi:
            ab -= 2 * math.pi
        while aa - ab > math.pi:
            ab += 2 * math.pi
        prev = a
        for k in range(1, n + 1):
            f = k / (n + 1)
            r = ra + (rb - ra) * f
            ang = math.degrees(aa + (ab - aa) * f)
            key = keys[k - 1]
            text, mods = SMALL[key]
            nid = add('small', sector, text, text, mods, r, ang)
            nodes[nid]['small'] = key
            edges.append([prev, nid])
            prev = nid
        edges.append([prev, b])

    for i, sin in enumerate(SECTORS):
        t = TREE[sin]
        cyc = t['small']
        c = 0
        for s_from, s_to, n in INNER:
            keys = []
            for k in range(n):
                if s_from == 'S':
                    keys.append(cyc[(c + k) % len(cyc)])
                else:
                    keys.append(small_key(sin, s_to, k, cyc[(c + k) % len(cyc)]))
            c += 1
            path(index[(sin, s_from)], index[(sin, s_to)], n, keys, sin)
        nxt = SECTORS[(i + 1) % len(SECTORS)]
        for s_from, s_to, n in RINGS:
            keys = [TREE[sin]['small'][0], TREE[nxt]['small'][0]][:n] if n == 2 else [TREE[sin]['small'][1]]
            path(index[(sin, s_from)], index[(nxt, s_to)], n, keys, sin)
    return nodes, edges


def write(nodes, edges):
    from collections import Counter
    meta = {
        'version': 1,
        'about': 'Aldria passive tree built from design/build/tools/tree_spec.py',
        'rules': {
            'points': '1 point per character level after 1 (98 at Lv 99)',
            'start': 'the start node of the chosen sin is allocated for free; a node can be taken when it touches '
                     'an allocated node',
            'refund': 'refund 1 point for gold = level x 20 (a node in the middle of a path cannot be refunded)',
            'inc': 'all increased damage that fits a gem is added together, then multiplies the gem damage',
            'coords': 'x, y in tree units, centre (0, 0), y down; draw at about 60 px per unit',
        },
        'counts': dict(Counter(n['kind'] for n in nodes)),
        'nodes': nodes,
        'edges': edges,
    }
    json.dump(meta, open(os.path.join(BUILD_DIR, 'passive_tree.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)


SECTOR_COL = {'โทสะ': (0.86, 0.27, 0.22), 'หยิ่งผยอง': (0.93, 0.74, 0.25), 'เกียจคร้าน': (0.47, 0.62, 0.86),
              'ตะกละ': (0.91, 0.52, 0.20), 'ริษยา': (0.35, 0.72, 0.42), 'โลภ': (0.85, 0.70, 0.35), 'ราคะ': (0.80, 0.40, 0.70)}


def render(nodes, edges, path_png, size=2600, labels=True):
    import cairocffi as cairo
    from PIL import Image, ImageDraw, ImageFont
    scale = size / 25.0
    cx = cy = size / 2
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, size, size)
    ctx = cairo.Context(surf)
    ctx.set_source_rgb(0.07, 0.07, 0.09)
    ctx.paint()
    P = lambda n: (cx + n['x'] * scale, cy + n['y'] * scale)  # noqa: E731
    ctx.set_line_width(3)
    for a, b in edges:
        na, nb = nodes[a], nodes[b]
        ctx.set_source_rgba(0.55, 0.55, 0.6, 0.55)
        ctx.move_to(*P(na))
        ctx.line_to(*P(nb))
        ctx.stroke()
    for n in nodes:
        x, y = P(n)
        col = SECTOR_COL[n['sector']]
        rad = {'small': 7, 'notable': 17, 'keystone': 26, 'start': 30}[n['kind']]
        ctx.arc(x, y, rad, 0, 2 * math.pi)
        if n['kind'] == 'small':
            ctx.set_source_rgb(*[0.35 + 0.4 * c for c in col])
        else:
            ctx.set_source_rgb(*col)
        ctx.fill_preserve()
        ctx.set_source_rgb(0.95, 0.95, 0.95) if n['kind'] != 'small' else ctx.set_source_rgba(0, 0, 0, 0.5)
        ctx.set_line_width(3 if n['kind'] != 'small' else 1.5)
        ctx.stroke()
    buf = surf.get_data()
    img = Image.frombuffer('RGBA', (size, size), bytes(buf), 'raw', 'BGRA', 0, 1).convert('RGB')
    if labels:
        d = ImageDraw.Draw(img)
        font = ImageFont.truetype('/usr/share/fonts/opentype/tlwg/Loma.otf', 22)
        fbig = ImageFont.truetype('/usr/share/fonts/opentype/tlwg/Loma-Bold.otf', 34)
        for n in nodes:
            if n['kind'] == 'small':
                continue
            x, y = P(n)
            f = fbig if n['kind'] == 'start' else font
            label = n['sector'] if n['kind'] == 'start' else n['name']
            w = d.textlength(label, font=f)
            off = 40 if n['kind'] == 'start' else 22
            d.text((x - w / 2, y + off), label, font=f, fill=(235, 235, 235) if n['kind'] != 'keystone' else (255, 215, 120),
                   stroke_width=3, stroke_fill=(10, 10, 12))
    img.save(path_png)


if __name__ == '__main__':
    nodes, edges = build()
    write(nodes, edges)
    render(nodes, edges, os.path.join(BUILD_DIR, 'passive_tree.png'))
    from collections import Counter
    print(len(nodes), 'nodes', Counter(n['kind'] for n in nodes), len(edges), 'edges')
    left = [n['name'] for n in nodes if re.search(r'\{\w+\}', n['text'])]
    if left:
        raise SystemExit(f'unfilled text: {left}')
