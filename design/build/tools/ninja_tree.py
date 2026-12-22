# -*- coding: utf-8 -*-
"""What the ninja nodes of the passive tree (tree_spec.py, NINJA and NINJA_RING) are worth on average, for the simulations.

A fight in the game switches these effects on and off for real (game/src/53_support.js) and takes the averages below out
again, so the sheet and a real fight agree. design/planner/engine.js has the same sums (checked by test_engine.js).
A build without ninja nodes is not touched by anything here.
"""
import math

HARD = ('มึน', 'แช่แข็ง', 'ตรึง', 'ใบ้')                                 # control that stops a monster (game: G.CC_KEY)
HIDERS = ('ซ่อนตัว', 'อำพรางกาย', 'ระเบิดควันนินจา')                      # skills that hide the hero
SINGLE = ('st', 'st2')
SUMS = ('chakra', 'chakra_regen', 'afterdodge', 'control', 'seal', 'lowhp', 'unseen', 'clones', 'rx', 'rx_mark',
        'rx_spread', 'rx_rest')
PAIRS = ('sunder', 'dream', 'clone_life', 'kill_stealth', 'bottomless', 'held')                                 # two numbers: the second is kept under name + '2'
LAST = ('boss_control', 'one_bar')


def add(t, m):
    """One mod of a ninja node, added to the totals t; False when it is a mod of another kind."""
    k = m[0]
    if k in SUMS:
        t[k] = t.get(k, 0.0) + m[1]
    elif k in PAIRS:
        t[k] = t.get(k, 0.0) + m[1]
        t[k + '2'] = t.get(k + '2', 0.0) + m[2]
    elif k in LAST:
        t[k] = max(t.get(k, 0.0), m[1])
    elif k == 'chakra_kill':
        k = 'chakra_kill_own' if len(m) > 2 else k
        t[k] = t.get(k, 0.0) + m[1]
    elif k == 'weave':
        t['weave_' + m[1]] = t.get('weave_' + m[1], 0.0) + m[2]
    elif k == 'clone_swap':
        t[k] = 1
    else:
        return False
    return True


def fits(scope, g):
    """Scopes of the ninja nodes: None when the scope is an ordinary one."""
    school = g.get('ninja_school')
    if scope == 'นินจา':
        return bool(school)
    if scope == 'ติดธาตุ':
        return bool(g.get('reaction_element'))
    if scope == 'ร่างแยก!':
        return bool(g['_spec'].get('clones'))
    if ':' in scope:
        kind, name = scope.split(':', 1)
        if kind == 'สำนัก':
            return school == name
        if kind == 'นอก':
            return school != name
    return None


def rates(M, gems):
    """Uses per second of every skill with a cooldown."""
    out = {}
    for g in gems:
        if g.get('cooldown_s') and g['role'] not in ('spam', 'channel', 'aura'):
            out[g['name']] = 1 / max(0.8, g['cooldown_s'] * M.cdm.get(g['name'], 1.0) / (1 + M.aura.get('cdr', 0.0)))
    return out


def under_control(gems, rate, pack):
    """Seconds of control per second the skills put on a target: (single target, each of a pack)."""
    out = [0.0, 0.0]
    for g in gems:
        if g['name'] in rate:
            s = max([c['value'] * c['chance'] for c in g['cc'] if c['status'] in HARD] or [0.0]) * rate[g['name']]
            out[0] += s
            out[1] += s / (pack if g['shape'] in SINGLE else 1)
    return out


def reaction_share(N, gems, rate, main, mark_s, rest_s, spread, pack):
    """Damage of elemental reactions as a share of the build's DPS. The main attack keeps its element on the target all
    the time; a second element has to land while the first still sticks, and the target rests after every reaction."""
    always, often = set(), {}
    for g in gems:
        for el in g.get('reaction_element', []):
            if g['name'] == main:
                always.add(el)
            elif g['name'] in rate:
                often[el] = often.get(el, 0.0) + rate[g['name']]
    hits = []
    for r in N['reactions']:
        a, b = r['pair']
        A, B = often.get(a, 0.0), often.get(b, 0.0)
        if a in always or b in always:
            n = B if a in always else A
        else:
            n = B * (1 - math.exp(-A * mark_s)) + A * (1 - math.exp(-B * mark_s))
        hits.append((n, r['dps_s'], (N['tree']['rx_targets'][r['key']] + spread) / N['tree']['pack'] if pack else 1.0))
    busy = 1 + sum(n for n, _, _ in hits) * rest_s
    return sum(n / busy * d * k for n, d, k in hits)


