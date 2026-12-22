# -*- coding: utf-8 -*-
"""Build Aldria skill gems from skill_spec.py + NightCamp_Detail.json.

Writes design/skills/skills.json, skills.csv and the gem tables in README.md
(between the GEM TABLES markers). Every number comes from the shared budget below,
so changing one constant re-balances every gem the same way.

usage (from the repo root):  python3 design/skills/tools/build_skills.py
"""
import csv
import json
import math
import os
import re
import statistics
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
SKILLS_DIR = os.path.dirname(HERE)
REPO = os.path.dirname(os.path.dirname(SKILLS_DIR))
sys.path.insert(0, HERE)
from skill_spec import SPEC  # noqa: E402
from ninja_spec import NINJA, SCHOOL_OF, LIGHTNING, RX_ELEMENTS  # noqa: E402

NINJA_RULES = json.load(open(os.path.join(REPO, 'design', 'ninja', 'ninja.json'), encoding='utf-8'))
CHAKRA = NINJA_RULES['chakra']

# ------------------------------------------------------------------ budget constants
D0 = 2.0              # single-target skill DPS (x power per second) at effectiveness 1
GEM_MAX_REQ = 96      # character level needed for gem level 20
K_ST, K_AOE = 0.30, 0.25   # value of each cooldown second (single target / area)
DOT_BONUS = 1.10      # damage over time pays out later, so it gets 10% more
MINION_SHARE = 0.30   # one summon gem at full uptime = 30% of a main skill
PROC_VALUE = 0.12     # damage procs on auras = 12% of a main skill
REF_T = 0.8           # basic attack time at weapon tempo 1
RMULT = {'melee': 1.15, 'mid': 1.07, 'far': 1.00, None: 1.00}

# shape: (damage on one target vs a single-target skill, total damage on a pack / on one target)
SHAPES = {
    'st':       (1.00, 1.0, 'เป้าเดียว'),
    'st2':      (0.90, 2.0, 'เป้าหลัก + กระเด็นรอบเป้า'),
    'cleave':   (0.85, 3.0, 'ฟันกวาดด้านหน้า'),
    'circle_s': (0.80, 3.5, 'วงเล็ก รัศมี 120'),
    'circle_m': (0.70, 5.0, 'วงกลาง รัศมี 200'),
    'circle_l': (0.55, 7.0, 'วงใหญ่ รัศมี 320'),
    'line':     (0.80, 3.0, 'แนวตรง'),
    'pierce':   (0.85, 3.0, 'ทะลุทั้งแนว'),
    'chain':    (0.80, 3.0, 'กระโดดต่อ'),
    'spread':   (0.75, 2.8, 'กระจายเป็นพัด'),
    'cone':     (0.80, 3.5, 'กรวยด้านหน้า'),
    'barrage':  (0.65, 4.5, 'โปรยทั่วพื้นที่'),
    'return':   (0.80, 3.0, 'ไปแล้วกลับ'),
}

# special rules: multiplier on the base budget so the average stays on budget
SPECIAL = {
    'iframe': (1.00, 'อมตะระหว่างใช้'),
    'next_crit': (1.00, 'ครั้งถัดไปคริแน่นอน'),
    'charge': (1.00, 'ง้างก่อนปล่อย (นับเวลาง้างในเวลาใช้แล้ว)'),
    'dash': (0.95, 'พุ่งตัวไปด้วย'),
    'delay': (1.05, 'ดาเมจมาช้ากว่าปกติ'),
    'execute': (0.85, '×2 กับเป้า HP ต่ำกว่า 30%'),
    'vs_dark_50': (0.87, '+50% กับธาตุมืดและอมตะ'),
    'vs_dark_x2': (0.77, '×2 กับธาตุมืดและอมตะ'),
    'stealth_bonus': (0.85, '+50% จากล่องหนหรือด้านหลัง'),
    'counter': (1.25, 'ตัวเลขคือดาเมจตอนสวนกลับ'),
    'ki_finisher': (0.55, '+20% ต่อลูกปราณ (สูงสุด 5)'),
    'bonus_status': (0.80, '+50% กับเป้าที่ติดสถานะของสกิลนี้'),
    'crit20': (0.91, 'คริติคอล +20%'),
    'crit10': (0.95, 'คริติคอล +10%'),
    'pen30': (0.91, 'เมินป้องกัน 30%'),
    'leech': (0.95, 'ดูดเลือด'),
    'pull': (0.97, 'ดึงศัตรู'),
    'hp_cost': (0.95, 'ใช้ HP แทน SP'),
    'steal': (0.60, 'ขโมยทองหรือวัสดุ'),
    'needs_minion': (1.10, 'ต้องมีมินเนียน'),
    'curse_tax': (0.85, 'มีผลคำสาปติดไปด้วย'),
    'heal_tax': (0.85, 'มีผลฟื้น HP ติดไปด้วย'),
    'tank': (0.80, 'มินเนียนสายแทงก์'),
    'freeze_build': (0.95, 'สะสมจนแช่แข็ง'),
    'charges2': (1.00, 'เก็บได้ 2 ครั้ง'),
    'spam_dot': (1.00, 'ไหม้ต่อเนื่อง ไม่ซ้อนในเป้าเดียว'),
    'sunder': (0.80, 'เกราะร้าว 5 วิ เป้ารับดาเมจเพิ่ม 6%'),
    'clone_boom': (0.70, 'ร่างแยกแต่ละตัวระเบิดเพิ่ม 20%'),
    'clone_sync': (0.80, 'แรงขึ้น 10% ต่อร่างแยก'),
    'hold_all': (0.45, 'หยุดศัตรูทั้งวง'),      # a sure two-second stun on a whole pack pays with its damage
}
# clones alive on average with แยกเงาร่าง in the build (3 clones, 8 of every 10 s) x what each adds
CLONE_BONUS = {'clone_boom': 2.4 * 0.20, 'clone_sync': 2.4 * 0.10}

