// gear.js — ทางลัดของอาวุธ: ให้ตัวปั้น 3 มิติเดิมของ game/heroes วาดเฉพาะอาวุธ แล้วแปะลงในมือของตัวใหม่   ชุดอยู่ suit.js หมวกอยู่ cap.js ท่าถืออยู่ keys*.js
// เอียงกล้องของตัวปั้นให้ตรงกับตัวใหม่ (เดิมมองลง 30° ตัวใหม่ราว 19°) และใช้สีกับเส้นของแบบ 'line' ด้านล่าง   อาวุธตามชื่อไอเท็มของ game/weapons ใช้ได้เลย
(function (root) {
  const L = root.AldriaHeroLine, { rad } = L.M, PITCH = -10.7, BIG = 1.12;      // อาวุธใหญ่ขึ้นนิดให้อ่านออกบนจอมือถือ
  const cam = (H, ca, sa) => H.V3.mm(H.V3.rx(PITCH), [-ca, sa, 0, -sa, -ca, 0, 0, 0, 1]);
  // ลงทะเบียนสีและเส้นกับระบบเดิม: สีสดขึ้น เส้นน้ำตาลเข้มหนาเท่าเส้นของตัว
  L.register = H => {
    if (H.design('line')) return; H.TAGS.hold = 20; H.design('line', { th: 'ลายเส้นชาวเมือง', note: 'ตัววาดด้วย game/heroline', soft: 1,
      // ผมล่องหน: ครึ่งหลังของมงกุฎและผ้าคาดหัวหายไปหลังผมเหมือนของจริง
      hair(M, s, style, hat) { if (H.hides(hat) > 2) return; const t = M.tag; M.tag = 'hold'; M.head = true; M.ell(239, H.headAt(s)(0, -3, 17), [12.2, 11.7, 11.6], { ax: s.H, clip: [2, -7.5, 20] }); M.head = false; M.tag = t; },
      // หัวล่องหน (วัสดุ 239): หมวกส่วนที่อยู่หลังหัวหายไปเอง และฮู้ดมีช่องหน้าจริง หน้ากับผมที่วาดเองจึงโผล่ตรงช่องพอดี
      head(M, s) { const p = (x, y, z) => H.headAt(s)(x, y, z), t = M.tag, g = M.grp(); M.tag = 'hold'; M.head = true; M.ell(239, p(0, 0, 14.2), [10.7, 11.2, 11], { ax: s.H, g }); M.ell(239, p(0, 2.9, 8.2), [7.4, 7.4, 6], { ax: s.H, g }); M.ell(239, p(0, 5.4, 4), [3.6, 3.8, 3.2], { ax: s.H, g }); M.cone(239, p(0, -1, -3.6), p(0, 0.2, 6), 3.9); M.head = false; M.tag = t; }, line: [0.68, 0.34, 0.18], ink: '#43222c', colors(P, { color, mix }) {
      const X = H.MAT, r = (a, b, c) => [a, b, c], c = color; return { [X.STEEL]: r('#8c91b0', '#cdd3e2', '#f3f6fd'), [X.BLADE]: r('#98a1c0', '#e6eaf4', '#ffffff'), [X.GOLD]: r('#b5702c', '#eab44d', '#ffe49c'), [X.WOOD]: r('#6a3d2c', '#9b6343', '#c48d5e'), [X.LEATHER]: r('#573226', '#865338', '#ad7750'), [X.WHITE]: r('#cdbba6', '#f3e8d3', '#fffaf0'), [X.CLOTH]: r(mix(c, '#33194a', 0.36), c, mix(c, '#fff2cc', 0.3)), [X.CAPE]: r(mix(c, '#33194a', 0.44), mix(c, '#33194a', 0.1), mix(c, '#fff2cc', 0.24)), [X.GEM]: r(c, mix(c, '#fff2b8', 0.34), '#fff6d8'), [X.PANTS]: r('#3a3450', '#5a5272', '#7c7394') };
    } }); };
  const box = (M, keep) => { const b = M.b; let n = 0; for (let i = 0; i < M.n; i++) if (keep(b, i * 32)) { if (n !== i) b.copyWithin(n * 32, i * 32, i * 32 + 32); n++; } M.n = n; return M; };
  // วาดรูปทรงใน M ที่จุด (x, y) ของพื้นที่วาดปัจจุบัน  S = พิกเซลจริงต่อหน่วย
  function ask(H, h, M, x, y, S, z, use) { if (!M.n) return null; const k = Math.min(6, (z || L.K[0]) * S), q = (z || L.K[0]) / k; const line = H.LINE; H.LINE = line.map(v => v * L.K[0] * BIG / (z || L.K[0])); let R = H.renderer(), r; try { r = R.render(M, h.pal, k, [0, 0, 0, 0]); } catch (e) { r = H.renderer('soft').render(M, h.pal, k, [0, 0, 0, 0]); } finally { H.LINE = line; } return r.w > 0 && r.h > 0 ? use(r, x + r.x * q, y + r.y * q, r.w * q, r.h * q) : null; }
  const blit = (H, h, g, M, x, y, S, z) => { ask(H, h, M, x, y, S, z, (r, X, Y, w, t) => g.drawImage(r.cv, r.sx, r.sy, r.w, r.h, X, Y, w, t)); };
  // ภาพเดียวกันแต่คัดลอกออกมาเก็บได้
  L.shot = (H, h, M, x, y, S, z) => ask(H, h, M, x, y, S, z, (r, X, Y, w, t) => { const cv = Object.assign(document.createElement('canvas'), { width: r.w, height: r.h }); cv.getContext('2d').drawImage(r.cv, r.sx, r.sy, r.w, r.h, 0, 0, r.w, r.h); return { cv, x: X, y: Y, w, h: t }; });
  // ใบดาบที่หันสันเข้าหาจอจะเหลือเป็นเส้นบาง: พลิกรอบด้ามให้เห็นหน้าใบเสมอ (ทิศที่ชี้ไม่เปลี่ยน)
  const FLATS = /^(sword|gsword|twin|dagger|sickle|scythe|axe|gaxe|halberd|spear)$/, OPEN = 0.82;
  L.facing = (H, id, ax, ca, sa) => {
    if (!FLATS.test(id)) return ax; const V = H.V3, C = cam(H, ca, sa), eye = V.mv([C[0], C[3], C[6], C[1], C[4], C[7], C[2], C[5], C[8]], [0, -Math.sqrt(3) / 2, 0.5]), x = V.col(ax, 0), e = V.col(ax, 1), d = V.col(ax, 2), a = Math.atan2(V.dot(eye, e), V.dot(eye, x)), t = a > Math.PI / 2 ? a - Math.PI : a < -Math.PI / 2 ? a + Math.PI : a; if (Math.abs(t) <= OPEN) return ax;
    const r = t - Math.sign(t) * OPEN, c = Math.cos(r), s = Math.sin(r); return V.cols(V.add(V.mul(x, c), V.mul(e, s)), V.sub(V.mul(e, c), V.mul(x, s)), d);
  };
  L.model = (H, h, w, ca, sa, M) => { w = Object.assign({}, w, { ax: L.facing(H, h.w.id, w.ax, ca, sa) }); M = M || h.LM || (h.LM = new H.Model()); M.reset(0); M.R = cam(H, ca, sa); M.map = h.maps && h.maps.weapon || null; M.tag = 'weapon'; const st = w.st; h.shape(H.gripAt(M, [0, 0, 0], w.ax), st, w.i); const A = h.layers.gear && h.layers.gear.adds; if (A) for (const a of A) if (a.slot === 'weapon') { M.map = h.maps && h.maps[a.as || a.slot] || null; try { a.fn(M, null, h, w.i ? null : [{ g: H.gripAt(M, [0, 0, 0], w.ax), st }]); } catch (e) { /* ของเสริมที่ต้องใช้กระดูกทั้งตัว ข้ามไป */ } } return M; };
  // ขนาดอาวุธ: size ในคีย์ของอาวุธนั้น (keys*.js) ขยายทั้งภาพ ปลายอาวุธ และวงดาบพร้อมกัน
  const big = h => BIG * (h.w.kit && h.w.kit.size || 1);
  L.weapon = (H, h, g, w, ca, sa, x, y, S, P) => { const K = h.w.kit, V = H.V3, at = q => { const e = L.cv(q).map(v => v * big(h)); return [x + e[0] * ca + e[2] * sa, y + e[1] + (e[2] * ca - e[0] * sa) * L.M.TILT]; }, i = K && (K.under || K.draw) && { P, w, ca, sa, S, x, y, H, h, V, at, on: (l, e, f) => at(V.add(V.add(V.mul(V.col(w.ax, 2), l), V.mul(V.col(w.ax, 1), e || 0)), V.mul(V.col(w.ax, 0), f || 0))) }; if (i && K.under) { g.save(); K.under(g, i); g.restore(); } blit(H, h, g, L.model(H, h, w, ca, sa), x, y, S, L.K[0] * big(h)); if (i && K.draw) { g.save(); K.draw(g, i); g.restore(); } };
  // ปลาย กลาง และท้ายของอาวุธ (หน่วยของตัวใหม่)
  L.reach = (H, h, w) => { const e = h.end({ o: [0, 0, 0], ax: w.ax, st: w.st }), c = L.cv(e).map(v => v * big(h)), at = k => [w.o[0] + c[0] * k, w.o[1] + c[1] * k, w.o[2] + c[2] * k], x = (H.DATA.ext[h.w.id] || [-6])[0] / (h.w.tip || 10); return { tip: at(1), mid: at(0.45), end: at(Math.max(-1.2, Math.min(0, x))) }; };
  Object.assign(L, { cam, blit, sift: box, BIG }); void rad;
})(typeof self !== 'undefined' ? self : globalThis);
