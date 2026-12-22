// list.js — ไฟล์ที่หลับอยู่ในหน้าเกม (AldriaFiles): โค้ดของแต่ละโซน ภาพมอน และระบบใหญ่ที่ยังไม่ต้องใช้ตอนเปิดเกม (data-nap ใน index.dev.html)
//   ไฟล์เกมที่ประกอบแล้ว: โค้ดนอนอยู่ในหน้าเป็นข้อความ ปลุกเมื่อผู้เล่นเดินเข้าใกล้หรือเมื่อจะใช้ เปิดเกมจึงเร็วเท่าเดิมไม่ว่ามีกี่โซน
//   หน้า index.dev.html: โหลดทุกไฟล์ตอนเปิด รายชื่อมาจาก world/play/files.js ที่ python3 game/tools/assemble.py เขียนให้ (ยังไม่ได้รัน = ลองชื่อมาตรฐาน)
//   AldriaFiles.need(5)      ปลุกโซน 5 ทั้งหมดเดี๋ยวนี้        need('map')   ปลุกระบบแผนที่โลก
//   AldriaFiles.step(5)      ปลุกทีละไฟล์ คืน false เมื่อครบ       AldriaFiles.text(5)   [[ชื่อไฟล์, โค้ด], ...]
(function () {
  const F = window.ALDRIA_WORLD_FILES || {}, awake = new Set(); let L = null;
  const guess = { mobs: W => W.ZONES.filter(z => z.n).map(z => `world/mobs/art_${z.id}.js`), zones: W => W.ZONES.flatMap(z => ['art', ...(z.n ? ['map_f1', 'map_town', 'map_f2'] : ['map_city'])].map(f => `world/zones/${z.dir}/${f}.js`)) };
  // ทุกไฟล์ที่หลับอยู่ในหน้านี้ แยกตามโซน   แมพที่มีจริงดูจากชื่อไฟล์ map_f1.js = z05_f1
  const list = () => { if (L) return L; L = { by: {}, maps: new Set() }; for (const s of document.querySelectorAll('script[data-nap][data-src]')) { const k = s.dataset.nap, z = isNaN(k) ? k : +k, f = s.dataset.src, m = /zones\/.*\/map_(\w+)\.js$/.exec(f); (L.by[z] = L.by[z] || []).push([f, s]); if (m) L.maps.add('z' + String(z).padStart(2, '0') + '_' + m[1]); } return L; };
  const wake = ([f, s]) => { awake.add(f); const e = document.createElement('script'); e.textContent = s.textContent; document.head.append(e); e.remove(); const M = window.AldriaMobs; if (/mobs\/art_/.test(f) && M) for (const n in M.DEFS) M.DEFS[n].name = n; };      // ภาพมอนที่ตื่นทีหลังยังไม่มีใครติดชื่อให้
  window.AldriaFiles = {
    write(k) { for (const f of F[k] || guess[k](window.AldriaWorld)) document.write(`<script src="${f}"><\/script>`); },
    has: id => list().maps.has(id), awake: z => !(list().by[z] || []).some(q => !awake.has(q[0])),
    step(z) { const q = (list().by[z] || []).find(q => !awake.has(q[0])); if (!q) return false; try { wake(q); } catch (e) { console.error(q[0], e); } return true; },
    need(z) { while (this.step(z)); }, text: z => (list().by[z] || []).map(([f, s]) => [f, s.textContent]),
  };
})();
