# -*- coding: utf-8 -*-
"""Build Aldria monsters: HP and damage of every monster, elite modifier, boss and level from monster_spec.py.

Inputs
  design/build/level_curve.json   player power and passive-tree defence by level (written by sim_builds.py)
  design/items/items.json         affix values (defence on armour)
  NightCamp_World.json            monsters (HP / ATK ratio, element table), set pieces (armour base stats)
Player defence of every sample build at every level = base + armour from the data + defence affixes + two defence
powers + passive tree. The damage unit U(L) makes one basic hit of an ordinary monster take HIT_SHARE of the
typical (median) build's HP after its DEF and damage reduction.

Writes design/monsters/monsters.json, monsters.csv and the tables in design/monsters/README.md.
usage (repo root):  python3 design/monsters/tools/build_monsters.py
"""
import csv
import functools
import json
import math
import os
import re
import statistics as st
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
MON_DIR = os.path.dirname(HERE)
REPO = os.path.dirname(os.path.dirname(MON_DIR))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(REPO, 'design', 'skills', 'tools'))
import monster_spec as S  # noqa: E402

CURVE = json.load(open(os.path.join(REPO, 'design', 'build', 'level_curve.json'), encoding='utf-8'))['levels']
ITEMS = json.load(open(os.path.join(REPO, 'design', 'items', 'items.json'), encoding='utf-8'))
WORLD = json.load(open(os.path.join(REPO, 'NightCamp_World.json'), encoding='utf-8'))
AFF = {a['key']: a for a in ITEMS['affixes']}
PWR = {p['name']: p for p in ITEMS['legendary_powers']}
DATA_MON = {m['ชื่อ']: m for m in WORLD['Monsters']}
ELEM_TABLE = {e['มอนสเตอร์']: e for e in WORLD['Elements']}
LEVELS = list(range(1, 100))
P = S.PLAYER
CAL_PATH = os.path.join(MON_DIR, 'calibration.json')
KIND_FIGHT = {'normal': 'pack', 'elite': 'elite', 'miniboss': 'miniboss', 'boss': 'boss'}


def load_cal():
    if os.path.exists(CAL_PATH):
        return json.load(open(CAL_PATH, encoding='utf-8'))
    return {}


def cal_k(dungeon, kind, cal=None, key='k'):
    cal = load_cal() if cal is None else cal
    return cal.get(str(dungeon), {}).get(KIND_FIGHT[kind], {}).get(key, 1.0)

# ------------------------------------------------------------------ player power by level (from the build sim)
CL = [c['lv'] for c in CURVE]


def _interp(L, get, log=True):
    """Value at level L between the curve points (log-linear for things that grow fast)."""
    if L <= CL[0]:
        return get(CURVE[0])
    for a, b in zip(CURVE, CURVE[1:]):
        if a['lv'] <= L <= b['lv']:
            t = (L - a['lv']) / (b['lv'] - a['lv'])
            va, vb = get(a), get(b)
            if log and va > 0 and vb > 0:
                return math.exp(math.log(va) + t * (math.log(vb) - math.log(va)))
            return va + t * (vb - va)
    return get(CURVE[-1])


def _floor_point(L):
    pts = [c for c in CURVE if c['lv'] <= L]
    return pts[-1] if pts else CURVE[0]


@functools.lru_cache(maxsize=None)
def rec_hp(L):
    """Recommended HP by monster type, never below the level before (a higher level is never weaker)."""
    hp = {k: _interp(L, lambda c, k=k: c['recommended_hp'][k]) for k in ('normal', 'elite', 'miniboss', 'boss')}
    if L > 1:
        hp = {k: max(v, rec_hp(L - 1)[k]) for k, v in hp.items()}
    return hp


@functools.lru_cache(maxsize=None)
def player_dps(L, title):
    """Main-skill DPS x the build's multiples (single target, pack) in game numbers."""
    def get(c, key):
        b = next(x for x in c['builds'] if x['title'] == title)
        return c['main_dps'] * b[key]
    return _interp(L, lambda c: get(c, 'build_st')), _interp(L, lambda c: get(c, 'build_pk'))


# ------------------------------------------------------------------ armour from the data
ARMOUR_LINE = {}
for w in ('ดาบใหญ่', 'หอกยาว', 'ขวาน', 'ขวานยักษ์', 'ค้อนยักษ์', 'กระบอง', 'ดาบ', 'หอก', 'เคียวใหญ่', 'สนับมือ', 'ดาวยักษ์'):
    ARMOUR_LINE[w] = 'เกราะหนัก'
for w in ('มีดคู่', 'กรงเล็บ', 'ดาบคู่', 'เคียวคู่', 'แส้', 'ไม้เชิดหุ่น', 'ด้ายเหล็ก', 'ไม้พลอง'):
    ARMOUR_LINE[w] = 'หนังเบา'
