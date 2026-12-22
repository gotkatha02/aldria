// z10 ทุ่งดอกไม้วิญญาณ — ของกลางที่ทุกไฟล์ในโซนนี้ใช้ร่วมกัน (โหลดก่อนไฟล์อื่น)
//   Z.S = ชิ้นภาพทั้งหมดของโซน (art.js ส่งให้ W.zone)   Z.span = ตารางความยาวและทิศของไฟราว   Z.place = ตัวช่วยวางแมพ
(function (root) {
  const node = typeof module !== 'undefined' && module.exports, Z = root.AldriaZ10 = root.AldriaZ10 || { S: {} };
  // ---------------- ไฟราว: ยาว 6 แบบ × 8 ทิศ ชิ้นภาพ 'string' กับตัววางแมพใช้ตารางเดียวกัน
  const LEN = [5, 6.5, 8, 9.5, 11, 13]; Z.LEN = LEN;
  Z.span = n => { const L = LEN[Math.floor(n / 8) % LEN.length], a = (n % 8) / 8 * Math.PI; return [Math.cos(a) * L, Math.sin(a) * L]; };
  const near = (dx, dy) => { let a = Math.atan2(dy, dx); if (a < 0) a += Math.PI; const L = Math.hypot(dx, dy); let b = 0; LEN.forEach((v, i) => { if (Math.abs(v - L) < Math.abs(LEN[b] - L)) b = i; }); return b * 8 + Math.round(a / Math.PI * 8) % 8; };
  Z.place = M => {
    const T = {
      // ไฟราวจาก (ax, ay) ถึง (bx, by) ปักเสาสองข้าง
      string(ax, ay, bx, by, o) { const n = near(bx - ax, by - ay), [dx, dy] = Z.span(n), cx = (ax + bx) / 2, cy = (ay + by) / 2; M.prop('string', cx, cy, { n, flip: false }); if (!o || !o.bare) for (const s of [-1, 1]) M.prop('pole', cx + s * dx / 2, cy + s * dy / 2, { solid: true, flip: false }); return T; },
      // ของวางเรียงสองข้างทางสลับกัน ห่าง every ก้าว   off = ระยะจากกลางทาง
      along(k, P, every, off, o) { o = o || {}; let d = o.from === undefined ? every / 2 : o.from, side = o.side || 1, i = 0; for (let s = 0; s + 1 < P.length; s++) { const a = P[s], b = P[s + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); while (d < L) { const t = d / L, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, x = a[0] + (b[0] - a[0]) * t + nx * off * side, y = a[1] + (b[1] - a[1]) * t + ny * off * side; if ((!o.skip || !o.skip.some(q => Math.hypot(q[0] - x, q[1] - y) < q[2])) && x > 3 && y > 3 && x < M.w - 3 && y < M.h - 3 && M.clear(x, y, 0.3, true)) M.prop(Array.isArray(k) ? k[i % k.length] : k, x, y, Object.assign({ solid: true, n: o.n === undefined ? i : o.n, flip: side < 0 }, o.prop)); i++; if (!o.one) side = -side; d += every; } d -= L; } return T; },
      // วงแหวน (รายการจุดบนวงรี) ใช้กับ road
      ring(cx, cy, rx, ry, a0, a1, n) { const L = []; n = n || 24; for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; L.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return L; },
      // เว้นที่โล่งหน้าของเด่น: ของที่สุ่มวางจะไม่ขึ้นตรงนี้
      clearing(L) { for (const [x, y, rx, ry] of L) M.each({ c: [x, y], r: [rx, ry] }, c => { M.open[c] = 1; }); return T; },
      polar(cx, cy, rx, ry, a) { a *= Math.PI / 180; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; },
    }; return T;
  };
  if (node) { module.exports = Z; return; }
  const A = root.AldriaMaps, W = root.AldriaWorld; if (!A || !W || !W.tone) return; const { tone, ink, fade } = W;
  // ---------------- พู่กันของโซน
  Z.LIT = ['#ffc04a', '#ff7fb8', '#7ad8ff', '#a8f0a0', '#c9a0ff', '#ff8a5a'];
  // หลอดไฟดวงเล็ก
  Z.bulb = (p, x, y, c, r) => { r = r || 5; p.glowdot(x, y, r * 3.6, c).dot(x, y, r, tone(c, 0.25), 0); return p.dot(x - r * 0.25, y - r * 0.3, r * 0.45, '#ffffff', 0); };
  // สายไฟหย่อนจาก a ถึง b
  Z.swag = (p, a, b, sag, n, C, r) => { const q = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + Math.sin(Math.PI * t) * sag]; p.seg(Array.from({ length: 17 }, (_, i) => q(i / 16)), 3, '#2c2148'); for (let i = 0; i < n; i++) { const [x, y] = q((i + 0.5) / n); p.seg([[x, y], [x, y + 5]], 3, '#2c2148'); Z.bulb(p, x, y + 10, C[i % C.length], r || 5.4); } return p; };
  // ภาพที่วาดครั้งเดียวแล้วแปะซ้ำในส่วนที่ขยับ (คมเท่าของนิ่ง)   key ต้องไม่ซ้ำ
  const memo = new Map(); Z.stamp = (p, key, box, draw, x, y, o) => { const g = p.g, m = g.getTransform(), s = Z.scale || Math.hypot(m.a, m.b) || 1, k = key + '|' + s.toFixed(3); let b = memo.get(k); if (!b) { if (memo.size > 160) memo.clear(); b = A.bake(s, box, c => draw(new A.Pen(c, A.mulberry32(A.hash(key, 1, 10))))); memo.set(k, b); } const w = b.img.width / s, h = b.img.height / s; if (o && (o.sx !== undefined || o.rot)) { g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); g.scale(o.sx === undefined ? 1 : o.sx, 1); g.drawImage(b.img, -b.X / s, -b.Y / s, w, h); g.restore(); } else g.drawImage(b.img, x - b.X / s, y - b.Y / s, w, h); return p; };
  Z.star = (p, x, y, r, c, lw, l) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.46 : r; d += (i ? 'L' : 'M') + (x + Math.cos(a) * q).toFixed(1) + ' ' + (y + Math.sin(a) * q).toFixed(1); } return p.path(d + 'Z', c, lw === undefined ? 3 : lw, l || ink(c, 0.55)); };
  // หน้าผีใจดี: ตากลม แก้มชมพู ปากยิ้ม   mood = smile | oh | sleepy | scared | grin
  Z.face = (p, x, y, s, mood, c) => p.at(x, y, s, q => { const e = c || '#2c2148'; if (mood === 'sleepy') q.path('M-13 -1q4 4 8 0M5 -1q4 4 8 0', null, 2.8, e); else for (const d of [-9, 9]) { q.ell(d, -2, mood === 'scared' ? 5 : 3.8, mood === 'scared' ? 6.4 : 5.4, mood === 'scared' ? '#ffffff' : e, mood === 'scared' ? 2.4 : 0, e); if (mood === 'scared') q.dot(d, -1, 1.8, e, 0); else q.dot(d - 1.2, -4, 1.5, '#ffffff', 0); } q.ell(-16, 6, 4, 2.6, 'rgba(255,120,170,.6)', 0).ell(16, 6, 4, 2.6, 'rgba(255,120,170,.6)', 0); if (mood === 'oh') q.ell(0, 9, 3.6, 4.6, '#7a3a6a', 2.2, e); else if (mood === 'scared') q.path('M-7 11q3.5 -5 7 0t7 0', null, 2.6, e); else if (mood === 'grin') q.path('M-8 6Q0 9 8 6Q7 16 0 16Q-7 16 -8 6Z', '#8a3a66', 2.4, e).path('M-6 7.6Q0 10 6 7.6L5 10.4Q0 12 -5 10.4Z', '#ffffff', 0); else q.path('M-6 7q6 6 12 0', null, 2.6, e); });
  void fade;
})(typeof self !== 'undefined' ? self : globalThis);
