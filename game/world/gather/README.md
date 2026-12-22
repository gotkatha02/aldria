# เก็บของป่า ตกปลา ทำอาหาร

อาชีพรองของโลกเปิด: ขุดแร่ ตัดไม้ เก็บสมุนไพร ตกปลา แล้วเอาไปทำอาหารกับยาที่ให้บัฟ 10 นาที กติกาไม่แตะ DOM ภาพทั้งหมดวาดด้วยโค้ด

![ตกปลา เก็บของ ครัว และไอคอนทั้งหมด](preview.jpg)

ลองเล่น: เปิด `demo/aldria_gather.html` (ไฟล์เดียวจบ ใช้บนมือถือได้) เลือกโซนได้ทั้ง 15 โซน

| มีอะไร | จำนวน |
|---|---|
| ของป่า | 90 (โซนละ แร่ 1 ไม้ 1 สมุนไพร 2 ปลา 2) |
| ปลาตำนาน | 15 (โซนละ 1 ตัว แยกจาก 90) |
| สูตร | 48 (เมืองละ 3: เมืองสอน 2 สูตรลับ 1) เป็นอาหาร 32 ยา 16 |
| คันเบ็ด เหยื่อ | อย่างละ 6 |
| ทักษะ | 6 อาชีพ ระดับ 1–20 ได้ฉายา 24 กับของแต่งบ้าน 24 ไม่มีดาเมจ |

## ใช้ในเกม

ลำดับโหลด: `src/data.js src/rules.js` (node: `require('./game/world/gather/src')`) ถ้าจะแสดงภาพ โหลดต่อหลัง `maps/art/kit.js world/art/brush.js world/art/nature.js`: `view/icon_kit icon_fish icon_goods icon_food icon_craft scene play ui` กับ `view/ui.css`

```js
AldriaGather.enter(map);                              // ตอนเข้าแมพ (ไม่เรียกก็ได้ มันหาแมพของจุดเองจาก AldriaWorld.maps)
const q = AldriaGather.peek(spot, player);            // { kind, id, name, verb, ready, left }  ใช้เขียนปุ่ม
const act = AldriaGather.at(spot, player);            // spot = จุด type 'gather' ใน map.spots   act.ok = false ถ้าจุดยังพัก (act.left วินาที)
act.update(dt);  act.press();  act.release();         // ทุกเฟรม และตามนิ้ว   act.done แล้วอ่าน act.result   act.cancel() = เดินหนี ไม่เสียจุด
AldriaGatherPlay.ring(ctx, sx, sy, scale, act);       // วงจังหวะบนแมพ (แร่ ไม้ สมุนไพร)
```

`player` คือตัวละครของเกม (`G.pl`) สถานะทั้งหมดเก็บใน `player.gather` เป็น JSON เซฟเก่าที่ไม่มีช่องนี้ใช้ได้เลย

ตกปลาเปิดเป็นฉากเต็มจอ และหน้าครัวกับสมุดใช้ตัวเดียวกัน:

```js
const ui = AldriaGatherUI.mount(el, { player, hero, zone, spot, tab: 'fish', tabs: ['fish'], onClose, onChange: save, onGold: n => เพิ่มทอง, sound: AldriaAudio.sfx });
```
`tabs` เลือกจาก `field fish cook book` (`field` คือลานเก็บของในหน้าทดลอง เกมจริงเก็บบนแมพ) `hero` ควรเป็นตัวใหม่จาก `AldriaHeroes.load` เพราะหน้านี้เปลี่ยนของในมือ ใส่ `hero.gatherWear` เป็นชุดที่ผู้เล่นใส่อยู่ได้

### เหตุการณ์

`AldriaGather.on((ชื่อ, ข้อมูล) => ...)` และส่งต่อเข้า `G.tell` ให้เองถ้ามี (**เกมไม่ต้องเรียก `G.tell('gather')` ซ้ำ**)

| ชื่อ | ใน `G.tell` | ข้อมูล |
|---|---|---|
| `gather` | `gather` | `kind id name n zone first xp` และ `perfect` หรือ `size medal best king` |
| `skill` | `gather_skill` | `job lv open` (id ของที่ปลดล็อก) |
| `cook` `recipe` `eat` `build` | `gather_cook` ... | `id` |

