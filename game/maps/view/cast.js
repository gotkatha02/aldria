// view/cast.js — ต่ออัศวิน (AldriaHeroes) กับมอน (AldriaMobs) เข้าตัววาดแบบเบาเครื่อง
//   มอนที่ยืนหรือเดินเก็บเป็นภาพขนาดจอ 16 จังหวะต่อรอบ (เครื่องช้า 8) แล้ววางพิกเซลต่อพิกเซล   ท่าอื่นกับตัวที่ติดสถานะวาดสด   มินิบอสกับบอสวาดสด เครื่องช้า (ระดับ 3 ขึ้นไป) จึงเก็บภาพ (แยกตามเฟสกับเลือดทุก 20%) และวาดท่าโจมตีเฟรมเว้นเฟรม
//   อัศวิน: จับเวลาวาดจริงของเครื่องนี้ มีการ์ดจอวาดใหม่ทุกเฟรม   ถ้าวาดครั้งละเกิน 4 ms วาดท่าใหม่ทุก 2 เฟรม เกิน 12 ms ทุก 3 เฟรม ตำแหน่งยังขยับทุกเฟรม
//   const cast = new AldriaMaps.Cast(R);
//   R.draw({ ..., player: (g, x, y, s) => cast.hero(g, hero, x, y, s), mob: (g, m, x, y, s, born) => cast.mob(g, m, m.view, x, y, s, born) });
(function (root) {
  const A = root.AldriaMaps;
  class Cast {
    constructor(R) { this.R = R; this.memo = null; this.me = {}; this.ms = this.rest = 0; }
    // v = ตัวมอนจาก set.make()   เกมเรียก v.update(dt) เอง
    mob(g, m, v, x, y, s, born) {
      const { R } = this; if (this.map !== R.map) { this.map = R.map; this.memo = new A.Memo(s); } else if (this.memo.scale !== s) this.memo = new A.Memo(s, this.memo); if (this.at !== R.time) { this.at = R.time; this.left = Math.min(40, Math.max(4, R.real * 300)); this.steps = R.quality < 3 ? 16 : 8; }      // เก็บภาพใหม่ไม่เกิน 30% ของเวลาต่อเฟรม เกินนี้วาดสดไปก่อน
      const big = v.kind === 'miniboss' || v.kind === 'boss';
      if ((v.clip === 'idle' || v.clip === 'walk') && (!big || R.quality > 2) && !(v.fl > 0) && !v.fx.length && !(born < 1)) {
        const f = (Math.floor(v.st.t / v.st.dur * this.steps) % this.steps + 0.5) / this.steps, id = v.name + v.size + v.elite + v.clip + f + '|' + v.view + '|' + v.flip + (big ? '|' + v.ph + '|' + Math.ceil(v.hpv * 5) : ''), old = this.memo.c.get(id) || this.left > 0 && this.memo.take(id, () => this.still(v, f, s)), im = old && old.soft ? this.crisp(id, old, () => this.still(v, f, s)) : old; if (im) { g.drawImage(im.img, x - im.X, y - im.Y); m.box = [Math.max(im.l, im.r), im.up, im.dn]; return; }
      }
      m.box = null; if (R.quality > 2 && v.r > 60) return this.rare(v.keep || (v.keep = {}), 2, (g, x, y) => v.draw(g, x, y, s), A.ROOM[v.kind], g, x, y, s); if (born < 1) g.globalAlpha = born; v.draw(g, x, y, s); g.globalAlpha = 1;
    }
    // ภาพที่ขยายมาตอนเพิ่มระดับภาพ วาดใหม่ให้คมทีละภาพตอนถูกใช้   ทำงาน 1 ส่วนพัก 10 ส่วน เครื่องช้าจึงไม่กระตุก
    crisp(id, im, make) { const t = performance.now(); if (t < this.rest || this.R.trial) return im; this.memo.c.set(id, im = make()); this.rest = performance.now() + (performance.now() - t) * 10; return im; }
    still(v, f, s) { const now = performance.now(), { st, time } = v, t = st.t, w = v.r * 3 + 40; st.t = f * st.dur; v.time = f; const im = A.bake(s, [-w, -v.h * 1.5 - 60, w, v.r * 0.5 + 36], g => v.draw(g, 0, 0, 1)); st.t = t; v.time = time; this.left -= performance.now() - now; return im; }
    hero(g, h, x, y, s) { const paint = (g, x, y) => { const t = performance.now(); h.draw(g, x, y, s); this.ms += (Math.min(40, performance.now() - t) - this.ms) * 0.1; }; if (this.ms < 4) paint(g, x, y); else this.rare(this.me, this.ms < 12 ? 2 : 3, paint, [190, 250, 85], g, x, y, s); }
    // วาดท่าใหม่ลงผ้าใบของตัวเองทุก n เฟรม แล้ววางผ้าใบนั้นทุกเฟรม   o = ที่เก็บของตัวนั้น, box = [ข้าง, บน, ล่าง] พิกเซลโลก
    rare(o, n, paint, box, g, x, y, s) {
      const cv = o.cv || (o.cv = document.createElement('canvas')), [w, up, dn] = box.map(v => Math.ceil(v * s)); if (cv.width !== w * 2 || cv.height !== up + dn) { cv.width = w * 2; cv.height = up + dn; o.n = 0; }
      if (o.n++ % n === 0) { const q = cv.getContext('2d'); q.clearRect(0, 0, w * 2, up + dn); paint(q, w, up); } g.drawImage(cv, x - w, y - up);
    }
  }
  A.Cast = Cast;
})(typeof self !== 'undefined' ? self : this);
