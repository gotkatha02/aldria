# -*- coding: utf-8 -*-
"""Reference numbers for the planner's engine.js, computed with the balance tools themselves
(sim_builds.make_mods + FullSim, build_monsters defence, sim_survival fights).

Writes design/planner/tools/parity_cases.json; tools/test_engine.js checks engine.js against it.
Each case is a planner build (the same format the planner saves) plus the expected results.

usage (repo root):  python3 design/planner/tools/make_parity_cases.py
"""
import json
import os
import random
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
PLANNER = os.path.dirname(HERE)
REPO = os.path.dirname(os.path.dirname(PLANNER))
sys.path.insert(0, os.path.join(REPO, 'design', 'build', 'tools'))
sys.path.insert(0, os.path.join(REPO, 'design', 'monsters', 'tools'))
import sim_builds as SBD  # noqa: E402
import sim_survival as SS  # noqa: E402

BM, S, BI = SS.BM, SS.S, SBD.BI
P = S.PLAYER
SLOTS = {'w': 'อาวุธ', 'a': 'เครื่องประดับ', 'h': 'หมวก', 't': 'เสื้อ', 'b': 'กางเกง (รวมรองเท้า)', 's': 'มือรอง: โล่'}
ASC_BY = {a['name']: a for a in SBD.ASCS}


# ------------------------------------------------------------------ level rules (same as the sims)
def tier_at(L):
    return SBD.tier_at(L)


def q_typical(L):
    return 0.85 + 0.15 * min(1.0, L / SBD.LEVEL)


def affix_full(key, L):
    return BI.affix_value(SBD.AFF[key], L)        # full value in display units (percent or flat)


# ------------------------------------------------------------------ planner build -> balance-tool inputs
def to_sim(cfg):
    build = {'title': cfg['title'], 'sin': cfg['sin'], 'weapon': cfg['weapon'], 'gems': list(cfg['gems'])}
    runes = {g: [(r, t) for r, t in cfg['runes'].get(g, [])] for g in cfg['gems']}
    asc = ASC_BY.get(cfg['asc']) if cfg['asc'] else None
    combo = [i for i, n in enumerate(asc['notables']) if n['name'] in cfg['notables']] if asc else []
    aff = {}
    for slot, it in cfg['items']['slots'].items():
        for key, v in it['aff']:
            if SBD.AFF[key]['sim_mod']:
                aff.setdefault(slot, []).append((key, v / 100))
    pows = [(it['pow'][0], it['pow'][1]) for it in cfg['items']['slots'].values() if it.get('pow')]
    pows = [p for p in pows if SBD.PWR[p[0]]['cat'] != 'def']
    st = cfg['items'].get('set')
    items = {'aff': aff, 'pow': pows, 'set': (st[0], st[1]) if st else None}
    return build, runes, asc, combo, items


def dps(cfg):
    build, runes, asc, combo, items = to_sim(cfg)
    base = SBD.FullSim(build['gems'], False, True, SBD.make_mods(build))
    base.run()
    build['main'] = base.main['name'] if base.main else None
    M = SBD.make_mods(build, runes, cfg['nodes'], asc, combo, items=items)
    st_u, pk_u, st_b, pk_b, starve = SBD.full(build, M)
    return dict(main=build['main'], st_u=st_u, pk_u=pk_u, st_b=st_b, pk_b=pk_b, starve=starve)


# ------------------------------------------------------------------ defence (build_monsters.defence with explicit inputs)
DEF_KEYS = ('hp', 'def', 'mdef', 'flee', 'res', 'dr', 'leech', 'regen_hp')


def tree_defence(nodes):
    out = {k: 0.0 for k in DEF_KEYS}
    for nid in nodes:
        for m in SBD.NODES[nid]['mods']:
            if m[0] in out and len(m) > 1 and isinstance(m[1], (int, float)):
                out[m[0]] += m[1]
    return out


