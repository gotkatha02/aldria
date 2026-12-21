# -*- coding: utf-8 -*-
"""Design of Aldria items: slots, random affixes, legendary powers and boss sets.

Numbers of damage powers and boss sets are NOT written here: build_items.py solves the one free
number of each so that the gem it suits best gets exactly the target of its tier (same method as runes).

AFFIX(key, slots, text, lv1, lv99, mod, group, only=None, unit='%')
  slots  where it can roll; lv1 / lv99 = full value at item level 1 and 99 (linear between, a drop rolls 50-100%)
  mod    how the balance sim applies it: (kind, arg) for sim_builds.apply_mod, None = defence (not simulated)
  only   'phys' / 'caster': only on physical or caster weapons

POWER(name, cat, kind, use, model, fix, solve, text, source, mods=None)
  cat    'atk' weapon or accessory · 'sup' helmet, top, bottoms or shield (SP, cooldown, buffs) · 'def' same slots, defence
  kind   'tag' damage power solved to TARGET · 'fixed' numbers fixed here per tier (I, II, III)
  use    which gems it works on (as runes): all / any / no_roles / roles, element=[gem elements]
  model  per-gem model (build_runes.MODELS or MODELS_EXTRA in build_items.py) for kind 'tag'
  mods   for kind 'fixed': [(sim kind, param)] build-wide effects
  source the data set whose special effect it comes from ('' = new)

BOSS_SET(sin, boss, name, source, pieces, two, three)
  two / three  dict(text, model, use, fix, solve) for the 2-piece and 3-piece bonus; model None = defence only
"""

T3 = lambda a, b, c: (a, b, c)  # noqa: E731

SLOTS = [
    ('weapon', 'อาวุธ', 'ATK ของอาวุธในข้อมูล (อาวุธร่ายให้ MATK เท่าค่านั้น)'),
    ('helmet', 'หมวก', 'DEF และ HP ตามเลเวล'),
    ('top', 'เสื้อ', 'DEF MDEF HP ตามชิ้นในข้อมูล'),
    ('bottom', 'กางเกง (รวมรองเท้า)', 'DEF MDEF HP ตามชิ้นในข้อมูล'),
    ('acc', 'เครื่องประดับ', 'ค่าตามชิ้นในข้อมูล'),
    ('shield', 'มือรอง: โล่', 'DEF และบล็อก ใส่ได้เมื่อถืออาวุธประชิดมือเดียว (ดาบ ขวาน กระบอง หอก)'),
]
SLOT_TH = {k: t for k, t, _ in SLOTS}

# ------------------------------------------------------------------ random affixes
AFFIXES = []


def AFFIX(key, slots, text, lv1, lv99, mod, group, only=None, unit='%'):
    AFFIXES.append(dict(key=key, slots=slots, text=text, lv1=lv1, lv99=lv99, mod=mod, group=group,
                        only=only, unit=unit))


W, A, H, TOP, BOT, SH = 'weapon', 'acc', 'helmet', 'top', 'bottom', 'shield'
ELEMENTS = [('กายภาพ', 'กายภาพ!'), ('ไฟ', 'ธาตุไฟ'), ('น้ำ', 'ธาตุน้ำ'), ('ลม', 'ธาตุลม'), ('ดิน', 'ธาตุดิน'),
            ('มืด', 'ธาตุมืด'), ('แสง', 'ธาตุแสง'), ('พิษ', 'ธาตุพิษ')]

# weapon: the core of damage
AFFIX('weapon_atk', [W], 'ATK ของอาวุธ +{v}%', 5, 30, ('power',), 'โจมตี', only='phys')
AFFIX('weapon_matk', [W], 'MATK ของอาวุธ +{v}%', 5, 30, ('power',), 'โจมตี', only='caster')
AFFIX('attack_speed', [W], 'ความเร็วโจมตี +{v}%', 3, 12, ('speed_atk',), 'โจมตี', only='phys')
AFFIX('cast_speed', [W], 'ความเร็วร่าย +{v}%', 3, 12, ('speed_cast',), 'โจมตี', only='caster')
AFFIX('crit', [W, A], 'คริติคอล +{v}% (การตีของคุณ)', 1, 5, ('crit',), 'โจมตี')
AFFIX('crit_dmg', [W, A], 'ดาเมจคริติคอล +{v}%', 4, 18, ('critdmg',), 'โจมตี')
for th, tag in ELEMENTS:
    AFFIX('elem_' + tag, [W], f'ดาเมจ{"" if th == "กายภาพ" else "ธาตุ"}{th} +{{v}}%', 5, 25, ('inc', tag), 'โจมตี')