# average effect of a special rule in a fight (single target, pack): the base multiplier above x this = 1
SPECIAL_AVG = {
    'execute': (1.176, 1.10),        # last 30% of HP at x2: about 18% of fight time
    'vs_dark_50': (1.15, 1.15),      # about 30% of monsters are dark or undead
    'vs_dark_x2': (1.30, 1.30),
    'stealth_bonus': (1.15, 1.10),
    'ki_finisher': (1.80, 1.80),     # 4 ki orbs on average
    'pen30': (1.10, 1.10),           # monster DEF takes 25% off damage
    'sunder': (1.25, 1.10),          # +6% taken on the main target is about a quarter of this skill's own damage
}
SPECIAL_CRIT = {'crit20': 0.20, 'crit10': 0.10}

ROLE_TH = {
    'spam': 'สกิลหลัก', 'burst': 'ระเบิดดาเมจ', 'dot': 'พื้นที่ต่อเนื่อง', 'channel': 'กดค้าง',
    'move': 'เคลื่อนที่', 'summon': 'เรียกมินเนียน', 'trap': 'กับดัก', 'control': 'ควบคุม',
    'util': 'อรรถประโยชน์', 'buff': 'บัฟ', 'aura': 'ออร่า', 'curse': 'คำสาป', 'heal': 'ฮีล',
    'shield': 'ป้องกัน',
}
REQ_TH = {
    'melee': 'ประชิด', 'shield': 'ประชิดมือเดียว + โล่', 'dual': 'ถือคู่', 'ranged': 'ยิง/ขว้าง',
    'phys': 'อาวุธกายภาพ', 'line': 'เส้น', 'spell': 'ทุกอาวุธ (อาวุธร่ายแรงสุด)', 'any': 'ทุกอาวุธ',
}
RNG_TH = {'melee': 'ประชิด', 'mid': 'กลาง', 'far': 'ไกล', None: '-'}
ELEMENTS = {None: 'กายภาพ', 'ศักดิ์สิทธิ์': 'แสง'}

# weapon groups (final design) and the types in each
WEAPON_GROUPS = [
    ('ประชิดมือเดียว', ['ดาบ', 'ขวาน', 'กระบอง', 'หอก']),
    ('ประชิดสองมือ', ['ดาบใหญ่', 'ขวานยักษ์', 'ค้อนยักษ์', 'หอกยาว', 'เคียวใหญ่', 'ไม้พลอง']),
    ('ถือคู่', ['ดาบคู่', 'มีดคู่', 'เคียวคู่', 'สนับมือ', 'กรงเล็บ']),
    ('ยิง/ขว้าง', ['ธนู', 'หน้าไม้', 'ปืนพกคู่', 'ลูกซอง', 'ดาวยักษ์']),
    ('ร่าย', ['คทา', 'ออร์บ', 'คัมภีร์', 'ตะเกียง', 'กระดิ่งวิญญาณ', 'เครื่องดนตรี', 'คบเพลิง']),
    ('เส้น', ['แส้', 'ด้ายเหล็ก', 'ไม้เชิดหุ่น']),
]
TYPE_MERGE = {'คาตานะ': 'ดาบ', 'โนดาจิ': 'ดาบใหญ่', 'คาทาร์': 'กรงเล็บ'}


