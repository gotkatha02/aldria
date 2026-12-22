# -*- coding: utf-8 -*-
"""Balance checks for Aldria skill gems. Writes design/skills/balance_report.md.

1. Every damage gem against its budget (single target and pack) at gem level 20.
2. Twelve sample builds (6 skills each) in a 60-second fight, single target and packs.
3. Hits needed to kill the monsters in NightCamp_World.json, and the monster HP Aldria needs.
4. Path of Exile reference numbers (poe_reference.json from pob_compare.py).

usage (repo root):  python3 design/skills/tools/sim_balance.py
Exit code 1 when a check fails.
"""
import json
import os
import statistics as st
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import build_skills as B  # noqa: E402

R20 = B.GEM_MAX_REQ
DMAIN = B.D0 * B.eff(R20)          # main-skill single-target DPS per power at gem level 20
MAXSP = B.max_sp(R20)
REGEN = 0.025
# own regen, and the hits of the main attack: in the game it swings on while skills are cast
CHAKRA_REGEN = B.CHAKRA['regen'] + B.CHAKRA['regen_per_level'] * R20 + B.CHAKRA['main_attack_per_s']
BASE_CRIT = 0.05
FIGHT = 60.0

d, GEMS = B.build()
BY = {g['name']: g for g in GEMS}
FAIL = []


def spec(g):
    return g['_spec']


def pack_of(g):
    sh = spec(g)['shape']
    return B.SHAPES[sh][1] if sh else 1.0


def use_damage(g):
    """Single-target damage of one use at gem level 20, from the published (rounded) numbers."""
    dm = g.get('damage')
    if not dm:
        return 0.0
    v = dm['L20'] / 100
    e = spec(g)
    if dm['kind'] == 'ต่อครั้ง':
        total = v * g['hits']
    elif dm['kind'].startswith('ต่อจังหวะ 0.25'):
        total = v                      # one channel tick
    elif dm['kind'] == 'ต่อจังหวะ':
        total = v * e['dur'] / e['tick']
    elif dm['kind'] == 'ต่อวิ':
        total = v * e['dur']
    else:
        total = v
    dot = g.get('dot')
    if dot and e['role'] not in ('spam', 'channel'):
        total += dot['per_sec_L20'] / 100 * dot['duration_s']
    return total


def spam_dps(g):
    e = spec(g)
    if e['role'] == 'channel':
        base = g['damage']['L20'] / 100 / 0.25
    else:
        base = use_damage(g) / e['t']
    dot = g.get('dot')
    if dot:
        per = dot['per_sec_L20'] / 100
        if dot.get('per_stack'):
            per *= min(10, dot['duration_s'] / (e['t'] or 0.25))
        base += per
    return base


# ------------------------------------------------------------------ 1. gem budget check
def gem_check():
    rows = []
    for g in GEMS:
        e = spec(g)
        role = e['role']
        if not g.get('damage') or role in ('summon', 'move'):
            continue
        rngm = B.RMULT[e['rng']]
        dst = DMAIN * rngm
        if role in ('spam', 'channel') and 'spam_dot' not in e.get('sp', []):
            st_v = spam_dps(g) / dst
            kind = 'สกิลหลัก (DPS เทียบงบ)'
        elif 'spam_dot' in e.get('sp', []):
            st_v = (use_damage(g) - dst * e['t']) / e['dur'] / dst
            kind = 'ไหม้ต่อเนื่อง (DPS ที่เพิ่ม)'
        else:
            cd = e.get('cd') or 1
            st_v = (use_damage(g) - dst * e['t']) / cd / dst
            kind = {'dot': 'พื้นที่ต่อเนื่อง (DPS ที่เพิ่ม)', 'trap': 'กับดัก (DPS ที่เพิ่ม)',
                    'control': 'ควบคุม (DPS ที่เพิ่ม)', 'util': 'อรรถประโยชน์ (DPS ที่เพิ่ม)'}.get(role, 'ระเบิดดาเมจ (DPS ที่เพิ่ม)')
        exp = budget_expect(g)
        rows.append((g, kind, st_v, st_v * pack_of(g), exp))
    bad = [r for r in rows if r[4] is not None and abs(r[2] - r[4]) > 0.03 + 0.03 * abs(r[4])]
    for r in bad:
        FAIL.append(f"{r[0]['name']}: ค่าที่ได้ {r[2]:.2f} ไม่ตรงงบ {r[4]:.2f}")
    return rows