AFFIX('spell_w', [W], 'ดาเมจเวท +{v}%', 5, 25, ('inc', 'เวท'), 'โจมตี', only='caster')
AFFIX('minion_dmg', [W, A], 'ดาเมจมินเนียน +{v}%', 8, 44, ('inc', 'มินเนียน'), 'โจมตี')
AFFIX('minion_speed', [W], 'ความเร็วมินเนียน +{v}%', 4, 20, ('minion_speed',), 'โจมตี')

# accessory: damage by skill type, crit, SP
for key, th, tag, lo, hi in [
        ('melee', 'ประชิด', 'ประชิด', 4, 20), ('proj', 'ลูกยิง', 'ลูกยิง', 4, 20), ('spell', 'เวท', 'เวท', 4, 20),
        ('attack', 'สกิลโจมตี', 'โจมตี', 4, 20), ('area', 'สกิลพื้นที่', 'พื้นที่', 4, 20),
        ('main', 'สกิลหลัก', 'สกิลหลัก', 4, 20), ('cd', 'สกิลคูลดาวน์', 'คูลดาวน์', 4, 20),
        ('dot', 'ต่อเนื่อง', 'ต่อเนื่อง', 5, 25), ('gun', 'สกิลปืน', 'ปืน', 5, 25),
        ('line', 'สกิลเส้น', 'เส้น', 7, 35), ('all', 'ดาเมจทั้งหมด (รวมมินเนียน)', 'all', 3, 15)]:
    AFFIX('dmg_' + key, [A], f'{th} +{{v}}%' if key == 'all' else f'ดาเมจ{th} +{{v}}%', lo, hi, ('inc', tag), 'โจมตี')
AFFIX('max_sp', [A, H], 'SP สูงสุด +{v}%', 3, 15, ('sp',), 'เสริม')
AFFIX('sp_regen', [A, H], 'ฟื้น SP +{v}%', 5, 25, ('regen',), 'เสริม')
AFFIX('move', [A, BOT], 'ความเร็วเคลื่อนที่ +{v}%', 2, 10, None, 'เสริม')

# helmet: cooldown, SP cost, buffs and auras
AFFIX('cdr', [H], 'คูลดาวน์เร็วขึ้น +{v}%', 2, 10, ('cdr',), 'เสริม')
AFFIX('sp_cost', [H], 'ใช้ SP น้อยลง {v}%', 2, 10, ('cost',), 'เสริม')
AFFIX('aura_eff', [H], 'ผลของบัฟและออร่า +{v}%', 3, 15, ('aura_all',), 'เสริม')

# defence (helmet, top, bottoms, shield)
AFFIX('hp', [H, TOP, BOT, SH], 'HP สูงสุด +{v}%', 2, 12, None, 'ป้องกัน')
AFFIX('def', [H, TOP, BOT, SH], 'DEF +{v}', 2, 16, None, 'ป้องกัน', unit='')
AFFIX('mdef', [H, TOP, BOT, SH], 'MDEF +{v}', 2, 16, None, 'ป้องกัน', unit='')
AFFIX('flee', [TOP, BOT], 'FLEE +{v}', 2, 16, None, 'ป้องกัน', unit='')
AFFIX('res', [H, TOP, BOT, SH], 'ต้านธาตุที่สุ่มได้ 1 ธาตุ +{v}%', 3, 15, None, 'ป้องกัน')
AFFIX('dr', [TOP, BOT], 'ดาเมจที่รับ −{v}%', 1, 6, None, 'ป้องกัน')
AFFIX('hp_regen', [TOP, BOT], 'ฟื้น HP {v}% ของ HP สูงสุดต่อวินาที', 0.1, 0.5, None, 'ป้องกัน')
AFFIX('leech', [TOP], 'ดูดเลือด {v}% ของดาเมจที่ทำ', 0.1, 0.5, None, 'ป้องกัน')
AFFIX('block', [SH], 'บล็อก +{v}% (บล็อกได้ ดาเมจ −60%)', 3, 15, None, 'ป้องกัน')

# primary stats on base items from the data, converted to direct effects (they do not roll as affixes)
STAT_CONVERT = [
    ('VIT', 'HP สูงสุด +1% ต่อ 1 แต้ม'),
    ('AGI', 'FLEE +2 ต่อ 1 แต้ม'),
    ('DEX', 'HIT +2 ต่อ 1 แต้ม'),
    ('INT', 'SP สูงสุด +1% ต่อ 1 แต้ม'),
    ('คริ %', 'คริติคอลตามค่าที่เขียน'),
    ('ความเร็ว %', 'ความเร็วเคลื่อนที่ตามค่าที่เขียน'),
]

