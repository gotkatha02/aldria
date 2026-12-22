// notes/70/demo.js — หน้าลองเล่นสำหรับส่งให้ผู้ใช้ดูท่า   node game/heroline/notes/70/demo.js [ไฟล์]   (ค่าเริ่ม /tmp/aldria70_weapons.html  ไม่แตะ demo/ ที่ commit ไว้)
// = หน้าของ tools/build_demo.js  แต่เริ่มด้วยดาบ อาวุธที่ปรับท่าแล้วอยู่บนสุดของรายการ เปลี่ยนอัศวินแล้วอาวุธไม่เปลี่ยน และมีปุ่มสลับท่าใหม่กับท่าเดิม
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '../..'), F = path.join(R, 'demo/aldria_heroline.html'), was = fs.readFileSync(F), out = process.argv[2] || '/tmp/aldria70_weapons.html'; let h;
try { require('child_process').execFileSync('node', [path.join(R, 'tools/build_demo.js')]); h = fs.readFileSync(F, 'utf8'); } finally { fs.writeFileSync(F, was); }
const one = (a, b) => { if (h.split(a).length !== 2) throw new Error('หน้าลองของ build_demo.js เปลี่ยนไป ไม่เจอ: ' + a.slice(0, 60)); h = h.replace(a, () => b); };
one('AldriaHeroLine.create({ sin: "โทสะ" })', 'AldriaHeroLine.create({ sin: "โทสะ", weapon: "ดาบ" })');
one("H.DATA.weapons.map(w => [w.id, w.th])", "H.DATA.weapons.slice().sort((a, b) => !L.KEYS[a.id] - !L.KEYS[b.id]).map(w => [w.id, w.th + (L.KEYS[w.id] ? '' : ' (ยังไม่ปรับ)')])");
one('weapon: H.SINS[e.target.value].weapon', 'weapon: hero.w.id');
one('<button id="fast">วิ่ง</button>', '<button id="fast">วิ่ง</button><button id="cmp">ท่าใหม่</button>');
one("$('hit').onpointerdown", "$('cmp').onclick = () => { const old = L.OLDKEYS = !L.OLDKEYS; hero.set({ weapon: hero.w.id }); $('cmp').textContent = old ? 'ท่าเดิม' : 'ท่าใหม่'; Object.assign($('cmp').style, { background: old ? '#ffd34e' : '', color: old ? '#2a1836' : '' }); }; $('hit').onpointerdown");
one('<title>ตัวเอกลายเส้น Aldria', '<title>Aldria ใบ 70 ท่าอาวุธ 9 ชนิด'); fs.writeFileSync(out, h); console.log(out, Math.round(fs.statSync(out).size / 1024) + ' KB');
