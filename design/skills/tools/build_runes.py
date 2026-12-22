# -*- coding: utf-8 -*-
"""Build Aldria runes (supports) from rune_spec.py.

Every rune changes a gem's single-target damage (st) and pack damage (pk). Its value is the
clear-time gain: H(st, pk) = 2*st*pk / (st + pk) (half the time on packs, half on a boss).
The one free number of each rune is solved so that the gem the rune suits best gets exactly the
target value of the tier (no gem gets more): damage runes 1.15 / 1.225 / 1.30, gem-specific runes 1.175 / 1.2625 / 1.35.

Writes design/skills/runes.json, runes.csv and the rune tables in README.md (RUNE TABLES markers).
usage (repo root):  python3 design/skills/tools/build_runes.py
"""
import csv
import json
import os
import statistics
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import build_skills as B  # noqa: E402
from rune_spec import RUNES, GROUPS  # noqa: E402

TARGET = {'dmg': (1.15, 1.225, 1.30), 'skill': (1.175, 1.2625, 1.35)}
DEF_REDUCTION = 0.25          # monsters' DEF / MDEF take 25% off damage (same as the pen30 rule of the gems)
BUILD_SHARE = 0.6             # main skill share of a build's damage: build-wide effects -> gem-equivalent
CD_SHARE = 0.35               # cooldown skills' share of a build's damage
PIERCING = ('pierce', 'chain', 'line', 'return', 'spread', 'cone', 'barrage', 'cleave',
            'circle_s', 'circle_m', 'circle_l')
TIER_TH = ('I', 'II', 'III')
SP_SHARE = 0.2               # SP cost multiplier of a rune = 1 + SP_SHARE x (value - 1)
SOCKETS = 'ทุกเจมมีช่องรูน 1 ช่องตอนเริ่ม ช่องที่ 2 ปลดเมื่อชนะบอสดัน 1 ช่องที่ 3 ปลดเมื่อชนะบอสดัน 4'


def H(a, b):
    return 2 * a * b / (a + b)


# ------------------------------------------------------------------ models: (params, gem context) -> (st, pk)
def _v(v):
    return v, v


