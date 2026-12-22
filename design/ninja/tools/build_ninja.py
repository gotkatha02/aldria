# -*- coding: utf-8 -*-
"""Full builds for the ninja kits (design/ninja/ninja.json) on every sin, picked and measured by the same optimiser
and fight simulation as the 14 sample builds (design/build/tools/sim_builds.py), so they can be compared at equal
gear: runes, passive tree, ascendancy and items by greedy choice, 60 s against one boss and against a pack.

design/ninja/kits.json holds one preset per kit and sin (the planner's preset format). Run plainly, this tool works out
their numbers again with the data as it is now and fails when a kit's best sin scores outside BAND against the sample
builds. This is the sheet only: ninja skills are held back by their chakra as in a fight, but elemental reactions and
clones that sweep and draw attacks (up to a quarter of a kit's damage) are not in it, and the trees are planned for the
whole way up and not for level 96 alone, so the floor is lower than the ceiling. The narrow check is
game/tools/sim_fight.js --sins (real fights).

After changing gems, runes, ascendancies, items or the tree, new trees are worth looking for:
  python3 design/ninja/tools/build_ninja.py --search /tmp/tries.json [--only bolt:ราคะ,army,ตะกละ]     (4 minutes)
  node game/tools/sim_pick.js /tmp/tries.json                    tries them in real fights, writes kits.json (15 minutes)
  python3 design/ninja/tools/build_ninja.py

usage (repo root):  python3 design/ninja/tools/build_ninja.py
"""
import itertools
import json
import math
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
BAND = (0.60, 1.25)

# chakra is the heart of a ninja kit: the keystone and the rune that pay skills with HP instead stay out of reach
# (a player can still take them by hand)
NO_BLOOD = {i for i, n in enumerate(SBD.NODES) if any(m[0] == 'blood_pact' for m in n['mods'])}
for _u in range(len(SBD.ADJ)):
    SBD.ADJ[_u] = [v for v in SBD.ADJ[_u] if v not in NO_BLOOD]
SBD.AVOID_RUNES = set(SBD.AVOID_RUNES) | {'รูนเลือด'}


LEVELS = (14, 28, 45, 62, 84, 96)         # a kit is played, and measured in real fights, at all of them
TRIES, GRAFTS = 10, 10                    # trees per kit and sin for the real fights: new plans, and the present tree with a flower put in
GRAFT_AT = (15, 30, 42, 53)               # damage points spent before the walk to that flower


def kit_gems(k, L=SBD.LEVEL):
    """The skills of a kit at a level (as kitGems in game/tools/make_ninja.js)."""
    late = [n for n in k['slots'] + k.get('early', []) if SBD.BY[n]['gem_level_req']['L1'] <= L]
    return ([[n for lv, n in k['main'] if lv <= L][-1]] + late)[:SBD.slots_at(L)]


class Stage:
    """A kit at one level as a typical player has it: skills, runes, ascendancy and items, everything but the tree."""

    def __init__(self, k, build, L, runes, asc, leg):
        self.build = dict(build, title=f"{build['title']} {L}", gems=kit_gems(k, L))
        self.points = round((L - 1) * SBD.OFFENCE_SHARE)
        self.F = SBD.Fast(self.build)
        ti, n = SBD.tier_at(L), SBD.asc_points_at(L) // 2
        mine = {g: [(r, ti) for r, _ in runes[g][:SBD.sockets_at(L)]] for g in self.build['gems'] if g in runes}
        early = [g for g in self.build['gems'] if g not in runes]
        if early:
            picked = SBD.pick_runes(self.F, self.build, SBD.sockets_at(L), ti)
            mine.update({g: picked[g] for g in early})
        items, start = SBD.items_at(leg, L), (SBD.start_node(build['sin']),)
        score = lambda c: self.F.score(SBD.make_mods(self.build, mine, start, asc, c, items=items))  # noqa: E731
        combo = max(itertools.combinations(range(6), n), key=score) if n else ()
        self.rest = SBD.raw_mods(self.build, mine, start, asc if n else None, combo, items)

    def score(self, nodes):
        return self.F.score(SBD.finish(SBD.add_nodes(self.rest.copy(), nodes, self.build), self.build))


