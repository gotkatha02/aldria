# ตัวเอกลายเส้นชาวเมือง

อัศวินเจ็ดบาปแบบที่ผู้ใช้เลือก (22 ธ.ค. 2026): ลายเส้นคมแบบชาวเมือง (`game/world/art/folk.js`) แต่ละเอียดกว่า วาดด้วยโค้ดทั้งหมด ไม่มีไฟล์ภาพในเกม

![เจ็ดคน แปดทิศ](preview_seven.jpg)

ลองเล่น: `demo/aldria_heroline.html` ไฟล์เดียวจบ เดินในเมืองวินดาร์ เปลี่ยนอัศวิน อาวุธ และท่าได้ ใช้บนมือถือได้

## ใช้ในเกม

โหลดหลัง `AldriaHeroes` (`data model weapons moves render hero`) ตามลำดับใน `src/index.js` (`pen sins pose gear suit cap keys keys_near keys_two keys_far keys_magic body head hero`)

```js
const h = await AldriaHeroLine.load({ sin: 'โทสะ', weapon: 'ดาบใหญ่' });   // แทน AldriaHeroes.load หรือ new AldriaHeroes.Hero
h.play('combo1', { dur: 0.42 }); h.on('hit', e => {}); h.face(มุม); h.update(dt, vx, vy); h.draw(ctx, sx, sy, scale); h.tip();
x += Math.cos(h.dir) * h.drive * dt;                                        // ก้าวตามแรงฟันเหมือนเดิม
await AldriaHeroLine.warm(h, scale, 1500);                                  // วาดท่าที่ใช้บ่อยเก็บไว้ก่อน เรียกตอนหน้าโหลด
```

`AldriaHeroLine.Hero` สืบทอดจาก `AldriaHeroes.Hero` คำสั่ง เวลา ท่า จังหวะโดน และเหตุการณ์จึงเป็นตัวเดียวกัน เปลี่ยนแค่ภาพ `AldriaGear.wear(h, ...)` ใช้ได้ตามปกติ

## ข้างใน

| ไฟล์ | หน้าที่ |
|---|---|
| `pen.js` | จุด 3 มิติง่ายๆ ฉายลงจอ แผ่นสี เส้นขอบ ผิวหมุนรอบแกน (`lathe`) |
| `sins.js` | สี ผม ตา และชิ้นชุดของเจ็ดคน เปลี่ยนหน้าตาแก้ที่นี่ที่เดียว |
| `pose.js` | ยืน เดิน วิ่ง คิดเอง ท่าอื่นอ่านกระดูกจากท่าเดิมแล้วแปลงหน่วย (แกน X กลับด้าน) |
| `body.js` `head.js` | ตัว ชุด หัว หน้า ผม |
| `gear.js` | อาวุธ: ให้ตัวปั้นเดิมวาดเฉพาะอาวุธ (ใช้ได้ทั้ง 1,546 ชื่อ) แล้วแปะลงในมือ |
| `keys.js` | วิธีเขียนท่าถือและท่าโจมตีของอาวุธแต่ละชนิด (อ่านหัวไฟล์) |
| `keys_near.js` `keys_two.js` `keys_far.js` `keys_magic.js` | ท่าของอาวุธ 30 ชนิด แยกไฟล์ละกลุ่ม อาวุธที่ไม่มีคีย์ใช้ท่าของตัวเดิม |
| `suit.js` | ชุดของระบบเดิมบนตัวใหม่ |
| `cap.js` | หมวกของระบบเดิมบนหัวใหม่ |
| `hero.js` | คลาสหลัก เก็บภาพ ต่อท่า วงดาบ |

- 8 ทิศ ซ้ายคือภาพกลับด้านของขวา เดินตรงหันตรง ท่าสู้ด้านหลังและท่าร่ายด้านหน้าเอียงเล็กน้อยให้เห็นอาวุธ
- ทุกภาพวาดครั้งเดียวแล้วเก็บ (รวมช่วงต่อท่า) ไม่เกิน 72 MB ภาพที่ไม่ได้ใช้นานสุดถูกทิ้งก่อน
- เศษดาวเรืองแสงสีบาปอยู่กลางอกทุกคน

## เครื่องมือ

```bash
node game/heroline/test/run.js                     # ท่า เวลา คำสั่ง (ไม่เปิดเบราว์เซอร์)
node game/heroline/tools/perf.js                   # เวลาวาด และภาพว่างหรือล้นกรอบทุกอาวุธทุกท่า
node game/heroline/tools/sheet.js seven|big|moves|worn   # แผ่นภาพ ดูวิธีใช้ทั้งหมดที่หัวไฟล์
node game/heroline/tools/holds.js                  # ปรับท่าอาวุธ: วัด หาท่า พิมพ์คีย์ แผ่นภาพ (พิมพ์วิธีใช้)
node game/heroline/tools/outfits.js                # ตรวจชุด 123 แบบ หมวก 255 ใบ (พิมพ์วิธีใช้)
node game/heroline/tools/build_demo.js             # สร้างหน้าทดลองใหม่
```