for w in ('ธนู', 'หน้าไม้', 'ปืนพกคู่', 'ลูกซอง'):
    ARMOUR_LINE[w] = 'พราน'
for w in ('คทา', 'ออร์บ', 'ตะเกียง', 'คัมภีร์', 'กระดิ่งวิญญาณ', 'เครื่องดนตรี', 'คบเพลิง'):
    ARMOUR_LINE[w] = 'ผ้าเวท'
SHIELD_WEAPONS = ('ดาบ', 'ขวาน', 'กระบอง', 'หอก')
STAT_KEYS = {'DEF': 'def', 'MDEF': 'mdef', 'HP': 'hp_flat', 'FLEE': 'flee', 'HIT': 'hit', 'VIT': 'vit', 'AGI': 'agi',
             'DEX': 'dex', 'INT': 'int', 'SP': 'sp_flat', 'คริ': 'crit', 'ความเร็ว': 'move'}


def _parse_part(text):
    out = {}
    for seg in text.split('·')[1:]:
        m = re.match(r'\s*(.+?)\s*\+([\d.]+)%?\s*$', seg)
        if m and m.group(1) in STAT_KEYS:
            out[STAT_KEYS[m.group(1)]] = out.get(STAT_KEYS[m.group(1)], 0) + float(m.group(2))
    return out


SETS_BY_LINE = {}
for s_ in WORLD['Sets']:
    if s_['สาย'] in ('เกราะหนัก', 'หนังเบา', 'ผ้าเวท', 'พราน'):
        parts = [_parse_part(p['ค่า']) for p in WORLD['Parts'] if p['เซ็ต'] == s_['เซ็ต']]
        tot = {}
        for d in parts:
            for k, v in d.items():
                tot[k] = tot.get(k, 0) + v
        SETS_BY_LINE.setdefault(s_['สาย'], []).append((s_['เลเวล'], tot))
for v in SETS_BY_LINE.values():
    v.sort(key=lambda x: x[0])


def armour_at(line, L):
    """Base stats of shirt + pants + accessory of the best set of that line the player can wear at level L."""
    got = [t for lv, t in SETS_BY_LINE[line] if lv <= L]
    return dict(got[-1]) if got else {}


# ------------------------------------------------------------------ player defence of one build at level L
def k_affixes(L):
    return 1 if L < 25 else (2 if L < 60 else 3)


def affix_val(key, L):
    a = AFF[key]
    q = 0.85 + 0.15 * min(1.0, L / 96)
    return (a['lv1'] + (a['lv99'] - a['lv1']) * (min(99, L) - 1) / 98) * q


def tier(L):
    return 0 if L < 35 else (1 if L < 70 else 2)


def defence(build, L):
    tree = _floor_point(L)['builds']
    tree = next(x for x in tree if x['title'] == build['title'])['tree_defence']
    line = ARMOUR_LINE.get(build['weapon'], 'เกราะหนัก')
    arm = armour_at(line, L)
    k = k_affixes(L)
    d = dict(hp_pct=tree['hp'], def_=tree['def'] + arm.get('def', 0), mdef=tree['mdef'] + arm.get('mdef', 0),
             flee=tree['flee'] + arm.get('flee', 0) + 2 * arm.get('agi', 0), hit=arm.get('hit', 0) + 2 * arm.get('dex', 0),
             res=tree['res'], dr=tree['dr'], leech=tree['leech'], regen=tree['regen_hp'], block=0.0,
             hp_flat=arm.get('hp_flat', 0), kill_heal=0.0)
    d['hp_pct'] += arm.get('vit', 0) / 100
    # helmet and (one-hand melee) shield
    d['def_'] += 2 + L / 6
    d['mdef'] += 1 + L / 8
    if build['weapon'] in SHIELD_WEAPONS:
        d['def_'] += 4 + L / 4
        d['block'] += 0.10
    # defence affixes: shirt hp/def/mdef, pants hp/def/dr, helmet (first affix is for SP or cooldown) hp/def;
    # light armour and ranger lines roll FLEE where heavy armour and cloth roll DEF (helmets have no FLEE)
    ev = 'flee' if line in ('หนังเบา', 'พราน') else 'def'
    for keys, n in ((['hp', ev, 'mdef'], k), (['hp', ev, 'dr'], k), (['hp', 'def'], k - 1)):
        for key in keys[:n]:
            v = affix_val(key, L)
            if key == 'hp':
                d['hp_pct'] += v / 100
            elif key == 'def':
                d['def_'] += v
            elif key == 'flee':
                d['flee'] += v
            elif key == 'mdef':
                d['mdef'] += v
            elif key == 'dr':
                d['dr'] += v / 100
    # defence powers on shirt and pants (typical player)
    if L >= 45:
        d['dr'] += PWR['หินผา']['tiers'][tier(L)]['params']['x']
    if L >= 60:
        d['hp_pct'] += PWR['อัศวินจันทรา']['tiers'][tier(L)]['params']['x']
        d['regen'] += 0.005
    # sin powers that keep you alive
    if build['sin'] == 'โลภ':
        d['leech'] += 0.01
    if build['sin'] == 'ตะกละ':
        d['kill_heal'] += 0.01
    hp_base = P['hp_base'][0] + P['hp_base'][1] * L
    d['max_hp'] = (hp_base + d['hp_flat']) * (1 + d['hp_pct'])
    d['dr'] = min(d['dr'], P['dr_cap'])
    d['block'] = min(d['block'], P['block_cap'])
    d['leech_hps'] = min(P['leech_rate'] * d['leech'], P['leech_cap'])     # share of max HP per second while hitting
    return d


