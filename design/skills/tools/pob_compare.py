# -*- coding: utf-8 -*-
"""Reference numbers from Path of Exile gems (Path of Building community data, MIT).

Downloads src/Data/Skills/act_{str,dex,int}.lua from GitHub, reads level 1 and level 20
of every gem and writes poe_reference.json next to this script. sim_balance.py puts the
summary into balance_report.md so Aldria's curves can be compared with a live ARPG.

usage:  python3 design/skills/tools/pob_compare.py
"""
import json
import os
import re
import statistics as st
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
URL = 'https://raw.githubusercontent.com/PathOfBuildingCommunity/PathOfBuilding/dev/src/Data/Skills/{}.lua'


def blocks(text):
    for m in re.finditer(r'^skills\["([^"]+)"\] = \{', text, re.M):
        i, depth = m.end(), 1
        while depth:
            depth += {'{': 1, '}': -1}.get(text[i], 0)
            i += 1
        yield m.group(1), text[m.end():i - 1]


def num(s, key):
    m = re.search(r'\b%s = (-?[\d.]+)' % key, s or '')
    return float(m.group(1)) if m else None


def level(body, n):
    m = re.search(r'\[%d\] = \{([^\n]*)\},\n' % n, body)
    return m.group(1) if m else None


def gems():
    out = []
    for f in ('act_str', 'act_dex', 'act_int'):
        text = urllib.request.urlopen(URL.format(f), timeout=120).read().decode('utf-8')
        for key, body in blocks(text):
            head = body.split('levels = {')[0]
            if 'hidden = true' in head:
                continue
            types = re.findall(r'\[SkillType\.(\w+)\] = true', head.split('statDescriptionScope')[0])
            l1, l20 = level(body, 1), level(body, 20)
            if not l1 or not l20 or 'Vaal' in types:
                continue
            rec = {'name': re.search(r'name = "([^"]+)"', body).group(1), 'types': types}
            for tag, s in (('1', l1), ('20', l20)):
                rec['mult' + tag] = num(s, 'baseMultiplier')
                rec['asm' + tag] = num(s, 'attackSpeedMultiplier')
                rec['req' + tag] = num(s, 'levelRequirement')
                rec['cd' + tag] = num(s, 'cooldown')
                m = re.search(r'cost = \{ Mana = (\d+)', s)
                rec['mana' + tag] = float(m.group(1)) if m else None
            out.append(rec)
    return out


def q(v):
    v = sorted(v)
    n = len(v)
    return {'n': n, 'p25': round(v[n // 4], 2), 'median': round(st.median(v), 2), 'p75': round(v[3 * n // 4], 2)}


def summary(G):
    atk = [g for g in G if 'Attack' in g['types'] and g['mult1'] and g['mult20']]

    def dps(g):
        return g['mult20'] * (1 + (g['asm20'] or 0) / 100)

    melee = [g for g in atk if 'Melee' in g['types'] and not g['cd20'] and 'Channel' not in g['types']
             and 'Travel' not in g['types']]
    strike = [g for g in melee if 'Area' not in g['types']]
    area = [g for g in melee if 'Area' in g['types'] and 'Slam' not in g['types']]
    return {
        'source': 'Path of Building Community (github.com/PathOfBuildingCommunity/PathOfBuilding, MIT), dev branch',
        'gems': len(G),
        'attack_damage_growth_L1_to_L20': q([g['mult20'] / g['mult1'] for g in atk]),
        'mana_cost_growth_L1_to_L20': q([g['mana20'] / g['mana1'] for g in G if g['mana1'] and g['mana20']]),
        'attack_mana_cost_L1': q([g['mana1'] for g in atk if g['mana1']]),
        'attack_mana_cost_L20': q([g['mana20'] for g in atk if g['mana20']]),
        'melee_single_target_dps_mult_L20': q([dps(g) for g in strike]),
        'melee_area_dps_mult_L20': q([dps(g) for g in area]),
        'area_vs_single_ratio': round(st.median([dps(g) for g in area]) / st.median([dps(g) for g in strike]), 2),
        'gem_level1_requirements': sorted(set(int(g['req1']) for g in G if g['req1'])),
    }


if __name__ == '__main__':
    s = summary(gems())
    json.dump(s, open(os.path.join(HERE, 'poe_reference.json'), 'w'), indent=1)
    print(json.dumps(s, indent=1))
