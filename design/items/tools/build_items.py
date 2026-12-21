# -*- coding: utf-8 -*-
"""Build Aldria items from item_spec.py: affix values, legendary powers and boss sets.

Damage powers are solved like runes: every power changes a gem's single-target (st) and pack (pk)
damage; value = H(st, pk) = 2*st*pk/(st+pk) on the gem it suits best. The free number of each power is
solved so that this value hits the tier target (1.10 / 1.15 / 1.20). A full boss set (3 pieces) is
solved to 1.25 / 1.375 / 1.50: it takes three slots, so it has to match two attack powers, one support
power and the affixes it gives up. The build sim (design/build/tools/sim_builds.py) checks the result.

Writes design/items/items.json, affixes.csv, legendary_powers.csv and the tables in design/items/README.md.
usage (repo root):  python3 design/items/tools/build_items.py
"""
import csv
import json
import os
import re
import statistics
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ITEMS_DIR = os.path.dirname(HERE)
REPO = os.path.dirname(os.path.dirname(ITEMS_DIR))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(REPO, 'design', 'skills', 'tools'))
import build_skills as B  # noqa: E402
import build_runes as BR  # noqa: E402
from item_spec import (AFFIXES, POWERS, BOSS_SETS, SLOTS, SLOT_TH, STAT_CONVERT, CAT_TH, CAT_SLOTS,  # noqa: E402
                       GENERIC_POWERS, BUILD_TARGET, SET_TARGET_RATIO, PER_GEM_CAP, FIXED_K_CAP)
CAL_PATH = os.path.join(ITEMS_DIR, 'calibration.json')

TARGET_POWER = (1.10, 1.15, 1.20)
TARGET_SET3 = (1.25, 1.375, 1.50)
TIER_TH = ('I', 'II', 'III')
TIER_LEVELS = ((1, 34), (35, 69), (70, 99))
SIM_LEVEL = 96


def _v(v):
    return v, v


MODELS = dict(BR.MODELS)
MODELS.update({
    'proc_nth_st': lambda p, c: (1 + p['y'] / p['n'], 1 + p['y'] / (p['n'] * c['pack'])),
    'proc_nth_area': lambda p, c: (1 + p['y'] / p['n'], 1 + p['y'] * p['tg'] / (p['n'] * c['pack'])),
    'proc_chance_area': lambda p, c: (1 + p['c'] * p['y'], 1 + p['c'] * p['y'] * p['tg'] / c['pack']),
    'minion_fast': lambda p, c: _v((1 + p['s']) * (1 + p['x'])),
    'splash_free': lambda p, c: (1.0, (c['pack'] + 2 * p['x']) / c['pack']),
    # helpers that fight by your side: share = one helper's DPS / main-skill DPS, n helpers on average,
    # up = share of a boss fight they are there; they hit one target at a time
    'helpers': lambda p, c: (1 + p['share'] * p['n'] * p['up'] / BR.BUILD_SHARE,
                             1 + p['share'] * p['n'] / (BR.BUILD_SHARE * 2.0)),
    # the same, but each helper deals y of your own damage per second (so it grows with your build)
    'helpers_rel': lambda p, c: (1 + p['y'] * p['n'] * p['up'], 1 + p['y'] * p['n'] / 2.0),
    # every cd seconds: the damage you deal in sec seconds, as an explosion on tg enemies
    'meteor_rel': lambda p, c: (1 + p['sec'] / p['cd'], 1 + p['sec'] / p['cd'] * p['tg'] / c['pack']),
})
BUILD_WIDE = ('flat', 'helpers')
RAW_KEYS = ('n', 'cd', 'tg', 'sec')


def affix_value(a, level):
    return a['lv1'] + (a['lv99'] - a['lv1']) * (min(99, max(1, level)) - 1) / 98


def fits(use, model, g):
    if use.get('element') and g['element'] not in use['element']:
        return False
    return BR.fits({'use': use, 'model': model or 'more'}, g)


def params(spec, ti, solved=None):
    p = {k: v[ti] for k, v in spec.get('fix', {}).items()}
    if spec.get('solve'):
        p[spec['solve'][0]] = solved
    return p


