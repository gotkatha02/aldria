# หน้าจอและเมนู

หน้าจอระหว่างเล่นและหน้าเต็มทุกหน้าของเกมมุมเฉียง ลายเส้นเดียวกับแมพ JavaScript ล้วน ไม่มีไฟล์ภาพ ออกแบบที่มือถือแนวนอนก่อน แล้วใช้บนคอมและจอตั้งได้

![ตัวอย่าง](preview.jpg)

ลองดู: เปิด `demo/aldria_hud.html` (ไฟล์เดียวจบ ใช้บนมือถือได้) เข้าเกมแล้วกดปุ่ม "ลองสถานะ" เพื่อเลือกดูทุกแบบ

## ใช้ในเกม

โหลด `src/hud.css` แล้ว `src/data.js rules.js icons.js hud.js scenery.js screens.js` ตามลำดับ ฟอนต์คือ Mitr (ไฟล์อยู่ใน `game/scenes/demo/fonts`) ภาพตัวอัศวินใช้ `game/heroes` ถ้าไม่ได้โหลดไว้ หน้าจอยังทำงาน แค่ไม่มีภาพตัว

```js
const hud = AldriaHud.mount(el, {            // el = กล่องที่คลุมทั้งจอ อยู่เหนือ canvas ของเกม
  onSkill: i => {}, onDodge: () => {}, onMenu: () => {},     // i = 0-5 เรียกทันทีที่นิ้วแตะ
  onSkillUp: i => {}, onUse: () => {}, onToggle: id => {},   // ไม่ใส่ก็ได้
  onSettings: s => {},                       // { music, sfx, mute, size, calm } เรียกตอน mount ด้วย
});
hud.update(state, dt);                       // ทุกเฟรม
hud.number(sx, sy, 1234, { crit: true, element: 'ไฟ', key: mob });   // key เดียวกันภายใน 0.14 วิ รวมเป็นเลขเดียว
hud.number(sx, sy, 300, { kind: 'heal' });   // kind: hurt = เราโดน, heal = ฟื้น  ส่งข้อความแทนเลขได้ เช่น 'หลบได้'
hud.loot({ name, rar: 3, icon, better: true });  hud.loot({ gold: 40 });
hud.say('ห้องบอส', 'บรรทัดเล็ก');  hud.dry('sp');  hud.press(2);  hud.bigMap();  hud.clear();
hud.show('pause', data);  hud.hide();  hud.screen;             // ชื่อหน้าที่เปิดอยู่ หรือ null
```

### state

ช่องที่ไม่ส่งจะไม่แสดง (ไม่ส่ง `skills` = ไม่มีปุ่มสกิลกับปุ่มหลบ เช่น ในเมือง) `onLog` ในหน้า `dead` กับ `result` = ปุ่มบันทึกการสู้ ตำแหน่ง `x y` ของป้ายและตัวละครเป็นพิกเซล CSS เทียบมุมซ้ายบนของ `el`

| ช่อง | ค่า |
|---|---|
| `sin level xp` | บาป เลเวล และ XP 0..1 |
| `hp maxHp shield` | HP ต่ำกว่า 25% ขอบจอแดง |
| `sp maxSp spHeld` | `spHeld` = สัดส่วน 0..1 ที่ออร่าจองไว้ |
| `chakra maxChakra chakraHeld` | แถบจักระโผล่เมื่อ `maxChakra` มากกว่า 0 ใส่เฉพาะตอนมีสกิลนินจา |
| `skills` | 6 ช่อง `{ name, icon, element, color, cd, cdMax, cost, pool: 'sp'/'chakra'/'hp', ok, count, hot, auto, key }` `null` = ช่องว่าง `undefined` = ยังไม่ปลด `ok: false` = พลังงานไม่พอ `hot` = คำที่ขึ้นเหนือปุ่ม เช่น ชื่อคอมโบธาตุ |
| `dodge` | `{ cd, cdMax, count, key }` |
| `buffs` | `[{ name, icon, left, total, n, bad }]` `bad: true` = สถานะร้าย ชื่อสถานะใน monsters.json มีไอคอนแล้ว |
| `boss` | `{ name, level, hp, maxHp, phases, phase, enraged, marks }` ส่ง `phases` จาก monsters.json ตรงๆ ได้ |
| `elites` | `[{ name, kind: 'elite'/'miniboss', mods, hp, maxHp, x, y }]` `x y` = เหนือหัว |
| `map` | `{ name, floor, cleared, draw(ctx, w, h, big), at, hero, scale, exits: [{ x, y, name }] }` `at` กับ `exits` เป็นพิกัดโลก `hero` คือตัวละครบนจอ `scale` = พิกเซล CSS ต่อหน่วยโลก |
| `pit` | `{ level, progress, left, total }` ขีดเหลืองคือเวลาที่ใช้ไป ดาวต้องอยู่หน้าขีด |
| `event` `use` | `{ name, goal, n, need, left, total }` และ `{ label, locked, key }` |
| `toggles` `stick` | `[{ id, label, on }]` และ `{ x, y, dx, dy }` ของแท่งเดิน (`dx dy` −1..1) เกมเป็นคนรับนิ้วเอง |

