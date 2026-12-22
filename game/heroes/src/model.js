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
  // ควอเทอร์เนียน [w x y z] ใช้กับทิศอาวุธ
  const qm = m => { const t = m[0] + m[4] + m[8]; let q; if (t > 0) { const s = Math.sqrt(t + 1) * 2; q = [s / 4, (m[7] - m[5]) / s, (m[2] - m[6]) / s, (m[3] - m[1]) / s]; } else if (m[0] > m[4] && m[0] > m[8]) { const s = Math.sqrt(1 + m[0] - m[4] - m[8]) * 2; q = [(m[7] - m[5]) / s, s / 4, (m[1] + m[3]) / s, (m[2] + m[6]) / s]; } else if (m[4] > m[8]) { const s = Math.sqrt(1 + m[4] - m[0] - m[8]) * 2; q = [(m[2] - m[6]) / s, (m[1] + m[3]) / s, s / 4, (m[5] + m[7]) / s]; } else { const s = Math.sqrt(1 + m[8] - m[0] - m[4]) * 2; q = [(m[3] - m[1]) / s, (m[2] + m[6]) / s, (m[5] + m[7]) / s, s / 4]; } return q; };
  const mq = ([w, x, y, z]) => [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y), 2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x), 2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)];
  const qmul = (a, b) => [a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2], a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1], a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]], qinv = q => [q[0], -q[1], -q[2], -q[3]], qn = q => { const l = Math.hypot(...q) || 1; return q.map(v => v / l); };
  const qlog = q => { if (q[0] < 0) q = q.map(v => -v); const s = Math.hypot(q[1], q[2], q[3]); if (s < 1e-7) return [0, 0, 0]; const k = 2 * Math.atan2(s, q[0]) / s; return [q[1] * k, q[2] * k, q[3] * k]; }, qexp = v => { const a = len(v); if (a < 1e-7) return [1, 0, 0, 0]; const s = Math.sin(a / 2) / a; return [Math.cos(a / 2), v[0] * s, v[1] * s, v[2] * s]; };
  const slerp = (a, b, t) => qn(qmul(qexp(mul(qlog(qmul(b, qinv(a))), t)), a));
  const SKIN = 0, HAIR = 2, CLOTH = 3, STEEL = 4, GOLD = 5, PANTS = 6, LEATHER = 7, CAPE = 8, WHITE = 9, BLADE = 10, GEM = 11, GLOVE = 12, WOOD = 13, EYE = 18, SHINE = 19, BLUSH = 20;
  const HEAD = 0.76, SLIM = 0.9, TALL = 1.12;                       // ขนาดหัว ความเรียวหน้า ความยาวลำตัว
  const MAX = 640, kind = m => m === STEEL || m === GOLD || m === BLADE ? 1 : m >= 18 ? 2 : 0;      // จำนวนรูปทรงสูงสุดต่อเฟรม / ชนิดวัสดุ: 1 โลหะ 2 สีเรียบไม่มีเส้นใน
  const TAGS = { helmet: 1, top: 2, bottom: 3, shield: 4, weapon: 5, accessory: 6, plus: 7 };      // รูปทรงนี้เป็นของช่องไหน (ช่อง 23) ใช้แยกชิ้นไปทำไอคอน
  const HIPZ = { m: 41.2, f: 40.4 };

  // ลายผ้า: รูปทรงไหนก็ใส่ pat: [ชนิด, วัสดุที่สอง, ขนาด, น้ำหนัก 0-1, เลื่อนข้าง, เลื่อนตามยาว] ได้ ไม่เพิ่มจำนวนรูปทรง   HEM* = ลายที่เกาะชายผ้า
  const PAT = { BAND: 1, STRIPE: 2, CHECK: 3, DOT: 4, DIAMOND: 5, SCALE: 6, ZIGZAG: 7, STAR: 8, HEM_SAW: 9, HEM_WAVE: 10, FLOWER: 11, HEM_FLAME: 12, PLAID: 13, WEAVE: 14, CRACK: 15, FEATHER: 16, SPOT: 17, TIGER: 18, MOON: 19, QUILT: 20 };

  // ที่เก็บรูปทรงของหนึ่งเฟรม ช่องละ 32 ตัวเลข (รูปแบบเดียวกับ ink.c)  ลายอยู่ช่อง 20-22 กับ 3
  class Model {
    constructor() { this.b = new Float32Array(32 * MAX); this.reset(0); }
    reset(face, fall, roll) {
      this.n = 0; this.g = 0; this.head = false; this.abs = false; this.map = null; this.tag = ''; this.R = [C(face), S(face), 0, -S(face), C(face), 0, 0, 0, 1]; this.F = null; this.up = [0, 0, 0];
      // ล้ม = หมุนรอบเท้าแล้วเลื่อนให้อยู่กลาง  กลิ้ง = หมุนรอบกลางตัว  ซ้อนกันได้  ความสูงจริงคิดใน hero.rot ให้ส่วนต่ำสุดแตะพื้น
      if (fall || roll) { const c = [0, 4, 19], R = rx(-roll || 0), o = [0, Math.abs(S(fall || 0)) * 40, Math.max(0, S(Math.abs(fall || 0))) * 5.6]; this.F = rx(-(fall || 0) - (roll || 0)); this.up = add(add(mv(R, sub(o, c)), c), [0, 0, 7 * Math.abs(S((roll || 0) / 2))]); }
      return this;
    }
    w(p) { if (this.abs) return p; return mv(this.R, this.F ? mv(this.F, p) : p); }
    pt(p) { if (this.abs) return p; return mv(this.R, this.F ? add(mv(this.F, p), this.up) : p); }
    grp() { return ++this.g; }
    slot(t, m, g, k) { if (this.n >= MAX) this.n = MAX - 1; const o = this.n++ * 32, b = this.b; b.fill(0, o, o + 32); b[o] = t; b[o + 1] = this.map ? this.map[m] : m; b[o + 23] = TAGS[this.tag] || 0; b[o + 27] = kind(m); b[o + 2] = g || this.grp(); b[o + 3] = k || 0; b[o + 24] = -1; return o; }
    pat(o, p) { const b = this.b, w = p[3] === undefined ? 0.5 : p[3]; b[o + 20] = (this.map ? this.map[p[1]] : p[1]) + 256 * p[0] + 8192 * Math.round(Math.max(0, Math.min(1, w)) * 127); b[o + 21] = p[2]; b[o + 22] = p[4] || 0; b[o + 3] = p[5] || 0; }
    bound(o, c, r) { const p = this.pt(c), b = this.b; b[o + 28] = p[0]; b[o + 29] = p[1]; b[o + 30] = p[2]; b[o + 31] = r; }
    cone(m, a, b, r1, r2, q) {
      if (r2 === undefined) r2 = r1; q = q || {}; let k = q.k || 0; if (this.head) { r1 *= HEAD; r2 *= HEAD; k *= HEAD; } const o = this.slot(0, m, q.g, k), f = this.b, A = this.pt(a), B = this.pt(b); f[o + 4] = A[0]; f[o + 5] = A[1]; f[o + 6] = A[2]; f[o + 7] = B[0]; f[o + 8] = B[1]; f[o + 9] = B[2]; f[o + 10] = r1; f[o + 11] = r2;
      if (q.flat) { const n = this.w(unit(q.flat[0])); f[o + 12] = n[0]; f[o + 13] = n[1]; f[o + 14] = n[2]; f[o + 15] = q.flat[1]; } if (q.clip) { f[o + 24] = 0; f[o + 25] = q.clip[0]; f[o + 26] = q.clip[1]; }
      if (q.pat) { this.pat(o, q.pat); if (!q.flat) { const x = unit(sub(b, a)), e = Math.abs(x[1]) < 0.9 ? [0, 1, 0] : [0, 0, 1], n = this.w(unit(sub(e, mul(x, dot(e, x))))); f[o + 12] = n[0]; f[o + 13] = n[1]; f[o + 14] = n[2]; f[o + 15] = 1; } }
      this.bound(o, mul(add(a, b), 0.5), len(sub(a, b)) / 2 + Math.max(r1, r2) + 1);
    }
    solid(t, m, c, h, q, rnd) {
      let k = q.k || 0, clip = q.clip; const ax = q.ax || I; if (this.head) { h = [h[0] * HEAD * SLIM, h[1] * HEAD, h[2] * HEAD]; rnd *= HEAD; k *= HEAD; clip = clip && [clip[0], clip[1] * HEAD, clip[2] * HEAD]; }
      const o = this.slot(t, m, q.g, k), f = this.b, p = this.pt(c); f[o + 4] = p[0]; f[o + 5] = p[1]; f[o + 6] = p[2]; for (let i = 0; i < 3; i++) { const a = this.w(col(ax, i)); f[o + 7 + i * 3] = a[0]; f[o + 8 + i * 3] = a[1]; f[o + 9 + i * 3] = a[2]; f[o + 16 + i] = h[i]; } f[o + 19] = rnd;
      if (clip) { f[o + 24] = clip[0]; f[o + 25] = clip[1]; f[o + 26] = clip[2]; } if (q.pat) this.pat(o, q.pat); this.bound(o, c, (t === 1 ? Math.max(h[0], h[1], h[2]) : len(h) + rnd) + 1);
    }
    ell(m, c, h, q) { this.solid(1, m, c, h, q || {}, 0); }
    box(m, c, h, q) { q = q || {}; this.solid(2, m, c, h, q, q.rnd === undefined ? 0.4 : q.rnd); }
  }

  const aim = (sw, ab) => [S(ab), S(sw) * C(ab), -C(sw) * C(ab)];   // ทิศแขนขา: แกว่งไปข้างหน้าจากห้อยตรง แล้วกางออกข้าง
  const soft = (L, a, m) => L <= a ? L : a + (m - a) * (1 - Math.exp(-(L - a) / (m - a)));      // ใกล้สุดเหยียดแล้วค่อยๆ หยุด ข้อต่อไม่ดีด
  function reach(sj, to, pole) {                                     // งอศอกให้มือไปถึงจุด  pole = ทางที่ศอกชี้
    const a = 11, b = 10.6, d = sub(to, sj); let L = len(d); const u = mul(d, 1 / (L + 1e-9)); L = Math.max(soft(L, 20.2, a + b - 0.08), 4); const n = unit(sub(pole, mul(u, dot(pole, u)))), c = (a * a + L * L - b * b) / (2 * a * L);
    return [add(add(sj, mul(u, a * c)), mul(n, a * Math.sqrt(Math.max(0, 1 - c * c)))), add(sj, mul(u, L))];
  }

  // ท่าหนึ่งท่า = { v: ตัวเลข 43 ช่อง, q, q2: ทิศอาวุธ (null = เก็บอยู่), st, main }
  // ช่อง 0-17 ลำตัว ตามชื่อใน CH, 18-22 เท้าขวา, 23-27 เท้าซ้าย [ออกข้าง หน้า สูง เงย หัน], 28-33 มือขวา [จุด 3, ทางศอก 3], 34-39 มือซ้าย, 40 มือรองจับด้ามแค่ไหน (0-1), 41 จับตรงไหนของด้าม, 42 ยกทั้งตัวตอนกลิ้งหรือล้ม
  const CH = ['x', 'y', 'z', 'yaw', 'tilt', 'hy', 'lean', 'side', 'tw', 'hp', 'hr', 'cape', 'csw', 'fall', 'roll', 'turn', 'sit', 'tuck'], NV = 43, CHEST = [0, 0, 21.5];
  // หากระดูกทั้งตัวจากท่า (ยังไม่สร้างรูปทรง จึงเรียกถี่ๆ ได้)   pull(s, มือ) -> [จุด, แรงดึง 0-1, ทางศอก] ใช้ตอนเอื้อมชักและเก็บอาวุธ
  function solve(p, sex, pull) {
    const v = p.v, f = sex === 'f', P = {}; for (let i = 0; i < 18; i++) P[CH[i]] = v[i]; P.rl = [v[18], v[19], v[20], v[21], v[22]]; P.ll = [v[23], v[24], v[25], v[26], v[27]];
    const hip = [P.x, P.y, HIPZ[sex] + P.z], B = mm(rz(P.yaw), ry(P.tilt)), T = mm(mm(B, rx(-P.lean)), ry(P.side)), U = mm(T, rz(P.tw)), s = { p, P, sex, f, hip, B, T, U, sx: f ? 0.88 : 1, sy: f ? 0.9 : 1, legs: [], hands: {}, arms: [], main: p.main || 'r' };
    s.at = (x, y, z, A) => add(hip, mv(A || T, [x, y, z * (A === B ? 1 : TALL)]));
    for (const [sgn, key] of [[1, 'rl'], [-1, 'll']]) {
      const [x, y, h, tp, fy] = P[key], hj = add(hip, mv(B, [sgn * 3.9, 0, -1])), th = 18.8, sh = 18, F = rz(fy), w = P.sit ? (sgn > 0 ? [0.2, 0.2, 1] : [-1, 0.5, 0.12]) : [0, 1, 0], fw = mv(F, P.sit && P.sit < 1 ? mix3([0, 1, 0], w, P.sit) : w); let an = [x * sgn, y, 3.4 + h], d = sub(an, hj); const L0 = len(d), L = Math.max(soft(L0, 35.4, th + sh - 0.12), 6); if (L !== L0) an = add(hj, d = mul(d, L / L0));
      const ca = Math.max(-1, Math.min(1, (th * th + L * L - sh * sh) / (2 * th * L))), u = unit(d), n = unit(sub(fw, mul(u, dot(fw, u)))), kn = add(add(hj, mul(u, th * ca)), mul(n, th * Math.sqrt(Math.max(0, 1 - ca * ca)))); s.legs.push({ hj, kn, an, F, tp, n, h });
    }
    const O = s.O = add(hip, mv(rx(-P.lean), CHEST)), m = s.main; if (p.q) s.w = mq(p.q);
    for (const sgn of m === 'l' ? [-1, 1] : [1, -1]) {
      const n = sgn > 0 ? 'r' : 'l', i = sgn > 0 ? 28 : 34, sj = s.at(sgn * (f ? 6.9 : 8.3), 0, 20.4, U); let to = [O[0] + v[i], O[1] + v[i + 1], O[2] + v[i + 2]], pole = [v[i + 3], v[i + 4], v[i + 5]];
      if (n !== m && v[40] > 0.001 && s.w) { const o = s.hands[m][0], w = s.w, g = p.off || [0, 0]; to = mix3(to, [0, 1, 2].map(k => o[k] + w[k * 3 + 2] * v[41] + w[k * 3 + 1] * g[0] + w[k * 3] * g[1]), Math.min(1, v[40])); }
      const q = pull && pull(s, n); if (q) { to = mix3(to, q[0], q[1]); pole = mix3(pole, q[2], q[1]); } const [el, ha] = reach(sj, to, pole); s.hands[n] = [ha, unit(sub(ha, el))]; s.arms.push({ sgn, sj, el, ha });
    }
    s.neck = s.at(0, 0.7, 25.4, U); s.H = mm(mm(rz(P.yaw + P.hy), rx(-P.hp)), ry(P.hr)); return s;
  }

  // โครงของแต่ละช่อง: cowboy samurai knight light ranger gown อยู่ตรงนี้  robe ninja coat hunter อยู่ใน FRAMES ท้ายไฟล์  bare = ไม่วาดอะไร ให้ของที่ปั้นเพิ่มวาดเองทั้งชิ้น  ชื่ออื่น = ชุดเริ่มต้น
  function body(M, s) {
    const G = s.gear || {}, half = (n, kind, old) => { M.map = s.maps ? s.maps[n] : null; M.tag = n; const F = H.FRAMES[kind]; if (F && F[n]) { F[n](new H.Tailor(M, s, n)); M.head = M.abs = false; } else if (kind !== 'bare') old(M, s); };
    M.head = false; M.board = null; half('bottom', G.bottom, lower); half('top', G.top, upper); M.map = null; M.tag = '';
  }
  function lower(M, s) {
    const { P, f, at, B, T, sx, sy } = s, G = s.gear || {}, low = G.bottom, K = s.cloth;
    for (const { hj, kn, an, F, tp, n, h } of s.legs) {
      const A = mm(F, rx(tp)), sd = unit(sub(an, kn)), on = (a, l) => add(a, mul(sd, l)), tq = tp < 0 ? tp * (0.22 + 0.5 * Math.min(1, Math.max(0, h - 1.5) / 7)) : tp, Q = mm(F, rx(tq)), ball = add(an, mv(A, [0, 3.4, -1.5])), foot = m => { const g = M.grp(), l = M.grp(); M.cone(m, add(an, mv(A, [0, -1.6, -1.2])), ball, 2.5, 2.25, { g }); M.cone(m, ball, add(ball, mv(Q, [0, 1.9, 0.1])), 2.25, 2.1, { g }); M.box(LEATHER, add(an, mv(A, [0, 0.4, -3.2])), [2.2, 3.3, 0.35], { ax: A, rnd: 0.3, g: l }); M.box(LEATHER, add(ball, mv(Q, [0, 1.6, -1.7])), [2.1, 1.9, 0.35], { ax: Q, rnd: 0.3, g: l }); };
      const kz = mul(unit(sub(sd, unit(sub(hj, kn)))), -1), ky = unit(sub(n, mul(kz, dot(n, kz)))), knee = cols(cross(ky, kz), ky, kz), g = M.grp();
      if (low === 'samurai') {                                       // กางเกงฮากามะบาน สนับแข้ง ถุงเท้าขาว
        M.cone(CAPE, hj, kn, 4.8, 4.9, { g, k: 1.5 }); M.cone(CAPE, kn, on(kn, 9), 4.9, 5.4, { g, k: 1.5, clip: [-9, 9.4] }); M.cone(PANTS, on(kn, 6), an, 2.7, 2.5); M.cone(STEEL, on(kn, 10), on(an, -1.4), 3.1, 2.8); M.cone(GOLD, on(kn, 13), on(kn, 13.6), 3.3, 3.3); foot(WHITE);
      } else if (low === 'cowboy') {                                 // ยีนส์ หนังกันขา บูตมีเดือย
        M.cone(PANTS, hj, kn, 4.2, 3.2, { g, k: 1.5 }); M.cone(PANTS, kn, an, 3.2, 2.8, { g, k: 1.5 }); const q = { g: M.grp(), k: 1 }, o = mul(n, 0.9); M.cone(WOOD, add(add(hj, mul(sub(kn, hj), 0.35)), o), add(kn, o), 4.2, 3.7, q); M.cone(WOOD, add(kn, o), add(on(kn, 7), o), 3.7, 3.9, q); M.cone(LEATHER, on(kn, 8), on(an, -0.4), 3.5, 2.8); M.cone(GOLD, on(kn, 8), on(kn, 8.6), 3.8, 3.8); foot(LEATHER); M.ell(GOLD, add(an, mv(A, [0, -4.6, -0.6])), [0.7, 1.5, 1.5], { ax: A });
      } else if (low === 'light') {                                  // กางเกงรัด ผ้าพันแข้ง
        M.cone(PANTS, hj, kn, 4.1, 3, { g, k: 1.5 }); M.cone(PANTS, kn, an, 3, 2.5, { g, k: 1.5 }); M.cone(WHITE, on(kn, 4.4), on(an, -0.6), 3.05, 2.65); for (const l of [6.4, 9.6, 12.8]) M.cone(LEATHER, add(on(kn, l), mul(n, 0.2)), add(on(kn, l + 0.8), mul(n, 0.2)), 3.25 - l * 0.03); M.ell(LEATHER, add(kn, mul(ky, 0.9)), [2.7, 2.2, 2.9], { ax: knee }); foot(LEATHER);
      } else if (low === 'gown') {                                   // ขาในชุดยาว เห็นแค่ปลายรองเท้า
        M.cone(PANTS, hj, kn, 3.8, 2.9, { g, k: 1.5 }); M.cone(PANTS, kn, an, 2.9, 2.5, { g, k: 1.5 }); foot(LEATHER);
      } else if (low === 'ranger') {                                 // บูตสูงพับขอบ
        M.cone(PANTS, hj, kn, 4.3, 3.2, { g, k: 1.5 }); M.cone(PANTS, kn, on(kn, 5), 3.2, 3.1, { g, k: 1.5 }); M.cone(LEATHER, on(kn, 2), on(an, -0.4), 3.7, 2.9); M.cone(WOOD, on(kn, 1.2), on(kn, 4), 4.35, 4); M.cone(GOLD, on(an, -4), on(an, -3), 3.25, 3.2); foot(LEATHER);
      } else {
        const k = low === 'knight' ? 1.14 : 1; M.cone(PANTS, hj, kn, 4.3 * (f ? 0.95 : 1), 3.1, { g, k: 1.5 }); M.cone(PANTS, kn, an, 3.1, 2.6, { g, k: 1.5 }); M.cone(STEEL, on(kn, 2.6), on(an, -0.2), (f ? 3.2 : 3.5) * k, (f ? 2.6 : 2.9) * k); M.cone(GOLD, on(kn, 2.2), on(kn, 3.3), (f ? 3.5 : 3.8) * k, (f ? 3.4 : 3.7) * k); foot(STEEL); M.ell(STEEL, add(kn, mul(ky, 1.1)), [3.2 * k, 2.7 * k, 3.3 * k], { ax: knee });
        if (low === 'knight') { const u = unit(sub(kn, hj)); M.cone(STEEL, add(hj, mul(u, 5)), add(kn, mul(u, -3)), 4.7, 3.9); M.cone(GOLD, add(kn, mul(ky, 3)), add(kn, mul(ky, 7)), 1.7, 0.4); }
      }
    }
    const st = K ? 0 : Math.abs(P.rl[1] - P.ll[1]) * 0.22; M.ell(PANTS, at(0, 0, 0, B), [7 * sx + 0.2, 5.2, 5], { ax: B });
    const sitting = P.sit > 0.5, fl = f ? 1.13 : 1, tuck = (P.tuck || 0) * 7;
    if (sitting) M.ell(low === 'samurai' ? CAPE : low === 'cowboy' || low === 'light' ? PANTS : CLOTH, at(0, 2, 0, B), [8.8 * sx, 8.4, 6], { ax: B });
    else if (low === 'cowboy' || low === 'light') M.ell(PANTS, at(0, 0, 0.6, B), [8 * sx * fl + 0.2, 6.2 + (f ? 0.8 : 0), 6], { ax: B });
    else if (K && K.has('skirt')) skirt(M, s, K, low, fl);
    else if (low === 'gown') {                                       // ภาพนิ่ง: กรวยผ้าลงถึงข้อเท้า
      const a = at(0, 0, 1, B), m = mix3(s.legs[0].an, s.legs[1].an, 0.5), e = [m[0], m[1], Math.min(m[2] + 1.6, a[2] - 12)], d = unit(sub(e, a)), l = len(sub(e, a)), r = 10.4 + (Math.abs(P.rl[1] - P.ll[1]) + Math.abs(P.rl[0] + P.ll[0])) * 0.2; M.cone(CLOTH, a, e, 6.8 * sx * fl, r, { clip: [-6, l] }); M.cone(GOLD, sub(e, mul(d, 2)), e, r - 0.1, r + 0.5, { clip: [0, 2.2] }); M.cone(CAPE, at(0, 7, 0, B), add(e, [0, r + 0.7, 2.4]), 2.2, 3.2, { flat: [[0, 1, 0.2], 3] });
    }
    else if (low === 'samurai') {                                    // แผ่นเกราะรอบเอว ห้อยแยกชิ้น
      M.ell(CAPE, at(0, 0, 0, B), [8.6 * sx * fl, 7 + st * 0.6, 8], { ax: B, clip: [2, -6, 4] }); for (const a of [-118, -62, -20, 20, 62, 118]) { const o = mm(B, rz(-a)), y = 7.2 + st * 0.5; for (const [z, m] of [[-2.2, CLOTH], [-5.4, CLOTH], [-8, GOLD]]) M.box(m, add(s.hip, mv(mm(o, rx(10)), [0, y * (Math.abs(a) > 90 ? 0.92 : 1), z + tuck * 0.8])), [2.7 * sx, 0.55, m === GOLD ? 0.5 : 1.7], { ax: mm(o, rx(10)), rnd: 0.4 }); }
    } else {
      const z = f ? -11.6 : -13.4, k = low === 'knight', m = k ? STEEL : CLOTH; M.ell(m, at(0, 0, 1, B), [8.5 * sx * fl + 0.3, 6.9 + st + (f ? 1 : 0), 15], { clip: [2, z + tuck + (k ? 5 : 0), 3], ax: B }); M.ell(k ? GOLD : f ? WHITE : GOLD, at(0, 0, 1, B), [8.8 * sx * fl + 0.3, 7.2 + st + (f ? 1 : 0), 15.2], { ax: B, clip: [2, z + tuck - 0.5 + (k ? 5 : 0), z + tuck + 1.2 + (k ? 5 : 0)] });
      if (k) M.ell(CLOTH, at(0, 0, 1, B), [8.1 * sx * fl, 6.6 + st + (f ? 1 : 0), 14.6], { clip: [2, z + tuck, z + tuck + 6], ax: B }); if (!P.tuck && low !== 'ranger') M.box(WHITE, at(0, 6 + st + (k ? 0.8 : 0), -4.2, B), [2.5, 0.7, 8.4], { ax: mm(B, rx(7 + st)), rnd: 0.3 });
    }
    const by = 6.1 * sy + st * 0.4, belt = [7.6 * sx, by, 6];
    if (low === 'samurai') { M.ell(WHITE, at(0, 0, 3.4), [belt[0], belt[1], 6], { ax: T, clip: [2, -1.9, 1.9] }); M.box(WHITE, at(0, -by, 3.4), [3.4, 1, 1.5], { ax: T, rnd: 0.6 }); } else { M.ell(LEATHER, at(0, 0, 3.2), belt, { ax: T, clip: [2, -1.3, 1.3] }); M.box(GOLD, at(0, by, 3.2), low === 'cowboy' ? [2.5, 0.6, 1.9] : [1.7, 0.5, 1.5], { ax: T, rnd: 0.3 }); }
  }
  function upper(M, s) {
    const { P, f, at, B, T, U, sx, sy } = s, G = s.gear || {}, top = G.top, K = s.cloth, sitting = P.sit > 0.5; if (top === 'gown') M.ell(CLOTH, at(0, 0, 5), [7.2 * sx, 5.8 * sy, 7], { ax: T }); M.ell(top === 'samurai' ? CAPE : CLOTH, at(0, 0, 7.4), [6.1 * sx, 4.6 * sy, 8], { ax: T });
    const cw = f ? 6.9 : 8.1, cd = f ? 5.4 : 5.9, c = at(0, 0.3, 16.2, U), bust = m => { if (f) M.ell(m, at(0, 2.8, 16.4, U), [6, 4.2, 3.9], { ax: U }); };
    if (top === 'cowboy') {                                          // เสื้อเชิ้ต เสื้อกั๊กหนัง ผ้าพันคอ ดาวนายอำเภอ
      M.ell(CLOTH, c, [cw - 0.4, cd - 0.3, 9.4], { ax: U, clip: [2, -9, 9] }); bust(CLOTH); for (const q of [1, -1]) { M.ell(LEATHER, at(q * 2.6 * sx, 0.2, 15.4, U), [cw - 2, cd + 0.7, 9.8], { ax: mm(U, rz(q * -6)), clip: [0, q > 0 ? 0.6 : -9, q > 0 ? 9 : -0.6] }); } M.ell(LEATHER, at(0, -1.4, 15.4, U), [cw + 0.2, cd - 0.6, 9.8], { ax: U, clip: [1, -9, 0.4] });
      M.ell(CAPE, at(0, 1, 23.2, U), [5.4 * sx, 5, 2.4], { ax: U }); M.cone(CAPE, at(0, 4.6, 23, U), at(0, 6.4 + (f ? 1.4 : 0), 17.6, U), 2.8, 0.5, { flat: [mv(U, [0, 1, 0]), 2] }); star(M, at(-4.2 * sx, 6.4 + (f ? 0.6 : 0), 17.6, U), U);
    } else if (top === 'samurai') {                                  // เกราะแผ่นร้อยเชือก
      M.ell(CLOTH, c, [cw, cd, 9.6], { ax: U, clip: [2, -7.2, 7.4] }); bust(CLOTH); for (const z of [-5.2, -1.6, 2]) M.ell(GOLD, c, [cw + 0.35, cd + 0.35 + (f && z > -5 ? 0.8 : 0), 9.8], { ax: U, clip: [2, z - 0.4, z + 0.4] }); M.box(STEEL, at(0, cd + 0.3, 20.6, U), [4.6 * sx, 0.8, 1.7], { ax: U, rnd: 0.5 }); for (const q of [1, -1]) M.cone(WHITE, at(q * 4.4 * sx, 1.4, 23.2, U), at(q * 0.6, 4.4, 20.8, U), 1.5, 1.2);
    } else if (top === 'light') {                                    // เสื้อหนังรัดตัว สายไขว้ ผ้าพันคอยาว
      M.ell(CLOTH, c, [cw - 0.5, cd - 0.3, 9.5], { ax: U, clip: [2, -9, 10] }); M.ell(LEATHER, c, [cw + 0.1, cd + 0.4, 9.6], { ax: U, clip: [2, -9, 3.4] }); bust(LEATHER); const fy = cd + (f ? 1.9 : 0.9); for (const q of [1, -1]) M.cone(WOOD, at(q * 5.6 * sx, 2.6, 22, U), at(-q * 4.4 * sx, fy - 1.4, 10.4, U), 1, 1, { flat: [mv(U, [0, 1, 0]), 1.5] }); M.ell(GOLD, at(0, fy, 16.4, U), [1.5, 0.8, 1.5], { ax: U });
      M.ell(CAPE, at(0, 0.8, 23, U), [6.4 * sx, 6, 2.9], { ax: U }); M.ell(CAPE, at(0.4, -4.6, 22.6, U), [2.6, 2, 2.2], { ax: U });
    } else if (top === 'gown') {                                     // เสื้อคลุมยาว สาบไขว้ ปกตั้ง
      M.ell(CLOTH, c, [cw - 0.1, cd, 9.7], { ax: U, clip: [2, -9.4, 10] }); bust(CLOTH); const fy = cd + (f ? 1.5 : 0.4), n = [mv(U, [0, 1, 0.2]), 1.7]; M.ell(WHITE, at(0, 3.2, 21.6, U), [2.8, 2.4, 2.6], { ax: U }); for (const q of [-1, 1]) { const g = M.grp(); M.cone(GOLD, at(q * 4.4 * sx, 1.6, 23.6, U), at(q * 1.2, fy, 18, U), 1.3, 1.3, { g, flat: n }); M.cone(GOLD, at(q * 1.2, fy, 18, U), at(-0.6, fy + 0.3, 7, U), 1.3, 1.3, { g, flat: n }); }
      { const g = M.grp(); for (let i = 0; i < 7; i++) { const a = 54 + i * 42, x = S(a), y = C(a); M.cone(CAPE, at(x * 5 * sx, y * 4.4 - 0.2, 22.6, U), at(x * 7 * sx, y * 6.2 - 0.8, 26.2, U), 1.7, 1.9, { g, flat: [mv(U, [x, y, 0]), 2] }); } }
    } else if (top === 'ranger') {                                   // เสื้อเชิ้ต สายคาดเฉียง ผ้าคลุมไหล่กับฮู้ดพับหลัง
      M.ell(CLOTH, c, [cw - 0.2, cd - 0.1, 9.5], { ax: U, clip: [2, -9, 10] }); bust(CLOTH); const fy = cd + (f ? 1.7 : 0.6), g = M.grp(); for (const [a, b] of [[at(5.6 * sx, 3.4, 20, U), at(0, fy, 14.4, U)], [at(0, fy, 14.4, U), at(-6 * sx, 3.4, 6.4)], [at(5 * sx, -4, 19, U), at(-6 * sx, -3.4, 6.4)]]) M.cone(LEATHER, a, b, 1.5, 1.5, { g, flat: [mv(U, [0, 1, 0]), 1.8] }); M.box(GOLD, at(0.2, fy + 0.7, 14.4, U), [1.4, 0.5, 1.4], { ax: mm(U, ry(40)), rnd: 0.3 });
      const p = at(0, -0.3, 15.8, U), h = [12.8 * (f ? 0.86 : 1), 8.8 * (f ? 0.96 : 1), 10.4]; M.ell(CAPE, p, h, { ax: U, clip: [2, 1.6, 11] }); M.ell(WOOD, p, [h[0] + 0.5, h[1] + 0.5, h[2] + 0.3], { ax: U, clip: [2, 0.8, 2.4] }); M.ell(CAPE, at(0, -5, 22.4, U), [7 * sx, 4.4, 4.2], { ax: mm(U, rx(-18)) }); M.ell(GOLD, at(0, 5.6 + (f ? 0.5 : 0), 21.6, U), [1.7, 1, 1.7], { ax: U });
    } else {
      M.ell(STEEL, c, [cw, cd, 9.6], { ax: U, clip: [2, -7.2, 10] }); M.ell(GOLD, c, [cw + 0.5, cd + 0.5, 9.9], { ax: U, clip: [2, -7.8, -5.7] }); bust(STEEL);
      if (top === 'knight') { M.ell(CLOTH, at(0, 0.5, 15.6, U), [cw * 0.52, cd + 0.75 + (f ? 1.1 : 0), 9.4], { ax: U, clip: [2, -8, 6] }); M.box(GOLD, at(0, cd + 0.9 + (f ? 1.1 : 0), 17, U), [2, 0.5, 2], { ax: mm(U, ry(45)) }); M.cone(STEEL, at(0, 0, 22.6, U), at(0, 0.2, 25.4, U), 5.4 * sx, 5 * sx); }
      M.cone(GOLD, at(0, 0.3, 22.4, U), at(0, 0.5, 24.4, U), 4.1 * sx, 3.6 * sx); M.cone(STEEL, at(0, 0.3, 21, U), at(0, 0.5, 22.8, U), 6 * sx, 4.6 * sx);
    }
    for (const { sgn, sj, el, ha } of s.arms) {
      const t = f ? 0.88 : 1, d1 = unit(sub(el, sj)), d2 = unit(sub(ha, el)), a = unit(cross(d1, [0, 1, 0.01])), ax = cols(a, unit(cross(a, d1)), mul(d1, -1)), pc = add(add(sj, mv(U, [sgn * 0.7, 0, 0.9])), mul(d1, 0.6)), al = l => add(el, mul(d2, l));
      if (top === 'cowboy') { M.cone(CLOTH, sj, el, 3.5 * t, 2.9 * t); M.cone(CLOTH, el, al(8), 2.9 * t, 2.5 * t); M.cone(LEATHER, al(6), al(9), 3.1 * t, 3 * t); }
      else if (top === 'samurai') { M.cone(WHITE, sj, el, 3.4 * t, 3.6 * t); M.cone(CAPE, el, al(8.6), 3 * t, 2.6 * t); M.cone(STEEL, al(2.6), al(8.4), 3.2 * t, 2.8 * t); const o = mm(U, ry(sgn * 14)); for (const [z, m] of [[1.6, STEEL], [-1.4, CLOTH], [-4.6, CLOTH], [-7.2, GOLD]]) M.box(m, add(pc, mv(o, [sgn * (2.6 - z * 0.06), 0, z])), [0.7, 4.4 * t, m === GOLD ? 0.5 : 1.5], { ax: o, rnd: 0.4 }); }
      else if (top === 'light') { const g = M.grp(); M.cone(CLOTH, sj, el, 3.2 * t, 2.7 * t, { g }); M.cone(CLOTH, el, al(3), 2.7 * t, 2.6 * t, { g }); M.cone(WHITE, al(1.6), al(8.8), 2.85 * t, 2.5 * t); for (const l of [3.2, 5.4, 7.6]) M.cone(LEATHER, al(l), al(l + 0.6), 3.02 * t - l * 0.04); }
      else if (top === 'gown') { const g = M.grp(); M.cone(CLOTH, sj, el, 3.7 * t, 3.7 * t, { g }); M.cone(CLOTH, el, al(8), 3.7 * t, 4.7 * t, { g, clip: [-6, 8.4] }); M.cone(GOLD, al(7.4), al(8.6), 5.05 * t, 5.15 * t, { clip: [-0.2, 1.3] }); const L = K && K.has('sleeveR') ? K.get(sgn > 0 ? 'sleeveR' : 'sleeveL') : null; if (L) { sheet(M, L, CLOTH, 3, 3.3, 2.4, false, g); M.abs = true; const e = L.map(a => a[2]), h = M.grp(); for (let i = 0; i < 2; i++) M.cone(GOLD, e[i], e[i + 1], 1.6, 1.6, { g: h, flat: [cross(sub(e[i + 1], e[i]), [0, 0, 1]), 1.1] }); M.abs = false; } else { const x = { g, flat: [mv(U, [1, 0, 0]), 1.7] }; M.cone(CLOTH, al(5), add(al(6), [0, -1, -7]), 3.6 * t, 4.2 * t, x); M.cone(GOLD, add(al(6), [0, -1.2, -9.4]), add(al(6), [0, -1.3, -10.2]), 4 * t, 4 * t, { flat: x.flat }); } }
      else if (top === 'ranger') { M.cone(CLOTH, sj, el, 3.5 * t, 3.1 * t); M.cone(LEATHER, al(-0.6), al(8.8), 3.2 * t, 2.7 * t); M.cone(GOLD, al(1.4), al(2.2), 3.4 * t, 3.35 * t); M.cone(GOLD, al(6.4), al(7.2), 3.1 * t, 3.05 * t); }
      else { M.cone(CLOTH, sj, el, 3.2 * t, 2.7 * t); M.cone(STEEL, al(-0.2), sub(ha, mul(d2, 1.4)), 3.15 * t, 2.55 * t); M.cone(GOLD, al(0.1), al(1.1), 3.6 * t, 3.5 * t); const k = top === 'knight' ? 1.24 : 1, ps = [4.1 * t * k, 4.4 * t * k, 4.2 * t * k]; M.ell(STEEL, pc, ps, { ax, clip: [2, -2.3, 9] }); M.ell(GOLD, pc, ps.map(q => q + 0.45), { ax, clip: [2, -2.9, -1.4] }); if (top === 'knight') M.cone(GOLD, add(pc, mv(U, [sgn * 2, 0, 3.6])), add(pc, mv(U, [sgn * 5.4, 0, 7.6])), 1.6, 0.4); }
      M.ell(GLOVE, ha, [2.5 * t, 2.5 * t, 2.7 * t]);
    }
    if (K && K.has('cape')) sheet(M, K.get('cape'), top === 'cowboy' ? LEATHER : CAPE, 2, 2.65, 1.5, false);
    else if (top === 'light') { if (K && K.has('scarf')) for (const a of K.get('scarf')) { M.abs = true; const g = M.grp(); for (let j = 0; j < 4; j++) M.cone(CAPE, a[j], a[j + 1], [1.7, 2.1, 2.3, 2.2][j], [2.1, 2.3, 2.2, 1][j], { g, k: 0.7, flat: [cross(sub(a[j + 1], a[j]), a.c), 1.9] }); M.abs = false; } else for (const q of [1, -1]) { const g = M.grp(), P0 = [at(q * 2, -5, 23, U), at(q * 3.6, -9, 18.4, U), at(q * 4.6, -10.4, 12.6, U), at(q * 5.6, -11, 7.4 - q, U)]; for (let i = 0; i < 3; i++) M.cone(CAPE, P0[i], P0[i + 1], [1.7, 2.2, 2.2][i], [2.2, 2.2, 1][i], { g, k: 0.7, flat: [mv(U, [0, 1, 0]), 1.9] }); } }
    else if (!sitting && top !== 'samurai' && top !== 'gown') {                         // ผ้าคลุม (คาวบอยเป็นชายเสื้อโค้ตหนัง)
      const g = M.grp(), n = P.tuck ? [6, 6, 5] : top === 'ranger' ? [10, 10, 8] : top === 'cowboy' ? [12, 12, 8] : [12, 13, 12], CM = top === 'cowboy' ? LEATHER : CAPE; for (let i = -2; i <= 2; i++) { let q = at(i * 2.7 * sx, -4.6 * sy, 21.6 - Math.abs(i) * 0.5, U); const wv = 1.1 * Math.sin(i * 2.1 + P.csw * 0.35); for (const [L, da, sp, r] of [[n[0], 0.55, 0.75, 2.2], [n[1], 1, 0.95, 2.5], [n[2], 1.55, 0.8, 2.6]]) { const an = 4 + P.cape * da + wv * 2, e = add(q, mv(B, [i * sp + S(P.csw) * L * da * 0.6, -S(an) * L, -C(an) * L])); M.cone(CM, q, e, r - 0.25, r, { g, k: 0.7, flat: [mv(B, [0, 1, 0.1]), 1.35] }); q = e; } }
    }
  }

  // ---- ผ้าที่จำลองจริง (cloth.js) จุดอยู่ในแกนโลกแล้ว จึงวาดแบบ abs
  // pat = ลวดลาย [ชนิด, สี, ขนาด, น้ำหนัก, ระยะห่างของเส้นผ้า, 1 = วัดจากชาย]
  function sheet(M, L, m, r0, r1, flat, ring, g, pat) {
    M.abs = true; g = g || M.grp(); const n = L.length; for (let i = 0; i < n; i++) { let v = 0; if (pat && pat[5]) for (let j = 1; j < L[i].length; j++) v -= len(sub(L[i][j], L[i][j - 1])); const a = L[i], p = L[ring ? (i + n - 1) % n : Math.max(0, i - 1)], q = L[ring ? (i + 1) % n : Math.min(n - 1, i + 1)], k = a.length - 1; for (let j = 0; j < k; j++) { const N = cross(sub(a[j + 1], a[j]), sub(q[j + 1], p[j + 1])); M.cone(m, a[j], a[j + 1], mix(r0, r1, j / k), mix(r0, r1, (j + 1) / k), { g, k: 0.7, flat: [len(N) > 1e-3 ? N : [0, 1, 0], flat], pat: pat && [pat[0], pat[1], pat[2], pat[3], i * (pat[4] || 3), v] }); if (pat) v += len(sub(a[j + 1], a[j])); } } M.abs = false; return g;
  }
  function skirt(M, s, K, low, fl) {
    const { at, B, sx, f } = s, L = K.get('skirt');
    if (low === 'samurai') {
      M.ell(CAPE, at(0, 0, 0, B), [8.2 * sx * fl, 6.8, 8], { ax: B, clip: [2, -5, 4] }); M.abs = true; for (const a of L) { const c = a.c; for (const [j, t, m, h] of [[0, 0.5, CLOTH, 1.7], [1, 0.42, CLOTH, 1.7], [1, 1, GOLD, 0.5]]) { const d = unit(sub(a[j + 1], a[j])), x = unit(sub(c, mul(d, dot(c, d)))), n = cross(x, d); M.box(m, mix3(a[j], a[j + 1], t), [2.7 * sx, 0.55, h], { ax: cols(x, mul(n, -1), mul(d, -1)), rnd: 0.4 }); } } M.abs = false; return;
    }
    const k = low === 'knight'; M.ell(k ? STEEL : CLOTH, at(0, 0, 1, B), [7.9 * sx * fl, 6.5 + (f ? 0.6 : 0), k ? 14 : 9], { clip: [2, k ? -7.6 : -3.4, 3], ax: B }); if (k) M.ell(GOLD, at(0, 0, 1, B), [8.2 * sx * fl, 6.8 + (f ? 0.6 : 0), 14.2], { clip: [2, -8.2, -6.6], ax: B });
    // ผืนผ้า ชายเดินเส้นรอบเป็นแถบเดียว และแถบขาวกลางหน้าที่ติดไปกับผืนผ้า
    const n = L.length, tip = a => a[a.length - 1], dir = a => unit(sub(tip(a), a[a.length - 2])), c = mul(L.reduce((q, a) => add(q, tip(a)), [0, 0, 0]), 1 / n), out = p => { const o = sub(p, c); return unit([o[0], o[1], 0]); }; sheet(M, L.map(a => [...a.slice(0, -1), sub(tip(a), mul(dir(a), 1.4))]), CLOTH, 3.1, 4.1, 2.7, true); M.abs = true;
    const long = low === 'gown', g = M.grp(), m = f && !k && !long ? WHITE : low === 'ranger' ? WOOD : GOLD, e = L.map(a => add(add(tip(a), mul(dir(a), 2.5)), mul(out(tip(a)), 0.5))); for (let i = 0; i < n; i++) { const p = e[i], q = e[(i + 1) % n], z1 = L[i].length - 2, w = sub(mix3(p, q, 0.5), mix3(L[i][z1], L[(i + 1) % n][z1], 0.5)); M.cone(m, p, q, f ? 1.9 : 1.7, f ? 1.9 : 1.7, { g, k: 0.5, flat: [cross(sub(q, p), w), 1.2] }); }
    if (low === 'ranger') { M.abs = false; return; } const t = M.grp(), A = L[0], E = L[n - 1], z = A.length - 1, mid = j => mix3(A[j], E[j], 0.5), x = unit(A.reduce((q, a, j) => j ? add(q, sub(a, E[j])) : q, [0, 0, 0])), P = []; for (let j = 0; j <= z; j++) { const o = unit(cross(x, sub(mid(Math.min(z, j + 1)), mid(Math.min(z, j + 1) - 1)))); P.push(add(j === z ? add(mid(z), mul(dir(A), 1.2)) : mid(j), mul(o, 2.1))); } for (let j = 0; j < z; j++) M.cone(long ? CAPE : WHITE, P[j], P[j + 1], 2.5, 2.8, { g: t, k: 0.6, flat: [cross(x, sub(P[j + 1], P[j])), 3.4] }); M.abs = false;
  }

  const star = (M, c, U) => { const g = M.grp(); for (let i = 0; i < 5; i++) { const a = i * 72; M.cone(GOLD, c, add(c, mv(U, [S(a) * 2.6, 0.2, C(a) * 2.6])), 1.1, 0.35, { g, flat: [mv(U, [0, 1, 0]), 1.6] }); } };

  // หมวก  หน่วยเดียวกับหัว
  // ปอยผมที่ห้อยหรือยื่นไปข้างหลังไหวตาม s.sway (โคน, ปลาย)
  const swing = (s, x, y, z) => { const q = s.sway; if (!q) return [0, 0, 0]; const c = v => v < 0 ? 0 : v > 1 ? 1 : v, w = c(c((13 - z) / 26) * (y > 4 ? 0.3 : 1) + c((-13 - y) / 10) * 0.55), t = w * w; return [q[0][0] * w + q[1][0] * t, q[0][1] * w + q[1][1] * t, q[0][2] * w + q[1][2] * t]; };
  function helmet(M, s, kind) {
    const fr = H.FRAMES[kind]; if (fr && fr.helmet) { fr.helmet(new H.Tailor(M, s, 'helmet')); M.head = false; return; }
    const { neck, H: Hd } = s, p = (x, y, z) => add(neck, mul(mv(Hd, [x * SLIM, y, z]), HEAD)); M.head = true;
    if (kind === 'cowboy') { const T = mm(Hd, rx(6)), g = { ax: T, g: M.grp(), k: 1 }; M.ell(LEATHER, p(0, -1.4, 21.4), [20, 18.5, 2], g); for (const q of [1, -1]) M.ell(LEATHER, p(q * 15.4, -1.4, 23.4), [5, 12, 2.2], { ax: mm(T, ry(-q * 34)), g: g.g, k: 1 }); const c = { ax: T, g: M.grp(), k: 2 }; M.ell(LEATHER, p(0, -2, 26), [11.6, 12, 7.4], c); for (const q of [1, -1]) M.ell(LEATHER, p(q * 4.4, -2, 31), [5.4, 9, 4.6], c); M.ell(CAPE, p(0, -2, 24), [12.3, 12.7, 9], { ax: T, clip: [2, -1.4, 1.6] }); M.box(GOLD, p(0, 10.4, 24.6), [1.8, 0.7, 1.5], { ax: T }); }
    if (kind === 'samurai') { M.ell(STEEL, p(0, -2.2, 18.6), [13.4, 13.6, 13], { ax: Hd, clip: [2, 1.4, 20] }); M.ell(GOLD, p(0, -2.2, 18.6), [14, 14.2, 13.4], { ax: Hd, clip: [2, 0.6, 2.4] }); for (const [z, r] of [[14.6, 14.6], [11, 15.8], [7.4, 16.8]]) M.ell(z === 11 ? GOLD : CLOTH, p(0, -7.4, z), [r, r * 0.84, 9], { ax: Hd, clip: [2, z === 11 ? -0.5 : -1.7, z === 11 ? 0.5 : 1.7] }); for (const q of [1, -1]) { const g = { g: M.grp(), k: 0.5, flat: [mv(Hd, [0, 1, 0]), 1.8] }, t = [[1, 11, 22], [7, 12.6, 27], [11.6, 11.8, 34], [11, 10, 41]].map(([x, y, z]) => p(x * q, y, z)); for (let i = 0; i < 3; i++) M.cone(GOLD, t[i], t[i + 1], [2.6, 2.2, 1.7][i], [2.2, 1.7, 0.4][i], g); } M.ell(GEM, p(0, 12, 22), [2.6, 1.6, 2.6], { ax: Hd }); M.cone(GOLD, p(0, -2.4, 30.6), p(0, -2.4, 33), 1.6, 1.1); }
    if (kind === 'knight') { M.ell(STEEL, p(0, -2.2, 18), [13.2, 13.4, 13.2], { ax: Hd, clip: [2, 1.6, 20] }); M.ell(STEEL, p(0, -4, 15), [13.4, 12.4, 15], { ax: Hd, clip: [1, -13, 1.6] }); for (const q of [1, -1]) M.ell(STEEL, p(q * 11, 2.4, 9.4), [2.2, 5.4, 8], { ax: Hd }); M.ell(GOLD, p(0, -2.2, 18), [13.8, 14, 13.6], { ax: Hd, clip: [2, 1, 2.8] }); M.cone(GOLD, p(0, 11.6, 20), p(0, 12.2, 12.6), 1.3, 0.8); const g = { g: M.grp(), k: 1.5 }, t = [[0, 4, 31], [0, -5, 36], [0, -14, 34], [0, -20, 26], [0, -21, 16]].map(q => add(p(...q), swing(s, ...q))); for (let i = 0; i < 4; i++) M.cone(CAPE, t[i], t[i + 1], [2, 3.6, 4, 3.4][i], [3.6, 4, 3.4, 0.7][i], g); }
    M.head = false;
  }
  // โล่: c = กลางโล่, n = ทิศหน้าโล่  ทรงเพิ่มจากไอเท็ม: SHIELDS[ชื่อ](M, { p(ข้าง, หน้า, สูง), n, ax })
  const SHIELDS = {};
  function shield(M, c, n, kind, up) {
    n = unit(n); const z = unit(sub(up, mul(n, dot(up, n)))), x = cross(n, z), ax = cols(x, n, z), p = (a, b, d) => add(c, add(add(mul(x, a), mul(n, b)), mul(z, d))); M.board = { c, ax, p, n };
    if (SHIELDS[kind]) return SHIELDS[kind](M, { p, n, ax });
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

  // หมวกแต่ละแบบบังผมแค่ไหน: ไม่มี = เห็นหมด  hood = ฮู้ด เหลือแค่หน้าม้า  full = ไม่เห็นผมเลย  นอกนั้น = ซ่อนปอยที่จะทะลุหมวก
  const hides = k => !k ? 0 : H.FRAMES[k] && H.FRAMES[k].hair || (k === 'full' ? 3 : k === 'hood' ? 2 : 1);
  function hair(M, s, style, kind) {
    const hat = hides(kind); if (hat === 3) return;
    const { neck, H: Hd } = s, p = (x, y, z) => { const o = mv(Hd, [x * SLIM, y, z]), w = swing(s, x, y, z); return [neck[0] + o[0] * HEAD + w[0], neck[1] + o[1] * HEAD + w[1], neck[2] + o[2] * HEAD + w[2]]; }; M.head = true; M.grp();
    const lock = (a, b, r1, r2) => { if (hat === 1 && a[1] < -8 && b[2] > 18) { a = [a[0], a[1], 14.6]; b = [b[0], b[1] * 0.94, 10.6]; } if (!hat || (hat === 2 ? Math.min(a[1], b[1]) > 0.5 && Math.max(a[2], b[2]) < 27 : Math.max(a[2], b[2]) < 24.5)) M.cone(HAIR, p(...a), p(...b), r1, r2 === undefined ? 0.35 : r2); }, cap = (z, lo) => M.ell(HAIR, p(0, -3, z), [12.2, 11.7, 11.6], { ax: Hd, clip: [2, lo, 20] }), top = (x, y, r) => 17 + 11.6 * Math.sqrt(Math.max(0.02, 1 - (x / 12.2) ** 2 - ((y + 3) / 11.7) ** 2)) - r * 0.82, fringe = (x, y, e, r1, r2) => lock([x, y, top(x, y, r1)], e, r1, r2);
    const strands = (n, lo, r) => { if (hat === 2) return; r = r || 1.7; for (let i = 0; i < n; i++) { const t = -118 + 236 * i / (n - 1), g = M.grp(); let q = null; for (const ph of hat ? [74, lo] : [14, 42, 70, lo]) { const e = p(12 * S(ph) * S(t), -3 - 11.4 * S(ph) * C(t), 17 + 11.3 * C(ph)); if (q) M.cone(HAIR, q, e, r * (ph === 42 ? 0.8 : 1), r, { g }); q = e; } } };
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
      cap(16.8, -9.4); for (const [x, dx, z] of [[-8, -2.6, 13.6], [-4, -2.4, 15.2], [0, -2, 16.2], [4, -1, 16], [7.6, 0.8, 14.4]]) fringe(x + 1.4, 4.4, [x + dx, 12 - Math.abs(x + dx) * 0.36, z], 3, 0.6); for (const q of [1, -1]) lock([q * 10.6, 1, 20], [q * 11, 3, 1.6], 2.3, 0.5); strands(8, 104, 1.4); if (hat !== 2) {
      M.cone(GEM, p(0, -12, 24.6), p(0, -13.8, 25.6), 3.5, 3.5);
      const pts = [[0, -14.4, 25.8], [0, -21, 23], [0, -22.8, 13], [0.6, -21, 1.6], [0, -18.6, -8]], rr = [3.6, 4.7, 4.9, 3.9, 0.6], g = M.grp(); for (let i = 0; i < 4; i++) M.cone(HAIR, p(...pts[i]), p(...pts[i + 1]), rr[i], rr[i + 1], { g, k: 1 }); lock([2.4, -21, 22], [4.6, -22, -2], 3.2, 0.5); lock([-2.4, -21, 22], [-4.6, -22, 0.6], 3.2, 0.5); }
    } else if (style === 'bob') {
      cap(17, -11); [-8.4, -5, -1.4, 2.4, 6, 9.2].forEach((x, i) => fringe(x * 0.8 + 1, 4.6, [x * 1.02 - 1, 12.2 - Math.abs(x) * 0.42, 14.6 + (i % 2)], 3.1, 1)); strands(9, 92); for (const q of [1, -1]) { lock([q * 9.6, 1, 18.6], [q * 10.6, 4, 3.6], 3.6, 1.1); lock([q * 10.8, -2, 18], [q * 11, 1.4, 1.8], 4.4, 1.3); lock([q * 8.6, -7.6, 17], [q * 8.4, -7.2, 0.8], 4.8, 1.5); } for (const x of [-4, 0, 4]) lock([x, -10.6, 17], [x * 1.1, -10.6, 0.6], 4.8, 1.6); if (!hat) M.box(GEM, p(-10.2, 5.4, 19.4), [0.6, 2.6, 0.8], { ax: mm(Hd, rz(30)) });
    }
    M.head = false;
  }
  Object.assign(H, { MAX, TAGS, PAT, FRAMES: {}, V3: { add, sub, mul, dot, cross, len, unit, mix, mix3, rx, ry, rz, mv, mm, col, cols, S, C, I, qm, mq, qmul, qinv, qn, qlog, qexp, slerp }, CH, NV, MAT: { SKIN, HAIR, CLOTH, STEEL, GOLD, PANTS, LEATHER, CAPE, WHITE, BLADE, GEM, GLOVE, WOOD, EYE, SHINE, BLUSH, A: 14, B: 15, C: 16, D: 17, GLOW: 21, GLOW2: 22, GLOW3: 23 }, Model, solve, body, lower, upper, head, hair, helmet, shield, SHIELDS, sheet, swing, reach, aim, HIPZ, TALL, HEAD, SLIM });
})();

