# โลกเปิด Aldria (game/world)

แมพใหญ่วางมือ 16 โซน 46 แมพ ต่อกันด้วยประตู ใช้ตัววาดเดียวกับแมพดัน (`game/maps`) เดิน หาเส้นทาง และมอนจึงใช้ได้เลย
ทุกอย่างวาดด้วยโค้ดลายเส้นของเกม ไม่มีไฟล์ภาพ

- ผังโลก ประตู เลเวล ชื่อแมพ: `src/atlas.js` (ข้อตกลงกลาง ห้ามแก้เองถ้าไม่ใช่ใบ 33)
- มอน 75 ตัว ชื่อและหน้าที่ตายตัว: `mobs/roster.js`
- ตัวอย่างที่ทำเสร็จแล้ว ให้ดูเป็นแบบ: `zones/z01_meadow` (`art.js` ภาพและสี, `map_f1.js` ทุ่ง, `map_town.js` เมือง, `map_f2.js` ทุ่งลึก)

## ไฟล์ของหนึ่งโซน

```
game/world/zones/z05_autumn/art.js        สี พื้น บ้าน ต้นไม้ คน ของประดับ ท้องฟ้า ของโซนนี้
game/world/zones/z05_autumn/map_f1.js     แมพ z05_f1
game/world/zones/z05_autumn/map_town.js   แมพ z05_town
game/world/zones/z05_autumn/map_f2.js     แมพ z05_f2
```

แยกไฟล์ภาพเพิ่มได้ (`art_town.js`) ทุกไฟล์ที่ชื่อไม่ขึ้นต้นด้วย `map` โหลดก่อนแมพ เรียงตามชื่อ `art.js` เรียก `W.zone(...)` ครั้งเดียว ไฟล์ภาพที่ชื่อมาก่อนใช้ `W.sprites({...})`

## เครื่องมือ (ต้องใช้บ่อย)

```sh
export NODE_PATH=/opt/npm-tools/node_modules                # ที่อยู่ของ playwright (หรือ $(npm root -g))  Chrome: ตั้ง CHROME=ที่อยู่ ถ้าไม่ใช่ /usr/bin/google-chrome
node game/world/tools/shot.js zone5 art /tmp/a.jpg          # แผ่นรวมชิ้นภาพของโซน  ใส่ชื่อท้ายเพื่อดูเฉพาะชิ้น: h1,h2,torii
node game/world/tools/shot.js z05_town over /tmp/o.jpg 0.1875   # ภาพทั้งแมพ  จุดม่วง = ประตู แดง = มอน ฟ้า = คน
node game/world/tools/shot.js z05_town 56 60 /tmp/v.jpg 1280 720   # ภาพในเกมที่พิกัดนั้น
node game/world/tools/play.js z05 /tmp/z05.html             # หน้าเดินเล่นไฟล์เดียว มีอัศวินตัวจริง ส่งให้ผู้ใช้เปิดบนมือถือได้
node game/world/tools/perf.js z05_town 4                    # ความลื่น หน่วง CPU 4 เท่า
node game/world/tools/worldplan.js /tmp/w.jpg               # ภาพร่างแผนที่โลกทั้งใบ
node game/world/test/run.js z05                             # ตรวจประตู ทางเดิน บริการ จำนวนของ ชื่อภาพ
```

## วางแมพ

พิกัดแบบแผนที่: `x` ไปทางขวา `y` ลงล่าง หน่วย **ก้าว** (64 หน่วยโลก ตัวละครสูงราว 2 ก้าว) บนจอ `y` ถูกบีบครึ่งหนึ่ง วงกลมบนพื้นจึงเห็นเป็นวงรี

```js
(function (root) {
  const W = root.AldriaWorld || require('../../src/build.js');
  W.plan('z05_f1', { seed: 5 }, M => {      // ชื่อ เลเวล ขนาด ประตู มาจาก atlas.js   ขนาดอื่นใส่ size: [กว้าง, สูง]
    M.border('forest', 8, { trees: ['maple', 'pine'], gates: [['s', 84, 12], ['n', 90, 12], ['e', 60, 12]] })
      .cliff([[12, 42], [52, 41], [112, 43], [158, 41]], { h: 1.1 }).stairs(84, 41.5, 7, { h: 1.1 })
      .road([[84, 140], [84, 80], [90, 0]], 4.4) ... .warp('s', 84, 134).start(84, 126);
  });
})(typeof self !== 'undefined' ? self : globalThis);
```
ฟังก์ชันใน `W.plan` ถูกเรียกตอนผู้เล่นเดินเข้าแมพนั้น (`W.load(id)`) ไม่ใช่ตอนเปิดเกม จึงห้ามมีผลข้างเคียงอื่น และต้องได้แมพเดิมทุกครั้ง (ใช้ `M.rng()` แทน `Math.random()`)