def budget_expect(g):
    """What the budget says this gem should give, before rounding."""
    e = spec(g)
    rngm = B.RMULT[e['rng']]
    a, pack, _ = B.SHAPES[e['shape']]
    mult = B.cc_pen(e.get('cc')) * B.sp_mult(e)
    role = e['role']
    if role in ('spam', 'channel') and 'spam_dot' not in e.get('sp', []):
        dot = e.get('dot')
        if dot:
            share = dot[1]
            return a * mult * ((1 - share) + share * B.DOT_BONUS)
        return a * mult
    if 'spam_dot' in e.get('sp', []):
        return (e['t'] + 0.30 * e['dur']) * B.DOT_BONUS * a * mult / e['dur'] - e['t'] / e['dur']
    cd = e.get('cd') or 1
    k = B.K_ST if pack <= 2 else B.K_AOE
    t = e['t']
    if role == 'move':
        B_ = 0.5 * (t + 0.1 * cd)
    elif role in ('trap', 'control'):
        B_ = (t + 0.25 * cd) * (0.8 if role == 'control' else 1.0)
    elif role == 'dot':
        B_ = (t + k * cd) * B.DOT_BONUS
    else:
        B_ = t + k * cd
    total = B_ * a * mult
    dot = e.get('dot')
    if dot and role != 'dot':
        total = B_ * a * mult * ((1 - dot[1]) + dot[1] * B.DOT_BONUS)
    return (total - t) / cd


def special_avg(g, pack):
    m = 1.0
    for x in spec(g).get('sp', []):
        if x in B.SPECIAL_AVG:
            m *= B.SPECIAL_AVG[x][1 if pack else 0]
    return m


# ------------------------------------------------------------------ 2. build simulation
EFFECTS = {
    'ATK %': ('dmg_atk', 1), 'MATK %': ('dmg_matk', 1), 'ATK และ MATK %': ('dmg_all', 1),
    'ATK % (คุณและมินเนียน)': ('dmg_atk_min', 1), 'ความเร็วโจมตี %': ('spd_atk', 1),
    'ความเร็วโจมตี % (สกิลยิง)': ('spd_atk', 1), 'ความเร็วโจมตี % (คุณและมินเนียน)': ('spd_atk_min', 1),
    'ความเร็วโจมตีและร่าย %': ('spd_all', 1), 'ความเร็วร่าย %': ('spd_matk', 1), 'คริติคอล %': ('crit', 1),
    'ดาเมจคริติคอล %': ('critdmg', 1), 'ดาเมจ % ต่อชั้น': ('dmg_all', 5), 'ศัตรูรับดาเมจเพิ่ม %': ('taken', 1),
    'เป้ารับดาเมจเพิ่ม %': ('taken', 1), 'เป้ารับดาเมจเพิ่ม % (จากมินเนียน 1.5 เท่า)': ('taken_min2', 1),
    'ศัตรูรอบตัวรับดาเมจเพิ่ม %': ('taken', 1), 'เป้ารับดาเมจจากคุณเพิ่ม %': ('taken', 1),
    'ดาเมจมินเนียน %': ('dmg_min', 1), 'คูลดาวน์เร็วขึ้น %': ('cdr', 1), 'ดาเมจเพิ่มเป็นธาตุที่เลือก %': ('dmg_all', 1),
    'ดาเมจยิงเพิ่มเป็นธาตุที่เลือก %': ('dmg_atk', 1), 'ดาเมจธาตุไฟ %': ('dmg_fire', 1), 'ATK % ต่อลูก': ('dmg_atk', 5),
    'ความเร็วโจมตี % ต่อชั้น': ('spd_atk', 10), 'โอกาสตีซ้ำ %': ('dmg_atk', 1), 'คริติคอล % ตอนยืนนิ่ง': ('crit', 0.5),
    'พิษเพิ่ม % ของดาเมจทุกการตี': ('dmg_atk', 1), 'ดาเมจ % เมื่ออยู่ใกล้กองไฟ': ('dmg_all', 1),
}

