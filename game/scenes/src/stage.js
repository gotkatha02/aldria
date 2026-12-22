// stage.js — เวที: วาดแมพด้วย MapRenderer แล้ววางตัวละครทับ โดยกล้องของฉากเป็นอิสระจากตัวผู้เล่น
// ถ้าเกมส่ง renderer ของตัวเองมา ฉากใช้ตัวนั้น (ภาพต่อเนื่องกับตอนเล่น)  ถ้าไม่ส่ง เวทีสร้างเอง
(function (root) {
  const A = root.AldriaScenes = root.AldriaScenes || {}, { cl } = A.U;
  class Stage {
    // o: { ctx, map, renderer, fog, dpr, crisp }  crisp = ซูมสูงสุดที่ฉากจะใช้ พื้นจะคมถึงระดับนั้น
    constructor(o) {
      this.g = o.ctx; this.cv = o.ctx.canvas; this.map = o.map; this.o = o; this.own = !o.renderer; this.R = o.renderer; this.size();
      if (this.own) { const M = root.AldriaMaps; this.R = new M.MapRenderer(document.createElement('canvas')); this.R.auto = false; this.fog = o.fog || new M.Fog(o.map); if (!o.fog) this.fog.all(); this.R.setMap(o.map, this.fog); this.fit(); this.fresh = true; } else this.fog = this.R.fog;
    }
    size() { const c = this.cv; this.W = c.width; this.H = c.height; this.d = this.R && !this.own ? this.R.dpr : this.o.dpr || (c.clientWidth ? c.width / c.clientWidth : 1); this.w = this.W / this.d; this.h = this.H / this.d; }
    fit() { const C = root.AldriaMaps.CONFIG, q = this.o.crisp || 1; this.R.resize(this.w * q, this.h * q, this.d); this.q = q; this.sw = this.W; this.sh = this.H; this.base = Math.max(Math.min(this.w, this.h) / C.VIEW_MIN, Math.max(this.w, this.h) / C.VIEW_MAX) * (this.map.floor === 'boss' ? C.BOSS_ZOOM : 1); }
    begin() { this.size(); if (this.own) { if (this.W !== this.sw || this.H !== this.sh) this.fit(); } else this.base = this.R.zoom; }
    zoom(z) { return this.own ? Math.max(this.base * z, this.R.zoom / this.q) : this.base * Math.max(1, z); }
    // กล้องอยู่กลางจอที่ (x, y) หน่วยจอโลก  light = จุดที่สว่างในดันมืด หน่วยโลก
    ground(cam, light, dt) {
      const { R, g, map } = this, k = this.k = this.zoom(cam.z) * this.d; this.x = cam.x; this.y = cam.y; const lx = light.x, ly = light.y;
      // ตัววาดดึงกล้องเข้าหาผู้เล่นทุกเฟรม ตั้งค่าเผื่อไว้ก่อนให้หลังดึงแล้วพอดีกับที่ฉากต้องการ
      const f = 1 - Math.exp(-dt * 9), un = (want, to) => (want - to * f) / (1 - f); R.cam.x = un(cam.x, lx); R.cam.y = un(cam.y, ly * 0.5 - 30); R.cam.set = true;
      const was = map.monsters.map(m => m.dead), rg = R.g, el = rg.ellipse; for (const m of map.monsters) m.dead = true;      // มอนและตัวเอก ฉากเป็นคนวาด
      rg.ellipse = function (x, y, a, b, r, s, e) { if (a !== 27 || b !== 12) el.call(this, x, y, a, b, r, s, e); };            // เงาใต้เท้าผู้เล่นที่ตัววาดใส่ให้เอง ไม่เอา เพราะฉากไม่ได้วางตัวไว้ตรงนั้น
      try { R.draw({ x: lx, y: ly, dt: this.fresh ? 1 : dt, real: 0.016, size: 0, busy: true, player() {}, mob: () => true, things: [] }); } finally { delete rg.ellipse; map.monsters.forEach((m, i) => { m.dead = was[i]; }); }
      if (this.fresh) { this.fresh = false; return this.ground(cam, light, dt); }
      const c = R.cv, s = R.s / k, w = this.W * s, h = this.H * s; g.setTransform(1, 0, 0, 1, 0, 0); if (c !== this.cv || Math.abs(s - 1) > 1e-4) { g.imageSmoothingEnabled = true; g.globalAlpha = 1; g.globalCompositeOperation = c === this.cv ? 'copy' : 'source-over'; g.drawImage(c, (c.width - w) / 2, (c.height - h) / 2, w, h, 0, 0, this.W, this.H); g.globalCompositeOperation = 'source-over'; }
    }
    sx(x) { return this.W / 2 + (x - this.x) * this.k; }
    sy(y, z) { return this.H / 2 + (y * 0.5 - (z || 0) - this.y) * this.k; }
    // ตั้งพิกัดให้ (0, 0) = จุดบนพื้นโลก (x, y) หน่วยโลก
    at(x, y, fn) { const g = this.g; g.save(); g.setTransform(this.k, 0, 0, this.k, this.sx(x), this.sy(y)); g.lineJoin = g.lineCap = 'round'; fn(g); g.restore(); }
    // ตัวละคร { hero | mob | draw, x, y, z, a, shade }  เรียงหน้าหลังตาม y
    actors(list) {
      const g = this.g, k = this.k; for (const e of list.slice().sort((a, b) => a.y - b.y)) { const a = e.a === undefined ? 1 : e.a; if (a <= 0.01) continue; const X = this.sx(e.x), Y = this.sy(e.y), Z = this.sy(e.y, e.z); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a;
        if (e.hero) { g.fillStyle = 'rgba(25,12,30,.36)'; g.beginPath(); g.ellipse(X, Y, 27 * k, 12 * k, 0, 0, 7); g.fill(); e.hero.draw(g, X, Z, k); } else if (e.mob) e.mob.draw(g, X, Z, k); else e.draw(g, X, Z, k); g.restore(); }
    }
    get view() { const z = this.base * this.d; return { w: this.W / z, h: this.H / z }; }
  }
  A.Stage = Stage;
})(typeof self !== 'undefined' ? self : globalThis);
