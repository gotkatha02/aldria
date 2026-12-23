// gear.js: ใส่ไอเท็มแล้วหน้าตาอัศวินเปลี่ยนจริง  โหลดหลัง game/heroes  ไม่แตะ DOM   วิธีใช้อยู่ใน ../README.md
//   AldriaGear.wear(hero, { helmet: { set: 'ภูเขาไฟ', plus: 8, power: 'มังกรไพร', dye: 'ดำแดง' }, top: 'ป่าไผ่', ... })
// ชิ้น (piece) = { kind: โครงของ game/heroes (cowboy samurai knight robe ninja coat hunter) หรือชื่ออื่น = ไม่มีโครง, paint: { วัสดุ: '#สี' }, add(k): ของที่ปั้นเพิ่ม }
//   ตัดใหม่ทั้งชิ้น: make(t) วาดด้วยช่างตัดเสื้อ H.Tailor แทนโครง  sew(w) ผ้าที่พลิ้วจริงของชิ้นนั้น (H.Sew ใน game/heroes/src/model.js)  ใช้ร่วมกับ kind และ add ได้
(function () {
  const H = globalThis.AldriaHeroes, { add, sub, mul, unit, cross, mix3, mv, mm, rx, ry, rz, cols, S, C } = H.V3, X = H.MAT;
  const SLOTS = ['helmet', 'top', 'bottom', 'shield', 'weapon', 'accessory'], SETS = {}, POWERS = {}, DYES = {}, STAGES = [3, 5, 8, 10], G = globalThis.AldriaGear = {};

  // ---------------- เครื่องมือปั้น: พิกัด x ขวา y หน้า z ขึ้น   h* = เทียบหัว  u* = เทียบอก  b* = เทียบสะโพก  l* = เทียบแกนโลก
  // c = แท่ง (จุดต้น จุดปลาย รัศมีต้น ปลาย)  e = วงรี (กลาง ขนาด)  b = กล่อง   วัสดุใช้ k.X.STEEL ฯลฯ  A B C D = สีเสริมมีเส้น  GLOW GLOW2 GLOW3 = สีเรืองไม่มีเงา
  // อาวุธที่วาดแยกจากตัว (heroline) ไม่มีโครงกระดูกให้: ของแต่งบนอาวุธยึดกับด้ามอย่างเดียว ใช้โครงเปล่าแทน
  const LOOSE = { neck: [0, 0, 0], H: H.V3.I, U: H.V3.I, B: H.V3.I, arms: [], legs: [], at: (x, y, z) => [x, y, z] };
  function kit(M, s, hero, grips, item) {
    s = s || LOOSE; const frame = (org, ax, k) => p => add(org, mul(mv(ax, [p[0] * (k === 1 ? 1 : H.SLIM), p[1], p[2]]), k)), hp = frame(s.neck, s.H, H.HEAD), up = p => s.at(p[0], p[1], p[2], s.U), bp = p => s.at(p[0], p[1], p[2], s.B), lp = p => p;
    const k = { M, s, X, hero, item: item || {}, grips, time: hero.time, icon: !!hero.forIcon, sex: s.f ? 'f' : 'm', V3: H.V3, hp, up, bp };
    const make = (n, pt, ax, head) => {
      const on = f => (...a) => { M.head = head; f(...a); M.head = false; }, turn = q => { q = Object.assign({}, q); q.ax = q.ax ? mm(ax, q.ax) : ax; return q; };
      k[n + 'c'] = on((m, a, b, r0, r1, q) => M.cone(m, pt(a), pt(b), r0, r1 === undefined ? r0 : r1, q)); k[n + 'e'] = on((m, c, h, q) => M.ell(m, pt(c), h, turn(q))); k[n + 'b'] = on((m, c, h, q) => M.box(m, pt(c), h, turn(q)));
      k[n + 'flat'] = t => [mv(ax, [0, 1, 0]), t || 2]; k[n + 'side'] = t => [mv(ax, [1, 0, 0]), t || 2];
    };
    make('h', hp, s.H, true); make('u', up, s.U, false); make('b', bp, s.B, false); make('l', lp, H.V3.I, false);
    // แท่งต่อกันหลายจุดเป็นชิ้นเดียว  f = k.hc k.uc k.bc k.lc
    k.path = (f, m, pts, rs, q) => { const g = M.grp(), n = pts.length - 1; for (let i = 0; i < n; i++) f(m, pts[i], pts[i + 1], rs[i], rs[i + 1], Object.assign({ g, k: 0.5 }, q)); };
    k.horn = (f, m, pts, r0, r1, q) => k.path(f, m, pts, pts.map((_, i) => r0 + (r1 - r0) * i / (pts.length - 1)), q);
    k.ring = (f, m, c, r, w, n, q) => { const g = M.grp(), p = i => [c[0] + S(i * 360 / n) * r, c[1], c[2] + C(i * 360 / n) * r]; for (let i = 0; i < n; i++) f(m, p(i), p(i + 1), w, w, Object.assign({ g }, q)); };
    k.star = (f, m, c, r, q) => { const g = M.grp(), n = q && q.n || 5; for (let i = 0; i < n; i++) { const a = i * 360 / n + (q && q.rot || 0); f(m, c, [c[0] + S(a) * r, c[1] + 0.2, c[2] + C(a) * r], r * 0.42, 0.2, { g, flat: q && q.flat || k.uflat() }); } };
    k.tuft = (f, m, c, r, len, n, w, drop) => { for (let i = 0; i < n; i++) { const a = i * 360 / n, x = S(a), y = C(a); f(m, [c[0] + x * r * 0.7, c[1] + y * r * 0.62, c[2]], [c[0] + x * (r + len), c[1] + y * (r + len) * 0.86, c[2] - (drop || 0)], w, 0.4); } };
    // ผลึกสองปลาย
    k.shard = (f, m, c, r, q) => { const g = M.grp(), o = Object.assign({ g, flat: k.uflat() }, q); f(m, c, [c[0] + r * 0.2, c[1], c[2] + r * 2.4], r, 0.2, o); f(m, c, [c[0] - r * 0.15, c[1], c[2] - r * 1.6], r, 0.2, o); };
    k.spike = (f, m, x, y, z, a, l, r) => f(m, [x, y, z - 2], [x + S(a) * l, y, z + C(a) * l], r, 0.25);
    Object.defineProperty(k, 'tailor', { get: () => new H.Tailor(M, s, M.tag) });      // ใช้เสื้อผ้าสำเร็จของช่างตัดเสื้อในของที่ปั้นเพิ่ม เช่น k.tailor.cloth('ผ้าที่เย็บใน sew', X.CAPE)
    k.arm = sg => s.arms.find(a => a.sgn === sg); k.along = (a, b, t) => add(b, mul(unit(sub(b, a)), t));      // จุดที่ห่างจาก b ออกไปตามแนว a -> b
    k.cuff = (m, c, d, r, len, n, w) => { d = unit(d); const e = unit(cross(d, [0.3, 0.2, 1])), f = cross(d, e); for (let i = 0; i < n; i++) { const o = add(mul(e, S(i * 360 / n)), mul(f, C(i * 360 / n))); M.cone(m, add(c, mul(o, r * 0.4)), add(add(c, mul(o, r + len)), mul(d, len * 0.5)), w, 0.3); } };
    // ของชิ้นเล็กจาก words.js  at = จุด  ax = แกน [ขวา ออกนอก ขึ้น]  z = ขนาด
    k.deco = (name, at, ax, z) => { const p = c => add(at, mv(ax, mul(c, z))), f = G.DECO[name]; if (f) f({ t: hero.time, e: (m, c, h, rot) => M.ell(X[m], p(c), mul(h, z), { ax: rot ? mm(ax, ry(rot)) : ax }), c: (m, a, b, r0, r1) => M.cone(X[m], p(a), p(b), r0 * z, (r1 === undefined ? r0 : r1) * z) }); };
    // จุดยึดบนอาวุธ ใช้ได้ทั้ง 30 แบบ: f(g, { g: โกร่ง, p: ปลายด้าม, h: กลางหัวหรือใบ, w: ครึ่งความหนา, z: ขนาดของแต่ง })
    k.weap = f => { const a = ANCHOR[hero.w.id] || ANCHOR.sword; (grips || []).forEach((q, i) => f(q.g, a, i)); };
    return k;
  }
  // [โกร่ง ตามด้าม, ไปทางคม], [ปลายด้าม], [กลางหัว], ครึ่งความหนา, ขนาด
  const ANCHOR = {}; for (const [id, g, p, h, w, z] of [['sword', [3.4, 0], [-5, 0], [16, 0], 1.2, 1], ['axe', [13, 0], [-6, 0], [20.5, 3], 1.9, 0.95], ['mace', [13, 0], [-5, 0], [20.5, 0], 3.4, 0.95], ['spear', [26, 0], [-15, 0], [34, 0], 1.7, 0.95], ['gsword', [4, 0], [-12.6, 0], [24, 0], 1.7, 1.25], ['gaxe', [18, 0], [-15.6, 0], [27, 0], 2.4, 1.3], ['hammer', [20, 0], [-15.6, 0], [29, 0], 5.6, 1.3], ['halberd', [27, 0], [-24, 0], [37, 2], 1.7, 1.05], ['scythe', [31, 0], [-23, 0], [38, 9], 1.8, 1.15], ['staff', [19, 0], [-33, 0], [30, 0], 1.9, 1], ['twin', [3, 0], [-4.6, 0], [14, -0.4], 1.1, 0.8], ['dagger', [2.6, 0], [-4, 0], [7.4, 0], 0.9, 0.66], ['sickle', [8, 0], [-5, 0], [15.6, -0.6], 1.5, 0.8], ['knuckle', [0.6, 0], [-6.4, 0], [3.4, 0], 3.6, 0.7], ['claw', [0.4, 0], [-6, 0], [6, 0], 3.6, 0.7], ['bow', [2.6, 0], [-1, 0], [2.2, 7], 1.8, 0.85], ['xbow', [13, 0], [-12, 2], [16.8, 0], 2.4, 0.9], ['pistol', [4, -2], [-1.4, 3], [11, -3], 1.7, 0.62], ['shotgun', [5, 0], [-11.6, 3.6], [22, -1], 3, 0.85], ['star', [5, 0], [-1.4, 0], [13, 0], 2.2, 1], ['scepter', [18, 0], [-25, 0], [32.4, 0], 2, 1], ['orb', [5, 0], [1, 0], [9.5, 0], 6, 0.8], ['tome', [9.4, -1.4], [-6.6, -1.4], [1.5, 1], 2, 0.8], ['lantern', [11, 0], [-8, 0], [15, 0], 1.8, 0.85], ['bell', [5.6, 0], [-4.4, 0], [12, 0], 4.6, 0.75], ['lute', [9, 0], [-11, 0], [31, 0], 2.6, 1], ['torch', [11.6, 0], [-6, 0], [15.6, 0], 3.4, 0.9], ['whip', [4.8, 0], [-6, 0], [6, 0], 1.9, 0.75], ['thread', [-1, 0], [-5.4, 0], [1.4, 0], 3.3, 0.66], ['puppet', [0, 0], [-8, 0], [7, 0], 1.8, 0.75]]) ANCHOR[id] = { g, p, h, w, z };

  // ---------------- ตีบวก: ใช้ได้กับทุกชุด   +0 สีหม่นไม่มีขอบทอง  +3 สีจริงขอบทอง  +5 +8 มีของเพิ่มตามช่อง  +10 ได้เสี้ยวดาวลอยชิ้นละ 1 เม็ด
  const TRIM = { A: '#ffcf4a', B: '#c3a6ff', C: '#fff3d0', GEM: '#d9503f', GLOW: '#fff6c0' };
  const PLUS = {
    helmet(k, n) { const { X, hc, he } = k; hc(X.A, [0, 13, 24], [0, 12.2, 33], 2.6, 0.5); he(X.GEM, [0, 13.8, 22.6], [2.9, 1.8, 3.3]); if (n >= 8) for (const q of [1, -1]) for (const [a, l, m, y] of [[16, 21, X.C, 0], [42, 17, X.A, -1], [68, 13, X.C, -2]]) hc(m, [q * 11.6, -2 + y, 18], [q * (11.6 + S(a) * l), -5 + y, 18 + C(a) * l], 3.4, 0.4, { flat: k.hflat() }); if (n >= 10) { const z = 40 + Math.sin(k.time * 2) * 1.2; k.star(hc, X.GLOW, [0, 6, z], 6.4, { n: 4, flat: k.hflat() }); } },
    // เสื้อ: เหรียญตรากลางอกกับหมุดบ่า -> เขาทองสองบ่า -> ตราเรืองแสง
    top(k, n) { const { X, uc, ue } = k; ue(X.A, [0, 8.6, 17.6], [3.4, 1.3, 3.4]); ue(X.GEM, [0, 9.7, 17.6], [2, 0.9, 2]); for (const q of [1, -1]) { uc(X.A, [q * 4, 5.6, 22.6], [q * 1.4, 8.4, 19.4], 0.8); if (n < 8) { uc(X.A, [q * 11, 1, 25], [q * 14.6, 1, 32], 2.6, 0.4); } else { k.horn(uc, X.A, [[q * 11, 2, 25], [q * 18.6, 1, 28.6], [q * 22.4, 0, 39]], 2.8, 0.4); uc(X.C, [q * 12, 1.6, 24], [q * 23, 0, 27], 1.9, 0.3); } } if (n >= 8) k.star(uc, X.A, [0, 9, 17.6], 6.4, { n: 4 }); if (n >= 10) { k.star(uc, X.GLOW, [0, 10, 17.6], 4.6, { n: 4 }); for (const q of [1, -1]) ue(X.GLOW, [q * 22.6, 0, 41], [1.7, 1.7, 2.2]); } },
    bottom(k, n) { const { X, lc, le, V3: { add, mul } } = k; for (const l of k.s.legs) { const f = k.V3.mv(l.F, [0, 1, 0]), x = Math.sign(l.hj[0] - k.s.hip[0]) || 1, at = (a, b, c, o) => add(add(a, mul(f, b)), [x * (o || 0), 0, c]); le(X.A, at(l.kn, 3, 0), [3.5, 2.2, 4]); lc(X.A, at(l.kn, 4, 2), at(l.kn, 7.4, 8), 2.3, 0.4); le(X.GEM, at(l.kn, 5, -0.6), [1.5, 0.9, 1.7]); if (n >= 8) for (const [o, h, w, m] of [[7.6, 17, 3, X.C], [10, 10.6, 2.7, X.A], [9.4, 4.6, 2.2, X.C]]) lc(m, at(l.an, -0.6, 1.8, 2), at(l.an, -3, h, o), w, 0.3); if (n >= 10) { le(X.GLOW, at(l.kn, 5.2, -0.4), [2.2, 1.2, 2.5]); le(X.GLOW, at(l.an, 1, 3, 3.4), [2, 2, 2.4]); lc(X.GLOW, at(l.kn, 7.4, 8), at(l.kn, 8.2, 10.6), 1, 0.3); } } },
    // โล่: ขอบทองมีแฉก -> ปีกสองข้างกับอัญมณี -> ดาวเรือง
    shield(k, n) { const { M, X } = k, b = M.board; if (!b) return; const p = b.p, f = { flat: [b.n, 1.9] }; for (const a of n >= 8 ? [0, 180] : [0, 90, 180, 270]) M.cone(X.A, p(S(a) * 8.6, 1.4, C(a) * 9.4), p(S(a) * 13.6, 1.4, C(a) * 15.4), 2.8, 0.4, f); if (n >= 8) for (const q of [1, -1]) for (const [a, l, m] of [[34, 21, X.C], [62, 19, X.A], [90, 16, X.C]]) M.cone(m, p(q * 6, 0.6, 1), p(q * (3 + S(a) * l), -0.4, 1 + C(a) * l), 3.6, 0.4, f); M.ell(X.GEM, p(0, 4, -6.4), [2.2, 1.3, 2.2], { ax: b.ax }); if (n >= 10) { const g = M.grp(); for (let i = 0; i < 4; i++) M.cone(X.GLOW, p(0, 4.6, 7.6), p(S(i * 90) * 5, 4.6, 7.6 + C(i * 90) * 5), 1.9, 0.2, Object.assign({ g }, f)); } },
    weapon(k, n) { const { X } = k; k.weap((g, a) => { const [l, e] = a.g, z = a.z, w = a.w; g.ball(X.A, [l, e], [1.5 * z, 2.6 * z, w + 1]); for (const s of [1, -1]) g.ball(X.GEM, [l, e, s * (w + 0.7)], [1.7 * z, 1.7 * z, 1]); for (const s of [1, -1]) if (n < 8) g.line(X.A, [l, e + s * 1.6 * z], [l + 1.6 * z, e + s * 8 * z], 2.2 * z, 0.3); else { g.line(X.A, [l, e + s * 1.6 * z], [l + 1 * z, e + s * 7.4 * z], 2 * z, 1.4 * z); g.line(X.A, [l + 1 * z, e + s * 7.4 * z], [l + 10 * z, e + s * 10.4 * z], 2 * z, 0.3); } if (n >= 8) g.ball(X.C, a.p, [2.2 * z, 2.4 * z, 2.4 * z]); if (n >= 10) { const [h, c] = a.h; for (const s of [1, -1]) { g.line(X.GLOW, [l + 2 * z, e, s * (w + 0.3)], [h + 5 * z, c, s * (w + 0.3)], 1.5 * z, 0.7); g.ball(X.GLOW, [l + 8.4 * z, e + s * 9.8 * z], 2 * z); } } }); },
    // เครื่องประดับ: สายทองพาดบ่า -> ขนนกทองหลังบ่า -> วงแหวนดาวหลังไหล่
    accessory(k, n) { const { X, uc, ue } = k; for (const q of [1, -1]) { ue(X.A, [q * 9.6, 5.4, 21.4], [3.6, 2, 3.6]); ue(X.GEM, [q * 9.8, 7.2, 21.6], [1.7, 1, 1.7]); for (const y of [-1.6, 1, 3.6]) uc(X.A, [q * 13.4, y, 21], [q * 14.6, y, 15.4], 1.2, 0.8); } for (const [d, z] of [[0, 11.4], [1.2, 14.6]]) k.path(uc, X.A, [[-9.4, 5.4, 21], [-7, 8.4 + d * 0.3, z], [-1.4, 8.4 + d * 0.3, z + 3.4], [1.6, 7.2, 20]], [1.2, 1.2, 1.2, 1.2]); if (n >= 8) for (const q of [1, -1]) for (const [a, l, m] of [[24, 24, X.A], [44, 20, X.C]]) uc(m, [q * 5, -6, 19], [q * (5 + S(a) * l), -10, 19 + C(a) * l], 2.6, 0.3, { flat: k.uflat(1.9) }); if (n >= 10) for (let i = 0; i < 5; i++) { const a = -80 + i * 40 + Math.sin(k.time) * 6; k.star(uc, X.GLOW, [S(a) * 24, -12, 18 + C(a) * 24], 2.8, { n: 4 }); } }
  };
  const orbit = (k, i, n) => { const a = i * 360 / Math.max(3, n) + k.time * 40, c = [S(a) * 25, C(a) * 25, 15 + 8 * Math.sin(i * 2.4 + k.time * 1.4)]; k.shard(k.uc, k.X.B, c, 2.7); };

  // ---------------- สี: หม่นเมื่อยังไม่ตีบวก และย้อมสี
  const hx = q => [1, 3, 5].map(i => parseInt(q.slice(i, i + 2), 16)), mixc = (a, b, t) => { const p = hx(a), q = hx(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const CH = { metal: ['STEEL'], trim: ['GOLD'], cloth: ['CLOTH', 'CAPE'] };      // ย้อมได้ 3 ช่อง  ชิ้นไหนใช้วัสดุอื่นเป็นหลัก ใส่ dye: { metal: ['A'] } ในชิ้นนั้น
  // สีเพิ่มของชุด: SETS[ชื่อ].tints = [{ name, paint: { วัสดุ: '#สี' }, weapon }]  เลือกด้วย { set, tint: 1 }
  const tinted = it => { const t = SETS[it.set] && SETS[it.set].tints; return it.tint && t && t[it.tint - 1] || null; };
  function colours(piece, item, slot) {
    const p = Object.assign({}, piece.paint), v = tinted(item), c0 = v && (slot === 'weapon' && v.weapon || v.paint); for (const m in c0) if (m in p) p[m] = c0[m]; const ch = Object.assign({}, CH, piece.dye), y = item.dye, one = c => y && (typeof y === 'string' ? DYES[y] : DYES[y[c]]) || {};
    if (item.plus !== undefined && item.plus < 3 && !(SETS[item.set] && SETS[item.set].costume)) for (const m in p) p[m] = mixc(m === 'GOLD' && p.STEEL ? p.STEEL : p[m], '#8d8078', 0.34);
    if (y) for (const c in ch) { const d = one(c); if (d[c]) ch[c].forEach((m, i) => { p[m] = i ? mixc(d[c], '#3a2a44', 0.24) : d[c]; }); } return p;      // ย้อมแล้วได้สีที่เลือกตรงๆ แม้ยังไม่ตีบวก
  }

  // คำในชื่อ: หายากขึ้นไปวัสดุเน้นเปลี่ยนตามสีของคำ  อีพิคขึ้นไปมีของชิ้นเล็ก
  const TINT = { top: { CAPE: ['A', 0.78], GOLD: ['B', 0.6] }, bottom: { CAPE: ['A', 0.78], GOLD: ['B', 0.6], PANTS: ['A', 0.3] }, shield: { CLOTH: ['A', 0.85], GOLD: ['B', 0.7] }, weapon: { GEM: ['A', 1], GOLD: ['B', 0.62], LEATHER: ['D', 0.62], BLADE: ['A', 0.2], WOOD: ['A', 0.24] } }, wordOf = it => it.name && it.rar !== 4 && G.word ? G.word(it.name) : null;
  function named(P, it, s) { const w = wordOf(it), t = TINT[s]; if (!w || !t || !(it.rar >= 1)) return P; const paint = Object.assign({}, P.paint), T = P.tint || t; for (const m in T) if (paint[m]) paint[m] = mixc(paint[m], w.paint[T[m][0]], T[m][1]); return Object.assign({}, P, { paint }); }
  // วางของชิ้นเล็กของแต่ละช่อง
  const PLACE = {
    top: (k, d) => k.deco(d, k.up([-5.4, 9.2, 19.4]), k.s.U, 0.95), bottom: (k, d) => k.deco(d, k.bp([-6.4, 7.6, -1.6]), mm(k.s.B, rz(30)), 0.95),
    shield: (k, d) => { const b = k.M.board; if (b) k.deco(d, b.p(0, 3.8, 0.6), b.ax, 1.5); },
    weapon: (k, d) => k.weap((g, a) => { const [l, e] = a.g; for (const s of [1, -1]) k.deco(d, g.p(l + 1.2 * a.z, e, s * (a.w + 0.9 * a.z)), cols(mul(g.e, s), mul(g.x, s), g.d), a.z * 0.86); }),
    // เครื่องประดับ: ที่อยู่ตามชนิดของ
    accessory: (k, d) => { if (k.icon) return void k.deco(d, k.up([0, 9, 9]), mm(k.s.U, rx(-6)), 3.1); const z = k.item.rar >= 2 ? 1.45 : 1.15, U = k.s.U, at = spot(k.item.name || ''); if (at === 'neck') k.deco(d, k.up([0, 9.6, 14.6]), U, z); else if (at === 'breast') k.deco(d, k.up([5.4, 8.8, 20]), U, z); else if (at === 'belt') k.deco(d, k.bp([7.6, 6, -2.4]), mm(k.s.B, rz(-44)), z * 1.05); else if (at === 'back') k.deco(d, k.bp([3.4, -8.6, -1]), mm(k.s.B, rz(168)), z * 1.7); else if (at === 'ear') { for (const q of [1, -1]) k.deco(d, k.hp([q * 12.6, 1.4, 3.4]), mm(k.s.H, rz(-q * 62)), z * 0.62); } else if (at === 'ankle') { const l = k.s.legs[0]; k.deco(d, add(l.an, mv(l.F, [2.2, 4, 3.4])), mm(l.F, rz(-28)), z * 0.8); } else { const a = k.arm(-1), e = unit(sub(a.ha, a.el)), y = unit(sub([-0.75, 0.66, 0.1], mul(e, -0.75 * e[0] + 0.66 * e[1] + 0.1 * e[2]))), up = mul(e, -1); k.deco(d, add(add(a.ha, mul(e, at === 'ring' ? -0.4 : -3.4)), mul(y, 3.6)), cols(cross(y, up), y, up), z * (at === 'ring' ? 0.72 : 0.86)); } }
  };
  const SPOTS = [['ankle', /ข้อเท้า/], ['ring', /^แหวน/], ['wrist', /^(กำไล|เนตร)/], ['ear', /^ต่างหู/], ['back', /^พวงหาง/], ['breast', /^(เข็มกลัด|ขน|ปีก|กุหลาบ|ฟองฝัน|เหรียญผู้)/], ['neck', /^(จี้|สร้อย|ห่วง|นกหวีด|เหรียญ|หัวใจ|ปริซึม|ลูกแก้ว|เศษดาว|เครื่องราง|แว่น)/]], spot = n => { const q = n && SPOTS.find(s => s[1].test(n)); return q ? q[0] : n ? 'belt' : 'neck'; };

  const norm = v => !v ? null : typeof v === 'string' ? { set: v } : v;
  // ใส่ครบเซ็ตบอส 3 ชิ้น เสื้อกับกางเกงเปลี่ยนเป็นของบอสด้วย (full)
  const complete = w => { const a = ['helmet', 'weapon', 'accessory'].map(s => w[s] && w[s].set); return a[0] && a[0] === a[1] && a[1] === a[2] && SETS[a[0]] && SETS[a[0]].full || null; };
  // items: ช่อง -> ชื่อชุด หรือ { set, plus, power, dye }   คืนชุดที่ประกอบแล้ว ส่งให้ hero.dress()
  function outfit(items, kind) {
    let shape = null, back = 0; const w = {}, gear = {}, paint = {}, adds = [], sews = []; for (const s of SLOTS) w[s] = norm(items && items[s]); const F = complete(w); let star = 0; const stars = SLOTS.filter(s => w[s] && w[s].plus >= 10).length;
    for (const s of SLOTS) {
      const it = w[s]; if (!it) continue; const P0 = F && F[s] && !it.keep ? F[s] : SETS[it.set] && SETS[it.set][s], boss = !!(SETS[it.set] && SETS[it.set].full), skin = !!(SETS[it.set] && SETS[it.set].costume), own = s === 'weapon' && globalThis.AldriaWeapons && globalThis.AldriaWeapons.wear ? globalThis.AldriaWeapons.wear(!skin && it.kind || kind, { name: boss || skin ? undefined : it.name, set: boss ? it.set : skin ? it.set + (it.tint ? '~' + it.tint : '') : undefined, rar: it.rar, plus: it.plus }) : null, wd = boss || own ? null : wordOf(it), P = own ? own : P0 && !boss ? named(s === 'shield' && it.shape && G.SHIELDS && G.SHIELDS[it.shape] ? shaped(P0, it.shape) : P0, it, s) : P0; if (it.set && !SETS[it.set]) throw new Error('ไม่รู้จักชุด ' + it.set);
      if (P) { if (P.kind !== undefined) gear[s] = P.kind; else if (P.make && s !== 'helmet') gear[s] = 'bare'; if (own) shape = own; if (P.back > back) back = P.back; paint[s] = colours(P, own && (skin || it.rar >= 1) ? { plus: 3, dye: it.dye } : it, s); if (P.sew) sews.push({ id: it.set + '/' + s, slot: s, fn: P.sew }); if (P.make) adds.push({ slot: s, fn: (M, q) => { P.make(new H.Tailor(M, q, s), it); M.head = M.abs = false; } }); if (P.add) adds.push({ slot: s, fn: (M, q, h, g) => P.add(kit(M, q, h, g, it)) }); }
      if (wd && PLACE[s] && (it.rar >= 2 || s === 'accessory')) { const c = 'word_' + s; paint[c] = colours({ paint: wd.paint }, { plus: it.rar >= 1 ? 3 : 0 }); adds.push({ slot: s === 'weapon' ? 'weapon' : c, as: c, tag: s, fn: (M, q, h, g) => PLACE[s](kit(M, q, h, g, it), wd.deco) }); }
      if (it.plus >= 5 && PLUS[s]) { const c = 'plus_' + s, q = P && P.paint && P.paint.GOLD; paint[c] = q ? Object.assign({}, TRIM, { A: mixc(TRIM.A, q, 0.45) }) : TRIM; adds.push({ slot: s === 'weapon' ? 'weapon' : 'plus', as: c, tag: s, fn: (M, q, h, g) => PLUS[s](kit(M, q, h, g, it), it.plus) }); }
      if (it.plus >= 10) { paint.plus = TRIM; const i = star++; adds.push({ slot: 'plus', fn: (M, q, h) => orbit(kit(M, q, h, null, it), i, stars) }); }
      if (it.power) { const W = POWERS[it.power]; if (!W) throw new Error('ไม่รู้จักพลัง ' + it.power); if (W[s]) { const c = 'power_' + s; paint[c] = W.paint; adds.push({ slot: s === 'weapon' ? 'weapon' : c, as: c, tag: s, fn: (M, q, h, g) => W[s](kit(M, q, h, g, it)) }); } }
    }
    if (F && F.fx) { paint.fx = F.fx.paint; adds.push({ slot: 'fx', tag: 'fx', fn: (M, q, h) => { if (!h.forIcon) F.fx.add(kit(M, q, h, null, w.accessory)); } }); }
    const o = { gear, paint, adds, sews }; if (shape) o.shape = shape; if (back) o.back = back; return o;      // back = ของบนหลังหนาแค่ไหน อาวุธที่สะพายขยับออกไปอยู่ข้างนอก
  }
  // โล่ทรงตามชื่อ: ใช้สีของทรงผสมวัสดุของดัน
  const shaped = (P, n) => { const q = G.SHIELDS[n], a = P.paint, main = a.STEEL || a.WOOD || a.CLOTH, paint = Object.assign({}, q.paint); for (const m of q.main || ['A']) paint[m] = mixc(paint[m], main, 0.42); if (a.GOLD) paint.GOLD = mixc(paint.GOLD || a.GOLD, a.GOLD, 0.6); return { kind: n, paint, dye: { metal: q.main || ['A'] } }; };
  const wear = (hero, items) => { const o = items ? outfit(items, hero.w.th) : null; hero.worn = items || null; return hero.dress(o); };

  // ---------------- ต่อกับ game/items: AldriaGear.wear(hero, AldriaGear.from(S))   it.d = เลขดันที่ดรอป (ยังไม่มีก็เดาจากเลเวลของชิ้น)
  // ชิ้นที่มีหน้าตาของตัวเองตามชื่อ (หมวกของใบ 20) ลงทะเบียนเป็น SETS['หมวก/ชื่อหมวก']   ตู้เสื้อผ้า (ใบ 19) เขียน S.wardrobe.worn[ช่อง] = { set, tint, dye, hide }
  const SLOT_TH = { 'อาวุธ': 'weapon', 'หมวก': 'helmet', 'เสื้อ': 'top', 'กางเกง (รวมรองเท้า)': 'bottom', 'เครื่องประดับ': 'accessory', 'มือรอง: โล่': 'shield' }, AREA = ['ไร่ร้าง', 'ป่าไผ่', 'เหมืองทอง', 'หมู่บ้านหมอก', 'โรงหุ่น', 'ภูเขาไฟ', 'หอระฆังดาว'];
  const BOSS = { 'เซ็ตนายอำเภอหลับใหล': 'หมีนายอำเภอ', 'เซ็ตหมูป่าตะกละ': 'หมูป่าตะกละ', 'เซ็ตคางคกมือปืนทอง': 'คางคกทองคำ', 'เซ็ตจิ้งจอกในหมอก': 'จิ้งจอกในหมอก', 'เซ็ตอัศวินงูเชิดหุ่น': 'งูเชิดหุ่น', 'เซ็ตกระทิงลาวา': 'กระทิงลาวา', 'เซ็ตราชสีห์ดาวตก': 'ราชสีห์ดาวตก' };
  function look(it) {
    const slot = SLOT_TH[it.slot], d = it.d || Math.max(1, Math.min(7, Math.ceil(it.lv / 14))), p = it.pow && it.pow[0], own = it.slot + '/' + it.name, area = AREA[d - 1], line = area + '/' + it.type, o = { slot, set: it.set ? BOSS[it.set] : SETS[own] ? own : (slot === 'top' || slot === 'bottom') && SETS[line] ? line : area, plus: it.plus || 0, power: p && POWERS[p] && POWERS[p][slot] ? p : undefined };
    if (!it.set && !SETS[own]) { o.name = it.name; o.rar = it.rar; if (slot === 'shield' && G.SHIELDS && G.SHIELDS[it.name]) o.shape = it.name; } if (slot === 'weapon' && it.type) o.kind = it.type; return o;
  }
  const from = S => { const w = {}, o = S.wardrobe && S.wardrobe.worn || {}; for (const k in S.equip) if (S.equip[k]) { const q = look(S.equip[k]), c = o[q.slot] || {}; if (c.hide) continue; if (c.set) { q.set = c.set; q.keep = true; delete q.name; delete q.rar; delete q.shape; } if (c.tint) q.tint = c.tint; if (c.dye) q.dye = c.dye; w[q.slot] = q; } return w; };

  // ---------------- ไอคอน: ปั้นจากชิ้นเดียวกับที่ใส่บนตัว จึงหน้าตาตรงกันเสมอ  คืนรูปทรงกับสี ส่งต่อให้ H.renderer().render()
  const POSE = {};
  function piece(slot, item, o) {
    o = o || {}; const it = norm(item), key = (o.weapon || 'ดาบ') + slot, h = POSE[key] || (POSE[key] = new (H.Base || H.Hero)({ sin: 'โทสะ', weapon: o.weapon || 'ดาบ' })); h.lite = h.forIcon = true; h.face(slot === 'accessory' ? 1.1 : 1.05, true); h.play('idle', { blend: 0 }); wear(h, { [slot]: it });
    const P = h.pose(), out = new H.Model(), F = M => { const t = H.TAGS[slot]; for (let i = 0; i < M.n; i++) if (M.b[i * 32 + 23] === t) { out.b.set(M.b.subarray(i * 32, i * 32 + 32), out.n * 32); out.n++; } };
    if (slot === 'shield' || slot === 'weapon') {      // วางเอียงหันหน้าเข้าจอ ไม่ใช่ท่าที่สะพายอยู่
      const M = new H.Model(), A = h.layers.gear.adds; M.map = h.maps && h.maps[slot] || null; M.tag = slot; if (slot === 'shield') H.shield(M, [0, 0, 0], [-0.22, -1, 0.3], h.look.gear.shield || 'knight', [0.1, 0, 1]);
      else { const wide = { knuckle: 4.6, claw: 4.6, thread: 3.4, pistol: 6 }[h.w.id] || 9; h.play('ready', { blend: 0 }); const R = h.pose(), fr = h.frames(R, h.solve(R, true), h.rot(R), true).map((f, i) => { const d = i ? [-0.62, 0.05, 0.78] : [0.62, 0.05, 0.78]; return { g: H.gripTo(M, [i ? wide : fr2(h) ? -wide : 0, i * 3, i * (9 - wide) * 0.8], d, [0.1, -1, 0.35]), st: f.st }; }); if (h.own && fr.length > 1) fr.forEach((f, i) => { const s = i ? -1 : 1, w = { knuckle: 7, claw: 6.4, pistol: 7 }[h.w.id] || 3.6; f.g = H.gripTo(M, [s * w, 0, 0], [s * 0.46, 0.05, 0.88], [0.1, -1, 0.35]); });      // ทรงของตัวเอง: กางเป็นรูปวี เห็นครบสองเล่ม
        fr.forEach((f, i) => h.shape(f.g, f.st, i)); for (const a of A) if (a.slot === 'weapon') { M.map = h.maps[a.as || a.slot] || null; a.fn(M, h.solve(R, true), h, fr); } }
      F(M);
    } else F(h.build(P, true)); return { M: out, pal: h.pal };
  }
  const fr2 = h => !!h.w.ready[0].ld;
  const ICONS = new Map(), ZOOM = { spear: 1.42, halberd: 1.42, scythe: 1.22, staff: 1.2, scepter: 1.3, gsword: 1.12 };      // อาวุธด้ามยาว ให้หัวใหญ่ ด้ามเลยขอบ
  // หาส่วนที่มีภาพแล้วคิดว่าต้องย่อขยายและวางตรงไหนในช่องจัตุรัส px   d = RGBA
  function fit(d, w, h, px, slot, o) { let x0 = w, y0 = h, x1 = 0, y1 = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } const W = x1 - x0 + 1, Q = y1 - y0 + 1, id = slot === 'weapon' && H.weaponId(o && o.weapon || 'ดาบ'), m = ZOOM[id] || 1, z = px * 0.94 / Math.max(W, Q) * m; return { x0, y0, w: W, h: Q, z, x: m > 1 ? px * 0.97 - W * z : (px - W * z) / 2, y: m > 1 ? px * 0.03 : (px - Q * z) / 2 }; }
  // แตะ DOM: คืน canvas จัตุรัส  px = ขนาดจริงบนจอ (คูณ devicePixelRatio มาก่อน)  เก็บไว้ใช้ซ้ำ
  function icon(slot, item, px, o) {
    const key = [slot, JSON.stringify(item), px, o && o.weapon].join(); let c = ICONS.get(key); if (c) return c; const { M, pal } = piece(slot, item, o); c = document.createElement('canvas'); c.width = c.height = px; if (!M.n) return c; const R = H.renderer(), B = H.bounds(M), k = Math.min(6, 2.2 * px / Math.max(B[2] - B[0], B[3] - B[1])), r = R.render(M, pal, k, [0, 0, 0, 0]), t = document.createElement('canvas'); t.width = r.w; t.height = r.h; const g = t.getContext('2d', { willReadFrequently: true }); g.drawImage(r.cv, r.sx, r.sy, r.w, r.h, 0, 0, r.w, r.h);
    const f = fit(g.getImageData(0, 0, r.w, r.h).data, r.w, r.h, px, slot, o), q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; if (f.w > 0) q.drawImage(t, f.x0, f.y0, f.w, f.h, f.x, f.y, f.w * f.z, f.h * f.z); if (ICONS.size > 600) ICONS.delete(ICONS.keys().next().value); ICONS.set(key, c); return c;
  }

  Object.assign(G, { SLOTS, SETS, POWERS, DYES, STAGES, PLUS, AREA, BOSS, SLOT_TH, kit, outfit, wear, look, from, piece, icon, colours, tinted, mixc, ANCHOR, spot, fit });
})();
