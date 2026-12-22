# เอฟเฟกต์ศัตรู (ใบ 10)

ทุกอย่างที่ศัตรูทำบนพื้นและในอากาศ: วงเตือน ตอนโดน ลูกยิง ของที่ค้างบนพื้น ม็อดอีลิท และกลไกบอส ครบทั้ง 77 ท่า เสียบในเกมจริงแล้ว

![ตัวอย่าง](preview.jpg)

**ลองดู:** เปิด [demo/aldria_foefx.html](demo/aldria_foefx.html) (ไฟล์เดียว ใช้บนมือถือได้) เลือกดัน เลือกมอน เลือกท่า แล้วดูเตือน โดน ของค้าง มีแถบเวลา ปุ่มขาวดำ เสียง และช้า 1/5

## อ่านภาพยังไง

| เห็นอะไร | แปลว่า |
|---|---|
| ขอบหมึกเข้ม + แดงส้ม + **ฟันแหลมชี้เข้า** ถมลายขีดทแยง | วงของศัตรู เต็มเมื่อไรโดนเมื่อนั้น 0.2 วิสุดท้ายขอบเป็นสีครีม |
| แถบแดงดำวิ่ง ขอบสองชั้น **กะโหลก** | โดนแล้วตาย |
| วงเรียบสีฟ้า ลูกศรชี้ลง | ที่ปลอดภัย (หลังเสา ใต้ระฆัง) |
| เครื่องหมายกลางวง | โดนแล้วเป็นอะไร: ดาว = มึน, Zzz = หลับ, ตา = คำสาป, หยด = พิษ, เกล็ดหิมะ = แช่แข็ง, หมุด = ตรึง, ตะขอ = ดึง, ลูกศร = ผลัก |
| เขี้ยวสี่อันหมุนรอบวง | เล็งที่ตัวเรา |
| ลูกยิงหุ้มปลอกแดงส้ม มีเงาบนพื้น | ลูกของศัตรู เงาคือจุดที่โดนจริง |
| พื้นมีขอบแดง ข้างในหดแห้ง ขอบกะพริบ | ของค้างใกล้หมดเวลา (ขอบอยู่ที่ระยะโดนจริงจนวินาทีสุดท้าย) |
| วงม่วงขอบจุดนุ่ม ไม่มีฟัน | ออร่า ไม่ใช่การตี |

ผู้เล่นใช้วงเรียบเรืองแสง ไม่มีฟันและไม่มีลายขีด จึงแยกออกแม้เป็นขาวดำ

## เรียกใช้

```js
const fx = AldriaFoeFx.create({ reach, sound, calm });     // ใส่หรือไม่ใส่ก็ได้   reach(x0,y0,x1,y1) = ไปได้ไกลเท่าไรก่อนชนเสา   sound(ชื่อ, { x, dur })
const w = fx.warn({ shape: 'cone', x, y, angle, len: 460, half: 0.75, dur: 1.2, element: 'ไฟ', status: 'มึน', lethal: false,
                    omen: 'dynamite', from: { x, y, z }, hit: { kind: 'boom' }, leave: { kind: 'fire', dur: 4 } });   w.cancel();
fx.hit({ kind: 'quake', x, y, r: 120, el: 'ดิน' });
const h = fx.hazard({ kind: 'poison', x, y, r: 120, dur: 8 });   h.end();
fx.shot({ x, y, z: 40, angle, v: 400, el: 'ไฟ', life: 1.6 });
const m = fx.mod(mob, 'ลาวา');   m.off();                   // ชื่อไทยหรือคีย์   mob ต้องมี r h (และ x y ถ้าจะให้วาดของบนพื้น)
fx.play({ key: 'meteor', area, tele, el, x, y, r, h, tx, ty });  // เล่นทั้งท่าตามบทใน src/moves.js
fx.update(dt);
fx.actors();                          // ของตั้งพื้นกับลูกยิง ส่งให้ตัวเรียงหน้าหลังของแมพ (ไม่เรียกก็ได้ จะวาดใน top ให้)
fx.ground(g, ox, oy, s);              // หลังวาดพื้น ก่อนตัวละคร   จอ = x*s + ox, (y*0.5 − z)*s + oy
fx.modBack(g, mob, sx, sy, s);  fx.modFront(g, mob, sx, sy, s);   // ก่อนและหลังวาดตัวมอน
fx.top(g, ox, oy, s);
```