def in_order(stages, plan, rush=()):
    """The nodes of a plan in the order that pays off soonest, each step judged at the level where it is taken. `rush`:
    nodes of the plan to walk to before anything else (a flower is worth its long way only as a whole)."""
    alloc, have = [plan[0]], {plan[0]}
    left, now, st = set(plan), None, None
    SBD.walk_to(alloc, have, len(plan), rush, left)
    while len(alloc) < len(plan):
        new = next((s for s in stages if s.points >= len(alloc)), stages[-1])
        if new is not st:
            st = new
            M = SBD.add_nodes(st.rest.copy(), alloc[1:], st.build)
            now = st.F.score(SBD.finish(M.copy(), st.build))
        prev, dist = SBD.bfs(have, left)
        best = None
        for v, dv in dist.items():
            if v in have or (dv > 2 and SBD.NODES[v]['kind'] == 'small'):
                continue
            path = SBD.path_to(v, have, prev)[::-1]
            sc = st.F.score(SBD.finish(SBD.add_nodes(M.copy(), path, st.build), st.build))
            gain = (sc / now) ** (1 / (len(path) + SBD.lost_defence(path)))
            if best is None or gain > best[0]:
                best = (gain, path, sc)
        if best is None:                  # only small nodes far behind each other are left
            best = (0, [next(v for v in dist if v not in have)], now)
            best = (0, best[1], st.F.score(SBD.finish(SBD.add_nodes(M.copy(), best[1], st.build), st.build)))
        alloc += best[1]
        have.update(best[1])
        SBD.add_nodes(M, best[1], st.build)
        now = best[2]
    return alloc


def rushes(plan):
    """Nothing first, or one of the ninja flowers in the plan first."""
    flowers = {}
    for v in plan:
        n = SBD.NODES[v]
        if n.get('ninja') and n['kind'] != 'small' and n['ninja'] != 'วงจักระ':
            flowers.setdefault(n['ninja'], []).append(v)
    return [()] + list(flowers.values())


# a graft keeps the rest of the present build
KEPT = lambda p: {q: p[q] for q in ('runes', 'asc', 'notables', 'typical')}  # noqa: E731


def grafts(present, idle):
    """The damage nodes of the present tree with one ninja flower put in early, in the middle or late, with and without
    its keystone. A flower pays only as a whole, so a plan made node by node takes it first or last, seldom in between.
    `idle`: does a node do nothing for this kit? Such nodes are only walked through."""
    own = [SBD.start_node(present['sin'])] + present['nodes'][:present['off']]
    for name in dict.fromkeys(n['ninja'] for n in SBD.NODES if n.get('ninja') and n['ninja'] != 'วงจักระ'):
        ids = [v for v, n in enumerate(SBD.NODES) if n.get('ninja') == name]
        for at, skip in itertools.product(GRAFT_AT, ('', 'keystone')):
            goal = sorted((v for v in ids if SBD.NODES[v]['kind'] != skip and not idle(v, own)), key=lambda v: SBD.NODES[v]['kind'] == 'small')
            order = own[:at + 1]
            have = set(order)
            SBD.walk_to(order, have, len(own) - len(order), goal)
            for v in own:                                               # and then on as before, as far as the points go
                if len(order) < len(own) and v not in have:
                    order.append(v)
                    have.add(v)
            if any(SBD.NODES[v].get('ninja') == name and SBD.NODES[v]['kind'] != 'small' for v in order[at + 1:]):
                yield name, order


