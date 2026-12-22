# Rig หมาป่าเข่าสูง (Spine 4.1)

ตัวละครหลักตัวเดียวของ Aldria ทำแบบ Night Camp: หัว ลำตัว แขน 2 ขา 2 และหาง แขนขาเป็นเมชที่งอได้ไม่มีรอยต่อ เปลี่ยนอาวุธได้ทั้งสองมือ

ที่มา: artifact "หมาป่า · Rig ตัวแรก" (Pose Studio, 11 ธ.ค. 2026) เข่าอยู่ 34% จากสะโพก (ต้นขา 80 / หน้าแข้ง 154) ตรงขอบบนรองเท้าบูท จึงเรียกว่าเข่าสูง

![ตัวอย่างท่า](preview.png)

## ในโฟลเดอร์นี้

| ที่อยู่ | คืออะไร | ใช้เมื่อ |
|---|---|---|
| `spine/wolf.json` | โครงกระดูก Spine 4.1 พร้อม 29 ท่า | ใส่ในเกม |
| `spine/wolf.atlas` + `spine/wolf.png` | แผ่นรวมรูป 2048×2048 | runtime ของ Spine ต้องใช้คู่กับ json |
| `spine/images/` | รูปชิ้นส่วนแยก 25 รูป | เปิดใน Spine Editor หรือแพ็ก atlas ใหม่ |
| `studio/` | หน้า Pose Studio ทั้งหน้า | ดูท่า จัดท่า ลองอาวุธ |
| `studio/chars/wolf8k/char.json` | ข้อมูลต้นฉบับ: `skeleton` + `rigdef` + `meta` | ต้นทางของทุกอย่าง |
| `tools/` | สคริปต์สร้าง `spine/` ใหม่จาก char.json และตรวจผล | หลังแก้ char.json |
| `preview.png` | ภาพตัวอย่าง 16 ท่า เรนเดอร์จาก `spine/` ด้วย spine-core | ดูเร็วๆ |

เปิดสตูดิโอ: `cd rig/wolf/studio && python3 -m http.server 8000` แล้วเปิด http://localhost:8000 ต้องเปิดผ่านเซิร์ฟเวอร์ เพราะหน้าโหลดไฟล์ด้วย fetch

ไฟล์ `vfx*.js`, `tl_*.js`, `px_*.js` และ `fxp_atlas.webp` ในสตูดิโอเป็นเอฟเฟกต์สกิลที่ติดมากับหน้า ไม่ใช่ส่วนของ rig ส่วน `px_fx.js` ใช้สัญญาอนุญาต MIT ดู `PIXELFX_LICENSE.txt`

## ข้อมูลหลัก

- Spine 4.1.24 JSON ต้องใช้ runtime รุ่น 4.1.x (runtime 4.2 อ่านตรงๆ ไม่ได้ ต้องเปิดใน Spine Editor 4.2 แล้ว export ใหม่)
- หน่วยเป็นพิกเซล แกน y ชี้ขึ้น จุด (0, 0) อยู่บนพื้นระหว่างเท้า
- ตัวละครหันขวา ถ้าจะหันซ้ายให้ตั้ง `skeleton.scaleX = -1`
- กรอบรวมอาวุธ x −597…585, y −20…992 กรอบตัวเปล่า x −402…392, y −17…915 (`meta.box`, `meta.body`)
- ไม่มี IK constraint ในไฟล์ ตอนสร้างท่าใช้ IK จัดเท้าแล้วอบเป็นคีย์หมุนกระดูกธรรมดา (FK)
- มีอีเวนต์เดียวคือ `hit` (จังหวะฟันโดน)

### กระดูก 18 ชิ้น

```
root (สะโพก)
├─ tail1 → tail2 → tail3 → tail4
├─ thigh_b → shin_b            ขาหลัง
├─ thigh_f → shin_f            ขาหน้า
└─ torso (สะโพก → คอ)
   ├─ head
   ├─ arm_b → fore_b → weapon_b   แขนหลัง = มือซ้ายของตัวละคร
   ├─ arm_f → fore_f → weapon_f   แขนหน้า = มือขวา
   └─ back_w                      จุดสะพายอาวุธที่หลัง
```