def defence(cfg, L, tree=None):
    tree = tree or tree_defence(cfg['nodes'])
    line = BM.ARMOUR_LINE.get(cfg['weapon'], 'เกราะหนัก')
    arm = BM.armour_at(line, L)
    d = dict(hp_pct=tree['hp'], def_=tree['def'] + arm.get('def', 0), mdef=tree['mdef'] + arm.get('mdef', 0),
             flee=tree['flee'] + arm.get('flee', 0) + 2 * arm.get('agi', 0), hit=arm.get('hit', 0) + 2 * arm.get('dex', 0),
             res=tree['res'], dr=tree['dr'], leech=tree['leech'], regen=tree['regen_hp'], block=0.0,
             hp_flat=arm.get('hp_flat', 0), kill_heal=0.0)
    d['hp_pct'] += arm.get('vit', 0) / 100
    d['def_'] += 2 + L / 6
    d['mdef'] += 1 + L / 8
    items = cfg['items']
    if items.get('shield') and cfg['weapon'] in BM.SHIELD_WEAPONS:
        d['def_'] += 4 + L / 4
        d['block'] += 0.10
    for it in items['slots'].values():
        for key, v in it['aff']:
            if key == 'hp':
                d['hp_pct'] += v / 100
            elif key == 'def':
                d['def_'] += v
            elif key == 'mdef':
                d['mdef'] += v
            elif key == 'flee':
                d['flee'] += v
            elif key == 'dr':
                d['dr'] += v / 100
        if it.get('pow'):
            name, ti = it['pow']
            prm = SBD.PWR[name]['tiers'][ti]['params']
            if name == 'หินผา':
                d['dr'] += prm['x']
            elif name == 'อัศวินจันทรา':
                d['hp_pct'] += prm['x']
                d['regen'] += 0.005
    if cfg['sin'] == 'โลภ':
        d['leech'] += 0.01
    if cfg['sin'] == 'ตะกละ':
        d['kill_heal'] += 0.01
    hp_base = P['hp_base'][0] + P['hp_base'][1] * L
    d['max_hp'] = (hp_base + d['hp_flat']) * (1 + d['hp_pct'])
    d['dr'] = min(d['dr'], P['dr_cap'])
    d['block'] = min(d['block'], P['block_cap'])
    d['leech_hps'] = min(P['leech_rate'] * d['leech'], P['leech_cap'])
    return d


def typical_def_items(weapon, L):
    """The defence items build_monsters.defence assumes a typical player wears."""
    k = BM.k_affixes(L)
    q = q_typical(L)
    line = BM.ARMOUR_LINE.get(weapon, 'เกราะหนัก')
    ev = 'flee' if line in ('หนังเบา', 'พราน') else 'def'
    t = [[key, affix_full(key, L) * q] for key in ['hp', ev, 'mdef'][:k]]
    b = [[key, affix_full(key, L) * q] for key in ['hp', ev, 'dr'][:k]]
    h = [[key, affix_full(key, L) * q] for key in ['hp', 'def'][:k - 1]]
    tp = ['หินผา', BM.tier(L)] if L >= 45 else None
    bp = ['อัศวินจันทรา', BM.tier(L)] if L >= 60 else None
    return t, b, h, tp, bp


def full_defence(cfg, L, d):
    """sim_survival.full_defence for this build's own gems."""
    SS.BUILD_GEMS[cfg['title']] = list(cfg['gems'])
    gs = SS.gem_sustain(cfg['title'], L)
    d = dict(d)
    d['def_'] *= gs['def_mult']
    d['max_hp'] *= gs['hp']
    d['less'] = gs['less']
    d['dodge_extra'] = gs['dodge']
    d['kill_heal'] += gs['kill_heal']
    d['heal'] = gs['heal'] - gs['drain']
    d['leech_perm'] = d['leech'] + gs['leech']
    d['leech_temp'] = gs['leech_temp']
    d['onhit'] = gs['onhit']
    d['heal_enemy'] = gs['heal_enemy']
    d['aggro'] = min(S.MINION_AGGRO[1], S.MINION_AGGRO[0] * gs['minion_gems'])
    return d


