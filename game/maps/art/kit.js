// art/kit.js — ปากกาการ์ตูน (เส้นขอบหนา สีแบน) และระบบชุดภาพ
// ชุดภาพของแต่ละดันลงทะเบียนด้วย AldriaMaps.artSet(เลขดัน, {...})  เปลี่ยนเป็นรูปจริงทีหลังด้วย AldriaMaps.useImages(เลขดัน, {...})
(function (root) {
  const A = root.AldriaMaps, K = A.K, HK = K * 0.5, LINE = '#21161f';
  const iso = (u, v, z) => [(u - v) * K, (u + v) * HK - (z || 0)];
  class Pen {
    constructor(g, rnd) { this.g = g; this.r = rnd || Math.random; this.line = LINE; this.lw = 4; g.lineJoin = g.lineCap = 'round'; }
    // solid = ข้ามสีโปร่ง (เงาบนพื้น) ตัววาดใช้ตอนวาดของนิ่งซ้ำทับตัวละคร เงาจะได้ไม่เข้มสองเท่า
    _end(fill, lw, line) { const g = this.g; if (this.solid && fill && fill.startsWith('rgba')) fill = null; if (fill) { g.fillStyle = fill; g.fill(); } const w = lw === undefined ? this.lw : lw; if (w) { g.lineWidth = w; g.strokeStyle = line || this.line; g.stroke(); } return this; }
    path(d, fill, lw, line) { const g = this.g, p = new Path2D(d); if (this.solid && fill && fill.startsWith('rgba')) fill = null; if (fill) { g.fillStyle = fill; g.fill(p); } const w = lw === undefined ? this.lw : lw; if (w) { g.lineWidth = w; g.strokeStyle = line || this.line; g.stroke(p); } return this; }
    poly(pts, fill, lw, line) { const g = this.g; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); return this._end(fill, lw, line); }
    seg(pts, lw, line) { const g = this.g; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); return this._end(null, lw, line); }
    ell(x, y, rx, ry, fill, lw, line, rot) { const g = this.g; g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, 7); return this._end(fill, lw, line); }
    dot(x, y, r, fill, lw, line) { return this.ell(x, y, r, r, fill, lw, line); }
    shadow(rx, ry, x, y) { return this.ell(x || 0, y || 0, rx, ry || rx / 2, 'rgba(25,12,30,.32)', 0); }
    // กล่องไอโซจากมุม (u0,v0) ถึง (u1,v1) สูง z0..z1  c = [บน, ซ้าย, ขวา]
    box(u0, v0, u1, v1, z0, z1, c, lw) {
      this.poly([iso(u0, v1, z1), iso(u1, v1, z1), iso(u1, v1, z0), iso(u0, v1, z0)], c[1], lw); this.poly([iso(u1, v0, z1), iso(u1, v1, z1), iso(u1, v1, z0), iso(u1, v0, z0)], c[2], lw);
      return this.poly([iso(u0, v0, z1), iso(u1, v0, z1), iso(u1, v1, z1), iso(u0, v1, z1)], c[0], lw);
    }
    quad(a, b, c, d, fill, lw, line) { return this.poly([iso(...a), iso(...b), iso(...c), iso(...d)], fill, lw, line); }
    line3(pts, lw, line) { return this.seg(pts.map(p => iso(...p)), lw, line); }
    at(x, y, s, fn, rot) { const g = this.g; g.save(); g.translate(x, y); if (rot) g.rotate(rot); if (s) Array.isArray(s) ? g.scale(s[0], s[1]) : g.scale(s, s); fn(this); g.restore(); return this; }
    rr(a, b) { return a + this.r() * (b - a); }
    clip(pts, fn) { const g = this.g; g.save(); g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.clip(); fn(this); g.restore(); return this; }
  }
  // กำแพงหนึ่งช่อง  m บิต: 1 = ด้านขวาล่างติดกำแพง, 2 = ด้านซ้ายล่างติด, 4 = ซ้ายบนติด, 8 = ขวาบนติด
  // c = { top, left, right, H, lw }  deco(pen, 'L'|'R') วาดลายบนหน้ากำแพงก่อนตีเส้นขอบ
  function wall(p, m, c, deco, topDeco) {
    const H = c.H, h = 0.5, e = 0.012, L = [iso(-h - e, h, H), iso(h, h, H), iso(h, h, 0), iso(-h - e, h, 0)], R = [iso(h, -h - e, H), iso(h, h, H), iso(h, h, 0), iso(h, -h - e, 0)], T = [iso(-h - e, -h - e, H), iso(h + e, -h - e, H), iso(h + e, h + e, H), iso(-h - e, h + e, H)];
    if (!(m & 2)) { p.poly(L, c.left, 0); if (deco) p.clip(L, () => deco(p, 'L')); } if (!(m & 1)) { p.poly(R, c.right, 0); if (deco) p.clip(R, () => deco(p, 'R')); }
    p.poly(T, c.top, 0); if (topDeco) p.clip(T, () => topDeco(p)); const s = (a, b, w) => p.seg([a, b], w || c.lw || 4);
    if (!(m & 8)) s(iso(-h, -h, H), iso(h, -h, H)); if (!(m & 4)) s(iso(-h, -h, H), iso(-h, h, H));
    if (!(m & 2)) { s(iso(-h, h, H), iso(h, h, H)); s(iso(-h, h, 0), iso(h, h, 0)); if (!(m & 4)) s(iso(-h, h, H), iso(-h, h, 0)); }
    if (!(m & 1)) { s(iso(h, -h, H), iso(h, h, H)); s(iso(h, -h, 0), iso(h, h, 0)); if (!(m & 8)) s(iso(h, -h, H), iso(h, -h, 0)); }
    if (!(m & 3)) s(iso(h, h, H), iso(h, h, 0)); else if (!(m & 2) || !(m & 1)) { /* มุมต่อกับช่องข้างๆ ไม่ต้องตีเส้น */ }
  }
  // จุดบนหน้ากำแพง: f 0..1 ตามแนวนอน, z ความสูง
  const face = (side, f, z) => side === 'L' ? iso(f - 0.5, 0.5, z) : iso(0.5, 0.5 - f, z);
  function bricks(p, side, H, rows, col, lw) { for (let r = 1; r < rows; r++) p.seg([face(side, 0, H * r / rows), face(side, 1, H * r / rows)], lw || 2, col); for (let r = 0; r < rows; r++) for (const f of r % 2 ? [0.5] : [0, 1]) p.seg([face(side, f, H * r / rows), face(side, f, H * (r + 1) / rows)], lw || 2, col); }

  const ART = {}, IMAGES = {};
  const artSet = (d, s) => { ART[d] = s; };
  // รูปจริงแทนโค้ดวาด: { 'wall': {img, ax, ay, w, h}, 'wall:5': ..., 'barn': [..หลายแบบ..] }  หน่วย w h ax ay เป็นพิกเซลโลก จุดยึด = กลางช่องบนพื้น
  const useImages = (d, map) => { IMAGES[d] = Object.assign(IMAGES[d] || {}, map); };
  // ภาพหนึ่งชิ้นที่ขนาดจอแล้ว: วางที่ (จุดบนจอ - X, - Y) แบบพิกเซลต่อพิกเซล ไม่ต้องย่อขยาย
  function bake(scale, box, draw, more) { const X = Math.round(-box[0] * scale), Y = Math.round(-box[1] * scale), cv = document.createElement('canvas'); cv.width = Math.max(1, X + Math.ceil(box[2] * scale)); cv.height = Math.max(1, Y + Math.ceil(box[3] * scale)); const g = cv.getContext('2d'); g.setTransform(scale, 0, 0, scale, X, Y); draw(g); return Object.assign({ img: cv, X, Y, ax: -box[0], ay: -box[1], w: box[2] - box[0], h: box[3] - box[1] }, more); }
  class Sprites {
    constructor(d, scale) { this.d = d; this.set = ART[d]; this.scale = scale; this.c = new Map(); }
    // key = ชื่อภาพ, n = แบบที่เท่าไร, m = รูปแบบการต่อ (กำแพง รั้ว) หรือสถานะ (จุด), solid = ไม่เอาเงา
    get(key, n, m, solid) {
      const im = IMAGES[this.d]; let real = im && (im[key + ':' + m] || im[key]), def = null; if (real) { n = Array.isArray(real) ? n % real.length : 0; if (Array.isArray(real)) real = real[n]; } else { def = this.set.sprites[key] || COMMON[key]; if (!def) return null; n = def.n ? n % def.n : 0; }
      const id = key + '|' + n + '|' + (m || 0) + (solid ? '|s' : ''); let s = this.c.get(id); if (s) return s;
      if (real) s = bake(this.scale, [-real.ax, -real.ay, real.w - real.ax, real.h - real.ay], g => g.drawImage(real.img, -real.ax, -real.ay, real.w, real.h), { light: real.light });
      else s = bake(this.scale, def.box, g => { const p = new Pen(g, A.mulberry32(A.hash(key, n, this.d))); p.solid = solid; def.draw(p, m || 0, n); }, { light: def.light, sway: def.sway, live: def.live });
      this.c.set(id, s); return s;
    }
  }
  const COMMON = {};
  const common = o => Object.assign(COMMON, o);
  Object.assign(A, { Pen, iso, wall, face, bricks, bake, ART, IMAGES, artSet, useImages, Sprites, COMMON, common, LINE });
})(typeof self !== 'undefined' ? self : this);
