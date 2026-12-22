// balance.js — เขียน src/balance.js ทีละส่วน (REWARD จาก sim_mods.js, NORM จาก sim_power.js, GUARD จาก sim_guard.js)
'use strict';
const fs = require('fs'), path = require('path'), F = path.join(__dirname, '..', 'src', 'balance.js');
module.exports = part => {
  delete require.cache[require.resolve(F)]; const now = Object.assign({}, require(F), part);
  fs.writeFileSync(F, `// สร้างโดย tools/sim_mods.js sim_power.js และ sim_guard.js ห้ามแก้มือ
// REWARD = ของเฉพาะดันที่เพิ่มของแต่ละม็อด   NORM = [HP, ดาเมจ] ให้ทุกดันยากใกล้กันที่เลเวล 99 (NORM0 = จากสูตร ก่อนเกลาด้วยผลเล่นจริง)   GUARD = [HP, ดาเมจ] ของผู้เฝ้าหลุม
(function (root) {
  const api = ${JSON.stringify(now, null, 1).replace(/\n\s+(?=[\d\]])/g, ' ').replace(/\[ /g, '[').replace(/ \]/g, ']')};
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.AldriaEndgameBalance = api;
})(typeof self !== 'undefined' ? self : globalThis);
`); };