กำปั้นอยู่บนชิ้นแขนเดียวกับปลายแขน ไม่มีกระดูกข้อมือ เท้าอยู่บนหน้าแข้ง ไม่มีกระดูกเท้า กระดูกอาวุธตั้ง `transform: noScale` ไว้ อาวุธจึงไม่ยืดตามแขน

### สล็อต (ลำดับวาดจากหลังไปหน้า)

`tail, arm_b, weapon_b, leg_b, leg_f, torso, weapon_f, arm_f, head, back_wpn`

บางท่าสลับลำดับด้วย drawOrder:
- ท่าโจมตีชุดปกติและชุด `_hv`: ตอนกำปั้นหน้ายกสูงกว่าไหล่ อาวุธหน้ากับแขนหน้าย้ายไปอยู่หน้าหัว
- ชุด `_bk`: `back_wpn` ย้ายไปอยู่หลังลำตัว
- ชุด `_sh`: `weapon_b` (โล่) ย้ายไปอยู่หน้าสุด

### สกิน 37 แบบ

- `default` คือร่างกายทั้งหมด ตอนนี้มีชุดเดียว
- `weapon_f/<ชื่อ>` อาวุธมือหน้า และ `weapon_b/<ชื่อ>` อาวุธมือหลัง มีอาวุธ 18 แบบ:
  sword, axe, greatsword, ruler_sword, cutter, sharpener_axe, papercut_axe, stamp_hammer, stapler_hammer, compass_dagger, pencil_spear, ruler_bow, glue_gun, tube_gun, highlighter_wand, brush_staff, notebook, clipboard_shield
- ตอนเล่นให้รวมสกิน: `default` + `weapon_f/...` และ `weapon_b/...` ถ้าถือมือหลังด้วย
- `weapon_f/greatsword` มีรูปบนสล็อต `back_wpn` ด้วย ใช้กับชุดท่าสะพายหลัง
- notebook กับ clipboard_shield เป็นโล่ ใช้ที่มือหลังกับชุด `_sh`

## ท่า 29 ท่า

ตัวเลขเป็นวินาที ↻ คือวนลูป ค่าเดียวกันอยู่ใน `meta.durations`, `meta.hits`, `meta.loops`

| ชุด | ท่า | อาวุธ | หมายเหตุ |
|---|---|---|---|
| ปกติ (มือเดียว) | idle 2.0 ↻, walk 1.0 ↻ (ตามคลิป Night Camp), run 0.6 ↻ (ตามภาพวิ่งอ้างอิง), attack1 0.62 (hit 0.31), attack2 0.58 (hit 0.265), attack3 0.90 (hit 0.42), hurt 0.45 | ดาบ ขวาน ค้อน ฯลฯ | attack1 → 2 → 3 เป็นคอมโบ ท่า 3 หนักสุด |
| `_sh` ถือโล่ | idle_sh, walk_sh, run_sh, attack1_sh, attack2_sh, attack3_sh, hurt_sh (เวลาเท่าชุดปกติ) | อาวุธมือหน้า + โล่มือหลัง | โล่ยกไว้ด้านหน้า |
| `_hv` พาดบ่า | idle_hv ↻, walk_hv ↻, run_hv ↻, attack1_hv 0.95 (hit 0.475), attack2_hv 0.85 (hit 0.3825), attack3_hv 1.05 (hit 0.651) | greatsword | ไม่มี hurt_hv ใช้ hurt แทน |
| `_bk` สะพายหลัง | idle_bk ↻, walk_bk ↻, run_bk ↻, attack1_bk 1.05 (hit 0.651), sheathe_bk 0.75 | greatsword | attack1_bk ชักดาบจากหลังแล้วฟัน จากนั้นใช้ชุด `_hv` ต่อ ในสตูดิโอถ้ายืนเฉย 4 วิ (`meta.sheathe_after`) จะเล่น sheathe_bk เก็บดาบกลับหลัง |
| ท่ายืนอาวุธใหญ่ | idle_dr ลากดาบไว้ข้างหลัง, idle_gd ตั้งดาบตรงด้านหน้า, idle_pl ปักดาบลงพื้น, idle_lo ถือดาบต่ำชี้ไปข้างหลัง (2.0 ↻ ทุกท่า) | greatsword | |

