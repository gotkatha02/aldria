# -*- coding: utf-8 -*-
"""Survival check for Aldria monsters: in every dungeon, how much HP each sample build loses in four fights
(a pack, an elite with escorts, the mini-boss and the boss) at normal difficulty, against how fast it kills.

Fight model (simple on purpose: kill time from the build sim, damage taken from monster numbers and defence)
  kill time   pack HP / build pack DPS; elite, mini-boss, boss HP / build single-target DPS
  basic hits  every monster in reach hits every `interval` s while not busy with a skill; FLEE dodges, then
              DEF / MDEF, DR, block; melee monsters reach ranged builds less; minions draw some basic attacks
  skills      telegraphed skills land HIT_TELE of the time; a boss's lethal mechanic is always avoided
  sustain     healing from hits (capped), HP regen, kill heals, the build's own heals, shields and damage cuts
--calibrate   per dungeon and fight: HP of elites, mini-bosses and bosses to KILL_TARGET, then damage to
              SURVIVAL_TARGET (writes design/monsters/calibration.json; run build_monsters.py afterwards)
Writes design/monsters/survival_report.md. Exit code 1 when a fight is outside its target.
usage (repo root):  python3 design/monsters/tools/sim_survival.py [--calibrate]
"""
import os
import statistics as st
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import build_monsters as BM  # noqa: E402
import monster_spec as S  # noqa: E402

PACK_COUNT = {'ฝูง': 8, 'ทั่วไป': 4, 'ถึก': 1, 'ยิงไกล': 2, 'บิน': 4, 'ระเบิด': 4, 'สนับสนุน': 1}
IN_REACH = {'ฝูง': 0.45, 'ทั่วไป': 0.5, 'ถึก': 0.6, 'ยิงไกล': 0.8, 'บิน': 0.6, 'ระเบิด': 0.5, 'สนับสนุน': 0.3}
HIT_TELE = {'pack': 0.40, 'elite': 0.30, 'miniboss': 0.30, 'boss': 0.30}   # share of telegraphed skills that land
REACH_BIG = {'elite': 0.8, 'miniboss': 0.7, 'boss': 0.6}                    # share of basic attacks in reach
MAGIC_ROLES = ('ยิงไกล', 'สนับสนุน')
# how often a monster that fights at arm's length reaches the build: melee builds stand in it, ranged builds keep away
REACH_BY_WEAPON = {**{w: 1.0 for w in BM.ARMOUR_LINE}, 'แส้': 0.75, 'ไม้เชิดหุ่น': 0.75, 'ด้ายเหล็ก': 0.75, 'ลูกซอง': 0.75,
                   **{w: 0.5 for w in ('ธนู', 'หน้าไม้', 'ปืนพกคู่', 'คทา', 'ออร์บ', 'ตะเกียง', 'คัมภีร์', 'กระดิ่งวิญญาณ',
                                       'เครื่องดนตรี', 'คบเพลิง')}}
ENRAGE_AT = 180

# ------------------------------------------------------------------ the build's own heals, shields and damage cuts
import json  # noqa: E402
GEMS = {g['name']: g for g in json.load(open(os.path.join(BM.REPO, 'design', 'skills', 'skills.json'),
                                             encoding='utf-8'))['gems']}
BUILD_GEMS = {b['title']: b['gems'] for b in json.load(open(os.path.join(BM.REPO, 'design', 'build',
                                                                         'sample_builds.json'), encoding='utf-8'))['builds']}
HEAL_EFF = 0.75        # share of an instant heal or a shield that is not wasted (HP already full, shield runs out)
FIELD_STAND = 0.6      # share of a heal field's time the player stands in it during a fight
HITS_PER_S = 2.0       # hits per second for heals on hit
# heals and leech that a gem has only in its text (numbers from the text)
TEXT_SUSTAIN = {
    'ฟันศักดิ์สิทธิ์': dict(onhit=0.03),                     # 1% per hit, at most 3% per second
    'ท่าสวนกลับ': dict(heal_cast=0.05 * 0.5),               # 5% on a successful counter (about every other use)
    'ชักดาบผ่ารอย': dict(hp=0.05),                          # 5% HP shield after every slash
    'ดื่มโลหิต': dict(heal_enemy=0.01),                     # 1% per enemy hit
    'ผลิบานโลหิต': dict(heal_enemy=0.01),
    'ภูตตะเกียง': dict(leech=0.005),                        # 10% of the spirit's damage, about 0.5% leech
    'ธนูใบไม้ทะลวง': dict(leech=0.02),
    'ดาบพายุหมุน': dict(leech=0.02),
    'ฟันเก็บเกี่ยว': dict(leech=0.02),
    'พายุวิญญาณ': dict(leech=0.01),
    'จันทร์สีเลือด': dict(leech=0.01, cost=0.08),           # pays 8% HP per use
}
GROUND_WORDS = ('ใน', 'ใกล้', 'ยืน', 'รัศมี')