def eff(req_level):
    """Damage scaling of a gem by the character level it needs."""
    return 1 + 0.014 * (req_level - 1)


def req_level(base, gem_level):
    return base + round((gem_level - 1) * (GEM_MAX_REQ - base) / 19)


def max_sp(level):
    return 150 + 2.5 * level


def r1(x):
    return round(x, 1)


def l20(e, v1):
    """Value of a buff/aura effect at gem level 20 when the spec gives only L1."""
    return r1(v1 * 1.4)


# ------------------------------------------------------------------ data
def load_data():
    d = json.load(open(os.path.join(REPO, 'NightCamp_Detail.json'), encoding='utf-8'))
    tiers = {c['คลาส']: c['ขั้น'] for c in d['Classes']}
    rows = [s for s in d['Skills'] if s['ประเภท'] in ('ใช้งาน', 'บัฟ')]
    return d, tiers, rows


def match_rows(rows):
    by = {}
    for s in rows:
        by.setdefault(s['สกิล'], []).append(s)
    out, used = [], set()
    for e in SPEC:
        cands = by.get(e['name'], [])
        if e.get('cls'):
            cands = [s for s in cands if s['คลาส'].startswith(e['cls'])]
        if len(cands) != 1:
            raise SystemExit(f"spec {e['name']!r}: {len(cands)} data rows match")
        s = cands[0]
        key = (s['คลาส'], s['สกิล'])
        if key in used:
            raise SystemExit(f'duplicate spec for {key}')
        used.add(key)
        out.append((e, s))
    missing = [(s['คลาส'], s['สกิล']) for s in rows if (s['คลาส'], s['สกิล']) not in used]
    if missing:
        raise SystemExit(f'data skills without spec: {missing}')
    return out


def base_level(tier, max_lv):
    if tier <= 1:
        return 1 if max_lv >= 10 else 12
    return 28 if max_lv >= 10 else 38


def weapon_tempo(d):
    """Tempo per weapon type = its median ATK / sword median ATK, so ATK per second is equal."""
    bands = [(1, 10), (20, 30), (45, 55), (70, 80), (90, 100)]
    by = {}
    for w in d['Weapons']:
        t = TYPE_MERGE.get(w['ประเภท'], w['ประเภท'])
        try:
            by.setdefault(t, []).append((float(w['เลเวล']), float(w['ATK'])))
        except (TypeError, ValueError):
            pass

    def med(t, lo, hi):
        v = [a for lv, a in by[t] if lo <= lv <= hi]
        return statistics.median(v)

    ref = {b: med('ดาบ', *b) for b in bands}
    out = {}
    for t in by:
        ratios = [med(t, *b) / ref[b] for b in bands]
        g = math.exp(sum(math.log(x) for x in ratios) / len(ratios))
        out[t] = round(g * 20) / 20
    return out


# ------------------------------------------------------------------ model
def cc_pen(cc):
    p = 1.0
    for st, v, ch in cc or []:
        if st in ('มึน', 'แช่แข็ง'):
            p *= 1 - 0.10 * min(v, 2) * ch
        elif st == 'ตรึง':
            p *= 1 - 0.05 * min(v, 3) * ch
        elif st in ('ช้าลง', 'ผลัก', 'ยั่วยุ'):
            p *= 0.97
        elif st == 'ตาบอด':
            p *= 0.95
    return p


def sp_mult(e):
    m = 1.0
    for s in e.get('sp', []):
        m *= SPECIAL[s][0]
    return m


