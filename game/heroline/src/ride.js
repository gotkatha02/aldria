// ride.js — ตัวเอกลายเส้นขี่สัตว์: คนวาดด้วยเส้นเหมือนตอนเดิน สัตว์มาจากตัวปั้นของ game/mounts ซ้อนกันเป็นชั้นบนผืนเดียว
//   ลำดับ: ขาข้างไกล -> สัตว์ทั้งตัว -> คน (ไม่มีขาข้างไกล) -> ส่วนของสัตว์ที่อยู่ใกล้จอกว่าคน (คอกับหัวตอนหันหน้าเข้าหาจอ ก้นกับหางตอนหันหลัง)
//   Mount.ride(hero) ใน game/mounts/src/mount.js เรียก hero.rides(mount) ถ้าเป็นตัวลายเส้น   ลง = hero.unride()   โหลดหลัง hero.js
//   ภาพเก็บไว้ใช้ซ้ำเหมือนท่าอื่น: ยืน 6 ภาพ เดิน 12 วิ่ง 10 ต่อทิศ (เครื่องช้า 6 8 8)
(function (root) {
  const L = root.AldriaHeroLine, H = root.AldriaHeroes, { PI, TAU, clamp, lerp } = L.M, V = H.V3, Z = L.K[0], CV = 0.9438, near = a => ((a % TAU) + TAU * 1.5) % TAU - PI, HERO = L.Hero.prototype;
  const LIFT = 2.6, ROLL = { idle: [6, 6], walk: [12, 8], run: [10, 8] }, LOOKS = [-34, -17, 0, 17, 34];      // LIFT = ก้นตัวใหม่หนากว่า ยกขึ้นอีกหน่อย (หน่วยของตัวใหม่)
  // ส่วนไหนของสัตว์อยู่หน้าคน: ใกล้จอกว่าจุดนั่งเกินกี่หน่วยของสัตว์   ปรับรายตัวได้   lift = ยกคนเพิ่ม
  const TUNE = L.RIDES = { armorseahorse: { lift: 3.5 } };
  const design = () => H.design('line'), styled = fn => { const s = H.SOFT, l = H.LINE; H.SOFT = 1; H.LINE = design().line; try { return fn(); } finally { H.SOFT = s; H.LINE = l; } };

  // ------------------------------------------------------------ ภาพของสัตว์ในจังหวะหนึ่ง   s = มือคนขี่ (สายบังเหียน)   yaw 0 = หันหน้าเข้าหาจอ
  const MODEL = new H.Model(), PART = new H.Model();
  // ตั้งสัตว์ไว้ในจังหวะที่ต้องการชั่วคราว แล้วคืนค่าเดิม
  function posed(m, st, u, look, fn) { const was = [m.go, m.run, m.t, m.ph, m.look, m.surge, m.bank, m.blink, m.happy]; m.go = st === 'idle' ? 0 : 1; m.run = st === 'run' ? 1 : 0; if (st === 'idle') m.t = u * TAU / 2.1; m.surge = m.bank = 0; try { const P = m.pose(u); P.look = look || 0; m.P = P; return fn(P); } finally { m.P = null; [m.go, m.run, m.t, m.ph, m.look, m.surge, m.bank, m.blink, m.happy] = was; } }
  const paintsOf = m => m.pal || (m.pal = H.paints('#cf4540', '#a98763', { mount: root.AldriaMounts.paintOf(m.id, m.tack) }));
  function shape(m, P, yaw, hands) { const M = MODEL; M.reset(0); M.R = L.cam(H, Math.cos(yaw), Math.sin(yaw)); M.map = paintsOf(m).maps.mount; m.model(M, P, hands, true); M.map = null; return M; }
  // ท่อนของคนขี่ในกล้องเดียวกับสัตว์: ขา ลำตัว แขน   [จุดต้น จุดปลาย หนา น้ำหนัก]
  function limbs(M, P, far) { const at = q => V.mv(M.R, [-q[0] / Z, q[2] / Z, -q[1] / (Z * CV)]), mid = V.mul(V.add(at(P.rl[0][0]), at(P.rl[1][0])), 0.5), sh = V.mul(V.add(at(P.ra[0][0]), at(P.ra[1][0])), 0.5), o = [[mid, sh, 8.5, 1.3]]; P.rl.forEach((l, i) => i === far || o.push([at(l[0]), at(l[1]), 5, 1], [at(l[1]), at(l[2]), 4.4, 1], [at(l[4]), at(l[3]), 3.4, 0.8])); P.ra.forEach((a, i) => i === far || o.push([at(a[0]), at(a[1]), 3.6, 0.4], [at(a[1]), at(a[2]), 3.4, 0.4])); return o; }
  // รูปทรงที่ i ของสัตว์อยู่หน้าคนไหม: เทียบความลึกกับท่อนของคนตรงจุดที่ทับกันบนจอ ท่อนที่อยู่หน้าสุดตรงนั้นคือผิวที่เห็น แล้วนับเสียง   ไม่ทับใคร = ดูจากจุดนั่ง
  const DOT = [[0, 0, 0], [0.6, 0, 0], [-0.6, 0, 0], [0, 0.6, 0], [0, -0.6, 0], [0, 0, 0.6], [0, 0, -0.6]];
  function ahead(b, o, L2, seat, T) {
    const pts = []; if (b[o] === 0) for (let i = 0; i < 5; i++) { const u = i / 4; pts.push([lerp(b[o + 4], b[o + 7], u), lerp(b[o + 5], b[o + 8], u), lerp(b[o + 6], b[o + 9], u), lerp(b[o + 10], b[o + 11], u)]); }
    else { const h = [b[o + 16], b[o + 17], b[o + 18]], r = Math.min(...h) * 0.6; for (const d of DOT) pts.push([0, 1, 2].map(k => b[o + 4 + k] + b[o + 7 + k] * h[0] * d[0] + b[o + 10 + k] * h[1] * d[1] + b[o + 13 + k] * h[2] * d[2]).concat(r)); }
    let sum = 0, n = 0; for (const q of pts) { let top = 1e9, how = 0; for (const [a, c, w, k] of L2) { const dx = c[0] - a[0], dz = c[2] - a[2], u = clamp(((q[0] - a[0]) * dx + (q[2] - a[2]) * dz) / (dx * dx + dz * dz || 1), 0, 1), hit = (w + q[3] * 0.7 - Math.hypot(a[0] + dx * u - q[0], a[2] + dz * u - q[2])) / w; if (hit <= 0) continue; const y = a[1] + (c[1] - a[1]) * u; if (y < top) { top = y; how = k * Math.min(1, hit * 2); } } if (!how) continue; sum += how * clamp((top - q[1] - (T.near || 0)) / 3, -1, 1); n += how; } return n ? sum > 0 : seat < 1e8 && b[o + 29] < seat - 8;
  }
  // ภาพสัตว์ทั้งตัว กับภาพเฉพาะส่วนที่อยู่หน้าคน (มีเส้นขอบของตัวเอง ใช้ทับลงบนตัวคน)
  function shots(m, P, yaw, S, rider, hands, far) {
    const M = shape(m, P, yaw, hands), who = { pal: paintsOf(m).pal }, full = styled(() => L.shot(H, who, M, 0, 0, S, Z)); if (!full || !rider) return { full, front: null };
    const T = TUNE[m.id] || {}, seat = V.mv(M.R, m.frame(P).pt(m.A.seat))[1], b = M.b, L2 = limbs(M, rider, far), C = M.R, F = m.frame(P), s0 = F.pt(m.A.seat), cy = Math.cos(yaw), q0 = m.A.foot, s1 = m.A.seat, wide = q0[0] + 2; PART.reset(0); let n = 0;
    for (let i = 0; i < M.n; i++) {
      // ของที่อยู่ใต้คนพอดี (ผ้ารองอาน อาน สีข้าง) ขาพาดทับเสมอ   มองจากหน้า ต้องอยู่หน้าเข่า  มองจากหลัง ต้องอยู่หลังอาน   โกลนอยู่ใต้ฝ่าเท้า
      const o = i * 32, x = C[0] * b[o + 28] + C[3] * b[o + 29] + C[6] * b[o + 30], f = C[1] * b[o + 28] + C[4] * b[o + 29] + C[7] * b[o + 30] - s0[1], z = C[2] * b[o + 28] + C[5] * b[o + 29] + C[8] * b[o + 30] - s0[2]; if (cy > 0.5 ? f < (T.fore || 7) : cy < -0.5 ? f > -4 : Math.abs(f) < 9 && z < 6 && Math.abs(x) < wide) continue; if (b[o + 31] < 7.6 && Math.hypot(Math.abs(x) - q0[0], f - q0[1] + s1[1], z - q0[2] + s1[2]) < 8) continue; if (!ahead(b, o, L2, Math.abs(cy) > 0.5 ? seat : 1e9, T)) continue; PART.b.set(b.subarray(o, o + 32), n * 32); n++; } PART.n = n; return { full, front: n && !T.bare ? styled(() => L.shot(H, who, PART, 0, 0, S, Z)) : null };
  }

  // ------------------------------------------------------------ ท่านั่ง: จากจุดนั่ง โกลน สายบังเหียนของสัตว์ตัวนั้น แปลงเป็นหน่วยของตัวใหม่
  function seated(h, m, mp, st) {
    const o = { weapon: h.w, sex: h.look.sex }, base = h.tune(H.idle(0, o), 'idle', 0), Q = m.seat(h, base, true); if (st !== 'idle') { Q.v[9] *= 0.6; } const raw = h.raw; h.raw = () => Q; let P; try { P = L.poseOf(H, h, { name: 'ride', T: 1, N: 1 }, 0, h.armed); } finally { if (Object.prototype.hasOwnProperty.call(h, 'raw')) delete h.raw; void raw; }
    // ตัวปั้นของสัตว์ยืดแนวตั้งมากกว่าตัวคนนิดหนึ่ง เลื่อนสะโพกกับเท้าให้ตรงอานกับโกลน
    const T = TUNE[m.id] || {}, k = -(CV * Z - L.K[1]), hip = Q.v[2] + H.HIPZ[h.look.sex], up = k * hip - LIFT - (T.lift || 0), dn = z => k * z - (T.foot || 0); P.sit = 1; P.kick = 3; P.clip = 'ride'; P.R.drop += up; const mv = (q, d) => { q[1] += d; return q; }; for (const l of P.rl) { const f = dn(Math.max(0, -l[2][1] / L.K[1])); mv(l[0], up); mv(l[1], up * 0.55 + f * 0.45); mv(l[2], f); mv(l[3], f); mv(l[4], f); } for (const a of P.ra) for (const q of a) mv(q, up); for (const w of P.W) mv(w.o, up); return P;
  }
  // มือของตัวใหม่ในพิกัดของสัตว์ สายบังเหียนจึงถึงมือพอดี
  const handsOf = (h, P) => { const at = q => [-q[0] / Z, q[2] / Z, -q[1] / (Z * CV)]; return { hands: { r: [at(P.ra[1][2])], l: [at(P.ra[0][2])] }, free: h.w.carry === 'hand' ? h.w.main : undefined }; };

  // ------------------------------------------------------------ คน: ขาข้างไกลก่อนตัวสัตว์ (far) ที่เหลือลงผืนของคนเอง แล้วให้ส่วนหน้าของสัตว์ทับ (stamp)
  //   มองจากข้างหลัง ก้นกับหางของสัตว์ทับขาและตัว แต่ผ้าคลุมกับของสะพายหลังพาดทับก้นสัตว์อีกที
  const farOf = (p, P) => { const d = [0, 1].map(i => p.pr(P.rl[i][1])[2] + p.pr(P.rl[i][2])[2]); return Math.abs(d[0] - d[1]) < 9 ? -1 : d[0] < d[1] ? 0 : 1; };
  const pick = (W, A) => { const b = new Float32Array(A.length * 32), arm = new Uint8Array(A.length); A.forEach((i, j) => { b.set(W.b.subarray(i * 32, i * 32 + 32), j * 32); arm[j] = W.arm[i]; }); return Object.assign({}, W, { n: A.length, b, arm }); };
  // ชุดกระโปรงยาวตอนนั่งคร่อม: เดิมเป็นกรวยใหญ่ครอบเท้าทั้งสองข้าง   ทำให้สั้นลงแค่ใต้เข่า แคบลงตามแนวตัวสัตว์ และกว้างพอคลุมต้นขา แบบผ้าที่พาดหลังสัตว์
  function drape(W, P, C) {
    const sz = L.SUITZ, at = q => [-q[0] / sz, q[2] / sz, -q[1] / (sz * CV)], b = W.b, un = (o, k) => [C[0] * b[o + k] + C[3] * b[o + k + 1] + C[6] * b[o + k + 2], C[1] * b[o + k] + C[4] * b[o + k + 1] + C[7] * b[o + k + 2], C[2] * b[o + k] + C[5] * b[o + k + 1] + C[8] * b[o + k + 2]], put = (o, k, p) => { const q = V.mv(C, p); b[o + k] = q[0]; b[o + k + 1] = q[1]; b[o + k + 2] = q[2]; }, hip = V.mul(V.add(at(P.rl[0][0]), at(P.rl[1][0])), 0.5), legs = []; for (const l of P.rl) for (const i of [[0, 1], [1, 2], [4, 3]]) legs.push(i.map(j => at(l[j])));
    const own = o => { const t = b[o + 23]; return t === L.SLOT.top || t === L.SLOT.bottom; }; let any = false; for (let i = 0; i < W.n && !any; i++) { const o = i * 32; any = own(o) && !b[o] && Math.max(b[o + 10], b[o + 11]) > 11 && Math.min(un(o, 4)[2], un(o, 7)[2]) < hip[2] - 7 && Math.abs(un(o, 28)[0]) < 4; } if (!any) return W;
    const KX = 0.96, KY = 0.6, KZ = 0.6, M2 = p => [p[0] * KX, hip[1] + (p[1] - hip[1]) * KY, p[2] < hip[2] ? hip[2] + (p[2] - hip[2]) * KZ : p[2]], seg = (c, [p, q]) => { const d = V.sub(q, p), u = clamp(V.dot(V.sub(c, p), d) / (V.dot(d, d) || 1), 0, 1); return V.len(V.sub(c, V.add(p, V.mul(d, u)))); };
    for (let i = 0; i < W.n; i++) {
      const o = i * 32, c = un(o, 28); if (!own(o) || W.arm[i] || c[2] > hip[2] - 1 || b[o + 23] === L.SLOT.top && c[1] < hip[1] - 6.5) continue; const r0 = b[o] ? Math.max(b[o + 16], b[o + 17], b[o + 18]) : Math.max(b[o + 10], b[o + 11]); if (r0 < 6.5 && Math.min(...legs.map(s => seg(c, s))) < 4.6) continue;
      if (!b[o]) { const p = un(o, 4), q = un(o, 7), p2 = M2(p), q2 = M2(q), e = V.len(V.sub(q2, p2)) / (V.len(V.sub(q, p)) || 1), big = r0 > 7; put(o, 4, p2); put(o, 7, q2); b[o + 10] *= big ? KX : 0.8; b[o + 11] *= big ? KX : 0.8; if (big) { const u = V.unit(V.sub(q2, p2)), n = V.unit(V.sub([0, 1, 0], V.mul(u, u[1]))); put(o, 12, n); b[o + 15] = Math.max(b[o + 15], KX / KY); } if (b[o + 24] >= 0) { b[o + 25] *= e; b[o + 26] *= e; } }
      else { put(o, 4, M2(un(o, 4))); const cut = b[o + 24]; for (let k = 0; k < 3; k++) { const a = un(o, 7 + k * 3), z = Math.hypot(a[0] * KX, a[1] * KY, a[2] * KZ), s = r0 > 7 ? z : (1 + z) / 2; b[o + 16 + k] *= s; if (cut === k) { b[o + 25] *= s; b[o + 26] *= s; } } }
      const m = b[o] ? un(o, 4) : V.mul(V.add(un(o, 4), un(o, 7)), 0.5); put(o, 28, m); b[o + 31] = b[o] ? (b[o] === 1 ? Math.max(b[o + 16], b[o + 17], b[o + 18]) : Math.hypot(b[o + 16], b[o + 17], b[o + 18]) + b[o + 19]) + 1 : Math.hypot(b[o + 7] - b[o + 4], b[o + 8] - b[o + 5], b[o + 9] - b[o + 6]) / 2 + Math.max(b[o + 10], b[o + 11]) + 1;
    } return W;
  }
  function rider(h, P, yaw, S) {
    const p = h.pup, K = h.kit, a = yaw + P.turn, ca = Math.cos(a), sa = Math.sin(a), on = K.worn || {}, base = Object.getPrototypeOf(p); if (!p.C) p.paint(document.createElement('canvas').getContext('2d'), P, yaw, S, K); p.P0 = P; p.R = Object.assign({ a, ca, sa }, P.R); p.turnTo(0); const far = farOf(p, P), back = Math.cos(a + (P.tw || 0)) < -0.05; let leg = null, rest = null, cape = null, whole = null;
    if (K.suit) {      // ชุดของระบบเดิม: แยกท่อนขาข้างไกล กับผ้าคลุมที่อยู่ใกล้จอตอนหันหลัง ออกจากรูปทรงทั้งหมด
      K.room(P, ca, sa, [0, 0, 0, 0]); const C = L.cam(H, ca, sa), W = whole = drape(h.suitOf, P, C), hip = -(P.R.drop - 48) / (Z * CV), sgn = far ? 1 : -1, A = [], B = [], D = []; for (let i = 0; i < W.n; i++) { const o = i * 32, c = [W.b[o + 28], W.b[o + 29], W.b[o + 30]], x = C[0] * c[0] + C[3] * c[1] + C[6] * c[2], y = C[1] * c[0] + C[4] * c[1] + C[7] * c[2], z = C[2] * c[0] + C[5] * c[1] + C[8] * c[2], t = W.b[o + 23]; if (far >= 0 && t === L.SLOT.bottom && x * sgn > 2.2 && z < hip + 1) A.push(i); else if (back && t !== L.SLOT.bottom && !W.arm[i] && y < P.R.hz / Z - 6.5) D.push(i); else B.push(i); }
      if (A.length) leg = pick(W, A); rest = A.length || D.length ? pick(W, B) : W; if (D.length) cape = pick(W, D);
    }
    return {
      side: far, far(g) { if (far < 0) return; if (on.bottom) { if (leg) { h.suitOf = leg; K.wear(g, P, ca, sa, S, 'bottom', 0); } } else { p.g = g; g.lineJoin = g.lineCap = 'round'; p.leg(far, P); } },
      near(g, stamp) {
        let done = false; const once = () => { if (!done) { done = true; stamp(); } }, wear = K.wear; if (rest) h.suitOf = rest; p.leg = function (i, Q) { if (i !== far) base.leg.call(this, i, Q); }; if (back) p.behind = function (Q) { const g0 = this.g; once(); this.g = g0; base.behind.call(this, Q); };
        // ผ้าคลุมของชุดที่วาดเป็นผืนแยก (kit.cloak ใบ 74): วาดหลังก้นสัตว์ และวาดครั้งเดียว
        const cloak = K.cloak; if (back && rest) K.wear = (g2, P2, c2, s2, S2, what, side) => { if (cloak) K.cloak = () => {}; try { wear(g2, P2, c2, s2, S2, what, side); if (what !== 'all' && what !== 'top') return; once(); if (cape) { h.suitOf = cape; wear(g2, P2, c2, s2, S2, what, 0); } if (cloak) { h.suitOf = whole; cloak(g2, P2, c2, s2, S2); } h.suitOf = rest; } finally { if (cloak) K.cloak = cloak; } };
        try { p.paint(g, P, yaw, S, K); once(); } finally { delete p.leg; delete p.behind; K.wear = wear; h.suitOf = null; }
      }
    };
  }

  // ------------------------------------------------------------ หนึ่งภาพ
  function compose(h, m, st, u, look, yaw, k) {
    return posed(m, st, u, look, mp => {
      const P = seated(h, m, mp, st), sp = st === 'run' ? 1 : st === 'walk' ? 0.35 : 0, b = Math.sin(TAU * u); P.cape = [1.4 * b * (0.4 + sp), -2.5 - 11 * sp - 1.6 * sp * Math.sin(TAU * u * 2)]; P.sway = 1.4 * b * (0.3 + sp); P.head = 0.6 * Math.sin(TAU * u * (m.A.beat || 1) + 0.4) * (0.3 + sp); P.look = clamp((look || 0) * 0.35, -20, 20) * PI / 180;
      h.pup.shut = 0; const R = rider(h, P, yaw, k), S0 = shots(m, mp, yaw, k, P, handsOf(h, P), R.side), F = S0.full, N = S0.front, B = h.span(P, yaw); if (F) { B[0] = Math.min(B[0], F.x - 1); B[1] = Math.min(B[1], F.y - 1); B[2] = Math.max(B[2], F.x + F.w + 1); B[3] = Math.max(B[3], F.y + F.h + 1); } B[0] = Math.floor(B[0]); B[1] = Math.floor(B[1]);
      const sheet = () => { const cv = Object.assign(document.createElement('canvas'), { width: Math.ceil((B[2] - B[0]) * k), height: Math.ceil((B[3] - B[1]) * k) }), g = cv.getContext('2d'); g.translate(-B[0] * k, -B[1] * k); g.scale(k, k); return g; }, put = (g, q) => { if (q) g.drawImage(q.cv, q.x, q.y, q.w, q.h); }, g = sheet(), r = sheet(); R.far(g); put(g, F);
      R.near(r, () => { r.save(); r.setTransform(k, 0, 0, k, -B[0] * k, -B[1] * k); r.globalCompositeOperation = 'source-atop'; put(r, N); r.restore(); }); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(r.canvas, 0, 0); return { cv: g.canvas, x: B[0] * k, y: B[1] * k };
    });
  }
  // สัตว์ตัวเดียว (จูง ยืนในคอก วิ่งหนี) ใช้กล้องและเส้นเดียวกับตอนมีคนขี่   16 ทิศ ซ้ายเป็นภาพกลับด้านของขวา   k = พิกเซลจริงต่อหน่วย
  const ALONE = new Map(); let held = 0;
  L.beast = (m, k) => {
    const [st, i, N, look] = beat(m, m.thrift ? 2 : 1), a = ((Math.round((PI / 2 - m.dir) / (PI / 8)) % 16) + 16) % 16, flip = a > 8, y = flip ? 16 - a : a, l = m.light && m.light.color ? m.light : null, id = [m.id, m.tack, st, i, N, flip ? -look : look, y, k.toFixed(2), m.grow.toFixed(2), l ? l.color + (l.amount || '') : '', m.happy > 0 ? Math.round(m.happy * 8) : 0].join(); let e = ALONE.get(id);
    if (e) { ALONE.delete(id); ALONE.set(id, e); } else {
      const joy = m.happy; e = posed(m, st, (i + 0.5) / N, flip ? -look : look, mp => shots(m, mp, y * PI / 8, k).full); m.happy = joy; if (!e) return null; if (l) { const g = e.cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = l.amount === undefined ? 0.09 : l.amount; g.fillStyle = l.color; g.fillRect(0, 0, e.cv.width, e.cv.height); }
      ALONE.set(id, e); held += e.cv.width * e.cv.height * 4; while (held > 24e6 && ALONE.size > 8) { const [q, o] = ALONE.entries().next().value; ALONE.delete(q); held -= o.cv.width * o.cv.height * 4; }
    } return { e, flip };
  };
  // จังหวะของสัตว์ตอนนี้ -> [ท่า, ภาพที่, กี่ภาพ, มองทางไหน]
  function beat(m, slow) { const st = m.go < 0.35 ? 'idle' : m.run > 0.45 ? 'run' : 'walk', N = ROLL[st][slow > 1 ? 1 : 0], u = st === 'idle' ? ((m.t * 2.1 / TAU) % 1 + 1) % 1 : m.ph, look = st === 'idle' && slow < 2 ? LOOKS[clamp(Math.round(m.look / 17) + 2, 0, 4)] : 0; return [st, Math.min(N - 1, Math.floor(u * N)), N, look]; }

  // ------------------------------------------------------------ ต่อเข้ากับตัวละคร
  HERO.rides = function (m, o) {
    const h = this; h.gest = null; h.mixing = null; h.fresh = true; h.holds = () => h.w.carry === 'hand' || h.w.carry === 'worn'; h.armed = h.holds();
    h.update = (dt, vx, vy) => { const was = h.dir, c = h.clip; if (vx === undefined) { const v = /^(walk|run)$/.test(c.name) ? c.speed || 380 : 0; vx = Math.cos(h.dir) * v; vy = Math.sin(h.dir) * v; } m.tick(dt, vx, vy, m.turned || 0); if (m.grow !== 1) { const u = Math.min(1, m.up / 0.62), q = u - 1, c1 = 1.4; m.grow = m.up >= 1 ? 1 : clamp(1 + (c1 + 1) * q * q * q + c1 * q * q, 0.05, 1.2); } HERO.update.call(h, dt, vx, vy); m.dir = h.dir; m.turned = near(h.dir - was) / (dt || 1); };
    h.draw = (g, x, y, s) => L.rideDraw(h, m, g, x, y, s || 1); void o; return h;
  };
  // ลงจากหลัง: จากท่านั่งบนหลังสัตว์ลงมายืนใน 0.2 วินาที
  HERO.unride = function (now) { const m = this.mount; for (const k of ['holds', 'update', 'draw']) delete this[k]; this.gest = this.mixing = this.hop = null; this.fresh = true; if (m && m.up === 1 && this.clip) { const st = beat(m, 2)[0], P = posed(m, st, m.ph, 0, mp => seated(this, m, mp, st)); P.sit = 0; this.mixing = { P, t: this.time, T: now ? 0.12 : 0.2 }; this.seen = this.time; this.fresh = false; } return this; };
  // จุดบนพื้นโลกของมือที่จูงเชือก (game/mounts ถามด้วยมือของโครงเดิม): ตอบเป็นมือที่เห็นจริงบนภาพ
  const world0 = HERO.world; HERO.world = function (p, M) {
    const q = L.cv(p), P = this.pup && this.clip ? this.aim() : null, h = P && P.ra[q[0] > 0 ? 0 : 1][2]; if (!h || Math.hypot(h[0] - q[0], h[1] - q[1], h[2] - q[2]) > 22) return world0.call(this, p, M);
    const v = this.view(this.eff().name, this.dir8()), a = v.y + P.turn, ca = Math.cos(a), sa = Math.sin(a), d = h[2] * ca - h[0] * sa, S = L.SIZE; return { x: (h[0] * ca + h[2] * sa) * S * (v.flip ? -1 : 1), y: d * S, z: -h[1] * S + d * S * (0.5 - L.M.TILT) };
  };
  L.rideDraw = (h, m, g, x, y, s) => {
    m.under(g, x, y, s); const n = h.dir8(), v = h.view('ride', n), t = g.getTransform(), z = Math.hypot(t.a, t.b) || 1, S = s * L.SIZE, slow = h.thrift || 0; let k = Math.min(S * z, 4); if (h.k0 && Math.abs(k / h.k0 - 1) < 0.18) k = h.k0; else h.k0 = k; const put = e => { const q = S / k; g.save(); g.translate(x, y); g.scale(v.flip ? -q : q, q); g.drawImage(e.cv, e.x, e.y); g.restore(); }; h.seen = h.time;
    if (m.up < 1 || m.grow !== 1) put(hop(h, m, v, k)); else { const [st, i, N, look] = beat(m, slow), id = (j, d) => h.key + '|ride|' + [m.id, m.tack, st, j, N, look, d, k.toFixed(3)].join(); put(h.kept(id(i, v.k), () => compose(h, m, st, (i + 0.5) / N, look, v.y, k), slow, st === 'idle' ? [] : [[1, 0], [-1, 0], [2, 0], [-2, 0], [0, 1], [0, -1]].map(([a, d]) => id((i + a + N) % N, v.k + d)))); } m.above(g, x, y, s); return h;
  };
  // กระโดดขึ้นหลัง: ตัวคนลอยเป็นโค้งไปลงอาน สัตว์เด้งโตขึ้นมา   8 จังหวะ ครั้งละภาพ ไม่เก็บ
  function hop(h, m, v, k) {
    const i = Math.min(7, Math.floor(m.up * 8)), id = [m.id, i, v.k, k.toFixed(2), h.key].join(); if (h.hop && h.hop.id === id) return h.hop; const u = clamp((i + 0.5) / 8 / 0.86, 0, 1), up = m.up, gr = m.grow; m.up = (i + 0.5) / 8; let e; try { e = compose(h, m, 'idle', 0.3, 0, v.y, k); } finally { m.up = up; m.grow = gr; } void u; e.id = id; return h.hop = e;
  }
  // ท่านั่งอย่างเดียว ไม่วาด (เทสต์ใช้ รันใน node ได้)
  const seatOf = (h, m, st, u) => posed(m, st, u, 0, mp => ({ P: seated(h, m, mp, st), F: m.frame(mp) }));
  Object.assign(L, { rideShots: shots, rideCompose: compose, rideBeat: beat, rideSeat: seatOf, rideRider: rider });
})(typeof self !== 'undefined' ? self : globalThis);
