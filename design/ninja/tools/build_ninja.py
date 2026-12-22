# -*- coding: utf-8 -*-
"""Full builds for the ninja kits (design/ninja/ninja.json) on every sin, picked and measured by the same optimiser
and fight simulation as the 14 sample builds (design/build/tools/sim_builds.py), so they can be compared at equal
gear: runes, passive tree, ascendancy and items by greedy choice, 60 s against one boss and against a pack.

Writes design/ninja/kits.json (one preset per kit and sin, the planner's preset format) and fails when a kit's best
sin leaves the +-25% band of the sample builds. This is the sheet only: it knows nothing of elemental reactions, of
clones that sweep and draw attacks, or of chakra. The narrow check is game/tools/sim_fight.js --sins (real fights).

usage (repo root):  python3 design/ninja/tools/build_ninja.py
"""
import json
import multiprocessing as mp
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
NINJA = os.path.dirname(HERE)
REPO = os.path.dirname(os.path.dirname(NINJA))
sys.path.insert(0, os.path.join(REPO, 'design', 'build', 'tools'))
import sim_builds as SBD  # noqa: E402

RULES = json.load(open(os.path.join(NINJA, 'ninja.json'), encoding='utf-8'))
WEAPON = 'ดาบ'            # the playable heroes swing a one-handed sword

# chakra is the heart of a ninja kit: the keystone and the rune that pay skills with HP instead stay out of reach
# (a player can still take them by hand)
NO_BLOOD = {i for i, n in enumerate(SBD.NODES) if any(m[0] == 'blood_pact' for m in n['mods'])}
for _u in range(len(SBD.ADJ)):
    SBD.ADJ[_u] = [v for v in SBD.ADJ[_u] if v not in NO_BLOOD]
SBD.AVOID_RUNES = set(SBD.AVOID_RUNES) | {'รูนเลือด'}


# the game pays with chakra (ninja.json, game/src/53_support.js), not with SP, so the choice of runes and nodes must
# not worry about SP; whether a kit can afford its skills is measured in real fights (game/tools/sim_fight.js)
_mods = SBD.make_mods


def make_mods(*a, **k):
    M = _mods(*a, **k)
    M.blood = True             # only switches the SP costs of the simulation off
    return M


SBD.make_mods = make_mods


def kit_gems(k):
    return [k['main'][-1][1]] + k['slots'][:5]


def one(job):
    k, sin = job
    build = {'title': f"{k['name']} · {sin}", 'sin': sin, 'weapon': WEAPON, 'gems': kit_gems(k)}
    F, runes, asc, combo, nodes, spent, off, items, leg, _ = SBD.optimise(build)
    M = SBD.make_mods(build, runes, nodes, asc, combo, items=leg)          # legendaries, no boss set (as presets)
    su, pu, sb, pb, sv = SBD.full(build, M)
    res = {'build': build, 'runes': runes, 'asc_obj': asc, 'nodes': nodes, 'off': off, 'leg': leg}
    return dict(kit=k['key'], sin=sin, weapon=WEAPON, gems=build['gems'],
                runes={g: [r for r, _ in p] for g, p in runes.items()},
                asc=asc['name'], notables=[asc['notables'][i]['name'] for i in combo], nodes=nodes, off=off, guide=[],
                typical=dict(aff={s: [a for a, _ in p] for s, p in leg['aff'].items()}, pow=[n for n, _ in leg['pow']],
                             asc=SBD.notables_by_level(res)),
                st=round(sb / SBD.DMAIN, 1), pk=round(pb / SBD.DMAIN, 1), starve=round(sv, 3))


def main():
    sample = json.load(open(os.path.join(REPO, 'design', 'build', 'sample_builds.json'), encoding='utf-8'))['builds']
    n = len(sample)
    ms = sum(b['dps_single_target_x_main'] for b in sample) / n
    mpk = sum(b['dps_pack_x_main'] for b in sample) / n
    jobs = [(k, s) for k in RULES['kits'] for s in SBD.SIN]
    with mp.Pool() as pool:
        rows = pool.map(one, jobs)
    for r in rows:
        r['score'] = round(2 / (ms / r['st'] + mpk / r['pk']), 3)
        r['title'] = next(k['name'] for k in RULES['kits'] if k['key'] == r['kit']) + ' · ' + r['sin']
    fail = []
    for k in RULES['kits']:
        mine = sorted((r for r in rows if r['kit'] == k['key']), key=lambda r: -r['score'])
        print(f"{k['name']:12s} " + ' | '.join(f"{r['sin']} {r['score']:.2f} ({r['st']:.0f}/{r['pk']:.0f})" for r in mine))
        if abs(mine[0]['score'] - 1) > 0.25:
            fail.append(f"{k['name']} {mine[0]['score']}")
    json.dump({'version': 1, 'about': 'Ninja kits as full builds on every sin (design/ninja/tools/build_ninja.py). st / pk: single target '
               'and pack DPS in multiples of the main skill, score: clear score against the 14 sample builds (1 = average).',
               'sample_mean': {'st': round(ms, 1), 'pk': round(mpk, 1)}, 'presets': rows},
              open(os.path.join(NINJA, 'kits.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('sample builds mean', round(ms, 1), round(mpk, 1), '| scores of the 14:', ' '.join(str(b['clear_score']) for b in sample))
    if fail:
        print('FAIL outside +-25%:', fail)
        sys.exit(1)
    print('all checks passed')


if __name__ == '__main__':
    main()