`sheathe_bk` ในไฟล์ Spine ยาว 2 วิ เพราะขายังยืนหายใจต่อ แต่ท่าจริงจบที่ 0.75 วิ ให้ตั้ง `entry.animationEnd = 0.75` หรือต่อ `idle_bk` ที่ 0.75 วิ

สตูดิโอเลือกชุดท่าจากชนิดอาวุธใน `rigdef.weapons`: โล่มือหลังใช้ `_sh`, อาวุธที่มี `hold` ใช้ `_<hold>` (greatsword = `_bk`), ธนูใช้ `_bow`, ไม้เท้าใช้ `_st`, อาวุธสองมือใช้ `_2h`, มีดจับกลับใช้ `_dg` ถ้าไม่มี `idle<ชุด>` ใน `meta.durations` จะกลับไปใช้ชุดปกติ ตอนนี้ rig นี้ยังไม่มีชุด `_bow`, `_st`, `_2h`, `_dg`

## ใช้ในเกม

ตัวอย่างใช้ API ของ spine-core 4.1 ถ้าทำเกมบนเว็บ ใช้แพ็กเกจทางการรุ่น 4.1.56 ได้เลย: `@esotericsoftware/spine-webgl`, `spine-phaser` หรือ `spine-pixi` ส่วน spine-unity และ spine-godot รุ่น 4.1 ใช้ชื่อคำสั่งเดียวกันในภาษาของตัวเอง

```js
// โหลด wolf.atlas + wolf.json ตามวิธีของ runtime ที่ใช้ แล้ว:
const skin = new spine.Skin('wolf');
skin.addSkin(data.findSkin('default'));
skin.addSkin(data.findSkin('weapon_f/sword'));
// skin.addSkin(data.findSkin('weapon_b/clipboard_shield'));  // ถือโล่ แล้วเล่นท่าชุด _sh
skeleton.setSkin(skin);
skeleton.setSlotsToSetupPose();

stateData.defaultMix = 0.1;            // เฟดระหว่างท่า 0.1 วิ แบบในสตูดิโอ
state.setAnimation(0, 'idle', true);

// คอมโบ: กดโจมตีระหว่างฟันอยู่ ให้ต่อท่าถัดไป
state.setAnimation(0, 'attack1', false);
state.addAnimation(0, 'attack2', false, 0);
state.addAnimation(0, 'idle', true, 0);

// อีเวนต์ hit: ทำดาเมจ หยุดภาพ 70 ms (attack3 120 ms) แล้วสั่นจอเล็กน้อย
state.addListener({
  event: (entry, e) => { if (e.data.name === 'hit') onHit(entry.animation.name); },
});

skeleton.scaleX = facingLeft ? -1 : 1;
```

- ความเร็วเคลื่อนที่ที่เท้าไม่ไถล: เดิน 312 px/วิ วิ่ง 1351 px/วิ ที่สเกล 1 (`meta.speed`) ถ้าย่อตัวละครให้คูณด้วยสเกลเดียวกัน
- ย้อมสีด้วย `slot.color` ได้ทุกสล็อต เช่น อีลิทร่างเงาหมาป่าของดันริษยา ใช้ rig นี้ย้อมสีเข้มทั้งตัว

## ต่างจากข้อมูลดิบในสตูดิโอยังไง

`spine/wolf.json` คือส่วน `skeleton` ของ `studio/chars/wolf8k/char.json` ที่อบสิ่งที่สตูดิโอทำตอนเล่นเข้าไปแล้ว 2 อย่าง:

1. **ล็อกอาวุธตามมือ** (ปุ่ม "ล็อกตามมือ" ในการ์ดจัดอาวุธ เปิดไว้เป็นค่าเริ่มต้น) มุมอาวุธเทียบปลายแขน = มุมตั้งต้น −78° + มุมจับประจำท่า (คีย์ `grip` ในข้อมูลดิบ) จึงแก้มุมตั้งต้นของ weapon_f และ weapon_b แล้วแทนคีย์หมุนอาวุธทุกท่า ถ้าไม่อบ อาวุธจะหมุนผิดทิศใน runtime อื่น
2. **ลบข้อมูลที่ runtime อ่านไม่ได้** ได้แก่ `events: []` ที่ว่างอยู่ใน sheathe_bk (ทำให้ spine-core คิดความยาวท่าเป็น NaN) และคีย์ `grip` ที่ Spine ไม่รู้จัก

ตรวจแล้ว: เทียบกระดูกทุกชิ้น ทุกท่า ท่าละ 121 จังหวะ ระหว่างตัววาดของสตูดิโอ (`studio/rig.js`) กับ spine-core 4.1.56 ต่างกันไม่เกิน 0.001 px และ 0.001° ทั้ง 29 ท่าโหลดได้ ไม่มีค่า NaN และอีเวนต์ hit ตรงกับ `meta.hits`

ถ้าเคยปรับมุมอาวุธหรือกระดูกในเบราว์เซอร์ (การ์ด "จัดอาวุธในมือ" หรือ "แก้กระดูก") ค่าพวกนั้นอยู่ใน localStorage ของเบราว์เซอร์ ไม่ได้อยู่ในไฟล์ ให้กด "คัดลอกค่า" ในการ์ดแล้วนำมาใส่เอง

## เพิ่มของใหม่

### อาวุธ

เพิ่มรูปอาวุธ (ใบขึ้น ด้ามลง พื้นเขียว) ด้วยคำสั่งเดียว: `python3 tools/add_weapon.py studio/chars/<ตัว> รูป.png ชื่อ --reach 330` (หาจุดจับใต้การ์ด คำนวณสเกลและขอบ แล้วเพิ่มสกิน `weapon_f/ชื่อ` `weapon_b/ชื่อ`) ตัวละครใหม่จากแผ่นชิ้นส่วนดู [rig/samurai](../samurai/README.md)


1. วาดอาวุธตั้งตรง ใบมีดชี้ขึ้น ด้ามอยู่ล่าง พื้นโปร่งใส สไตล์เดียวกับตัวละคร (เส้นขอบดำหนา สีเรียบ เงานุ่ม)
2. วัดจุดจับ (grip_x, grip_y) เป็นพิกเซลจากมุมซ้ายบนของรูป ขนาดรูป w × h แล้วเลือกสเกล k (ดาบใช้ 0.85)
3. เพิ่มสกิน `weapon_f/<ชื่อ>` และ `weapon_b/<ชื่อ>` แต่ละสกินมี region attachment ชื่อ `weapon` บนสล็อต weapon_f หรือ weapon_b:
   `{"path": "<ชื่อ>", "rotation": -90, "x": (grip_y − h/2)·k, "y": (grip_x − w/2)·k, "width": w·k, "height": h·k}`
   ตัวอย่าง: sword 155×439, grip (78, 355), k 0.85 ได้ x 115.3, y 0.5
4. ใส่รูปใน `spine/images/` แล้วแพ็ก atlas ใหม่ด้วย `tools/pack_atlas.py`
5. ถ้าจะให้สตูดิโอใช้ได้ด้วย ให้เพิ่มใน `rigdef.weapons` และ `meta.weapons` ของ char.json (w, h, grip, kind, scale)

### ชุด (1 ชุด = ตัวละครแต่งตัวครบ 1 ชุด)

วาดชิ้นใหม่บนเทมเพลตเดิม ให้ขนาดและข้อต่อตรงกับชิ้นเดิม แล้วแทนรูป head, torso, arm_front, arm_back, leg_front, leg_back, tail โดยใช้ชื่อเดิมและขนาดพิกเซลเดิม เมชเดิมจะใช้ต่อได้ ถ้าขนาดหรือตำแหน่งข้อต่อเปลี่ยน ต้องสร้างเมชและน้ำหนักใหม่ (เครื่องมือสร้าง rig ไม่ได้อยู่ใน repo นี้)