# ------------------------------------------------------------------ legendary powers
POWERS = []


def POWER(name, cat, kind, use, model=None, fix=None, solve=None, text='', source='', mods=None, needs=None):
    POWERS.append(dict(name=name, cat=cat, kind=kind, use=use, model=model, fix=fix or {}, solve=solve,
                       text=text, source=source, mods=mods or [], needs=needs))


OWN = dict(all=['ดาเมจ'], no_roles=['summon'])            # your own damaging skills
ALL = dict(all=['ดาเมจ'])                                 # including minions
MELEE = dict(all=['ประชิด', 'ดาเมจ'], no_roles=['summon'])
PROJ = dict(all=['ลูกยิง'])
SPELL = dict(all=['เวท', 'ดาเมจ'], no_roles=['summon'])
FIRE = dict(all=['ธาตุไฟ', 'ดาเมจ'], no_roles=['summon'])
FIRE_ALL = dict(all=['ธาตุไฟ', 'ดาเมจ'])
WATER = dict(all=['ธาตุน้ำ', 'ดาเมจ'])
WATER_WIND = dict(any=['ธาตุน้ำ', 'ธาตุลม'], all=['ดาเมจ'])
ELEM = dict(any=['ธาตุไฟ', 'ธาตุน้ำ', 'ธาตุลม', 'ธาตุดิน', 'ธาตุมืด', 'ธาตุแสง', 'ธาตุพิษ'], all=['ดาเมจ'])
PHYS = dict(element=['กายภาพ'], all=['ดาเมจ'])
POISON_DOT = dict(any=['ธาตุพิษ', 'ต่อเนื่อง'], all=['ดาเมจ'])
MINION = dict(all=['มินเนียน'])
MAIN = dict(all=['สกิลหลัก'], no_roles=['summon'])
CDS = dict(all=['คูลดาวน์', 'ดาเมจ'], no_roles=['summon'])
AREA = dict(all=['พื้นที่', 'ดาเมจ'], no_roles=['summon'])
DOT = dict(all=['ต่อเนื่อง', 'ดาเมจ'])
GUN = dict(all=['ปืน', 'ดาเมจ'])
LINE = dict(all=['เส้น', 'ดาเมจ'])
CHANNEL = dict(all=['กดค้าง'])
ANY = dict()

# --- attack powers (weapon, accessory): damage numbers solved
POWER('หมีดำ', 'atk', 'tag', MELEE, 'proc_area', {'eff': T3(0.25, 0.25, 0.25), 'tg': T3(3.5, 3.5, 3.5)}, ('x', 0.0, 9.0),
      'สกิลประชิด: ทุกการตีครั้งที่ 4 ปล่อยแรงกระแทกรอบตัว {x}% ของดาเมจที่ตี และฟื้น HP 3%', 'เกราะหมีดำ')
POWER('พายุสายฟ้า', 'atk', 'tag', OWN, 'proc_nth_st', {'n': T3(5, 5, 5)}, ('y', 0.0, 9.0),
      'ทุกการตีครั้งที่ 5 ฟ้าผ่าลงเป้า {y}% ของดาเมจที่ตี และเป้ามึน 0.5 วิ', 'ชุดพายุสายฟ้า')
POWER('เห็ดพราย', 'atk', 'tag', OWN, 'proc_chance_area', {'c': T3(0.08, 0.08, 0.08), 'tg': T3(3.5, 3.5, 3.5)},
      ('y', 0.0, 12.0), 'การตีมีโอกาส 8% ระเบิดสปอร์พิษรอบเป้า {y}% ของดาเมจที่ตี', 'ชุดเห็ดพราย')
POWER('มังกรไพร', 'atk', 'tag', FIRE, 'proc_chance_area', {'c': T3(0.05, 0.05, 0.05), 'tg': T3(3.5, 3.5, 3.5)},
      ('y', 0.0, 20.0), 'สกิลธาตุไฟมีโอกาส 5% พ่นไฟเป็นกรวย {y}% ของดาเมจที่ตี', 'เกราะมังกรไพร')