def value(model, p, ctx):
    st, pk = MODELS[model](p, ctx)
    return st, pk, BR.H(st, pk)


def solve(spec, ti, ctxs, target):
    """Powers and sets are solved on the typical (median) gem that takes them; the build sim then calibrates."""
    name, lo, hi = spec['solve']
    f = lambda x: statistics.median(value(spec['model'], params(spec, ti, x), c)[2] for c in ctxs) - target  # noqa: E731
    flo, fhi = f(lo), f(hi)
    if flo * fhi > 0:
        raise SystemExit(f"{spec.get('name')} tier {ti + 1}: cannot reach {target}")
    for _ in range(80):
        mid = (lo + hi) / 2
        fm = f(mid)
        if (fm > 0) == (fhi > 0):
            hi, fhi = mid, fm
        else:
            lo, flo = mid, fm
    return (lo + hi) / 2


def rnd(k, x):
    if k == 'sec':
        return round(x, 1)
    if k in RAW_KEYS:
        return x
    if k == 'share':
        return round(x, 4)
    return round(x, 3) if abs(x) < 0.1 else round(x, 2)


def pct(x):
    v = x * 100
    if abs(v) < 1:
        return f'{v:.2f}'.rstrip('0').rstrip('.')
    return f'{v:.1f}'.rstrip('0').rstrip('.') if abs(v) < 10 else f'{v:.0f}'


def show(model, k, p):
    if k == 'pw':
        mult = p['cd'] if model == 'flat' else 1.0
        return f"{p['share'] * B.D0 * mult * 100:.0f}"
    x = p[k]
    if k == 'sec':
        return f'{x:.1f}'.rstrip('0').rstrip('.')
    if k in RAW_KEYS:
        return f'{x:g}'
    return pct(x)


def fill(text, model, tiers_p):
    out = text
    for key in set(re.findall(r'\{(\w+)\}', text)):
        vals = [show(model, key, p) for p in tiers_p]
        out = out.replace('{' + key + '}', vals[0] if len(set(vals)) == 1 else '/'.join(vals))
    return out


def use_text(use):
    if not use:
        return 'ทั้งบิ้ว'
    parts = []
    if use.get('roles'):
        parts.append('เจม' + '/'.join(B.ROLE_TH[x] for x in use['roles']))
    if use.get('element'):
        parts.append('ธาตุ ' + '/'.join(use['element']))
    tags = [t for t in use.get('all', []) if t != 'ดาเมจ']
    if tags:
        parts.append('แท็ก ' + ' + '.join(tags))
    if use.get('any'):
        parts.append('แท็กใดก็ได้ ' + ' / '.join(use['any']))
    if not parts:
        parts.append('สกิลดาเมจ')
    s = ' '.join(parts)
    if 'summon' in use.get('no_roles', []):
        s += ' (การตีของคุณเอง)'
    return s


def load_cal():
    if os.path.exists(CAL_PATH):
        return json.load(open(CAL_PATH, encoding='utf-8'))
    return {'powers': {}, 'sets': {}}


def scale_params(p, k, keys):
    return {kk: (v * k if kk in keys else v) for kk, v in p.items()}


def scaled_keys(spec):
    """Numbers the calibration scales: the solved one, or every fixed number except counts."""
    if spec.get('solve'):
        return {spec['solve'][0]}
    return {k for k in spec.get('fix', {}) if k not in RAW_KEYS}


def solve_block(spec, gems, targets, k=1.0):
    """Solve one damage effect (power or set bonus) for tiers I-III, then apply the build-sim scale k."""
    fit = [g for g in gems if fits(spec['use'], spec['model'], g)]
    if not fit:
        raise SystemExit(f"{spec.get('name')}: no gem fits")
    ctxs = [BR.gem_ctx(g) for g in fit]
    tiers = []
    for ti in range(3):
        x = solve(spec, ti, ctxs, targets[ti])
        p = scale_params(params(spec, ti, x), k, scaled_keys(spec))
        p = {kk: rnd(kk, v) for kk, v in p.items()}
        vals = [value(spec['model'], p, c) for c in ctxs]
        st, pk, val = max(vals, key=lambda v: v[2])
        tiers.append({'tier': TIER_TH[ti], 'params': p, 'text': fill(spec['text'], spec['model'], [p]),
                      'single_target': round(st, 3), 'pack': round(pk, 3), 'value': round(val, 3),
                      'value_median_gem': round(statistics.median(v[2] for v in vals), 3)})
    return fit, tiers