def budget(e, R):
    """Damage numbers of one gem at required level R (power P = 1)."""
    role, t, cd = e['role'], e['t'], e.get('cd') or 0
    a, pack, _ = SHAPES.get(e['shape'], (1, 1, ''))
    dst = D0 * eff(R) * RMULT[e['rng']]
    k = K_ST if pack <= 2 else K_AOE
    mult = cc_pen(e.get('cc')) * sp_mult(e)
    hits = e.get('hits', 1)
    out = {}
    if role in ('spam', 'burst', 'util', 'trap', 'control', 'move') and e['shape'] and not e.get('nodmg'):
        if 'spam_dot' in e.get('sp', []):
            total = dst * (t + 0.30 * e['dur']) * DOT_BONUS * a * mult
            out['dot_total'] = total
            out['per_sec'] = total / e['dur']
            out['kind'] = 'ต่อวิ'
            out['value'] = out['per_sec']
            return out
        if role == 'spam':
            B = dst * t
        elif role == 'move':
            B = 0.5 * dst * (t + 0.1 * cd)
        elif role in ('trap', 'control'):
            B = dst * (t + 0.25 * cd) * (0.8 if role == 'control' else 1.0)
        else:
            B = dst * (t + k * cd)
        st_total = B * a * mult
        share = e['dot'][1] if e.get('dot') else 0
        out['per_hit'] = st_total * (1 - share) / hits
        out['kind'] = 'ต่อครั้ง'
        if e.get('dot'):
            status, share, dd = e['dot']
            if role == 'spam':
                if status == 'พิษ':
                    stacks = min(10, dd / t)
                    out['dot_per_sec'] = share * (B / t) * a * mult * DOT_BONUS / stacks
                    out['dot_stacks'] = 10
                else:
                    out['dot_per_sec'] = share * (B / t) * a * mult * DOT_BONUS
            else:
                out['dot_per_sec'] = st_total * share * DOT_BONUS / dd
            out['dot'] = (status, dd)
        out['value'] = st_total
        return out
    if role == 'dot':
        B = dst * (t + k * cd) * DOT_BONUS
        total = B * a * mult
        ticks = e['dur'] / e['tick']
        out['per_tick'] = total / ticks
        out['kind'] = 'ต่อจังหวะ'
        out['value'] = total
        return out
    if role == 'channel':
        tick = 0.25
        per_sec = dst * a * mult
        share = e['dot'][1] if e.get('dot') else 0
        out['per_tick'] = per_sec * tick * (1 - share)
        out['kind'] = 'ต่อจังหวะ 0.25 วิ'
        if e.get('dot'):
            status, share, dd = e['dot']
            out['dot_per_sec'] = per_sec * share * DOT_BONUS
            out['dot'] = (status, dd)
        out['value'] = per_sec
        return out
    if role == 'summon':
        dst_far = D0 * eff(R)
        cd_, dur = e.get('cd') or 0, e.get('dur')
        uptime = 1.0 if (dur is None or dur >= cd_) else max(0.3, dur / cd_)
        active = MINION_SHARE * dst_far / uptime * mult
        n = e.get('n', 1)
        count = min(e['cap'], n * dur / cd_) if e.get('cap') else n
        out['per_hit'] = active / count * e['every']
        out['minions'] = count
        out['kind'] = 'ต่อการโจมตีของมินเนียน'
        out['value'] = active
        return out
    return out


def procs(e, R):
    """Damage procs on auras, sized to PROC_VALUE of a main skill."""
    res = []
    for fx in e.get('fx', []):
        if fx[0] == 'proc':
            rate = fx[1]
            per = PROC_VALUE * D0 * eff(R) / rate
            res.append((fx[2], per))
    return res


def cost(e, R):
    role, t, cd = e['role'], e['t'], e.get('cd') or 0
    sp = e.get('sp', [])
    if 'hp_cost' in sp:
        return None
    if role == 'aura':
        return None
    if role == 'spam':
        f = 0.022 * t / REF_T
    elif role == 'channel':
        f = 0.027
    elif role == 'summon':
        f = 0.05 + 0.003 * cd
    elif role in ('buff', 'heal', 'shield'):
        f = 0.03 + 0.003 * cd
    else:
        f = max(0.03, 0.015 + 0.004 * cd)
    return max(1, round(f * max_sp(R)))


def chakra(e):
    """Chakra per use: the SP share of the same skill x cost_per_sp_pct. The main skill is free (it fills the bar)."""
    if e.get('chakra') is not None:
        return e['chakra']
    if e['role'] in ('spam', 'aura') or 'hp_cost' in e.get('sp', []):
        return 0
    cd = e.get('cd') or 0
    f = 0.027 if e['role'] == 'channel' else 0.05 + 0.003 * cd if e['role'] == 'summon' else \
        0.03 + 0.003 * cd if e['role'] in ('buff', 'heal', 'shield') else max(0.03, 0.015 + 0.004 * cd)
    return min(CHAKRA['max'], round(f * 100 * CHAKRA['cost_per_sp_pct']))


PROJ_SHAPES = ('st', 'st2', 'pierce', 'chain', 'spread', 'return')
GUN_CLASSES = ('มือปืน',)


