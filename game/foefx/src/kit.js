// kit.js — สี ปากกา และภาพชิ้นเล็กที่อบเก็บไว้ ใช้ร่วมกันทุกไฟล์ของเอฟเฟกต์ศัตรู
// ภาษาภาพของศัตรู: หมึกเข้มหนา ขอบแดงส้มมีฟันแหลม ถมด้วยลายขีดทแยง   ของผู้เล่นเป็นวงเรียบเรืองแสง จึงแยกออกแม้เป็นขาวดำ
// หน่วย = พิกเซลโลก วาดหลังตั้ง transform ให้ x = x โลก, y = y โลก × 0.5 − ความสูง
(function (root) {
  const A = root.AldriaFoeFx = root.AldriaFoeFx || {};
  const { sin, cos, abs, min, max, floor, ceil, round, PI, hypot } = Math, TAU = PI * 2, TILT = 0.5;
  const INK = '#2a1018', HOT = '#ff4a26', DEEP = '#b81c1c', EMBER = '#ff9a40', CREAM = '#fff1d2', COOL = '#9ff0ff';
  // c = สีหลัก, l = อ่อน, d = เข้ม
  const EL = {
    'ไฟ': { c: '#ff7a26', l: '#ffd95e', d: '#a82a0c' }, 'น้ำ': { c: '#3f9fd6', l: '#c4f0ff', d: '#1d4a80' }, 'ลม': { c: '#86cdb6', l: '#f0fff8', d: '#2d6e62' }, 'ดิน': { c: '#b8824c', l: '#ecc892', d: '#643e20' },
    'มืด': { c: '#7a4acb', l: '#d0b0ff', d: '#2b1550' }, 'พิษ': { c: '#86b82c', l: '#dcf06e', d: '#37540f' }, 'วิญญาณ': { c: '#78cfe2', l: '#eafeff', d: '#2c6680' }, 'ศักดิ์สิทธิ์': { c: '#ffce4e', l: '#fffbdc', d: '#9a641a' },
    'ไม่มีธาตุ': { c: '#cbb692', l: '#fbf2dc', d: '#6a563e' }, 'กายภาพ': { c: '#d6cabb', l: '#ffffff', d: '#665a52' },
    // สีของกลไก ไม่ใช่ธาตุ
    'น้ำแข็ง': { c: '#86d4fb', l: '#f4fdff', d: '#2a64a2' }, 'สายฟ้า': { c: '#ffd52e', l: '#fffde0', d: '#8a5a08' }, 'ราคะ': { c: '#ff82bd', l: '#ffe3f0', d: '#93265f' }, 'หมึก': { c: '#4a3a78', l: '#9c8ad8', d: '#17102c' }, 'หมอก': { c: '#cfcde6', l: '#ffffff', d: '#6e6a92' },
    'ทอง': { c: '#ffc53a', l: '#fff4b4', d: '#96600e' }, 'เลือดหมู': { c: '#c23244', l: '#ff9aa4', d: '#5a0f20' }, 'ฟื้น': { c: '#5cc96a', l: '#d8ffd4', d: '#1f6a34' }, 'ไม้': { c: '#a5703c', l: '#e2b47c', d: '#55341a' }, 'ควัน': { c: '#8d7f86', l: '#d9ccc8', d: '#4a3c46' },
  };
  EL['แสง'] = EL['ศักดิ์สิทธิ์'];
  const el = n => EL[n] || EL[String(n || '').split('/')[0]] || EL['กายภาพ'];
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, k) => a + (b - a) * k, out = k => 1 - (1 - k) * (1 - k), out3 = k => 1 - (1 - k) ** 3, io = k => k * k * (3 - 2 * k), span = (v, a, b) => cl((v - a) / (b - a), 0, 1);
  const back = k => { const c = 1.7; k -= 1; return max(0, 1 + (c + 1) * k * k * k + c * k * k); };
  // เลขสุ่มที่ซ้ำได้ จากเลขประจำชิ้น
  const rnd = (seed, i) => { let h = (seed * 374761393 + i * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const RGB = new Map(), rgb = h => { let c = RGB.get(h); if (!c) RGB.set(h, c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))); return c; };
  const rgba = (h, a) => { const c = rgb(h); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (a < 0.004 ? 0 : a > 1 ? 1 : +a.toFixed(3)) + ')'; };
  const MIX = new Map(), mix = (a, b, k) => { const id = a + b + k; let c = MIX.get(id); if (!c) { const x = rgb(a), y = rgb(b); MIX.set(id, c = '#' + x.map((v, i) => round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join('')); } return c; };

  // ---------- ปากกา: สร้างเส้นทางก่อน แล้ว ink()
  const ink = (g, fill, lw, line) => { if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = line || INK; g.stroke(); } };
  const poly = (g, P, fill, lw, line) => { g.beginPath(); for (let i = 0; i < P.length; i++) i ? g.lineTo(P[i][0], P[i][1]) : g.moveTo(P[i][0], P[i][1]); g.closePath(); ink(g, fill, lw, line); };
  const seg = (g, P, lw, line) => { g.beginPath(); for (let i = 0; i < P.length; i++) i ? g.lineTo(P[i][0], P[i][1]) : g.moveTo(P[i][0], P[i][1]); g.lineWidth = lw; g.strokeStyle = line || INK; g.stroke(); };
  const two = (g, P, lw, c) => { seg(g, P, lw + 5, INK); seg(g, P, lw, c); };                                                  // เส้นสีมีขอบหมึก
  const dot = (g, x, y, r, fill, lw, line) => { g.beginPath(); g.arc(x, y, max(0, r), 0, TAU); ink(g, fill, lw, line); };
  const oval = (g, x, y, rx, ry, fill, lw, line) => { g.beginPath(); g.ellipse(x, y, max(0, rx), max(0, ry), 0, 0, TAU); ink(g, fill, lw, line); };
  const flat = (g, x, y, r, fill, lw, line) => oval(g, x, y * TILT, r, r * TILT, fill, lw, line);                               // วงนอนกับพื้น
  const P2 = new Map(), path = (g, d, fill, lw, line) => { let p = P2.get(d); if (!p) P2.set(d, p = new Path2D(d)); if (fill) { g.fillStyle = fill; g.fill(p); } if (lw) { g.lineWidth = lw; g.strokeStyle = line || INK; g.stroke(p); } };
  const at = (g, x, y, rot, sx, sy, fn) => { g.save(); g.translate(x, y); if (rot) g.rotate(rot); if (sx !== 1 || sy !== 1) g.scale(sx, sy === undefined ? sx : sy); fn(g); g.restore(); };
  // ก้อนขอบหยัก (บ่อ คราบ): จุดรอบวงแกว่งตามเวลา ต่อด้วยเส้นโค้ง
  function blob(g, x, y, rx, ry, seed, wob, n, t) {
    n = n || 11; const X = [], Y = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, r = 1 + wob * ((rnd(seed, i) - 0.5) * 1.5 + 0.35 * sin((t || 0) * 2.2 + i * 1.9 + seed)); X.push(x + cos(a) * rx * r); Y.push(y + sin(a) * ry * r); }
    g.beginPath(); g.moveTo((X[n - 1] + X[0]) / 2, (Y[n - 1] + Y[0]) / 2); for (let i = 0; i < n; i++) { const j = (i + 1) % n; g.quadraticCurveTo(X[i], Y[i], (X[i] + X[j]) / 2, (Y[i] + Y[j]) / 2); } g.closePath();
  }
  // ดาวระเบิดแบบการ์ตูน แฉกยาวไม่เท่ากัน
  const burst = (x, y, r, seed, n, deep, ky) => { const P = []; n = n || 11; for (let i = 0; i < n * 2; i++) { const a = i * PI / n + rnd(seed, 90 + i) * 0.16, q = i % 2 ? r * (deep || 0.56) * (0.9 + 0.2 * rnd(seed, i)) : r * (0.78 + 0.34 * rnd(seed, i)); P.push([x + cos(a) * q, y + sin(a) * q * (ky || 1)]); } return P; };
  const starP = (x, y, r, k, n, rot, ky) => { const P = []; for (let i = 0; i < n * 2; i++) { const a = i * PI / n + (rot || 0) - PI / 2, q = i % 2 ? r * k : r; P.push([x + cos(a) * q, y + sin(a) * q * (ky || 1)]); } return P; };

  // ---------- ภาพที่อบไว้: คมตามขนาดจอ เปลี่ยนขนาดเมื่อไรอบใหม่
  let K = 1; const SP = new Map(), canvas = (w, h) => { const c = document.createElement('canvas'); c.width = max(1, w); c.height = max(1, h); return c; };
  const scaleTo = s => { const k = cl(ceil(s * 5) / 5, 0.6, 2.4); if (k !== K) { K = k; SP.clear(); } };
  function sprite(id, x0, y0, x1, y1, fn, fine) {      // fine = อบละเอียดกว่าจอกี่เท่า สำหรับชิ้นที่ถูกขยายตอนวาง
    let e = SP.get(id); if (e) return e; const Q = K * (fine || 1), cv = canvas(ceil((x1 - x0) * Q), ceil((y1 - y0) * Q)), g = cv.getContext('2d'); g.scale(Q, Q); g.translate(-x0, -y0); g.lineJoin = g.lineCap = 'round'; fn(g);
    e = { cv, x: x0, y: y0, w: cv.width / Q, h: cv.height / Q }; if (SP.size > 1200) SP.delete(SP.keys().next().value); SP.set(id, e); return e;
  }
  const put = (g, e, x, y, rot, k, ky) => { if (!rot && k === undefined) { g.drawImage(e.cv, x + e.x, y + e.y, e.w, e.h); return; } g.save(); g.translate(x, y); if (rot) g.rotate(rot); if (k !== undefined && (k !== 1 || ky !== undefined)) g.scale(k, ky === undefined ? k : ky); g.drawImage(e.cv, e.x, e.y, e.w, e.h); g.restore(); };
  const fade = (g, a, fn) => { if (a <= 0.01) return; const o = g.globalAlpha; g.globalAlpha = o * min(1, a); fn(); g.globalAlpha = o; };

  // เปลวไฟ 8 จังหวะ สูงราว 46 ฐานอยู่ที่ 0
  const FL = 8, flame = (n, i) => sprite('fl' + n + (i % FL + FL) % FL, -24, -60, 24, 10, g => {
    const f = (i % FL + FL) % FL, a = f / FL * TAU, w = 4.5 * sin(a), h = 5 * cos(a * 2), q = el(n);
    g.beginPath(); g.moveTo(-14, 0); g.bezierCurveTo(-22, -12, -15 + w * 0.4, -24, -11 + w, -34 - h * 0.6); g.bezierCurveTo(-7 + w, -27, -5, -26, -3 + w, -30); g.bezierCurveTo(-2 + w * 1.6, -40, 1 + w * 1.8, -46, 4 + w * 2, -52 - h); g.bezierCurveTo(7 + w, -36, 21, -30, 17, -12); g.bezierCurveTo(16, 3, 7, 7, 0, 7); g.bezierCurveTo(-8, 7, -12, 5, -14, 0); g.closePath(); ink(g, q.c, 4.4);
    g.beginPath(); g.moveTo(-8, -1); g.bezierCurveTo(-12, -10, -4 + w * 0.5, -17, 1 + w, -31 - h * 0.5); g.bezierCurveTo(3 + w * 0.6, -21, 12, -16, 9, -4); g.bezierCurveTo(7, 4, -5, 5, -8, -1); g.closePath(); ink(g, q.l);
    g.beginPath(); g.ellipse(0.5, -4, 4, 6, 0, 0, TAU); ink(g, '#fffdf0');
  });
  // ก้อนควัน: หมึกหุ้มรวมทั้งก้อน เงาขวาล่าง
  const PUFFS = [[[0, 2, 17], [-15, 6, 12], [15, 7, 11], [-7, -10, 13], [9, -9, 12]], [[0, 0, 18], [-14, 3, 13], [14, -2, 14], [2, -12, 11], [-3, 12, 10]], [[0, 0, 16], [-13, -5, 12], [13, 6, 12], [11, -9, 10], [-9, 9, 11]]];
  const puff = (c, l, d, v) => sprite('pf' + c + l + (v || 0), -36, -34, 36, 34, g => { const L = PUFFS[(v || 0) % 3], all = (r, x, y) => { g.beginPath(); for (const [a, b, q] of L) { g.moveTo(a + x + q + r, b + y); g.arc(a + x, b + y, max(1, q + r), 0, TAU); } }; all(4, 0, 0); ink(g, d || INK); all(0, 0, 0); ink(g, c); g.save(); all(0, 0, 0); g.clip(); all(-4, -3.5, -4); ink(g, l); g.restore(); });
  // ก้อนหิน 5 ทรง
  const rock = (n, v) => sprite('rk' + n + v % 5, -20, -20, 20, 20, g => { const q = el(n), P = []; const m = 6 + v % 3; for (let i = 0; i < m; i++) { const a = i / m * TAU + 0.3, r = 12 + 5 * rnd(v % 5 + 3, i); P.push([cos(a) * r, sin(a) * r * 0.92]); } poly(g, P, q.d, 7.5); poly(g, P, q.d); g.save(); poly(g, P); g.clip(); poly(g, P.map(([x, y]) => [x * 0.96 - 3.4, y * 0.96 - 3.8]), q.c); poly(g, [[P[3][0] * 0.6, P[3][1] * 0.6], [P[4][0], P[4][1]], [P[5][0], P[5][1]], [P[5][0] * 0.25, P[5][1] * 0.2]], q.l); g.restore(); });
  // หยดน้ำ/พิษ/ลาวา ชี้หางขึ้น
  const drop = n => sprite('dp' + n, -12, -20, 12, 12, g => { const q = el(n); path(g, 'M0 -16Q9 -3 7 3Q5 9 0 9Q-5 9 -7 3Q-9 -3 0 -16Z', q.c, 4); path(g, 'M-3 1Q-4 -4 -1 -8', null, 2.6, q.l); });
  // เศษแก้ว ผลึก น้ำแข็ง
  const shard = (n, v) => sprite('sh' + n + v % 4, -14, -20, 14, 20, g => { const q = el(n), S = [[[-2, -17], [7, -4], [3, 15], [-7, 3]], [[1, -15], [8, 4], [-3, 14], [-6, -4]], [[-6, -12], [5, -9], [7, 9], [-3, 12]], [[0, -17], [5, 0], [0, 16], [-5, 0]]][v % 4]; poly(g, S, q.c, 5); poly(g, [S[0], [S[1][0] * 0.2, S[1][1] * 0.2], S[2], S[3]], q.l); seg(g, [[S[3][0] * 0.5, S[3][1] * 0.6], [S[0][0] * 0.5, S[0][1] * 0.6]], 1.8, '#ffffff'); });
  const bubble = n => sprite('bb' + n, -14, -14, 14, 14, g => { const q = el(n); dot(g, 0, 0, 10, q.c, 3.4); dot(g, 0, 0, 7.4, mix(q.c, q.l, 0.45)); g.beginPath(); g.arc(0, 0, 6.4, PI * 1.05, PI * 1.55); ink(g, null, 2.6, '#ffffff'); });
  const coin = i => sprite('cn' + (i % 8 + 8) % 8, -13, -13, 13, 13, g => { const w = max(0.16, abs(cos((i % 8) / 8 * PI))); oval(g, 0, 0, 9.5 * w, 9.5, '#ffc53a', 4.4); oval(g, -0.6 * w, -0.6, 6.4 * w, 6.4, '#ffe88a'); if (w > 0.5) path(g, 'M0 -4.6L1.4 -1.4L4.6 -1L2.2 1.2L3 4.4L0 2.6L-3 4.4L-2.2 1.2L-4.6 -1L-1.4 -1.4Z', '#c8841a'); });
  const spark = (c, l) => sprite('st' + c + l, -18, -18, 18, 18, g => { poly(g, starP(0, 0, 15, 0.3, 4), c, 4); poly(g, starP(0, 0, 8, 0.36, 4), l); });
  // กะโหลกท่าตาย
  const skull = () => sprite('skull', -30, -32, 30, 32, g => { path(g, 'M-22 -2Q-24 -27 0 -28Q24 -27 22 -2Q21 6 14 9L13 21Q0 26 -13 21L-14 9Q-21 6 -22 -2Z', '#fff6ea', 5.5); path(g, 'M-13 -8Q-9 -15 -3 -7Q-3 1 -9 2Q-15 1 -13 -8ZM13 -8Q9 -15 3 -7Q3 1 9 2Q15 1 13 -8Z', INK); path(g, 'M-2.6 8L0 2.6L2.6 8Z', INK); path(g, 'M-7 13L-7 21M0 13.5L0 22M7 13L7 21', null, 2.6); dot(g, -8, -5, 2.4, HOT); dot(g, 8, -5, 2.4, HOT); }, 2.2);

  // ---------- เครื่องหมายบนพื้น: บอกว่าโดนแล้วจะเป็นอะไร (วาดในกรอบ ±20)
  const ICON = {
    'มึน': g => { poly(g, starP(0, 0, 17, 0.45, 5), CREAM, 4); },
    'ช้าลง': g => { for (const y of [-9, 3]) { path(g, `M-12 ${y - 5}L0 ${y + 5}L12 ${y - 5}`, null, 10); } for (const y of [-9, 3]) path(g, `M-12 ${y - 5}L0 ${y + 5}L12 ${y - 5}`, null, 5, '#bfe8ff'); },
    'แช่แข็ง': g => { for (const w of [[8, INK], [3.6, '#dff6ff']]) for (let i = 0; i < 3; i++) at(g, 0, 0, i * PI / 3, 1, 1, () => { path(g, 'M0 -17L0 17M-5 -14L0 -9L5 -14M-5 14L0 9L5 14', null, w[0], w[1]); }); },
    'ตรึง': g => { path(g, 'M0 -18L6 -3L0 18L-6 -3Z', CREAM, 4); path(g, 'M-14 -6Q-6 2 -2 -1M14 -6Q6 2 2 -1', null, 6.5); path(g, 'M-14 -6Q-6 2 -2 -1M14 -6Q6 2 2 -1', null, 2.6, CREAM); },
    'หลับ': g => { for (const w of [[9, INK], [4, '#e4dcff']]) path(g, 'M-14 -14L-2 -14L-14 0L-2 0M4 2L14 2L4 14L14 14', null, w[0], w[1]); },
    'คำสาป': g => { path(g, 'M-18 0Q0 -17 18 0Q0 17 -18 0Z', '#e6ccff', 4); dot(g, 0, 0, 6.6, '#5a2a9a', 3); dot(g, 0, 0, 2.4, INK); },
    'ใบ้': g => { path(g, 'M-15 -11L15 -11L15 6L3 6L-5 14L-5 6L-15 6Z', '#cfc4ee', 4); path(g, 'M-7 -7L7 3M7 -7L-7 3', null, 4); },
    'พิษ': g => { path(g, 'M0 -18Q12 -3 10 6Q7 15 0 15Q-7 15 -10 6Q-12 -3 0 -18Z', '#c5e64e', 4); dot(g, -3.4, 4, 2.4, INK); dot(g, 3.4, 4, 2.4, INK); },
    'เผา': g => { path(g, 'M-10 14Q-18 0 -7 -8Q-6 -1 -2 -2Q-1 -13 4 -19Q17 -4 11 10Q7 16 0 16Q-6 16 -10 14Z', '#ffc23c', 4); },
    'ดึง': g => { for (const w of [[8.5, INK], [3.8, CREAM]]) path(g, 'M16 -12L4 -12Q-12 -12 -12 1Q-12 13 0 13Q9 13 9 4M4 4L9 -2L15 5', null, w[0], w[1]); },
    'ผลัก': g => { for (const w of [[8.5, INK], [3.8, CREAM]]) path(g, 'M-15 0L13 0M4 -10L15 0L4 10', null, w[0], w[1]); },
    'ระเบิด': g => { dot(g, -2, 4, 11, '#6a4a52', 4.4); path(g, 'M5 -5Q9 -13 15 -12', null, 6); path(g, 'M5 -5Q9 -13 15 -12', null, 2.6, CREAM); poly(g, starP(15, -13, 6, 0.4, 4), '#ffd95e', 2.4); },
    'เล็บ': g => { for (const w of [[9, INK], [4.4, CREAM]]) path(g, 'M-12 -13Q-8 2 -13 14M0 -15Q4 2 -1 16M12 -13Q15 2 10 14', null, w[0], w[1]); },
    'เรียก': g => { dot(g, 0, 0, 14, null, 8); dot(g, 0, 0, 14, null, 3.6, CREAM); for (const [x, y] of [[-5, -2], [5, -2]]) dot(g, x, y, 2.6, CREAM, 3); path(g, 'M-6 6Q0 10 6 6', null, 3, CREAM); },
    'เพลง': g => { for (const w of [[8, INK], [3.6, '#ffd6ea']]) path(g, 'M-6 11L-6 -11L11 -15L11 7', null, w[0], w[1]); oval(g, -10, 12, 6, 4.6, '#ffd6ea', 3); oval(g, 7, 8, 6, 4.6, '#ffd6ea', 3); },
    'หัวใจ': g => path(g, 'M0 15Q-18 2 -15 -8Q-10 -17 0 -8Q10 -17 15 -8Q18 2 0 15Z', '#ff9ac6', 4),
    'บวก': g => path(g, 'M-5 -15L5 -15L5 -5L15 -5L15 5L5 5L5 15L-5 15L-5 5L-15 5L-15 -5L-5 -5Z', '#a9f0a4', 4),
    'โล่': g => { path(g, 'M0 -17L15 -11Q15 9 0 18Q-15 9 -15 -11Z', '#dffaff', 4); path(g, 'M0 -10L0 11M-8 -3L8 -3', null, 4, '#5ab8d8'); },
    'กระจก': g => { path(g, 'M-4 -18L10 -12L12 8L2 18L-11 8L-12 -8Z', '#8fe8b4', 4.4); path(g, 'M-6 4L5 -10M-1 10L8 -1', null, 3.4, '#ffffff'); },
    'กะโหลก': g => { const e = skull(); g.drawImage(e.cv, -21, -22, 42, 45); },
  };
  const icon = n => sprite('ic' + n, -26, -26, 26, 26, ICON[n] || ICON['เล็บ'], 1.7);
  // วางเครื่องหมายแบนกับพื้น
  const onFloor = (g, e, x, y, k, a) => fade(g, a === undefined ? 1 : a, () => { g.save(); g.translate(x, y * TILT); g.scale(k, k * 0.62); g.drawImage(e.cv, e.x, e.y, e.w, e.h); g.restore(); });

  A.K = { TAU, TILT, PI, INK, HOT, DEEP, EMBER, CREAM, COOL, EL, el, cl, lerp, out, out3, io, span, back, rnd, rgb, rgba, mix, ink, poly, seg, two, dot, oval, flat, path, at, blob, burst, starP, scaleTo, sprite, put, fade, flame, puff, rock, drop, shard, bubble, coin, spark, skull, ICON, icon, onFloor, canvas, get scale() { return K; }, get baked() { return SP.size; } };
})(typeof self !== 'undefined' ? self : globalThis);