รูปทรงที่ใช้ได้ทุกที่: `[[x, y], ...]` โค้งมนผ่านทุกจุด · `{ poly: [[x, y], ...] }` มุมคม · `{ c: [x, y], r: 8 }` หรือ `r: [กว้าง, สูง]` วงรีขอบไม่เรียบ · `{ box: [x0, y0, x1, y1] }`

| คำสั่ง | ได้อะไร |
|---|---|
| `border('forest', หนา, { trees, gates: [[ด้าน, ตำแหน่ง, กว้าง]] })` | ป่ารอบแมพ เว้นช่องประตู ไม่อยากได้ป่าให้ใช้ชนิดอื่น เช่น `border('none', 5, …)` แล้ววาดผา ทะเล หรือเมฆเอง |
| `area(ชนิดพื้น, รูป, { rough, open })` | แต้มพื้นอีกแบบ `open: true` = แปลงดอกไม้หรือแปลงผัก ของที่สุ่มวางจะไม่ทับ |
| `road(จุด, กว้าง, { kind })` `plaza(รูป)` | ทางเดินกับลาน `kind: 'plaza'` = ทางปูหิน |
| `river(จุด, กว้าง)` `water(รูป, { wade })` | น้ำ เดินไม่ได้ `wade: true` = น้ำตื้นลุยได้ `kind` = พื้นน้ำชนิดอื่น เช่น ลาวา |
| `bridge(จาก, ถึง, กว้าง, { arch, kind })` | สะพาน `arch` = ความโค้ง |
| `sea(ชนิดพื้น)` แล้ว `island(รูป, { h, hang, kind })` | ทั้งแมพเป็นทะเล เมฆ หรืออวกาศ (`lands` ชนิดนั้นใส่ `sea: 'water'｜'cloud'｜'star'` กับ `fill deep light`) แล้ววางเกาะทีละเกาะ `hang: true` = เกาะลอยก้นแหลม เรียก `sea` เป็นคำสั่งแรกสุด |
| `deck(รูป, { kind, posts, thick })` | ชานไม้เหนือน้ำ: ท่าเรือ ทางเดินตลาดน้ำ แท่นบ้านต้นไม้ แท่นจอดเรือเหาะ ชิ้นที่ชิดกันต่อเป็นผืนเดียว `posts: false` = ไม่มีเสา `ripple: false` = ไม่มีวงน้ำที่เสา |
| `cliff(จุดซ้ายไปขวา, { h })` `stairs(x, y, กว้าง, { h })` `fall(x, y, กว้าง, { h })` | หน้าผา (ซ้ายมือของเส้นคือที่สูง) บันได น้ำตก `h` 1 = สูง 128 พิกเซล บันไดวางที่ `y` ของเส้นผา |
| `put(ชื่อ, x, y, ฐานกี่ช่อง, { n })` | ตึก ฐานเดินชน 1 ช่อง = 1 ก้าวตามแนวเฉียง บ้าน `w: 6, d: 5` ใช้ฐาน 6 |
| `prop(ชื่อ, x, y, { solid, tall, flip, n })` | ของ 1 ชิ้น `solid: true` หรือรัศมี = เดินชน `tall` = บังตัวแล้วจาง |
| `scatter` `groves` `forest` `crops` `fence` | โปรยของ กลุ่มไม้ ป่าทึบ แปลงพืช รั้ว (`sharp: true` = รั้วมุมคม `gaps: [[x, y, กว้าง]]`) |
| `line('rail'｜'stars'｜'furrow', จุด, { c })` | เส้นยาวบนพื้น: รางรถไฟ เส้นกลุ่มดาวฝังพื้น ร่องดิน เพิ่มเองได้ที่ `W.LINES` |
| `decal(ชนิด, รูปหรือ null, { every, patch, colors })` | ของแบนบนพื้น: flowers grass pebbles leaves mushrooms shells crystals bones |
| `npc(งาน, x, y, { art, name, hello })` | คน งาน: comet board smithy stash gems shop inn talk … |
| `npc('talk', 0, 0, { art: 'cat', walk: [[x, y], …], rest, speed })` | คนหรือสัตว์เดินเล่นวนตามจุด |
| `put('comet', x, y, 4)` `put('board', x, y, 2)` | สถานีดาวหาง (วาร์ปเร็ว) กับกระดานภารกิจ หน้าตาเดียวกันทุกเมือง ผู้เล่นจะได้จำได้ |
| `spawn(รูป, ['ชื่อมอน'], { count })` `boss('ชื่อเจ้าถิ่น', x, y)` | มอนเป็นฝูงตามหน้าที่ใน roster เจ้าถิ่นยืนกลางลานตัวเอง |
| `gate(เลขดัน, x, y)` | ปากทางดันฟาร์มท้ายเกม (มีแค่บางโซน ดู `W.DUNGEONS`) |
| `node('ore'｜'herb'｜'wood'｜'fish'｜'chest', x, y)` | จุดเก็บของกับหีบ |
| `warp('n', x, y)` | ประตู ห่างขอบแมพ 5–6 ก้าว ต้องครบทุกด้านตาม atlas |
| `light(x, y, สี, รัศมี)` | แสงลอย |