def tags(e, el, pw='-', has_dmg=False, cls=''):
    """Gem tags. Runes use them to decide which gems they fit (see rune_spec.py)."""
    tg = []
    req, role, shape = e['req'], e['role'], e['shape']
    tg.append({'melee': 'ประชิด', 'shield': 'ประชิด', 'dual': 'ประชิด', 'ranged': 'ยิง', 'spell': 'เวท',
               'line': 'เส้น', 'phys': 'กายภาพ', 'any': ''}[req])
    if has_dmg:
        tg.append('ดาเมจ')
        tg.append('โจมตี' if pw == 'ATK' else 'เวท')
    if role in ('spam', 'channel'):
        tg.append('สกิลหลัก')
    if role in ('summon',):
        tg.append('มินเนียน')
        tg.append('ดาเมจ')
    if cls in GUN_CLASSES:
        tg.append('ปืน')
    if shape in ('cleave', 'circle_s', 'circle_m', 'circle_l', 'cone', 'barrage') or role == 'dot':
        tg.append('พื้นที่')
    if (has_dmg and role in ('spam', 'burst') and shape in PROJ_SHAPES and e['rng'] in ('far', 'mid')
            and req != 'line' and 'needs_minion' not in e.get('sp', [])):
        tg.append('ลูกยิง')
    if e.get('dot') or role == 'dot' or 'spam_dot' in e.get('sp', []):
        tg.append('ต่อเนื่อง')
    extra = {'move': 'เคลื่อนที่', 'trap': 'กับดัก', 'channel': 'กดค้าง', 'buff': 'บัฟ', 'aura': 'ออร่า',
             'curse': 'คำสาป', 'heal': 'ฮีล', 'shield': 'ป้องกัน', 'control': 'ควบคุม'}
    if role in extra:
        tg.append(extra[role])
    if any(c[0] in ('มึน', 'แช่แข็ง', 'ตรึง') for c in e.get('cc') or []) and 'ควบคุม' not in tg:
        tg.append('ควบคุม')
    if e.get('cd') and role in ('burst', 'dot', 'trap', 'move', 'control', 'util'):
        tg.append('คูลดาวน์')
    if el not in ('กายภาพ', None, '-') and role not in ('aura', 'buff', 'heal', 'shield'):
        tg += ['ธาตุ' + x for x in el.split('/')]
    out = []
    for x in tg:
        if x and x not in out:
            out.append(x)
    return out


def pct(x):
    return f'{x * 100:.0f}%'