POWER('ถ่านกองไฟ', 'atk', 'tag', FIRE_ALL, 'dot_add', {}, ('x', 0.0, 3.0),
      'สกิลธาตุไฟ (รวมมินเนียนธาตุไฟ) ติดเผาทุกครั้งที่โดน เผาเพิ่ม {x}% ของดาเมจที่ตีใน 3 วิ', 'เกราะถ่านกองไฟ')
POWER('งูเขียว', 'atk', 'tag', POISON_DOT, 'cond', {'share': T3(0.9, 0.9, 0.9)}, ('x', 0.0, 3.0),
      'สกิลธาตุพิษและสกิลดาเมจต่อเนื่องแรงขึ้น {x}% กับศัตรูที่ติดพิษ การตีทุกครั้งมีโอกาส 8% ติดพิษ', 'ชุดหนังงูเขียว')
POWER('นักย่องเงา', 'atk', 'tag', OWN, 'ambush', {}, ('x', 0.0, 6.0),
      'ตีแรกใส่ศัตรูที่ HP เต็มแรงขึ้น {x}%', 'ชุดนักย่องเงา')
POWER('พรานซี่โครง', 'atk', 'tag', PROJ, 'more', {}, ('x', 0.0, 2.0),
      'ลูกยิงทะลุเป้าแรกไปโดนตัวหลังได้ และแรงขึ้น {x}%', 'ชุดพรานซี่โครง')
POWER('ปริซึมแสง', 'atk', 'tag', ELEM, 'more', {}, ('x', 0.0, 2.0),
      'สกิลธาตุทุกธาตุ (ยกเว้นกายภาพ รวมมินเนียน) แรงขึ้น {x}%', 'ชุดปริซึมแสง')
POWER('ช่างตีเหล็ก', 'atk', 'tag', PHYS, 'more', {}, ('x', 0.0, 2.0),
      'สกิลกายภาพ (รวมมินเนียน) แรงขึ้น {x}% และต้านไฟ 15%', 'เกราะช่างตีเหล็ก')
POWER('เมฆราตรี', 'atk', 'tag', WATER_WIND, 'more', {}, ('x', 0.0, 2.0),
      'สกิลธาตุน้ำและธาตุลมแรงขึ้น {x}% และเดินเร็วขึ้น 5%', 'ชุดเมฆราตรี')
POWER('เกล็ดหิมะ', 'atk', 'tag', WATER, 'cond', {'share': T3(0.95, 0.95, 0.95)}, ('x', 0.0, 3.0),
      'สกิลธาตุน้ำทำให้ศัตรูช้าลง 20% เสมอ และแรงขึ้น {x}% กับศัตรูที่ช้าลงหรือแช่แข็ง', 'ชุดเวทเกล็ดหิมะ')
POWER('จารึกรูน', 'atk', 'tag', SPELL, 'cond', {'share': T3(4.5, 4.5, 4.5)}, ('x', 0.0, 1.0),
      'ร่ายเวทแต่ละครั้งได้อักษรรูน 1 ชั้น (สูงสุด 5) ชั้นละ เวทแรงขึ้น {x}% ชั้นหายหมดเมื่อไม่ร่าย 3 วิ', 'ชุดจารึกรูน')
POWER('พรานในตำนาน', 'atk', 'tag', ALL, 'boss', {}, ('x', 0.0, 3.0),
      'คุณและมินเนียนแรงกับบอสและอีลิท +{x}%', 'ชุดพรานในตำนาน')
POWER('ผู้ฝึกเหยี่ยว', 'atk', 'tag', MINION, 'minion', {}, ('x', 0.0, 2.0),
      'มินเนียนแรงขึ้น {x}% และเมื่อมินเนียนฆ่าศัตรู คุณฟื้น HP 1%', 'ชุดผู้ฝึกเหยี่ยว')
POWER('เงาสะท้อนจันทร์', 'atk', 'tag', MAIN, 'echo', {}, ('x', 0.0, 2.0),
      'สกิลหลักมีโอกาส {x}% ใช้ซ้ำฟรีทันที', '')
POWER('สองฝัก', 'atk', 'tag', CDS, 'more', {}, ('x', 0.0, 2.0),
      'สกิลคูลดาวน์เก็บการใช้ได้ 2 ครั้ง และแรงขึ้น {x}%', '')
POWER('ระฆังกังวาน', 'atk', 'tag', AREA, 'area_more', {'a': T3(0.10, 0.15, 0.20)}, ('x', -0.5, 2.0),
      'สกิลพื้นที่ใหญ่ขึ้น {a}% และแรงขึ้น {x}%', '')