def build():
    _, gems = B.build()
    cal = load_cal()
    powers = []
    for i, s in enumerate(POWERS, 1):
        c = cal['powers'].get(s['name'], {})
        k = c.get('k', 1.0)
        if s['kind'] == 'tag':
            fit, tiers = solve_block(s, gems, TARGET_POWER, k)
        else:
            fit = [g for g in gems if fits(s['use'], None, g)] if s['cat'] == 'atk' else []
            tiers = []  # fixed numbers
            for ti in range(3):
                p = {kk: rnd(kk, v) for kk, v in scale_params(params(s, ti), k, scaled_keys(s)).items()}
                tiers.append({'tier': TIER_TH[ti], 'params': p, 'text': fill(s['text'], None, [p])})
        powers.append({
            'id': f'L{i:02d}', 'name': s['name'], 'cat': s['cat'], 'cat_th': CAT_TH[s['cat']],
            'slots': [SLOT_TH[x] for x in CAT_SLOTS[s['cat']]], 'kind': s['kind'],
            'use_on': use_text(s['use']) if s['cat'] == 'atk' else '-',
            'text': fill(s['text'], s.get('model'), [t['params'] for t in tiers]), 'tiers': tiers,
            'source': s['source'] or 'ใหม่', 'fits': [g['id'] for g in fit],
            'generic': s['name'] in GENERIC_POWERS,
            'build_target': (BUILD_TARGET['generic'] if s['name'] in GENERIC_POWERS else BUILD_TARGET['specific'])
            if s['cat'] == 'atk' else None,
            'calibration': c or None,
            'sim': {'model': s.get('model'), 'use': s['use'], 'mods': s['mods'], 'scaled': sorted(scaled_keys(s)),
                    'needs': s['needs']},
        })
    sets = []
    for s in BOSS_SETS:
        three = dict(s['three'], name=s['name'])
        c = cal['sets'].get(s['name'], {})
        fit, tiers = solve_block(three, gems, TARGET_SET3, c.get('k', 1.0))
        sets.append({
            'sin': s['sin'], 'boss': s['boss'], 'name': s['name'], 'source': s['source'], 'pieces': s['pieces'],
            'two': {'text': s['two']['text']},
            'three': {'text': fill(three['text'], three['model'], [t['params'] for t in tiers]), 'tiers': tiers,
                      'use_on': use_text(three['use'])},
            'calibration': c or None,
            'sim': {'model': three['model'], 'use': three['use'], 'scaled': sorted(scaled_keys(three))},
        })
    affixes = []
    for a in AFFIXES:
        affixes.append({
            'key': a['key'], 'text': a['text'].replace('{v}', 'X'), 'slots': [SLOT_TH[x] for x in a['slots']],
            'only': {'phys': 'อาวุธกายภาพ', 'caster': 'อาวุธร่าย'}.get(a['only']), 'group': a['group'],
            'unit': a['unit'], 'lv1': a['lv1'], 'lv99': a['lv99'],
            'at_lv': {L: round(affix_value(a, L), 2) for L in (1, 35, 70, 99)}, 'sim_mod': a['mod'],
        })
    return gems, affixes, powers, sets


