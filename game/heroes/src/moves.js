// moves.js: ท่าทั้งหมด  ท่าเดินและท่าทั่วไปเป็นฟังก์ชันของเวลา ท่าอาวุธมาจาก data.js  ไม่แตะ DOM
// ท่า P = ตัวเลขของลำตัวและเท้า + arm() ที่บอกตำแหน่งศอกกับมือ + wpn ที่บอกว่าถืออาวุธอยู่หรือเก็บไว้
(function () {
  const H = globalThis.AldriaHeroes, { add, sub, mul, mix, mix3, rx, mv, S, C } = H.V3, { sph } = H, pi = Math.PI, sn = Math.sin, cs = Math.cos;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), smooth = u => { u = cl(u, 0, 1); return u * u * (3 - 2 * u); };
  const NUM = ['x', 'y', 'z', 'yaw', 'lean', 'side', 'tw', 'hp', 'hy', 'hr', 'cape', 'csw', 'fall', 'roll', 'turn', 'sit', 'tuck'];
  const BASE = { x: 0, y: 0, z: 0, yaw: 0, lean: 0, side: 0, tw: 0, ra: [8, 14], rf: [24, 4], la: [8, 14], lf: [24, 4], rl: [4.4, -1, 0, 0, 10], ll: [4.4, 1.6, 0, 0, 10], hp: 0, hr: 0, cape: 8, csw: 0, sit: 0, fall: 0, roll: 0, turn: 0, tuck: 0 };
  const angleArm = function (n, sj, sgn, s) { return H.armAngles(this, n, sj, sgn, s.U); };
  const P = o => { const p = Object.assign({}, BASE, o); p.hy = -p.yaw; p.hp = Math.abs(p.hp) < 6 ? 0 : p.hp > 0 ? 12 : -11; p.arm = angleArm; return p; };

  // ---- ท่าทั่วไป (u = จังหวะ 0..1)
  const foot = u => { u = ((u % 1) + 1) % 1; if (u < 0.5) { const k = u / 0.5, q = Math.max(0, (k - 0.7) / 0.3); return [3, 10 - 20 * k, q ** 1.5 * 3.4, 18 * Math.max(0, 1 - k * 4) - 34 * q, 6]; } const k = (u - 0.5) / 0.5, e = k * k * (3 - 2 * k); return [3, -10 + 20 * e, 3.4 * (1 - k) + 6.6 * sn(pi * k), -34 + 52 * e, 6]; };
  const POSE = {
    idle(u) { const b = sn(u * 2 * pi); return P({ z: -0.9 + 0.25 * b, yaw: -9, tw: 5, side: -2.4, lean: -1, rl: [3.6, -1.4, 0, 0, 14], ll: [5, 2.6, 0, 0, 16], ra: [2, 17], rf: [26 + b, -2], la: [-14, 30], lf: [40, -18], cape: 6 + b }); },
    walk(u) { const c = cs(2 * pi * u), s = sn(2 * pi * u), a = -30 * c; return P({ z: -0.4 - 2.4 * Math.abs(c) ** 1.3, lean: 4, yaw: -5 * c, tw: 9 * c, side: 1.6 * s, rl: foot(u), ll: foot(u + 0.5), ra: [a - 2, 16], rf: [a + 44 + 14 * Math.max(0, a / 30), -6], la: [-a - 2, 16], lf: [-a + 44 + 14 * Math.max(0, -a / 30), -6], cape: 19 + 5 * sn(4 * pi * u + 0.6), csw: 12 * s, hp: -2 }); },
    run(u) { const c = cs(2 * pi * u), s = sn(2 * pi * u), a = -58 * c, f = v => { const q = foot(v); return [q[0], q[1] * 1.45, q[2] * 1.9 + 2.5 * cl(q[2] - 2, 0, 1), q[3] * 1.3, 3]; }; return P({ z: -0.6 + 2.6 * Math.abs(s) - 1.6 * Math.abs(c), lean: 17, yaw: -9 * c, tw: 15 * c, rl: f(u + 0.04), ll: f(u + 0.54), ra: [a, 16], rf: [a + 74, -8], la: [-a, 16], lf: [-a + 74, -8], cape: 46 + 7 * sn(4 * pi * u), csw: 16 * s, hp: -12 }); },
    sit(u) { return P({ z: -33 + 0.3 * sn(u * 2 * pi), lean: -5, tw: -6, sit: 1, rl: [5.4, 13, 0, 0, 12], ll: [1.6, 11.6, -0.6, 0, 40], ra: [48, 16], rf: [64, -14], la: [-26, 30], lf: [-10, 12], cape: 0 }); }
  };
  const HURT = [P({ z: -2, y: -1.4, lean: -13, hp: 9, ra: [52, 34], rf: [92, 10], la: [46, 36], lf: [84, 12], rl: [4.6, -5, 0, 0, 14], ll: [4.6, 4.6, 1.4, 14, 8], cape: 4 }), P({ z: -3.4, y: -3, lean: -19, hp: 15, tw: -9, ra: [66, 40], rf: [104, 14], la: [58, 42], lf: [96, 16], rl: [4.8, -7, 0, 0, 16], ll: [4.8, 3.4, 2.4, 20, 8], cape: 2 }), P({ z: -3, y: -1.6, lean: 9, hp: 17, ra: [26, 18], rf: [62, -16], la: [30, 18], lf: [70, -26], rl: [4.8, -6, 0, 0, 16], ll: [4.6, 3, 0, 0, 8], cape: 15 })];
  const DOWN = [P({ z: -9, lean: -12, hp: 10, fall: -20, rl: [4.6, 3, 0, 0, 10], ll: [4.6, 5, 0, 0, 10], ra: [70, 40], rf: [110, 20], la: [60, 44], lf: [100, 24] }), P({ z: -3, fall: -62, hp: 8, ra: [60, 50], rf: [86, 36], la: [50, 54], lf: [80, 40], cape: 0 }), P({ z: -1, fall: -86, hp: -2, hr: 8, ra: [20, 62], rf: [30, 70], la: [10, 48], lf: [16, 20], rl: [4.8, 1, 0, -20, 20], ll: [6, 7, 5, -20, 24], cape: 0 })];
  // กลิ้งหลบ: ย่อเก็บขา หมุนหนึ่งรอบ แล้วกางออกลงเท้า
  const TUCK = P({ z: -24, lean: 52, hp: 12, tuck: 1, rl: [5, 9, 5, 10, 8], ll: [5, 11, 6, 10, 8], ra: [70, 20], rf: [104, -34], la: [66, 20], lf: [100, -34], cape: 20 }), LEAP = P({ z: -12, lean: 30, hp: -11, rl: [4.6, -12, 1, -34, 8], ll: [4.6, 9, 3, 8, 6], ra: [96, 16], rf: [110, 4], la: [84, 18], lf: [100, 4], cape: 40 }), LAND = P({ z: -13, lean: 22, rl: [5, -11, 1, -24, 10], ll: [4.8, 8, 0, 0, 6], ra: [-20, 26], rf: [30, 8], la: [30, 24], lf: [70, -10], cape: 30 });
  const dodge = u => { const p = u < 0.2 ? mixP(LEAP, TUCK, smooth(u / 0.2)) : u < 0.7 ? mixP(TUCK, TUCK, 0) : mixP(TUCK, LAND, smooth((u - 0.7) / 0.22)); p.roll = 360 * cl((u - 0.06) / 0.76, 0, 1) ** 0.9; return p; };

  // ---- ผสมสองท่า: ตัวเลขผสมตรงๆ ส่วนแขนผสมที่ตำแหน่งศอกกับมือ
  function mixP(a, b, t) {
    if (t <= 0) return Object.assign({}, a); if (t >= 1) return Object.assign({}, b); const p = { main: b.main, wpn: b.wpn, depth: Math.max(a.depth || 0, b.depth || 0) + 1 }; for (const k of NUM) p[k] = mix(a[k], b[k], t); p.rl = a.rl.map((v, i) => mix(v, b.rl[i], t)); p.ll = a.ll.map((v, i) => mix(v, b.ll[i], t));
    p.arm = (n, sj, sgn, s) => { const u = a.arm(n, sj, sgn, s), v = b.arm(n, sj, sgn, s); return [mix3(u[0], v[0], t), mix3(u[1], v[1], t)]; }; return p;
  }

  // ---- ท่าอาวุธ: คีย์จาก data.js -> ท่าเต็ม
  const tup = q => Array.isArray(q), CAPE = 16;
  function key(w, k) {                                               // เติมค่าที่ละไว้ และคิดการบิดตัวจากมือ
    const o = Object.assign({ L: null, LD: null, e: 0, le: null, feet: 'rdy', lean: 9, z: -6.6, y: 0, x: 0, air: 0, turn: 0, s: 0, ls: 0, fx: null, yaw: null, tw: null, cape: null, st: null }, k), two = !!o.LD; let az = tup(o.R) ? o.R[0] : 0; if (two) az = (az + o.L[0]) / 2;
    const [fr, fl] = H.DATA.feet[o.feet], up = q => [q[0], q[1], q[2] + o.air, q[3], q[4]], yaw = o.yaw !== null ? o.yaw : (two ? -4 : -14) - 0.3 * az; let cape = o.cape !== null ? o.cape : 12 + Math.abs(o.lean) * 0.8 + (o.s || o.ls ? 20 : 0) + o.air * 1.2; if (cape < 30) cape += CAPE;
    o.P = Object.assign({}, BASE, { z: o.z + o.air, x: o.x, y: o.y, lean: o.lean, yaw, tw: o.tw !== null ? o.tw : cl(-0.36 * az, -36, 38), hy: -yaw, rl: up(fr), ll: up(fl), cape, csw: cl(-az * 0.28, -30, 30), hp: o.lean < -5 ? 12 : o.lean > 17 ? -11 : 0, turn: o.turn }); o.st = Object.assign({}, w.st, o.st); if (o.le === null) o.le = -o.e; return o;
  }
  const wrap = (a, b) => a + ((((b - a) % 360) + 540) % 360) - 180, mixV = (a, b, t) => typeof a === 'number' && typeof b === 'number' ? mix(a, b, t) : Array.isArray(a) && Array.isArray(b) ? a.map((v, i) => mixV(v, b[i] === undefined ? v : b[i], t)) : t < 0.5 ? a : b;
  const FREE = { r: [26, -34, 13], l: [-26, -34, 13] };
  // ตำแหน่งมือของคีย์หนึ่ง  main = มือที่กุมอาวุธ
  function place(w, k, n, s, D, e) { const q = n === 'r' ? k.R : k.L, m = w.main; if (typeof q === 'number') { const o = s.hands[n === 'r' ? 'l' : 'r'][0]; return H.grip(null, o, D[0], D[1], e).p(q, ...(n !== m ? w.off : [0, 0])); } return add(add(s.hip, mv(rx(-k.lean), [0, 0, 21.5])), sph(...(q || w.free && w.free[n] || FREE[n]))); }
  function mixK(w, a, b, t) {                                        // ท่าระหว่างคีย์ a กับ b
    const p = mixP(a.P, b.P, t), D = [mix(a.D[0], b.D[0], t), mix(a.D[1], b.D[1], t)], e = mix(a.e, wrap(a.e, b.e), t), lean = mix(a.lean, b.lean, t), st = {}; for (const k of new Set([...Object.keys(a.st), ...Object.keys(b.st)])) st[k] = a.st[k] === undefined ? b.st[k] : b.st[k] === undefined ? (typeof a.st[k] === 'number' ? mix(a.st[k], 0, t) : a.st[k]) : mixV(a.st[k], b.st[k], t);
    if (b.st.gone !== undefined || a.st.gone !== undefined) st.gone = b.st.gone ? 1 : 0;
    const A = Object.assign({}, a, { lean }), B = Object.assign({}, b, { lean }); p.main = w.main; delete p.depth;
    p.arm = (n, sj, sgn, s) => { const qa = n === 'r' ? a.R : a.L, qb = n === 'r' ? b.R : b.L, z = w.free && w.free[n] || FREE[n], xa = qa || z, xb = qb || z; const to = tup(xa) && tup(xb) ? place(w, Object.assign({}, B, { [n === 'r' ? 'R' : 'L']: xa.map((v, i) => mix(v, xb[i], t)) }), n, s, D, e) : mix3(place(w, A, n, s, D, e), place(w, B, n, s, D, e), t); return H.reach(sj, to, sgn, s.U); };
    const la = a.LD || b.LD, lb = b.LD || a.LD; p.wpn = { D, e, st, LD: la ? [mix(la[0], lb[0], t), mix(la[1], lb[1], t)] : null, le: mix(a.le, wrap(a.le, b.le), t) }; return p;
  }

  // ---- ท่าร่ายและค้างท่าร่าย สร้างให้ทุกอาวุธจากวิธีจับ
  const mir = q => [-q[0], q[1], q[2]], CASTD = { tome: [-14, 12], lantern: [0, 16], puppet: [0, 0], bow: [0, 58], lute: [0, 80], bell: [6, 50] };
  function casts(w) {
    const l = w.main === 'l', two = typeof w.ready[0].L === 'number' && !['lute', 'xbow', 'shotgun'].includes(w.id), dual = !!w.ready[0].LD, fix = CASTD[w.id], book = w.id === 'tome', lit = w.group === 'magic' ? { lit: 2, up: 3, flame: 1.35 } : {};
    const mk = (t, a, D, b, o) => { const M = l ? mir(a) : a, F = l ? mir(b) : b, d = fix || D, k = Object.assign({ t, D: l && !fix ? [-d[0], d[1]] : d }, o); k[l ? 'L' : 'R'] = M; k[l ? 'R' : 'L'] = two && !(o && o.free) ? w.ready[0].L : F; if (dual) { k.L = mir(a); k.LD = [-D[0], D[1]]; } return key(w, k); }, open = { feet: 'close', yaw: 0, tw: 0 };
    const cast = book ? [mk(0.14, [16, -26, 14], 0, [20, -40, 12], { lean: 16, z: -11 }), mk(0.1, [14, 0, 18], 0, [20, 50, 18], { lean: -3, z: -2, st: { lit: 2 }, cape: 36, ...open }), mk(0.34, [14, 8, 18], 0, [14, 66, 19], { lean: -7, z: -1, st: { lit: 3 }, fx: 'cast', cape: 46, ...open })]
      : [mk(0.14, [24, -40, 13], [10, 58], [-24, -40, 13], { lean: 16, z: -12 }), mk(0.1, [14, 40, 18], [4, 80], [-52, 10, 17], { lean: 0, z: -3, s: 1, st: lit, cape: 34, free: 1, ...open }), mk(0.34, [12, 58, 19], [2, 88], [-54, 26, 18], { lean: -7, z: -1, fx: 'cast', st: lit, cape: 46, free: 1, ...open })];
    const ch = o => book ? mk(0.6, [14, -8 + o * 2, 17], 0, [18, 20 + o * 6, 18], { feet: 'wide', yaw: 0, tw: 0, lean: 6, z: -8 + o * 0.8, st: { lit: 3 + o }, cape: 40 + o * 8 }) : mk(0.6, [10, -2 + o * 2, 17], [2, dual ? 60 : 84], [-16, -6 - o * 2, 18], { feet: 'wide', yaw: 0, tw: 0, lean: 6, z: -8 + o * 0.8, st: Object.assign({}, lit, lit.lit ? { lit: 2 + o * 0.6 } : {}), cape: 40 + o * 8 });
    return { cast, channel: [ch(-1), ch(1)] };
  }
  const CACHE = {};
  function weapon(id) {                                              // ข้อมูลอาวุธพร้อมคีย์ที่คิดแล้ว
    if (CACHE[id]) return CACHE[id]; const d = H.DATA.weapons.find(q => q.id === id); if (!d) return null; const w = Object.assign({}, d); w.ready = d.ready.map(k => key(w, k)); w.moves = d.moves.map(m => m.map(k => key(w, k))); const c = casts(w); w.cast = c.cast; w.channel = c.channel; return CACHE[id] = w;
  }
  const guard = (w, u) => { const b = sn(u * 2 * pi), r = w.ready; return mixK(w, r[0], b > 0 ? r[1] : r[2], Math.abs(b)); };
  // ลำดับคีย์ -> ท่าที่เวลา t (วินาทีตามเดิม)  คีย์ฟาดวิ่งเต็มช่วง คีย์อื่นถึงท่าแล้วค้าง
  function seq(w, keys, t, from) { let i = 0, a = from || w.ready[0]; while (i < keys.length - 1 && t >= keys[i].t) { t -= keys[i].t; a = keys[i++]; } const k = keys[i], hit = k.s || k.ls || k.fx, u = cl(t / (k.t * (hit ? Math.min(1, 0.05 / k.t) : 0.78)), 0, 1); let A = a; if (a.P.turn - k.P.turn > 180) A = Object.assign({}, a, { P: Object.assign({}, a.P, { turn: a.P.turn - 360 }) }); return mixK(w, A, k, hit ? u : smooth(u)); }
  const steps = (L, t, T) => { const f = cl(t / T, 0, 0.9999) * L.length, i = f | 0; return i === 0 ? mixP(L[0], L[0], 0) : mixP(L[i - 1], L[i], smooth((f - i) * 1.8)); };
  Object.assign(H, { POSE, mixP, mixK, key, weapon, guard, seq, dodge, hurt: (t, T) => steps(HURT, t, T), down: (t, T) => { const f = cl(t / T, 0, 1) * 2; return f < 1 ? mixP(DOWN[0], DOWN[1], smooth(f)) : mixP(DOWN[1], DOWN[2], smooth(f - 1)); }, seconds: L => L.reduce((s, k) => s + k.t, 0), smooth, clamp: cl, KEYS: { HURT, DOWN } });
})();