ในเกม: `W.load(id)` ได้แมพ · `W.has(id)` มีแมพนี้ไหม · `W.gateAt(map, x, y)` ผู้เล่นเดินเข้าประตูไหน (คืน `{ to, at, name, lv }`) · `W.MAPS[id]` ข้อมูลแมพ · `W.MOBS[โซน]` `W.mob(ชื่อ)` ข้อมูลมอน

## ทำภาพ (`art.js`)

`W.zone(เลขโซน, { name, fog, tint, dark, darkC, lands, sprites, sky })`

- `lands`: พื้นแต่ละชนิด ต้องมี `grass` (พื้นหลัก) `road` `plaza` `cliff` `water` `stairs` `bridge` `stone` ใส่ชนิดอื่นเพิ่มได้
  - พื้น: `{ fill, dark, light, tex, blade, edge, fringe }` `tex`: grass sand dirt snow moss rocky ash star blooms none
  - `tex: 'blooms'` = พรมดอกไม้แน่น `{ bloom: [สี], style: 'tulip'｜'lavender'｜'daisy'｜'bell', gap: 22, row: 26 }`
  - ลานปูหิน: `pave`: cobble slab tile brick plank กับ `curb` ขอบ
  - น้ำ: `{ fill, deep, light, lip (ตลิ่ง), shore, foam, detail(p, x, y, r, q) }`
  - เพิ่มลายเองได้: `W.TEX.ชื่อ = (p, x, y, r, q, L) => {}` `W.PAVE` `W.DECAL` `W.LINES` `W.FALL` แบบเดียวกัน (ตั้งชื่อขึ้นต้นด้วยชื่อโซน กันชน)
- บ้าน `W.home({ w, d, h, wall, base, roof, L: ของบนผนังซ้าย, R: ผนังขวา, chimney, rings, parts, more })` หรือ `{ round: true, r, h, taper }` หอกลม
  - ผนัง: plaster timber stone brick log plank adobe paper metal · หลังคา: gable hip dome cone flat tent กระเบื้อง scale slate thatch metal plain
  - ของบนผนัง: `['door', ตำแหน่ง 0-1, สูง, {…}]` win awning sign lamp vine banner · `parts` ต่อก้อนเสริม · `more(p, …)` วาดเพิ่มเอง
- ธรรมชาติ: `W.tree pine palm willow bare_tree bush boulder pebble spire cactus bamboo bigshroom crystal reeds stump log`
- คน `W.folk({ skin, hair, style, wear, c, c2, hat, hatC, hold, beard, glasses, scarf, look: -1 })` สัตว์ `W.cat chicken duck sheep`
  - `style`: short bob long bun twin pony braid spiky curly bald · `wear`: tunic dress robe apron coat wrap overall armor
  - `hat`: straw pointed wide cap hood chef crown fur flower turban cone band miner captain · `hold`: staff basket broom lantern book hammer fish parasol flag tray rod mug
  - คนที่ไม่ใช่คน (ชาวปีก ชาวเงือก ผี หุ่นยนต์) วาดเองเป็นชิ้นภาพ กรอบราว `[-92, -184, 92, 26]` เท้าอยู่ที่ 0,0
- ของ: `W.barrels crates sacks lamp signpost stall well bench planter cart hay flagpole fountain campfire boat statue fence crop`
- หลังคา ของบนผนัง และผนังแบบใหม่ ลงทะเบียนเองได้ (ชื่อขึ้นต้นด้วยเลขโซน กันชนกับโซนอื่น) แล้วใช้เหมือนของเดิม:

```js
const { iso } = AldriaMaps;                                   // iso(u, v, z) ช่องกับความสูง → จุดบนจอ [x, y]
// หลังคา: B = { w, d, z } ขนาดบ้านเป็นช่อง กับความสูงผนังเป็นพิกเซล   คืน ridge ให้ปล่องควันกับธงเกาะ
W.ROOF.z02_cap = (p, o, B) => { const [x, y] = iso(0, 0, B.z), r = (B.w + B.d) / 4 * 64 * (o.wide || 1.5), H = o.h; p.path(`M${x - r} ${y}C${x - r} ${y - H * 0.9} ${x - r * 0.5} ${y - H} ${x} ${y - H}C${x + r * 0.5} ${y - H} ${x + r} ${y - H * 0.9} ${x + r} ${y}Q${x} ${y + r * 0.9} ${x - r} ${y}Z`, o.c, 8, W.ink(o.c)); /* จุด ครีบ ไฮไลต์ */ return { ridge: [[x, y - H], [x, y - H]] }; };
// ของบนผนัง: F.P(ตำแหน่ง 0-1 ตามแนวผนัง, สูง) → จุดบนจอ   s z = ค่าที่ใส่ใน L หรือ R
W.PART.z05_noren = (p, F, s, z, o) => p.poly([F.P(s - 0.12, z), F.P(s + 0.12, z), F.P(s + 0.12, z - 40), F.P(s - 0.12, z - 40)], o.c, 4, W.ink(o.c));
W.home({ w: 5, d: 5, h: 120, wall: { kind: 'paper' }, roof: { kind: 'z02_cap', c: '#d95f58', h: 150 }, R: [['door', 0.5], ['z05_noren', 0.5, 118, { c: '#3f5f9a' }]] });
```

- ชิ้นที่วาดเอง: `{ box: [ซ้าย, บน, ขวา, ล่าง], n: จำนวนแบบ, light: สีไฟ, cast: (p, x, y) => p.cast(x, y, รัศมี, สูง), draw(p, m, n) {…}, live(p, x, y, t, q) { ส่วนที่ขยับ } }` จุด 0,0 คือโคนที่แตะพื้น
  - พู่กัน: `p.path('M…Z', สี, ความหนาเส้น, สีเส้น)` `p.poly` `p.seg` `p.ell` `p.dot` `p.crown(ก้อนใบไม้, W.ramp(สี))` `p.trunk` `p.rock` `p.tuft` `p.flower` `p.at(x, y, ขยาย, q => {…}, หมุน)`
  - สี: `W.tone(สี, +สว่างอมเหลือง หรือ −เงาอมม่วง)` `W.ink(สี)` = สีเส้นขอบ `W.ramp(สี)` = 5 น้ำหนัก
  - กล่องมุมเฉียง: `W.box3(p, u0, v0, u1, v1, z0, z1, สี, เส้น)`
- `live` วาดสดทุกเฟรม ใช้กับของเด่นไม่กี่ชิ้น (ใบกังหัน น้ำพุ ธง) ของที่มีเยอะห้ามมี `live`
- ท้องฟ้า `sky: { clouds, rays, fall, colors, n, speed, sway, tint, top }` `fall`: petal leaf snow spore dust ember bubble star firefly
- กลางคืนหรือในถ้ำ: `dark: 0.4, darkC: '22,12,64'` แล้วใช้โคมที่มี `light` ให้แสงนำทาง
- แมพเดียวในโซนมืดหรืออากาศต่างจากแมพอื่น: ใส่ที่แมพนั้น `W.plan('z02_f2', { seed: 9, dark: 0.38, darkC: '10,30,40', tint, fog, sky: { fall: 'spore' } }, M => …)`

## กฎภาพ (ทุกโซนต้องดูเป็นเกมเดียวกัน)

1. แสงมาจากซ้ายบน เงาทอดขวาล่าง เงาอมม่วง ไม่ใช้ดำล้วน
2. เส้นขอบเป็นสีเข้มของของชิ้นนั้น (`W.ink`) หนา 5–8 สำหรับของใหญ่ 3–4 สำหรับรายละเอียด
3. สีแบน 3–5 น้ำหนักต่อชิ้น มีไฮไลต์ด้านซ้ายบนเสมอ
4. สีหลักของโซนไม่เกิน 4 สี + สีเน้น 1 สี ตึกกับพื้นต้องต่างกันพอให้อ่านออกแม้เป็นภาพขาวดำ
5. ประตูบ้านสูงกว่าหัวคนนิดเดียว (ตัวละคร 120 พิกเซล ประตู 110–140) โคม 150 ต้นไม้ 250–350
6. ในหนึ่งจอมือถือ (ราว 26 × 24 ก้าว) ต้องมีของเด่นอย่างน้อย 1 อย่าง และของเล็กอย่างน้อย 6 อย่าง ไม่มีพื้นโล่งเกิน 12 ก้าว
