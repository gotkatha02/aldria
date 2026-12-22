# ภารกิจเมือง ค่าหัว และสมุดชิ้นส่วน (ใบ 57)

ภารกิจ 96 อันจากคน 114 คนใน 16 เมือง กระดานล่าค่าหัว 3 ใบต่อวันทุกเมือง และชิ้นส่วนมอน 75 อย่างที่สะสมได้ JavaScript ล้วน ภาพวาดด้วยโค้ดทั้งหมด

![ตัวอย่าง](preview.jpg)

ลองเล่น: เปิด `demo/aldria_quests.html` (ไฟล์เดียวจบ เล่นบนมือถือได้) เดินไปหาคนที่มี `!` บนหัว แตะป้ายภารกิจมุมซ้ายเพื่อไปที่หมายทันที (ทางลัดนี้มีแค่หน้าทดลอง)

```sh
node game/world/quests/test/run.js              # ทั้งหมด รวมเปิด Chrome 5 ขนาดจอ (--quick = เฉพาะกติกา 2 วินาที)
node game/world/quests/tools/build.js           # แก้บทใน script/ แล้วรันนี้ ได้ quests.json กับ src/data.js
node game/world/quests/tools/build_demo.js      # รวมหน้าทดลอง ใส่ all ต่อท้าย = ใช้แมพจริงทุกโซนที่มี
node game/world/quests/tools/sheet.js faces a.png   # ดูหน้าคน  parts = ชิ้นส่วน  items = ของภารกิจ
node game/world/quests/tools/hats.js a.png      # ดูหมวกรางวัล 16 ใบ
```

## เสียบเข้าเกม (ใบ 33)

โหลด `quests.css` แล้ว `data rules field game icons faces ui hats` ใน `src/` ตามลำดับ หลังไฟล์ของ `game/world` กับ `gear/src/gear.js heroes/src/outfits.js` และหลัง `src/57_events.js`

```js
const quests = AldriaQuests.connect(G);                       // ฟัง G.listen จ่ายรางวัล เซฟเอง
const ui = AldriaQuestsUI.mount(el, { link: quests, onOpen: หยุดเกม, onClose: เล่นต่อ, onTrack: id => {}, sfx: ชื่อ => {} });
quests.enter(map);                                            // หลัง W.load(id) ก่อนวาดแมพ: ผูกคน วางคนที่ขาด ติดชื่อเล่นตัวซุ่ม (update เรียกให้เองถ้าลืม)
quests.update(dt); ui.tick(dt);                               // ทุกเฟรม
G.listen(w => { if (w === 'questNews') ui.news(quests.news()); });
npc.quester ? ui.talk(npc.quester, { hello: npc.hello }) : npc.role === 'board' && ui.board(map.zone);    // ปุ่มคุย
ui.journal();                                                 // ปุ่มสมุด
```

- คนที่โซนวางไว้ถูกจับคู่จากชื่อ (ช่อง `match` ในบท) แล้วใช้ชื่อกับหน้าตาของโซนนั้น คนที่โซนยังไม่มี `enter` เพิ่มใน `map.npcs` ให้เอง (`art: null` วาดด้วย `AldriaQuests.body(npc.quester, s)`)
- จุดในภารกิจเป็นพิกัดก้าวแบบเดียวกับ atlas ถ้าตรงนั้นเดินไม่ได้ เลื่อนไปที่เดินได้ใกล้สุดเอง
- เครื่องหมายบนแมพ: `ui.head` บนหัวคน `ui.ground` `ui.float` ที่หมาย `ui.edge` ลูกศรขอบจอ รายการมาจาก `quests.F.marks(map.id)` คนเดินตามอยู่ใน `quests.F.mates` ดูตัวอย่างเต็มที่ `demo/app.js`
- `monster.nick` คือชื่อเล่นตัวซุ่ม ใช้เป็นป้ายชื่อ และส่ง `nick` ไปใน `kill` ด้วย
- เหตุการณ์ที่ใช้: `kill skill gather upgrade spot map` จากเกม กับ `view pick arrive` ที่ตัวนี้บอกเอง
- เหตุการณ์ที่บอกใบอื่น: `quest { id, state, zone, story }` (`story` = เลขโซนเมื่อจบเรื่องเมืองครบ 3 อัน ใบ 58 ใช้ให้สัตว์ขี่ได้) · `bounty { key, state, mob, nick }`
- ความคืบหน้าอยู่ใน `G.pl.inv.quests` ก้อนเดียว ฉายาที่ใช้อยู่คือ `.title`

## เขียนบท

หนึ่งไฟล์ต่อโซนใน `script/` ใบประกาศกับคำอธิบายชิ้นส่วนอยู่ใน `board.txt`

```
== z01-4 | ส่งตอนยังกรอบ | wool | side | 1        รหัส ชื่อ คนให้ story|side เลเวล
wool: บทพูด                                       ก่อน * แรก = บทเสนอภารกิจ
* give khao 1 bread limit=30 | ข้อความเป้าหมาย       บทใต้ * = พูดตอนทำขั้นนั้นเสร็จ  -: = บันทึกของอัศวิน
? ประโยคเมื่อกลับมาคุยทั้งที่ยังไม่เสร็จ
!                                                 ต่อจากนี้ = บทจบ   title: ฉายาที่ได้
```

| ขั้น | ทำอะไร |
|---|---|
| `talk คน` `give คน จำนวน ของ` หรือ `part:ชิ้นส่วน` | คุย ส่งของ |
| `ask คน` แล้ว `> ตอบ \| คำตอบกลับ` | เลือกคำตอบ `>x` = ผิด ลองใหม่ `>+` = ถูก |
| `find จำนวน ของ @จุด,@จุด r=8` `view @จุด` `escort คน @จุด` | ตามหา ไปยืนดู พาคนเดิน |
| `part จำนวน ชื่อ` `kill จำนวน มอน` `boss มอน` | เก็บชิ้นส่วน ฆ่า เจ้าถิ่น |
| `gather จำนวน herb @แมพ` `skill จำนวน @แมพ` `upgrade 1` `chest 1` `go @แมพ` | เก็บของป่า ใช้สกิล ตีบวก เปิดหีบ ไปแมพ |
| `limit=60` `no=kill` `no=skill` | จับเวลา ข้อห้าม ต่อท้ายขั้นไหนก็ได้ |

ใบ 16 กับ 23 ใช้รูปแบบ `quests.json` นี้ได้เลย ตัวเล่นไม่ผูกกับโซน

## ตัวเลข (แก้ที่ `RULE` ใน `src/rules.js`)

- ภารกิจหกอันต่อโซนให้ EXP ราว 1.5 เลเวล คิดจาก `G.xpNeed`
- ชิ้นส่วนดรอป 25% ตัวซุ่ม 70% เจ้าถิ่น 100% มีรับประกันที่ตัวที่ 8 และ 3 ถ้าภารกิจกำลังหาอยู่ ออกง่ายขึ้น
- ตั๋ว 1, 2, 4 ใบตามชนิดใบประกาศ ใบที่รับไว้ไม่หมดอายุ
- ครบโซนได้ฉายากับหมวก 1 ใบ หมวกใบที่ 16 แลกที่เมืองหลวงด้วยตั๋ว 40 ใบ
