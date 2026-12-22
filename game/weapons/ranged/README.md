# อาวุธ 3: ธนู ปืน เวท ดนตรี (ใบ 28)

579 ชื่อใน 11 ชนิด มีทรงของตัวเองทุกชื่อ บวกอาวุธเซ็ตบอส 7 เซ็ต × 11 ชนิด = 77 ชิ้น
ดูทั้งหมดได้ที่ `demo/wall.html` (เปิดบนมือถือได้ แตะชิ้นไหนก็เห็นอัศวินถือจริง) หรือภาพรวมใน `preview/`

## ใช้ยังไง

โหลดหลัง `game/heroes` กับ `game/gear` ตามลำดับนี้ (node: `require('./game/weapons/ranged/src')`)

`data/looks.js` → `src/lib.js` → `src/core.js` → `src/orb.js scepter lantern bell torch tome lute bow xbow pistol shotgun` → `src/boss.js`

```js
const w = AldriaWeapons.find('ลูกซอง', 'ลูกซองโหลปลาทอง');   // { paint, draw }
w.draw(grip, st, k);                                          // วาดแทน H.SHAPE.shotgun(grip, st)
AldriaWeapons.find('คทา', 'อาวุธนายอำเภอ');                    // อาวุธบอส ใช้ชื่อชิ้นจาก game/items ตรงๆ
```

- ไอคอน ของตกพื้น และในมือใช้ `draw` ตัวเดียวกัน ตอนวาดไอคอนมันหมุนด้านสวยหาคนดูเอง (ส่ง `k.icon = true` มาก็ได้ ไม่ส่งก็รู้จากทิศที่ `AldriaGear.piece()` วาง)
- สถานะของท่าใช้ได้ครบ: pull arrow cock pump lit up float hang shut out flame wind coil
- จุดยิงยังเป็นจุดเดิมของ `hero.tip()` ทุกชิ้นมีเนื้ออาวุธอยู่ตรงนั้นจริง

## เพิ่มหรือแก้ชิ้นหนึ่ง

หนึ่งชื่อ = หนึ่งบรรทัดในไฟล์ของชนิดนั้น: `[สีที่แก้จากตระกูล, ก้าน/ด้าม, ตัวปั้น]` หยิบของจากคลัง `AldriaRanged.T` (หัวสัตว์ ดอกไม้ ของใช้ ฯลฯ ราว 150 อย่าง) มาวางด้วย `f.at([x, y, z], ขนาด, เอียง, หัน, ก้ม)`

## เทสต์

- `node game/weapons/ranged/test/run.js` ราว 22 วินาที: ครบชื่อ ไม่เกิน 45 รูปทรงต่อมือ ปลายตรงจุดยิง ด้ามไม่หนา ขยับตามท่า เงาดำ 64 พิกเซลต่างกัน ≥ 8% (เนื้อหนาม 4%) ไม่จมตัว แต่งเต็มตัวไม่เกิน 560 รูปทรง
- `node game/weapons/ranged/test/run.js full` ราว 7 นาที: เพิ่มเรื่องบังหน้า ครบ 13 ท่า
- `node game/weapons/ranged/test/browser.js` หน้ากำแพงอาวุธใน Chrome 4 ขนาดจอ
- ดูภาพ: `node game/weapons/ranged/tools/sheet.js ธนู ออก.jpg` (เติม `hold` = อัศวินถือ)
- แก้แล้วรวมหน้าเดโมใหม่: `node game/weapons/ranged/tools/build_demo.js`