def cut(D, Lm):
    return min(P['def_cap'], D / (D + P['def_k'][0] * Lm + P['def_k'][1]))


def dodge(flee, Lm):
    return min(P['dodge_cap'], flee / (flee + P['flee_k'] * Lm)) if flee > 0 else 0.0


def taken_phys(d, Lm):
    """Share of a physical hit that lands as damage (DEF, DR, block)."""
    blk = 1 - d['block'] * P['block_cut']
    return (1 - cut(d['def_'], Lm)) * (1 - d['dr']) * blk


def taken_magic(d, Lm, res=None):
    blk = 1 - d['block'] * P['block_cut']
    r = min(P['res_cap'], d['res'] if res is None else res)
    return (1 - cut(d['mdef'], Lm)) * (1 - r) * (1 - d['dr']) * blk


SAMPLE = [{'title': b['title'], 'sin': b['sin'], 'weapon': b['weapon']} for b in CURVE[-1]['builds']]


@functools.lru_cache(maxsize=None)
def unit(L):
    """Damage unit U(L): one basic hit of an ordinary monster = HIT_SHARE of the typical build's HP after DEF and DR."""
    vals = []
    for b in SAMPLE:
        d = defence(b, L)
        vals.append(S.HIT_SHARE * d['max_hp'] / ((1 - cut(d['def_'], L)) * (1 - d['dr'])))
    return max(st.median(vals), unit(L - 1)) if L > 1 else st.median(vals)   # never below the level before


def typical(L):
    ds = [defence(b, L) for b in SAMPLE]
    return {k: st.median(d[k] for d in ds) for k in ('max_hp', 'def_', 'mdef', 'flee', 'dr', 'res', 'leech_hps', 'regen')}


# ------------------------------------------------------------------ monsters
DATA_ELEM_TO_TAG = {'ไม่มีธาตุ': 'กายภาพ', 'น้ำ': 'น้ำ', 'ดิน': 'ดิน', 'ไฟ': 'ไฟ', 'ลม': 'ลม', 'พิษ': 'พิษ',
                    'ศักดิ์สิทธิ์': 'แสง', 'มืด': 'มืด'}
NORMALS = [m for m in WORLD['Monsters'] if m['กลุ่ม'] == 'ทั่วไป' and isinstance(m['HP'], (int, float))]


def _atk_mid(m):
    a = str(m.get('ATK') or '')
    nums = [float(x) for x in re.findall(r'[\d.]+', a)]
    return sum(nums) / len(nums) if nums else None


def data_ratio(name):
    """HP and ATK of the data monster against ordinary data monsters of about the same level."""
    m = DATA_MON.get(name.split(' + ')[0])
    if not m or not isinstance(m.get('HP'), (int, float)) or m['กลุ่ม'] != 'ทั่วไป':
        return 1.0, 1.0
    lv = m['Lvอ้างอิง']
    near = [x for x in NORMALS if abs(x['Lvอ้างอิง'] - lv) <= 5]
    hp = m['HP'] / st.median(x['HP'] for x in near)
    atks = [_atk_mid(x) for x in near if _atk_mid(x)]
    atk = (_atk_mid(m) or st.median(atks)) / st.median(atks)
    return hp, atk


def clip(x, lo, hi):
    return max(lo, min(hi, x))


def element_mods(source, boss=False):
    """Damage the monster takes from each player element, from the data's element table, softened to 75-125%."""
    e = ELEM_TABLE.get(source.split(' + ')[0].split(' (')[0])
    if not e:
        return {}
    out = {}
    for col, tag in DATA_ELEM_TO_TAG.items():
        v = e.get(col)
        if v is None:
            continue
        f = clip(1 + (v - 100) / 100 * 0.5, 0.75, 1.25)
        if boss:
            f = 1 + (f - 1) / 2
        if abs(f - 1) >= 0.05:
            out[tag] = round(f, 2)
    return out