# ------------------------------------------------------------------ cases
def build_cfg(b, L, title, rng=None):
    """A planner build from a sample build, cut to what a player has at level L."""
    sockets, ti = SBD.sockets_at(L), tier_at(L)
    n_asc = SBD.asc_points_at(L) // 2
    k = BM.k_affixes(L)
    q = q_typical(L)
    gems = list(b['gems'][:SBD.slots_at(L)])               # the gems the player has skill slots for
    runes = {g: [[r, ti] for r in rs[:sockets]] for g, rs in b['runes'].items() if g in gems}
    nodes = list(b['nodes'][:max(0, L - 1)])
    notables = list(b['notables'][:n_asc]) if n_asc else []
    if rng:
        rng.shuffle(notables)
    slots = {}
    for code, slot in SLOTS.items():
        slots[slot] = {'aff': [], 'pow': None}
    for slot, keys in b['items']['aff'].items():
        cap = 3 if slot != 'หมวก' else 1
        slots[slot]['aff'] = [[key, affix_full(key, L) * q] for key in keys[:min(cap, k)]]
    atk_pows = [p for p in b['items']['pow'] if SBD.PWR[p]['cat'] == 'atk']
    sup_pows = [p for p in b['items']['pow'] if SBD.PWR[p]['cat'] == 'sup']
    set_name = b['items']['set']
    if L >= 25 and not set_name:
        for slot, p in zip(('อาวุธ', 'เครื่องประดับ'), atk_pows[:1 if L < 60 else 2]):
            slots[slot]['pow'] = [p, ti]
    if sup_pows and L >= 45:
        slots['หมวก']['pow'] = [sup_pows[0], ti]
    t, bb, h, tp, bp = typical_def_items(b['weapon'], L)
    slots['เสื้อ']['aff'], slots['กางเกง (รวมรองเท้า)']['aff'] = t, bb
    slots['หมวก']['aff'] = slots['หมวก']['aff'] + h
    slots['เสื้อ']['pow'], slots['กางเกง (รวมรองเท้า)']['pow'] = tp, bp
    return dict(title=title, sin=b['sin'], weapon=b['weapon'], level=L, gems=gems, runes=runes, nodes=nodes,
                asc=b['asc'] if notables else None, notables=notables,
                items={'slots': slots, 'set': [set_name, ti] if (set_name and L >= 25) else None,
                       'shield': b['weapon'] in BM.SHIELD_WEAPONS})


def survival(cfg, L, res):
    """The four fights of every dungeon with this build at the fight's level (like the survival report)."""
    out = {}
    mons, _ = BM.build()
    setups = SS.setups(mons)
    for no, setup in setups.items():
        for kind in SS.FIGHTS:
            mons_k, Lf, kw = setup[kind]
            if Lf != L:
                continue
            d = full_defence(cfg, L, defence(cfg, L))
            main = SBD.power_at(L)[1] * SBD.B.D0 * SBD.B.eff(min(SBD.B.GEM_MAX_REQ, L))
            dps_ = (main * res['st_b'] / SBD.DMAIN, main * res['pk_b'] / SBD.DMAIN)
            old = BM.player_dps
            BM.player_dps = lambda L_, t_: dps_
            try:
                b = {'title': cfg['title'], 'weapon': cfg['weapon']}
                a = SS.fight(kind, mons_k, Lf, d, b, **kw)
                g = SS.fight(kind, mons_k, Lf, d, b, tele=0.5, **kw)
            finally:
                BM.player_dps = old
            out[f'{no}:{kind}'] = dict(kill_s=a['kill_s'], lost=a['lost'], lost_skilled=g['lost'], in_ps=a['in_ps'],
                                       heal_ps=a['heal_ps'])
    return out


