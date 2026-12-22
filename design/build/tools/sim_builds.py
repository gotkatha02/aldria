# -*- coding: utf-8 -*-
"""Full-build balance check for Aldria: gems + runes + passive tree + ascendancy + sin power.

For every sample build (6 gems, a sin and a weapon type) at character level 96:
  1. pick 3 runes per gem, the passive-tree path (95 points) and the best 4 ascendancy notables
     with a fast damage model (greedy, the same way a player would plan; the best of several plans for the tree)
  2. run the 60-second fight simulation with everything applied, on one boss and on packs
  3. score = clear speed against the average build (half the time on packs, half on the boss)
Then the power curve by level (for monster HP) and a report: design/build/build_report.md.

usage (repo root):  python3 design/build/tools/sim_builds.py      exit code 1 when a check fails
                    add --calibrate after changing gems, runes, the tree or items: re-solves the scales of legendary
                    powers and boss sets (design/items/calibration.json), then checks with them
"""
import functools
import itertools
import json
import os
import statistics as st
import sys
from collections import defaultdict

HERE = os.path.dirname(os.path.abspath(__file__))
BUILD_DIR = os.path.dirname(HERE)
REPO = os.path.dirname(os.path.dirname(BUILD_DIR))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(REPO, 'design', 'skills', 'tools'))
import build_skills as B  # noqa: E402
import sim_balance as SB  # noqa: E402
import build_runes as BR  # noqa: E402
import build_ascendancy as BA  # noqa: E402
from asc_spec import FORM_UPTIME  # noqa: E402
from sin_spec import SINS  # noqa: E402
import ninja_tree as NT  # noqa: E402
sys.path.insert(0, os.path.join(REPO, 'design', 'items', 'tools'))
import build_items as BI  # noqa: E402
from item_spec import SET_TARGET_RATIO, PER_GEM_CAP, FIXED_K_CAP  # noqa: E402

GEMS, BY = SB.GEMS, SB.BY
_, RUNES = BR.build()
RBY = {r['name']: r for r in RUNES}
ASCS = BA.build(GEMS)
TREE = json.load(open(os.path.join(BUILD_DIR, 'passive_tree.json'), encoding='utf-8'))
NODES = TREE['nodes']
ADJ = defaultdict(list)
for _a, _b in TREE['edges']:
    ADJ[_a].append(_b)
    ADJ[_b].append(_a)
SIN = {s['name']: s for s in SINS}
_, AFFIX_L, POWER_L, SET_L = BI.build()
AFF = {a['key']: a for a in AFFIX_L}
PWR = {p['name']: p for p in POWER_L}
SETS = {s['name']: s for s in SET_L}
FIGHT, DMAIN, MAXSP, REGEN, BASE_CRIT = SB.FIGHT, SB.DMAIN, SB.MAXSP, SB.REGEN, SB.BASE_CRIT
LEVEL = 96
NINJA = B.NINJA_RULES                                 # chakra, reactions, clones ... (design/ninja/ninja.json)
DMG_ROLES = ('spam', 'burst', 'dot', 'channel', 'trap', 'control', 'util', 'move')
CASTER = ('คทา', 'ออร์บ', 'คัมภีร์', 'ตะเกียง', 'กระดิ่งวิญญาณ', 'เครื่องดนตรี', 'คบเพลิง')
FAIL = []

# title, sin, weapon type, 6 gems in the order a player slots them (4 skill slots until the dungeon 3 boss, 5 until
# the dungeon 5 boss, so the level curve uses the first 4 or 5). Two builds per sin, each around one ascendancy's gems
BUILDS = [
    ('อัศวินแสง ดาบมือเดียว', 'หยิ่งผยอง', 'ดาบ',
     ['ฟันศักดิ์สิทธิ์', 'ฟันจันทร์เสี้ยว', 'แสงกากบาทเผาผลาญ', 'ดาบแสงพิพากษา', 'เร่งเพลงดาบ', 'คำรามศึก']),
    ('นักบวชเวทแสง', 'หยิ่งผยอง', 'คัมภีร์',
     ['แสงศักดิ์สิทธิ์', 'ลานแสงเยียวยา', 'วงเวทแสงขับมาร', 'รุ่งอรุณ', 'พรศักดิ์สิทธิ์', 'เพลงสวดศึก']),
    ('สองมือ จันทร์เลือด', 'โทสะ', 'ดาบใหญ่',
     ['ฟันประหาร', 'ดาบพายุหมุน', 'อุกกาบาตเงา', 'ขว้างอาวุธ', 'พรทั่วทัพ', 'คำรามศึก']),
    ('หอกมังกร', 'โทสะ', 'หอกยาว',
     ['แทงเพลิงมังกร', 'มังกรทะยาน', 'วิญญาณมังกรคำราม', 'ระเบิดเพลิงรอบกาย', 'เร่งหอก', 'โทสะมังกร']),
    ('ถือคู่ พิษ', 'โลภ', 'มีดคู่',
     ['เขี้ยวมัจจุราช', 'มีดพิษกระจาย', 'เขี้ยวคู่', 'ระเบิดพิษ', 'เร่งนักฆ่า', 'อาบพิษมรณะ']),
    ('ปืนพกคู่', 'โลภ', 'ปืนพกคู่',
     ['รัวค้อนปืน', 'ลูกปรายกระจาย', 'ระเบิดดินปืน', 'ยิงดาวตก', 'บรรจุกระสุนพิเศษ', 'ปลดขีดจำกัด']),
    ('ธนูพราน', 'ราคะ', 'ธนู',
     ['ยิงคู่', 'ห่าฝนธนู', 'ธนูกระแทก', 'พายุศร', 'ตาทิพย์', 'เล็งจุดตาย']),
    ('เวทน้ำแข็ง', 'ราคะ', 'ออร์บ',
     ['หอกน้ำแข็ง', 'พายุหิมะ', 'หอกธารน้ำแข็ง', 'ผลึกระเบิด', 'ยุคน้ำแข็ง', 'พรเร่งร่าย']),
    ('ซามูไรเลือด', 'ริษยา', 'ดาบ',
     ['ผ่าโลหิต', 'ฟันจันทร์เสี้ยว', 'ดื่มโลหิต', 'จันทร์สีเลือด', 'บ้าคลั่ง', 'ใส่ธาตุดาบ']),
    ('นายพรานกับหมาป่า', 'ริษยา', 'ธนู',
     ['ธนูเขี้ยวหมาป่า', 'ห่าฝนธนู', 'เรียกหมาป่า', 'เหยี่ยวโฉบล่า', 'สั่งขย้ำ', 'หอนเรียกพลัง']),
    ('เวทไฟ', 'ตะกละ', 'คทา',
     ['ลูกไฟ', 'ไฟวิญญาณ', 'อุกกาบาตถล่ม', 'วงแหวนเพลิง', 'เพลิงตามติด', 'ไฟศรัทธา']),
    ('ยมทูตเคียว', 'ตะกละ', 'เคียวใหญ่',
     ['ฟันเก็บเกี่ยว', 'ประหารใต้จันทร์', 'เกี่ยววิญญาณ', 'พายุวิญญาณ', 'ผ้าคลุมแห่งความตาย', 'บ้าคลั่ง']),
    ('ซัมมอนเวท', 'เกียจคร้าน', 'ตะเกียง',
     ['ไฟวิญญาณ', 'ภูตตะเกียง', 'เรียกวิญญาณ', 'ปักคบเพลิง', 'ดาบเวทลอย', 'มือประทานพลัง']),
    ('นักเชิดหุ่น', 'เกียจคร้าน', 'ไม้เชิดหุ่น',
     ['ระบำหุ่น', 'รัดด้าย', 'สร้างหุ่นรบ', 'ขึงด้ายเหล็ก', 'โรงละครหุ่นเชิด', 'พรทั่วทัพ']),
]
GEMS_OF = {t: g for t, _, _, g in BUILDS}
# Levelling guide, like a build guide tells players: {build title: [(from level, notable), ...]} to walk to before the
# usual 70/30 split. Empty now: the defence wheels between the sins give every start HP within reach (before them the
# blood samurai had to fetch ผิวเหล็ก from the Wrath side at Lv 56, or it died to the dungeon 4 boss).
GUIDE = {}
AVOID_RUNES = {'รูนผนึกโลหิต', 'รูนเฮือกสุดท้าย', 'รูนเกราะเลือด', 'รูนเลือด'}   # HP costs and risks: player's choice, not auto-picked
CLEAR = 'เคลียร์ฝูง'
OFFENCE_SHARE = 0.70   # share of passive points spent on damage and SP; the rest on defence
ITEM_Q = 1.0         # affix value at Lv 96 = 100% of full: 85% quality x the +25% upgrades at +5 and +10


def spec(g):
    return g['_spec']


def pack_of(g):
    return SB.pack_of(g)


def is_dmg(g):
    return bool(g.get('damage')) and g['role'] != 'summon'


# ------------------------------------------------------------------ modifiers
class Mods:
    def __init__(self):
        self.gm = defaultdict(lambda: [1.0, 1.0])        # per gem damage (single target, pack)
        self.gm_fast = defaultdict(lambda: [1.0, 1.0])   # same, with speed runes folded in (fast model)
        self.inc = defaultdict(float)                    # per gem increased damage (tree)
        self.inc_min = 0.0
        self.inc_all = 0.0
        self.eff = defaultdict(lambda: 1.0)              # buff / aura / curse effect
        self.time = defaultdict(lambda: 1.0)
        self.cdm = defaultdict(lambda: 1.0)
        self.costm = defaultdict(lambda: 1.0)
        self.hpcost = set()
        self.aura = defaultdict(float)                   # crit critdmg spd_all spd_matk cdr taken
        self.taken_rune = 0.0
        self.wounds = 0
        self.taken_st = 0.0
        self.selfm = [1.0, 1.0]
        self.minm = [1.0, 1.0]
        self.procs = []                                  # (share of main DPS, pack factor, boss uptime)
        self.sp = self.regen = self.cost = 0.0
        self.blood = False
        self.min_speed = 0.0
        self.charge = 0.0
        self.cdr_hit = 0.0
        self.aura_eff = defaultdict(lambda: 1.0)
        self.overload = 0.0
        self.shadow_per = 0.0
        self.shadow_n = 0.0
        self.minion_share = 0.0
        self.crit_g = defaultdict(float)
        self.inc_min_scope = defaultdict(float)
        self.hybrid = 0.0
        self.wound_amp = 0.0
        self.aura_all = 1.0                              # buffs, auras and curses together (for the fast model)
        self.nt = {}                                     # totals of the ninja nodes, and what they come to (ninja_tree.py)
        self.live = [1.0, 1.0]
        self.boost = {}
        self.clone_s, self.clone_up, self.clone_k = 0.0, 1.0, 1.0
        self.notes = []

    def copy(self):
        c = Mods.__new__(Mods)
        c.__dict__ = {k: v.copy() if isinstance(v, (dict, list, set)) else v for k, v in self.__dict__.items()}
        for d in (c.gm, c.gm_fast):
            for name in d:
                d[name] = d[name][:]
        return c

    def g_mul(self, name, st_, pk_, fast=None):
        self.gm[name][0] *= st_
        self.gm[name][1] *= pk_
        f = fast or (st_, pk_)
        self.gm_fast[name][0] *= f[0]
        self.gm_fast[name][1] *= f[1]


def scope_fits(scope, g, weapon):
    if scope == 'all':
        return True
    if scope.startswith('w:'):
        if weapon not in scope[2:].split('|'):
            return False
        return ('เวท' in g['tags']) if weapon in CASTER else ('โจมตี' in g['tags'])
    if scope == 'กายภาพ!':
        return g['element'] == 'กายภาพ'
    ninja = NT.fits(scope, g)
    return scope in g['tags'] if ninja is None else ninja


