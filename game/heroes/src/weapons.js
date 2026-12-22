// weapons.js: รูปทรงอาวุธ 30 แบบ และที่เก็บตอนไม่สู้  พอร์ตจาก pixel/knights/tools/weapons.py  ไม่แตะ DOM
// ทิศ (azimuth, elevation): az 0 = ข้างหน้า, + = ขวา  el + = ขึ้น (เกิน 90 = ข้ามหัวไปข้างหลัง)
(function () {
  const H = globalThis.AldriaHeroes, { add, sub, mul, dot, cross, unit, rz, mv, col, cols, S, C, I } = H.V3, { SKIN, STEEL, GOLD, PANTS, LEATHER, CAPE, WHITE, BLADE, GEM, WOOD } = H.MAT, Z = [0, 0, 1];
  const sph = (az, el, r) => { r = r === undefined ? 1 : r; return [C(el) * S(az) * r, C(el) * C(az) * r, S(el) * r]; };
  class Grip {                                                       // กรอบของอาวุธ: l ตามแนวด้าม, e ไปทางคม, f ขวางหน้าใบ
    constructor(M, o, d, e, x) { this.M = M; this.o = o; this.d = d; this.e = e; this.x = x; this.ax = cols(x, e, d); }
    p(l, e, f) { const { o, d, x } = this, E = this.e; e = e || 0; f = f || 0; return [o[0] + d[0] * l + E[0] * e + x[0] * f, o[1] + d[1] * l + E[1] * e + x[1] * f, o[2] + d[2] * l + E[2] * e + x[2] * f]; }
    rod(m, a, b, r0, r1, q) { this.M.cone(m, this.p(a), this.p(b), r0, r1 === undefined ? r0 : r1, q); }
    line(m, a, b, r0, r1, q) { this.M.cone(m, this.p(...a), this.p(...b), r0, r1 === undefined ? r0 : r1, q); }
    box(m, c, h, rnd) { this.M.box(m, this.p(...c), h, { ax: this.ax, rnd }); }
    ball(m, c, h, q) { this.M.ell(m, this.p(...c), h.length ? h : [h, h, h], Object.assign({ ax: this.ax }, q)); }
    blade(a, b, w, tip) { const g = this.M.grp(); this.M.box(BLADE, this.p((a + b) / 2), [0.45, w, (b - a) / 2], { ax: this.ax, rnd: 0.35, g }); this.M.cone(BLADE, this.p(b - 0.4), this.p(b + (tip || 5)), w + 0.2, 0.3, { g, flat: [this.x, 2.6] }); }
    arc(m, pts, r, flat) { const g = this.M.grp(), n = pts.length - 1; for (let i = 0; i < n; i++) this.line(m, pts[i], pts[i + 1], r[0] + (r[1] - r[0]) * i / n, r[0] + (r[1] - r[0]) * (i + 1) / n, { g, k: 0.5, flat: [this.x, flat || 2.4] }); }
  }
  const grip = (M, o, az, el, roll) => { const s = [C(az), -S(az), 0], d = sph(az, el), n = cross(s, d), c = C(roll || 0), k = S(roll || 0); return new Grip(M, o, d, add(mul(n, -c), mul(s, k)), add(mul(s, c), mul(n, k))); };
  const gripTo = (M, o, d, flat) => { d = unit(d); const x = unit(sub(flat, mul(d, dot(flat, d)))); return new Grip(M, o, d, cross(d, x), x); };

  const spear = (g, st, lo, hi) => { lo = lo === undefined ? -15 : lo; hi = hi || 30; g.rod(WOOD, lo, hi, 1.15); g.rod(GOLD, hi - 2, hi + 0.6, 1.7); g.rod(GOLD, lo - 1, lo + 1, 1.6); g.blade(hi + 1, hi + 6, 2.2, 7); g.line(CAPE, [hi - 1, 1], [hi - 7, 3.4], 1.6, 0.6); };
  const SHAPE = {
    sword(g) { g.rod(LEATHER, -3.6, 2.6, 1.15); g.ball(GOLD, [-4.6], 1.7); g.box(GOLD, [3.4], [0.9, 5, 0.8], 0.5); g.ball(GEM, [3.4], 1.5); g.blade(4, 28.4, 1.75); },
    axe(g) { g.rod(WOOD, -5, 25, 1.25); g.ball(GOLD, [-5.4], 1.6); g.box(STEEL, [20.5, 0], [1.5, 2.2, 3]); g.arc(BLADE, [[14, 7], [17.6, 8.8], [21, 9.2], [24.6, 8.6], [28, 6.6]], [1.7, 1.7]); g.box(STEEL, [20.6, 4.6], [0.6, 4, 3.4]); g.line(STEEL, [20.5, -2], [20.5, -6], 1.7, 0.4); },
    mace(g) { g.rod(LEATHER, -4, 4, 1.35); g.rod(STEEL, 4, 17, 1.2); g.ball(GOLD, [-4.6], 1.7); g.ball(STEEL, [20.5], [4.2, 4.2, 4.6]); g.ball(GOLD, [16], [2.3, 2.3, 1]); for (const [e, f] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7]]) g.line(STEEL, [20.5, e * 3.4, f * 3.4], [20.5, e * 7, f * 7], 1.7, 0.4); g.line(STEEL, [24, 0], [28.6, 0], 1.7, 0.4); },
    spear,
    gsword(g) { g.rod(LEATHER, -11, 2.6, 1.3); g.ball(GOLD, [-12], 2.1); g.box(GOLD, [4], [1.2, 7.2, 1.1], 0.6); g.ball(GEM, [4], 2.1); g.blade(5, 42, 3.4, 8); g.box(STEEL, [21], [0.95, 0.9, 15], 0.2); },
    gaxe(g) { g.rod(WOOD, -15, 33, 1.5); g.rod(GOLD, -16.4, -13.6, 2); g.box(STEEL, [27], [2, 2.6, 4]); g.line(STEEL, [32, 0], [39, 0], 1.9, 0.4); for (const s of [1, -1]) { g.box(STEEL, [27, 6 * s], [0.8, 4.4, 4.8]); g.arc(BLADE, [[16.6, 9 * s], [21, 12.4 * s], [27, 13.6 * s], [33, 12.4 * s], [37.4, 9 * s]], [2.1, 2.1]); } },
    hammer(g) { g.rod(WOOD, -15, 28, 1.6); g.rod(GOLD, -16.4, -13.6, 2.1); g.box(STEEL, [29], [5.4, 9, 5.2], 0.9); for (const s of [1, -1]) g.box(GOLD, [29, 7.6 * s], [6, 1.1, 5.8], 0.6); g.ball(GEM, [29, 0, 5.4], [1.2, 2.6, 2.6]); g.ball(GEM, [29, 0, -5.4], [1.2, 2.6, 2.6]); g.ball(GOLD, [35.6], [2.2, 2.2, 1.2]); },
    halberd(g, st) { spear(g, st, -24, 40); g.arc(BLADE, [[30, 5], [33.4, 8], [37.6, 9], [42, 7.4]], [1.9, 1.2]); g.box(STEEL, [36, 4], [0.6, 4, 2.4]); g.line(STEEL, [36, -1.4], [34, -7.6], 1.7, 0.4); },
    scythe(g) { g.rod(WOOD, -22, 36, 1.35); g.rod(GOLD, -23.4, -21, 1.9); g.rod(GOLD, 33, 37, 2); g.line(WOOD, [-7, 0], [-7, 5], 1.2); g.arc(BLADE, [[36, 1], [38.4, 9], [37.6, 17], [33.6, 24], [27, 29.4]], [3, 0.5], 2.6); g.ball(GEM, [36.6, 0.4], 2); },
    staff(g) { g.rod(WOOD, -33, 33, 1.45); for (const s of [1, -1]) { g.rod(GOLD, 26 * s, 34.6 * s, 1.95); g.rod(GEM, 22.6 * s, 24 * s, 1.9); } g.rod(LEATHER, -6, 6, 1.7); },
    twin(g) { g.rod(LEATHER, -3.4, 2.4, 1.1); g.ball(GOLD, [-4], 1.5); g.ball(GOLD, [3], [1.8, 2.8, 0.9]); g.arc(BLADE, [[3.6, 0], [11, -0.4], [18, -0.6], [24, 0], [28.6, 1.8]], [1.8, 0.5]); },
    dagger(g) { g.rod(LEATHER, -3, 2, 1.1); g.ball(GEM, [-3.6], 1.4); g.box(GOLD, [2.6], [0.8, 3, 0.7], 0.4); g.blade(3, 11, 1.45); },
    sickle(g) { g.rod(WOOD, -4, 8, 1.25); g.rod(GOLD, 7, 9.4, 1.6); g.arc(BLADE, [[9, 0.4], [15, -1.4], [20.4, 1.6], [22, 8], [19, 13.4]], [2, 0.5]); g.line(LEATHER, [-4, 0], [-6.6, 0], 1.6, 1.4); },
    knuckle(g) { g.rod(STEEL, -6.4, -1.6, 3.5, 3.9); g.rod(GOLD, -6.8, -5.4, 4); g.box(STEEL, [1.4], [3.2, 3.2, 2.7], 1); for (const e of [-2.4, 0, 2.4]) g.line(GOLD, [4, e], [6.6, e], 1.4, 0.5); g.ball(GEM, [1, 0, 3.6], [1, 1.9, 1.9]); g.ball(GEM, [1, 0, -3.6], [1, 1.9, 1.9]); },
    claw(g) { g.rod(STEEL, -6, -0.6, 3.2, 3.5); g.rod(GOLD, -0.4, 1.4, 3.6); for (const f of [-2.8, 0, 2.8]) { const q = { g: g.M.grp() }; g.line(BLADE, [1, 0, f], [9, -1, f], 1.15, 1.05, q); g.line(BLADE, [9, -1, f], [15.6, 1.4, f], 1.05, 0.3, q); } },
    bow(g, st) {
      const u = st.pull || 0, q = 1 + u * 0.012; g.rod(LEATHER, -0.6, 0.6, 1.5);
      for (const s of [1, -1]) { g.arc(WOOD, [[0.6, 0], [2.2, 7 * s], [-0.6, 14.6 * s], [-5.4 - u * 0.22, 21 * s / q]], [1.7, 1.2], 1); g.line(GOLD, [-5 - u * 0.2, 20.4 * s / q], [-7 - u * 0.22, 23.4 * s / q], 1.3, 0.5); g.line(GOLD, [1.8, 4.6 * s], [2.3, 7 * s], 1.9); g.line(WHITE, [-5.8 - u * 0.22, 21.6 * s / q], [-6 - u, 0], 0.62); }
      if (st.arrow > 0.5) { g.rod(WOOD, -6 - u, 17 - u, 0.85); g.rod(BLADE, 17 - u, 22 - u, 1.7, 0.3); g.line(GEM, [-5.4 - u, 1], [-1.6 - u, 1], 1); g.line(GEM, [-5.4 - u, -1], [-1.6 - u, -1], 1); }
    },
    xbow(g, st) {
      const k = st.cock === undefined ? 1 : st.cock, c = k * 8; g.box(WOOD, [5, 0], [1.5, 1.9, 13], 0.6); g.box(WOOD, [-10, 1.6], [1.6, 3, 3.6], 0.8); g.line(WOOD, [-1, 2], [-2.4, 5.6], 1.4); g.box(GOLD, [16.6, 0], [2.2, 2.4, 1.6], 0.5);
      for (const s of [1, -1]) { const u = { g: g.M.grp() }; g.line(STEEL, [17, -0.6, 0], [15, -0.6, 7 * s], 1.6, 1.4, u); g.line(STEEL, [15, -0.6, 7 * s], [10.6, -0.6, 13 * s], 1.4, 0.9, u); g.line(WHITE, [10.8, -1.4, 12.8 * s], [10.6 - c, -1.8, 0], 0.62); } if (k > 0.5) { g.line(WOOD, [2, -2.4], [17, -2.4], 0.9); g.line(BLADE, [17, -2.4], [22, -2.4], 1.6, 0.3); }
    },
    pistol(g) { g.line(WOOD, [-0.4, 2], [1.8, -1], 1.6, 1.7); g.box(WOOD, [4.4, -1.8], [1.3, 1.4, 4.4], 0.5); g.line(STEEL, [4, -3], [15, -3], 1.45); g.line(GOLD, [14, -3], [16, -3], 1.9); g.line(GOLD, [1.4, -3.4], [0, -5.6], 1.1, 0.8); g.ball(GEM, [3.6, -1.8], [1.9, 1.1, 1.1]); g.ball(GOLD, [-0.8, 2.8], 1.6); },
    shotgun(g, st) { const p = st.pump || 0; g.line(WOOD, [0, 1], [-11, 3.4], 2, 2.8); g.box(STEEL, [3, -0.4], [1.7, 2.3, 4.4], 0.5); g.box(GOLD, [3, -0.6], [2, 0.8, 2.6], 0.3); for (const f of [-1.35, 1.35]) g.line(STEEL, [6, -1.2, f], [28, -1.2, f], 1.5); g.box(WOOD, [14 - p, 0.8], [2.5, 1.9, 4.6], 0.7); g.box(GOLD, [27.4, -1.2], [3, 1.7, 0.8], 0.4); },
    star(g, st) {
      if (st.gone > 0.5) return; const o = 13; for (let i = 0; i < 4; i++) { const a = (st.spin || 0) + i * 90, u = C(a), v = S(a), q = { g: g.M.grp(), flat: [g.x, 2.6] }, s = [[4, 0], [11, 1.6], [18, -1.4]].map(([r, t]) => [o + u * r - v * t, v * r + u * t]); g.line(BLADE, s[0], s[1], 3.6, 2.8, q); g.line(BLADE, s[1], s[2], 2.8, 0.3, q); g.line(STEEL, [o + u * 3, v * 3], [o + u * 10, v * 10 + u * 0.8], 1.2, 0.8); }
      g.ball(GOLD, [o, 0], [1.5, 4, 4]); g.ball(GEM, [o, 0], [2.1, 2.1, 2.1]); g.rod(LEATHER, -1, 5, 1.2);
    },
    scepter(g, st) { g.rod(WOOD, -24, 24, 1.35); g.rod(GOLD, -25.4, -23, 1.9); g.rod(GOLD, 20, 25, 2); for (const s of [1, -1]) g.arc(GOLD, [[25, 2], [27.4, 6.6], [33, 8], [38.4, 5.8]].map(([a, b]) => [a, b * s]), [1.7, 0.7], 1); g.ball(GEM, [32.4], 3.9 + (st.lit || 0)); g.rod(GOLD, 37, 41, 1.2, 0.4); },
    orb(g, st) {
      const c = st.float ? add(g.p(0), mul(Z, 9)) : g.p(9.5 + (st.up || 0)), r = 5.4 + (st.lit || 0), a = st.ph === undefined ? 20 : st.ph, n = [S(a) * 0.5, C(a) * 0.5, 0.85], u = unit(cross(n, [1, 0.2, 0])), v = cross(unit(n), u), q = { g: g.M.grp() }, at = t => add(c, add(mul(u, Math.cos(t) * 9.2), mul(v, Math.sin(t) * 9.2))); g.M.ell(GEM, c, [r, r, r]);
      for (let i = 0; i < 14; i++) g.M.cone(GOLD, at(i * Math.PI / 7), at((i + 1) * Math.PI / 7), 0.95, 0.95, q); for (let i = 0; i < 3; i++) g.M.ell(WHITE, at(a * Math.PI / 180 + i * 2.1), [1.5, 1.5, 1.5]);
    },
    tome(g, st) {
      if (st.shut) { g.box(CAPE, [0], [2.2, 4.6, 6.2], 0.4); g.box(WHITE, [0.4, 0.7], [1.6, 4.4, 5.7], 0.1); g.box(GOLD, [0], [2.7, 1, 1.4], 0.3); return; }
      for (const s of [1, -1]) { const u = add(mul(g.x, C(24 * s)), mul(g.e, -S(24 * s))), n = cross(u, g.d), ax = cols(n, u, g.d), c = sub(add(g.p(1.5), mul(u, 5.4 * s)), mul(g.e, 2)), k = sub(c, mul(g.e, 1.7)); g.M.box(CAPE, c, [0.7, 5.6, 7.4], { ax, rnd: 0.3 }); g.M.box(WHITE, k, [1, 5, 6.8], { ax, rnd: 0.2 }); for (const l of [-3.6, -0.6, 2.4]) g.M.box(PANTS, add(sub(k, mul(g.e, 1.25)), mul(g.d, l)), [0.3, 3.2, 0.45], { ax, rnd: 0.1 }); }
      g.box(GOLD, [1.5, -1.6], [0.8, 1, 7.8], 0.3); const b = st.lit || 0; if (b > 0.05) { const r = (2.4 + b * 0.4) * Math.min(1, b); g.M.ell(GEM, g.p(1.5, -13 - b), [r, r, r]); g.M.cone(GEM, g.p(-3, -8), g.p(-2, -10), 1.2, 0.5); g.M.cone(GEM, g.p(6, -9), g.p(6, -11.6), 1.2, 0.5); }
    },
    lantern(g, st) {
      g.rod(WOOD, -8, 14, 1.3); g.rod(GOLD, 13, 16, 1.7); const h = st.hang || [0, 0], z = unit([h[0], h[1], -1]), t = g.p(15), a = cross(z, [0, 1, 0.01]), ax = cols(unit(a), unit(cross(a, z)), z), D = l => add(t, mul(z, l)), l = 4 + (st.lit || 0) * 0.6, M = g.M;
      M.cone(GOLD, t, D(4), 0.9, 0.9); M.ell(GOLD, D(5.4), [4.6, 4.6, 2.2], { ax }); M.ell(GEM, D(11), [l, l, 4.6], { ax }); M.box(GOLD, D(16.4), [3.6, 3.6, 0.7], { ax }); for (const q of [45, 135, 225, 315]) { const v = add(mul(unit(a), C(q) * 4.8), mul(unit(cross(a, z)), S(q) * 4.8)); M.cone(GOLD, add(D(6), v), add(D(16), v), 0.9, 0.9); }
    },
    bell(g) { g.rod(LEATHER, -3, 5, 1.2); g.ball(GOLD, [-3.8], 1.7); g.rod(GOLD, 5, 7, 2.2); g.ball(GOLD, [8.4], [3.6, 3.6, 2.6]); g.rod(GOLD, 8, 16.6, 3.4, 5.8, { clip: [0, 8.6] }); g.rod(GOLD, 15, 18, 6.2, 7.4, { clip: [0, 2.4] }); g.rod(LEATHER, 15, 18.2, 5, 5.8, { clip: [0, 2.8] }); g.ball(GEM, [18.4], 2.3); g.line(CAPE, [-3.6, 0], [-9, 3], 1.3, 0.5); g.line(CAPE, [-3.6, 0], [-10, -1.6], 1.3, 0.5); },
    lute(g) { const q = { g: g.M.grp(), k: 2 }; g.ball(WOOD, [-3, 0, 1], [3.6, 7.6, 9], q); g.ball(WOOD, [5.6, 0, 0.6], [3, 5, 6], q); g.ball(LEATHER, [0, 0, -2.2], [1.4, 2.6, 2.6]); g.box(WOOD, [19, 0, -0.8], [1, 1.4, 11], 0.4); g.box(GOLD, [31.4, 0, -0.2], [1.2, 2.6, 3], 0.5); g.box(GOLD, [-8, 0, -2.6], [0.9, 3, 0.8], 0.3); for (const e of [-3, 3]) g.line(GEM, [30, e], [33, e], 1); for (const e of [-0.8, 0.8]) g.line(WHITE, [-8, e, -3.2], [29, e * 0.7, -2.3], 0.55); },
    torch(g, st) {
      g.rod(WOOD, -6, 14, 1.4, 1.8); g.rod(STEEL, 13, 17.6, 2.8, 3.8); g.rod(GOLD, 16.6, 18.4, 4.1); if (st.out) return; const f = st.flame === undefined ? 1 : st.flame, w = (st.ph || 0) + (st.time || 0) * 9, q = { g: g.M.grp(), k: 2 }, u = unit([0, -0.35 * (st.wind || 0), 1]), c = g.p(18.4), D = l => add(c, mul(u, l)), M = g.M;
      M.ell(GEM, D(3.4 * f), [4.4 * f, 4.4 * f, 4.8 * f], q); M.cone(GEM, D(5 * f), add(D(14 * f), [Math.sin(w) * 2, 0, 0]), 3.6 * f, 0.4, q); M.cone(GEM, D(3), add(D(10 * f), [-Math.sin(w) * 4 - 2, 0, 0]), 2.6 * f, 0.3, q); M.ell(WHITE, D(3 * f), [2, 5, 2.6]);
    },
    whip(g, st) {
      g.rod(LEATHER, -5, 5, 1.5); g.ball(GOLD, [-5.6], 1.8); g.rod(GOLD, 4.6, 6, 1.9); const M = g.M;
      if (st.coil) { const at = i => { const t = i * 0.8, r = 6 - i * 0.09; return add(g.p(0, Math.cos(t) * r, i * 0.12), mul(g.d, Math.sin(t) * r)); }; for (let i = 0; i < 16; i++) M.cone(CAPE, at(i), at(i + 1), 1.3, 1.3); return; }
      const p = [g.p(5), ...(st.whip || [[0, 6, -8], [2, 10, -20], [6, 6, -34]]).map(q => add(g.o, q))], pts = [], q = { g: M.grp() };
      for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]; for (const t of [0, 0.25, 0.5, 0.75]) pts.push([0, 1, 2].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3))); }
      pts.push(p[p.length - 1]); const n = pts.length - 1; for (let i = 0; i < n; i++) M.cone(CAPE, pts[i], pts[i + 1], 1.5 - 0.6 * i / n, 1.5 - 0.6 * (i + 1) / n, q); M.ell(GEM, pts[n], [1.7, 1.7, 1.7]);
    },
    thread(g) { g.rod(STEEL, -5, -2, 3, 3.2); g.rod(GOLD, -2.2, -1, 3.4); g.ball(GEM, [1.4], [2, 2, 2]); for (const e of [-2, 2]) g.line(GOLD, [2, e], [3.6, e], 1); },
    puppet(g, st) {
      g.rod(WOOD, -8, 8, 1.2); g.line(WOOD, [0, 0, -7], [0, 0, 7], 1.2); g.ball(GOLD, [0], 1.7); if (st.bar) return; const o = add(g.o, st.doll || [0, 8, -27]), a = (st.arm === undefined ? 40 : st.arm), t = st.face || 0, X = [C(t), -S(t), 0], Y = [S(t), C(t), 0], M = g.M, j = st.leg === undefined ? 2 : st.leg, at = (x, y, z) => add(add(o, mul(X, x)), add(mul(Y, y), [0, 0, z]));
      M.cone(GEM, at(0, 0, 1), at(0, 0, 7), 3.8, 3); M.ell(SKIN, at(0, 0, 12), [3.8, 3.8, 3.8]); M.ell(STEEL, at(0, 0, 13.4), [4.3, 4.3, 3.8], { clip: [2, -0.6, 6] }); M.cone(GOLD, at(0, 0, 16.6), at(0, 0, 19.6), 1.2, 0.4); let h;
      for (const s of [1, -1]) { M.cone(WOOD, at(2 * s, 0, 0), at(2.4 * s, j * s, -7), 1.5, 1.6); h = [5.6 * s, 6 * S(a), 6 - 6 * C(a)]; M.cone(WOOD, at(3.8 * s, 0, 6), at(...h), 1.3, 1.4); M.cone(WHITE, at(...h), g.p(0, 0, 6.4 * s), 0.55, 0.55); }
      const b = a + 28.65; h[0] += 11.2; M.cone(BLADE, at(...h), at(h[0], h[1] + S(b) * 13, h[2] - C(b) * 13), 1.5, 0.4); M.cone(WHITE, at(0, 0, 15), g.p(5), 0.55, 0.55); M.cone(WHITE, at(0, -2, 3), g.p(-6), 0.55, 0.55);
    }
  };

  // ---- ที่เก็บอาวุธตอนไม่สู้: สะพายหลัง เหน็บเอว ลอย  คืนกรอบ [{ o, ax, st }] มือหลักก่อน ให้ hero.js เลื่อนอาวุธระหว่างมือกับที่เก็บได้
  const gripAt = (M, o, ax) => new Grip(M, o, col(ax, 2), col(ax, 1), col(ax, 0)), at = (o, d, flat, st) => { const g = gripTo(null, o, d, flat); return { o, ax: g.ax, st }; };
  function socket(w, s, time) {
    const { U, B, hip, f: fem } = s, how = w.carry, st = Object.assign({ time }, w.st), far = s.back || 0, up = (x, y, z) => add(hip, mv(U, [x, how === 'float' ? y : y - far, z * H.TALL])),      // far = ผมยาวหรือของบนหลังหนาแค่ไหน อาวุธสะพายทับข้างนอก
      lo = (x, y, z) => add(hip, mv(B, [x, y, z])), b = v => mv(B, v), u = v => mv(U, v);
    if (how === 'back') {
      if (w.id === 'bow') return [at(up(3, -9, 14), u([0.8, 0, 0.5]), u([0, -1, 0]), st)]; const [a, e] = H.DATA.ext[w.id]; if (w.id === 'gsword') return [at(up(8.6, -9.4, 27), u(unit([-0.5, -0.04, -0.87])), u([0, 1, 0]), st)];      // ด้ามโผล่เหนือไหล่ขวา ชักได้
      const d = u(unit([0.5, 0, 0.87])); return [at(sub(up(0, w.id === 'hammer' || w.id === 'gaxe' ? -11 : -9.6, 13), mul(d, (a + e) / 2)), d, u([0, 1, 0]), st)];
    }
    if (how === 'cross') return [1, -1].map(q => at(up(q * 9, -9 - (q > 0 ? 1.6 : 0), 25), u([-q * 0.62, 0, -0.8]), u([0, 1, 0]), st));
    if (how === 'dollback') return [at(up(0, -9, 20), u([1, 0, 0.1]), u([0, 1, 0]), Object.assign(st, { doll: u([0, -1, -16]), arm: 10, face: 180 }))];
    if (how === 'float') { const g = grip(null, add(up(15, -2, 25), [0, 0, Math.sin(time * 2.2) * 1.8]), 0, 90); return [{ o: g.o, ax: g.ax, st: Object.assign(st, { float: 1, ph: time * 160 }) }]; }
    if (how === 'hips') return [1, -1].map(q => at(lo(q * 8, 2.6, 2), b([q * 0.2, -0.5, -0.84]), b([1, 0, 0]), st));
    if (how === 'hip') return [at(lo(-7.4 * (fem ? 0.88 : 1), 1.2, 2.4), b(unit([-0.18, -0.82, -0.56])), b([1, 0, 0]), st)];
    if (how === 'beltbook') return [at(lo(-9.4, 0, -1), b([0, 0.1, 1]), b([1, 0, 0]), Object.assign(st, { shut: 1 }))];
    st.coil = st.out = 1; const d = b(unit([-0.12, -0.3, 0.95])); return [at(w.id === 'whip' ? lo(-9.4, -1, 3) : sub(lo(-9.4, -0.6, 6), mul(d, w.tip * 0.8)), d, b([1, 0, 0]), st)];
  }
  // วางอยู่บนพื้นข้างตัว (นั่งหรือล้ม)
  function ground(w, s, sit) { const [a, e] = H.DATA.ext[w.id] || [-4, w.tip], st = Object.assign({}, w.st, w.id === 'whip' ? { coil: 1 } : w.id === 'tome' ? { shut: 1 } : w.id === 'puppet' ? { bar: 1 } : w.id === 'torch' ? { out: 1 } : null), c = sit ? [19, 4, 2.2] : [27, -6, 2.2], d = unit([0.12, 1, 0]), L = [at(sub(c, mul(d, (a + e) / 2)), d, Z, st)]; if (w.ready[0].ld) L.push(at(sub(sit ? add(c, [7, 3, 0]) : [-25, 2, 2.2], mul(d, (a + e) / 2)), unit([-0.2, 1, 0]), Z, st)); return L; }
  // ฝักดาบติดเอวเสมอ
  function sheath(M, w, s) { if (w.carry !== 'hip') return; const q = socket(w, s, 0)[0], g = gripAt(M, q.o, q.ax); g.box(LEATHER, [15], [0.8, 2, 15.4], 0.5); g.box(GOLD, [0.6], [1.1, 2.4, 1], 0.4); g.box(GOLD, [10], [1, 2.25, 0.7], 0.3); g.box(GOLD, [29.6], [1.1, 2.2, 1.5], 0.5); }
  Object.assign(H, { SHAPE, socket, ground, sheath, gripAt, grip, gripTo, sph });
})();