def search(job):
    """New trees for a kit on a sin, best first by the sheet (game/tools/sim_pick.js tries them in real fights)."""
    k, sin, present = job
    build = {'title': f"{k['name']} · {sin}", 'sin': sin, 'weapon': WEAPON, 'gems': kit_gems(k), 'ninja': True}
    F, runes, asc, combo, _, _, _, _, leg, _ = SBD.optimise(build)
    stages = [Stage(k, build, L, runes, asc, leg) for L in LEVELS]
    found = {}
    rest = SBD.raw_mods(build, runes, (SBD.start_node(sin),), asc, combo, leg)

    def at_the_end(plan):                     # in the order that pays off soonest with everything of level 96 on
        return SBD.walk_damage(F, build, rest, [SBD.start_node(sin)], len(plan) - 1, len(SBD.NODES), set(plan), True)

    # the plans of the optimiser, now judged at every stage of a kit's life and not only at the end: damage at each level
    # counts the same, toughness of the finished tree half as much
    def choose(plans, w):
        for plan, how in ((p, r) for p in plans for r in [None] + rushes(p)):
            flowers = tuple(sorted({SBD.NODES[n]['ninja'] for n in plan if SBD.NODES[n].get('ninja') and SBD.NODES[n]['kind'] != 'small'}))
            judge(in_order(stages, plan, how) if how is not None else at_the_end(plan), w, (flowers, how and SBD.NODES[how[0]]['ninja'], how is None))
        for name, order in grafts(present, lambda v, tree: idle(v, tree, w)) if present else ():
            judge(order, w, name)

    def idle(v, tree, w):
        rest_ = [n for n in tree[1:] if n != v]
        return SBD.defence_value(v, w) == 0 and math.isclose(stages[-1].score(rest_), stages[-1].score(rest_ + [v]), rel_tol=1e-9)

    def judge(order, w, kind):
        if any(SBD.NODES[v].get('ninja') and SBD.NODES[v]['kind'] != 'small' and idle(v, order, w) for v in order):
            return                                            # a big node that does nothing for this kit: nobody would take it
        tree = SBD.walk_defence(order, SBD.LEVEL - 1, only=None, w=w)
        v = sum(math.log(s.score(order[1:s.points + 1])) for s in stages) / len(stages)
        v += math.log(100 + sum(SBD.defence_value(n, w) for n in tree)) / 2
        nodes = order[1:] + SBD.as_they_come(order, tree[len(order):], w)
        found.setdefault(tuple(nodes), dict(nodes=nodes, off=len(order) - 1, v=round(v, 4), kind=kind))
    # twice: with what a dry chakra bar costs the big skills, and as if every skill waited the same
    for F.build in (build, dict(build, ninja=None)):
        SBD.pick_tree(F, build, SBD.LEVEL - 1, runes, asc, combo, items=leg, choose=choose)
    # the best one of every kind (which flowers, which of them first; which flower was put in), then the best of the rest
    kinds, ranked = set(), sorted(found.values(), key=lambda c: -c['v'])
    for c in ranked:
        c['rank'] = c['kind'] in kinds
        kinds.add(c['kind'])
    ranked.sort(key=lambda c: (c['rank'], -c['v']))
    best = [c for c in ranked if isinstance(c['kind'], tuple)][:TRIES] + [c for c in ranked if isinstance(c['kind'], str)][:GRAFTS]
    res = {'build': build, 'runes': runes, 'asc_obj': asc, 'nodes': best[0]['nodes'], 'off': best[0]['off'], 'leg': leg}
    return dict(kit=k['key'], sin=sin, weapon=WEAPON, gems=build['gems'], runes={g: [r for r, _ in p] for g, p in runes.items()},
                asc=asc['name'], notables=[asc['notables'][i]['name'] for i in combo], nodes=best[0]['nodes'], off=best[0]['off'], guide=[],
                typical=dict(aff={s: [a for a, _ in p] for s, p in leg['aff'].items()}, pow=[n for n, _ in leg['pow']],
                             asc=SBD.notables_by_level(res)), tries=[dict(nodes=c['nodes'], off=c['off'], v=c['v'], **(KEPT(present) if isinstance(c['kind'], str) else {})) for c in best])


