#!/usr/bin/env node
// verify.js — วัดเลเวลที่ไม่ได้ใช้ตอนปรับ ว่ายังอยู่ในเป้า: มอนทั่วไป 3–5 ที ตัวซุ่ม 15–25 ที เจ้าถิ่น 2–4 นาที (ค่ากลาง 14 แบบ)   node design/world/tools/verify.js   ราว 2 นาที
// มอนระเบิดนับน้อยกว่าได้ เพราะบางตัวระเบิดตัวเองก่อนโดนครบ
'use strict';
const L = require('./lib.js'), B = require('./build.js'), LV = [2, 8, 15, 22, 30, 36, 43, 50, 58, 61, 64, 72, 78, 86, 92, 97];
require('./pool.js')('measure', B.build(B.cal()), { levels: LV, skipField: true }).then(res => {
  let bad = 0; LV.forEach((lv, i) => { const m = f => L.median(res.map(q => f(q.rows[i]))), roles = res[0].rows[i].normal.map((q, k) => [q.role, m(r => r.normal[k].hits)]), e = m(r => r.elite.hits), b = m(r => r.lord.secs) / 60, one = Math.max(...res.map(q => Math.max(q.rows[i].blow, q.rows[i].elite.blow, q.rows[i].lord.blow))), ok = roles.every(q => q[1] >= (q[0] === 'ระเบิด' ? 2.5 : 2.8) && q[1] <= 5.2) && e >= 15 && e <= 25 && b >= 2 && b <= 4 && one < 1; if (!ok) bad++; console.log(`${ok ? 'ผ่าน   ' : 'ไม่ผ่าน'} Lv ${String(lv).padStart(2)} ${roles.map(q => q[0] + ' ' + q[1].toFixed(1)).join(' · ')} ที | ตัวซุ่ม ${e.toFixed(0)} ที | เจ้าถิ่น ${b.toFixed(1)} นาที | โดนแรงสุดครั้งเดียว ${Math.round(one * 100)}% ของ HP`); }); console.log(bad ? 'ไม่ผ่าน ' + bad + ' เลเวล' : 'ผ่านทุกเลเวล'); process.exit(bad ? 1 : 0);
});