def gem_level_at(g, L):
    base = g['gem_level_req']['L1']
    if L < base:
        return 0
    lv = 1
    for n in range(2, 21):
        if base + round((n - 1) * (96 - base) / 19) <= L:
            lv = n
    return lv


def gem_uptime(g, main):
    """Share of the fight a gem's effect is on: main skill always, auras always, else duration / cooldown."""
    if main or not g['cooldown_s']:
        return 1.0
    if g['role_th'] == 'กดค้าง':
        return 0.5
    return min(1.0, (g['duration_s'] or 1.5) / g['cooldown_s'])


def gem_sustain(title, L):
    """Heals (share of max HP per second), shields, damage cuts and leech from the build's gems at level L
    (only the gems it has skill slots for at that level, in the build's order)."""
    out = dict(heal=0.0, less=1.0, hp=1.0, def_mult=1.0, dodge=0.0, kill_heal=0.0, leech=0.0, leech_temp=[],
               onhit=0.0, drain=0.0, heal_enemy=0.0, minion_gems=0, sources=[])
    for i, name in enumerate(BUILD_GEMS[title][:BM._floor_point(L)['slots']]):
        g = GEMS[name]
        lv = gem_level_at(g, L)
        if not lv:
            continue
        cd = g['cooldown_s']
        up = gem_uptime(g, i == 0)
        ground = g['role_th'] in ('พื้นที่ต่อเนื่อง',) or any(w in g['description'] for w in GROUND_WORDS[2:])
        before = {k: (list(v) if isinstance(v, list) else v) for k, v in out.items()}
        if g['role_th'] == 'เรียกมินเนียน':
            out['minion_gems'] += 1
        for e in g.get('effects', []):
            v = (e['L1'] + (e['L20'] - e['L1']) * (lv - 1) / 19) / 100
            lab = e['label']
            if lab in ('ฟื้น HP %', 'ฟื้น HP % ตลอดเวลา') and cd:
                out['heal'] += v / cd * HEAL_EFF
            elif lab.startswith('ฟื้น HP % ต่อวิ'):
                out['heal'] += v * up * (FIELD_STAND if ground or any(w in lab for w in GROUND_WORDS[:2]) else 1.0)
            elif lab == 'โล่ดูดซับ % HP' and cd:
                out['heal'] += v / cd * HEAL_EFF
            elif lab == 'โล่ % HP ทุก 5 วิ':
                out['heal'] += v / 5 * HEAL_EFF * up
            elif lab == 'ฟื้น HP % เมื่อตีโดน':
                out['onhit'] += v * HITS_PER_S * up
            elif lab == 'ฟื้น HP % เมื่อศัตรูตายใกล้ตัว':
                out['kill_heal'] += v
            elif lab == 'ลดดาเมจที่ได้รับ %':
                out['less'] *= 1 - v * up
            elif lab == 'มินเนียนรับดาเมจแทน %':
                out['less'] *= 1 - v
            elif lab == 'DEF %':
                out['def_mult'] *= 1 + v * up
            elif lab == 'DEF % ต่อชั้น':
                out['def_mult'] *= 1 + v * 4            # about 4 of 5 stacks while fighting
            elif lab == 'HP %':
                out['hp'] *= 1 + v * up
            elif lab == 'ดูดเลือด % ของดาเมจ':
                out['leech_temp'].append((v, up))
            elif lab == 'เสีย HP % ต่อวิ':
                out['drain'] += v * up
            elif lab == 'จ่าย HP ปัจจุบัน %' and cd:
                out['drain'] += v * 0.7 / cd            # current HP is about 70% of max on average
            elif lab.startswith('หลบ %') and cd:
                out['dodge'] = 1 - (1 - out['dodge']) * (1 - v * min(1.0, 4 / cd) * 0.7)
        t = TEXT_SUSTAIN.get(name, {})
        if 'onhit' in t:
            out['onhit'] += t['onhit'] * up * 0.8       # hitting 80% of the time
        if 'heal_cast' in t and cd:
            out['heal'] += t['heal_cast'] / cd
        if 'hp' in t:
            out['hp'] *= 1 + t['hp']
        if 'heal_enemy' in t and cd:
            out['heal_enemy'] += t['heal_enemy'] / cd   # x enemies hit
        if 'leech' in t:
            out['leech'] += t['leech'] * up
        if 'cost' in t and cd:
            out['drain'] += t['cost'] * 0.7 / cd        # paid from current HP, about 70% of max on average
        if out != before:
            out['sources'].append(name)
    return out


