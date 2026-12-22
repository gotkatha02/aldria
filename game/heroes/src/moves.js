// moves.js: ท่าทั้งหมดเป็นฟังก์ชันของเวลา  คืนท่า = { v: ตัวเลข 43 ช่อง (ดู model.js), q, q2: ทิศอาวุธในมือ, ex: แส้หรือหุ่น, st: สถานะอาวุธ }
// เดินและวิ่งคำนวณจากความเร็วจริง ท่าอาวุธมาจาก data.js ร้อยเป็นเส้นโค้งต่อเนื่อง  การต่อจากท่าหนึ่งไปอีกท่าอยู่ใน hero.js  ไม่แตะ DOM
(function () {
  const H = globalThis.AldriaHeroes, { add, sub, mul, dot, cross, unit, len, mix, mix3, rx, ry, rz, mv, mm, cols, qm, S, C } = H.V3, { sph, aim, HIPZ, TALL, NV } = H, TAU = Math.PI * 2;
  const cl = (v, a, b) => v < a ? a : v > b ? b : v, smooth = u => { u = cl(u, 0, 1); return u * u * (3 - 2 * u); }, fract = u => u - Math.floor(u), zero = () => new Array(NV).fill(0), tup = q => Array.isArray(q);
  const herm = (a, ma, b, mb, u) => { const v = u * u, w = v * u; return (2 * w - 3 * v + 1) * a + (w - 2 * v + u) * ma + (3 * v - 2 * w) * b + (w - v) * mb; };
  // เส้นโค้งผ่านทุกคีย์: ความเร็วต่อเนื่อง ไม่แกว่งเลยค่าคีย์   T = เวลา, Y[คีย์][ช่อง], go = ความเร็วตอนออกตัว
  function lane(T, Y, go) {
    const n = T.length, m = Y[0].length, M = Y.map(() => new Float64Array(m)); for (let c = 0; c < m; c++) { for (let k = 1; k < n - 1; k++) { const p = T[k] - T[k - 1], q = T[k + 1] - T[k], a = (Y[k][c] - Y[k - 1][c]) / p, b = (Y[k + 1][c] - Y[k][c]) / q; if (a * b > 0) M[k][c] = 3 * (p + q) / ((2 * q + p) / a + (q + 2 * p) / b); } if (n > 1) M[0][c] = (Y[1][c] - Y[0][c]) / (T[1] - T[0]) * (go === undefined ? 1.4 : go); }
    return t => { if (t <= T[0]) return Y[0].slice(); if (t >= T[n - 1]) return Y[n - 1].slice(); let k = 0; while (t >= T[k + 1]) k++; const h = T[k + 1] - T[k], o = new Array(m); t = (t - T[k]) / h; for (let i = 0; i < m; i++) o[i] = herm(Y[k][i], M[k][i] * h, Y[k + 1][i], M[k + 1][i] * h, t); return o; };
  }

  // ---- แกนลำตัวของท่า และแขนที่บอกเป็นมุม -> ช่องมือในท่า
  function frame(v, sex) { const hip = [v[0], v[1], HIPZ[sex] + v[2]], T = mm(mm(mm(rz(v[3]), ry(v[4])), rx(-v[6])), ry(v[7])), U = mm(T, rz(v[8])); return { hip, U, O: add(hip, mv(rx(-v[6]), [0, 0, 21.5])), sj: s => add(hip, mv(U, [s * (sex === 'f' ? 6.9 : 8.3), 0, 20.4 * TALL])) }; }
  const elbowOut = (U, s, el) => mv(U, [s * 0.9, -0.5 + cl(((el || 0) - 25) / 45, 0, 1.3), -0.85]);
  function hand(F, v, s, pos, pole) { const i = s > 0 ? 28 : 34, h = sub(pos, F.O); for (let k = 0; k < 3; k++) { v[i + k] = h[k]; v[i + 3 + k] = pole[k]; } }
  function arm(F, v, s, a, b) {                                      // a, b = [แกว่งไปหน้า, กางออก] ของต้นแขนและปลายแขน  คืนทิศปลายแขน
    const p = aim(a[0], a[1]), q = aim(b[0], b[1]); p[0] *= s; q[0] *= s; const o = F.sj(s), f = mv(F.U, q), e = mul(mv(F.U, p), 11), h = add(e, mul(f, 10.6)), d = unit(h); hand(F, v, s, add(o, h), unit(add(sub(e, mul(d, dot(e, d))), mul(elbowOut(F.U, s), 0.05)))); return f;
  }
  // อาวุธในมือที่ปล่อยตามปลายแขน: b = มุมข้อมือ (0 = พุ่งตามแขน, 90 = ตั้งฉากไปทางนิ้วโป้ง)
  function wrist(U, f, b, roll) { const n = unit(cross(mv(U, [1, 0, 0]), f)), d = add(mul(f, C(b)), mul(n, S(b))); let e = sub(mul(f, S(b)), mul(n, C(b))), x = cross(e, d); if (roll) { const c = C(roll), s = S(roll); [e, x] = [add(mul(e, c), mul(x, s)), sub(mul(x, c), mul(e, s))]; } return qm(cols(x, e, d)); }
  const axes = (az, el, e) => H.grip(null, [0, 0, 0], az, el, e).ax, toQ = d => qm(axes(d[0], d[1], d[2]));

  // ---- เดินและวิ่ง   v = ความเร็วพื้น (หน่วยต่อวินาที), w = 0 เดิน 1 วิ่ง
  // L = ระยะที่ตัวเคลื่อนไปตอนเท้าติดพื้น, D = สัดส่วนเวลาที่เท้าติดพื้น, T = เวลาหนึ่งรอบ  เท้าจึงไม่ไถลที่ทุกความเร็ว
  const WALK = 76, RUN = 169, gait = (v, w) => { v = Math.max(v, 14); const L = mix(Math.min(34, 33 * (v / WALK) ** 0.55), Math.min(37, 31 * (v / RUN) ** 0.5), w), D = mix(0.62, cl(0.3 * (RUN / v) ** 0.3, 0.24, 0.42), w); return { L, D, T: L / (v * D), A: Math.min(1, L / 28) }; };
  const pitchW = lane([0, 0.22, 0.52, 0.82, 1], [[-50], [-47], [-10], [16], [18]], 0.6), pitchR = lane([0, 0.2, 0.5, 0.8, 1], [[-62], [-88], [-42], [3], [6]], 1);
  function stance(s, g, w) {                                         // ส้นลงก่อน เต็มเท้า แล้วยกส้นหมุนบนปลายเท้า  จุดที่แตะพื้นอยู่กับที่เสมอ
    const Y = g.L * (0.43 - s), a = mix(0.2, 0.14, w), b = mix(0.48, 0.38, w), t = g.A * (s < a ? mix(18, 6, w) * (1 - s / a) ** 2 : s > b ? -mix(50, 62, w) * ((s - b) / (1 - b)) ** 1.7 : 0), c = C(t), q = S(t); return t >= 0 ? [Y - 2.6 + 2.6 * c - 3.4 * q, 2.6 * q + 3.4 * c - 3.4, t] : [Y + 4.2 - 4.2 * c - 3.4 * q, -4.2 * q + 3.4 * c - 3.4, t];
  }
  function foot(p, g, w) {                                           // p = จังหวะของเท้าข้างนั้น 0 = ส้นแตะพื้น  คืน [หน้าหลัง, สูง, เงย]
    p = fract(p); if (p < g.D) return stance(p / g.D, g, w); const k = (p - g.D) / (1 - g.D), r = (1 - g.D) / g.D, e = 1e-3, a = stance(1, g, w), z = stance(1 - e, g, w), b = stance(0, g, w), n = stance(e, g, w), m = i => [(a[i] - z[i]) / e * r, (n[i] - b[i]) / e * r], my = m(0), up = (k ** 1.25 * (1 - k) ** 2.1) / 0.1386;
    return [herm(a[0], my[0], b[0], my[1] * mix(0.9, 0.5, w), k), Math.max(0, herm(a[1], mix(3, 14, w), b[1], mix(-3, -7, w), k) + g.A * mix(2.4, 11.5, w) * up), g.A * mix(pitchW(k)[0], pitchR(k)[0], w)];
  }
  // ท่าก้าวทั้งตัว  o = { u: จังหวะ, w, v, d: ทิศที่เดินเทียบกับหน้า (เรเดียน + = ขวา), sex }
  function stride(o) {
    const { u, w, sex } = o, f = sex === 'f', g = gait(o.v, w), A = g.A, c1 = p => Math.cos(TAU * (u - p)), c2 = p => Math.cos(2 * TAU * (u - p)), v = zero(), lag = mix(0.03, 0.045, w), d = o.d || 0, cd = Math.cos(d), sd = Math.sin(d);
    v[0] = A * c1(0.29) * mix(f ? 1.7 : 1.2, 0.6, w); v[1] = mix(0.3, 0.7, w) * c2(0.3); v[2] = mix(-2.3 - 1.05 * A * c2(0.06), -3.8 - 2.9 * c2(0.14), w); v[3] = A * mix(7, 9, w) * c1(0); v[4] = -A * mix(f ? 5.5 : 3.6, f ? 5 : 4, w) * c1(0.17); v[5] = -v[3]; v[6] = mix(1.5, 17, w) + mix(0.8, 2, w) * c2(0.19); v[7] = -v[4] * 1.15; v[8] = -A * mix(15, 23, w) * c1(lag); v[9] = mix(-2, -9, w) + mix(0.8, 1.6, w) * c2(0.1); v[10] = A * mix(1, 1.4, w) * c1(0.2);
    v[11] = mix(19, 46, w) + 5 * c2(0.2); v[12] = 13 * Math.sin(TAU * u);
    for (const s of [1, -1]) { const q = foot(s > 0 ? u : u + 0.5, g, w), i = s > 0 ? 18 : 23; v[i] = mix(f ? 2 : 2.8, f ? 1.7 : 2.2, w) + s * q[0] * sd; v[i + 1] = q[0] * cd; v[i + 2] = q[1]; v[i + 3] = q[2]; v[i + 4] = -s * mix(7, 4, w) - d * 180 / Math.PI * 0.75; }
    // แขนแกว่งสวนกับขา ศอกงอมากตอนมาข้างหน้า
    const arms = {}, k = A * c1(lag); for (const s of [1, -1]) { const q = -s * k, a = mix(3, 8, w) + mix(23, 45, w) * q; arms[s > 0 ? 'r' : 'l'] = [[a, mix(f ? 8 : 11, 15, w)], [a + mix(25 + 13 * q, 84 + 15 * q, w), mix(3 - 7 * q, -5 - 15 * q, w)]]; } return { v, arms, k, c2, g };
  }
  // ถืออาวุธในมือตอนเดินวิ่ง  a, f = มุมแขน, p = หรือบอกจุดมือเทียบอก, D = ทิศอาวุธ [az, el, หมุน], s = แกว่งตามก้าว, b = เด้งตามก้าว, g = มืออีกข้างจับด้าม, w = ค่าตอนเดิน
  const trail = (x, w) => Object.assign({ a: [-38, 22], f: [-20, 14], D: [161, -15, 0], s: 0.2, b: 4, lean: 3, w: Object.assign({ a: [-14, 17], f: [4, 9], D: [158, -38, 0] }, w) }, x), rest = x => Object.assign({ p: [9.4, 10.5, -2.5], D: [167, 36, 8], b: 3 }, x);
  const HOLD = {
    sword: trail(), axe: trail({ D: [163, -20, 0] }), mace: trail({ D: [163, -20, 0] }), star: trail({ a: [-34, 30], f: [-14, 24], D: [150, -20, 8], w: { a: [-10, 24], f: [6, 16], D: [150, -34, 8] } }), spear: { a: [-30, 18], f: [44, 8], D: [3, 3, 0], s: 0.14, b: 3, w: { a: [-10, 14], f: [40, 6], D: [4, 22, 0] } },
    gsword: rest(), gaxe: rest({ D: [164, 40, 6] }), hammer: rest({ D: [164, 38, 8] }), scythe: rest({ D: [166, 40, -20] }), halberd: trail({ D: [170, -15, 0], b: 3 }, { D: [168, -20, 0] }), staff: { a: [-28, 20], f: [42, 10], D: [5, 8, 0], s: 0.16, b: 4, w: { a: [-8, 14], f: [36, 6], D: [4, 24, 0] } },
    twin: trail({ dual: 1, a: [-42, 24], f: [-26, 18], lean: 5 }), dagger: trail({ dual: 1, a: [-40, 26], f: [-6, 20], D: [150, -8, 0], lean: 7 }), sickle: trail({ dual: 1, a: [-40, 26], f: [-20, 20], D: [156, -14, 0], lean: 5 }),
    bow: { a: [-22, 20], f: [6, 14], D: [-78, -24, 72], s: 0.35, b: 4, w: { a: [-6, 14], f: [14, 8] } }, xbow: { p: [8.6, 9.6, -7], D: [-50, 34, 0], g: 9, b: 3 }, shotgun: { p: [8.6, 9.4, -7.5], D: [-48, 36, 0], g: 13, b: 3 }, pistol: { wrist: 14, s: 1, dual: 1 },
    scepter: { a: [-6, 18], f: [58, 8], D: [10, 60, 0], s: 0.25, b: 5 }, orb: { a: [2, 16], f: [82, 4], D: [4, 74, 0], s: 0.2, b: 4 }, tome: { a: [12, 12], f: [74, -20], D: [30, 62, 0], s: 0.12, b: 3, st: { shut: 1 } }, lantern: { a: [18, 16], f: [66, 4], D: [6, 14, 0], s: 0.2, b: 4 }, bell: { a: [-2, 18], f: [44, 6], D: [6, -58, 0], s: 0.4, b: 7 },
    lute: { p: [9.4, 7.6, -9], D: [-66, 26, 0], g: 22, b: 3 }, torch: { a: [10, 20], f: [92, 8], D: [6, 62, 0], s: 0.2, b: 4 }, whip: { wrist: 50, s: 0.6 }, puppet: { a: [26, 16], f: [78, 2], D: [0, 0, 0], s: 0.2, b: 4 }
  };
  const lerp = (a, b, t) => a.map((x, i) => mix(x, b[i], t));
  function travel(o) {
    const g = stride(o), { v, arms, k, c2 } = g, w = o.weapon, h = o.armed && w && (w.hold || HOLD[w.id]); if (!h) { const F = frame(v, o.sex), P = { v }; for (const s of [1, -1]) { const n = s > 0 ? 'r' : 'l', d = arm(F, v, s, ...arms[n]); if (w) P[(w.main === n) ? 'q' : 'q2'] = wrist(F.U, d, 76); } if (w) fill(w, P, o); return P; }
    v[6] += (h.lean || 0) * o.w; const F = frame(v, o.sex), m = w.main === 'l' ? -1 : 1, n = m > 0 ? 'r' : 'l', off = m > 0 ? 'l' : 'r', q = h.w || h, P = { v }, tw = v[3] + v[8], at = (x, y) => lerp(q[x] || h[x], h[x], o.w), put = s => {
      const A = arms[s > 0 ? 'r' : 'l']; if (h.p) { const z = 0.7 * c2(0.24), t = rz(tw * 0.8); hand(F, v, s, add(F.O, mv(t, [h.p[0] * s, h.p[1], h.p[2] + z])), elbowOut(F.U, s)); return null; } if (!h.a) return arm(F, v, s, lerp([4, 14], A[0], h.s), lerp([36, 4], A[1], h.s)); const e = -s * k * (h.s || 0) * mix(23, 40, o.w), b = 1.5 * c2(0.3), a = at('a'), f = at('f'); return arm(F, v, s, [a[0] + e, a[1]], [f[0] + e + b, f[1]]); };
    const turn = (s, d) => { if (h.wrist !== undefined) return wrist(F.U, d, h.wrist); const D = at('D'), c = mm(rz(tw * 0.55), rx((h.b || 0) * c2(0.3) - 2 * s * k)); return qm(mm(c, axes(D[0] * m * s, D[1], D[2] * m * s))); };
    P.q = turn(m, put(m)); if (h.dual) P.q2 = turn(-m, put(-m)); else if (h.g !== undefined) { hand(F, v, -m, add(F.O, [-m * 8, 10, -6]), elbowOut(F.U, -m)); v[40] = 1; v[41] = h.g; } else if (o.shield) arm(F, v, -m, lerp([24, 26], arms[off][0], 0.16), lerp([84, -26], arms[off][1], 0.12)); else arm(F, v, -m, ...arms[off]); fill(w, P, o); if (h.st) P.st = Object.assign({}, P.st, h.st); if (w.id === 'torch') P.st = Object.assign({}, P.st, { wind: mix(0.8, 2.4, o.w) }); return P;
  }

  // ---- ค่าเสริมของแส้ (จุด 8 จุดเทียบมือ) และหุ่นเชิด
  const NW = 8, resample = p => { p = [[0, 0, 0], ...p]; const l = [0]; for (let i = 1; i < p.length; i++) l.push(l[i - 1] + len(sub(p[i], p[i - 1]))); const o = []; for (let j = 1; j <= NW; j++) { const t = l[l.length - 1] * j / NW; let i = 1; while (i < p.length - 1 && l[i] < t) i++; o.push(...mix3(p[i - 1], p[i], cl((t - l[i - 1]) / (l[i] - l[i - 1] || 1), 0, 1))); } return o; }, points = e => { const o = []; for (let i = 0; i < e.length; i += 3) o.push([e[i], e[i + 1], e[i + 2]]); return o; };
  const extra = (w, st) => w.id === 'whip' && st.whip ? resample(st.whip) : w.id === 'puppet' ? [...(st.doll || [0, 8, -27]), st.arm === undefined ? 40 : st.arm, st.leg === undefined ? 2 : st.leg, st.face || 0] : null;
  const unextra = (w, e) => w.id === 'whip' ? { whip: points(e) } : { doll: e.slice(0, 3), arm: e[3], leg: e[4], face: e[5] };
  function fill(w, P, o) {                                           // แส้ลากพื้น หุ่นห้อยตาม ตอนไม่ได้ออกท่า
    P.st = Object.assign({}, w.st, w.group === 'magic' && w.ready[0].st); const u = o && o.u || 0, k = o && o.v ? cl(o.v / RUN, 0, 1.2) : 0; if (w.id === 'whip') { const e = []; for (let j = 1; j <= NW; j++) { const t = j / NW, y = 8 * t * (1 - k) - 52 * k * t * t, wv = Math.sin(TAU * (u * 2 - t * 0.9)); e.push(...[4 * t + wv * 2.5 * k * t + 14 * (1 - k) * t * t, y, -37 * Math.min(1, t * 1.9) ** 0.8 + (wv * 2 + 1) * k * t * 2.4]); } P.ex = e; }
    if (w.id === 'puppet') { const q = Math.sin(TAU * u); P.ex = [3 + 5 * k + 2 * q * k, 6 - 11 * k, -26 + 2 * k, 30 + 26 * q * k, 2 + 5 * k * Math.cos(TAU * u), 0]; }
  }

  // ---- ท่าทั่วไป: แขนบอกเป็นมุม  k = ค่าลำตัว, r, l = เท้า, a = [ต้นแขนขวา, ปลายแขนขวา, ต้นแขนซ้าย, ปลายแขนซ้าย]
  const NAMES = H.CH, flat = k => [...NAMES.map(n => k[n] || 0), ...k.r, ...k.l, ...k.a[0], ...k.a[1], ...k.a[2], ...k.a[3]];
  function limbs(b, o) { const v = zero(); for (let i = 0; i < 28; i++) v[i] = b[i]; const F = frame(v, o.sex), P = { v }, w = o.weapon; for (const s of [1, -1]) { const i = s > 0 ? 28 : 32, d = arm(F, v, s, [b[i], b[i + 1]], [b[i + 2], b[i + 3]]); if (w) P[(w.main === 'r') === s > 0 ? 'q' : 'q2'] = wrist(F.U, d, w.id === 'pistol' || w.carry === 'worn' ? 12 : 72); } if (w) fill(w, P); return P; }
  const idle = (u, o) => {                                           // ยืนพักขา: น้ำหนักลงขาขวา หายใจ แล้วค่อยๆ ถ่ายน้ำหนัก
    const b = Math.sin(TAU * u), s = Math.sin(TAU * u / 2 + 0.6), f = o.sex === 'f', P = limbs(flat({ x: 1 + 0.5 * s, z: -1.1 + 0.28 * b, yaw: -9 + 1.5 * s, tilt: f ? -5 - s : -3 - s, side: (f ? 5 : 3) + s, tw: 6 - 1.5 * s, lean: -2.2 + 0.9 * b, hy: 9 - 1.5 * s + 4 * Math.sin(TAU * u / 4), hp: -1.4 * b, hr: 1.2 * s, cape: 7 + b, r: [3.2, -2, 0, 0, -20], l: [5.2, 3.6, 0, 0, 14], a: [[0.5 - b, 13 + 0.8 * b], [22 + 2 * b, 1], [-12 - b, 26 + b], [38 + b, -16]] }), o), w = o.weapon;
    if (w && w.carry === 'hand') { const F = frame(P.v, o.sex); arm(F, P.v, 1, [14, 13], [54 + 1.5 * b, 3]); P.q = toQ([8, 10 + b, 0]); } return P;
  };
  const sit = (u, o) => { const b = Math.sin(TAU * u); return limbs(flat({ z: -33 + 0.3 * b, lean: -5 + 0.8 * b, tw: -6, sit: 1, hp: -b, hy: 3 * Math.sin(TAU * u / 2), r: [5.4, 13, 0, 0, -12], l: [1.6, 11.6, -0.6, 0, 40], a: [[48, 16], [64 + b, -14], [-26, 30], [-10, 12]] }), o); };
  const film = L => { const g = lane(L.map(k => k.t), L.map(flat), 1); return (u, o) => limbs(g(cl(u, 0, 1)), o); };
  const hurt = film([
    { t: 0, z: -3, y: -2, lean: -12, side: 3, tw: -10, yaw: -8, hy: 8, hp: -10, cape: 4, r: [4.8, -6, 1, 0, -26], l: [4.6, 6, 1.6, 14, 4], a: [[44, 34], [84, 14], [40, 36], [78, 14]] },
    { t: 0.24, z: -4.8, y: -4, lean: -21, side: 5, tw: -18, yaw: -12, hy: 6, hp: -19, hr: 4, cape: 2, r: [5.4, -11, 0, 0, -36], l: [4.8, 5, 2.2, 22, 4], a: [[62, 46], [98, 20], [52, 48], [88, 22]] },
    { t: 0.6, z: -7.6, y: -1.6, lean: 14, side: -2, tw: -6, yaw: -14, hy: 14, hp: 12, cape: 15, r: [6, -10, 0, 0, -44], l: [4.6, 7, 0, 0, -2], a: [[14, 20], [66, -14], [22, 18], [78, -28]] },
    { t: 1, z: -6.8, lean: 10, yaw: -18, tw: -4, hy: 18, hp: 2, cape: 14, r: [6.2, -9, 0, 0, -50], l: [4.6, 9, 0, 0, -6], a: [[6, 20], [62, -6], [16, 20], [66, -16]] }]);
  const down = film([                                                // โดนแรง เข่าทรุด ก้นลงก่อน หลังตาม ขาลอยแล้วตก
    { t: 0, z: -5, y: -1, lean: -14, hp: -12, fall: -6, tw: 8, r: [4.8, 2, 0, 0, -12], l: [4.6, 4, 2, 10, 8], a: [[52, 40], [92, 20], [44, 44], [84, 24]] },
    { t: 0.2, z: -12, lean: -4, hp: -14, fall: -26, tw: 12, side: 4, r: [5, 7, 0, 6, -12], l: [4.8, 8, 3, 18, 10], a: [[74, 48], [112, 30], [66, 52], [104, 34]] },
    { t: 0.42, z: -13, lean: 16, hp: 10, fall: -66, tw: 6, side: 2, r: [5.4, 16, 6, 10, -14], l: [5.2, 14, 9, 16, 14], a: [[60, 60], [80, 48], [54, 62], [76, 52]] },
    { t: 0.6, z: -3, lean: 2, hp: -6, hr: 4, fall: -86, r: [5.4, 15, 6, -6, -18], l: [6, 18, 10, -10, 20], a: [[30, 66], [44, 66], [24, 60], [34, 46]] },
    { t: 0.76, z: -1, lean: 4, hp: 6, hr: 7, fall: -83, r: [5.2, 4, 2, -16, -20], l: [6.2, 11, 7, -18, 22], a: [[24, 60], [40, 74], [16, 54], [26, 32]] },
    { t: 1, z: -1, hp: -3, hr: 11, hy: -14, fall: -87, r: [5.2, 1, 0, -22, -24], l: [6.6, 9, 6, -20, 24], a: [[18, 62], [28, 72], [10, 48], [16, 20]] }]);
  const rollIn = lane([0, 0.07, 0.36, 0.62, 0.86, 1], [[0], [6], [138], [262], [356], [360]], 0.4), dodgeB = film([   // กลิ้งหลบ: พุ่ง ม้วนเก็บขา แล้วลงเท้าย่อรับ
    { t: 0, z: -11, y: 1, lean: 30, hp: -14, cape: 34, r: [4.6, -13, 1.4, -44, -6], l: [4.6, 8, 2, 4, 4], a: [[86, 16], [104, 2], [78, 18], [96, 2]] },
    { t: 0.16, z: -17, y: 3, lean: 46, hp: 2, tuck: 0.6, cape: 30, r: [4.8, -9, 6, -56, -4], l: [4.8, 5, 8, -20, 4], a: [[96, 18], [112, -10], [90, 20], [106, -10]] },
    { t: 0.32, z: -24, lean: 56, hp: 18, tuck: 1, cape: 20, r: [5, 8, 6, 4, -6], l: [5, 10, 7, 4, 6], a: [[72, 22], [106, -34], [68, 22], [102, -34]] },
    { t: 0.62, z: -24, lean: 54, hp: 16, tuck: 1, cape: 20, r: [5, 7, 5, 8, -6], l: [5, 11, 6, 8, 6], a: [[70, 22], [104, -34], [66, 22], [100, -34]] },
    { t: 0.84, z: -17, lean: 34, hp: -6, tuck: 0.2, cape: 30, r: [5.4, -8, 1, -30, -14], l: [4.8, 9, 0.4, 4, 4], a: [[10, 34], [50, 6], [48, 26], [86, -12]] },
    { t: 1, z: -11.5, lean: 20, yaw: -12, hy: 12, hp: -6, cape: 26, r: [6, -11, 0.4, -10, -34], l: [4.7, 9.4, 0, 0, -2], a: [[-14, 26], [34, 10], [30, 24], [72, -10]] }]);
  // จุดต่ำสุดของตัวเมื่อหมุนด้วย F (ใช้หาว่าต้องยกตัวเท่าไรให้แตะพื้นพอดี)
  function lowest(s, F) { let low = 1e9; const z = (p, r) => { low = Math.min(low, F[6] * p[0] + F[7] * p[1] + F[8] * p[2] - r); }; const hk = H.HEAD / 0.76; z(add(s.neck, mv(s.H, [0, 0, 10 * hk])), 9 * hk); z(s.at(0, -2, 17, s.U), 4.6); z(s.hip, 7); for (const a of s.arms) { z(a.sj, 4.4); z(a.el, 2.8); z(a.ha, 2.4); } for (const l of s.legs) { z(l.kn, 3.4); z(l.an, 3.4); } return low; }
  // ความสูงที่ต้องยกตลอดท่ากลิ้งและล้ม คิดครั้งเดียวต่อเพศแล้วเกลี่ยให้เรียบ ตัวจึงกลิ้งบนพื้นโดยไม่สะดุด
  const LIFT = {}; function lift(name, sex, u) { const id = name + sex + H.BODYKEY; if (!LIFT[id]) { const N = 48, L = [], R = []; for (let i = 0; i <= N; i++) { const P = name === 'dodge' ? roll(i / N, { sex }) : down(i / N, { sex }), v = P.v, k = Math.max(smooth(Math.abs(v[13]) / 25), smooth(Math.min(Math.abs(v[14]), Math.abs(360 - v[14])) / 40)), low = lowest(H.solve(P, sex), rx(-v[13] - v[14])); L.push(low < 0 ? -low : -low * k); } for (let i = 0; i <= N; i++) { let a = 0, b = 0; for (let j = -5; j <= 5; j++) { const q = cl(i + j, 0, N), w = Math.exp(-j * j / 9); a += Math.max(L[q], L[cl(q - 1, 0, N)], L[cl(q + 1, 0, N)]) * w; b += w; } R.push([a / b * smooth(Math.min(i, N - i) / 3 + (name === 'down' && i > 9 ? 1 : 0))]); } LIFT[id] = lane(R.map((_, i) => i / N), R); } return LIFT[id](cl(u, 0, 1))[0]; }
  const roll = (u, o) => { const P = dodgeB(u, o); P.v[14] = rollIn(cl(u, 0, 1))[0]; return P; }, fall = (u, o) => { const P = down(u, o); P.v[42] = lift('down', o.sex, u); return P; };
  function dodge(u, o) { const P = roll(u, o), w = o.weapon; P.v[42] = lift('dodge', o.sex, u); if (w && w.id !== 'pistol') { const k = smooth(u / 0.16) * (1 - smooth((u - 0.8) / 0.2)), m = w.main === 'l' ? -1 : 1, s = n => toQ([90 * m * n - 8, 4, 90]); P.q = H.V3.slerp(P.q, s(1), k); P.q2 = H.V3.slerp(P.q2, s(-1), k); } return P; }

  // ---- ท่าอาวุธ: คีย์จาก data.js
  const FREE = { r: [26, -34, 13], l: [-26, -34, 13] }, CAPE = 16, FY = { rdy: [-50, -6], lungeL: [-26, 2], lungeR: [-2, 26], wide: [-30, 18], close: [-24, 6], side: [-88, -44], air: [-10, 6], kneel: [-14, 4], pass_: [-6, 18] };
  const wrap = (a, b) => a + ((((b - a) % 360) + 540) % 360) - 180, other = { r: 'l', l: 'r' };
  // มือว่างช่วยถ่วง: ยื่นไปข้างหน้าตอนง้าง ดึงกลับข้างหลังตอนฟาด
  function balance(M, s) { const a = cl(M[0] * -s / -70 + Math.max(0, (M[1] - 30) / 50) * 0.9 - Math.max(0, (M[2] - 16) / 4.6) * 0.95, -1, 1), p = a > 0 ? lerp([-32, -28, 13.5], [-12, -6, 17], a) : lerp([-32, -28, 13.5], [-104, -36, 15], -a); return [p[0] * s, p[1], p[2]]; }
  const tiptoe = t => -4.2 * S(t) + 3.4 * C(t) - 3.4;               // ข้อเท้าสูงเท่าไรให้ปลายเท้าแตะพื้นพอดี
  function key(w, k) {                                               // เติมค่าที่ละไว้ และคิดการบิดตัวจากมือ
    const o = Object.assign({ L: null, LD: null, e: 0, le: null, feet: 'rdy', lean: 9, z: -6.6, y: 0, x: 0, air: 0, turn: 0, s: 0, ls: 0, fx: null, yaw: null, tw: null, cape: null, st: null }, k), two = !!o.LD, m = w.main, M = m === 'l' ? 'L' : 'R', N = m === 'l' ? 'R' : 'L'; let az = tup(o.R) ? o.R[0] : 0; if (two) az = (az + o.L[0]) / 2;
    const yaw = o.yaw !== null ? o.yaw : (two ? -4 : -14) - 0.3 * az, own = o.yaw !== null || o.tw !== null; let cape = o.cape !== null ? o.cape : 12 + Math.abs(o.lean) * 0.8 + (o.s || o.ls ? 20 : 0) + o.air * 1.2; if (cape < 30) cape += CAPE; if (o.le === null) o.le = -o.e; o.st = Object.assign({}, w.st, o.st);
    o.b = [o.x, o.y, o.z + o.air, yaw, own ? 0 : cl(-az * 0.035, -4, 4), o.lean, own ? 0 : cl(az * 0.075, -7, 7), o.tw !== null ? o.tw : cl(-0.36 * az, -36, 38), o.lean < -5 ? 8 : o.lean > 17 ? -10 : -1, cape, cl(-az * 0.28, -30, 30), o.turn];
    const [yr, yl] = FY[o.feet], put = (f, y) => [f[0], f[1], (f[3] < 0 && o.feet !== 'air' ? tiptoe(f[3]) : f[2]) + o.air, f[3], y]; o.r = put(H.DATA.feet[o.feet][0], yr); o.l = put(H.DATA.feet[o.feet][1], yl); o.hm = o[M]; const n = o[N], g = typeof n === 'number'; o.ho = g || !n ? null : n; o.g = g ? [1, n] : [0, null]; if (!n && !g) o.ho = w.free && w.free[other[m]] || (w.group === 'one' || w.group === 'magic' || w.group === 'range' || w.group === 'line' ? balance(o.hm, m === 'r' ? 1 : -1) : FREE[other[m]]);
    o.d = [o.D[0], o.D[1], o.e]; o.ld = two ? [o.LD[0], o.LD[1], o.le] : null; o.ex = extra(w, o.st); return o;
  }
  function tidy(K, w) {                                              // เติมค่ามือรองที่ไม่ได้ใช้ให้ต่อเนื่อง
    const near = (i, f) => { for (let d = 0; d < K.length; d++) for (const j of [i - d, i + d]) if (K[j] && f(K[j])) return K[j]; return null; }; let e = K[0].d[2], q = K[0].ld ? K[0].ld[2] : 0; return K.map((k, i) => { const o = Object.assign({}, k); o.ho = k.ho || (near(i, x => x.ho) || { ho: FREE[other[w.main]] }).ho; o.g = [k.g[0], k.g[1] !== null ? k.g[1] : (near(i, x => x.g[0]) || { g: [0, 0] }).g[1]]; e = wrap(e, k.d[2]); o.d = [k.d[0], k.d[1], e]; const l = k.ld || (near(i, x => x.ld) || {}).ld; if (l) { q = wrap(q, l[2]); o.ld = [l[0], l[1], q]; } o.ex = k.ex || (near(i, x => x.ex) || {}).ex; return o; });
  }
  // ค่าของคีย์ -> ท่าเต็ม
  function compose(w, b, r, l, hm, ho, g, d, ld, st, ex) {
    const v = zero(), m = w.main === 'l' ? -1 : 1, U = mm(mm(mm(mm(rz(b[3]), ry(b[4])), rx(-b[5])), ry(b[6])), rz(b[7])), put = (s, h) => { const i = s > 0 ? 28 : 34, p = sph(h[0], h[1], h[2]), e = elbowOut(U, s, h[1]); for (let k = 0; k < 3; k++) { v[i + k] = p[k]; v[i + 3 + k] = e[k]; } };
    v[0] = b[0]; v[1] = b[1]; v[2] = b[2]; v[3] = b[3]; v[4] = b[4]; v[5] = -b[3]; v[6] = b[5]; v[7] = b[6]; v[8] = b[7]; v[9] = b[8]; v[11] = b[9]; v[12] = b[10]; v[15] = b[11]; for (let i = 0; i < 5; i++) { v[18 + i] = r[i]; v[23 + i] = l[i]; } put(m, hm); put(-m, ho); v[40] = g[0]; v[41] = g[1]; const P = { v, q: toQ(d), st }; if (ld) P.q2 = toQ(ld); if (ex) P.ex = ex; return P;
  }
  const SNAP = new Set(['arrow', 'gone', 'shut']), HEAVY = /shock|quake|heavy|crack|chord|dollbig/;
  class Track {                                                      // ท่าหนึ่งท่า: จังหวะโดนตรงกับเหตุการณ์ hit เสมอ
    constructor(w, keys, from) {
      this.w = w; const K = tidy([from || w.ready[0], ...keys], w), n = K.length, T = [0], X = [K[0]], at = [0], start = [0]; let t = 0, was = false; this.jolt = [];
      for (let i = 1; i < n; i++) {
        const k = K[i], hit = !!(k.s || k.ls || k.fx), nx = K[i + 1], go = nx && (nx.s || nx.ls || nx.fx), last = i === n - 1, a = k.fx || hit && !was ? Math.min(0.05, k.t) : hit ? (last ? k.t * 0.78 : k.t) : last ? k.t * 0.8 : go ? k.t * 0.8 : k.t * 0.97; start.push(t); at.push(t + a); T.push(t + a); X.push(k); if (k.fx && HEAVY.test(k.fx)) this.jolt.push(t + a);
        if (go && !hit && !last && k.t > 0.05) { const p = K[i - 1], z = w.group === 'range' ? 0 : 0.07, more = (x, y) => x.map((c, j) => c + (c - y[j]) * z); T.push(t + k.t * 0.98); X.push(Object.assign({}, k, { b: more(k.b, p.b).map((c, j) => j === 11 ? k.b[11] : c), hm: more(k.hm, p.hm).map((c, j) => j === 2 ? k.hm[2] : c), d: [k.d[0] + (k.d[0] - p.d[0]) * z, k.d[1] + (k.d[1] - p.d[1]) * z, k.d[2]] })); }   // ง้างสุดแล้วยังไหลต่อนิดหนึ่ง ไม่ค้างแข็ง
        if (last && k.t > 0.14 && a < k.t * 0.5) { const e = w.ready[0], z = (x, y) => x.map((c, j) => c + (y[j] - c) * 0.1); T.push(t + k.t * 0.92); X.push(Object.assign({}, k, { b: z(k.b, e.b).map((c, j) => j === 11 ? k.b[11] : c), hm: z(k.hm, e.hm), ho: z(k.ho, e.ho), d: [k.d[0], k.d[1] + (e.d[1] - k.d[1]) * 0.06, k.d[2]] })); }
        t += k.t; was = hit;
      }
      this.T = t; const N = T.length, shift = f => { const o = T.map((q, i) => i ? q + f(X[i], i) : 0); for (let i = 1; i < N; i++) if (o[i] <= o[i - 1] + 0.004) o[i] = o[i - 1] + 0.004; return o; }, hot = k => k.s || k.ls || k.fx;
      this.b = lane(shift((k, i) => i && X[i - 1] && hot(X[i - 1]) && T[i] - T[i - 1] > 0.12 && i === N - 1 ? 0 : hot(k) ? -0.016 : i < N - 1 ? -0.01 : 0), X.map(k => k.b)); this.hm = lane(T, X.map(k => k.hm)); this.ho = lane(shift(k => hot(k) ? 0 : 0.008), X.map(k => k.ho)); this.g = lane(T, X.map(k => k.g)); this.d = lane(shift(k => hot(k) ? 0 : 0.012), X.map(k => k.d)); if (X[0].ld) this.ld = lane(shift(k => hot(k) ? 0 : 0.012), X.map(k => k.ld)); if (X[0].ex) this.ex = lane(T, X.map(k => k.ex));
      // เท้า: ก้าวโดยยกเท้า ออกตัวก่อนและลงพอดีจังหวะโดน
      const step = f => { const S = [0], Y = [K[0][f]], L = []; for (let i = 1; i < n; i++) { const p = K[i - 1][f], q = K[i][f], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (p.every((c, j) => Math.abs(c - q[j]) < 0.01)) continue; let z = i; while (!hot(K[i]) && K[z + 1] && !hot(K[z + 1]) && K[z + 1][f].every((c, j) => Math.abs(c - q[j]) < 0.01)) z++; const e = at[i] - (hot(K[i]) ? 0.006 : 0) + 0.55 * (at[z] - at[i]), s = Math.max(S[S.length - 1], Math.min(e - 0.03, e - Math.max(0.1, e - at[i - 1]) - (f === 'l' ? 0.01 : 0))); if (s > S[S.length - 1] + 0.004) { S.push(s); Y.push(p); } S.push(Math.max(e, S[S.length - 1] + 0.02)); Y.push(q); if (d > 2 && p[2] < 4 && q[2] < 4) L.push([S[S.length - 2], S[S.length - 1], q[1] > p[1] ? Math.min(4.4, d * 0.34) : Math.min(0.35, d * 0.05)]); } const g = lane(S, Y, 0); return t => { const o = g(t); for (const [a, b, h] of L) if (t > a && t < b) { const u = (t - a) / (b - a); o[2] += h * Math.sin(Math.PI * u) ** 1.2; } return o; }; }; this.r = step('r'); this.l = step('l');
      const names = new Set(); for (const k of K) for (const s of Object.keys(k.st)) if (typeof k.st[s] === 'number') names.add(s); this.st = [...names].map(s => { const V = K.map(k => k.st[s] === undefined ? (s === 'cock' || s === 'flame' ? 1 : 0) : k.st[s]); if (SNAP.has(s)) { const E = V.map((_, i) => K[i].fx ? at[i] - 1e-4 : start[i]); return [s, t => { let i = 0; while (i < n - 1 && t >= E[i + 1]) i++; return V[i]; }]; } const g = lane(at.map((q, i) => i ? Math.max(q, at[i - 1] + 0.004) : 0), V.map(q => [q])); return [s, t => g(t)[0]]; }); this.s = K.map((k, i) => ({ t: start[i], s: k.s === 1, ls: k.ls === 1 }));
    }
    slash(t) { let i = 0; while (i < this.s.length - 1 && t >= this.s[i + 1].t) i++; return this.s[i]; }
    at(t) {
      const st = {}, b = this.b(t), d = this.d(t), hm = this.hm(t); for (const [n, f] of this.st) st[n] = f(t); for (const j of this.jolt) if (t > j) { const s = t - j, k = Math.exp(-15 * s) * Math.sin(42 * s); b[2] -= 1.8 * k; b[5] += 3 * k; d[1] += 5 * k; hm[1] += 2.5 * k; }   // แรงสะเทือนตอนทุบ
      const r = this.r(t), l = this.l(t), tn = b[11]; if (tn > 1 && tn < 359) { const p = tn / 180 * TAU; r[2] += 2.6 * Math.max(0, Math.sin(p)); l[2] += 2.6 * Math.max(0, -Math.sin(p)); } return compose(this.w, b, r, l, hm, this.ho(t), this.g(t), d, this.ld && this.ld(t), st, this.ex && this.ex(t));
    }
  }
  // ตั้งท่า: โยกน้ำหนักเบาๆ มือช้ากว่าตัว อาวุธช้ากว่ามือ
  function sway(w, r, u, amp) {
    const b = p => Math.sin(TAU * (u - p)) * amp, A = r[0], B = r[1], pick = (k, p) => A[k] && A[k].map((x, i) => x + (B[k][i] - x) * b(p)), o = pick('b', 0), s = Math.sin(TAU * u / 2); o[0] += 0.55 * s; o[1] += 0.4 * b(0.2); o[5] += 0.9 * b(0.3); o[7] += 1.6 * s; const st = Object.assign({}, A.st); for (const k in B.st) if (typeof B.st[k] === 'number' && A.st[k] !== undefined) st[k] = A.st[k] + (B.st[k] - A.st[k]) * b(0); const g = A.g[0] ? A.g : [0, 0];
    return compose(w, o, A.r, A.l, pick('hm', 0.07), pick('ho', 0.1) || FREE[other[w.main]], g, pick('d', 0.13), pick('ld', 0.16), st, A.ex && A.ex.map((x, i) => x + (B.ex[i] - x) * b(0.1 + i * 0.01)));
  }
  const guard = (w, u) => sway(w, w.ready, u, 1.15);
  function channel(w, u) { const A = w.channel[0], B = w.channel[1], k = 0.5 - 0.5 * Math.cos(TAU * u), M = {}; for (const n of ['b', 'hm', 'ho', 'd', 'ld', 'r', 'l', 'ex']) M[n] = A[n] && B[n] && lerp(A[n], B[n], k); M.b[10] = Math.sin(2 * TAU * u) * 8; M.b[2] += 0.7 * Math.sin(2 * TAU * u); M.b[0] += 0.6 * Math.sin(TAU * u); const st = {}; for (const n of Object.keys(A.st)) st[n] = typeof A.st[n] === 'number' && typeof B.st[n] === 'number' ? mix(A.st[n], B.st[n], k) : A.st[n]; return compose(w, M.b, M.r, M.l, M.hm, M.ho || FREE[other[w.main]], A.g[0] ? A.g : [0, 0], M.d, M.ld, st, M.ex); }

  // ---- ท่าร่ายและค้างท่าร่าย สร้างให้ทุกอาวุธจากวิธีจับ
  const mir = q => [-q[0], q[1], q[2]], CASTD = { tome: [-14, 12], lantern: [0, 16], puppet: [0, 0], bow: [0, 58], lute: [0, 80], bell: [6, 50] };
  function casts(w) {
    const l = w.main === 'l', two = typeof w.ready[0].L === 'number' && !['lute', 'xbow', 'shotgun'].includes(w.id), dual = !!w.ready[0].LD, fix = CASTD[w.id], book = w.id === 'tome', lit = w.group === 'magic' ? { lit: 2, up: 3, flame: 1.35 } : {};
    const mk = (t, a, D, b, o) => { const M = l ? mir(a) : a, F = l ? mir(b) : b, d = fix || D, k = Object.assign({ t, D: l && !fix ? [-d[0], d[1]] : d }, o); k[l ? 'L' : 'R'] = M; k[l ? 'R' : 'L'] = two && !(o && o.free) ? w.ready[0].L : F; if (dual) { k.L = mir(a); k.LD = [-D[0], D[1]]; } return key(w, k); }, open = { feet: 'close', yaw: 0, tw: 0 };
    const cast = book ? [mk(0.14, [16, -26, 14], 0, [20, -40, 12], { lean: 16, z: -11 }), mk(0.1, [14, 0, 18], 0, [20, 50, 18], { lean: -3, z: -2, st: { lit: 2 }, cape: 36, ...open }), mk(0.34, [14, 8, 18], 0, [14, 66, 19], { lean: -7, z: -1, st: { lit: 3 }, fx: 'cast', cape: 46, ...open })]
      : [mk(0.14, [24, -40, 13], [10, 58], [-24, -40, 13], { lean: 16, z: -12 }), mk(0.1, [14, 40, 18], [4, 80], [-52, 10, 17], { lean: 0, z: -3, s: 1, st: lit, cape: 34, free: 1, ...open }), mk(0.34, [12, 58, 19], [2, 88], [-54, 26, 18], { lean: -7, z: -1, fx: 'cast', st: lit, cape: 46, free: 1, ...open })];
    const ch = o => book ? mk(0.6, [14, -8 + o * 2, 17], 0, [18, 20 + o * 6, 18], { feet: 'wide', yaw: 0, tw: 0, lean: 6, z: -8 + o * 0.8, st: { lit: 3 + o }, cape: 40 + o * 8 }) : mk(0.6, [10, -2 + o * 2, 17], [2, dual ? 60 : 84], [-16, -6 - o * 2, 18], { feet: 'wide', yaw: 0, tw: 0, lean: 6, z: -8 + o * 0.8, st: Object.assign({}, lit, lit.lit ? { lit: 2 + o * 0.6 } : {}), cape: 40 + o * 8 });
    return { cast, channel: tidy([ch(-1), ch(1)], w) };
  }
  const CACHE = {};
  function weapon(id, free) {                                        // ข้อมูลอาวุธพร้อมคีย์ที่คิดแล้ว  free = ท่ามือว่าง (ตอนถือโล่)
    const n = id + (free ? '+' : ''); if (CACHE[n]) return CACHE[n]; const d = H.DATA.weapons.find(q => q.id === id); if (!d) return null; const w = Object.assign({}, d, free && { free }); w.ready = tidy(d.ready.map(k => key(w, k)), w); w.moves = d.moves.map(m => m.map(k => key(w, k))); const c = casts(w); w.cast = c.cast; w.channel = c.channel; w.tracks = {}; return CACHE[n] = w;
  }
  // อาวุธเดิมที่เปลี่ยนท่า: K = { ready, moves: [คอมโบ 1-3], cast, channel, hold } ภาษาเดียวกับ data.js ช่องที่ไม่ใส่ใช้ของเดิม  ตัวเอกแบบอื่นใช้ท่าของตัวเองได้โดยไม่แตะตัวเดิม (ดู game/heroline/src/keys.js)
  function rework(w, K) { const q = Object.assign({}, w, { tracks: {} }), k = x => key(q, x); if (K.ready) q.ready = tidy(K.ready.map(k), q); if (K.moves) q.moves = w.moves.map((m, i) => K.moves[i] ? K.moves[i].map(k) : m); const c = K.ready ? casts(q) : w; q.cast = K.cast ? K.cast.map(k) : c.cast; q.channel = K.channel ? tidy(K.channel.map(k), q) : c.channel; if (K.hold) q.hold = K.hold; return q; }
  // ท่าโจมตี name = 0-2 หรือ 'cast'  from = ท่าก่อนหน้าในคอมโบ (0-1) ถ้าต่อกัน
  // ท่าที่จบด้วยการหมุนครบรอบ = หันหน้าเดิม ท่าถัดไปจึงไม่คลายหมุนย้อนกลับ
  const level = k => Math.abs(k.b[11]) > 180 ? Object.assign({}, k, { b: k.b.map((c, j) => j === 11 ? ((c % 360) + 540) % 360 - 180 : c) }) : k;
  function track(w, name, from) { const id = name + '<' + from; return w.tracks[id] || (w.tracks[id] = new Track(w, name === 'cast' ? w.cast : w.moves[name], from === undefined ? null : level(w.moves[from][w.moves[from].length - 1]))); }
  // จุดของฝ่าเท้าที่ใกล้พื้นที่สุด [หน้าหลัง, สูง] จากช่องเท้าในท่า
  const contact = (v, i) => { const y = v[i + 1], z = 3.4 + v[i + 2], c = C(v[i + 3]), s = S(v[i + 3]), a = [y - 2.6 * c + 3.4 * s, z - 2.6 * s - 3.4 * c], b = [y + 4.2 * c + 3.4 * s, z + 4.2 * s - 3.4 * c]; return v[i + 3] < -1 ? b : v[i + 3] > 1 ? a : [y, Math.min(a[1], b[1])]; };
  const still = (w, k) => compose(w, k.b, k.r, k.l, k.hm, k.ho || FREE[other[w.main]], k.g[0] ? k.g : [0, 0], k.d, k.ld, k.st, k.ex);      // ท่าของคีย์เดียว
  Object.assign(H, { still, contact, lane, frame, gait, foot, stride, travel, idle, sit, hurt, down: fall, dodge, lowest, key, weapon, rework, track, guard, channel, unextra, wrist, HOLD, WALK, RUN, seconds: L => L.reduce((s, k) => s + k.t, 0), smooth, clamp: cl });
})();
