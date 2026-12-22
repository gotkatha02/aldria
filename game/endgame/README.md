# ท้ายเกม (ใบ 8)

ดันฟาร์ม 7 ดัน กุญแจกับม็อด 34 แบบ ของเฉพาะดัน ดาวบาป ดวงกติกา และบอสผู้เฝ้าหลุมดาวตก 3 ตัว ดีไซน์และตารางทั้งหมดอยู่ใน [`design/endgame`](../../design/endgame/README.md)

![ผู้เฝ้าหลุมดาวตกและหน้าประตูดันฟาร์มในเกมจริง](preview.jpg)

ลองดู: เปิด `demo/aldria_endgame.html` ในเบราว์เซอร์ (ไฟล์เดียวจบ ใช้บนมือถือได้) ในเกมจริงเล่นได้เมื่อถึง Lv 90 จากประตูดันในเมืองหรือแท็บ "ท้ายเกม"

## ไฟล์ใน `src/`

| ไฟล์ | หน้าที่ | โหลดเมื่อ |
|---|---|---|
| `data.js` | ตัวเลขและข้อความทั้งหมด แก้ที่นี่ | ก่อน `mobs/src/mobs.js` |
| `balance.js` | รางวัลของม็อดและค่าปรับรายดัน เครื่องมือเขียนให้ | |
| `rules.js` | กติกา `AldriaEndgame` ไม่แตะ DOM | |
| `art.js` | ภาพผู้เฝ้าหลุม 3 ตัว | |
| `plug.js` | เสียบเข้าการสู้ (`G.eg`) ใช้ได้ใน node | หลัง `src/57_events.js` |
| `ui.js` `endgame.css` | หน้าประตู แท็บท้ายเกม เลือกของ สรุปรอบ | หลัง `src/80_bot.js` |

## ใช้จากงานอื่น

```js
AldriaEndgame.rollKey(tier, seed)        // { tier 1-5, dif, mods: [id], seed }
AldriaEndgame.applyMods(run, mods, o)    // เติม run.mods run.look (ตัวสร้างแมพ) และ run.eg (ผลในการสู้และรางวัล)
AldriaEndgame.guardian(tier, seed)       // { name, def, hp, dmg, tricks }
AldriaEndgame.open(pl)                   // สถานะอยู่ใน pl.endgame ซ่อมเซฟเสียให้เอง
G.openFarm(no)                           // เปิดหน้าประตูดันฟาร์ม ปากทางในทุ่งของโลกเปิดเรียกอันนี้
G.eg.drops(W, drop)                      // กติกาของดรอป (56_floor.js เรียกให้แล้วใน G.dropAt)
```

เพิ่มม็อด: ใส่บรรทัดใน `MODS` ของ `data.js` ถ้าใช้ผล (`fx`) ที่มีอยู่แล้วไม่ต้องเขียนโค้ด แล้วรัน `tools/all.sh` ให้วัดรางวัลใหม่

## ทดสอบ

| คำสั่ง | ทำอะไร | เวลา |
|---|---|---|
| `node game/endgame/test/run.js` | เทสต์ทั้งหมด รวมบอตเล่นจริงครบ 7 ดัน กุญแจทุกขั้น และผู้เฝ้า 3 ตัว | 1 นาที |
| `game/endgame/tools/all.sh` | วัดและตั้งตัวเลขใหม่ทั้งหมด เขียนรายงานใน `design/endgame` | 20 นาที |
| `node game/endgame/tools/build_demo.js` | สร้างหน้าทดลองใหม่ | |