def average(M, gems, main, N):
    """Sets M.live, M.boost and the numbers of the clones from the totals in M.nt."""
    T, S, rate, pack = N['tree'], N['sunder'], rates(M, gems), N['tree']['pack']
    get = lambda k: M.nt.get(k, 0.0)  # noqa: E731
    cast = [g for g in gems if g['name'] in rate]
    hits = [g for g in cast if g.get('damage') and g['role'] != 'summon']
    live = [1 + T['low_hp'] * get('lowhp')] * 2
    # enemies just out of control
    n = [0.0, 0.0]
    for g in cast:
        ch = max([c['chance'] for c in g['cc'] if c['status'] in HARD] or [0.0])
        n[0] += ch * rate[g['name']]
        n[1] += ch * rate[g['name']] * (1 / pack if g['shape'] in SINGLE else 1.0)
    held = under_control(gems, rate, pack)
    for i in (0, 1):
        live[i] *= 1 + get('dream') * min(1.0, get('dream2') * n[i])
        q = min(1.0, T['held_share'][i] * held[i] * (1 + get('control')))
        live[i] *= 1 + get('held') * q - get('held2') * (1 - q)
    for g in cast:
        r, sp = rate[g['name']], g['_spec'].get('sp', [])
        if 'sunder' in sp:
            more = (S['taken'] + get('sunder')) * min(1.0, (S['seconds'] + get('sunder2')) * r) - S['taken'] * min(1.0, S['seconds'] * r)
            live[0] *= 1 + more
            live[1] *= 1 + more / pack
        if g['name'] == 'ผนึกวิชา':
            v = next(f['L20'] for f in g['effects'] if f['label'] == 'เป้ารับดาเมจเพิ่ม %') / 100
            live[1] *= 1 + v * M.eff.get(g['name'], 1.0) * min(1.0, g['duration_s'] * r) * get('seal') / pack
    if any(get(k) for k in ('rx', 'rx_mark', 'rx_spread', 'rx_rest')):
        K = N['marks']
        for i in (0, 1):
            old = reaction_share(N, gems, rate, main, K['seconds'], K['cooldown_s'], 0, i)
            new = reaction_share(N, gems, rate, main, K['seconds'] + get('rx_mark'), K['cooldown_s'] + get('rx_rest'), get('rx_spread'), i)
            live[i] *= 1 + new * (1 + get('rx')) - old
    M.live = live
    # clones: more of them, longer
    for g in gems:
        if g['_spec'].get('clones') and (get('clones') or get('clone_life')):
            k, r = (g['_spec']['n'] + get('clones')) / g['_spec']['n'], rate[g['name']]
            M.g_mul(g['name'], k, k)
            M.clone_s = get('clone_life')
            M.clone_up = min(1.0, (g['duration_s'] + M.clone_s) * r) / min(1.0, g['duration_s'] * r)
            M.clone_k = k * M.clone_up
    # skills that are stronger the next time only: the share of their uses that gets it
    total = lambda L: sum(rate[g['name']] for g in L)  # noqa: E731
    school = lambda g: g.get('ninja_school')  # noqa: E731
    m = next((g for g in gems if g['name'] == main), None)

    def boost(L, x, often, always=False):
        for i in (0, 1):
            f = 1.0 if always else min(1.0, often[i] / total(L)) if L else 0.0
            for g in L:
                M.boost.setdefault(g['name'], [1.0, 1.0])[i] *= 1 + x * f
    if get('unseen'):
        n = total([g for g in cast if g['name'] in HIDERS])
        boost(hits, get('unseen'), [n + T['calm_per_s'][0], n + T['calm_per_s'][1] + (T['shadow_per_s'] if get('kill_stealth') else 0.0)])
    if get('afterdodge'):
        n = total([g for g in cast if g['role'] == 'move'])
        boost([g for g in hits if school(g) == 'กระบวนท่า'], get('afterdodge'), [n + x for x in T['dodge_per_s']])
    if get('kill_stealth2'):                                              # hidden after a kill: only a pack gives kills
        for g in gems:
            if g.get('damage') and school(g) == 'ลอบสังหาร':
                M.boost.setdefault(g['name'], [1.0, 1.0])[1] *= 1 + get('kill_stealth2') * T['hidden_share']
    if get('weave_chakra'):
        n = total([g for g in cast if not school(g)])
        boost([g for g in hits if school(g)], get('weave_chakra'), [n, n], bool(m and not school(m)))
    if get('weave_sp'):
        n = total([g for g in cast if school(g)])
        boost([g for g in hits if not school(g)], get('weave_sp'), [n, n], bool(m and school(m)))


