// hit.js — ตอนโดน: แต่ละแบบมี 3 ชั้น  ground = แบนกับพื้น, things = ของตั้งพื้นที่ต้องเรียงหน้าหลังกับตัวละคร, top = ลอยเหนือทุกตัว
// ทุกภาพคิดจาก k = 0..1 กับเลขประจำชิ้น (seed) ล้วนๆ ไม่มีอนุภาคต้องจำ จึงเบาและย้อนดูได้
// h = { kind, x, y, r, angle, len, wid, half, n, spread, el, seed, t, life }   วาดหลัง scale ให้ 1 หน่วย = พิกเซลโลก  จอ = (x, y*0.5 − z)
(function (root) {
  const A = root.AldriaFoeFx, { TAU, TILT, PI, INK, HOT, EMBER, CREAM, el, cl, lerp, out, out3, io, span, back, rnd, rgba, mix, ink, poly, seg, two, dot, oval, path, at, blob, burst, starP, sprite, put, fade, flame, puff, rock, drop, shard, bubble, coin, spark, icon, onFloor } = A.K;
  const { sin, cos, max, min, abs, round, floor, hypot, pow } = Math;
  const flatly = (g, fn) => { g.save(); g.scale(1, TILT); fn(); g.restore(); };
  const near = r => r > 230 ? 300 : r > 150 ? 200 : r > 100 ? 130 : 90;

  // ---------- ชิ้นที่ใช้ร่วมกัน
  // รอยแตกบนพื้น อบไว้ต่อขนาด  hot = ร่องเรืองแสง
  const cracks = (r, v, hot) => { const R = near(r); return sprite('ck' + R + v % 3 + (hot || ''), -R, -R * TILT, R, R * TILT, g => {
    g.scale(1, TILT); const L = []; for (let i = 0; i < 8; i++) { let a = i / 8 * TAU + rnd(v, i) * 0.5, x = cos(a) * R * 0.08, y = sin(a) * R * 0.08; const P = [[x, y]], len = R * (0.62 + 0.34 * rnd(v, i + 9)); for (let j = 1; j <= 5; j++) { a += (rnd(v, i * 7 + j) - 0.5) * 0.75; x += cos(a) * len / 5; y += sin(a) * len / 5; P.push([x, y]); if (j === 2 || j === 4) { const b = a + (rnd(v, i + j) < 0.5 ? 0.8 : -0.8), q = len * 0.2; L.push([[x, y], [x + cos(b) * q, y + sin(b) * q]]); } } L.push(P); }
    const taper = (P, w, c) => { for (let i = 1; i < P.length; i++) seg(g, [P[i - 1], P[i]], max(1.4, w * (1.25 - i / P.length)), c); };
    for (const P of L) taper(P, P.length > 2 ? 13 : 7, INK); if (hot) for (const P of L) taper(P, P.length > 2 ? 6 : 3, hot);
  }); };
  // รอยไหม้
  const scorch = r => { const R = near(r); return sprite('sc' + R, -R, -R * TILT, R, R * TILT, g => { g.scale(1, TILT); poly(g, burst(0, 0, R * 0.94, 4, 17, 0.72), rgba('#2a1014', 0.5)); poly(g, burst(0, 0, R * 0.68, 8, 13, 0.7), rgba('#1c0a10', 0.55)); }); };
  // แท่งหินที่ดันขึ้นจากพื้น
  const spike = (n, v) => sprite('sk' + n + v % 3, -20, -64, 20, 10, g => { const q = el(n), S = [[[-15, 4], [-10, -26], [-1, -56], [7, -34], [15, 4]], [[-16, 4], [-12, -34], [-5, -48], [3, -60], [9, -22], [15, 4]], [[-14, 4], [-3, -44], [2, -54], [11, -30], [14, 4]]][v % 3]; poly(g, S, q.c, 5.5); g.save(); poly(g, S); g.clip(); poly(g, [[2, -70], [24, -70], [24, 10], [4, 10], [6, -20]], q.d); poly(g, [S[0], S[1], [S[1][0] + 5, S[1][1] + 4], [-8, 4]], q.l); g.restore(); });
  const wave1 = (g, h, k, c, w) => { if (k <= 0 || k >= 1) return; const r = h.r * (0.35 + 0.8 * out3(k)); flatly(g, () => { fade(g, 1 - k * k, () => { g.beginPath(); g.arc(h.x, h.y, r, 0, TAU); g.lineWidth = (w || 15) * (1 - k) + 5; g.strokeStyle = INK; g.stroke(); g.lineWidth = (w || 15) * 0.55 * (1 - k) + 2; g.strokeStyle = c; g.stroke(); }); }); };
  const flash = (g, h, k) => { if (k > 0.1 || h.flashed) return;      // วงเตือนที่เต็มแล้ววาบทั้งรูปเองอยู่แล้ว (HIT.flash)
    flatly(g, () => { g.beginPath(); g.arc(h.x, h.y, h.r * (0.8 + 2 * k), 0, TAU); g.fillStyle = rgba(CREAM, 0.95 * (1 - k * 9)); g.fill(); }); };
  // เศษกระเด็นตามแรงโน้มถ่วง  fn(g, i, หมุน, เวลา)
  function toss(g, h, k, n, o, fn) { const T = h.life * k - 0.03; if (T <= 0) return; for (let i = 0; i < n; i++) { const a = o.a0 === undefined ? i / n * TAU + rnd(h.seed, i) * 0.8 : o.a0 + (rnd(h.seed, i) - 0.5) * o.arc, v = (o.v || 230) * (0.5 + 0.7 * rnd(h.seed, i + 20)), u = (o.up || 260) * (0.6 + 0.6 * rnd(h.seed, i + 40)), z = (o.z || 0) + u * T - (o.g || 640) * T * T / 2; if (z < -6) continue; const r0 = o.r0 || 16, x = h.x + cos(a) * (r0 + v * T), y = (h.y + sin(a) * (r0 + v * T)) * TILT - z; at(g, x, y, 0, 1, 1, () => fn(g, i, T * (5 + 6 * rnd(h.seed, i + 60)) * (i % 2 ? 1 : -1), T)); } }
  const smoke = (g, x, y, k, i, c, l, s) => { const a = k < 0.12 ? k / 0.12 : 1, z = (0.45 + 0.75 * out(k)) * (k > 0.55 ? 1 - (k - 0.55) / 0.45 * 0.75 : 1) * (s || 1); fade(g, a * (k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1), () => put(g, puff(c, l, INK, i), x, y, 0, z)); };
  const thing = (L, x, y, w, h, draw) => L.push({ x, y, w, h, draw });
  // แท่งรอบขอบวง เด้งขึ้นแล้วจม
  function ring(L, h, k, n, rk, sp, tall) { for (let i = 0; i < n; i++) { const a = i / n * TAU + rnd(h.seed, i) * 0.35, d = rnd(h.seed, i + 5) * 0.08, q = span(k, d, d + 0.16), up = k < 0.55 ? back(q) : 1 - io(span(k, 0.55, 0.92)); if (up <= 0.02) continue; const x = h.x + cos(a) * h.r * rk, y = h.y + sin(a) * h.r * rk, s = (tall || 1) * (0.68 + 0.42 * rnd(h.seed, i + 30)) * cl(h.r / 140, 0.72, 1.4); thing(L, x, y, 50, 90, g => put(g, sp(i), 0, 0, cos(a) * 0.22, s, s * up)); } }

  // มงกุฎน้ำครึ่งวง a0 = PI ด้านหลัง, 0 ด้านหน้า
  function crown(g, h, a0, r, H) {
    const q = el(h.el), N = h.r > 120 ? 7 : 5, P = [], n = N * 6; for (let i = 0; i <= n; i++) { const a = a0 + i / n * PI, w = 0.5 - 0.5 * cos(i / 6 * TAU + 0.6), z = H * (0.42 + 0.58 * pow(w, 1.6) * (0.75 + 0.5 * rnd(h.seed, floor(i / 6) + (a0 ? 20 : 0)))), R = r * (1 + 0.3 * z / H); P.push([cos(a) * R, sin(a) * R * TILT - z]); }
    const B = []; for (let i = n; i >= 0; i--) { const a = a0 + i / n * PI; B.push([cos(a) * r, sin(a) * r * TILT + 4]); }
    poly(g, [...P, ...B], a0 ? mix(q.c, q.d, 0.28) : q.c, 5.5); for (let i = 0; i < N; i++) { const p = P[i * 6 + 3], b = B[n - (i * 6 + 3)]; if (p) seg(g, [[(p[0] * 2 + b[0]) / 3, (p[1] * 2 + b[1]) / 3 + 3], [(p[0] + b[0] * 3) / 4, (p[1] + b[1] * 3) / 4]], 5, a0 ? mix(q.l, q.c, 0.35) : q.l); }
  }

  const HIT = {
    // ทุบพื้น: พื้นแตก หินผุดรอบขอบ ฝุ่นฟุ้ง
    quake: { life: 1,
      ground(g, h, k) { const q = el(h.el), hot = h.el === 'ไฟ' ? '#ff8a2a' : h.el === 'ศักดิ์สิทธิ์' ? '#ffe690' : h.el === 'มืด' ? '#a878ff' : ''; fade(g, 1 - span(k, 0.6, 1), () => put(g, cracks(h.r, h.seed, hot), h.x, h.y * TILT, 0, h.r / near(h.r))); flash(g, h, k); wave1(g, h, k / 0.42, HOT, 18); wave1(g, h, (k - 0.08) / 0.5, q.c, 12); },
      things(L, h, k) { ring(L, h, k, h.r > 160 ? 13 : 9, 0.84, i => spike(h.el === 'น้ำ' ? 'ดิน' : h.el, i)); },
      top(g, h, k) { const q = el(h.el); if (k < 0.85) for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.3, r = h.r * (0.72 + 0.5 * out(k)); smoke(g, h.x + cos(a) * r, (h.y + sin(a) * r) * TILT - 10 - 34 * k, k / 0.85, i, mix(q.c, '#d8c4a4', 0.55), mix(q.l, '#fff4dc', 0.5), cl(h.r / 140, 0.7, 1.4)); } toss(g, h, k, 9, { v: h.r * 1.2, up: 330, r0: h.r * 0.62 }, (G, i, w) => put(G, rock(h.el, i), 0, 0, w, 0.7 + 0.35 * rnd(h.seed, i))); } },
    // ระเบิดการ์ตูน 3 ชั้น แล้วเป็นควัน   style: confetti | bell | gold
    boom: { life: 0.95,
      ground(g, h, k) { fade(g, 1 - span(k, 0.7, 1), () => put(g, scorch(h.r), h.x, h.y * TILT, 0, h.r / near(h.r))); flash(g, h, k); wave1(g, h, k / 0.4, HOT, 20); if (h.style === 'bell') wave1(g, h, (k - 0.12) / 0.5, '#ffe27a', 12); },
      top(g, h, k) {
        const x = h.x, y = h.y * TILT - h.r * 0.3, T = k * h.life, q = span(T, 0, 0.3), gone = span(T, 0.2, 0.44);
        for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + rnd(h.seed, i), r = h.r * (0.35 + 0.55 * out(k)), u = span(T, 0.1 + 0.05 * rnd(h.seed, i + 3), h.life); if (u > 0) smoke(g, x + cos(a) * r, y + sin(a) * r * 0.6 - 60 * u, u, i, h.style === 'gold' ? '#a88a5a' : '#6a565c', h.style === 'gold' ? '#e8cf94' : '#a8929a', h.r / 95); }
        if (gone < 1) { const R = h.r * (0.5 + 0.55 * out3(q)) * (1 - gone * 0.6); g.save(); g.globalAlpha *= 1 - gone * gone; poly(g, burst(x, y, R, h.seed, 13, 0.6, 0.82), '#cf2a1a', 8); poly(g, burst(x, y, R * 0.76, h.seed + 3, 12, 0.6, 0.82), '#ff8a26'); poly(g, burst(x, y, R * (T < 0.07 ? 0.95 : 0.46), h.seed + 7, 11, 0.6, 0.82), T < 0.07 ? '#ffffff' : '#ffe788'); g.restore(); }
        toss(g, h, k, 10, { v: h.r * 2.3, up: 330, z: 20 }, (G, i, w) => { if (h.style === 'confetti') { const c = ['#ff6a5a', '#ffd23a', '#6ac8ff', '#8ae07a', '#e8a0ff'][i % 5]; if (i < 3) { G.rotate(w * 0.4); path(G, 'M-7 -10Q9 -8 -5 -4Q9 -1 -5 3Q9 6 -6 10', null, 6); path(G, 'M-7 -10Q9 -8 -5 -4Q9 -1 -5 3Q9 6 -6 10', null, 2.8, '#d8dde8'); } else { G.rotate(w); G.scale(1, abs(cos(w * 1.7)) + 0.15); G.fillStyle = INK; G.fillRect(-7.5, -5.5, 15, 11); G.fillStyle = c; G.fillRect(-5.5, -3.5, 11, 7); } } else if (h.style === 'gold') put(G, coin(floor(w * 2)), 0, 0); else if (h.style === 'bell') put(G, spark('#ffce4e', '#fffbdc'), 0, 0, w, 0.7); else put(G, rock(i % 3 ? 'ควัน' : 'ไฟ', i), 0, 0, w, 0.6); }); } },
    // น้ำแตกเป็นมงกุฎ
    splash: { life: 0.8,
      ground(g, h, k) { const q = el(h.el); fade(g, 0.6 * (1 - span(k, 0.45, 1)), () => { blob(g, h.x, h.y * TILT, h.r * 0.8, h.r * 0.4, h.seed, 0.12, 12, 0); ink(g, q.c); }); wave1(g, h, k / 0.45, HOT, 13); wave1(g, h, (k - 0.12) / 0.6, q.l, 11); },
      things(L, h, k) { const u = span(k, 0, 0.66), H = 78 * sin(pow(u, 0.7) * PI) * cl(h.r / 105, 0.75, 1.6), r = h.r * (0.42 + 0.42 * out(u)); if (H < 4) return; thing(L, h.x, h.y - r * 0.8, r * 3, H + 60, g => { g.translate(0, r * 0.4); crown(g, h, PI, r, H); }); thing(L, h.x, h.y + r * 0.8, r * 3, H + 60, g => { g.translate(0, -r * 0.4); crown(g, h, 0, r, H); }); },
      top(g, h, k) { toss(g, h, k, 12, { v: h.r * 1.5, up: 360, r0: h.r * 0.3 }, (G, i, w, T) => put(G, drop(h.el), 0, 0, i % 2 ? 0.5 : -0.5, 0.55 + 0.4 * rnd(h.seed, i))); } },
    // ก้อนเหลวแตก
    splat: { life: 0.7,
      ground(g, h, k) { const q = el(h.el); if (h.pool) { wave1(g, h, k / 0.6, q.l, 16); wave1(g, h, (k - 0.14) / 0.6, q.l, 11); return; } fade(g, 1 - span(k, 0.55, 1), () => { const s = back(span(k, 0, 0.2)); blob(g, h.x, h.y * TILT, h.r * 0.75 * s, h.r * 0.37 * s, h.seed, 0.34, 13, 0); ink(g, q.d, 6); blob(g, h.x - 3, h.y * TILT - 2, h.r * 0.6 * s, h.r * 0.28 * s, h.seed, 0.34, 13, 0); ink(g, q.c); }); },
      top(g, h, k) { toss(g, h, k, 9, { v: h.r * 1.8, up: 280 }, (G, i, w) => put(G, bubble(h.el), 0, 0, 0, 0.5 + 0.7 * rnd(h.seed, i) * (1 - k * 0.4))); } },
    // น้ำแข็งแตกเป็นผลึก
    ice: { life: 0.95,
      ground(g, h, k) { fade(g, 1 - span(k, 0.6, 1), () => flatly(g, () => { g.save(); g.translate(h.x, h.y); for (const [w, c] of [[11, INK], [5, '#dff6ff']]) { g.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, R = h.r * out3(span(k, 0, 0.2)), p = (l, d) => [cos(a) * l - sin(a) * d, sin(a) * l + cos(a) * d]; g.moveTo(0, 0); g.lineTo(...p(R, 0)); for (const f of [0.5, 0.75]) { g.moveTo(...p(R * f, 0)); g.lineTo(...p(R * (f + 0.16), R * 0.17)); g.moveTo(...p(R * f, 0)); g.lineTo(...p(R * (f + 0.16), -R * 0.17)); } } g.lineWidth = w; g.strokeStyle = c; g.stroke(); } g.restore(); })); flash(g, h, k); wave1(g, h, k / 0.4, HOT, 14); },
      things(L, h, k) { ring(L, h, k, 7, 0.55, i => spike('น้ำแข็ง', i), 1.25); },
      top(g, h, k) { toss(g, h, k, 10, { v: h.r * 2, up: 300, z: 24 }, (G, i, w) => put(G, shard('น้ำแข็ง', i), 0, 0, w, 0.6)); if (k < 0.7) for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.2, r = h.r * (0.85 + 0.35 * k); smoke(g, h.x + cos(a) * r, (h.y + sin(a) * r) * TILT + 2 - 8 * k, k / 0.7, i, '#cfeafc', '#ffffff', 0.5); } } },
    // ดาวกระแทก
    star: { life: 0.85,
      ground(g, h, k) { const q = el(h.el || 'ศักดิ์สิทธิ์'); fade(g, 1 - span(k, 0.6, 1), () => put(g, cracks(h.r, h.seed, q.l), h.x, h.y * TILT, 0, h.r / near(h.r))); flash(g, h, k); wave1(g, h, k / 0.45, HOT, 16); wave1(g, h, (k - 0.1) / 0.5, q.l, 10); },
      top(g, h, k) { const q = el(h.el || 'ศักดิ์สิทธิ์'), x = h.x, y = h.y * TILT, u = span(k, 0, 0.4); if (u < 1) { g.save(); g.globalAlpha *= 1 - u * u; for (let i = 0; i < 7; i++) { const a = -PI / 2 + (i - 3) * 0.4, L = h.r * (0.7 + 0.8 * out3(u)) * (i % 2 ? 0.7 : 1), w = 11 * (1 - u) + 3; poly(g, [[x + cos(a + PI / 2) * w, y - 6 + sin(a + PI / 2) * w], [x + cos(a) * L, y - 6 + sin(a) * L], [x - cos(a + PI / 2) * w, y - 6 - sin(a + PI / 2) * w]], q.l, 4); } poly(g, starP(x, y - 14, h.r * (0.62 - 0.25 * u), 0.36, 4, u, 1), q.c, 6); poly(g, starP(x, y - 14, h.r * (0.34 - 0.14 * u), 0.4, 4, u, 1), '#ffffff'); g.restore(); } toss(g, h, k, 9, { v: h.r * 2, up: 320 }, (G, i, w) => i % 3 ? put(G, shard(h.el || 'ศักดิ์สิทธิ์', i), 0, 0, w, 0.55) : put(G, spark(q.c, q.l), 0, 0, w, 0.7)); } },
    // ไฟจิ้งจอก: เปลวชมพูฟ้าลุกเป็นวง
    foxfire: { life: 0.9,
      ground(g, h, k) { flash(g, h, k); wave1(g, h, k / 0.45, HOT, 14); wave1(g, h, (k - 0.1) / 0.5, '#ff9ad0', 10); fade(g, 0.5 * (1 - k), () => flatly(g, () => { g.beginPath(); g.arc(h.x, h.y, h.r * 0.8, 0, TAU); g.fillStyle = '#ff8ac8'; g.fill(); })); },
      things(L, h, k) { for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + k * 1.6, r = h.r * (i % 3 ? 0.78 : 0.3), s = back(span(k, 0, 0.18)) * (1 - io(span(k, 0.5, 1))) * (0.8 + 0.5 * rnd(h.seed, i)); if (s > 0.05) thing(L, h.x + cos(a) * r, h.y + sin(a) * r, 60, 90, g => put(g, flame(i % 2 ? 'ราคะ' : 'วิญญาณ', floor(k * 22) + i), 0, 0, 0, s)); } } },
    // ลาวาพุ่งเป็นเสา
    geyser: { life: 1.05,
      ground(g, h, k) { const f = 1 - span(k, 0.7, 1), s = back(span(k, 0, 0.14)) * (0.9 + 0.1 * f); fade(g, f, () => { blob(g, h.x, h.y * TILT, h.r * 0.9 * s, h.r * 0.45 * s, h.seed, 0.16, 13, h.t); ink(g, '#4a1410', 7); blob(g, h.x, h.y * TILT, h.r * 0.72 * s, h.r * 0.35 * s, h.seed, 0.18, 13, h.t); ink(g, '#ff5a1c'); blob(g, h.x, h.y * TILT, h.r * 0.46 * s, h.r * 0.22 * s, h.seed + 2, 0.2, 11, h.t); ink(g, '#ffd24e'); }); wave1(g, h, k / 0.4, HOT, 14); },
      things(L, h, k) { const u = k < 0.2 ? out3(k / 0.2) : k < 0.5 ? 1 : 1 - io(span(k, 0.5, 0.82)); if (u <= 0.03) return; const H = 190 * u * cl(h.r / 95, 0.8, 1.6), w = h.r * 0.36; thing(L, h.x, h.y, h.r * 2, H + 80, g => { const t = h.t * 16, b = (W, c, lw, z) => { g.beginPath(); g.moveTo(-W * 1.35, 6); g.quadraticCurveTo(-W * 0.7, -H * 0.3, -W * (0.72 + 0.1 * sin(t)), -H * z * 0.62); g.quadraticCurveTo(-W * 1.5, -H * z * 0.86, -W * 0.8, -H * z); g.quadraticCurveTo(-W * 0.2, -H * z * (1.12 + 0.03 * sin(t * 1.3)), W * 0.3, -H * z * 1.02); g.quadraticCurveTo(W * 1.55, -H * z * 0.92, W * (0.76 + 0.1 * cos(t)), -H * z * 0.6); g.quadraticCurveTo(W * 0.7, -H * 0.3, W * 1.35, 6); g.quadraticCurveTo(0, 16, -W * 1.35, 6); g.closePath(); ink(g, c, lw); }; b(w, '#e8420e', 7, 1); b(w * 0.66, '#ff9426', 0, 0.92); b(w * 0.34, '#ffe27a', 0, 0.8); }); },
      top(g, h, k) { toss(g, h, k, 12, { v: h.r * 1.6, up: 560, g: 1100, z: 30 }, (G, i, w) => put(G, drop('ไฟ'), 0, 0, 0, 0.8 + 0.5 * rnd(h.seed, i))); } },
    // กรงเล็บเงาจากพื้น
    dark: { life: 0.8,
      ground(g, h, k) { fade(g, 1 - span(k, 0.55, 1), () => { blob(g, h.x, h.y * TILT, h.r * 0.95, h.r * 0.47, h.seed, 0.2, 13, h.t * 2); ink(g, '#1c0d36', 7); blob(g, h.x, h.y * TILT, h.r * 0.66, h.r * 0.32, h.seed, 0.24, 11, h.t * 2); ink(g, '#3c2070'); }); wave1(g, h, k / 0.45, HOT, 12); wave1(g, h, (k - 0.1) / 0.5, '#c9a6ff', 9); },
      things(L, h, k) { for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + 0.3, u = k < 0.5 ? back(span(k, 0.02 * i, 0.16 + 0.02 * i)) : 1 - io(span(k, 0.5, 0.85)); if (u < 0.05) continue; const m = cos(a) > 0 ? -1 : 1, H = 74 * cl(h.r / 80, 0.8, 1.5); thing(L, h.x + cos(a) * h.r * 0.74, h.y + sin(a) * h.r * 0.74, 70, 110, g => { g.scale(m, u); path(g, 'M-13 6Q-14 -34 20 -72Q8 -30 12 6Q0 12 -13 6Z', '#4a2a90', 5.5); path(g, 'M-6 2Q-6 -28 12 -56', null, 3.6, '#b48cff'); }); } },
      top(g, h, k) { for (let i = 0; i < 5; i++) { const a = i * 1.26 + 0.4, r = h.r * (0.9 + 0.3 * k); smoke(g, h.x + cos(a) * r, (h.y + sin(a) * r) * TILT - 6 - 46 * k, k, i, '#4a3280', '#7a5ac0', 0.62); } } },
    // หมึกสาด
    inkspill: { life: 0.9,
      ground(g, h, k) { const s = back(span(k, 0, 0.16)); fade(g, 1 - span(k, 0.6, 1), () => { poly(g, burst(h.x, h.y * TILT, h.r * 1.05 * s, h.seed, 12, 0.5, 0.5), '#1d1430', 5); at(g, h.x, h.y * TILT, 0, 1, TILT, () => { g.strokeStyle = '#a99af0'; g.lineWidth = 4; g.beginPath(); for (let i = 0; i < 3; i++) { const y = (i - 1) * h.r * 0.3; g.moveTo(-h.r * 0.42, y); for (let j = 1; j <= 6; j++) g.lineTo(-h.r * 0.42 + j * h.r * 0.14, y + (j % 2 ? -7 : 7)); } g.stroke(); }); }); },
      top(g, h, k) { toss(g, h, k, 10, { v: h.r * 2, up: 320 }, (G, i) => put(G, drop('หมึก'), 0, 0, i % 2 ? 0.6 : -0.6, 0.6 + 0.6 * rnd(h.seed, i))); } },
    // คำสาปรัดเข้า: วงเวทยุบ ตากลางวงเบิก
    curse: { life: 0.85,
      ground(g, h, k) { flatly(g, () => fade(g, 1 - span(k, 0.6, 1), () => { const r = h.r * (1.15 - 0.4 * out3(span(k, 0, 0.3))); g.beginPath(); g.arc(h.x, h.y, r, 0, TAU); g.lineWidth = 12; g.strokeStyle = INK; g.stroke(); g.lineWidth = 5.5; g.strokeStyle = '#c08aff'; g.stroke(); const o = r * 0.74, w = o * 0.55 * min(1, back(span(k, 0.04, 0.3))); for (const [lw, c] of [[10, INK], [4.6, '#c08aff']]) { g.beginPath(); g.moveTo(h.x - o, h.y); g.quadraticCurveTo(h.x, h.y - w * 2, h.x + o, h.y); g.quadraticCurveTo(h.x, h.y + w * 2, h.x - o, h.y); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + 0.31; g.moveTo(h.x + cos(a) * r * 0.86, h.y + sin(a) * r * 0.86); g.lineTo(h.x + cos(a) * r * 1.16, h.y + sin(a) * r * 1.16); } g.lineWidth = lw; g.strokeStyle = c; g.stroke(); } g.beginPath(); g.arc(h.x, h.y, w * 0.62, 0, TAU); g.fillStyle = '#c08aff'; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(h.x, h.y, w * 0.26, 0, TAU); g.fillStyle = INK; g.fill(); })); },
      things(L, h, k) { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, s = back(span(k, 0, 0.2)) * (1 - io(span(k, 0.45, 0.9))); if (s > 0.05) thing(L, h.x + cos(a) * h.r * 0.95, h.y + sin(a) * h.r * 0.95, 50, 80, g => put(g, flame('มืด', floor(k * 20) + i), 0, 0, 0, s * 0.95)); } },
      top(g, h, k) { const u = span(k, 0.05, 0.3), y = h.y * TILT - 150 - 16 * k, o = sin(min(1, k * 1.25) * PI); if (o > 0.02) at(g, h.x, y, 0, 1.5, 1.5 * max(0.1, back(u)), () => fade(g, min(1, o * 2), () => { const e = icon('คำสาป'); g.drawImage(e.cv, e.x, e.y, e.w, e.h); })); } },
    // วาบทั้งพื้นที่ในเฟรมที่โดน: รูปเดียวกับวงเตือนที่เพิ่งเต็ม จึงรู้ว่าโดนตรงไหน เมื่อไร
    flash: { life: 0.17, ground(g, h, k, o) { if (!h.q) return; flatly(g, () => { g.beginPath(); A.W.shape(g, h.q, 1); g.fillStyle = rgba(CREAM, (o.calm ? 0.35 : 0.88) * (1 - k) * (1 - k)); g.fill(); }); } },
    // ฟันเป็นรูปกรวย: รอยเล็บหรือคมอาวุธกวาดจากข้างหนึ่งไปอีกข้าง
    claw: { life: 0.42,
      top(g, h, k) { const u = out3(span(k, 0, 0.45)), n = h.n || 3, tail = io(span(k, 0.35, 1)); flatly(g, () => fade(g, 1 - span(k, 0.55, 1), () => { for (let i = 0; i < n; i++) { const r = h.len * (0.97 - i * 0.235), a0 = h.angle - h.half + 2 * h.half * tail * 0.6 + i * 0.05, a1 = h.angle - h.half + 2 * h.half * u - i * 0.05; if (a1 - a0 < 0.05) continue; const w = (n > 1 ? 30 - i * 5 : 74) * cl(h.len / 240, 0.8, 1.7), c = (R, W) => { const P = [], m = 14; for (let j = 0; j <= m; j++) { const a = a0 + (a1 - a0) * j / m; P.push([h.x + cos(a) * (R + 4), h.y + sin(a) * (R + 4)]); } for (let j = m; j >= 0; j--) { const p = j / m, a = a0 + (a1 - a0) * p, q = W * pow(sin(PI * (0.06 + 0.9 * pow(p, 1.5))), 0.9); P.push([h.x + cos(a) * (R - q), h.y + sin(a) * (R - q)]); } return P; }; poly(g, c(r, w), i ? '#ff7a4a' : HOT, 8); poly(g, c(r - w * 0.12, w * 0.46), CREAM); } })); const e = el(h.el), a = h.angle - h.half + 2 * h.half * u; if (k < 0.6) for (let i = 0; i < 4; i++) { const r = h.len * (0.5 + 0.16 * i); put(g, i % 2 ? spark(e.c, e.l) : rock(h.el, i), h.x + cos(a) * r, (h.y + sin(a) * r) * TILT - 16, k * 9 + i, 0.8 * (1 - k)); } } },
    // พุ่งตามเส้น: รอยครูดกับควันไล่จากต้นไปปลาย
    dash: { life: 0.75,
      ground(g, h, k) { const f = out3(span(k, 0, 0.3)), L = h.len * f, hot = h.el === 'ไฟ'; flatly(g, () => { g.save(); g.translate(h.x, h.y); g.rotate(h.angle); fade(g, 1 - span(k, 0.5, 1), () => { for (const d of [-0.3, 0, 0.3]) { const w = h.wid * d, b = h.len * 0.55 * span(k, 0.3, 1); poly(g, [[b, w], [L * 0.5 + b * 0.5, w - 9], [L, w], [L * 0.5 + b * 0.5, w + 9]], hot ? '#ff7a26' : h.el === 'น้ำ' ? '#9fdcf6' : '#7a5236', 5); if (hot || h.el === 'น้ำ') poly(g, [[b, w], [L * 0.5 + b * 0.5, w - 4], [L * 0.96, w], [L * 0.5 + b * 0.5, w + 4]], '#ffe9b0'); } }); g.restore(); }); },
      things(L, h, k) { if (h.el !== 'ไฟ') return; const n = min(9, floor(h.len / 70)); for (let i = 0; i < n; i++) { const p = (i + 0.5) / n, u = span(k, p * 0.28, 1), s = u <= 0 ? 0 : back(span(u, 0, 0.2)) * (1 - io(span(u, 0.4, 1))); if (s > 0.05) thing(L, h.x + cos(h.angle) * h.len * p, h.y + sin(h.angle) * h.len * p, 60, 90, g => put(g, flame('ไฟ', floor(k * 18) + i), 0, 0, 0, s * 1.3)); } },
      top(g, h, k) { const n = max(4, min(10, floor(h.len / 60))), q = h.el === 'น้ำ' ? ['#a8def4', '#f0fcff'] : h.el === 'ไฟ' ? ['#6a4a4a', '#a87a6a'] : ['#cfb48e', '#fbeccc']; for (let i = 0; i < n; i++) { const p = i / (n - 1), u = span(k, p * 0.3, p * 0.3 + 0.7); if (u <= 0 || u >= 1) continue; const s = i % 2 ? 1 : -1, x = h.x + cos(h.angle) * h.len * p - sin(h.angle) * s * h.wid * (0.25 + 0.4 * u), y = h.y + sin(h.angle) * h.len * p + cos(h.angle) * s * h.wid * (0.25 + 0.4 * u); smoke(g, x, y * TILT - 12 - 26 * u, u, i, q[0], q[1], cl(h.wid / 100, 0.75, 1.4)); } } },
    // เก้าอี้โยกปลิวไปตามเส้นแล้วแตก
    chair: { life: 0.95,
      ground(g, h, k) { const f = span(k, 0, 0.34); if (f < 1) { const x = h.x + cos(h.angle) * h.len * f, y = h.y + sin(h.angle) * h.len * f; oval(g, x, y * TILT, 46, 20, 'rgba(25,12,30,.35)'); } else HIT.quake.ground(g, { x: h.x + cos(h.angle) * h.len, y: h.y + sin(h.angle) * h.len, r: 95, el: 'ดิน', seed: h.seed }, span(k, 0.34, 1)); },
      top(g, h, k) {
        const f = span(k, 0, 0.34), x = h.x + cos(h.angle) * h.len * f, y = (h.y + sin(h.angle) * h.len * f) * TILT - 60 - 40 * sin(f * PI);
        if (f < 1) { for (let i = 1; i < 4; i++) fade(g, 0.3 - 0.07 * i, () => at(g, x - cos(h.angle) * 46 * i, y - sin(h.angle) * 23 * i, (f * 11 - i * 0.6), 1.35, 1.35, chairArt)); at(g, x, y, f * 11, 1.5, 1.5, chairArt); return; }
        const e = { x: h.x + cos(h.angle) * h.len, y: h.y + sin(h.angle) * h.len, seed: h.seed, life: h.life * 0.66 }, u = span(k, 0.34, 1); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, r = 40 + 70 * out(u); smoke(g, e.x + cos(a) * r, (e.y + sin(a) * r) * TILT - 14 - 30 * u, u, i, '#cfb48e', '#fbeccc', 1); }
        toss(g, e, u, 9, { v: 260, up: 380 }, (G, i, w) => { G.rotate(w); G.fillStyle = INK; G.fillRect(-18, -6.5, 36, 13); G.fillStyle = i % 2 ? '#a5703c' : '#c98d55'; G.fillRect(-15.5, -4, 31, 8); }); } },
    // ด้ายพุ่งออกไปตึง ปลายเป็นเข็ม
    threads: { life: 0.6,
      top(g, h, k) { const f = out3(span(k, 0, 0.2)) * (1 - io(span(k, 0.65, 1))), n = h.n || 1; for (let i = 0; i < n; i++) { const a = h.angle + (i - (n - 1) / 2) * (h.spread || 0.34), L = h.len * f, x1 = h.x + cos(a) * L, y1 = (h.y + sin(a) * L) * TILT - 22, x0 = h.x, y0 = h.y * TILT - (h.z || 60), w = 7 * sin(h.t * 60 + i * 2) * (1 - k); for (const [lw, c] of [[7.5, INK], [3.4, i % 2 ? '#fff6dc' : '#ffffff']]) { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + w, x1, y1); g.lineWidth = lw; g.strokeStyle = c; g.stroke(); } const r = Math.atan2(y1 - y0, x1 - x0); at(g, x1, y1, r, 1, 1, () => { path(g, 'M-20 -4L6 -5L26 0L6 5L-20 4Z', '#dfe3ee', 4.4); path(g, 'M-12 -9L-17 0L-12 9', null, 5, HOT); }); } },
      ground(g, h, k) { if (h.pin) { const n = h.n || 1; for (let i = 0; i < n; i++) { const a = h.angle + (i - (n - 1) / 2) * (h.spread || 0.34), L = h.len * 0.5; fade(g, 1 - k, () => onFloor(g, icon('ตรึง'), h.x + cos(a) * L, h.y + sin(a) * L, 1.2)); } } } },
    // หมอกกลิ้งไปตามเส้น
    mist: { life: 0.9,
      ground(g, h, k) { const n = h.n || 1; flatly(g, () => fade(g, 0.55 * (1 - span(k, 0.4, 1)), () => { for (let i = 0; i < n; i++) { const a = h.angle + (i - (n - 1) / 2) * (h.spread || 0.34); g.save(); g.translate(h.x, h.y); g.rotate(a); g.fillStyle = '#e6e2ff'; g.fillRect(0, -h.wid / 2, h.len * out(span(k, 0, 0.55)), h.wid); g.restore(); } })); },
      top(g, h, k) { const n = h.n || 1, f = out(span(k, 0, 0.62)), W = h.wid / 84, end = 1 - span(k, 0.66, 1), L = []; for (let i = 0; i < n; i++) { const a = h.angle + (i - (n - 1) / 2) * (h.spread || 0.34), c = cos(a), s = sin(a); for (let j = 0; j < 5; j++) { const p = f - j * 0.075 * (1 - 0.4 * k); if (p < 0.02) continue; const q = j ? 2 : 3; for (let m = 0; m < q; m++) { const d = (m - (q - 1) / 2) * h.wid * (q > 2 ? 0.36 : 0.44), X = h.x + c * (h.len * p - (m === 1 && q > 2 ? 0 : 12)) - s * d, Y = h.y + s * (h.len * p - (m === 1 && q > 2 ? 0 : 12)) + c * d; L.push([X, Y, (1.02 - j * 0.15) * W * (0.6 + 0.4 * min(1, p * 3)) * (0.45 + 0.55 * end), i + j + m, j]); } } } L.sort((A, B) => A[1] - B[1]); fade(g, min(1, end * 2.4), () => { for (const [x, y, z, v, j] of L) put(g, h.el === 'น้ำ' ? puff('#5fb4e4', '#d8f4ff', INK, v) : puff(j ? '#b7b0dc' : '#cfcaee', '#ffffff', INK, v), x, y * TILT - 24 * z - 4 * sin(k * 20 + v), 0, z); }); } },
    // พ่นผงเป็นกรวย: ก้อนฟุ้งวิ่งออกจากปาก   style: sleep | spore
    gust: { life: 1.1,
      top(g, h, k) { const N = 22, c = h.style === 'sleep' ? ['#c9b8f4', '#f4eeff'] : ['#c2cf5a', '#f0f6a8']; for (let i = 0; i < N; i++) { const d = rnd(h.seed, i) * 0.16, u = 0.14 + 0.86 * span(k, d, d + 0.7); if (k < d || u >= 1) continue; const a = h.angle + (rnd(h.seed, i + 40) - 0.5) * 2 * h.half * 0.9, r = h.len * out3(u) * (0.3 + 0.7 * rnd(h.seed, i + 80)), x = h.x + cos(a) * r, y = (h.y + sin(a) * r) * TILT - (h.z || 60) * (1 - u) * (1 - u) - 12; if (h.style === 'sleep' && i % 5 === 0) fade(g, 1 - u, () => { const e = icon('หลับ'); at(g, x, y - 20 * u, 0.2, 0.9, 0.9, () => g.drawImage(e.cv, e.x, e.y, e.w, e.h)); }); else smoke(g, x, y, u, i, c[0], c[1], 0.75 + 0.5 * u); } } },
    // ลำแสงฟันกากบาท
    cross: { life: 0.7,
      ground(g, h, k) { flatly(g, () => { for (const m of [1, -1]) { g.save(); g.translate(h.x, h.y); g.rotate(h.angle + m * PI / 4); const w = h.wid * 0.5 * (1 - span(k, 0.12, 1)), L = h.len * out3(span(k, 0, 0.12)); fade(g, 1 - span(k, 0.4, 1), () => { poly(g, [[-L, 0], [0, -w - 5], [L, 0], [0, w + 5]], '#c8761a', 7); poly(g, [[-L * 0.96, 0], [0, -w * 0.75], [L * 0.96, 0], [0, w * 0.75]], '#ffd95e'); poly(g, [[-L * 0.9, 0], [0, -w * 0.36], [L * 0.9, 0], [0, w * 0.36]], '#ffffff'); }); g.restore(); } }); },
      top(g, h, k) { const C = ['ศักดิ์สิทธิ์', 'น้ำ', 'ราคะ', 'ลม']; toss(g, h, k, 14, { v: h.len * 1.1, up: 300 }, (G, i, w) => put(G, shard(C[i % 4], i), 0, 0, w, 0.75)); } },
    // แก้วแตกตามรูปที่ลอก
    glass: { life: 0.95,
      ground(g, h, k) { if (h.r) { fade(g, 1 - span(k, 0.6, 1), () => put(g, cracks(h.r, h.seed, '#b8ffd0'), h.x, h.y * TILT, 0, h.r / near(h.r))); flash(g, h, k); wave1(g, h, k / 0.42, HOT, 18); wave1(g, h, (k - 0.1) / 0.5, '#b8ffd0', 13); } else HIT.dash.ground(g, Object.assign({}, h, { el: 'น้ำ' }), k); },
      things(L, h, k) { if (h.r) ring(L, h, k, h.r > 150 ? 12 : 8, 0.7, i => A.mods.mirror(i), 1.5); },
      top(g, h, k) { const n = 20, T = k * h.life - 0.03; if (T <= 0) return; for (let i = 0; i < n; i++) { const p = rnd(h.seed, i), z = 330 * (0.5 + rnd(h.seed, i + 9)) * T - 660 * T * T / 2 + 14; if (z < -4) continue; let x, y; if (h.r) { const a = rnd(h.seed, i + 30) * TAU, r = h.r * (0.3 + 0.75 * p) * (0.7 + 0.5 * k); x = h.x + cos(a) * r; y = h.y + sin(a) * r; } else { const a = h.half && h.wid === undefined ? h.angle + (rnd(h.seed, i + 30) - 0.5) * 2 * h.half : h.angle, d = (rnd(h.seed, i + 30) - 0.5) * (h.wid || 0); x = h.x + cos(a) * h.len * p - sin(a) * d; y = h.y + sin(a) * h.len * p + cos(a) * d; } put(g, shard('ลม', i), x, y * TILT - z, k * 9 * (i % 2 ? 1 : -1), 1.25 * (1 - k * 0.5)); } } },
    // ดาวร่วงทั้งห้อง
    starfall: { life: 0.9,
      top(g, h, k, o) { const V = o.view, f = 1 - span(k, 0, 0.2); if (f > 0 && !o.calm) { g.fillStyle = rgba('#ffe08a', 0.66 * f * f); g.fillRect(V.x0, V.y0, V.x1 - V.x0, V.y1 - V.y0); } for (let i = 0; i < 16; i++) { const x = h.x + (rnd(h.seed, i) - 0.5) * 1500, y = h.y + (rnd(h.seed, i + 30) - 0.5) * 1500; if ((h.safe || []).some(s => hypot(s.x - x, s.y - y) < s.r + 60)) continue; const u = span(k, 0.03 * (i % 5), 0.03 * (i % 5) + 0.7); if (u > 0 && u < 1) HIT.star.top(g, { x, y, r: 80, el: 'ศักดิ์สิทธิ์', seed: h.seed + i, life: 0.7 }, u); } } },
    // ประตูเรียกพวก
    portal: { life: 0.9,
      ground(g, h, k) { flatly(g, () => fade(g, 1 - span(k, 0.6, 1), () => { const r = h.r * back(span(k, 0, 0.25)); g.beginPath(); g.arc(h.x, h.y, r, 0, TAU); g.fillStyle = '#2b1440'; g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke(); g.lineWidth = 5.5; g.strokeStyle = HOT; g.stroke(); g.setLineDash([16, 12]); g.lineDashOffset = -h.t * 90; g.beginPath(); g.arc(h.x, h.y, r * 0.7, 0, TAU); g.lineWidth = 5; g.strokeStyle = '#ffd08a'; g.stroke(); g.setLineDash([]); })); },
      top(g, h, k) { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, r = h.r * (0.4 + 0.7 * out(k)); smoke(g, h.x + cos(a) * r, (h.y + sin(a) * r) * TILT - 16 - 46 * k, k, i, '#a88ad0', '#e6d6ff', 0.8); } } },
    // ฮีลของศัตรู: บวกเขียวลอย (ไม่ใช่อันตราย จึงไม่มีแดง)
    heal: { life: 0.9,
      ground(g, h, k) { wave1(g, h, k, '#9ff0a0', 12); },
      top(g, h, k) { const e = icon('บวก'); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, r = h.r * 0.6; fade(g, sin(k * PI), () => at(g, h.x + cos(a) * r, (h.y + sin(a) * r) * TILT - 20 - 100 * k - 14 * (i % 3), 0, 0.7, 0.7, () => g.drawImage(e.cv, e.x, e.y, e.w, e.h))); } } },
    // โฉบ: ขนกระจาย
    feathers: { life: 0.7,
      top(g, h, k) { const u = span(k, 0, 0.35), x = h.x, y = h.y * TILT - 50; if (u < 1) fade(g, 1 - u, () => { for (const d of [-1, 0, 1]) { g.beginPath(); g.moveTo(x - 46, y - 34 + d * 16); g.quadraticCurveTo(x + 6, y - 20 + d * 16, x + 44, y + 30 + d * 16); g.lineWidth = 12 * (1 - u) + 4; g.strokeStyle = INK; g.stroke(); g.lineWidth = 6 * (1 - u) + 1.5; g.strokeStyle = d ? HOT : CREAM; g.stroke(); } }); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, r = 20 + 60 * out(k), X = x + cos(a) * r + 10 * sin(k * 9 + i), Y = y + sin(a) * r * 0.6 + 50 * k * k; fade(g, 1 - k * k, () => at(g, X, Y, a + k * 3, 1, 1, () => { path(g, 'M0 -13Q8 -4 0 14Q-8 -4 0 -13Z', i % 2 ? '#4a4468' : '#6a6490', 3.4); path(g, 'M0 -9L0 12', null, 1.8, '#a8a2cc'); })); } } },
    // ตัวแตกเป็นสองก้อน
    split: { life: 0.6,
      ground(g, h, k) { HIT.splat.ground(g, { x: h.x, y: h.y, r: h.r, el: h.el, seed: h.seed }, k); },
      top(g, h, k) { const q = el(h.el), f = min(1, k * 1.6); for (const s of [-1, 1]) { const x = h.x + s * h.r * 1.5 * f, y = h.y * TILT - 80 * sin(f * PI) - 10; if (f < 1) { at(g, x, y, s * f * 5, 1 + 0.2 * sin(k * 40), 1 - 0.2 * sin(k * 40), () => { dot(g, 0, 0, h.r * 0.42, q.c, 5); dot(g, -4, -5, h.r * 0.16, q.l); }); } } toss(g, h, k, 7, { v: 170, up: 240 }, (G, i) => put(G, drop(h.el), 0, 0, 0, 0.7)); } },
    // หมุนรอบตัว: คมสามเส้นกวาดรอบวง ฝุ่นไล่ตาม
    spin: { life: 0.5,
      ground(g, h, k) { wave1(g, h, k / 0.7, HOT, 9); },
      top(g, h, k) { const q = el(h.el), w = k * 5.4 + h.seed; flatly(g, () => fade(g, 1 - span(k, 0.6, 1), () => { for (let i = 0; i < 3; i++) { const a1 = w + i * TAU / 3, L = 1.5 * min(1, k * 5), P = [], m = 12; for (let j = 0; j <= m; j++) { const a = a1 - L * (1 - j / m); P.push([h.x + cos(a) * h.r, h.y + sin(a) * h.r]); } for (let j = m; j >= 0; j--) { const p = j / m, a = a1 - L * (1 - p), R = h.r * (1 - 0.24 * pow(p, 1.3)); P.push([h.x + cos(a) * R, h.y + sin(a) * R]); } poly(g, P, i ? '#ff7a4a' : HOT, 8); g.beginPath(); g.arc(h.x, h.y, h.r * 0.94, a1 - L * 0.7, a1 - 0.06); g.lineWidth = h.r * 0.07; g.strokeStyle = CREAM; g.stroke(); } })); for (let i = 0; i < 6; i++) { const a = w - 0.5 + i * TAU / 6, r = h.r * (0.95 + 0.2 * k); smoke(g, h.x + cos(a) * r, (h.y + sin(a) * r) * TILT - 8 - 16 * k, k, i, mix(q.c, '#d8c4a4', 0.6), '#fff4dc', 0.55); } } },
    // ฝุ่นสปอร์ฟุ้งออกรอบจุด
    cloud: { life: 1,
      top(g, h, k) { const N = 13; for (let i = 0; i < N; i++) { const a = i * 2.4 + h.seed, r = h.r * (0.2 + 0.8 * out(k)) * (0.35 + 0.65 * rnd(h.seed, i)), u = span(k, 0.02 * i, 0.55 + 0.03 * i); if (u > 0 && u < 1) smoke(g, h.x + cos(a) * r, (h.y + sin(a) * r) * TILT - 18 - 34 * u, u, i, '#b3bb5a', '#eef0b0', 0.95); } } },
    // โล่แตกกระแทกออก: คลื่นแผ่นหกเหลี่ยม แล้วพื้นแตกตามธาตุ
    shieldburst: { life: 0.9,
      ground(g, h, k) { HIT.quake.ground(g, h, k); }, things(L, h, k) { HIT.quake.things(L, h, k); },
      top(g, h, k) { const n = 9; for (let i = 0; i < n; i++) { const a = i / n * TAU, r = h.r * (0.35 + 1.0 * out3(k)), P = []; for (let j = 0; j < 6; j++) { const b = j * PI / 3 + k * 6 + i; P.push([h.x + cos(a) * r + cos(b) * 17 * (1 - k * 0.5), (h.y + sin(a) * r) * TILT - 38 * (1 - k * k) + sin(b) * 17 * (1 - k * 0.5)]); } fade(g, 1 - k * k, () => poly(g, P, i % 2 ? '#8fe4ff' : '#e8fbff', 5)); } } },
    // จบเพลงเสน่ห์: หัวใจแตกกระจาย
    hearts: { life: 0.8,
      ground(g, h, k) { flash(g, h, k); wave1(g, h, k / 0.5, HOT, 12); wave1(g, h, (k - 0.1) / 0.5, '#ff9ad0', 12); },
      top(g, h, k) { const e = icon('หัวใจ'); toss(g, h, k, 11, { v: h.r * 2.2, up: 330, z: 40 }, (G, i, w) => { G.rotate(w * 0.3); const z = 0.8 + 0.5 * rnd(h.seed, i); G.scale(z, z); G.drawImage(e.cv, e.x, e.y, e.w, e.h); }); } },
    // ลูกยิงแตก
    pop: { life: 0.34,
      top(g, h, k) { const q = el(h.el), y = h.y * TILT - (h.z || 40); fade(g, 1 - k * k, () => { poly(g, burst(h.x, y, h.r * (0.8 + 0.9 * out3(k)), h.seed, 8, 0.42), k < 0.25 ? CREAM : HOT, 4.4); poly(g, burst(h.x, y, h.r * (0.5 + 0.4 * k), h.seed + 1, 8, 0.5), q.l); }); toss(g, Object.assign({}, h), k, 5, { v: 130, up: 150, z: h.z || 40 }, (G, i, w) => dot(G, 0, 0, 4.5 * (1 - k), q.c, 2.6)); } },
    // กระสุนลูกซอง/ปากกระบอก
    muzzle: { life: 0.22, top(g, h, k) { const x = h.x + cos(h.angle) * 26, y = (h.y + sin(h.angle) * 26) * TILT - (h.z || 60); fade(g, 1 - k, () => { poly(g, burst(x, y, 40 * (0.6 + 0.6 * out3(k)), h.seed, 8, 0.4), '#ffb03a', 4.6); poly(g, burst(x, y, 22, h.seed + 2, 7, 0.45), '#ffffff'); }); } },
  };
  // เก้าอี้โยกของหมี
  function chairArt(g) { for (const [w, c] of [[9, INK], [4.6, '#c98d55']]) { path(g, 'M-26 20Q0 34 28 16', null, w, c); path(g, 'M-16 22L-22 -34M14 22L6 -10M-20 -8L10 -8M10 -8L12 22', null, w, c); path(g, 'M-20 -22L4 -26M-21 -32L4 -36M4 -36L6 -10', null, w, c); } path(g, 'M-20 -11L12 -11L13 -5L-19 -5Z', '#e2b47c', 3.6); }

  Object.assign(A, { HIT, art: { flatly, cracks, scorch, spike, wave1, flash, toss, smoke, thing, ring, near } });
})(typeof self !== 'undefined' ? self : globalThis);
