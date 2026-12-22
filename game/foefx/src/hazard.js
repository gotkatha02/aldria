// hazard.js — ของที่ค้างบนพื้น: บ่อพิษ ลาวา ทางไฟ สปอร์ เหรียญระเบิด หลุมที่มุดดิน เนินดินที่วิ่ง กรงหิน ออร่าง่วง หมอก ลมหายใจลาวา
// พื้นแบบเดียวกันที่ทับกันวาดเป็นผืนเดียว (ขอบรวมของทุกวงก่อน แล้วค่อยถมข้างใน) จึงไม่เห็นรอยต่อ
// ใกล้หมดเวลา: ข้างในหดแห้ง ขอบแดงกะพริบ   ขอบนอกอยู่ที่ระยะโดนจริงเสมอจนวินาทีสุดท้าย
// z = { kind, x, y, r, t, dur, seed }
(function (root) {
  const A = root.AldriaFoeFx, { TAU, TILT, PI, INK, HOT, CREAM, el, cl, lerp, out, io, span, back, rnd, rgba, mix, ink, poly, seg, dot, oval, path, at, sprite, put, fade, flame, puff, rock, drop, bubble, coin, spark, icon, onFloor } = A.K, { flatly, smoke, thing, spike } = A.art;
  const { sin, cos, max, min, abs, floor, ceil, hypot, atan2 } = Math;
  const left = z => z.dur - z.t, dry = z => lerp(0.34, 1, span(left(z), 0, 1.7)), born = z => back(span(z.t, 0, 0.26)), lit = (z, o) => o.calm || left(z) > 1.4 || sin(z.t * (left(z) < 0.6 ? 36 : 21)) > -0.15;

  // ต่อก้อนขอบนุ่มเข้าเส้นทางเดียว (พื้นจริง ก่อนกดแบน) ให้ทับกันแล้วเป็นผืนเดียว
  function lump(g, x, y, r, seed, wob, t) {
    const n = 12, X = [], Y = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, q = r * (1 + wob * ((rnd(seed, i) - 0.5) * 1.3 + 0.4 * sin((t || 0) * 1.8 + i * 2.1 + seed))); X.push(x + cos(a) * q); Y.push(y + sin(a) * q); }
    g.moveTo((X[n - 1] + X[0]) / 2, (Y[n - 1] + Y[0]) / 2); for (let i = 0; i < n; i++) { const j = (i + 1) % n; g.quadraticCurveTo(X[i], Y[i], (X[i] + X[j]) / 2, (Y[i] + Y[j]) / 2); } g.closePath();
  }
  const SKIN = {
    poison: { stain: '#4b5a24', deep: '#54801a', body: '#86bb2b', light: '#c9e95a', wob: 0.07 },
    lava: { stain: '#3c1616', deep: '#b42c0c', body: '#f2600f', light: '#ffc93c', wob: 0.09 },
    fire: { stain: '#3a1a17', deep: '#43190f', body: '#6b2614', light: '#ff8a26', wob: 0.1 },
    spore: { stain: '#55552a', deep: '#7a7a34', body: '#a7a94a', light: '#dfe28c', wob: 0.12 },
  };
  function pools(g, L, S, o) {
    const go = (R, c) => { g.beginPath(); for (const z of L) { const r = R(z); if (r > 1) lump(g, z.x, z.y, r, z.seed, S.wob, z.t); } g.fillStyle = c; g.fill(); };
    flatly(g, () => { go(z => (z.r + 6) * born(z), INK); go(z => lit(z, o) ? (z.r + 2) * born(z) : 0, HOT); go(z => (z.r - 3) * born(z), INK); go(z => (z.r - 6) * born(z), S.stain); go(z => (z.r - 7) * born(z) * dry(z), S.deep); g.save(); g.translate(-z0(L), -4); go(z => (z.r - 14) * born(z) * dry(z), S.body); g.restore(); });
  }
  const z0 = () => 2;
  // เห็ดพิษ: โผล่จากพื้นสปอร์
  const shroom = v => sprite('mush' + v % 3, -20, -44, 20, 8, g => { const h = [30, 24, 34][v % 3]; path(g, `M-5 4L-4 ${-h * 0.6}L4 ${-h * 0.6}L5 4Q0 8 -5 4Z`, '#efe6c4', 4.4); g.beginPath(); g.moveTo(-15, -h * 0.55); g.quadraticCurveTo(-14, -h - 6, 0, -h - 7); g.quadraticCurveTo(14, -h - 6, 15, -h * 0.55); g.quadraticCurveTo(0, -h * 0.36, -15, -h * 0.55); g.closePath(); ink(g, ['#a34a8c', '#c0563c', '#8a4aa8'][v % 3], 4.4); for (const [x, y, r] of [[-6, -h * 0.82, 2.6], [4, -h - 1, 2.2], [7, -h * 0.72, 1.9]]) dot(g, x, y, r, '#fff0c8'); });

  const HAZ = {
    poison: {
      ground(g, L, o) { const S = SKIN.poison; pools(g, L, S, o); for (const z of L) { const k = born(z) * dry(z); flatly(g, () => { for (let i = 0; i < 3; i++) { const q = (z.t * 0.35 + i / 3 + rnd(z.seed, i)) % 1, a = i * 2.2 + z.seed, r = z.r * 0.5 * k; g.beginPath(); g.arc(z.x + cos(a) * r, z.y + sin(a) * r, 4 + z.r * 0.2 * q, PI * 0.95, PI * 1.75); g.lineWidth = 4 * (1 - q) + 1; g.strokeStyle = rgba(S.light, 1 - q); g.stroke(); } }); } },
      top(g, z) { const n = z.r > 90 ? 7 : 4, k = born(z) * dry(z); for (let i = 0; i < n; i++) { const T = z.t * 0.85 + i * 0.37, q = T % 1, c = floor(T), a = rnd(z.seed + c, i) * TAU, r = z.r * 0.72 * k * (0.25 + 0.75 * rnd(z.seed + c, i + 9)), s = (0.55 + 0.75 * rnd(z.seed + c, i + 20)) * out(min(1, q * 1.5)); const x = z.x + cos(a) * r, y = (z.y + sin(a) * r) * TILT; if (q > 0.86) { g.beginPath(); for (let j = 0; j < 5; j++) { const b = j * 1.26 + i; g.moveTo(x + cos(b) * 8 * s, y - 6 + sin(b) * 8 * s); g.lineTo(x + cos(b) * 14 * s, y - 6 + sin(b) * 14 * s); } g.lineWidth = 3; g.strokeStyle = '#e4f58a'; g.stroke(); } else put(g, bubble('พิษ'), x, y - 5 * s - 4 * q, 0, s); }
        if (left(z) > 1) for (let i = 0; i < 2; i++) { const q = (z.t * 0.32 + i * 0.5) % 1, x = z.x + (rnd(z.seed, i + 70) - 0.5) * z.r + 8 * sin(z.t * 2 + i), y = z.y * TILT - 10 - 74 * q; fade(g, 0.55 * sin(q * PI), () => put(g, puff('#a9cf4e', '#e2f48e', '#4b5a24', i), x, y, 0, 0.36 + 0.3 * q)); } } },
    lava: {
      ground(g, L, o) { const S = SKIN.lava; pools(g, L, S, o); flatly(g, () => { g.beginPath(); for (const z of L) lump(g, z.x - 3, z.y - 4, z.r * 0.5 * born(z) * dry(z), z.seed + 3, 0.22, z.t * 2.4); g.fillStyle = S.light; g.fill(); }); },
      top(g, z) { for (let i = 0; i < 4; i++) { const T = z.t * 1.1 + i * 0.27, q = T % 1, c = floor(T), a = rnd(z.seed + c, i) * TAU, r = z.r * 0.62 * dry(z) * rnd(z.seed + c, i + 9), x = z.x + cos(a) * r, y = (z.y + sin(a) * r) * TILT; if (q < 0.5) put(g, bubble('ไฟ'), x, y - 3, 0, 0.9 * sin(q * TAU)); else put(g, drop('ไฟ'), x, y - 46 * sin((q - 0.5) * TAU) , 0, 0.62); } },
      things(L, z) { if (z.r < 50) return; for (let i = 0; i < 3; i++) { const a = z.seed + i * 2.1 + floor(z.t * 0.7 + i * 0.3) * 1.7, q = (z.t * 0.7 + i * 0.3) % 1, s = sin(q * PI) * (0.55 + 0.3 * rnd(z.seed, i)) * dry(z); if (s > 0.1) thing(L, z.x + cos(a) * z.r * 0.8, z.y + sin(a) * z.r * 0.8, 50, 70, g => put(g, flame('ไฟ', floor(z.t * 16) + i), 0, 0, 0, s)); } } },
    fire: {
      ground(g, L, o) { const S = SKIN.fire; pools(g, L, S, o); flatly(g, () => { g.beginPath(); for (const z of L) { const k = born(z) * dry(z); for (let i = 0; i < 5; i++) { const a = rnd(z.seed, i) * TAU, r = z.r * 0.72 * k, m = a + 0.5; g.moveTo(z.x + cos(a) * r * 0.2, z.y + sin(a) * r * 0.2); g.lineTo(z.x + cos(m) * r * 0.6, z.y + sin(m) * r * 0.6); g.lineTo(z.x + cos(a) * r, z.y + sin(a) * r); } } g.lineWidth = 5; g.strokeStyle = S.light; g.stroke(); }); },
      things(L, z) { const n = z.r > 80 ? 6 : 4, k = span(left(z), 0, 1.5); for (let i = 0; i < n; i++) { const a = i / n * TAU + z.seed, r = z.r * (i ? 0.62 : 0.05), d = span(z.t, 0.05 * i, 0.05 * i + 0.22), s = back(d) * (0.3 + 0.7 * k) * (0.72 + 0.42 * rnd(z.seed, i)) * cl(z.r / 60, 0.8, 1.3); if (s > 0.06) thing(L, z.x + cos(a) * r, z.y + sin(a) * r + 3, 60, 80, g => put(g, flame('ไฟ', floor(z.t * 15 + rnd(z.seed, i) * 8)), 0, 0, 0, s, s * (0.9 + 0.12 * sin(z.t * 9 + i)))); } },
      top(g, z) { for (let i = 0; i < 2; i++) { const q = (z.t * 0.8 + i * 0.5 + rnd(z.seed, 5)) % 1; fade(g, 1 - q, () => dot(g, z.x + (rnd(z.seed, i + 6) - 0.5) * z.r + 9 * sin(q * 7 + i), z.y * TILT - 20 - 84 * q, 4 * (1 - q) + 1, '#ffc23c', 2.4)); } if (left(z) < 0.9) smoke(g, z.x, z.y * TILT - 14 - 30 * (0.9 - left(z)), 1 - left(z) / 0.9, 1, '#8d7f86', '#d9ccc8', 0.8); } },
    spore: {
      ground(g, L, o) { pools(g, L, SKIN.spore, o); flatly(g, () => { g.beginPath(); for (const z of L) for (let i = 0; i < 9; i++) { const a = rnd(z.seed, i) * TAU, r = z.r * 0.8 * dry(z) * Math.sqrt(rnd(z.seed, i + 20)), x = z.x + cos(a) * r, y = z.y + sin(a) * r; g.moveTo(x + 7, y); g.arc(x, y, 7, 0, TAU); } g.fillStyle = '#dfe28c'; g.fill(); }); },
      things(L, z) { const n = z.r > 100 ? 8 : 5; for (let i = 0; i < n; i++) { const a = i / n * TAU + z.seed, r = z.r * (i % 2 ? 0.8 : 0.48), s = back(span(z.t, 0.04 * i, 0.04 * i + 0.3)) * lerp(0.2, 1, span(left(z), 0, 1.5)) * (0.75 + 0.4 * rnd(z.seed, i)); if (s > 0.05) thing(L, z.x + cos(a) * r, z.y + sin(a) * r, 40, 50, g => put(g, shroom(i), 0, 0, 0.09 * sin(z.t * 3 + i), s)); } },
      top(g, z) { const n = z.r > 100 ? 12 : 7, k = span(left(z), 0, 1.4); for (let i = 0; i < n; i++) { const q = (z.t * 0.3 + i / n) % 1, a = rnd(z.seed, i + 40) * TAU + z.t * 0.3, r = z.r * 0.85 * rnd(z.seed, i + 60), x = z.x + cos(a) * r + 10 * sin(z.t * 1.6 + i), y = (z.y + sin(a) * r) * TILT - 8 - 92 * q; fade(g, k * sin(q * PI), () => { dot(g, x, y, 5.5, '#eef09a', 3.2); g.beginPath(); for (let j = 0; j < 5; j++) { const b = j * 1.26 + z.t; g.moveTo(x + cos(b) * 7, y + sin(b) * 7); g.lineTo(x + cos(b) * 10.5, y + sin(b) * 10.5); } g.lineWidth = 2.6; g.strokeStyle = INK; g.stroke(); }); } } },
    // เหรียญระเบิด: กองเหรียญมีสายชนวน ใกล้หมดเวลาสั่น แดงวาบ แล้ววงระเบิดโผล่
    coins: {
      ground(g, L, o) { for (const z of L) if (left(z) < 2.6) flatly(g, () => fade(g, lit(z, o) ? 0.95 : 0.35, () => { g.beginPath(); g.arc(z.x, z.y, z.r, 0, TAU); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.setLineDash([16, 12]); g.lineDashOffset = -z.t * 60; g.lineWidth = 4; g.strokeStyle = HOT; g.stroke(); g.setLineDash([]); })); },
      things(L, z, o) { const f = left(z), hot = f < 2.6 && !lit(z, o), j = f < 1.4 && !o.calm ? 2.4 * sin(z.t * 60) : 0, b = 1 + (f < 2.6 ? 0.08 * sin(z.t * 18) : 0); thing(L, z.x, z.y, 70, 70, g => { g.translate(j, 0); g.scale(b, b); oval(g, 0, 3, 34, 14, 'rgba(25,12,30,.3)'); for (const [x, y, r] of [[-17, -11, -0.3], [17, -11, 0.3], [0, -15, 0], [-10, -26, -0.16], [11, -26, 0.2]]) at(g, x, y, r, 1, 1, () => { dot(g, 0, 0, 12.5, hot ? '#ff5a3a' : '#f0a81e', 5); dot(g, -1, -1, 9, hot ? '#ffd0b8' : '#ffe27a'); path(g, 'M0 -6L1.8 -1.8L6 -1.4L2.8 1.4L3.8 5.6L0 3.2L-3.8 5.6L-2.8 1.4L-6 -1.4L-1.8 -1.8Z', hot ? '#c23214' : '#c8841a'); }); g.translate(0, -14); path(g, 'M0 -23Q-3 -34 7 -38', null, 5.5); path(g, 'M0 -23Q-3 -34 7 -38', null, 2.2, '#e8d8b8'); put(g, spark('#ff8a26', '#fff0a0'), 7, -39, z.t * 9, 0.62 + 0.2 * sin(z.t * 30)); }); } },
    // หลุมที่มอนมุดลงไป: ขอบดินฟู ก่อนหายดินยุบกลบ
    hole: {
      ground(g, L) { for (const z of L) { const k = born(z) * io(span(left(z), 0, 0.5)), r = z.r * k; if (r < 2) continue; flatly(g, () => { g.beginPath(); lump(g, z.x, z.y, r * 1.18, z.seed, 0.16, 0); ink(g, '#8a5a34', 6); g.beginPath(); lump(g, z.x - 2, z.y - 4, r * 1.06, z.seed, 0.14, 0); ink(g, '#b98352'); g.beginPath(); lump(g, z.x, z.y + 3, r * 0.78, z.seed + 2, 0.08, 0); ink(g, '#1d0d14', 4); }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + z.seed; put(g, rock('ดิน', i), z.x + cos(a) * r * 1.2, (z.y + sin(a) * r * 1.2) * TILT, a, 0.42 * k); } } } },
    // เนินดินวิ่งใต้พื้น: มอนที่มุดอยู่มาถึงตรงไหนแล้ว
    mound: {
      things(L, z, o) { const s = cl(z.r / 34, 0.8, 1.8), b = o.calm ? 0 : sin(z.t * 30) * 1.6; thing(L, z.x, z.y, z.r * 3, 60, g => { g.scale(s, s); oval(g, 0, 3, 40, 17, 'rgba(25,12,30,.28)'); path(g, 'M-38 4Q-33 -20 -14 -25Q-4 -33 9 -27Q31 -22 38 4Q0 17 -38 4Z', '#9a683c', 5.5); path(g, 'M-28 0Q-24 -15 -10 -19Q-3 -24 5 -21', null, 5, '#d8a873'); path(g, 'M-10 -20L-4 -9L-12 0M8 -22L13 -10L6 2M22 -12L20 -3', null, 4); for (let i = 0; i < 3; i++) put(g, rock('ดิน', i + 1), [-24, 3, 25][i], [-14, -29, -12][i] + b * (i % 2 ? -1 : 1), z.t * 3 + i, 0.4); }); },
      top(g, z) { for (let i = 0; i < 3; i++) { const q = (z.t * 1.5 + i / 3) % 1; smoke(g, z.x + (i - 1) * z.r * 0.9, z.y * TILT - 6 - 24 * q, q, i, '#cfb48e', '#fbeccc', 0.6); } } },
    // กรงหิน (ม็อดสร้างกำแพง): ก้อนหินยืนเรียงกัน ใกล้หมดเวลาแตกร้าวแล้วยุบ
    cage: {
      ground(g, L) { for (const z of L) flatly(g, () => { g.beginPath(); g.arc(z.x, z.y, z.r + 4, 0, TAU); g.lineWidth = 34; g.strokeStyle = rgba('#2a1018', 0.28 * min(1, left(z) * 2)); g.stroke(); }); },
      things(L, z, o) { const n = 15; for (let i = 0; i < n; i++) { const a = i / n * TAU, u = back(span(z.t, 0.012 * i, 0.012 * i + 0.2)) * (1 - io(span(left(z), 0.3, 0))) , j = left(z) < 1 && !o.calm ? 1.6 * sin(z.t * 50 + i * 2) : 0, s = 1.02 + 0.22 * rnd(z.seed, i); if (u > 0.03) thing(L, z.x + cos(a) * z.r, z.y + sin(a) * z.r, 60, 100, g => { g.translate(j, 0); put(g, slab(i), 0, 0, cos(a) * 0.1, s, s * u); }); } },
      top(g, z) { if (z.t < 0.5) for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, r = z.r + 20 * z.t; smoke(g, z.x + cos(a) * r, (z.y + sin(a) * r) * TILT - 8 - 30 * z.t, z.t / 0.5, i, '#cfb48e', '#fbeccc', 0.8); } } },
    // ออร่าง่วงงุน: วงม่วงขอบจุดนุ่ม มี Zzz ลอยวน   ไม่มีฟัน เพราะไม่ใช่การตี
    sleep: {
      ground(g, L, o) { for (const z of L) flatly(g, () => { const p = o.calm ? 0 : sin(z.t * 1.6), r = z.r + 6 * p; g.beginPath(); g.arc(z.x, z.y, r, 0, TAU); g.fillStyle = rgba('#7a5ad0', z.a === undefined ? 0.13 : 0.05 + 0.17 * z.a); g.fill(); g.setLineDash([2, 26]); g.lineCap = 'round'; g.lineDashOffset = -z.t * 24; g.lineWidth = 17; g.strokeStyle = '#2b1550'; g.stroke(); g.lineWidth = 10; g.strokeStyle = '#d8c6ff'; g.stroke(); g.setLineDash([]); for (let i = 0; i < 2; i++) { const q = (z.t * 0.22 + i / 2) % 1; g.beginPath(); g.arc(z.x, z.y, r * (1 - 0.75 * q), 0, TAU); g.lineWidth = 5; g.strokeStyle = rgba('#c9b4ff', 0.42 * sin(q * PI)); g.stroke(); } }); },
      top(g, z) { const e = icon('หลับ'), n = z.a === undefined ? (z.r > 450 ? 8 : 6) : 3 + Math.round(6 * z.a); for (let i = 0; i < n; i++) { const a = i / n * TAU + z.t * 0.16, r = z.r * (i % 2 ? 0.94 : 0.62), q = (z.t * 0.4 + rnd(3, i)) % 1; fade(g, 0.9 * sin(q * PI), () => at(g, z.x + cos(a) * r, (z.y + sin(a) * r) * TILT - 20 - 50 * q, 0.16 * sin(z.t * 2 + i), 0.75 + 0.5 * q, 0.75 + 0.5 * q, () => g.drawImage(e.cv, e.x, e.y, e.w, e.h))); } } },
    // หมอกจิ้งจอก: ก้อนหมอกล้อมรอบระยะที่มองเห็น
    mist: { top(g, z, o) { const n = 18; for (let i = 0; i < n; i++) { const a = i / n * TAU + (o.calm ? 0 : z.t * 0.05) * (i % 2 ? 1 : -1), r = z.r * (1.04 + 0.2 * rnd(5, i)) + 12 * sin(z.t * 0.7 + i), x = z.x + cos(a) * r, y = (z.y + sin(a) * r) * TILT - 14; fade(g, (z.a === undefined ? 1 : z.a) * (0.34 + 0.16 * sin(z.t * 0.9 + i * 2)), () => put(g, puff(i % 3 ? '#cfcaee' : '#f0c6e2', '#ffffff', '#8a80b4', i), x, y, 0, 2.1 + 0.9 * rnd(6, i))); } } },
    // วังวน: เกลียวหมุนเข้าหาตัว
    vortex: { ground(g, L, o) { for (const z of L) flatly(g, () => { const k = z.a === undefined ? 1 : z.a, w = o.calm ? 0 : -z.t * 2.6; g.save(); g.translate(z.x, z.y); g.rotate(w); for (const [lw, c] of [[18, INK], [9, '#ffb890']]) { g.beginPath(); for (let i = 0; i < 4; i++) for (let j = 0; j <= 12; j++) { const p = j / 12, a = i * PI / 2 + p * 2.3, r = z.r * (1 - p * 0.82); j ? g.lineTo(cos(a) * r, sin(a) * r) : g.moveTo(cos(a) * r, sin(a) * r); } g.lineWidth = lw; g.strokeStyle = rgba(c, k * 0.9); g.stroke(); } for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 2.3 * 0.55, r = z.r * (1 - 0.55 * 0.82), t = a + PI / 2 + 0.55; g.save(); g.translate(cos(a) * r, sin(a) * r); g.rotate(t); poly(g, [[22, 0], [-13, -20], [-5, 0], [-13, 20]], rgba('#fff1d2', k), 6); g.restore(); } g.restore(); }); } },
  };
  const slab = v => sprite('slab' + v % 4, -26, -84, 26, 12, g => { const S = [[[-22, 5], [-20, -46], [-6, -66], [14, -58], [21, -40], [22, 5]], [[-21, 5], [-22, -58], [-2, -76], [16, -62], [22, 5]], [[-22, 5], [-17, -40], [-20, -56], [2, -62], [19, -50], [21, 5]], [[-20, 5], [-21, -52], [-10, -72], [10, -70], [20, -44], [22, 5]]][v % 4]; poly(g, S, '#8d7a68', 6); g.save(); poly(g, S); g.clip(); poly(g, [[6, -90], [30, -90], [30, 12], [2, 12], [9, -40]], '#6a5a4e'); poly(g, [[-24, -44], [-18, -80], [16, -80], [14, -60], [-4, -52], [-16, -42]], '#c0ab92'); g.restore(); path(g, 'M-12 -34L-2 -26L-7 -12M10 -46L4 -36', null, 3.6); });

  // ลมหายใจลาวา: พื้นเดือด เปลวพุ่งออกไปตามรัศมีที่เสาไม่ได้บัง   b = { x, y, angle, half, len, t, dur, poly }
  function wedge(g, b, L, f) { g.beginPath(); g.moveTo(b.x, b.y); for (const p of b.poly) { const l = min(p[2], L) * f; g.lineTo(b.x + p[0] * l, b.y + p[1] * l); } g.closePath(); }
  // ลิ้นไฟหนึ่งลิ้น: ออกจากปาก พองกลาง ปลายแหลม สะบัดตามเวลา
  function tongue(g, b, m, L, w, ph) { const P = b.poly, p = P[cl(floor((m + 1) / 2 * (P.length - 1) + 0.5), 0, P.length - 1)], l = min(p[2] < b.len ? p[2] - 6 : 1e9, L); if (l < 30) return; const c = p[0], s = p[1], q = (d, e) => [b.x + c * d - s * e, b.y + s * d + c * e], k = l / 900, a = sin(ph) * 26 * k, z = cos(ph * 1.3) * 34 * k; g.moveTo(...q(10, -8)); g.bezierCurveTo(...q(l * 0.3, -w * k * 0.7 + a), ...q(l * 0.62, -w * k + z), ...q(l, a)); g.bezierCurveTo(...q(l * 0.6, w * k * 0.8 + z), ...q(l * 0.3, w * k * 0.6 - a), ...q(10, 8)); g.closePath(); }
  function breathGround(g, b, o) {
    const k = b.t / b.dur, L = b.len * min(1, k * 5), a = min(1, (1 - k) * 5), t = b.t; flatly(g, () => fade(g, a, () => { wedge(g, b, L, 1); g.lineWidth = 16; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#a3260c'; g.fill(); g.save(); wedge(g, b, L, 1); g.clip();
      for (const [n, c, w, f, sp] of [[13, '#e84a0c', 150, 1.1, 11], [11, '#ff8a1e', 104, 0.96, 15], [8, '#ffc93c', 64, 0.8, 19], [5, '#fff3b8', 34, 0.58, 23]]) { g.beginPath(); for (let i = 0; i < n; i++) tongue(g, b, (i + 0.5) / n * 2 - 1, L * f * (0.82 + 0.18 * sin(t * sp + i * 2.3)), w, t * sp * 0.8 + i * 1.9); g.fillStyle = c; g.fill(); }
      g.restore(); wedge(g, b, L, 1); g.lineWidth = 7; g.strokeStyle = HOT; g.stroke(); })); void o;
  }
  function breathTop(g, b, o) {
    const k = b.t / b.dur, a = min(1, (1 - k) * 5), n = o.detail > 0 ? 40 : 20, P = b.poly, L = []; for (let i = 0; i < n; i++) { const T = b.t * 1.5 + i / n, q = T % 1, c = floor(T); if (b.t < q / 1.5) continue; const j = floor(rnd(i, c + 3) * (P.length - 1)), p = P[j]; if (p[2] < b.len && q * b.len > p[2] - 50) continue; L.push([b.x + p[0] * b.len * q, b.y + p[1] * b.len * q, q, i]); }
    L.sort((A2, B) => A2[1] - B[1]); fade(g, a, () => { for (const [x, y, q, i] of L) { const s = 0.7 + 2.1 * q; if (i % 2) put(g, flame('ไฟ', floor(b.t * 18) + i), x, y * TILT + 6, 0, s * 0.9); else put(g, puff(i % 4 ? '#f2600f' : '#ff9426', i % 4 ? '#ffb52e' : '#ffe27a', '#6a1a10', i), x, y * TILT - 18 * (1 - q), 0, s * 0.62); } });
  }

  // วาดทั้งชุด แยกชนิดละผืน
  const ORDER = ['sleep', 'vortex', 'hole', 'spore', 'poison', 'lava', 'fire', 'cage', 'coins'];
  function ground(g, Z, o) { for (const k of ORDER) { const L = Z.filter(z => z.kind === k); if (!L.length) continue; const on = L.filter(z => left(z) > 0.3), off = L.filter(z => left(z) <= 0.3 && left(z) > 0); if (on.length) HAZ[k].ground(g, on, o); for (const z of off) fade(g, left(z) / 0.3, () => HAZ[k].ground(g, [z], o)); } }
  function things(L, Z, o) { for (const z of Z) { const h = HAZ[z.kind]; if (h && h.things && left(z) > 0) h.things(L, z, o); } }
  function top(g, Z, o) { for (const z of Z) { const h = HAZ[z.kind]; if (h && h.top && left(z) > 0) h.top(g, z, o); } }

  Object.assign(A, { HAZ, haz: { ground, things, top, breathGround, breathTop, lump, shroom } });
})(typeof self !== 'undefined' ? self : globalThis);
