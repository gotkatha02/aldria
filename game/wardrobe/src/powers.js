// powers.js: พลังตำนานงอกบนชุด  POWERS[ชื่อพลังใน design/items] = { paint, ช่อง(k) }  มีพลังบนช่องไหน ของก็งอกที่ช่องนั้น (ตัวอย่าง 4 จาก 51)
// พลังโจมตีอยู่บนอาวุธและเครื่องประดับ พลังเสริมและป้องกันอยู่บนหมวก เสื้อ กางเกง โล่   เครื่องประดับงอกที่บ่าและหลัง เพราะตัวเครื่องประดับเองมองไม่เห็น
(function () {
  const { POWERS } = globalThis.AldriaGear, S = d => Math.sin(d * Math.PI / 180), C = d => Math.cos(d * Math.PI / 180), both = f => { for (const q of [1, -1]) f(q); };
  // จุดงอกตามแนวอาวุธ: f(g, ระยะตามด้าม, ข้าง 1/-1, ขนาด)   ใช้ได้กับอาวุธทั้ง 30 แบบเพราะอิงความยาวจริง (w.tip)
  const blade = (k, at, f) => { const t = Math.max(9, k.hero.w.tip), z = Math.min(1, 0.5 + t / 60); for (const { g } of k.grips) at.forEach((p, i) => f(g, t * p, i % 2 ? -1 : 1, z)); };

  POWERS['เกล็ดหิมะ'] = { paint: { A: '#bfe9f7', B: '#8fd0ee', GLOW: '#f2fdff' },
    accessory(k) { const { X, uc } = k; both(q => { for (const [x, y, z, a, l, r, m] of [[9, 0, 24, 8, 15, 3, X.A], [12, 1.6, 22.6, 34, 13, 2.8, X.B], [11, -3, 22, 60, 12, 2.6, X.A], [8.6, 3.6, 22.4, -6, 8, 2, X.B]]) uc(m, [q * x, y, z - 2], [q * (x + S(a) * l), y, z + C(a) * l], r, 0.25); }); },
    weapon(k) { blade(k, [0.42, 0.56, 0.7, 0.84], (g, l, e, z) => g.line(l > 0 && e > 0 ? k.X.A : k.X.B, [l, e * 0.6], [l + 5 * z, e * 6.4 * z], 1.9 * z, 0.2)); },
    helmet(k) { const { X, hc } = k; for (const [x, a, l] of [[-9, -34, 9], [-5, -16, 13], [0, 0, 17], [5, 16, 13], [9, 34, 9]]) hc(x ? X.B : X.A, [x, 5 - Math.abs(x) * 0.3, 25.6 - Math.abs(x) * 0.3], [x + S(a) * l, 4, 25.6 + C(a) * l], 2.4, 0.25); },
    bottom(k) { const { X, lc, V3: { add } } = k; for (const l of k.s.legs) for (let i = 0; i < 5; i++) { const t = i * 72; lc(X.A, add(l.an, [S(t) * 3, C(t) * 3, -1]), add(l.an, [S(t) * 6.4, C(t) * 6.4, 6]), 1.6, 0.2); } } };
  POWERS['เกล็ดหิมะ'].top = POWERS['เกล็ดหิมะ'].accessory;

  const cap = (k, e, c, r, m) => { const { X } = k; e(m, c, [r, r, r * 0.86], { clip: [2, -r * 0.16, r] }); e(X.GLOW, [c[0] - r * 0.3, c[1] + r * 0.62, c[2] + r * 0.5], [r * 0.2, r * 0.16, r * 0.2]); e(X.GLOW, [c[0] + r * 0.42, c[1] + r * 0.6, c[2] + r * 0.36], [r * 0.15, r * 0.12, r * 0.15]); };
  const grow = (k, c, e, list) => { for (const [x, y, z, r, h, tx, m] of list) { c(k.X.B, [x, y, z - 1], [x + tx, y, z + h], r * 0.36, r * 0.3); cap(k, e, [x + tx, y, z + h], r, k.X[m]); } };
  POWERS['เห็ดพราย'] = { paint: { A: '#b04fa0', B: '#f3e6d2', D: '#e07fc4', GLOW: '#c9ffb0' },
    accessory(k) { grow(k, k.uc, k.ue, [[-10, 1, 23, 5.6, 6, -1.6, 'A'], [-14, 1.4, 21.4, 3.6, 3.4, -2, 'D'], [-6.6, 2.4, 24, 3.2, 3.4, 0.6, 'D'], [10, 1, 23, 4.4, 5, 1.4, 'D'], [13.6, 1.8, 21, 3, 2.6, 2, 'A']]); },
    helmet(k) { grow(k, k.hc, k.he, [[3, 3, 27, 6, 6, 1.4, 'A'], [-5, 4, 26, 4, 3.6, -1, 'D']]); },
    weapon(k) { blade(k, [0.4, 0.58, 0.74], (g, l, e, z) => { g.line(k.X.B, [l, e * 0.6], [l + 0.6, e * 4.4 * z], 1.1 * z, 0.9 * z); g.ball(e > 0 ? k.X.A : k.X.D, [l + 0.7, e * 5.2 * z], [2.7 * z, 1.8 * z, 2.7 * z]); }); } };
  POWERS['เห็ดพราย'].top = POWERS['เห็ดพราย'].accessory;

  POWERS['พายุสายฟ้า'] = { paint: { A: '#dfe4f2', B: '#b9c2dd', GLOW: '#ffe34a' },
    accessory(k) { const { X, ue, uc, lc, V3: { sub, unit, add, mul } } = k, fl = { flat: k.uflat() }, z = Math.floor(k.time * 9) % 3; both(q => { for (const [x, y, h, r] of [[9.4, 0, 24, 5], [13.4, 1.6, 23.4, 3.8], [6.6, 2.4, 25, 3.4], [11, -3, 25.6, 4]]) ue(x > 12 ? X.B : X.A, [q * x, y, h], [r, r, r * 0.86]); k.path(uc, X.GLOW, [[q * 12, 4, 25], [q * (17 + z), 4.6, 31], [q * (14.6 - z), 4.6, 32], [q * (21 + z), 5, 42]], [1.2, 1.7, 1.7, 0.3], fl); const a = k.arm(q), d = unit(sub(a.ha, a.el)), pt = (t, o) => add(add(a.el, mul(d, t)), mul([q, 0.6, 0], 3 + o)); k.path(lc, X.GLOW, [pt(-3, 0.4), pt(1, 2.4), pt(2.4, 0.4), pt(7, 2.2), pt(8, 0.4), pt(12, 1.6)], [0.4, 1, 1, 1, 0.9, 0.3]); }); k.path(uc, X.GLOW, [[-1.6, 8.8, 22], [1.4, 9, 17.4], [-1, 9, 16.6], [1.8, 8.8, 10.4]], [0.6, 1.5, 1.5, 0.3], fl); },
    helmet(k) { both(q => k.path(k.hc, k.X.GLOW, [[q * 8, 6, 27], [q * 11, 5, 34], [q * 8, 5, 35], [q * 12, 4, 44]], [0.8, 1.5, 1.5, 0.3], { flat: k.hflat() })); },
    weapon(k) { const z = Math.floor(k.time * 9) % 2 ? 1 : -1, t = Math.max(9, k.hero.w.tip); for (const { g } of k.grips) { const P = [0.3, 0.45, 0.5, 0.68, 0.73, 0.95].map((p, i) => [t * p, (i % 2 ? 4.4 : 1.4) * z]); for (let i = 0; i < 5; i++) g.line(k.X.GLOW, P[i], P[i + 1], 0.9, 0.8); } } };
  POWERS['พายุสายฟ้า'].top = POWERS['พายุสายฟ้า'].accessory;

  POWERS['มังกรไพร'] = { paint: { A: '#5f9a4e', B: '#e8843a', D: '#f3e2b8' },
    accessory(k) { const { X, uc, bc } = k, mix = (a, b, t) => [0, 1, 2].map(n => a[n] + (b[n] - a[n]) * t), fl = Math.sin(k.time * 2.6) * 2; both(q => { const R = [q * 6, -7, 20], el = [q * 15, -11, 32 + fl * 0.4], tip = [[q * 21, -13, 42 + fl], [q * 31, -14, 27 + fl], [q * 27, -13, 11 + fl * 0.6]]; uc(X.A, R, el, 2, 1.8); for (const t of tip) uc(X.A, el, t, 1.7, 0.4); const g = k.M.grp(), rib = [[el, tip[0]], [el, tip[1]], [el, tip[2]], [R, [q * 11, -8, 6]]], bk = p => [p[0], p[1] - 1.7, p[2]]; for (let r = 0; r < 3; r++) for (let i = 0; i <= 5; i++) { const t = i / 5, a = mix(rib[r][0], rib[r + 1][0], t), b = mix(rib[r][1], rib[r + 1][1], t); uc(X.B, bk(a), bk(mix(a, b, 0.9 - 0.22 * Math.sin(t * Math.PI))), 2, 2.9, { g, flat: k.uflat(5) }); } });
      const w = Math.sin(k.time * 1.8) * 3; k.path(bc, X.A, [[0, -6, -2], [2, -13, -8], [8 + w * 0.3, -19, -14], [16 + w * 0.7, -21, -17], [23 + w, -19, -13]], [3.6, 3.2, 2.6, 1.8, 1]); bc(X.B, [22 + w, -19, -14], [28 + w, -17, -6], 2.8, 0.3); },
    helmet(k) { both(q => k.horn(k.hc, k.X.D, [[q * 6, 2, 26], [q * 11, -2, 32], [q * 11.4, -7, 40]], 2.9, 0.4)); },
    top(k) { for (let i = 0; i < 4; i++) k.ue(k.X.D, [0, 7.2 + (i < 2 ? 0.8 : 0), 21 - i * 3.4], [4.4 - i * 0.5, 1, 1.5]); },
    weapon(k) { blade(k, [0.36, 0.36, 0.62, 0.62], (g, l, e, z) => g.line(k.X.D, [l, e * 1], [l + 4 * z, e * 5.6 * z], 1.6 * z, 0.3)); } };
})();
