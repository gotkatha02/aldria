# -*- coding: utf-8 -*-
"""Build the Aldria passive tree from tree_spec.py.

Writes design/build/passive_tree.json and design/build/passive_tree.png.
Layout: 7 sectors clockwise from the top. In each sector (angle offsets in degrees, clockwise +):
  core   S start (2.1, 0) -> A1/A2 (3.6, -/+13) -> B1/B2/B3 (5.4, -19/0/+19) -> C1/C2 (7.2, -/+11)
         -> D1/D2/D3 (9.0, -19/0/+19) -> K keystone (10.95, 0, set in the pane between E1 and E2)
         rings to the next sector: A2->A1, B3->B1, D3->D1
  outer  D -> E1/E2 (11.0, -/+10) -> F1/F2/F3 (13.0, -19/0/+19), ring F3->F1, K2 keystone (15.3, 0) past F2,
         rosettes R1/R2 (wheels centred at 15.0, -/+9.7) between F1-F2 and F2-F3
  border (halfway to the next sector) guard wheel (7.2) hanging from the B3-B1 ring, dual keystone wheel (10.95)
         between this sector's E2 and the next one's E1
  ninja  (design/ninja) a ring of seven at 1.2 around a notable in the very middle, one point from every start; and at the
         rim, halfway to the next sector, a flower on the F3-F1 ring: stem (13.6), wheel (15.25) with a keystone inside
The core is built first and exactly as before, so its node ids stay the same; add new parts after it.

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
from tree_spec import SECTORS, TREE, SMALL, OUTER, BORDER, NINJA, NINJA_RING  # noqa: E402

STEP = 360 / len(SECTORS)
ANCHORS = {
    'S': (2.1, 0), 'A1': (3.6, -13), 'A2': (3.6, 13),
    'B1': (5.4, -19), 'B2': (5.4, 0), 'B3': (5.4, 19),
    'C1': (7.2, -11), 'C2': (7.2, 11),
    'D1': (9.0, -19), 'D2': (9.0, 0), 'D3': (9.0, 19), 'K': (10.95, 0),
}
INNER = [('S', 'A1', 2), ('S', 'A2', 2),
         ('A1', 'B1', 2), ('A1', 'B2', 2), ('A2', 'B2', 2), ('A2', 'B3', 2),
         ('B1', 'C1', 2), ('B2', 'C1', 2), ('B2', 'C2', 2), ('B3', 'C2', 2),
         ('C1', 'D1', 2), ('C1', 'D2', 2), ('C2', 'D2', 2), ('C2', 'D3', 2),
         ('D2', 'K', 1)]
RINGS = [('A2', 'A1', 2), ('B3', 'B1', 1), ('D3', 'D1', 2)]
OUTER_ANCHORS = {'E1': (11.0, -10), 'E2': (11.0, 10), 'F1': (13.0, -19), 'F2': (13.0, 0), 'F3': (13.0, 19), 'K2': (15.3, 0)}
OUTER_PATHS = [('D1', 'E1', 2), ('D2', 'E1', 2), ('D2', 'E2', 2), ('D3', 'E2', 2),
               ('E1', 'F1', 2), ('E1', 'F2', 2), ('E2', 'F2', 2), ('E2', 'F3', 2), ('F2', 'K2', 1)]
ROSETTE = {'R1': (15.0, -9.7, 'F1', 'F2'), 'R2': (15.0, 9.7, 'F2', 'F3')}      # centre, joined to these two
R_ROSETTE, R_GUARD, R_DUAL = 1.05, 0.95, 1.08                                     # wheel radii
GUARD_AT, DUAL_AT = 7.2, 10.95
SPOKES = (0, 60, 120, 180, 240, 300)      # places around a wheel, clockwise from the outward one
R_CHAKRA, STEM_AT, FLOWER_AT, R_FLOWER = 1.2, 13.6, 15.25, 1.08                   # ninja part
FLOWER = ((180, None), (240, None), (300, 0), (0, None), (60, 1), (120, None))    # way in first; numbers are notables
POINTS_AT_99 = 98
SIZE = {'small': 0.17, 'notable': 0.31, 'keystone': 0.5, 'start': 0.33}   # node radii the game draws, for check()
#                                                                  (a start is drawn at 0.44, over the first bead)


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
            if (s_from, s_to) == ('B3', 'B1'):
                index[(sin, 'b-ring')] = len(nodes) - 1
    # ------------------------------------------------------------ outer part: only ever added after the core
    polar = lambda r, ang: (r * math.sin(math.radians(ang)), -r * math.cos(math.radians(ang)))  # noqa: E731

    def add_xy(kind, sector, name, text, mods, xy, slot=None, small=None, sector2=None):
        nid = add(kind, sector, name, text, mods, 0, 0, slot)
        nodes[nid]['x'], nodes[nid]['y'] = round(xy[0], 3), round(xy[1], 3)
        if small:
            nodes[nid]['small'] = small
        if sector2:
            nodes[nid]['sector2'] = sector2
        return nid

    def small_at(key, sector, xy):
        return add_xy('small', sector, SMALL[key][0], SMALL[key][0], SMALL[key][1], xy, small=key)

    def between(a, b, key, sector):
        """One small node halfway between two nodes."""
        nid = small_at(key, sector, ((nodes[a]['x'] + nodes[b]['x']) / 2, (nodes[a]['y'] + nodes[b]['y']) / 2))
        edges.extend([[a, nid], [nid, b]])
        return nid

    def spoke(centre, ang, rad, phi):
        cx, cy = polar(centre, ang)
        dx, dy = polar(rad, ang + phi)
        return cx + dx, cy + dy

    for i, sin in enumerate(SECTORS):
        base, t = i * STEP, OUTER[sin]
        for slot, (r, d) in OUTER_ANCHORS.items():
            name, text, mods = t[slot][:3]
            index[(sin, slot)] = add('keystone' if slot == 'K2' else 'notable', sin, name, text, mods, r, base + d, slot)
        for c, (a, b, n) in enumerate(OUTER_PATHS):
            keys = ['all'] if b == 'K2' else [t['path'][c], t[b][3]]
            path(index[(sin, a)], index[(sin, b)], n, keys, sin)
        for slot, (rc, d, left, right) in ROSETTE.items():
            name, text, mods, keys = t[slot]
            ring = [add_xy('notable', sin, name, text, mods, spoke(rc, base + d, R_ROSETTE, 0), slot)]
            ring += [small_at(k, sin, spoke(rc, base + d, R_ROSETTE, phi)) for k, phi in zip(keys, SPOKES[1:])]
            edges.extend([ring[k], ring[(k + 1) % 6]] for k in range(6))
            index[(sin, slot)] = ring[0]
            between(index[(sin, left)], ring[4], keys[0], sin)
            between(index[(sin, right)], ring[2], keys[0], sin)
    for i, sin in enumerate(SECTORS):
        nxt, mid = SECTORS[(i + 1) % len(SECTORS)], (i + 0.5) * STEP
        path(index[(sin, 'F3')], index[(nxt, 'F1')], 1, [TREE[sin]['small'][0]], sin)
        index[(sin, 'f-ring')] = len(nodes) - 1
        # guard wheel: defence for both sins, a few points from either start
        name, text, mods, keys = BORDER[i]['guard']
        ring = [add_xy('notable', sin, name, text, mods, spoke(GUARD_AT, mid, R_GUARD, 0), 'G', sector2=nxt)]
        ring += [small_at(k, nxt if phi < 180 else sin, spoke(GUARD_AT, mid, R_GUARD, phi)) for k, phi in zip(keys, SPOKES[1:])]
        edges.extend([ring[k], ring[(k + 1) % 6]] for k in range(6))
        edges.append([index[(sin, 'b-ring')], ring[3]])
        # dual keystone in the middle of its own wheel
        name, text, mods, keys, way = BORDER[i]['dual']
        ring = [small_at(k, nxt if phi < 180 else sin, spoke(DUAL_AT, mid, R_DUAL, phi)) for k, phi in zip(keys, SPOKES)]
        edges.extend([ring[k], ring[(k + 1) % 6]] for k in range(6))
        ks = add_xy('keystone', sin, name, text, mods, polar(DUAL_AT, mid), 'X', sector2=nxt)
        edges.append([ring[0], ks])
        between(index[(sin, 'E2')], ring[4], way[0], sin)
        between(index[(nxt, 'E1')], ring[2], way[1], nxt)
    # ------------------------------------------------------------ ninja part: after everything else
    first = len(nodes)
    ring = [small_at(NINJA_RING['small'][i % 2], sin, polar(R_CHAKRA, i * STEP)) for i, sin in enumerate(SECTORS)]
    heart = add_xy('notable', SECTORS[0], *NINJA_RING['notable'], (0, 0), 'N')
    for i, sin in enumerate(SECTORS):
        edges.extend([[ring[i], ring[(i + 1) % len(ring)]], [index[(sin, 'S')], ring[i]], [ring[i], heart]])
    for n in nodes[first:]:
        n['ninja'] = 'วงจักระ'
    for i, sin in enumerate(SECTORS):
        t, nxt, mid, first = NINJA[i], SECTORS[(i + 1) % len(SECTORS)], (i + 0.5) * STEP, len(nodes)
        side = lambda phi: nxt if 0 < phi < 180 else sin  # noqa: E731, B023
        stem = small_at(t['small'], sin, polar(STEM_AT, mid))
        ring = [add_xy('notable', side(phi), *t['notables'][k], spoke(FLOWER_AT, mid, R_FLOWER, phi), f'N{k + 1}') if k is not None
                else small_at(t['small'], side(phi), spoke(FLOWER_AT, mid, R_FLOWER, phi)) for phi, k in FLOWER]
        ks = add_xy('keystone', sin, *t['keystone'], polar(FLOWER_AT, mid), 'NK', sector2=nxt)
        edges.extend([[index[(sin, 'f-ring')], stem], [stem, ring[0]], [ring[3], ks]])
        edges.extend([ring[k], ring[(k + 1) % 6]] for k in range(6))
        for n in nodes[first:]:
            n['ninja'] = t['school']
    return nodes, edges


def check(nodes, edges):
    """The game cuts the panes between the paths into glass, so nothing may cross or touch."""
    bad = []
    if len({tuple(sorted(e)) for e in edges}) != len(edges):
        bad.append('an edge is listed twice')
    P = [(n['x'], n['y']) for n in nodes]

    def seg_dist(p, a, b):
        vx, vy = b[0] - a[0], b[1] - a[1]
        t = max(0, min(1, ((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / (vx * vx + vy * vy)))
        return math.hypot(p[0] - a[0] - t * vx, p[1] - a[1] - t * vy)
    side = lambda a, b, c: (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])  # noqa: E731
    for i, (x, y) in enumerate(P):
        for j in range(i):
            if math.hypot(x - P[j][0], y - P[j][1]) < (SIZE[nodes[i]['kind']] + SIZE[nodes[j]['kind']]) * 1.02:
                bad.append(f"nodes {j} {nodes[j]['name']} and {i} {nodes[i]['name']} touch")
    for k, (a, b) in enumerate(edges):
        for i, n in enumerate(nodes):
            if i not in (a, b) and seg_dist(P[i], P[a], P[b]) < SIZE[n['kind']] + 0.06:
                bad.append(f"edge {a}-{b} runs over node {i} {n['name']}")
        for c, d in edges[:k]:
            if len({a, b, c, d}) == 4 and side(P[a], P[b], P[c]) * side(P[a], P[b], P[d]) < 0 \
                    and side(P[c], P[d], P[a]) * side(P[c], P[d], P[b]) < 0:
                bad.append(f'edges {a}-{b} and {c}-{d} cross')
    adj = {n['id']: [] for n in nodes}
    for a, b in edges:
        adj[a].append(b)
        adj[b].append(a)
    seen, q = {0}, [0]
    while q:
        for v in adj[q.pop()]:
            if v not in seen:
                seen.add(v)
                q.append(v)
    if len(seen) != len(nodes):
        bad.append(f'{len(nodes) - len(seen)} nodes cannot be reached')
    for n in nodes:
        if n['kind'] == 'keystone' and len(adj[n['id']]) != 1:
            bad.append(f"keystone {n['name']} is not a dead end")
    if bad:
        raise SystemExit('tree layout problems:\n  ' + '\n  '.join(bad[:20]) + (f'\n  ... {len(bad)} in all' if len(bad) > 20 else ''))


def write(nodes, edges):
    from collections import Counter
    meta = {
        'version': 2,
        'about': 'Aldria passive tree built from design/build/tools/tree_spec.py',
        'rules': {
            'points': '1 point per character level after 1 (98 at Lv 99)',
            'start': 'the start node of the chosen sin is allocated for free; a node can be taken when it touches '
                     'an allocated node',
            'refund': 'refund 1 point for gold = level x 20 (a node in the middle of a path cannot be refunded)',
            'inc': 'all increased damage that fits a gem is added together, then multiplies the gem damage',
            'coords': 'x, y in tree units, centre (0, 0), y down; draw at about 60 px per unit',
            'ids': 'ids never change: nodes 0-321 are the first version of the tree, later nodes come after them',
            'sector2': 'the second sin of a node that belongs to two sins (guard wheels and dual keystones)',
            'other starts': 'the start node of another sin can never be taken: the chakra ring touches all seven',
            'ninja': 'set on the ninja nodes (707-770): the school, or จักระ, สองวิชา, วงจักระ',
        },
        'counts': dict(Counter(n['kind'] for n in nodes)),
        'nodes': nodes,
        'edges': edges,
    }
    json.dump(meta, open(os.path.join(BUILD_DIR, 'passive_tree.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)


SECTOR_COL = {'โทสะ': (0.86, 0.27, 0.22), 'หยิ่งผยอง': (0.93, 0.74, 0.25), 'เกียจคร้าน': (0.47, 0.62, 0.86),
              'ตะกละ': (0.91, 0.52, 0.20), 'ริษยา': (0.35, 0.72, 0.42), 'โลภ': (0.85, 0.70, 0.35), 'ราคะ': (0.80, 0.40, 0.70)}

NINJA_COL = (0.72, 0.61, 1.0)


def render(nodes, edges, path_png, size=3400, labels=True):
    import cairocffi as cairo
    from PIL import Image, ImageDraw, ImageFont
    scale = size / 34.6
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
        col = NINJA_COL if n.get('ninja') else SECTOR_COL[n['sector']]
        rad = {'small': 7, 'notable': 17, 'keystone': 26, 'start': 30}[n['kind']]
        if n.get('sector2') and not n.get('ninja'):                # belongs to two sins: a half of each colour
            ctx.arc(x, y, rad, 0, 2 * math.pi)
            ctx.set_source_rgb(*SECTOR_COL[n['sector2']])
            ctx.fill()
            turn = math.atan2(n['y'], n['x'])
            ctx.arc(x, y, rad, turn + math.pi, turn)
            ctx.close_path()
            ctx.set_source_rgb(*col)
            ctx.fill()
            ctx.arc(x, y, rad, 0, 2 * math.pi)
            ctx.set_source_rgb(0.95, 0.95, 0.95)
            ctx.set_line_width(3)
            ctx.stroke()
            continue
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
        font = ImageFont.truetype('/usr/share/fonts/opentype/tlwg/Loma.otf', 23)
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
    check(nodes, edges)
    write(nodes, edges)
    render(nodes, edges, os.path.join(BUILD_DIR, 'passive_tree.png'))
    from collections import Counter
    print(len(nodes), 'nodes', Counter(n['kind'] for n in nodes), len(edges), 'edges')
    left = [n['name'] for n in nodes if re.search(r'\{\w+\}', n['text'])]
    if left:
        raise SystemExit(f'unfilled text: {left}')
