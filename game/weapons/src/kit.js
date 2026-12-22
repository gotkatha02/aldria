// kit.js: ทะเบียนหน้าตาอาวุธ และปากกาปั้นอาวุธ  ใบ 26 27 28 ใช้ร่วมกัน  โหลดหลัง game/heroes และ looks.js  ไม่แตะ DOM   วิธีใช้อยู่ใน ../README.md
//   W.family(ตระกูล, สี)  W.shape(ชนิด, ตระกูล, draw)  W.only(ชนิด, ชื่อ, สี, draw)   draw(g, st, k) ปั้นด้วย Grip ตรงๆ
//   W.art(ชนิด, ชื่อ, p => {...}, ตัวเลือก)   ปั้นด้วยปากกา p ใส่รหัสสีได้เลย ไม่ต้องแบ่งวัสดุเอง
//   W.find(ชนิด, ชื่อ, { set }) -> { paint, dye, draw, sheath } หรือ null = ใช้ทรงเดิม
(function () {
  const H = globalThis.AldriaHeroes, { add, mul, cols } = H.V3, X = H.MAT, R = Math.PI / 180, W = globalThis.AldriaWeapons = globalThis.AldriaWeapons || {};
  for (const k of ['fam', 'head', 'one', 'boss', 'theme']) W[k] = W[k] || {}; const L = W.LOOKS || { families: {}, names: {}, groups: {} }, memo = new Map();
  for (const f in L.families) W.fam[f] = W.fam[f] || L.families[f];

  // ---------------- ปากกา: วาดบนระนาบของอาวุธเหมือนวาดบนกระดาษ  x = ไปทางปลาย  y = ไปทางคม  หน่วยเดียวกับตัวละคร
  // ชิ้นที่วาดทีหลังหนากว่าเล็กน้อย จึงอยู่ทับชิ้นก่อนทั้งสองหน้า   สี: '#rrggbb' ผ้าไม้เนื้อ · '~#rrggbb' โลหะ · '!#rrggbb' เรืองไม่มีเงา · 'A' 'B' 'C' 'D' 'GLOW' สีของตระกูล
  // เส้นขอบหมึกหนา 0.8 ข้างละ ชิ้นที่บางกว่านี้จะดำทั้งชิ้น จึงขยายชิ้นบางให้เห็นสี (ปลายแหลมไม่แตะ)
  const fat = r => r < 0.4 || r > 1.4 ? r : 0.62 + r * 0.56;
  class Pen {
    constructor(g, st, k, mat) { this.g = g; this.st = st || {}; this.k = k; this.mat = mat; this.o = [0, 0]; this.u = [1, 0]; this.v = [0, 1]; this.s = 1; this.T = 1.4; this.f = 0; this.q = { n: 0 }; }
    // กระดาษแผ่นใหม่ที่ (x, y) หมุน rot องศา (+ = เอียงไปทางคม) ขยาย s   { flip: พลิกบนล่าง, T: ความหนา, f: เลื่อนออกหน้า, own: นับชั้นใหม่ }
    at(x, y, rot, s, o) { const p = Object.create(this), c = Math.cos((rot || 0) * R), d = Math.sin((rot || 0) * R), { u, v } = this; p.o = this.xy(x, y || 0); p.u = [u[0] * c + v[0] * d, u[1] * c + v[1] * d]; p.v = [-u[0] * d + v[0] * c, -u[1] * d + v[1] * c]; if (o && o.flip) p.v = [-p.v[0], -p.v[1]]; p.s = this.s * (s || 1); p.T = o && o.T !== undefined ? o.T : this.T * (s || 1); if (o && o.f !== undefined) p.f = this.f + o.f; if (o && o.own) p.q = { n: 0 }; return p; }
    xy(x, y) { const { o, u, v, s } = this; return [o[0] + (u[0] * x + v[0] * y) * s, o[1] + (u[1] * x + v[1] * y) * s]; }
    P(x, y, f) { const q = this.xy(x, y); return this.g.p(q[0], q[1], this.f + (f || 0)); }
    m(c, w) { return this.mat(c, w); }
    t(t) { return (t === undefined ? this.T : t * this.s) + this.q.n++ * 0.07; }
    ax(rot) { const c = Math.cos((rot || 0) * R), d = Math.sin((rot || 0) * R), { u, v, g } = this, D = [u[0] * c + v[0] * d, u[1] * c + v[1] * d], E = [-u[0] * d + v[0] * c, -u[1] * d + v[1] * c], w = q => add(mul(g.d, q[0]), mul(g.e, q[1])); return cols(g.x, w(E), w(D)); }
    // แท่งปลายมน: จุดต้น จุดปลาย รัศมีต้น ปลาย ความหนา
    c(c, x0, y0, x1, y1, r0, r1, t, q) { const s = this.s, a = fat(r0 * s), b = fat((r1 === undefined ? r0 : r1) * s); t = t === undefined ? Math.min(this.t(t), Math.max(a, b) + 0.6) : this.t(t); this.g.M.cone(this.m(c, (a + b) * Math.hypot(x1 - x0, y1 - y0) * s), this.P(x0, y0), this.P(x1, y1), a, b, Object.assign({ flat: [this.g.x, Math.max(a, b) / t] }, q)); return this; }
    // เส้นหลายจุด [x, y, x, y, ...] เป็นชิ้นเดียว  r = เลขต้นกับปลาย หรือรายการรัศมีทุกจุด
    l(c, a, r0, r1, t, q) { const n = a.length / 2 - 1, r = Array.isArray(r0) ? r0 : null, G = this.g.M.grp(), s = this.s, at = i => fat((r ? r[i] : r0 + ((r1 === undefined ? r0 : r1) - r0) * i / n) * s); let big = 0; for (let i = 0; i <= n; i++) big = Math.max(big, at(i)); { const w = r ? r1 : t; t = w === undefined ? Math.min(this.t(w), big + 0.6) : this.t(w); } for (let i = 0; i < n; i++) this.g.M.cone(this.m(c, (at(i) + at(i + 1)) * Math.hypot(a[i * 2 + 2] - a[i * 2], a[i * 2 + 3] - a[i * 2 + 1]) * s), this.P(a[i * 2], a[i * 2 + 1]), this.P(a[i * 2 + 2], a[i * 2 + 3]), at(i), at(i + 1), Object.assign({ g: G, k: 0.4, flat: [this.g.x, big / t] }, q)); return this; }
    // วงรี: กลาง ครึ่งยาว ครึ่งกว้าง มุม ความหนา
    e(c, x, y, rx, ry, rot, t, q) { const s = this.s; ry = ry === undefined ? rx : ry; this.g.M.ell(this.m(c, rx * ry * 3 * s * s), this.P(x, y), [this.t(t), ry * s, rx * s], Object.assign({ ax: this.ax(rot) }, q)); return this; }
    // กล่อง: กลาง ครึ่งยาว ครึ่งกว้าง มุม ความหนา มุมมน
    b(c, x, y, hx, hy, rot, t, rnd) { const s = this.s, d = Math.min(rnd === undefined ? 0.35 : rnd, hx * s * 0.9, hy * s * 0.9); this.g.M.box(this.m(c, hx * hy * 4 * s * s), this.P(x, y), [Math.max(0.1, this.t(t) - d), hy * s - d, hx * s - d], { ax: this.ax(rot), rnd: d }); return this; }
    // ลูกกลมจริง หนาเท่ากว้าง  หลังจากนี้ d() วางของบนผิวลูกนี้
    ball(c, x, y, r, ry, T) { const s = this.s; ry = ry || r; T = T === undefined ? Math.min(r, ry) : T; this.B = [x, y, r, ry, T]; this.g.M.ell(this.m(c, r * ry * 3 * s * s), this.P(x, y), [T * s, ry * s, r * s], { ax: this.ax() }); return this; }
    // ของแบนบนผิวทั้งสองหน้าของลูกกลมล่าสุด: ตา ลาย กระ
    d(c, x, y, rx, ry, rot, up) { const B = this.B || [0, 0, 9, 9, 1], s = this.s, a = ((x - B[0]) / B[2]) ** 2 + ((y - B[1]) / B[3]) ** 2, h = (B[4] * Math.sqrt(Math.max(0.04, 1 - Math.min(0.96, a))) + (up || 0)) * s, w = this.m(c, 0); ry = ry === undefined ? rx : ry; for (const q of h < 1.8 ? [0] : [1, -1]) this.g.M.ell(w, this.P(x, y, q * h), [q ? 0.7 * Math.max(0.6, s) : h + 0.5, ry * s, rx * s], { ax: this.ax(rot) }); return this; }
    // แท่งกลมจริงตามแกน ใช้กับด้าม
    rod(c, x0, x1, r0, r1) { const s = this.s; this.g.M.cone(this.m(c, r0 * 2 * Math.abs(x1 - x0) * s * s), this.P(x0, 0), this.P(x1, 0), r0 * s, (r1 === undefined ? r0 : r1) * s); return this; }
    // แท่งกลมจริงทิศใดก็ได้
    r(c, x0, y0, x1, y1, r0, r1, q) { const s = this.s; this.g.M.cone(this.m(c, r0 * 2 * Math.hypot(x1 - x0, y1 - y0) * s * s), this.P(x0, y0), this.P(x1, y1), r0 * s, (r1 === undefined ? r0 : r1) * s, q); return this; }
    // แฉกรอบจุด: n ซี่ จากรัศมี a ถึง b หนา r0 -> r1  เริ่มมุม from กวาด span องศา
    ray(c, x, y, n, a, b, r0, r1, from, span) { const w = span === undefined ? 360 : span, G = this.g.M.grp(), t = this.t(), s = this.s, k0 = Math.max(r0 * s, 0.95), k1 = Math.min(r1 * s, r1 * s < 0.4 ? 0.3 : 9); for (let i = 0; i < n; i++) { const q = ((from || 0) + w * (w >= 360 ? i / n : n > 1 ? i / (n - 1) : 0)) * R, u = Math.cos(q), v = Math.sin(q); this.g.M.cone(this.m(c, (r0 + r1) * (b - a) * s * s), this.P(x + u * a, y + v * a), this.P(x + u * b, y + v * b), k0, k1, { g: G, flat: [this.g.x, Math.max(1, k0 / t)] }); } return this; }
    // วงแหวน
    ring(c, x, y, r, w, n, from, span) { n = n || 12; const a = [], f = from || 0, S = span === undefined ? 360 : span; for (let i = 0; i <= n; i++) { const q = (f + S * i / n) * R; a.push(x + Math.cos(q) * r, y + Math.sin(q) * r); } return this.l(c, a, w, w); }
    // แกว่ง: ความเร็ว ขนาด จังหวะ   ระดับธรรมดากับหายากอยู่นิ่ง
    w(f, a, ph) { return this.k.time ? Math.sin(this.k.time * f + (ph || 0)) * a : 0; }
    // วน 0..1
    lp(sec, ph) { return ((this.k.time || 0) / sec + (ph || 0)) % 1; }
    get hand() { return this.k.hand || 0; }
  }
  W.Pen = Pen;

  // ---------------- สีที่ใช้ -> วัสดุ: ลองวาดหนึ่งครั้งแล้วแจกช่องวัสดุให้แต่ละสี
  const SOFT = ['A', 'B', 'C', 'D', 'CLOTH', 'CAPE', 'WHITE', 'GEM', 'WOOD', 'LEATHER', 'PANTS', 'GLOVE', 'HAIR', 'SKIN'], METAL = ['STEEL', 'GOLD', 'BLADE'], LIT = ['GLOW', 'GLOW2', 'GLOW3', 'EYE', 'SHINE', 'BLUSH'];
  const hx = q => [1, 3, 5].map(i => parseInt(q.slice(i, i + 2), 16)), far = (a, b) => { const p = hx(a), q = hx(b); return Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) + Math.abs(p[2] - q[2]); };
  const full = (c, F) => c[0] === '#' || c[0] === '~' || c[0] === '!' ? c : c === 'GLOW' || c === 'GLOW2' ? '!' + (F.GLOW || F.C || '#fff0a0') : F[c] || F.A || '#999999';
  function plan(draw, F, kind, name) {
    const area = new Map(), mat = (c, w) => { const q = full(c, F); area.set(q, (area.get(q) || 0) + (w || 0)); return 4; }, M = new H.Model(); let most = 0; for (const hand of [0, 1]) for (const time of [0, 1.7]) { M.reset(0); const g = H.gripTo(M, [0, 0, 0], [0, 0, 1], [1, 0, 0]); draw(new Pen(g, {}, { kind, name, time, hand, rar: 3, icon: false }, mat)); most = Math.max(most, M.n); } mat(GLINT, 0.1);
    const slot = {}, paint = {}, put = (list, cs) => { const free = list.slice(), over = []; for (const c of cs) { const m = free.shift(); if (m) { slot[c] = X[m]; paint[m] = c.replace(/^[~!]/, ''); } else over.push(c); } return over; }, all = [...area.keys()].sort((a, b) => area.get(b) - area.get(a)), hex = c => c.replace(/^[~!]/, '');
    const over = [...put(METAL, all.filter(c => c[0] === '~')), ...put(LIT, all.filter(c => c[0] === '!'))]; over.push(...put(SOFT, all.filter(c => c[0] === '#').concat(over.filter(c => !slot[c])))); for (const c of over) if (!slot[c]) { const b = Object.keys(slot).sort((p, q) => far(hex(p), hex(c)) - far(hex(q), hex(c)))[0]; slot[c] = slot[b]; }
    const big = all.filter(c => c[0] !== '!').map(c => Object.keys(paint).find(m => X[m] === slot[c])).filter((m, i, a) => m && a.indexOf(m) === i); return { slot, paint, most, dye: { metal: big.slice(0, 1), trim: big.slice(1, 2), cloth: big.slice(2, 3) } };
  }

  // ---------------- ทะเบียน
  W.family = (name, paint) => { W.fam[name] = paint; memo.clear(); };
  W.shape = (kind, family, draw, o) => { (W.head[kind] = W.head[kind] || {})[family] = Object.assign({ draw }, o); memo.clear(); };
  W.only = (kind, name, paint, draw, o) => { W.one[kind + '/' + name] = Object.assign({ paint, draw }, o); memo.clear(); };
  // ปั้นด้วยปากกา  o = { fam: ใช้สีตระกูลไหน (ไม่ใส่ = ตามรายชื่อ), sheath: true = มีฝักที่เอว (ดาบ) }
  W.art = (kind, name, pen, o) => { W.one[kind + '/' + name] = Object.assign({ pen }, o); memo.delete(kind + '/' + name + '/'); };
  // อาวุธเซ็ตบอส: pen(p, ชนิด) ใช้กับทุกชนิดที่ระบุ
  W.bossArt = (kind, set, pen, o) => { W.boss[kind + '/' + set] = Object.assign({ pen }, o); memo.clear(); };
  W.familyOf = (kind, name) => (L.names[kind] || {})[name];
  // ของเสริมของอีพิค (1 ดวง) กับตำนาน (2 ดวง): ประกายวิ่งจากโกร่งไปปลาย ไม่ขึ้นในไอคอน และไม่ใส่ถ้าชิ้นนั้นใช้เต็มงบแล้ว
  const GLINT = '!#fff6c8', glint = (p, most) => { const k = p.k, n = k.ext && k.time && !k.icon ? k.rar - 1 : 0; for (let i = 0; i < n && most + 2 * i + 2 <= 45; i++) { const u = p.lp(2.6, i / 2), x = 7 + (k.ext[1] - 9) * u, y = (i ? -1 : 1) * 3.4, r = 0.5 + 0.5 * Math.sin(u * Math.PI); p.e(GLINT, x, y, 2.3 * r + 0.3, 0.9 * r, 0, 1); p.e(GLINT, x, y, 0.9 * r, 2.3 * r + 0.3, 0, 1); } };
  const inked = (o, F, kind, name) => { let q = null; const get = () => q || (q = plan(o.pen, F, kind, name)); return { get paint() { return get().paint; }, get dye() { return o.dye || get().dye; }, get most() { return get().most; }, sheath: !!o.sheath, draw(g, st, k) { const P = get(), s = P.slot, pen = new Pen(g, st, k, c => { const m = s[full(c, F)]; return m === undefined ? 4 : m; }); o.pen(pen); glint(pen, P.most); } }; };
  // อาวุธเซ็ตบอส: ใบ 26 ใช้ bossArt  ใบ 27 ลงทะเบียนเป็น only(ชนิด, 'เซ็ต/ชุด')  ใบ 28 ใช้ชื่ออาวุธในเซ็ต
  const SET_NAME = { หมีนายอำเภอ: 'อาวุธนายอำเภอ', หมูป่าตะกละ: 'อาวุธเขี้ยวหมูป่า', คางคกทองคำ: 'อาวุธคางคกทอง', จิ้งจอกในหมอก: 'อาวุธหางจิ้งจอก', งูเชิดหุ่น: 'อาวุธงูเชิด', กระทิงลาวา: 'อาวุธเขากระทิง', ราชสีห์ดาวตก: 'อาวุธดาวตก' };
  W.find = (kind, name, o) => {
    const set = o && o.set || '', key = kind + '/' + (set ? '' : name) + '/' + set; if (memo.has(key)) return memo.get(key); let r = null;
    if (set) { const b = W.boss[kind + '/' + set] || W.one[kind + '/เซ็ต/' + set] || W.one[kind + '/' + SET_NAME[set]]; r = !b ? null : b.pen ? inked(b, {}, kind, set) : { paint: b.paint || {}, draw: b.draw, dye: b.dye, sheath: !!b.sheath }; }
    else { const f = W.familyOf(kind, name), one = W.one[kind + '/' + name], d = one || (W.head[kind] || {})[f]; if (d) { const F = W.fam[d.fam || f] || {}; r = d.pen ? inked(d, F, kind, name) : { paint: d.paint || F, draw: d.draw, dye: d.dye, sheath: !!d.sheath }; } } memo.set(key, r); return r;
  };
  // ให้ gear.js: อาวุธหนึ่งชิ้นพร้อมวาด  it = { name, set, rar, plus }  คืน { id, draw(g, st, มือ, hero), paint, dye, sheath } หรือ null
  W.wear = (kind, it) => { const q = W.find(kind, it.name, { set: it.set }) || null; if (!q) return null; const id = H.weaponId(kind), ext = H.DATA.ext[id] || [-4, H.weapon(id).tip], base = { kind, name: it.name, family: W.familyOf(kind, it.name), rar: it.rar, plus: it.plus, seed: [...String(it.name || it.set)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7), X, ext }, still = it.rar < 2; return { id, paint: q.paint, dye: q.dye, sheath: q.sheath, draw: (g, st, hand, h) => q.draw(g, st, Object.assign({}, base, { hand, time: still || !h || h.forIcon ? 0 : h.time, icon: !!(h && h.forIcon), hero: h })) }; };
  // ชื่อที่ยังไม่มีทรงของตัวเอง
  W.missing = kinds => { const o = []; for (const k of kinds || Object.keys(L.names)) for (const n in L.names[k]) if (!W.find(k, n)) o.push(k + '/' + n); return o; };
})();