// ==== ผ้าคลุม กระโปรง ผ้าหน้าเอว และผม ที่ไหวตามแรงจริง: แรงโน้มถ่วง ลมจากการวิ่ง แรงเหวี่ยงตอนหมุน และการชนขากับลำตัว
// จุดทุกจุดอยู่ในแกนโลกเทียบเท้า (x ขวา, y เข้าจอ, z ขึ้น) หน่วยตัวละคร  ไม่แตะ DOM
(function () {
  const H = globalThis.AldriaHeroes, { add, sub, mul, unit, mv, S, C } = H.V3, G = 560, DRAG = 0.024;
  class Cloth {
    constructor() { this.key = ''; this.S = []; this.t = 0; this.hair = null; this.gust = 0; }
    has(id) { return this.S.some(s => s.id === id); }
    get(id) { return this.S.filter(s => s.id === id).map(s => { const o = []; for (let j = 0; j < s.n; j++) { const i = (s.i + j) * 3; o.push([this.p[i], this.p[i + 1], this.p[i + 2]]); } o.c = s.c; return o; }); }
    // จัดเส้นผ้าตามชุดที่ใส่
    layout(s) {
      const g = s.gear || {}, W = H.FRAMES, own = k => W[k] || k === 'bare', key = [W[g.helmet] ? g.helmet : '', g.top, g.bottom, s.sex, ...(s.sews || []).map(q => q.id)].join(); if (key === this.key) return false; this.key = key; this.S = []; this.L = []; this.arms = this.hull = false; let n = 0; const f = s.f, sx = s.sx, sy = s.sy, put = (id, seg, o) => { const q = Object.assign({ id, seg, i: n, n: seg.length + 1, stiff: 0, gap: 1.3, c: [1, 0, 0] }, o); this.S.push(q); n += q.n; if (q.arms) this.arms = true; if (q.hull) this.hull = true; return q; }, tie = (a, b, w0, w1, k) => { let e = 0; for (let j = 1; j < Math.min(a.n, b.n); j++) { e += a.seg[j - 1] - b.seg[j - 1]; const w = w0 + (w1 - w0) * j / (a.n - 1); this.L.push([a.i + j, b.i + j, e ? Math.hypot(w, e) : w, k]); } };
      for (const k of ['helmet', 'top', 'bottom']) { const w = W[g[k]]; if (w && w.sew && w.sew[k]) w.sew[k](new H.Sew(s, put, tie, k)); } for (const q of s.sews || []) q.fn(new H.Sew(s, put, tie, q.slot));      // ผ้าของโครงชุด และผ้าที่ชุดเอามาเอง
      if (!['samurai', 'light', 'gown'].includes(g.top) && !own(g.top)) { const len = g.top === 'cowboy' ? 6.2 : g.top === 'ranger' ? 5.7 : 7.5, c = []; for (let i = -2; i <= 2; i++) c.push(put('cape', [len, len, len, len, len], { a: q => q.at(i * 2.7 * sx, -4.6 * sy, 21.6 - Math.abs(i) * 0.5, q.U), d: q => mv(q.U, [i * 0.05, -0.2, -1]), gap: 1.7, flut: i * 0.9, torso: true, back: true })); for (let i = 0; i < 4; i++) tie(c[i], c[i + 1], 2.7 * sx, 4.1 * sx, 0.35); }
      if (g.top === 'light') for (const i of [-1, 1]) put('scarf', [5.6, 5.8, 5.8, 5.6 - i], { a: q => q.at(i * 2 * sx, -5 * sy, 23, q.U), d: q => mv(q.U, [i * 0.3, -0.75, -0.7]), t: q => mv(q.U, [1, 0, 0]), gap: 1.6 + (i > 0 ? 1.6 : 0), flut: i * 1.7, torso: true, back: true, gv: 0.62, dr: 1.3 });
      if (g.top === 'gown') for (const e of [1, -1]) { const c = [1.4, 4.8, 8].map((l, i) => put(e > 0 ? 'sleeveR' : 'sleeveL', [4.4, 5].map(v => v * (0.6 + 0.2 * i)), { a: q => { const a = q.arms.find(x => x.sgn === e); return add(add(a.el, mul(unit(sub(a.ha, a.el)), l)), [0, 0, -1.4]); }, d: () => [0, 0, -1], t: q => { const a = q.arms.find(x => x.sgn === e); return unit(sub(a.ha, a.el)); }, gap: 1, torso: true, flut: i + e })); tie(c[0], c[1], 3.3, 3.8, 0.4); tie(c[1], c[2], 3.3, 3.8, 0.4); }
      if (g.bottom === 'gown') {                                       // กระโปรงยาวถึงข้อเท้า
        const N = 12, c = [], R = [7 * sx * (f ? 1.1 : 1), 5.6 + (f ? 0.5 : 0)], fl = f ? 0.28 : 0.21, w = 2 * Math.PI * (R[0] + R[1]) / 2 / N; for (let i = 0; i < N; i++) { const a = i * 360 / N + 180 / N; c.push(put('skirt', [8.6, 8.8, 8.8], { a: q => q.at(S(a) * R[0], C(a) * R[1], 0.4, q.B), d: q => mv(q.B, [S(a) * fl, C(a) * fl, -1]), d0: q => mv(q.B, [S(a), C(a), -1]), t: q => mv(q.B, [C(a), -S(a), 0]), stiff: 0.045, gap: 1.5, flut: a * 0.05, lane: 0.3 * C(a) ** 2, leg: [S(a) >= 0 ? 0 : 1, Math.abs(S(a)) ** 0.7], hull: true })); } for (let i = 0; i < N; i++) tie(c[i], c[(i + 1) % N], w, w * 1.75, 0.3);
      } else if (!['cowboy', 'light'].includes(g.bottom) && !own(g.bottom)) {
        const low = g.bottom, c = [], A = low === 'samurai' ? [-118, -62, -20, 20, 62, 118] : Array.from({ length: 10 }, (_, i) => i * 36 + 18), R = [(low === 'samurai' ? 7.6 : 6.9) * sx * (f ? 1.1 : 1), low === 'samurai' ? 6.6 : 5.4 + (f ? 0.5 : 0)], z = low === 'knight' ? -4.6 : low === 'samurai' ? -0.6 : 0.4, seg = low === 'samurai' ? [4.2, 4.4] : low === 'knight' ? [4.4, 4.6] : low === 'ranger' ? [4, 4.4] : f ? [5.7, 6.1] : [6.5, 7];
        for (const a of A) c.push(put('skirt', seg, { a: q => q.at(S(a) * R[0], C(a) * R[1], z, q.B), d: q => mv(q.B, [S(a) * (f ? 0.34 : 0.22), C(a) * (f ? 0.34 : 0.22), -1]), t: q => mv(q.B, [C(a), -S(a), 0]), stiff: low === 'samurai' ? 0.1 : 0.045, gap: 1.5, flut: a * 0.05 })); if (low !== 'samurai') for (let i = 0; i < 10; i++) { const w = 2 * Math.PI * (R[0] + R[1]) / 20; tie(c[i], c[(i + 1) % 10], w, w * 1.45, 0.3); }
      }
      this.n = n; this.p = new Float64Array(n * 3); this.q = new Float64Array(n * 3); return true;
    }
    rest(s, M) { for (const k of this.S) { let a = M.pt(k.a(s)); const d = unit(M.w((k.d0 || k.d)(s))), fm = k.form && k.form(s).map(p => M.pt(p)); for (let j = 0; j < k.n; j++) { if (j) a = fm ? fm[j] : add(a, mul(d, k.seg[j - 1])); const i = (k.i + j) * 3; for (let x = 0; x < 3; x++) this.p[i + x] = this.q[i + x] = a[x]; } } this.hair = null; }
    // แคปซูลของขาและลำตัว [ax ay az bx by bz รัศมีa รัศมีb ใช้กับผ้าไหน: ว่าง = ทุกผืน true = ผ้าท่อนบน 2 = ผ้าที่คลุมแขน 3 = กระโปรงยาว (ไม่ให้ผ้าตกลงไประหว่างขา)]
    shapes(s, M) { const w = s.f ? 0.9 : 1, o = [], cap = (a, b, r0, r1, only) => { a = M.pt(a); b = M.pt(b); o.push([a[0], a[1], a[2], b[0], b[1], b[2], r0, r1, only]); }; cap(s.at(0, 0, 2), s.at(0, 0, 19, s.U), 6.9 * w, 6.6 * w, true); cap(s.hip, s.at(0, 0, -4, s.B), 8.2 * w, 8.4 * w, true); const hd = z => add(s.neck, mv(s.H, [0, -0.8, z])); cap(hd(2), hd(13), 8, 9.6, true); if (this.arms) for (const a of s.arms) { cap(a.sj, a.el, 3.6, 3.1, 2); cap(a.el, a.ha, 3.1, 2.8, 2); } for (const l of s.legs) { cap(l.hj, l.kn, 4.6, 3.7); cap(l.kn, l.an, 3.9, 3.4); } if (this.hull) { const [a, b] = s.legs; for (const [t, u] of [[0.55, 0], [1, 0], [1, 0.55], [1, 1]]) cap(H.V3.mix3(H.V3.mix3(a.hj, a.kn, t), a.an, u), H.V3.mix3(H.V3.mix3(b.hj, b.kn, t), b.an, u), 3.6, 3.6, 3); } return o; }
    // เตรียมผ้าให้ตรงชุด เปลี่ยนชุดแล้วปล่อยให้ผ้าทิ้งตัวก่อนหนึ่งจังหวะ
    fit(s, M, vel) { if (!this.layout(s)) return; this.rest(s, M); for (let i = 0; i < 45; i++) this.sub(s, M, 1 / 110, vel || [0, 0], [0, 0, 0]); }
    // vel, acc = ความเร็วและความเร่งของตัวบนพื้นโลก
    step(s, M, dt, vel, acc, most) { this.fit(s, M); const n = Math.min(most || 4, Math.max(1, Math.ceil(dt * 105))), h = Math.min(dt / n, 1 / 80); for (let i = 0; i < n; i++) { this.t += h; this.sub(s, M, h, vel, acc); } }
    // หมุนผ้าทั้งผืนตามตัวเมื่อเกมสั่งหันทันที
    turn(deg) { const a = C(deg), b = S(deg), f = (p, i) => { const x = p[i], y = p[i + 1]; p[i] = a * x + b * y; p[i + 1] = a * y - b * x; }; if (this.p) for (let i = 0; i < this.p.length; i += 3) { f(this.p, i); f(this.q, i); } if (this.hair) for (const k in this.hair) f(this.hair[k], 0); }
    sub(s, M, h, vel, acc) {
      const p = this.p, q = this.q, hh = h * h, damp = Math.exp(-h * 1.6), cap = this.shapes(s, M), fw = M.w(mv(s.U, [0, 1, 0])), bo = M.pt(s.at(0, 0, 14, s.U)), sp = Math.hypot(vel[0], vel[1]), T = this.t, wx = -vel[0] + Math.sin(T * 0.9) * 7, wy = -vel[1] + Math.sin(T * 0.63 + 1) * 5, wz = this.gust * (0.8 + 0.2 * Math.sin(T * 11));   // gust = ลมเวทพัดขึ้นตอนร่าย
      const lg = this.S.some(k => k.lane) && s.legs.map(l => [M.pt(l.hj), M.pt(l.kn), M.pt(l.an)]), dn = M.w(mv(s.B, [0, 0, -1]));
      for (const k of this.S) {
        let S0 = 0; const a = M.pt(k.a(s)), d = unit(M.w(k.d(s))), fm = k.form && k.form(s).map(p => M.pt(p)), gv = k.gv === undefined ? 1 : k.gv, dr = k.dr || 1; if (k.t) k.c = M.w(k.t(s)); let i = k.i * 3, rx = a[0], ry = a[1], rz = a[2]; const ax = (a[0] - p[i]) * 0.38, ay = (a[1] - p[i + 1]) * 0.38, az = (a[2] - p[i + 2]) * 0.6; p[i] = q[i] = a[0]; p[i + 1] = q[i + 1] = a[1]; p[i + 2] = q[i + 2] = a[2];
        for (let j = 1; j < k.n; j++) {
          i += 3; p[i] += ax; q[i] += ax; p[i + 1] += ay; q[i + 1] += ay; p[i + 2] += az; q[i + 2] += az; let vx = p[i] - q[i], vy = p[i + 1] - q[i + 1], vz = p[i + 2] - q[i + 2];   // ผ้าตามตัวไปบางส่วน จะได้ไม่ค้างบนหัวตอนทุบลง
 const m = Math.hypot(vx, vy, vz); if (m > 5) { const c = 5 / m; vx *= c; vy *= c; vz *= c; }
          const ux = wx - vx / h, uy = wy - vy / h, uz = wz - vz / h, u = Math.min(420, Math.hypot(ux, uy, uz)) * DRAG * dr, fl = Math.sin(T * (7 + sp * 0.045) - j * 1.25 + k.flut) * (18 + sp * 1.7) * j / k.n; q[i] = p[i]; q[i + 1] = p[i + 1]; q[i + 2] = p[i + 2];
          p[i] += vx * damp + (ux * u - acc[0] + fl * (sp > 5 ? -vel[1] / sp : 0.5)) * hh; p[i + 1] += vy * damp + (uy * u - acc[1] + fl * (sp > 5 ? vel[0] / sp : 0.5)) * hh; p[i + 2] += vz * damp + (uz * u - G * gv + fl * 0.5) * hh;
          rx += d[0] * k.seg[j - 1]; ry += d[1] * k.seg[j - 1]; rz += d[2] * k.seg[j - 1]; if (fm) { rx = fm[j][0]; ry = fm[j][1]; rz = fm[j][2]; } if (k.stiff) { p[i] += (rx - p[i]) * k.stiff; p[i + 1] += (ry - p[i + 1]) * k.stiff; p[i + 2] += (rz - p[i + 2]) * k.stiff; }
          if (k.lane) { const c = k.c, l = lg[k.leg[0]]; S0 += k.seg[j - 1]; let g = 0; for (let x = 0; x < 3; x++) g += ((S0 < 18.8 ? l[0][x] + (l[1][x] - l[0][x]) * S0 / 18.8 : l[1][x] + (l[2][x] - l[1][x]) * Math.min(1, (S0 - 18.8) / 18)) - l[0][x] - dn[x] * S0) * c[x]; const e = ((rx - p[i]) * c[0] + (ry - p[i + 1]) * c[1] + (rz - p[i + 2]) * c[2] + g * k.leg[1]) * k.lane; p[i] += c[0] * e; p[i + 1] += c[1] * e; p[i + 2] += c[2] * e; }      // กระโปรงด้านหน้าหลังกางตามขา ไม่ไหลหลุดข้างขา จึงพาดเข่าได้
        }
      }
      for (let it = 0; it < 3; it++) {
        for (const [a, b, w, k] of this.L) { const i = a * 3, j = b * 3, x = p[j] - p[i], y = p[j + 1] - p[i + 1], z = p[j + 2] - p[i + 2], l = Math.hypot(x, y, z) || 1, c = (l - w) / l * 0.5 * (l > w ? k : k * 0.6); p[i] += x * c; p[i + 1] += y * c; p[i + 2] += z * c; p[j] -= x * c; p[j + 1] -= y * c; p[j + 2] -= z * c; }
        for (const k of this.S) { let i = k.i * 3; for (let j = 1; j < k.n; j++) { const a = i; i += 3; const x = p[i] - p[a], y = p[i + 1] - p[a + 1], z = p[i + 2] - p[a + 2], l = Math.hypot(x, y, z) || 1, c = (l - k.seg[j - 1]) / l, u = j === 1 || it === 2 ? 0 : 0.3; p[a] += x * c * u; p[a + 1] += y * c * u; p[a + 2] += z * c * u; p[i] -= x * c * (1 - u); p[i + 1] -= y * c * (1 - u); p[i + 2] -= z * c * (1 - u); } }
        for (const k of this.S) for (let j = 1; j < k.n; j++) {
          const i = (k.i + j) * 3; if (k.back) { const f = (p[i] - bo[0]) * fw[0] + (p[i + 1] - bo[1]) * fw[1] + (p[i + 2] - bo[2]) * fw[2] + 5.4 - j * 0.5; if (f > 0) { p[i] -= fw[0] * f; p[i + 1] -= fw[1] * f; p[i + 2] -= fw[2] * f; q[i] -= fw[0] * f * 0.6; q[i + 1] -= fw[1] * f * 0.6; q[i + 2] -= fw[2] * f * 0.6; } }   // ผ้าคลุมอยู่ฝั่งหลังเสมอ ไม่พลิกมาบังหน้าอก
          for (const c of cap) { if (c[8] && !(c[8] === 2 ? k.arms : c[8] === 3 ? k.hull : k.torso)) continue; const bx = c[3] - c[0], by = c[4] - c[1], bz = c[5] - c[2], x = p[i] - c[0], y = p[i + 1] - c[1], z = p[i + 2] - c[2]; let t = (x * bx + y * by + z * bz) / (bx * bx + by * by + bz * bz + 1e-9); t = t < 0 ? 0 : t > 1 ? 1 : t; const ox = x - bx * t, oy = y - by * t, oz = z - bz * t, l = Math.hypot(ox, oy, oz) || 1e-3, r = c[6] + (c[7] - c[6]) * t + k.gap; if (l < r) { const e = (r - l) / l; p[i] += ox * e; p[i + 1] += oy * e; p[i + 2] += oz * e; q[i] += (p[i] - q[i]) * 0.12; q[i + 1] += (p[i + 1] - q[i + 1]) * 0.12; q[i + 2] += (p[i + 2] - q[i + 2]) * 0.12; } }
          if (p[i + 2] < 1.6) p[i + 2] = 1.6;
        }
      }
      for (const k of this.S) { let i = k.i * 3; for (let j = 1; j < k.n; j++) { const a = i; i += 3; const x = p[i] - p[a], y = p[i + 1] - p[a + 1], z = p[i + 2] - p[a + 2], l = Math.hypot(x, y, z), w = k.seg[j - 1] * 1.25; if (l > w) { const c = w / l - 1; for (const [n, v] of [[0, x], [1, y], [2, z]]) { p[i + n] += v * c; q[i + n] += v * c * 0.6; } } } }      // ผ้าไม่ยืดเกิน 1.25 เท่า แม้ตัวกระชากแรง
      // ผม: สปริงสองชั้นที่ท้ายทอย ปลายตามโคน
      const r = M.pt(add(s.neck, mul(mv(s.H, [0, -13, 4]), 0.76))); if (!this.hair) this.hair = { m: r.slice(), v: [0, 0, 0], a: [0, 0, 0], b: [0, 0, 0], bv: [0, 0, 0], r }; const w = this.hair, rv = [0, 1, 2].map(x => (r[x] - w.r[x]) / h); w.r = r; const W = [wx, wy, wz * 0.9], K = 230, D = 9.5;
      for (let x = 0; x < 3; x++) { const o = w.m[x] - r[x], rel = W[x] - w.v[x]; w.v[x] += (-K * o - D * (w.v[x] - rv[x]) + rel * Math.min(420, Math.abs(rel)) * 0.034 - (acc[x] || 0) * 0.8) * h; w.m[x] += w.v[x] * h; w.a[x] = w.m[x] - r[x]; w.bv[x] += (-170 * (w.b[x] - w.a[x]) - 7 * w.bv[x]) * h; w.b[x] += w.bv[x] * h; }
    }
    // ระยะที่ผมไหวในแกนของตัวละคร [โคน, ปลาย]
    sway(M) { if (!this.hair) return null; const lim = v => { const l = Math.hypot(...v), k = l > 0.01 ? 6.5 * Math.tanh(l / 6.5) / l : 1; return mul(v, k); }, inv = v => { const R = M.R, a = [R[0] * v[0] + R[3] * v[1] + R[6] * v[2], R[1] * v[0] + R[4] * v[1] + R[7] * v[2], R[2] * v[0] + R[5] * v[1] + R[8] * v[2]], F = M.F; return F ? [F[0] * a[0] + F[3] * a[1] + F[6] * a[2], F[1] * a[0] + F[4] * a[1] + F[7] * a[2], F[2] * a[0] + F[5] * a[1] + F[8] * a[2]] : a; }; return [inv(lim(this.hair.a)), inv(lim(this.hair.b))]; }
  }
  H.Cloth = Cloth;
})();

