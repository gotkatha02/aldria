# -*- coding: utf-8 -*-
"""Export everything the web build planner needs into design/planner/data.js, then bundle the planner into one
self-contained page (design/planner/aldria_planner.html).

The data comes from the same in-memory objects the balance tools use (sim_builds.py, build_monsters.py,
sim_survival.py), so the planner's engine.js computes the same numbers (checked by tools/test_engine.js).

usage (repo root):  python3 design/planner/tools/build_planner.py
"""
import json
import os
import statistics as st
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
PLANNER = os.path.dirname(HERE)
REPO = os.path.dirname(os.path.dirname(PLANNER))
sys.path.insert(0, os.path.join(REPO, 'design', 'build', 'tools'))
sys.path.insert(0, os.path.join(REPO, 'design', 'monsters', 'tools'))
import sim_builds as SBD  # noqa: E402
import sim_survival as SS  # noqa: E402

B, SB, BR, BI = SBD.B, SBD.SB, SBD.BR, SBD.BI
BM, S = SS.BM, SS.S


def clean(x):
    """JSON-safe copy (tuples -> lists, sets -> sorted lists)."""
    if isinstance(x, dict):
        return {str(k): clean(v) for k, v in x.items()}
    if isinstance(x, (list, tuple)):
        return [clean(v) for v in x]
    if isinstance(x, set):
        return sorted(clean(v) for v in x)
    return x


# ------------------------------------------------------------------ gems
def gem_out(g):
    e = g['_spec']
    dmg = g.get('damage')
    proc = next((x[1] for x in e.get('fx', []) if x[0] == 'proc'), None)
    return dict(
        id=g['id'], name=g['name'], role=g['role'], role_th=g['role_th'], req=g['weapon'], req_th=g['weapon_th'],
        reach_th=g['reach_th'], power=g['power'], element=g['element'], shape_th=g['shape_th'], hits=g.get('hits', 1),
        time_s=g['time_s'], cooldown_s=g['cooldown_s'], duration_s=g['duration_s'], lvl=g['gem_level_req']['L1'],
        desc=g['description'], special=g['special'], tags=g['tags'], damage=dmg, dot=g.get('dot'),
        sp_cost=g.get('sp_cost'), reserve=g.get('sp_reserve_pct', 0), hp_cost=g.get('hp_cost_pct', 0),
        effects=[dict(label=f['label'], L1=f['L1'], L20=f['L20']) for f in g.get('effects', [])],
        cc=[c['status'] for c in g.get('cc', [])],
        ccv=[[c['status'], c['value'], c['chance']] for c in g.get('cc', [])],
        chakra=g.get('chakra_cost', 0), chakra_reserve=g.get('chakra_reserve', 0), rx=g.get('reaction_element', []),
        school=g.get('ninja_school'), en=g.get('name_en'), status=g.get('status_text'), trigger=g.get('trigger'),
        auto=g.get('auto_use'), ult=bool(g.get('ultimate')),
        # what the fight simulation reads (sim_balance / sim_builds FullSim)
        s=dict(t=e['t'], cd=e.get('cd'), dur=e.get('dur'), sp=list(e.get('sp', [])), pw=e.get('pw'), n=e.get('n'),
               cap=e.get('cap'), every=e.get('every'), mpack=e.get('mpack'), proc=proc, clones=bool(e.get('clones'))),
        use=SB.use_damage(g), spam=SB.spam_dps(g) if (dmg and g['role'] in ('spam', 'channel')) else 0.0,
        pack=SB.pack_of(g),
        savg=[SB.special_avg(g, False), SB.special_avg(g, True)],
        scrit=sum(B.SPECIAL_CRIT.get(x, 0) for x in e.get('sp', [])),
        ctx=clean(BR.gem_ctx(g)),
    )


def rune_out(r):
    return dict(id=r['id'], name=r['name'], group=r['group'], kind=r['kind'], use_on=r['use_on'], text=r['text'],
                model=r['_model'], fits=[x for x in r['fits']],
                tiers=[dict(tier=t['tier'], params=clean(t['params']), sp_mult=t.get('sp_mult'), text=t['text'])
                       for t in r['tiers']])


def fits_of(use, model):
    return [g['name'] for g in SBD.GEMS if BI.fits(use, model, g)]


def power_out(p):
    sim = p['sim']
    return dict(id=p['id'], name=p['name'], cat=p['cat'], cat_th=p['cat_th'], slots=p['slots'], kind=p['kind'],
                use_on=p['use_on'], text=p['text'],
                tiers=[dict(tier=t['tier'], params=clean(t['params']), text=t['text']) for t in p['tiers']],
                sim=dict(model=sim.get('model'), mods=clean(sim.get('mods', [])), needs=sim.get('needs')),
                fits=fits_of(sim['use'], sim['model']) if p['kind'] == 'tag' else [])


