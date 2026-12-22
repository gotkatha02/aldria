// list.js — หน้า index.dev.html โหลดไฟล์โซนกับภาพมอนที่มีอยู่จริง   รายชื่อมาจาก world/play/files.js ที่ python3 game/tools/assemble.py เขียนให้
// ยังไม่ได้รัน assemble.py: ลองชื่อมาตรฐานของทุกโซนแทน (ไฟล์ที่ไม่มีแค่ขึ้น 404)   ไฟล์เกมที่ประกอบแล้วไม่ใช้ไฟล์นี้
(function () {
  const W = window.AldriaWorld, F = window.ALDRIA_WORLD_FILES || {};
  const guess = { mobs: () => W.ZONES.filter(z => z.n).map(z => `world/mobs/art_${z.id}.js`), zones: () => W.ZONES.flatMap(z => ['art', ...(z.n ? ['map_f1', 'map_town', 'map_f2'] : ['map_city'])].map(f => `world/zones/${z.dir}/${f}.js`)) };
  window.AldriaFiles = { write(k) { for (const f of F[k] || guess[k]()) document.write(`<script src="${f}"><\/script>`); } };
})();