def build():
    d, tiers, rows = load_data()
    pairs = match_rows(rows)
    # ninja gems have no data row: the same loop reads a blank one
    pairs += [(e, {'คลาส': 'นินจา', 'สกิล': e['name'], 'ธาตุ': None, 'เลเวลสูงสุด': 20, 'คูลดาวน์_วิ': None, 'ช่วงค่า': None,
                   'คําสําคัญ': None, 'ฐานพลัง': None, 'เวลา_วิ': None}) for e in NINJA]
    gems = []
    for i, (e, s) in enumerate(pairs, 1):
        tier = tiers[s['คลาส']]
        base = e.get('lv') or base_level(tier, s['เลเวลสูงสุด'])
        R1, R20 = req_level(base, 1), req_level(base, 20)
        el = e.get('el') or ELEMENTS.get(s['ธาตุ'], s['ธาตุ'])
        if not e.get('el') and s['ธาตุ'] is None and (e['role'] in ('aura', 'buff', 'heal', 'shield', 'curse', 'util')
                                                      or e.get('nodmg') or not e['shape']):
            el = '-'
        pw = e.get('pw') or ('MATK' if (s['ฐานพลัง'] and 'MATK' in s['ฐานพลัง']) or e['req'] == 'spell' else 'ATK')
        if e['role'] in ('aura', 'buff', 'heal', 'shield', 'util', 'curse') and not e['shape']:
            pw = '-'
        b1, b20 = budget(e, R1), budget(e, R20)
        g = {
            'id': f'G{i:03d}',
            'name': e.get('rename') or e['name'],
            'name_data': s['สกิล'],
            'from_class': s['คลาส'],
            'class_tier': tier,
            'role': e['role'], 'role_th': ROLE_TH[e['role']],
            'weapon': e['req'], 'weapon_th': REQ_TH[e['req']],
            'reach': e['rng'], 'reach_th': RNG_TH[e['rng']],
            'power': pw, 'element': el,
            'shape': e['shape'], 'shape_th': SHAPES[e['shape']][2] if e['shape'] else None,
            'hits': e.get('hits', 1),
            'time_s': e['t'] or None,
            'cooldown_s': e.get('cd'),
            'duration_s': e.get('dur'),
            'tick_s': e.get('tick'),
            'gem_level_req': {'L1': R1, 'L20': R20},
            'description': e['desc'],
            'special': [SPECIAL[x][1] for x in e.get('sp', [])],
            'cc': [{'status': c[0], 'value': c[1], 'chance': c[2]} for c in e.get('cc') or []],
            'data': {'level_max': s['เลเวลสูงสุด'], 'cooldown_s': s['คูลดาวน์_วิ'], 'range': s['ช่วงค่า'],
                     'keywords': s['คําสําคัญ'], 'base': s['ฐานพลัง'], 'time': s['เวลา_วิ']},
        }
        ninja = e.get('school') or SCHOOL_OF.get(g['name']) or SCHOOL_OF.get(e['name'])
        # a ninja gem is paid with chakra (design/ninja), every other gem with SP: never both
        if ninja:
            if e['role'] == 'aura':
                g['chakra_reserve'] = round(e['reserve'] * 100 * CHAKRA['aura_reserve_share'])
            else:
                g['chakra_cost'] = chakra(e)
            g['data']['keywords'] = re.sub(r'\bSP\b', 'จักระ', g['data']['keywords'] or '')
        elif e['role'] == 'aura':
            g['sp_reserve_pct'] = round(e['reserve'] * 100)
        else:
            c1, c20 = cost(e, R1), cost(e, R20)
            g['sp_cost'] = {'L1': c1, 'L20': c20} if c1 is not None else None
            if 'hp_cost' in e.get('sp', []):
                g['hp_cost_pct'] = 2 if e['role'] == 'spam' else 8
            if e['role'] == 'channel':
                g['sp_cost_per'] = 'ต่อวิ'
        rx = [e['rx']] if e.get('rx') else ['สายฟ้า'] if e['name'] in LIGHTNING else [x for x in el.split('/') if x in RX_ELEMENTS]
        if rx:
            g['reaction_element'] = rx
        if ninja:
            g['ninja_school'] = ninja
        for k, out in (('en', 'name_en'), ('status', 'status_text'), ('trigger', 'trigger'), ('ai', 'auto_use')):
            if e.get(k):
                g[out] = e[k]
        if e.get('ult'):
            g['ultimate'] = True
        if 'per_hit' in b1:
            g['damage'] = {'kind': b1['kind'], 'L1': round(b1['per_hit'] * 100), 'L20': round(b20['per_hit'] * 100)}
        elif 'per_tick' in b1:
            g['damage'] = {'kind': b1['kind'], 'L1': round(b1['per_tick'] * 100), 'L20': round(b20['per_tick'] * 100)}
        elif 'per_sec' in b1:
            g['damage'] = {'kind': b1['kind'], 'L1': round(b1['per_sec'] * 100), 'L20': round(b20['per_sec'] * 100)}
        if 'minions' in b1:
            g['minions'] = round(b1['minions'], 2)
            g['minion_area_factor'] = e.get('mpack', 1.0)
            g['minion_attack_every_s'] = e['every']
        if 'dot_per_sec' in b1:
            g['dot'] = {'status': b1['dot'][0], 'duration_s': b1['dot'][1],
                        'per_sec_L1': round(b1['dot_per_sec'] * 100), 'per_sec_L20': round(b20['dot_per_sec'] * 100)}
            if b1.get('dot_stacks'):
                g['dot']['max_stacks'] = 10
                g['dot']['per_stack'] = True
        effects = []
        for fx in e.get('fx', []):
            if fx[0] == 'proc':
                continue
            v20 = fx[2] if len(fx) > 2 else l20(e, fx[1])
            effects.append({'label': fx[0], 'L1': fx[1], 'L20': v20})
        for (label, p1), (_, p20) in zip(procs(e, R1), procs(e, R20)):
            effects.append({'label': label + ' (% ' + ('MATK' if e['req'] == 'spell' else 'ATK') + ')',
                            'L1': round(p1 * 100), 'L20': round(p20 * 100)})
        if effects:
            g['effects'] = effects
        g['tags'] = tags(e, el, pw, 'damage' in g and e['role'] != 'summon', s['คลาส'])
        g['_budget'] = {'L1': b1.get('value'), 'L20': b20.get('value')}
        g['_spec'] = e
        gems.append(g)
    return d, gems


