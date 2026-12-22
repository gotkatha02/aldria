// a1_kit.js — ชุดวาดเห็ดของโซน 2: หมวก ก้าน ครีบ จุด มอส   ไฟล์อื่นของโซนใช้ผ่าน AldriaWorld.Z02
//   Z.cap(p, x, y, รัศมี, สูง, สี, { kind, spots, gill, moss })   Z.stem(p, x, y, สูง, [[ระดับ 0-1, รัศมี], ...], สี) -> ผนังโค้ง F ใช้กับ W.PART ได้
(function (root) {
  const W = root.AldriaWorld, { tone, ink, ramp, fade, mix } = W, Z = W.Z02 = {}, S = Math.sin, C = Math.cos, PI = Math.PI;
  Z.CREAM = '#f2e3c8'; Z.RED = '#d95f58'; Z.ORANGE = '#e2954a'; Z.VIOLET = '#a56bd0'; Z.BLUE = '#8fe8ff'; Z.MOSS = '#6fa058'; Z.TEAL = '#2f5f5a'; Z.BARK = '#8a6248';

  // ---------------- ทรงหมวก: [รัศมี, สูง] จากขอบถึงยอด
  const PROF = Z.PROF = {
    dome: [[1, 0], [1.035, 0.14], [0.97, 0.46], [0.72, 0.79], [0.36, 0.96], [0, 1]], bun: [[0.98, 0], [1.08, 0.24], [1.02, 0.58], [0.76, 0.86], [0.36, 0.98], [0, 1]], flat: [[1, 0], [1.03, 0.2], [0.86, 0.56], [0.56, 0.8], [0.24, 0.96], [0, 1]],
    bell: [[1, 0], [0.93, 0.08], [0.76, 0.26], [0.68, 0.52], [0.54, 0.78], [0.26, 0.96], [0, 1]], witch: [[1, 0], [0.98, 0.07], [0.7, 0.24], [0.44, 0.5], [0.24, 0.76], [0.1, 0.94], [0, 1]], furl: [[0.66, 0], [0.88, 0.08], [1, 0.26], [0.86, 0.52], [0.52, 0.8], [0.2, 0.96], [0, 1]], button: [[0.9, 0], [1.08, 0.3], [1, 0.66], [0.66, 0.92], [0.3, 0.99], [0, 1]],
  };
  const rad = (P, h) => { for (let i = 0; i + 1 < P.length; i++) if (h <= P[i + 1][1]) { const t = (h - P[i][1]) / (P[i + 1][1] - P[i][1] || 1); return P[i][0] + (P[i + 1][0] - P[i][0]) * t; } return 0; };

  // ครีบใต้หมวก: วงรีที่โผล่ใต้ขอบหน้า เส้นครีบวิ่งเข้าหาก้าน   lit = มีไฟส่องจากข้างล่าง
  Z.gills = (p, x, y, R, c, o) => { o = Object.assign({ deep: 0.36, neck: 0.3 }, o); const g = p.g, D = R * o.deep, l = ink(c, 0.6), n = Math.max(9, Math.min(34, Math.round(R / 7))); p.ell(x, y, R, D, tone(c, -0.26), 5, l); g.save(); g.beginPath(); g.ellipse(x, y, R, D, 0, 0, 7); g.clip(); p.ell(x, y + D * 0.2, R * 0.97, D * 0.84, o.lit ? mix(c, o.lit, 0.45) : tone(c, -0.12), 0); for (let i = 0; i <= n; i++) { const a = PI * i / n; p.seg([[x + C(a) * R * o.neck, y + S(a) * D * o.neck - D * 0.12], [x + C(a) * R * 1.02, y + S(a) * D * 1.02]], i % 2 ? 2 : 3.2, fade(tone(c, i % 2 ? -0.34 : -0.46), 0.9)); } p.ell(x + R * 0.1, y - D * 0.18, R * (o.neck + 0.26), D * (o.neck + 0.4), fade('#2b1b4d', 0.34), 0); g.restore(); };

  Z.cap = (p, x, y, R, H, c, o) => {
    o = Object.assign({ kind: 'dome', gill: true, spots: 1, spotC: '#fff5df', under: Z.CREAM, drop: 0.2, lw: Math.max(3.6, Math.min(8, R / 16)), line: null, ribs: true }, o); o.spotC = o.spotC || '#fff5df'; const P = PROF[o.kind], T = ramp(c), l = o.line || ink(c, 0.62), g = p.g, drop = R * o.drop, D0 = 2 * drop, r = () => p.r();
    if (o.gill) Z.gills(p, x, y + R * 0.05, R * P[0][0] * 0.93, o.under, o);
    const right = P.map(q => [q[0] * R, -q[1] * H]), left = right.slice(0, -1).reverse().map(q => [-q[0], q[1]]), all = right.concat(left), d = `${W.smooth(all)}Q0 ${D0} ${right[0][0]} 0Z`, at = (a, h) => [rad(P, h) * R * S(a), -h * H + drop * C(a) * (1 - h * 0.7)];
    p.at(x, y, 1, q => {
      q.path(d, T[1], o.lw * 2, l); const cp = new Path2D(d); g.save(); g.clip(cp);
      q.at(-R * 0.09, -H * 0.03, [0.94, 0.96], z => z.path(d, T[2], 0)); q.at(-R * 0.2, -H * 0.17, [0.7, 0.8], z => z.path(d, T[3], 0)); q.ell(-R * 0.34, -H * 0.76, R * 0.27, H * 0.13, T[4], 0, null, -0.42).ell(-R * 0.55, -H * 0.5, R * 0.07, H * 0.09, fade(T[4], 0.8), 0, null, 0.3);
      // เงาม่วงไล่ไปทางขวาล่าง และแถบเงาเหนือขอบ
      q.path(`M${R * 0.5} ${-H}Q${R * 0.96} ${-H * 0.5} ${R * 0.42} ${D0}L${R * 1.4} ${D0}L${R * 1.4} ${-H}Z`, fade(T[0], 0.34), 0).path(`M${-R * 1.1} ${-H * 0.1}Q0 ${D0 - H * 0.1} ${R * 1.1} ${-H * 0.1}L${R * 1.1} ${D0}L${-R * 1.1} ${D0}Z`, fade(T[0], 0.3), 0);
      if (o.ribs) for (let i = 0; i < Math.round(R / 5); i++) { const a = -1.45 + 2.9 * (i + r() * 0.6) / Math.round(R / 5), h = 0.06 + r() * 0.15, A = at(a, 0.015), B = at(a * 0.98, h); q.seg([A, B], 2, fade(i % 3 ? T[0] : T[4], 0.5)); }
      for (let i = 0; i < R / 5; i++) { const A = at(r() * 2.8 - 1.4, r() * 0.9); q.ell(A[0], A[1], 2 + r() * 2.4, 1.4 + r() * 1.4, r() < 0.5 ? T[3] : T[1], 0); }
      if (o.paint) o.paint(q, at, R, H, T);
      // จุดนูน: เล็กลงใกล้ขอบและด้านข้าง เห็นความหนาด้านล่าง
      if (o.spots) { const s0 = (o.size || 0.155) * R, rows = o.rows || [[0.13, 6, 0.62], [0.4, 5, 1], [0.68, 3, 0.94], [0.93, 1, 0.8]]; let k = 0; for (const [h, n, z] of rows) for (let i = 0; i < n * o.spots; i++, k++) { const a = n < 2 ? -0.3 : -1.3 + 2.6 * (i + 0.5 + (r() - 0.5) * 0.5 + (k % 2) * 0.12) / Math.ceil(n * o.spots - 0.001), [sx, sy] = at(a, Math.min(0.97, h + (r() - 0.5) * 0.09)), w = s0 * z * (0.78 + r() * 0.42), rx = w * (0.4 + 0.6 * C(a)), ry = w * (0.62 + 0.2 * h), b = W.puff(sx, sy, rx, ry, p.r, { n: 7 }), e = o.spotC; g.save(); g.translate(1.5, w * 0.22); q.path(b, fade(T[0], 0.62), 0); g.restore(); q.path(b, tone(e, -0.14), Math.max(2, w * 0.1), fade(ink(c, 0.55), 0.75)); q.ell(sx - rx * 0.12, sy - ry * 0.16, rx * 0.84, ry * 0.76, e, 0).ell(sx - rx * 0.3, sy - ry * 0.4, rx * 0.36, ry * 0.26, '#ffffff', 0); } }
      g.restore();
      // ริมขอบสว่าง
      { const e = []; for (let i = 0; i <= 10; i++) { const a = -1.3 + i * 0.15, k = at(a, 0); e.push([k[0] * 0.985, k[1] - o.lw * 1.05]); } q.seg(e, Math.max(2, o.lw * 0.42), fade(T[4], 0.8)); }
    });
    if (o.moss) Z.mossOn(p, x, y, R, H, P, drop, o.moss); return { at: (a, h) => { const q = at(a, h); return [x + q[0], y + q[1]]; } };
  };
  // มอสกับหญ้าเกาะบนหมวก   k = จำนวนหย่อม
  Z.mossOn = (p, x, y, R, H, P, drop, k) => { const M = ramp('#7fb35c'); for (let i = 0; i < k; i++) { const a = [-0.95, 0.5, 1.15, -0.2][i % 4] + (p.r() - 0.5) * 0.3, h = [0.3, 0.86, 0.42, 0.95][i % 4], X = x + rad(P, h) * R * S(a), Y = y - h * H + drop * C(a) * (1 - h), w = R * (0.15 + p.r() * 0.09); p.crown([[X - w * 0.6, Y + 2, w * 0.7, w * 0.34], [X + w * 0.55, Y + 3, w * 0.66, w * 0.32], [X, Y - 3, w * 0.8, w * 0.42]], M, { leaf: 120, lw: 2.6, flat: true }); p.tuft(X - w * 0.3, Y - w * 0.18, 0.8, '#a9d17a', fade(ink(M[0], 0.5), 0.5)); if (i % 2) p.flower(X + w * 0.2, Y - w * 0.3, 1.1, '#fff6e0'); } };

  // ---------------- ก้านทรงโค้ง   Q = [[ระดับ, รัศมี], ...]   o.skirt = [ระดับ, สี] วงแหวนระบาย   o.lean = เอียงยอดไปกี่พิกเซล
  Z.stem = (p, x, y, h, Q, c, o) => {
    o = Object.assign({ lw: 7, lean: 0, fiber: 1, foot: 0.5 }, o); const T = ramp(c), l = ink(c, 0.62), g = p.g, R = t => { t = Math.max(0, Math.min(1, t)); for (let i = 0; i + 1 < Q.length; i++) if (t <= Q[i + 1][0]) { const k = (t - Q[i][0]) / (Q[i + 1][0] - Q[i][0] || 1), s = k * k * (3 - 2 * k); return Q[i][1] + (Q[i + 1][1] - Q[i][1]) * s; } return Q[Q.length - 1][1]; }, X = t => x + o.lean * t * t, N = 12, L = [], Rr = []; for (let i = 0; i <= N; i++) { const t = i / N; L.push([X(t) - R(t), y - h * t]); Rr.push([X(t) + R(t), y - h * t]); }
    const r0 = R(0), r1 = R(1), d = `${W.smooth(L)}Q${X(1)} ${y - h - r1 * 0.3} ${Rr[N][0]} ${Rr[N][1]}${W.smooth(Rr.slice().reverse()).replace(/^M[^C]*/, '')}Q${x + r0 * 0.6} ${y + r0 * o.foot} ${x} ${y + r0 * o.foot}Q${x - r0 * 0.6} ${y + r0 * o.foot} ${x - r0} ${y}Z`;
    p.path(d, T[2], o.lw * 2, l); g.save(); g.clip(new Path2D(d)); const band = (a, b, col) => p.path(`${W.smooth(L.map((q, i) => { const t = i / N; return [X(t) + R(t) * a, y - h * t + R(t) * 0.5 * Math.sqrt(1 - a * a) * (1 - t)]; }))}L${X(1) + r1 * b} ${y - h}${W.smooth(L.map((q, i) => { const t = 1 - i / N; return [X(t) + R(t) * b, y - h * t + r0 * 0.5 * (t ? 0 : 1)]; })).replace(/^M/, 'L')}Z`, col, 0);
    band(0.3, 1.05, T[1]); band(0.7, 1.05, tone(c, -0.32)); band(-1.02, -0.5, T[3]); band(-0.9, -0.76, T[4]);
    for (let i = 0; i < o.fiber * r0 / 7; i++) { const a = p.rr(-0.92, 0.92), t0 = p.rr(0, 0.8), t1 = t0 + p.rr(0.08, 0.3), V = []; for (let k = 0; k <= 4; k++) { const t = t0 + (t1 - t0) * k / 4; V.push([X(t) + R(t) * (a + S(k + i) * 0.012), y - h * t + r0 * 0.4 * Math.sqrt(1 - a * a) * (1 - t)]); } p.seg(V, 2, fade(a > 0.3 ? tone(c, -0.42) : i % 3 ? T[1] : T[4], 0.7)); }
    // เงาจากหมวกทาบลงมาบนก้าน กับมอสที่โคน
    g.fillStyle = p.grad(y - h, y - h * 0.6, fade('#2b1b4d', 0.42), fade('#2b1b4d', 0)); g.fillRect(x - r0 * 3, y - h - 40, r0 * 6, h * 0.42 + 40); g.restore();
    if (o.skirt) { const [t, sc] = o.skirt, k = R(t) * 1.02, yy = y - h * t, U = ramp(sc || tone(c, 0.12)), w = k * 1.42, n = 9; let e = `M${X(t) - k} ${yy - k * 0.14}`; const pts = []; for (let i = 0; i <= n; i++) { const a = PI - PI * i / n; pts.push([X(t) + C(a) * w, yy + S(a) * w * 0.42 + k * 0.36 + (i % 2 ? 6 : -3)]); } e += `L${pts[0]}`.replace(',', ' '); for (let i = 1; i <= n; i++) { const a = pts[i - 1], b = pts[i]; e += `Q${(a[0] + b[0]) / 2} ${Math.max(a[1], b[1]) + 7} ${b[0]} ${b[1]}`; } e += `L${X(t) + k} ${yy - k * 0.14}Q${X(t)} ${yy + k * 0.36} ${X(t) - k} ${yy - k * 0.14}Z`; p.path(e, U[2], 7, l); for (let i = 1; i < n; i++) p.seg([[X(t) + C(PI - PI * i / n) * k, yy + S(PI * i / n) * k * 0.3], [pts[i][0], pts[i][1] - 3]], 2, i < 4 ? U[4] : U[0]); }
    return { side: 'O', P: (s, z) => { const a = PI * (1 - s), t = z / h, k = R(t); return [X(t) + C(a) * k, y + S(a) * k * 0.5 - z]; }, len: r0 / 45.25 * 2.6, R, X, h };
  };
  // กองมอสกับหญ้ารอบโคน กลบรอยต่อกับพื้น
  Z.foot = (p, x, y, R, o) => { o = o || {}; const M = ramp(o.c || Z.MOSS), n = Math.max(5, Math.round(R / 13)); for (let i = 0; i <= n; i++) { const a = PI * i / n, X = x + C(a) * R * 1.03, Y = y + S(a) * R * 0.5; if (o.gap && Math.abs(X - x - (o.gap[2] || 0)) < o.gap[0]) continue; const w = 9 + p.r() * 11; p.ell(X, Y + 2, w, w * 0.5, M[1], 0).ell(X - 2, Y - 1, w * 0.8, w * 0.38, M[2 + i % 2], 0); if (i % 2) p.tuft(X, Y + 2, 0.7 + p.r() * 0.5, '#a3cc74', fade(ink(M[0], 0.5), 0.45)); else if (o.tiny !== false && p.r() < 0.55) Z.tiny(p, X, Y + 4, 0.7 + p.r() * 0.6, [Z.RED, Z.ORANGE, Z.VIOLET][i % 3]); } };
  // เห็ดจิ๋ว
  Z.tiny = (p, x, y, s, c) => { const l = ink(c, 0.6); p.path(`M${x - 3 * s} ${y}q${-0.5 * s} ${-8 * s} ${0.6 * s} ${-13 * s}l${5 * s} 0q${1.2 * s} ${6 * s} ${0.4 * s} ${13 * s}q${-3 * s} ${2 * s} ${-6 * s} 0z`, Z.CREAM, 2.6, '#6b4a4a').path(`M${x - 10 * s} ${y - 11 * s}q${s} ${-11 * s} ${10 * s} ${-11.6 * s}q${9 * s} ${0.6 * s} ${10 * s} ${11.6 * s}q${-10 * s} ${4.6 * s} ${-20 * s} 0z`, c, 3, l).path(`M${x - 7 * s} ${y - 13 * s}q${s} ${-6 * s} ${6 * s} ${-7.6 * s}q${-2 * s} ${3 * s} ${-2.6 * s} ${8 * s}z`, tone(c, 0.36), 0).ell(x + 2 * s, y - 17 * s, 1.9 * s, 1.4 * s, '#fff6e0', 0).ell(x + 5.6 * s, y - 13 * s, 1.5 * s, 1.1 * s, '#fff6e0', 0); };
  // เห็ดหิ้งเกาะข้างลำ   s = ด้าน -1 / 1
  Z.shelf = (p, x, y, w, c, s) => { const T = ramp(c), l = ink(c, 0.62), d = `M${x} ${y - w * 0.16}Q${x + s * w * 0.9} ${y - w * 0.5} ${x + s * w} ${y}Q${x + s * w * 0.6} ${y + w * 0.3} ${x} ${y + w * 0.12}Z`; p.path(`M${x} ${y + w * 0.06}Q${x + s * w * 0.7} ${y + w * 0.36} ${x + s * w * 0.98} ${y + 2}L${x} ${y}Z`, tone(Z.CREAM, -0.22), 5, l).path(d, T[2], 6, l).path(`M${x} ${y - w * 0.12}Q${x + s * w * 0.76} ${y - w * 0.42} ${x + s * w * 0.88} ${y - w * 0.06}Q${x + s * w * 0.5} ${y - w * 0.18} ${x} ${y - w * 0.02}Z`, s < 0 ? T[4] : T[3], 0).path(`M${x} ${y + w * 0.02}Q${x + s * w * 0.56} ${y + w * 0.1} ${x + s * w * 0.94} ${y - w * 0.02}`, null, 2.4, T[1]); };
  // ใบเฟิร์น: โคน (x, y) มุม a ยาว len โค้ง bend
  Z.frond = (p, x, y, a, len, c, o) => { o = o || {}; const T = ramp(c), l = fade(ink(T[0], 0.5), 0.85), bend = o.bend === undefined ? 0.7 : o.bend, dir = C(a) < 0 ? -1 : 1, q = t => [x + C(a) * len * t, y + S(a) * len * t * 0.96 + bend * len * t * t * 0.62], n = Math.max(7, Math.round(len / 8)); const up = [], dn = []; for (let i = 1; i <= n; i++) { const t = i / n, [px, py] = q(t), [bx, by] = q(t - 0.05), k = Math.atan2(py - by, px - bx), w = len * 0.24 * S(Math.min(1, t * 1.12 + 0.12) * PI * 0.92) * (o.w || 1) + 2; for (const s of [-1, 1]) { const e = k + s * 1.12, ex = px + C(e) * w, ey = py + S(e) * w * 0.8, m = k + s * 0.5; (s * dir < 0 ? up : dn).push(`M${bx} ${by}Q${px + C(m) * w * 0.7} ${py + S(m) * w * 0.55} ${ex} ${ey}Q${px + C(e) * w * 0.3} ${py + S(e) * w * 0.3 + 1} ${px} ${py}Z`); } } p.path(dn.join(''), T[1], 3.4, l).path(up.join(''), T[2], 3.4, l).path(dn.join(''), T[1], 0).path(up.join(''), o.hi || T[3], 0); const L = []; for (let i = 0; i <= 8; i++) L.push(q(i / 8)); p.seg(L, 4.4, l).seg(L, 2.4, T[4]); };
  // แสงนวลรอบของเรืองแสง (อบลงภาพ)
  Z.halo = (p, x, y, r, c, a) => { const g = p.g; g.save(); g.globalAlpha = a || 0.5; p.glowdot(x, y, r, c); g.restore(); };
  void mix;
})(typeof self !== 'undefined' ? self : this);