MODELS = {
    'more': lambda p, c: _v(1 + p['x']),
    'echo': lambda p, c: _v(1 + p['x']) if c['shape'] != 'return' or True else (1, 1),
    'split': lambda p, c: (1 - p['less'], (1 - p['less']) * (c['pack'] + 0.45 * p['n']) / c['pack']),
    'pierce': lambda p, c: (1 - p['less'], (1 - p['less']) * (1.0 if c['shape'] in PIERCING else max(1.0, 3.0 / c['pack']))),
    'chain': lambda p, c: (1.0, (c['pack'] + 0.8 * p['n'] * p['x']) / c['pack']),
    'farshot': lambda p, c: _v(1 + 0.6 * p['x']),
    'shotgun': lambda p, c: (0.95 * (1 + 2 * p['x']), 0.95 * (1 + 0.5 * p['x'])),
    'fragment': lambda p, c: (1.0, (c['pack'] + 0.5 * p['n'] * p['x']) / c['pack']),
    'return_': lambda p, c: (1 + 0.8 * p['x'], 1 + p['x']) if c['shape'] != 'return' else (1.0, 1.0),
    'ricochet': lambda p, c: (1 + p['m'] * p['x'] if c['shape'] not in ('chain',) else 1.0,
                              (c['pack'] + 0.7 * p['n'] * p['x']) / c['pack']),
    'area': lambda p, c: (1.0, 1 + 0.7 * p['a']),
    'conc': lambda p, c: (1 + p['x'], (1 + p['x']) * 0.72),
    'linger': lambda p, c: _v(1 + 0.75 * p['d'] * p['x']),
    'linger_ch': lambda p, c: _v(1 + 0.75 * p['x']),
    'pull': lambda p, c: (1.0, 1.08),
    'corpse': lambda p, c: (1.0, 1 + 0.6 * p['x']),
    'heavy': lambda p, c: _v((1 + p['x']) / (1 + p['s'])),
    'cond': lambda p, c: _v(1 + p['share'] * p['x']),
    'dot_add': lambda p, c: _v(1 + 1.1 * p['x']),
    'taken': lambda p, c: _v(1 + p['x'] / BUILD_SHARE),
    'proc_area': lambda p, c: (p.get('cc', 1) * (1 + p['eff'] * p['x']),
                               p.get('cc', 1) * (1 + p['eff'] * p['x'] * p['tg'] / c['pack'])),
    'proc_chain': lambda p, c: (1.0, 1 + 0.8 * p['n'] * p['x'] / c['pack']),
    'proc_st': lambda p, c: (1 + (1.1 if p.get('dot') else 1.0) * p['x'],
                             1 + (1.1 if p.get('dot') else 1.0) * p['x'] / c['pack']),
    'boss': lambda p, c: (1 + p['x'], 1 + p['x'] / c['pack']),
    'lowlife': lambda p, c: _v(1 + 0.4 * p['x']),
    'pen': lambda p, c: _v((1 - DEF_REDUCTION * (1 - p['p'])) / (1 - DEF_REDUCTION)),
    'haste_stack': lambda p, c: (1 + 5 * p['x'], 1 + 1.5 * p['x']),
    'wound_stack': lambda p, c: (1 + 5 * p['x'], 1 + 2 * p['x']),
    'splash': lambda p, c: (0.95, 0.95 * (c['pack'] + 2 * p['x']) / c['pack']),
    'charge': lambda p, c: _v(1 + CD_SHARE * 1.75 * p['x'] / BUILD_SHARE),
    'cdr_hit': lambda p, c: _v(1 + CD_SHARE * min(1.0, p['sec'] / 0.8) / BUILD_SHARE),
    'ambush': lambda p, c: (1.0, 1 + 0.5 * p['x']),
    'fast': lambda p, c: _v((1 - p['less']) / (1 - p['s'])),
    'moon': lambda p, c: _v((1 + p['x'] + 0.9) / 2),
    'util': lambda p, c: (1.0, 1.0),
    'thorn_apply': lambda p, c: (1 + 0.015 * 10 / BUILD_SHARE, 1 + 0.015 * min(10, 2 + 2 * p['n']) / BUILD_SHARE),
    'thorn_amp': lambda p, c: (1 + 10 * p['x'], 1 + 3 * p['x']),
    'thorn_burst': lambda p, c: (1 + 0.4 * p['x'], 1 + 0.4 * p['x'] * 3.5 / c['pack']),
    'thorn_spread': lambda p, c: (1.0, 1 + 0.04 * p['n']),
    'minion': lambda p, c: _v(1 + p['x']),
    'cond_area': lambda p, c: (1 + p['share'] * p['x'], (1 + p['share'] * p['x']) * (1 + 0.7 * p['a'])),
    'width_more': lambda p, c: (p['cc'] * (1 + p['x']), p['cc'] * (1 + p['x']) * (1 + 0.5 * p['w'])),
    'more_frag': lambda p, c: (1 + p['x'], (1 + p['x']) * (c['pack'] + 0.15 * p['n']) / c['pack']),
    'pk_more': lambda p, c: (1 + p['x'], (1 + p['x']) * p['g']),
    'area_more': lambda p, c: (1 + p['x'], (1 + p['x']) * (1 + 0.7 * p['a'])),
    'jump': lambda p, c: (1.0, 1 + 0.7 * p['n'] * p['x'] / c['pack']),
    'seekers': lambda p, c: (1 + 0.5 * p['n'] * p['x'], 1 + p['n'] * p['x'] / c['pack']),
    'flat': lambda p, c: _v(1 + p['share'] / BUILD_SHARE),
    'chain_more': lambda p, c: (1 + p['x'], (1 + p['x']) * (c['pack'] + 0.8 * p['n']) / c['pack']),
    'hooks': lambda p, c: (1 + p['x'], (1 + p['x']) * (c['pack'] + 0.9 * (p['n'] - 1)) / c['pack']),
}

