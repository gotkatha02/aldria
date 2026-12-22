// art_z14.js — โซน 14 ที่ราบกระดูกมังกร: ไข่มังกรมีขา อัศวินเกราะเขี้ยวมังกร ไวเวิร์นโครงกระดูก ลูกมังกรหัวดื้อ ไวเธอร์มอว์ มังกรไม่ยอมตาย
// วาดหันขวา จุด 0,0 = เท้า  v = 1 เห็นหน้า -1 เห็นหลัง  วิธีเขียนอยู่ใน game/mobs/README.md
(function (root) {
  const A = root.AldriaMobs, { def, eyes, mouth, dark, lite, mixHex, crack, human } = A, TAU = Math.PI * 2, { sin, cos, max, min, abs } = Math;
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

  const BONE = '#efe0c4', BONE2 = '#cdb592', IRONB = '#443c48', LAVA = '#ff7a2e', GOLD = '#ffd05a', WINE = '#a8323c';
  const flame = (p, x, y, s, t, o) => p.at(x, y, [s, s * (1 + 0.16 * sin(t))], q => { const w = 3 * sin(t * 0.7); q.path(`M-9 0Q-14 -11 -5 -20Q-4 -13 1 -15Q${3 + w} -25 ${w} -33Q14 -21 11 -7Q9 2 0 3Q-7 3 -9 0Z`, LAVA, 3).path(`M-4 0Q-6 -8 ${w * 0.4} -16Q6 -8 4 0Q0 3 -4 0Z`, '#ffe27a', 0); }, o || 0);
  // กระดูกท่อนมีปุ่มสองปลาย
  const bone = (p, x0, y0, x1, y1, w, c) => { c = c || BONE; const a = Math.atan2(y1 - y0, x1 - x0), nx = -sin(a) * w * 0.42, ny = cos(a) * w * 0.42; for (const [x, y] of [[x0, y0], [x1, y1]]) p.dot(x + nx, y + ny, w * 0.62, c, 3.4).dot(x - nx, y - ny, w * 0.62, c, 3.4); p.limb(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2, x1, y1, w, c); if (!p.halo) for (const [x, y] of [[x0, y0], [x1, y1]]) p.dot(x, y, w * 0.6, c, 0); return p; };

  // ------------------------------------------------------------ ไข่มังกรมีขา
  // มุก: เปิดฝาเปลือกแอบมอง ตกใจแล้ววิ่งทั้งที่ยังไม่ฟัก
  const EGG = '#58b3a2', KID = '#e2553f';
  def('ไข่มังกรมีขา', { w: 29, h: 74, gait: 'step', walk: 0.36, idle: 2, shade: 0.8, melee: 'bite', die: 'burst', bits: EGG,
    draw(p, P, v) {
      const s = sin(P.step * TAU), a = P.step * TAU, st = P.stride, boom = P.style === 'bomb' ? P.angry : 0, lift = P.dead || P.hurt ? 8 : 14 + 2.4 * s * (1 - st) + 2 * P.angry + 6 * boom + abs(s) * 4 * st, tilt = 0.06 * s + 0.1 * P.angry - P.lean * 0.4, shell = mixHex(EGG, '#ff8a4a', boom * 0.45);
      // หางโผล่ก้นไข่
      taper(p, [[-14, -16, 13], [-28, -13, 9], [-36, -20 + 3 * s, 5], [-37, -28 + 4 * s, 2]], KID, { lw: 3.6 });
      for (const e of v > 0 ? [-1, 1] : [1, -1]) { const t = a + (e > 0 ? 0 : 3.14), fx = e * 10 + sin(t) * 12 * st, fy = -max(0, cos(t)) * 9 * st, c = e * v > 0 ? KID : dark(KID); p.limb(e * 9, -16, e * 11 + (fx - e * 10) * 0.3 + 3, -9 + fy * 0.4, fx, fy - 4, 8, c); p.cel(`M${fx - 7} ${fy - 6}Q${fx} ${fy - 10} ${fx + 8} ${fy - 6}L${fx + 14} ${fy - 1}L${fx + 8} ${fy + 1}L${fx + 5} ${fy + 2.4}L${fx - 1} ${fy + 1}L${fx - 7} ${fy + 1}Z`, c, { lw: 3.4 }).path(`M${fx + 8} ${fy + 0.6}l5 -1M${fx + 1} ${fy + 1.6}l5 -1`, null, 2.4, '#fff0d0'); }
      const zig = 'L-17 -32L-10 -41L-2 -32L6 -41L14 -32L25 -39', gx = -26;
      const scales = q => { for (const [x, y] of [[-15, -20], [0, -17], [14, -21], [-7, -26], [8, -27], [-14, -47], [1, -50], [15, -47], [-6, -57], [8, -58]]) q.path(`M${x - 6} ${y - 3}Q${x} ${y + 6} ${x + 6} ${y - 3}`, null, 2.8, dark(shell, 0.34)); al(q, 0.85, () => q.path('M-20 -28Q-21 -20 -15 -15', null, 4, lite(shell, 0.5))); };
      // ข้างใน: แสงกับตัวลูกมังกร
      p.ell(0, -38, 24, 11, '#3a1722'); if (!p.halo) { al(p, 0.75, () => p.ell(0, -36, 21, 9 + 5 * boom, mixHex(LAVA, GOLD, 0.4 * boom), 0)); if (boom > 0.2) for (const x of [-15, -3, 11]) flame(p, x, -36, 0.55 + 0.6 * boom, x + boom * 9); }
      if (v > 0) { p.ball(3, -42, 19, 15 + boom * 2, KID, 3); eyes(p, 5, -46.5 - boom * 3, 7.8, 1.08, P); } else p.ball(-1, -41, 17, 14, KID, 3).path('M-9 -48l4 -7l4 6l4 -7l3 8', '#ffd98a', 2.6);
      // ฝาเปลือก
      p.at(0, -38 - lift, 1, q => { q.g.translate(0, 38); q.cel(`M${gx} -38${zig}Q22 -68 0 -70Q-22 -68 ${gx} -38Z`, shell, { x: -5, in: scales }); al(q, 0.9, () => q.path('M-16 -50Q-14 -60 -5 -64', null, 4.6, lite(shell, 0.6))); q.path(`M${gx + 3} -38${zig.replace('L25 -39', 'L23 -38')}`, null, 2.6, boom > 0.3 ? GOLD : LAVA); }, tilt);
      p.cel(`M${gx} -38${zig}Q30 -9 0 -8Q-30 -9 ${gx} -38Z`, shell, { x: -5, in: scales }); if (!p.halo) { p.path(`M${gx + 3} -37${zig.replace('L25 -39', 'L23 -38')}`, null, 3, boom > 0.3 ? '#fff0b0' : LAVA).path('M-2 -32L1 -24L-3 -19L1 -14M14 -32L12 -25L16 -20', null, 5.4).path('M-2 -32L1 -24L-3 -19L1 -14M14 -32L12 -25L16 -20', null, 2.6 + boom * 1.4, mixHex(LAVA, '#fff0b0', boom)); }
      if (v > 0 && !boom) for (const x of [-7, 15]) p.cel(`M${x - 5} -35Q${x} -42 ${x + 5} -35L${x + 3} -29L${x} -32L${x - 3} -29Z`, KID, { x: -2, y: -2, lw: 2.8 });
      p.mark('tip', 26, -40).mark('mouth', 24, -34).mark('top', 0, (-74 - lift) * (boom ? 1.12 : 1));
    } });

  // ------------------------------------------------------------ อัศวินเกราะเขี้ยวมังกร
  // มุก: หมวกกะโหลกใหญ่เกินหัว เดินแล้วโยกจนขากรรไกรกระทบกัน
  const fang = p => { p.path('M0 2L0 13', null, 8.6).path('M0 2L0 13', null, 4, '#7d4a2c').cel('M-7 -2Q-9 -26 -1 -44Q4 -54 13 -60Q9 -46 10 -30Q10 -12 7 -2Z', BONE, { x: -4, y: 0, lw: 3.8 }).path('M-1 -10Q-2 -28 5 -44', null, 2.4, BONE2).path('M-11 -1L11 -1', null, 8).path('M-11 -1L11 -1', null, 3.8, WINE).mark('tip', 11, -56); };
  const bigScale = (p, v) => { p.cel('M-19 -22Q0 -33 19 -22Q25 4 0 31Q-25 4 -19 -22Z', WINE, { x: -5, y: -5 }); if (p.halo) return; if (v > 0) { p.path('M0 -26L0 25M-12 -22Q-14 0 -3 18M12 -22Q14 0 3 18', null, 3, dark(WINE, 0.4)); al(p, 0.8, () => p.path('M-14 -17Q-16 -4 -11 6', null, 4, '#e8827a')); for (const [x, y] of [[-12, -18], [12, -18], [0, 20]]) p.dot(x, y, 2.6, GOLD, 2.2); } else p.path('M-9 -12L9 -2M-7 4L7 10', null, 6).path('M-9 -12L9 -2M-7 4L7 10', null, 2.8, '#8a5630'); };
  const knight = human({ hip: 23, neck: [2, -52], sh: [21, -45], aw: 9, lw: 10.5, gap: 11, legs: IRONB, boot: '#2f2935', arm: IRONB, hand: BONE2, headH: 52, mx: 22, my: -8, reach: 1.05,
    foot: (p, P, v) => p.cel('M-8 2L-8 -10Q0 -15 8 -10L15 -1L10 2Z', BONE, { lw: 3.4 }).path('M-6 -5Q1 -8 8 -5', null, 2.4, BONE2),
    torso: (p, v, P) => {
      p.cel('M-23 -47Q0 -54 23 -47L21 -20Q0 -11 -21 -20Z', IRONB); if (!p.halo) { const n = [-41, -33.5, -26]; if (v > 0) { p.path('M2 -47L2 -20', null, 8.4).path('M2 -47L2 -20', null, 4.6, BONE); for (const y of n) p.path(`M-17 ${y + 1}Q-8 ${y - 4} 2 ${y + 2}Q12 ${y - 4} 20 ${y + 1}`, null, 7.4).path(`M-17 ${y + 1}Q-8 ${y - 4} 2 ${y + 2}Q12 ${y - 4} 20 ${y + 1}`, null, 3.8, BONE); } else for (const y of [-42, -34, -26, -18]) p.cel(`M-7 ${y + 4}L-9 ${y - 2}L0 ${y - 7}L9 ${y - 2}L7 ${y + 4}Z`, BONE, { x: -2, lw: 3 }); }
      p.cel('M-21 -21Q0 -13 21 -21L24 -11L16 -14L12 -6L5 -13L-1 -5L-7 -13L-14 -6L-17 -14L-24 -11Z', WINE, { x: -3, lw: 3.4 });
      for (const e of [-1, 1]) { p.ball(e * 22, -46, 11, 9, IRONB); p.cel(`M${e * 16} -51Q${e * 24} -56 ${e * 32} -66Q${e * 35} -52 ${e * 30} -43Z`, BONE, { x: -2, y: -2, lw: 3.4 }); } },
    head: (p, v, P) => {
      const s = sin(P.step * TAU), wob = P.hurt || P.dead ? 0.3 : 0.05 * s + (P.stride ? 0.07 * s : 0), drop = P.hurt ? 7 : 0, jaw = P.mouth * 0.42 + (P.stride ? 0.12 + 0.12 * cos(P.step * TAU * 2) : 0.04 + 0.05 * max(0, s));
      p.ball(1, -13, 16, 15, '#2b2430'); if (v > 0) { if (!P.dead && !P.hurt) al(p, 0.4, () => p.ell(8, -11, 14, 7, '#ff4a3a', 0)); eyes(p, 8, -11, 6.6, 0.95, P, { glow: P.dead || P.hurt ? '#a05a5a' : '#ff5a44' }); }
      p.at(-4, -14 + drop, 1, q => {
        // เขากวาดหลัง แล้วกะโหลกครอบหัว
        for (const [x, k] of v > 0 ? [[10, 0.85], [-8, 1]] : [[-6, 1], [12, 0.85]]) taper(q, [[x, -16, 10 * k], [x - 12 * k, -30, 8 * k], [x - 26 * k, -33, 5 * k], [x - 35 * k, -27, 1.5]], BONE2, { lw: 3.4 });
        if (v > 0) { q.at(-2, 4, 1, j => j.cel('M-12 -4Q-12 13 4 14L31 11L37 5L34 3L8 6Q-1 5 -4 -5Z', BONE, { x: -2, lw: 3.4 }).path('M14 8l3 -6l3 5.4M23 7.6l3 -6l3 5', '#fffaf0', 2.4), jaw);
          q.cel('M-17 2Q-23 -24 -2 -27Q13 -28 22 -19Q35 -16 41 -9Q43 -3 39 1L34 -3L31 4L26 -2L22 5L17 -1L12 3Q4 -5 -4 -2Q-10 0 -13 9Z', BONE, { x: -4, y: -4 }); if (!q.halo) { q.ell(9, -13, 6.4, 5.4, '#3a2a30', 2.6, null, 0.2).ell(25, -12, 4.4, 4, '#3a2a30', 2.6, null, 0.3); q.path('M36 -9l2.4 2', null, 3); al(q, 0.95, () => q.path('M-13 -14Q-10 -22 -1 -23', null, 3.6, '#fffaf0')); q.path('M-6 -10l4 5l-4 5', null, 2.2, BONE2); } }
        else q.cel('M-18 8Q-24 -26 2 -27Q25 -26 21 8L13 3L8 10L2 4L-4 10L-10 3Z', BONE, { x: -4, y: -4 }).path('M2 -25L2 -8M-9 -14l5 5M13 -14l-5 5', null, 2.6, BONE2);
      }, wob); },
    wpn: fang });
  A.STYLES.z14_guard = { w: { hB: [41, 0], hF: [-2, 8], wr: 0.7, lean: 0.12, sy: 0.92, sx: 1.05, head: 0.08 }, h: { hB: [58, -6], hF: [10, 4], wr: 1.3, lean: 0.3, dx: 15, sx: 1.05 }, fw: 'guard', fa: 'quake', atk: 0.6 };
  def('อัศวินเกราะเขี้ยวมังกร', { w: 37, h: 92, gait: 'heavy', walk: 0.8, idle: 2, melee: 'melee', die: 'crumble', bits: BONE, moves: { shield: 'z14_guard' }, rest: { hF: [9, 20], hB: [-3, 17], wr: 0.35 },
    draw(p, P, v) { p.at(0, 0, 0.93, () => { const put = () => { const h = p.marks.handB; if (h) p.at(h[0] / 0.93, h[1] / 0.93 - 1, 1, q => bigScale(q, v), P.lean * 0.6 - 0.06); }; if (v < 0) { p.at(-20 + P.hB[0] * 1.05, -45 + P.hB[1] * 1.05 - P.hB[0] * 0.22, 1, q => bigScale(q, v), P.lean * 0.6); knight(p, P, v); } else { knight(p, P, v); put(); } }); } });

  // ------------------------------------------------------------ ไวเวิร์นโครงกระดูก
  // มุก: เคยเป็นสัตว์เลี้ยง ยังใส่ปลอกคอมีป้ายชื่อ
  def('ไวเวิร์นโครงกระดูก', { w: 42, h: 70, fly: 38, shade: 0.7, gait: 'float', walk: 0.7, idle: 1.1, melee: 'swoop', die: 'drop', bits: BONE,
    draw(p, P, v) { p.at(0, 0, 0.88, () => {
      const f = P.flap, a = P.step * TAU, bob = 2.4 * f, hot = P.angry;
      const wing = (x, k, far) => p.at(x, -46 + bob * 0.3, [k * 0.84, 0.8 + 0.09 * f], q => {
        const c = far ? BONE2 : BONE, w = (n) => 4 * sin(a * 2 + n * 2), tips = [[-58, -50], [-68, -22], [-54, 4], [-28, 12]], E = [-20, -32];
        q.path(`M${E[0]} ${E[1]}Q-38 -48 ${tips[0][0]} ${tips[0][1]}Q${-54 + w(1)} -38 ${-61} -33L${-58} -27L${tips[1][0]} ${tips[1][1]}Q${-54 + w(2)} -14 ${-58} -8L-51 -7L${tips[2][0]} ${tips[2][1]}Q${-42 + w(3)} 0 ${-40} 10L-35 4L${tips[3][0]} ${tips[3][1]}Q-14 4 -2 6L0 0Z`, far ? '#e0562a' : LAVA, 3.8);
        if (!q.halo) { q.path(`M-22 -26Q-38 -38 -50 -42Q${-44 + w(2)} -30 -54 -22Q${-42 + w(1)} -14 -44 -3Q-32 -6 -26 3Q-14 -2 -6 0Z`, far ? '#ff9a3a' : GOLD, 0); al(q, 0.85, () => q.path('M-20 -22Q-32 -28 -40 -30Q-32 -20 -40 -14Q-28 -12 -24 -5Q-14 -8 -6 -4Z', '#fff0b0', 0)); }
        for (const [x1, y1] of tips.slice(0, 3)) q.limb(E[0], E[1], (E[0] + x1) / 2, (E[1] + y1) / 2 - 7, x1, y1, 3.6, c); bone(q, 0, 0, E[0], E[1], 6, c); q.path(`M${E[0]} ${E[1] - 2}l-1 -11l6 8z`, c, 3);
      }, (-0.36 * f - 0.1) * Math.sign(k) + P.lean * 0.3);
      // หางข้อกระดูก
      const tail = () => { for (let i = 6; i >= 0; i--) { const t = i / 6, x = -12 - 42 * t, y = -24 + 13 * sin(t * 2.6) + 4 * sin(a + t * 4) * t, r = 5.6 - 3 * t; p.path(`M${x - 2} ${y - r}l-3 ${-5 + 2 * t}l6 ${3}`, BONE2, 2.6).ell(x, y, r + 1.4, r, BONE, 3); } const x = -58, y = -24 + 13 * sin(2.6) + 4 * sin(a + 4); p.path(`M${x + 2} ${y - 3}L${x - 12} ${y - 7}L${x - 8} ${y}L${x - 13} ${y + 7}L${x + 2} ${y + 3}Z`, BONE, 3); };
      wing(8, -0.94, true); if (v > 0) tail();
      for (const e of [-1, 1]) { const x = -2 + e * 8, k = 3 * sin(a + e); bone(p, x, -18, x - 5 + k * 0.4, -7, 4.4, e < 0 ? BONE2 : BONE); p.path(`M${x - 6 + k * 0.4} -5l-4 7M${x - 5 + k * 0.4} -5l1 8M${x - 4 + k * 0.4} -5l6 6`, null, 5.4).path(`M${x - 6 + k * 0.4} -5l-4 7M${x - 5 + k * 0.4} -5l1 8M${x - 4 + k * 0.4} -5l6 6`, null, 2.4, BONE); }
      // ซี่โครงกับถ่านในอก
      p.at(-1, -34, 1, q => { q.ell(0, 0, 17, 18, '#3a1c22'); if (!q.halo) { const b = 9 + 2 * sin(a * 2) + 3 * hot; al(q, 0.45, () => q.dot(1, 1, b + 5, LAVA, 0)); q.dot(1, 1, b, LAVA, 0).dot(1, 1, b * 0.58, '#ffe27a', 0); } if (v > 0) { for (const y of [-11, -3.5, 4, 11]) { const w = 17 - abs(y) * 0.35; q.path(`M${-w} ${y - 2}Q-8 ${y + 5} -2 ${y + 2}M${w} ${y - 2}Q9 ${y + 5} 4 ${y + 2}`, null, 6.6).path(`M${-w} ${y - 2}Q-8 ${y + 5} -2 ${y + 2}M${w} ${y - 2}Q9 ${y + 5} 4 ${y + 2}`, null, 3.2, BONE); } q.path('M1 -15L1 5', null, 8).path('M1 -15L1 5', null, 4.4, BONE); } else for (const y of [-13, -5, 3, 11]) { q.path(`M-16 ${y + 3}Q0 ${y - 5} 16 ${y + 3}`, null, 6.4).path(`M-16 ${y + 3}Q0 ${y - 5} 16 ${y + 3}`, null, 3, BONE); q.path(`M-5 ${y + 3}L0 ${y - 7}L5 ${y + 3}Z`, BONE, 3); } });
      if (v < 0) tail();
      wing(-10, 1, false);
      // คอ ปลอกคอ หัว
      const hx = 23 + P.lean * 20, hy = -62 + bob * -0.6; for (let i = 0; i < 4; i++) { const t = i / 4; p.ell(6 + (hx - 8) * t, -47 + (hy + 47) * t, 6.4, 5.4, BONE, 3); }
      p.at(13 + P.lean * 10, -53 + bob * -0.3, 1, q => { q.path('M-7 -4Q2 4 8 5', null, 10).path('M-7 -4Q2 4 8 5', null, 5.4, WINE); q.dot(4, 10 + sin(a), 4.6, GOLD, 2.8).dot(4, 10 + sin(a), 1.4, '#a5762a', 0); });
      p.at(hx, hy, 1, q => {
        const jaw = 0.1 + P.mouth * 0.55 + 0.1 * max(0, -f);
        for (const [x, k] of [[8, 0.8], [-3, 1]]) taper(q, [[x, -12, 8 * k], [x - 9 * k, -22, 6 * k], [x - 22 * k, -23, 1.5]], BONE2, { lw: 3.2 });
        if (v > 0) { q.at(-3, 2, 1, j => j.cel('M-6 -3Q-4 9 8 9L27 6L29 2L6 2Z', BONE, { x: -2, lw: 3.2 }).path('M14 3l2.4 -5l2.6 4.6M21 3l2 -4.6l2.4 4.4', '#fffaf0', 2.2), jaw); q.cel('M-13 1Q-17 -16 -1 -18Q11 -18 16 -11Q27 -9 31 -4Q32 0 29 3L24 0L22 5L18 0L15 5L11 1L-4 2Z', BONE, { x: -3, y: -3, lw: 3.8 });
          if (!q.halo) { for (const [x, r] of [[4, 5.4], [15, 4]]) q.ell(x, -7, r, r * 0.94, '#3a1c22', 2.4); if (P.dead || P.hurt) q.path('M2 -9l4 4M6 -9l-4 4M13 -9l3.6 4M16.6 -9l-3.6 4', null, 2.2, LAVA); else for (const [x, r] of [[4.6, 2.5], [15.4, 2]]) q.ell(x, -7, r + hot * 1.4, P.eye < 0.5 ? 0.8 : r + hot * 1.4, hot > 0.4 ? '#ffe27a' : LAVA, 0); if (hot > 0.4 && !P.dead) q.path('M-3 -15L9 -11M21 -13L12 -10.6', null, 3.4); q.dot(27, -4, 1.3, A.LINE, 0); } }
        else q.cel('M-14 4Q-18 -17 0 -18Q17 -17 15 4Q0 9 -14 4Z', BONE, { x: -3, y: -3, lw: 3.8 }).path('M0 -16L0 -4', null, 2.4, BONE2);
        q.mark('tip', 32, 2).mark('mouth', 30, 2).mark('top', 0, -34);
      }, P.head * 0.6 + P.lean * 0.3);
    }); } });

  // ------------------------------------------------------------ ลูกมังกรหัวดื้อ (ตัวซุ่ม)
  // มุก: หวงกระสอบเหรียญไม่ยอมวาง พ่นไฟแล้วสำลักควันตัวเอง
  const DR = '#db4a3d', CR = '#ffe2a6', SACK = '#bd9058';
  const coin = (p, x, y, r, t) => p.ell(x, y, max(1.4, r * abs(cos(t || 0))), r, '#ffc93c', 2.8).ell(x - r * 0.15, y - r * 0.1, max(0.6, r * 0.5 * abs(cos(t || 0))), r * 0.55, '#ffe88a', 0);
  A.STYLES.z14_puff = { w: { dx: -6, head: -0.3, lean: -0.12, mouth: 0.05, sx: 1.05, sy: 1.02, open: 1, cough: 0 }, h: { dx: 5, head: 0.2, lean: 0.14, mouth: 1, open: 0, cough: 1 }, fw: 'inhale', fa: 'spit', atk: 0.95 };
  def('ลูกมังกรหัวดื้อ', { w: 56, h: 120, gait: 'heavy', walk: 0.9, idle: 2, melee: 'bite', die: 'fall', bits: '#ffc93c', moves: { fan: 'z14_puff' }, rest: { cough: 0 },
    draw(p, P, v) {
      const s = sin(P.step * TAU), a = P.step * TAU, st = P.stride, L = P.lean, gag = P.cough > 0.06 && P.cough < 0.985, up = P.style === 'slam' ? P.angry : 0;
      const sx = 15 + (4 + (P.hF[0] + P.hB[0]) * 0.5 - 15) * up + L * 14, my = (P.hF[1] + P.hB[1]) * 0.5, sy = -30 + (-28 + my * (my < 0 ? 2.35 : 1.15)) * up;
      const wing = (x, k) => p.at(x, -62, [k, 1], q => q.cel('M0 4Q-6 -18 -26 -24Q-24 -16 -31 -13Q-24 -9 -27 -2Q-18 -3 -16 6Q-8 2 0 10Z', '#ff9a5a', { x: -3, lw: 3.6 }).path('M-2 2Q-10 -12 -24 -22M-3 4L-28 -12', null, 2.6, '#c25a2e'), (-0.34 * P.flap - 0.3 * P.angry) * k);
      const tail = () => { taper(p, [[-26, -20, 26], [-46, -12, 18], [-62, -16 + 3 * s, 11], [-68, -30 + 5 * s, 6]], DR, { cap: 1 }); p.at(-68, -32 + 5 * s, 1, q => q.cel('M-3 4L-13 -6L0 -22L11 -4L4 4Z', '#ff9a5a', { x: -2, lw: 3.6 }), -0.2 + 0.1 * s); };
      const foot = (e, c) => { const t = a + (e > 0 ? 0 : 3.14), fx = e * 21 + sin(t) * 9 * st, fy = -max(0, cos(t)) * 8 * st; p.cel(`M${e * 20 - 13} -20Q${e * 20} -28 ${e * 20 + 13} -18L${fx + 19} ${fy - 6}Q${fx + 21} ${fy + 2} ${fx + 10} ${fy + 2}L${fx - 12} ${fy + 2}Q${fx - 18} ${fy - 6} ${e * 20 - 13} -20Z`, c); for (const k of [16, 9, 2]) p.path(`M${fx + k - 3} ${fy + 2}l3 -6l4 5z`, '#fff6dc', 2.4); };
      const arm = (e, c) => { const x0 = e > 0 ? 30 + L * 20 : -27 + L * 20, y0 = -58, x1 = sx + (e > 0 ? 15 : -16) + e * 10 * up, y1 = sy + (up > 0.5 ? 10 : e > 0 ? 4 : -3); p.limb(x0, y0, x0 + e * (9 + 20 * up), (y0 + y1) / 2, x1, y1, 13, c); p.ball(x1, y1, 8.6, 8, c, 3.4); for (const k of [-5, 0, 5]) p.path(`M${x1 - e * 5} ${y1 + k - 2}l${-e * 6} 2l${e * 5} 3z`, '#fff6dc', 2.2); p.mark(e > 0 ? 'hand' : 'handB', x1, y1); };
      const sack = () => p.at(sx, sy, 1, q => {
        for (const [x, y, t] of [[-11, -25, 0.3], [9, -27, 0.2], [-1, -31, 0.7], [15, -22, 0.9]]) coin(q, x, y, 7, t); q.cel('M-15 -20Q-30 -6 -25 13Q-20 25 2 25Q26 25 28 10Q29 -8 14 -20Q0 -14 -15 -20Z', SACK, { x: -6, y: -5 }); q.path('M-16 -20Q0 -13 15 -20', null, 9.6).path('M-16 -20Q0 -13 15 -20', null, 5, '#e0bd86'); if (!q.halo) { q.path('M-13 -9Q-18 2 -14 12M17 -9Q21 0 19 8', null, 2.6, dark(SACK, 0.35)); q.path('M-6 0L8 -2L9 11L-5 12Z', '#d9a96a', 2.8).path('M-9 3l5 -1M-8 9l5 -1M6 1l5 -1M7 8l5 -1', null, 2.2); }
        if (up > 0.3) { for (const [x, y, t] of [[-26, 30, 0.5], [22, 34, 1.1], [4, 38, 0.1]]) coin(q, x, y + 10 * (1 - up), 6, t + up * 3); } }, up * 0.12 + 0.03 * s);
      const body = () => p.cel(`M-34 -10Q-46 -56 ${-18 + L * 24} -72Q${2 + L * 24} -78 ${22 + L * 24} -72Q48 -54 37 -10Q0 4 -34 -10Z`, DR, { x: -8, y: -6, in: q => { if (v > 0) { q.cel('M-16 -4Q-26 -50 6 -62Q38 -50 34 -4Z', CR, { lw: 3 }); for (const y of [-46, -34, -22, -11]) q.path(`M-20 ${y}Q8 ${y + 7} 38 ${y}`, null, 2.8, '#dba95c'); } } });
      const spikes = () => { for (const [x, y, r] of [[-22, -68, -0.5], [-34, -48, -0.9], [-38, -26, -1.2]]) p.at(x + (v < 0 ? 20 : 0), y, 1, q => q.cel('M-8 5L0 -13L8 5Z', '#ff9a5a', { x: -2, lw: 3.4 }), v < 0 ? 0 : r); };
      const head = () => p.at(6 + L * 46, -76 + abs(L) * 6, 1, q => {
        // หูครีบ เขาข้างเดียว อีกข้างเพิ่งโผล่
        for (const e of [-1, 1]) q.at(e * 31, -22, [e, 1], h => h.cel('M-4 -8Q12 -22 22 -16Q17 -11 21 -5Q14 -5 15 3Q6 2 -3 8Z', '#ff9a5a', { x: -3, lw: 3.6 }), 0.2 * P.angry - 0.08 * s); taper(q, [[18, -42, 14], [25, -56, 10], [20, -70, 2]], '#fff0cc', { lw: 3.8 }); q.path('M20 -50Q24 -48 29 -51', null, 2.4, BONE2); q.ball(-14, -45, 6.4, 5.4, '#fff0cc', 3.2);
        q.cel('M-35 -20Q-37 -49 2 -50Q40 -49 38 -20Q38 6 4 7Q-34 6 -35 -20Z', DR, { x: -7, y: -6 }); al(q, 0.8, () => q.path('M-26 -30Q-22 -42 -8 -44', null, 5, lite(DR, 0.45)));
        for (const x of [-4, 4]) q.path(`M${x - 4} -48l4 -9l5 9z`, '#ff9a5a', 3);
        if (v > 0) {
          const puff = max(P.open, gag ? 0.8 : 0); if (puff > 0.25) for (const e of [-1, 1]) q.ball(12 + e * 25, -5, 8 + 6 * puff, 7 + 6 * puff, gag ? '#c96a7a' : '#ff7a5a', 3);
          q.cel('M-12 -9Q-10 -22 13 -22Q36 -22 37 -8Q36 5 12 6Q-12 5 -12 -9Z', lite(DR, 0.16), { x: -4, lw: 3.4 }); for (const x of [6, 21]) q.ell(x, -15, 2.4, 1.8, A.LINE, 0);
          if (gag) q.path('M-6 -35L4 -30L-6 -25M34 -35L24 -30L34 -25', null, 4).path('M2 -4q4 -5 8 0t8 0t8 0', null, 3.4); else { eyes(q, 14, -31, 14.5, 1.5, P, { lid: DR }); if (P.mouth > 0.2) { mouth(q, 13, -4, 14, P.mouth * 0.8, { c: '#6a1a2a' }); q.path('M3 -7l4 7l4 -7M18 -7l4 7l3 -7', '#fff6dc', 2.4); } else q.path('M1 -2Q13 -9 25 -2', null, 3.6).path('M4 -4l2.6 6l3.4 -7', '#fff6dc', 2.2); }
          if (gag) { const k = 1 - P.cough; for (const [x, y, r] of [[8, -22, 5], [20, -30, 7], [6, -40, 9], [22, -52, 7]]) al(q, 0.9 - k * 0.6, () => q.dot(x + 14 + k * 8, y - k * 24, r + k * 4, '#5a4a58', 2.8)); }
          crack(q, 'M-26 -14l5 5l-4 5l6 5'); q.path('M-24 -36l8 -4M-22 -40l5 7', null, 5, '#f4dcc0');
        } else q.path('M-14 -30Q2 -20 18 -30', null, 3, dark(DR, 0.4));
        q.mark('tip', 40, -4).mark('mouth', 38, -4).mark('top', 2, -72);
      }, P.head * 0.8 + L * 0.3);
      if (v > 0) { tail(); wing(-24, 1); wing(28, -1); spikes(); foot(1, dark(DR, 0.16)); foot(-1, DR); arm(-1, dark(DR)); body(); if (up > 0.4) { head(); sack(); arm(1, DR); arm(-1, DR); } else { sack(); arm(-1, DR); arm(1, DR); head(); } }
      else { sack(); arm(1, dark(DR)); foot(1, dark(DR, 0.16)); foot(-1, DR); arm(-1, dark(DR)); head(); body(); spikes(); wing(-15, 1); wing(17, -1); tail(); }
      if (P.style === 'slam') p.mark('tip', sx + 10, sy - 12);
    } });

  // ------------------------------------------------------------ ไวเธอร์มอว์ มังกรไม่ยอมตาย (เจ้าถิ่น)
  // มุก: ลูกนกทำรังบนเขาที่หัก มุดหลบทุกครั้งที่เจ้าของบ้านคำราม
  A.FX.HIT.z14_sonic = (p, f, t, m, c) => { if (f > 0.85) return; const [x, y] = m.mouth || m.tip, g = p.g; for (let i = 0; i < 4; i++) { const k = (t * 1.7 + i / 4) % 1, r = 16 + 120 * k; al(p, (1 - k) * min(1, (0.85 - f) * 5), () => { for (const [w, col] of [[9 - 3 * k, undefined], [5 - 2 * k, i % 2 ? '#fff0b0' : c]]) { g.beginPath(); for (let j = 0; j <= 10; j++) { const a = -0.5 + j * 0.1, q = r + (j % 2 ? 5 : -5) * k; g.lineTo(x + cos(a) * q, y + sin(a) * q * 0.9); } p.ink(null, null, w, col); } }); } };
  A.STYLES.z14_roar = { w: { head: -0.5, lean: -0.24, mouth: 0.15, dx: -8, sy: 1.05, open: 1, hF: [-4, 6] }, h: { head: 0.16, lean: 0.26, mouth: 1.25, dx: 8, sy: 0.96, sx: 1.04, open: 0.2, hF: [6, 0] }, fw: 'inhale', fa: 'z14_sonic', atk: 1 };
  A.STYLES.z14_claw = { w: { hF: [-14, -58], lean: -0.2, head: -0.2, mouth: 0.6, dx: -5 }, h: { hF: [26, 6], lean: 0.26, head: 0.2, mouth: 1, dx: 10, sy: 0.94, sx: 1.05 }, fa: 'arc' };
  const banner = (p, x, y, L, rot, c, T, i) => p.at(x, y, 1, q => { q.path(`M0 8L0 ${-L}`, null, 8.4).path(`M0 8L0 ${-L}`, null, 4, '#7d5236').path(`M-4 ${-L}L0 ${-L - 13}L4 ${-L}Z`, '#aab0bc', 3); const w = 3.5 * sin(T * 2.6 + i), u = 4 * sin(T * 2.6 + i + 1.2), t = -L + 4; q.cel(`M-1 ${t}Q-14 ${t - 4 + w} -30 ${t + 1 + u}L-25 ${t + 7 + u}L-33 ${t + 12 + u}L-26 ${t + 17 + u}L-31 ${t + 25 + u}Q-15 ${t + 20 + w} -1 ${t + 25}Z`, c, { x: -3, lw: 3.4 }); if (!q.halo) q.at(-14, t + 11 + (w + u) / 2, 1, h => i % 3 === 0 ? h.path('M-5 5L5 -5M-5 -5L5 5', null, 2.8, '#f4e3c0') : i % 3 === 1 ? h.dot(0, 0, 4.4, null, 2.6, '#f4e3c0') : h.path('M-5 3L0 -5L5 3Z', null, 2.6, '#f4e3c0')); }, rot);
  def('ไวเธอร์มอว์ มังกรไม่ยอมตาย', { w: 88, h: 136, gait: 'crawl', walk: 1.4, idle: 2.6, shade: 1, melee: 'z14_claw', die: 'crumble', bits: BONE, glow: LAVA, moves: { screech: 'z14_roar' }, colors: { screech: '#ff9a4a', fire_trail: '#ff7a2e', meteor: '#ffb05a' }, rest: { hF: [2, 0], hB: [0, 0] },
    draw: stage([-134, -210, 146, 68], (p, P, v) => {
      const T = now(), R = rage(P), st = P.stride, a = P.step * TAU, L = P.lean, beat = max(0, sin(T * (R ? 7 : 3.4))) ** 3, br = 1.6 * sin(T * 1.7), B = R ? '#f1d6b0' : BONE;
      // ดินแตกที่โคนตัว
      const rocks = f => { for (const [x, y, r, k] of f ? [[-66, 6, 10, 0.2], [-44, 13, 13, -0.2], [-16, 15, 10, 0.1], [12, 16, 13, 0.3], [40, 13, 10, -0.2], [62, 7, 11, 0.1]] : [[-60, -8, 12, 0.2], [-34, -14, 13, -0.3], [30, -14, 13, 0.3], [56, -8, 11, 0]]) p.at(x + sin(a + x) * 2 * st, y, 1, q => q.cel(`M${-r} 4L${-r * 0.8} ${-r * 0.7}L${-r * 0.1} ${-r * 1.15}L${r * 0.8} ${-r * 0.6}L${r} 4Q0 8 ${-r} 4Z`, f ? '#6b4a48' : '#5a3d40', { x: -3, lw: 3.6 }), k); };
      rocks(false); p.ell(0, 0, 70, 19, '#33202a'); al(p, 0.55 + 0.3 * beat, () => p.ell(0, 0, 55, 13, LAVA, 0)); al(p, 0.6, () => p.ell(0, 0, 36, 8, GOLD, 0));
      // แขนกรงเล็บ: ยันพื้นตอนพัก ยกขึ้นตอนตะปบ
      const arm = (e, c) => { const h = e > 0 ? P.hF : P.hB, w = sin(a + (e > 0 ? 0 : 3.14)), x0 = (e > 0 ? 24 : -36) + L * 40, y0 = -72 + br * 0.4, x1 = (e > 0 ? 68 : -72) + h[0] * 1.1 + w * 10 * st, y1 = 2 + h[1] * 1.25 - max(0, cos(a + (e > 0 ? 0 : 3.14))) * 10 * st, ex = (x0 + x1) / 2 + e * 16, ey = min(y0, y1) + abs(y1 - y0) * 0.3 - 8; bone(p, x0, y0, ex, ey, 12, c); bone(p, ex, ey, x1 - e * 2, y1 - 11, 10, c); p.cel(`M${ex - 6} ${ey - 5}L${ex + e * 3} ${ey - 21}L${ex + 8} ${ey - 4}Z`, c, { x: -2, lw: 3.4 }); p.ball(x1, y1 - 8, 12, 9.5, c); for (const k of [-10, 0, 10]) p.cel(`M${x1 + k - 5} ${y1 - 7}Q${x1 + k + 1} ${y1 - 11} ${x1 + k + 6} ${y1 - 6}L${x1 + k + 9} ${y1 + 9}Q${x1 + k - 2} ${y1 + 5} ${x1 + k - 5} ${y1 - 7}Z`, k ? IRONB : IRONB, { x: -2, lw: 3.2 }); p.mark(e > 0 ? 'hand' : 'handB', x1, y1 - 4); if (e > 0) p.mark('tip', x1 + 12, y1); };
      const flags = () => { banner(p, -52, -66, 62, -0.6, '#5f7ea0', T, 1); banner(p, -38, -84, 60, -0.3, WINE, T, 3); banner(p, -16, -92, 50, -0.02, '#c9963a', T, 5); };
      p.at(0, -8, 1, b => { b.g.translate(0, 8);
        if (v > 0) { flags(); arm(-1, BONE2); } else arm(1, BONE2);
        // กระดูกสันหลังกับซี่โครง หัวใจถ่านเต้นข้างใน
        const cx = -6, rib = [[-84, 34], [-69, 40], [-54, 41], [-39, 37], [-25, 30]];
        b.cel('M-40 -78Q-6 -98 30 -80Q42 -48 26 -6L-36 -6Q-50 -46 -40 -78Z', '#331d28', { dark: '#241420' });
        if (!b.halo) { const r = 15 + 5 * beat + (R ? 3 : 0), y = -52; al(b, 0.3 + 0.25 * beat, () => b.dot(cx, y, r * 1.9, LAVA, 0)); b.at(cx, y, r / 17, q => { q.path('M0 17Q-22 2 -17 -10Q-11 -20 0 -10Q12 -20 18 -9Q21 4 0 17Z', '#5a2226', 3.6).path('M0 12Q-15 1 -12 -8Q-8 -14 0 -5Q8 -14 12 -7Q14 2 0 12Z', LAVA, 0).path('M0 6Q-8 0 -6 -5Q0 -2 6 -5Q8 0 0 6Z', '#ffe27a', 0).path('M-12 -4l6 4l-3 6M10 -8l-5 6l5 5', null, 2.4, '#5a2226'); }, 0.08 * sin(T * 3)); if (R) for (const [x, y2, s2] of [[-24, -30, 0.8], [14, -28, 0.9], [-4, -20, 0.7]]) flame(b, x, y2, s2 + 0.15 * beat, T * 14 + x); }
        if (v > 0) { for (const [y, w] of rib) { const yy = y + br * 0.5, d = `M${cx - w} ${yy - 6}Q${cx - w * 1.02} ${yy + 9} ${cx - w * 0.36} ${yy + 9}M${cx + w} ${yy - 6}Q${cx + w * 1.02} ${yy + 9} ${cx + w * 0.4} ${yy + 9}`; b.path(d, null, 13).path(d, null, 7.6, B); al(b, 0.9, () => b.path(`M${cx - w} ${yy - 5}Q${cx - w} ${yy + 5} ${cx - w * 0.6} ${yy + 7}`, null, 2.4, '#fffaf0')); } b.cel(`M-34 ${-86 + br}Q-6 ${-103 + br} 24 ${-86 + br}Q26 ${-77 + br} 16 ${-76 + br}Q-6 ${-88 + br} -26 ${-76 + br}Q-37 ${-77 + br} -34 ${-86 + br}Z`, B, { lw: 3.8 }); }
        else { for (const [y, w] of rib) { const yy = y + br * 0.5, d = `M${cx - w} ${yy + 7}Q${cx} ${yy - 11} ${cx + w} ${yy + 7}`; b.path(d, null, 13).path(d, null, 7.6, B); } for (const y of [-14, -29, -44, -59, -74, -89]) b.cel(`M${cx - 10} ${y + 6}L${cx - 7} ${y - 4}L${cx} ${y - 16}L${cx + 7} ${y - 4}L${cx + 10} ${y + 6}Z`, B, { x: -3, lw: 3.6 }); }
        // คอเป็นข้อ
        const hx = 30 + L * 50, hy = -112 + br + abs(L) * 8, neck = () => { for (let i = 0; i <= 5; i++) { const t = i / 5, x = -10 + (hx - 2) * t - 6 * sin(t * 3.14), y = -90 + (hy + 88) * t - 9 * sin(t * 3.14); b.path(`M${x - 8} ${y - 6}L${x - 11} ${y - 19}L${x + 1} ${y - 9}Z`, BONE2, 3.2).ell(x, y, 11, 9, B, 3.6); } };
        const head = () => b.at(hx, hy, 1, q => {
          const jaw = 0.12 + P.mouth * 0.5 + (R ? 0.16 : 0) + 0.02 * sin(T * 2);
          // เขาเต็ม กับเขาหักที่มีรังนก
          taper(q, [[-12, -30, 19], [-30, -46, 15], [-50, -46, 10], [-62, -60, 2]], BONE2, { cap: 1 }); if (!q.halo) q.path('M-20 -46l7 9M-32 -53l4 12M-45 -52l2 11', null, 2.6, dark(BONE2, 0.3));
          q.cel('M0 -34L-3 -52L3 -49L6 -57L11 -50L17 -53L20 -34Z', BONE2, { x: -3, lw: 3.6 });
          q.at(8, -54, 1, n => { const hide = max(P.mouth * 0.9, P.angry * 0.4) * 15, hop = abs(sin(T * 2.3)) * 1.6; if (!P.dead) { n.ball(0, -9 + hide - hop, 8.4, 8, '#7fb8d8', 3); n.path(`M-2 ${-17 + hide - hop}q-2 -6 -6 -6M1 ${-17 + hide - hop}q0 -6 4 -8`, null, 2.4); if (v > 0) n.path(`M6 ${-9 + hide - hop}l7 2l-6 3z`, '#ffb03a', 2.4).dot(3, -11 + hide - hop, 1.7, A.LINE, 0); } n.cel('M-15 -4Q0 2 15 -4Q14 8 0 9Q-14 8 -15 -4Z', '#a5784a', { x: -3, lw: 3.4 }).path('M-13 0L4 5M-6 -1L12 3M-17 -3l-5 -4M15 -2l6 -3', null, 2.4, '#d9ae74'); });
          const J = () => q.at(-8, 0, 1, j => { j.cel('M-14 -6Q-15 17 8 20L50 16Q63 12 60 5L52 4L14 7Q2 6 -2 -6Z', B, { x: -4, lw: 4 }); for (const x of [18, 29, 40, 51]) j.path(`M${x - 4.4} 7L${x + 1} -8L${x + 5} 6Z`, '#fffaf0', 2.8); }, jaw);
          if (v > 0) {
            if (!q.halo && P.mouth > 0.4) al(q, 0.7, () => q.ell(20, 9, 22 * P.mouth, 9 * P.mouth, LAVA, 0)); J();
            q.cel('M-27 -4Q-33 -37 -4 -41Q16 -43 29 -31Q48 -28 63 -19Q72 -12 67 0Q60 4 50 0Q30 6 8 4Q-6 5 -12 9Q-23 8 -27 -4Z', B, { x: -7, y: -6 }); for (const [x, h] of [[12, 12], [23, 15], [34, 12], [46, 15], [59, 13]]) q.path(`M${x - 5} ${2 - (x > 44 ? 2 : 0)}L${x + 1} ${h + 3}L${x + 5} ${1 - (x > 44 ? 2 : 0)}Z`, '#fffaf0', 2.8);
            if (!q.halo) { al(q, 0.95, () => q.path('M-20 -17Q-18 -32 -4 -35', null, 5, '#fffaf0')); q.ell(12, -19, 11.5, 9.5, '#2e1822', 3.2, null, 0.15).ell(36, -18, 7.6, 7, '#2e1822', 3.2, null, 0.2);
              if (P.dead || P.hurt) q.path('M7 -24l10 10M17 -24l-10 10M32 -22l8 8M40 -22l-8 8', null, 3.4, LAVA); else { const e = (R ? 1.35 : 1) * (0.72 + 0.36 * P.angry), c = R || P.angry > 0.4 ? '#ffe27a' : LAVA; for (const [x, r] of [[13, 7.2], [36.6, 5]]) { al(q, 0.4, () => q.dot(x, -18, r * e * 1.7, LAVA, 0)); q.ell(x, -18, r * e, P.eye < 0.5 ? 1.4 : r * e * 0.94, c, 0); } if (R) for (const [x, k] of [[8, 0.62], [35, 0.45]]) flame(q, x, -24, k, T * 13 + x, -0.7); q.path('M-3 -34L23 -24M47 -27L30 -23', null, 5.4); }
              q.ell(60, -12, 2.6, 2, A.LINE, 0).ell(53, -14, 2, 1.6, A.LINE, 0); q.path('M-17 -12l7 6l-5 7l7 4', null, 2.6, R ? LAVA : BONE2); crack(q, 'M-6 -28l5 6l-6 4'); }
          } else { q.cel('M-28 6Q-34 -38 0 -42Q36 -40 32 6Q2 16 -28 6Z', B, { x: -6, y: -6 }).path('M2 -38L2 -12M-13 -22l8 7M17 -22l-8 7', null, 3, BONE2); }
          q.mark('mouth', 66, 6).mark('top', 6, -70);
        }, P.head * 0.8 + L * 0.35);
        if (v > 0) { neck(); head(); arm(1, B); } else { head(); neck(); arm(-1, B); flags(); }
        if (R) for (const [x, y] of [[-34, -86], [22, -88]]) flame(b, x, y, 0.75, T * 12 + x);
      }, L * 0.35);
      rocks(true); if (P.style !== 'z14_claw') p.mark('tip', p.marks.mouth[0], p.marks.mouth[1]);
    }) });
  // กรอบภาพ สร้างโดย set5/tools/build_boxes.py ห้ามแก้มือ
  Object.assign(A.BOXES = A.BOXES || {}, {
    "ไข่มังกรมีขา": {"idle|":[-47,-95,34,11],"walk|":[-47,-96,44,11],"hurt|":[-47,-86,34,11],"die|":[-47,-86,34,11],"wind|bite":[-47,-94,34,11],"strike|bite":[-47,-94,34,11],"recover|bite":[-47,-94,34,11],"wind|bomb":[-47,-100,34,11],"strike|bomb":[-47,-100,34,11],"recover|bomb":[-47,-100,34,11]},
    "อัศวินเกราะเขี้ยวมังกร": {"idle|":[-53,-106,67,14],"walk|":[-57,-107,77,13],"hurt|":[-66,-104,67,12],"die|":[-54,-116,83,22],"wind|melee":[-62,-105,67,12],"strike|melee":[-62,-112,92,31],"recover|melee":[-58,-108,99,31],"wind|z14_guard":[-50,-108,76,12],"strike|z14_guard":[-39,-109,97,11],"recover|z14_guard":[-50,-109,97,12]},
    "ไวเวิร์นโครงกระดูก": {"idle|":[-74,-91,69,11],"walk|":[-69,-94,75,11],"hurt|":[-70,-85,64,11],"die|":[-70,-91,58,11],"wind|swoop":[-74,-86,69,11],"strike|swoop":[-74,-86,69,11],"recover|swoop":[-70,-85,64,11],"wind|trail":[-70,-85,65,11],"strike|trail":[-70,-86,65,11],"recover|trail":[-70,-86,65,11]},
    "ลูกมังกรหัวดื้อ": {"idle|":[-91,-156,70,10],"walk|":[-92,-156,72,12],"hurt|":[-90,-157,67,10],"die|":[-90,-158,67,10],"wind|bite":[-90,-157,70,10],"strike|bite":[-90,-157,90,10],"recover|bite":[-90,-155,90,10],"wind|z14_puff":[-90,-157,70,10],"strike|z14_puff":[-90,-170,82,10],"recover|z14_puff":[-90,-155,82,10],"wind|slam":[-90,-184,70,15],"strike|slam":[-90,-184,91,13],"recover|slam":[-90,-155,91,26]}
  });
})(typeof self !== 'undefined' ? self : globalThis);