def set_out(s):
    sim = s['sim']
    return dict(name=s['name'], sin=s['sin'], boss=s['boss'], pieces=s['pieces'], two=s['two']['text'],
                three=s['three']['text'],
                tiers=[dict(tier=t['tier'], params=clean(t['params']), text=t['text']) for t in s['three']['tiers']],
                sim=dict(model=sim['model']),
                fits=fits_of(sim['use'], sim['model']) if sim['model'] not in ('flat', 'helpers') else [])


# ------------------------------------------------------------------ build data
def build_data():
    gems = [gem_out(g) for g in SBD.GEMS]
    tree = dict(nodes=[dict(id=n['id'], kind=n['kind'], sector=n['sector'], name=n['name'], text=n['text'],
                            mods=clean(n['mods']), x=n['x'], y=n['y'],
                            **{k: n[k] for k in ('sector2', 'ninja') if k in n}) for n in SBD.NODES],
                edges=clean(SBD.TREE['edges']), rules=SBD.TREE['rules'])
    ascs = [dict(sin=a['sin'], name=a['name'], from_class=a['from_class'], skill_tag=a['skill_tag'], note=a['note'],
                 notables=[dict(kind=n['kind'], name=n['name'], text=n['text'], mods=clean(n['mods']),
                                gem=n.get('gem')) for n in a['notables']]) for a in SBD.ASCS]
    sins = [dict(name=s['name'], realm=s['realm'], start_note=s['start_note'], power=s['power'], expected=s['expected'],
                 model=clean(s['model']), ascendancies=[a['name'] for a in SBD.ASCS if a['sin'] == s['name']])
            for s in SBD.SIN.values()]
    affixes = [dict(key=a['key'], text=a['text'], slots=a['slots'], only=a['only'], group=a['group'], unit=a['unit'],
                    lv1=a['lv1'], lv99=a['lv99'], sim_mod=clean(a['sim_mod'])) for a in SBD.AFFIX_L]
    levels = list(range(1, 100))
    power = [SBD.power_at(L)[1] for L in levels]

    # sample builds (presets) from sample_builds.json
    sample = json.load(open(os.path.join(REPO, 'design', 'build', 'sample_builds.json'), encoding='utf-8'))['builds']
    presets = []
    for b in sample:
        it = b['items']
        presets.append(dict(
            title=b['title'], sin=b['sin'], weapon=b['weapon_type'], gems=b['gems'],
            runes={g: [r['rune'] for r in rs] for g, rs in b['runes'].items()},
            asc=b['ascendancy'], notables=b['ascendancy_notables'], nodes=b['tree_nodes'], off=b['tree_offence_points'],
            guide=[[g['from_level'], g['id']] for g in b['levelling_guide']],
            typical=dict(aff=b['typical_items']['affixes'], pow=b['typical_items']['legendary_powers'],
                         asc=b['typical_ascendancy_notables']),
            items=dict(aff={slot: [a['affix'] for a in lst] for slot, lst in it['affixes'].items()},
                       pow=[p['power'] for p in it.get('legendary_powers', [])],
                       set=it.get('boss_set'))))
    curve = json.load(open(os.path.join(REPO, 'design', 'build', 'level_curve.json'), encoding='utf-8'))['levels']
    curve_out = [dict(lv=c['lv'], builds={b['title']: [b['build_st'], b['build_pk']] for b in c['builds']})
                 for c in curve]

    # monsters and survival
    mons, _ = BM.build()
    mon_out = []
    for m in mons:
        mon_out.append(dict(dungeon=m['dungeon'], kind=m['kind'], name=m['name'], role=m['role'], element=m['element'],
                            level=m['level'], hp_mult=m['hp_mult'], dmg_mult=m['dmg_mult'],
                            interval=m['interval'], melee=m['melee'], look=m['look'],
                            skills=[dict(key=s['key'], name=s['name'], cd=s['cd'], tele=s['tele'], dmg=s['dmg'],
                                         type=s['type'], dodge=s['dodge'], lethal=bool(s.get('lethal')),
                                         text=s['text']) for s in m['skills']]))
    mon_levels = [dict(hp=BM.rec_hp(L), unit=BM.unit(L)) for L in levels]
    armour = {line: [clean(BM.armour_at(line, L)) for L in levels] for line in ('เกราะหนัก', 'หนังเบา', 'พราน', 'ผ้าเวท')}
    survival = dict(
        PACK_COUNT=SS.PACK_COUNT, IN_REACH=SS.IN_REACH, HIT_TELE=SS.HIT_TELE, REACH_BIG=SS.REACH_BIG,
        MAGIC_ROLES=list(SS.MAGIC_ROLES), REACH_BY_WEAPON=SS.REACH_BY_WEAPON, ENRAGE_AT=SS.ENRAGE_AT,
        HEAL_EFF=SS.HEAL_EFF, FIELD_STAND=SS.FIELD_STAND, HITS_PER_S=SS.HITS_PER_S, TEXT_SUSTAIN=SS.TEXT_SUSTAIN,
        GROUND_WORDS=list(SS.GROUND_WORDS), AVG_MODS=SS.avg_mods(),
        SIN_MODS={k: dict(name=v['name'], text=v['text'], sim=v['sim']) for k, v in S.SIN_MODS.items()},
        PLAYER=clean(S.PLAYER), MINION_AGGRO=list(S.MINION_AGGRO), LETHAL_SHARE=S.LETHAL_SHARE,
        HIT_SHARE=S.HIT_SHARE, SURVIVAL_TARGET=clean(S.SURVIVAL_TARGET), SURVIVAL_WORST=S.SURVIVAL_WORST,
        KILL_TARGET=clean(S.KILL_TARGET), DIFFICULTY=clean(S.DIFFICULTY), PIT=clean(S.PIT),
        ARMOUR_LINE=BM.ARMOUR_LINE, SHIELD_WEAPONS=list(BM.SHIELD_WEAPONS),
        DUNGEONS=[dict(no=d['no'], sin=d['sin'], lv=list(d['lv']), realm=d['realm'], name=d['name']) for d in S.DUNGEONS],
        BOSSES={k: dict(sin_mech=v['sin_mech'], melee=v['melee'], mech=v['mech'],
                        phases=clean(v['phases'])) for k, v in S.BOSSES.items()},
        BOSS_RULES=S.BOSS_RULES,
    )
    weapons = [dict(group=gname, types=types) for gname, types in B.WEAPON_GROUPS]
    data = dict(
        version=1,
        about='Aldria build planner data, generated by design/planner/tools/build_planner.py from the balance tools. '
              'Do not edit by hand.',
        consts=dict(LEVEL=SBD.LEVEL, NINJA={k: SBD.NINJA[k] for k in ('chakra', 'marks', 'reactions', 'control', 'sunder', 'tree')}, DMAIN=SBD.DMAIN, MAXSP=SBD.MAXSP, REGEN=SBD.REGEN, BASE_CRIT=SBD.BASE_CRIT, FIGHT=SBD.FIGHT,
                    D0=B.D0, REF_T=B.REF_T, GEM_MAX_REQ=B.GEM_MAX_REQ, FORM_UPTIME=SBD.FORM_UPTIME,
                    DEF_REDUCTION=BR.DEF_REDUCTION, BUILD_SHARE=BR.BUILD_SHARE, CD_SHARE=BR.CD_SHARE,
                    PIERCING=list(BR.PIERCING), CASTER=list(SBD.CASTER),
                    EFFECTS=clean(SB.EFFECTS), CLEAR=SBD.CLEAR, AVOID_RUNES=sorted(SBD.AVOID_RUNES),
                    TIER_LEVELS=clean(BI.TIER_LEVELS), OFFENCE_SHARE=SBD.OFFENCE_SHARE, CLONE_BONUS=B.CLONE_BONUS),
        weapons=weapons, power=power, gems=gems, runes=[rune_out(r) for r in SBD.RUNES], tree=tree, ascs=ascs,
        sins=sins, affixes=affixes, powers=[power_out(p) for p in SBD.POWER_L], sets=[set_out(s) for s in SBD.SET_L],
        item_rules=SBD.BI.RULES if hasattr(SBD.BI, 'RULES') else {}, presets=presets, curve=curve_out,
        monsters=mon_out, mon_levels=mon_levels, armour=armour, survival=survival,
    )
    return clean(data)