def effect_text(g):
    parts = []
    for c in g['cc']:
        if c['status'] in ('ผลัก', 'ดึง'):
            parts.append(c['status'] + 'ศัตรู')
        elif c['status'] in ('ช้าลง', 'ตาบอด'):
            parts.append(f"{c['status']} {c['value']}%" if c['status'] == 'ช้าลง' else f"ศัตรูตีพลาด +{c['value']}%")
        elif c['status'] in ('ยั่วยุ', 'ใบ้'):
            parts.append(f"{c['status']} {c['value']:g} วิ")
        else:
            ch = '' if c['chance'] >= 1 else f"โอกาส {c['chance'] * 100:.0f}% "
            parts.append(f"{ch}{c['status']} {c['value']} วิ")
    if g.get('dot'):
        dt = g['dot']
        each = 'ต่อชั้น ' if dt.get('per_stack') else ''
        parts.append(f"{dt['status']} {dt['duration_s']} วิ {each}{dt['per_sec_L1']}→{dt['per_sec_L20']}% ต่อวิ"
                     + (' (ซ้อน 10 ชั้น)' if dt.get('per_stack') else ''))
    for fx in g.get('effects', []):
        parts.append(f"{fx['label']} {fx['L1']}→{fx['L20']}")
    if g.get('minions'):
        parts.append(f"มินเนียน {g['minions']:g} ตัว ตีทุก {g['minion_attack_every_s']} วิ")
    return ' · '.join(parts)


def sp_text(g):
    if g.get('chakra_reserve'):
        return f"จองจักระ {g['chakra_reserve']}"
    if g.get('ninja_school'):
        return f"จักระ {g['chakra_cost']}" if g['chakra_cost'] else 'ไม่เสียจักระ'
    if g.get('sp_reserve_pct'):
        return f"จอง SP {g['sp_reserve_pct']}%"
    if g.get('hp_cost_pct'):
        return f"HP {g['hp_cost_pct']}%"
    c = g.get('sp_cost')
    if not c:
        return '-'
    per = '/วิ' if g.get('sp_cost_per') else ''
    return f"SP {c['L1']}→{c['L20']}{per}"


def dmg_text(g):
    dm = g.get('damage')
    if not dm:
        return '-'
    unit = '' if g['power'] in ('-', None) else ' ' + g['power']
    return f"{dm['L1']}→{dm['L20']}%{unit} {dm['kind']}"