def apply_mod(M, m, build, src=''):
    """One tree / ascendancy / keystone mod."""
    k = m[0]
    names = build['gems']
    gems = [BY[n] for n in names]
    W = build['weapon']
    if k == 'inc':
        for g in gems:
            if g['role'] == 'summon' and NT.fits(m[1], g) is None:
                if m[1] == 'มินเนียน':
                    M.inc[g['name']] += m[2]
                    M.inc_min_scope[g['name']] += m[2]
            elif scope_fits(m[1], g, W):
                # damage-over-time bonuses count 40% on gems that mostly hit (their DoT part)
                part = 0.4 if (m[1] == 'ต่อเนื่อง' and g['role'] != 'dot') else 1.0
                M.inc[g['name']] += m[2] * part
        if m[1] == 'all':
            M.inc_all += m[2]
            for g in gems:
                if g['role'] == 'summon':
                    M.inc[g['name']] += m[2]
    elif k == 'more':
        for g in gems:
            if (g['role'] != 'summon' or NT.fits(m[1], g) is not None) and scope_fits(m[1], g, W):
                M.g_mul(g['name'], 1 + m[2], 1 + m[2])
    elif k == 'more_pack':
        for g in gems:
            if g['role'] != 'summon' and scope_fits(m[1], g, W):
                M.g_mul(g['name'], 1.0, 1 + m[2])
    elif k == 'more_st':
        for g in gems:
            if g['role'] != 'summon' and scope_fits(m[1], g, W):
                M.g_mul(g['name'], 1 + m[2], 1.0)
    elif k == 'cond':                 # conditional "all damage": you and your minions
        for mm in (M.selfm, M.minm):
            mm[0] *= 1 + m[1] * m[2]
            mm[1] *= 1 + m[1] * m[2]
    elif k == 'cond_tag':
        for g in gems:
            if m[1] in g['tags']:
                M.g_mul(g['name'], 1 + m[2] * m[3], 1 + m[2] * m[3])
    elif k in ('speed', 'crit', 'critdmg', 'cdr', 'taken'):
        M.aura[{'speed': 'spd_all'}.get(k, k)] += m[1]
    elif k == 'speed_cast':
        M.aura['spd_matk'] += m[1]
    elif k == 'speed_tag':
        for g in gems:
            if m[1] in g['tags'] and g['role'] in ('spam', 'channel'):
                M.g_mul(g['name'], 1.0, 1.0, fast=(1 + m[2] / (1 + M.aura['spd_all']), 1 + m[2] / (1 + M.aura['spd_all'])))
                M.time[g['name']] /= 1 + m[2]
    elif k == 'crit_tag':
        for g in gems:
            if m[1] in g['tags'] or (m[1] == 'โจมตี' and g['role'] == 'summon' and g['power'] == 'ATK'):
                M.crit_g[g['name']] += m[2]
    elif k == 'crit_w':
        if W in m[1].split('|'):
            M.aura['crit'] += m[2]
    elif k == 'taken_st':
        M.taken_st += m[1]
    elif k == 'pen':
        f = (1 - BR.DEF_REDUCTION * (1 - m[1])) / (1 - BR.DEF_REDUCTION)
        for g in gems:
            if 'โจมตี' in g['tags']:
                M.g_mul(g['name'], f, f)
    elif k == 'area':
        for g in gems:
            if 'พื้นที่' in g['tags']:
                M.g_mul(g['name'], 1.0, 1 + 0.7 * m[1])
    elif k == 'proc':
        tag = m[5] if len(m) > 5 else 'all'
        main = build.get('main')
        if tag == 'all' or (main and tag in BY[main]['tags']):
            M.procs.append((m[1], m[2], m[3]))
    elif k == 'minion':
        M.minm[0] *= 1 + m[1]
        M.minm[1] *= 1 + m[1]
    elif k == 'minion_pack':
        M.minm[1] *= 1 + m[1]
    elif k == 'minion_speed':
        M.min_speed += m[1]
    elif k == 'sp':
        M.sp += m[1]
    elif k == 'regen':
        M.regen += m[1]
    elif k == 'cost':
        M.cost += m[1]
    elif k == 'blood_pact':
        M.blood = True
    elif k == 'still':
        for mm in (M.selfm, M.minm):
            mm[0] *= 1 + m[1] * m[2]
            mm[1] *= 1 + m[1] * m[2]
    elif k == 'frenzy':
        for mm in (M.selfm, M.minm):
            mm[0] *= 1 + 0.25 * m[1]
            mm[1] *= 1 + m[1]
    elif k == 'focus':
        for mm in (M.selfm, M.minm):
            mm[0] *= 1 + m[1]
            mm[1] *= 1 - m[2]
    elif k == 'overload':
        M.overload = m[1]
    elif k == 'hybrid':
        M.hybrid = m[1]
    elif k == 'minion_share':
        M.minm[0] *= 1 + m[1]
        M.minm[1] *= 1 + m[1]
        M.selfm[0] *= 1 - m[2]
        M.selfm[1] *= 1 - m[2]
    elif k == 'gem':
        if m[1] in names:
            M.g_mul(m[1], 1 + m[2], 1 + m[2])
    elif k == 'tag':
        for g in gems:
            if g['name'] != m[3] and m[1] in g['tags']:
                if g['role'] == 'summon':
                    M.minm  # minions get the branch bonus through their own gem
                    M.g_mul(g['name'], 1 + m[2], 1 + m[2])
                else:
                    M.g_mul(g['name'], 1 + m[2], 1 + m[2])
    elif k == 'heal_buff':
        if m[1] in names:
            cd = BY[m[1]].get('cooldown_s') or 10
            up = min(1.0, m[3] / cd)
            M.selfm[0] *= 1 + m[2] * up
            M.selfm[1] *= 1 + m[2] * up
    elif k == 'aura':
        if m[1] in names:
            M.aura_eff[m[1]] *= 1 + m[2]
    elif k == 'minion_up':
        M.minm[0] *= 1 + m[1] * min(1.0, m[2] / m[3])
        M.minm[1] *= 1 + m[1] * min(1.0, m[2] / m[3])
    elif k == 'envy':
        M.shadow_per = m[1]
    elif k == 'form':
        up = FORM_UPTIME
        M.selfm[0] *= 1 + m[1] * up
        M.selfm[1] *= 1 + m[1] * up
        for sub in m[2]:
            apply_form_sub(M, sub, build, up)
    elif k == 'power':                # ATK / MATK of the weapon: everything you and your minions do
        for mm in (M.selfm, M.minm):
            mm[0] *= 1 + m[1]
            mm[1] *= 1 + m[1]
    elif k == 'speed_atk':
        M.aura['spd_atk'] += m[1]
    elif k == 'speed_atk_wounded':    # only against wounded enemies (about 70% of the time with wounds)
        M.aura['spd_atk'] += m[1] * 0.7
    elif k == 'aura_all':
        M.aura_all *= 1 + m[1]
        for g in gems:
            if g['role'] == 'aura':
                M.aura_eff[g['name']] *= 1 + m[1]
            elif g['role'] in ('buff', 'curse'):
                M.eff[g['name']] *= 1 + m[1]
    elif k == 'wounds':
        M.wounds = max(M.wounds, m[1])
    elif k == 'wound_amp':
        M.wound_amp += m[1]
    elif k == 'own':                  # your own damage, not that of minions and clones
        M.selfm[0] *= 1 + m[1]
        M.selfm[1] *= 1 + m[1]
    elif k == 'slower':
        for g in gems:
            if scope_fits(m[1], g, W):
                M.cdm[g['name']] *= 1 + m[2]
                M.g_mul(g['name'], 1.0, 1.0, fast=(1 / (1 + m[2]), 1 / (1 + m[2])))
    elif NT.add(M.nt, m):             # ninja nodes: worked out together in finish()
        pass
    elif k in ('def', 'hp', 'mdef', 'flee', 'res', 'dr', 'leech', 'regen_hp', 'move', 'unbreakable'):
        pass
    else:
        raise SystemExit(f'unknown mod {m} from {src}')


def apply_form_sub(M, sub, build, up):
    k = sub[0]
    if k == 'formx':
        M.selfm[0] *= 1 + sub[1] * up
        M.selfm[1] *= 1 + sub[1] * up
    elif k == 'tag_form':
        for n in build['gems']:
            if sub[1] in BY[n]['tags']:
                M.g_mul(n, 1 + sub[2] * up, 1 + sub[2] * up)
    elif k == 'minion_form':
        M.minm[0] *= 1 + sub[1] * up
        M.minm[1] *= 1 + sub[1] * up
    elif k == 'envy_form':
        M.shadow_n += sub[1] * up
    elif k == 'proc_form':
        M.procs = [(s * (1 + sub[1] * up), p, u) for s, p, u in M.procs]
    elif k in ('speed', 'crit', 'critdmg', 'cdr'):
        M.aura[{'speed': 'spd_all'}.get(k, k)] += sub[1] * up
    elif k == 'def':
        pass
    else:
        raise SystemExit(f'unknown form mod {sub}')


def apply_rune(M, gname, rune, ti):
    g = BY[gname]
    t = rune['tiers'][ti]
    p = t['params']
    model = rune['_model']
    if rune['name'] == 'รูนเลือด':
        M.hpcost.add(gname)
    elif t['sp_mult']:
        M.costm[gname] *= t['sp_mult']
    if model == 'taken':
        M.taken_rune = max(M.taken_rune, p['x'])
        return
    if model == 'charge':
        M.charge = max(M.charge, p['x'])
        return
    if model == 'cdr_hit':
        M.cdr_hit = max(M.cdr_hit, p['sec'])
        return
    if model == 'thorn_apply':
        M.wounds = max(M.wounds, p['n'])
        return
    if model == 'flat':
        M.procs.append((p['share'] * 1.9, 3.5, 1.0))
        return
    if model in ('thorn_amp', 'thorn_burst') and not M.wounds:
        M.notes.append(f'{rune["name"]} ไม่มีผลเพราะไม่มีรูนหนามปัก')
    ctx = BR.gem_ctx(g)
    st_, pk_ = BR.MODELS[model](p, ctx)
    if g['role'] in ('buff', 'aura', 'curse', 'heal', 'shield') and not g.get('damage'):
        if model == 'fast':
            M.cdm[gname] *= 1 - p['s']
            M.eff[gname] *= 1 - p['less']
        else:
            M.eff[gname] *= st_
        return
    if g['role'] == 'summon' and model in ('fast', 'heavy'):
        if model == 'fast':
            M.cdm[gname] *= 1 - p['s']
            M.g_mul(gname, 1 - p['less'], 1 - p['less'])
        else:
            M.g_mul(gname, (1 + p['x']) / (1 + p['s']), (1 + p['x']) / (1 + p['s']))
        return
    if model == 'fast':      # the event sim uses real cast / cooldown changes
        M.time[gname] *= 1 - p['s']
        M.cdm[gname] *= 1 - p['s']
        M.g_mul(gname, 1 - p['less'], 1 - p['less'], fast=(st_, pk_))
    elif model == 'heavy':
        M.time[gname] *= 1 + p['s']
        M.cdm[gname] *= 1 + p['s']
        M.g_mul(gname, 1 + p['x'], 1 + p['x'], fast=(st_, pk_))
    else:
        M.g_mul(gname, st_, pk_)


def finish(M, build):
    """Sin power and things that depend on everything else."""
    s = SIN[build['sin']]['model']
    if 'self' in s:
        M.selfm[0] *= s['self'][0]
        M.selfm[1] *= s['self'][1]
    if 'minion' in s:
        M.minm[0] *= s['minion'][0]
        M.minm[1] *= s['minion'][1]
    if 'short' in s:
        for n in build['gems']:
            g = BY[n]
            if g['role'] in ('spam', 'channel') or (is_dmg(g) and (g.get('cooldown_s') or 99) <= 4):
                M.g_mul(n, 1 + s['short'], 1 + s['short'])
    if 'shadows' in s:
        per = M.shadow_per or s['shadows']
        n = 2 + M.shadow_n
        for mm in (M.selfm, M.minm):
            mm[0] *= 1 + n * per
            mm[1] *= 1 + n * per
    if M.hybrid:
        gems = [BY[n] for n in build['gems']]
        own = [g['name'] for g in gems if is_dmg(g)]
        mins = [g['name'] for g in gems if g['role'] == 'summon']
        if own and mins:
            min_bonus = max(M.inc_min_scope[n] for n in mins)
            own_bonus = st.mean(M.inc[n] - M.inc_all for n in own)
            for n in own:
                M.inc[n] += M.hybrid * min_bonus
            for n in mins:
                M.inc[n] += M.hybrid * own_bonus
    if M.wounds:
        w = 0.015 * (1 + M.wound_amp)
        M.taken_st += w * 10
        M.aura['taken_pk_w'] = w * min(10, 2 + 2 * M.wounds)
    M.aura['taken'] += M.taken_rune
    if M.nt:
        NT.average(M, [BY[n] for n in build['gems']], build.get('main'), NINJA)
    return M


def main_of(names):
    """The first main skill of a build: the one that swings all the time."""
    return next((n for n in names if BY[n]['role'] in ('spam', 'channel')), None)


