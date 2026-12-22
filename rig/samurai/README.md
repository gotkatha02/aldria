# ซามุไร (ตัวละครตัวที่สอง)

ซามุไรใช้กระดูกและท่าทั้ง 29 ท่าชุดเดียวกับหมาป่า (`rig/wolf`) ต่างกันแค่ภาพชิ้นส่วนกับอาวุธประจำตัว (คาตานะ)

![preview](preview.png)

## ไฟล์
- `spine/samurai.json`, `samurai.atlas`, `samurai.png`: ไฟล์ Spine 4.1 พร้อมใช้ (ชื่อกระดูก สล็อต สกิน และท่า ตรงกับหมาป่าทุกตัว)
- `source/`: ภาพต้นฉบับ แผ่นชิ้นส่วน (`parts_sheet.png`) คาตานะ (`katana.png`) ภาพดีไซน์ และแม่แบบสองรูปที่ใช้เจน
- ตัวละครในสตูดิโออยู่ที่ `rig/wolf/studio/chars/samurai/`

สกินที่ใช้: `default` + `weapon_f/katana` (มีอาวุธอื่นของหมาป่าครบเหมือนเดิม)

## ทำตัวละครใหม่จากแผ่นชิ้นส่วน (คำสั่งเดียวต่อขั้น)
เจนแผ่นชิ้นส่วนบนแม่แบบ `source/template4_parts.png` (หัว ลำตัว / แขนหน้า แขนหลัง ขาหน้า ขาหลัง / หาง บนพื้นเขียว) แล้ว:

```bash
cd rig/wolf
python3 tools/cut_sheet.py SHEET.png /tmp/pieces                       # ตัดเป็น 7 ชิ้น
python3 tools/transplant.py studio/chars/wolf8k /tmp/pieces studio/chars/NEW "ชื่อ"   # วางบนกระดูกหมาป่า
python3 tools/thin_tail.py studio/chars/NEW                          # เฉพาะหางเส้นเล็ก (ลิง แมว): ย้ายหางไปออกจากสะโพก
python3 tools/add_weapon.py studio/chars/NEW WEAPON.png NAME --reach 330  # อาวุธ (ใบขึ้น ด้ามลง พื้นเขียว)
python3 tools/pack_atlas.py studio/chars/NEW/images OUT_DIR NEW          # atlas
python3 tools/bake_spine.py studio/chars/NEW/char.json OUT_DIR/NEW.json   # ไฟล์ Spine
```
แล้วเพิ่ม `{ id: 'NEW', label: 'ชื่อ', wf: 'NAME' }` ใน `CHARS` ของ `studio/index.html`

transplant วางชิ้นใหม่ให้จุดต่อ (ไหล่ กำปั้น สะโพก ฝ่าเท้า คอ โคนหาง) ตรงกับของหมาป่า สร้าง mesh ใหม่ (ขอบนอกเรียงก่อนตามที่ Spine ต้องการ) น้ำหนักกระดูกเอาจากจุดของหมาป่าที่ใกล้ที่สุด และคำนวณรูปเท้าใหม่ให้ IK ไม่จมดิน

ข้อควรระวังตอนเจน: แขนหลังต้องเป็นด้านใน (เห็นฝ่ามือ เกราะไหล่อยู่อีกฝั่ง) ไม่ใช่สำเนาแขนหน้า, ลำตัวจบที่สะโพกไม่มีขา, ห้ามมีชายเสื้อหรือผ้าคลุมยาว