# ------------------------------------------------------------------ the chakra bar
# SP bonuses of items, tree and runes do nothing for it
def full_bar(M, N):
    return (N['chakra']['max'] + M.nt.get('chakra', 0.0)) * (1 + M.nt.get('bottomless', 0.0))


def held(M, gems):
    return sum(g.get('chakra_reserve', 0) for g in gems if g['name'] not in M.hpcost and not M.blood)


def income(M, gems, main, pack, N, level):
    """Per second in a fight: its own regen, the hits of the main attack (in the game it swings on while skills are
    cast), and kills, which only a pack gives."""
    C, t = N['chakra'], M.nt
    own = 0.0 if t.get('bottomless') else (C['regen'] + C['regen_per_level'] * level) * (1 + t.get('chakra_regen', 0.0))
    v = own + C['main_attack_per_s'] * (1 + ((t.get('bottomless2') or 1) - 1) * N['tree']['swing_share'])      # a boss fight has pauses
    if pack and (t.get('chakra_kill') or t.get('chakra_kill_own')):
        mine = [g['name'] for g in gems if g.get('ninja_school') == 'ลอบสังหาร' and g.get('damage')]
        v += N['tree']['kills_per_s'] * (t.get('chakra_kill', 0.0) + t.get('chakra_kill_own', 0.0) * (0.7 if main in mine else 0.3 if mine else 0.0))
    return v


# ------------------------------------------------------------------ what they do for staying alive
MINION_AGGRO = 0.20                       # a minion skill draws this share of the basic attacks (design/monsters)


def guard(t, gems, N):
    """What the totals t of the ninja nodes keep away from the hero: (share of a pack's attacks that never come, the same
    for a boss, more basic attacks that go to the clones instead)."""
    T, share = N['tree'], N['control']['boss_share']
    held = [0.0, 0.0]
    for g in gems:
        if g.get('cooldown_s'):
            s = max([c['value'] * c['chance'] for c in g['cc'] if c['status'] in HARD] or [0.0]) / g['cooldown_s']
            held[0] += s / (T['pack'] if g['shape'] in SINGLE else 1)
            held[1] += s
    pack = held[0] * t.get('control', 0.0) + 0.3 * min(1.0, T['kills_per_s'] * t.get('kill_stealth', 0.0))
    boss = held[1] * (max(share, t.get('boss_control', 0.0)) * (1 + t.get('control', 0.0)) - share)
    clones = MINION_AGGRO * (t.get('clones', 0.0) / 3 + 0.5 * t.get('clone_life2', 0.0)) if any(g['_spec'].get('clones') for g in gems) else 0.0
    return min(0.5, pack), min(0.5, boss), clones


def guard_worth(gems, N):
    """The same per unit of each mod on the scale of sim_builds.DEF_W (100 = as good as +100% HP), for choosing nodes."""
    out = {}
    for k in ('control', 'boss_control', 'kill_stealth', 'clones', 'clone_life'):
        t = {k: 0.3, 'clone_life2': 0.05} if k == 'clone_life' else {k: 0.3}
        pack, boss, clones = guard(t, gems, N)
        out[k] = 100 * ((pack + boss) / 2 + clones) / 0.3
    return out