BUILDS = [
    ('ดาบมือเดียว (ประชิด)', ['ฟันสะท้านเหล็ก', 'ฟันจันทร์เสี้ยว', 'ดาบจันทร์เต็มดวง', 'ดาบแสงพิพากษา', 'เร่งเพลงดาบ', 'คำรามศึก']),
    ('สองมือ (ประชิด)', ['ฟันประหาร', 'ดาบพายุหมุน', 'อุกกาบาตเงา', 'ขว้างอาวุธ', 'พรทั่วทัพ', 'คำรามศึก']),
    ('ถือคู่ พิษ (ประชิด)', ['เขี้ยวมัจจุราช', 'มีดพิษกระจาย', 'เขี้ยวคู่', 'ระเบิดพิษ', 'เร่งนักฆ่า', 'อาบพิษมรณะ']),
    ('ซามูไรเลือด (ประชิด)', ['ผ่าโลหิต', 'ฟันจันทร์เสี้ยว', 'ดื่มโลหิต', 'จันทร์สีเลือด', 'ใส่ธาตุดาบ', 'บ้าคลั่ง']),
    ('ปืน (ยิง)', ['รัวค้อนปืน', 'ลูกปรายกระจาย', 'ระเบิดดินปืน', 'ยิงดาวตก', 'บรรจุกระสุนพิเศษ', 'ปลดขีดจำกัด']),
    ('ธนู (ยิง)', ['ยิงคู่', 'ห่าฝนธนู', 'ธนูกระแทก', 'พายุศร', 'ตาทิพย์', 'เล็งจุดตาย']),
    ('เวทไฟ', ['ลูกไฟ', 'ไฟวิญญาณ', 'อุกกาบาตถล่ม', 'วงแหวนเพลิง', 'เพลิงตามติด', 'ไฟศรัทธา']),
    ('เวทน้ำแข็ง', ['หอกน้ำแข็ง', 'พายุหิมะ', 'หอกธารน้ำแข็ง', 'ผลึกระเบิด', 'ยุคน้ำแข็ง', 'พรเร่งร่าย']),
    ('เวทแสง', ['แสงศักดิ์สิทธิ์', 'วงเวทแสงขับมาร', 'ตราคำสาปมรณะ', 'รุ่งอรุณ', 'พรศักดิ์สิทธิ์', 'เพลงสวดศึก']),
    ('ซัมมอนเวท', ['ไฟวิญญาณ', 'ภูตตะเกียง', 'เรียกวิญญาณ', 'ปักคบเพลิง', 'ดาบเวทลอย', 'มือประทานพลัง']),
    ('นายพรานกับหมาป่า', ['ธนูเขี้ยวหมาป่า', 'ห่าฝนธนู', 'เรียกหมาป่า', 'เหยี่ยวโฉบล่า', 'สั่งขย้ำ', 'หอนเรียกพลัง']),
    ('นักเชิดหุ่น (เส้น)', ['ระบำหุ่น', 'รัดด้าย', 'สร้างหุ่นรบ', 'ขึงด้ายเหล็ก', 'โรงละครหุ่นเชิด', 'พรทั่วทัพ']),
]


