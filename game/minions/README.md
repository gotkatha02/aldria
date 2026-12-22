# มินเนียนของผู้เล่น

ตัวที่ผู้เล่นเรียก 11 แบบ กับดัก 3 แบบ เดินบนแมพและตีจากตัวเองจริง ขอบเรืองกับผ้าเป็นสีบาปของผู้เล่น

![มินเนียน 10 ตัวปนมอน 30 ตัว](preview.jpg)

ลองดู: เปิด `demo/aldria_minions.html` (ไฟล์เดียวจบ ใช้บนมือถือได้)  ดีไซน์ทุกตัว: `preview_design.jpg`

## ใช้ภาพ

โหลดหลัง `mobs/src` และ `heroes/src`: `src/art.js minions.js field.js game.js`

```js
const set = await AldriaMinions.load('เรียกหมาป่า', { color: 'ริษยา', scale: 1.5 });   // color = ชื่อบาปหรือ #สี
const m = set.make();
m.play('born').face(angle);          // เกิด  idle ยืน  walk ตาม  windup / attack ตี  hurt เจ็บ  die หาย
m.on('hit', f).on('dead', f);
m.update(dt); m.draw(ctx, sx, sy, zoom);
```

- คำสั่งเดียวกับ `AldriaMobs` เพิ่มแค่ `born`
- ดาบสองแบบมี `m.aim` (มุมบนจอตอนพุ่ง `null` = ตั้งตรง) และ `m.lift` (ความสูง)
- แยกเงาร่างส่ง `hero: { sin, weapon }` เพื่อย้อมเงาจากอัศวินของผู้เล่น ในเกมจริงร่างแยกยังวาดและคิดใน `55_allies.js` เหมือนเดิม

## กติกา (ไม่แตะ DOM)

`AldriaMinions.field` ของที่รออยู่ในสนาม

```js
const F = AldriaMinions.field.create();
F.place({ gem, x, y, r, dmg, max });   // เกินจำนวนแล้วอันเก่าสุดหาย นับแยกตามเจม
F.step(dt, [{ x, y, r }]);             // คืนกับดักที่ถูกเหยียบในก้าวนี้
F.blow(0.3);                           // จุดระเบิดทุกอัน แรงขึ้น 30%
AldriaMinions.field.doll(d, dt, foes); // หุ่น: ใครโดนยั่วยุ และซ่อมตัวเมื่อไม่โดนตี
```

`AldriaMinions.game` ต่อกับเกม: `summon update actors place detonate swap refuse want pounce` ตัวเลขของแต่ละเจมอยู่ใน `KIND` ของ `src/game.js`

## เทสต์

```
node game/minions/test/run.js            # ทั้งหมด
node game/minions/tools/build_demo.js    # รวมหน้าทดลอง
NODE_PATH=$(npm root -g) node game/minions/tools/sheet.js out.png เรียกหมาป่า ริษยา    # ทุกท่าหน้าหลัง
```