def write_outputs(d, gems):
    clean = [{k: v for k, v in g.items() if not k.startswith('_')} for g in gems]
    tempo = weapon_tempo(d)
    meta = {
        'version': 1,
        'about': 'Aldria skill gems built from NightCamp_Detail.json + design/skills/tools/skill_spec.py and ninja_spec.py',
        'rules': {
            'damage_percent_of': 'ATK for attacks, MATK for spells (power P)',
            'skill_dps_per_power_at_eff1': D0,
            'effectiveness': '1 + 0.014 * (required level - 1)',
            'gem_level_req': 'base + round((gem level - 1) * (96 - base) / 19)',
            'max_sp': '150 + 2.5 * character level',
            'sp_regen_per_sec': '2.5% of max SP',
            'energy': 'gems with ninja_school pay chakra_cost / chakra_reserve (design/ninja/ninja.json), all others sp_cost / sp_reserve_pct',
            'reach_multiplier': RMULT_JSON,
            'weapon_tempo': tempo,
        },
        'gems': clean,
    }
    json.dump(meta, open(os.path.join(SKILLS_DIR, 'skills.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    cols = ['id', 'name', 'name_data', 'from_class', 'role_th', 'weapon_th', 'reach_th', 'power', 'element',
            'shape_th', 'hits', 'time_s', 'cooldown_s', 'duration_s', 'tick_s', 'req_L1', 'req_L20', 'cost',
            'damage_L1', 'damage_L20', 'damage_kind', 'effects', 'tags', 'description']
    with open(os.path.join(SKILLS_DIR, 'skills.csv'), 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.writer(f)
        w.writerow(cols)
        for g in clean:
            dm = g.get('damage') or {}
            w.writerow([g['id'], g['name'], g['name_data'], g['from_class'], g['role_th'], g['weapon_th'],
                        g['reach_th'], g['power'], g['element'], g['shape_th'] or '', g['hits'], g['time_s'] or '',
                        g['cooldown_s'] or '', g['duration_s'] or '', g['tick_s'] or '',
                        g['gem_level_req']['L1'], g['gem_level_req']['L20'], sp_text(g),
                        dm.get('L1', ''), dm.get('L20', ''), dm.get('kind', ''), effect_text(g),
                        ' '.join(g['tags']), g['description']])
    return tempo


RMULT_JSON = {'melee': 1.15, 'mid': 1.07, 'far': 1.0}

SECTIONS = [
    ('ประชิด', lambda g: g['weapon'] in ('melee', 'shield', 'dual') and g['role'] in ('spam', 'burst', 'channel', 'dot', 'util')),
    ('ยิง/ขว้าง', lambda g: g['weapon'] == 'ranged' and g['role'] in ('spam', 'burst', 'channel', 'dot', 'util')),
    ('อาวุธกายภาพทุกแบบ', lambda g: g['weapon'] == 'phys' and g['role'] in ('spam', 'burst', 'channel', 'dot', 'util', 'trap')),
    ('เส้น', lambda g: g['weapon'] == 'line' and g['role'] in ('spam', 'burst', 'channel', 'dot', 'trap')),
    ('เวทโจมตี', lambda g: g['weapon'] == 'spell' and g['role'] in ('spam', 'burst', 'channel', 'dot')),
    ('มินเนียน', lambda g: g['role'] == 'summon'),
    ('เคลื่อนที่', lambda g: g['role'] == 'move'),
    ('ควบคุมและคำสาป', lambda g: g['role'] in ('control', 'curse')),
    ('บัฟ', lambda g: g['role'] == 'buff' or (g['role'] == 'util' and g['weapon'] in ('any', 'phys') and not g.get('damage'))),
    ('ออร่า', lambda g: g['role'] == 'aura'),
    ('ฮีลและป้องกัน', lambda g: g['role'] in ('heal', 'shield')),
]


def md_tables(gems):
    lines = []
    seen = set()
    for title, pred in SECTIONS:
        sel = [g for g in gems if pred(g) and g['id'] not in seen]
        if not sel:
            continue
        seen.update(g['id'] for g in sel)
        sel.sort(key=lambda g: (g['gem_level_req']['L1'], g['role'], g['name']))
        lines.append(f'### {title} ({len(sel)})\n')
        lines.append('| เจม | Lv | ประเภท | อาวุธ | ธาตุ | เวลา | คูลดาวน์ | พลังที่ใช้ | ดาเมจ L1→L20 | ผล | รายละเอียด | แท็ก |')
        lines.append('|---|---|---|---|---|---|---|---|---|---|---|---|')
        for g in sel:
            cd = f"{g['cooldown_s']:g}" if g['cooldown_s'] else '-'
            if g['duration_s']:
                cd += f" (อยู่ {g['duration_s']:g})"
            tm = f"{g['time_s']:g}" if g['time_s'] else '-'
            lines.append(f"| {g['name']} | {g['gem_level_req']['L1']} | {g['role_th']} | {g['weapon_th']} | {g['element']} | "
                         f"{tm} | {cd} | {sp_text(g)} | {dmg_text(g)} | {effect_text(g) or '-'} | {g['description']} | "
                         f"{' '.join(g['tags'])} |")
        lines.append('')
    missing = [g['name'] for g in gems if g['id'] not in seen]
    if missing:
        raise SystemExit(f'gems not placed in any README table: {missing}')
    return '\n'.join(lines)


def tempo_table(tempo):
    lines = ['| กลุ่ม | อาวุธ (จังหวะ = เวลาโจมตีปกติ ÷ 0.8 วิ) |', '|---|---|']
    for grp, types in WEAPON_GROUPS:
        cells = ', '.join(f'{t} {tempo[t]:.2f}' for t in types if t in tempo)
        lines.append(f'| {grp} | {cells} |')
    return '\n'.join(lines)


def splice(path, marker, text):
    s = open(path, encoding='utf-8').read()
    a, b = f'<!-- {marker} START -->', f'<!-- {marker} END -->'
    i, j = s.index(a) + len(a), s.index(b)
    open(path, 'w', encoding='utf-8').write(s[:i] + '\n' + text + '\n' + s[j:])


if __name__ == '__main__':
    d, gems = build()
    tempo = write_outputs(d, gems)
    readme = os.path.join(SKILLS_DIR, 'README.md')
    if os.path.exists(readme):
        splice(readme, 'GEM TABLES', md_tables(gems))
        splice(readme, 'TEMPO TABLE', tempo_table(tempo))
    from collections import Counter
    print(len(gems), 'gems')
    print(Counter(g['role'] for g in gems))
    print(Counter(g['weapon'] for g in gems))