# runes whose effect is build-wide (they are already converted to a gem-equivalent value)
BUILD_WIDE = ('taken', 'charge', 'cdr_hit', 'thorn_apply', 'flat')


# ------------------------------------------------------------------ gems
def gem_ctx(g):
    e = g['_spec']
    sh = e['shape']
    pack = B.SHAPES[sh][1] if sh else 1.0
    if g['role'] == 'summon':
        pack = e.get('mpack', 1.0)
    return {'pack': pack, 'shape': sh, 'role': g['role'], 'hits': g.get('hits', 1)}


def fits(r, g):
    u = r['use']
    if u.get('gems'):
        return g['name'] in u['gems']
    if u.get('roles') and g['role'] not in u['roles']:
        return False
    if g['role'] in u.get('no_roles', []):
        return False
    tg = set(g['tags'])
    if not set(u.get('all', [])) <= tg:
        return False
    if u.get('any') and not tg & set(u['any']):
        return False
    if r['model'] == 'shotgun' and not (g['_spec']['shape'] in ('spread', 'barrage') or g.get('hits', 1) >= 2):
        return False
    if r['model'] in ('split', 'pierce', 'chain', 'fragment', 'return_', 'ricochet', 'farshot') and g['role'] == 'summon':
        return False
    return True


# ------------------------------------------------------------------ solving
def params(r, ti, solved=None):
    p = {k: v[ti] for k, v in r['fix'].items()}
    if r['solve']:
        p[r['solve'][0]] = solved
    return p


def value(r, p, ctx):
    st, pk = MODELS[r['model']](p, ctx)
    return st, pk, H(st, pk)


def top_value(r, p, ctxs):
    """Value on the gem the rune suits best: no gem gets more than the target."""
    return max(value(r, p, c)[2] for c in ctxs)


def solve(r, ti, ctxs):
    name, lo, hi = r['solve']
    target = TARGET[r['kind']][ti]
    f = lambda x: top_value(r, params(r, ti, x), ctxs) - target  # noqa: E731
    flo, fhi = f(lo), f(hi)
    if flo * fhi > 0:
        raise SystemExit(f"{r['name']} tier {ti + 1}: cannot reach {target} ({flo + target:.3f}..{fhi + target:.3f})")
    for _ in range(80):
        mid = (lo + hi) / 2
        fm = f(mid)
        if (fm > 0) == (fhi > 0):
            hi, fhi = mid, fm
        else:
            lo, flo = mid, fm
    return (lo + hi) / 2


def round_param(k, x):
    """Numbers as the player sees them."""
    if isinstance(x, str):
        return x
    if k in ('n', 'm', 'd', 'hp', 'cd'):
        return x
    if k == 'sec':
        return round(x, 2)
    if abs(x) < 0.1:
        return round(x, 3)
    return round(x, 2)


def show(k, x, signed=False):
    if isinstance(x, str):
        return x
    if k in ('n', 'm', 'd', 'cd', 'sec'):
        return f'{x:g}'
    v = x * 100
    s = f'{v:.1f}'.rstrip('0').rstrip('.') if abs(v) < 10 else f'{v:.0f}'
    if signed:
        s = ('+' if v >= 0 else '−') + s.lstrip('-')
    return s


