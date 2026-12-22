// kit.js: ช่างปั้นสัตว์ขี่  ใช้รูปทรงและตัววาดเดียวกับอัศวิน (game/heroes) คนกับสัตว์จึงบังกันถูกทุกทิศ  ไม่แตะ DOM
// แกนของตัวสัตว์: x = ขวามือของมัน, y = ข้างหน้า, z = ขึ้น  จุด 0,0,0 = พื้นใต้ตัว  หน่วยเดียวกับอัศวิน (ยืนสูงราว 90)
(function (root) {
  const H = root.AldriaHeroes, X = root.AldriaMounts = root.AldriaMounts || {}, { add, sub, mul, dot, cross, len, unit, mix, mix3, rx, ry, rz, mv, mm, col, cols } = H.V3, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;
  const cl = (v, a, b) => v < a ? a : v > b ? b : v, fract = u => u - Math.floor(u), smooth = u => { u = cl(u, 0, 1); return u * u * (3 - 2 * u); }, wave = (u, p) => sin(TAU * (u + (p || 0))), I = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  // วัสดุของสัตว์ขี่ (สีมาจาก paint ของแต่ละตัว)  A B C D = ขนหรือผิว 4 สี  F = ขนแผงคอ  W = ขาว  K = กีบหรือสีเข้ม  N = จมูกหรือชมพู  Q = หนังสายรัด  O = ของสีพิเศษ  J = อัญมณี
  // S T = ผ้าอานกับขอบ (เปลี่ยนตามสีอาน)  G I = ทองกับเหล็ก  E H L = ตา แววตา แก้มแดง  X1-3 = สีเรืองแสง ไม่มีเงา
  const C = { A: 14, B: 15, C: 16, D: 17, F: 2, W: 9, K: 6, N: 0, Q: 7, O: 12, J: 11, U: 13, S: 3, T: 8, G: 5, I: 4, V: 10, E: 18, H: 19, L: 20, X1: 21, X2: 22, X3: 23 }, NAME = {}; for (const k in C) NAME[k] = Object.keys(H.MAT).find(n => H.MAT[n] === C[k]);
  const turn = r => !r ? I : r.length === 9 ? r : mm(rz(r[2] || 0), mm(rx(r[0] || 0), ry(r[1] || 0)));      // [เงยหน้า, เอียงขวา, หันซ้าย] องศา
  const spline = (P, n) => { const o = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let j = 0; j < n; j++) { const t = j / n; o.push(b.map((v, k) => 0.5 * (2 * v + (c[k] - a[k]) * t + (2 * a[k] - 5 * v + 4 * c[k] - d[k]) * t * t + (3 * v - a[k] - 3 * c[k] + d[k]) * t * t * t))); } } o.push(P[P.length - 1].slice()); return o; };

  class Kit {
    constructor(M, P) { this.M = M; this.P = P; this.o = [0, 0, 0]; this.m = I; this.k = 1; this.st = []; }
    g() { return this.M.grp(); }
    p(v) { return add(this.o, mul(mv(this.m, v), this.k)); }
    v(d) { return mv(this.m, d); }
    // ทำงานในกรอบย่อย: จุดยึด มุม ขนาด
    at(o, r, fn, k) { const s = [this.o, this.m, this.k]; this.o = this.p(o); this.m = mm(this.m, turn(r)); this.k *= k || 1; fn(this); [this.o, this.m, this.k] = s; return this; }
    both(fn) { fn(1); fn(-1); return this; }
    q(q) { if (!q) return { }; const o = Object.assign({}, q), k = this.k; if (q.flat) o.flat = [this.v(q.flat[0]), q.flat[1]]; if (q.clip && k !== 1) o.clip = q.clip.length === 3 ? [q.clip[0], q.clip[1] * k, q.clip[2] * k] : q.clip.map(v => v * k); if (q.pat && k !== 1) { o.pat = q.pat.slice(); o.pat[2] *= k; } return o; }
    // วงรี  h = รัศมี หรือ [กว้าง ยาว สูง]  q.rot = มุม  q.clip = [แกน, จาก, ถึง]
    ell(c, p, h, q) { const o = this.q(q); o.ax = mm(this.m, turn(q && q.rot)); this.M.ell(C[c], this.p(p), (typeof h === 'number' ? [h, h, h] : h).map(v => v * this.k), o); return this; }
    box(c, p, h, q) { const o = this.q(q); o.ax = mm(this.m, turn(q && q.rot)); o.rnd = (q && q.rnd === undefined || !q ? 0.4 : q.rnd) * this.k; this.M.box(C[c], this.p(p), h.map(v => v * this.k), o); return this; }
    cap(c, a, b, r1, r2, q) { this.M.cone(C[c], this.p(a), this.p(b), r1 * this.k, (r2 === undefined ? r1 : r2) * this.k, this.q(q)); return this; }
    // ท่อโค้งผ่านจุด  R = รัศมีที่แต่ละจุด หรือ [โคน, ปลาย]  q.n = ซอยย่อยให้โค้งเนียน
    tube(c, P, R, q) { q = Object.assign({ g: this.g() }, q); const n = q.n || 1; let r = P.map((_, i) => R.length === P.length ? R[i] : mix(R[0], R[R.length - 1], i / (P.length - 1))); if (n > 1) { P = spline(P, n); r = spline(r.map(v => [v]), n).map(v => Math.max(0.12, v[0])); } for (let i = 0; i < P.length - 1; i++) this.cap(c, P[i], P[i + 1], r[i], r[i + 1], q); return this; }
    // ห่วง: รอบแกน z ของมุม rot
    ring(c, p, R, r, q) { q = Object.assign({ n: 12 }, q); const g = q.g || this.g(), Rx = R[0] || R, Ry = R[1] || R, m = turn(q.rot), a0 = q.from || 0, a1 = q.to === undefined ? 360 : q.to, P = Array.from({ length: q.n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / q.n) / 360 * TAU; return add(p, mv(m, [sin(a) * Rx, cos(a) * Ry, 0])); }); for (let i = 0; i < q.n; i++) this.cap(c, P[i], P[i + 1], r, r, { g }); return this; }
    // ใบไม้ ขน หู: แบนตามทิศ n
    leaf(c, a, b, r, n, q) { q = Object.assign({ mid: 0.45, root: 0.55, flat: 2.2, tip: 0.3 }, q); const m = add(mix3(a, b, q.mid), q.bow || [0, 0, 0]); return this.tube(c, [a, m, b], [r * q.root, r, q.tip], { g: q.g || this.g(), flat: [n, q.flat], pat: q.pat }); }
    star(c, p, R, q) { q = Object.assign({ n: 5, in: 0.42, flat: 1.7 }, q); const g = this.g(), m = turn(q.rot), n = mv(m, [0, 1, 0]); for (let i = 0; i < q.n; i++) { const a = i / q.n * TAU; this.cap(c, p, add(p, mv(m, [sin(a) * R, 0, cos(a) * R])), R * q.in, R * 0.12, { g, flat: [n, q.flat] }); } return this; }
    heart(c, p, R, q) { const g = this.g(), m = turn(q && q.rot), n = mv(m, [0, 1, 0]), at = (x, z) => add(p, mv(m, [x * R, 0, z * R])); for (const x of [1, -1]) this.cap(c, at(x * 0.44, 0.3), at(0, -0.9), R * 0.54, R * 0.16, { g, flat: [n, 1.6] }); return this; }
    flower(c, mid, p, R, q) { const g = this.g(), m = turn(q && q.rot), n = q && q.n || 5; for (let i = 0; i < n; i++) { const a = i / n * TAU; this.ell(c, add(p, mv(m, [sin(a) * R * 0.62, 0, cos(a) * R * 0.62])), [R * 0.46, R * 0.24, R * 0.46], { rot: m, g }); } return this.ell(mid, add(p, mv(m, [0, R * 0.2, 0])), [R * 0.28, R * 0.24, R * 0.28], { rot: m }); }
    gear(c, hub, p, R, rot, q) { q = Object.assign({ n: 8, th: 0.2 }, q); const g = this.g(), f = turn(rot); this.ell(c, p, [R * 0.84, R * q.th * 1.3, R * 0.84], { rot: f, g }); for (let i = 0; i < q.n; i++) { const m = mm(f, ry((q.a || 0) + i * 360 / q.n)); this.box(c, add(p, mv(m, [0, 0, R * 0.88])), [R * 0.14, R * q.th * 0.6, R * 0.14], { rot: m, g, rnd: R * 0.05 }); } if (hub) this.ell(hub, p, [R * 0.36, R * q.th * 1.9, R * 0.36], { rot: f }); return this; }

    // ---- หน้า: ตาคู่กลมดำมีแวว แบบเดียวกับอัศวิน   x y z = ตำแหน่งข้างขวา  r = [กว้าง สูง]  a = หันออกข้างกี่องศา
    eyes(x, y, z, r, a, o) {
      o = Object.assign({ pitch: 0, shine: 0.4 }, o); const [w, h] = r.length ? r : [r, r * 1.35], shut = this.P.blink || o.shut;
      return this.both(s => { const m = turn([o.pitch, 0, -a * s]), at = (u, d, v) => add([s * x, y, z], mv(m, [u * s, d, v])); if (shut) { const n = 3, P = []; for (let i = 0; i <= n; i++) { const t = i / n * 2 - 1; P.push(at(t * w * 1.05, w * 0.35, (o.happy ? 0.34 : -0.34) * h * (1 - t * t))); } this.tube('E', P, [w * 0.2, w * 0.2]); return; }
        if (o.white) this.ell('W', at(0, -w * 0.12, 0), [w * 1.32, w * 0.62, h * 1.2], { rot: m }); if (o.iris) this.ell(o.iris, at(0, 0, 0), [w, w * 0.62, h], { rot: m }); this.ell('E', at(o.iris ? w * 0.05 : 0, o.iris ? w * 0.16 : 0, 0), o.iris ? [w * (o.slit || 0.66), w * 0.62, h * 0.72] : [w, w * 0.62, h], { rot: m });
        this.ell('H', at(-w * 0.28, w * 0.5, h * 0.4), [w * o.shine, w * 0.24, h * o.shine * 0.9], { rot: m }); if (!o.small) this.ell('H', at(w * 0.3, w * 0.5, -h * 0.36), [w * o.shine * 0.5, w * 0.2, h * o.shine * 0.42], { rot: m }); });
    }
    blush(x, y, z, r, a) { return this.both(s => this.ell('L', [s * x, y, z], [r, r * 0.4, r * 0.55], { rot: [0, 0, -a * s] })); }
    // ขาสองท่อน: จาก a ถึงข้อเท้า b  bend = ทิศที่เข่าชี้  R = [โคน เข่า ข้อเท้า]
    leg(c, a, b, L1, L2, bend, R, q) {
      const d = sub(b, a), l0 = len(d), l = cl(l0, Math.abs(L1 - L2) + 0.1, L1 + L2 - 0.05), u = mul(d, 1 / (l0 || 1)), t = (L1 * L1 + l * l - L2 * L2) / (2 * L1 * l), n = unit(sub(bend, mul(u, dot(bend, u)))), kn = add(add(a, mul(u, L1 * t)), mul(n, L1 * Math.sqrt(Math.max(0, 1 - t * t)))), e = add(a, mul(u, l)); q = Object.assign({ g: this.g() }, q); this.cap(c, a, kn, R[0], R[1], q); this.cap(q.c2 || c, kn, e, R[1], R[2], q); return { kn, an: e, dir: unit(sub(e, kn)) };
    }
  }

  // ---- จังหวะก้าว  D = สัดส่วนเวลาที่เท้าติดพื้น  L = ระยะที่เท้าถอยขณะติดพื้น  คืน [หน้าหลัง, สูง, งอข้อเท้า]
  function step(ph, D, L, up) { ph = fract(ph); if (ph < D) { const s = ph / D; return [L * (0.5 - s), 0, s > 0.8 ? -(s - 0.8) * 130 : 0]; } const u = (ph - D) / (1 - D), e = u * u * (3 - 2 * u); return [L * (e - 0.5) * 1.02, up * sin(Math.PI * u) ** 0.8, -26 * (1 - u) ** 1.2 * (1 - (1 - u) ** 6) - 34 * sin(Math.PI * Math.min(1, u * 1.3)) + 14 * smooth((u - 0.6) / 0.4)]; }
  // ลำดับเท้า [หน้าขวา หน้าซ้าย หลังขวา หลังซ้าย]
  const ORDER = { walk: [0.75, 0.25, 0.5, 0], trot: [0.5, 0, 0, 0.5], gallop: [0.56, 0.44, 0.1, 0], bound: [0.52, 0.48, 0.04, 0] };
  // ค่าก้าวของสี่ขาในเฟรมนี้  G = { L: [เดิน, วิ่ง], D: [เดิน, วิ่ง], up: [เดิน, วิ่ง], run: ลำดับตอนวิ่ง }
  function feet(P, G) { const r = P.run, D = mix(G.D[0], G.D[1], r), L = mix(G.L[0], G.L[1], r), up = mix(G.up[0], G.up[1], r), W = ORDER[G.walk || 'walk'], R = ORDER[G.run || 'gallop']; return [0, 1, 2, 3].map(i => { let a = R[i] - W[i]; a -= Math.round(a); return step(P.ph + W[i] + a * r, D, L, up).map(v => v * P.go); }); }
  const cycle = (G, r) => mix(G.L[0], G.L[1], r) / mix(G.D[0], G.D[1], r);      // ระยะทางต่อหนึ่งรอบก้าว

  Object.assign(X, { Kit, C, NAME, U: { TAU, sin, cos, cl, fract, smooth, wave, turn, spline, step, feet, cycle, I } });
})(typeof self !== 'undefined' ? self : globalThis);
