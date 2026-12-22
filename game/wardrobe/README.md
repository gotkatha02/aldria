# ชุดคราฟต์และตู้เสื้อผ้า

หน้าตาที่ได้จากการคราฟต์ พร้อมกติกาและหน้าจอ: พลังตำนาน 51 แบบงอกบนชุด ชุดจากชิ้นส่วนมอน 14 ชุด ย้อมสี 24 สี และตู้เสื้อผ้าสลับหน้าตา JavaScript ล้วน ไม่มีไฟล์ภาพ

![พลังตำนาน 51 แบบ](preview_powers.jpg)
![ชุดจากมอน](preview_parts.jpg)

ลองเล่น: เปิด `demo/aldria_wardrobe.html` (ไฟล์เดียวจบ ใช้บนมือถือได้) กดล่า ทำชุด สลับหน้าตา ย้อมสี

## ใช้ในเกม

โหลดหลัง `game/heroes`, `game/gear` และ `game/items`: `powers.js parts.js dyes.js wardrobe.js ui.js` จาก `src/`

```js
const W = AldriaWardrobe.create(sys);                    // sys จาก AldriaItems.create
const S = sys.load(text);  W.open(S);                    // ทุกครั้งหลังโหลดเซฟหรือเริ่มเกมใหม่ เซฟเก่าได้หน้าตาของที่ถืออยู่เลย

const k = W.onKill(S, { name, kind, sin });              // ทุกตัวที่ตาย  k.parts = { ชื่อมอน: จำนวนชิ้นส่วน }
W.onLoot(S, sys.kill(S, mon));                           // หรือผลของ sys.collect ตอนเก็บของจากพื้น
W.onClear(S, { sin, hero: 'โทสะ', difficulty });         // จบดัน  hero = บาปของอัศวินที่เล่น
W.onPit(S, level);                                       // ผ่านหลุมดาวตกระดับนี้
W.onSkill(S, gem);                                       // ใช้สกิล 1 ครั้ง  gem จาก design/skills หรือ W.onSkill(S, 'นินจา', 20) รวมเป็นก้อน

const ui = AldriaWardrobeUI.mount(element, { sys, S, wardrobe: W, hero, tab: 'look', onClose, onChange(S) { AldriaGear.wear(hero, AldriaGear.from(S)); } });
ui.refresh();  ui.destroy();
```

- ทุกเหตุการณ์คืน `news` = ของที่เพิ่งปลดล็อก `[{ kind: 'look' | 'dye' | 'costume', name, slot }]` ใช้ขึ้นป้ายบอกผู้เล่น
- เพนนีที่คลังเปิด `tab: 'look'` โกโรที่โรงตีเหล็กเปิด `tab: 'craft'` element ต้องมีความสูงเอง หน้าจอปรับตามขนาดของ element
- `hero` เป็นตัว Hero ของเกมหรือ `{ sin, weapon }` ก็ได้ หน้าจอสร้างตัวของตัวเอง ไม่แตะตัวในเกม
- มี `AldriaMobs` โหลดอยู่ก็ได้รูปมอนในสูตร ไม่มีก็ใช้ตัวอักษรแทน
- จารึกรูนกับสมาธิยาวเพิ่มตามชั้น: ส่ง `charge` 0–1 ในชิ้นที่มีพลังนั้นตอนเรียก `AldriaGear.wear` ไม่ส่ง = เห็นเต็ม

คำสั่งทุกตัวคืน `{ ok: true, ... }` หรือ `{ ok: false, code, msg }` ถ้าไม่สำเร็จเซฟไม่เปลี่ยนเลย

| คำสั่ง | เรียก |
|---|---|
| ทำชุด | `craft(S, ชุด, 'helmet' 'top' หรือ 'bottom', สายเกราะ)` สูตรและของที่ขาด `recipes(S)` |
| เปลี่ยนหลายอย่างพร้อมกัน | `apply(S, { top: { set, dye, hide } })` ดูราคาก่อน `check(S, แบบเดียวกัน)` |
| ทีละอย่าง | `setLook(S, ช่อง, ชุด)` `setDye(S, ช่อง, สี หรือ { metal, trim, cloth })` `hideHat(S, true)` `reset(S)` |
| ดูอย่างเดียว | `looks(S, ช่อง)` `dyes(S)` `progress(S, เลขดัน)` `preview(S, draft)` |

## กติกา

ตัวเลขทั้งหมดอยู่ใน `RULE` บนสุดของ `src/wardrobe.js`

| เรื่อง | กติกา |
|---|---|
| ชิ้นส่วน | มอน 28 ตัว (ทั่วไป 3 อีลิท 1 ต่อดัน) กวาดทั้งดัน 1 รอบได้ชนิดละราว 6–7 ชิ้น กวาดราว 65% พอทำ 1 ชิ้น 96% ของครั้ง |
| ทำ 1 ชิ้น | ชิ้นส่วน 2 ชนิด ชนิดละ 4 และทอง = เลเวล × 40 |
| ได้อะไร | อีพิคเลเวลเท่าผู้เล่น ค่าสุ่ม 2 อย่างจาก `makeItem` ตัวเดียวกับของดรอป ร้านเลือกประเภทแรงกว่าเพราะมีโอกาสตำนาน 20% |
| สมุดหน้าตา | เคยเก็บแล้วปลดล็อกถาวร รวมของที่ย่อยอัตโนมัติ |
| สลับหน้าตา | ช่องละ เลเวล × 5 ทอง ย้อมสีช่องละ เลเวล × 3 กลับแบบเดิมและซ่อนหมวกฟรี |
| สีย้อม | จบดันครั้งแรก 7 ชนะบอส 7 ชนะมินิบอส 7 ท้ายเกม 3: ดำสนิท (จบดัน 7 ที่ทรมาน I) ขาวดาว (หลุมดาวตกระดับ 50) รุ้ง (มีสีอื่นครบ) |
| ชุดแต่งตัว | ทุก `SETS` ที่มี `costume: true` ขึ้นในตู้เอง เงื่อนไขอยู่ใน `COSTUME` หรือเขียนในชุดเอง `unlock: ['skill', 'นินจา']` |

ข้อมูลใน `S.wardrobe`: `parts` ชิ้นส่วน · `luck` อีกกี่ตัวถึงดรอป · `looks[ช่อง]` `dyes` `costumes` ที่ปลดล็อก · `worn[ช่อง] = { set, dye, hide }` ที่ `AldriaGear.from(S)` อ่าน · `done` ตัวนับ

## ปั้นเพิ่ม

- พลัง: `powers.js` ทำของชิ้นเล็กหนึ่งชิ้นในกรอบ `F` (โคนอยู่ที่ 0 งอกขึ้นทาง z) แล้ววางด้วย `HD` หัว `UP` อก `belt` เอว `ankles` ข้อเท้า `rim` ขอบโล่ `spots` กับ `along` บนอาวุธ ตำแหน่งบนอาวุธทั้ง 30 แบบอยู่ใน `SPOT` และ `WRAP`
- ชุดจากมอน: `parts.js` ใส่ `from: [มอน, มอน]` แล้วชื่อไอเท็ม สูตร และตู้มาเอง
- ดูผลเร็วๆ: `node game/wardrobe/tools/sheet.js powers ภาพ.jpg` (หรือ `parts` `dyes` `weapons`) ต้องมี sharp

## เทสต์

```bash
node game/wardrobe/test/run.js            # ราว 1 นาที  ใส่ quick = ราว 15 วินาที
node game/wardrobe/tools/build_demo.js    # หลังแก้โค้ด
```