# ------------------------------------------------------------------ event simulation
class FullSim:
    def __init__(self, names, pack, unlimited, M=None):
        self.M = M
        self.g = [BY[n] for n in names]
        self.pack, self.unlimited = pack, unlimited
        self.t = 0.0
        res = sum(g.get('sp_reserve_pct', 0) for g in self.g
                  if g['role'] == 'aura' and g['name'] not in M.hpcost and not M.blood) / 100
        self.maxsp = MAXSP * (1 + M.sp) * (1 - res)
        self.regen = MAXSP * (1 + M.sp) * REGEN * (1 + M.regen)
        # the second bar: ninja gems pay chakra
        self.fullch, reserve = NT.full_bar(M, NINJA), NT.held(M, self.g)
        self.maxch = self.fullch - reserve
        self.chregen = NT.income(M, self.g, main_of(names), pack, NINJA, LEVEL)
        self.one = M.nt.get('one_bar')
        if self.one:                             # one bar in % of the old ones
            self.maxsp = 100 * self.one - 100 * res - 100 * reserve / self.fullch
            self.regen = NINJA['tree']['one_bar_regen'] * (100 * REGEN * (1 + M.regen) + 100 * self.chregen / self.fullch)
        self.sp, self.ch = self.maxsp, self.maxch
        self.cd = {g['name']: 0.0 for g in self.g}
        self.buffs, self.minions = [], []
        self.dmg = 0.0
        self.starved = 0.0
        self.aura = {k: v for k, v in M.aura.items()}
        self.charges = 0
        self.main_uses = 0
        self.rec = defaultdict(lambda: defaultdict(float))   # per-source records for the fast model
        for g in self.g:
            if g['role'] == 'aura':
                ef = M.eff[g['name']] * M.aura_eff[g['name']]
                for fx in g.get('effects', []):
                    if fx['label'] in SB.EFFECTS:
                        k, mm = SB.EFFECTS[fx['label']]
                        self.aura[k] = self.aura.get(k, 0) + fx['L20'] / 100 * mm * ef

    def fx(self):
        out = dict(self.aura)
        for end, eff, _ in self.buffs:
            if end > self.t:
                for k, v in eff.items():
                    out[k] = out.get(k, 0) + v
        return out

    def mult(self, g, f, minion=False, generic=False):
        M = self.M
        pw = spec(g).get('pw') or g['power'] if g else 'ATK'
        atk = pw == 'ATK' or (g and g['power'] == 'ATK')
        base_inc = f.get('dmg_all', 0) + (f.get('dmg_atk', 0) + f.get('dmg_atk_min', 0) if atk else f.get('dmg_matk', 0))
        if minion:
            base_inc = f.get('dmg_min', 0) + f.get('dmg_atk_min', 0) + f.get('dmg_all', 0)
        if g and 'ไฟ' in (g['element'] or ''):
            base_inc += f.get('dmg_fire', 0)
        tree_inc = M.inc_all if generic else M.inc[g['name']]
        crit = BASE_CRIT + f.get('crit', 0) + (0 if generic else M.crit_g[g['name']]
                                               + sum(B.SPECIAL_CRIT.get(x, 0) for x in spec(g).get('sp', [])))
        cdmg = f.get('critdmg', 0)
        if M.overload:
            cdmg = 0.0
        cf = (1 + crit * (0.5 + cdmg)) / (1 + BASE_CRIT * 0.5)
        if M.overload:
            hits6 = 8.0
            cf *= 1 + M.overload * (1 - (1 - min(crit, 1.0)) ** hits6)
        taken = 1 + f.get('taken', 0) + (1.5 * f.get('taken_min2', 0) if minion else f.get('taken_min2', 0))
        taken += M.taken_st if not self.pack else f.get('taken_pk_w', 0)
        v = (1 + base_inc + tree_inc) * cf * taken * M.live[1 if self.pack else 0]
        # record for the fast model
        return v, base_inc, crit, cdmg, taken

    def speed(self, g, f):
        atk = g['power'] == 'ATK'
        return 1 + f.get('spd_all', 0) + (f.get('spd_atk', 0) + f.get('spd_atk_min', 0) if atk else f.get('spd_matk', 0))

    def cost(self, g):
        if self.M.blood or g['name'] in self.M.hpcost or (self.one and g['role'] in ('spam', 'channel')):
            return 0
        if g.get('ninja_school'):
            c = min(self.maxch, g.get('chakra_cost', 0) * self.M.costm[g['name']])
            return 100 * c / self.fullch if self.one else c
        c = g.get('sp_cost')
        c = c['L20'] * self.M.costm[g['name']] * max(0.5, 1 - self.M.cost) if c else 0
        return 100 * c / (MAXSP * (1 + self.M.sp)) if self.one else c

    def own_bar(self, g):
        return bool(g.get('ninja_school')) and not self.one

    def advance(self, dt, acting=None):
        M = self.M
        f = self.fx()
        x = 1 if self.pack else 0
        for end, dps, g in self.minions:
            live = max(0.0, min(end, self.t + dt) - self.t)
            spd = 1 + f.get('spd_atk_min', 0) + M.min_speed
            v, inc, c, cd_, tk = self.mult(g, f, minion=True)
            amt = dps * live * v * spd * (spec(g).get('mpack', 1.0) if self.pack else 1) * M.gm[g['name']][x] * M.minm[x]
            self.dmg += amt
            r = self.rec['min:' + g['name']]
            r['dmg'] += amt
            r['w_inc'] += amt * inc
            r['w_c'] += amt * c
            r['w_cd'] += amt * cd_
            r['w_tk'] += amt * tk
            r['w_spd'] += amt * (spd - 1)
        # tree / ascendancy procs run on the clock
        for share, pk, up in M.procs:
            v, inc, c, cd_, tk = self.mult(None, f, generic=True)
            amt = share * DMAIN * dt * (pk if self.pack else up) * v * M.selfm[x]
            self.dmg += amt
            self.rec['proc']['dmg'] += amt
        self.minions = [m for m in self.minions if m[0] > self.t + dt]
        for k in self.cd:
            self.cd[k] = max(0.0, self.cd[k] - dt * (1 + f.get('cdr', 0)))
        self.sp = min(self.maxsp, self.sp + self.regen * dt)
        self.ch = min(self.maxch, self.ch + self.chregen * dt)
        self.t += dt

    def hit(self, g, amount, key=None):
        M = self.M
        f = self.fx()
        x = 1 if self.pack else 0
        pk = pack_of(g) if self.pack else 1
        if 'bonus_status' in spec(g).get('sp', []) and self.applies_status(g):
            amount *= 1.5
        for sp, extra in B.CLONE_BONUS.items():        # stronger with live shadow clones (แยกเงาร่าง in the build)
            if sp in spec(g).get('sp', []) and any(spec(o).get('clones') for o in self.g):
                amount *= 1 + extra * M.clone_k
        amount *= SB.special_avg(g, self.pack) * M.boost.get(g['name'], (1.0, 1.0))[x]
        v, inc, c, cd_, tk = self.mult(g, f)
        amt = amount * v * pk * M.gm[g['name']][x] * M.selfm[x]
        self.dmg += amt
        r = self.rec[key or g['name']]
        r['dmg'] += amt
        r['w_inc'] += amt * inc
        r['w_c'] += amt * c
        r['w_cd'] += amt * cd_
        r['w_tk'] += amt * tk

    def applies_status(self, g):
        want = {'ระเบิดพิษ': ('พิษ',), 'ผลิบานโลหิต': ('เลือดไหล',), 'ผลึกระเบิด': ('ช้าลง', 'แช่แข็ง')}.get(g['name'], ())
        for o in self.g:
            if o is g:
                continue
            dot = o.get('dot') or {}
            if dot.get('status') in want or any(c['status'] in want for c in o['cc']):
                return True
        return False

    def ready(self, g):
        return self.cd[g['name']] <= 0 and self.has(g)

    def has(self, g):
        return self.unlimited or (self.ch if self.own_bar(g) else self.sp) >= self.cost(g)

    def pay(self, g, share=1.0):
        c = self.cost(g) * share
        if self.own_bar(g):
            self.ch -= c
            self.rec[g['name']]['ch'] += c
        else:
            self.sp -= c
            self.rec[g['name']]['sp'] += c

    def use(self, g, cd):
        self.pay(g)
        self.rec[g['name']]['uses'] += 1
        self.cd[g['name']] = cd * self.M.cdm[g['name']]

    def run(self):
        M = self.M
        x = 1 if self.pack else 0
        spam = [g for g in self.g if g['role'] in ('spam', 'channel') and 'spam_dot' not in spec(g).get('sp', [])]
        key = (lambda g: SB.spam_dps(g) * (pack_of(g) if self.pack else 1) * M.gm[g['name']][x] / M.time[g['name']])
        main = max(spam, key=key) if spam else None
        self.main = main
        procs = []
        for g in self.g:
            if g['role'] == 'aura':
                ef = M.eff[g['name']] * M.aura_eff[g['name']]
                for fx in g.get('effects', []):
                    if '(% ' in fx['label']:
                        rate = next(xx[1] for xx in spec(g)['fx'] if xx[0] == 'proc')
                        procs.append((g, fx['L20'] / 100 * rate * ef))
        while self.t < FIGHT:
            f = self.fx()
            acted = False
            for g in self.g:
                role, e = g['role'], spec(g)
                if role == 'buff' and self.ready(g) and not any(b[2] is g and b[0] > self.t + 1 for b in self.buffs):
                    eff = {}
                    for fx in g.get('effects', []):
                        if fx['label'] in SB.EFFECTS:
                            k, mm = SB.EFFECTS[fx['label']]
                            eff[k] = eff.get(k, 0) + fx['L20'] / 100 * mm * M.eff[g['name']]
                    if SB.fx_label_next6(g):
                        eff['dmg_all'] = eff.get('dmg_all', 0) + 0.40 * 1.4 * 0.5 * M.eff[g['name']]
                    self.buffs.append((self.t + e['t'] + (e.get('dur') or 6), eff, g))
                    self.use(g, e['cd'])
                    self.advance(e['t'] or 0.3)
                    acted = True
                    break
                if role == 'curse' and self.ready(g) and not any(b[2] is g and b[0] > self.t for b in self.buffs):
                    eff = {}
                    for fx in g.get('effects', []):
                        if fx['label'] in SB.EFFECTS:
                            k, mm = SB.EFFECTS[fx['label']]
                            eff[k] = eff.get(k, 0) + fx['L20'] / 100 * mm * M.eff[g['name']] * M.aura_eff[g['name']]
                    self.buffs.append((self.t + e['dur'], eff, g))
                    self.use(g, e['cd'])
                    self.advance(e['t'] or 0.3)
                    acted = True
                    break
                if role == 'summon' and self.ready(g):
                    live = [m for m in self.minions if m[2] is g]
                    more = M.clone_s if e.get('clones') else 0.0
                    cap = e.get('cap') or e.get('n', 1)
                    per_minion = g['damage']['L20'] / 100 / e['every']
                    if e.get('dur') is None:
                        if live:
                            continue
                        self.minions.append((1e9, per_minion * e.get('n', 1), g))
                    else:
                        if e.get('cap'):
                            if len(live) >= cap:
                                continue
                            for _ in range(min(e['n'], cap - len(live))):
                                self.minions.append((self.t + e['dur'] + more, per_minion, g))
                        else:
                            if live and live[0][0] - self.t > e['cd'] * M.cdm[g['name']]:
                                continue
                            self.minions = [m for m in self.minions if m[2] is not g]
                            self.minions.append((self.t + e['dur'] + more, per_minion * e.get('n', 1), g))
                    self.use(g, e['cd'])
                    self.advance(0.5)
                    acted = True
                    break
            if acted:
                continue
            ready = [g for g in self.g if g['role'] in ('burst', 'dot', 'trap', 'util') and g.get('damage') and self.ready(g)]
            if ready:
                g = max(ready, key=lambda g: SB.use_damage(g) * (pack_of(g) if self.pack else 1) * M.gm[g['name']][x])
                e = spec(g)
                need_minion = 'needs_minion' in e.get('sp', []) and not self.minions
                if not need_minion:
                    bonus = 1 + self.charges * M.charge if M.charge else 1
                    self.charges = 0
                    self.use(g, e['cd'])
                    self.hit(g, SB.use_damage(g) * bonus)
                    dt = e['t'] * M.time[g['name']] / self.speed(g, f)
                    for pg, dps in procs:
                        self.hit(pg, dps * dt, key='aura:' + pg['name'])
                    self.advance(dt)
                    continue
            if main and self.has(main):
                e = spec(main)
                if main['role'] == 'channel':
                    dt = 0.25
                    self.pay(main, dt)
                    self.rec[main['name']]['uses'] += dt
                    self.hit(main, SB.spam_dps(main) * dt * self.speed(main, f))
                else:
                    dt = e['t'] * M.time[main['name']] / self.speed(main, f)
                    self.use(main, 0)
                    self.hit(main, SB.spam_dps(main) * e['t'])
                self.main_uses += 1
                if M.charge and self.main_uses % 4 == 0:
                    self.charges = min(3, self.charges + 1)
                if M.cdr_hit:
                    cut = min(M.cdr_hit, dt)
                    for k in self.cd:
                        if k != main['name']:
                            self.cd[k] = max(0.0, self.cd[k] - cut)
                for pg, dps in procs:
                    self.hit(pg, dps * dt, key='aura:' + pg['name'])
                self.advance(dt)
            else:
                self.starved += 0.8
                amt = 1.0 * (pack_of(main) if (self.pack and main) else 1) * M.selfm[x]
                self.dmg += amt
                self.rec['basic']['dmg'] += amt
                self.advance(0.8)
        return self.dmg / FIGHT, self.starved / FIGHT