def fill(text, tiers_p, merge=True):
    """Fill {param} for one tier (tiers_p = [p]) or all three merged as a/b/c."""
    out = text
    keys = set()
    import re
    for m in re.finditer(r'\{(\w+)\}', text):
        keys.add(m.group(1))
    for key in keys:
        base = key.replace('_signed', '').replace('_raw', '')
        vals = []
        for p in tiers_p:
            if key == 'pw':
                v = f"{p['share'] * B.D0 * p['cd'] * 100:.0f}"
            elif key.endswith('_raw'):
                v = f'{p[base]:g}'
            elif key == 'less_signed':
                v = show('less', -p['less'], signed=True)
            elif key.endswith('_signed'):
                v = show(base, p[base], signed=True)
            else:
                v = show(base, p[base])
            vals.append(v)
        rep = vals[0] if len(set(vals)) == 1 else '/'.join(vals)
        out = out.replace('{' + key + '}', rep)
    return out


def kind_label(r, st3, pk3):
    if r['model'] in BUILD_WIDE:
        return 'ทั้งบิ้ว'
    if r['kind'] == 'util':
        return 'ดาเมจ' if H(st3, pk3) > 1.05 else 'อรรถประโยชน์'
    if pk3 > st3 * 1.15:
        return 'เคลียร์ฝูง'
    if st3 > pk3 * 1.15:
        return 'บอส'
    return 'ดาเมจ'


def build():
    _, gems = B.build()
    out = []
    for i, r in enumerate(RUNES, 1):
        fit = [g for g in gems if fits(r, g)]
        if not fit:
            raise SystemExit(f"{r['name']}: no gem fits")
        ctxs = [gem_ctx(g) for g in fit]
        tiers = []
        for ti in range(3):
            x = solve(r, ti, ctxs) if r['solve'] else None
            p = params(r, ti, x)
            p = {k: round_param(k, v) for k, v in p.items()}
            vals = [value(r, p, c) for c in ctxs]
            best = max(vals, key=lambda v: v[2])
            st, pk, val = best
            typ = statistics.median(v[2] for v in vals)
            spm = 1.0 if r['kind'] == 'util' and val < 1.05 else round(1 + SP_SHARE * (val - 1), 2)
            if r['data_name'] == 'รูนเลือด':
                spm = None
            tiers.append({'tier': TIER_TH[ti], 'params': p, 'text': fill(r['text'], [p]),
                          'single_target': round(st, 3), 'pack': round(pk, 3), 'value': round(val, 3),
                          'value_median_gem': round(typ, 3),
                          'value_range': [round(min(v[2] for v in vals), 3), round(max(v[2] for v in vals), 3)],
                          'sp_mult': spm})
        allp = [t['params'] for t in tiers]
        out.append({
            'id': f'R{i:03d}', 'name': r['name'], 'name_data': r['data_name'],
            'group': dict(GROUPS)[r['group']], 'kind': kind_label(r, tiers[2]['single_target'], tiers[2]['pack']),
            'use_on': use_text(r), 'use': r['use'], 'build_wide': r['model'] in BUILD_WIDE,
            'text': fill(r['text'], allp), 'tiers': tiers,
            'fits': [g['id'] for g in fit],
            '_model': r['model'], '_spec': r,
        })
    return gems, out


def use_text(r):
    u = r['use']
    if u.get('gems'):
        return 'เจม ' + ', '.join(u['gems'])
    parts = []
    if u.get('roles'):
        parts.append('เจม' + '/'.join(B.ROLE_TH[x] for x in u['roles']))
    if u.get('all'):
        parts.append('แท็ก ' + ' + '.join(u['all']))
    if u.get('any'):
        parts.append('แท็กใดก็ได้ ' + ' / '.join(u['any']))
    if not parts:
        return 'ทุกเจม' + (' ยกเว้นออร่า' if 'aura' in u.get('no_roles', []) else '')
    return ' '.join(parts)


