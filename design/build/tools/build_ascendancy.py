# -*- coding: utf-8 -*-
"""Write design/build/ascendancy.json and design/build/sins.json from asc_spec.py and sin_spec.py.

usage (repo root):  python3 design/build/tools/build_ascendancy.py
"""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
BUILD_DIR = os.path.dirname(HERE)
REPO = os.path.dirname(os.path.dirname(BUILD_DIR))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(REPO, 'design', 'skills', 'tools'))
import build_skills as BS  # noqa: E402
from asc_spec import ASC, FORM_RULE, FORM_UPTIME, SKILL_X, TAG_X  # noqa: E402
from sin_spec import SINS  # noqa: E402

POINTS = 'ได้ 2 แต้มเมื่อชนะบอสดัน 2, 4, 6 และ 7 ครั้งแรก รวม 8 แต้ม notable ละ 2 แต้ม = เลือกได้ 4 จาก 6'
EFF_RULE = 'ประสิทธิภาพ = 1 + 0.014 × (เลเวลตัวละคร − 1) เหมือนเจม'


def fill(text, mods):
    pr = next((m for m in mods if m[0] == 'proc'), None)
    if pr:
        total = pr[1] * BS.D0 * pr[4] * 100
        text = (text.replace('{dmg_each12}', f'{total / 12:.0f}').replace('{dmg_tick}', f'{total / 10:.0f}')
                .replace('{dmg_each}', f'{total / 3:.0f}').replace('{dmg}', f'{total:.0f}'))
    if re.search(r'\{\w+\}', text):
        raise SystemExit(f'unfilled: {text}')
    return text


def build(gems=None):
    if gems is None:
        _, gems = BS.build()
    by = {g['name']: g for g in gems}
    out = []
    n = 0
    for a in ASC:
        notables = []
        sname, stext, smods = a['sig']
        n += 1
        notables.append({'id': f'N{n:03d}', 'kind': 'sig', 'name': sname, 'text': fill(stext, smods),
                         'mods': [list(m) for m in smods]})
        for name, gem, extra, emods in a['skills']:
            if gem not in by:
                raise SystemExit(f'{a["name"]}: unknown gem {gem}')
            g = by[gem]
            mods = []
            if g.get('damage'):
                mods.append(('gem', gem, SKILL_X))
                head = f'{gem}: ดาเมจ +{SKILL_X * 100:.0f}%' + (f' {extra}' if extra else '')
            else:
                head = f'{gem}: {extra}'
            mods += emods
            mods.append(('tag', a['tag'], TAG_X, gem))
            text = f"{head} · เจมอื่นที่มีแท็ก {a['tag']} ดาเมจ +{TAG_X * 100:.0f}%"
            n += 1
            notables.append({'id': f'N{n:03d}', 'kind': 'skill', 'name': name, 'gem': gem, 'gem_id': g['id'],
                             'text': text, 'mods': [list(m) for m in mods]})
        fname, ftext, fmods = a['form']
        n += 1
        notables.append({'id': f'N{n:03d}', 'kind': 'form', 'name': fname,
                         'text': f'{FORM_RULE} และ{ftext}', 'mods': [['form', 0.20, [list(m) for m in fmods]]]})
        out.append({'sin': a['sin'], 'name': a['name'], 'from_class': a['from_class'], 'skill_tag': a['tag'],
                    'note': a['note'], 'notables': notables})
    return out


def write(ascs):
    meta = {
        'version': 1,
        'about': 'Aldria ascendancies (แขนงบาป) from the tier-3 classes of NightCamp_Detail.json',
        'rules': {'points': POINTS, 'effectiveness': EFF_RULE, 'form': FORM_RULE,
                  'form_uptime_assumed': FORM_UPTIME,
                  'skill_notable': f'gem damage +{SKILL_X:.0%}, other gems with the branch tag +{TAG_X:.0%} (more)'},
        'ascendancies': ascs,
    }
    json.dump(meta, open(os.path.join(BUILD_DIR, 'ascendancy.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    sins = []
    for s in SINS:
        sins.append({k: v for k, v in s.items()} | {'ascendancies': [a['name'] for a in ascs if a['sin'] == s['name']]})
    json.dump({'version': 1, 'about': 'Aldria sin powers (พลังบาป)', 'sins': sins},
              open(os.path.join(BUILD_DIR, 'sins.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    ascs = build()
    write(ascs)
    print(len(ascs), 'ascendancies', sum(len(a['notables']) for a in ascs), 'notables')
