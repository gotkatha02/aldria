// model.js: คน ชุด ผม ปั้นจากรูปทรงง่ายๆ (วงรี กรวยมน กล่อง) บนโครงกระดูกเล็กๆ  พอร์ตจาก pixel/knights/tools/model.py
// แกนตัวละคร: x = ขวามือตัวละคร, y = ข้างหน้า, z = ขึ้น  ไม่แตะ DOM รันใน node ได้
(function () {
  const H = globalThis.AldriaHeroes = globalThis.AldriaHeroes || {}, S = d => Math.sin(d * Math.PI / 180), C = d => Math.cos(d * Math.PI / 180);
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = a => Math.hypot(a[0], a[1], a[2]), unit = a => mul(a, 1 / (len(a) + 1e-9)), mix = (a, b, t) => a + (b - a) * t, mix3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
  // เมทริกซ์ 3×3 เรียงตามแถว
  const rx = d => { const c = C(d), s = S(d); return [1, 0, 0, 0, c, -s, 0, s, c]; }, ry = d => { const c = C(d), s = S(d); return [c, 0, s, 0, 1, 0, -s, 0, c]; }, rz = d => { const c = C(d), s = S(d); return [c, -s, 0, s, c, 0, 0, 0, 1]; }, I = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const mv = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]], mm = (a, b) => { const o = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o.push(a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]); return o; };
  const col = (m, i) => [m[i], m[3 + i], m[6 + i]], cols = (a, b, c) => [a[0], b[0], c[0], a[1], b[1], c[1], a[2], b[2], c[2]];
  const SKIN = 0, HAIR = 2, CLOTH = 3, STEEL = 4, GOLD = 5, PANTS = 6, LEATHER = 7, CAPE = 8, WHITE = 9, BLADE = 10, GEM = 11, GLOVE = 12, WOOD = 13, EYE = 18, SHINE = 19, BLUSH = 20;
  const HEAD = 0.76, SLIM = 0.9, TALL = 1.12;                       // ขนาดหัว ความเรียวหน้า ความยาวลำตัว
  const HIPZ = { m: 41.2, f: 40.4 };

  // ที่เก็บรูปทรงของหนึ่งเฟรม ช่องละ 32 ตัวเลข (รูปแบบเดียวกับ ink.c)
  class Model {
    constructor() { this.b = new Float32Array(32 * 320); this.reset(0); }
    reset(face, fall, roll) {
      this.n = 0; this.g = 0; this.head = false; this.R = [C(face), S(face), 0, -S(face), C(face), 0, 0, 0, 1]; this.F = null; this.up = [0, 0, 0];
      if (fall) { this.F = rx(-fall); this.up = [0, Math.abs(S(fall)) * 40, Math.max(0, S(Math.abs(fall))) * 5]; }
      if (roll) { const c = [0, 4, 19]; this.F = rx(-roll); this.up = add(sub(c, mv(this.F, c)), [0, 0, 7 * Math.abs(S(roll / 2))]); }              // กลิ้งรอบกลางตัว
      return this;
    }
    w(p) { return mv(this.R, this.F ? mv(this.F, p) : p); }
    pt(p) { return mv(this.R, this.F ? add(mv(this.F, p), this.up) : p); }
    grp() { return ++this.g; }
    slot(t, m, g, k) { if (this.n >= 320) this.n = 319; const o = this.n++ * 32, b = this.b; b.fill(0, o, o + 32); b[o] = t; b[o + 1] = m; b[o + 2] = g || this.grp(); b[o + 3] = k || 0; b[o + 24] = -1; return o; }
    bound(o, c, r) { const p = this.pt(c), b = this.b; b[o + 28] = p[0]; b[o + 29] = p[1]; b[o + 30] = p[2]; b[o + 31] = r; }
    cone(m, a, b, r1, r2, q) {
      q = q || {}; let k = q.k || 0; if (this.head) { r1 *= HEAD; r2 *= HEAD; k *= HEAD; } const o = this.slot(0, m, q.g, k), f = this.b, A = this.pt(a), B = this.pt(b); f[o + 4] = A[0]; f[o + 5] = A[1]; f[o + 6] = A[2]; f[o + 7] = B[0]; f[o + 8] = B[1]; f[o + 9] = B[2]; f[o + 10] = r1; f[o + 11] = r2;
      if (q.flat) { const n = this.w(unit(q.flat[0])); f[o + 12] = n[0]; f[o + 13] = n[1]; f[o + 14] = n[2]; f[o + 15] = q.flat[1]; } if (q.clip) { f[o + 24] = 0; f[o + 25] = q.clip[0]; f[o + 26] = q.clip[1]; }
      this.bound(o, mul(add(a, b), 0.5), len(sub(a, b)) / 2 + Math.max(r1, r2) + 1);
    }
    solid(t, m, c, h, q, rnd) {
      let k = q.k || 0, clip = q.clip; const ax = q.ax || I; if (this.head) { h = [h[0] * HEAD * SLIM, h[1] * HEAD, h[2] * HEAD]; rnd *= HEAD; k *= HEAD; clip = clip && [clip[0], clip[1] * HEAD, clip[2] * HEAD]; }
      const o = this.slot(t, m, q.g, k), f = this.b, p = this.pt(c); f[o + 4] = p[0]; f[o + 5] = p[1]; f[o + 6] = p[2]; for (let i = 0; i < 3; i++) { const a = this.w(col(ax, i)); f[o + 7 + i * 3] = a[0]; f[o + 8 + i * 3] = a[1]; f[o + 9 + i * 3] = a[2]; f[o + 16 + i] = h[i]; } f[o + 19] = rnd;
      if (clip) { f[o + 24] = clip[0]; f[o + 25] = clip[1]; f[o + 26] = clip[2]; } this.bound(o, c, (t === 1 ? Math.max(h[0], h[1], h[2]) : len(h) + rnd) + 1);
    }
    ell(m, c, h, q) { this.solid(1, m, c, h, q || {}, 0); }
    box(m, c, h, q) { q = q || {}; this.solid(2, m, c, h, q, q.rnd === undefined ? 0.4 : q.rnd); }
  }

  const aim = (sw, ab) => [S(ab), S(sw) * C(ab), -C(sw) * C(ab)];   // ทิศแขนขา: แกว่งไปข้างหน้าจากห้อยตรง แล้วกางออกข้าง
  function reach(sj, to, sgn, U) {                                   // งอศอกให้มือไปถึงจุด
    const a = 11, b = 10.6, d = sub(to, sj); let L = len(d); const u = mul(d, 1 / (L + 1e-9)); L = Math.min(Math.max(L, 4), a + b - 0.15); const po = mv(U, [sgn * 0.9, -0.5, -0.85]), n = unit(sub(po, mul(u, dot(po, u)))), c = (a * a + L * L - b * b) / (2 * a * L);
    return [add(add(sj, mul(u, a * c)), mul(n, a * Math.sqrt(Math.max(0, 1 - c * c)))), add(sj, mul(u, L))];
  }

  // หากระดูกทั้งตัวจากท่า P (ยังไม่สร้างรูปทรง จึงเรียกถี่ๆ ได้)
  function solve(P, sex) {
    const f = sex === 'f', hip = [P.x, P.y, HIPZ[sex] + P.z], B = rz(P.yaw), T = mm(mm(B, rx(-P.lean)), ry(P.side)), U = mm(T, rz(P.tw)), s = { P, sex, f, hip, B, T, U, sx: f ? 0.88 : 1, sy: f ? 0.9 : 1, legs: [], hands: {}, arms: [] };
    s.at = (x, y, z, A) => add(hip, mv(A || T, [x, y, z * (A === B ? 1 : TALL)]));
    for (const [sgn, key] of [[1, 'rl'], [-1, 'll']]) {
      const [x, y, h, tp, out] = P[key], hj = add(hip, mv(B, [sgn * 3.9, 0, -1])), th = 18.8, sh = 18; let an = [x * sgn, y, 3.4 + h]; const F = mm(B, rz(-sgn * out)), v = P.sit ? (sgn > 0 ? [0.2, 0.2, 1] : [-1, 0.5, 0.12]) : [0, 1, 0], fw = mv(F, P.sit && P.sit < 1 ? mix3([0, 1, 0], v, P.sit) : v); let d = sub(an, hj), L = len(d);
      if (L > th + sh - 0.05) { an = add(hj, mul(d, (th + sh - 0.05) / L)); d = sub(an, hj); L = th + sh - 0.05; } if (L < 6) L = 6;
      const ca = Math.max(-1, Math.min(1, (th * th + L * L - sh * sh) / (2 * th * L))), u = unit(d), n = unit(sub(fw, mul(u, dot(fw, u)))), kn = add(add(hj, mul(u, th * ca)), mul(n, th * Math.sqrt(Math.max(0, 1 - ca * ca)))); s.legs.push({ hj, kn, an, F, tp, n });
    }
    const order = P.main === 'l' ? [-1, 1] : [1, -1]; for (const sgn of order) { const n = sgn > 0 ? 'r' : 'l', sj = s.at(sgn * (f ? 6.9 : 8.3), 0, 20.4, U), [el, ha] = P.arm(n, sj, sgn, s); s.hands[n] = [ha, unit(sub(ha, el))]; s.arms.push({ sgn, sj, el, ha }); }
    s.neck = s.at(0, 0.7, 25.4, U); s.H = mm(mm(rz(P.yaw + P.hy), rx(-P.hp)), ry(P.hr)); return s;
  }
  const armAngles = (P, n, sj, sgn, U) => { const a = aim(...P[n + 'a']), b = aim(...P[n + 'f']); a[0] *= sgn; b[0] *= sgn; const el = add(sj, mul(mv(U, a), 11)); return [el, add(el, mul(mv(U, b), 10.6))]; };

  function body(M, s) {
    const { P, f, at, B, T, U, sx, sy } = s, G = s.gear || {}, top = G.top, low = G.bottom; M.head = false;
    for (const { hj, kn, an, F, tp, n } of s.legs) {
      const A = mm(F, rx(tp)), sd = unit(sub(an, kn)), on = (a, l) => add(a, mul(sd, l)), foot = m => { M.cone(m, add(an, mv(A, [0, -1.6, -1.2])), add(an, mv(A, [0, 5, -1.3])), 2.5, 2.2); M.box(LEATHER, add(an, mv(A, [0, 1.9, -3.2])), [2.2, 4.8, 0.35], { ax: A, rnd: 0.3 }); };
      const kz = mul(unit(sub(sd, unit(sub(hj, kn)))), -1), ky = unit(sub(n, mul(kz, dot(n, kz)))), knee = cols(cross(ky, kz), ky, kz), g = M.grp();
      if (low === 'samurai') {                                       // กางเกงฮากามะบาน สนับแข้ง ถุงเท้าขาว
        M.cone(CAPE, hj, kn, 4.8, 4.9, { g, k: 1.5 }); M.cone(CAPE, kn, on(kn, 9), 4.9, 5.4, { g, k: 1.5, clip: [-9, 9.4] }); M.cone(PANTS, on(kn, 6), an, 2.7, 2.5); M.cone(STEEL, on(kn, 10), on(an, -1.4), 3.1, 2.8); M.cone(GOLD, on(kn, 13), on(kn, 13.6), 3.3, 3.3); foot(WHITE);
      } else if (low === 'cowboy') {                                 // ยีนส์ หนังกันขา บูตมีเดือย
        M.cone(PANTS, hj, kn, 4.2, 3.2, { g, k: 1.5 }); M.cone(PANTS, kn, an, 3.2, 2.8, { g, k: 1.5 }); const q = { g: M.grp(), k: 1 }, o = mul(n, 0.9); M.cone(WOOD, add(add(hj, mul(sub(kn, hj), 0.35)), o), add(kn, o), 4.2, 3.7, q); M.cone(WOOD, add(kn, o), add(on(kn, 7), o), 3.7, 3.9, q); M.cone(LEATHER, on(kn, 8), on(an, -0.4), 3.5, 2.8); M.cone(GOLD, on(kn, 8), on(kn, 8.6), 3.8, 3.8); foot(LEATHER); M.ell(GOLD, add(an, mv(A, [0, -4.6, -0.6])), [0.7, 1.5, 1.5], { ax: A });
      } else {
        const k = low === 'knight' ? 1.14 : 1; M.cone(PANTS, hj, kn, 4.3 * (f ? 0.95 : 1), 3.1, { g, k: 1.5 }); M.cone(PANTS, kn, an, 3.1, 2.6, { g, k: 1.5 }); M.cone(STEEL, on(kn, 2.6), on(an, -0.2), (f ? 3.2 : 3.5) * k, (f ? 2.6 : 2.9) * k); M.cone(GOLD, on(kn, 2.2), on(kn, 3.3), (f ? 3.5 : 3.8) * k, (f ? 3.4 : 3.7) * k); foot(STEEL); M.ell(STEEL, add(kn, mul(ky, 1.1)), [3.2 * k, 2.7 * k, 3.3 * k], { ax: knee });
        if (low === 'knight') { const u = unit(sub(kn, hj)); M.cone(STEEL, add(hj, mul(u, 5)), add(kn, mul(u, -3)), 4.7, 3.9); M.cone(GOLD, add(kn, mul(ky, 3)), add(kn, mul(ky, 7)), 1.7, 0.4); }
      }
    }
    const st = Math.abs(P.rl[1] - P.ll[1]) * 0.22; M.ell(PANTS, at(0, 0, 0, B), [7 * sx + 0.2, 5.2, 5], { ax: B });
    const sitting = P.sit > 0.5, fl = f ? 1.13 : 1, tuck = (P.tuck || 0) * 7;
    if (sitting) M.ell(low === 'samurai' ? CAPE : low === 'cowboy' ? PANTS : CLOTH, at(0, 2, 0, B), [8.8 * sx, 8.4, 6], { ax: B });
    else if (low === 'cowboy') M.ell(PANTS, at(0, 0, 0.6, B), [8 * sx * fl + 0.2, 6.2 + (f ? 0.8 : 0), 6], { ax: B });
    else if (low === 'samurai') {                                    // แผ่นเกราะรอบเอว ห้อยแยกชิ้น
      M.ell(CAPE, at(0, 0, 0, B), [8.6 * sx * fl, 7 + st * 0.6, 8], { ax: B, clip: [2, -6, 4] }); for (const a of [-118, -62, -20, 20, 62, 118]) { const o = mm(B, rz(-a)), y = 7.2 + st * 0.5; for (const [z, m] of [[-2.2, CLOTH], [-5.4, CLOTH], [-8, GOLD]]) M.box(m, add(s.hip, mv(mm(o, rx(10)), [0, y * (Math.abs(a) > 90 ? 0.92 : 1), z + tuck * 0.8])), [2.7 * sx, 0.55, m === GOLD ? 0.5 : 1.7], { ax: mm(o, rx(10)), rnd: 0.4 }); }
    } else {
      const z = f ? -11.6 : -13.4, k = low === 'knight', m = k ? STEEL : CLOTH; M.ell(m, at(0, 0, 1, B), [8.5 * sx * fl + 0.3, 6.9 + st + (f ? 1 : 0), 15], { clip: [2, z + tuck + (k ? 5 : 0), 3], ax: B }); M.ell(k ? GOLD : f ? WHITE : GOLD, at(0, 0, 1, B), [8.8 * sx * fl + 0.3, 7.2 + st + (f ? 1 : 0), 15.2], { ax: B, clip: [2, z + tuck - 0.5 + (k ? 5 : 0), z + tuck + 1.2 + (k ? 5 : 0)] });
      if (k) M.ell(CLOTH, at(0, 0, 1, B), [8.1 * sx * fl, 6.6 + st + (f ? 1 : 0), 14.6], { clip: [2, z + tuck, z + tuck + 6], ax: B }); if (!P.tuck) M.box(WHITE, at(0, 6 + st + (k ? 0.8 : 0), -4.2, B), [2.5, 0.7, 8.4], { ax: mm(B, rx(7 + st)), rnd: 0.3 });
    }
    M.ell(top === 'samurai' ? CAPE : CLOTH, at(0, 0, 7.4), [6.1 * sx, 4.6 * sy, 8], { ax: T }); const by = 6.1 * sy + st * 0.4, belt = [7.6 * sx, by, 6];
    if (low === 'samurai') { M.ell(WHITE, at(0, 0, 3.4), [belt[0], belt[1], 6], { ax: T, clip: [2, -1.9, 1.9] }); M.box(WHITE, at(0, -by, 3.4), [3.4, 1, 1.5], { ax: T, rnd: 0.6 }); } else { M.ell(LEATHER, at(0, 0, 3.2), belt, { ax: T, clip: [2, -1.3, 1.3] }); M.box(GOLD, at(0, by, 3.2), low === 'cowboy' ? [2.5, 0.6, 1.9] : [1.7, 0.5, 1.5], { ax: T, rnd: 0.3 }); }
    const cw = f ? 6.9 : 8.1, cd = f ? 5.4 : 5.9, c = at(0, 0.3, 16.2, U), bust = m => { if (f) M.ell(m, at(0, 2.8, 16.4, U), [6, 4.2, 3.9], { ax: U }); };
    if (top === 'cowboy') {                                          // เสื้อเชิ้ต เสื้อกั๊กหนัง ผ้าพันคอ ดาวนายอำเภอ
      M.ell(CLOTH, c, [cw - 0.4, cd - 0.3, 9.4], { ax: U, clip: [2, -9, 9] }); bust(CLOTH); for (const q of [1, -1]) { M.ell(LEATHER, at(q * 2.6 * sx, 0.2, 15.4, U), [cw - 2, cd + 0.7, 9.8], { ax: mm(U, rz(q * -6)), clip: [0, q > 0 ? 0.6 : -9, q > 0 ? 9 : -0.6] }); } M.ell(LEATHER, at(0, -1.4, 15.4, U), [cw + 0.2, cd - 0.6, 9.8], { ax: U, clip: [1, -9, 0.4] });
      M.ell(CAPE, at(0, 1, 23.2, U), [5.4 * sx, 5, 2.4], { ax: U }); M.cone(CAPE, at(0, 4.6, 23, U), at(0, 6.4 + (f ? 1.4 : 0), 17.6, U), 2.8, 0.5, { flat: [mv(U, [0, 1, 0]), 2] }); star(M, at(-4.2 * sx, 6.4 + (f ? 0.6 : 0), 17.6, U), U);
    } else if (top === 'samurai') {                                  // เกราะแผ่นร้อยเชือก
      M.ell(CLOTH, c, [cw, cd, 9.6], { ax: U, clip: [2, -7.2, 7.4] }); bust(CLOTH); for (const z of [-5.2, -1.6, 2]) M.ell(GOLD, c, [cw + 0.35, cd + 0.35 + (f && z > -5 ? 0.8 : 0), 9.8], { ax: U, clip: [2, z - 0.4, z + 0.4] }); M.box(STEEL, at(0, cd + 0.3, 20.6, U), [4.6 * sx, 0.8, 1.7], { ax: U, rnd: 0.5 }); for (const q of [1, -1]) M.cone(WHITE, at(q * 4.4 * sx, 1.4, 23.2, U), at(q * 0.6, 4.4, 20.8, U), 1.5, 1.2);
    } else {
      M.ell(STEEL, c, [cw, cd, 9.6], { ax: U, clip: [2, -7.2, 10] }); M.ell(GOLD, c, [cw + 0.5, cd + 0.5, 9.9], { ax: U, clip: [2, -7.8, -5.7] }); bust(STEEL);
      if (top === 'knight') { M.ell(CLOTH, at(0, 0.5, 15.6, U), [cw * 0.52, cd + 0.75 + (f ? 1.1 : 0), 9.4], { ax: U, clip: [2, -8, 6] }); M.box(GOLD, at(0, cd + 0.9 + (f ? 1.1 : 0), 17, U), [2, 0.5, 2], { ax: mm(U, ry(45)) }); M.cone(STEEL, at(0, 0, 22.6, U), at(0, 0.2, 25.4, U), 5.4 * sx, 5 * sx); }
      M.cone(GOLD, at(0, 0.3, 22.4, U), at(0, 0.5, 24.4, U), 4.1 * sx, 3.6 * sx); M.cone(STEEL, at(0, 0.3, 21, U), at(0, 0.5, 22.8, U), 6 * sx, 4.6 * sx);
    }
    for (const { sgn, sj, el, ha } of s.arms) {
      const t = f ? 0.88 : 1, d1 = unit(sub(el, sj)), d2 = unit(sub(ha, el)), a = unit(cross(d1, [0, 1, 0.01])), ax = cols(a, unit(cross(a, d1)), mul(d1, -1)), pc = add(add(sj, mv(U, [sgn * 0.7, 0, 0.9])), mul(d1, 0.6)), al = l => add(el, mul(d2, l));
      if (top === 'cowboy') { M.cone(CLOTH, sj, el, 3.5 * t, 2.9 * t); M.cone(CLOTH, el, al(8), 2.9 * t, 2.5 * t); M.cone(LEATHER, al(6), al(9), 3.1 * t, 3 * t); }
      else if (top === 'samurai') { M.cone(WHITE, sj, el, 3.4 * t, 3.6 * t); M.cone(CAPE, el, al(8.6), 3 * t, 2.6 * t); M.cone(STEEL, al(2.6), al(8.4), 3.2 * t, 2.8 * t); const o = mm(U, ry(sgn * 14)); for (const [z, m] of [[1.6, STEEL], [-1.4, CLOTH], [-4.6, CLOTH], [-7.2, GOLD]]) M.box(m, add(pc, mv(o, [sgn * (2.6 - z * 0.06), 0, z])), [0.7, 4.4 * t, m === GOLD ? 0.5 : 1.5], { ax: o, rnd: 0.4 }); }
      else { M.cone(CLOTH, sj, el, 3.2 * t, 2.7 * t); M.cone(STEEL, al(-0.2), sub(ha, mul(d2, 1.4)), 3.15 * t, 2.55 * t); M.cone(GOLD, al(0.1), al(1.1), 3.6 * t, 3.5 * t); const k = top === 'knight' ? 1.24 : 1, ps = [4.1 * t * k, 4.4 * t * k, 4.2 * t * k]; M.ell(STEEL, pc, ps, { ax, clip: [2, -2.3, 9] }); M.ell(GOLD, pc, ps.map(q => q + 0.45), { ax, clip: [2, -2.9, -1.4] }); if (top === 'knight') M.cone(GOLD, add(pc, mv(U, [sgn * 2, 0, 3.6])), add(pc, mv(U, [sgn * 5.4, 0, 7.6])), 1.6, 0.4); }
      M.ell(GLOVE, ha, [2.5 * t, 2.5 * t, 2.7 * t]);
    }
    if (!sitting && top !== 'samurai') {                              // ผ้าคลุม (คาวบอยเป็นชายเสื้อโค้ตหนัง)
      const g = M.grp(), n = P.tuck ? [6, 6, 5] : top === 'cowboy' ? [12, 12, 8] : [12, 13, 12], CM = top === 'cowboy' ? LEATHER : CAPE; for (let i = -2; i <= 2; i++) { let q = at(i * 2.7 * sx, -4.6 * sy, 21.6 - Math.abs(i) * 0.5, U); const wv = 1.1 * Math.sin(i * 2.1 + P.csw * 0.35); for (const [L, da, sp, r] of [[n[0], 0.55, 0.75, 2.2], [n[1], 1, 0.95, 2.5], [n[2], 1.55, 0.8, 2.6]]) { const an = 4 + P.cape * da + wv * 2, e = add(q, mv(B, [i * sp + S(P.csw) * L * da * 0.6, -S(an) * L, -C(an) * L])); M.cone(CM, q, e, r - 0.25, r, { g, k: 0.7, flat: [mv(B, [0, 1, 0.1]), 1.35] }); q = e; } }
    }
  }

  const star = (M, c, U) => { const g = M.grp(); for (let i = 0; i < 5; i++) { const a = i * 72; M.cone(GOLD, c, add(c, mv(U, [S(a) * 2.6, 0.2, C(a) * 2.6])), 1.1, 0.35, { g, flat: [mv(U, [0, 1, 0]), 1.6] }); } };

  // หมวก  หน่วยเดียวกับหัว
  function helmet(M, s, kind) {
    const { neck, H: Hd } = s, p = (x, y, z) => add(neck, mul(mv(Hd, [x * SLIM, y, z]), HEAD)); M.head = true;
    if (kind === 'cowboy') { const T = mm(Hd, rx(6)), g = { ax: T, g: M.grp(), k: 1 }; M.ell(LEATHER, p(0, -1.4, 21.4), [20, 18.5, 2], g); for (const q of [1, -1]) M.ell(LEATHER, p(q * 15.4, -1.4, 23.4), [5, 12, 2.2], { ax: mm(T, ry(-q * 34)), g: g.g, k: 1 }); const c = { ax: T, g: M.grp(), k: 2 }; M.ell(LEATHER, p(0, -2, 26), [11.6, 12, 7.4], c); for (const q of [1, -1]) M.ell(LEATHER, p(q * 4.4, -2, 31), [5.4, 9, 4.6], c); M.ell(CAPE, p(0, -2, 24), [12.3, 12.7, 9], { ax: T, clip: [2, -1.4, 1.6] }); M.box(GOLD, p(0, 10.4, 24.6), [1.8, 0.7, 1.5], { ax: T }); }
    if (kind === 'samurai') { M.ell(STEEL, p(0, -2.2, 18.6), [13.4, 13.6, 13], { ax: Hd, clip: [2, 1.4, 20] }); M.ell(GOLD, p(0, -2.2, 18.6), [14, 14.2, 13.4], { ax: Hd, clip: [2, 0.6, 2.4] }); for (const [z, r] of [[14.6, 14.6], [11, 15.8], [7.4, 16.8]]) M.ell(z === 11 ? GOLD : CLOTH, p(0, -7.4, z), [r, r * 0.84, 9], { ax: Hd, clip: [2, z === 11 ? -0.5 : -1.7, z === 11 ? 0.5 : 1.7] }); for (const q of [1, -1]) { const g = { g: M.grp(), k: 0.5, flat: [mv(Hd, [0, 1, 0]), 1.8] }, t = [[1, 11, 22], [7, 12.6, 27], [11.6, 11.8, 34], [11, 10, 41]].map(([x, y, z]) => p(x * q, y, z)); for (let i = 0; i < 3; i++) M.cone(GOLD, t[i], t[i + 1], [2.6, 2.2, 1.7][i], [2.2, 1.7, 0.4][i], g); } M.ell(GEM, p(0, 12, 22), [2.6, 1.6, 2.6], { ax: Hd }); M.cone(GOLD, p(0, -2.4, 30.6), p(0, -2.4, 33), 1.6, 1.1); }
    if (kind === 'knight') { M.ell(STEEL, p(0, -2.2, 18), [13.2, 13.4, 13.2], { ax: Hd, clip: [2, 1.6, 20] }); M.ell(STEEL, p(0, -4, 15), [13.4, 12.4, 15], { ax: Hd, clip: [1, -13, 1.6] }); for (const q of [1, -1]) M.ell(STEEL, p(q * 11, 2.4, 9.4), [2.2, 5.4, 8], { ax: Hd }); M.ell(GOLD, p(0, -2.2, 18), [13.8, 14, 13.6], { ax: Hd, clip: [2, 1, 2.8] }); M.cone(GOLD, p(0, 11.6, 20), p(0, 12.2, 12.6), 1.3, 0.8); const g = { g: M.grp(), k: 1.5 }, t = [[0, 4, 31], [0, -5, 36], [0, -14, 34], [0, -20, 26], [0, -21, 16]].map(q => p(...q)); for (let i = 0; i < 4; i++) M.cone(CAPE, t[i], t[i + 1], [2, 3.6, 4, 3.4][i], [3.6, 4, 3.4, 0.7][i], g); }
    M.head = false;
  }
  // โล่: c = กลางโล่, n = ทิศหน้าโล่
  function shield(M, c, n, kind, up) {
    n = unit(n); const z = unit(sub(up, mul(n, dot(up, n)))), x = cross(n, z), ax = cols(x, n, z), p = (a, b, d) => add(c, add(add(mul(x, a), mul(n, b)), mul(z, d)));
    if (kind === 'cowboy') { M.ell(LEATHER, p(0, -0.3, 0), [11, 1.6, 11], { ax }); M.ell(WOOD, p(0, 0.4, 0), [9.6, 1.8, 9.6], { ax }); for (const q of [-4.6, 0, 4.6]) M.box(LEATHER, p(q, 1.7, 0), [0.3, 0.6, 7.6 - Math.abs(q) * 0.3], { ax, rnd: 0.1 }); const g = M.grp(); for (let i = 0; i < 5; i++) M.cone(GOLD, p(0, 2.4, 0), p(S(i * 72) * 5.4, 2.4, C(i * 72) * 5.4), 2, 0.5, { g, flat: [n, 1.8] }); }
    else if (kind === 'samurai') { M.box(LEATHER, p(0, -0.4, 0), [7.4, 0.7, 11.6], { ax, rnd: 0.7 }); M.box(CLOTH, p(0, 0.6, 0), [6.4, 0.6, 10.6], { ax, rnd: 0.5 }); for (const q of [-7.4, 7.4]) M.box(GOLD, p(0, 1.3, q), [6.8, 0.4, 0.7], { ax, rnd: 0.3 }); M.ell(WHITE, p(0, 1.4, 0), [4.4, 0.8, 4.4], { ax }); M.ell(CLOTH, p(0, 2, 0), [2, 0.8, 2], { ax }); }
    else { const g = { g: M.grp(), flat: [n, 3.4] }, q = { g: M.grp(), flat: [n, 3] }; M.cone(GOLD, p(0, -0.3, 4), p(0, -0.3, -11), 9.8, 2, g); M.cone(STEEL, p(0, 0.5, 4), p(0, 0.5, -10), 8.4, 1.2, q); M.ell(CLOTH, p(0, 2.6, 2.4), [4.6, 1, 5.4], { ax }); M.box(GOLD, p(0, 3.2, 2.4), [2.5, 0.6, 2.5], { ax: mm(ax, ry(45)) }); }
  }

  function head(M, s, look) {
    const { neck, H: Hd, f } = s, p = (x, y, z) => add(neck, mul(mv(Hd, [x * SLIM, y, z]), HEAD)); M.head = true; M.cone(SKIN, p(0, -1, -3.6), p(0, 0.2, 6), f ? 3.4 : 4, f ? 3.3 : 3.9); const g = M.grp();
    M.ell(SKIN, p(0, 0, 14.2), [10.7, 11.2, 11], { ax: Hd, g, k: 3 }); M.ell(SKIN, p(0, 2.9, 8.2), [f ? 6.8 : 7.4, 7.4, 6], { ax: Hd, g, k: 3 }); M.ell(SKIN, p(0, 5.4, 4), [f ? 3 : 3.6, 3.8, 3.2], { ax: Hd, g, k: 3 });
    for (const q of [1, -1]) M.ell(SKIN, p(q * 10.6, -0.8, 11.6), [1.5, 2.3, 3], { ax: Hd });
    for (const q of [1, -1]) {
      const ax = mm(Hd, rz(-26 * q)); if (look === 'shut') M.box(EYE, p(4.9 * q, 9.7, 10.6), [1.9, 0.8, 0.35], { ax: mm(ax, ry(-10 * q)), rnd: 0.3 }); else { M.ell(EYE, p(4.7 * q, 9.5, 11.2), [2, 1.5, 3.3], { ax }); M.ell(SHINE, p(4.1 * q, 10.9, 12.8), [0.95, 0.6, 1.1], { ax }); }
      if (f && look !== 'shut') M.cone(EYE, p(6 * q, 9.3, 13), p(7.6 * q, 8.3, 13.8), 0.55, 0.3); M.ell(BLUSH, p(6.9 * q, 8.4, 7.6), [1.7, 0.7, 0.9], { ax });
    }
    if (look === 'shout') M.ell(EYE, p(0, 10, 5.4), [1.5, 1, 1.5], { ax: Hd }); else M.box(EYE, p(0, 10, 5.7), [1.1, 0.7, 0.3], { ax: Hd, rnd: 0.25 }); M.head = false;
  }

  function hair(M, s, style, hat) {                                  // hat: ซ่อนปอยที่จะทะลุหมวก
    const { neck, H: Hd } = s, p = (x, y, z) => add(neck, mul(mv(Hd, [x * SLIM, y, z]), HEAD)); M.head = true; M.grp();
    const lock = (a, b, r1, r2) => { if (!hat || Math.max(a[2], b[2]) < 24.5) M.cone(HAIR, p(...a), p(...b), r1, r2 === undefined ? 0.35 : r2); }, cap = (z, lo) => M.ell(HAIR, p(0, -3, z), [12.2, 11.7, 11.6], { ax: Hd, clip: [2, lo, 20] }), top = (x, y, r) => 17 + 11.6 * Math.sqrt(Math.max(0.02, 1 - (x / 12.2) ** 2 - ((y + 3) / 11.7) ** 2)) - r * 0.82, fringe = (x, y, e, r1, r2) => lock([x, y, top(x, y, r1)], e, r1, r2);
    const strands = (n, lo, r) => { r = r || 1.7; for (let i = 0; i < n; i++) { const t = -118 + 236 * i / (n - 1), g = M.grp(); let q = null; for (const ph of [14, 42, 70, lo]) { const e = p(12 * S(ph) * S(t), -3 - 11.4 * S(ph) * C(t), 17 + 11.3 * C(ph)); if (q) M.cone(HAIR, q, e, r * (ph === 42 ? 0.8 : 1), r, { g }); q = e; } } };
    if (style === 'spiky') {
      cap(17.2, -7.5); for (const [x, dx, z] of [[-8.6, -3.4, 13.8], [-5, -2.6, 15.6], [-1, -2.8, 16.8], [3.2, -2.2, 16.4], [7, -0.6, 15.2]]) fringe(x + 1.6, 4.6, [x + dx, 12.1 - Math.abs(x + dx) * 0.34, z], 3.3); for (const q of [1, -1]) { lock([q * 9.9, 0.8, 19], [q * 11.6, 2, 9], 2.6); lock([q * 10.8, -4, 19], [q * 13.6, -6, 7.2], 3); }
      for (const [x, y, z, a, b, c, r] of [[-3.4, 4, 26.6, -8, 5, 32.4, 4.2], [3.4, 2, 27, 5.4, 1, 34, 4.6], [-7.6, -2, 24, -14.4, -3, 28, 4.4], [8, -3, 24, 14.8, -4.6, 27, 4.4], [0, -5, 26.6, -1.4, -11, 34, 5], [-5.6, -9, 21.6, -10, -17.6, 23.6, 4.8], [5.6, -9, 21.6, 10, -17.8, 22.6, 4.8], [0, -11.6, 17, 0, -20, 16.6, 5], [-6.4, -9.8, 13, -9.6, -15.4, 8, 4], [6.4, -9.8, 13, 9.6, -15.4, 7.6, 4], [0, -11.4, 10.6, 0.4, -15.4, 4, 4]]) lock([x, y, z], [a, b, c], r);
    } else if (style === 'part') {
      cap(16.8, -11); for (const q of [1, -1]) { fringe(q * 0.8, 3.4, [q * 8.4, 10.6, 17.4], 3.5, 1.3); fringe(q * 5.4, 4.2, [q * 11.3, 5.2, 12.4], 3.4, 0.7); lock([q * 9.4, 0.4, 19.4], [q * 11.8, 1.6, 5.6], 3, 0.5); lock([q * 10, -3, 18], [q * 11.6, -2.4, 3.4], 3.6, 0.7); lock([q * 7, -8.6, 16], [q * 9.4, -10.4, 2], 4, 0.8); }
      strands(9, 92); fringe(2, 4, [-3.6, 12.2, 18.8], 2.8, 0.5); lock([0, -11, 16], [0, -13, 0.8], 4.4, 0.9); lock([3.6, -10.6, 15], [4.6, -12.6, 1.6], 3.8, 0.8); lock([-3.6, -10.6, 15], [-4.6, -12.6, 1.2], 3.8, 0.8);
    } else if (style === 'knot') {
      cap(16.8, -8.6); for (const [x, dx, z] of [[-6.4, -2.6, 14.6], [6.6, 2.4, 15], [2, 4.6, 17.4]]) fringe(x * 0.6, 4.2, [x + dx, 11.8 - Math.abs(x + dx) * 0.26, z], 2.7); for (const q of [1, -1]) lock([q * 10.5, 0.6, 19], [q * 11.4, 1.4, 7.4], 2.4); strands(8, 98, 1.4); if (!hat) M.cone(GEM, p(0, -10.6, 25.6), p(0, -11.6, 26.4), 3, 3);
      for (const e of [[-4, -19, 31], [3.4, -20, 32], [0, -22.6, 27], [-2.6, -22, 21.6], [3, -21.4, 20.6], [0.4, -20, 14.4]]) lock([0, -12, 27], e, 3.4, 0.5);
    } else if (style === 'long') {
      cap(17, -11.6); [-9, -5.6, -2, 1.8, 5.4, 9].forEach((x, i) => fringe(x * 0.8, 4.4, [x * 1.06, 12.1 - Math.abs(x) * 0.42, 14.8 + (i % 2) * 0.9], 3, 0.9)); strands(9, 96); for (const q of [1, -1]) { lock([q * 9.8, 1.2, 19], [q * 11, 3.2, -3.6], 2.9, 0.7); lock([q * 10.8, -3, 19], [q * 12, -3, -9], 3.6, 1); }
      for (const x of [-8.4, -4.4, 0, 4.4, 8.4]) lock([x, -9.6 + Math.abs(x) * 0.3, 18], [x * 1.18, -11.6 + Math.abs(x) * 0.22, -13.6 + Math.abs(x) * 0.3], 4.5, 1.7);
    } else if (style === 'pony') {
      cap(16.8, -9.4); for (const [x, dx, z] of [[-8, -2.6, 13.6], [-4, -2.4, 15.2], [0, -2, 16.2], [4, -1, 16], [7.6, 0.8, 14.4]]) fringe(x + 1.4, 4.4, [x + dx, 12 - Math.abs(x + dx) * 0.36, z], 3, 0.6); for (const q of [1, -1]) lock([q * 10.6, 1, 20], [q * 11, 3, 1.6], 2.3, 0.5); strands(8, 104, 1.4); M.cone(GEM, p(0, -12, 24.6), p(0, -13.8, 25.6), 3.5, 3.5);
      const pts = [[0, -14.4, 25.8], [0, -21, 23], [0, -22.8, 13], [0.6, -21, 1.6], [0, -18.6, -8]], rr = [3.6, 4.7, 4.9, 3.9, 0.6], g = M.grp(); for (let i = 0; i < 4; i++) M.cone(HAIR, p(...pts[i]), p(...pts[i + 1]), rr[i], rr[i + 1], { g, k: 1 }); lock([2.4, -21, 22], [4.6, -22, -2], 3.2, 0.5); lock([-2.4, -21, 22], [-4.6, -22, 0.6], 3.2, 0.5);
    } else if (style === 'bob') {
      cap(17, -11); [-8.4, -5, -1.4, 2.4, 6, 9.2].forEach((x, i) => fringe(x * 0.8 + 1, 4.6, [x * 1.02 - 1, 12.2 - Math.abs(x) * 0.42, 14.6 + (i % 2)], 3.1, 1)); strands(9, 92); for (const q of [1, -1]) { lock([q * 9.6, 1, 18.6], [q * 10.6, 4, 3.6], 3.6, 1.1); lock([q * 10.8, -2, 18], [q * 11, 1.4, 1.8], 4.4, 1.3); lock([q * 8.6, -7.6, 17], [q * 8.4, -7.2, 0.8], 4.8, 1.5); } for (const x of [-4, 0, 4]) lock([x, -10.6, 17], [x * 1.1, -10.6, 0.6], 4.8, 1.6); M.box(GEM, p(-10.2, 5.4, 19.4), [0.6, 2.6, 0.8], { ax: mm(Hd, rz(30)) });
    }
    M.head = false;
  }
  Object.assign(H, { V3: { add, sub, mul, dot, cross, len, unit, mix, mix3, rx, ry, rz, mv, mm, col, cols, S, C, I }, MAT: { SKIN, HAIR, CLOTH, STEEL, GOLD, PANTS, LEATHER, CAPE, WHITE, BLADE, GEM, GLOVE, WOOD, EYE, SHINE, BLUSH }, Model, solve, body, head, hair, helmet, shield, armAngles, reach, aim, HIPZ, TALL });
})();
