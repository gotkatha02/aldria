// art_z13.js — โซน 13 แดนใต้สมุทร: แมงกะพรุนกระดิ่งแก้ว ม้าน้ำทหารทวน ปักเป้าทุ่นระเบิด ฉลามคาบสมอ ราชินีแองเกลอร์ไฟลวง
// วาดหันขวา จุด 0,0 = เท้า  v = 1 เห็นหน้า -1 เห็นหลัง  วิธีเขียนอยู่ใน game/mobs/README.md
(function (root) {
  const A = root.AldriaMobs, { def, eyes, mouth, dark, lite, mixHex, crack } = A, TAU = Math.PI * 2, { sin, cos, max, min, abs } = Math;
  // เวลาจริงของตัวที่วาดสด (เจ้าถิ่น) ให้ของติดตัวขยับต่อแม้กำลังง้าง   A.NOW = ตรึงเวลาตอนถ่ายภาพ
  const now = () => A.NOW ? A.NOW() : performance.now() / 1000;
  const al = (p, a, fn) => { if (p.halo) return; const g = p.g, o = g.globalAlpha; g.globalAlpha = o * max(0, min(1, a)); fn(); g.globalAlpha = o; };
  // เส้นโค้งผ่านทุกจุด และท่อนโค้งหนาไม่เท่ากัน (หาง หนวด คอ)  ws = ความหนาที่แต่ละจุด
  const spline = (P, n) => { const o = []; for (let i = 0; i < P.length - 1; i++) { const a = P[max(0, i - 1)], b = P[i], c = P[i + 1], d = P[min(P.length - 1, i + 2)]; for (let j = 0; j < n; j++) { const t = j / n, u = t * t, w = u * t; o.push([0, 1, 2].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * w))); } } o.push(P[P.length - 1]); return o; };
  const taper = (p, pts, c, o) => { o = o || {}; const q = spline(pts, o.n || 5), L = [], R = [], M = []; q.forEach(([x, y, w], i) => { const a = q[max(0, i - 1)], b = q[min(q.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, h = max(0.3, w / 2); M.push([x, y]); L.push([x - dy / l * h, y + dx / l * h]); R.push([x + dy / l * h, y - dx / l * h]); }); const cap = []; if (o.cap) { const [x, y, w] = q[0], a = Math.atan2(R[0][1] - y, R[0][0] - x); for (let i = 1; i < 6; i++) cap.push([x + cos(a + (o.cap * i * TAU) / 12) * w / 2, y + sin(a + (o.cap * i * TAU) / 12) * w / 2]); } const all = L.concat(R.slice().reverse(), cap); if (p.halo) return p.poly(all, c); const S = s => s.reduce((n, e) => n + e[0] * 0.5 + e[1], 0), low = S(L) > S(R) ? L : R; p.poly(all, c, 0); p.poly(M.map((e, i) => [e[0] * 0.55 + low[i][0] * 0.45, e[1] * 0.55 + low[i][1] * 0.45]).concat(low.slice().reverse()), o.dark || dark(c), 0); if (o.in) o.in(q); return p.poly(all, null, o.lw); };
  const spark = (p, x, y, r, c) => p.poly([0, 1, 2, 3, 4, 5, 6, 7].map(i => [x + cos(i * TAU / 8) * (i % 2 ? r * 0.3 : r), y + sin(i * TAU / 8) * (i % 2 ? r * 0.3 : r)]), c || '#ffffff', 0);
  const rage = P => P.phase > 1 || P.hp < 0.5;
  // เจ้าถิ่นรายละเอียดเยอะ วาดลงแผ่นพักแล้วใช้ซ้ำในช่วงสั้นๆ (30 ภาพต่อวินาที เครื่องช้า 9 ภาพกับลดความละเอียดลงนิด เท่าจังหวะแผ่นภาพของมอนทั่วไป) ตำแหน่ง เอียง ยืด ยังลื่นทุกเฟรมเพราะตัวเกมขยับทั้งแผ่น  โพสเปลี่ยนเร็ว (สะบัดตี) วาดใหม่ทันที
  //   B = [ซ้าย บน ขวา ล่าง] ที่ครอบทุกท่า ตรวจด้วย set5/tools/check.py
  const stage = (B, fn) => { const seen = new WeakMap(), W = B[2] - B[0], H = B[3] - B[1]; return Object.assign((p, P, v) => {
    if (typeof document === 'undefined' || A.NOW || p.halo) return fn(p, P, v);
    const t = performance.now(), M = p.g.getTransform(), k0 = max(Math.hypot(M.a, M.b), Math.hypot(M.c, M.d)), id = [v, p.tint, P.style, P.dead, P.hurt, P.eye < 0.5, rage(P)].join(), pose = [P.hF[0], P.hF[1], P.hB[0], P.hB[1], P.wr * 14, P.lean * 50, P.head * 34, P.mouth * 10, P.angry * 8];
    let e = seen.get(p.g); if (!e) seen.set(p.g, e = { cv: document.createElement('canvas'), at: -1e9, last: t, gap: 16, k: 0 }); e.gap += (min(100, t - e.last) - e.gap) * 0.1; e.last = t; if (e.gap > 30) e.slow = 1; else if (e.gap < 20) e.slow = 0; const k = k0 * (e.slow ? 0.8 : 1);
    if (e.id !== id || t - e.at > (e.slow ? 110 : 32) || abs(k / e.k - 1) > 0.12 || pose.some((x, i) => abs(x - e.pose[i]) > 3)) {
      const w = Math.ceil(W * k), h = Math.ceil(H * k), c = e.cv, g = c.getContext('2d'); if (c.width < w || c.height < h || c.width > w * 1.5) { c.width = Math.ceil(w * 1.1); c.height = Math.ceil(h * 1.1); } else { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); }
      g.setTransform(k, 0, 0, k, -B[0] * k, -B[1] * k); const q = new A.Pen(g); q.lw = p.lw; q.k = p.k; q.tint = p.tint; q.begin(); fn(q, P, v); Object.assign(e, { at: t, id, k, pose, marks: q.marks, w, h });
    }
    p.g.drawImage(e.cv, 0, 0, e.w, e.h, B[0], B[1], e.w / e.k, e.h / e.k); Object.assign(p.marks, e.marks);
  }, { raw: fn, box: B }); };

  // ------------------------------------------------------------ แมงกะพรุนกระดิ่งแก้ว
  // มุก: ตัวจริงคือลูกตุ้มข้างใน แกว่งไปโขกผนังแก้วดังติ๊งทุกจังหวะ
  def('แมงกะพรุนกระดิ่งแก้ว', { w: 27, h: 56, fly: 22, shade: 0.7, gait: 'float', walk: 0.9, idle: 1.8, melee: 'bite', meleeColor: '#bff4ff', die: 'burst', bits: '#c8f4ff',
    draw(p, P, v) {
      const s = sin(P.step * TAU), tox = P.style === 'cast' ? P.angry : 0, c = mixHex(mixHex('#6fc8ff', '#c98aff', 0.5 + 0.5 * s), '#9ade3a', tox * 0.85), sq = 1 + 0.07 * cos(P.step * TAU);
      const beads = (x, i, far) => { const k = far ? 3 : 4, q = []; for (let j = 0; j <= k; j++) q.push([x * (1 + j * 0.05) + sin(P.step * TAU + i * 1.3 + j * 0.8) * (0.6 + j * 1.3) - P.lean * j * 14, -11 + j * 7.4]); p.seg(q, 2.6); q.slice(1).forEach(([a, b], j) => p.dot(a, b, (far ? 2.9 : 3.7) - j * 0.2, far ? '#8a6ad0' : ['#fff6ff', '#ff9ac0', c][(i + j) % 3], 2.6)); };
      for (const [i, x] of [[1, -13], [2, 0], [3, 13]]) beads(x, i, true);
      p.at(0, -12, [sq, 1 / sq], q => { q.g.translate(0, 12);
        const bell = 'M-27 -12C-20 -19 -23 -47 0 -50C23 -47 20 -19 27 -12Q0 -2 -27 -12Z';
        if (q.halo) q.path(bell, c); else {
          q.ell(0, -12, 26, 6.5, mixHex(c, '#2a1a5a', 0.62), 0); al(q, 0.8, () => q.path(bell, mixHex(c, '#3a2a7a', 0.34), 0));
          // ลูกตุ้มหน้ากลม
          const a = s * 0.34 + P.lean * 1.9; q.at(0, -46, 1, h => { h.path('M0 0L0 14', null, 5.5).path('M0 0L0 14', null, 2, '#fff3cf'); h.at(0, 22, 1, k => { k.ball(0, 0, 12.6, 12, '#fff1fb', 3); if (v > 0) { eyes(k, 2.5, -1.5, 5.2, 0.74, P); if (!P.dead) { al(k, 0.8, () => k.dot(-6.5, 4, 2.2, '#ff9ac0', 0).dot(9.5, 4, 2.2, '#ff9ac0', 0)); mouth(k, 2.5, 4.6, 2.6, P.mouth * 0.8); } } else k.path('M-5 -5q5 4 10 0', null, 2.4, '#d9b6d8'); }, -a * 0.5); }, -a);
          al(q, 0.2, () => q.path(bell, lite(c, 0.4), 0)); al(q, 0.9, () => q.path('M-17 -20C-15 -36 -10 -42 -3 -45', null, 4.4, '#ffffff').path('M-20 -15l-0.6 1', null, 4.4, '#ffffff')); al(q, 0.5, () => q.path('M17 -19C16 -31 13 -38 9 -42', null, 2.6, '#ffffff')); q.path(bell, null);
          if (abs(s) > 0.9 && !P.angry && !P.dead) spark(q, -s * 17, -28, 7);
        }
        q.path('M-27 -12Q0 -2 27 -12', null, 8.6).path('M-27 -12Q0 -2 27 -12', null, 4.4, '#ffd97a'); q.dot(0, -55, 5, null, 7).dot(0, -55, 5, null, 3, '#ffd97a').ball(0, -49.5, 5, 3.4, '#ffd97a', 2.8);
      });
      for (const [i, x] of [[0, -20], [4, -7], [5, 7], [6, 20]]) beads(x, i, false);
      p.mark('tip', 26, -26).mark('mouth', 22, -26).mark('top', 0, -62);
    } });

  // ------------------------------------------------------------ ม้าน้ำทหารทวน
  // มุก: จมูกคือแตร ก่อนพุ่งเป่าแตรศึกจนแก้มป่อง
  const Y = '#f7b23c', PEARL = '#e9dcff', CORAL = '#ea4654', WEED = '#3f9a68';
  const lance = p => {
    p.path('M0 24L0 -30', null, 9).path('M0 24L0 -30', null, 4.6, '#a92f42');
    p.cel('M-5 -14L-4.4 -40L-13 -50L-10 -53L-3.6 -48L-2.4 -66L0 -74L3 -58L10 -64L12.6 -60L4 -50L5 -14Z', CORAL, { x: -3, y: 0, lw: 3.6 }).path('M-1.6 -20L-1 -58', null, 2, '#ff9a96');
    p.cel('M-13 -7Q-13 -19 0 -21Q13 -19 13 -7Q0 -1 -13 -7Z', PEARL, { x: -3, lw: 3.4 }).path('M-6 -6L-4 -18M0 -5L0 -20M6 -6L4 -18', null, 2, '#a48ad0').mark('tip', 0, -74);
  };
  def('ม้าน้ำทหารทวน', { w: 32, h: 92, gait: 'hop', walk: 0.66, idle: 1.8, shade: 0.75, melee: 'thrust', die: 'fall', bits: PEARL, rest: { hF: [13, 12], hB: [0, 14], wr: 0.2 },
    draw(p, P, v) {
      const s = sin(P.step * TAU), toot = P.style === 'charge' ? P.angry : P.angry * 0.35, L = P.lean, sh = [9 + L * 34, -47];
      const hx = 6 + L * 58, hy = -68 + abs(L) * 8, fin = () => p.at(-13 + L * 22, -38, [1, 1 + 0.12 * s], q => { q.cel('M4 -14Q-14 -22 -20 -9Q-15 -5 -20 2Q-14 4 -14 11Q-2 12 6 8Z', '#ffd98a', { lw: 3.6 }).path('M2 -8L-14 -11M1 -1L-14 -1M2 5L-9 7', null, 2.2, '#d98a2a'); }, 0.12 * s);
      const arm = e => { const h = e > 0 ? P.hF : P.hB, x = sh[0] + (e > 0 ? 0 : -6) + h[0], y = sh[1] + h[1]; if (e > 0) p.at(x, y, 1, lance, P.wr); p.limb(sh[0] - (e > 0 ? 0 : 6), sh[1], (sh[0] + x) / 2 - 3, (sh[1] + y) / 2 + 6, x, y, 6.5, e > 0 ? Y : dark(Y)); p.cel(`M${x - 5} ${y - 5}Q${x + 8} ${y - 8} ${x + 9} ${y}Q${x + 7} ${y + 7} ${x - 5} ${y + 5}Z`, '#ffd98a', { lw: 3 }); p.mark(e > 0 ? 'hand' : 'handB', x, y); };
      if (v > 0) { fin(); arm(-1); } else arm(1);
      // ตัวรูปตัว S หางม้วนเด้งไปข้างหน้า
      taper(p, [[hx - 2, hy + 6, 19], [2 + L * 34, -48, 25], [1 + L * 14, -32, 28], [-3, -17, 19], [1, -6, 13], [13, -3.5, 10], [22, -9, 8], [19, -17, 6.5], [12, -14, 4]], Y, { n: 5, in: () => { for (const [x, y, w] of [[3, -30, 9], [0, -23, 8], [-2, -16, 7], [2, -8, 5]]) p.path(`M${x + L * 10 - (v > 0 ? 1 : 9)} ${y}q${w * 0.6} 3 ${w + 2} 1`, null, 2.4, '#c9782a'); } });
      // เกราะเปลือกหอย
      p.at(3 + L * 30, -42, 1, q => { q.cel('M-15 -10Q-10 -17 1 -17Q12 -17 16 -9Q18 2 12 9L7 7L4 13L-1 9L-6 13L-8 7L-14 7Q-19 -2 -15 -10Z', PEARL, { x: -5, lw: 3.8 }); q.path('M0 -15L-1 7M-6 -14Q-11 -5 -8 5M7 -14Q12 -5 7 5', null, 2.4, '#a48ad0'); if (v > 0) q.dot(1, -11, 3.4, '#ff8a9a', 2.4); else q.path('M-8 -12Q0 -8 9 -12', null, 2.4, '#a48ad0'); }, L * 0.8);
      if (v < 0) fin();
      if (v > 0) arm(1);
      p.at(hx, hy, 1, q => {
        const w = 2.5 * s; if (v > 0) q.path('M-8 8Q-16 6 -15 -2', null, 3);
        // จมูกแตร
        const f = 4.4 + 6 * toot, nx = 34 + 3 * toot; if (v > 0 || toot > 0.1) q.cel(`M8 -4Q20 -4 ${nx - 6} ${-3.6}L${nx} ${-f - 1}Q${nx + 3.4} 0 ${nx} ${f + 1}L${nx - 6} 4.4Q20 6 8 9Z`, '#ffc861', { x: -2, y: -4, lw: 3.6 }).ell(nx, 0, 2.6, f, mixHex(Y, '#7a3a1a', 0.7), 2.6);
        q.ball(0, 0, 15.5, 14.5, Y); if (toot > 0.3 && v > 0) q.ball(9, 5, 7 * toot, 6.4 * toot, '#ff9a6a', 2.6);
        // หมวกกับพู่สาหร่าย
        const pl = (k, c, o) => taper(q, [[-1, -18, 8], [-10 + k, -30 - o, 10], [-23 + k + w, -30 - o * 0.4 + w, 8], [-31 + k + w * 1.6, -19 + w, 2]], c, { lw: 3.2 }); pl(5, dark(WEED, 0.2), 7); pl(0, WEED, 0);
        q.cel('M-17 -1Q-19 -19 0 -21Q17 -20 17 -5Q8 -10 0 -8Q-9 -7 -17 -1Z', PEARL, { x: -4, lw: 3.8 }).path('M-9 -5Q-9 -14 -4 -18M2 -9L2 -19M11 -8Q11 -14 8 -17', null, 2.2, '#a48ad0').ball(-1, -20, 4.6, 4, '#ff8a9a', 2.8);
        if (v > 0) { eyes(q, 6, 0, 6.4, 0.86, P); if (toot > 0.6) for (const a of [-0.5, 0, 0.5]) q.seg([[nx + 8, a * 14], [nx + 15, a * 22]], 3, '#fff6dc'); }
        q.mark('mouth', nx + 2, 0).mark('top', 0, -34);
      }, P.head * 0.7 + L * 0.35);
      if (v < 0) arm(-1);
    } });

  // ------------------------------------------------------------ ปักเป้าทุ่นระเบิด
  // มุก: กลั้นหายใจจนหน้าแดงตาเหลือก หางเป็นใบพัดเรือ
  const RUST = '#b9603c', IRON = '#7d8794';
  def('ปักเป้าทุ่นระเบิด', { w: 33, h: 76, fly: 15, shade: 0.8, gait: 'float', walk: 0.8, melee: 'bite', die: 'burst', bits: RUST,
    draw(p, P, v) {
      const s = sin(P.step * TAU), boom = P.style === 'bomb' ? P.angry : 0, r = 25 + 5 * boom + s * 0.6, cy = -36, hot = mixHex(RUST, '#ff4a34', boom * 0.55);
      // โซ่ขาดห้อยท้อง
      for (let i = 0; i < 4; i++) { const x = 1 + s * (i + 1) * 1.7 - P.lean * i * 10, y = cy + r + 3 + i * 7.6; if (i % 2) p.path(`M${x} ${y - 4}L${x} ${y + 4}`, null, 7).path(`M${x} ${y - 4}L${x} ${y + 4}`, null, 2.8, '#aab3c0'); else p.ell(x, y, 3.8, 5.2, null, 6.6).ell(x, y, 3.8, 5.2, null, 2.6, '#aab3c0'); }
      const horn = (a, k) => p.at(cos(a) * (r - 2), cy + sin(a) * (r - 2), k || 1, q => q.cel('M-6 3L-4 -9L4 -9L6 3Z', IRON, { x: -3, y: 0, lw: 3.4 }).ball(0, -11.5, 4.4, 4, mixHex('#ffcf5a', '#ff5a3a', boom), 3), a + TAU / 4);
      const prop = () => p.at(-r - 5, cy + 2, 1, q => { q.path('M8 -4L-2 -3L-2 3L8 4Z', IRON, 3.2); const t = P.step * TAU * 2; for (let i = 0; i < 3; i++) { const h = sin(t + i * TAU / 3); q.ell(-3, h * 9, 3.6, 2.5 + 6 * abs(h), h > 0 ? '#e0b04a' : '#a8782e', 3); } q.dot(-3, 0, 3.4, IRON, 3); });
      if (v > 0) prop(); for (const a of [-2.85, -2.25, -0.9, -0.3, 0.35, 0.95, 2.2, 2.8]) horn(a);
      // ครีบแผ่นเหล็ก
      const fin = (x, k) => p.at(x, cy + 7, [k, 1], q => q.cel('M0 -7L15 -12L19 -4L14 1L17 8L0 7Z', IRON, { lw: 3.4 }).dot(4, -2, 1.5, A.LINE, 0).dot(4, 4, 1.5, A.LINE, 0), (0.25 * s + P.angry * -0.3) * k); fin(-r + 5, -1); fin(r - 5, 1);
      p.ball(0, cy, r, r * 0.97, hot);
      if (!p.halo) { p.path(`M${-r * 0.5} ${cy - r * 0.84}Q${-r * 0.86} ${cy} ${-r * 0.5} ${cy + r * 0.84}`, null, 2.8, dark(hot, 0.42)); for (const k of [-0.62, -0.3, 0.02, 0.34, 0.64]) p.dot(-r * (0.86 - abs(k) * abs(k) * 0.5) + 6, cy + r * k, 1.7, lite(hot, 0.5), 0); al(p, 0.85, () => p.path(`M${-r * 0.25} ${cy - r * 0.74}Q${r * 0.15} ${cy - r * 0.86} ${r * 0.45} ${cy - r * 0.68}`, null, 3.6, lite(hot, 0.45)));
        p.path(`M${r * 0.28} ${cy + r * 0.62}l9 -3l3 6l-8 4z`, IRON, 2.6); }
      // ไฟเตือนบนหัว
      p.at(0, cy - r + 1, 1, q => { q.cel('M-9 2L-7 -6L7 -6L9 2Z', IRON, { x: -3, y: 0, lw: 3.4 }); const on = 0.35 + 0.65 * max(boom, 0.5 + 0.5 * s); al(q, on * 0.45, () => q.dot(0, -11, 12, '#ff5a4a', 0)); q.ball(0, -10, 6, 6.6, mixHex('#a92f42', '#ff6a5a', on), 3).dot(-2, -12, 1.8, '#ffe0d6', 0); });
      if (v > 0) {
        const ex = 7, ey = cy - 5, e = 1.28;
        if (boom > 0.35 && !P.dead) { for (const k of [-1, 1]) { p.ell(ex + k * 10.5, ey - 1, 9, 10.4, '#fff', 3.2).ell(ex + k * 10.5 + k, ey - 7.5, 3, 2.4, A.LINE, 0); p.path(`M${ex + k * 10.5 - 4} ${ey + 5}q2 -3 4 0M${ex + k * 10.5 + 1} ${ey + 6}q2 -2 4 -1`, null, 1.6, '#e0506a'); } }
        else { eyes(p, ex, ey, 10, e, P); if (!P.dead && !P.hurt && P.eye > 0.5 && P.angry < 0.4) p.path(`M${ex - 17} ${ey - 10}l9 -2M${ex + 8} ${ey - 13}l9 3`, null, 3.2); }
        const m = P.style === 'bomb' ? 0 : P.mouth; al(p, 0.35 + 0.65 * boom, () => p.ell(ex - 14, cy + 8, 4.6 + 2 * boom, 3.4 + 2 * boom, '#ff8a7a', 0).ell(ex + 14, cy + 8, 4 + 2 * boom, 3.4 + 2 * boom, '#ff8a7a', 0));
        p.ell(ex + 1, cy + 10, 5.4 + m * 3 - boom, 4 + m * 4, '#ffb08a', 3).ell(ex + 1, cy + 10, 2.4 + m * 3 - boom, 0.9 + m * 3.6, '#4a1a26', 0);
      } else { for (const [x, y] of [[8, -12], [14, 6], [-2, 8]]) p.ball(x, cy + y, 5.4, 5, IRON, 3).dot(x - 1, cy + y - 1, 2.4, '#ffcf5a', 2); prop(); }
      if (v > 0) { p.ball(-17, cy - 6, 4.8, 4.6, IRON, 3).dot(-18, cy - 7, 2.1, '#ffcf5a', 2); }
      p.mark('tip', r + 6, cy + 4).mark('mouth', 14, cy + 11).mark('top', 0, boom ? (cy - r - 14) * 1.16 - 15 : cy - r - 12);
    } });

  // ------------------------------------------------------------ ฉลามคาบสมอ (ตัวซุ่ม)
  // มุก: คาบสมอแบบหมาคาบกระดูก กระดิกหาง น้ำลายไหล
  const SH = '#5d7fae', BEL = '#e9f1f6', FLAG = '#2f3150', STEEL = '#535a70';
  const chain = (p, q, k) => { for (let i = 0; i < q.length; i++) { const [x, y, a] = q[i]; p.at(x, y, k || 1, h => i % 2 ? h.path('M-4.5 0L4.5 0', null, 7).path('M-4.5 0L4.5 0', null, 3, '#c9d0dc') : h.ell(0, 0, 6.4, 4.4, null, 6.8).ell(0, 0, 6.4, 4.4, null, 3, '#dfe5ee'), a); } };
  const anchor = p => {
    p.path('M-46 0L40 0', null, 15).path('M-46 0L40 0', null, 8.4, STEEL).path('M-44 -2L38 -2', null, 2.4, '#8d96ac');
    p.path('M-36 -15L-36 15', null, 12).path('M-36 -15L-36 15', null, 6, '#8a5630').dot(-52, 0, 7, null, 9).dot(-52, 0, 7, null, 4, '#8d96ac');
    p.cel('M34 -7Q46 -8 42 -24Q38 -33 27 -37L31 -47L50 -36Q64 -22 63 0Q64 22 50 36L31 47L27 37Q38 33 42 24Q46 8 34 7Z', STEEL, { x: -5, y: -4 }); p.path('M31 -47L14 -40L34 -29ZM31 47L14 40L34 29Z', '#8d96ac', 3.6); p.path('M52 -22Q57 -10 56 2', null, 3, '#8d96ac');
  };
  def('ฉลามคาบสมอ', { w: 62, h: 118, gait: 'heavy', walk: 0.95, idle: 1.5, shade: 1, melee: 'z13_bone', die: 'crumble', bits: '#8d96ac',
    draw(p, P, v) {
      const a = P.step * TAU, s = sin(a), wag = sin(a * 2) * (P.stride ? 5 : 9) * (1 - P.angry * 0.8), L = P.lean, st = P.stride;
      const paw = (x, y, k, ph, c) => { const t = a + ph, fx = x + sin(t) * 9 * st, fy = -max(0, cos(t)) * 8 * st; p.cel(`M${x - 11} ${y - 14}Q${x + 6} ${y - 22} ${x + 12} ${y - 8}Q${fx + 20 * k} ${fy - 9} ${fx + 19 * k} ${fy - 1}Q${fx + 4} ${fy + 4} ${fx - 10} ${fy - 1}Q${x - 15} ${y} ${x - 11} ${y - 14}Z`, c).path(`M${fx + 5} ${fy - 1}l2 -6M${fx + 12 * k} ${fy - 1}l1 -5`, null, 2.8, dark(c, 0.45)); };
      const tail = () => { const tx = -72, ty = -70 + wag; taper(p, [[-22, -45, 40], [-44, -48, 28], [-60, -58 + wag * 0.4, 17], [tx, ty, 11]], SH, { n: 5, cap: 1 }); p.at(tx, ty, 1, q => q.cel('M7 5Q-5 2 -11 16Q-20 9 -15 -3Q-24 -22 -12 -36Q-7 -18 8 -7Z', SH, { lw: 4 }).path('M-13 -26Q-14 -14 -6 -4', null, 2.6, lite(SH, 0.3)), -0.25 - wag * 0.045); };
      // ครีบหลังเป็นธงโจรสลัดขาด
      const flag = () => p.at(-14, -80, 1, q => { const f = 3 * s; q.cel(`M16 8Q12 -22 ${-10} -42Q${-15 + f} -36 ${-24 + f} -38Q${-20 + f} -30 ${-28 + f} -25L${-20 + f} -20L${-29 + f} -9Q${-24} 0 -26 8Z`, FLAG, { x: -4 }); if (!q.halo) q.at(-10, -13, 0.98, h => { h.path('M-10 7L9 -7M-10 -7L9 7', null, 3.4, BEL); h.ell(-0.5, -3, 7, 6.4, BEL, 0).path('M-4 1L3 1L3 6L-4 6Z', BEL, 0).dot(-3, -3, 1.8, FLAG, 0).dot(2, -3, 1.8, FLAG, 0); }, -0.1); }, -L * 0.3);
      const body = () => { p.cel('M-46 -44C-46 -76 -14 -90 20 -82C46 -74 52 -44 38 -24C22 -6 -20 -6 -37 -20C-44 -27 -46 -35 -46 -44Z', SH, { x: -8, y: -7, in: q => { q.path(v > 0 ? 'M-46 -26Q-8 -32 12 -52Q30 -60 60 -50L50 6L-40 6Z' : 'M-46 -14Q0 -6 50 -14L50 6L-46 6Z', BEL, 0); q.path(v > 0 ? 'M-46 -13Q-6 -14 20 -26L50 6L-40 6Z' : 'M-46 -8L50 -8L50 6L-46 6Z', '#b9cbdc', 0); al(q, 0.8, () => q.path('M-32 -62Q-20 -76 2 -78', null, 5, lite(SH, 0.35))); q.path('M-30 -58l8 8M-23 -60l6 6', null, 3, '#3d5a86'); } });
        chain(p, [0, 1, 2, 3, 4, 5, 6].map(i => { const t = i / 6, x = -33 + 30 * t + sin(t * 3.14) * -7, y = -72 + 58 * t; return [x, y, 1.15 + (t - 0.5) * -0.9]; })); if (v < 0) chain(p, [0, 1, 2, 3, 4, 5, 6].map(i => { const t = i / 6; return [2 + 26 * t - sin(t * 3.14) * 5, -80 + 62 * t, 1.1 - (t - 0.5) * 0.8]; })); };
      const head = () => p.at(34 + L * 26, -60 + abs(L) * 10, 1, q => {
        const bone = () => q.at(5, 29, 0.86, anchor, 0.1 + 0.03 * s);
        if (v < 0) bone(); q.ball(4, 8, 26, 25, SH);
        if (v > 0) { q.cel('M-20 12Q4 0 32 10Q33 30 6 32Q-18 31 -20 12Z', BEL, { x: -4, lw: 0 }); q.path('M-19 19Q5 10 30 18Q29 41 5 42Q-17 41 -19 19Z', '#571c33', 3.8); if (P.mouth > 0.3) q.ell(5, 37, 12, 4, '#e8708a', 0); bone(); const j = 1.5 * P.mouth; q.path(`M-16 ${17 - j}l5 ${9}l5.4 -10l5.6 10l5.4 -11l5.6 11l5.4 -10l4.6 9l4 -9Q5 ${7 - j} -16 ${17 - j}Z`, '#ffffff', 2.8).path(`M-12 ${40}l5 -7l5 8l5.4 -9l5.6 9l5 -8l4.6 6Q5 45 -12 40Z`, '#ffffff', 2.8); }
        // หัวค้อน
        q.cel('M-52 -8C-62 -34 -40 -41 -28 -32C-14 -27 18 -26 34 -30C48 -36 66 -26 57 -4C52 8 38 6 31 -3C14 -10 -8 -9 -25 -4C-32 6 -47 6 -52 -8Z', SH, { x: -6, y: -6 }); al(q, 0.85, () => q.path('M-44 -30Q-36 -34 -28 -27Q-14 -23 4 -23', null, 4, lite(SH, 0.4)));
        if (v > 0) {
          eyes(q, 3, -15, 42, 1.36, P, { lid: SH }); q.path('M-50 -31L-29 -1M-48 -21l8 -5M-41 -9l8 -5', null, 2.8, '#d99aae'); q.dot(-6, -13, 2, A.LINE, 0).dot(13, -13, 2, A.LINE, 0);
                    const d = (P.step * 1 + 0.2) % 1; if (!P.angry && !P.dead) al(q, 1 - d * 0.6, () => q.path(`M-9 ${36 + d * 12}q-4 6 0 8q4 -2 0 -8z`, '#bfeaff', 2.2)); crack(q, 'M50 22l-6 7l7 5l-5 8');
        } else q.path('M-8 -20q10 6 22 1M2 -4l4 10', null, 3, dark(SH, 0.4));
        q.mark('tip', 62, 34).mark('mouth', 30, 20).mark('top', 0, -50);
      }, P.head * 0.8 + L * 0.3);
      if (v > 0) { tail(); paw(-22, -8, 0.8, 0, dark(SH, 0.2)); paw(34, -10, 0.9, 3.14, dark(SH, 0.2)); flag(); body(); paw(-2, -8, 1.05, 3.6, SH); head(); }
      else { paw(30, -10, 0.9, 3.14, dark(SH, 0.2)); head(); flag(); body(); paw(-24, -8, 0.8, 0, SH); paw(8, -8, 1, 3.6, SH); tail(); }
    } });
  // เหวี่ยงหัวเอาสมอฟาด
  A.STYLES.z13_bone = { w: { dx: -10, head: -0.62, lean: -0.22, mouth: 0.4, sx: 1.03, sy: 0.98 }, h: { dx: 16, head: 0.42, lean: 0.24, mouth: 1, sx: 1.08, sy: 0.95 }, fa: 'arc' };

  // ------------------------------------------------------------ ราชินีแองเกลอร์ไฟลวง (เจ้าถิ่น)
  // มุก: สาวน้อยน่ารักคือเหยื่อล่อ โบกมือชวนเข้ามา ตัวจริงทาปากแดงยิ้มอยู่ข้างหลัง
  const QB = '#4a3578', LIP = '#e84f7c', GOWN = ['#5b2c6e', '#8d3f8c', '#cf6aa6'];
  // สาวน้อยถือโคม สูง 34
  const maiden = (p, c, P, T, bad) => {
    const up = P.angry, wave = sin(T * 7) * 0.35;
    al(p, 0.22 + 0.06 * sin(T * 5), () => p.dot(4, -14, 34, c, 0)); al(p, 0.25, () => p.dot(4, -14, 22, '#ffffff', 0));
    p.limb(-4, -17, -11, -20, -13 + wave * 4, -28 + abs(wave) * 5 - up * 3, 3.2, lite(c, 0.5));
    p.cel('M-5 -20Q0 -22 5 -20Q8 -8 13 1Q8 -2 5 2Q1 -2 -3 2Q-7 -2 -12 1Q-8 -9 -5 -20Z', lite(c, 0.55), { x: -3, lw: 3 }).path('M-7 -8Q0 -5 8 -8', null, 2, c);
    p.ball(0, -27, 9, 8.6, lite(c, 0.72), 3); p.cel('M-10 -25Q-13 -39 1 -38Q12 -37 9 -28Q4 -33 -3 -31Q-6 -28 -6 -18Q-12 -18 -10 -25Z', mixHex(c, '#3a2a8a', 0.45), { x: -2, lw: 3 });
    if (bad) p.path('M0 -29l4 2M9 -29l-3 2', null, 2.2).path('M1 -23l2 3l2 -3l2 3l1.5 -3', null, 1.8, '#a01a3a'); else if (up > 0.4) p.dot(2, -27, 1.8, A.LINE, 0).dot(7, -27, 1.8, A.LINE, 0).ell(4.5, -22.5, 1.6, 2.2, A.LINE, 0); else p.path('M0.5 -27q1.6 -2 3 0M6 -27q1.6 -2 3 0M3 -23.5q2 2 4 0', null, 1.9);
    p.limb(4, -17, 12, -16, 17, -18 - up * 7, 3.2, lite(c, 0.5)); p.at(17, -18 - up * 7, 1, q => { al(q, 0.6, () => q.dot(0, 9, 11 + 3 * up, '#fff3a8', 0)); q.path('M0 0L0 4', null, 2.4).path('M-4.5 4L4.5 4L5.5 13L-5.5 13Z', '#ffe27a', 2.8).path('M-3 3.5L0 0.5L3 3.5', null, 2.4); }, 0.15 * sin(T * 3));
  };
  A.FX.WIND.z13_swell = (p, f, t, m, c, D) => { for (let i = 0; i < 3; i++) { const k = (t * 0.9 + i / 3) % 1; al(p, (1 - k) * 0.9, () => p.path(`M${-D.w * 1.1 + k * D.w * 1.7} 2q12 ${-20 - 26 * f} 30 ${-16 - 18 * f}q-12 4 -8 ${16 + 18 * f}z`, c, 3)); } A.FX.WIND.orb(p, f, t, m, c); };
  A.FX.HIT.z13_wave = (p, f, t, m, c, D) => { if (f > 0.8) return; const k = f / 0.8, x = D.w * 1.25 + k * 80, H = 78 * sin(min(1, k * 1.6 + 0.25) * 2.2); al(p, 1 - k * k, () => { p.path(`M${x - 74} 8Q${x - 26} 0 ${x - 14} ${-H * 0.6}Q${x - 4} ${-H * 1.06} ${x + 22} ${-H}Q${x + 44} ${-H * 0.92} ${x + 40} ${-H * 0.5}Q${x + 24} ${-H * 0.8} ${x + 12} ${-H * 0.44}Q${x + 6} -4 ${x + 36} 8Q${x - 20} 15 ${x - 74} 8Z`, c, 4).path(`M${x - 34} 3Q${x - 8} -4 ${x - 3} ${-H * 0.56}Q${x + 3} ${-H * 0.88} ${x + 18} ${-H * 0.88}`, null, 5, '#dff8ff'); for (let i = 0; i < 5; i++) p.dot(x + 22 + i * 7, -H * (0.6 + 0.1 * (i % 3)) + i * 5, 4.5 - i * 0.5, '#ffffff', 2); }); };
  A.STYLES.z13_tide = { w: { hF: [-10, -26], hB: [-26, -18], lean: -0.2, head: -0.16, mouth: 0.4, dx: -8, sy: 1.05, sx: 0.96, open: 0.6 }, h: { hF: [34, 6], hB: [22, 12], lean: 0.24, head: 0.1, dx: 12, mouth: 1, sx: 1.07, sy: 0.93, open: 1 }, fw: 'z13_swell', fa: 'z13_wave', atk: 0.7 };
  def('ราชินีแองเกลอร์ไฟลวง', { w: 76, h: 134, gait: 'float', walk: 1.3, idle: 2.6, shade: 0.9, melee: 'bite', die: 'fade', bits: LIP, glow: '#7affe0', moves: { wave: 'z13_tide' }, colors: { thread: '#7affe0', ink: '#b07aff', wave: '#5ac8f0' }, rest: { hF: [16, 20], hB: [-14, 22] },
    draw: stage([-112, -210, 160, 20], (p, P, v) => {
      const T = now(), R = rage(P), s = sin(P.step * TAU), L = P.lean, m = min(1.15, 0.3 + 0.7 * P.mouth + (R ? 0.22 : 0)), glow = R ? '#ff6f8f' : '#7affe0', skin = R ? '#5a2f72' : QB;
      p.g.translate(0, -5 + (P.dead ? 0 : 2.5 * sin(T * 1.8)));
      // กระโปรงราตรีจากครีบ ชายขาดเป็นริ้ว
      const skirt = (x0, y0, x1, y1, n, c, ph) => { let d = `M${-x0} ${y0}Q${-x1 * 0.86} ${(y0 + y1) / 2} `; const pt = i => [-x1 + 2 * x1 * i / n + 3.5 * sin(T * 2.4 + i * 1.1 + ph), y1 + (i % 2 ? -13 : 0) + 2.5 * sin(T * 3 + i * 1.7 + ph)]; d += pt(0).join(' '); for (let i = 1; i <= n; i++) { const a = pt(i - 1), b = pt(i); d += `Q${(a[0] + b[0]) / 2 + (i % 2 ? 4 : -4)} ${max(a[1], b[1]) - 5} ${b[0]} ${b[1]}`; } d += `Q${x1 * 0.86} ${(y0 + y1) / 2} ${x0} ${y0}Z`; p.cel(d, c, { x: -9, y: -3 }); if (!p.halo) for (let i = 1; i < n; i += 2) { const b = pt(i); p.path(`M${-x0 * 0.8 + 1.6 * x0 * i / n} ${y0 + 6}Q${b[0] * 0.8} ${(y0 + y1) / 2} ${b[0]} ${b[1] - 4}`, null, 2.6, dark(c, 0.35)); } };
      // หางครีบใหญ่ด้านหลัง
      p.at(-46, -70, 1, q => { q.cel('M12 -16Q-20 -46 -44 -36Q-34 -26 -46 -16Q-34 -10 -44 4Q-28 4 -30 18Q-6 18 14 12Z', GOWN[1], { x: -5 }).path('M4 -10L-34 -29M2 -3L-36 -13M2 4L-34 3M4 9L-22 14', null, 2.6, dark(GOWN[1], 0.35)); }, 0.12 * sin(T * 2.2) + L * 0.3);
      skirt(38, -60, 78 + 6 * P.open, 5, 14, GOWN[0], 0); skirt(38, -60, 69 + 6 * P.open, -7, 12, GOWN[1], 1.4); skirt(38, -62, 58 + 5 * P.open, -19, 10, GOWN[2], 2.6);
      p.at(0, -50, 1, b => { b.g.translate(0, 50);
        const arm = e => { const h = e > 0 ? P.hF : P.hB, x0 = e > 0 ? 38 : -36, y0 = -52, x1 = x0 + h[0] * 1.35 + e * 5, y1 = y0 - 8 + h[1] * 1.25; b.limb(x0, y0, (x0 + x1) / 2 + 8 * e, (y0 + y1) / 2 + 9, x1, y1, 9, e > 0 ? GOWN[2] : GOWN[1]); b.at(x1, y1, 1, q => { q.cel('M-6 -7Q4 -13 14 -14Q10 -7 18 -5Q11 -1 16 6Q6 5 3 9Q-7 7 -6 -7Z', '#ffb3cf', { x: -3, lw: 3.6 }); }, Math.atan2(y1 - y0, x1 - x0) * 0.8 + (e < 0 && x1 < x0 ? 0.4 : 0)); b.mark(e > 0 ? 'hand' : 'handB', x1, y1); return [x1, y1]; };
        // ก้านล่อเหยื่อกับสาวน้อย
        const reach = P.angry * max(0, P.hF[0]) * 0.5, lx = 74 + reach + 3 * sin(T * 1.6), ly = -118 + 3 * sin(T * 2.1) - P.angry * 6, lure = () => { taper(b, [[8, -112, 11], [22, -148, 7], [52, -166, 5.5], [lx, ly - 40, 4]], lite(skin, 0.12), { lw: 3.4 }); b.at(lx, ly, 1, q => maiden(q, glow, P, T, R), 0.08 * sin(T * 1.6)); };
        if (v < 0) { lure(); arm(1); } else arm(-1);
        b.cel('M-55 -76C-55 -112 -26 -124 4 -124C38 -124 58 -104 58 -76C58 -50 36 -36 2 -36C-32 -36 -55 -48 -55 -76Z', skin, { x: -9, y: -8, in: q => { al(q, 0.6, () => q.path('M-40 -94Q-28 -112 -4 -115', null, 6, lite(skin, 0.4))); for (const [x, y, r] of v > 0 ? [[-46, -70, 4], [-42, -56, 3.4], [-34, -46, 3], [-44, -84, 3]] : [[-30, -90, 4], [-10, -98, 4.6], [14, -98, 4.6], [34, -90, 4], [-20, -74, 3.4], [2, -80, 3.6], [24, -74, 3.4]]) { al(q, 0.35 + 0.25 * sin(T * 3 + x), () => q.dot(x, y, r * 2, glow, 0)); q.dot(x, y, r, glow, 0); } } });
        if (v > 0) {
          // ปากกว้างทาลิปสติก ฟันแก้ว
          const x0 = -30, x1 = 55, top = -78, H = 14 + 26 * m, d = `M${x0} ${top - 3}Q12 ${top + 9 - 9 * m} ${x1} ${top - 5}Q${x1 + 1} ${top + H * 0.9} 14 ${top + H}Q${x0 + 2} ${top + H * 0.95} ${x0} ${top - 3}Z`;
          b.path(d, '#3a0f2e', 13).path(d, '#3a0f2e', 7, LIP); al(b, 0.9, () => b.path(`M-6 ${top + H + 1}Q14 ${top + H + 4} 30 ${top + H - 1}`, null, 2.4, '#ffb3cf')); if (m > 0.45) b.ell(14, top + H - 6, 20, 5 * m + 1, '#c2456e', 0);
          const tooth = (x, y, w, h, k) => { al(b, 0.86, () => b.path(`M${x - w} ${y}L${x + k} ${y + h}L${x + w} ${y}Z`, '#d8f6ff', 0)); b.path(`M${x - w} ${y}L${x + k} ${y + h}L${x + w} ${y}`, null, 2.8).path(`M${x - w * 0.35} ${y + h * 0.15}L${x + k * 0.6 - 0.6} ${y + h * 0.55}`, null, 1.8, '#ffffff'); };
          const up = [[-20, 4.5, 14], [-8, 5, 19], [6, 5, 16], [20, 5.4, 22], [34, 5, 16], [46, 4.4, 13]], lo = [[-14, 4.4, 15], [-1, 5, 21], [13, 5, 17], [27, 5, 22], [40, 4.4, 15]]; for (const [x, w, h] of up) tooth(x, top + 3 - 5 * m * (1 - ((x - 12) / 44) ** 2) * 0.7 + (x > 40 ? -4 : 0), w, h * (0.45 + 0.5 * m), 1); for (const [x, w, h] of lo) tooth(x, top + H * (1 - ((x - 13) / 60) ** 2) - 1, w, -h * (0.5 + 0.55 * m), 1.5);
          // ตาแต่งหน้า ขนตางอน ไฝเสน่ห์
          al(b, 0.7, () => { for (const e of [-1, 1]) b.ell(16 + e * 20, -95, 12, 9.5, R ? '#ff4a6a' : '#a45ad0', 0); }); eyes(b, 16, -95, 20, 1.5, P, R ? { c: '#ffd24a', pupil: '#a01a3a' } : { c: '#fff2c0', lid: '#8a4ac0', cool: true }); if (!P.dead && !P.hurt) for (const e of [-1, 1]) b.path(`M${16 + e * 28} -99l${e * 7} -5M${16 + e * 26} -104l${e * 5} -7`, null, 3.2); b.dot(48, -86, 2.2, A.LINE, 0); al(b, 0.55, () => b.ell(-22, -86, 7, 4.4, '#ff8ab0', 0));
        } else b.path('M-40 -62Q0 -48 44 -62', null, 3, dark(skin, 0.4));
        // มงกุฎซากเรือ
        b.at(-4, -116, 1, q => { const wood = '#a8683c';
          q.path('M-2 -8L-6 -58', null, 9.5).path('M-2 -8L-6 -58', null, 4.6, '#7d4a2c'); const w = 3 * sin(T * 2.6); q.cel(`M-7 -54Q-22 -52 -33 ${-46 + w}Q${-26} -40 ${-36} ${-33 + w}Q-26 -32 -30 ${-23 + w}Q-16 -24 -4 -22Z`, '#efe3d0', { x: -4, lw: 3.6 }).path('M-13 -44l-8 3M-11 -34l-9 2', null, 2.4, '#b89a86'); q.path(`M-6 -60q-9 -1 -15 ${3 + w * 0.5}q7 3 15 4z`, LIP, 3);
          q.cel('M-36 4L-44 -20L-32 -14L-27 -30L-15 -17L-6 -26L2 -17L14 -33L22 -17L35 -30L36 -16L48 -22L38 6Q0 14 -36 4Z', wood, { x: -5, y: -4 }).path('M-38 -7Q0 1 41 -8', null, 2.8, dark(wood, 0.4)); q.path('M-37 2Q0 11 39 3', null, 9).path('M-37 2Q0 11 39 3', null, 4.6, '#ffd25a');
          for (const [x, y] of [[-19, -6], [3, -3], [25, -6]]) { q.dot(x, y, 5, null, 5.6).dot(x, y, 5, R ? '#ff8a4a' : '#8fe6dc', 2.6, '#ffd25a'); } crack(q, 'M30 -26l-4 8l6 4l-3 7'); });
        if (v > 0) { lure(); const h = arm(1); b.mark('tip', P.style === 'thread' ? h[0] + 8 : lx + 20, P.style === 'thread' ? h[1] : ly - 8); } else { arm(-1); b.mark('tip', lx + 20, ly - 8); }
        if (P.style === 'bite') b.mark('tip', 60, -72); b.mark('mouth', 58, -66).mark('top', 4, -152);
      }, L * 0.55 + P.head * 0.35);
    }) });
  // กรอบภาพ สร้างโดย set5/tools/build_boxes.py ห้ามแก้มือ
  Object.assign(A.BOXES = A.BOXES || {}, {
    "แมงกะพรุนกระดิ่งแก้ว": {"idle|":[-41,-74,41,30],"walk|":[-42,-74,41,32],"hurt|":[-40,-66,41,30],"die|":[-40,-66,40,30],"wind|bite":[-40,-66,40,30],"strike|bite":[-49,-66,40,30],"recover|bite":[-49,-66,40,30],"wind|cast":[-40,-66,40,30],"strike|cast":[-48,-66,40,30],"recover|cast":[-48,-66,40,30]},
    "ม้าน้ำทหารทวน": {"idle|":[-42,-119,55,10],"walk|":[-45,-120,61,11],"hurt|":[-51,-124,55,10],"die|":[-42,-154,55,10],"wind|thrust":[-47,-119,69,10],"strike|thrust":[-47,-119,133,10],"recover|thrust":[-42,-119,133,10],"wind|charge":[-42,-119,86,10],"strike|charge":[-36,-118,134,10],"recover|charge":[-42,-119,134,10]},
    "ปักเป้าทุ่นระเบิด": {"idle|":[-48,-86,48,29],"walk|":[-45,-86,51,30],"hurt|":[-48,-85,47,29],"die|":[-48,-85,47,29],"wind|bite":[-48,-85,47,29],"strike|bite":[-47,-85,47,29],"recover|bite":[-48,-85,47,29],"wind|bomb":[-52,-90,52,34],"strike|bomb":[-52,-90,52,34],"recover|bomb":[-52,-90,52,34]},
    "ฉลามคาบสมอ": {"idle|":[-112,-131,102,21],"walk|":[-111,-131,105,23],"hurt|":[-104,-131,103,19],"die|":[-104,-130,111,29],"wind|z13_bone":[-104,-131,110,19],"strike|z13_bone":[-104,-131,111,27],"recover|z13_bone":[-104,-130,111,27],"wind|charge":[-104,-130,111,26],"strike|charge":[-104,-130,115,28],"recover|charge":[-104,-130,115,28],"wind|jump":[-104,-130,105,22],"strike|jump":[-104,-130,111,25],"recover|jump":[-104,-130,111,25]}
  });
})(typeof self !== 'undefined' ? self : globalThis);
