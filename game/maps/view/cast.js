// view/cast.js — ต่ออัศวิน (AldriaHeroes) กับมอน (AldriaMobs) เข้าตัววาดแบบเบาเครื่อง
//   มอนที่ยืนหรือเดินเก็บเป็นภาพขนาดจอ 16 จังหวะต่อรอบ (เครื่องช้า 8) แล้ววางพิกเซลต่อพิกเซล   ท่าอื่นกับตัวที่ติดสถานะวาดสด   มินิบอสกับบอสภาพใหญ่ เก็บเฉพาะเครื่องช้า
//   อัศวิน: เครื่องช้า (ระดับภาพ 3 ขึ้นไป) วาดตัวใหม่เฟรมเว้นเฟรม ตำแหน่งยังขยับทุกเฟรม
//   const cast = new AldriaMaps.Cast(R);
//   R.draw({ ..., player: (g, x, y, s) => cast.hero(g, hero, x, y, s), mob: (g, m, x, y, s, born) => cast.mob(g, m, m.view, x, y, s, born) });
(function (root) {
  const A = root.AldriaMaps;
  class Cast {
    constructor(R) { this.R = R; this.memo = null; this.cv = document.createElement('canvas'); this.n = 0; }
    // v = ตัวมอนจาก set.make()   เกมเรียก v.update(dt) เอง
    mob(g, m, v, x, y, s, born) {
      const { R } = this; if (this.map !== R.map) { this.map = R.map; this.memo = new A.Memo(s); } else if (this.memo.scale !== s) this.memo = new A.Memo(s, this.memo); if (this.at !== R.time) { this.at = R.time; this.left = Math.min(40, Math.max(4, R.real * 300)); this.steps = R.quality < 3 ? 16 : 8; }      // เก็บภาพใหม่ไม่เกิน 30% ของเวลาต่อเฟรม เกินนี้วาดสดไปก่อน
      if ((v.clip === 'idle' || v.clip === 'walk') && (v.kind === 'normal' || v.kind === 'elite' || R.quality > 2) && !(v.fl > 0) && !v.fx.length && !(born < 1)) {
        const f = (Math.floor(v.st.t / v.st.dur * this.steps) % this.steps + 0.5) / this.steps, id = v.name + v.size + v.elite + v.clip + f + '|' + v.view + '|' + v.flip, im = this.memo.c.get(id) || this.left > 0 && this.memo.take(id, () => this.still(v, f, s)); if (im) { g.drawImage(im.img, x - im.X, y - im.Y); m.box = [Math.max(im.l, im.r), im.up, im.dn]; return; }
      }
      m.box = null; if (born < 1) g.globalAlpha = born; v.draw(g, x, y, s); g.globalAlpha = 1;
    }
    still(v, f, s) { const now = performance.now(), { st, time } = v, t = st.t, w = v.r * 2.4 + 40; st.t = f * st.dur; v.time = f; const im = A.bake(s, [-w, -v.h * 1.5 - 60, w, 50], g => v.draw(g, 0, 0, 1)); st.t = t; v.time = time; this.left -= performance.now() - now; return im; }
    hero(g, h, x, y, s) {
      if (this.R.quality < 3) return h.draw(g, x, y, s); const { cv } = this, w = Math.ceil(190 * s), up = Math.ceil(250 * s), H = up + Math.ceil(60 * s); if (cv.width !== w * 2 || cv.height !== H) { cv.width = w * 2; cv.height = H; this.n = 0; }
      if (this.n++ % 2 === 0) { const q = cv.getContext('2d'); q.clearRect(0, 0, w * 2, H); h.draw(q, w, up, s); } g.drawImage(cv, x - w, y - up);
    }
  }
  A.Cast = Cast;
})(typeof self !== 'undefined' ? self : this);