def make_mods(build, runes=None, nodes=(), asc=None, notables=(), level=LEVEL, items=None):
    return finish(raw_mods(build, runes, nodes, asc, notables, items), build)


def add_nodes(M, nodes, build):
    for nid in nodes:
        for m in NODES[nid]['mods']:
            apply_mod(M, m, build, NODES[nid]['name'])
    return M


def raw_mods(build, runes=None, nodes=(), asc=None, notables=(), items=None):
    """All mods of a build added up, before finish()."""
    M = add_nodes(Mods(), nodes, build)
    if asc is not None:
        for n in notables:
            for m in asc['notables'][n]['mods']:
                apply_mod(M, m, build, asc['notables'][n]['name'])
    for gname, picks in (runes or {}).items():
        for rname, ti in picks:
            apply_rune(M, gname, RBY[rname], ti)
    if items:
        apply_items(M, build, items)
    return M


# ------------------------------------------------------------------ items
# items = {'aff': {slot: [(affix key, value as a fraction)]}, 'pow': [(power name, tier)], 'set': (set name, tier) or None}
W_SLOT, A_SLOT, H_SLOT = 'อาวุธ', 'เครื่องประดับ', 'หมวก'
_PCACHE = {}
TRIAL = {}          # calibration trials: ('P' or 'S', name) -> scale on top of the loaded numbers


def scaled(prm, keys, k):
    return prm if k == 1.0 else {kk: (v * k if kk in keys else v) for kk, v in prm.items()}


def weapon_class(build):
    return 'อาวุธร่าย' if build['weapon'] in CASTER else 'อาวุธกายภาพ'


def gem_mults(sim, prm, build, key):
    key = key + (tuple(build['gems']),)           # the level curve uses the same build with fewer gems
    if key not in _PCACHE:
        out = []
        for n in build['gems']:
            g = BY[n]
            if BI.fits(sim['use'], sim['model'], g):
                st_, pk_ = BI.MODELS[sim['model']](prm, BR.gem_ctx(g))
                out.append((n, st_, pk_))
        _PCACHE[key] = out
    return _PCACHE[key]


def apply_affix(M, key, v, build):
    mod = AFF[key]['sim_mod']
    apply_mod(M, (mod[0], mod[1], v) if mod[0] == 'inc' else (mod[0], v), build, key)


def is_hybrid(build):
    gems = [BY[n] for n in build['gems']]
    return any(g['role'] == 'summon' for g in gems) and any(is_dmg(g) for g in gems)


def apply_power(M, pname, ti, build):
    p = PWR[pname]
    if p['sim'].get('needs') == 'hybrid' and not is_hybrid(build):
        return
    k = TRIAL.get(('P', pname), 1.0)
    prm = scaled(p['tiers'][ti]['params'], set(p['sim']['scaled']), k)
    if p['kind'] == 'tag':
        for n, st_, pk_ in gem_mults(p['sim'], prm, build, ('P', pname, ti, build['title'], k)):
            M.g_mul(n, st_, pk_)
    for kind, key in p['sim']['mods']:
        apply_mod(M, (kind, prm[key]), build, pname)


def apply_set(M, sname, ti, build):
    s = SETS[sname]
    sim = s['sim']
    k = TRIAL.get(('S', sname), 1.0)
    prm = scaled(s['three']['tiers'][ti]['params'], set(sim['scaled']), k)
    if sim['model'] == 'flat':              # same as a flat-damage rune
        M.procs.append((prm['share'] * 1.9, 3.5, 1.0))
    elif sim['model'] == 'helpers':
        M.procs.append((prm['share'] * prm['n'] * 1.9, 1.75, prm['up']))
    else:
        for n, st_, pk_ in gem_mults(sim, prm, build, ('S', sname, ti, build['title'], k)):
            M.g_mul(n, st_, pk_)
    if sname == 'เซ็ตหมูป่าตะกละ':
        M.wounds = max(M.wounds, 2)


def apply_items(M, build, items):
    for slot, picks in items['aff'].items():
        for key, v in picks:
            apply_affix(M, key, v, build)
    for pname, ti in items['pow']:
        apply_power(M, pname, ti, build)
    if items.get('set'):
        apply_set(M, items['set'][0], items['set'][1], build)


def affix_pool(build, slot):
    wc = weapon_class(build)
    return [a['key'] for a in AFFIX_L if slot in a['slots'] and a['sim_mod'] and a['only'] in (None, wc)]


def affix_v(key, level, q):
    return BI.affix_value(AFF[key], level) / 100 * q


def power_pool(build, cat):
    out = []
    for p in POWER_L:
        if p['cat'] != cat:
            continue
        if cat == 'atk' and p['kind'] == 'tag' and not gem_mults(p['sim'], p['tiers'][2]['params'], build,
                                                                    ('P', p['name'], 2, build['title'])):
            continue
        if cat == 'sup' and not p['sim']['mods']:
            continue
        out.append(p['name'])
    return out


def pick_items(F, build, runes, nodes, asc, combo):
    """Greedy like a player: best affix one at a time (weapon 3, accessory 3, helmet 1 for SP or cooldown),
    then the best two attack powers and one support power; then each boss set instead of three legendaries."""
    sc = lambda it: F.score(make_mods(build, runes, nodes, asc, combo, items=it))  # noqa: E731
    pools = {s_: affix_pool(build, s_) for s_ in (W_SLOT, A_SLOT, H_SLOT)}

    def fill(items, caps):
        cur = sc(items)
        while True:
            best = None
            for slot, cap in caps.items():
                have = {k for k, _ in items['aff'][slot]}
                if len(have) >= cap:
                    continue
                for key in pools[slot]:
                    if key in have:
                        continue
                    items['aff'][slot].append((key, affix_v(key, LEVEL, ITEM_Q)))
                    v = sc(items)
                    items['aff'][slot].pop()
                    if best is None or v > best[0]:
                        best = (v, slot, key)
            if best is None:
                return cur
            items['aff'][best[1]].append((best[2], affix_v(best[2], LEVEL, ITEM_Q)))
            cur = best[0]

    def add_power(items, cat):
        best = None
        used = {n for n, _ in items['pow']}
        for name in power_pool(build, cat):
            if name in used:
                continue
            items['pow'].append((name, 2))
            v = sc(items)
            items['pow'].pop()
            if best is None or v > best[0]:
                best = (v, name)
        if best:
            items['pow'].append((best[1], 2))

    leg = {'aff': {W_SLOT: [], A_SLOT: [], H_SLOT: []}, 'pow': [], 'set': None}
    fill(leg, {W_SLOT: 3, A_SLOT: 3, H_SLOT: 1})
    add_power(leg, 'atk')
    add_power(leg, 'atk')
    add_power(leg, 'sup')
    return try_sets(sc, leg)


def try_sets(sc, leg):
    """(the better of the legendaries and the best boss set, the legendaries, how each set compares)."""
    best = (sc(leg), leg)
    sets = {}
    for sname in SETS:
        it = set_loadout(leg, sname)
        v = sc(it)
        sets[sname] = v / best[0] if best[0] else 0
        if v > best[0] * 1.0001 and (best[1] is leg or v > best[0]):
            best = (v, it)
    return best[1], leg, sets


def set_loadout(leg, sname):
    """A full boss set instead of the legendary weapon, helmet and accessory: 2 affixes each, the support power moves."""
    return {'aff': {W_SLOT: leg['aff'][W_SLOT][:2], A_SLOT: leg['aff'][A_SLOT][:2], H_SLOT: list(leg['aff'][H_SLOT])},
            'pow': [x for x in leg['pow'] if PWR[x[0]]['cat'] == 'sup'], 'set': (sname, 2)}


def items_at(leg, L):
    """What a typical player wears at level L: rares then epics then legendaries, upgrades and quality growing."""
    k = 1 if L < 25 else (2 if L < 60 else 3)
    n_atk = 0 if L < 25 else (1 if L < 60 else 2)
    ti = tier_at(L)
    q = 0.85 + 0.15 * min(1.0, L / LEVEL)
    aff = {W_SLOT: [(key, affix_v(key, L, q)) for key, _ in leg['aff'][W_SLOT][:k]],
           A_SLOT: [(key, affix_v(key, L, q)) for key, _ in leg['aff'][A_SLOT][:k]],
           H_SLOT: [(key, affix_v(key, L, q)) for key, _ in leg['aff'][H_SLOT]] if L >= 30 else []}
    atk = [x for x in leg['pow'] if PWR[x[0]]['cat'] == 'atk'][:n_atk]
    sup = [x for x in leg['pow'] if PWR[x[0]]['cat'] == 'sup'] if L >= 45 else []
    return {'aff': aff, 'pow': [(n, ti) for n, _ in atk + sup], 'set': None}


