// gear.js: ใส่ไอเท็มแล้วหน้าตาอัศวินเปลี่ยนจริง  โหลดหลัง game/heroes  ไม่แตะ DOM   วิธีใช้อยู่ใน ../README.md
//   AldriaGear.wear(hero, { helmet: { set: 'ภูเขาไฟ', plus: 8, power: 'มังกรไพร', dye: 'ดำแดง' }, top: 'ป่าไผ่', ... })
// ชิ้น (piece) = { kind: โครงของ game/heroes (cowboy samurai knight robe ninja coat hunter) หรือชื่ออื่น = ไม่มีโครง, paint: { วัสดุ: '#สี' }, add(k): ของที่ปั้นเพิ่ม }
//   ตัดใหม่ทั้งชิ้น: make(t) วาดด้วยช่างตัดเสื้อ H.Tailor แทนโครง  sew(w) ผ้าที่พลิ้วจริงของชิ้นนั้น (H.Sew ใน game/heroes/src/model.js)  ใช้ร่วมกับ kind และ add ได้
(function () {
  const H = globalThis.AldriaHeroes, { add, sub, mul, unit, cross, mix3, mv, mm, rx, ry, rz, S, C } = H.V3, X = H.MAT, HEAD = 0.76, SLIM = 0.9;
  const SLOTS = ['helmet', 'top', 'bottom', 'shield', 'weapon', 'accessory'], SETS = {}, POWERS = {}, DYES = {}, STAGES = [3, 5, 8, 10];

  // ---------------- เครื่องมือปั้น: พิกัด x ขวา y หน้า z ขึ้น   h* = เทียบหัว  u* = เทียบอก  b* = เทียบสะโพก  l* = เทียบแกนโลก
  // c = แท่ง (จุดต้น จุดปลาย รัศมีต้น ปลาย)  e = วงรี (กลาง ขนาด)  b = กล่อง   วัสดุใช้ k.X.STEEL ฯลฯ  A B C D = สีเสริมมีเส้น  GLOW GLOW2 GLOW3 = สีเรืองไม่มีเงา
  function kit(M, s, hero, grips, item) {
    const frame = (org, ax, k) => p => add(org, mul(mv(ax, [p[0] * (k === 1 ? 1 : SLIM), p[1], p[2]]), k)), hp = frame(s.neck, s.H, HEAD), up = p => s.at(p[0], p[1], p[2], s.U), bp = p => s.at(p[0], p[1], p[2], s.B), lp = p => p;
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
    return k;
  }

  // ---------------- ตีบวก: ใช้ได้กับทุกชุด   +0 สีหม่นไม่มีขอบทอง  +3 สีจริงขอบทอง  +5 +8 มีของเพิ่มตามช่อง  +10 ได้เสี้ยวดาวลอยชิ้นละ 1 เม็ด
  const TRIM = { A: '#ffcf4a', B: '#c3a6ff', C: '#fff3d0', GEM: '#d9503f', GLOW: '#fff0a8' };
  const PLUS = {
    helmet(k, n) { const { X, hc, he } = k; if (n >= 5) { hc(X.A, [0, 13, 24], [0, 12.4, 31], 1.9, 0.5); he(X.GEM, [0, 13.4, 22.6], [2.2, 1.4, 2.6]); } if (n >= 8) for (const q of [1, -1]) for (const [a, l, m, y] of [[18, 17, X.C, 0], [42, 14, X.A, -1], [66, 11, X.C, -2]]) hc(m, [q * 11.6, -2 + y, 18], [q * (11.6 + S(a) * l), -5 + y, 18 + C(a) * l], 3, 0.4, { flat: k.hflat() }); },
    top(k, n) { const { X, uc } = k; if (n >= 5) for (const q of [1, -1]) uc(X.A, [q * 10.6, 0.6, 23.4], [q * 14, 0.6, 28], 2, 0.4); if (n >= 8) { k.star(uc, X.A, [0, 9, 17], 5.4, { n: 4 }); k.ue(X.GEM, [0, 9.8, 17], [1.7, 1, 1.7]); for (const q of [1, -1]) k.horn(uc, X.A, [[q * 12, 2, 26], [q * 17.6, 1, 29], [q * 20.6, 0, 37]], 2.5, 0.4); } },
    bottom(k, n) { if (n < 5) return; const { X, lc, V3: { add } } = k; for (const l of k.s.legs) { const f = k.V3.mv(l.F, [0, 1, 0]); lc(X.A, add(l.kn, k.V3.mul(f, 3)), add(add(l.kn, k.V3.mul(f, 6)), [0, 0, 2.6]), 1.7, 0.4); if (n >= 8) for (const [b, h] of [[5, 8], [3.6, 4.6]]) lc(X.C, add(l.an, [0, 0, 1.6]), add(add(l.an, k.V3.mul(f, -b - 3)), [0, 0, h]), 1.9, 0.3); } },
    shield(k, n) { },
    weapon(k, n) { if (n < 5) return; const { X } = k, w = k.hero.w; for (const { g } of k.grips) { const t = Math.max(6, w.tip); if (n >= 5) g.ball(X.GEM, [t * 0.14, 0, 0], [2.1, 2.1, 2.1]); if (n >= 8) for (const e of [1, -1]) g.line(X.A, [t * 0.16, e * 2.4], [t * 0.34, e * 5.4], 1.4, 0.3); } },
    accessory(k, n) { }
  };
  const orbit = (k, i, n) => { const a = i * 360 / Math.max(3, n) + k.time * 40, c = [S(a) * 25, C(a) * 25, 15 + 8 * Math.sin(i * 2.4 + k.time * 1.4)]; k.shard(k.uc, k.X.B, c, 2.7); };

  // ---------------- สี: หม่นเมื่อยังไม่ตีบวก และย้อมสี
  const hx = q => [1, 3, 5].map(i => parseInt(q.slice(i, i + 2), 16)), mixc = (a, b, t) => { const p = hx(a), q = hx(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const CH = { metal: ['STEEL'], trim: ['GOLD'], cloth: ['CLOTH', 'CAPE'] };      // ย้อมได้ 3 ช่อง  ชิ้นไหนใช้วัสดุอื่นเป็นหลัก ใส่ dye: { metal: ['A'] } ในชิ้นนั้น
  // สีเพิ่มของชุด: SETS[ชื่อ].tints = [{ name, paint: { วัสดุ: '#สี' }, weapon }]  เลือกด้วย { set, tint: 1 }
  const tinted = it => { const t = SETS[it.set] && SETS[it.set].tints; return it.tint && t && t[it.tint - 1] || null; };
  function colours(piece, item, slot) {
    const p = Object.assign({}, piece.paint), v = tinted(item), c0 = v && (slot === 'weapon' && v.weapon || v.paint); for (const m in c0) if (m in p) p[m] = c0[m]; const ch = Object.assign({}, CH, piece.dye), y = item.dye, one = c => y && (typeof y === 'string' ? DYES[y] : DYES[y[c]]) || {};
    if (item.plus !== undefined && item.plus < 3) for (const m in p) p[m] = mixc(m === 'GOLD' && p.STEEL ? p.STEEL : p[m], '#8d8078', 0.34);
    if (y) for (const c in ch) { const d = one(c); if (d[c]) ch[c].forEach((m, i) => { p[m] = i ? mixc(d[c], '#3a2a44', 0.24) : d[c]; }); } return p;      // ย้อมแล้วได้สีที่เลือกตรงๆ แม้ยังไม่ตีบวก
  }

  const norm = v => !v ? null : typeof v === 'string' ? { set: v } : v;
  // ใส่ครบเซ็ตบอส 3 ชิ้น เสื้อกับกางเกงเปลี่ยนเป็นของบอสด้วย (full)
  const complete = w => { const a = ['helmet', 'weapon', 'accessory'].map(s => w[s] && w[s].set); return a[0] && a[0] === a[1] && a[1] === a[2] && SETS[a[0]] && SETS[a[0]].full || null; };
  // items: ช่อง -> ชื่อชุด หรือ { set, plus, power, dye }   คืนชุดที่ประกอบแล้ว ส่งให้ hero.dress()
  function outfit(items) {
    const w = {}, gear = {}, paint = {}, adds = [], sews = []; for (const s of SLOTS) w[s] = norm(items && items[s]); const F = complete(w); let star = 0; const stars = SLOTS.filter(s => w[s] && w[s].plus >= 10).length;
    for (const s of SLOTS) {
      const it = w[s]; if (!it) continue; const P = F && F[s] && !it.keep ? F[s] : SETS[it.set] && SETS[it.set][s]; if (it.set && !SETS[it.set]) throw new Error('ไม่รู้จักชุด ' + it.set);
      if (P) { if (P.kind !== undefined) gear[s] = P.kind; else if (P.make && s !== 'helmet') gear[s] = 'bare'; paint[s] = colours(P, it, s); if (P.sew) sews.push({ id: it.set + '/' + s, slot: s, fn: P.sew }); if (P.make) adds.push({ slot: s, fn: (M, q) => { P.make(new H.Tailor(M, q, s), it); M.head = M.abs = false; } }); if (P.add) adds.push({ slot: s, fn: (M, q, h, g) => P.add(kit(M, q, h, g, it)) }); }
      if (it.plus >= 5 && PLUS[s]) { paint.plus = TRIM; adds.push({ slot: s === 'weapon' ? 'weapon' : 'plus', as: 'plus', tag: s, fn: (M, q, h, g) => PLUS[s](kit(M, q, h, g, it), it.plus) }); }
      if (it.plus >= 10) { paint.plus = TRIM; const i = star++; adds.push({ slot: 'plus', fn: (M, q, h) => orbit(kit(M, q, h, null, it), i, stars) }); }
      if (it.power) { const W = POWERS[it.power]; if (!W) throw new Error('ไม่รู้จักพลัง ' + it.power); if (W[s]) { const c = 'power_' + s; paint[c] = W.paint; adds.push({ slot: s === 'weapon' ? 'weapon' : c, as: c, tag: s, fn: (M, q, h, g) => W[s](kit(M, q, h, g, it)) }); } }
    }
    return { gear, paint, adds, sews };
  }
  const wear = (hero, items) => { const o = items ? outfit(items) : null; hero.worn = items || null; return hero.dress(o); };

  // ---------------- ต่อกับ game/items: AldriaGear.wear(hero, AldriaGear.from(S))   it.d = เลขดันที่ดรอป (ยังไม่มีก็เดาจากเลเวลของชิ้น)
  // ชิ้นที่มีหน้าตาของตัวเองตามชื่อ (หมวกของใบ 20) ลงทะเบียนเป็น SETS['หมวก/ชื่อหมวก']   ตู้เสื้อผ้า (ใบ 19) เขียน S.wardrobe.worn[ช่อง] = { set, tint, dye, hide }
  const SLOT_TH = { 'อาวุธ': 'weapon', 'หมวก': 'helmet', 'เสื้อ': 'top', 'กางเกง (รวมรองเท้า)': 'bottom', 'เครื่องประดับ': 'accessory', 'มือรอง: โล่': 'shield' }, AREA = ['ไร่ร้าง', 'ป่าไผ่', 'เหมืองทอง', 'หมู่บ้านหมอก', 'โรงหุ่น', 'ภูเขาไฟ', 'หอระฆังดาว'];
  const BOSS = { 'เซ็ตนายอำเภอหลับใหล': 'หมีนายอำเภอ', 'เซ็ตหมูป่าตะกละ': 'หมูป่าตะกละ', 'เซ็ตคางคกมือปืนทอง': 'คางคกทองคำ', 'เซ็ตจิ้งจอกในหมอก': 'จิ้งจอกในหมอก', 'เซ็ตอัศวินงูเชิดหุ่น': 'งูเชิดหุ่น', 'เซ็ตกระทิงลาวา': 'กระทิงลาวา', 'เซ็ตราชสีห์ดาวตก': 'ราชสีห์ดาวตก' };
  function look(it) { const slot = SLOT_TH[it.slot], d = it.d || Math.max(1, Math.min(7, Math.ceil(it.lv / 14))), p = it.pow && it.pow[0]; return { slot, set: it.set ? BOSS[it.set] : SETS[it.slot + '/' + it.name] ? it.slot + '/' + it.name : AREA[d - 1], plus: it.plus || 0, power: p && POWERS[p] && POWERS[p][slot] ? p : undefined }; }
  const from = S => { const w = {}, o = S.wardrobe && S.wardrobe.worn || {}; for (const k in S.equip) if (S.equip[k]) { const q = look(S.equip[k]), c = o[q.slot] || {}; if (c.hide) continue; if (c.set) { q.set = c.set; q.keep = true; } if (c.tint) q.tint = c.tint; if (c.dye) q.dye = c.dye; w[q.slot] = q; } return w; };

  // ---------------- ไอคอน: ปั้นจากชิ้นเดียวกับที่ใส่บนตัว จึงหน้าตาตรงกันเสมอ  คืนรูปทรงกับสี ส่งต่อให้ H.renderer().render()
  const POSE = {};
  function piece(slot, item, o) {
    o = o || {}; const it = norm(item), key = (o.weapon || 'ดาบ') + slot, h = POSE[key] || (POSE[key] = new H.Hero({ sin: 'โทสะ', weapon: o.weapon || 'ดาบ' })); h.lite = h.forIcon = true; h.face(slot === 'accessory' ? 1.1 : 1.05, true); h.play('idle', { blend: 0 }); wear(h, { [slot]: it });
    const P = h.pose(), out = new H.Model(), F = M => { const t = H.TAGS[slot]; for (let i = 0; i < M.n; i++) if (M.b[i * 32 + 23] === t) { out.b.set(M.b.subarray(i * 32, i * 32 + 32), out.n * 32); out.n++; } };
    if (slot === 'shield' || slot === 'weapon') {      // วางเอียงหันหน้าเข้าจอ ไม่ใช่ท่าที่สะพายอยู่
      const M = new H.Model(), A = h.layers.gear.adds; M.map = h.maps && h.maps[slot] || null; M.tag = slot; if (slot === 'shield') H.shield(M, [0, 0, 0], [-0.22, -1, 0.3], h.look.gear.shield || 'knight', [0.1, 0, 1]);
      else { h.play('ready', { blend: 0 }); const R = h.pose(), fr = h.frames(R, h.solve(R, true), h.rot(R), true).map((f, i) => { const d = i ? [-0.62, 0.05, 0.78] : [0.62, 0.05, 0.78]; return { g: H.gripTo(M, [i ? 9 : fr2(h) ? -9 : 0, i * 3, 0], d, [0.1, -1, 0.35]), st: f.st }; }); for (const f of fr) H.SHAPE[h.w.id](f.g, f.st); for (const a of A) if (a.slot === 'weapon') { M.map = h.maps[a.as || a.slot] || null; a.fn(M, h.solve(R, true), h, fr); } }
      F(M);
    } else F(h.build(P, true)); return { M: out, pal: h.pal };
  }
  const fr2 = h => !!h.w.ready[0].ld;
  const ICONS = new Map();
  // แตะ DOM: คืน canvas จัตุรัส  px = ขนาดจริงบนจอ (คูณ devicePixelRatio มาก่อน)  เก็บไว้ใช้ซ้ำ
  function icon(slot, item, px, o) {
    const key = [slot, JSON.stringify(item), px, o && o.weapon].join(); let c = ICONS.get(key); if (c) return c; const { M, pal } = piece(slot, item, o); c = document.createElement('canvas'); c.width = c.height = px; if (!M.n) return c; const R = H.renderer(), B = H.bounds(M), k = Math.min(6, 2.2 * px / Math.max(B[2] - B[0], B[3] - B[1])), r = R.render(M, pal, k, [0, 0, 0, 0]), t = document.createElement('canvas'); t.width = r.w; t.height = r.h; const g = t.getContext('2d', { willReadFrequently: true }); g.drawImage(r.cv, r.sx, r.sy, r.w, r.h, 0, 0, r.w, r.h);
    const d = g.getImageData(0, 0, r.w, r.h).data; let x0 = r.w, y0 = r.h, x1 = 0, y1 = 0; for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) if (d[(y * r.w + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } const w = x1 - x0 + 1, h = y1 - y0 + 1, z = px * 0.94 / Math.max(w, h), q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; if (w > 0) q.drawImage(t, x0, y0, w, h, (px - w * z) / 2, (px - h * z) / 2, w * z, h * z); if (ICONS.size > 600) ICONS.delete(ICONS.keys().next().value); ICONS.set(key, c); return c;
  }

  globalThis.AldriaGear = { SLOTS, SETS, POWERS, DYES, STAGES, PLUS, AREA, BOSS, SLOT_TH, kit, outfit, wear, look, from, piece, icon, colours, tinted, mixc };
})();