POWER('ไฟสุมขอน', 'atk', 'tag', DOT, 'more', {}, ('x', 0.0, 2.0),
      'ดาเมจต่อเนื่องของคุณอยู่นานขึ้น 50% และแรงขึ้น {x}%', '')
POWER('โม่ทองคำ', 'atk', 'tag', GUN, 'proc_nth_area', {'n': T3(6, 6, 6), 'tg': T3(3.5, 3.5, 3.5)}, ('y', 0.0, 12.0),
      'สกิลปืน: ทุกนัดที่ 6 เป็นกระสุนทองระเบิดรอบเป้า {y}% ของดาเมจที่ยิง', '')
POWER('ด้ายเงาคู่', 'atk', 'tag', LINE, 'echo', {}, ('x', 0.0, 2.0),
      'สกิลเส้นมีด้ายเงาตีซ้ำอีก {x}% ของดาเมจ (หุ่นที่เชิดด้วยก็ได้ด้วย)', '')
POWER('ปลิดชีพ', 'atk', 'tag', ALL, 'cond', {'share': T3(0.3, 0.3, 0.3)}, ('x', 0.0, 3.0),
      'ศัตรูที่ HP ต่ำกว่า 35% รับดาเมจจากคุณและมินเนียน +{x}%', '')
POWER('ฝูงหมาป่าคลั่ง', 'atk', 'tag', MINION, 'minion_fast', {'s': T3(0.05, 0.075, 0.10)}, ('x', -0.5, 2.0),
      'มินเนียนตีเร็วขึ้น {s}% และแรงขึ้น {x}%', '')
POWER('ฝูงกระจาย', 'atk', 'tag', MINION, 'splash_free', {}, ('x', 0.0, 3.0),
      'การโจมตีของมินเนียนโดนศัตรูข้างเป้าอีก 2 ตัว ตัวละ {x}% ของดาเมจ', '')
POWER('สมาธิยาว', 'atk', 'tag', CHANNEL, 'cond', {'share': T3(4.0, 4.0, 4.0)}, ('x', 0.0, 1.0),
      'สกิลกดค้าง: ทุก 1 วิที่กดค้างได้ 1 ชั้น (สูงสุด 5) ชั้นละ แรงขึ้น {x}%', '')
# attack powers with fixed numbers from the data (their value depends on the build: checked by the build sim)
POWER('ตั๊กแตนตำข้าว', 'atk', 'fixed', OWN, fix={'x': T3(0.30, 0.40, 0.50)},
      text='ดาเมจคริติคอล +{x}%', source='ชุดตั๊กแตนตำข้าว', mods=[('critdmg', 'x')])
POWER('แมวป่า', 'atk', 'fixed', OWN, fix={'c': T3(0.05, 0.075, 0.10), 's': T3(0.03, 0.045, 0.06)},
      text='คริติคอล +{c}% และความเร็วโจมตี +{s}%', source='ชุดแมวป่า', mods=[('crit', 'c'), ('speed_atk', 's')])
POWER('เอ็นกระดูก', 'atk', 'tag', dict(all=['ดาเมจ', 'โจมตี'], no_roles=['summon']), 'cond',
      {'share': T3(0.6, 0.6, 0.6)}, ('x', 0.0, 3.0),
      'สกิลโจมตีที่ติดคริติคอลทำให้เป้ากระดูกร้าว 4 วิ เป้าที่กระดูกร้าวรับดาเมจจากสกิลโจมตีของคุณ +{x}%',
      'ชุดหนังเอ็นกระดูก')
POWER('ผ้าคลุมน้ำดี', 'atk', 'tag', SPELL, 'cond', {'share': T3(0.8, 0.8, 0.8)}, ('x', 0.0, 3.0),
      'เวทที่โดนทำให้เป้าเปียกน้ำดี 4 วิ เป้าที่เปียกรับดาเมจจากเวทของคุณ +{x}%',
      'ชุดผ้าคลุมน้ำดี')
POWER('พรานหมาป่า', 'atk', 'tag', ALL, 'cond', {'share': T3(0.8, 0.8, 0.8)}, ('x', 0.0, 3.0),
      'คุณกับมินเนียนตีเป้าเดียวกัน: ทั้งคู่แรงขึ้น {x}% กับเป้านั้น (ต้องมีทั้งมินเนียนและสกิลดาเมจของตัวเอง)',
      'ชุดพรานหมาป่า', needs='hybrid')