# ------------------------------------------------------------------ fast model
class Fast:
    """Damage of a build as a sum of sources measured once in the base fight; each source scales with mods."""

    def __init__(self, build):
        self.build = build
        self.names = build['gems']
        self.base = {}
        self.main, self.reserve = {}, sum(BY[n].get('sp_reserve_pct', 0) for n in self.names
                                          if BY[n]['role'] == 'aura') / 100
        self.ninja = [n for n in self.names if BY[n].get('chakra_cost')]        # the skills that draw on the chakra bar
        M0 = make_mods(build)
        for pack in (False, True):
            s = FullSim(self.names, pack, True, M0)
            d, _ = s.run()
            self.base[pack] = (d, {k: dict(v) for k, v in s.rec.items()})
            self.main[pack] = s.main['name'] if s.main else None
            if not pack:
                build['main'] = self.main[pack]
        # what stronger buffs, auras and curses are worth to a finished build (about +200% damage from the tree and
        # items, so a buff's own + damage counts for less): two fights, one with 25% more effect
        self.aura_gain = {}
        for pack in (False, True):
            own = []
            for more in (0.0, 0.25):
                M = raw_mods(build)
                for n in self.names:
                    M.inc[n] += 2.0
                apply_mod(M, ('aura_all', more), build)
                s = FullSim(self.names, pack, True, finish(M, build))
                s.run()
                own.append(sum(r.get('dmg', 0) for k, r in s.rec.items() if not k.startswith('aura:')))
            self.aura_gain[pack] = (own[1] / own[0] - 1) / 0.25
        self.M0 = M0
        self._base = {}

    def dps(self, M, pack, sp_limited=True):
        d0, rec = self.base[pack]
        x = 1 if pack else 0
        buffs = 1 + self.aura_gain[pack] * (M.aura_all - 1)
        tot = by_chakra = by_sp = 0.0
        for key, r in rec.items():
            amt = r.get('dmg', 0)
            if not amt:
                continue
            if key in ('basic',):
                tot += amt / FIGHT * M.selfm[x] / self.M0.selfm[x]
                continue
            if key == 'proc':
                continue
            minion = key.startswith('min:')
            aura = key.startswith('aura:')
            name = key.split(':', 1)[1] if (minion or aura) else key
            g = BY[name]
            inc0 = r['w_inc'] / amt
            c0 = r['w_c'] / amt
            cd0 = r['w_cd'] / amt
            tk0 = r['w_tk'] / amt
            inc = M.inc_all if aura else M.inc[name]
            if minion and M.minion_share:
                pass
            f = (1 + inc0 + inc) / (1 + inc0)
            c = c0 + M.aura['crit'] + (0 if aura else M.crit_g[name])
            cdm = 0.0 if M.overload else cd0 + M.aura['critdmg']
            f *= (1 + c * (0.5 + cdm)) / (1 + c0 * (0.5 + cd0))
            if M.overload:
                f *= 1 + M.overload * (1 - (1 - min(c, 1.0)) ** 8)
            tk = tk0 + M.aura['taken'] + (M.aura.get('taken_pk_w', 0) if pack else M.taken_st)
            f *= tk / tk0
            M0 = self.M0       # the recorded base fight already includes M0: scale by the change only
            if name in M.boost and not aura:
                f *= M.boost[name][x]
            if M.clone_k != 1.0:
                f *= M.clone_up if spec(g).get('clones') else 1.0
                for sp, extra in B.CLONE_BONUS.items():
                    if sp in spec(g).get('sp', []):
                        f *= (1 + extra * M.clone_k) / (1 + extra)
            if minion:
                f *= (M.gm_fast[name][x] / M0.gm_fast[name][x] * M.minm[x] / M0.minm[x]
                      * (1 + M.min_speed) / (1 + M0.min_speed))
            elif aura:
                f *= M.selfm[x] / M0.selfm[x] * M.eff[name] * M.aura_eff[name]
            else:
                f *= M.gm_fast[name][x] / M0.gm_fast[name][x] * M.selfm[x] / M0.selfm[x]
                if g['role'] in ('spam', 'channel'):
                    f *= 1 + M.aura['spd_all'] + (M.aura['spd_matk'] if g['power'] == 'MATK' else M.aura['spd_atk'])
                else:
                    f *= 1 + M.aura['cdr'] * 0.8
            amt = amt / FIGHT * f * (1 if aura else buffs)
            tot += amt
            if name in self.ninja and not aura:
                by_chakra += amt
            elif g.get('sp_cost') and name != self.main[pack] and not aura:
                by_sp += amt
        for share, pk, up in M.procs:
            c = BASE_CRIT + M.aura['crit']
            cf = (1 + c * (0.5 + (0 if M.overload else M.aura['critdmg']))) / (1 + BASE_CRIT * 0.5)
            tot += share * DMAIN * (pk if pack else up) * (1 + M.inc_all) * cf * M.selfm[x]
        tot *= M.live[x]
        if sp_limited and not M.blood:
            tot = self.energy(M, pack, tot, by_chakra * M.live[x], by_sp * M.live[x])
        return tot

    def energy(self, M, pack, tot, by_chakra, by_sp):
        """The damage that is left when the bars do not fill as fast as the build would spend them."""
        gems = [BY[n] for n in self.names]
        need_cd, need_main = self.sp_need(M, pack)
        need, full = self.chakra_need(M, pack), NT.full_bar(M, NINJA)
        pool, comes = full - NT.held(M, gems), NT.income(M, gems, main_of(self.names), pack, NINJA, LEVEL)
        spmax = MAXSP * (1 + M.sp)
        main = lambda short: 1 - short / need_main * self.main_share(pack) * 0.95  # noqa: E731
        # a cooldown skill that has to wait is used less often; the main attack makes up for a quarter of it (measured on
        # the ninja kits with FullSim)
        if M.nt.get('one_bar'):
            have = 0.9 * ((100 * M.nt['one_bar'] - 100 * self.reserve - 100 * (full - pool) / full) / FIGHT
                          + NINJA['tree']['one_bar_regen'] * (100 * REGEN * (1 + M.regen) + 100 * comes / full))
            need = 100 * need_cd / spmax + 100 * need / full                    # the main skill is free
            if need > have:
                tot -= (by_chakra + by_sp) * (1 - have / need) * 0.75
            return tot
        have = pool / FIGHT + comes
        if self.build.get('ninja'):
            # a kit lives on this bar. In the game's own fights (game/tools/sim_fight.js) a dry bar costs it about twice its
            # share of the uses: the big skills and the buffs are what waits, not the cheap skills
            buff = self.aura_gain[pack] / (1 + self.aura_gain[pack])
            tot *= 1 - (1 - (1 - by_chakra / tot) * (1 - buff)) * min(1.0, 2 * max(0.0, 1 - 0.9 * have / need)) if need else 1.0
        elif need > have:
            tot -= by_chakra * (1 - have / need) * 0.75
        # the SP that comes in pays for the cooldown skills first; the main skill waits when it runs out
        # (10% stays unused: with SP near zero the big skills are not ready when their cooldown ends)
        have = 0.9 * spmax * ((1 - self.reserve) / FIGHT + REGEN * (1 + M.regen))
        if need_main and need_cd + need_main > have:
            tot *= main(need_main - max(0.0, have - need_cd))
        return tot

    def sp_need(self, M, pack):
        """SP per second the fight asks for: (cooldown skills and buffs, main skill)."""
        need = [0.0, 0.0]
        for key, r in self.base[pack][1].items():
            if not r.get('sp') or key in M.hpcost:
                continue
            g = BY[key]
            if g['role'] in ('spam', 'channel'):
                spd = (1 + M.aura['spd_all'] + (M.aura['spd_matk'] if g['power'] == 'MATK' else M.aura['spd_atk'])) / M.time[key]
            else:
                spd = (1 + M.aura['cdr'] * 0.8) / M.cdm[key]
            need[key == self.main[pack]] += r['sp'] / FIGHT * M.costm[key] * spd * max(0.5, 1 - M.cost)
        return need

    def chakra_need(self, M, pack):
        rec = self.base[pack][1]
        return sum(rec[n]['ch'] / FIGHT * M.costm[n] * (1 + M.aura['cdr'] * 0.8) / M.cdm[n]
                   for n in self.ninja if n in rec and rec[n].get('ch') and n not in M.hpcost)

    def main_share(self, pack):
        d0, rec = self.base[pack]
        m = self.main[pack]
        if not m or m not in rec:
            return 0.5
        return rec[m]['dmg'] / (d0 * FIGHT)

    def score(self, M, sp_limited=True):
        key = sp_limited
        if key not in self._base:
            self._base[key] = (self.dps(self.M0, False, sp_limited), self.dps(self.M0, True, sp_limited))
        s0, p0 = self._base[key]
        s = self.dps(M, False, sp_limited) / s0
        p = self.dps(M, True, sp_limited) / p0
        return 2 * s * p / (s + p)


# ------------------------------------------------------------------ optimisers
def rune_candidates(g):
    out = []
    for r in RUNES:
        if r['name'] in AVOID_RUNES or g['id'] not in r['fits']:
            continue
        if not is_dmg(g) and g['role'] != 'summon':
            if r['_model'] not in ('more', 'moon', 'fast', 'minion') and r['name'] != 'รูนเลือด':
                continue
            if g['role'] == 'aura' and r['_model'] == 'fast':
                continue
        out.append(r['name'])
    return out


def pick_runes(F, build, sockets=3, tier=2, nodes=(), asc=None, notables=(), items=None):
    picks = {n: [] for n in build['gems']}
    cands = {n: rune_candidates(BY[n]) for n in build['gems']}
    base = F.score(make_mods(build, picks, nodes, asc, notables, items=items))
    while True:
        best = None
        for n in build['gems']:
            if len(picks[n]) >= sockets:
                continue
            used = {r for r, _ in picks[n]}
            has_clear = any(RBY[r]['kind'] == CLEAR for r in used)
            for rn in cands[n]:
                if rn in used or (has_clear and RBY[rn]['kind'] == CLEAR):
                    continue
                trial = {k: list(v) for k, v in picks.items()}
                trial[n].append((rn, tier))
                sc = F.score(make_mods(build, trial, nodes, asc, notables, items=items))
                if best is None or sc > best[0]:
                    best = (sc, n, rn)
        if best is None:
            break
        if best[0] < base * 1.0005:
            # nothing adds damage any more: the rest of the sockets get utility runes (players pick to taste)
            for n in build['gems']:
                util = [r['name'] for r in RUNES if r['kind'] == 'อรรถประโยชน์' and BY[n]['id'] in r['fits']
                        and r['name'] not in AVOID_RUNES]
                for rn in util:
                    if len(picks[n]) >= sockets:
                        break
                    if rn not in {x for x, _ in picks[n]}:
                        picks[n].append((rn, tier))
            break
        picks[best[1]].append((best[2], tier))
        base = best[0]
    return picks


def pick_asc(F, build, runes, nodes, max_notables=4, items=None):
    best = None
    for a in ASCS:
        if a['sin'] != build['sin']:
            continue
        for combo in itertools.combinations(range(6), max_notables):
            sc = F.score(make_mods(build, runes, nodes, a, combo, items=items))
            if best is None or sc > best[0]:
                best = (sc, a, combo)
    return best[1], best[2]


def start_node(sin):
    return next(n['id'] for n in NODES if n['kind'] == 'start' and n['sector'] == sin)


DEF_W = {'hp': 100, 'def': 0.08, 'mdef': 0.08, 'flee': 0.1, 'res': 40, 'dr': 150, 'leech': 500,
         'regen_hp': 500, 'unbreakable': 8}
HP_NODE = 4.0        # what one small HP node (+4%) is worth on that scale
LOOK = (6, 9, 12)    # how many nodes ahead a player looks for the next notable
FAR = 22             # keystones up to this many points away are worth planning a whole build around
NINJA_FAR = 36       # the same for the ninja flowers at the rim (6 of the 7), notables included


def defence_value(nid, w=DEF_W):
    v = 0.0
    for m in NODES[nid]['mods']:
        if m[0] in w:
            v += w[m[0]] * (m[1] if len(m) > 1 and isinstance(m[1], (int, float)) else 1)
    return v


def lost_defence(path):
    """The drawbacks on a path, counted in the small HP nodes it takes to make up for them."""
    return sum(max(0.0, -DEF_W[m[0]] * m[1]) for w in path for m in NODES[w]['mods']
               if m[0] in DEF_W and len(m) > 1) / HP_NODE


PLAIN = {n['id'] for n in NODES if not n.get('ninja')}


def for_build(build):
    """The nodes a player of this build looks at: None = all, for the ninja kits (design/ninja/tools/build_ninja.py). The
    14 sample builds are the measure of the whole game, so they stay on the nodes they had."""
    return None if build.get('ninja') else PLAIN


def bfs(have, only=None):
    """Nearest way from the taken nodes to every other one (only through the nodes in `only`, if given), never through
    the start of another sin: a start can only be yours."""
    prev, dist = {}, {s0: 0 for s0 in have}
    q = list(have)
    i = 0
    while i < len(q):
        u = q[i]
        i += 1
        for v in ADJ[u]:
            if v not in dist and (only is None or v in only) and NODES[v]['kind'] != 'start':
                dist[v] = dist[u] + 1
                prev[v] = u
                q.append(v)
    return prev, dist


def path_to(v, have, prev):
    path = []
    w = v
    while w not in have:
        path.append(w)
        w = prev[w]
    return path


def pick_tree(F, build, points, runes=None, asc=None, notables=(), offence_share=OFFENCE_SHARE, items=None, choose=None):
    """Like a player with a planner: 70% of the points on damage, the rest on the defence nearest to them. Several
    plans are tried (best damage per point first, with a short, a middle and a long view, and one plan around every
    keystone in reach); the best one is kept (damage first, toughness counts half), its damage nodes in the order
    that pays off soonest while levelling. `choose`: takes the plans instead (design/ninja/tools/build_ninja.py)."""
    off_points = round(points * offence_share)
    start, look_at = start_node(build['sin']), for_build(build)
    w = dict(DEF_W, **NT.guard_worth([BY[n] for n in build['gems']], NINJA)) if look_at is None else DEF_W
    rest = raw_mods(build, runes, (start,), asc, notables, items)          # everything but the tree
    walk = functools.partial(walk_damage, F, build, rest, points=off_points)
    prev, dist = bfs([start], look_at)

    def way(n, far):
        return path_to(n['id'], {start}, prev)[::-1] if dist.get(n['id'], far + 1) <= min(far, off_points) else None
    seeds = [way(n, FAR) for n in NODES if n['kind'] == 'keystone' and not n.get('ninja')]
    # the ninja flowers lie further out: for each the way to its notables and its keystone that pays best
    flowers = defaultdict(list)
    for n in NODES:
        if n.get('ninja') and n['kind'] != 'small' and look_at is None:
            flowers[n['ninja']].append(way(n, NINJA_FAR))
    for ways in flowers.values():
        ways = [p for p in ways if p]
        if ways:
            seeds.append(max(ways, key=lambda p: F.score(finish(add_nodes(rest.copy(), p, build), build)) ** (1 / (len(p) + lost_defence(p)))))
    plans = [walk([start], look=look, only=look_at) for look in LOOK]
    plans += [walk([start] + p, look=LOOK[1], only=look_at) for p in seeds if p]
    if choose:
        return choose(plans, w), points

    def worth(plan):
        nodes = walk_defence(plan, points, only=look_at, w=w)
        damage = F.score(finish(add_nodes(rest.copy(), nodes[1:], build), build))
        return damage * (100 + sum(defence_value(v, w) for v in nodes)) ** 0.5
    plan = max(plans, key=worth)
    alloc = walk([start], look=len(NODES), only=set(plan), all_of_it=True)
    defence = as_they_come(alloc, walk_defence(alloc, points, only=look_at, w=w)[len(alloc):], w)
    return alloc[1:] + defence, points, len(alloc) - 1


def walk_damage(F, build, rest, alloc, points, look, only=None, all_of_it=False):
    """Spend the points on the best damage per point, one walk to a notable (or a node next door) at a time. A
    drawback that costs HP also costs the points to get that HP back. `only`: just these nodes; `all_of_it`: put them
    all in order, also those that add no damage."""
    alloc = list(alloc)
    have, M = set(alloc), add_nodes(rest.copy(), alloc[1:], build)
    cur = F.score(finish(M.copy(), build))
    while len(alloc) - 1 < points:
        prev, dist = bfs(have, only)
        best = None
        for v, dv in dist.items():
            if v in have or dv > min(look, points - len(alloc) + 1) or (dv > 2 and NODES[v]['kind'] == 'small'):
                continue
            path = path_to(v, have, prev)[::-1]
            sc = F.score(finish(add_nodes(M.copy(), path, build), build))
            gain = (sc / cur) ** (1 / (len(path) + lost_defence(path))) - 1
            if best is None or gain > best[0]:
                best = (gain, path, sc)
        if best is None or (best[0] <= 0 and not all_of_it):
            break
        alloc += best[1]
        have.update(best[1])
        add_nodes(M, best[1], build)
        cur = best[2]
    return alloc


