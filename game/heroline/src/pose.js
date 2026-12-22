// pose.js — ท่าของตัวใหม่   ยืน เดิน วิ่ง คิดเองที่นี่   ท่าอื่นทั้งหมดอ่านกระดูกจากท่าเดิมของ game/heroes แล้วแปลงเป็นหน่วยของตัวใหม่
// ท่าหนึ่ง = ตัวเลขล้วน จึงผสมสองท่าได้ (L.blend) และรันใน node ได้
//   R ตำแหน่งลำตัว · tw บิดอก · look หันหัว · nod เอียงหัวบนจอ · rl ขา [สะโพก เข่า ข้อเท้า ปลายเท้า ส้น] · ra แขน [ไหล่ ศอก มือ] · W อาวุธ [{ o, ax, st, i, at }]
(function (root) {
  const L = root.AldriaHeroLine, { sin, cos, PI, TAU, rad, clamp, lerp, raw } = L.M, KX = 1.3, KY = 1.17, KZ = 1.3, cv = q => [-q[0] * KX, -q[2] * KY, q[1] * KZ];
  const I9 = [1, 0, 0, 0, 1, 0, 0, 0, 1], FLAT = { F: null, R: I9, up: [0, 0, 0] };
  L.FLAT = FLAT; L.cv = cv; L.K = [KX, KY, KZ];

  // ---- ยืน เดิน วิ่ง  u = 0-1 หนึ่งรอบ (จังหวะเดินแบบภาพ 8 เฟรมของเกมออนไลน์คลาสสิก)
  function own(name, u) {
    const w = u * TAU, P = { turn: 0, tw: 0, look: 0, nod: 0, spin: 0, lift: 0, slide: 0, head: 0, sway: 1.6 * sin(w), cape: [0, 0], kick: 0, shout: 0, sit: 0, act: 0 };
    let bob = 0.7 * sin(w * 2), lean = 0, legs = [[-7, 0, 0], [8, 0, 0]], arms = [[25, -40 + bob, 1], [-25, -41 + bob, 7]], wide = 1;
    if (name !== 'idle') {
      const run = name === 'run' ? 1 : 0, A = 18 + 6 * run, B = 17 + 6 * run, f = u * 8, up = run ? 13 : 9.5, foot = p => { const t = ((p % 1) + 1) % 1; return t < 0.5 ? [lerp(A, -B, t * 2), 0, t < 0.07 ? 1 : t > 0.36 ? -1 : 0] : [lerp(-B, A, (1 - cos((t - 0.5) * TAU)) / 2), up * sin((t - 0.5) * TAU), t < 0.7 ? -0.7 : 0.6]; };
      const loop = a => { const i = Math.floor(f) % 8, k = f - Math.floor(f); return lerp(a[i], a[(i + 1) % 8], k); }, sw = cos(w), k = 1 + 0.35 * run; legs = [foot(u), foot(u + 0.5)]; bob = loop([1.6, 2.2, -0.4, -1.4, 1.6, 2.2, -0.4, -1.4]) * k; wide = 0.8;
      arms = [[23.5 - 1.5 * Math.abs(sw), -41 - 3.4 * k * Math.max(0, -sw) - 3 * run, 2 - 14 * k * sw], [-23.5 + 1.5 * Math.abs(sw), -41 - 3.4 * k * Math.max(0, sw) - 3 * run, 2 + 14 * k * sw]]; P.cape = [1.2 * sin(w), -4.5 - 5.5 * run - 1.6 * loop([0, 1, 1.6, 1, 0, 1, 1.6, 1])]; P.sway = 2.6 * sin(w - 0.8); lean = 0.8 + 4 * run; P.head = loop([0.4, 0.7, 0, -0.3, 0.4, 0.7, 0, -0.3]);
    }
    P.R = { hx: 0, hz: lean * 0.4, lx: 0, lz: lean * 0.6, drop: bob, dip: 0 };
    P.rl = legs.map(([z, h, pi], i) => { const X = (i ? -12 : 12) * wide, q = (x, y, zz) => raw(x, y, zz); return [q(X * 0.9, -36 + bob, 0), q(X * 1.05, -20 - h * 0.62 + bob * 0.4, z * 0.62 + 2 + h * 0.95), q(X * 1.1, -6 - h, z - h * 0.6), q(X * (wide < 1 ? 1.12 : 1.38), -3.6 - h * 0.7 - Math.max(0, pi) * 3.6, z + 9.5 - h * 0.3), q(X * 1.1, -4 - h - Math.max(0, -pi) * 4.6, z - 3 - h * 0.6)]; });
    P.ra = arms.map(([x, y, z], i) => { const e = i ? -1 : 1, up = q => { q[1] += bob; q[2] += lean; return q; }; return [up(raw(e * 18.5, -65, 0)), up(raw(e * 25 + (x - e * 23) * 0.3, lerp(-66, y, 0.55), z * 0.42 - 3)), up(raw(x, y, z))]; });
    P.kick = Math.max(Math.abs(legs[0][0]), Math.abs(legs[1][0])) * 0.34; return P;
  }

  // ---- ท่าเดิม -> ตัวใหม่   p = ท่าของ game/heroes, s = กระดูกที่แก้แล้ว
  function from(H, h, p, s) {
    const V = H.V3, v = p.v, hip = cv(s.hip), nk = cv(s.neck), lw = 14.8 / (8.3 * KX), ra = [null, null], rl = [null, null];
    for (const a of s.arms) { const i = a.sgn > 0 ? 1 : 0, e = i ? -1 : 1, c = [hip[0], 0, hip[2]], q = cv(a.sj), sj = [c[0] + (q[0] - c[0]) * lw * (s.f ? 1.12 : 1), q[1] - 1, q[2]], ha = cv(a.ha), el = cv(a.el); ra[i] = [sj, [lerp(el[0], (sj[0] + ha[0]) / 2, 0.15) + e * 1.6, el[1], el[2]], ha]; }
    s.legs.forEach((l, j) => { const i = j ? 0 : 1, A = V.mm(l.F, V.rx(l.tp)), f = q => cv(V.add(l.an, V.mv(A, q))), wd = q => { q[0] *= 1.14; return q; }; rl[i] = [cv(l.hj), wd(cv(l.kn)), wd(cv(l.an)), wd(f([0, 6.4, -1.4])), wd(f([0, -2.4, -0.6]))]; });
    const P = { turn: v[15] * rad, R: { hx: hip[0], hz: hip[2], lx: nk[0] - hip[0], lz: nk[2] - hip[2], drop: (41.2 - s.hip[2]) * KY, dip: Math.max(0, 27.4 - (s.neck[2] - s.hip[2])) * KY }, tw: (v[3] + v[8]) * rad, look: (v[3] + v[5]) * rad, nod: 0, spin: 0, lift: 0, slide: 0, head: clamp(v[9] * 0.06, -1.5, 1.5), sway: -(v[8] || 0) * 0.07, cape: [0, -3 - Math.max(0, nk[2] - hip[2]) * 0.35 - v[11] * 0.12], kick: 0, shout: 0, sit: v[16] || 0, act: 0, rl, ra };
    P.roll = [(v[10] + v[7]) * 0.7, (v[6] * 0.35 + v[9] * 0.5) * 0.7]; P.kick = P.sit ? 3 : Math.min(9, Math.max(Math.abs(rl[0][2][2] - hip[2]), Math.abs(rl[1][2][2] - hip[2])) * 0.34);
    if (v[14]) { P.spin = v[14]; P.pivot = 19 * KY; P.lift = v[42] * 0.45 * KY; } if (v[13]) { P.spin = v[13]; P.pivot = 0; P.lift = v[42] * KY; P.slide = -Math.sin(v[13] * rad) * 46; P.lay = 1; } return P;
  }
  // อาวุธของท่า  armed = อยู่ในมือ  ไม่งั้นอยู่ที่เก็บ (หลัง เอว)
  function arms(H, h, p, s, P, armed, time, floor) {
    const w = h.w, was = [h.armed, h.time, h.clip]; h.armed = armed; h.time = time; h.clip = floor ? { name: 'down', t: 1, T: 1 } : { name: '', t: 0, T: 1 }; let F; try { F = h.frames(p, s, FLAT, true); } finally { [h.armed, h.time, h.clip] = was; }
    P.W = F.map((f, i) => { let o = cv(f.o), at = floor ? 'ground' : 'hand'; const c = P.R; if (!floor && !armed && w.carry !== 'worn' && w.carry !== 'hand' && w.carry !== 'float') { at = /back|cross/.test(w.carry) ? 'back' : 'hip'; o = at === 'back' ? [o[0] * 1.1, o[1] - 3, Math.min(o[2], -11) - 7] : [o[0] * 1.42, o[1] - 3, o[2] * 1.2]; } const q = { o, ax: f.ax.slice(), st: f.st, i, at }; if (w.kit && w.kit.rest && /back|hip/.test(at)) w.kit.rest(q, { P, H, h, V: H.V3 }); return q; }); return P;
  }

  // ท่าที่ควรเห็นตอนนี้  c = คลิป { name, T, N, from } u = 0-1
  L.poseOf = (H, h, c, u, armed) => {
    const name = c.name, o = { weapon: h.w, sex: h.look.sex }, mv = name === 'walk' || name === 'run'; let p, P, s; const fix = q => { q.main = h.w.main; q.off = h.w.off; return q; }, hold = armed || h.w.carry === 'worn';
    if (name === 'idle' || mv) {
      P = own(name, u); if (h.w.carry === 'hand') armed = true; P.clip = name; P.u = u; const old = mv && armed ? H.travel(Object.assign(o, { u, w: name === 'run' ? 1 : 0, v: name === 'run' ? H.RUN * 0.8 : H.WALK, d: 0, armed: true, shield: false })) : armed ? H.idle(u, o) : H.idle(0, o); p = fix(h.tune(old, name, u)); s = H.solve(p, o.sex);
      if (armed && (h.w.carry !== 'worn' || h.w.kit && h.w.kit.hold)) { const Q = from(H, h, p, s), k = [0, P.R.drop - Q.R.drop, P.R.hz - Q.R.hz]; const near = h.w.group === 'two' || p.v[40] > 0.5 || (h.w.ready[0].ld ? 1 : 0), m = h.w.main === 'r' ? 1 : 0, sh = q => [q[0], q[1] + k[1] * 0.6, q[2] + k[2]]; for (const i of near ? [0, 1] : [m]) P.ra[i] = [P.ra[i][0], sh(Q.ra[i][1]), sh(Q.ra[i][2])]; arms(H, h, p, s, P, true, u * c.N); for (const q of P.W) q.o = sh(q.o); }
      else { arms(H, h, p, s, P, armed, u * c.N); if (h.w.carry === 'worn') P.W.forEach((q, i) => { q.o = P.ra[i ? 0 : 1][2].slice(); const a = P.ra[i ? 0 : 1], d = [a[2][0] - a[1][0], a[2][1] - a[1][1], a[2][2] - a[1][2]]; q.ax = H.gripTo(null, [0, 0, 0], [-d[0] / KX, d[2] / KZ, -d[1] / KY], [1, 0, 0.01]).ax; }); }
      P.src = mv && !armed ? fix(h.tune(H.travel(Object.assign({}, o, { u, w: name === 'run' ? 1 : 0, v: name === 'run' ? H.RUN * 0.8 : H.WALK, d: 0 })), name, u)) : p; return P;
    }
    p = fix(h.raw(c, u * c.T)); s = H.solve(p, o.sex); P = from(H, h, p, s); P.src = p; P.clip = name; P.u = u; arms(H, h, p, s, P, name === 'sit' ? false : hold, u * c.N, name === 'down' && u >= 0.35); const strike = /combo|cast/.test(name); P.act = strike ? 1 : 0; P.shout = strike && u > 0.2 && u < 0.75 || name === 'dodge' ? 1 : 0; P.shut = name === 'down' && u > 0.3 || name === 'hurt' ? 1 : 0; if (strike) P.cape[1] -= 5 * sin(Math.min(1, u) * PI); return P;
  };
  const mixN = (a, b, t) => typeof b === 'number' ? lerp(typeof a === 'number' ? a : b, b, t) : b;
  L.blend = (H, A, B, t) => {
    const P = Object.assign({}, B), m = (a, b) => a.map((v, i) => lerp(v, b[i], t)), V = H.V3; for (const k of ['turn', 'tw', 'look', 'nod', 'lift', 'slide', 'head', 'sway', 'kick', 'sit', 'pivot']) P[k] = mixN(A[k], B[k], t); P.R = {}; for (const k in B.R) P.R[k] = lerp(A.R[k], B.R[k], t); P.cape = m(A.cape, B.cape); P.rl = B.rl.map((q, i) => q.map((v, j) => m(A.rl[i][j], v))); P.ra = B.ra.map((q, i) => q.map((v, j) => m(A.ra[i][j], v))); if (B.roll || A.roll) P.roll = m(A.roll || [0, 0], B.roll || [0, 0]);
    let d = TAU * Math.round((A.turn - B.turn) / TAU); if (d) P.turn = lerp(A.turn - d, B.turn, t); d = Math.round(((A.spin || 0) - (B.spin || 0)) / 360) * 360; P.spin = lerp((A.spin || 0) - d, B.spin || 0, t); if (!P.pivot) P.pivot = A.pivot || 0;
    if (A.W && B.W && A.W.length === B.W.length) P.W = B.W.map((w, i) => { const a = A.W[i]; return Object.assign({}, w, { o: m(a.o, w.o), ax: V.mq(V.slerp(V.qm(a.ax), V.qm(w.ax), t)), at: t < 0.5 ? a.at : w.at, st: t < 0.5 ? a.st : w.st }); }); return P;
  };
})(typeof self !== 'undefined' ? self : globalThis);