- `shape`: `circle ring line cone fan cross room` หรือใส่คำจากช่อง area ตรงๆ เช่น `'เส้นยาว 3 เส้น'`
- `hit.kind`: quake boom splash splat ice star foxfire geyser dark inkspill curse claw dash chair threads mist gust cross glass starfall portal heal feathers split pop muzzle spin cloud shieldburst hearts
- `omen` (สิ่งที่กำลังมาถึงวง): star dynamite shell iceorb foxfire geyser burrow jump portal glob stalk healring song bite coins ink
- `hazard.kind`: poison lava fire spore coins hole mound cage sleep mist vortex
- ตารางท่า 77 อัน → ภาพ อยู่ที่ `LOOK` ใน `src/moves.js` แก้ที่เดียวเปลี่ยนทั้งเกมและหน้าทดลอง

## ในเกมจริง

`src/plug.js` อ่าน `W.warns W.zones W.proj W.cages W.breath W.safeSpots` กับท่าที่มอนกำลังทำ แล้ววาดให้เอง ไม่แตะกติกา ใส่วงเตือนใหม่ในเกมด้วย `G.addWarn` ตามเดิม ภาพมาเอง ท่าที่เกมไม่ได้เตือนบนพื้น (คลื่น ยิงพัด โฉบ ลูกซอง รัวปืน เรียกพวก หุ่นเชิด เพลงเสน่ห์ ตั้งโล่) ไฟล์นี้เติมวงให้จากท่าทางของมอน

ม็อดบาปขึ้นเองเมื่อกติกาตั้งค่าบนตัวมอน:

| ช่อง | ภาพ |
|---|---|
| `e.sinMod = 'ง่วงงุน'` (หรือ กินพวก ขโมยทอง เสน่ห์ ลอกเลียน เดือดดาล ยโส) | ของติดตัวของม็อดนั้น |
| `e.eaten = 0..3` | กระดูกหมุนตามจำนวนที่กิน |
| `e.singing > 0` | วงเสียงกับโน้ต |
| `e.guarded = true` | วงแหวนทองคุ้มกันของยโส |

## ตรวจ

```
node game/foefx/test/run.js              # 858 ข้อ ราว 3 วินาที ไม่ใช้เบราว์เซอร์
python3 game/foefx/test/check.py         # หน้าทดลอง: เห็นภาพครบ 77 ท่า ความเร็ว ขาวดำ (ราว 2 นาที)
python3 game/foefx/test/play.py          # เกมจริง: บังคับมอนทุกตัวใช้ทุกท่า ครบ 77 (ราว 2 นาที)   --bot = ปล่อยบอตเล่นดัน 1-7
node game/foefx/tools/build_demo.js      # รวมหน้าทดลองใหม่หลังแก้โค้ด
```

30 วงกับลูกยิง 60 ลูกพร้อมกัน ใช้โค้ด 1.1–2.0 ms ต่อเฟรม ในเกมจริงบนเครื่องจำลองมือถือช้า 3 เท่า เพิ่มเวลาราว 0.5 ms

ไฟล์: `kit` ปากกา สี ภาพที่อบไว้ · `warn` วงเตือน · `hit` ตอนโดน · `hazard` ของค้าง · `shot` ลูกยิงกับลางบอก · `mods` ม็อด · `moves` บท 77 ท่า · `foefx` ตัวจัดการ · `plug` เสียบเกม