def monster_level(m, dun):
    lo, hi = dun['lv']
    return {'normal': (lo, hi), 'elite': (round(lo + 0.6 * (hi - lo)),) * 2,
            'miniboss': (hi - 1,) * 2, 'boss': (hi,) * 2}[m['kind']]


def build_monster(m):
    dun = next(d for d in S.DUNGEONS if d['no'] == m['dungeon'])
    role = S.ROLES[m['role']]
    hp_r, atk_r = data_ratio(m['source'])
    if m['kind'] == 'normal':
        hp_mult = role['hp'] * clip(hp_r, 0.7, 1.4) ** 0.5
        dmg_mult = role['dmg'] * clip(atk_r, 0.8, 1.25) ** 0.5
        interval = role['interval']
        speed = role['speed']
    else:
        km = S.KIND_MULT[m['kind']]
        hp_mult = {'ถึก': 1.3, 'สนับสนุน': 0.9, 'ยิงไกล': 0.85, 'ฝูง': 0.8, 'ระเบิด': 0.8}.get(m['role'], 1.0)
        dmg_mult = km['dmg'] * {'ถึก': 1.15, 'สนับสนุน': 0.85, 'ยิงไกล': 0.95}.get(m['role'], 1.0)
        interval = km['interval'] * (1.25 if m['role'] == 'ถึก' else 1.0)
        speed = km['speed'] * role['speed']
    lv = monster_level(m, dun)
    kc = cal_k(m['dungeon'], m['kind'])
    dmg_mult *= kc
    hk = cal_k(m['dungeon'], m['kind'], key='hp_k') if m['kind'] != 'normal' else 1.0
    hp_mult *= hk
    skills = [dict(S.SKILLS[key]) for key in m['skills']]
    for sk in skills:
        sk['text'] = sk['text'].replace('{tele}', f"{sk['tele']:g}").replace('{dmg}', f"{sk['dmg']:g}")
    melee = m['role'] not in ('ยิงไกล', 'สนับสนุน')
    if m['kind'] == 'boss':
        bs = S.BOSSES[m['name']]
        melee = bs['melee']
        for name, card, tele, cd, dmg, area, eff in bs['attacks']:
            if tele == 0:
                interval = cd
                continue
            lethal = dmg == 'ตาย'
            skills.append(dict(key='boss:' + name, card=card, name=name, cd=cd, tele=tele, dmg=0 if lethal else dmg,
                               lethal=lethal, area=area, dodge=False, status=None,
                               type='magic' if m['element'] not in ('ดิน', 'ไม่มีธาตุ') else 'phys',
                               text=f"{area} เตือน {tele:g} วิ " + ('ท่าตาย' if lethal else f"×{dmg:g}")
                               + (f" {eff}" if eff else '')))
    return dict(dungeon=m['dungeon'], dungeon_name=dun['name'], sin=dun['sin'], kind=m['kind'], name=m['name'],
                source=m['source'], role=m['role'], element=m['element'], look=m['look'], status=m['status'],
                note=m['note'], level=lv, hp_mult=round(hp_mult, 3), dmg_mult=round(dmg_mult, 3), melee=melee,
                interval=round(interval, 2), speed=round(speed, 2), pack=role['pack'] if m['kind'] == 'normal' else None,
                dungeon_scale=round(kc, 3), dungeon_hp_scale=round(hk, 3),
                data_hp_ratio=round(hp_r, 2), data_atk_ratio=round(atk_r, 2),
                takes_from_element=element_mods(m['source'], m['kind'] == 'boss'), skills=skills)


def numbers_at(mon, L):
    """HP and damage of one monster at level L (normal difficulty)."""
    h = rec_hp(L)
    base = {'normal': h['normal'], 'elite': h['elite'], 'miniboss': h['miniboss'], 'boss': h['boss']}[mon['kind']]
    hp = base * mon['hp_mult']
    hit = unit(L) * mon['dmg_mult']
    lethal = unit(L) * S.LETHAL_SHARE / S.HIT_SHARE
    return {'level': L, 'hp': round(hp), 'basic_hit': round(hit, 1),
            'skills': {sk['key']: round(lethal if sk.get('lethal') else hit * sk['dmg'], 1)
                       for sk in mon['skills'] if sk['dmg'] or sk.get('lethal')}}


def build():
    mons = [build_monster(m) for m in S.MONSTERS]
    for mon in mons:
        lo, hi = mon['level']
        mon['at'] = [numbers_at(mon, lo)] + ([numbers_at(mon, hi)] if hi != lo else [])
    levels = []
    for L in LEVELS:
        h = rec_hp(L)
        t = typical(L)
        levels.append({'lv': L, 'hp': {k: round(v) for k, v in h.items()}, 'damage_unit': round(unit(L), 1),
                       'typical_player': {k: round(v, 3) for k, v in t.items()}})
    return mons, levels