_FD = {}


def full_defence(b, L):
    """Defence from tree, armour and items (build_monsters.defence) plus the build's own gems."""
    key = (b['title'], L)
    if key not in _FD:
        _FD[key] = _full_defence(b, L)
    return _FD[key]


def _full_defence(b, L):
    d = dict(BM.defence(b, L))
    gs = gem_sustain(b['title'], L)
    d['def_'] *= gs['def_mult']
    d['max_hp'] *= gs['hp']
    d['less'] = gs['less']
    d['dodge_extra'] = gs['dodge']
    d['kill_heal'] += gs['kill_heal']
    d['heal'] = gs['heal'] - gs['drain']          # skill heals and shields minus HP costs, share of max HP per second
    d['leech_perm'] = d['leech'] + gs['leech']
    d['leech_temp'] = gs['leech_temp']
    d['onhit'] = gs['onhit']
    d['heal_enemy'] = gs['heal_enemy']
    d['aggro'] = min(S.MINION_AGGRO[1], S.MINION_AGGRO[0] * gs['minion_gems'])
    d['gem_sources'] = gs['sources']
    return d


def onhit_ps(d, enemies):
    """Healing from hits (leech, heal on hit, heal per enemy hit), share of max HP per second, capped."""
    P = S.PLAYER
    extra = d['onhit'] + d['heal_enemy'] * min(enemies, 6)
    h = min(P['leech_cap'], P['leech_rate'] * d['leech_perm'] + extra)
    for v, up in d['leech_temp']:
        h = up * min(P['leech_cap'], P['leech_rate'] * (d['leech_perm'] + v) + extra) + (1 - up) * h
    return h


def swing_share(mon):
    """Share of the time a monster is free to use its basic attack: every skill takes its warning time + 1 s."""
    busy = sum((sk['tele'] + 1.0) / sk['cd'] for sk in mon['skills'] if sk['cd'])
    return max(0.3, 1.0 - busy)


def incoming(mon, L, d, kind, reach, n=1.0, tele=1.0, weapon=None, kite=1.0):
    """Damage per second one kind of monster deals to the build (after defence), n monsters.
    tele scales the share of telegraphed skills that land (0.5 = a player who dodges well)."""
    hit = BM.unit(L) * mon['dmg_mult']
    magic = mon['role'] in MAGIC_ROLES
    taken = BM.taken_magic(d, L) if magic else BM.taken_phys(d, L)
    dodge = min(S.PLAYER['dodge_cap'], 1 - (1 - BM.dodge(d['flee'], L)) * (1 - d.get('dodge_extra', 0.0)))
    if mon.get('melee', True) and weapon:
        reach *= REACH_BY_WEAPON.get(weapon, 1.0)
    aggro = d.get('aggro', 0.0) * (0.5 if kind in ('miniboss', 'boss') else 1.0)
    dps = hit / mon['interval'] * reach * kite * (1 - aggro) * (1 - dodge) * taken * swing_share(mon)
    for sk in mon['skills']:
        if not sk['dmg'] or not sk['cd']:
            continue
        tk = BM.taken_magic(d, L) if sk['type'] == 'magic' else BM.taken_phys(d, L)
        land = (1 - dodge) if sk['dodge'] else HIT_TELE[kind] * tele
        per_use = hit * sk['dmg']
        if sk['key'] in ('poison_pool', 'spores', 'fire_trail'):
            per_use *= 2.0                     # stand in it about 2 s
        elif sk['key'] == 'whirl':
            per_use *= 6 * 0.5                 # 6 ticks, about half while in reach
        dps += per_use / sk['cd'] * land * tk
    return dps * n * d.get('less', 1.0)