# --- support powers (helmet, top, bottoms, shield)
POWER('วิญญาณเทียน', 'sup', 'fixed', ANY, fix={'x': T3(0.15, 0.20, 0.25)},
      text='ใช้ SP น้อยลง {x}%', source='ชุดวิญญาณเทียน', mods=[('cost', 'x')])
POWER('ผู้รักษาเวลา', 'sup', 'fixed', ANY, fix={'x': T3(0.08, 0.12, 0.16)},
      text='คูลดาวน์เร็วขึ้น {x}%', source='ชุดผู้รักษาเวลา', mods=[('cdr', 'x')])
POWER('เด็กฝึกเวท', 'sup', 'fixed', ANY, fix={'a': T3(0.10, 0.15, 0.20), 'b': T3(0.20, 0.30, 0.40)},
      text='SP สูงสุด +{a}% และฟื้น SP +{b}%', source='ชุดเด็กฝึกเวท', mods=[('sp', 'a'), ('regen', 'b')])
POWER('ธงศึก', 'sup', 'fixed', ANY, fix={'x': T3(0.10, 0.15, 0.20)},
      text='ผลของบัฟและออร่าที่คุณใช้ +{x}%', source='', mods=[('aura_all', 'x')])
POWER('ผู้เดินตามลม', 'sup', 'fixed', ANY, fix={'mv': T3(0.10, 0.15, 0.20), 's': T3(0.03, 0.04, 0.05)},
      text='เดินเร็วขึ้น {mv}% และความเร็วโจมตี +{s}%', source='ชุดผู้เดินตามลม', mods=[('speed_atk', 's')])
POWER('วิญญาณพงไพร', 'sup', 'fixed', ANY, fix={'h': T3(0.20, 0.30, 0.40), 'r': T3(0.30, 0.45, 0.60)},
      text='ฮีลแรงขึ้น {h}% และ HP ฟื้นเองเร็วขึ้น {r}%', source='ชุดวิญญาณพงไพร')
POWER('แมงมุมไหม', 'sup', 'fixed', ANY, fix={'c': T3(0.06, 0.08, 0.10)},
      text='การตีมีโอกาส {c}% พันใยศัตรู ช้าลง 40% 2 วิ', source='ชุดแมงมุมไหม')
POWER('นักทอฝัน', 'sup', 'fixed', ANY, fix={'c': T3(0.04, 0.06, 0.08)},
      text='การตีมีโอกาส {c}% ทำให้ศัตรูมึน 0.5 วิ (บอส 0.125 วิ)', source='ชุดนักทอฝัน')

# --- defence powers (helmet, top, bottoms, shield)
POWER('ดีบุกเด็กฝึก', 'def', 'fixed', ANY, fix={'x': T3(0.15, 0.20, 0.25)},
      text='HP ต่ำกว่า 30% ได้โล่กันดาเมจ {x}% ของ HP สูงสุด (ทุก 60 วิ)', source='เกราะดีบุกเด็กฝึก')
POWER('เปลือกไม้ผี', 'def', 'fixed', ANY, fix={'x': T3(0.10, 0.12, 0.15)},
      text='ยืนนิ่ง 3 วิ: ดาเมจที่รับ −{x}% และฟื้น HP 1% ต่อวิ', source='เกราะเปลือกไม้ผี')
POWER('เนื้อหนาม', 'def', 'fixed', ANY, fix={'x': T3(0.08, 0.12, 0.16)},
      text='สะท้อนดาเมจ {x}% กลับไปที่ผู้ตี และผู้ตีติดแผลหนาม 1 ชั้น', source='เกราะเนื้อหนาม')
POWER('หินผา', 'def', 'fixed', ANY, fix={'x': T3(0.08, 0.12, 0.16)},
      text='ดาเมจที่รับ −{x}%', source='เกราะหินผา')
POWER('เต่าโบราณ', 'def', 'fixed', ANY, fix={'cd': T3(90, 75, 60)},
      text='HP ต่ำกว่า 40%: หดในกระดอง 3 วิ ดาเมจที่รับ −60% (ทุก {cd} วิ)', source='เกราะเต่าโบราณ')
POWER('กวางเขางาม', 'def', 'fixed', ANY, fix={'x': T3(0.01, 0.015, 0.02)},
      text='ฆ่าศัตรูฟื้น HP {x}%', source='เกราะกวางเขางาม')
POWER('ผู้พิทักษ์กองไฟ', 'def', 'fixed', ANY, fix={'cd': T3(300, 270, 240)},
      text='ตายไม่ได้ 1 ครั้งทุก {cd} วิ (เหลือ HP 1 และอมตะ 2 วิ)', source='เกราะผู้พิทักษ์กองไฟ')