# ------------------------------------------------------------------ outputs
RULES = {
    'slots': 'อาวุธ หมวก เสื้อ กางเกง (รวมรองเท้า) เครื่องประดับ และมือรอง (โล่ เฉพาะอาวุธประชิดมือเดียว)',
    'slot_roles': 'อาวุธ + เครื่องประดับ = โจมตี · หมวก = SP คูลดาวน์ บัฟ + ป้องกัน · เสื้อ กางเกง โล่ = ป้องกัน',
    'rarity': {'ธรรมดา': '0 ค่าสุ่ม', 'หายาก': '1 ค่าสุ่ม', 'อีพิค': '2 ค่าสุ่ม',
               'ตำนาน': '3 ค่าสุ่ม + พลังตำนาน 1 อัน', 'ชิ้นส่วนเซ็ตบอส': '2 ค่าสุ่ม + โบนัสเซ็ต'},
    'affix_roll': 'ค่าเต็มคิดเส้นตรงจาก Lv 1 ถึง Lv 99 ตามเลเวลไอเท็ม ตอนดรอปสุ่ม 50–100% ของค่าเต็ม ไอเท็มชิ้นเดียวไม่ได้ค่าซ้ำ',
    'greater': 'ค่ายิ่งใหญ่ ★ โอกาส 3% ต่อค่า ได้ 150% ของค่าเต็ม เปิดตั้งแต่ความยากทรมาน I',
    'power_tier': 'พลังตำนานและโบนัสเซ็ตมีขั้น I/II/III ตามเลเวลไอเท็ม: 1–34 / 35–69 / 70 ขึ้นไป',
    'power_slots': 'พลังโจมตีอยู่บนอาวุธและเครื่องประดับ พลังเสริมและพลังป้องกันอยู่บนหมวก เสื้อ กางเกง และโล่',
    'power_unique': 'พลังเดียวกันใส่ได้ชิ้นเดียว ถ้าใส่ 2 ชิ้นนับชิ้นที่ขั้นสูงกว่า',
    'codex': 'ย่อยตำนานครั้งแรก พลังของมันถูกจดในสมุดพลังตำนาน (เก็บขั้นสูงสุดที่เคยย่อย)',
    'imprint': 'สลักพลังที่โรงตีเหล็ก: เลือกพลังจากสมุดใส่ไอเท็มอีพิคหรือตำนานที่ช่องถูกประเภท ใช้แก่นตำนาน 1 '
               'และทอง = เลเวลไอเท็ม × 100 อีพิคกลายเป็นตำนาน (ค่าสุ่มยังเป็น 2 ค่า) ตำนานถูกแทนพลังเดิม '
               'ขั้นพลัง = ขั้นที่ต่ำกว่าระหว่างสมุดกับเลเวลไอเท็ม',
    'fuse': 'หลอมอีพิค 3 ชิ้นช่องเดียวกันได้ตำนาน 1 ชิ้นที่มีพลังสุ่มตามช่อง',
    'upgrade': 'ตีบวกไม่เปลี่ยนพลังตำนานและโบนัสเซ็ต',
    'boss_set': 'บอสดัน 7 ตัว ตัวละ 1 เซ็ต 3 ชิ้น (อาวุธ หมวก เครื่องประดับ) อาวุธประจำเซ็ตมีทุกประเภทอาวุธ '
                'ชิ้นที่แลกด้วยตราบอสได้เลเวลเท่าผู้เล่นตอนแลก (สูงสุด 99) โบนัส 3 ชิ้นใช้ขั้นของชิ้นที่ต่ำที่สุด',
    'value': 'พลังดาเมจ: ค่า = H(เป้าเดียว, ฝูง) บนเจมที่เข้ากันที่สุด เป้า 1.10/1.15/1.20 · เซ็ตเต็ม 1.25/1.375/1.50',
}