def write_data(data):
    js = ('/* generated by design/planner/tools/build_planner.py, do not edit */\n'
          '(function (g) { g.ALDRIA_DATA = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) +
          '; })(typeof window !== "undefined" ? window : globalThis);\n')
    open(os.path.join(PLANNER, 'data.js'), 'w', encoding='utf-8').write(js)
    return len(js.encode('utf-8'))


def bundle():
    """index.html with style.css, data.js, engine.js and app.js inlined: one file that opens anywhere."""
    html = open(os.path.join(PLANNER, 'index.html'), encoding='utf-8').read()

    def inline_script(name):
        src = open(os.path.join(PLANNER, name), encoding='utf-8').read().replace('</script', '<\\/script')
        return '<script>\n' + src + '\n</script>'
    css = open(os.path.join(PLANNER, 'style.css'), encoding='utf-8').read()
    html = html.replace('<link rel="stylesheet" href="style.css">', '<style>\n' + css + '\n</style>')
    for name in ('data.js', 'engine.js', 'app.js'):
        tag = f'<script src="{name}"></script>'
        assert tag in html, tag
        html = html.replace(tag, inline_script(name))
    out = os.path.join(PLANNER, 'aldria_planner.html')
    open(out, 'w', encoding='utf-8').write(html)
    return len(html.encode('utf-8'))


if __name__ == '__main__':
    data = build_data()
    size = write_data(data)
    print(f"data.js {size / 1e6:.2f} MB: {len(data['gems'])} gems, {len(data['runes'])} runes, "
          f"{len(data['tree']['nodes'])} nodes, {len(data['ascs'])} ascendancies, {len(data['powers'])} powers, "
          f"{len(data['presets'])} presets, {len(data['monsters'])} monsters")
    if os.path.exists(os.path.join(PLANNER, 'index.html')) and '--no-bundle' not in sys.argv:
        print(f"aldria_planner.html {bundle() / 1e6:.2f} MB")