POWER('แสงเหนือ', 'def', 'fixed', ANY, fix={'cd': T3(20, 17, 14)},
      text='ทุก {cd} วิ กันการโจมตีได้ 1 ครั้ง', source='เกราะแสงเหนือ')
POWER('วุ้นสไลม์', 'def', 'fixed', ANY, fix={'x': T3(0.05, 0.075, 0.10)},
      text='โดนตีมีโอกาส 10% ได้เกราะวุ้นซับดาเมจ {x}% ของ HP สูงสุด', source='ชุดวุ้นสไลม์')
POWER('แมวผี', 'def', 'fixed', ANY, fix={'x': T3(0.30, 0.40, 0.50)},
      text='ตายแล้วฟื้นทันทีด้วย HP {x}% (ทุก 9 นาที)', source='ชุดแมวผี')
POWER('เงาหมอก', 'def', 'fixed', ANY, fix={'x': T3(0.08, 0.12, 0.16)},
      text='หลบการโจมตีได้เพิ่ม {x}%', source='ชุดเงาหมอก')
POWER('อัศวินจันทรา', 'def', 'fixed', ANY, fix={'x': T3(0.08, 0.12, 0.16)},
      text='HP สูงสุด +{x}% และฟื้น HP 0.5% ต่อวิ', source='เกราะอัศวินจันทรา')
POWER('ปีกค้างคาว', 'def', 'fixed', ANY, fix={'x': T3(0.003, 0.0045, 0.006)},
      text='ดูดเลือด {x}% ของดาเมจที่ทำ', source='ชุดหนังปีกค้างคาว')

# calibration with the full-build sim (design/build/tools/sim_builds.py writes ../calibration.json):
# every attack power is scaled so that the sample build it suits best gains exactly this much at tier III,
# generic powers (they work on everything you do) a little less so that build-specific powers win for their builds
GENERIC_POWERS = ['พายุสายฟ้า', 'เห็ดพราย', 'นักย่องเงา', 'พรานในตำนาน', 'ปลิดชีพ']
BUILD_TARGET = {'generic': 1.15, 'specific': 1.20}
PER_GEM_CAP = 1.35           # no gem gains more than this from one power at tier III, whatever the calibration says
FIXED_K_CAP = 1.6            # powers with fixed numbers: the calibration may raise them at most this much
SET_TARGET_RATIO = 1.03      # full boss set vs the legendaries it replaces, on the build it suits best

CAT_TH = {'atk': 'พลังโจมตี', 'sup': 'พลังเสริม', 'def': 'พลังป้องกัน'}
CAT_SLOTS = {'atk': [W, A], 'sup': [H, TOP, BOT, SH], 'def': [H, TOP, BOT, SH]}

# ------------------------------------------------------------------ boss sets
BOSS_SETS = []


def BOSS_SET(sin, boss, name, source, pieces, two, three):
    BOSS_SETS.append(dict(sin=sin, boss=boss, name=name, source=source, pieces=pieces, two=two, three=three))


BOSS_SET('เกียจคร้าน', 'หมีนายอำเภอหลับใหล', 'เซ็ตนายอำเภอหลับใหล', 'เซ็ตรังนางพญามด',
         ['อาวุธนายอำเภอ', 'หมวกนายอำเภอ', 'ดาวนายอำเภอ (เครื่องประดับ)'],
         dict(text='ดาเมจที่รับ −12%'),
         dict(text='การตีของคุณและมินเนียนมีโอกาส 5% เรียกหมีรองนายอำเภอช่วยสู้ 10 วิ (สูงสุด 3 ตัว) '
                   'ตัวละทำดาเมจ {y}% ของดาเมจต่อวินาทีของคุณและมินเนียน',
              model='helpers_rel', use=ALL, fix={'n': T3(2.4, 2.4, 2.4), 'up': T3(1.0, 1.0, 1.0)}, solve=('y', 0.0, 3.0)))
BOSS_SET('ตะกละ', 'หมูป่ายักษ์ตะกละ', 'เซ็ตหมูป่าตะกละ', 'เซ็ตตะกละใต้ราก',
         ['อาวุธเขี้ยวหมูป่า', 'หมวกหัวหมูป่า', 'สร้อยเขี้ยวตะกละ (เครื่องประดับ)'],
         dict(text='ฆ่าศัตรูฟื้น HP 2%'),
         dict(text='ทุกการตีครั้งที่ 7 ปากหมูป่าตะกละงับเป้า {y}% ของดาเมจที่ตี และติดแผลหนาม 2 ชั้น',
              model='proc_nth_st', use=OWN, fix={'n': T3(7, 7, 7)}, solve=('y', 0.0, 40.0)))
