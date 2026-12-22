// art/kit.js — ปากกาการ์ตูน (เส้นขอบหนา สีแบน) และระบบชุดภาพ
// ชุดภาพของแต่ละดันลงทะเบียนด้วย AldriaMaps.artSet(เลขดัน, {...})  เปลี่ยนเป็นรูปจริงทีหลังด้วย AldriaMaps.useImages(เลขดัน, {...})
(function (root) {
  const A = root.AldriaMaps, K = A.K, HK = K * 0.5, LINE = '#21161f';
  const iso = (u, v, z) => [(u - v) * K, (u + v) * HK - (z || 0)];
  class Pen {
    constructor(g, rnd) { this.g = g; this.r = rnd || Math.random; this.line = LINE; this.lw = 4; g.lineJoin = g.lineCap = 'round'; }
    // solid = ข้ามสีโปร่ง (เงาบนพื้น) ตัววาดใช้ตอนวาดของนิ่งซ้ำทับตัวละคร เงาจะได้ไม่เข้มสองเท่า
    _end(fill, lw, line) { const g = this.g; if (this.solid && fill && fill.startsWith && fill.startsWith('rgba')) fill = null; if (fill) { g.fillStyle = fill; g.fill(); } const w = lw === undefined ? this.lw : lw; if (w) { g.lineWidth = w; g.strokeStyle = line || this.line; g.stroke(); } return this; }
    path(d, fill, lw, line) { const g = this.g, p = new Path2D(d); if (this.solid && fill && fill.startsWith && fill.startsWith('rgba')) fill = null; if (fill) { g.fillStyle = fill; g.fill(p); } const w = lw === undefined ? this.lw : lw; if (w) { g.lineWidth = w; g.strokeStyle = line || this.line; g.stroke(p); } return this; }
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
  // ตัดขอบโปร่งทิ้ง (กรอบที่เขียนไว้มักใหญ่กว่าภาพจริง) l r up dn = ภาพจริงยื่นจากจุดยึดไปแต่ละด้านกี่พิกเซลโลก
  let tmp = null;
  function bake(scale, box, draw, more) {
    let X = Math.round(-box[0] * scale), Y = Math.round(-box[1] * scale), w = Math.max(1, X + Math.ceil(box[2] * scale)), h = Math.max(1, Y + Math.ceil(box[3] * scale)); if (!tmp) { const c = document.createElement('canvas'); c.width = c.height = 64; tmp = c.getContext('2d', { willReadFrequently: true }); }
    const T = tmp.canvas; if (T.width < w || T.height < h) { T.width = Math.max(T.width, w); T.height = Math.max(T.height, h); } tmp.save(); tmp.setTransform(1, 0, 0, 1, 0, 0); tmp.clearRect(0, 0, w, h); tmp.setTransform(scale, 0, 0, scale, X, Y); draw(tmp); tmp.restore();
    const D = new Uint32Array(tmp.getImageData(0, 0, w, h).data.buffer); let y0 = 0, y1 = h, x0 = w, x1 = 0; const blank = y => { for (let i = y * w, e = i + w; i < e; i++) if (D[i]) return false; return true; }; while (y0 < y1 && blank(y0)) y0++; while (y1 > y0 && blank(y1 - 1)) y1--;
    for (let y = y0; y < y1; y++) { const o = y * w; let i = 0; while (i < x0 && !D[o + i]) i++; if (i < x0) x0 = i; i = w; while (i > x1 && !D[o + i - 1]) i--; if (i > x1) x1 = i; } if (x1 <= x0) { x0 = 0; x1 = y1 = 1; y0 = 0; }
    const cv = document.createElement('canvas'); cv.width = x1 - x0; cv.height = y1 - y0; cv.getContext('2d').drawImage(T, x0, y0, x1 - x0, y1 - y0, 0, 0, x1 - x0, y1 - y0); X -= x0; Y -= y0;
    // ชิ้นใหญ่: ขอบบนล่างของเนื้อภาพ 24 แถบ ใช้เช็กว่าบังตัวละครจริงไหม (ตึกเฉียงมีมุมว่างเยอะ)
    let cols = null; if (cv.width > 150 * scale) { cols = []; for (let k = 0; k < 24; k++) { let a = h, b = 0; for (let x = x0 + Math.floor(k * cv.width / 24), e = x0 + Math.floor((k + 1) * cv.width / 24); x < e; x += 3) { let y = y0; while (y < a && !D[y * w + x]) y++; if (y < a) a = y; y = y1; while (y > b && !D[(y - 1) * w + x]) y--; if (y > b) b = y; } cols.push([(a - y0) / scale, (b - y0) / scale]); } }
    return Object.assign({ img: cv, X, Y, cols, l: X / scale, r: (cv.width - X) / scale, up: Y / scale, dn: (cv.height - Y) / scale, ax: -box[0], ay: -box[1], w: box[2] - box[0], h: box[3] - box[1] }, more);
  }
  // คลังภาพที่จำไว้   เปลี่ยนขนาด (old = คลังเดิม): ใช้ภาพเดิมย่อขยายไปก่อน เกมจะได้ไม่ค้างรอวาดใหม่ แล้วเรียก sharpen() วาดให้คมทีละชิ้น
  class Memo {
    constructor(scale, old) { this.scale = scale; this.c = new Map(); this.old = old && old.c; this.k = old ? scale / old.scale : 1; this.soft = []; }
    take(id, make) { let s = this.c.get(id); if (s) return s; const o = this.old && this.old.get(id); if (o && o.img) { s = stretch(o, this.k); s.soft = this.k > 1 || !!o.soft; if (s.soft) this.soft.push([s, make]); } else s = make(); this.c.set(id, s); return s; }
    sharpen() { const q = this.soft.pop(); if (q) Object.assign(q[0], q[1](), { soft: false }); return !!q; }
  }
  // จุดยึดลงพิกเซลพอดีเหมือนเดิม
  function stretch(o, k) { const X = Math.ceil(o.X * k), Y = Math.ceil(o.Y * k), cv = document.createElement('canvas'), w = o.img.width, h = o.img.height; cv.width = Math.max(1, X + Math.ceil((w - o.X) * k)); cv.height = Math.max(1, Y + Math.ceil((h - o.Y) * k)); cv.getContext('2d').drawImage(o.img, X - o.X * k, Y - o.Y * k, w * k, h * k); return Object.assign({}, o, { img: cv, X, Y }); }
  class Sprites extends Memo {
    constructor(d, scale, old) { super(scale, old); this.d = d; this.set = ART[d]; }
    // key = ชื่อภาพ, n = แบบที่เท่าไร, m = รูปแบบการต่อ (กำแพง รั้ว) หรือสถานะ (จุด), solid = ไม่เอาเงา
    get(key, n, m, solid) {
      const im = IMAGES[this.d]; let real = im && (im[key + ':' + m] || im[key]), def = null; if (real) { n = Array.isArray(real) ? n % real.length : 0; if (Array.isArray(real)) real = real[n]; } else { def = this.set.sprites[key] || COMMON[key]; if (!def) return null; n = def.n ? n % def.n : 0; }
      return this.take(key + '|' + n + '|' + (m || 0) + (solid ? '|s' : ''), () => real ? bake(this.scale, [-real.ax, -real.ay, real.w - real.ax, real.h - real.ay], g => g.drawImage(real.img, -real.ax, -real.ay, real.w, real.h), { light: real.light })
        : bake(this.scale, def.box, g => { const p = new Pen(g, A.mulberry32(A.hash(key, n, this.d))); p.solid = solid; def.draw(p, m || 0, n); }, { light: def.light, sway: def.sway, live: def.live, cast: def.cast, glowY: def.glowY, glowR: def.glowR }));
    }
  }
  const COMMON = {};
  const common = o => Object.assign(COMMON, o);
  Object.assign(A, { Pen, iso, wall, face, bricks, bake, stretch, ART, IMAGES, artSet, useImages, Memo, Sprites, COMMON, common, LINE });
})(typeof self !== 'undefined' ? self : this);
