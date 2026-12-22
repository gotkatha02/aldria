// plug.js — ให้ทั้งเกมใช้ตัวเอกลายเส้น: ทุกที่ที่สร้างอัศวินด้วย AldriaHeroes.Hero, create หรือ load ได้ตัวใหม่ทันทีโดยไม่ต้องแก้ทีละหน้า
// โหลดต่อจาก hero.js ในเกมจริงเท่านั้น (หน้าทดลองและเทสต์ไม่โหลด)   ตัวเดิมอยู่ที่ AldriaHeroes.Base ใช้ปั้นไอคอนไอเท็มและตอนขี่สัตว์
(function (root) {
  const L = root.AldriaHeroLine, H = root.AldriaHeroes; if (!L || !L.Hero || H.Base) return; H.Base = H.Hero; H.Hero = L.Hero; H.create = L.create; H.load = L.load;
})(typeof self !== 'undefined' ? self : globalThis);