def numbers(p):
    """The sheet's numbers of a stored build with the data as it is now."""
    build = {'title': f"{p['kit']} {p['sin']}", 'sin': p['sin'], 'weapon': p['weapon'], 'gems': p['gems'], 'ninja': True}
    SBD.Fast(build)                                                         # finds the main skill
    asc = next(a for a in SBD.ASCS if a['name'] == p['asc'])
    combo = tuple(i for i, n in enumerate(asc['notables']) if n['name'] in p['notables'])
    leg = {'aff': {s: [(a, SBD.affix_v(a, SBD.LEVEL, SBD.ITEM_Q)) for a in keys] for s, keys in p['typical']['aff'].items()},
           'pow': [(n, 2) for n in p['typical']['pow']], 'set': None}       # legendaries, no boss set (as presets)
    M = SBD.make_mods(build, {g: [(r, 2) for r in rs] for g, rs in p['runes'].items()}, p['nodes'], asc, combo, items=leg)
    su, pu, sb, pb, sv = SBD.full(build, M)
    return dict({k: v for k, v in p.items() if k != 'tries'}, st=round(sb / SBD.DMAIN, 1), pk=round(pb / SBD.DMAIN, 1), starve=round(sv, 3))


def main():
    sample = json.load(open(os.path.join(REPO, 'design', 'build', 'sample_builds.json'), encoding='utf-8'))['builds']
    n = len(sample)
    ms = sum(b['dps_single_target_x_main'] for b in sample) / n
    mpk = sum(b['dps_pack_x_main'] for b in sample) / n
    path = os.path.join(NINJA, 'kits.json')
    with mp.Pool() as pool:
        if '--search' in sys.argv:
            only = sys.argv[sys.argv.index('--only') + 1].split(',') if '--only' in sys.argv else None
            now = {(p['kit'], p['sin']): p for p in json.load(open(path, encoding='utf-8'))['presets']}
            jobs = [(k, s, now.get((k['key'], s))) for k in RULES['kits'] for s in SBD.SIN if not only or f"{k['key']}:{s}" in only or k['key'] in only or s in only]
            json.dump(pool.map(search, jobs, chunksize=1), open(sys.argv[sys.argv.index('--search') + 1], 'w', encoding='utf-8'), ensure_ascii=False)
            print(len(jobs), 'builds to try:  node game/tools/sim_pick.js', sys.argv[sys.argv.index('--search') + 1])
            return
        rows = pool.map(numbers, json.load(open(path, encoding='utf-8'))['presets'])
    for r in rows:
        r['score'] = round(2 / (ms / r['st'] + mpk / r['pk']), 3)
        r['title'] = next(k['name'] for k in RULES['kits'] if k['key'] == r['kit']) + ' · ' + r['sin']
    fail = []
    for k in RULES['kits']:
        mine = sorted((r for r in rows if r['kit'] == k['key']), key=lambda r: -r['score'])
        print(f"{k['name']:12s} " + ' | '.join(f"{r['sin']} {r['score']:.2f} ({r['st']:.0f}/{r['pk']:.0f})" for r in mine))
        if not BAND[0] <= mine[0]['score'] <= BAND[1]:
            fail.append(f"{k['name']} {mine[0]['score']}")
    json.dump({'version': 1, 'about': 'Ninja kits as full builds on every sin (design/ninja/tools/build_ninja.py). st / pk: single target '
               'and pack DPS in multiples of the main skill, score: clear score against the 14 sample builds (1 = average).',
               'sample_mean': {'st': round(ms, 1), 'pk': round(mpk, 1)}, 'presets': rows},
              open(path, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('sample builds mean', round(ms, 1), round(mpk, 1), '| scores of the 14:', ' '.join(str(b['clear_score']) for b in sample))
    if fail:
        print('FAIL outside', BAND, fail)
        sys.exit(1)
    print('all checks passed')


if __name__ == '__main__':
    main()