def fight(kind, mons, L, d, b, mods=(), scale=1.0, tele=1.0, power=1.0):
    """One fight. scale multiplies the damage of the fight's own monsters (not an elite's escorts);
    tele < 1 is a player who dodges well: that share of telegraphed hits and 15% fewer basic attacks in reach.
    power multiplies the build's DPS and its HP (better items than the typical ones)."""
    st_dps, pk_dps = BM.player_dps(L, b['title'])
    st_dps, pk_dps = st_dps * power, pk_dps * power
    kite = 1.0 if tele >= 1 else 0.85
    hp_mult = 1.0
    dmg_mult = 1.0
    extra = 0.0
    for m in mods:
        hp_mult *= m.get('hp', 1.0)
        dmg_mult *= m.get('dmg', 1.0) * m.get('atk_speed', 1.0)
        extra += m.get('extra_dps', 0.0)
    inc_other = 0.0
    if kind == 'pack':
        total_hp, inc, kills = 0.0, 0.0, 0
        for mon in mons:
            n = PACK_COUNT[mon['role']]
            hp = BM.numbers_at(mon, L)['hp']
            total_hp += n * hp * (1.5 if any(s['key'] == 'split' for s in mon['skills']) else 1.0)
            kills += n * (3 if any(s['key'] == 'split' for s in mon['skills']) else 1)
            inc += incoming(mon, L, d, 'pack', IN_REACH[mon['role']], n, tele, b['weapon'], kite)
        total_hp *= hp_mult
        inc *= dmg_mult
        t = total_hp / pk_dps
        enemies = sum(PACK_COUNT[m['role']] for m in mons)
    else:
        boss = mons[0]
        hp = BM.numbers_at(boss, L)['hp'] * hp_mult
        t = hp / st_dps
        inc = incoming(boss, L, d, kind, REACH_BIG[kind], tele=tele, weapon=b['weapon'], kite=kite) * dmg_mult
        inc += BM.unit(L) * boss['dmg_mult'] * extra * BM.taken_phys(d, L) * d.get('less', 1.0)
        kills = 0
        enemies = 1
        if kind == 'elite':
            for esc in mons[1:]:
                inc_other += incoming(esc, L, d, 'pack', IN_REACH[esc['role']], 2, tele, b['weapon'], kite) * 0.5
                kills += 2
                enemies += 2
        if kind == 'boss':
            inc *= 1.10                              # its mechanic (see boss notes) adds about 10%
            if t > ENRAGE_AT:
                over = t - ENRAGE_AT
                inc *= (ENRAGE_AT + over * (1.5 + 0.25 * over / 60)) / t
    inc = inc * scale + inc_other
    per_s = onhit_ps(d, enemies) + d['regen'] + d.get('heal', 0.0)
    sustain = per_s * d['max_hp'] * t + d['kill_heal'] * d['max_hp'] * kills
    lost = (inc * t - sustain) / d['max_hp'] / power
    return {'kill_s': t, 'lost': max(0.0, lost), 'in_ps': inc / d['max_hp'], 'heal_ps': per_s}


def avg_mods():
    """One random elite modifier at normal difficulty: the average effect."""
    keys = ('hp', 'dmg', 'atk_speed', 'extra_dps')
    out = {}
    for k in keys:
        vals = [m['sim'].get(k, 1.0 if k != 'extra_dps' else 0.0) for m in S.ELITE_MODS]
        out[k] = st.mean(vals)
    return out


FIGHTS = ('pack', 'elite', 'miniboss', 'boss')


def target(kind, no, table=None):
    lo, hi = (table or S.SURVIVAL_TARGET)[kind]
    return lo + (hi - lo) * (no - 1) / (len(S.DUNGEONS) - 1)


def setups(mons):
    """For every dungeon: the four fights as (kind, monsters, level, extra args)."""
    out = {}
    for dun in S.DUNGEONS:
        sel = [m for m in mons if m['dungeon'] == dun['no']]
        normals = [m for m in sel if m['kind'] == 'normal']
        elite = next(m for m in sel if m['kind'] == 'elite')
        mini = next(m for m in sel if m['kind'] == 'miniboss')
        boss = next(m for m in sel if m['kind'] == 'boss')
        hi = dun['lv'][1]
        sin_mod = S.SIN_MODS[dun['sin']]['sim']
        escort = [m for m in normals if m['role'] != 'ฝูง'][:1]
        out[dun['no']] = {
            'pack': (normals, hi - 1, {}),
            'elite': ([elite] + escort, elite['level'][0], {'mods': (avg_mods(), sin_mod)}),
            'miniboss': ([mini], hi - 1, {}),
            'boss': ([boss], hi, {}),
        }
    return out