class Sim:
    def __init__(self, names, pack, unlimited=False):
        self.g = [BY[n] for n in names]
        self.pack = pack
        self.unlimited = unlimited
        self.t = 0.0
        self.reserve = sum(g.get('sp_reserve_pct', 0) for g in self.g if g['role'] == 'aura') / 100
        self.maxsp = MAXSP * (1 - self.reserve)
        self.sp = self.maxsp
        self.maxch = B.CHAKRA['max'] - sum(g.get('chakra_reserve', 0) for g in self.g)     # ninja gems have their own bar
        self.ch = self.maxch
        self.cd = {g['name']: 0.0 for g in self.g}
        self.buffs = []          # (end, {effect: value}, gem)
        self.minions = []        # (end, dps, gem)
        self.dmg = 0.0
        self.starved = 0.0
        self.aura = {}
        for g in self.g:
            if g['role'] == 'aura':
                for fx in g.get('effects', []):
                    if fx['label'] in EFFECTS:
                        k, m = EFFECTS[fx['label']]
                        self.aura[k] = self.aura.get(k, 0) + fx['L20'] / 100 * m
                    elif fx['label'].startswith('ลูกไฟ') or fx['label'].startswith('ประกาย') or '(%' in fx['label']:
                        pass

    # effects active now
    def fx(self):
        out = dict(self.aura)
        for end, eff, _ in self.buffs:
            if end > self.t:
                for k, v in eff.items():
                    out[k] = out.get(k, 0) + v
        return out

    def mult(self, g, f, minion=False):
        pw = spec(g).get('pw') or g['power']
        atk = pw == 'ATK' or (g['power'] == 'ATK')
        inc = f.get('dmg_all', 0) + (f.get('dmg_atk', 0) + f.get('dmg_atk_min', 0) if atk else f.get('dmg_matk', 0))
        if minion:
            inc = f.get('dmg_min', 0) + f.get('dmg_atk_min', 0) + f.get('dmg_all', 0)
        if 'ไฟ' in (g['element'] or ''):
            inc += f.get('dmg_fire', 0)
        crit = BASE_CRIT + f.get('crit', 0) + sum(B.SPECIAL_CRIT.get(x, 0) for x in spec(g).get('sp', []))
        cf = (1 + crit * (0.5 + f.get('critdmg', 0))) / (1 + BASE_CRIT * 0.5)
        taken = 1 + f.get('taken', 0) + (1.5 * f.get('taken_min2', 0) if minion else f.get('taken_min2', 0))
        return (1 + inc) * cf * taken

    def speed(self, g, f):
        atk = g['power'] == 'ATK'
        return 1 + f.get('spd_all', 0) + (f.get('spd_atk', 0) + f.get('spd_atk_min', 0) if atk else f.get('spd_matk', 0))

    def cost(self, g):
        c = g.get('sp_cost')
        return min(self.maxch, g['chakra_cost']) if g.get('chakra_cost') else c['L20'] if c else 0

    def has(self, g):
        return self.unlimited or (self.ch if g.get('ninja_school') else self.sp) >= self.cost(g)

    def pay(self, g, share=1.0):
        if g.get('ninja_school'):
            self.ch -= self.cost(g) * share
        else:
            self.sp -= self.cost(g) * share

    def advance(self, dt):
        f = self.fx()
        for end, dps, g in self.minions:
            live = max(0.0, min(end, self.t + dt) - self.t)
            spd = 1 + f.get('spd_atk_min', 0)
            self.dmg += dps * live * self.mult(g, f, minion=True) * spd * (spec(g).get('mpack', 1.0) if self.pack else 1)
        self.minions = [m for m in self.minions if m[0] > self.t + dt]
        for k in self.cd:
            self.cd[k] = max(0.0, self.cd[k] - dt * (1 + f.get('cdr', 0)))
        self.sp = min(self.maxsp, self.sp + MAXSP * REGEN * dt)
        self.ch = min(self.maxch, self.ch + CHAKRA_REGEN * dt)
        self.t += dt

    def hit(self, g, amount):
        f = self.fx()
        pk = pack_of(g) if self.pack else 1
        if 'bonus_status' in spec(g).get('sp', []) and self.applies_status(g):
            amount *= 1.5
        for sp, extra in B.CLONE_BONUS.items():        # stronger with live shadow clones (แยกเงาร่าง in the build)
            if sp in spec(g).get('sp', []) and any(spec(o).get('clones') for o in self.g):
                amount *= 1 + extra
        amount *= special_avg(g, self.pack)
        self.dmg += amount * self.mult(g, f) * pk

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

    def run(self):
        spam = [g for g in self.g if g['role'] in ('spam', 'channel') and 'spam_dot' not in spec(g).get('sp', [])]
        key = (lambda g: spam_dps(g) * (pack_of(g) if self.pack else 1))
        main = max(spam, key=key) if spam else None
        procs = []
        for g in self.g:
            if g['role'] == 'aura':
                for fx in g.get('effects', []):
                    if '(% ' in fx['label']:
                        rate = next(x[1] for x in spec(g)['fx'] if x[0] == 'proc')
                        procs.append((g, fx['L20'] / 100 * rate))
        while self.t < FIGHT:
            f = self.fx()
            # procs from auras tick with time spent casting
            acted = False
            for g in self.g:
                role, e = g['role'], spec(g)
                if role == 'buff' and self.ready(g) and not any(b[2] is g and b[0] > self.t + 1 for b in self.buffs):
                    eff = {}
                    for fx in g.get('effects', []):
                        if fx['label'] in EFFECTS:
                            k, m = EFFECTS[fx['label']]
                            eff[k] = eff.get(k, 0) + fx['L20'] / 100 * m
                    if fx_label_next6(g):
                        eff['dmg_all'] = eff.get('dmg_all', 0) + 0.40 * 1.4 * 0.5
                    self.buffs.append((self.t + e['t'] + (e.get('dur') or 6), eff, g))
                    self.pay(g)
                    self.cd[g['name']] = e['cd']
                    self.advance(e['t'] or 0.3)
                    acted = True
                    break
                if role == 'curse' and self.ready(g) and not any(b[2] is g and b[0] > self.t for b in self.buffs):
                    eff = {}
                    for fx in g.get('effects', []):
                        if fx['label'] in EFFECTS:
                            k, m = EFFECTS[fx['label']]
                            eff[k] = eff.get(k, 0) + fx['L20'] / 100 * m
                    self.buffs.append((self.t + e['dur'], eff, g))
                    self.pay(g)
                    self.cd[g['name']] = e['cd']
                    self.advance(e['t'] or 0.3)
                    acted = True
                    break
                if role == 'summon' and self.ready(g):
                    live = [m for m in self.minions if m[2] is g]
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
                                self.minions.append((self.t + e['dur'], per_minion, g))
                        else:
                            if live and live[0][0] - self.t > e['cd']:
                                continue
                            self.minions = [m for m in self.minions if m[2] is not g]
                            self.minions.append((self.t + e['dur'], per_minion * e.get('n', 1), g))
                    self.pay(g)
                    self.cd[g['name']] = e['cd']
                    self.advance(0.5)
                    acted = True
                    break
            if acted:
                continue
            ready = [g for g in self.g if g['role'] in ('burst', 'dot', 'trap', 'util') and g.get('damage') and self.ready(g)]
            if ready:
                g = max(ready, key=lambda g: use_damage(g) * (pack_of(g) if self.pack else 1))
                e = spec(g)
                need_minion = 'needs_minion' in e.get('sp', []) and not self.minions
                if not need_minion:
                    self.pay(g)
                    self.cd[g['name']] = e['cd']
                    self.hit(g, use_damage(g))
                    for pg, dps in procs:
                        self.hit(pg, dps * e['t'])
                    self.advance(e['t'] / self.speed(g, f))
                    continue
            if main and self.has(main):
                e = spec(main)
                if main['role'] == 'channel':
                    dt = 0.25
                    self.pay(main, dt)
                    self.hit(main, spam_dps(main) * dt * self.speed(main, f))
                else:
                    dt = e['t'] / self.speed(main, f)
                    self.pay(main)
                    self.hit(main, spam_dps(main) * e['t'])
                for pg, dps in procs:
                    self.hit(pg, dps * dt)
                self.advance(dt)
            else:
                self.starved += 0.8
                self.dmg += 1.0 * (pack_of(main) if (self.pack and main) else 1)
                self.advance(0.8)
        return self.dmg / FIGHT, self.starved / FIGHT


