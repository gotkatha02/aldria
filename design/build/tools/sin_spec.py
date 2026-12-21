# -*- coding: utf-8 -*-
"""Sin powers (พลังบาป): chosen at character creation; also picks the start of the passive tree and the
three ascendancies. Numbers are final starting values; 'model' is how sim_builds.py counts them.

model keys
  self     (st, pk)   multiplier on your own damage (not minions)
  minion   (st, pk)   multiplier on minion damage
  short    x          extra multiplier on main skills and skills with cooldown <= 4 s (Sloth repeat)
  shadows  per        Envy: 2 shadows copy `per` of your own damage each
assumptions are written in 'expected'.
"""

SINS = [
    dict(name='เกียจคร้าน', realm='คาวบอย', start_note='มินเนียน ของที่ทำงานเอง ด้ายเชิด',
         power='ใช้สกิลหลักหรือสกิลที่คูลดาวน์ไม่เกิน 4 วิ มีโอกาส 15% ทำซ้ำฟรีทันที (ยืนนิ่งเกิน 1 วิ: 30%) '
               'ได้สูงสุด 1 ครั้งต่อ 0.8 วิ มินเนียนดาเมจ +30%',
         source='แพสซีฟ "ร่ายอัตโนมัติ" ของจอมเวท',
         expected='ยืนนิ่ง 40% ของเวลา: สกิลที่เข้าเงื่อนไข ×1.21 มินเนียน ×1.30',
         model=dict(short=0.21, minion=(1.30, 1.30))),
    dict(name='ตะกละ', realm='ซามูไร', start_note='ไฟ วิญญาณ ดาเมจต่อเนื่อง',
         power='ฆ่าศัตรู 1 ตัว ฟื้น HP 1% และได้วิญญาณ 1 ชั้น ชั้นละ ดาเมจ +0.5% (สูงสุด 60 ชั้น = +30%) '
               'อยู่จนออกจากดัน ตายแล้วเสียครึ่งหนึ่ง',
         source='ออกแบบใหม่ตามธีมตะกละ',
         expected='ฆ่าครบ 60 ตัวในชั้น 1 ของดันแล้วได้เต็มทั้งรอบ เฉลี่ย ×1.28',
         model=dict(self=(1.28, 1.28), minion=(1.28, 1.28))),
    dict(name='โลภ', realm='คาวบอย', start_note='คริติคอล ปืน พิษ',
         power='ตีโดนดูดเลือด 1% ของดาเมจ ทองตกเพิ่ม 5% ดาเมจ +1% ต่อทองที่พก (เลเวล × 20) สูงสุด +40%',
         source='ออกแบบใหม่ตามธีมโลภ',
         expected='พกทองได้ +25% โดยเฉลี่ย (ต้องเลือกระหว่างใช้ทองตีบวกกับเก็บไว้)',
         model=dict(self=(1.25, 1.25), minion=(1.25, 1.25))),
    dict(name='ราคะ', realm='ซามูไร', start_note='เป้าเดียว คริติคอล ธนู น้ำแข็ง',
         power='ตีเป้าเดิมได้รอยหมายตา 1 ชั้น (สูงสุด 10 ชั้น อยู่ 6 วิ) ชั้นละ เป้ารับดาเมจจากคุณ +3% '
               'เป้าตายแล้วรอยครึ่งหนึ่งย้ายไปศัตรูที่ใกล้ที่สุด',
         source='ตัวเลือก B ที่เลือกไว้',
         expected='บอส 10 ชั้น ×1.30 ฝูงเฉลี่ย 4 ชั้น ×1.12',
         model=dict(self=(1.30, 1.12), minion=(1.30, 1.12))),
    dict(name='ริษยา', realm='อัศวิน', start_note='เงา มินเนียนสัตว์ ลูกยิงซ้ำ',
         power='หมาป่าเงา 2 ตัวตามตัวคุณ ทำซ้ำดาเมจของคุณและมินเนียน ตัวละ 12.5% '
               '(แขนงจ้าวเงาร้อยร่าง: ตัวละ 20%)',
         source='แพสซีฟ "ร่างเงาถาวร" ของจ้าวเงาร้อยร่าง (ตัวเลือก A)',
         expected='×1.25 กับดาเมจของคุณและมินเนียน',
         model=dict(shadows=0.125)),
    dict(name='โทสะ', realm='ซามูไร', start_note='ประชิด อาวุธหนัก เลือดน้อยแรงมาก',
         power='ดาเมจ +1% ต่อ HP ที่หายไปทุก 2% (สูงสุด +40% ที่ HP 20%) โดนตีมีโอกาส 15% '
               'สวนกลับด้วยสกิลหลักฟรี (ไม่เกิน 1 ครั้งต่อวินาที)',
         source='ออกแบบใหม่ตามธีมโทสะ',
         expected='HP เฉลี่ย 70%: +15% สวนกลับราว +5% รวม ×1.20 (เล่นเสี่ยงได้มากกว่านี้)',
         model=dict(self=(1.20, 1.20), minion=(1.0, 1.0))),
    dict(name='หยิ่งผยอง', realm='อัศวิน', start_note='แสง โล่ ป้องกัน',
         power='HP 80% ขึ้นไป ดาเมจ +30% ช่องสกิลที่ว่าง ช่องละ ดาเมจ +10% และรับดาเมจ −3% (สูงสุด 3 ช่อง)',
         source='ออกแบบใหม่ตามธีมหยิ่งผยอง',
         expected='HP 80% ขึ้นไป 70% ของเวลา: ×1.21 ถ้าใส่เจมครบ 6 ช่อง',
         model=dict(self=(1.21, 1.21), minion=(1.21, 1.21))),
]