def walk_defence(alloc, points, look=LOOK[0], only=None, w=DEF_W):
    """Spend what is left of the points on the best defence per point nearby."""
    alloc = list(alloc)
    have = set(alloc)
    while len(alloc) - 1 < points:
        prev, dist = bfs(have, only)
        best = None
        for v, dv in dist.items():
            if v in have or dv > min(look, points - len(alloc) + 1):
                continue
            path = path_to(v, have, prev)[::-1]
            val = sum(defence_value(n, w) for n in path) / len(path)
            if best is None or val > best[0]:
                best = (val, path)
        if best is None:
            break
        alloc += best[1]
        have.update(best[1])
    return alloc


def as_they_come(damage, defence, w=DEF_W):
    """The defence nodes in the order they come into reach while the damage nodes are taken one by one, so a
    levelling player finds the first ones close to the start."""
    out, left = [], set(defence)
    for i in range(1, len(damage) + 1):
        have = damage[:i] + out
        out += walk_defence(have, len(damage) + len(defence), len(NODES), left, w)[len(have):]
        left -= set(out)
    return out


def optimise(build, level=LEVEL, sockets=3, tier=2, asc_points=8):
    F = Fast(build)
    points = level - 1
    notables_n = asc_points // 2
    runes = pick_runes(F, build, sockets, tier)
    asc, combo = (pick_asc(F, build, runes, (), notables_n) if notables_n else (None, ()))
    nodes, spent, off = pick_tree(F, build, points, runes, asc, combo)
    items, leg, sets = pick_items(F, build, runes, nodes, asc, combo)
    runes = pick_runes(F, build, sockets, tier, nodes, asc, combo, items)
    if notables_n:
        asc, combo = pick_asc(F, build, runes, nodes, notables_n, items)
    nodes, spent, off = pick_tree(F, build, points, runes, asc, combo, items=items)
    items, leg, sets = pick_items(F, build, runes, nodes, asc, combo)
    return F, runes, asc, combo, nodes, spent, off, items, leg, sets


def last_run(build):
    """What the last run recommended for this build (sample_builds.json) in the shape optimise() returns, or None when
    it is not allowed any more. A recommended build changes only for a better one, not because the search took another
    way after some node or rune it does not use has changed."""
    F = fast_for(build)
    try:
        b = next(b for b in json.load(open(os.path.join(BUILD_DIR, 'sample_builds.json'), encoding='utf-8'))['builds']
                 if (b['title'], b['gems']) == (build['title'], build['gems']))
        runes = {g: [(r['rune'], TIER_TH.index(r['tier'])) for r in picks] for g, picks in b['runes'].items()}
        asc = next(a for a in ASCS if a['name'] == b['ascendancy'])
        combo = tuple(next(i for i, n in enumerate(asc['notables']) if n['name'] == x) for x in b['ascendancy_notables'])
        t = b['typical_items']
        leg = {'aff': {slot: [(k, affix_v(k, LEVEL, ITEM_Q)) for k in keys] for slot, keys in t['affixes'].items()},
               'pow': [(n, 2) for n in t['legendary_powers']], 'set': None}
        have = {start_node(build['sin'])}
        for v in b['tree_nodes']:
            if NODES[v]['kind'] == 'start' or not have.intersection(ADJ[v]):
                return None
            have.add(v)
        items, leg, sets = try_sets(lambda it: F.score(make_mods(build, runes, b['tree_nodes'], asc, combo, items=it)), leg)
        return F, runes, asc, combo, b['tree_nodes'], b['tree_points'], b['tree_offence_points'], items, leg, sets
    except (OSError, StopIteration, KeyError, IndexError, ValueError):
        return None


# ------------------------------------------------------------------ run
def full(build, M):
    names = build['gems']
    st_u, _ = FullSim(names, False, True, M).run()
    pk_u, _ = FullSim(names, True, True, M).run()
    st_b, s1 = FullSim(names, False, False, M).run()
    pk_b, s2 = FullSim(names, True, False, M).run()
    return st_u, pk_u, st_b, pk_b, max(s1, s2)


LEVELS = [5, 15, 30, 50, 70, 90]                      # rows of the report
CURVE_LEVELS = list(range(1, 100))                     # every level, exported to level_curve.json (monsters use it)
DEF_KEYS = ('hp', 'def', 'mdef', 'flee', 'res', 'dr', 'leech', 'regen_hp')


def sockets_at(L):
    return 1 if L < 15 else (2 if L < 57 else 3)          # bosses of dungeon 1 and 4


def tier_at(L):
    return 0 if L < 35 else (1 if L < 70 else 2)          # rune tier I / II / III


def asc_points_at(L):
    return 0 if L < 29 else 2 if L < 57 else 4 if L < 85 else 6 if L < 99 else 8   # bosses of dungeon 2, 4, 6, 7


def slots_at(L):
    return 4 if L < 43 else (5 if L < 71 else 6)          # bosses of dungeon 3 and 5


def level_setup(r, L):
    """What a typical player of this build has at level L: the gems it has slots for, runes, tree, ascendancy and
    its best notables, items."""
    build = dict(r['build'], gems=r['build']['gems'][:slots_at(L)])
    nodes = nodes_at(r, L)
    k, ti = sockets_at(L), tier_at(L)
    runes = {g: [(rn, ti) for rn, _ in picks[:k]] for g, picks in r['runes'].items() if g in build['gems']}
    n_asc = asc_points_at(L) // 2
    asc, combo = r['asc_obj'], ()
    it = items_at(r['leg'], L)
    if n_asc and asc:
        F = fast_for(build)
        combo = max(itertools.combinations(range(6), n_asc),
                    key=lambda c: F.score(make_mods(build, runes, nodes, asc, c, items=it)))
    return build, runes, nodes, (asc if n_asc else None), combo, it


_FAST = {}


def fast_for(build):
    """The fast scorer for a build with the gems it has (one per gem list)."""
    key = (build['title'], tuple(build['gems']))
    if key not in _FAST:
        _FAST[key] = Fast(build)
    return _FAST[key]


def mods_at(r, L):
    build, runes, nodes, asc, combo, it = level_setup(r, L)
    return make_mods(build, runes, nodes, asc, combo, items=it)


def notables_by_level(r):
    """The ascendancy notables the level curve gives this build, as runs of levels: [[from, to, [names]], ...]."""
    runs = []
    for L in range(1, 100):
        if not asc_points_at(L) or not r['asc_obj']:
            continue
        names = [r['asc_obj']['notables'][i]['name'] for i in level_setup(r, L)[4]]
        if runs and runs[-1][2] == names and runs[-1][1] == L - 1:
            runs[-1][1] = L
        else:
            runs.append([L, L, names])
    return runs


def plain_mods(build):
    """Gems only: no sin, no items (the reference for growth)."""
    M = Mods()
    return M


@functools.lru_cache(maxsize=None)
def _sword_atk(L):
    """Median ATK of the swords in the data within 10 levels of L."""
    D = json.load(open(os.path.join(REPO, 'NightCamp_Detail.json'), encoding='utf-8'))
    sw = [(float(w['เลเวล']), float(w['ATK'])) for w in D['Weapons'] if w['ประเภท'] in ('ดาบ', 'คาตานะ')]
    return st.median([a for l_, a in sw if L - 10 <= l_ <= L + 10])