def fx_label_next6(g):
    return any(fx['label'].startswith('ดาเมจ 6 นัด') for fx in g.get('effects', []))


def builds():
    out = []
    for title, names in BUILDS:
        for n in names:
            if n not in BY:
                raise SystemExit(f'build {title}: unknown gem {n}')
        st_full, _ = Sim(names, False, True).run()
        pk_full, _ = Sim(names, True, True).run()
        st_base, st_starve = Sim(names, False).run()
        pk_base, pk_starve = Sim(names, True).run()
        melee = any(spec(BY[n])['rng'] == 'melee' and BY[n]['role'] in ('spam', 'channel') for n in names)
        out.append({'title': title, 'st': st_full / DMAIN, 'pack': pk_full / DMAIN, 'st_base': st_base / DMAIN,
                    'pack_base': pk_base / DMAIN, 'starve': max(st_starve, pk_starve), 'melee': melee})
    ms, mp = st.mean(b['st'] for b in out), st.mean(b['pack'] for b in out)
    for b in out:
        # dungeon clear: half the time on packs, half on the boss for an average build
        b['score'] = 2 / (ms / b['st'] + mp / b['pack'])
    return out


# ------------------------------------------------------------------ 3. monsters
def monsters():
    W = json.load(open(os.path.join(B.REPO, 'NightCamp_World.json'), encoding='utf-8'))
    D = json.load(open(os.path.join(B.REPO, 'NightCamp_Detail.json'), encoding='utf-8'))

    def num(x):
        try:
            return float(str(x).replace(',', ''))
        except (TypeError, ValueError):
            return None
    sw = [(float(w['เลเวล']), float(w['ATK'])) for w in D['Weapons'] if w['ประเภท'] in ('ดาบ', 'คาตานะ')]
    rows = []
    for lv in (5, 15, 30, 50, 70, 90):
        lo, hi = lv - 5, lv + 5
        hp = [num(m['HP']) for m in W['Monsters'] if m['กลุ่ม'] == 'ทั่วไป' and m['Lvอ้างอิง'] and lo <= m['Lvอ้างอิง'] <= hi and num(m['HP'])]
        bhp = [num(m['HP']) for m in W['Monsters'] if m['กลุ่ม'] == 'บอส' and m['Lvอ้างอิง'] and lv - 15 <= m['Lvอ้างอิง'] <= lv + 15 and num(m['HP'])]
        atk = st.median([a for l, a in sw if lo - 5 <= l <= hi + 5])
        upg = 1 + 0.05 * min(10, lv // 10)
        bonus = 1 + lv / 100
        power = atk * upg * bonus
        gem_req = min(R20, max(1, lv))
        hit = power * B.D0 * B.eff(gem_req) * B.REF_T
        rot = power * B.D0 * B.eff(gem_req) * 1.9
        rows.append({
            'lv': lv, 'atk': atk, 'power': power, 'hit': hit, 'hp': st.median(hp) if hp else None,
            'boss_hp': st.median(bhp) if bhp else None, 'rot_dps': rot,
        })
    return rows


# ------------------------------------------------------------------ report
def fmt(x, nd=2):
    return f'{x:.{nd}f}'


def main():
    rows = gem_check()
    blds = builds()
    mons = monsters()
    poe_path = os.path.join(HERE, 'poe_reference.json')
    poe = json.load(open(poe_path)) if os.path.exists(poe_path) else None

    L = ['# ผลตรวจสมดุลสกิล Aldria', '',
         'ไฟล์นี้สร้างจาก `tools/sim_balance.py` ทุกตัวเลขคิดที่เจมเลเวล 20 (ต้องการเลเวลตัวละคร 96) '
         'พลัง (ATK หรือ MATK) = 1 และจังหวะอาวุธ = 1 หน่วย "เท่าของสกิลหลัก" คือ DPS เป้าเดียวของสกิลหลักระยะไกลที่ไม่มีคูลดาวน์ '
         f'(= {DMAIN:.2f} เท่าของพลังต่อวินาที)', '']

    # 1 -----------------------------------------------------------
    L += ['## 1. เจมทุกตัวเทียบงบ', '',
          'สกิลหลักวัดเป็น DPS ต่อเนื่อง ส่วนสกิลที่มีคูลดาวน์วัดเป็น DPS ที่เพิ่มขึ้นเมื่อใช้ทุกครั้งที่คูลดาวน์หมด '
          '(หักเวลาที่เสียไปจากการไม่ได้ใช้สกิลหลักแล้ว) ทุกค่าเทียบกับ DPS สกิลหลักที่ระยะเดียวกัน', '']
    groups = {}
    for g, kind, v, pk, exp in rows:
        groups.setdefault((kind, spec(g)['shape']), []).append((g, v, pk, exp))
    L += ['| ชนิด | รูปการโจมตี | จำนวน | เป้าเดียว ต่ำสุด–สูงสุด | ฝูง (ค่ากลาง) |', '|---|---|---|---|---|']
    for (kind, sh), items in sorted(groups.items(), key=lambda kv: (kv[0][0], -B.SHAPES[kv[0][1]][0])):
        vs = [x[1] for x in items]
        pks = [x[2] for x in items]
        L.append(f'| {kind} | {B.SHAPES[sh][2]} | {len(items)} | {fmt(min(vs))}–{fmt(max(vs))} | {fmt(st.median(pks))} |')
    L += ['', f'ตรวจว่าตัวเลขที่ปัดแล้วยังตรงงบ: ไม่ตรง {len(FAIL)} ตัว',
          'สกิลเคลื่อนที่ไม่อยู่ในตาราง เพราะทำดาเมจแค่ครึ่งงบโดยตั้งใจ (จ่ายด้วยการเคลื่อนที่และอมตะ) '
          'สกิลควบคุมทำดาเมจน้อยกว่างบตามความแรงของการควบคุม', '']
    special = [(g, v, exp) for g, kind, v, pk, exp in rows if spec(g).get('sp') and B.sp_mult(spec(g)) != 1]
    if special:
        L += ['สกิลที่มีกติกาพิเศษ ตัวเลขฐานต่ำหรือสูงกว่างบโดยตั้งใจ เพื่อให้ค่าเฉลี่ยเท่างบ:', '']
        L += ['| เจม | กติกา | ตัวคูณฐาน |', '|---|---|---|']
        for g, v, exp in special:
            L.append(f"| {g['name']} | {', '.join(g['special'])} | {B.sp_mult(spec(g)):.2f} |")
        L.append('')

    # 2 -----------------------------------------------------------
    L += ['## 2. บิ้วตัวอย่าง 12 แบบ สู้ 60 วินาที', '',
          'แต่ละบิ้วใช้ 6 เจม ตัวจำลองใช้บัฟและคำสาปเมื่อพร้อม เรียกมินเนียนเมื่อหมด ใช้สกิลคูลดาวน์ที่แรงที่สุดที่พร้อม '
          'นอกนั้นใช้สกิลหลัก ยังไม่รวมไอเท็ม ต้นไม้แพสซีฟ รูน และพลังบาป '
          '(ผลเมื่อรวมทุกระบบอยู่ใน [ผลตรวจบิ้วเต็ม](../build/build_report.md))', '',
          '- **เป้าเดียว / ฝูง**: DPS เมื่อ SP พอเสมอ (แทนผู้เล่นที่มีของช่วยเรื่อง SP แล้ว)',
          '- **คะแนนเคลียร์ดัน**: ถ้าบิ้วเฉลี่ยใช้เวลาครึ่งหนึ่งกับฝูงและครึ่งหนึ่งกับบอส บิ้วนี้เร็วเท่าไหร่ (1.00 = เฉลี่ย)',
          '- **SP ขาด**: สัดส่วนเวลาที่ต้องตีปกติเพราะ SP ไม่พอ เมื่อใช้แค่ SP พื้นฐานที่เลเวล 96 (ไม่มีของเพิ่ม SP)', '',
          '| บิ้ว | เป้าเดียว | ฝูง | คะแนนเคลียร์ดัน | SP ขาด (ไม่มีของ) |', '|---|---|---|---|---|']
    for b in blds:
        L.append(f"| {b['title']} | {fmt(b['st'])} | {fmt(b['pack'])} | {fmt(b['score'])} | {b['starve'] * 100:.0f}% |")
    sc = [b['score'] for b in blds]
    melee_st = [b['st'] for b in blds if b['melee']]
    far_st = [b['st'] for b in blds if not b['melee']]
    L += ['', f'- คะแนนเคลียร์ดัน ต่ำสุด {fmt(min(sc))} สูงสุด {fmt(max(sc))}',
          f'- บิ้วประชิดเป้าเดียวเฉลี่ย {fmt(st.mean(melee_st))} บิ้วระยะไกลเฉลี่ย {fmt(st.mean(far_st))} '
          f'(ตั้งใจให้ประชิดแรงกว่าราว 15% แลกกับความเสี่ยง)',
          f"- SP ขาดเมื่อไม่มีของช่วย {min(b['starve'] for b in blds) * 100:.0f}–{max(b['starve'] for b in blds) * 100:.0f}% "
          'ของเวลา ค่า SP % บนเครื่องประดับและต้นไม้แพสซีฟจึงมีความหมาย', '']
    for b in blds:
        if abs(b['score'] - 1) > 0.15:
            FAIL.append(f"บิ้ว {b['title']}: คะแนนเคลียร์ดัน {b['score']:.2f} ห่างจากค่าเฉลี่ยเกิน 15%")

    # 3 -----------------------------------------------------------
    L += ['## 3. เทียบกับ HP มอนในข้อมูล', '',
          'พลังที่คาดของผู้เล่น = ATK ดาบค่ากลางในข้อมูล × ตีบวก (+5% ต่อขั้น, ขั้นละ 10 เลเวล) × (1 + เลเวล%) '
          'ส่วนหลังแทนค่าสุ่มไอเท็ม ต้นไม้แพสซีฟ และเซ็ตแบบหยาบ (ตารางนี้ใช้ดูว่า HP ในข้อมูลใช้ตรงๆ ไม่ได้) '
          'สกิลหลักตีครั้งละ 1.6 × ประสิทธิภาพเจมเท่าของพลัง '
          'บิ้วเต็มทำ DPS ราว 1.9 เท่าของสกิลหลัก (จากข้อ 2)', '',
          '| เลเวล | ATK ดาบ | พลังที่คาด | สกิลหลัก 1 ครั้ง | HP มอนธรรมดาในข้อมูล | ต้องตีกี่ครั้ง | HP บอสในข้อมูล | เวลาฆ่าบอสในข้อมูล |',
          '|---|---|---|---|---|---|---|---|']
    for r in mons:
        hits = r['hp'] / r['hit'] if r['hp'] else None
        bsec = r['boss_hp'] / r['rot_dps'] if r['boss_hp'] else None
        L.append(f"| {r['lv']} | {r['atk']:.0f} | {r['power']:.0f} | {r['hit']:.0f} | "
                 f"{r['hp']:,.0f} | {hits:.1f} | " + (f"{r['boss_hp']:,.0f} | {bsec / 60:,.0f} นาที |" if bsec else '- | - |'))
    L += ['', 'HP ในข้อมูลออกแบบมาสำหรับ Night Camp ซึ่งพลังตัวละครโตจากค่าสถานะเป็นหลัก ใช้ตรงๆ กับ Aldria ไม่ได้: '
          'มอนธรรมดาเลเวลสูงต้องตีหลายสิบครั้ง และบอสในข้อมูลเป็นบอสโลกที่มี HP หลายล้าน', '',
          'HP ที่ควรใช้ใน Aldria อยู่ใน [ผลตรวจบิ้วเต็ม](../build/build_report.md) ข้อ 4 '
          'ซึ่งคิดพลังที่ได้จากรูน ต้นไม้แพสซีฟ แขนงบาป พลังบาป และไอเท็มตามเลเวลแล้ว', '']

    # 4 -----------------------------------------------------------
    if poe:
        a = poe['attack_damage_growth_L1_to_L20']
        m = poe['mana_cost_growth_L1_to_L20']
        L += ['## 4. เทียบกับเจมของ Path of Exile', '',
              f"อ่านเจม {poe['gems']} ตัวจากข้อมูล Path of Building (โอเพนซอร์ส MIT) ด้วย `tools/pob_compare.py`", '',
              '| ค่า | Path of Exile (ค่ากลาง, ช่วง 25–75%) | Aldria |', '|---|---|---|',
              f"| ดาเมจเจมโจมตี เลเวล 1 → 20 | ×{a['median']} (×{a['p25']}–{a['p75']}) | ×{B.eff(R20):.2f} ทุกเจม |",
              f"| SP/มานาที่ใช้ เลเวล 1 → 20 | ×{m['median']} (×{m['p25']}–{m['p75']}) | ×{B.max_sp(R20) / B.max_sp(1):.2f} ทุกเจม |",
              f"| สกิลพื้นที่เทียบสกิลเป้าเดียว (ประชิด) | {poe['area_vs_single_ratio']} | 0.55–0.85 ตามขนาดพื้นที่ |",
              f"| เลเวลที่ได้เจม | {', '.join(str(x) for x in poe['gem_level1_requirements'])} | 1, 12, 28, 38 |", '',
              'ดาเมจของ Aldria โตแรงกว่าค่ากลางของ PoE เพราะเจมเลเวล 20 ต้องการเลเวล 96 (PoE ส่วนใหญ่ 70) '
              'สกิลพื้นที่ของ Aldria เสียดาเมจเป้าเดียวมากกว่า PoE เล็กน้อย เพราะพื้นที่ของเกมแนว survivor กว้างกว่า', '']

    open(os.path.join(B.SKILLS_DIR, 'balance_report.md'), 'w', encoding='utf-8').write('\n'.join(L) + '\n')
    print('\n'.join(L[:3]))
    for b in blds:
        print(f"{b['title']:24s} ST {b['st']:.2f} pack {b['pack']:.2f} score {b['score']:.2f} | base ST {b['st_base']:.2f} starve {b['starve'] * 100:.0f}%")
    for r in mons:
        print(r)
    if FAIL:
        print('FAIL:')
        for f in FAIL:
            print(' -', f)
        sys.exit(1)
    print('all checks passed')


if __name__ == '__main__':
    main()