def main():
    rng = random.Random(7)
    data = json.load(open(os.path.join(REPO, 'design', 'build', 'sample_builds.json'), encoding='utf-8'))['builds']
    samples = []
    for b in data:
        it = b['items']
        samples.append(dict(title=b['title'], sin=b['sin'], weapon=b['weapon_type'], gems=b['gems'],
                            runes={g: [r['rune'] for r in rs] for g, rs in b['runes'].items()},
                            asc=b['ascendancy'], notables=b['ascendancy_notables'], nodes=b['tree_nodes'],
                            items=dict(aff={s_: [a['affix'] for a in lst] for s_, lst in it['affixes'].items()},
                                       pow=[p['power'] for p in it.get('legendary_powers', [])],
                                       set=it.get('boss_set'))))
    cases = []
    fight_levels = sorted({SS.setups(BM.build()[0])[no][k][1] for no in range(1, 8) for k in SS.FIGHTS})
    for i, b in enumerate(samples):
        levels = [96, 99, 50, 20, 1] + [fight_levels[(i * 3 + j) % len(fight_levels)] for j in range(3)]
        for L in levels:
            cfg = build_cfg(b, L, f'{b["title"]} L{L}', rng if L == 50 else None)
            res = dps(cfg)
            d = defence(cfg, L)
            case = dict(cfg=cfg, dps=res, defence={k: d[k] for k in ('max_hp', 'def_', 'mdef', 'flee', 'dr', 'block',
                                                                       'res', 'leech_hps', 'regen', 'kill_heal')})
            fd = full_defence(cfg, L, d)
            case['sustain'] = {k: fd[k] for k in ('max_hp', 'def_', 'less', 'dodge_extra', 'heal', 'leech_perm',
                                                  'onhit', 'heal_enemy', 'aggro', 'kill_heal')}
            case['fights'] = survival(cfg, L, res)
            cases.append(case)
        # gems only (sin power and nothing else)
        cfg = dict(title=b['title'] + ' gems', sin=b['sin'], weapon=b['weapon'], level=96, gems=list(b['gems']),
                   runes={}, nodes=[], asc=None, notables=[],
                   items={'slots': {s_: {'aff': [], 'pow': None} for s_ in SLOTS.values()}, 'set': None, 'shield': False})
        cases.append(dict(cfg=cfg, dps=dps(cfg)))
    # the ninja kits (design/ninja/kits.json) pay with chakra, some with SP beside it; and the two ways to pay with HP
    kits = json.load(open(os.path.join(REPO, 'design', 'ninja', 'kits.json'), encoding='utf-8'))['presets']
    pact = next(n['id'] for n in SBD.NODES if n['name'] == 'สัญญาเลือด')
    for kit in dict.fromkeys(p['kit'] for p in kits):
        p = max((p for p in kits if p['kit'] == kit), key=lambda p: p['score'])
        b = dict(p, items=dict(aff=p['typical']['aff'], pow=p['typical']['pow'], set=None))
        for L in (96, 50, 15):
            cfg = build_cfg(b, L, f'{p["title"]} L{L}')
            cases.append(dict(cfg=cfg, dps=dps(cfg)))
        blood = build_cfg(b, 96, p['title'] + ' รูนเลือด')
        for g in blood['gems'][::2]:
            blood['runes'][g] = [['รูนเลือด', 2]]
        cases.append(dict(cfg=blood, dps=dps(blood)))
        vow = build_cfg(b, 96, p['title'] + ' สัญญาเลือด')
        vow['nodes'] = vow['nodes'][:-1] + [pact]
        cases.append(dict(cfg=vow, dps=dps(vow)))
        # every flower of ninja nodes by itself (connected or not: only the sums matter here), and all of them together
        for flower in list(dict.fromkeys(n['ninja'] for n in SBD.NODES if n.get('ninja'))) + ['ทุกดอก']:
            cfg = build_cfg(b, 96, f'{p["title"]} โหนดนินจา {flower}')
            cfg['nodes'] = cfg['nodes'][:30] + [n['id'] for n in SBD.NODES if n.get('ninja') and flower in (n['ninja'], 'ทุกดอก')]
            totals = {}
            for v in cfg['nodes']:
                for m in SBD.NODES[v]['mods']:
                    SBD.NT.add(totals, m)
            guard = SBD.NT.guard(totals, [SBD.BY[g] for g in cfg['gems']], SBD.NINJA)
            cases.append(dict(cfg=cfg, dps=dps(cfg), guard=dict(zip(('pack', 'boss', 'clones'), guard))))
    # check: the explicit defence equals build_monsters.defence when given the curve's tree and typical items
    curve = {c['lv']: c for c in json.load(open(os.path.join(REPO, 'design', 'build', 'level_curve.json'),
                                                encoding='utf-8'))['levels']}
    worst = 0.0
    for b in samples:
        for L in (20, 45, 70, 99):
            tree = next(x for x in BM._floor_point(L)['builds'] if x['title'] == b['title'])['tree_defence']
            cfg = build_cfg(b, L, b['title'])
            mine = defence(cfg, L, tree)
            ref = BM.defence({'title': b['title'], 'sin': b['sin'], 'weapon': b['weapon']}, L)
            for k in ('max_hp', 'def_', 'mdef', 'flee', 'dr', 'block', 'leech_hps', 'regen'):
                worst = max(worst, abs(mine[k] - ref[k]) / max(1e-9, abs(ref[k])))
    assert worst < 1e-9, f'explicit defence differs from build_monsters.defence by {worst}'
    del curve
    # the tree a typical player of each sample build has at each level of the curve (sim_builds.nodes_at)
    trees = {}
    for b in data:
        r = {'build': {'sin': b['sin'], 'title': b['title']}, 'nodes': b['tree_nodes'], 'off': b['tree_offence_points']}
        trees[b['title']] = {str(L): SBD.nodes_at(r, L) for L in sorted(set(range(1, 100, 4)) | {99} | set(fight_levels))}
    out = os.path.join(HERE, 'parity_cases.json')
    json.dump({'about': 'Reference results from the balance tools for tools/test_engine.js', 'cases': cases,
               'preset_trees': trees},
              open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print(len(cases), 'cases;', sum(len(c.get('fights', {})) for c in cases), 'fights;',
          'explicit defence = build_monsters.defence (max rel. diff', f'{worst:.1e})')


if __name__ == '__main__':
    main()