def outcomes(setup, kind, scale=1.0, tele=1.0):
    mons, L, kw = setup[kind]
    return [fight(kind, mons, L, full_defence(b, L), b, scale=scale, tele=tele, **kw) for b in BM.SAMPLE]


def run(tele=1.0):
    mons, _ = BM.build()
    res = []
    for no, setup in setups(mons).items():
        per = {k: outcomes(setup, k, tele=tele) for k in FIGHTS}
        for i, b in enumerate(BM.SAMPLE):
            res.append({'dungeon': no, 'build': b['title'], **{k: per[k][i] for k in FIGHTS}})
    return res


def calibrate():
    """Per dungeon and fight: scale HP so the median build kills in the intended time (not packs), then scale damage
    so the median build loses exactly the target share of HP. Fights are done in order (pack first) because the
    elite fight has escorts from the pack. Starts from scratch, so the result depends only on the inputs."""
    cal = {}
    json.dump(cal, open(BM.CAL_PATH, 'w', encoding='utf-8'))
    for kind in FIGHTS:
        for _ in range(2 if kind in S.KILL_TARGET else 0):     # kill time is linear in HP: two passes settle it
            mons, _ = BM.build()
            for no, setup in setups(mons).items():
                t_med = st.median(o['kill_s'] for o in outcomes(setup, kind))
                c = cal.setdefault(str(no), {}).setdefault(kind, {})
                c['hp_k'] = round(c.get('hp_k', 1.0) * target(kind, no, S.KILL_TARGET) / t_med, 4)
            json.dump(cal, open(BM.CAL_PATH, 'w', encoding='utf-8'), ensure_ascii=False, indent=1, sort_keys=True)
        mons, _ = BM.build()
        for no, setup in setups(mons).items():
            tg = target(kind, no)

            def med(x):
                return st.median(o['lost'] for o in outcomes(setup, kind, scale=x))
            lo, hi = 0.0, 1.0
            while med(hi) < tg and hi < 1e4:
                lo, hi = hi, hi * 2
            for _ in range(40):
                mid = (lo + hi) / 2
                if med(mid) < tg:
                    lo = mid
                else:
                    hi = mid
            c = cal.setdefault(str(no), {}).setdefault(kind, {})
            c['k'] = round(c.get('k', 1.0) * (lo + hi) / 2, 4)
            c['median_lost'] = round(tg, 3)
        cal['about'] = ('Per dungeon and fight: hp_k multiplies the HP of that dungeon\'s elite, mini-boss and boss so '
                        'the median sample build kills it in the intended time (monster_spec.KILL_TARGET); k multiplies '
                        'the damage of that dungeon\'s monsters (normal monsters = pack) so the median sample build '
                        'loses the target share of HP (monster_spec.SURVIVAL_TARGET). Written by sim_survival.py '
                        '--calibrate.')
        json.dump(cal, open(BM.CAL_PATH, 'w', encoding='utf-8'), ensure_ascii=False, indent=1, sort_keys=True)


NAMES = {'pack': 'ฝูง', 'elite': 'อีลิท', 'miniboss': 'มินิบอส', 'boss': 'บอส'}


def pct(x):
    return f"{x:.0%}"


def hit_sizes(mons):
    """Hit sizes as a share of the typical player's HP after defence, per dungeon."""
    out = {}
    for dun in S.DUNGEONS:
        row = {}
        for m in (x for x in mons if x['dungeon'] == dun['no']):
            L = m['level'][-1]
            t = BM.typical(L)
            share = BM.unit(L) * m['dmg_mult'] * (1 - BM.cut(t['def_'], L)) * (1 - t['dr']) / t['max_hp']
            big = max([sk['dmg'] for sk in m['skills'] if sk['dmg']], default=0) * share
            k = m['kind']
            if k == 'normal':
                row['normal'] = max(row.get('normal', (0, 0)), (share, big))
            else:
                row[k] = (share, big)
            if any(sk.get('lethal') for sk in m['skills']):
                row['lethal'] = S.LETHAL_SHARE
        out[dun['no']] = row
    return out