BOSS_SET('โลภ', 'คางคกมือปืนทองคำ', 'เซ็ตคางคกมือปืนทอง', 'เซ็ตราตรีราชาค้างคาว',
         ['อาวุธคางคกทอง', 'หมวกคาวบอยทองคำ', 'เหรียญคางคกทอง (เครื่องประดับ)'],
         dict(text='ดูดเลือด 0.9% ของดาเมจที่ทำ'),
         dict(text='ทุกการตีครั้งที่ 6 เหรียญทองฝูงหนึ่งยิงรุมเป้า {y}% ของดาเมจที่ตี',
              model='proc_nth_st', use=OWN, fix={'n': T3(6, 6, 6)}, solve=('y', 0.0, 40.0)))
BOSS_SET('ราคะ', 'จิ้งจอกนักร้องในหมอก', 'เซ็ตจิ้งจอกในหมอก', 'เซ็ตสปอร์ราชาเห็ด',
         ['อาวุธหางจิ้งจอก', 'หน้ากากจิ้งจอก', 'กระดิ่งเสียงหมอก (เครื่องประดับ)'],
         dict(text='ศัตรูที่อยู่ใกล้คุณตาบอด ตีพลาดเพิ่ม 15%'),
         dict(text='การตีมีโอกาส 8% ทำให้หมอกเสน่ห์ระเบิดรอบเป้า {y}% ของดาเมจที่ตี',
              model='proc_chance_area', use=OWN, fix={'c': T3(0.08, 0.08, 0.08), 'tg': T3(3.5, 3.5, 3.5)},
              solve=('y', 0.0, 80.0)))
BOSS_SET('ริษยา', 'อัศวินงูเชิดหุ่น', 'เซ็ตอัศวินงูเชิดหุ่น', 'เซ็ตบัลลังก์ราชาสุสาน',
         ['อาวุธงูเชิด', 'หมวกเกล็ดงู', 'แหวนสายเชิด (เครื่องประดับ)'],
         dict(text='การตีมีโอกาส 8% สาปศัตรูให้ตีพลาดเพิ่ม 15% 4 วิ'),
         dict(text='คุณหรือมินเนียนฆ่าศัตรูได้หุ่นงูช่วยสู้ 10 วิ (สูงสุด 3 ตัว) ตัวละทำดาเมจ {y}% ของดาเมจต่อวินาทีของคุณและมินเนียน',
              model='helpers_rel', use=ALL, fix={'n': T3(2.8, 2.8, 2.8), 'up': T3(0.6, 0.6, 0.6)}, solve=('y', 0.0, 3.0)))
BOSS_SET('โทสะ', 'กระทิงซามูไรคลั่งลาวา', 'เซ็ตกระทิงลาวา', 'เซ็ตหัวใจมังกรลาวา',
         ['อาวุธเขากระทิง', 'หมวกเขาลาวา', 'หัวใจลาวา (เครื่องประดับ)'],
         dict(text='ต้านไฟ 30%'),
         dict(text='ทุกการตีครั้งที่ 8 กระทิงลาวาพุ่งชนแนวหน้า {y}% ของดาเมจที่ตี และติดเผา',
              model='proc_nth_area', use=OWN, fix={'n': T3(8, 8, 8), 'tg': T3(3.5, 3.5, 3.5)}, solve=('y', 0.0, 80.0)))
BOSS_SET('หยิ่งผยอง', 'ราชสีห์อัศวินดาวตก', 'เซ็ตราชสีห์ดาวตก', 'เกราะดาราจักร',
         ['อาวุธดาวตก', 'มงกุฎราชสีห์', 'แผงคอดาว (เครื่องประดับ)'],
         dict(text='ทุก 20 วิ กันการโจมตีได้ 1 ครั้ง'),
         dict(text='ระหว่างสู้ ดาวตกลงใส่ศัตรูที่ใกล้ที่สุดทุก {cd} วิ ระเบิดรอบจุดตก ทำดาเมจเท่ากับดาเมจที่คุณและมินเนียน'
                   'ทำใน {sec} วินาที',
              model='meteor_rel', use=ALL, fix={'cd': T3(4, 4, 4), 'tg': T3(3.5, 3.5, 3.5)}, solve=('sec', 0.0, 9.0)))
