// z08 a2_nature.js — หินแดงลายชั้น เสาหิน ภูเขาโต๊ะ พุ่มเซจ กระบองเพชร ปากอุโมงค์
(function (root) {
  const W = root.AldriaWorld, { tone, ink, fade, ramp } = W, Z = W.z08, { S, C } = Z;
  // แท่งหินซ้อนชั้น   L = [[กว้างล่าง, กว้างบน, สูง], ...] จากล่างขึ้นบน
  function slabs(p, x0, y0, L, c, o) {
    o = o || {}; let y = y0; const ln = ink(c, 0.62); L.forEach(([a, b, h], i) => {
      const dx = x0 + p.rr(-5, 5), j = () => p.rr(-0.08, 0.08) * a, k = tone(c, (i % 2 ? 0.1 : -0.03) + p.rr(-0.03, 0.03)), l1 = [dx - a, y], l2 = [dx - a - 3 + j(), y - h * 0.52], l3 = [dx - b, y - h], r3 = [dx + b, y - h], r2 = [dx + a + 3 + j(), y - h * 0.48], r1 = [dx + a, y], f1 = [dx + a * 0.42, y + a * 0.2], f2 = [dx - a * 0.36, y + a * 0.22], m = [dx + a * 0.2 + j(), y - h * 0.5], t1 = [dx - b * 0.36, y - h + b * 0.18], t2 = [dx + b * 0.36, y - h + b * 0.17];
      p.poly([l1, l2, l3, r3, r2, r1, f1, f2], k, 7, ln); p.poly([l1, l2, l3, t1, [dx - a * 0.42 + j(), y - h * 0.4], f2], tone(k, 0.24), 0).poly([t2, r3, r2, r1, f1, m], tone(k, -0.22), 0).poly([l2, l3, [l3[0] + b * 0.26, l3[1] + b * 0.12], [l2[0] + a * 0.16, l2[1] + 5]], tone(k, 0.46), 0);
      // ลายชั้นหินสีครีม
      if (o.band !== 0 && i % 2 === 0) { const z = 0.34 + p.r() * 0.2; p.seg([[dx - a - 1, y - h * z], [dx - a * 0.36, y - h * z + a * 0.19], [dx + a * 0.42, y - h * z + a * 0.18], [dx + a + 1, y - h * z]], 6.5, fade('#efc79a', 0.85)); }
      for (let q = 0; q < 3; q++) { const u = p.rr(-0.75, 0.75) * a, v = y - h * p.rr(0.15, 0.7) + a * 0.12; p.seg([[dx + u, v], [dx + u + p.rr(-5, 5), v + h * 0.2], [dx + u + p.rr(-7, 7), v + h * 0.34]], 2.6, tone(k, -0.36)); }
      p.path(`M${l3[0]} ${l3[1]}Q${dx} ${l3[1] - b * 0.34} ${r3[0]} ${r3[1]}L${t2[0]} ${t2[1]}L${t1[0]} ${t1[1]}Z`, i === L.length - 1 ? (o.top || '#e8b98a') : tone(k, 0.36), 4.5, ln); y -= h; }); return y;
  }
  Z.slabs = slabs;
  const big = (w, h, n0, o) => ({ n: 5, box: [-w * 1.3, -h * 1.35 - 40, w * 1.3, w * 0.42 + 20], cast: (p, x, y) => p.cast(x, y, w * 0.95, h * 0.8, 0.2), draw(p, m, n) {
    const k = 0.86 + (n % 3) * 0.12, N = n0 + n % 2, L = []; let a = w; for (let i = 0; i < N; i++) { const b = a * p.rr(0.84, 0.95), hh = h * k / N * p.rr(0.84, 1.16); L.push([a, b, hh]); a = b * p.rr(0.86, i % 2 ? 0.92 : 1.06); } if (o && o.side && n % 2 === 0) slabs(p, w * 0.72, -8, [[w * 0.42, w * 0.36, h * 0.24], [w * 0.34, w * 0.28, h * 0.2]], tone(C.red, 0.04)); const t = slabs(p, 0, 0, L, [C.red, '#bd7046', '#a95c3c'][n % 3]); if (o && o.side) slabs(p, -w * 0.66, w * 0.16, [[w * 0.4, w * 0.33, h * 0.2]], tone(C.red, 0.1)); if (n % 2) { p.r(); for (const u of [-0.4, 0.1, 0.45]) p.tuft(u * a * 0.8, t - 3, 1.3, '#a3ae7c', fade('#4a4a3a', 0.6)); } } });
  Object.assign(S, {
    mesa: big(118, 250, 4, { side: 1 }), spire: big(60, 280, 5), hoodoo: { n: 3, box: [-90, -290, 90, 40], cast: (p, x, y) => p.cast(x, y, 46, 170), draw(p, m, n) { const t = slabs(p, 0, 0, [[46, 36, 44], [32, 26, 52], [25, 22, 50 + n * 12]], C.red); slabs(p, 2, t + 4, [[50 + n * 6, 56, 26], [48, 40, 20]], tone(C.red, -0.08), { band: 0 }); } },
    rock: W.boulder({ c: '#c07a50', moss: '#a3ae7c' }), stone: W.pebble({ c: '#c98a62' }),
    bush: W.bush({ leaf: ['#93a676', '#a6b283', '#7f9a78'], w: 0.86, h: 0.74 }), scrub: W.bush({ leaf: ['#a9a873', '#b9a86a'], w: 0.7, h: 0.56, flower: ['#ffe09a', '#ffb27a'] }),
    cactus: W.cactus({ c: '#5f9a7c', flower: '#ff8fa0' }), dead: W.bare_tree({ trunk: '#8a5f52', h: 0.8 }), pine: W.pine({ leaf: ['#5f8f7a', '#6b9a7c'], trunk: '#8a5640', h: 0.92, w: 0.86 }),
    // เปลวหญ้าแห้งก้อนกลม กลิ้งมาติดมุม
    tumble: { n: 3, box: [-40, -64, 40, 16], cast: (p, x, y) => p.cast(x, y, 24, 6), draw(p) { p.dot(0, -26, 27, '#c9a066', 5, ink('#c9a066', 0.6)); for (let i = 0; i < 16; i++) { const a = p.r() * 6.28, r = p.rr(8, 25); p.path(`M${Math.cos(a) * r} ${-26 + Math.sin(a) * r}Q${p.rr(-20, 20)} ${-26 + p.rr(-20, 20)} ${Math.cos(a + 2) * r} ${-26 + Math.sin(a + 2) * r}`, null, 2.6, i % 3 ? tone('#c9a066', -0.3) : '#efd09a'); } } },
    // ปากอุโมงค์หันหาจอ กรอบอิฐ ป้ายทองเหลือง ไฟสองดวง
    portal: { light: C.fire, glowY: 110, glowR: 240, box: [-220, -350, 220, 60], cast: (p, x, y) => p.cast(x, y, 160, 60), draw(p) {
      slabs(p, -112, -14, [[96, 88, 120], [84, 72, 100]], C.red); slabs(p, 118, -14, [[90, 84, 110], [78, 60, 120]], tone(C.red, -0.06)); slabs(p, 0, -168, [[132, 118, 64], [104, 84, 46]], tone(C.red, 0.03));
      const b = C.brick, l = ink(b, 0.62); p.path('M-118 8L-118 -112Q-112 -218 0 -222Q112 -218 118 -112L118 8Z', b, 8, l); for (let i = 0; i <= 14; i++) { const a = Math.PI * i / 14, X = Math.cos(a), Y = Math.sin(a); p.seg([[-X * 82, -108 - Y * 78], [-X * 116, -110 - Y * 110]], 3.4, fade(l, 0.8)); } for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { p.seg([[s * 82, -4 - i * 18], [s * 117, -4 - i * 18]], 3, fade(l, 0.7)); } p.path('M-114 0L-114 -112Q-108 -206 -30 -217', null, 5, tone(b, 0.4));
      p.path('M-80 8L-80 -108Q-74 -184 0 -186Q74 -184 80 -108L80 8Z', '#2a1c2c', 7, l).path('M-58 8L-58 -100Q-52 -160 0 -162Q52 -160 58 -100L58 8Z', '#1d1322', 0).path('M-80 8L-46 -22L46 -22L80 8Z', '#5a3f3c', 0); for (const s of [-1, 1]) p.seg([[s * 38, 8], [s * 22, -40]], 7, '#2a1c2c').seg([[s * 38, 8], [s * 22, -40]], 3.6, C.steel);
      p.path('M-52 -236L52 -236L58 -204L-58 -204Z', C.bra, 5.5, ink(C.bra, 0.62)).path('M-46 -231L44 -231', null, 3, tone(C.bra, 0.6)); Z.gear(p, 0, -220, 13, 8, 0.2, C.ver, { th: 1, lw: 2.6, sp: 0 }); for (const s of [-1, 1]) p.seg([[s * 99, -128], [s * 99, -142]], 6, ink(C.iron, 0.4)).dot(s * 99, -120, 11, '#ffe0a0', 4, ink(C.iron, 0.4)).glowdot(s * 99, -120, 32, C.fire); } },
    // ภูเขาหินบังปลายสะพานรถไฟ ด้านในมีปากอุโมงค์มองจากข้าง   n 0 = อยู่ซ้ายของสะพาน 1 = อยู่ขวา
    butte: { n: 2, box: [-330, -480, 330, 110], cast: (p, x, y) => p.cast(x, y, 230, 170), draw(p, m, n) { const s = n ? -1 : 1; slabs(p, -s * 70, -34, [[190, 176, 90], [168, 150, 92], [140, 126, 70], [116, 96, 60]], tone(C.red, -0.05)); slabs(p, s * 128, -58, [[96, 90, 70], [86, 80, 74], [74, 58, 50]], C.red);
      const b = C.brick, l = ink(b, 0.62), x = s * 214; p.path(`M${x - s * 46} 16L${x - s * 46} -96Q${x - s * 42} -168 ${x - s * 8} -172L${x + s * 10} -170Q${x + s * 24} -150 ${x + s * 24} -96L${x + s * 24} 16Z`, b, 7, l); for (let i = 0; i < 9; i++) p.seg([[x - s * 44, 8 - i * 19], [x + s * 6, 8 - i * 19]], 3, fade(l, 0.7)); p.ell(x + s * 16, -76, 17, 92, '#2a1c2c', 6, l).ell(x + s * 16, -76, 24, 100, null, 6, tone(b, 0.22));
      slabs(p, -s * 160, 30, [[104, 96, 62], [90, 74, 50]], tone(C.red, 0.06)); slabs(p, s * 40, 44, [[84, 74, 44]], tone(C.red, 0.02)); slabs(p, s * 148, 36, [[46, 40, 26]], tone(C.red, 0.12), { band: 0 }); for (const u of [-150, -40, 60]) p.tuft(s * u, 46 - Math.abs(u) * 0.1, 1.5, '#a3ae7c', fade('#4a4a3a', 0.6)); } },
  });
  { const k = S.cactus, d = k.draw; k.draw = (p, m, n) => d(p, m, n === 1 ? 2 : n); }      // แบบที่ 1 ของชุดกลางมีดอกลอยนอกแขน
  void ramp;
})(typeof self !== 'undefined' ? self : this);