def difficulty_table(mons):
    """Last dungeon at level 99 for every difficulty: median HP lost and kill time with typical items, and how much
    more power (DPS and HP together) the median build needs to lose no more than at normal difficulty."""
    setup = setups(mons)[S.DUNGEONS[-1]['no']]
    rows = []
    base = {}
    for dif in S.DIFFICULTY:
        mod = {'hp': dif['hp'], 'dmg': dif['dmg']}
        cells = []
        for kind in ('pack', 'boss'):
            mons_k, _, kw = setup[kind]

            def med(power, key='lost'):
                return st.median(fight(kind, mons_k, 99, full_defence(b, 99), b, mods=(mod,), power=power)[key]
                                 for b in BM.SAMPLE)
            lost, kill = med(1.0), med(1.0, 'kill_s')
            base.setdefault(kind, lost)
            lo, hi = 0.5, 8.0
            for _ in range(40):
                mid = (lo + hi) / 2
                if med(mid) > base[kind] + 1e-6:
                    lo = mid
                else:
                    hi = mid
            cells.append((lost, kill, hi))
        rows.append((dif, cells))
    return rows


def report(res, res_good):
    fails = []
    mons, _ = BM.build()
    P = S.PLAYER
    L = ['# ผลตรวจการรอดของผู้เล่น Aldria', '',
         'ไฟล์นี้สร้างจาก `tools/sim_survival.py` ตรวจว่าบิ้วตัวอย่าง 14 แบบ (ไอเท็ม ต้นไม้ และเจมตามเลเวล) ฆ่ามอนได้ในเวลาที่ตั้งใจ '
         'และเสีย HP เท่าไหร่ในแต่ละดันที่ความยากปกติ ใน 4 การสู้: ฝูงมอนทั่วไป อีลิทกับลูกน้อง มินิบอส และบอส', '',
         '## วิธีคิด', '',
         '- ทุกการสู้เริ่มที่ HP เต็ม เพราะนอกการต่อสู้ (ไม่โดนตี '
         f"{P['ooc_after']} วิ) ฟื้น {P['ooc_regen']:.0%} ต่อวิ",
         '- เวลาฆ่า: HP มอนรวม ÷ DPS ของบิ้ว (ฝูงใช้ DPS แบบฝูง ตัวใหญ่ใช้ DPS เป้าเดียว) จากตัวจำลองบิ้วเต็ม',
         f"- ฝูง: {', '.join(f'{k} {v} ตัว' for k, v in PACK_COUNT.items())} (ตามบทบาทของมอนในดัน) "
         'มอนที่แตกร่างนับ HP เพิ่ม 50%',
         '- ตีปกติของมอนโดนเมื่ออยู่ในระยะ: ฝูงราว 45–60% ของเวลา ยิงไกล 80% อีลิท 80% มินิบอส 70% บอส 60% '
         'มอนประชิดถึงตัวบิ้วระยะไกลแค่ครึ่งเดียว (แส้ ด้าย ลูกซอง 75%) มอนที่กำลังใช้ท่า (เตือน + 1 วิ) ไม่ตีปกติ',
         f"- ท่าที่มีวงเตือนโดนผู้เล่นทั่วไป: ในฝูง {HIT_TELE['pack']:.0%} อีลิท {HIT_TELE['elite']:.0%} "
         f"มินิบอส {HIT_TELE['miniboss']:.0%} บอส {HIT_TELE['boss']:.0%} "
         'ผู้เล่นที่หลบเก่งโดนครึ่งหนึ่งของนี้ และอยู่ในระยะตีปกติน้อยลง 15% ท่าตายของบอสไม่นับ (ต้องหลบตามกลไกเสมอ)',
         '- อีลิทมีม็อดสุ่ม 1 อัน (ค่าเฉลี่ยของทุกม็อด) ม็อดบาปของดัน และลูกน้อง 2 ตัว บอสบวกดาเมจจากกลไกอีก 10% '
         f"และคลั่งหลัง {ENRAGE_AT} วิ",
         f"- มินเนียนดึงการตีปกติไปเจมละ {S.MINION_AGGRO[0]:.0%} (สูงสุด {S.MINION_AGGRO[1]:.0%}) มินิบอสและบอสครึ่งเดียว",
         f"- การฟื้น: ฟื้นจากการตี (ดูดเลือด ฟื้นเมื่อตีโดน ฟื้นต่อศัตรูที่โดน) รวมไม่เกิน {P['leech_cap']:.0%} ต่อวิ "
         'ฟื้น HP ต่อวิ ฟื้นต่อการฆ่า และฮีล โล่ ลดดาเมจ จากเจมของบิ้วเอง (ฮีลทันทีและโล่นับ '
         f"{HEAL_EFF:.0%} ลานฮีลนับเวลายืนในลาน {FIELD_STAND:.0%}) หักค่า HP ที่สกิลเลือดใช้",
         '- เวลาฆ่าของอีลิท มินิบอส บอส ถูกปรับ HP ให้บิ้วค่ากลางฆ่าได้ตามเวลาที่ตั้งใจ: '
         + ' · '.join(f"{NAMES[k]} {S.KILL_TARGET[k][0]} → {S.KILL_TARGET[k][1]} วิ" for k in S.KILL_TARGET),
         '- ดาเมจมอนของแต่ละดันถูกปรับ (แยกฝูง อีลิท มินิบอส บอส) ให้บิ้วค่ากลางเสีย HP ตามเป้า ซึ่งยากขึ้นทีละนิดจากดัน 1 ถึงดัน 7: '
         + ' · '.join(f"{NAMES[k]} {S.SURVIVAL_TARGET[k][0]:.0%} → {S.SURVIVAL_TARGET[k][1]:.0%}" for k in FIGHTS),
         '- บิ้วที่เสียมากที่สุด เมื่อหลบเก่ง ต้องไม่เกิน: '
         + ' · '.join(f"{NAMES[k]} {S.SURVIVAL_WORST[k]:.0%}" for k in FIGHTS), '',
         '## สรุปต่อดัน', '',
         'HP ที่เสียต่อการสู้ 1 ครั้ง: ค่ากลางของบิ้ว (ผู้เล่นทั่วไป) / บิ้วที่เสียมากสุด (ผู้เล่นทั่วไป) / บิ้วที่เสียมากสุด (หลบเก่ง) '
         'และเวลาฆ่าค่ากลาง', '',
         '| ดัน | ฝูง | อีลิท | มินิบอส | บอส |', '|---|---|---|---|---|']
    for dun in S.DUNGEONS:
        rows = [r for r in res if r['dungeon'] == dun['no']]
        good = [r for r in res_good if r['dungeon'] == dun['no']]
        cells = []
        for k in FIGHTS:
            lost = [r[k]['lost'] for r in rows]
            worst_good = max(r[k]['lost'] for r in good)
            kt = st.median(r[k]['kill_s'] for r in rows)
            cells.append(f"{pct(st.median(lost))} / {pct(max(lost))} / {pct(worst_good)} ({kt:.0f} วิ)")
            if worst_good > S.SURVIVAL_WORST[k]:
                who = max(good, key=lambda r: r[k]['lost'])['build']
                fails.append(f"ดัน {dun['no']} {NAMES[k]}: {who} เสีย {worst_good:.0%} แม้หลบเก่ง")
            if abs(st.median(lost) - target(k, dun['no'])) > 0.03:
                fails.append(f"ดัน {dun['no']} {NAMES[k]}: ค่ากลาง {st.median(lost):.0%} ไม่ตรงเป้า (ต้องรัน --calibrate)")
            if k in S.KILL_TARGET and abs(kt / target(k, dun['no'], S.KILL_TARGET) - 1) > 0.05:
                fails.append(f"ดัน {dun['no']} {NAMES[k]}: เวลาฆ่าค่ากลาง {kt:.0f} วิ ไม่ตรงเป้า (ต้องรัน --calibrate)")
        L.append(f"| {dun['no']} {dun['name']} | " + ' | '.join(cells) + ' |')
    L += ['', '## ขนาดการตี', '',
          'ดาเมจต่อครั้งเทียบ HP ของผู้เล่นทั่วไปหลังหักค่าป้องกัน ที่เลเวลของมอน: ตีปกติ / ท่าที่แรงที่สุด '
          '(มอนทั่วไปแสดงตัวที่ตีแรงสุดของดัน)', '',
          '| ดัน | มอนทั่วไป | อีลิท | มินิบอส | บอส | ท่าตายของบอส |', '|---|---|---|---|---|---|']
    for no, row in hit_sizes(mons).items():
        cells = [f"{pct(row[k][0])} / {pct(row[k][1])}" if row[k][1] else pct(row[k][0])
                 for k in ('normal', 'elite', 'miniboss', 'boss')]
        L.append(f"| {no} | " + ' | '.join(cells) + f" | {pct(row['lethal']) if 'lethal' in row else '-'} |")
    L += ['', '## รายบิ้ว: HP ที่เสียกับบอส', '',
          'ผู้เล่นทั่วไป ตัวหนาคือตายถ้าเล่นแบบผู้เล่นทั่วไป วงเล็บคือเมื่อหลบเก่ง', '',
          '| บิ้ว | ' + ' | '.join(f"ดัน {d['no']}" for d in S.DUNGEONS) + ' |', '|---|' + '---|' * len(S.DUNGEONS)]
    for b in BM.SAMPLE:
        cells = []
        for dun in S.DUNGEONS:
            r = next(x for x in res if x['dungeon'] == dun['no'] and x['build'] == b['title'])['boss']['lost']
            g = next(x for x in res_good if x['dungeon'] == dun['no'] and x['build'] == b['title'])['boss']['lost']
            cells.append(pct(r) if r < 1 else f"**{pct(r)}** ({pct(g)})")
        L.append(f"| {b['title']} | " + ' | '.join(cells) + ' |')
    L += ['', '## การฟื้นและการป้องกันจากเจมของบิ้ว (เลเวล 99)', '',
          '| บิ้ว | ฟื้นจากการตี/วิ (เพดาน) | ฮีลและโล่/วิ | ดาเมจที่รับ | มินเนียนดึงการตี | มาจาก |', '|---|---|---|---|---|---|']
    for b in BM.SAMPLE:
        d = full_defence(b, 99)
        L.append(f"| {b['title']} | {onhit_ps(d, 1):.1%} | {d['heal']:+.1%} | ×{d['less']:.2f} | {d['aggro']:.0%} | "
                 f"{', '.join(d['gem_sources']) or '-'} |")
    L += ['', '## ความยากสูง', '',
          'ดัน 7 ที่เลเวล 99 ค่ากลางของบิ้วที่ใส่ไอเท็มทั่วไป (ยังไม่ตีบวก ไม่มีค่ายิ่งใหญ่): HP ที่เสีย (เวลาฆ่า) '
          'และพลังที่ต้องเพิ่ม (DPS และ HP คูณเท่ากัน) เพื่อให้เสียไม่เกินความยากปกติ ซึ่งได้จากตีบวก ค่ายิ่งใหญ่ '
          'และค่าสุ่มที่ดีกว่า', '',
          '| ความยาก | HP มอน | ดาเมจมอน | ฝูง | บอส | พลังที่ต้องเพิ่ม (ฝูง / บอส) |', '|---|---|---|---|---|---|']
    for dif, cells in difficulty_table(mons):
        L.append(f"| {dif['name']} | ×{dif['hp']:g} | ×{dif['dmg']:g} | "
                 + ' | '.join(f"{pct(a)} ({b:.0f} วิ)" for a, b, _ in cells)
                 + f" | ×{cells[0][2]:.2f} / ×{cells[1][2]:.2f} |")
    L += ['', '## ข้อจำกัด', '',
          '- ไม่จำลองการเดินจริง ใช้สัดส่วนเวลาที่อยู่ในระยะตีและสัดส่วนท่าที่หลบไม่ทันแทน',
          '- ไม่นับร่างตื่น พลังป้องกันในไอเท็มนอกจากหินผากับอัศวินจันทรา และการเลือกค่าป้องกันตามบอส บิ้วที่ใส่ของป้องกันจริงจะรอดดีกว่านี้',
          '- ฝูงคิดเป็นการสู้ทีละฝูง ถ้าดึงหลายฝูงพร้อมกันจะเสียมากกว่านี้ตามจำนวน',
          '- ค่าทั้งหมดเป็นค่าตั้งต้น ต้องวัดใหม่เมื่อมีเกมจริง']
    open(os.path.join(BM.MON_DIR, 'survival_report.md'), 'w', encoding='utf-8').write('\n'.join(L) + '\n')
    return fails


def main():
    if '--calibrate' in sys.argv or not os.path.exists(BM.CAL_PATH):
        calibrate()
        print('calibration written:', BM.CAL_PATH)
    res = run()
    res_good = run(tele=0.5)
    fails = report(res, res_good)
    for dun in S.DUNGEONS:
        rows = [r for r in res if r['dungeon'] == dun['no']]
        good = [r for r in res_good if r['dungeon'] == dun['no']]
        print(dun['no'], dun['name'], ' | '.join(
            f"{k} {st.median(r[k]['lost'] for r in rows):.0%}/{max(r[k]['lost'] for r in rows):.0%}/"
            f"{max(r[k]['lost'] for r in good):.0%} {st.median(r[k]['kill_s'] for r in rows):.0f}s" for k in FIGHTS))
    if fails:
        print('FAIL', fails)
        sys.exit(1)
    print('all checks passed')


if __name__ == '__main__':
    main()
