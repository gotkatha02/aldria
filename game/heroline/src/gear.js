// gear.js — ทางลัดของอาวุธ (และหมวก ชุด ในรอบทดลอง): ให้ตัวปั้น 3 มิติเดิมของ game/heroes วาดเฉพาะชิ้นนั้น แล้วแปะลงในมือของตัวใหม่
// เอียงกล้องของตัวปั้นให้ตรงกับตัวใหม่ (เดิมมองลง 30° ตัวใหม่ราว 19°) และใช้สีกับเส้นของแบบ 'line' ด้านล่าง   อาวุธตามชื่อไอเท็มของ game/weapons ใช้ได้เลย
(function (root) {
  const L = root.AldriaHeroLine, { rad } = L.M, PITCH = -10.7, BIG = 1.12;      // อาวุธใหญ่ขึ้นนิดให้อ่านออกบนจอมือถือ
  const cam = (H, ca, sa) => H.V3.mm(H.V3.rx(PITCH), [-ca, sa, 0, -sa, -ca, 0, 0, 0, 1]);
  // ลงทะเบียนสีและเส้นกับระบบเดิม: สีสดขึ้น เส้นน้ำตาลเข้มหนาเท่าเส้นของตัว
  L.register = H => {
    if (H.design('line')) return; H.design('line', { th: 'ลายเส้นชาวเมือง', note: 'ตัววาดด้วย game/heroline', soft: 1, line: [0.68, 0.34, 0.18], ink: '#43222c', colors(P, { color, mix }) {
      const X = H.MAT, r = (a, b, c) => [a, b, c], c = color; return { [X.STEEL]: r('#8c91b0', '#cdd3e2', '#f3f6fd'), [X.BLADE]: r('#98a1c0', '#e6eaf4', '#ffffff'), [X.GOLD]: r('#b5702c', '#eab44d', '#ffe49c'), [X.WOOD]: r('#6a3d2c', '#9b6343', '#c48d5e'), [X.LEATHER]: r('#573226', '#865338', '#ad7750'), [X.WHITE]: r('#cdbba6', '#f3e8d3', '#fffaf0'), [X.CLOTH]: r(mix(c, '#33194a', 0.36), c, mix(c, '#fff2cc', 0.3)), [X.CAPE]: r(mix(c, '#33194a', 0.44), mix(c, '#33194a', 0.1), mix(c, '#fff2cc', 0.24)), [X.GEM]: r(c, mix(c, '#fff2b8', 0.34), '#fff6d8'), [X.PANTS]: r('#3a3450', '#5a5272', '#7c7394') };
    } }); };
  const box = (M, keep) => { const b = M.b; let n = 0; for (let i = 0; i < M.n; i++) if (keep(b, i * 32)) { if (n !== i) b.copyWithin(n * 32, i * 32, i * 32 + 32); n++; } M.n = n; return M; };
  // วาดรูปทรงใน M ที่จุด (x, y) ของพื้นที่วาดปัจจุบัน  S = พิกเซลจริงต่อหน่วย
  function blit(H, h, g, M, x, y, S, z) { if (!M.n) return; const k = Math.min(6, (z || L.K[0]) * S), q = (z || L.K[0]) / k; const line = H.LINE; H.LINE = line.map(v => v * L.K[0] * BIG / (z || L.K[0])); let R = H.renderer(), r; try { r = R.render(M, h.pal, k, [0, 0, 0, 0]); } catch (e) { r = H.renderer('soft').render(M, h.pal, k, [0, 0, 0, 0]); } finally { H.LINE = line; } if (r.w > 0 && r.h > 0) g.drawImage(r.cv, r.sx, r.sy, r.w, r.h, x + r.x * q, y + r.y * q, r.w * q, r.h * q); }
  // ใบดาบที่หันสันเข้าหาจอจะเหลือเป็นเส้นบาง: พลิกรอบด้ามให้เห็นหน้าใบเสมอ (ทิศที่ชี้ไม่เปลี่ยน)
  const FLATS = /^(sword|gsword|twin|dagger|sickle|scythe|axe|gaxe|halberd|spear)$/, OPEN = 0.82;
  L.facing = (H, id, ax, ca, sa) => {
    if (!FLATS.test(id)) return ax; const V = H.V3, C = cam(H, ca, sa), eye = V.mv([C[0], C[3], C[6], C[1], C[4], C[7], C[2], C[5], C[8]], [0, -Math.sqrt(3) / 2, 0.5]), x = V.col(ax, 0), e = V.col(ax, 1), d = V.col(ax, 2), a = Math.atan2(V.dot(eye, e), V.dot(eye, x)), t = a > Math.PI / 2 ? a - Math.PI : a < -Math.PI / 2 ? a + Math.PI : a; if (Math.abs(t) <= OPEN) return ax;
    const r = t - Math.sign(t) * OPEN, c = Math.cos(r), s = Math.sin(r); return V.cols(V.add(V.mul(x, c), V.mul(e, s)), V.sub(V.mul(e, c), V.mul(x, s)), d);
  };
  L.model = (H, h, w, ca, sa, M) => { w = Object.assign({}, w, { ax: L.facing(H, h.w.id, w.ax, ca, sa) }); M = M || h.LM || (h.LM = new H.Model()); M.reset(0); M.R = cam(H, ca, sa); M.map = h.maps && h.maps.weapon || null; M.tag = 'weapon'; const st = w.st; h.shape(H.gripAt(M, [0, 0, 0], w.ax), st, w.i); const A = h.layers.gear && h.layers.gear.adds; if (A) for (const a of A) if (a.slot === 'weapon') { M.map = h.maps && h.maps[a.as || a.slot] || null; try { a.fn(M, null, h, w.i ? null : [{ g: H.gripAt(M, [0, 0, 0], w.ax), st }]); } catch (e) { /* ของเสริมที่ต้องใช้กระดูกทั้งตัว ข้ามไป */ } } return M; };
  L.weapon = (H, h, g, w, ca, sa, x, y, S) => blit(H, h, g, L.model(H, h, w, ca, sa), x, y, S, L.K[0] * BIG);
  // ปลาย กลาง และท้ายของอาวุธ (หน่วยของตัวใหม่)
  L.reach = (H, h, w) => { const e = h.end({ o: [0, 0, 0], ax: w.ax, st: w.st }), c = L.cv(e).map(v => v * BIG), at = k => [w.o[0] + c[0] * k, w.o[1] + c[1] * k, w.o[2] + c[2] * k], x = (H.DATA.ext[h.w.id] || [-6])[0] / (h.w.tip || 10); return { tip: at(1), mid: at(0.45), end: at(Math.max(-1.2, Math.min(0, x))) }; };
  // ---- ทางลัดของชุดและหมวก: ให้ตัวเดิมใส่ของทั้งตัวในสัดส่วนที่ปรับให้ใกล้ตัวใหม่ แล้วเลือกเฉพาะรูปทรงของช่องที่ต้องการ
  const FIT = { leg: 0.8, tall: 1.2, arm: 0.9 }, Z = 1.44, CAPZ = 1.84, SLOT = { helmet: 1, top: 2, bottom: 3, shield: 4, weapon: 5, accessory: 6, plus: 7 };
  L.doll = (H, h, p, ca, sa) => { H.fitBody(FIT); h.view3 = [ca, sa]; try { const M = h.build(p, true); return { M, s: H.solve(p, h.look.sex) }; } finally { h.view3 = null; H.fitBody(); } };
  L.suit = (H, h, g, p, ca, sa, S) => { const { M } = L.doll(H, h, p, ca, sa); box(M, (b, o) => { const t = b[o + 23]; return t === SLOT.top || t === SLOT.bottom || t === SLOT.shield || t === SLOT.plus; }); blit(H, h, g, M, 0, 0, S, Z); };
  // หมวก: rear = ส่วนหลังหัว วาดก่อนหัว
  L.cap = (H, h, g, p, ca, sa, S, rear) => { const { M, s } = L.doll(H, h, p, ca, sa), V = H.V3, c = V.mv(cam(H, ca, sa), V.add(s.neck, V.mv(s.H, [0, 0, 14.2 * 0.76]))); box(M, (b, o) => { const t = b[o + 23]; return (t === SLOT.helmet) && (b[o + 29] > c[1] + 2.5) === rear; }); blit(H, h, g, M, -c[0] * CAPZ, -96.6 + (c[1] * 0.5 + c[2] * Math.sqrt(3) / 2) * CAPZ, S, CAPZ); };
  // มือของชุดอยู่คนละที่กับมือของตัววาดเอง: เลื่อนอาวุธตาม
  L.regrip = (H, h, p, W) => { const a = H.solve(p, h.look.sex); H.fitBody(FIT); let b; try { b = H.solve(p, h.look.sex); } finally { H.fitBody(); } const m = h.w.main, o = m === 'r' ? 'l' : 'r'; return W.map(w => { if (w.at !== 'hand') return w; const n = h.w.carry === 'worn' ? (w.i ? 'l' : 'r') : w.i ? o : m, u = L.cv(a.hands[n][0]), q = b.hands[n][0], v = [-q[0] * Z, -q[2] * Z * 0.944, q[1] * Z]; return Object.assign({}, w, { o: w.o.map((x, i) => x + v[i] - u[i]) }); }); };
  Object.assign(L, { cam, blit, sift: box }); void rad;
})(typeof self !== 'undefined' ? self : globalThis);