# ------------------------------------------------------------------ outputs
def write(gems, runes):
    by_id = {g['id']: g for g in gems}
    clean = [{k: v for k, v in r.items() if not k.startswith('_')} for r in runes]
    meta = {
        'version': 1,
        'about': 'Aldria runes (support gems) built from NightCamp_Detail.json + design/skills/tools/rune_spec.py',
        'rules': {
            'sockets': SOCKETS,
            'tiers': 'I drops from Lv 1, II from Lv 35, III from Lv 70; fuse 3 of the same rune and tier into the next tier',
            'value': 'clear-time gain H(st, pk) = 2*st*pk/(st+pk); value = on the gem the rune suits best, value_median_gem = typical gem',
            'targets': {'damage': TARGET['dmg'], 'gem_specific': TARGET['skill']},
            'sp_mult': 'SP cost of the gem x sp_mult of every rune on it (1 + 0.2 x (value - 1))',
            'monster_def': f'monster DEF/MDEF reduce damage by {DEF_REDUCTION:.0%}; pierce/pen ignores part of it',
            'flat_damage': 'numbers given as % of power are multiplied by the gem effectiveness, like gem damage',
            'same_rune': 'a rune can be used once per gem; the same rune on two gems works on both, '
                         'but build-wide debuffs (รูนสาป, รูนดวงไฟติดแน่น) do not stack',
        },
        'runes': clean,
    }
    json.dump(meta, open(os.path.join(B.SKILLS_DIR, 'runes.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    with open(os.path.join(B.SKILLS_DIR, 'runes.csv'), 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.writer(f)
        w.writerow(['id', 'name', 'name_data', 'group', 'kind', 'use_on', 'effect_I', 'effect_II', 'effect_III',
                    'value_I', 'value_II', 'value_III', 'sp_mult_III', 'fits_gems'])
        for r in clean:
            t = r['tiers']
            w.writerow([r['id'], r['name'], r['name_data'], r['group'], r['kind'], r['use_on'],
                        t[0]['text'], t[1]['text'], t[2]['text'], t[0]['value'], t[1]['value'], t[2]['value'],
                        t[2]['sp_mult'] if t[2]['sp_mult'] is not None else 'HP',
                        ' '.join(by_id[x]['name'] for x in r['fits'])])


def md_tables(runes):
    L = []
    for key, title in GROUPS:
        sel = [r for r in runes if r['_spec']['group'] == key]
        L.append(f'### {title} ({len(sel)})\n')
        L.append('| รูน | ใส่กับ | ผล ขั้น I/II/III | แบบ | ค่า III (เจมทั่วไป–เจมที่เข้ากันที่สุด) | SP III | เจมที่ใส่ได้ |')
        L.append('|---|---|---|---|---|---|---|')
        for r in sel:
            t3 = r['tiers'][2]
            spm = 'ใช้ HP' if t3['sp_mult'] is None else (f"×{t3['sp_mult']:.2f}" if t3['sp_mult'] != 1 else '-')
            lo = t3['value_median_gem']
            val = '-' if r['kind'] == 'อรรถประโยชน์' else (f"{t3['value']:.2f}" if abs(lo - t3['value']) < 0.01
                                                             else f"{lo:.2f}–{t3['value']:.2f}")
            nm = r['name'] + (f" (เดิม {r['name_data']})" if r['name'] != r['name_data'] else '')
            L.append(f"| {nm} | {r['use_on']} | {r['text']} | {r['kind']} | {val} | {spm} | {len(r['fits'])} |")
        L.append('')
    return '\n'.join(L)


if __name__ == '__main__':
    gems, runes = build()
    write(gems, runes)
    readme = os.path.join(B.SKILLS_DIR, 'README.md')
    s = open(readme, encoding='utf-8').read()
    if '<!-- RUNE TABLES START -->' in s:
        B.splice(readme, 'RUNE TABLES', md_tables(runes))
    from collections import Counter
    print(len(runes), 'runes', Counter(r['kind'] for r in runes))
    for r in runes:
        t = r['tiers']
        print(f"{r['id']} {r['name']:22s} {r['kind']:10s} fits {len(r['fits']):3d} | "
              f"{t[0]['value']:.3f} {t[1]['value']:.3f} {t[2]['value']:.3f} "
              f"[{t[2]['value_range'][0]:.2f}-{t[2]['value_range'][1]:.2f}] | {r['text']}")
