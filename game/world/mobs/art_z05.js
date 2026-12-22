// art_z05.js — มอนโซน 5 หุบเขาใบไม้แดง   ทานูกิตีพุง ลิงแช่น้ำพุร้อน ร่มผีขาเดียว นินจาใบเมเปิล เทนงูพัดหมื่นใบ
// พื้นโซนเป็นหินเทาอุ่นกับใบไม้แดงส้ม จึงใช้น้ำตาลเข้ม ครีม เขียว ม่วง และแดงเลือดหมูตัดขอบครีม
(function (root) {
  const A = root.AldriaMobs, { human, eyes, mouth, dark, lite } = A, S = A.STYLES, F = A.FX, sin = Math.sin, cos = Math.cos, TAU = 6.2832, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k;
  const def = (name, o) => A.def(name, Object.assign({ name }, o));
  const RED = '#d9523a', ORG = '#ee8f3c', GOLD = '#f2bf4e', CREAM = '#fff0d4', WOOD = '#8a5638', PURP = '#6a4796';
  // ใบเมเปิล 7 แฉก ก้านลงล่าง สูงราว 2 หน่วยรอบจุดกลาง ใช้คูณขนาด
  const LEAF = (() => { const R = [[-2.25, 0.62], [-1.42, 0.86], [-0.72, 1], [0, 1.16], [0.72, 1], [1.42, 0.86], [2.25, 0.62]], q = []; R.forEach(([a, r], i) => { const pt = (b, k) => q.push(`${(sin(b) * k * 20).toFixed(1)} ${(-cos(b) * k * 20).toFixed(1)}`); pt(a - 0.21, r * 0.68); pt(a, r); pt(a + 0.21, r * 0.68); if (i < 6) pt((a + R[i + 1][0]) / 2, 0.5); }); return 'M' + q.join('L') + 'L0 6Z'; })(), VEIN = 'M0 6L0 -17M0 4L12 -12M0 4L-12 -12M0 4L15 0M0 4L-15 0';
  const maple = (p, x, y, s, c, rot, o) => p.at(x, y, s, q => { o = o || {}; if (!o.nostem) q.path('M0 4Q1 13 -2 19', null, (o.lw || 3) + 2.4).path('M0 4Q1 13 -2 19', null, 2.2, dark(c)); q.cel(LEAF, c, { x: -4, y: -3, lw: o.lw || 3 }); if (!o.plain && !p.halo) q.path(VEIN, null, 1.8, dark(c, 0.3)); }, rot || 0);
  // ใบเล็กที่ปลิว 5 แฉกอ้วน ขอบบาง อ่านออกแม้ตัวเล็ก
  const BIT = 'M0 -19L5 -9L15 -13L11 -2L18 5L6 6L0 12L-6 6L-18 5L-11 -2L-15 -13L-5 -9Z', bit = (p, x, y, s, c, rot) => p.at(x, y, s, q => q.path(BIT, c, 4.2), rot || 0);

  // ท่าของโซนนี้: ตีพุงเป็นกลอง · ร่อนใบไม้
  S.z05_drum = { w: { hF: [16, -30], hB: [-16, -30], lean: -0.12, head: -0.16, mouth: 0.5, sy: 1.07, sx: 0.97 }, h: { hF: [-3, 26], hB: [6, 26], lean: 0.05, head: 0.1, mouth: 1, sy: 0.92, sx: 1.12 }, fw: 'z05_belly', fa: 'z05_boom', atk: 0.9 };
  S.z05_bash = { w: { hF: [-8, 4], hB: [-16, 6], lean: -0.24, sx: 0.96, sy: 1.05, mouth: 0.4 }, h: { hF: [-8, -4], hB: [-12, 0], lean: 0.2, dx: 15, sx: 1.12, sy: 0.95, mouth: 1 }, fa: 'quake', atk: 0.42 };
  S.z05_gale = { w: { hF: [-40, 4], hB: [-12, -6], wr: -1.35, lean: -0.22, head: 0.08, flap: 1, open: 0.6, mouth: 0.4, sy: 1.03 }, h: { hF: [34, -4], hB: [-24, 2], wr: 1.6, lean: 0.2, flap: -1, open: 1, mouth: 1 }, fw: 'coil', fa: 'z05_leafspin', atk: 3, loop: 1, hits: [6, 0.5] };
  S.z05_fan = { w: { hF: [28, -48], hB: [16, -8], wr: -0.35, lean: -0.2, head: -0.1, flap: 1, open: 0.7, mouth: 0.3, sy: 1.05 }, h: { hF: [32, 6], hB: [-18, 6], wr: 1.9, lean: 0.3, flap: -1, open: 1, mouth: 1, dx: 6 }, fw: 'orb', fa: 'z05_leaves', atk: 0.7 };
  S.z05_smack = { w: { hF: [18, -50], hB: [12, 2], wr: -0.7, lean: -0.18, head: -0.08, flap: 1, open: 0.4, sy: 1.04, sx: 0.97, mouth: 0.4 }, h: { hF: [32, 10], hB: [-16, 8], wr: 2, lean: 0.26, flap: -1, dx: 9, sx: 1.05, sy: 0.95, mouth: 1 }, fa: 'arc' };
  // พุงเรืองเป็นวงก่อนตี แล้วคลื่นเสียงออกเป็นกรวยข้างหน้า
  F.WIND.z05_belly = (p, f, t, m, c) => { const [x, y] = m.belly || [6, -34]; for (let i = 0; i < 3; i++) { const k = 1 - ((t * 1.6 + i / 3) % 1), g = p.g, o = g.globalAlpha; g.globalAlpha = o * (1 - k) * 0.95; p.ell(x, y, 12 + 26 * k, 12 + 26 * k, null, 6).ell(x, y, 12 + 26 * k, 12 + 26 * k, null, 3, c); g.globalAlpha = o; } };
  F.HIT.z05_boom = (p, f, t, m, c, D, v) => { const g = p.g, o = g.globalAlpha; for (let i = 0; i < 4; i++) { const k = f * 1.5 - i * 0.16; if (k < 0 || k > 1) continue; g.globalAlpha = o * (1 - k); const r = 34 + 92 * k, go = () => { g.beginPath(); g.ellipse(8, -34 + v * 10 * k, r, r * 0.72, v * 0.22, -0.62, 0.62); }; go(); p.ink(null, null, 9); go(); p.ink(null, null, 4.6, c); } g.globalAlpha = o; };
  F.HIT.z05_leafspin = (p, f, t, m, c, D) => { F.HIT.spin(p, f, t, m, c, D); for (let i = 0; i < 9; i++) { const a = t * 7 + i * 0.7, r = D.w * (1.15 + 0.22 * (i % 3)); bit(p, cos(a) * r, -D.h * (0.12 + 0.09 * (i % 7)) + sin(a) * r * 0.42, 0.55, [RED, ORG, GOLD][i % 3], a * 2); } };
  F.HIT.z05_leaves = (p, f, t, m, c, D, v) => { if (f > 0.75) return; const k = f / 0.75, [x, y] = m.hand || m.tip, g = p.g, o = g.globalAlpha; g.globalAlpha = o * (1 - k * k); for (let i = 0; i < 9; i++) { const a = ((i % 3) - 1) * 0.42 + (i % 2) * 0.1, d = 24 + (120 + i * 9) * k; bit(p, x + cos(a) * d, y + sin(a) * d * 0.7 + v * 26 * k, 0.7, [RED, ORG, GOLD][i % 3], t * 9 + i); } g.globalAlpha = o; };

  // ------------------------------------------------------------ ทานูกิตีพุง: ใช้พุงแทนกลอง ตีแล้วพุงกระเพื่อม
  const TAN = '#96674a', TAN2 = '#4a332f', LEAFG = '#68a356';
  def('ทานูกิตีพุง', { w: 40, h: 88, gait: 'step', walk: 0.6, melee: 'z05_bash', meleeColor: '#ffe9a5', die: 'fall', bits: TAN, moves: { screech: 'z05_drum' }, colors: { screech: '#ffd34e' }, rest: { hF: [2, 17], hB: [-2, 17] },
    draw: human({ hip: 14, neck: [3, -49], sh: [23, -40], aw: 9.5, lw: 11, gap: 13, legs: TAN2, boot: '#36262a', arm: TAN2, armB: '#3b2a2b', hand: '#5f453e', headH: 58, mx: 20, my: -4, bend: 9,
      back: (p, v, P) => { const w = 0.14 * sin(P.step * TAU) + 0.2 * P.stride * sin(P.step * TAU + 1); p.at(v > 0 ? -22 : -14, -16, 1, q => { q.cel('M4 6Q-22 14 -34 -6Q-46 -30 -28 -42Q-12 -44 -13 -26Q-12 -12 6 -12Z', TAN, { x: -5, in: r => r.path('M-46 -14Q-32 -20 -22 -14M-46 -30Q-32 -26 -12 -32M-22 14Q-20 0 -12 -10', null, 7.5, TAN2) }); }, w); },
      torso: (p, v, P) => {
        const j = 2.2 * sin(P.step * TAU * 2) * (P.stride + 0.35); p.cel(`M-19 -48Q0 -54 21 -48Q${37 + j} -34 34 -16Q26 -3 0 -3Q-27 -3 -33 -16Q${-35 - j} -36 -19 -48Z`, TAN, { x: -7 });
        if (v > 0) { const hit = P.style === 'z05_drum' ? P.angry * clamp(P.hF[1] / 26, 0, 1) : 0; p.ball(5, -24 + j * 0.4, 24 + 2 * hit, 20.5 - hit, CREAM, 3.6); if (!p.halo) { p.ell(5, -24 + j * 0.4, 17, 14, null, 2.6, '#e8b878'); p.path(`M5 ${-20 + j * 0.4}l3.4 3.4M8.4 ${-20 + j * 0.4}l-3.4 3.4`, null, 2.8, '#a5673c'); if (hit > 0.5) for (const e of [-1, 1]) p.path(`M${5 + e * 28} -32l${e * 7} -5M${5 + e * 30} -24l${e * 8} 0`, null, 3.4, '#ffe27a'); } p.mark('belly', 5, -24); } else p.mark('belly', 5, -24);
        // น้ำเต้าคาดเอว
        p.path(v > 0 ? 'M-19 -46Q-28 -34 -31 -21' : 'M-18 -46Q6 -30 29 -21', null, 6.5).path(v > 0 ? 'M-19 -46Q-28 -34 -31 -21' : 'M-18 -46Q6 -30 29 -21', null, 3, '#d9482f'); p.at(v > 0 ? -30 : 29, -17, 1, q => q.ball(0, 7, 9.5, 9, '#e3a344', 3.2).ball(0, -4, 6.4, 6, '#e3a344', 3.2).path('M-4 2Q0 4 4 2', null, 3.4, '#d9482f').path('M0 -9l0 -4', null, 6).path('M0 -9l0 -4', null, 2.8, WOOD), 0.12 * sin(P.step * TAU));
      },
      head: (p, v, P) => {
        for (const e of [-1, 1]) p.ball(e * 17, -31, 7.5, 8, TAN2, 3.4); p.cel('M-25 -12Q-27 -34 0 -35Q27 -34 26 -12Q26 2 8 5Q-14 6 -25 -12Z', TAN, { x: -5 });
        if (v > 0) { p.path('M-20 -14Q-15 -26 -3 -20Q1 -14 -6 -7Q-16 -5 -20 -14ZM25 -14Q22 -26 11 -20Q8 -14 14 -7Q22 -5 25 -14Z', TAN2, 0); eyes(p, 5, -15, 10.5, 1, P); p.ball(7, -4, 11, 7.5, CREAM, 3); p.path('M2 -9Q7 -12 12 -9Q11 -4 7 -4Q3 -4 2 -9Z', '#36262a', 0); if (P.mouth > 0.2) p.ell(7, 2 + P.mouth, 5, 1.5 + 4.5 * P.mouth, '#7a2538', 2.8); else p.path('M2 -1Q5 2 7 -1Q9 2 12 -1', null, 2.6); if (!p.halo) p.ell(-13, -4, 4, 2.4, '#f08a72', 0).ell(22, -4, 3, 2.4, '#f08a72', 0); } else p.path('M-12 -16Q0 -8 13 -16', null, 3, TAN2);
        // หมวกใบบัว
        p.at(0, -32, 1, q => q.cel('M-31 5Q-24 -14 0 -16Q26 -14 33 4Q24 1 17 7Q9 1 1 7Q-8 1 -16 8Q-22 2 -31 5Z', LEAFG, { x: -4, y: -3 }).path('M0 -14Q-12 -8 -16 4M0 -14Q2 -5 1 3M0 -14Q14 -8 18 3', null, 2.4, '#47783f').path('M0 -15Q2 -25 11 -25', null, 7).path('M0 -15Q2 -25 11 -25', null, 3.2, '#47783f'), -0.07 + 0.05 * sin(P.step * TAU));
      } }) });

  // ------------------------------------------------------------ ลิงแช่น้ำพุร้อน: ไม่ยอมลุกจากถัง ถังมีขาเดินเอง ส้มยูซุลอยในน้ำ
  const MONK = '#d8c3a2', FACE = '#ea7a68', TUB = '#b97a45', WATER = '#a8e3d2', NUT = '#7a3b2a';
  const nut = (q, x, y, k) => q.at(x, y, k, r => r.cel('M0 -10Q11 -4 9 6Q0 11 -9 6Q-11 -4 0 -10Z', NUT, { x: -3, lw: 3.2 }).path('M-7 5Q0 1 7 5Q0 10 -7 5Z', '#e8c08a', 0).path('M-3 -5q-3 3 -3 6', null, 2.4, '#d98a6a'));
  def('ลิงแช่น้ำพุร้อน', { w: 38, h: 86, gait: 'heavy', walk: 0.55, melee: 'spit', meleeColor: '#8fe6dc', die: 'crumble', bits: WATER, colors: { fan: '#ffb45e' }, rest: { hF: [12, 8], hB: [-12, 8] },
    draw(p, P, v) {
      const a = P.step * TAU, w = sin(a), s = P.stride, fan = P.style === 'spit', cosy = P.angry < 0.4 && !P.dead && !P.hurt;
      for (const e of v > 0 ? [-1, 1] : [1, -1]) { const ph = a + (e > 0 ? 0 : 3.14), x = e * 15 + sin(ph) * 9 * s, y = -Math.max(0, cos(ph)) * 7 * s; p.limb(e * 14, -14, x, -9, x, y - 5, 9, dark(TUB, 0.2)); p.ell(x + 3, y - 1, 10, 5, dark(TUB, 0.35), 3.4); }
      const arm = e => { const h = e > 0 ? P.hF : P.hB, x0 = e * 13, y0 = -52, x1 = x0 + h[0] * 1.1 + e * 3, y1 = y0 + h[1] * 1.05; p.limb(x0, y0, (x0 + x1) / 2 + e * 5, (y0 + y1) / 2 - 3, x1, y1, 7.5, e > 0 ? MONK : dark(MONK, 0.14)); if (e > 0 && P.angry > 0.3 && P.hF[1] < 4) nut(p, x1 + 3, y1 - 8, 1); p.ball(x1, y1, 6.4, 5.6, FACE, 3.2); if (e > 0) p.mark('tip', x1 + 4, y1 - 6).mark('hand', x1, y1); };
      p.at(0, -12, 1, q => { q.g.translate(0, 12);
        // ขอบถังด้านหลังและน้ำ
        q.ell(0, -42, 34, 12, dark(TUB, 0.35), 4).ell(0, -40, 29, 8.5, WATER, 0);
        if (v < 0) arm(1); arm(-1);
        q.cel('M-17 -36Q-20 -60 0 -61Q21 -60 18 -36Z', MONK, { x: -5, lw: 3.6 }); if (v > 0) q.path('M-6 -56Q3 -60 11 -56L12 -38L-8 -38Z', lite(MONK, 0.45), 0);
        // หัว
        q.at(2, -58, 1, h => {
          for (const e of [-1, 1]) h.ball(e * 20, -13, 6, 6.5, FACE, 3.2); h.ball(0, -14, 20, 18.5, MONK);
          if (v > 0) { h.path('M4 -25Q-1 -29 -8 -26Q-14 -21 -12 -12Q-12 1 5 2Q20 1 20 -12Q21 -22 15 -26Q9 -29 4 -25Z', FACE, 3); if (cosy) h.path('M-7 -14q5 -5 9 0M8 -14q5 -5 9 0', null, 3.4); else eyes(h, 5, -15, 7, 0.95, P); if (P.mouth > 0.2) h.ell(6, -3, 6, 1.5 + 5 * P.mouth, '#7a2538', 2.8); else h.path('M0 -5Q5 0 11 -5', null, 3); h.dot(4, -9, 1.3, A.LINE, 0).dot(8, -9, 1.3, A.LINE, 0); if (!p.halo) h.ell(-7, -7, 3.6, 2.4, '#ffb09a', 0).ell(17, -7, 2.8, 2.4, '#ffb09a', 0); } else h.path('M-8 -8Q0 -2 8 -8', null, 2.8, dark(MONK));
          h.at(1, -33, 1, t => { t.cel('M-15 -6Q0 -9 16 -6L17 3Q0 7 -16 3Z', '#ffffff', { x: -2, y: -4, dark: '#c9d3e0', lw: 3.4 }).path('M-15 -1.5Q0 2 16 -1.5', null, 2.4, '#9fb0c4').path('M9 -7l1 11', null, 3.6, '#4f8fd0'); }, -0.06 + 0.05 * w); h.mark('mouth', 16, -3).mark('top', 0, -46);
        }, P.head * 0.8 + 0.05 * w);
        // ขอบถังหน้า แผ่นไม้และห่วงเชือก
        q.cel('M-34 -42Q0 -24 34 -42L28 -12Q0 -2 -28 -12Z', TUB, { x: -7, y: -3, in: r => r.path('M-22 -44L-18 -2M-8 -40L-7 0M8 -40L7 0M22 -44L18 -2', null, 2.4, dark(TUB, 0.3)) }).path('M-32.5 -31Q0 -14 32.5 -31M-29.5 -17Q0 -5 29.5 -17', null, 7.5).path('M-32.5 -31Q0 -14 32.5 -31M-29.5 -17Q0 -5 29.5 -17', null, 3.8, '#e8c98a').path('M-34 -42Q0 -24 34 -42', null, 7.5).path('M-34 -42Q0 -24 34 -42', null, 3.8, lite(TUB, 0.3));
        q.ball(-22 + w, -41 + w, 5.6, 5.4, '#ffb52e', 3).path(`M${-22 + w} ${-46 + w}l3 -2`, null, 3, LEAFG);
        if (v > 0) { arm(1); if (cosy && !p.halo) for (const e of [-1, 1]) void e; } if (!p.halo) for (let i = 0; i < 3; i++) { const k = (P.step + i / 3) % 1, x = [-28, 30, 24][i], g = q.g, o = g.globalAlpha; g.globalAlpha = o * 0.8 * sin(k * 3.14); q.path(`M${x} ${-48 - 26 * k}q6 -5 0 -10q-6 -5 0 -10`, null, 4, '#ffffff'); g.globalAlpha = o; }
      }, P.lean * 0.8 + 0.05 * w * s); void fan;
    } });

  // ------------------------------------------------------------ ร่มผีขาเดียว: หุบแล้วเด้ง กางออกตอนลง แลบลิ้นล้อ
  const UMB = '#b3283f', UMB2 = '#8c1d38';
  def('ร่มผีขาเดียว', { w: 25, h: 66, gait: 'hop', walk: 0.5, melee: 'bite', die: 'fall', bits: UMB, colors: { jump: '#ffb0a0' },
    draw(p, P, v) {
      const a = P.step * TAU, w = sin(a), jump = P.style === 'jump' ? P.angry : 0, op = clamp(mix(0.34 + 0.12 * w * P.stride + 0.25 * P.mouth, clamp((P.hF[1] + 30) / 42, 0, 1.1), jump), 0, 1.1) * (P.dead ? 0.4 : 1), W = 14 + 23 * op, B = -21 - 8 * op;
      p.limb(0, -24, 1, -14, 1 + 2 * w * P.stride, -7, 6, '#f0c4a0'); p.at(2, 0, 1, q => q.path('M-6 -3l0 4M6 -3l0 4', null, 5.5).cel('M-10 -8L12 -8L12 -3L-10 -3Z', WOOD, { x: 0, y: -2, lw: 3.2 }).path('M-2 -8L3 -12L6 -8', null, 3, '#d9482f'));
      p.at(0, -24, 1, q => { q.g.translate(0, 24);
        q.ell(0, B, W * 0.94, 4 + 5 * op, '#4a1a2c', 3.6); for (let i = -2; i <= 2; i++) q.path(`M0 -40L${i * W * 0.42} ${B + 3}`, null, 2.4, '#d9b070');
        const e = i => (i / 5 * 2 - 1) * W, y = i => B + 4 + (1 - Math.abs(i / 5 * 2 - 1) ** 2) * (3 + 6 * op); let d = `M0 -68Q${-W * 0.52} -52 ${-W} ${B}`; for (let i = 0; i < 5; i++) d += `Q${((e(i) + e(i + 1)) / 2).toFixed(1)} ${((y(i) + y(i + 1)) / 2 - 5 - 2 * op).toFixed(1)} ${e(i + 1).toFixed(1)} ${(i === 4 ? B : y(i + 1)).toFixed(1)}`; d += `Q${W * 0.52} -52 0 -68Z`;
        q.cel(d, UMB, { x: -4, y: -2, in: r => { r.path(`M${-W} ${B - 3}Q0 ${B + 13} ${W} ${B - 3}`, null, 6, CREAM); r.path(`M${-W * 0.6} -52Q0 -44 ${W * 0.6} -52`, null, 3.4, CREAM); for (const i of [1, 2, 3, 4]) r.path(`M0 -68Q${e(i) * 0.5} -50 ${e(i)} ${y(i)}`, null, 2.2, UMB2); } });
        q.path('M0 -66L0 -73', null, 8).path('M0 -66L0 -73', null, 3.8, '#e8c98a').path('M-5 -65Q0 -62 5 -65', null, 3.4, CREAM);
        // แขนกระดาษสั้นๆ ยกตอนล้อ
        if (v > 0) {
          const ex = 4, ey = -44; if (P.dead || P.hurt) q.path(`M${ex - 7} ${ey - 7}l14 14M${ex + 7} ${ey - 7}l-14 14`, null, 4.4, CREAM); else if (P.eye < 0.5) q.path(`M${ex - 10} ${ey}q10 7 20 0`, null, 4.4, CREAM).path(`M${ex - 10} ${ey}q10 7 20 0`, null, 2.4); else { q.ell(ex, ey, 10.5, 11.5 + P.angry, '#fff', 3.4).dot(ex + 2.5, ey + 1, 5.4 - 1.6 * P.angry, '#e8a02e', 2.4).dot(ex + 3, ey + 1, 2.4, A.LINE, 0).dot(ex, ey - 4, 2, '#fff', 0); if (P.angry > 0.4) q.path(`M${ex - 11} ${ey - 15}L${ex + 11} ${ey - 9}`, null, 5); }
          const L = 9 + 15 * P.mouth + 3 * w, my = -29 + 1; q.path(`M-5 ${my}Q4 ${my + 5} 14 ${my - 1}`, null, 3.6); q.path(`M4 ${my + 1}Q${8 + L * 0.5} ${my + 1} ${9 + L} ${my + 8 + 3 * w}`, null, 11).path(`M4 ${my + 1}Q${8 + L * 0.5} ${my + 1} ${9 + L} ${my + 8 + 3 * w}`, null, 6, '#ff8fa8'); q.mark('mouth', 12 + L, my + 7).mark('tip', 14 + L, my + 7);
        } else q.mark('mouth', 22, -26).mark('tip', 26, -26).ell(0, -45, 5, 4, UMB2, 0);
        q.mark('top', 0, -78);
      }, P.lean * 0.6 + P.head * 0.4 + 0.05 * w);
    } });

  // ------------------------------------------------------------ นินจาใบเมเปิล: ถือกิ่งไม้พรางตัวทั้งที่ตัวเป็นใบไม้อยู่แล้ว
  const shuriken = (p, P) => { p.at(0, -4, 1, q => { for (let i = 0; i < 4; i++) q.at(0, 0, 1, r => r.cel('M-6 -4Q-9 -20 6 -30Q9 -16 6 -4Z', i % 2 ? '#e8643c' : '#c93a36', { x: -3, y: 0, lw: 3.4 }).path('M4 -26Q-1 -16 0 -6', null, 2.2, '#ffd9a0'), i * 1.5708); q.dot(0, 0, 6.5, GOLD, 3.2).dot(0, 0, 2.4, '#5a3a34', 0); }, P.style === 'z05_gale' ? P.step * TAU * 2 : 0.35); p.mark('tip', 6, -28); };
  const twig = (p, P) => { p.path('M-2 16Q0 -4 2 -30M0 -8L-12 -20M1 -14L12 -25', null, 6.5).path('M-2 16Q0 -4 2 -30M0 -8L-12 -20M1 -14L12 -25', null, 2.8, WOOD); bit(p, 2, -34, 0.62, '#8fb04a', 0); bit(p, -14, -23, 0.55, GOLD, -0.6); bit(p, 14, -28, 0.55, '#8fb04a', 0.5); };
  def('นินจาใบเมเปิล', { w: 42, h: 124, gait: 'step', walk: 0.46, idle: 1.9, melee: 'z05_smack', die: 'burst', glow: '#ffe27a', bits: ORG, moves: { whirl: 'z05_gale' }, colors: { hollow: '#ff9a5c', whirl: '#ffc46b' }, rest: { hF: [9, 14], hB: [-24, -2], wr: 0.35, lean: 0.06 },
    draw: human({ hip: 27, neck: [3, -68], sh: [18, -60], aw: 8.5, lw: 9.5, gap: 10, legs: '#4b3560', boot: '#33243f', arm: '#5a3f74', armB: '#4b3560', band: '#8a68b0', hand: ORG, headH: 60, mx: 14, reach: 1.15,
      back: (p, v, P) => { const w = sin(P.step * TAU), s = P.stride, fly = 12 * s + 14 * P.angry; const tail = (o, k) => { const d = `M${v > 0 ? -8 : 2} -66Q-26 ${-70 - fly * 0.4 + o} ${-40 - fly * 0.5} ${-56 - fly + o + 5 * w * k}Q${-52 - fly * 0.6} ${-46 - fly + o} ${-60 - fly * 0.7} ${-54 - fly + o - 5 * w * k}`; p.path(d, null, 13).path(d, null, 7.5, k > 0 ? PURP : '#53357c'); }; tail(10, -1); tail(0, 1); },
      torso: (p, v, P) => {
        const w = sin(P.step * TAU), lv = (x, y, s, c, r) => maple(p, x, y, s, c, r + 0.03 * w, { nostem: true });
        lv(-17, -30, 0.86, '#b83a34', -2.5); lv(18, -30, 0.86, '#b83a34', 2.5); lv(0, -25, 0.95, RED, 3.14); lv(-15, -46, 0.95, RED, -2.2); lv(16, -46, 0.95, ORG, 2.2); lv(1, -44, 1.12, ORG, 3.14); if (v > 0) lv(1, -58, 0.8, GOLD, 3.14); else lv(0, -57, 1, GOLD, 3.14);
        p.path('M-18 -33Q0 -25 19 -33', null, 11).path('M-18 -33Q0 -25 19 -33', null, 6, PURP); if (v > 0) p.cel('M-3 -36l10 0l0 10l-10 0z', GOLD, { lw: 3 }); else p.path('M-2 -28l-7 15M2 -28l5 14', null, 8).path('M-2 -28l-7 15M2 -28l5 14', null, 3.8, PURP);
        A.crack(p, 'M9 -52l5 5l-3 5l5 4');
      },
      head: (p, v, P) => {
        const w = 0.05 * sin(P.step * TAU) + 0.1 * P.angry, r = 1 + 0.1 * P.angry; for (const [x, y, s, c, q] of [[-20, -20, 0.8, '#b83a34', -1.5], [21, -22, 0.8, '#b83a34', 1.5], [-14, -36, 0.95, RED, -0.75], [15, -37, 0.95, ORG, 0.75], [0, -42, 1.05, GOLD, 0]]) maple(p, x, y, s * r, c, q + (x < 0 ? -w : w), { nostem: true });
        p.ball(0, -18, 20, 19, '#e8803c'); if (v > 0) { p.path('M-16 -26Q3 -33 20 -25L20 -14Q4 -9 -16 -14Z', '#3b2540', 3.2); eyes(p, 5, -19.5, 8, 1.05, P, P.angry > 0.4 || P.dead || P.hurt ? { glow: '#ffe27a' } : { c: '#ffe27a' }); }
        p.cel('M-20 -13Q2 -4 21 -13L18 -1Q4 9 -13 3Q-19 -2 -20 -13Z', PURP, { x: -4, y: -3, lw: 3.6 }).path('M-6 -4q8 3 15 0', null, 2.4, '#9a78c8'); p.path('M-20 -28Q0 -37 20 -28', null, 9).path('M-20 -28Q0 -37 20 -28', null, 4.6, PURP); if (v > 0) p.cel('M-5 -37L13 -37L12 -27L-4 -27Z', '#dfe3ee', { x: -3, lw: 3 }).path('M1 -32l3 -3l3 3l-3 3z', RED, 0); else p.path('M-3 -31l-10 8M-2 -31l-3 11', null, 7.5).path('M-3 -31l-10 8M-2 -31l-3 11', null, 3.6, PURP);
        if (P.style === 'hollow' && P.angry > 0.2 && !p.halo) for (let i = 0; i < 8; i++) { const b = i * 0.785 + P.angry, R = 24 + 34 * P.angry; bit(p, cos(b) * R, 20 + sin(b) * R * 1.1, 0.6, [RED, ORG, GOLD][i % 3], b * 2); }
      }, wpn: shuriken, off: (p, P) => { if (P.angry < 0.5 && !P.dead) twig(p, P); } }) });

  // ------------------------------------------------------------ เจ้าถิ่น: เทนงูพัดหมื่นใบ แมลงปอเกาะปลายจมูก โกรธแล้วคิ้วเป็นไฟ ใบไม้ลอยทั้งลาน
  const SKIN = '#d23f36', ROBE = '#f7ead0', INDI = '#3d3a66', WING = '#3a2836', WTIP = '#a83238', HAIR = '#f4f0ea';
  const bigfan = (p, P) => {
    const w = 0.05 * sin(P.step * TAU), mad = P.hp < 0.5 || P.phase > 1; p.path('M0 22L0 -20', null, 12).path('M0 22L0 -20', null, 6.4, WOOD).path('M-3 14l6 0M-3 6l6 0', null, 3, GOLD);
    p.at(0, -46, 1.95, q => { q.cel(LEAF, mad ? '#ff7a3a' : ORG, { x: -4, y: -3, lw: 2.4, in: r => r.at(0, 2, 0.6, u => u.path(LEAF, mad ? '#ffd24a' : GOLD, 0)) }); if (!p.halo) q.path(VEIN, null, 1.5, '#a5402c'); }, w); p.ball(0, -30, 6, 6, '#c9403a', 3.4); p.path('M0 24q-7 8 -3 16M0 24q6 8 5 15', null, 6).path('M0 24q-7 8 -3 16M0 24q6 8 5 15', null, 2.8, '#c9403a'); p.mark('tip', 0, -78);
  };
  def('เทนงูพัดหมื่นใบ', { w: 58, h: 146, fly: 14, shade: 0.95, gait: 'float', walk: 0.9, idle: 2, melee: 'z05_smack', meleeColor: '#ffc46b', die: 'drop', glow: '#ffe27a', bits: ORG, moves: { whirl: 'z05_gale', fan: 'z05_fan' }, colors: { whirl: '#ffb45e', fan: '#ffcf6a', swoop: '#ffd9c0' }, rest: { hF: [22, 17], hB: [-9, 15], wr: 1.02 },
    draw: (() => {
      const wing = (p, e, v, P, far) => { const fl = P.flap * 0.26, sp = 1 + 0.14 * P.open; p.at(e * 10, -70, [e * sp, sp], q => { const c = far ? dark(WING, 0.25) : WING; for (let i = 5; i >= 0; i--) { const r = 1.95 - i * 0.29, L = [70, 78, 78, 70, 58, 44][i]; q.at(8 + i * 2, 4 + i * 3, 1, f => f.cel(`M-8 0Q-12 ${-L * 0.6} 0 ${-L}Q12 ${-L * 0.6} 8 0Z`, c, { x: -4, y: 0, lw: 3.6, in: g => g.path(`M-14 ${-L * 0.72}L14 ${-L * 0.72}L14 ${-L - 4}L-14 ${-L - 4}Z`, far ? dark(WTIP, 0.2) : WTIP, 0) }), r - 0.42); } q.cel('M-6 10Q2 -26 34 -30Q42 -20 30 -10Q18 4 2 14Z', lite(c, 0.12), { x: -4, lw: 3.6 }).path('M10 -8q6 4 4 10M20 -16q6 4 4 10', null, 2.8, dark(c, 0.4)); }, (e > 0 ? -1 : 1) * (v > 0 ? 0 : 0) + e * -fl); };
      const body = human({ hip: 34, neck: [3, -86], sh: [23, -77], aw: 13, lw: 12, gap: 13, legs: INDI, boot: '#5a3a34', arm: ROBE, armB: dark(ROBE, 0.16), hand: SKIN, headH: 66, mx: 22, my: -2, reach: 1.15, bend: 9,
        foot: (p, P, v) => { p.path('M2 3L2 13', null, 11).path('M2 4L2 12', null, 5.6, WOOD); p.cel('M-13 -4L17 -4L17 3L-13 3Z', WOOD, { x: 0, y: -3, lw: 3.6 }); p.ell(2, -7, 11, 5.6, CREAM, 3.4).path('M4 -11L4 -4', null, 2.8, '#c9403a'); },
        back: (p, v, P) => { if (v > 0) { wing(p, -1, v, P, true); wing(p, 1, v, P, true); } else { wing(p, -1, v, P); wing(p, 1, v, P); } },
        torso: (p, v, P) => {
          const s = 4 * sin(P.step * TAU); p.cel(`M-24 -36L-34 ${-13 + s * 0.4}Q-18 ${-5} -4 -13L4 -13Q20 -5 34 ${-13 + s * 0.4}L25 -36Z`, INDI, { x: -5 }).path('M-14 -34L-18 -12M0 -34L0 -14M14 -34L18 -12', null, 2.8, '#27244a');
          p.cel('M-24 -84Q0 -92 25 -84L29 -38Q0 -26 -28 -38Z', ROBE, { x: -7 }); if (v > 0) { p.path('M-15 -86L4 -52L20 -86L10 -88L3 -76L-4 -88Z', INDI, 3.2); for (const [x, y] of [[-15, -66], [-11, -50], [21, -66], [17, -50]]) p.ball(x, y, 6.4, 6.2, '#e8643c', 3); p.path('M-17 -78L-11 -44M23 -78L17 -44', null, 2.4, GOLD); for (const [x, y] of [[-15, -66], [-11, -50], [21, -66], [17, -50]]) p.ball(x, y, 6.4, 6.2, '#e8643c', 3); } else p.path('M0 -86L0 -40', null, 3, dark(ROBE));
          p.path('M-27 -40Q0 -28 28 -40', null, 14).path('M-27 -40Q0 -28 28 -40', null, 8, '#c9403a'); if (v > 0) p.path('M-2 -34q-8 8 -7 17M2 -34q5 8 3 16', null, 7.5).path('M-2 -34q-8 8 -7 17M2 -34q5 8 3 16', null, 3.8, '#c9403a');
          for (const e of [-1, 1]) p.cel(`M${e * 12} -86Q${e * 30} -92 ${e * 36} -74L${e * 30} -64Q${e * 22} -72 ${e * 13} -72Z`, ROBE, { lw: 3.6 }); if (!p.halo) A.crack(p, 'M-24 -56l6 4l-3 6l6 4', 2.6);
        },
        head: (p, v, P) => {
          const w = sin(P.step * TAU), mad = P.hp < 0.5 || P.phase > 1, hot = mad ? 1 : P.angry * 0.6;
          p.cel(`M-25 -22Q-42 ${-30 - 8 * hot} -38 ${-52 - 12 * hot}Q-29 ${-46} -25 ${-54 - 8 * hot}Q-16 ${-50} -10 ${-64 - 10 * hot}Q0 -52 10 ${-64 - 10 * hot}Q16 -50 26 ${-54 - 8 * hot}Q30 -46 39 ${-52 - 12 * hot}Q42 -30 26 -20L22 2L-22 2Z`, HAIR, { x: -5, dark: '#b9b2c4' });
          p.cel('M-24 -18Q-25 -44 1 -44Q27 -44 26 -18Q25 6 2 8Q-22 6 -24 -18Z', SKIN, { x: -6 }); for (const e of [-1, 1]) p.cel(`M${e * 22} -20L${e * 37} -27L${e * 24} -8Z`, SKIN, { lw: 3.4 });
          if (v > 0) {
            // เครา ปาก คิ้ว
            p.cel(`M-20 -4Q-22 18 ${-6 + w} 22Q0 34 ${8 + 2 * w} 22Q24 18 24 -4Q16 6 4 4Q-10 6 -20 -4Z`, HAIR, { x: -4, dark: '#b9b2c4', lw: 3.6 }); if (P.mouth > 0.2) { p.ell(5, 3, 9, 2 + 6 * P.mouth, '#5a1628', 3.2); p.path('M-1 -1l2.4 6l2.6 -5M8 -1l2.4 6l2.6 -6', '#fff', 2); }
            eyes(p, 5, -19, 12, 1.2, P, mad ? { glow: '#ffe27a' } : { c: '#fff3c4', lid: SKIN, cool: false });
            for (const e of [-1, 1]) { const x = 5 + e * 13, dn = e < 0 ? 1 : -1, fl = hot * 12 + 2 * w * hot; p.cel(`M${x - 9} ${-31 - dn * 2 - 2 + (P.angry > 0.4 ? -2 : 0)}Q${x} ${-37 - fl * 0.5} ${x + e * 15} ${-39 - fl}Q${x + e * 14} ${-29} ${x + 9 * e} ${-27}L${x - 8 * e} ${-25 + (hot > 0.3 ? 2 : 0)}Z`, mad ? '#ffb23c' : HAIR, { x: -3, dark: mad ? '#ff6a2e' : '#b9b2c4', lw: 3.2 }); }
            // จมูกยาว + แมลงปอ
            const nx = 52 + 5 * hot, ny = -17 - 4 * hot; p.path(`M8 -10Q28 -8 ${nx} ${ny}`, null, 17).path(`M8 -10Q28 -8 ${nx} ${ny}`, null, 10, mad ? '#ff5a3c' : lite(SKIN, 0.12)).path(`M14 -13Q30 -12 ${nx - 4} ${ny - 3}`, null, 2.6, '#ff9a80');
            const off = clamp(P.angry * 1.6, 0, 1) + (mad ? 1 : 0); if (off < 0.95 && !P.dead && !p.halo) p.at(nx + 10 * off, ny - 9 - 26 * off, 1, q => { for (const e of [-1, 1]) q.ell(-1, -4, 10, 2.8, '#d9f2ff', 2, undefined, e * (0.75 + 0.18 * sin(P.step * TAU * 4))).ell(3, -4, 8, 2.4, '#d9f2ff', 2, undefined, e * 0.35 + 1.57); q.path('M-9 1L5 -2', null, 5).path('M-9 1L5 -2', null, 2.4, '#e8643c').dot(6, -2.5, 3, '#e8643c', 2.2); });
          } else p.cel(`M-24 -20Q-26 -46 1 -46Q28 -46 26 -20Q28 ${8 + w} 14 ${14}Q8 8 2 ${18 + w}Q-4 8 -12 14Q-26 8 -24 -20Z`, HAIR, { x: -6, dark: '#b9b2c4' }).path('M-12 -24Q-10 -4 -12 4M2 -26L2 6M14 -24Q13 -4 14 4', null, 2.8, '#b9b2c4');
          // หมวกใบเล็กทรงเหลี่ยม มัดเชือก
          p.cel('M-10 -42L-7 -57L9 -57L12 -42Q1 -37 -10 -42Z', '#2d2433', { x: -3, lw: 3.6 }).path('M-7 -51L10 -51', null, 2.8, GOLD).path('M-10 -42Q-24 -30 -23 -14M12 -42Q26 -30 25 -14', null, 2.8, GOLD);
        }, wpn: bigfan });
      // ใบไม้โคจรรอบตัวเมื่อเลือดต่ำกว่าครึ่ง
      return (p, P, v) => { const mad = P.hp < 0.5 || P.phase > 1, n = mad ? 8 : 3, a = P.step * TAU, ring = front => { if (!p.halo) for (let i = 0; i < n; i++) { const b = a + i * TAU / n; if ((sin(b) > 0) === front) bit(p, cos(b) * (mad ? 88 : 74), -54 + sin(b) * 24 - (i % 3) * 16, 0.62, [RED, GOLD, ORG][i % 3], b * 2); } }; ring(false); body(p, P, v); ring(true); };
    })() });

  // กรอบภาพ: สร้างด้วย set2/tools/build_boxes.js ห้ามแก้มือ
  /*BOXES*/
  Object.assign(A.BOXES = A.BOXES || {}, {
    'ทานูกิตีพุง': {"idle|":[-73,-117,47,12],"walk|":[-74,-116,51,12],"hurt|":[-74,-116,47,14],"die|":[-69,-117,47,12],"wind|z05_bash":[-74,-117,47,14],"strike|z05_bash":[-74,-117,57,14],"recover|z05_bash":[-69,-116,57,13],"wind|z05_drum":[-72,-117,49,12],"strike|z05_drum":[-72,-117,51,12],"recover|z05_drum":[-69,-116,51,12]},
    'ลิงแช่น้ำพุร้อน': {"idle|":[-44,-108,44,12],"walk|":[-47,-109,55,13],"hurt|":[-52,-109,44,12],"die|":[-46,-107,60,12],"wind|spit":[-47,-110,49,12],"strike|spit":[-47,-110,73,12],"recover|spit":[-44,-107,73,12]},
    'ร่มผีขาเดียว': {"idle|":[-30,-83,32,10],"walk|":[-33,-83,33,11],"hurt|":[-36,-83,45,10],"die|":[-27,-83,39,10],"wind|bite":[-34,-83,41,10],"strike|bite":[-35,-83,42,10],"recover|bite":[-34,-83,42,10],"wind|jump":[-34,-83,34,10],"strike|jump":[-45,-83,47,10],"recover|jump":[-45,-83,47,10]},
    'นินจาใบเมเปิล': {"idle|":[-73,-143,65,11],"walk|":[-77,-142,74,11],"hurt|":[-77,-143,64,11],"die|":[-72,-143,64,11],"wind|z05_smack":[-89,-167,67,11],"strike|z05_smack":[-89,-167,101,13],"recover|z05_smack":[-73,-143,101,13],"wind|hollow":[-86,-146,69,28],"strike|hollow":[-86,-146,97,29],"recover|hollow":[-73,-143,97,29],"wind|z05_gale":[-90,-145,64,11],"strike|z05_gale":[-90,-146,105,11],"recover|z05_gale":[-75,-143,105,11],"hold|z05_gale":[-77,-144,107,11]}
  });
})(typeof self !== 'undefined' ? self : globalThis);
