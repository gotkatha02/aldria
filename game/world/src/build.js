// build.js — ตัวสร้างแมพโลกเปิด ไม่แตะ DOM   วางของด้วยพิกัดแบบแผนที่: x = ไปทางตะวันออก, y = ลงทางใต้ หน่วย "ก้าว" (64 พิกเซลโลก ราวครึ่งตัวคน)
//   const M = AldriaWorld.map('z01_f1', { zone: 1, name: 'ทุ่งกังหันลม', size: [180, 150], seed: 7, lv: [1, 4] });
//   M.border('forest', 7).road([[90, 150], [88, 100], [40, 60]], 4).river(...).cliff(...).put('windmill', 60, 40) ...; module.exports = M.done();
// ได้แมพรูปแบบเดียวกับ AldriaMaps.generate() ทุกช่อง เดิน หาเส้นทาง มอน และตัววาดของเกมจึงใช้ได้เลย   เส้นโค้งทั้งหมดเก็บไว้ใน map.land ให้ตัววาดพื้นวาดเรียบ
(function (root) {
  const node = typeof module !== 'undefined' && module.exports, A = node ? require('../../maps/src') : root.AldriaMaps; if (node) { require('./atlas.js'); require('./mobs.js'); require('../mobs/roster.js'); } const { T, K, CONFIG, isWalk, toWorld, toGrid, hash, mulberry32 } = A, S = 64, R2 = Math.SQRT1_2;
  const W = root.AldriaWorld = root.AldriaWorld || {}; W.maps = W.maps || {}; W.STEP = S; W.FACE = 128;      // FACE = ความสูงหน้าผามาตรฐาน (พิกเซลจอ)

  // ---------------- เส้นและรูปทรง (หน่วยก้าว)
  const lerp = (a, b, t) => a + (b - a) * t, dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  // นอยส์นุ่ม -1..1 ค่าเดิมทุกครั้ง
  const h1 = (i, s) => h2(i, 77, s) * 2 - 1, wave = (t, s) => { const i = Math.floor(t), f = t - i, q = f * f * (3 - 2 * f); return lerp(h1(i, s), h1(i + 1, s), q); };
  const h2 = (x, y, s) => { let h = Math.imul(x | 0, 0x27d4eb2d) ^ Math.imul(y | 0, 0x165667b1) ^ Math.imul(s | 0, 0x9e3779b1); h = Math.imul(h ^ (h >>> 15), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const noise = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g); return lerp(lerp(h2(i, j, s), h2(i + 1, j, s), a), lerp(h2(i, j + 1, s), h2(i + 1, j + 1, s), a), b); };
  // เส้นโค้งผ่านทุกจุด (Catmull-Rom) แบ่งถี่ราว 1 ก้าว
  function curve(P, closed, step) {
    if (P.length < 3 && !closed) { const n = Math.max(1, Math.round(dist(P[0], P[1]) / (step || 1))); return Array.from({ length: n + 1 }, (_, i) => [lerp(P[0][0], P[1][0], i / n), lerp(P[0][1], P[1][1], i / n)]); }
    const n = P.length, at = i => closed ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))], out = []; for (let i = 0; i < (closed ? n : n - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), k = Math.max(1, Math.round(dist(b, c) / (step || 1))); for (let j = 0; j < k; j++) { const t = j / k, q = t * t, r = q * t; out.push([0, 1].map(m => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * q + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * r))); } } if (!closed) out.push(P[n - 1].slice()); return out;
  }
  // ขอบไม่เรียบแบบมือวาด: ขยับตามแนวตั้งฉากด้วยนอยส์
  const rough = (P, closed, amp, s, freq) => { let d = 0; const n = P.length; return P.map((p, i) => { const a = P[closed ? (i - 1 + n) % n : Math.max(0, i - 1)], b = P[closed ? (i + 1) % n : Math.min(n - 1, i + 1)], l = dist(a, b) || 1; if (i) d += dist(P[i - 1], p); const end = closed ? 1 : Math.min(1, Math.min(i, n - 1 - i) / 3), k = (wave(d * (freq || 0.45), s) + wave(d * (freq || 0.45) * 2.3, s + 9) * 0.45) * amp * end; return [p[0] - (b[1] - a[1]) / l * k, p[1] + (b[0] - a[0]) / l * k]; }); };
  const inside = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  const box = P => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of P) { if (x < a) a = x; if (y < b) b = y; if (x > c) c = x; if (y > d) d = y; } return [a, b, c, d]; };
  const toSeg = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dy * t); };
  // รูปทรง: รายการจุด (โค้งมน), { poly: รายการจุด } มุมคม, { c: [x, y], r: รัศมี หรือ [rx, ry] } วงรี, { box: [x0, y0, x1, y1] }
  function shape(q, amp, s) {
    if (Array.isArray(q)) return rough(curve(q, true), true, amp === undefined ? 0.5 : amp, s || 1); if (q.box) { const [a, b, c, d] = q.box; return [[a, b], [c, b], [c, d], [a, d]]; } if (q.poly) return q.poly;
    const [rx, ry] = Array.isArray(q.r) ? q.r : [q.r, q.r], n = Math.max(12, Math.round((rx + ry) * 2.4)); return rough(Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [q.c[0] + Math.cos(a) * rx, q.c[1] + Math.sin(a) * ry]; }), true, amp === undefined ? Math.min(rx, ry) * 0.12 : amp, s || 1, q.freq || 0.3);
  }
  // แถบกว้าง w ตามเส้น (คืนรูปปิด)
  function ribbon(P, w, amp, s) { const L = [], R = [], n = P.length; let d = 0; for (let i = 0; i < n; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], l = dist(a, b) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; if (i) d += dist(P[i - 1], P[i]); const wd = (Array.isArray(w) ? lerp(w[0], w[1], i / (n - 1)) : w) / 2, k = amp || 0; L.push([P[i][0] - nx * (wd + wave(d * 0.5, s) * k), P[i][1] - ny * (wd + wave(d * 0.5, s) * k)]); R.push([P[i][0] + nx * (wd + wave(d * 0.5, s + 5) * k), P[i][1] + ny * (wd + wave(d * 0.5, s + 5) * k)]); } return L.concat(R.reverse()); }

  class WorldMap {
    constructor(id, o) {
      const I = W.MAPS && W.MAPS[id]; this.id = id; this.o = Object.assign({ size: [160, 130], seed: 1, lv: [1, 1], base: 'grass' }, I && { zone: I.zone, name: I.name, lv: I.lv, size: I.size, safe: I.kind === 'town' }, o); const [w, h] = this.o.size; this.w = w; this.h = h; this.rng = mulberry32(hash(id, this.o.seed)); this.s = hash(id) % 997;
      this.n = Math.ceil((w + h) * R2) + 8; this.off = [4, Math.ceil(w * R2) + 4]; const n = this.n * this.n; this.t = new Uint8Array(n).fill(T.VOID); this.kind = new Uint8Array(n); this.keep = new Uint8Array(n); this.open = new Uint8Array(n);      // open = แปลงดอกไม้ แปลงผัก เดินได้แต่ห้ามสุ่มของทับ (area(..., { open: true }))    keep = ถนน สะพาน บันได ลาน ของที่สุ่มวางห้ามทับ
      this.land = { w, h, base: this.o.base, areas: [], roads: [], waters: [], cliffs: [], stairs: [], bridges: [], decals: [], falls: [], lines: [] }; this.objects = []; this.props = []; this.spots = []; this.npcs = []; this.warps = []; this.spawns = []; this.lights = [];
      this.each({ box: [0, 0, w, h] }, c => { this.t[c] = T.FLOOR; });
    }
    // พิกัดแผนที่ <-> ช่อง
    uv(x, y) { return [(x + y) * R2 + this.off[0], (y - x) * R2 + this.off[1]]; }
    xy(u, v) { const a = (u - this.off[0]) / R2, b = (v - this.off[1]) / R2; return [(a - b) / 2, (a + b) / 2]; }
    cell(x, y) { const [u, v] = this.uv(x, y), a = Math.floor(u), b = Math.floor(v); return a < 0 || b < 0 || a >= this.n || b >= this.n ? -1 : b * this.n + a; }
    pt(x, y) { const [u, v] = this.uv(x, y), q = toWorld(u, v); return { u, v, x: q.x, y: q.y }; }
    get(x, y) { const c = this.cell(x, y); return c < 0 ? T.VOID : this.t[c]; }
    free(x, y) { return isWalk(this.get(x, y)); }
    road_(x, y) { const c = this.cell(x, y); return c >= 0 && this.keep[c] > 0; }
    // เรียก fn(ช่อง, x, y) ทุกช่องที่กลางช่องอยู่ในรูปทรง   grow = ขยายออกกี่ก้าว
    each(q, fn, grow) { const P = Array.isArray(q) && Array.isArray(q[0]) ? q : shape(q, 0), [x0, y0, x1, y1] = box(P), g = grow || 0, a = [this.uv(x0 - g, y0 - g), this.uv(x1 + g, y0 - g), this.uv(x0 - g, y1 + g), this.uv(x1 + g, y1 + g)], u0 = Math.max(0, Math.floor(Math.min(...a.map(p => p[0])))), u1 = Math.min(this.n - 1, Math.ceil(Math.max(...a.map(p => p[0])))), v0 = Math.max(0, Math.floor(Math.min(...a.map(p => p[1])))), v1 = Math.min(this.n - 1, Math.ceil(Math.max(...a.map(p => p[1]))));
      for (let v = v0; v <= v1; v++) for (let u = u0; u <= u1; u++) { const [x, y] = this.xy(u + 0.5, v + 0.5); if (x < x0 - g || y < y0 - g || x > x1 + g || y > y1 + g || x < 0 || y < 0 || x > this.w || y > this.h) continue; if (inside(P, x, y) || (g && P.some((p, i) => toSeg([x, y], p, P[(i + 1) % P.length]) < g))) fn(v * this.n + u, x, y); } return this; }
    along(P, r, fn) { const [x0, y0, x1, y1] = box(P); return this.each({ box: [x0 - r, y0 - r, x1 + r, y1 + r] }, (c, x, y) => { for (let i = 0; i + 1 < P.length; i++) if (toSeg([x, y], P[i], P[i + 1]) <= r) return fn(c, x, y); }); }
    block(c, t) { if (!this.keep[c]) this.t[c] = t || T.PILLAR; }

    // ---------------- พื้น
    // แต้มพื้นชนิด kind (ชื่อหรือเลขใน lands ของชุดภาพ)  ไม่มีผลกับการเดิน
    area(kind, q, o) { const P = shape(q, o && o.rough, this.s + this.land.areas.length * 7); const a = Object.assign({ kind, P }, o); this.land.areas.push(a); if (a.open) this.each(P, c => { this.open[c] = 1; }); return this; }
    // ถนน   o.kind = ชนิดพื้นของถนน (ค่าเริ่ม 'road')
    road(P, w, o) { const C = curve(P, false, 0.8), k = this.land.roads.length; w = w || 3; this.land.roads.push(Object.assign({ kind: 'road', C, w, P: ribbon(C, w, o && o.rough !== undefined ? o.rough : 0.22, this.s + k * 11) }, o)); this.along(C, w / 2 + 0.6, c => { this.keep[c] = 1; if (this.t[c] === T.PILLAR) this.t[c] = T.FLOOR; }); return this; }
    // ลานปูพื้น (จัตุรัส ท่าเรือ)
    plaza(q, o) { const P = shape(q, o && o.rough !== undefined ? o.rough : 0.15, this.s + 3 + this.land.roads.length); this.land.roads.push(Object.assign({ kind: 'plaza', P, plaza: true }, o)); this.each(P, c => { this.keep[c] = 1; if (this.t[c] === T.PILLAR) this.t[c] = T.FLOOR; }); return this; }
    water(q, o) { const P = shape(q, o && o.rough, this.s + 40 + this.land.waters.length * 13); this.land.waters.push(Object.assign({ kind: 'water', P }, o)); if (!(o && o.wade)) this.each(P, c => { if (this.t[c] !== T.BRIDGE) this.t[c] = T.LIQUID; }); return this; }
    river(P, w, o) { const C = curve(P, false, 0.8), Q = ribbon(C, w || 7, 0.5, this.s + 60 + this.land.waters.length * 13); this.land.waters.push(Object.assign({ kind: 'water', P: Q, C, w }, o)); if (!(o && o.wade)) this.each(Q, c => { if (this.t[c] !== T.BRIDGE) this.t[c] = T.LIQUID; }); return this; }
    // หน้าผา: เดินตามเส้น ซ้ายมือคือที่สูง (เส้นจากซ้ายไปขวา = ที่สูงอยู่บนจอ เห็นหน้าผาเต็มๆ)   o.h = สูงกี่เท่าของมาตรฐาน
    cliff(P, o) { const h = (o && o.h || 1) * W.FACE, C = rough(curve(P, false, 0.5), false, o && o.rough !== undefined ? o.rough : 0.35, this.s + 80 + this.land.cliffs.length * 17, 0.35), f = { C, h, deep: h / 32 }; this.land.cliffs.push(Object.assign(f, o, { h }));
      const D = f.deep; this.each({ box: [box(C)[0] - 1, box(C)[1] - 1, box(C)[2] + 1, box(C)[3] + D + 1] }, (c, x, y) => { for (let i = 0; i + 1 < C.length; i++) { const a = C[i], b = C[i + 1], lo = Math.min(a[0], b[0]), hi = Math.max(a[0], b[0]); if (x >= lo && x <= hi && b[0] > a[0]) { const e = lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0] || 1)); if (y >= e - 0.35 && y <= e + D + 0.2) { this.t[c] = T.LIQUID; this.kind[c] = 254; return; } } if (toSeg([x, y], a, b) < 0.62) { this.t[c] = T.LIQUID; this.kind[c] = 254; return; } } }); return this; }
    // บันไดผ่านหน้าผา: กึ่งกลางขอบบนที่ (x, y) กว้าง w ก้าว ลงทางใต้
    stairs(x, y, w, o) { const h = (o && o.h || 1) * W.FACE, D = h / 32; this.land.stairs.push(Object.assign({ x, y, w: w || 5, kind: 'stone' }, o, { h })); this.each({ box: [x - (w || 5) / 2, y - 1.3, x + (w || 5) / 2, y + D + 1.4] }, c => { this.t[c] = T.FLOOR; this.keep[c] = 2; }); return this; }
    // สะพานตรงจาก a ถึง b
    bridge(a, b, w, o) { this.land.bridges.push(Object.assign({ a, b, w: w || 4, kind: 'wood' }, o)); this.along([a, b], (w || 4) / 2, c => { this.t[c] = T.BRIDGE; this.keep[c] = 2; }); return this; }
    fall(x, y, w, o) { this.land.falls.push(Object.assign({ x, y, w: w || 4 }, o, { h: (o && o.h || 1) * W.FACE })); return this; }
    // ของเล็กแบนๆ ที่วาดรวมกับพื้น (ดอกไม้ หญ้า ก้อนกรวด ใบไม้)  every = ห่างกันเฉลี่ยกี่ก้าว   ไม่ใส่รูปทรง = ทั้งแมพ
    decal(k, q, o) { const P = q ? shape(q, o && o.rough, 3) : null; this.land.decals.push(Object.assign({ k, P, box: P ? box(P) : [0, 0, this.w, this.h], every: 1.6, patch: 0 }, o)); return this; }
    line(k, P, o) { this.land.lines.push(Object.assign({ k, C: curve(P, false, 0.5) }, o)); return this; }

    // ---------------- ของตั้ง
    // สิ่งก่อสร้าง: กึ่งกลางฐานที่ (x, y)  size = ฐานกี่ช่อง (จัตุรัส)   ช่องฐานเดินไม่ได้   o.n = แบบที่เท่าไร
    put(type, x, y, size, o) { size = size || 4; const [u, v] = this.uv(x, y), a = Math.round(u - size / 2), b = Math.round(v - size / 2), q = Object.assign({ type, u: a, v: b, size, n: 0 }, o); for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) { const c = (b + j) * this.n + a + i; if (!(o && o.pass)) this.t[c] = T.BUILDING; } this.objects.push(q); return this; }
    // ของประดับหนึ่งชิ้น  solid = เดินชน (รัศมีเป็นก้าว)  tall = บังตัวแล้วจาง
    prop(k, x, y, o) { const q = Object.assign({ k, x, y, n: Math.floor(this.rng() * 97) }, o); if (q.solid) { if (q.solid === true) { const c = this.cell(x, y); if (c >= 0) this.block(c); } else this.each({ c: [x, y], r: q.solid }, c => this.block(c)); } this.props.push(q); return this; }
    // o.on = โปรยลงบนแปลง (area ที่ open) ได้
    // โปรยของในรูปทรง ห่างกันราว every ก้าว ไม่ทับถนน น้ำ ตึก และของที่วางแล้ว   k เป็นชื่อเดียวหรือรายการ
    scatter(k, q, o) { o = Object.assign({ every: 6, gap: 0.6, solid: false }, o); const P = shape(q, 0), [x0, y0, x1, y1] = box(P), L = Array.isArray(k) ? k : [k], e = o.every, was = this.props.slice(-4000); for (let y = y0; y < y1; y += e) for (let x = x0; x < x1; x += e) { const px = x + this.rng() * e, py = y + this.rng() * e; if (o.patch && noise(px / 11, py / 11, this.s + 5) < o.patch) continue; if (!inside(P, px, py) || !this.clear(px, py, o.gap, o.on) || was.some(p => Math.abs(p.x - px) < o.gap + 0.4 && Math.abs(p.y - py) < o.gap + 0.4)) continue; this.prop(L[Math.floor(this.rng() * L.length)], px, py, Object.assign({}, o.solid ? { solid: o.solid } : null, o.tall ? { tall: true } : null, o.prop)); } return this; }
    // กลุ่มไม้เป็นหย่อม: ต้นไม้ 2-5 ต้นชิดกัน พุ่มกับหินแซม ดูเป็นธรรมชาติกว่าโปรยเดี่ยวๆ   o = { trees, under, every: ระยะระหว่างหย่อม, n: [น้อยสุด, มากสุด], r: รัศมีหย่อม }
    groves(q, o) { o = Object.assign({ trees: ['tree'], under: ['bush', 'stone'], every: 24, n: [2, 5], r: 4.5, gap: 1.7 }, o); const P = shape(q, 0), [x0, y0, x1, y1] = box(P), e = o.every; for (let y = y0; y < y1; y += e * 0.8) for (let x = x0; x < x1; x += e) { const cx = x + this.rng() * e, cy = y + this.rng() * e * 0.8; if (!inside(P, cx, cy) || !this.clear(cx, cy, 2)) continue; const k = o.n[0] + Math.floor(this.rng() * (o.n[1] - o.n[0] + 1)), D = []; for (let i = 0, t = 0; i < k && t < 40; t++) { const a = this.rng() * 6.283, d = i ? 1.6 + this.rng() * o.r : 0, px = cx + Math.cos(a) * d, py = cy + Math.sin(a) * d * 0.8; if (!this.clear(px, py, o.gap) || D.some(v => dist(v, [px, py]) < 2)) continue; D.push([px, py]); this.prop(o.trees[Math.floor(this.rng() * o.trees.length)], px, py, { solid: true, tall: true }); i++; }
      if (o.under) for (let i = 0; i < k + 1; i++) { const a = this.rng() * 6.283, d = 1.5 + this.rng() * (o.r + 1), px = cx + Math.cos(a) * d, py = cy + 0.8 + Math.sin(a) * d * 0.8; if (this.clear(px, py, 0.8) && !D.some(v => dist(v, [px, py]) < 1)) this.prop(o.under[Math.floor(this.rng() * o.under.length)], px, py); } } return this; }
    // ที่ว่างจริงรอบจุดนี้ (ไม่ใช่ถนน น้ำ ผา ตึก)
    clear(x, y, g, on) { for (const [a, b] of [[0, 0], [g, 0], [-g, 0], [0, g], [0, -g]]) { const c = this.cell(x + a, y + b); if (c < 0 || this.t[c] !== T.FLOOR || this.keep[c] || (this.open[c] && !on)) return false; } return true; }
    // ป่าทึบ: ต้นไม้เต็มรูปทรง เดินผ่านไม่ได้   edge = พุ่มเตี้ยตามขอบ
    forest(q, o) { o = Object.assign({ trees: ['tree'], every: 2.5, edge: 'bush' }, o); const P = shape(q, o.rough === undefined ? 0.8 : o.rough, this.s + 101 + this.props.length % 50), [x0, y0, x1, y1] = box(P), e = o.every, on = new Set(); this.each(P, c => { if (this.t[c] === T.FLOOR && !this.keep[c]) { this.t[c] = T.PILLAR; on.add(c); } }); let row = 0;
      for (let y = Math.max(-3, y0); y < Math.min(this.h + 4, y1); y += e * 0.8, row++) for (let x = Math.max(-4, x0) + (row % 2) * e / 2; x < Math.min(this.w + 4, x1); x += e) { const px = x + (this.rng() - 0.5) * e * 0.55, py = y + (this.rng() - 0.5) * e * 0.4; if (!inside(P, px, py)) continue; const c = this.cell(px, py), out = px < 0 || py < 0 || px > this.w || py > this.h; if (!out && !on.has(c)) continue; if (!out && [[1.1, 0], [-1.1, 0], [0, 1.2]].some(d => this.road_(px + d[0], py + d[1]))) continue; this.props.push({ k: o.trees[Math.floor(this.rng() * o.trees.length)], x: px, y: py, n: Math.floor(this.rng() * 97), tall: true }); }
      if (o.edge) for (let i = 0; i < P.length; i++) { if (this.rng() < 0.45) continue; const p = P[i], c = this.cell(p[0], p[1]); if (c < 0 || p[0] < 1 || p[1] < 1 || p[0] > this.w - 1 || p[1] > this.h - 1 || this.keep[c] || this.t[c] === T.LIQUID || this.t[c] === T.BUILDING) continue; this.props.push({ k: o.edge, x: p[0] + (this.rng() - 0.5), y: p[1] + (this.rng() - 0.5) * 0.8, n: Math.floor(this.rng() * 97) }); } return this; }
    // ขอบแมพ: กันเดินออก แล้วปลูกป่าหรือปล่อยว่าง (ทะเล ผา เมฆ วาดเองด้วย water/cliff)   เว้นช่องที่ gates: [[ด้าน 'n s e w', ตำแหน่ง, กว้าง], ...]
    border(k, d, o) { o = Object.assign({ gates: [], trees: ['tree'] }, o); const { w, h } = this, gap = (side, a) => o.gates.some(g => g[0] === side && Math.abs(a - g[1]) < (g[2] || 8) / 2); const run = (side, L, at) => { const B = []; for (let a = -3; a <= L + 3; a += 1) { const e = d * (0.72 + 0.5 * noise(a / 7, side.charCodeAt(0), this.s)); B.push([a, gap(side, a) ? -1 : e]); } let P = []; const flush = () => { if (P.length > 2) { const A2 = P.map(([a, e]) => at(a, e)), Z = P.map(([a]) => at(a, -4)).reverse(); if (k === 'forest') this.forest(A2.concat(Z), { trees: o.trees, every: o.every || 2.5, edge: o.edge, rough: 0 }); else this.each(A2.concat(Z), c => this.block(c)); } P = []; }; for (const b of B) if (b[1] < 0) flush(); else P.push(b); flush(); };
      run('n', w, (a, e) => [a, e]); run('s', w, (a, e) => [a, h - e]); run('w', h, (a, e) => [e, a]); run('e', h, (a, e) => [w - e, a]); return this; }

    // รั้วตามเส้น เดินผ่านไม่ได้แต่มองข้ามได้   k = ชื่อชิ้นภาพที่สร้างด้วย W.fence()   gaps = [[x, y, กว้าง], ...] เว้นช่องเดิน
    fence(k, P, o) { o = Object.assign({ len: 1.6, gaps: [] }, o); const line = Q => Q.flatMap((a, i) => { const b = Q[(i + 1) % Q.length]; if (i === Q.length - 1 && !o.closed) return [a]; const n = Math.max(1, Math.round(dist(a, b) / 0.2)); return Array.from({ length: n }, (_, k) => [lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)]); }), C = o.sharp ? line(P) : curve(P, !!o.closed, 0.2); if (o.closed) C.push(C[0]); let i = 0, a = C[0]; const open = q => o.gaps.some(g => Math.hypot(q[0] - g[0], q[1] - g[1]) < (g[2] || 4) / 2); while (i < C.length - 1) { let j = i; while (j < C.length - 1 && dist(a, C[j]) < o.len) j++; const b = C[j]; if (dist(a, b) < 0.5) break; if (!open(a) && !open(b)) { const n = ((Math.round(Math.atan2(b[1] - a[1], b[0] - a[0]) / (Math.PI * 2) * 32) % 32) + 32) % 32; this.props.push({ k, x: a[0], y: a[1], n, flip: false }); this.along([a, b], 0.55, c => { if (!this.keep[c]) { this.t[c] = T.LIQUID; this.kind[c] = 253; } }); } a = b; i = j; } return this; }
    // แปลงพืชเป็นแถว
    crops(k, q, o) { o = Object.assign({ row: 1.5, gap: 1.15 }, o); const P = shape(q, 0), [x0, y0, x1, y1] = box(P); for (let y = y0 + o.row / 2; y < y1; y += o.row) for (let x = x0 + o.gap / 2; x < x1; x += o.gap) if (inside(P, x, y) && this.clear(x, y, 0.3, true)) this.props.push({ k, x: x + (this.rng() - 0.5) * 0.25, y, n: Math.floor(this.rng() * 97) }); return this; }

    // ---------------- จุดใช้งาน
    // ประตูไปแมพอื่น   key = ด้านตาม atlas.js (n s e w)   ปลายทาง ชื่อ และเลเวลหยิบจาก atlas เอง   วางห่างขอบแมพ 5-6 ก้าว
    warp(key, x, y, to, o) { if (to && typeof to === 'object') { o = to; to = null; } const I = W.MAPS && W.MAPS[this.id], e = I && I.exits[key]; this.warps.push(Object.assign({ key, x, y, to: to || (e && e.to), at: e && e.at, name: e && e.name, lv: e && e.lv, r: 90 }, o)); this.each({ c: [x, y], r: 2.2 }, c => { this.keep[c] = 1; if (this.t[c] !== T.BRIDGE) this.t[c] = T.FLOOR; }); return this; }
    // คน   role = งาน (smithy stash gems tree shop training quest inn ferry guard talk)   look = ชุดภาพ
    // role 'talk' = คุยเฉยๆ   art = ชื่อชิ้นภาพ   walk = [[x, y], ...] เดินเล่นตามจุด (ผ่านตัวได้)
    npc(role, x, y, o) { this.npcs.push(Object.assign({ role, x, y, name: '', hello: '' }, o)); if (o && o.walk) return this; this.each({ c: [x, y], r: 0.5 }, c => { if (this.t[c] === T.FLOOR) this.t[c] = T.PILLAR; this.keep[c] = this.keep[c] || 1; }); return this; }
    spot(type, x, y, o) { this.spots.push(Object.assign({ type, x, y, r: 125 }, o)); return this; }
    // ที่เกิดมอน: ฝูงละ pack ตัว รวม count ตัว
    spawn(q, names, o) { this.spawns.push(Object.assign({ P: shape(q, 0), names: Array.isArray(names) ? names : [names], count: 30, pack: 5, lv: this.o.lv, pack0: o && o.pack, lv0: o && o.lv }, o)); return this; }
    // เจ้าถิ่น (บอสสนาม) โซนละ 1 ตัว ยืนกลางลานของตัวเอง   เว้นที่ว่างรัศมี 8 ก้าวรอบตัว
    boss(name, x, y, o) { this.bosses = this.bosses || []; this.bosses.push(Object.assign({ name, x, y, lv: this.o.lv[1], respawn: 900, r: 8 }, o)); return this; }
    // ปากทางดันฟาร์มท้ายเกม d = 1-7
    gate(d, x, y, o) { this.put('dungate', x, y, 4, Object.assign({ n: d - 1 }, o)); return this.spot('dungeon', x + 0.4, y + 3.2, Object.assign({ dungeon: d, name: 'ปากทางดัน ' + d }, o)); }
    // จุดเก็บของ: ore = สายแร่, herb = สมุนไพร, wood = ไม้, fish = จุดตกปลา   หีบ: chest
    node(kind, x, y, o) { if (kind !== 'fish') this.prop(kind === 'chest' ? 'chest' : 'node_' + kind, x, y, { solid: true }); return this.spot(kind === 'chest' ? 'chest' : 'gather', x + (kind === 'fish' ? 0 : 0.7), y + (kind === 'fish' ? 0 : 1.1), Object.assign({ gather: kind, r: 100 }, o)); }
    light(x, y, color, r) { this.lights.push({ x, y, color: color || '#ffd27a', r: r || 260 }); return this; }
    start(x, y) { this.at0 = [x, y]; return this; }

    done() {
      const { n, t, o } = this, N = n * n, m = 3; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) for (const c of [j * n + i, (n - 1 - j) * n + i, i * n + j, i * n + n - 1 - j]) t[c] = T.VOID;
      const st = this.at0 || (this.warps[0] ? [this.warps[0].x, this.warps[0].y] : [this.w / 2, this.h / 2]), sp = this.pt(st[0], st[1]), s0 = this.cell(st[0], st[1]), walk = new Uint8Array(N); let walkable = 0; for (let c = 0; c < N; c++) if (isWalk(t[c])) { walk[c] = 1; walkable++; }
      const D = new Int32Array(N).fill(-1), q = [s0]; D[s0] = 0; for (let i = 0; i < q.length; i++) { const c = q[i]; for (const e of [c - 1, c + 1, c - n, c + n]) if (walk[e] && D[e] < 0) { D[e] = D[c] + 1; q.push(e); } } let far = 0; for (const d of D) if (d > far) far = d;
      const map = { version: 1, world: true, id: this.id, zone: o.zone, art: o.art || 'zone' + o.zone, seed: this.id, dungeon: o.art || 'zone' + o.zone, name: o.name || this.id, floor: 'world', safe: !!o.safe, open: true, difficulty: 0, mods: {}, level: o.lv[0], lv: o.lv, sky: o.sky, w: n, h: n, tile: S, indoor: false, kinds: [], cells: t, kind: this.kind, rooms: [], objects: this.objects, lines: [], land: this.land, keep: this.keep, size: [this.w, this.h],
        spawn: sp, spawnCell: s0, exitCell: s0, exits: [], groups: [], monsters: [], spots: [], npcs: [], warps: [], dummies: [], secrets: [], mechanics: { type: 'none' }, walkable, walk, walkNoSecret: walk, secretMask: new Uint8Array(N), dist: D, maxDist: far, nodes: [], look: [], runs: [], tries: 1, lights: this.lights.map(l => Object.assign({}, l, { sx: l.x * S, sy: l.y * S / 2 })) };
      // ตารางหมุนอยู่ จุดศูนย์ของแผนที่จึงไม่ใช่ (0, 0) ของโลก   org = มุมซ้ายบนของแผนที่ในพิกเซลโลก
      const z = this.pt(0, 0); map.org = { x: z.x, y: z.y }; map.at = (x, y) => this.pt(x, y);
      map.props = this.props.map((p, i) => Object.assign({}, p, this.pt(p.x, p.y), { n: p.n, id: i })); for (const w of this.warps) map.warps.push(Object.assign({ id: map.warps.length }, w, this.pt(w.x, w.y)));
      for (const p of this.spots) map.spots.push(Object.assign({ id: map.spots.length }, p, this.pt(p.x, p.y))); for (const p of this.npcs) { const a = this.pt(p.x, p.y); if (p.walk) p.walk = p.walk.map(q => this.pt(q[0], q[1])); let sid = p.spot; if (p.role === 'talk' || p.walk) sid = -1; if (sid === undefined) { sid = map.spots.length; const f = p.front || [0.9, 1.3], b = this.pt(p.x + f[0], p.y + f[1]); map.spots.push(Object.assign({ id: sid, type: p.role, name: p.title || p.name, r: 125, npc: true }, b)); } map.npcs.push(Object.assign({ id: map.npcs.length }, p, a, { spot: sid })); }
      this.fill(map); return W.maps[this.id] = map;
    }
    // วางมอนเป็นฝูงในที่ว่าง ห่างจากประตูและบันได
    fill(map) {
      const rng = mulberry32(hash(this.id, 'mobs')); for (const g of this.spawns) { const [x0, y0, x1, y1] = box(g.P); let left = g.count, tries = 0; while (left > 0 && tries++ < 4000) { const x = lerp(x0, x1, rng()), y = lerp(y0, y1, rng()); if (!inside(g.P, x, y) || !this.free(x, y) || this.warps.some(w => Math.hypot(w.x - x, w.y - y) < 12) || (this.bosses || []).some(b => Math.hypot(b.x - x, b.y - y) < b.r)) continue; const c = this.cell(x, y); if (map.dist[c] < 0) continue; const name = g.names[Math.floor(rng() * g.names.length)], def = W.mob && W.mob(name), role = g.role || (def && def.role) || 'ทั่วไป', kind = g.kind || (def && def.kind) || 'normal', RP = W.ROLES && W.ROLES[role], size = g.pack0 || !RP ? g.pack : RP[2] + rng() * (RP[3] - RP[2]), k = Math.min(left, Math.max(1, Math.round(size * (0.85 + rng() * 0.3)))), id = map.groups.length, lv = g.lv0 || !def || !def.lv ? g.lv : def.lv, first = map.monsters.length; for (let i = 0; i < k; i++) for (let a = 0; a < 12; a++) { const d = i ? 0.7 + rng() * (1 + k * 0.22) : 0, b = rng() * 6.283, px = x + Math.cos(b) * d, py = y + Math.sin(b) * d * 1.2, e = this.cell(px, py); if (e < 0 || map.dist[e] < 0 || !this.clear(px, py, 0.4)) continue; map.monsters.push(Object.assign({ id: map.monsters.length, name, kind, role, level: Math.round(lerp(lv[0], lv[1], rng())), group: id }, this.pt(px, py))); break; } const made = map.monsters.length - first; if (!made) continue; const o0 = this.pt(x, y); map.groups.push(Object.assign({ id, kind, first, count: made, r: Math.max(...map.monsters.slice(first).map(m => Math.hypot(m.x - o0.x, m.y - o0.y))), respawn: g.respawn || 25 }, o0)); left -= made; } }
      for (const b of this.bosses || []) { const id = map.groups.length, q = this.pt(b.x, b.y), def = W.mob && W.mob(b.name); map.monsters.push(Object.assign({ id: map.monsters.length, name: b.name, kind: 'miniboss', role: (def && def.role) || 'ถึก', level: b.lv, group: id, field: true }, q)); map.groups.push(Object.assign({ id, kind: 'miniboss', first: map.monsters.length - 1, count: 1, r: 0, respawn: b.respawn, field: true }, q)); } }
  }
  Object.assign(W, { WorldMap, map: (id, o) => new WorldMap(id, o), curve, rough, shape, ribbon, inside, box, toSeg, noise, wave, h2, lerp }); if (node) module.exports = W;
})(typeof self !== 'undefined' ? self : globalThis);