### บัฟ

`AldriaGather.buff(player)` คืน `{ id, name, left, mods }` `mods` เป็นเปอร์เซ็นต์บวก

| ช่อง | ความหมาย |
|---|---|
| `move aspd dmg boss crit critd` | เดินเร็ว ความเร็วโจมตี ดาเมจ ดาเมจใส่อีลิทกับบอส คริ ดาเมจคริ |
| `hp dr dodge thorn res leech heal` | HP ลดดาเมจที่รับ หลบ สะท้อน ต้านทุกธาตุ ดูดเลือด ฮีล |
| `cost cdr sp aura` | ลด SP ที่ใช้ คูลดาวน์เร็วขึ้น SP สูงสุด ผลบัฟ |
| `exp gold` | EXP กับทองจากมอน |
| `pick fish` | ใช้ภายในระบบนี้ เกมไม่ต้องทำอะไร |

จานหนึ่งได้ไม่เกิน 80% ของพลังตำนานชนิดเดียวกันรวมทุกค่า ขั้น = ขั้นที่ต่ำกว่าระหว่างอาหารกับเลเวลคนกิน

### อื่นๆ

- เข้าเมือง: `AldriaGather.learn(player, เลขโซน)` คนในเมืองสอน 2 สูตร
- ขาย: `AldriaGather.sell(player, id, n)` คืนทอง เกมบวกเอง · ราคา `price(id)`
- ไอคอน: `AldriaGatherIcons.draw(ctx, id, size)` หรือ `.canvas(id, size)`
- จุดเก็บของที่หน้าตาตามโซน: `AldriaGatherScene.sprites(5)` ได้ชิ้นภาพแบบ `W.sprites` (`z05_ore z05_wood z05_herb1 z05_herb2`) โซนไหนอยากใช้แทน `node_ore` ก็ได้ และกำหนดชนิดด้วย `M.node('herb', x, y, { slot: 'herb1' })`

## ตัวเลข

แก้ทั้งหมดที่ `CONFIG` ใน `src/data.js`

- เก็บของ 1.3–1.7 วิ กดตอนวงทับกัน ±0.1 วิ ได้เพิ่ม 1 ชิ้นแน่ ไม่กดก็ได้ของ จุดเกิดใหม่ 10–20 นาที
- ตกปลาไม่เกิน 12 วิรวมตอนเหวี่ยง จุดละ 4–6 ครั้งแล้วพัก สามครั้งแรกปลาอ่อนแรงลงให้จับจังหวะได้
- ปลาตำนาน 2% ต่อครั้ง ครั้งที่ 60 ของโซนนั้นเจอแน่ หลุดแล้วรออีกไม่เกิน 30 ครั้ง
- ระดับ 20 ใช้ราว 210 ครั้ง ถ้ากดพอดีทุกครั้ง

จำลอง 1,000 เที่ยวบนแมพจริง (`tools/sim.js`): ทองต่อเวลา 92% ของการล่ามอนเลเวลเดียวกัน และการเก็บของไม่ให้ EXP ตัวละคร ค่าล่ามอนตั้งไว้ 18 ตัวต่อนาที คิดจากฝูงในแมพ z01 ฆ่าตัวละ 4 ที ถ้าใบ 60 ได้เลขอื่น แก้ `HUNT.killsPerMin` แล้วราคาขยับตามเอง

## คำสั่ง

```sh
node game/world/gather/test/run.js              # ทั้งหมด ราวครึ่งนาที  --quick = เฉพาะกติกา
node game/world/gather/tools/build_demo.js      # รวมหน้าทดลองใหม่หลังแก้โค้ด
node game/world/gather/tools/sim.js 1000        # ตารางความคุ้มรายโซน
node game/world/gather/tools/sheet.js fish /tmp/a.png 150 9    # แผ่นไอคอน: all goods fish food craft
node game/world/gather/tools/scenes.js water /tmp/b.jpg        # ฉาก 15 โซน (water หรือ land)
```