def power_at(L):
    """Expected power (ATK of the weapon) at level L, like sim_balance.monsters(), but never below an earlier
    level's: a player keeps the best weapon found so far."""
    atk = max(_sword_atk(l) for l in range(1, max(1, L) + 1))
    upg = 1 + 0.05 * min(10, L // 10)          # +5% per upgrade, about one upgrade per 10 levels
    return atk, atk * upg                       # affixes, powers and sets are in the build multiplier


# The tree a typical player has at level L. The search runs from the tree in allocation order, so the planner
# (engine.js presetTree) repeats it exactly.
def walk_to(order, have, left, targets, only=None):
    """Walk to the build's own later nodes (`targets`, in plan order): each target with the nodes on the shortest
    way to it (through the nodes in `only`, if given), which cost points too. A target too far for the points left is
    skipped. Returns the points left."""
    for v in targets:
        if left <= 0:
            break
        if v in have:
            continue
        prev, dist = bfs(order, only)
        if v not in dist or dist[v] > left:
            continue
        for w in reversed(path_to(v, have, prev)):
            order.append(w)
            have.add(w)
        left -= dist[v]
    return left


@functools.lru_cache(maxsize=None)
def _tree_at(sin, nodes, off, L, rush=()):
    pts = max(0, L - 1)
    off_n = min(off, round(pts * OFFENCE_SHARE))

    def damage_first(n):
        order = [start_node(sin)] + list(nodes[:n])
        return order, set(order)

    def rush_cost(n):
        order, have = damage_first(n)
        k = len(order)
        walk_to(order, have, 10 ** 9, rush)
        return len(order) - k

    while rush and off_n > 0 and rush_cost(off_n) > pts - off_n:
        off_n -= 1                                              # the guide's nodes come before some damage
    order, have = damage_first(off_n)
    left = walk_to(order, have, pts - off_n, rush)              # the levelling guide's nodes
    left = walk_to(order, have, left, nodes[off:])              # along the build's own defence plan
    walk_to(order, have, left, nodes[off_n:off])                # then more of the damage path
    return tuple(order[1:])


def guide_ids(title):
    """The levelling guide of a sample build as [(from level, node id)]."""
    by_name = {n['name']: n['id'] for n in NODES if n['kind'] in ('notable', 'keystone')}
    return [(lv, by_name[name]) for lv, name in GUIDE.get(title, [])]


def nodes_at(r, L):
    """Passive tree a typical player of this build has at level L: 70% of the points along the build's damage path,
    the rest along its own defence plan (the way to a node costs points too; a node too far for the points left is
    skipped), then more of the damage path. Nodes of the build's levelling guide come first, taking points from
    damage if they must. Every node is connected, as the game requires, and at level 96 this is exactly the sample
    build's tree."""
    rush = tuple(v for lv, v in guide_ids(r['build'].get('title')) if L >= lv)
    return list(_tree_at(r['build']['sin'], tuple(r['nodes']), r['off'], L, rush))


def defence_at(r, L):
    """Defence the build has from its passive tree at level L (items and base are added by the monster tools)."""
    out = {k: 0.0 for k in DEF_KEYS}
    out['keystones'] = []
    for nid in nodes_at(r, L):
        for m in NODES[nid]['mods']:
            if m[0] in out and len(m) > 1 and isinstance(m[1], (int, float)):
                out[m[0]] += m[1]
            elif m[0] in ('blood_pact', 'unbreakable'):
                out['keystones'].append(m[0])
    return out


def curve(rows, levels=LEVELS):
    out = []
    data_mon = {m['lv']: m for m in SB.monsters()}
    for L in levels:
        st_mult, pk_mult, main_mult, per = [], [], [], []
        for r in rows:
            b = r['build']
            names = b['gems'][:slots_at(L)]          # only the gems the player has slots for at this level
            M0 = plain_mods(b)
            base_st = FullSim(names, False, True, M0).run()[0]
            ML = mods_at(r, L)
            full_st = FullSim(names, False, False, ML).run()[0]
            full_pk = FullSim(names, True, False, ML).run()[0]
            st_mult.append(full_st / DMAIN)
            pk_mult.append(full_pk / DMAIN)
            main_mult.append(full_st / base_st)
            per.append({'title': r['title'], 'sin': r['sin'], 'weapon': r['weapon'],
                        'build_st': round(full_st / DMAIN, 3), 'build_pk': round(full_pk / DMAIN, 3),
                        'main_mult': round(full_st / base_st, 3), 'tree_defence': defence_at(r, L)})
        atk, power = power_at(L)
        eff = B.eff(min(B.GEM_MAX_REQ, L))
        main_dps = power * B.D0 * eff
        hit = main_dps * B.REF_T
        dm = data_mon.get(L)
        out.append({'lv': L, 'atk': atk, 'power': power, 'eff': eff, 'sockets': sockets_at(L), 'tier': TIER_TH[tier_at(L)],
                    'asc': asc_points_at(L), 'slots': slots_at(L), 'build_st': st.mean(st_mult),
                    'build_pk': st.mean(pk_mult), 'main_mult': st.mean(main_mult), 'main_dps': main_dps, 'hit': hit,
                    'data_hp': dm['hp'] if dm else None, 'builds': per})
    return out


def recommended_hp(c):
    """HP of each monster type at one level of the curve (same numbers as the report)."""
    normal = 2.5 * c['hit'] * c['main_mult'] * (1 - BR.DEF_REDUCTION)
    build_dps = c['main_dps'] * c['build_st']
    return {'normal': normal, 'elite': normal * 12, 'miniboss': build_dps * 20 * 0.75, 'boss': build_dps * 75 * 0.75}


def write_curve(cur_all):
    out = []
    for c in cur_all:
        d = {k: (round(v, 4) if isinstance(v, float) else v) for k, v in c.items() if k != 'builds'}
        d['recommended_hp'] = {k: round(v) for k, v in recommended_hp(c).items()}
        d['builds'] = [dict(b, tree_defence={k: (round(v, 10) if isinstance(v, float) else v)
                                             for k, v in b['tree_defence'].items()}) for b in c['builds']]
        out.append(d)
    head = {'version': 1,
            'about': 'Player power at every level from tools/sim_builds.py (typical player: the gems it has skill '
                     'slots for, runes, a connected passive tree, ascendancy and items by level). main_dps = main-skill '
                     'DPS in game numbers; build_st / build_pk = whole-build DPS in multiples of it; tree_defence = '
                     'defence from the passive tree. design/monsters uses it for monster HP and damage, '
                     'design/planner compares builds with it. One level per line.'}
    with open(os.path.join(BUILD_DIR, 'level_curve.json'), 'w', encoding='utf-8') as f:
        f.write('{\n')
        for k, v in head.items():
            f.write(f' {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)},\n')
        f.write(' "levels": [\n')
        f.write(',\n'.join('  ' + json.dumps(d, ensure_ascii=False, separators=(', ', ': ')) for d in out))
        f.write('\n ]\n}\n')


TIER_TH = ('I', 'II', 'III')


def fmt(x, nd=2):
    return f'{x:.{nd}f}'


def items_text(items):
    parts = []
    for slot, picks in items['aff'].items():
        if picks:
            parts.append(f"{slot} (" + ', '.join(AFF[k]['text'].replace('X', f'{v * 100:.0f}') for k, v in picks) + ')')
    pw = [n for n, _ in items['pow']]
    out = '; '.join(parts)
    if items.get('set'):
        out += f"; เซ็ต: {items['set'][0]}"
    if pw:
        out += '; พลังตำนาน: ' + ', '.join(pw)
    return out


def report(rows, cur):
    L = ['# ผลตรวจสมดุลบิ้วเต็ม Aldria', '',
         'ไฟล์นี้สร้างจาก `tools/sim_builds.py` ตรวจระบบบิ้วทั้งหมดรวมกัน: เจม 6 ช่อง + รูน + ต้นไม้แพสซีฟ + แขนงบาป + พลังบาป '
         'ตัวเลขดาเมจทุกตัวเป็น "เท่าของสกิลหลัก" แบบเดียวกับ [ผลตรวจเจม](../skills/balance_report.md)', '',
         '## วิธีตรวจ', '',
         f'- เลเวลตัวละคร {LEVEL} (เจมเลเวล 20) ทุกเจมมีรูน 3 ช่อง ขั้น III แต้มต้นไม้ {LEVEL - 1} แต้ม แขนงบาป 8 แต้ม (4 notable)',
         f'- ต้นไม้: ใช้ {OFFENCE_SHARE:.0%} ของแต้มกับดาเมจและ SP ที่เหลือกับ HP และป้องกัน (แบบที่ผู้เล่นทำจริง)',
         '- ไอเท็ม: ตำนานเลเวล 96 ค่าสุ่มเท่าค่าเต็ม (คุณภาพราว 85% บวกโบนัสตีบวก +5 และ +10) '
         'อาวุธ 3 ค่า + พลังโจมตี เครื่องประดับ 3 ค่า + พลังโจมตี หมวก 1 ค่าเรื่อง SP หรือคูลดาวน์ + พลังเสริม '
         'เสื้อ กางเกง และค่าที่เหลือเป็นค่าป้องกัน (ไม่นับในคะแนน) แล้วลองเซ็ตบอสทุกเซ็ตแทนอาวุธ หมวก และเครื่องประดับ',
         '- ตัวจำลองเลือกรูน ทางเดินบนต้นไม้ และ notable ของแขนงเองแบบ "เลือกอันที่คุ้มที่สุดทีละขั้น" ไม่ได้หาคำตอบดีที่สุดจริง '
         'ผู้เล่นที่วางแผนดีจะแรงกว่านี้เล็กน้อย ทางเดินบนต้นไม้ลองหลายแผน (มองใกล้ มองไกล และแผนรอบคีย์สโตนแต่ละอันที่เดินถึง) '
         'แล้วเก็บแผนที่ดีที่สุด คิดดาเมจเป็นหลักและความถึกครึ่งน้ำหนัก',
         '- สู้ 60 วิ กับบอส 1 ตัว และกับฝูง ใช้ SP จริง (ถ้า SP หมดต้องตีปกติ)',
         '- **คะแนนเคลียร์ดัน**: ถ้าบิ้วเฉลี่ยใช้เวลาครึ่งหนึ่งกับฝูงและครึ่งหนึ่งกับบอส บิ้วนี้เร็วเท่าไหร่ (1.00 = เฉลี่ย) '
         'ต้องอยู่ระหว่าง 0.85–1.15', '',
         '## 1. บิ้วตัวอย่าง 14 แบบ (บาปละ 2)', '',
         '| บิ้ว | บาป | แขนงบาป | เจมอย่างเดียว | ×รูน | ×ต้นไม้ | ×แขนงบาป | ×ไอเท็ม | เป้าเดียว | ฝูง | SP ขาด | คะแนน |',
         '|---|---|---|---|---|---|---|---|---|---|---|---|']
    import math
    gm = lambda a, b: math.sqrt(a * b)  # noqa: E731
    for r in rows:
        g, ru, tr, a, it = r['stages']
        L.append(f"| {r['title']} | {r['sin']} | {r['asc']} | {fmt(g[1])} / {fmt(g[2])} | ×{fmt(gm(ru[1] / g[1], ru[2] / g[2]))} | "
                 f"×{fmt(gm(tr[1] / ru[1], tr[2] / ru[2]))} | ×{fmt(gm(a[1] / tr[1], a[2] / tr[2]))} | "
                 f"×{fmt(gm(it[1] / a[1], it[2] / a[2]))} | {it[3]:.0f} | {it[4]:.0f} | "
                 f"{it[5] * 100:.0f}% | {fmt(r['score'])} |")
    sc = [r['score'] for r in rows]
    L += ['', f'- คะแนนต่ำสุด {fmt(min(sc))} สูงสุด {fmt(max(sc))}',
          '- "เจมอย่างเดียว" = เป้าเดียว / ฝูง รวมพลังบาปแล้ว ส่วน ×รูน ×ต้นไม้ ×แขนงบาป ×ไอเท็ม เป็นตัวคูณเฉลี่ยของเป้าเดียวกับฝูง (ไม่จำกัด SP)',
          '- ×ไอเท็ม รวม ATK/MATK ของอาวุธ +29% ที่ทุกบิ้วเลือกเหมือนกัน ส่วนที่ต่างกันระหว่างบิ้วคือค่าสุ่มอื่น พลังตำนาน และเซ็ต',
          '- เป้าเดียว / ฝูง / SP ขาด คิดแบบใช้ SP จริงหลังใส่ทุกอย่าง', '',
          '## 2. ของที่ตัวจำลองเลือก', '']
    for r in rows:
        L.append(f"### {r['title']} ({r['sin']}, {r['weapon']})\n")
        L.append(f"- เจม: {', '.join(r['build']['gems'])}")
        L.append(f"- แขนงบาป {r['asc']}: {', '.join(r['notables'])}")
        rr = []
        for gname, picks in r['runes'].items():
            if picks:
                rr.append(f"{gname} ({', '.join(x for x, _ in picks)})")
        L.append('- รูน: ' + '; '.join(rr))
        nts = [NODES[n]['name'] for n in r['nodes'] if NODES[n]['kind'] in ('notable', 'keystone')]
        L.append(f"- ต้นไม้ ({r['spent']} แต้ม): " + ', '.join(nts))
        L.append('- ไอเท็ม: ' + items_text(r['items']))
        L.append('')
    L += ['## 3. ไอเท็ม: พลังตำนานและเซ็ตที่ถูกเลือก', '',
          'พลังตำนานที่ตัวจำลองเลือก (บิ้วละ 2 พลังโจมตี + 1 พลังเสริม หรือเซ็ต + 1 พลังเสริม):', '',
          '| พลัง | ประเภท | บิ้วที่เลือก |', '|---|---|---|']
    use = defaultdict(list)
    for r in rows:
        for n, _ in r['items']['pow']:
            use[n].append(r['title'])
    for n in sorted(use, key=lambda x: (-len(use[x]), x)):
        L.append(f"| {n} | {PWR[n]['cat_th']} | {', '.join(use[n])} |")
    L += ['', 'เซ็ตบอส: ดาเมจเมื่อใส่เซ็ตครบ 3 ชิ้น (ค่าสุ่ม 2 ค่าต่อชิ้น ไม่มีพลังตำนาน 3 ช่องนั้น) เทียบกับใส่ตำนาน '
          '(1.00 = เท่ากัน) บิ้วที่ได้ประโยชน์ที่สุด:', '',
          '| เซ็ต | บอส | บิ้วที่เข้ากันที่สุด | เทียบกับตำนาน | ค่าเฉลี่ยทุกบิ้ว |', '|---|---|---|---|---|']
    for sname, sv in SETS.items():
        ratios = [(r['set_ratio'][sname], r['title']) for r in rows]
        best = max(ratios)
        L.append(f"| {sname} | {sv['boss']} | {best[1]} | {fmt(best[0])} | {fmt(st.mean(x for x, _ in ratios))} |")
    L += ['']
    L += ['## 4. พลังตามเลเวล และ HP มอนที่แนะนำ', '',
          'ความคืบหน้าที่ใช้: ช่องรูนที่ 2 หลังบอสดัน 1 ช่องที่ 3 หลังบอสดัน 4 · รูนขั้น II ตั้งแต่ Lv 35 ขั้น III ตั้งแต่ Lv 70 · '
          'แขนงบาป 2 แต้มหลังบอสดัน 2, 4, 6, 7 · ช่องสกิล 4 ช่องตอนเริ่ม 5 ช่องหลังบอสดัน 3 6 ช่องหลังบอสดัน 5 · '
          'แต้มต้นไม้ = เลเวล − 1', '',
          'บิ้วตามเลเวล (ผู้เล่นทั่วไป): เจมตามลำดับในบิ้วเท่าที่มีช่องสกิล รูนเฉพาะในเจมที่ใส่อยู่ · '
          'ต้นไม้ใช้แต้ม 70% ตามทางดาเมจของบิ้ว ที่เหลือเดินตามแผนป้องกันของบิ้ว (โหนดทางผ่านก็เสียแต้ม '
          'โหนดที่ไกลเกินแต้มที่เหลือข้ามไปก่อน) โหนดในคู่มือเลเวลของบิ้ว (`GUIDE`) มาก่อน '
          'ทุกโหนดต่อกันตามกติกาเกม และที่ Lv 96 ได้ต้นไม้เดียวกับบิ้วเต็ม · '
          'แขนงบาปเลือก notable ที่ดีที่สุดตามแต้มที่มี · คิดครบทุกเลเวลใน `level_curve.json` ตารางนี้แสดงบางเลเวล', '',
          'ไอเท็มตามเลเวล (ผู้เล่นทั่วไป): ค่าสุ่มต่อชิ้น 1 ค่าก่อน Lv 25, 2 ค่าถึง Lv 59, 3 ค่าตั้งแต่ Lv 60 · '
          'พลังโจมตี 1 อันตั้งแต่ Lv 25, 2 อันตั้งแต่ Lv 60 · พลังเสริมตั้งแต่ Lv 45 · หมวกค่า SP/คูลดาวน์ตั้งแต่ Lv 30 · '
          'คุณภาพค่าสุ่ม 85% ขึ้นไปถึง 100% ที่ Lv 96 · ไม่นับเซ็ตบอส', '',
          'พลัง = ATK ดาบค่ากลางในข้อมูล (ไม่ต่ำกว่าเลเวลก่อนหน้า เพราะผู้เล่นเก็บอาวุธที่ดีที่สุดไว้) × ตีบวก '
          '(+5% ต่อ 10 เลเวล) ค่าสุ่มและพลังตำนานอยู่ในตัวคูณของบิ้ว '
          'สกิลหลักทำ DPS = พลัง × 2.0 × ประสิทธิภาพเจม', '',
          '| เลเวล | พลัง | ช่องรูน / ขั้น | แต้มแขนงบาป | ช่องสกิล | บิ้วเต็ม (เท่าของสกิลหลัก) เป้าเดียว / ฝูง | ดาเมจโตจากรูน ต้นไม้ แขนง บาป ไอเท็ม |',
          '|---|---|---|---|---|---|---|']
    for c in cur:
        L.append(f"| {c['lv']} | {c['power']:.0f} | {c['sockets']} / {c['tier']} | {c['asc']} | {c['slots']} | "
                 f"{fmt(c['build_st'], 1)} / {fmt(c['build_pk'], 1)} | ×{fmt(c['main_mult'])} |")
    L += ['', 'HP ที่แนะนำ (ใส่เป็น HP ในเกมได้เลย คิด DEF ของมอนที่หักดาเมจ 25% ไว้แล้ว):', '',
          '| เลเวล | มอนธรรมดา (สกิลหลัก 2.5 ครั้ง) | อีลิท (×12) | มินิบอส (บิ้วเต็ม 20 วิ) | บอสดัน (บิ้วเต็ม 75 วิ) | ตัวคูณเทียบ HP ในข้อมูล |',
          '|---|---|---|---|---|---|']
    for c in cur:
        h = recommended_hp(c)
        mult = f"× {h['normal'] / c['data_hp']:.3f}" if c['data_hp'] else '-'
        L.append(f"| {c['lv']} | {h['normal']:,.0f} | {h['elite']:,.0f} | {h['miniboss']:,.0f} | {h['boss']:,.0f} | {mult} |")
    L += ['', 'มอนธรรมดาตายใน 2–3 ทีของสกิลหลักที่ใส่รูนและต้นไม้แล้ว ส่วนบอสใช้เวลาราว 75 วิ กับบิ้วที่ครบตามเลเวล '
          'ใช้ HP ในข้อมูลเป็นสัดส่วนระหว่างมอนเลเวลเดียวกันได้ (ตัวไหนอึดกว่าค่ากลาง) แล้วคูณด้วยตัวคูณในตาราง', '',
          '## 5. ข้อจำกัดของการจำลอง', '',
          '- ไม่จำลองการเดิน การหลบ HP ของผู้เล่น และการป้องกัน ค่าป้องกันบนต้นไม้จึงไม่มีผลกับคะแนน (แต่ใช้ตอนเลือกทางบนต้นไม้)',
          '- รูนที่ใช้ HP แทน SP (รูนเลือด) และรูนเสี่ยง (ผนึกโลหิต เฮือกสุดท้าย เกราะเลือด) ไม่ถูกเลือกอัตโนมัติ '
          'เพราะการจำลองไม่มี HP แต่ผู้เล่นเลือกใช้ได้',
          '- ร่างตื่นนับเป็นเวลาที่อยู่ในร่าง 30% ของการสู้ กลไกที่ขึ้นกับสถานการณ์ (ยืนนิ่ง HP ต่ำ ศัตรูธาตุมืด) ใช้ค่าเฉลี่ยตามที่เขียนในแต่ละโหนด',
          '- ตัวเลือกแบบเร็ววัดค่าของ "ผลของบัฟและออร่า" จากบิ้วที่มีดาเมจเพิ่มแล้วราว +200% คะแนนสุดท้ายใช้การจำลองเต็ม',
          '- ค่าทั้งหมดเป็นค่าตั้งต้น ต้องวัดใหม่เมื่อมีเกมจริง']
    open(os.path.join(BUILD_DIR, 'build_report.md'), 'w', encoding='utf-8').write('\n'.join(L) + '\n')


def reload_items():
    global AFFIX_L, POWER_L, SET_L
    _, AFFIX_L, POWER_L, SET_L = BI.build()
    AFF.clear()
    AFF.update({a['key']: a for a in AFFIX_L})
    PWR.clear()
    PWR.update({p['name']: p for p in POWER_L})
    SETS.clear()
    SETS.update({x['name']: x for x in SET_L})
    _PCACHE.clear()


def bisect_scale(f, target, hi=1.0):
    """Smallest k with f(k) = target, f increasing in k, f(0) <= target."""
    lo = 0.0
    while f(hi) < target and hi < 64:
        lo, hi = hi, hi * 2
    for _ in range(40):
        mid = (lo + hi) / 2
        if f(mid) < target:
            lo = mid
        else:
            hi = mid
    return (lo + hi) / 2


def calibrate_powers(rows, cal):
    for p in POWER_L:
        if p['cat'] != 'atk':
            continue
        cases = []
        for r in rows:
            args = (r['build'], r['runes'], r['nodes'], r['asc_obj'], r['combo'])
            base = r['F'].score(make_mods(*args, items={'aff': r['leg']['aff'], 'pow': [], 'set': None}))
            cases.append((r, args, base))

        def gain(k, name=p['name']):
            TRIAL[('P', name)] = k
            best = max((r['F'].score(make_mods(*args, items={'aff': r['leg']['aff'], 'pow': [(name, 2)], 'set': None}))
                        / base, r['title']) for r, args, base in cases)
            TRIAL.pop(('P', name))
            return best
        if gain(1.0)[0] <= 1.0005:
            continue
        k = bisect_scale(lambda x: gain(x)[0], p['build_target'])
        old = (cal['powers'].get(p['name']) or {}).get('k', 1.0)
        capped = None
        if p['kind'] == 'tag':           # no single gem may gain more than PER_GEM_CAP
            k_cap = bisect_scale(lambda x, p=p: per_gem_max(p, x), PER_GEM_CAP)
            if k > k_cap:
                k, capped = k_cap, 'per_gem'
        elif old * k > FIXED_K_CAP:
            k, capped = FIXED_K_CAP / old, 'fixed'
        g, who = gain(k)
        cal['powers'][p['name']] = {'k': round(old * k, 4), 'best_build': who, 'gain': round(g, 3),
                                    'per_gem_max': round(per_gem_max(p, k), 3) if p['kind'] == 'tag' else None,
                                    'capped': capped}
    return cal


GEM_BY_ID = {g['id']: g for g in GEMS}


def per_gem_max(p, k):
    """Best single-gem value H(st, pk) of a power at tier III when its numbers are scaled by k."""
    prm = scaled(p['tiers'][2]['params'], set(p['sim']['scaled']), k)
    return max(BI.value(p['sim']['model'], prm, BR.gem_ctx(GEM_BY_ID[i]))[2] for i in p['fits'])


def calibrate_sets(rows, cal):
    for sname in SETS:
        cases = [(r, (r['build'], r['runes'], r['nodes'], r['asc_obj'], r['combo']),
                  r['F'].score(make_mods(r['build'], r['runes'], r['nodes'], r['asc_obj'], r['combo'], items=r['leg'])))
                 for r in rows]

        def ratio(k, name=sname):
            TRIAL[('S', name)] = k
            best = max((r['F'].score(make_mods(*args, items=set_loadout(r['leg'], name))) / base, r['title'])
                       for r, args, base in cases)
            TRIAL.pop(('S', name))
            return best
        k = bisect_scale(lambda x: ratio(x)[0], SET_TARGET_RATIO)
        g, who = ratio(k)
        old = (cal['sets'].get(sname) or {}).get('k', 1.0)
        cal['sets'][sname] = {'k': round(old * k, 4), 'best_build': who, 'ratio': round(g, 3)}
    return cal


def save_cal(cal):
    cal['about'] = ('Scales found by design/build/tools/sim_builds.py: k multiplies the number solved per gem in '
                    'build_items.py so that the sample build a power suits best gains exactly its build target, '
                    'and a full boss set matches the legendaries it replaces on its best build.')
    json.dump(cal, open(BI.CAL_PATH, 'w', encoding='utf-8'), ensure_ascii=False, indent=1, sort_keys=True)


def run_all():
    rows = []
    for title, sin, weapon, _g in BUILDS:
        build = {'title': title, 'sin': sin, 'weapon': weapon, 'gems': GEMS_OF[title]}
        plans = [p for p in (optimise(build), last_run(build)) if p]
        F, runes, asc, combo, nodes, spent, off, items, leg, sets = max(
            plans, key=lambda p: p[0].score(make_mods(build, p[1], p[4], p[2], p[3], items=p[7])))
        if items.get('set'):            # like a player: try the set and the legendaries in a real fight, keep the better
            a = full(build, make_mods(build, runes, nodes, asc, combo, items=items))
            b = full(build, make_mods(build, runes, nodes, asc, combo, items=leg))
            if 2 * (a[2] / b[2]) * (a[3] / b[3]) / (a[2] / b[2] + a[3] / b[3]) < 1.0:
                items = leg
        res = {'title': title, 'sin': sin, 'weapon': weapon, 'build': build, 'runes': runes, 'off': off, 'F': F,
               'asc_obj': asc, 'combo': combo, 'items': items, 'leg': leg, 'set_ratio': sets,
               'asc': asc['name'] if asc else None, 'notables': [asc['notables'][i]['name'] for i in combo],
               'nodes': nodes, 'spent': spent}
        stages = [('เจมอย่างเดียว', make_mods(build)),
                  ('+รูน', make_mods(build, runes)),
                  ('+ต้นไม้', make_mods(build, runes, nodes)),
                  ('+แขนงบาป', make_mods(build, runes, nodes, asc, combo)),
                  ('+ไอเท็ม', make_mods(build, runes, nodes, asc, combo, items=items))]
        res['stages'] = []
        for label, M in stages:
            su, pu, sb, pb, sv = full(build, M)
            res['stages'].append((su / DMAIN, pu / DMAIN, sb / DMAIN, pb / DMAIN, sv))
        res['stages'] = [(lbl,) + v for (lbl, _), v in zip(stages, res['stages'])]
        rows.append(res)
    return rows


def main():
    rows = run_all()
    if '--calibrate' in sys.argv or not os.path.exists(BI.CAL_PATH):
        cal = BI.load_cal()
        for _ in range(2):              # twice: picks of runes and tree move a little when powers change
            save_cal(calibrate_powers(rows, cal))
            reload_items()
            rows = run_all()
        save_cal(calibrate_sets(rows, cal))
        reload_items()
        rows = run_all()
        print('calibration written:', BI.CAL_PATH)
    for res in rows:
        f = res['stages'][-1]
        print(f"{res['title']:24s} {res['sin']:10s} ST {f[3]:6.1f} pack {f[4]:6.1f} starve {f[5] * 100:3.0f}% | "
              f"{res['asc']} | pts {res['spent']} | {items_text(res['items'])}")
    ms = st.mean(r['stages'][-1][3] for r in rows)
    mp = st.mean(r['stages'][-1][4] for r in rows)
    for r in rows:
        f = r['stages'][-1]
        r['score'] = 2 / (ms / f[3] + mp / f[4])
        if abs(r['score'] - 1) > 0.15:
            FAIL.append(f"{r['title']}: คะแนนเคลียร์ดัน {r['score']:.2f}")
        print(f"{r['title']:24s} score {r['score']:.2f}")
    cur_all = curve(rows, CURVE_LEVELS)
    write_curve(cur_all)
    cur = [c for c in cur_all if c['lv'] in LEVELS]
    for c in cur:
        print({k: v for k, v in c.items() if k != 'builds'})
    report(rows, cur)
    out = []
    for r in rows:
        f = r['stages'][-1]
        out.append({
            'title': r['title'], 'sin': r['sin'], 'weapon_type': r['weapon'], 'level': LEVEL,
            'gems': r['build']['gems'],
            'runes': {g: [{'rune': rn, 'tier': TIER_TH[ti]} for rn, ti in picks] for g, picks in r['runes'].items()},
            'ascendancy': r['asc'], 'ascendancy_notables': r['notables'],
            'tree_nodes': r['nodes'], 'tree_points': r['spent'], 'tree_offence_points': r['off'],
            'tree_notables': [NODES[n]['name'] for n in r['nodes'] if NODES[n]['kind'] in ('notable', 'keystone')],
            'items': {'affixes': {slot: [{'affix': k, 'value_pct': round(v * 100, 1)} for k, v in picks]
                                  for slot, picks in r['items']['aff'].items()},
                      'legendary_powers': [{'power': n, 'tier': TIER_TH[ti]} for n, ti in r['items']['pow']],
                      'boss_set': r['items']['set'][0] if r['items'].get('set') else None},
            # what the level curve gives a typical player at lower levels (legendaries, no boss set)
            'typical_items': {'affixes': {slot: [k for k, _ in picks] for slot, picks in r['leg']['aff'].items()},
                              'legendary_powers': [n for n, _ in r['leg']['pow']]},
            'typical_ascendancy_notables': notables_by_level(r),
            'levelling_guide': [{'from_level': lv, 'node': NODES[v]['name'], 'id': v} for lv, v in guide_ids(r['title'])],
            'dps_single_target_x_main': round(f[3], 1), 'dps_pack_x_main': round(f[4], 1),
            'clear_score': round(r['score'], 3),
        })
    json.dump({'version': 1,
               'about': 'Example builds picked by tools/sim_builds.py (greedy, like a player). '
                        'DPS is in multiples of the main-skill DPS at gem level 20; tree_nodes are ids in passive_tree.json '
                        'in the order they were taken (the first tree_offence_points for damage, the rest for defence). '
                        'typical_items is the legendary loadout the level curve uses below level 96; '
                        'typical_ascendancy_notables lists [from level, to level, notables] the curve picks; '
                        'levelling_guide lists nodes the typical player of the build takes early (from that level).',
               'builds': out},
              open(os.path.join(BUILD_DIR, 'sample_builds.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    BI.main()          # items.json, csv and README tables with the calibrated numbers
    if FAIL:
        print('FAIL', FAIL)
        sys.exit(1)
    print('all checks passed')


if __name__ == '__main__':
    main()
