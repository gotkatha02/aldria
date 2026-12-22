# แผนที่โลกและสถานีดาวหาง (ใบ 55)

แผนที่นิทานทั้งใบวาดด้วยโค้ดจาก `game/world/src/atlas.js` ไม่มีไฟล์ภาพ ลาก กางนิ้วซูม และแตะโซนได้ โซนที่ยังไม่เคยไปมีหมอกบัง

![แผนที่โลก](preview.jpg)

ลองดู: เปิด `demo/aldria_worldmap.html` (ไฟล์เดียวจบ ใช้บนมือถือได้)

## ใช้ในเกม

โหลดหลังชุดโลก (`world/src` `world/art` `world/view` และ `mobs`) ตามลำดับนี้ แล้วใส่ `src/map.css`

```
world/map/src/ rules info land toy bits places1 places2 ground life globe thumb local ui   (.js)
```

```js
AldriaWorldMap.open({
  at: { map: 'z01_town', x, y, a },   // แมพ ตำแหน่ง และมุมที่หัน (เรเดียน)  ส่งแค่ 'z01_town' หรือเลขโซนก็ได้ แต่จะไม่มีแท็บ "แมพนี้"
  map,                                // แมพที่ W.load ได้มา   ไม่ใส่ = หยิบจาก AldriaWorld.maps เอง
  seen: ['z00_city', 'z01_f1'],       // id แมพที่เคยเข้า (รายการ, Set หรือ {id: true})   ใส่เลขโซน = เคยไปทั้งโซน
  quests: [{ zone: 1, name, goal, n, need, done }],     // ใส่ map กับ x y ด้วย = ขึ้นหมุดบนแผนที่แมพ
  bosses: { 1: 250, 2: 0, 4: { at: 1766400000000 } },   // วินาทีที่เหลือ, 0 = ออกมาแล้ว, หรือเวลาแบบ Date.now()
  level, gold, fog, found,            // fog = AldriaMaps.Fog ของแมพ   found = id ของ map.spots ที่เคยเจอ
  reveal: 5,                          // โซนที่เพิ่งไปถึงครั้งแรก หมอกจะแหวกให้เห็น
  tab: 'map',                         // เปิดที่แมพปัจจุบันเลย
  onWalk: ({ x, y, path, item }) => {},          // แตะแผนที่แมพ: path ใช้เดินได้ทันที แล้วแผนที่ปิดเอง (stay: true = ไม่ปิด)
  onTravel: (mapId, { price, zone, from }) => {}, // ลงถึงเมืองแล้ว เกมหักทองกับย้ายแมพ   ไม่ใส่ = ไม่มีปุ่มดาวหางในการ์ด
  onDepart: mapId => {},              // ดาวหางออกตัว เริ่มโหลดแมพปลายทางได้เลย มีเวลา 1.6 วินาที
  onClose: ({ travelled }) => {}, el, calm, onSound,
});
AldriaWorldMap.station({ at, seen, gold, level, onDepart, onTravel, onClose });   // จาก npc role comet
AldriaWorldMap.warm(map, { x, y });   // เรียกตอนเข้าแมพ: เตรียมภาพย่อตอนเครื่องว่าง
AldriaWorldMap.current.update({ at: { x, y } });   AldriaWorldMap.close();
AldriaWorldMap.R.fare(จากโซน, ถึงโซน);             // ค่าโดยสาร
```

- เปิดอยู่แล้วรับปุ่มเอง: Esc และ M ปิด, ลูกศรเลื่อน, + − ซูม, Tab ไล่ทีละโซน เกมไม่ได้รับปุ่มเหล่านี้
- **ทองเกมเป็นคนหัก** ใน `onTravel` เท่านั้น ถ้าปิดสถานีก่อนออกตัวไม่มีอะไรเกิดขึ้น
- ไปได้เฉพาะเมืองที่เคยเข้า (`zNN_town` อยู่ใน `seen`) เคยเข้าแค่ทุ่งยังไปไม่ได้
- ภาพมอนในการ์ดใช้ `AldriaMobs.DEFS` ถ้ายังไม่มีภาพ ใช้เงาตามหน้าที่ของมันแทน
- ภาพย่อแมพเก็บใน IndexedDB (`aldria_worldmap`) แก้แมพแล้ววาดใหม่เอง แก้แต่ภาพของโซน (`art.js`) ต้องเพิ่มเลข `VER` ใน `thumb.js`

ค่าดาวหาง = (20 + ระยะ × 1.6) × (1 + เลเวลสูงสุดของสองเมือง ÷ 14) กลับเมืองหลวงครึ่งราคา แก้ที่ `FARE` กับ `fare` ใน `rules.js`

## ไฟล์

| ไฟล์ใน `src/` | หน้าที่ |
|---|---|
| `rules.js` `land.js` | กติกา ผังตามรูปจอ กล้อง และรูปแผ่นดิน ไม่แตะ DOM |
| `info.js` | ชื่อแบ่งบรรทัด ของเด่น ของดีประจำเมือง |
| `toy.js` `bits.js` | ชุดวาดบ้านของเล่น และต้นไม้ ภูเขา ของเล็ก |
| `places1.js` `places2.js` | สัญลักษณ์ 16 โซน `draw` = ภาพนิ่ง `live` = ส่วนที่ขยับ |
| `ground.js` `life.js` `globe.js` | พื้น สิ่งที่เคลื่อนไหว และตัวแสดงแผนที่กับดาวหาง |
| `thumb.js` `local.js` | ภาพย่อของแมพจริง และแผนที่ของแมพปัจจุบัน |
| `ui.js` `map.css` | หน้าจอ การ์ด สถานี และจุดต่อ |

## เทสต์และเครื่องมือ

```bash
export NODE_PATH=/opt/npm-tools/node_modules
node game/world/map/test/run.js              # ทั้งหมด ราว 40 วินาที (--quick = เฉพาะกติกา)
node game/world/map/tools/speed.js           # เวลาเปิดและความลื่น หน่วง CPU 4 เท่า
node game/world/map/tools/boxes.js --fix     # แก้ภาพโซนแล้วล้นกรอบ ให้วัดกรอบใหม่
node game/world/map/tools/build_demo.js      # รวมหน้าทดลองใหม่หลังแก้โค้ด
```

## ข้อจำกัด

- ยังไม่ได้ลองบนมือถือจริง ความเร็ววัดใน Chrome ที่ไม่มีการ์ดจอ
- ยังไม่ได้เสียบเข้าเกม ใบ 33 เป็นคนเรียก
- ภาพย่อแมพวาดครั้งแรกใช้หลายวินาทีบนเครื่องช้า ระหว่างนั้นภาพค่อยๆ ขึ้นจากรอบตัวผู้เล่น เรียก `warm` ตอนเข้าแมพช่วยได้