# ------------------------------------------------------------------ outputs
def write(mons, levels):
    meta = {
        'version': 1,
        'about': 'Aldria monsters from design/monsters/tools/monster_spec.py; HP and damage follow the player power '
                 'curve (design/build/level_curve.json). Damage numbers are before the player\'s defence.',
        'rules': {
            'player_hp': f"HP = {P['hp_base'][0]} + {P['hp_base'][1]} x level, + flat HP from items, x (1 + HP%)",
            'def': f"DEF cuts physical hits by DEF / (DEF + {P['def_k'][0]} x monster level + {P['def_k'][1]}) "
                   f"(max {P['def_cap']:.0%}); MDEF the same for magic hits",
            'dodge': f"FLEE / (FLEE + {P['flee_k']} x monster level) (max {P['dodge_cap']:.0%}), "
                     'only basic attacks and untelegraphed skills',
            'block': f"shield block chance (max {P['block_cap']:.0%}) cuts the hit by {P['block_cut']:.0%}",
            'resistance': f"elemental resistance after MDEF, max {P['res_cap']:.0%}",
            'damage_reduction': f"all 'damage taken -X%' add up, max {P['dr_cap']:.0%}",
            'leech': f"leech X% of damage heals at most {P['leech_rate']:g} x X% of max HP per second; all healing "
                     f"from hits (leech, heal on hit, heal per enemy hit) together never more than {P['leech_cap']:.0%}",
            'minion_aggro': f"each minion skill draws {S.MINION_AGGRO[0]:.0%} of normal and elite basic attacks "
                            f"(max {S.MINION_AGGRO[1]:.0%}); mini-bosses and bosses half as much",
            'lethal': f"a boss's lethal mechanic hits for {S.LETHAL_SHARE:.0%} of the typical player's HP after DEF "
                      'and damage reduction; not changed by calibration',
            'hit': f"evasive monsters dodge D x {P['hit_k']} / ({P['hit_k']} + HIT)",
            'damage_unit': f'one basic hit of an ordinary monster = {S.HIT_SHARE:.0%} of the typical player\'s HP after '
                           'DEF and damage reduction (damage_unit by level)',
            'monster_hp': 'HP = recommended HP of the type at that level (build_report) x hp_mult',
            'monster_damage': 'basic hit = damage_unit x dmg_mult; skill = basic hit x skill dmg; dmg_mult includes '
                              'dungeon_scale (design/monsters/calibration.json)',
            'element': 'damage taken by element from the data table softened to 75-125% (bosses 87.5-112.5%)',
        },
        'player_status': [{'name': a, 'effect': b} for a, b in S.PLAYER_STATUS],
        'roles': S.ROLES, 'skills': S.SKILLS, 'dungeons': S.DUNGEONS, 'monsters': mons,
        'elite_mods': S.ELITE_MODS, 'sin_mods': S.SIN_MODS, 'bosses': S.BOSSES, 'boss_rules': S.BOSS_RULES,
        'difficulty': S.DIFFICULTY, 'meteor_pit': S.PIT, 'levels': levels,
    }
    json.dump(meta, open(os.path.join(MON_DIR, 'monsters.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    with open(os.path.join(MON_DIR, 'monsters.csv'), 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.writer(f)
        w.writerow(['dungeon', 'sin', 'kind', 'name', 'source', 'role', 'element', 'look', 'level', 'hp_mult', 'dmg_mult',
                    'attack_every_s', 'speed', 'hp_at_level', 'basic_hit_at_level', 'skills', 'status'])
        for m in mons:
            a = m['at'][-1]
            w.writerow([m['dungeon_name'], m['sin'], m['kind'], m['name'], m['source'], m['role'], m['element'], m['look'],
                        '–'.join(str(x) for x in sorted(set(m['level']))), m['hp_mult'], m['dmg_mult'], m['interval'],
                        m['speed'], a['hp'], a['basic_hit'], ' / '.join(s['name'] for s in m['skills']), m['status'] or ''])


KIND_TH = {'normal': 'มอนทั่วไป', 'elite': 'อีลิท', 'miniboss': 'มินิบอส', 'boss': 'บอส'}


def fmt_n(x):
    return f'{x:,.0f}' if x >= 100 else f'{x:.1f}'.rstrip('0').rstrip('.')


def md_tables(mons, levels):
    cal = load_cal()
    T = []
    # ---- player defence
    T += ['## สูตรป้องกันของผู้เล่น', '',
          '| ค่า | สูตร |', '|---|---|',
          f"| HP | {P['hp_base'][0]} + {P['hp_base'][1]} × เลเวล + HP จากของ แล้ว × (1 + HP%) |",
          f"| DEF | ลดดาเมจกายภาพ DEF ÷ (DEF + {P['def_k'][0]} × เลเวลมอน + {P['def_k'][1]}) สูงสุด {P['def_cap']:.0%} |",
          f"| MDEF | เหมือน DEF แต่ลดดาเมจเวท (ท่าธาตุ ยิงไกล ร่าย) |",
          f"| FLEE | หลบตีปกติและท่าที่ไม่มีวงเตือน FLEE ÷ (FLEE + {P['flee_k']:g} × เลเวลมอน) สูงสุด {P['dodge_cap']:.0%} "
          'ท่าที่มีวงเตือนหลบด้วย FLEE ไม่ได้ |',
          f"| HIT | มอนที่หลบได้ (ม็อดว่องไว) หลบ D × {P['hit_k']} ÷ ({P['hit_k']} + HIT) |",
          f"| บล็อก | โล่บล็อกได้ ดาเมจครั้งนั้น −{P['block_cut']:.0%} โอกาสบล็อกสูงสุด {P['block_cap']:.0%} |",
          f"| ต้านธาตุ | หักหลัง MDEF สูงสุด {P['res_cap']:.0%} |",
          f"| ดาเมจที่รับ −X% | ทุกแหล่งบวกกัน สูงสุด {P['dr_cap']:.0%} |",
          f"| ดูดเลือด X% | ฟื้นได้สูงสุด {'' if P['leech_rate'] == 1 else format(P['leech_rate'], 'g') + ' × '}X% ของ HP สูงสุดต่อวิ การฟื้นจากการตีทุกแบบ (ดูดเลือด "
          f"ฟื้นเมื่อตีโดน ฟื้นต่อศัตรูที่โดน) รวมกันไม่เกิน {P['leech_cap']:.0%} ต่อวิ |",
          f"| ฟื้นนอกการต่อสู้ | ไม่โดนตี {P['ooc_after']} วิ ฟื้น {P['ooc_regen']:.0%} ของ HP สูงสุดต่อวิ |",
          f"| มินเนียน | เจมเรียกมินเนียนอันละดึงการตีปกติของมอนทั่วไปและอีลิทไป {S.MINION_AGGRO[0]:.0%} "
          f"(สูงสุด {S.MINION_AGGRO[1]:.0%}) มินิบอสและบอสครึ่งเดียว |", '']
    T += ['### สถานะที่มอนใส่ผู้เล่น', '', '| สถานะ | ผล |', '|---|---|']
    T += [f"| {a} | {b} |" for a, b in S.PLAYER_STATUS]
    # ---- calibration per dungeon
    T += ['', '## ดาเมจและ HP รายดัน', '',
          f"ดาเมจตีปกติของมอนทั่วไป 1 ครั้ง (หน่วยดาเมจ) ทำให้ผู้เล่นทั่วไปเสีย {S.HIT_SHARE:.0%} ของ HP หลังหักค่าป้องกัน "
          'มอนแต่ละตัวคูณจากหน่วยนี้ แล้วคูณตัวปรับรายดัน (แยกฝูง อีลิท มินิบอส บอส) ที่ได้จาก `tools/sim_survival.py --calibrate` '
          'ให้บิ้วค่ากลางเสีย HP และฆ่าได้ในเวลาตามเป้า', '',
          '| ดัน | ดาเมจ ฝูง | อีลิท | มินิบอส | บอส | HP อีลิท | มินิบอส | บอส | เป้าเสีย HP (ฝูง/อีลิท/มินิ/บอส) | เป้าเวลาฆ่า (อีลิท/มินิ/บอส) |',
          '|---|---|---|---|---|---|---|---|---|---|']
    nd = len(S.DUNGEONS)
    for d in S.DUNGEONS:
        c = cal.get(str(d['no']), {})
        f = (d['no'] - 1) / (nd - 1)
        lost = ' / '.join(f"{lo + (hi - lo) * f:.0%}" for lo, hi in S.SURVIVAL_TARGET.values())
        kill = ' / '.join(f"{lo + (hi - lo) * f:.0f}" for lo, hi in S.KILL_TARGET.values())
        T.append(f"| {d['no']} {d['name']} | " + ' | '.join(f"×{c.get(k, {}).get('k', 1):.2f}" for k in
                                                            ('pack', 'elite', 'miniboss', 'boss'))
                 + ' | ' + ' | '.join(f"×{c.get(k, {}).get('hp_k', 1):.2f}" for k in ('elite', 'miniboss', 'boss'))
                 + f" | {lost} | {kill} วิ |")
    T += ['', 'ตัวปรับต่างกันมากระหว่างดัน เพราะบทบาทของมอนในดัน (เช่น ดัน 5 มีหุ่นระเบิดและหุ่นซ่อมที่ตีเบา) '
          'ความเร็วฆ่าและการฟื้นของผู้เล่นที่เลเวลนั้น ตัวปรับ HP คูณ HP แนะนำของประเภทนั้น']
    # ---- roles and skills
    T += ['', '## บทบาทของมอนทั่วไป', '',
          '| บทบาท | HP | ดาเมจ | ตีทุก (วิ) | ความเร็ว | ฝูงละ | ลักษณะ |', '|---|---|---|---|---|---|---|']
    for k, r in S.ROLES.items():
        T.append(f"| {k} | ×{r['hp']:g} | ×{r['dmg']:g} | {r['interval']:g} | ×{r['speed']:g} | {r['pack'][0]}–{r['pack'][1]} | {r['text']} |")
    T += ['', 'อีลิท มินิบอส และบอสใช้ HP จากตาราง HP ของตัวเอง ดาเมจตีปกติ: '
          + ' · '.join(f"{KIND_TH[k]} ×{v['dmg']:g}" for k, v in S.KIND_MULT.items()), '',
          '## คลังท่ามอน', '',
          'ท่าแปลงมาจากการ์ดท่าในข้อมูล ×N คือคูณดาเมจตีปกติของตัวที่ใช้ ท่าที่ไม่มีเวลาเตือน FLEE หลบได้', '',
          '| ท่า | การ์ดในข้อมูล | คูลดาวน์ (วิ) | เตือน (วิ) | ดาเมจ | พื้นที่ | ชนิด | ผล |', '|---|---|---|---|---|---|---|---|']
    for sk in S.SKILLS.values():
        txt = sk['text'].replace('{tele}', f"{sk['tele']:g}").replace('{dmg}', f"{sk['dmg']:g}")
        T.append(f"| {sk['name']} | {sk['card']} | {sk['cd']:g} | {sk['tele']:g} | ×{sk['dmg']:g} | {sk['area']} | "
                 f"{'เวท' if sk['type'] == 'magic' else 'กายภาพ'} | {txt} |")
    # ---- numbers by level and rosters
    T += ['', '## ตัวเลขตามเลเวล', '',
          'HP ของมอนแต่ละประเภทก่อนตัวปรับรายดัน และหน่วยดาเมจ (ตีปกติของมอนทั่วไป 1 ครั้ง ก่อนหักค่าป้องกัน) '
          'ผู้เล่นทั่วไปคือค่ากลางของบิ้วตัวอย่าง 14 แบบ ทั้งสองค่าไม่ลดลงเมื่อเลเวลสูงขึ้น '
          '(เลเวลที่พลังผู้เล่นตกเล็กน้อยใช้ค่าของเลเวลก่อนหน้า)', '',
          '| เลเวล | HP มอนทั่วไป | อีลิท | มินิบอส | บอส | หน่วยดาเมจ | HP ผู้เล่นทั่วไป | DEF | MDEF | FLEE | ลดดาเมจ |',
          '|---|---|---|---|---|---|---|---|---|---|---|']
    for lv in levels:
        if lv['lv'] in (1, 5, 10, 14, 20, 28, 35, 42, 50, 56, 63, 70, 77, 84, 92, 99):
            t = lv['typical_player']
            T.append(f"| {lv['lv']} | {fmt_n(lv['hp']['normal'])} | {fmt_n(lv['hp']['elite'])} | {fmt_n(lv['hp']['miniboss'])} | "
                     f"{fmt_n(lv['hp']['boss'])} | {fmt_n(lv['damage_unit'])} | {fmt_n(t['max_hp'])} | {t['def_']:.0f} | "
                     f"{t['mdef']:.0f} | {t['flee']:.0f} | {t['dr']:.0%} |")
    T.append('')
    for d in S.DUNGEONS:
        sel = [m for m in mons if m['dungeon'] == d['no']]
        T.append(f"## ดัน {d['no']} {d['name']}\n")
        T.append(f"{d['sin']} · {d['realm']} · Lv {d['lv'][0]}–{d['lv'][1]} · {d['mood']} · แมพต้นแบบในข้อมูล: {d['maps']}\n")
        T.append('| ประเภท | มอน | ต้นแบบในข้อมูล | บทบาท | ธาตุ | หน้าตา | เลเวล | HP | ตีปกติ (ทุก วิ) | ท่า | แพ้/ต้านธาตุ |')
        T.append('|---|---|---|---|---|---|---|---|---|---|---|')
        for m in sel:
            a = m['at']
            lv = '–'.join(str(x['level']) for x in a)
            hp = ' → '.join(fmt_n(x['hp']) for x in a)
            hit = ' → '.join(fmt_n(x['basic_hit']) for x in a) + f" ({m['interval']:g})"
            sk = '<br>'.join(f"**{s['name']}** (คูลดาวน์ {s['cd']:g} วิ): {s['text']}" for s in m['skills']) or '-'
            if m['status']:
                sk += f"<br>ตีโดนใส่: {m['status']}"
            if m['note']:
                sk += f"<br>{m['note']}"
            el = ', '.join(f"{k} ×{v:g}" for k, v in sorted(m['takes_from_element'].items(), key=lambda x: -x[1])) or '-'
            pack = f" ฝูงละ {m['pack'][0]}–{m['pack'][1]}" if m['pack'] else ''
            T.append(f"| {KIND_TH[m['kind']]} | {m['name']} | {m['source']} | {m['role']}{pack} | {m['element']} | {m['look']} | "
                     f"{lv} | {hp} | {hit} | {sk} | {el} |")
        T.append('')
    # ---- modifiers
    T += ['## ม็อดอีลิท', '', 'อีลิทสุ่มม็อดตามจำนวนของความยาก (ปกติ 1 อัน) และมีม็อดบาปของดันเสมอ ×N คือคูณดาเมจตีปกติของอีลิท', '',
          '| ม็อด | ผล |', '|---|---|']
    T += [f"| {m['name']} | {m['text']} |" for m in S.ELITE_MODS]
    T += ['', '### ม็อดบาป (อีลิททุกตัวในดันนั้น)', '', '| บาป | ม็อด | ผล |', '|---|---|---|']
    T += [f"| {k} | {v['name']} | {v['text']} |" for k, v in S.SIN_MODS.items()]
    # ---- bosses
    T += ['', '## บอส', '']
    for d in S.DUNGEONS:
        boss = next(m for m in mons if m['dungeon'] == d['no'] and m['kind'] == 'boss')
        bs = S.BOSSES[boss['name']]
        a = boss['at'][-1]
        T.append(f"### {d['no']}. {boss['name']} ({d['sin']})\n")
        T.append(f"กลไกบาป: {bs['sin_mech']} · ต้นแบบ: {boss['source']} · Lv {a['level']} · HP {fmt_n(a['hp'])} · "
                 f"ตีปกติ {fmt_n(a['basic_hit'])} ทุก {boss['interval']:g} วิ · {'ประชิด' if bs['melee'] else 'ระยะไกล'}\n")
        T.append('| ท่า | การ์ดในข้อมูล | เตือน (วิ) | คูลดาวน์ (วิ) | ดาเมจ (ที่ Lv นี้) | พื้นที่และผล |')
        T.append('|---|---|---|---|---|---|')
        for name, card, tele, cd, dmg, area, eff in bs['attacks']:
            if tele == 0:
                T.append(f"| {name} (ตีปกติ) | - | - | {cd:g} | ×{dmg:g} ({fmt_n(a['basic_hit'] * dmg)}) | {area} |")
                continue
            val = a['skills'].get('boss:' + name)
            dm = 'ท่าตาย' if dmg == 'ตาย' else f"×{dmg:g}"
            T.append(f"| {name} | {card} | {tele:g} | {cd:g} | {dm} ({fmt_n(val)}) | {area}{' · ' + eff if eff else ''} |")
        T.append('')
        T += [f"- {x}" for x in bs['mech']]
        T.append('- เฟส: ' + ' → '.join(f"HP {p}%: {t}" for p, t in bs['phases']))
        T.append('')
    T += ['### กติกาบอส', ''] + [f"- {x}" for x in S.BOSS_RULES]
    # ---- difficulty and pit
    T += ['', '## ความยากและหลุมดาวตก', '', '| ความยาก | เลเวลมอน | HP | ดาเมจ | ม็อดอีลิท |', '|---|---|---|---|---|']
    T += [f"| {x['name']} | {x['level']} | ×{x['hp']:g} | ×{x['dmg']:g} | {x['elite_mods']} |" for x in S.DIFFICULTY]
    T += ['', S.PIT['text']]
    return '\n'.join(T)


def main():
    mons, levels = build()
    write(mons, levels)
    readme = os.path.join(MON_DIR, 'README.md')
    if os.path.exists(readme) and '<!-- MONSTER TABLES START -->' in open(readme, encoding='utf-8').read():
        sys.path.insert(0, os.path.join(REPO, 'design', 'skills', 'tools'))
        import build_skills as B
        B.splice(readme, 'MONSTER TABLES', md_tables(mons, levels))
    print(len(mons), 'monsters', len(S.ELITE_MODS), 'elite mods', len(S.BOSSES), 'bosses')
    for lv in levels[::14]:
        print(lv['lv'], lv['hp'], 'unit', lv['damage_unit'], lv['typical_player'])


if __name__ == '__main__':
    main()