def write(gems, affixes, powers, sets):
    by_id = {g['id']: g for g in gems}
    meta = {'version': 1, 'about': 'Aldria items (affixes, legendary powers, boss sets) from design/items/tools/item_spec.py',
            'rules': RULES, 'slots': [{'key': k, 'name': t, 'base': b} for k, t, b in SLOTS],
            'stat_convert': [{'stat': a, 'effect': b} for a, b in STAT_CONVERT],
            'affixes': affixes, 'legendary_powers': powers, 'boss_sets': sets}
    json.dump(meta, open(os.path.join(ITEMS_DIR, 'items.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    with open(os.path.join(ITEMS_DIR, 'affixes.csv'), 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.writer(f)
        w.writerow(['key', 'text', 'slots', 'only', 'group', 'lv1', 'lv35', 'lv70', 'lv99', 'unit'])
        for a in affixes:
            w.writerow([a['key'], a['text'], ' '.join(a['slots']), a['only'] or '', a['group'], a['at_lv'][1],
                        a['at_lv'][35], a['at_lv'][70], a['at_lv'][99], a['unit']])
    with open(os.path.join(ITEMS_DIR, 'legendary_powers.csv'), 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.writer(f)
        w.writerow(['id', 'name', 'category', 'slots', 'use_on', 'effect_I', 'effect_II', 'effect_III',
                    'value_III', 'source', 'fits_gems'])
        for p in powers:
            t = p['tiers']
            w.writerow([p['id'], p['name'], p['cat_th'], ' '.join(p['slots']), p['use_on'], t[0]['text'],
                        t[1]['text'], t[2]['text'], t[2].get('value', ''), p['source'],
                        ' '.join(by_id[x]['name'] for x in p['fits'])])


def fmt_affix(a):
    u = a['unit']
    v1, v99 = a['lv1'], a['lv99']
    return f"{v1:g}{u} → {v99:g}{u}"


def md_tables(affixes, powers, sets):
    L = ['### ค่าสุ่มตามช่อง', '',
         '| ค่า | ช่องที่สุ่มได้ | ค่าเต็ม Lv 1 → Lv 99 | กลุ่ม |', '|---|---|---|---|']
    for a in affixes:
        only = f" ({a['only']})" if a['only'] else ''
        L.append(f"| {a['text']}{only} | {', '.join(a['slots'])} | {fmt_affix(a)} | {a['group']} |")
    L += ['']
    for cat in ('atk', 'sup', 'def'):
        sel = [p for p in powers if p['cat'] == cat]
        L.append(f"### {CAT_TH[cat]} ({len(sel)}) ใส่ได้: {', '.join(sel[0]['slots'])}\n")
        if cat == 'atk':
            L.append('| พลัง | ใช้กับ | ผล ขั้น I/II/III | บิ้วตัวอย่างที่ได้มากสุด (ขั้น III) | ที่มา |')
            L.append('|---|---|---|---|---|')
            for p in sel:
                c = p.get('calibration') or {}
                best = f"{c['best_build']} ×{c['gain']:.2f}" if c.get('best_build') else '-'
                if c.get('capped') == 'per_gem':
                    best += ' (ติดเพดานต่อเจม)'
                elif c.get('capped') == 'fixed':
                    best += ' (ติดเพดานตัวเลข)'
                L.append(f"| {p['name']} | {p['use_on']} | {p['text']} | {best} | {p['source']} |")
        else:
            L.append('| พลัง | ผล ขั้น I/II/III | ที่มา |')
            L.append('|---|---|---|')
            for p in sel:
                L.append(f"| {p['name']} | {p['text']} | {p['source']} |")
        L.append('')
    L += ['### เซ็ตบอส\n', '| บาป | บอส | เซ็ต | ชิ้น | 2 ชิ้น | 3 ชิ้น ขั้น I/II/III | บิ้วที่เข้ากันที่สุด (เทียบตำนาน) | ที่มาในข้อมูล |',
          '|---|---|---|---|---|---|---|---|']
    for s in sets:
        c = s.get('calibration') or {}
        best = f"{c['best_build']} ×{c['ratio']:.2f}" if c.get('best_build') else '-'
        L.append(f"| {s['sin']} | {s['boss']} | {s['name']} | {', '.join(s['pieces'])} | {s['two']['text']} | "
                 f"{s['three']['text']} | {best} | {s['source']} |")
    L.append('')
    return '\n'.join(L)


def main():
    gems, affixes, powers, sets = build()
    write(gems, affixes, powers, sets)
    readme = os.path.join(ITEMS_DIR, 'README.md')
    if os.path.exists(readme) and '<!-- ITEM TABLES START -->' in open(readme, encoding='utf-8').read():
        B.splice(readme, 'ITEM TABLES', md_tables(affixes, powers, sets))
    print(len(affixes), 'affixes', len(powers), 'legendary powers', len(sets), 'boss sets')
    for p in powers:
        t = p['tiers']
        v = ' '.join(f"{x.get('value', 0):.3f}" for x in t) if p['kind'] == 'tag' else 'fixed'
        print(f"{p['id']} {p['name']:16s} {p['cat']} fits {len(p['fits']):3d} | {v} | {p['text']}")
    for s in sets:
        print(f"{s['name']:22s} | {s['three']['text']}")


if __name__ == '__main__':
    main()