// ==== ช่างตัดเสื้อ: ตัดชุดทั้งตัวจากกระดูกจริง ใช้กับโครงใน FRAMES ข้างล่าง และชุดที่ลงทะเบียนใน AldriaGear.SETS (make กับ sew)  ไม่แตะ DOM
// Tailor = วาดเสื้อ กางเกง หมวก  จุด u(x,y,z) เทียบอก t ลำตัว b สะโพก h หัว    Sew = เย็บผ้าที่พลิ้วจริง แล้ว Tailor.cloth / strand วาดตามเส้นผ้านั้น
(function () {
  const H = globalThis.AldriaHeroes, { add, sub, mul, dot, cross, len, unit, mix, mix3, rx, ry, rz, mv, mm, cols, S: sin, C: cos } = H.V3, { STEEL, LEATHER } = H.MAT;
  const arc = (n, a, b, f) => Array.from({ length: n }, (_, i) => f(n > 1 ? mix(a, b, i / (n - 1)) : a, i)), lerpR = (R, i, n) => R.length === 2 ? mix(R[0], R[1], i / n) : R[i];

  class Tailor {
    constructor(M, s, slot) { this.M = M; this.s = s; this.slot = slot; this.f = s.f; this.K = s.cloth; this.sit = s.P.sit > 0.5; this.low = this.sit && slot === 'bottom'; this.time = s.time || 0; this.sx = s.sx; this.sy = s.sy; this.fl = s.f ? 1.13 : 1; this.cw = s.f ? 6.9 : 8.1; this.cd = s.f ? 5.4 : 5.9; this.B = s.B; this.T = s.T; this.U = s.U; this.Hd = s.H; }
    // วัสดุ c = H.MAT.*   q.pat = [H.PAT.*, วัสดุที่สอง, ขนาด, น้ำหนัก]
    cone(c, a, b, r1, r2, q) { this.M.cone(c, a, b, r1, r2 === undefined ? r1 : r2, q); return this; }
    ell(c, p, h, q) { this.M.ell(c, p, typeof h === 'number' ? [h, h, h] : h, q); return this; }
    box(c, p, h, q) { this.M.box(c, p, h, q); return this; }
    // เส้นผ้าของช่องนี้ (ชื่อเดียวกันคนละช่องไม่ปนกัน)
    lines(id) { return this.K ? this.K.get(this.slot + ':' + id) : []; }
    g() { return this.M.grp(); }
    // จุดในแกนของอก (u) ลำตัว (t) สะโพก (b) หัว (h) และทิศในแกนเดียวกัน (uv tv bv hv)
    u(x, y, z) { return this.s.at(x, y, z, this.U); } t(x, y, z) { return this.s.at(x, y, z); } b(x, y, z) { return this.s.at(x, y, z, this.B); }
    h(x, y, z, w) { const s = this.s, p = add(s.neck, mul(mv(s.H, [x * H.SLIM, y, z]), H.HEAD)); return w && s.sway ? add(p, mul(s.sway[1], w)) : p; }
    uv(v) { return mv(this.U, v); } tv(v) { return mv(this.T, v); } bv(v) { return mv(this.B, v); } hv(v) { return mv(this.Hd, v); }
    // จุดบนผิวอก ด้านหน้าหรือหลัง  o = ลอยจากผิว
    front(x, z, o) { const f = (y, a, b, zc, h) => y + b * Math.sqrt(Math.max(0, 1 - (x / a) ** 2 - ((z - zc) * H.TALL / h) ** 2)); let y = f(0.3, this.cw, this.cd, 16.2, 9.6); if (this.f) y = Math.max(y, Math.abs(x) < 6 ? f(2.8, 6, 4.2, 16.4, 3.9) : 0); return this.u(x, Math.max(y, 2.4) + (o || 0), z); }
    back(x, z, o) { return this.u(x, 0.3 - this.cd * Math.sqrt(Math.max(0.05, 1 - (x / this.cw) ** 2 - ((z - 16.2) * H.TALL / 9.6) ** 2)) - (o || 0), z); }
    // หมวกและของบนหัวใช้หน่วยเดียวกับหัว
    hd(f) { const M = this.M; M.head = true; f(this); M.head = false; return this; }
    tube(c, P, R, q) { q = Object.assign({ g: this.g() }, q); const n = P.length - 1; for (let i = 0; i < n; i++) this.cone(c, P[i], P[i + 1], lerpR(R, i, n), lerpR(R, i + 1, n), q); return this; }
    ring(c, P, r, q) { return this.tube(c, [...P, P[0]], [r, r], q); }
    // แขนขาสองท่อน a-b-d: ท่อนล่างเล็กกว่านิดเดียวตรงข้อ (ผิวไม่ทับกันพอดี ลายไม่แตกเป็นเม็ด) และลายต่อจากท่อนบน  q2 = ของเพิ่มเฉพาะท่อนล่าง
    limb(c, a, b, d, r1, r2, r3, q, q2) { const o = Object.assign({ g: this.g() }, q), t = o.pat; this.cone(c, a, b, r1, r2, o); return this.cone(c, b, d, r2 - 0.12, r3, Object.assign({}, o, t && { pat: [t[0], t[1], t[2], t[3], t[4] || 0, (t[5] || 0) + len(sub(b, a))] }, q2)); }

    // ---- ขา
    legs(f) { this.s.legs.forEach((L, i) => { const sd = unit(sub(L.an, L.kn)), td = unit(sub(L.kn, L.hj)), kz = unit(sub(td, sd)), a = len(kz) > 0.1 ? kz : [0, 0, 1], z = mul(unit(add(sd, td)), -1), y = unit(sub(L.n, mul(z, dot(L.n, z)))), A = mm(L.F, rx(L.tp)); f(Object.assign({}, L, { sgn: i ? -1 : 1, sd, td, A, z, y, knee: cols(cross(y, z), y, z), on: l => add(L.kn, mul(sd, l)), th: l => add(L.hj, mul(td, l)), low: l => add(L.an, mul(sd, -l)), a: v => add(L.an, mv(A, v)) })); }); return this; }
    pelvis(c, q) { this.ell(c, this.b(0, 0, 0), [7 * this.sx + 0.2, 5.2, 5], Object.assign({ ax: this.B }, q)); if (this.sit) this.ell(c, this.b(0, 2, 0), [8.8 * this.sx, 8.4, 6], Object.assign({ ax: this.B }, q)); return this; }
    hips(c, q) { return this.ell(c, this.b(0, 0, 0.6), [8 * this.sx * this.fl + 0.2, 6.2 + (this.f ? 0.8 : 0), 6], Object.assign({ ax: this.B }, q)); }
    pants(c, r, q) { const z = this.f ? 0.95 : 1; r = r || [4.3, 3.1, 2.6]; this.legs(l => this.limb(c, l.hj, l.kn, l.an, r[0] * z, r[1], r[2], q)); return this.pelvis(c, q); }
    baggy(c, r, q) { r = r || [4.8, 5.2, 4.4, 10]; this.legs(l => this.limb(c, l.hj, l.kn, l.on(r[3]), r[0], r[1], r[2], q)); return this.pelvis(c, q).hips(c, q); }
    hakama(c, q) { this.legs(l => this.limb(c, l.hj, l.kn, l.on(13.6), 5, 5.6, 7, q, Object.assign({ clip: [-9, 14] }, q && q.hem && { pat: [...q.hem, 0, -13.8] }))); return this.pelvis(c, q).hips(c, q); }
    // เท้า  q: w กว้าง, len ยาวขึ้น, sole สีพื้น, toe: point หัวแหลมงอน  paw อุ้งเท้า
    foot(l, c, q) {
      q = q || {}; const w = q.w || 1, tq = l.tp < 0 ? l.tp * (0.22 + 0.5 * Math.min(1, Math.max(0, l.h - 1.5) / 7)) : l.tp, Q = mm(l.F, rx(tq)), ball = l.a([0, 3.4, -1.5]), at = v => add(ball, mv(Q, v)), g = this.g(), e = this.g(), pt = q.toe === 'point'; this.cone(c, l.a([0, -1.6, -1.2]), ball, 2.5 * w, 2.3 * w, { g }); this.cone(c, ball, at(pt ? [0, 5, 0.6] : [0, 1.9 + (q.len || 0), 0.1]), 2.3 * w, pt ? 0.9 : 2.1 * w, { g }); if (pt) this.cone(c, at([0, 5, 0.6]), at([0, 6.2, 2.8]), 0.95, 0.55, { g });
      if (q.toe === 'paw') for (const x of [-1, 0, 1]) this.ell(c, at([x * 2 * w, 3.2 - Math.abs(x) * 0.7, -0.2]), [1.35 * w, 1.6 * w, 1.7], { ax: Q, g }); if (q.toe === 'hoof') for (const x of [-1, 1]) this.ell(c, at([x * 1.25 * w, 2.6, -0.2]), [1.35 * w, 2.5 * w, 1.9], { ax: Q, g: this.g() }); if (q.nail !== undefined) for (const x of [-1, 0, 1]) this.cone(q.nail, at([x * 1.9 * w, 4 - Math.abs(x) * 0.6, 0]), at([x * 2.1 * w, 6 - Math.abs(x) * 0.6, -0.9]), 0.75, 0.25);
      const s = q.sole === undefined ? LEATHER : q.sole; if (s !== null) { this.box(s, l.a([0, 0.4, -3.2]), [2.2 * w, 3.3, 0.35], { ax: l.A, rnd: 0.3, g: e }); this.box(s, at([0, 1.6, -1.7]), [2.1 * w, 1.9 + (pt ? 1 : 0), 0.35], { ax: Q, rnd: 0.3, g: e }); if (q.heel) this.box(s, l.a([0, -2, -2.7]), [1.9 * w, 1.3, 0.8], { ax: l.A, rnd: 0.2, g: e }); } return this;
    }
    boots(c, q) { q = Object.assign({ top: 5, r: [3.6, 2.9] }, q); this.legs(l => { this.cone(c, l.on(q.top), l.low(0.3), q.r[0], q.r[1], q.pat && { pat: q.pat }); if (q.cuff !== undefined) this.cone(q.cuff, l.on(q.top - 0.5), l.on(q.top + (q.cw || 1)), q.r[0] + 0.55, q.r[0] + 0.45); this.foot(l, c, q); }); return this; }
    greaves(c, trim, q) { q = Object.assign({ k: 1 }, q); const k = q.k * (this.f ? 0.92 : 1); this.legs(l => { this.cone(c, l.on(2.6), l.low(0.2), 3.5 * k, 2.9 * k, q.pat && { pat: q.pat }); this.cone(trim, l.on(2.2), l.on(3.3), 3.85 * k, 3.75 * k); this.ell(c, add(l.kn, mul(l.y, 1.1)), [3.3 * k, 2.8 * k, 3.4 * k], { ax: l.knee }); if (q.spike !== undefined) this.cone(q.spike, add(l.kn, mul(l.y, 3)), add(add(l.kn, mul(l.y, 7)), mul(l.z, 1.4)), 1.7, 0.35); if (q.thigh) { this.cone(c, l.th(5), add(l.kn, mul(l.td, -3)), 4.75 * k, 4 * k); this.cone(trim, add(l.kn, mul(l.td, -3.4)), add(l.kn, mul(l.td, -2.6)), 4.2 * k, 4.1 * k); } this.foot(l, c, q); }); return this; }
    wrap(c, line, q) { q = Object.assign({ from: 6, to: 0.4, r: [3, 2.7] }, q); this.legs(l => this.cone(c, l.on(q.from), l.low(q.to), q.r[0], q.r[1], { pat: [1, line, q.s || 2.3, 0.22] })); return this; }
    sandal(tabi, sole, strap) { this.legs(l => { this.foot(l, tabi, { sole }); for (const x of [1, -1]) this.cone(strap, l.a([x * 2, -0.6, 0.4]), l.a([x * 0.4, 4.2, 1]), 0.62, 0.6); }); return this; }

    // ---- เอว
    belt(c, buckle, q) { q = Object.assign({ z: 3.2, w: 1.3, r: 0, bw: 1.7 }, q); const y = 6.1 * this.sy + q.r; this.ell(c, this.t(0, 0, q.z), [7.6 * this.sx + q.r, y, 6], { ax: this.T, clip: [2, -q.w, q.w], pat: q.pat }); if (buckle !== undefined) this.box(buckle, this.t(0, y, q.z), [q.bw, 0.6, q.w + 0.3], { ax: this.T, rnd: 0.3 }); return this; }
    obi(c, cord, q) { q = Object.assign({ z: 4.4, w: 3 }, q); this.belt(c, undefined, { z: q.z, w: q.w, r: 0.3, pat: q.pat }); if (cord !== undefined) { this.belt(cord, undefined, { z: q.z, w: 0.7, r: 0.8 }); this.ell(cord, this.t(0, 6.1 * this.sy + 0.9, q.z), [1.3, 0.9, 1.3], { ax: this.T }); } return this; }
    knot(c, q) { q = Object.assign({ z: 5, k: 1, y: -7.4 }, q); const k = q.k, y = q.y, g = this.g(), n = this.tv([0, 1, 0]); for (const x of [1, -1]) { this.tube(c, [this.t(x * 0.8, y, q.z), this.t(x * 5 * k, y - 0.8, q.z + 2.6 * k), this.t(x * 7.4 * k, y - 0.4, q.z - 0.6 * k), this.t(x * 1, y - 0.2, q.z - 0.6)], [1.4 * k, 2.7 * k, 2.4 * k, 1.2 * k], { g, flat: [n, 1.7] }); } this.ell(c, this.t(0, y - 0.8, q.z), [1.8 * k, 1.6, 2 * k], { ax: this.T }); return this; }
    pouch(c, flap, x, y, z, k) { k = k || 1; const a = mm(this.T, rz(-Math.atan2(x, y) * 180 / Math.PI)); this.box(c, this.t(x, y, z), [2 * k, 1.1 * k, 1.9 * k], { ax: a, rnd: 0.6 }); this.box(flap, add(this.t(x, y, z), mv(a, [0, 0.5 * k, 0.9 * k])), [2.1 * k, 0.9 * k, 0.8 * k], { ax: a, rnd: 0.4 }); return this; }
    bottle(glass, x, y, z, k) { k = k || 1; const p = this.t(x, y, z); this.ell(glass, p, [1.7 * k, 1.7 * k, 1.8 * k]); this.cone(STEEL, add(p, [0, 0, 1.5 * k]), add(p, [0, 0, 2.6 * k]), 0.75 * k, 0.7 * k); this.cone(LEATHER, add(p, [0, 0, 2.7 * k]), add(p, [0, 0, 3.1 * k]), 0.75 * k); return this; }
    // แผ่นผ้าจากผ้าจำลอง  id = ชื่อเส้นผ้าใน sew  trim = สีแถบชาย (ไม่ใส่ = ชายเรียบสีเดียวกัน, null = ชายหยักตามเส้น)  tr = ครึ่งความกว้างแถบ
    cloth(id, c, q) {
      q = Object.assign({ r: [2, 2.65], flat: 1.5, tr: 1.7 }, q); const L = this.lines(id); if (L.length < 1 || this.low) return this; const g = q.g || this.g(), tail = q.pat && q.hem, trim = q.trim === undefined ? tail ? -1 : c : q.trim, cut = trim === null ? L : L.map(a => { const n = a.length - 1, d = unit(sub(a[n], a[n - 1])); return [...a.slice(0, -1), sub(a[n], mul(d, 1.3))]; }), M = this.M;
      H.sheet(M, cut, c, q.r[0], q.r[1], q.flat, q.ring, g, q.pat && [q.pat[0], q.pat[1], q.pat[2], q.pat[3], q.gap || 3, tail ? 1 : 0]);
      if (trim !== null && L.length > 1) this.hem(id, trim < 0 ? c : trim, { r: q.tr, thick: q.r[1] / q.flat + 0.24, ring: q.ring, g: trim < 0 || trim === c ? g : 0, pat: tail && trim < 0 ? [1, q.pat[1], 1000, 0.98, 0, 500] : undefined }); return this;
    }
    // แถบตามชายผ้า
    hem(id, c, q) { q = Object.assign({ r: 1.7, down: 0.6, thick: 2 }, q); const L = this.lines(id); if (L.length < 2) return this; const M = this.M, n = L.length, e = L.map(a => { const k = a.length - 1; return add(a[k], mul(unit(sub(a[k], a[k - 1])), q.down)); }), g = q.g || this.g(); M.abs = true; for (let i = 0; i < (q.ring ? n : n - 1); i++) { const j = (i + 1) % n, a = L[i], k = a.length - 1, N = cross(sub(e[j], e[i]), sub(a[k], a[k - 1])); this.cone(c, e[i], e[j], q.r, q.r, { g, flat: [len(N) > 1e-3 ? N : [0, 1, 0], q.r / q.thick], pat: q.pat }); } M.abs = false; return this; }
    // ผ้าหรือหางเส้นเดียว  R = รัศมีไล่จากโคนถึงปลาย
    strand(id, c, R, q) { q = q || {}; const L = this.lines(id), M = this.M; M.abs = true; L.forEach((a, z) => { const n = a.length - 1, g = this.g(), hue = j => typeof c === 'function' ? c(j, n, z) : c, base = hue(0);      // soft = ไล่สีโดยไม่มีเส้นคั่น
       let v = 0; for (let j = 0; j < n; j++) { const d = sub(a[j + 1], a[j]), x = a.c || [1, 0, 0], N = cross(d, x); this.cone(q.soft ? base : hue(j), a[j], a[j + 1], lerpR(R, j, n) + (j && hue(j) !== hue(j - 1) ? q.soft ? 0.05 : 0.3 : 0), lerpR(R, j + 1, n), Object.assign({ g }, q.flat && { flat: [len(N) > 1e-3 ? N : [0, 1, 0], q.flat] }, q.soft && hue(j) !== base && { pat: [1, hue(j), 1000, 0.98, 0, 500] }, q.pat && { pat: [q.pat[0], q.pat[1], q.pat[2], q.pat[3], q.pat[4] || 0, v] })); v += len(d); } if (q.end) q.end(a[n], unit(sub(a[n], a[n - 1])), z); }); M.abs = false; return this; }
    // กระโปรงวงรอบ: หัวกระโปรงกับผ้าจำลองและแถบชาย  ตอนนั่ง ผ้าคลุมต้นขา (ชุดยาวคลุมถึงแข้ง)
    skirt(c, trim, q) { q = Object.assign({ id: 'skirt', r: [3.1, 4.1], flat: 2.7, ring: true }, q); if (this.sit) return this.lap(c, trim, q); if (!q.bare) this.ell(c, this.b(0, 0, 1), [7.9 * this.sx * this.fl, 6.5 + (this.f ? 0.6 : 0), 9], { clip: [2, -3.4, 3], ax: this.B }); return this.cloth(q.id, c, Object.assign({ trim }, q)); }

    lap(c, trim, q) {
      const long = (this.lines(q.id)[0] || []).length > 3, tail = q.pat && q.hem, plain = tail ? undefined : q.pat, hem = m => tail ? [q.pat[0], q.pat[1], q.pat[2], q.pat[3], 0, -m] : plain;
      this.ell(c, this.b(0, 1.6, 0.4), [9.5 * this.sx, 8.8, 6.3], { ax: this.B, pat: plain });
      return this.legs(l => { const g = this.g(), n = len(sub(l.kn, l.hj)), m = 8.4, band = (a, b, e, R) => { if (trim !== undefined && trim !== null) this.cone(trim, a, b, R, R + 0.1, { clip: [e - 2.2, e + 0.5] }); }; if (long) { this.cone(c, l.hj, l.kn, 5.2, 5.1, { g, pat: plain }); this.cone(c, l.kn, l.on(m), 5, 5.7, { g, pat: hem(m), clip: [-6, m] }); band(l.kn, l.on(m), m, 5.9); } else { this.cone(c, l.hj, l.kn, 5.2, 5.2, { g, pat: hem(n - 0.6), clip: [-6, n - 0.6] }); band(l.hj, l.kn, n - 0.6, 5.5); } });
    }

    // ---- ลำตัว
    shirt(c, q) { const U = this.U; this.ell(c, this.t(0, 0, 7.4), [6.1 * this.sx, 4.6 * this.sy, 8], Object.assign({ ax: this.T }, q)); this.ell(c, this.u(0, 0.3, 16.2), [this.cw, this.cd, 9.6], Object.assign({ ax: U, clip: [2, -9, 10] }, q)); if (this.f) this.ell(c, this.u(0, 2.8, 16.4), [6, 4.2, 3.9], Object.assign({ ax: U }, q)); return this; }
    plate(c, trim, q) { q = Object.assign({ z0: -7.2, z1: 10 }, q); const U = this.U, p = this.u(0, 0.3, 16.2), o = q.pat && { pat: q.pat }; this.ell(c, p, [this.cw + 0.25, this.cd + 0.25, 9.7], Object.assign({ ax: U, clip: [2, q.z0, q.z1] }, o)); if (this.f) this.ell(c, this.u(0, 2.8, 16.4), [6.2, 4.4, 4], Object.assign({ ax: U }, o)); if (trim !== undefined) { this.ell(trim, p, [this.cw + 0.7, this.cd + 0.7, 10], { ax: U, clip: [2, q.z0 - 0.7, q.z0 + 1.2] }); this.cone(trim, this.u(0, 0.3, 22.4), this.u(0, 0.5, 24.4), 4.2 * this.sx, 3.7 * this.sx); } this.cone(c, this.u(0, 0.3, 21), this.u(0, 0.5, 22.8), 6 * this.sx, 4.6 * this.sx); return this; }
    // สาบเสื้อไขว้ ข้างในหยุดที่กลางอก ข้างนอกพาดลงเอว
    kimono(c, band, inner, q) { this.shirt(c, q); const n = this.uv([0, 1, 0.2]), y = this.f ? 1.5 : 0.7, sx = this.sx; for (const [x, z] of [[-1, 0.3], [1, 0.9]]) this.tube(band, [this.u(x * 4 * sx, -1.6, 24.4), this.u(x * 4.3 * sx, 3.4, 22.6), this.front(x * 1.5, 18.6, z), ...(x > 0 ? [this.front(-1.4 * sx, 14.4, z), this.front(-4.2 * sx, 9.8, z)] : [this.front(x * 0.2, 17, z)])], [1.5, 1.5], { flat: [n, 1.7] }); this.tube(band, [this.u(-4 * sx, -1.6, 24.4), this.u(0, -3.6, 24.8), this.u(4 * sx, -1.6, 24.4)], [1.5, 1.5]); if (inner !== undefined) this.ell(inner, this.u(0, 2.4 + y, 21.4), [2.6, 2.2, 2.4], { ax: this.U }); return this; }
    // เสื้อเปิดหน้า สองซีก
    vest(c, q) { q = Object.assign({ gap: 1.1, out: 0.7, z0: -9, z1: 9 }, q); for (const x of [1, -1]) this.ell(c, this.u(x * 2.2 * this.sx, 0.2, 15.6), [this.cw - 1.6 + q.out * 0.4, this.cd + q.out + (this.f ? 0.9 : 0), 9.9], { ax: mm(this.U, rz(x * -5)), clip: [0, x > 0 ? q.gap - 1.6 : -9.5, x > 0 ? 9.5 : 1.6 - q.gap], pat: q.pat }); this.ell(c, this.u(0, -0.8, 15.6), [this.cw + q.out * 0.6, this.cd + q.out * 0.4, 9.9], { ax: this.U, clip: [1, -9, 0.4], pat: q.pat }); return this; }
    // เอวด้านหลังของเสื้อโค้ต ปิดช่องระหว่างตัวเสื้อกับชาย
    waist(c, q) { return this.ell(c, this.t(0, -0.3, 5.4), [7.3 * this.sx, 6.1 * this.sy, 5.8], Object.assign({ ax: this.T, clip: [1, -9, 0.3] }, q)); }
    lapel(c, q) { q = Object.assign({ x: 2.6, z: 13, w: 1.8 }, q); for (const x of [1, -1]) this.tube(c, [this.u(x * 3.6 * this.sx, -1.4, 24.6), this.u(x * 4.4 * this.sx, 3, 22.8), this.front(x * q.x, q.z, 1)], [1.7, q.w, 0.8], { flat: [this.uv([x * 0.3, 1, 0.1]), 1.8] }); return this; }
    collar(c, q) { q = Object.assign({ r: 5.4, h: 4.4, z: 23, open: 50, w: 1.5 }, q); const g = this.g(), n = 9; arc(n, q.open, 360 - q.open, a => { const d = [sin(a), cos(a) * 0.86]; this.cone(c, this.u(d[0] * q.r * this.sx, d[1] * q.r - 0.4, q.z), this.u(d[0] * (q.r + 1.5) * this.sx, d[1] * (q.r + 1.5) - 0.8, q.z + q.h), q.w, q.w * 1.15, { g, flat: [this.uv([d[0], d[1], 0]), 2] }); }); return this; }
    fur(c, q) { q = Object.assign({ n: 14, r: 2.7, R: [8.4, 6], z: 22.4, open: 22, dip: 3.4 }, q); const g = this.g(), f = this.f ? 1.1 : 0; arc(q.n, q.open, 360 - q.open, (a, i) => { const w = Math.max(0, cos(a)) ** 1.4; this.ell(c, this.u(sin(a) * q.R[0] * this.sx, cos(a) * (q.R[1] + (f + 1.5) * w), q.z - q.dip * w + (i % 2) * 0.5), q.r * (i % 2 ? 0.88 : 1.06) * (1 - 0.2 * w), { g }); }); return this; }
    mantle(c, trim, q) { q = Object.assign({ h: [12.6, 8.8, 10.6], z: 15.4, z0: 0.4 }, q); if (q.pat && [9, 10, 12].includes(q.pat[0])) q.pat = [...q.pat, 0, q.z0]; const p = this.u(0, -0.3, q.z), h = [q.h[0] * this.sx, q.h[1] * (this.f ? 0.98 : 1), q.h[2]]; this.ell(c, p, h, { ax: this.U, clip: [2, q.z0, 11], pat: q.pat }); if (trim !== undefined && trim !== null) this.ell(trim, p, [h[0] + 0.5, h[1] + 0.5, h[2] + 0.3], { ax: this.U, clip: [2, q.z0 - 0.7, q.z0 + 1] }); return this; }
    cape(c, q) { return this.cloth('cape', c, Object.assign({ r: [2.2, 3] }, q)); }

    // ---- แขน
    arms(f) { const t = this.f ? 0.88 : 1; for (const { sgn, sj, el, ha } of this.s.arms) { const d1 = unit(sub(el, sj)), d2 = unit(sub(ha, el)), a = unit(cross(d1, [0, 1, 0.01])), ax = cols(a, unit(cross(a, d1)), mul(d1, -1)), n = unit(cross(d2, this.uv([1, 0, 0]))); f({ sgn, sj, el, ha, d1, d2, t, ax, n, pc: add(add(sj, this.uv([sgn * 0.7, 0, 0.9])), mul(d1, 0.6)), up: l => add(sj, mul(d1, l)), al: l => add(el, mul(d2, l)), ax2: cols(cross(n, mul(d2, -1)), n, mul(d2, -1)) }); } return this; }
    sleeve(c, q) { q = Object.assign({ r: [3.3, 2.9, 2.6], to: 8.8 }, q); return this.arms(a => { if (q.only && a.sgn !== q.only) return; const o = q.pat && { pat: q.pat }; if (q.to > 0) this.limb(c, a.sj, a.el, a.al(q.to), q.r[0] * a.t, q.r[1] * a.t, q.r[2] * a.t, o); else this.cone(c, a.sj, a.el, q.r[0] * a.t, q.r[1] * a.t, o || undefined); }); }
    puff(c, q) { q = Object.assign({ r: 4.7, at: 3.6 }, q); return this.arms(a => this.ell(c, a.up(q.at), [q.r * a.t, q.r * a.t, q.r * 1.02 * a.t], { ax: a.ax, pat: q.pat })); }
    cuff(c, q) { q = Object.assign({ at: 7, w: 2.2, r: 3.2, r2: 0 }, q); return this.arms(a => { if (!q.only || a.sgn === q.only) this.cone(c, a.al(q.at), a.al(q.at + q.w), q.r * a.t, (q.r2 || q.r) * a.t, q.pat && { pat: q.pat }); }); }
    gaunt(c, trim, q) { q = Object.assign({ r: [3.2, 2.6] }, q); return this.arms(a => { if (q.only && a.sgn !== q.only) return; this.cone(c, a.al(-0.2), a.al(9.2), q.r[0] * a.t, q.r[1] * a.t, q.pat && { pat: q.pat }); if (trim !== undefined) this.cone(trim, a.al(0.1), a.al(1.2), (q.r[0] + 0.5) * a.t, (q.r[0] + 0.4) * a.t); if (q.fin !== undefined) this.cone(q.fin, add(a.al(3), mul(a.n, -2.2)), add(a.al(-3.4), mul(a.n, -5.4)), 1.5, 0.35); }); }
    glove(c, q) { return this.arms(a => this.ell(c, a.ha, [2.5 * a.t, 2.5 * a.t, 2.7 * a.t], q)); }
    bandage(c, line, q) { q = Object.assign({ from: 0.6, to: 9, r: [2.8, 2.45] }, q); return this.arms(a => { if (!q.only || a.sgn === q.only) this.cone(c, a.al(q.from), a.al(q.to), q.r[0] * a.t, q.r[1] * a.t, { pat: [1, line, 2, 0.22] }); }); }
    // แขนเสื้อกว้างห้อยจากท่อนแขน (ผ้าจำลองชื่อ sleeve)
    wide(c, trim, q) { q = Object.assign({ r: [3.6, 4.5] }, q); this.arms(a => { if (q.only && a.sgn !== q.only) return; this.limb(c, a.sj, a.el, a.al(8), 3.5 * a.t, q.r[0] * a.t, q.r[1] * a.t, { pat: q.pat }, { clip: [-6, 8.4] }); if (trim !== undefined) this.cone(trim, a.al(7.4), a.al(8.6), (q.r[1] + 0.35) * a.t, (q.r[1] + 0.45) * a.t, { clip: [-0.2, 1.3] }); }); for (const id of q.only ? [q.only > 0 ? 'sleeveR' : 'sleeveL'] : ['sleeveR', 'sleeveL']) { this.cloth(id, c, { r: [3, 3.3], flat: 2.4, pat: q.hem || q.pat, hem: !!q.hem, gap: 3.4, trim: q.hem && trim === undefined ? undefined : trim === undefined ? c : trim, tr: 1.35 }); } return this; }
    pauldron(c, trim, q) {
      q = Object.assign({ k: 1, n: 1 }, q); return this.arms(a => { if (q.only && a.sgn !== q.only) return; const s = [4.1 * a.t * q.k, 4.4 * a.t * q.k, 4.2 * a.t * q.k]; for (let i = q.n - 1; i > 0; i--) { const p = add(a.pc, mul(a.d1, i * 2.5)), h = s.map(v => v * (1 - i * 0.07)); this.ell(c, p, h, { ax: a.ax, clip: [2, -2.6, 2] }); if (trim !== undefined) this.ell(trim, p, h.map(v => v + 0.35), { ax: a.ax, clip: [2, -3, -2] }); }
        this.ell(c, a.pc, s, { ax: a.ax, clip: [2, -2.3, 9], pat: q.pat }); if (trim !== undefined) this.ell(trim, a.pc, s.map(v => v + 0.45), { ax: a.ax, clip: [2, -2.9, -1.4] }); if (q.spike !== undefined) for (let i = 0; i < (q.spikes || 1); i++) this.cone(q.spike, add(a.pc, this.uv([a.sgn * (1.6 + i * 1.6), -i * 0.6, 3.4 - i * 1.2])), add(a.pc, this.uv([a.sgn * (5 + i * 2.6), -i * 1.2, 8.4 - i * 3.6])), 1.7 - i * 0.2, 0.35); });
    }
    sode(c, lace, trim, q) { q = Object.assign({ n: 4, w: 4.6, h: 1.4 }, q); return this.arms(a => { const o = mm(this.U, ry(a.sgn * 15)); for (let i = 0; i < q.n; i++) { const z = 2.4 - i * (q.h * 2 + 0.2); this.box(i ? lace : c, add(a.pc, mv(o, [a.sgn * (2.9 - z * 0.06), 0, z])), [0.75, q.w * a.t, q.h], { ax: o, rnd: 0.4 }); } this.box(trim, add(a.pc, mv(o, [a.sgn * (3 + q.n * 0.17), 0, 2.4 - q.n * (q.h * 2 + 0.2) + q.h - 0.5])), [0.8, (q.w + 0.1) * a.t, 0.5], { ax: o, rnd: 0.3 }); }); }

    // ---- ของประดับ
    // ของที่ติดบนผืนผ้า: เส้นที่ i ข้อที่ j  f(จุด, แกน [ขวา ออกนอก ขึ้น])
    on(id, i, j, f) { const M = this.M, L = this.lines(id), a = L[i]; if (!a || this.low) return this; j = Math.min(Math.max(1, j), a.length - 1); const b = Math.floor(j), t = j - b, at = q => t && q[b + 1] ? mix3(q[b], q[b + 1], t) : q[b], d = unit(sub(at(a), a[b - 1])), p = L[Math.max(0, i - 1)], n = L[Math.min(L.length - 1, i + 1)], x0 = L.length > 1 ? sub(at(n), at(p)) : a.c, o = M.pt(this.s.hip), P = at(a); let x = unit(sub(x0, mul(d, dot(x0, d)))), y = unit(cross(d, x)); if (dot(y, sub(P, [o[0], o[1], P[2]])) < 0) { x = mul(x, -1); y = mul(y, -1); } M.abs = true; f(P, cols(x, y, mul(d, -1))); M.abs = false; return this; }
    // สายพาดอก จากไหล่ข้าง sgn ลงเอวอีกข้าง
    sash(c, sgn, q) { q = Object.assign({ r: 1.5, o: 0.9 }, q); const P = [this.u(sgn * 4.4 * this.sx, -2, 24.2), this.front(sgn * 4 * this.sx, 20.6, q.o), this.front(0.4 * sgn, 15.6, q.o), this.front(-3.8 * sgn * this.sx, 10.6, q.o), this.t(-6.6 * sgn * this.sx, 1.4, 5.4)], R = [this.u(sgn * 4.4 * this.sx, -2, 24.2), this.back(sgn * 3 * this.sx, 19.6, q.o), this.back(-1 * sgn, 13.6, q.o), this.t(-6.6 * sgn * this.sx, 1.4, 5.4)]; const g = this.g(); this.tube(c, P, [q.r, q.r], { g, flat: [this.uv([0, 1, 0]), 1.7], pat: q.pat }); if (!q.half) this.tube(c, R, [q.r, q.r], { g, flat: [this.uv([0, 1, 0]), 1.7], pat: q.pat }); if (q.each) q.each(P); return this; }
    // ใบไม้หรือขนนก: โคน a ปลาย b กว้าง r  n = ทิศหน้าใบ
    leaf(c, a, b, r, n, q) { q = q || {}; return this.tube(c, [a, mix3(a, b, q.mid || 0.45), b], [r * (q.root || 0.55), r, 0.3], Object.assign({ flat: [n, q.flat || 2.2] }, q.g && { g: q.g }, q.pat && { pat: q.pat })); }
    heart(c, p, R, ax) { const f = ax || this.U, g = this.g(), n = mv(f, [0, 1, 0]), at = (x, z) => add(p, mv(f, [x * R, 0, z * R])); for (const x of [1, -1]) this.cone(c, at(x * 0.44, 0.3), at(0, -0.9), R * 0.52, R * 0.16, { g, flat: [n, 1.6] }); return this; }
    gear(c, hub, p, R, ax, rot) { const f = ax || this.U, g = this.g(), n = 8; this.ell(c, p, [R * 0.82, R * 0.26, R * 0.82], { ax: f, g }); for (let i = 0; i < n; i++) { const m = mm(f, ry((rot || 0) + i * 360 / n)); this.box(c, add(p, mv(m, [0, 0, R * 0.84])), [R * 0.15, R * 0.14, R * 0.16], { ax: m, g, rnd: R * 0.05 }); } this.ell(hub, add(p, mv(f, [0, R * 0.16, 0])), [R * 0.4, R * 0.2, R * 0.4], { ax: f }); return this; }
    star(c, p, R, ax, q) { q = Object.assign({ n: 5, in: 0.42, y: 1.6, rot: 0 }, q); const g = this.g(), f = ax || this.U, n = mv(f, [0, 1, 0]); for (let i = 0; i < q.n; i++) { const a = q.rot + i * 360 / q.n; this.cone(c, p, add(p, mv(f, [sin(a) * R, 0, cos(a) * R])), R * q.in, R * 0.12, { g, flat: [n, q.y] }); } return this; }
    moon(c, p, R, ax, q) { q = Object.assign({ from: -128, to: 128, rot: 0, w: 0.34 }, q); const f = ax || this.U; return this.tube(c, arc(7, q.from, q.to, a => add(p, mv(f, [sin(a + q.rot) * R, 0, cos(a + q.rot) * R]))), arc(7, 0, 1, u => R * (0.06 + q.w * Math.sin(Math.PI * u))), { flat: [mv(f, [0, 1, 0]), 1.6] }); }
    coin(c, rim, p, R, ax) { const f = ax || this.U; this.ell(rim, p, [R, R * 0.28, R], { ax: f }); this.ell(c, add(p, mv(f, [0, R * 0.1, 0])), [R * 0.74, R * 0.28, R * 0.74], { ax: f }); return this; }
    flower(c, mid, p, R, ax) { const g = this.g(), f = ax || this.U; for (let i = 0; i < 5; i++) this.ell(c, add(p, mv(f, [sin(i * 72) * R * 0.62, 0, cos(i * 72) * R * 0.62])), [R * 0.46, R * 0.22, R * 0.46], { ax: f, g }); this.ell(mid, add(p, mv(f, [0, R * 0.2, 0])), [R * 0.26, R * 0.2, R * 0.26], { ax: f }); return this; }
    // กุหลาบ: กลีบนอก กลีบใน ตูม   ax แกน y = หันหน้าออก
    rose(c, c2, p, R, ax) { const f = ax || this.U, at = (a, r, y) => add(p, mv(f, [sin(a) * R * r, R * y, cos(a) * R * r])), g = this.g(), g2 = this.g(); for (let i = 0; i < 5; i++) this.ell(c, at(i * 72, 0.56, 0), [R * 0.56, R * 0.3, R * 0.5], { ax: mm(f, ry(i * 72)), g }); for (let i = 0; i < 3; i++) this.ell(c2, at(i * 120 + 30, 0.28, 0.24), [R * 0.4, R * 0.26, R * 0.34], { ax: mm(f, ry(i * 120 + 30)), g: g2 }); this.ell(c, at(0, 0, 0.44), [R * 0.24, R * 0.22, R * 0.24], { ax: f }); return this; }
    // โซ่ตามเส้นผ้า ห่วงสลับสองสี
    chain(id, c, c2, q) { q = Object.assign({ r: 1.5 }, q); const M = this.M; M.abs = true; for (const a of this.lines(id)) { let o = 0; for (let j = 0; j < a.length - 1; j++) { const d = sub(a[j + 1], a[j]), u = unit(d), n = Math.max(1, Math.round(len(d) / (q.r * 1.9))), x = unit(cross(u, Math.abs(u[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), y = cross(u, x); for (let i = 0; i < n; i++, o++) this.ell(o % 2 ? c2 : c, add(a[j], mul(d, (i + 0.5) / n)), [q.r * (o % 2 ? 1 : 0.5), q.r * (o % 2 ? 0.5 : 1), q.r * 1.35], { ax: cols(x, y, u) }); } if (q.end) { const n = a.length - 1; q.end(a[n], unit(sub(a[n], a[n - 1]))); } } M.abs = false; return this; }
    skull(c, dark, p, R, ax) { const f = ax || this.U, g = this.g(), at = (x, y, z) => add(p, mul(mv(f, [x, y, z]), R)); this.ell(c, p, R, { ax: f, g }); this.box(c, at(0, 0.42, -0.8), [R * 0.42, R * 0.34, R * 0.34], { ax: f, g, rnd: R * 0.12 }); for (const x of [1, -1]) this.ell(dark, at(x * 0.4, 0.86, -0.06), [R * 0.27, R * 0.2, R * 0.3], { ax: f }); this.ell(dark, at(0, 0.98, -0.42), [R * 0.12, R * 0.1, R * 0.15], { ax: f }); return this; }
    horn(c, P, R, q) { return this.tube(c, P, R, q); }
    // ---- หมวกแบบต่างๆ (เรียกใน hd)
    brim(c, q) { q = Object.assign({ r: [20, 18.5], z: 21.4, curl: 0, th: 1.9, tilt: 3 }, q); const T = mm(this.Hd, rx(q.tilt)), g = this.g(); this.ell(c, this.h(0, -1.4, q.z), [q.r[0], q.r[1], q.th], { ax: T, g, pat: q.pat }); if (q.curl) for (const x of [1, -1]) this.ell(c, this.h(x * q.r[0] * 0.77, -1.4, q.z + 2), [q.r[0] * 0.26, q.r[1] * 0.66, 2.2], { ax: mm(T, ry(-x * q.curl)), g }); return this; }
    hood(c, trim, q) { q = Object.assign({ tip: 1, ears: 0, face: 12.4, deep: 0 }, q); const g = this.g(), Hd = this.Hd; this.ell(c, this.h(0, -2.6, 15.6), [13.9, 13.6, 14.4], { ax: Hd, g, clip: [1, -15, 5 + q.deep], pat: q.pat }); this.tube(trim, arc(11, -142, 142, a => this.h(sin(a) * q.face, 4.2 + q.deep + 1.6 * Math.cos(a * Math.PI / 180), 15.2 + cos(a) * 13.9)), [1.7, 1.7]); if (q.tip) this.tube(c, [this.h(0, -8, 25), this.h(0, -15.5, 27 + q.tip * 2, 0.3), this.h(0, -22, 23 + q.tip * 2, 0.8), this.h(0.5, -25, 15 + q.tip * 2, 1.4)], [8.6, 5.6, 3, 0.6], { g }); this.ell(c, this.h(0, -2.6, 1.6), [11.6, 10, 5], { ax: Hd, pat: q.pat }); return this; }
    crown(c, gem, q) { q = Object.assign({ n: 7, r: [12.6, 12.2], z: 22.5, h: 6, w: 1.5 }, q); const y = -3; this.ell(c, this.h(0, y, q.z), [q.r[0], q.r[1], 12], { ax: this.Hd, clip: [2, -1.4, 1.5] }); arc(q.n, -120, 120, (a, i) => { const f = 1 + 0.4 * cos(a), p = [sin(a) * q.r[0] * 0.97, y + cos(a) * q.r[1] * 0.97]; this.cone(c, this.h(p[0], p[1], q.z + 1), this.h(p[0] * 1.08, p[1] * 1.06, q.z + 1 + q.h * f), q.w, 0.4); if (gem !== undefined && i === (q.n - 1) / 2) this.ell(gem, this.h(0, y + q.r[1] + 0.5, q.z + 0.4), [1.8, 1.2, 1.9], { ax: this.Hd }); }); return this; }
    ears(c, inner, q) { q = Object.assign({ x: 8.4, y: -2, z: 25, h: 8, w: 3.6, out: 3.4, round: 0 }, q); for (const x of [1, -1]) { if (q.round) { this.ell(c, this.h(x * q.x, q.y, q.z + 2), [q.w * 1.12, q.w * 0.7, q.w], { ax: mm(this.Hd, ry(x * 24)) }); this.ell(inner, this.h(x * q.x, q.y + q.w * 0.45, q.z + 2), [q.w * 0.68, q.w * 0.5, q.w * 0.6], { ax: mm(this.Hd, ry(x * 24)) }); } else { const n = this.hv([0, 1, 0]); this.cone(c, this.h(x * q.x, q.y, q.z), this.h(x * (q.x + q.out), q.y - 0.6, q.z + q.h), q.w, 0.5, { flat: [n, 1.6] }); this.cone(inner, this.h(x * (q.x + 0.3), q.y + 1.4, q.z + 0.6), this.h(x * (q.x + q.out * 0.75), q.y + 0.9, q.z + q.h * 0.74), q.w * 0.56, 0.35, { flat: [n, 1.6] }); } } return this; }
    veil(c, q) { q = Object.assign({ z: 6.4 }, q); this.ell(c, this.h(0, 1.7, q.z), [8.9, 9.6, 5.6], { ax: this.Hd, clip: [2, -5.6, 2.6], pat: q.pat }); return this; }       // ผ้าปิดปาก
  }

  // ---- เย็บผ้าจำลอง: ใช้ใน sew ของชุด
  class Sew {
    constructor(s, put, tie, slot) { this.s = s; this.put = (id, seg, o) => put(slot + ':' + id, seg, o); this.tie = tie; this.f = s.f; }
    // ผืนด้านหลัง n เส้น  cut(i) = คูณความยาวสองท่อนท้ายของแต่ละเส้น (ชายขาดหรือปลายแหลม)
    panel(id, q) { q = Object.assign({ x: 0, n: 5, w: 2.7, w1: 4.1, seg: [7.5, 7.5, 7.5, 7.5, 7.5], y: -4.6, z: 21.6, drop: 0.5, back: true, torso: true, gap: 1.7 }, q); const m = (q.n - 1) / 2, sx = this.s.sx, sy = this.s.sy, L = []; for (let i = 0; i < q.n; i++) { const o = i - m, k = q.cut ? q.cut(i) : 1; L.push(this.put(id, q.seg.map((v, j) => j > q.seg.length - 3 ? v * k : v), Object.assign({}, q.o, { a: s => s.at(q.x + o * q.w * sx, q.y * sy - (q.arc || 0) * Math.abs(o), q.z - Math.abs(o) * q.drop, s.U), d: s => mv(s.U, [q.fan ? q.fan(i) : o * 0.05, -0.2, -1]), t: s => mv(s.U, [1, 0, 0]), gap: q.gap, flut: o * 0.9, torso: q.torso, back: q.back, stiff: q.stiff || 0, gv: q.gv }))); } for (let i = 0; i < q.n - 1; i++) this.tie(L[i], L[i + 1], q.w * sx, q.w1 * sx, 0.35); return this; }
    // วงรอบเอวหรือไหล่  from-to เป็นองศา 0 = หน้า  ไม่ครบวง = เปิดหน้า  under = ชั้นใน แนบตัวไม่ดันชั้นนอก  fy = คูณการบานด้านหน้าหลัง
    ring(id, q) { q = Object.assign({ n: 10, R: [6.9, 5.4], z: 0.4, seg: [6.5, 7], flare: 0.22, fr: 'B', stiff: 0.045, gap: 1.5, wide: q.seg && q.seg.length > 2 ? 1.75 : 1.45, k: 0.3 }, q && q.under && { R: [6, 4.6], gap: 0.5 }, q); const f = this.f, sx = this.s.sx, full = q.from === undefined, A = full ? Array.from({ length: q.n }, (_, i) => i * 360 / q.n + 180 / q.n) : arc(q.n, q.from, q.to, a => a), hd = q.fr === 'H', R = hd ? q.R : [q.R[0] * sx * (f ? 1.1 : 1), q.R[1] + (f ? 0.5 : 0)], fl = f && !hd ? q.flare * 1.35 : q.flare, L = A.map((a, i) => this.put(id, q.seg.map(v => v * (q.cut ? q.cut(i, a) : 1)), { a: s => hd ? Sew.head(s, sin(a) * R[0], cos(a) * R[1] + (q.y || 0), q.z) : s.at(sin(a) * R[0], cos(a) * R[1] + (q.y || 0), q.z, s[q.fr]), d: s => mv(s[q.fr], [sin(a) * fl, cos(a) * fl * (q.fy || 1), -1]), d0: q.fr === 'B' && !q.under ? s => mv(s.B, [sin(a), cos(a), -1]) : undefined, t: s => mv(s[q.fr], [cos(a), -sin(a), 0]), stiff: q.stiff, gap: q.gap, flut: a * 0.05, torso: q.torso, arms: q.arms, lane: q.fr === 'B' ? (q.lane === undefined ? 0.3 : q.lane) * cos(a) ** 2 : 0, leg: [sin(a) >= 0 ? 0 : 1, Math.abs(sin(a)) ** 0.7], hull: q.hull === undefined ? q.seg.length > 2 && q.fr === 'B' : q.hull, gv: q.gv })), w = Math.PI * (R[0] + R[1]) * (hd ? H.HEAD : 1) * (full ? 1 : (q.to - q.from) / 360) / (full ? q.n : q.n - 1); for (let i = 0; i < (full ? q.n : q.n - 1); i++) this.tie(L[i], L[(i + 1) % q.n], w, w * q.wide, q.k); return this; }
    // แผ่นห้อยเอวทิศใดก็ได้  ang = องศารอบเอว (0 หน้า 90 ขวา)
    flap(id, ang, q) { q = Object.assign({ n: 3, w: 3, seg: [5.8, 6], z: 1, R: [6.4, 6.2], out: 0.22, stiff: 0.02 }, q); const L = [], sx = this.s.sx; for (let i = 0; i < q.n; i++) { const o = (i - (q.n - 1) / 2) * q.w; L.push(this.put(id, q.seg.map(v => v * (q.cut ? q.cut(i) : 1)), { a: s => s.at(sin(ang) * q.R[0] * sx + cos(ang) * o, cos(ang) * q.R[1] - sin(ang) * o - Math.abs(o) * 0.12 * Math.sign(cos(ang)), q.z, s.B), d: s => mv(s.B, [sin(ang) * q.out, cos(ang) * q.out, -1]), t: s => mv(s.B, [cos(ang), -sin(ang), 0]), gap: 1.7, flut: i * 0.8, stiff: q.stiff })); } for (let i = 0; i < q.n - 1; i++) this.tie(L[i], L[i + 1], q.w, q.w * 1.08, 0.5); return this; }
    // เส้นเดียว: ผ้าพันคอ ริบบิ้น หาง  a = จุดผูก d = ทิศ (ฟังก์ชันของโครง s)
    tail(id, a, d, seg, q) { this.put(id, seg, Object.assign({ a, d, t: s => mv(s.U, [1, 0, 0]), gap: 1.2, torso: true, flut: id.length + (q && q.flut || 0) }, q)); return this; }
    sleeves(q) { q = Object.assign({ seg: [4.6, 5], at: [1.4, 4.8, 8], gap: 1 }, q); for (const g of [1, -1]) { const L = q.at.map((l, i) => this.put(g > 0 ? 'sleeveR' : 'sleeveL', q.seg.map(v => v * (0.62 + 0.38 * i / (q.at.length - 1))), { a: s => { const a = s.arms.find(x => x.sgn === g); return add(add(a.el, mul(unit(sub(a.ha, a.el)), l)), [0, 0, -1.4]); }, d: () => [0, 0, -1], t: s => { const a = s.arms.find(x => x.sgn === g); return unit(sub(a.ha, a.el)); }, gap: q.gap, torso: true, flut: i + g })); for (let i = 0; i < L.length - 1; i++) this.tie(L[i], L[i + 1], 3.3, 3.8, 0.4); } return this; }
    // จุดบนหัว (หน่วยหัว)
    static head(s, x, y, z) { return add(s.neck, mul(mv(s.H, [x * H.SLIM, y, z]), H.HEAD)); }
  }
  Object.assign(H, { Tailor, Sew, arc });

  // ==== โครงชุดเพิ่ม  ใช้ชื่อเป็น kind ใน AldriaGear.SETS ได้ทันที ลงสีผ่าน paint เหมือนโครงเดิม
  // robe ชุดยาวแขนกว้าง (สายผ้าเวท)  ninja ชุดพันตัวกับผ้าพันคอสองหาง (หนังเบา)  coat โค้ตยาวเปิดหน้า  hunter ผ้าคลุมไหล่กับฮู้ดพับหลังและสายสะพาย (พราน)
  const { CLOTH, GOLD, PANTS, CAPE, WHITE, GEM, GLOVE } = H.MAT, P = H.PAT;
  const trail = (w, id, x, q) => w.tail(id, s => s.at(x * 2.4, -5.2, 23, s.U), s => mv(s.U, [x * 0.2, -0.7, -0.6]), [6, 6.4, 6.6, 6.4], Object.assign({ gv: 0.55, dr: 1.4, back: true, flut: x }, q));
  const coat = (w, q) => w.ring('coat', Object.assign({ from: 50, to: 310, n: 10, R: [7.8, 6.2], z: 3.6, fr: 'U', seg: [6.8, 7, 7, 6.4], flare: 0.22, gap: 1.9 }, q));
  Object.assign(H.FRAMES, {
    robe: {
      hair: 1, helmet(k) { k.hd(k => { const g = k.g(); k.brim(CLOTH, { r: [20.5, 19], z: 20.8, th: 1.8 }).tube(CLOTH, [k.h(0, -2, 22), k.h(0, -3, 32), k.h(1, -7, 41, 0.4), k.h(3, -14, 47, 1)], [12.4, 8.8, 5, 0.8], { g }).ell(GOLD, k.h(0, -2.2, 23.8), [13, 13, 9], { ax: k.Hd, clip: [2, -1.8, 1.7] }).ell(GEM, k.h(0, 10.8, 24.6), [2.4, 1.4, 2.4], { ax: k.Hd }); }); },
      top(k) { k.shirt(CLOTH).wide(CLOTH, GOLD).glove(GLOVE).cloth('cape', CAPE, { r: [2.2, 2.9], trim: GOLD, tr: 1.3 }).mantle(CAPE, GOLD, { z0: 0.8 }).collar(CAPE, { r: 5.2, h: 3.4, open: 60, w: 1.6 }).ell(GEM, k.u(0, 8 + (k.f ? 0.8 : 0), 19.8), [2, 1.3, 2.2], { ax: k.U }); },
      bottom(k) { k.pants(PANTS).boots(LEATHER, { top: 6, cuff: GOLD }); k.skirt(CLOTH, GOLD).cloth('tab', WHITE, { r: [2.4, 2.7], flat: 2.1, trim: GOLD, tr: 1.2 }); k.belt(LEATHER, GOLD, { bw: 2 }); },
      sew: { top(w) { w.sleeves().panel('cape', { n: 5, w: 2.9, w1: 4.4, seg: [7.4, 7.4, 7.4, 7.4, 7] }); }, bottom(w) { w.ring('skirt', { n: 13, seg: [8.2, 8.4, 8.4], flare: 0.2 }).flap('tab', 0, { n: 2, w: 2.6, z: 1.8, seg: [7.4, 7.6, 5] }); } }
    },
    ninja: {
      hair: 2, helmet(k) { k.hd(k => k.hood(CAPE, CLOTH, { tip: 0 }).veil(CLOTH)); },
      top(k) { k.kimono(CLOTH, CAPE, PANTS).sleeve(CLOTH, { r: [3.2, 2.8, 2.5] }).bandage(WHITE, LEATHER, { from: 1.6 }).cuff(GOLD, { at: 0.8, w: 1.1, r: 3.1 }).glove(GLOVE).pauldron(STEEL, GOLD, { k: 0.94 }).collar(CAPE, { r: 5, h: 2.4, w: 2.4, open: 0, z: 22.4 }).strand('scarf', CAPE, [2.4, 3, 3.1, 2.9, 0.6], { flat: 1.4 }); },
      bottom(k) { k.baggy(PANTS, [4.6, 4.4, 3.4, 8]).wrap(WHITE, LEATHER, { from: 7 }).sandal(PANTS, LEATHER, CAPE); if (!k.sit) k.cloth('front', CLOTH, { r: [2.7, 2.9], flat: 1.8, trim: GOLD, tr: 1 }); k.belt(CAPE, STEEL, { w: 1.6 }).pouch(LEATHER, LEATHER, 6.4, -2.4, 1.6, 1.1); },
      sew: { top(w) { trail(w, 'scarf', 1); trail(w, 'scarf', -1); }, bottom(w) { w.flap('front', 0, { n: 2, seg: [6, 6.4] }); } }
    },
    coat: {
      hair: 1, helmet(k) { k.hd(k => { const a = mm(k.Hd, rx(4)), g = k.g(); k.brim(LEATHER, { r: [21, 19], curl: 20 }).ell(LEATHER, k.h(0, -2, 26), [11.8, 12.2, 8.4], { ax: a, g }).ell(CAPE, k.h(0, -2, 24.6), [12.6, 13, 9], { ax: a, clip: [2, -1.6, 1.8] }).ell(GOLD, k.h(0, 11.2, 25), [1.9, 1.1, 1.7], { ax: k.Hd }); }); },
      top(k) { k.shirt(CLOTH).sleeve(LEATHER, { r: [3.7, 3.3, 3.2] }).cuff(CAPE, { at: 6.4, w: 2.4, r: 3.6 }).glove(GLOVE).vest(LEATHER, { gap: 3.6, out: 1.2 }).lapel(CAPE, { x: 4.8, z: 10.6, w: 2 }).waist(LEATHER).cloth('coat', LEATHER, { r: [2.7, 3.4], flat: 1.9, trim: CAPE, tr: 1.4 }).ell(CAPE, k.u(0, 1, 23.2), [5.5 * k.sx, 5.2, 2.4], { ax: k.U }); for (let i = 0; i < 3; i++) k.ell(GOLD, k.front(0, 15.4 - i * 2.8, 0.5), 0.85); },
      bottom(k) { k.pants(PANTS).hips(PANTS).boots(LEATHER, { top: 6.4, cuff: CAPE, heel: 1, r: [3.6, 3] }).belt(LEATHER, GOLD, { bw: 2.4 }); },
      sew: { top(w) { coat(w); } }
    },
    hunter: {
      hair: 2, helmet(k) { k.hd(k => k.hood(CAPE, GOLD, { tip: 0.6 })); },
      top(k) { k.shirt(CLOTH).sleeve(CLOTH, { r: [3.2, 2.8, 2.5] }).gaunt(LEATHER, GOLD, { r: [3, 2.6] }).glove(GLOVE).sash(LEATHER, 1, { r: 1.4, each: q => k.box(GOLD, add(q[2], k.uv([0, 1, 0])), [1.5, 0.5, 1.5], { ax: k.U, rnd: 0.3 }) }).cloth('cloak', CAPE, { r: [2.7, 3.4], flat: 1.9, trim: GOLD, tr: 1.2 }).collar(CAPE, { r: 5.4, h: 2, w: 2.2, open: 26, z: 22.6 }); const g = k.g(); k.ell(CAPE, k.u(0, -6.8, 22.6), [6.6 * k.sx, 3.8, 4], { ax: k.U, g }).cone(CAPE, k.u(0, -8, 21), k.u(0, -9.6, 15), 3.8, 0.8, { g }); },
      bottom(k) { k.pants(PANTS).hips(PANTS).boots(LEATHER, { top: 5.6, cuff: WHITE, cw: 1.8, r: [3.5, 2.9] }).belt(LEATHER, GOLD, { bw: 2 }).pouch(LEATHER, CAPE, 6.4, 3, 0.8, 1.15).pouch(LEATHER, CAPE, -6.6, 2.6, 0.8, 1.15); },
      sew: { top(w) { w.ring('cloak', { from: 34, to: 326, n: 11, R: [8.4, 6], z: 22.2, fr: 'U', seg: [5.4, 5.6, 5.4], flare: 0.5, stiff: 0.03, arms: true, torso: true, gap: 1.8, wide: 1.9 }); } }
    }
  });
  H.trail = trail; H.coat = coat;
})();