ข้อกำหนดของชุด: ไม่มีผ้าคลุม เสื้อโค้ทยาว หรือกระโปรงยาวที่ปิดแขนขา เกราะไหล่อยู่บนชิ้นแขนเท่านั้น ลำตัวจบที่ชายเสื้อ ไม่มีตอขาติดมา หัวใหญ่ประมาณครึ่งตัว

### ท่า

ท่าเดินกับท่าวิ่งชุดปกติสร้างด้วย `tools/moves.js` (ท่าหลักแบบท่าทาง Pose Studio + ขาแบบเท้าติดพื้น) อบเฉพาะบางท่าได้: `ONLY=walk,run node tools/moves.js studio/chars/wolf8k/char.json` แล้ว `python3 tools/bake_spine.py studio/chars/wolf8k/char.json spine/wolf.json`


- เขียนเป็น timeline ของ Spine ได้เลย ค่าหมุนเป็นองศาเทียบท่าตั้งต้น แขนใช้ arm / fore / weapon ขาใช้ thigh / shin
- ไม่มี IK ต้องคุมเท้าไม่ให้ไถลหรือจมพื้นเอง ปลายอาวุธก็ไม่ควรจมพื้น
- จังหวะท่าโจมตีแบบเดิม: ง้าง ~43% (ช้า) → ฟัน ~10% (เร็วสุด) → ค้าง ~15% → กลับท่า ~31% ใส่อีเวนต์ `hit` ตรงจังหวะฟันโดน หมุนอาวุธกับปลายแขนไปทางเดียวกันเสมอ
- ถ้าจะให้สตูดิโอเห็นท่าใหม่ ให้ใส่ใน `skeleton.animations` ของ char.json และเติม `meta.durations`, `meta.hits`, `meta.loops`

### สร้าง `spine/` ใหม่หลังแก้ char.json

```bash
cd rig/wolf
python3 tools/bake_spine.py studio/chars/wolf8k/char.json spine/wolf.json
python3 tools/pack_atlas.py spine/images spine wolf        # เฉพาะเมื่อรูปเปลี่ยน
cd tools && npm install
node check.js ../spine frames.json "idle@0:weapon_f/sword" "attack1@0.5:weapon_f/sword"
node compare.js ../studio/chars/wolf8k/char.json ../studio/rig.js ../spine
python3 render_tris.py frames.json ../spine/wolf.png check.png 0.3 4
```

`check.js` โหลดด้วย spine-core 4.1 แล้วรายงานทุกท่า และเก็บเฟรมที่ขอไว้ในรูป `ท่า@สัดส่วนเวลา 0–1:สกินอาวุธ` `compare.js` เทียบกับตัววาดของสตูดิโอ `render_tris.py` วาดภาพตรวจ (ต้องมี numpy และ opencv-python)

## ที่ยังขาดสำหรับ Aldria

| กลุ่มอาวุธ | ท่าที่มีตอนนี้ | ต้องทำเพิ่ม |
|---|---|---|
| ประชิดมือเดียว | ชุดปกติ และ `_sh` | – |
| ประชิดสองมือ | `_hv` และ `_bk` (ถือมือเดียวพาดบ่า) | ชุด `_2h` ถ้าอยากให้จับสองมือ, hurt_hv |
| ถือคู่ | ใส่อาวุธมือหลังได้ แต่ท่าฟันใช้มือหน้าอย่างเดียว | ชุดท่าฟันสลับมือ |
| ยิง/ขว้าง | ไม่มี (มีรูป ruler_bow แต่ไม่มีท่า) | ชุด `_bow` ท่าเล็งและยิง |
| ร่าย | ไม่มี (มีรูป brush_staff แต่ไม่มีท่า) | ชุด `_st` ท่าร่าย |
| เส้น (แส้ ด้าย ไม้เชิดหุ่น) | ไม่มี | ทั้งชุด |

- ภาพอาวุธตอนนี้ส่วนใหญ่เป็นธีมเครื่องเขียน (ไม้บรรทัด คัตเตอร์ ปืนกาว ฯลฯ) ของ Aldria ต้องวาดใหม่เป็นแนวซามูไร คาวบอย และอัศวิน
- มีชุดเดียว ชุดตามดินแดนต้องวาดเพิ่มตามหัวข้อ "ชุด" ข้างบน
