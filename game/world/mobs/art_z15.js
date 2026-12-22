// art_z15.js — โซน 15 ชายขอบดาวตก: เศษดาวร้องเพลง หมึกอวกาศกลืนแสง นักดาราศาสตร์กลวง อัศวินสุริยุปราคา ผู้ทอฟ้าคนสุดท้าย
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

  const SUN = '#ffd25e', CREAM = '#fff8e0', NEB = '#e07ad8', SKYB = '#9ad0ff', DEEP = '#1c1550', VOID = '#120c2e';
  const note = (p, x, y, s, c) => p.at(x, y, s, q => q.path('M4 0L4 -18L13 -14', null, 6.4).path('M4 0L4 -18L13 -14', null, 2.8, c).ell(0, 1, 5.2, 4, c, 2.4));

  // ------------------------------------------------------------ เศษดาวร้องเพลง
  // มุก: เป็นกล่องดนตรี มีลานไขอยู่ข้างหลัง ร้องกล่อมจนตัวเองหลับ น้ำมูกโป่ง
  const TIPS = [0, 1, 2, 3, 4].map(i => -TAU / 4 + i * TAU / 5), pt = (a, r) => [cos(a) * r, sin(a) * r];
  const STAR = (() => { let d = ''; TIPS.forEach((a, i) => { const chip = i === 1, [ix, iy] = pt(a - TAU / 10, 16.5), [ax, ay] = pt(a - (chip ? 0.24 : 0.13), chip ? 23 : 26), [bx, by] = pt(a + (chip ? 0.2 : 0.13), chip ? 21 : 26), [tx, ty] = pt(a, chip ? 19 : 33); d += (i ? 'L' : 'M') + `${ix.toFixed(1)} ${iy.toFixed(1)}L${ax.toFixed(1)} ${ay.toFixed(1)}` + (chip ? `L${tx.toFixed(1)} ${ty.toFixed(1)}L${bx.toFixed(1)} ${by.toFixed(1)}` : `Q${tx.toFixed(1)} ${ty.toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)}`); }); return d + 'Z'; })();
  def('เศษดาวร้องเพลง', { w: 27, h: 58, fly: 17, shade: 0.65, gait: 'float', walk: 0.8, idle: 2.2, melee: 'bite', meleeColor: SUN, die: 'burst', bits: '#ffe9a5', glow: SUN,
    draw(p, P, v) {
      const a = P.step * TAU, s = sin(a), up = P.angry, sing = P.dead || P.hurt ? 0 : up ? P.mouth : 0.35 + 0.35 * sin(a * 2);
      const key = (x, y) => p.at(x, y, 1, q => { const w = 0.5 + 0.5 * abs(cos(a + up * 5)); q.path('M0 0L-12 0', null, 7.4).path('M0 0L-12 0', null, 3.2, '#c98a3a'); q.at(-14, 0, [1, w], k => { for (const e of [-1, 1]) k.path(`M3 0Q4 ${e * 15} -4 ${e * 15}Q-12 ${e * 14} -7 0Z`, '#d9983f', 3.2).ell(-3, e * 9, 1.7, 2.6, VOID, 0); }); });
      al(p, 0.2 + 0.07 * s, () => p.dot(0, -28, 36, '#ffe9a5', 0)); if (v > 0) key(-15, -26);
      p.at(0, -28, 1, q => {
        const c = mixHex(SUN, '#ffffff', 0.14 * (1 + s) * 0.5); q.cel(STAR, c, { x: -5, y: -4 });
        if (!q.halo) { q.at(0, 0, 1, k => { k.path('M15 -11L23 -9L18.5 -5.5L20 -1L15.5 -3Z', '#a98bea', 2.6).path('M17 -8l3 0', null, 1.8, '#f4eeff'); }); al(q, 0.9, () => q.path('M-4 -21Q-2.6 -25 -0.6 -26M-22 -7L-13 -9', null, 3.8, CREAM)); if (P.style === 'split' && up > 0.2) q.path('M-2 -24l5 10l-7 8l8 9l-5 12', null, 6).path('M-2 -24l5 10l-7 8l8 9l-5 12', null, 2.6, '#ffffff'); }
        if (v > 0) {
          const y = -3, d = 7.4; if (up > 0.4 || P.dead || P.hurt || P.eye < 0.5) eyes(q, 3, y, d, 0.86, P); else for (const e of [-1, 1]) { q.ell(3 + e * d, y, 4.8, 5.6, '#fff', 2.5).dot(4 + e * d, y + 2.6, 2, A.LINE, 0); q.g.save(); q.g.beginPath(); q.g.ellipse(3 + e * d, y, 5.8, 6.6, 0, 0, 7); q.g.clip(); q.path(`M${3 + e * d - 7} ${y - 9}l14 0L${3 + e * d + 7} ${y + 0.5 + e * 2.4}L${3 + e * d - 7} ${y + 0.5 - e * 2.4}z`, c, 0); q.g.restore(); q.path(`M${3 + e * d - 5.8} ${y + 0.5 - e * 2}L${3 + e * d + 5.8} ${y + 0.5 + e * 2}`, null, 3); }
          al(q, 0.8, () => q.dot(-9.5, 5, 2.8, '#ff9a8a', 0).dot(15, 5, 2.6, '#ff9a8a', 0)); mouth(q, 3.4, 5.6, 3.4, max(0.14, sing), {});
          if (!up && !P.dead && !P.hurt) { const b = 2.6 + 2.6 * (0.5 - 0.5 * cos(a)); al(q, 0.85, () => q.dot(7.5 + b * 0.8, 3 + b * 0.3, b, '#c9ecff', 2)); }
        } else q.path('M-7 -7q7 5 14 0', null, 2.6, '#c98a3a');
      }, 0.2 * s + 0.12 * sin(a * 2) * P.stride);
      if (v < 0) p.at(0, -28, 1, () => key(4, 2), 0.2 * s);
      if (!up && !P.dead && !P.hurt && !p.halo) { const k = (P.step + 0.2) % 1; al(p, sin(k * 3.14), () => note(p, 24 + 9 * k, -38 - 24 * k, 0.72, SKYB)); }
      p.mark('tip', 26, -24).mark('mouth', 14, -22).mark('top', 0, -62);
    } });

  // ------------------------------------------------------------ หมึกอวกาศกลืนแสง
  // มุก: ขโมยโคมมาเสียบหลอดดูดแสงเหมือนน้ำผลไม้
  const INK = '#352a86', INK2 = '#251c66';
  def('หมึกอวกาศกลืนแสง', { w: 34, h: 92, fly: 9, shade: 1.05, gait: 'float', walk: 1, idle: 2.2, melee: 'melee', die: 'splat', bits: NEB, colors: { ink: '#ff9ae8' }, rest: { hF: [15, 12], hB: [-12, 12] },
    draw(p, P, v) {
      const a = P.step * TAU, s = sin(a), up = P.angry, L = P.lean, dead = P.dead || P.hurt;
      // วงมืดรอบตัวกับแสงที่ไหลเข้าหา
      if (!dead) { al(p, 0.2 + 0.1 * up, () => p.ell(0, 6, 58, 25, VOID, 0)); al(p, 0.24 + 0.1 * up, () => p.ell(0, 6, 42, 18, VOID, 0)); for (let i = 0; i < 6; i++) { const k = 1 - ((P.step + i / 6) % 1), b = i * 1.05 + 0.3; al(p, (1 - k) * 0.95, () => p.dot(cos(b) * 60 * k, -26 + sin(b) * 42 * k, 2.6, '#fff0a8', 0)); } }
      const tent = (x0, x1, y1, w, c, i, st) => { const sw = sin(a + i * 1.2) * 4; taper(p, [[x0, -30, w], [x0 * 1.3 + (x1 - x0) * 0.2, -16, w * 0.86], [x1 + sw * 0.5, y1 - 4, w * 0.6], [x1 + sw + 6 * Math.sign(x1 || 1), y1 - 6, w * 0.34]], c, { lw: 3.6 }); const x = x1 + sw + 8 * Math.sign(x1 || 1), y = y1 - 9; if (st) { al(p, 0.3, () => p.dot(x, y, 9, SUN, 0)); p.at(x, y, 0.2, q => q.path(STAR, '#ffe27a', 13), a * 0 + i + 0.3 * s); } };
      for (const [x0, x1, y1, i] of [[-8, -20, 0, 0], [8, 22, 0, 3], [0, 1, 3, 5]]) tent(x0, x1, y1, 10, INK2, i, true);
      // แขนหน้าถือโคม
      const hx = 14 + P.hF[0] * 1.15, hy = -42 + P.hF[1], bx = -12 + P.hB[0] * 1.3, by = -40 + P.hB[1] * 1.1;
      const lamp = () => { taper(p, [[9, -28, 11], [(9 + hx) / 2 + 4, (-24 + hy) / 2 + 9, 9], [hx, hy, 6], [hx + 3, hy - 6, 3]], INK, { lw: 3.6 }); p.at(hx + 2, hy - 1, 1, q => { const lit = up > 0.3 ? 0.12 * (1 - up) : 0.55 + 0.45 * cos(a); al(q, 0.4 * lit, () => q.dot(0, 12, 21, '#ffe27a', 0)); q.path('M0 -4L0 2', null, 3).path('M-5 3Q0 -4 5 3', '#c98a3a', 3); q.cel('M-7.5 4L7.5 4L6 20L-6 20Z', mixHex('#4a3f78', '#ffe88a', lit), { x: -2, lw: 3.2 }).path('M0 5L0 19', null, 2.2).path('M-8.5 21L8.5 21', null, 5.4, null); q.path('M-7.5 21L7.5 21', null, 2.4, '#c98a3a'); }, P.wr * 0.25 - 0.08); };
      const back = () => { taper(p, [[-10, -32, 11], [(-10 + bx) / 2 - 5, (-30 + by) / 2 + 8, 9], [bx, by, 6], [bx - 5, by - 6, 3]], INK2, { lw: 3.6 }); al(p, 0.3, () => p.dot(bx - 7, by - 9, 9, SUN, 0)); p.at(bx - 7, by - 9, 0.2, q => q.path(STAR, '#ffe27a', 13), 0.4); };
      if (v > 0) back(); lamp();
      // ตัวใส กาแล็กซีหมุนข้างใน
      p.at(L * 20, -30, 1, q => { q.g.translate(0, 30); const wob = 2 * s, M = `M-21 -34C-25 -52 -17 -76 ${-2 + wob} -92C${15 + wob} -78 26 -52 22 -34C18 -22 -16 -22 -21 -34Z`;
        for (const e of [-1, 1]) q.at(e * 11 + wob * 0.7, -76, [e, 1], k => k.cel('M-4 14Q-1 -4 5 -12Q18 -9 23 4Q15 8 7 17Z', '#5b48b8', { x: -3, lw: 3.6 }).path('M3 9Q8 2 16 0', null, 2.2, SKYB), 0.1 * s + 0.25 * up);
        if (q.halo) q.path(M, INK); else { al(q, 0.6, () => q.path(M, null, 9.5, SKYB)); q.path(M, INK2, 0); const g = q.g; g.save(); g.clip(new Path2D(M)); al(q, 0.95, () => { q.ell(-3, -56, 23, 34, INK, 0); });
          // กังหันดาวสองแขน หมุนครึ่งรอบต่อหนึ่งลูป จึงวนต่อกันพอดี
          q.at(0, -60, [1, 0.92], k => { for (const [w, c, o] of [[10, '#8a4ac0', 0.55], [5.4, NEB, 0.9], [2.2, '#ffe0f6', 1]]) al(k, o, () => { for (const e of [0, 1]) { const Q = []; for (let i = 0; i <= 12; i++) { const t = i / 12, b = e * 3.1416 + t * 3.7; Q.push([cos(b) * (3 + 17 * t), sin(b) * (3 + 17 * t)]); } k.seg(Q, w * (0.9), c); } }); al(k, 0.45, () => k.dot(0, 0, 9, '#ffe9c0', 0)); k.dot(0, 0, 4.6, CREAM, 0); for (const [r, b] of [[13, 0.9], [18, 2.4], [9, 2.2]]) for (const e of [0, 3.1416]) k.dot(cos(b + e) * r, sin(b + e) * r, 1.3, '#ffffff', 0); }, P.step * 3.1416 + up * 1.2);
          for (const [x, y] of [[-14, -40], [12, -78], [15, -44], [-8, -80]]) q.dot(x, y, 1.2, SKYB, 0); al(q, 0.35, () => q.path('M22 -60Q22 -30 0 -22L30 -18L34 -60Z', VOID, 0)); g.restore(); al(q, 0.85, () => q.path(`M-16.5 -40C-19 -54 -13 -70 ${-3 + wob} -83`, null, 3.4, SKYB)); q.path(M, null); }
        if (v > 0) { eyes(q, 5, -36, 9.4, 1.34, P, dead ? { glow: '#ffe27a' } : { c: '#fff6d0' }); if (!dead) al(q, 0.65, () => q.ell(-10, -28, 3.6, 2.4, NEB, 0).ell(19, -28, 3, 2.4, NEB, 0)); }
      }, L * 0.7);
      for (const [x0, x1, y1, i] of v > 0 ? [[-13, -31, -2, 1], [-4, -9, 5, 2], [5, 12, 5, 4], [13, 33, -2, 6]] : [[-13, -31, -2, 1], [13, 33, -2, 6], [-4, -9, 5, 2], [5, 12, 5, 4]]) tent(x0, x1, y1, 12, INK, i, true);
      if (v > 0) { const mx = 7 + L * 14, my = -26; if (up < 0.35 && !dead) { p.path(`M${mx + 1} ${my}Q${mx + 8} ${my + 5} ${hx - 1} ${hy + 5}`, null, 6).path(`M${mx + 1} ${my}Q${mx + 8} ${my + 5} ${hx - 1} ${hy + 5}`, null, 2.8, '#ff9ac0'); p.ell(mx, my, 3, 2.6, '#7a2a6a', 2.4); } else mouth(p, mx, my, 4.4, max(0.3, P.mouth), { c: '#7a2a6a' }); } else back();
      p.mark('tip', hx + 8, hy + 2).mark('hand', hx, hy).mark('handB', bx, by).mark('mouth', 16, -26).mark('top', L * 60, -98);
    } });

  // ------------------------------------------------------------ นักดาราศาสตร์กลวง
  // มุก: ลูกตาไปติดอยู่ในกล้องดูดาว กะพริบมองกลับมา
  const COAT = '#f0eaff', TRIM = '#e8b04a', GLOBE = '#3a6fd6';
  const scope = (p, P) => {
    p.path('M0 30L0 -14', null, 9.4).path('M0 30L0 -14', null, 4.8, '#8a5630').cel('M-5.5 -4L-6.5 -26L6.5 -26L5.5 -4Z', '#c98a3a', { x: -3, y: 0, lw: 3.6 }).cel('M-7.5 -26L-9.5 -52L9.5 -52L7.5 -26Z', '#4a3f98', { x: -4, y: 0, lw: 3.8 }).path('M-9 -28L9 -28M-7 -5L7 -5', null, 7.4).path('M-8.6 -28L8.6 -28M-6.6 -5L6.6 -5', null, 3.2, SUN).path('M-5 -34L-6 -46', null, 2.6, SKYB);
    p.at(0, -62, 1, q => { q.dot(0, 0, 15, SUN, 3.8).dot(0, 0, 11, P.dead ? '#6a6498' : '#e8f6ff', 3); if (q.halo) return; if (P.dead || P.hurt) q.path('M-5 -5l10 10M5 -5l-10 10', null, 3); else if (P.eye < 0.5) q.path('M-8 1q8 5 16 0', null, 3); else { const r = 5.2 + 2.2 * P.angry; q.dot(1.4, 1, r, '#5a48c8', 2.4).dot(1.4, 1, r * 0.5, VOID, 0).dot(-1, -2, 1.9, '#ffffff', 0); if (P.angry < 0.4) q.path('M-10 -4.6Q0 -8 10 -4.6', null, 3); } al(q, 0.8, () => q.path('M-7.6 -6Q-4 -10.6 1 -10.6', null, 2.4, '#ffffff')); }, -P.wr * 0.6); p.mark('tip', 0, -74); };
  const astronomer = human({ hip: 24, neck: [0, -60], sh: [15, -51], aw: 11, robe: true, headH: 50, arm: COAT, armB: '#c9bfe8', mx: 14, my: -14, bend: 9,
      fist: (p, P, v) => { p.dot(0, 0, 8, TRIM, 3.4).dot(0, 0, 4.8, VOID, 0); p.at(2, 2, 1, q => q.ball(0, 0, 5.6, 5.4, '#ffffff', 3)); },
      torso: (p, v, P) => { const a = P.step * TAU, w = sin(a) * 3, u = cos(a) * 2.4; if (!p.halo) al(p, 0.35, () => p.ell(0, -2, 26, 7, '#5a48c8', 0));
        const d = `M-17 -57Q0 -62 17 -57Q22 -30 ${31 + w} -5Q${24 + w} ${-1 + u} ${17 + w} -5Q${9 + w * 0.6} ${1 - u} ${0} -4Q${-9 + w * 0.6} ${2 + u} ${-17 + w} -4Q${-25 + w} ${0 - u} ${-31 + w} -5Q-22 -30 -17 -57Z`; p.cel(d, COAT, { x: -8 });
        if (p.halo) return; if (v > 0) { p.path(`M-3 -58L9 -58Q${10 + w * 0.3} -30 ${16 + w * 0.8} -6Q${8 + w * 0.6} ${0 - u} ${-2 + w * 0.3} -5Q-2 -34 -3 -58Z`, VOID, 6.4).path(`M-3 -58L9 -58Q${10 + w * 0.3} -30 ${16 + w * 0.8} -6Q${8 + w * 0.6} ${0 - u} ${-2 + w * 0.3} -5Q-2 -34 -3 -58Z`, null, 2.8, TRIM); for (const [x, y, r] of [[3, -46, 1.5], [6, -34, 1.1], [2, -26, 1.7], [9, -20, 1.2], [4, -13, 1.4]]) p.dot(x, y, r + 0.4 * sin(a + x), CREAM, 0); p.path('M3 -46L6 -34L2 -26L9 -20', null, 1.2, SKYB); for (const y of [-44, -31, -18]) p.dot(-8 - (y + 44) * 0.12, y, 2.6, TRIM, 2.2); }
        else { p.path('M0 -58L0 -10', null, 2.8, '#c9bfe8'); const S = [[-9, -46], [4, -40], [-3, -30], [10, -24], [1, -16]]; p.seg(S, 2.2, TRIM); for (const [x, y] of S) p.at(x, y, 0.1, q => q.path(STAR, SUN, 0)); }
        p.path(`M${-29 + w} -9Q${-20 + w} -5 ${-15 + w} -9M${18 + w} -9Q${24 + w} -5 ${29 + w} -9`, null, 3.4, TRIM); p.cel('M-19 -53Q-17 -66 -9 -65Q0 -59 11 -65Q20 -65 20 -53Q0 -46 -19 -53Z', '#5a48c8', { x: -4, lw: 3.6 }); },
      head: (p, v, P) => { const r = 20, off = (P.step * 40) % 40; p.path('M0 2L0 -44', null, 6).path('M0 2L0 -44', null, 2.6, TRIM);
        const ring = f => { const g = p.g; for (const [w, c] of [[7.4, undefined], [3.4, TRIM]]) { g.beginPath(); g.ellipse(0, -20, 28, 8.4, -0.36, f ? 0 : 3.1416, f ? 3.1416 : TAU); p.ink(null, null, w, c); } };
        ring(false); p.ball(0, -20, r, r, GLOBE); if (!p.halo) { const g = p.g; g.save(); g.beginPath(); g.ellipse(0, -20, r - 1.5, r - 1.5, 0, 0, 7); g.clip(); for (const k of [-40, 0, 40]) { const x = k + off; al(p, 0.6, () => p.path(`M${x - 18} -28q8 -6 14 0q4 6 -4 8q-10 2 -10 -8zM${x + 2} -12q8 -4 12 2q-2 8 -9 6z`, '#5fa0ee', 0)); p.seg([[x - 12, -31], [x - 5, -25], [x + 4, -30], [x + 9, -22]], 1.4, SKYB); for (const [sx, sy] of [[-12, -31], [-5, -25], [4, -30], [9, -22]]) p.dot(x + sx, sy, 1.7, CREAM, 0); } g.restore(); al(p, 0.85, () => p.path('M-14 -25Q-12 -34 -3 -36.5', null, 3.6, '#cfe8ff')); if (v > 0) { al(p, 0.35, () => p.ell(5, -18, 13, 7, VOID, 0)); eyes(p, 5, -18, 6.4, 0.94, P, { glow: P.dead || P.hurt ? '#a8b8e8' : P.angry > 0.4 ? '#fff0a0' : CREAM }); } }
        ring(true); p.at(0, -46, 0.26, q => q.path(STAR, SUN, 13), P.step * TAU / 5); },
      wpn: scope });
  def('นักดาราศาสตร์กลวง', { w: 33, h: 98, gait: 'float', walk: 1, idle: 2.4, melee: 'spit', meleeColor: SKYB, die: 'fade', bits: SKYB, rest: { hF: [13, 12], hB: [-6, 18], wr: 0.1 },
    draw(p, P, v) { p.at(0, 0, 0.9, q => astronomer(q, P, v)); } });

  // ------------------------------------------------------------ อัศวินสุริยุปราคา (ตัวซุ่ม)
  // มุก: เก๊กหล่อ แต่พอโดนตีดวงจันทร์เลื่อนหลุด เห็นหน้าพระอาทิตย์เขินอยู่ข้างหลัง
  const BLK = '#2c2644', BLK2 = '#1d1830', GLD = '#ffc648', EMB = '#ff8a3a', CAPE = '#a83a5c';
  const disc = (p, r, a, n, k) => { const Q = [], I = []; for (let i = 0; i < n * 2; i++) { const b = a + i * TAU / (n * 2); Q.push([cos(b) * (i % 2 ? r + 3 : r + 13 * k), sin(b) * (i % 2 ? r + 3 : r + 13 * k)]); I.push([cos(b + 0.05) * (i % 2 ? r + 1 : r + 8 * k), sin(b + 0.05) * (i % 2 ? r + 1 : r + 8 * k)]); } p.poly(Q, EMB, 3.8); if (p.halo) return; p.poly(I, GLD, 0).dot(0, 0, r + 1.5, '#fff0b0', 0); };
  const moonblade = (p, P) => { p.path('M0 3L0 17', null, 9).path('M0 3L0 17', null, 4.4, CAPE).dot(0, 18, 3.8, GLD, 3); p.cel('M-7 -3Q-18 -34 2 -62Q13 -76 32 -80Q14 -62 12 -42Q11 -20 24 -6Q8 4 -7 -3Z', '#e9ecff', { x: -5, y: -1, lw: 4 }).path('M-4 -12Q-8 -36 8 -58', null, 2.8, '#ffffff'); if (!p.halo) p.path('M26 -76Q9 -60 7 -42Q6 -22 16 -9', null, 2.4, SKYB); p.path('M-13 0Q0 -7 15 1', null, 9.4).path('M-13 0Q0 -7 15 1', null, 4.8, GLD); crack(p, 'M4 -52l4 7l-6 5l4 7'); p.mark('tip', 28, -76); };
  const eclipseKnight = human({ hip: 31, neck: [3, -72], sh: [27, -63], aw: 12, lw: 14, gap: 14, legs: BLK, boot: BLK2, arm: BLK, hand: GLD, reach: 1.25, bend: 8, headH: 54, mx: 20, my: -18,
    foot: (p, P, v) => p.cel('M-10 2L-10 -13Q0 -18 10 -13L20 -2L14 2Z', BLK, { lw: 3.8 }).path('M-9 -12Q0 -16 9 -12M8 1L18 -1', null, 2.8, GLD),
    under: (p, v, P) => { const cape = q => { const s = sin(P.step * TAU), f = 6 * s + (P.stride ? -10 : 0) - P.lean * 40; q.cel(`M-24 -70Q0 -76 24 -70Q32 -40 ${34 + f * 0.3} -9L${22 + f * 0.5} -15L${14 + f * 0.6} -4L${2 + f * 0.7} -13L${-10 + f * 0.8} -3L${-22 + f} -13L${-38 + f} -5Q-32 -40 -24 -70Z`, CAPE, { x: -8, y: -3 }); if (!q.halo) q.path(`M-10 -66Q-14 -40 ${-14 + f * 0.7} -14M10 -66Q15 -40 ${14 + f * 0.5} -14`, null, 3, dark(CAPE, 0.35)); }; al(p, 0.24 + 0.14 * P.angry, () => p.dot(3 + P.lean * 80, -95, 40 + 8 * P.angry, EMB, 0)); if (v > 0) cape(p); },
    torso: (p, v, P) => {
      p.cel('M-28 -64Q0 -74 28 -64L23 -33Q0 -24 -23 -33Z', BLK, { x: -7 }); if (v > 0 && !p.halo) { p.path('M-26 -60Q0 -50 26 -60M-21 -36Q0 -27 21 -36', null, 3.6, GLD); p.at(2, -47, 1, q => { q.dot(0, 0, 8.4, GLD, 3).dot(2.4, -1, 6.4, BLK2, 0); }); }
      p.cel('M-24 -35Q0 -26 24 -35L30 -17Q21 -13 13 -18L9 -12Q0 -8 -9 -12L-13 -18Q-21 -13 -30 -17Z', BLK, { x: -5, lw: 3.8 }).path('M-28 -19Q-20 -16 -13 -21L-8 -15Q0 -11 8 -15L13 -21Q20 -16 28 -19', null, 2.8, GLD); p.path('M-24 -35Q0 -26 24 -35', null, 8).path('M-24 -35Q0 -26 24 -35', null, 3.8, GLD);
      if (v < 0) { const s = sin(P.step * TAU), f = 6 * s + (P.stride ? -8 : 0) - P.lean * 30; p.cel(`M-25 -68Q0 -76 25 -68Q33 -40 ${36 + f * 0.3} -9L${22 + f * 0.5} -15L${13 + f * 0.6} -4L${1 + f * 0.7} -13L${-11 + f * 0.8} -3L${-23 + f} -13L${-38 + f} -6Q-33 -40 -25 -68Z`, CAPE, { x: -8, y: -3 }); if (!p.halo) { p.path(`M-10 -64Q-14 -40 ${-14 + f * 0.7} -14M11 -64Q16 -40 ${15 + f * 0.5} -14`, null, 3, dark(CAPE, 0.35)); p.at(0, -46, 1, q => q.dot(0, 0, 11, GLD, 3).dot(3, -2, 8.4, CAPE, 0)); } }
      for (const e of [-1, 1]) { p.ball(e * 28, -64, 14, 11, BLK); p.path(`M${e * 28 - 12} -60Q${e * 28} -52 ${e * 28 + 12} -60`, null, 3.2, GLD).cel(`M${e * 30 - 5} -72L${e * 41} -86L${e * 30 + 6} -69Z`, GLD, { x: -2, lw: 3.2 }); } },
    head: (p, v, P) => {
      const a = P.step * TAU, slip = P.dead ? 1 : P.hurt ? 0.8 : 0, r = 22, k = 1 + 0.28 * P.angry + 0.08 * sin(a * 2);
      p.path('M-8 2L-7 -8L8 -8L9 2Z', BLK2, 3.6);
      p.at(0, -23, 1, q => {
        disc(q, r, P.step * TAU / 12 + P.angry * 0.7, 12, k); if (q.halo) return;
        if (slip) { q.dot(0, 0, r, GLD, 3.6); q.path('M0 -9l7 4M17 -9l-7 4', null, 3).ell(1, 2, 4.4, 2.8, '#ff8a6a', 0).ell(17, 2, 3.8, 2.8, '#ff8a6a', 0).path('M4 8q2.6 -4 5 0t5 0', null, 2.8); }
        q.at(-19 * slip, 12 * slip, 1, m => {
          m.dot(0, 0, r, BLK2, 3.6); al(m, 0.9, () => m.path('M-17 -6Q-15 -16 -5 -18.6', null, 3.4, '#5a4f88')); if (v > 0) { m.dot(-9, 9, 3.4, '#2f284c', 0).dot(12, -11, 2.8, '#2f284c', 0); if (!slip) { m.path('M-6 -3Q5 1 17 -4L15 4Q5 8 -4 5Z', '#000000', 0); eyes(m, 6, 0.6, 6.4, 0.94, P, { glow: P.angry > 0.4 ? '#ffffff' : '#ffe9a0' }); } } else m.path('M-9 -4q9 6 18 0', null, 2.8, '#3f3662');
          if (P.angry > 0.3 && !slip) { const b = P.angry; al(m, 0.5, () => m.dot(16, -17, 9 * b, '#fff6d0', 0)); spark(m, 16, -17, 15 * b, '#ffffff'); } });
      }); },
    wpn: moonblade });
  A.STYLES.z15_guard = { w: { hB: [40, 2], hF: [-6, 6], wr: 0.4, lean: 0.12, sy: 0.92, sx: 1.05, head: 0.05 }, h: { hB: [56, -4], hF: [8, 6], wr: 1.2, lean: 0.3, dx: 15, sx: 1.05 }, fw: 'guard', fa: 'quake', atk: 0.6 };
  def('อัศวินสุริยุปราคา', { w: 54, h: 128, gait: 'heavy', walk: 0.9, idle: 2.2, melee: 'melee', die: 'fall', bits: GLD, moves: { shield: 'z15_guard' }, colors: { shield: '#ffd98a', whirl: '#ffb05a' }, rest: { hF: [11, 16], hB: [-6, 18], wr: 0.3 },
    draw(p, P, v) {
      // ตั้งโล่: เรียกสุริยุปราคาดวงเล็กมาบังหน้า
      const k = P.style === 'z15_guard' ? P.angry : 0, moon = (x, y) => p.at(x, y, 0.35 + 0.75 * k, q => { disc(q, 21, 0.4 * k, 10, 1); if (!q.halo) { q.dot(0, 0, 21, BLK2, 3.6).dot(-6, 6, 4, '#2f284c', 0).dot(8, -4, 3, '#2f284c', 0); al(q, 0.9, () => q.path('M-15 -7Q-12 -15 -3 -17', null, 3.4, '#5a4f88')); } });
      if (k > 0.05 && v < 0) moon(-27 + P.hB[0] * 1.3, -63 + P.hB[1] * 1.1); eclipseKnight(p, P, v); if (k > 0.05 && v > 0) moon(p.marks.handB[0] + 2, p.marks.handB[1] - 2);
    } });

  // ------------------------------------------------------------ ผู้ทอฟ้าคนสุดท้าย (เจ้าถิ่น)
  // มุก: คุณยายทอไปหลับไป แว่นไหลมาปลายจมูก ไหมพรมคือดวงจันทร์
  const SKN = '#c3bdf6', SHAWL = '#7f6fdc', GRAN = '#e9defc', CLOTH = '#1a1348';
  def('ผู้ทอฟ้าคนสุดท้าย', { w: 84, h: 142, gait: 'float', walk: 1.6, idle: 3, shade: 0.95, melee: 'spit', meleeColor: SUN, die: 'fade', bits: CREAM, glow: '#ffe9a5', colors: { thread: '#ffe9a5', meteor: '#ffd97a', hollow: '#e6c4ff' }, rest: { hF: [10, 14], hB: [-10, 14], wr: 0.5 },
    draw: stage([-136, -224, 160, 18], (p, P, v) => {
      const T = now(), R = rage(P), up = P.angry, L = P.lean, dead = P.dead || P.hurt, nod = up > 0.3 || R || dead ? 0 : 0.16 + 0.1 * sin(T * 1.6), hairC = R ? '#ffc4ee' : CREAM, tint = R ? NEB : SKYB;
      p.g.translate(0, -7 + (P.dead ? 0 : 3 * sin(T * 1.5)));
      const arm = (x0, y0, x1, y1, b, w, c, n) => { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1; p.limb(x0, y0, (x0 + x1) / 2 - dy / l * b, (y0 + y1) / 2 + dx / l * b, x1, y1, w, c); const a = Math.atan2(dy, dx); p.at(x1, y1, 1, q => { for (const f of [-0.5, 0, 0.5]) q.path(`M2 ${f * 5}L${9} ${f * 13}`, null, 6.4).path(`M2 ${f * 5}L${9} ${f * 13}`, null, 2.8, c); q.dot(0, 0, 5.6, c, 3).path('M-7 -5L-7 5', null, 6.4).path('M-7 -5L-7 5', null, 2.8, SUN); }, a); if (n) p.mark(n, x1, y1); };
      // ผมทางช้างเผือก
      const hair = () => { const w = i => 5 * sin(T * 1.7 + i), H = o => [[-10 + L * 60, -128, 24 + o], [-38 + L * 40, -122 + w(1), 32 + o], [-62 + L * 20, -92 + w(2), 34 + o], [-70, -56 + w(3), 26 + o], [-86, -26 + w(4), 13 + o * 0.6], [-98, -18 + w(5), 2]]; if (!p.halo) al(p, 0.2, () => { const q = spline(H(18), 5); p.seg(q.map(e => [e[0], e[1]]), 46, tint); }); taper(p, H(0), hairC, { n: 6, dark: mixHex(hairC, R ? '#c04ab0' : '#8a90e8', 0.55), in: q => { al(p, 0.75, () => p.seg(q.slice(2, -4).map(e => [e[0] - 2, e[1] - e[2] * 0.16]), 5, tint)); al(p, 0.7, () => p.seg(q.slice(4, -3).map(e => [e[0] + 4, e[1] + e[2] * 0.2]), 3.4, NEB)); for (let i = 3; i < q.length - 4; i += 3) spark(p, q[i][0] + (i % 2 ? 6 : -5), q[i][1] + (i % 2 ? -7 : 6), 4 + 1.6 * sin(T * 4 + i), i % 2 ? '#ffffff' : '#7a5ad8'); } }); };
      // กี่ลอยกับผ้าฟ้ากลางคืน
      const bx = -30, ex = 82, by = -60, loom = () => p.at(0, 0, 1, q => {
        const n = 9, pts = []; for (let i = 0; i <= n; i++) pts.push([bx + 7 + (ex - bx - 14) * i / n + 2.5 * sin(T * 2 + i), -3 + (i % 2 ? -10 : 3) + 2.5 * sin(T * 2.4 + i * 1.4)]); let d = `M${bx + 7} ${by}`; pts.forEach(e => { d += `L${e[0]} ${e[1]}`; }); d += `L${ex - 7} ${by}Z`;
        q.cel(d, CLOTH, { x: -5, y: -3, dark: VOID }); if (!q.halo) { const g = q.g; g.save(); g.clip(new Path2D(d)); al(q, 0.5, () => q.ell(18, -30, 50, 14, '#4a2f8a', 0, null, -0.25)); al(q, 0.4, () => q.ell(30, -34, 30, 7, NEB, 0, null, -0.25)); const S = [[-14, -46], [2, -38], [12, -48], [-12, -24], [4, -16]]; q.seg(S.slice(0, 3), 1.6, SKYB).seg(S.slice(3), 1.6, SKYB); for (const [x, y] of S) spark(q, x, y, 4.6 + 1.4 * sin(T * 3 + x), CREAM); for (let i = 0; i < 12; i++) q.dot(bx + 12 + (i * 37) % 96, by + 6 + (i * 23) % 50, 1.2, '#ffffff', 0); q.path(`M${bx + 4} ${by + 8}L${ex - 4} ${by + 8}`, null, 3, SUN); g.restore();
          // ผ้าขาดเป็นหลุมดำ
          const h = (x, y, r, k) => q.at(x, y, [1, 0.78], m => { const b = T * 2.2 + k; al(m, 0.35, () => m.dot(0, 0, r + 6, NEB, 0)); m.dot(0, 0, r + 2, EMB, 3).dot(0, 0, r, SUN, 0); m.dot(0, 0, r - 3, '#05030f', 0); for (const e of [0, 2.1, 4.2]) { m.g.beginPath(); m.g.arc(0, 0, r + 4, b + e, b + e + 1.1); m.ink(null, null, 3, '#fff3c0'); } }); h(46, -30, (R ? 17 : 11) + 2.5 * up, 0); if (R) h(4, -22, 11, 2); q.path('M58 -47l8 7M34 -46l-6 6M60 -18l9 3', null, 2.6, '#8a6ad8'); }
        // คานไม้
        for (const y of [by]) { q.path(`M${bx - 6} ${y}L${ex + 6} ${y}`, null, 14).path(`M${bx - 6} ${y}L${ex + 6} ${y}`, null, 7.6, '#9a6a3c').path(`M${bx} ${y - 2}L${ex} ${y - 2}`, null, 2.2, '#d9a86a'); for (const x of [bx - 7, ex + 7]) q.ball(x, y, 7.6, 8.6, SUN, 3.6); } });
      const hands = [[-72 + 3 * sin(T * 2), -132 + 4 * sin(T * 2.3)], [60 + 3 * sin(T * 2.2), -140 + 4 * sin(T * 1.9 + 1)]], threads = () => { if (p.halo) return; hands.forEach(([x, y], i) => { for (const k of [0, 1, 2]) { const tx = i ? 34 + k * 17 : -22 + k * 14; p.path(`M${x} ${y}Q${(x + tx) / 2 + 5 * sin(T * 3 + k)} ${(y + by) / 2 + 8} ${tx} ${by - 4}`, null, 1.7, k === 1 ? '#ffffff' : '#ffe9a5'); } }); };
      const shuttle = sin(T * 3.2) * (up > 0.3 ? 0.2 : 1), mid = [[-4 + shuttle * 10, by - 6], [44 + shuttle * 14, by - 6]];
      const X = -4 + L * 36, body = () => {
        const w = i => 3 * sin(T * 2 + i); al(p, 0.94, () => p.cel(`M${X - 27} -98Q${X} -110 ${X + 27} -98Q38 -60 ${36 + w(0)} -14Q${28} ${-2 + w(1)} ${18 + w(1)} -12Q${8} ${4 + w(2)} ${-4 + w(2)} -8Q-16 ${3 + w(3)} ${-24 + w(3)} -12Q-34 ${-2 + w(4)} ${-42 + w(4)} -14Q-42 -60 ${X - 27} -98Z`, GRAN, { x: -9, dark: '#a99be0', in: q => { for (const [x, y, r] of [[-22, -52, 3.4], [16, -44, 3], [-8, -34, 4], [6, -66, 2.8], [-28, -28, 3]]) spark(q, x, y, r * 1.5, '#ffffff'); } })); if (p.halo) p.ell(X, -56, 34, 48, GRAN);
        p.cel(`M${X - 31} -96Q${X} -112 ${X + 32} -96Q${X + 38} -84 ${X + 30} -74L${X + 21} -79L${X + 14} -68L${X + 5} -76L${X - 4} -65L${X - 12} -75L${X - 21} -67L${X - 27} -76L${X - 36} -72Q${X - 39} -86 ${X - 31} -96Z`, SHAWL, { x: -6, lw: 4 }); if (!p.halo) p.path(`M${X - 28} -88Q${X} -98 ${X + 30} -88`, null, 3, SKYB); if (v > 0) p.at(X + 4, -90, 0.24, q => q.path(STAR, SUN, 14)); };
      const head = () => p.at(X + 3 + L * 18, -108, 1, q => {
        // มวยผมกับไม้นิตติ้ง
        q.at(-9, -43, 1, k => { k.path('M-20 -16L17 13', null, 7.4).path('M-20 -16L17 13', null, 3.4, '#ff9ac0').dot(-21, -17, 4, SUN, 2.8).path('M20 -17L-16 14', null, 7.4).path('M20 -17L-16 14', null, 3.4, '#7fd4ff').dot(21, -18, 4, SUN, 2.8); k.ball(0, 0, 16, 14, hairC); if (!k.halo) k.path('M-11 2Q-6 -9 5 -7Q11 -2 5 4Q-1 6 -2 1', null, 2.8, mixHex(hairC, '#8a90e8', 0.6)); });
        if (v < 0) { q.ball(0, -16, 27, 26, hairC); if (!q.halo) { al(q, 0.8, () => q.path('M-14 -34Q-20 -16 -12 2M0 -38Q-2 -16 0 6M14 -34Q20 -16 12 2', null, 3, mixHex(hairC, '#8a90e8', 0.55))); spark(q, -8, -20, 5, '#ffffff'); spark(q, 9, -8, 4, '#7a5ad8'); } q.mark('mouth', 24, -8).mark('top', 0, -70); return; }
        q.ball(2, -14, 26, 25, SKN); q.cel('M-26 -8Q-33 -44 4 -44Q36 -42 30 -14Q24 -30 8 -31Q-10 -30 -17 -16Q-18 -4 -26 -8Z', hairC, { x: -4, dark: mixHex(hairC, '#8a90e8', 0.5), lw: 4 }); if (!q.halo) {
          q.path('M-4 -26q6 -3 11 0M14 -27q5 -2 9 1M-12 -2q2 4 1 8M27 -4q0 4 -2 7', null, 2.2, '#8f86d0'); al(q, 0.75, () => q.ell(-9, -4, 5.4, 3.6, NEB, 0).ell(25, -4, 4.4, 3.4, NEB, 0));
          const gy = up > 0.3 || R ? -16 : -10, ey = -16; if (dead) eyes(q, 9, ey, 10, 1.1, P); else if (R || up > 0.3) { for (const e of [-1, 1]) { al(q, 0.5, () => q.dot(9 + e * 11, ey, 11, R ? '#ff8ae0' : SUN, 0)); q.ell(9 + e * 11, ey, 7, 7.6, '#ffffff', 2.6).dot(10 + e * 11, ey, 3, R ? '#a0208a' : '#5a48c8', 0).path(`M${9 + e * 12 - 9} ${ey - (e < 0 ? 18 : 11)}L${9 + e * 12 + 9} ${ey - (e < 0 ? 11 : 18)}`, null, 9).path(`M${9 + e * 12 - 9} ${ey - (e < 0 ? 18 : 11)}L${9 + e * 12 + 9} ${ey - (e < 0 ? 11 : 18)}`, null, 4.6, '#fff8e0'); } } else for (const e of [-1, 1]) q.path(`M${9 + e * 10 - 6} ${ey - 1}q6 5 12 0`, null, 3.2);
          q.ball(12, -5, 5.6, 5, lite(SKN, 0.1), 2.8); for (const e of [-1, 1]) { q.dot(10 + e * 10.5, gy, 9, null, 5.8).dot(10 + e * 10.5, gy, 9, null, 2.6, SUN); al(q, 0.3, () => q.dot(10 + e * 10.5, gy, 8, '#dff4ff', 0)); } q.path(`M8 ${gy}q2 -3 4 0`, null, 3); if (R) q.path(`M16 ${gy - 6}l5 5l-3 3l5 5`, null, 1.8, '#ffffff');
          if (P.mouth > 0.15) mouth(q, 11, 4, 6, P.mouth * 0.7, { c: '#5a2a6a' }); else q.path(R ? 'M4 6q7 -6 14 -1' : 'M5 4q6 4 12 -1', null, 3);
          if (!up && !R && !dead) { const b = 3 + 3 * (0.5 + 0.5 * sin(T * 1.6)); al(q, 0.85, () => q.dot(18 + b * 0.7, -2 + b * 0.4, b, '#d6f0ff', 2.2)); } crack(q, 'M-14 -20l6 3l-4 5l6 4'); }
        q.mark('mouth', 28, 2).mark('top', 2, -70);
      }, P.head * 0.8 + nod + L * 0.3);
      // ไหมพรมดวงจันทร์
      const yarn = () => p.at(66 + 3 * sin(T * 1.3), -96 + 5 * sin(T * 1.8), 1, q => { al(q, 0.3, () => q.dot(0, 0, 21, CREAM, 0)); q.ball(0, 0, 13.5, 13, '#fff3c8', 3.6); if (!q.halo) q.path('M-10 -5Q0 -13 10 -5M-12 2Q0 -6 12 2M-9 8Q2 1 10 8M-5 -11Q-9 0 -4 11', null, 2.2, '#d9b86a'); q.path(`M6 11Q12 22 2 ${32}`, null, 1.8, '#ffe9a5'); });
      const f = [X + 24 + P.hF[0] * 1.5 + (up > 0.2 ? 6 : 0), -86 + P.hF[1] * 1.3], k = [X - 26 + P.hB[0] * 1.5, -86 + P.hB[1] * 1.3];
      const needle = () => p.at(f[0], f[1], 1, q => { q.path('M0 16L0 -52', null, 8.4).path('M0 16L0 -52', null, 4, '#f4eeff').path('M-3.4 -50L0 -66L3.4 -50Z', '#ffffff', 3).dot(0, 18, 4.8, NEB, 3); if (!q.halo) q.path(`M0 -44Q${-14 + 4 * sin(T * 3)} -30 -4 -12`, null, 1.8, '#ffe9a5'); q.mark('tip', 0, -66); }, P.wr);
      if (v > 0) {
        hair(); yarn(); arm(X - 24, -94, hands[0][0], hands[0][1], -12, 8.4, dark(SKN, 0.2)); arm(X + 22, -96, hands[1][0], hands[1][1], 14, 8.4, dark(SKN, 0.2)); arm(X - 28, -88, k[0], k[1], -9, 9.4, SKN, 'handB'); body(); head(); threads(); loom();
        arm(X - 12, -80, mid[0][0], mid[0][1], -8, 8.4, SKN); arm(X + 20, -80, mid[1][0], mid[1][1], 9, 8.4, SKN); needle(); arm(X + 27, -88, f[0], f[1], 9, 9.4, SKN, 'hand');
      } else {
        yarn(); threads(); loom(); needle(); arm(X + 27, -88, f[0], f[1], 9, 9.4, dark(SKN, 0.15), 'hand'); arm(X - 12, -80, mid[0][0], mid[0][1], -8, 8.4, dark(SKN, 0.15)); arm(X + 20, -80, mid[1][0], mid[1][1], 9, 8.4, dark(SKN, 0.15)); arm(X - 24, -94, hands[0][0], hands[0][1], -12, 8.4, SKN); arm(X + 22, -96, hands[1][0], hands[1][1], 14, 8.4, SKN); body(); arm(X - 28, -88, k[0], k[1], -9, 9.4, SKN, 'handB'); hair(); head();
      }
      if (P.style === 'thread') p.mark('tip', f[0] + 8, f[1]);
    }) });
  // กรอบภาพ สร้างโดย set5/tools/build_boxes.py ห้ามแก้มือ
  Object.assign(A.BOXES = A.BOXES || {}, {
    "เศษดาวร้องเพลง": {"idle|":[-46,-78,46,10],"walk|":[-44,-74,53,11],"hurt|":[-46,-66,38,10],"die|":[-46,-66,38,10],"wind|bite":[-46,-66,39,10],"strike|bite":[-46,-66,38,10],"recover|bite":[-46,-66,39,10],"wind|split":[-46,-66,39,10],"strike|split":[-46,-66,38,10],"recover|split":[-46,-66,39,10]},
    "หมึกอวกาศกลืนแสง": {"idle|":[-60,-101,60,33],"walk|":[-61,-100,59,34],"hurt|":[-53,-100,57,13],"die|":[-47,-100,57,13],"wind|melee":[-60,-100,60,33],"strike|melee":[-60,-100,60,33],"recover|melee":[-60,-100,60,33],"wind|curse":[-60,-100,60,33],"strike|curse":[-60,-100,68,33],"recover|curse":[-60,-100,68,33]},
    "นักดาราศาสตร์กลวง": {"idle|":[-39,-116,52,8],"walk|":[-38,-111,61,8],"hurt|":[-46,-121,52,9],"die|":[-36,-114,52,8],"wind|spit":[-40,-143,52,9],"strike|spit":[-40,-143,114,10],"recover|spit":[-38,-114,114,10],"wind|sky":[-40,-159,52,9],"strike|sky":[-40,-159,116,15],"recover|sky":[-39,-114,116,15]},
    "อัศวินสุริยุปราคา": {"idle|":[-53,-139,103,7],"walk|":[-63,-139,118,9],"hurt|":[-69,-149,103,9],"die|":[-63,-172,103,7],"wind|melee":[-83,-161,103,7],"strike|melee":[-83,-164,121,46],"recover|melee":[-58,-145,140,46],"wind|whirl":[-97,-146,103,7],"strike|whirl":[-97,-160,153,7],"recover|whirl":[-78,-145,154,7],"hold|whirl":[-79,-145,153,7],"wind|z15_guard":[-53,-145,103,7],"strike|z15_guard":[-61,-145,134,8],"recover|z15_guard":[-61,-145,136,8]}
  });
})(typeof self !== 'undefined' ? self : globalThis);
