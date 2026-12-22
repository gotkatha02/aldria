// gear.js — ทางลัดของอาวุธ (และหมวก ชุด ในรอบทดลอง): ให้ตัวปั้น 3 มิติเดิมของ game/heroes วาดเฉพาะชิ้นนั้น แล้วแปะลงในมือของตัวใหม่
// เอียงกล้องของตัวปั้นให้ตรงกับตัวใหม่ (เดิมมองลง 30° ตัวใหม่ราว 19°) และใช้สีกับเส้นของแบบ 'line' ด้านล่าง   อาวุธตามชื่อไอเท็มของ game/weapons ใช้ได้เลย
(function (root) {
  const L = root.AldriaHeroLine, { rad } = L.M, PITCH = -10.7;
  const cam = (H, ca, sa) => H.V3.mm(H.V3.rx(PITCH), [-ca, sa, 0, -sa, -ca, 0, 0, 0, 1]);
  // ลงทะเบียนสีและเส้นกับระบบเดิม: สีสดขึ้น เส้นน้ำตาลเข้มหนาเท่าเส้นของตัว
  L.register = H => {
    if (H.design('line')) return; H.design('line', { th: 'ลายเส้นชาวเมือง', note: 'ตัววาดด้วย game/heroline', line: [0.86, 0.4, 0.2], ink: '#43222c', colors(P, { color, mix }) {
      const X = H.MAT, r = (a, b, c) => [a, b, c], c = color; return { [X.STEEL]: r('#8c91b0', '#cdd3e2', '#f3f6fd'), [X.BLADE]: r('#98a1c0', '#e6eaf4', '#ffffff'), [X.GOLD]: r('#b5702c', '#eab44d', '#ffe49c'), [X.WOOD]: r('#6a3d2c', '#9b6343', '#c48d5e'), [X.LEATHER]: r('#573226', '#865338', '#ad7750'), [X.WHITE]: r('#cdbba6', '#f3e8d3', '#fffaf0'), [X.CLOTH]: r(mix(c, '#33194a', 0.36), c, mix(c, '#fff2cc', 0.3)), [X.CAPE]: r(mix(c, '#33194a', 0.44), mix(c, '#33194a', 0.1), mix(c, '#fff2cc', 0.24)), [X.GEM]: r(mix(c, '#ffffff', 0.18), mix(c, '#fff8e0', 0.5), '#fffdf2'), [X.PANTS]: r('#3a3450', '#5a5272', '#7c7394') };
    } }); };
  const box = (M, keep) => { const b = M.b; let n = 0; for (let i = 0; i < M.n; i++) if (keep(b, i * 32)) { if (n !== i) b.copyWithin(n * 32, i * 32, i * 32 + 32); n++; } M.n = n; return M; };
  // วาดรูปทรงใน M ที่จุด (x, y) ของพื้นที่วาดปัจจุบัน  S = พิกเซลจริงต่อหน่วย
  function blit(H, h, g, M, x, y, S, z) { if (!M.n) return; const k = Math.min(6, (z || L.K[0]) * S), q = (z || L.K[0]) / k; let R = H.renderer(), r; try { r = R.render(M, h.pal, k, [0, 0, 0, 0]); } catch (e) { r = H.renderer('soft').render(M, h.pal, k, [0, 0, 0, 0]); } if (r.w > 0 && r.h > 0) g.drawImage(r.cv, r.sx, r.sy, r.w, r.h, x + r.x * q, y + r.y * q, r.w * q, r.h * q); }
  L.model = (H, h, w, ca, sa, M) => { M = M || h.LM || (h.LM = new H.Model()); M.reset(0); M.R = cam(H, ca, sa); M.map = h.maps && h.maps.weapon || null; M.tag = 'weapon'; const st = w.st; h.shape(H.gripAt(M, [0, 0, 0], w.ax), st, w.i); const A = h.layers.gear && h.layers.gear.adds; if (A) for (const a of A) if (a.slot === 'weapon') { M.map = h.maps && h.maps[a.as || a.slot] || null; try { a.fn(M, null, h, w.i ? null : [{ g: H.gripAt(M, [0, 0, 0], w.ax), st }]); } catch (e) { /* ของเสริมที่ต้องใช้กระดูกทั้งตัว ข้ามไป */ } } return M; };
  L.weapon = (H, h, g, w, ca, sa, x, y, S) => blit(H, h, g, L.model(H, h, w, ca, sa), x, y, S);
  // ปลาย กลาง และท้ายของอาวุธ (หน่วยของตัวใหม่)
  L.reach = (H, h, w) => { const e = h.end({ o: [0, 0, 0], ax: w.ax, st: w.st }), c = L.cv(e), at = k => [w.o[0] + c[0] * k, w.o[1] + c[1] * k, w.o[2] + c[2] * k], x = (H.DATA.ext[h.w.id] || [-6])[0] / (h.w.tip || 10); return { tip: at(1), mid: at(0.45), end: at(Math.max(-1.2, Math.min(0, x))) }; };
  Object.assign(L, { cam, blit, sift: box }); void rad;
})(typeof self !== 'undefined' ? self : globalThis);