`icon` เป็น ฟังก์ชันที่คืน element ใหม่ (ใช้ตัวนั้นเลย วาดเสร็จทีหลังได้), canvas (ถูกก้อป), `<img>`, ข้อความ `<svg>`, ที่อยู่ภาพ หรือชื่อใน `src/icons.js` ก็ได้ ถ้าภาพเปลี่ยนให้ส่ง object ใหม่ (อย่าสร้าง canvas ใหม่ทุกเฟรม)

ตัวอย่างครบทุกช่องอยู่ที่ฟังก์ชัน `state()` ใน `demo/app.js`

### หน้าเต็ม

| ชื่อ | ข้อมูล |
|---|---|
| `title` | `canContinue who onContinue onNew newLabel more over` `over: true` = โปร่งให้เห็นเมืองของเกมข้างหลังแทนภาพวาด |
| `select` | `sin style sins gear(sin, style) onPick({ sin, style, weapon }) onBack` |
| `pause` | `place sub pages: [{ id, label, icon }] onPage(id) onResume onTown townSub` |
| `dead` | `by reason tip onRetry retryLabel onTown` |
| `result` | `kind title sub unlocks items rows damage onItem onAgain againLabel onMore moreLabel onTown` |
| `settings` | `onClose` เปิดทับหน้าอื่นได้ ปิดแล้วกลับหน้าเดิม |

- หน้าจอไม่ปิดตัวเองหลังกดปุ่ม (ยกเว้นตั้งค่า) เกมเรียก `hud.hide()` หรือ `hud.show()` หน้าถัดไป
- ระหว่างมีหน้าเต็ม Esc เป็นของหน้าจอ เกมไม่ได้รับ
- ตั้งค่าเรียก `AldriaAudio.volume` กับ `mute` ให้เอง และจำไว้ในเครื่อง (`aldria_hud`) ถ้าเกมอยากเก็บเอง ส่ง `settings` ตอน mount
- เสียงปุ่มเรียก `AldriaAudio.sfx` หรือ `onSound` ถ้าส่งมา

## ไฟล์

| ไฟล์ | หน้าที่ |
|---|---|
| `src/data.js` | บาปและแนวทาง สร้างโดย `tools/build_data.js` ห้ามแก้มือ |
| `src/rules.js` | ที่วางปุ่ม ลูกศร เฟส กองตัวเลข ตั้งค่า ไม่แตะ DOM |
| `src/icons.js` | ไอคอนลายเส้นและตราบาป |
| `src/hud.js` `src/hud.css` | หน้าจอระหว่างเล่น |
| `src/scenery.js` `src/screens.js` | ภาพหลังเมนู และหน้าเต็ม |

## เทสต์

```bash
node game/hud/test/run.js              # ทั้งหมด รวมเปิดจริงใน Chrome ราว 1 นาที (--quick = เฉพาะกติกา)
node game/hud/tools/build_demo.js      # รวมหน้าทดลองใหม่หลังแก้โค้ด
python3 game/hud/tools/shots.py รูป/   # ภาพนิ่งทุกหน้า (--size 390x844, --size 1440x810 --mouse)
```

## ข้อจำกัด

- ยังไม่ได้ลองบนมือถือจริง ขนาดปุ่มและระยะนิ้วคิดจากจอ 6 นิ้ว (ปุ่มสกิล 56 พิกเซล ราว 9 มม.)
- ความเร็ววัดบนเครื่องที่ไม่มีการ์ดจอ
