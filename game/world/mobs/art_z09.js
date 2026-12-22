// art_z09.js — โซน 9 ป่าดงดิบต้นไม้ยักษ์ (ใบ 52)   v = 1 เห็นหน้า, -1 เห็นหลัง ทุกตัวหันขวา   วิธีวาดอยู่ใน game/mobs/README.md
(function (root) {
  const A = root.AldriaMobs, { human, eyes, dark, lite, mixHex } = A, S = Math.sin, C = Math.cos, TAU = 6.2832, HOT = '#fff3b0';
  const LEAF = '#9ed45c', LEAF2 = '#5f9e48', ORCHID = '#c478e0', BARK = '#94663f', STONE = '#c3c5b0';
  const def = (name, o) => A.def(name, Object.assign(o, { name, rest: Object.assign({ hit: 0 }, o.rest) }));
  const style = (name, base, w, h, o) => { const b = A.STYLES[base]; A.STYLES[name] = Object.assign({}, b, o, { w: Object.assign({}, b.w, { hit: 0 }, w), h: Object.assign({}, b.h, { hit: 1 }, h) }); };
  const after = P => P.hit > 0 && P.hit < 0.999 && Math.abs(P.hit - P.angry) < 1e-6;
  const soft = (p, a, fn) => { if (p.halo || a <= 0.02) return; const g = p.g, o = g.globalAlpha; g.globalAlpha = o * Math.min(1, a); fn(); g.globalAlpha = o; };
  const hot = (c, P, k) => mixHex(c, HOT, Math.round(P.angry * (k || 0.7) * 10) / 10);
  const two = (p, d, w, c) => p.path(d, null, w + 4).path(d, null, w, c);
  const flower = (p, x, y, r, c, rot) => p.at(x, y, r / 10, q => { for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + (rot || 0); q.ell(C(a) * 6.4, S(a) * 6.4, 5.8, 4.4, c || ORCHID, 3.6, undefined, a); } q.dot(0, 0, 3.8, '#ffe27a', 2.4); });
  const durian = (p, x, y, r, c) => { const n = 13, q = []; for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - 1.57, k = i % 2 ? r * 0.82 : r * 1.17; q.push([x + C(a) * k * 0.92, y + S(a) * k]); } p.path(`M${x} ${y - r}l1 -7`, null, 7).path(`M${x} ${y - r}l1 -7`, null, 3, '#7a5238'); p.poly(q, c || '#d3cf57', 3.2); let d = ''; for (const [u, w] of [[-0.45, -0.35], [0.05, -0.5], [0.5, -0.25], [-0.2, 0.05], [0.3, 0.2], [-0.5, 0.35], [0, 0.55]]) d += `M${(x + u * r - r * 0.16).toFixed(1)} ${(y + w * r + r * 0.12).toFixed(1)}l${(r * 0.16).toFixed(1)} ${(-r * 0.27).toFixed(1)}l${(r * 0.16).toFixed(1)} ${(r * 0.27).toFixed(1)}`; p.path(d, null, 2.4, '#8f9a34'); };

  // ------------------------------------------------------------ ลิงขว้างทุเรียน: ขว้างแล้วรีบปิดหู กลัวเสียงระเบิดของตัวเอง
  style('z09_lob', 'place', { hF: [13, -33], hB: [10, -12], wr: 0.1, lean: -0.24, head: -0.1, sy: 1.05, dx: -5 }, { hF: [33, -4], hB: [-14, 6], wr: 0.8, lean: 0.3, sy: 0.96, dx: 7 }, { fw: 'fuse', atk: 0.9 });
  const FUR = '#d08a48', FUR2 = '#a9642f', CREAM = '#ffe2b0';
  const monkey = human({ hip: 21, neck: [1, -43], sh: [13, -38], aw: 7, lw: 8, gap: 9, legs: FUR, boot: FUR2, arm: FUR, hand: CREAM, headH: 54, bend: 8, mx: 12, my: -8,
    under: (p, v, P) => { const w = S(P.step * TAU) * 4, d = `M-8 -20Q-36 ${-12 + w} -38 ${-36 + w}Q-38 ${-56 + w} -26 ${-54 + w}Q-17 ${-50 + w} -24 ${-43 + w}`; if (v > 0) two(p, d, 5.6, FUR); },
    back: (p, v, P) => { const y = v > 0 ? -7 : 0, b = S(P.step * 12.57) * P.stride * 1.5; for (const [x, yy, r] of v > 0 ? [[-19, -43, 9], [-23, -28, 8]] : [[-20, -44, 9.5], [20, -44, 9.5]]) durian(p, x, yy + y + b, r); p.cel(`M-20 ${-48 + y}L${v > 0 ? 12 : 20} ${-48 + y}L${v > 0 ? 9 : 16} ${-19 + y}Q0 ${-13 + y} -16 ${-19 + y}Z`, '#c79a58', { x: -4, lw: 3.6 }).path(`M-19 ${-40 + y}l36 0M-18 ${-31 + y}l35 0M-9 ${-47 + y}l1 30M4 ${-47 + y}l-1 30`, null, 2.4, '#8f6632'); if (v < 0) { const w = S(P.step * TAU) * 4; two(p, `M-2 -12Q-34 ${-4 + w} -38 ${-28 + w}Q-38 ${-46 + w} -27 ${-45 + w}Q-18 ${-41 + w} -25 ${-35 + w}`, 5.6, FUR); } },
    torso: (p, v) => { p.cel('M-13 -43Q0 -48 14 -43Q20 -28 16 -16Q0 -9 -16 -16Q-19 -28 -13 -43Z', FUR); if (v > 0) { p.ell(3, -28, 9.5, 11, CREAM, 0); p.path('M-10 -44Q-6 -30 -13 -20M12 -44Q13 -32 14 -22', null, 5.8).path('M-10 -44Q-6 -30 -13 -20M12 -44Q13 -32 14 -22', null, 2.6, '#8f6632'); } p.cel('M-17 -20Q0 -12 17 -20L20 -9L12 -13L7 -4L0 -12L-7 -4L-12 -12L-20 -8Z', LEAF2, { x: -2, lw: 3 }); },
    head: (p, v, P) => {
      for (const e of [-1, 1]) p.ball(e * 18, -17, 7, 7.5, FUR, 3.4).ell(e * 18.5, -16.5, 3.4, 4, CREAM, 0); p.ball(0, -17, 18, 17.5, FUR); p.path('M-6 -33Q-9 -43 -1 -42Q0 -48 8 -43Q14 -42 8 -33Z', FUR2, 3.2);
      if (v > 0) { // หน้ากากใบตอง เจาะรูตา
        p.cel('M2 -43Q22 -36 23 -15Q18 3 5 7Q-10 2 -13 -15Q-14 -35 2 -43Z', LEAF, { dark: '#6aa53e', x: -4, y: -2, lw: 3.6 }).path('M3 -39L5 2M4 -30l-9 -3M4 -30l11 -4M4 -6l-9 4M5 -6l10 2', null, 2.2, '#5f9438'); eyes(p, 5, -18, 7.4, 0.95, P); const m = P.mouth; p.path(`M-2 -5Q5 ${-2 + m * 2} 12 -6L10 ${0 + 3 * m}Q5 ${3 + 4 * m} 0 ${1 + 3 * m}Z`, '#fff6dc', 2.6).path(`M2 -4l0 5M7 -4l0 5`, null, 1.6); } else { p.path('M-18 -20Q0 -10 18 -20', null, 5.6).path('M-18 -20Q0 -10 18 -20', null, 2.6, '#6aa53e'); p.path('M-2 -14Q-12 -8 -10 -1L-2 -9L5 -1Q8 -8 2 -14Z', LEAF, 2.8); }
    },
    wpn: (p, P) => { if (P.hit < 0.6) { const k = P.angry * (1 - P.hit); durian(p, 1, -9, 12.5, mixHex('#d3cf57', '#fff3a0', Math.round(k * 7) / 10)); if (k > 0.1) p.dot(3, -29, 3 + 3 * k, '#ff8a2e', 2.2).dot(3, -29, 1.6 + 1.6 * k, '#ffe27a', 0); p.mark('tip', 2, -28).mark('top', 2, -30); } else p.mark('tip', 4, 0); } });
  def('ลิงขว้างทุเรียน', { w: 36, h: 94, gait: 'step', walk: 0.55, melee: 'z09_lob', meleeColor: '#e6e07a', die: 'fall', bits: '#d3cf57', moves: { bomb: 'z09_lob' }, colors: { bomb: '#ff8a3c' }, rest: { hF: [9, 14], wr: 0.1 },
    draw(p, P, v) { if (after(P)) { const k = Math.min(1, P.hit * 2.2), l = (a, b) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; P = Object.assign({}, P, { hF: l(P.hF, [8, -20]), hB: l(P.hB, [-6, -20]), eye: k > 0.5 ? 0 : 1, angry: 0, mouth: 0.5, lean: P.lean * 0.3, sy: P.sy * 0.95 }); P.hit = 1; } monkey(p, P, v); } });

  // ------------------------------------------------------------ หม้อข้าวหม้อแกงกลืนคน: ก้างปลาข้างในยังตกใจไม่หาย
  style('z09_spill', 'cast', { rot: -0.2, lean: -0.1, mouth: 0.55, sy: 1.1, sx: 0.95, dx: -4 }, { rot: 0.42, lean: 0.2, mouth: 1, sy: 0.98, sx: 1.05, dx: 8 }, { atk: 0.7 });
  style('z09_gulp', 'bite', { rot: -0.12, mouth: 1, sy: 1.08, sx: 0.96, dx: -7, lean: 0 }, { rot: 0.3, mouth: 0.05, dx: 14, sx: 1.08, sy: 0.95, lean: 0.1 });
  def('หม้อข้าวหม้อแกงกลืนคน', { w: 42, h: 100, gait: 'step', walk: 0.8, idle: 1.9, melee: 'z09_gulp', die: 'splat', bits: '#a6e04a', blood: '#a6e04a', moves: { poison_pool: 'z09_spill' }, colors: { poison_pool: '#b4ec4a' },
    draw(p, P, v) {
      const a = P.step * TAU, s = P.stride, R1 = '#d1526c', R2 = '#962f52', sl = S(a) * (1.5 + 3 * s) - P.rot * 22, open = P.style ? P.mouth : 0.12 + 0.12 * Math.max(0, S(a));
      const root = (x, ph, far) => { const f = a + ph, fx = x * 1.55 + S(f) * 8 * s, fy = -1 - Math.max(0, C(f)) * 8 * s - (far ? 4 : 0), c = far ? '#4a7a3c' : '#6b9e48'; p.limb(x, -20, x * 1.7, -16, fx, fy - 2, 6.5, c); two(p, `M${fx.toFixed(1)} ${(fy - 2).toFixed(1)}l${x > 0 ? 9 : -9} 3M${fx.toFixed(1)} ${(fy - 2).toFixed(1)}l${x > 0 ? -5 : 5} 4`, 3, c); };
      root(-4, 2.4, 1); root(12, 5, 1);
      const leafArm = (e, h) => p.at(e * 25, -40, 1, q => q.cel(`M0 -4Q${10} -20 32 -14Q44 -6 46 4Q30 10 14 7Q4 6 0 3Z`, e * v > 0 ? LEAF : LEAF2, { x: -3, y: -3, lw: 3.6 }).path('M2 0Q20 -6 42 2M14 -3l5 -8M24 -3l6 -7M18 -2l3 6', null, 2.2, '#4a7a3c'), (e > 0 ? 0 : Math.PI) + e * (0.35 + (h[1] - 19) * 0.022 + 0.12 * S(a + e)));
      leafArm(-v, v > 0 ? P.hB : P.hF);
      const lid = () => p.at(-22, -82, 1, q => { q.cel('M-3 3Q-6 -10 10 -17Q34 -22 54 -5Q58 1 50 4Q24 10 -3 3Z', R1, { dark: R2, x: -3, y: -4, lw: 4 }).path('M2 -1Q24 -8 48 -1M16 -5l3 -8M28 -6l4 -7', null, 2.4, R2); for (const [x, y] of [[12, -11], [38, -9]]) q.dot(x, y, 2.2, '#ffd06a', 0); if (open > 0.3) q.path('M8 6l3 7l4 -6l4 7l4 -7l4 7l4 -7l4 6l3 -7', '#fff6dc', 2.4); two(q, 'M-2 2Q-12 8 -4 14', 4, '#6b9e48'); }, -open * 0.95);
      if (v < 0) lid();
      p.ell(0, -79, 27, 9, '#4a1838', 4.2); p.ell(0, -77 + (P.style === 'z09_spill' ? -3 : 0), 20, 5, '#a6e04a', 0);
      if (v > 0) lid();
      p.cel('M-15 -16Q-36 -34 -26 -60Q-22 -70 -27 -80Q0 -68 27 -80Q23 -70 28 -59Q37 -34 17 -16Q0 -8 -15 -16Z', R1, { dark: R2, x: -7, y: -4, in: q => { for (const [x, y, r] of [[-21, -58, 2.6], [-14, -68, 2], [-25, -40, 2.4], [24, -64, 2.2], [27, -44, 2.6], [-14, -20, 2.2], [16, -20, 2]]) q.dot(x, y, r, '#8a2c4c', 0); if (v < 0) q.path('M0 -74L0 -12M-14 -70Q-20 -40 -8 -14M14 -70Q20 -40 8 -14', null, 3, R2); } });
      // ปากหม้อมีซี่
      p.path('M-27 -80Q0 -67 27 -80', null, 11).path('M-27 -80Q0 -67 27 -80', null, 6.4, '#f0d860'); p.path('M-19 -79l-1 5M-9 -76.500l0 5M1 -75.500l0 5M11 -76.500l0 5M20 -79l1 5', null, 2.4, '#b9862a');
      if (v > 0) {
        // ท้องใส น้ำย่อยกระฉอก ก้างปลาลอย
        p.at(3, -35, 1, q => { const g = q.g; q.ell(0, 0, 19, 16.5, '#f3f7c4', 0); if (!q.halo) { g.save(); g.beginPath(); g.ellipse(0, 0, 19, 16.5, 0, 0, 7); g.clip(); q.path(`M-22 ${-5 + sl}Q-11 ${-10 + sl * 0.5} 0 ${-5}T22 ${-5 - sl}L22 20L-22 20Z`, '#a2dc42', 0).path(`M-22 ${-5 + sl}Q-11 ${-10 + sl * 0.5} 0 ${-5}T22 ${-5 - sl}`, null, 2.6, '#e4ff9a'); for (const [x, y, r] of [[-12, 6, 2], [13, 9, 2.6], [8, -1, 1.5]]) q.dot(x, y - ((P.step * 9) % 9), r, '#d8f58a', 0);
          q.at(S(a) * 2, 2 + S(a + 1) * 2, 1, f => { f.path('M-11 0L7 0M-6 -5L-6 5M-1 -5.500L-1 5.500M3.5 -4.500L3.5 4.500M-11 0l-5 -5M-11 0l-5 5', null, 5).path('M-11 0L7 0M-6 -5L-6 5M-1 -5.500L-1 5.500M3.5 -4.500L3.5 4.500M-11 0l-5 -5M-11 0l-5 5', null, 2.4, '#ffffff'); f.ell(9, 0, 6, 5.5, '#ffffff', 2.4).dot(9.5, -1.2, 2.2, A.LINE, 0).ell(12.5, 2.2, 1.5, 1.8, A.LINE, 0); }, 0.25 * S(a) + P.rot); g.restore(); } q.ell(0, 0, 19, 16.5, null, 3.4); q.path('M-13 -5Q-11 -11 -5 -12', null, 3.4, '#ffffff'); });
        eyes(p, 5, -60, 9, 1, P, { lid: R1 });
      }
      leafArm(v, v > 0 ? P.hF : P.hB); root(-11, 5.5, 0); root(9, 2.4, 0);
      if (P.style === 'z09_spill' && P.angry > 0.2) for (let i = 0; i < 4; i++) { const k = (P.angry * 1.7 + i * 0.27) % 1; p.dot(4 + i * 9 + P.hit * 16 * k, -86 - S(k * 3.14) * 16 + P.hit * k * 14, 4.5 - i * 0.6, '#b4ec4a', 2.4); }
      p.mark('tip', 26, -86).mark('mouth', 24, -84).mark('top', 0, -104);
    } });

  // ------------------------------------------------------------ นกเงือกหน้ากากไม้: ร้องแรงจนหน้ากากเด้ง เห็นหน้าจริงตาแป๋ว
  // คลื่นเสียงเป็นกรวยไปข้างหน้า ให้ตรงกับพื้นที่โดนของท่า
  const cone = (p, x, y, k0, c, v, big) => { for (let i = 0; i < 4; i++) { const k = (k0 + i / 4) % 1, r = 12 + big * k; soft(p, (1 - k) * 0.95, () => { for (const [w, col] of [[8.5, A.LINE], [4.6, c]]) { p.g.beginPath(); p.g.ellipse(x + r * 0.35, y + r * 0.1 * v, r, r * 0.86, 0.12 * v, -0.75, 0.75); p.ink(null, null, w, col); } }); } };
  A.FX.WIND.z09_inhale = (p, f, t, m, c, D, v) => { const [x, y] = m.mouth; for (let i = 0; i < 3; i++) { const k = 1 - (t * 1.6 + i / 3) % 1, r = 8 + 46 * k; soft(p, (1 - k) * (0.4 + 0.6 * f), () => { p.g.beginPath(); p.g.ellipse(x + r * 0.3, y, r, r * 0.86, 0, -0.6, 0.6); p.ink(null, null, 3.4, c); }); } };
  A.FX.HIT.z09_cone = (p, f, t, m, c, D, v) => { if (f < 0.85) p.at(0, -(D.fly || 0), 1, q => soft(q, 1.6 * (1 - f), () => cone(q, m.mouth[0], m.mouth[1], t * 2.2, c, v, 96))); };
  style('z09_screech', 'breath', { head: -0.45, rot: -0.16, dx: -8, sx: 0.96, sy: 1.06, mouth: 0.15, lean: 0, flap: 0.9, z: 6 }, { head: 0.12, rot: 0.1, dx: 6, sx: 1.05, sy: 0.98, mouth: 1, lean: 0, flap: 0.75, z: -2 }, { fw: 'z09_inhale', fa: 'z09_cone', atk: 0.9 });
  def('นกเงือกหน้ากากไม้', { w: 46, h: 80, fly: 26, gait: 'float', idle: 0.9, walk: 0.62, melee: 'bite', die: 'drop', bits: '#3b3850', moves: { screech: 'z09_screech' }, colors: { screech: '#ffd86a' },
    draw(p, P, v) {
      const f = P.flap, K = '#46435e', K2 = '#312e45', pop = P.style === 'z09_screech' ? Math.max(0, P.hit - 0.3) * 1.43 : 0;
      const wing = near => p.at(near ? -8 : 8, -42, 1, q => { const c = near ? K : K2; q.cel('M6 6Q-4 -10 -16 -26Q-30 -40 -44 -40Q-50 -36 -44 -31Q-54 -30 -52 -23Q-58 -18 -51 -13Q-54 -6 -46 -3Q-46 4 -36 4Q-26 12 6 6Z', c, { x: -3, y: -4, lw: 4, in: r => r.path('M-34 -46Q-26 -24 -34 12L-46 12Q-40 -20 -48 -46Z', '#fff6e4', 0) }); q.path('M-20 -22Q-22 -8 -14 4M-30 -30Q-32 -12 -26 4', null, 2.4, near ? '#6b6788' : '#4a4664'); }, near ? 0.12 - f * 0.62 : 0);
      const farWing = () => p.at(6, -44, 1, q => q.cel('M-4 4Q-8 -16 2 -32Q10 -46 22 -48Q28 -44 24 -38Q34 -38 32 -30Q38 -24 31 -19Q32 -10 24 -8Q16 6 -4 4Z', K2, { x: -3, y: -3, lw: 4, in: r => r.path('M12 -52Q16 -24 34 -8L40 -20Q26 -30 26 -52Z', '#fff6e4', 0) }), f * 0.6 - 0.1);
      const tail = () => p.cel('M-14 -30L-44 -14L-48 -5L-40 -4L-40 3L-31 1L-28 6L-8 -16Z', '#fff6e4', { dark: '#d3c6b4', x: -3, y: -3, in: q => q.path('M-40 -18L-24 8L-34 12L-50 -8Z', K2, 0) });
      farWing(); if (v > 0) tail();
      p.path('M-4 -10l-2 9l-5 2M-6 -1l3 3M6 -10l1 9l-4 3M7 -1l4 2', null, 7).path('M-4 -10l-2 9l-5 2M-6 -1l3 3M6 -10l1 9l-4 3M7 -1l4 2', null, 3, '#8a8698');
      p.cel('M-20 -24Q-22 -50 4 -54Q26 -50 24 -28Q14 -8 -4 -9Q-18 -12 -20 -24Z', K, { x: -4, y: -4, in: q => { if (v > 0) q.ell(6, -12, 17, 13, '#fff6e4', 0); } }); if (v < 0) tail();
      p.at(16, -54, 1, q => {
        q.ball(0, -4, 17, 16, K, 4); q.path('M-9 -17l-9 -8M-4 -20l-5 -10M3 -20l-1 -10', null, 5.4).path('M-9 -17l-9 -8M-4 -20l-5 -10M3 -20l-1 -10', null, 2.2, '#6b6788');
        const m = P.mouth * 0.34, beak = () => { q.at(9, 1, 1, r => r.cel('M-4 -2L24 3Q34 8 36 14Q18 14 -4 8Z', '#e07a34', { x: -2, y: -2, lw: 3.6 }), m * 0.9); if (m > 0.05) q.path(`M9 2L${26} ${5 + m * 6}L11 ${6 + m * 8}Z`, '#8a2f3c', 0); q.at(9, 0, 1, r => { r.cel('M-6 -9Q14 -14 30 -4Q40 3 40 15Q32 7 20 6L-5 6Z', '#f7a53c', { x: -2, y: -3, lw: 3.8 }); r.cel('M-7 -9Q-6 -23 10 -23Q24 -22 27 -13Q20 -11 14 -9Q4 -7 -7 -9Z', hot('#ffd04a', P, 0.6), { dark: '#e8922c', x: -3, y: -3, lw: 3.6 }).path('M4 -19l1 8M12 -20l2 8', null, 2.4, '#d9702a'); }, -m * 0.8); };
        if (v > 0) {
          if (pop > 0.05) { q.ell(-3, -5, 12.5, 11.5, '#8fd8e8', 3); eyes(q, -4, -7, 5.8, 1, Object.assign({}, P, { angry: 0, eye: 1 })); q.ell(-10, 1, 2.6, 1.8, '#ff9aa8', 0); }
          beak();
          // หน้ากากไม้แกะลาย
          q.at(1, -5 - pop * 30, 1, r => { r.cel('M-14 -17L-4 -22L10 -21L15 -13L13 2L4 13L-7 11L-15 0Z', '#c98a50', { dark: '#96592f', x: -3, y: -3, lw: 3.8 }); r.path('M-3 -21L-1 -13L2 -13L4 -21M-12 -4l5 2l-5 3M12 -4l-5 2l5 3M-5 9l3 -3l3 3l3 -3', null, 2.6, '#fff0d0').path('M-10 -14l5 3M11 -14l-5 3', null, 3.4, '#d9503a'); eyes(r, 1, -5, 6.2, 0.82, P, { c: '#ffe9a0' }); two(r, 'M-14 -8L-20 -5', 2, '#d9503a'); }, pop * -0.5);
        } else { beak(); q.ball(0, -4, 16, 15, K, 0); q.path('M-16 -6Q0 4 16 -8', null, 6).path('M-16 -6Q0 4 16 -8', null, 2.8, '#d9503a'); }
        q.mark('mouth', 40, 8).mark('tip', 44, 10).mark('top', 0, -34);
      }, P.head);
      wing(true);
    } });

  // ------------------------------------------------------------ เสือดาวเถาวัลย์: เสือดุแต่แพ้ผึ้งที่มาตอมดอกไม้ปลายหาง
  style('z09_claw', 'melee', { rot: -0.16, dx: -10, z: 4, sx: 0.98, sy: 1.03, lean: 0, head: -0.1 }, { rot: 0.1, dx: 16, sx: 1.08, sy: 0.96, lean: 0.1, head: 0.1 });
  def('เสือดาวเถาวัลย์', { w: 58, h: 114, gait: 'step', walk: 0.75, idle: 2.6, melee: 'z09_claw', die: 'crumble', bits: LEAF, moves: {}, colors: { jump: '#d8f08a', hollow: '#8fe07a' },
    draw(p, P, v) {
      const a = P.step * TAU, s = P.stride, V1 = '#d8d265', V2 = '#a9bb4e', BASE = '#38603f', jp = P.style === 'jump' ? P.angry * Math.max(0, 1 - (P.sx - 1) * 5) : 0, claw = P.style === 'z09_claw' ? P.angry : 0, hid = P.style === 'hollow' && !(P.dx > 0 && Math.abs(P.dx / 14 - P.angry) < 0.01) ? P.angry * Math.max(0, Math.min(1, 1 - P.dx / 14)) : 0;
      // เถาถัก: เส้นไขว้สองทิศ
      // เส้นยาวพันตามรูปตัวทีละเส้น มีเส้นบางพันทับ เหมือนตะกร้าสาน
      const COLS = [V1, V2, '#c3c75a', '#8fa844'], weave = (x0, x1, y0, y1, n, bow) => q => { const h = (y1 - y0) / n; for (let i = 0; i <= n; i++) { const y = y0 + i * h, b = bow * (1 - i / n * 1.4), d = `M${x0} ${(y + 4).toFixed(1)}Q${((x0 + x1) / 2).toFixed(1)} ${(y - b).toFixed(1)} ${x1} ${(y + 3 * (i % 2)).toFixed(1)}`; q.path(d, null, h + 1, '#2c4f34').path(d, null, h - 2.8, COLS[i % 4]); } for (let i = 0; i < 3; i++) { const x = x0 + (x1 - x0) * (0.2 + i * 0.3), d = `M${x} ${y0 - 4}q${10 + i * 2} ${(y1 - y0) * 0.5} ${-8} ${y1 - y0 + 8}`; q.path(d, null, 8, '#2c4f34').path(d, null, 4, '#f0ecaa'); } };
      const leg = (x, ph, far, front) => { const f = a + ph, k = front ? 1 : -1, sw = claw && front && !far ? (P.hit * 36 + 6 * claw) : 0, fx = x + S(f) * 14 * s + jp * k * 12 + sw, fy = -2 - Math.max(0, C(f)) * 10 * s - (far ? 7 : 0) - jp * 14 - (sw ? 30 * claw * (1 - P.hit * 0.45) : 0), c = far ? '#7f9440' : V1; p.limb(x, -42, x + (front ? 9 : -14), -24 - jp * 6, fx, fy - 4, 12, c, far ? '#66792f' : V2); p.cel(`M${fx - 10} ${fy - 7}Q${fx} ${fy - 14} ${fx + 11} ${fy - 6}Q${fx + 14} ${fy + 2} ${fx + 6} ${fy + 2}L${fx - 8} ${fy + 2}Q${fx - 13} ${fy} ${fx - 10} ${fy - 7}Z`, far ? '#7f9440' : '#eee9a0', { x: -3, y: -2, lw: 3.6 }); if (!far) p.path(`M${fx + 1} ${fy + 1}l1 -5M${fx + 6} ${fy + 1}l1 -4`, null, 2.4); if (sw) for (const e of [-5, 1, 7]) p.path(`M${fx + 8} ${fy - 6 + e}l12 ${e * 0.5}l-10 4z`, HOT, 2.4); };
      const tail = () => { const w = S(a + 0.5) * 5, tx = -66 + w, ty = -92 - w * 0.6 + jp * 20, d = `M-44 -54Q-76 -42 -76 -66Q-76 -82 ${tx} ${ty}`; two(p, d, 8, V2); p.g.setLineDash && !p.halo && (p.g.save(), p.g.setLineDash([5, 11]), p.path(d, null, 8, V1), p.g.restore()); p.path(`M${tx + 2} ${ty + 6}q12 -8 18 1q-9 7 -18 -1z`, LEAF, 2.8); flower(p, tx, ty, 13, ORCHID, a * 0.16); if (!P.angry && !P.dead) { const b = a, bx = tx + C(b) * 21, by = ty - 6 + S(b) * 9; p.ell(bx - 1, by - 5, 3, 4.5, '#ffffff', 1.8).ell(bx + 3, by - 5, 3, 4.5, '#ffffff', 1.8).ell(bx, by, 6, 4.6, '#ffcf3c', 2.4).path(`M${bx - 1.5} ${by - 4}l0 8M${bx + 2} ${by - 3.5}l0 7`, null, 2); } };
      const body = () => { p.cel('M-50 -40Q-58 -70 -28 -75Q4 -80 30 -72Q46 -60 34 -36Q12 -25 -14 -31Q-42 -22 -50 -40Z', BASE, { x: 0, y: 0, lw: 4.4, in: q => { weave(-60, 48, -78, -24, 5, 10)(q); q.path('M-60 -34Q-20 -14 44 -34L40 -18L-60 -18Z', 'rgba(35,30,70,.3)', 0); } }); for (const [x, y, r, k] of [[-41, -58, 7.5, 0], [-22, -67, 7, 0.6], [-27, -43, 6.5, 1], [-6, -53, 7.5, 0.3], [11, -66, 6.5, 0.9], [12, -42, 6.5, 0.2]]) flower(p, x, y, r, ORCHID, k); p.path('M-40 -73q3 -12 13 -11q-1 9 -13 11zM-2 -77q7 -10 16 -6q-5 9 -16 6z', LEAF, 3); };
      const head = q => {
        for (const e of [-1, 1]) q.at(e * 16, -17, 1, r => r.cel('M-8 6Q-12 -12 2 -20Q12 -8 8 8Z', LEAF, { dark: LEAF2, x: -3, lw: 3.6 }).path('M0 4Q0 -6 2 -14', null, 2.4, '#4a7a3c'), e * 0.42 - P.angry * 0.35 * e);
        q.cel('M-25 0Q-27 -22 -4 -25Q20 -26 27 -6Q30 14 14 19Q-4 23 -18 16Q-25 10 -25 0Z', BASE, { x: 0, y: 0, lw: 4.4, in: r => { weave(-32, 34, -27, 22, 5, 9)(r); } });
        if (v > 0) {
          q.cel('M-8 6Q0 -2 9 2Q20 -3 26 6Q26 19 10 20Q-6 19 -8 6Z', '#f4efc0', { x: -3, y: -3, lw: 3.4 }); const m = P.mouth; if (m > 0.15) q.ell(10, 13 + m * 3, 8, 3 + 6 * m, '#7a2538', 3).path(`M4 ${10}l2.5 7l3 -7zM12 10l2.5 7l3 -7z`, '#fff', 2); else q.path('M9 9l0 3M2 12Q6 16 9 12Q13 16 18 11', null, 2.6); q.path('M4 2Q9 -1 15 2Q14 8 9 8Q5 7 4 2Z', '#8a3f8f', 2.6);
          for (const e of [-1, 1]) q.path(`M${9 + e * 13} 9q${e * 12} -4 ${e * 16} 3q${e * 1} 5 ${e * -4} 4M${9 + e * 12} 13q${e * 10} 2 ${e * 11} 8`, null, 2.6, '#4a7a3c');
          for (const e of [-1, 1]) { const x = 6 + e * 12; if (!P.dead && !P.hurt) soft(q, 0.4 + 0.4 * P.angry, () => q.dot(x, -7, 12, '#ffb43c', 0)); } eyes(q, 6, -7, 12, 1.2, P, { c: '#ffbe3c', lid: '#5c7a3c' });
        } else q.path('M-2 -4q-7 -1 -5 6q4 6 12 2q8 -7 0 -15q-12 -7 -20 4q-5 12 5 19', null, 7.5, '#2c4f34').path('M-2 -4q-7 -1 -5 6q4 6 12 2q8 -7 0 -15q-12 -7 -20 4q-5 12 5 19', null, 3.6, '#f0ecaa');
        flower(q, -2, -25, 10, '#e39af0', 0.3); q.mark('mouth', 26, 10).mark('tip', claw ? 40 : 30, claw ? 16 : 10).mark('top', 0, -44);
      };
      const HX = 36 + P.lean * 12, HY = -78 + jp * 6 + claw * 0;
      leg(-34, 1.6, 1, 0); leg(26, 4.7, 1, 1);
      if (v > 0) { tail(); body(); leg(-42, 4.7, 0, 0); leg(14, 1.6, 0, 1); p.at(HX, HY, 1, head, P.head * 0.7); }
      else { p.at(HX + 4, HY - 6, 1, head, P.head * 0.7); body(); leg(-42, 4.7, 0, 0); leg(14, 1.6, 0, 1); tail(); }
      // ร่างกลวง: พุ่มไม้งอกขึ้นคลุมตัว
      if (hid > 0.05) { const L = [[-46, 24], [-18, 32], [14, 34], [44, 26]]; L.forEach(([x, r], i) => { const h = r * hid; p.path(`M${x - r * 1.05} 4Q${x - r * 1.4} ${-h * 1.3} ${x - r * 0.5} ${-h * 1.7}Q${x} ${-h * 2.7} ${x + r * 0.5} ${-h * 1.7}Q${x + r * 1.4} ${-h * 1.3} ${x + r * 1.05} 4Z`, i % 2 ? LEAF2 : '#7fbb50', 3.8); p.path(`M${x - 6} ${-h * 0.7}l5 -6l5 6M${x + 4} ${-h * 1.3}l5 -6l5 6`, null, 2.8, '#c4ec84'); }); flower(p, -20, -44 * hid, 8 * hid + 1); flower(p, 34, -30 * hid, 7 * hid + 1); }
    } });

  // ------------------------------------------------------------ เจ้าถิ่น: โกเลมรากไทรพันปี ลูกนกบนไหล่เชียร์อยู่ พอเลือดต่ำใส่เปลือกไข่เป็นหมวกเหล็ก
  // เจ้าถิ่นวาดสดราว 200 เส้นต่อเฟรม หนักบนมือถือ จึงวาดลงแผ่นพักราว 16 ครั้งต่อวินาที แล้วแปะซ้ำ  ท่าเปลี่ยนเมื่อไรวาดใหม่ทันที  box = กรอบภาพ
  const live = (box, draw) => { const memo = new WeakMap(); return (p, P, v) => {
    const g = p.g, cv = g.canvas; if (typeof OffscreenCanvas === 'undefined' || !cv || typeof cv.width !== 'number' || p.halo) return draw(p, P, v);
    const T = g.getTransform(), s = Math.ceil(Math.max(Math.hypot(T.a, T.b) / P.sx, Math.hypot(T.c, T.d) / P.sy) * 16 - 0.01) / 16, now = performance.now(), w = Math.ceil((box[2] - box[0]) * s), h = Math.ceil((box[3] - box[1]) * s);
    const key = [P.style, v, P.dead, P.hurt, P.eye < 0.5, P.phase, Math.round(P.hp * 20), p.tint, p.k, w].join('|'), pose = [P.hF[0], P.hF[1], P.hB[0], P.hB[1], P.wr * 30, P.lean * 60, P.head * 60, P.mouth * 20, P.angry * 20, (P.hit || 0) * 20, S(P.step * TAU) * 6, C(P.step * TAU) * 6]; let m = memo.get(p);
    if (!m || m.key !== key || now - m.t > 62 || pose.some((x, i) => Math.abs(x - m.pose[i]) > 3)) {
      if (!m || m.w !== w || m.h !== h) { const c = new OffscreenCanvas(w, h); memo.set(p, m = { w, h, c, q: new A.Pen(c.getContext('2d')) }); }
      const q = m.q; q.g.setTransform(1, 0, 0, 1, 0, 0); q.g.clearRect(0, 0, w, h); q.g.setTransform(s, 0, 0, s, -box[0] * s, -box[1] * s); q.lw = p.lw; q.k = p.k; q.tint = p.tint; q.begin(); draw(q, P, v); m.key = key; m.pose = pose; m.t = now;
    }
    g.drawImage(m.c, box[0], box[1], w / s, h / s); Object.assign(p.marks, m.q.marks);
  }; };
  const clock = p => p.tint && p.tint === A.FX.TINT.freeze ? 0 : (typeof performance === 'undefined' ? 0 : performance.now()) / 1000;
  const lowOf = P => Math.max(P.phase >= 2 ? 1 : 0, Math.min(1, Math.max(0, (0.55 - P.hp) * 10)));
  style('z09_pillar', 'slam', { hF: [12, -38], hB: [-14, -30], wr: -0.1, lean: -0.16, sy: 1.08, sx: 0.96, z: 4 }, { hF: [26, 10], hB: [6, 16], wr: 1.95, lean: 0.24, sy: 0.88, sx: 1.1 });
  style('z09_sweep', 'melee', { hF: [22, -18], hB: [-14, 8], wr: -0.3, lean: -0.2, dx: -8 }, { hF: [30, 4], hB: [-14, 8], wr: 1.75, lean: 0.2 });
  style('z09_call', 'summon', { hF: [20, -28], hB: [-20, -30], wr: 0.25, lean: -0.08, head: -0.2 }, { hF: [18, 16], hB: [-18, 16], wr: 2.7, lean: 0.06 });
  const R1 = '#a5744a', R2 = '#7f5434', R3 = '#c89a68';
  const roots = (p, L, w) => { for (const d of L) { p.path(d, null, w + 4.5).path(d, null, w, R1); } let h = ''; for (const d of L) h += d; p.path(h, null, w * 0.26, R3); };
  const chick = (p, x, y, k, t, low, i) => p.at(x, y - Math.abs(S(t * (low > 0.5 ? 9 : 4) + i * 1.7)) * 4, k, q => { q.ball(0, -6, 9, 9.5, '#ffd85a', 3.4); const o = Math.max(0, S(t * (low > 0.5 ? 9 : 4) + i * 1.7)); q.path(`M4 -7L14 ${-10 - o * 3}L6 -4ZM4 -4L13 ${-3 + o * 4}L5 -1Z`, '#f0883c', 2.4); q.dot(1, -9, 1.9, A.LINE, 0); if (low > 0.5) { q.path('M-3 -13.500L5 -11', null, 2.8); q.cel('M-10 -9L-7 -13L-4 -9L-1 -13L2 -9L5 -13L9 -10Q9 -23 -1 -23Q-11 -22 -10 -9Z', '#fff8ea', { dark: '#d8cdb8', x: -2, lw: 3 }); } else q.path('M-1 -15q-2 -6 3 -7M1 -15q2 -4 6 -4', null, 2.6, '#e8a83a'); });
  const golem = human({ hip: 31, neck: [5, -90], sh: [50, -82], aw: 19, lw: 23, gap: 23, legs: R1, boot: R2, arm: R1, armB: R2, band: '#8e6240', bend: 10, reach: 1.15, headH: 66, mx: 22, my: -8, offFront: false,
    foot: (p, P, v) => { p.cel('M-14 -14L13 -14Q18 -4 28 -1L26 4L12 1L10 6L2 2L-6 6L-10 1L-24 4L-26 -1Q-16 -5 -14 -14Z', R1, { dark: R2, x: -4, y: -3, lw: 4 }); },
    back: (p, v, P) => { if (v < 0) { const t = clock(p); roots(p, ['M-34 -92Q-10 -60 -26 -22', 'M30 -94Q6 -66 26 -24', 'M-44 -60Q0 -44 46 -64'], 9); p.cel('M-34 -92Q-20 -104 0 -98Q22 -106 36 -92Q28 -80 14 -84Q0 -76 -12 -84Q-26 -78 -34 -92Z', LEAF, { dark: LEAF2, x: -4, y: -4, lw: 3.8 }); for (const x of [-30, -6, 22]) p.path(`M${x} -84Q${x + 4 * S(t * 1.4 + x)} -66 ${x + 3 * S(t * 1.4 + x)} -54`, null, 3, '#6b9e48'); } },
    torso: (p, v, P) => {
      const t = clock(p), low = lowOf(P), sp = low > 0.5 ? 9 : 4, beat = Math.pow(0.5 + 0.5 * S(t * sp), 3), GEM = low > 0.5 ? '#c8ff5a' : '#4fe08a';
      p.cel('M-42 -22L-51 -82L-28 -100L32 -100L53 -80L44 -20L0 -12Z', STONE, { dark: '#8f927f', x: -9, y: -6, lw: 4.6 }); p.path('M-47 -52l16 -2M-44 -36l12 -1M34 -34l11 -2M38 -66l12 -1M-36 -97l4 12', null, 3, '#8f927f');
      if (v > 0) {
        // หน้าวิหาร: จั่ว เสา ซุ้มประตูที่มีหัวใจแก้วอยู่ข้างใน
        p.cel('M-29 -73L4 -96L37 -73L37 -67L-29 -67Z', '#dcdcc8', { dark: '#a9ab95', x: -4, y: -3, lw: 4 }).path('M-14 -73L4 -86L22 -73Z', '#a9ab95', 2.8); p.path('M-24 -67L32 -67L32 -22L-24 -22Z', '#4b5148', 3.6);
        soft(p, 0.35 + 0.4 * beat + 0.2 * P.angry, () => p.ell(4, -43, 24, 23, GEM, 0)); p.at(4, -43, 1 + 0.14 * beat + 0.12 * P.angry + 0.12 * low, q => { q.cel('M0 16Q-20 2 -17 -8Q-12 -18 0 -9Q12 -18 17 -8Q20 2 0 16Z', mixHex(GEM, '#ffffff', Math.round((beat * 0.4 + P.angry * 0.3) * 10) / 10), { dark: low > 0.5 ? '#6fbf2a' : '#1f9a5e', x: -4, y: -3, lw: 4 }).path('M-10 -8L-2 -2L0 12M10 -9L2 -2', null, 2.4, low > 0.5 ? '#eaffb0' : '#a8ffd0').path('M-11 -7Q-9 -11 -5 -10', null, 3.4, '#ffffff'); });
        for (const x of [-22, 24]) { p.cel(`M${x} -66L${x + 9} -66L${x + 8} -22L${x + 1} -22Z`, '#dcdcc8', { dark: '#a9ab95', x: -3, y: 0, lw: 3.4 }).path(`M${x - 3} -65l15 0M${x - 3} -23l15 0`, null, 5.5).path(`M${x - 3} -65l15 0M${x - 3} -23l15 0`, null, 2.4, '#dcdcc8'); }
        if (low > 0.3) p.path('M-46 -76l10 8l-4 10l9 7M46 -72l-7 9l5 8M-20 -96l5 9l-6 6', null, 6.5).path('M-46 -76l10 8l-4 10l9 7M46 -72l-7 9l5 8M-20 -96l5 9l-6 6', null, 3, GEM);
        roots(p, ['M-46 -94Q-54 -58 -34 -44Q-22 -30 -38 -14', 'M47 -92Q54 -64 40 -48Q30 -30 42 -14', 'M-40 -24Q-14 -10 4 -18Q24 -8 44 -26'], 9); p.path('M-45 -66q-10 -3 -12 -11q9 0 12 11zM46 -60q11 -1 15 -9q-10 -3 -15 9z', LEAF, 2.8);
      } else p.path('M-20 -90l0 60M16 -90l0 60', null, 3, '#8f927f');
    },
    head: (p, v, P) => {
      const t = clock(p), low = lowOf(P), G1 = mixHex(LEAF, '#ff8a3c', Math.round(low * 8) / 10), G2 = mixHex(LEAF2, '#c2442e', Math.round(low * 8) / 10), sway = 0.03 * S(t * 1.5), GLOW = low > 0.5 ? mixHex('#d8ff5a', '#ffffff', 0.4 * (0.5 + 0.5 * S(t * 8))) : P.angry > 0.4 ? '#eaff9a' : '#7df0a0';
      const leaves = (L) => { for (const [x, y, r, c] of L) p.cel(`M${x - r} ${y + r * 0.3}Q${x - r * 1.3} ${y - r * 0.5} ${x - r * 0.6} ${y - r * 0.7}Q${x - r * 0.3} ${y - r * 1.35} ${x + r * 0.25} ${y - r}Q${x + r * 0.95} ${y - r * 1.1} ${x + r} ${y - r * 0.35}Q${x + r * 1.4} ${y + r * 0.2} ${x + r * 0.75} ${y + r * 0.55}Q${x + r * 0.2} ${y + r * 1.05} ${x - r * 0.3} ${y + r * 0.65}Q${x - r * 0.8} ${y + r * 0.9} ${x - r} ${y + r * 0.3}Z`, c, { dark: mixHex(c, '#2a4a4a', 0.4), x: -5, y: -5, lw: 4.2 }); };
      p.at(0, -34, 1, q => leaves([[-27, 4, 15, G2], [28, 3, 15, G2]]), sway);
      if (v > 0) for (const [x, L] of [[-24, 32], [-16, 25], [18, 23], [26, 31]]) { const w = 3.5 * S(t * 1.7 + x) - P.lean * 26; two(p, `M${x} -2Q${(x + w * 0.4).toFixed(1)} ${L * 0.5} ${(x + w).toFixed(1)} ${L}`, 3.2, R1); }
      p.cel('M-27 4L-29 -18Q-24 -38 2 -39Q28 -38 31 -17L27 5Q20 16 4 17Q-18 15 -27 4Z', R1, { dark: R2, x: -6, y: -5, lw: 4.6 });
      if (v > 0) { p.path('M-22 -4q4 8 2 14M25 -2q-3 7 -1 12M-20 -26q6 -5 12 -5', null, 3, R2); for (const e of [-1, 1]) p.ell(6 + e * 12, -13, 9.5, 8.5, '#2f2230', 0); eyes(p, 6, -13, 12, 1.250, P, { glow: P.dead ? '#8f927f' : GLOW, lid: R1 }); if (!P.dead) p.path(`M-14 ${-25 - P.angry * 2}L3 ${-20 + low * 2}M28 ${-25 - P.angry * 2}L10 ${-20 + low * 2}`, null, 9.5).path(`M-14 ${-25 - P.angry * 2}L3 ${-20 + low * 2}M28 ${-25 - P.angry * 2}L10 ${-20 + low * 2}`, null, 4.6, R3); p.cel('M1 -10L11 -10L14 0L-1 0Z', R3, { x: -2, lw: 3.2 }); const m = Math.max(P.mouth, low * 0.35); p.path(`M-9 5L0 ${4 - m}L8 ${6 - m}L20 4L16 ${8 + 7 * m}L6 ${9 + 9 * m}L-6 ${8 + 7 * m}Z`, m > 0.2 ? mixHex('#2f2230', GLOW, 0.35) : '#2f2230', 3); p.path(`M1 ${5 - m}l3 5l3 -5M10 ${5.5 - m}l3 4l3 -4`, '#fff6dc', 2.2); } else p.path('M-14 -20q6 8 0 18M12 -20q-4 10 2 18M-2 -24l2 12', null, 3, R2);
      p.at(0, -34, 1, q => { leaves([[-15, -6, 18, G1], [17, -7, 18, G1], [1, -17, 19, mixHex(G1, '#ffffff', 0.14)]]); flower(q, -20, -4, 9, ORCHID, 0.2); flower(q, 12, -2, 7.5, '#e39af0', 0.8); flower(q, 6, -26, 7, ORCHID, 0.5); q.path('M-6 -20l4 -4l4 4M18 -10l4 -4l4 4', null, 2.6, mixHex(G1, '#ffffff', 0.5)); }, sway);
      if (low > 0.5) for (let i = 0; i < 4; i++) { const k = (t * 0.4 + i / 4) % 1, x = -34 + i * 24 + S(k * 8 + i) * 9; soft(p, 1.6 * (1 - k), () => p.at(x, -44 + k * 92, 1, q => q.path('M-6 0Q0 -7 7 0Q0 6 -6 0Z', i % 2 ? '#ff9a4a' : '#e8603a', 2.2), k * 7 + i)); }
    },
    fist: (p, P, v) => { p.cel('M-15 -10L-4 -17L11 -14L17 -3L12 12L4 9L0 17L-5 10L-13 13L-17 2Z', R1, { dark: R2, x: -4, y: -3, lw: 4 }); },
    wpn: (p, P, v) => {                                                                        // แขนเสาหิน
      p.cel('M-13 6L-13 -46L13 -46L13 6Z', hot('#dcdcc8', P, 0.5), { dark: '#a0a38e', x: -7, y: 0, lw: 4.4 }).path('M-5 0L-5 -40M4 0L4 -40', null, 3, '#a9ab95'); p.cel('M-19 -60L19 -60L15 -45L-15 -45Z', hot('#e8e8d6', P, 0.6), { dark: '#a0a38e', x: -5, y: -2, lw: 4.2 }); p.path('M-20 -61L20 -61', null, 10).path('M-20 -61L20 -61', null, 5.4, hot('#e8e8d6', P, 0.6)); p.cel('M-17 8L17 8L14 -4L-14 -4Z', '#c3c5b0', { x: -4, lw: 4 }); roots(p, ['M-15 2Q14 -8 -4 -22Q-18 -30 12 -40'], 6.5); p.path('M10 -30q10 -4 14 3q-8 5 -14 -3z', LEAF, 2.8); p.path('M-12 -52l6 5l-2 4', null, 2.6, '#8f927f').mark('tip', 0, -64); } });
  def('โกเลมรากไทรพันปี', { w: 78, h: 152, gait: 'heavy', walk: 1.25, idle: 2.8, melee: 'z09_sweep', die: 'crumble', glow: '#4fe08a', bits: R1, rest: { hF: [12, 22], hB: [-10, 28], wr: 2.75 }, moves: { slam: 'z09_pillar', summon: 'z09_call' }, colors: { slam: '#d8d6b0', burrow: '#b58a5c', summon: '#a8f07a' },
    draw: live([-130, -235, 185, 55], (p, P, v) => {
      if (P.style === 'burrow' && P.wr !== undefined) P = Object.assign({}, P, { wr: Math.max(P.wr, -0.2) });
      golem(p, P, v); const t = clock(p), low = lowOf(P), jolt = (P.hit || 0) * -8;
      // รังนกบนไหล่ซ้าย เอียงตามตัว
      p.at(0, -31, 1, q => q.at(-49, -68 + jolt, 1, r => { chick(r, -11, -7, 1.1, t, low, 0); chick(r, 9, -5, 1.1, t, low, 1.6); r.cel('M-23 -8Q0 2 23 -8Q22 11 8 14L-8 14Q-22 11 -23 -8Z', '#d9ab62', { dark: '#a5763a', x: -4, y: -3, lw: 4 }).path('M-20 -2l12 6M-6 0l14 5M8 2l12 -5M-14 8l12 2M4 9l12 -3M-24 -9l-6 -4M23 -8l7 -5M-20 5l-6 2', null, 2.8, '#8f6230'); }), P.lean);
    }) });
})(typeof self !== 'undefined' ? self : globalThis);

// กรอบภาพ สร้างโดย set3/tools/boxes.js ห้ามแก้มือ
(function (A) { Object.assign(A.BOXES = A.BOXES || {}, {
  "ลิงขว้างทุเรียน": {"idle|":[-49,-96,45,10],"walk|":[-49,-96,52,10],"hurt|":[-51,-96,45,10],"die|":[-49,-103,45,10],"wind|z09_lob":[-51,-121,45,10],"strike|z09_lob":[-51,-121,67,10],"recover|z09_lob":[-49,-96,67,10]},
  "หม้อข้าวหม้อแกงกลืนคน": {"idle|":[-79,-114,77,11],"walk|":[-79,-114,77,11],"hurt|":[-79,-111,79,11],"die|":[-79,-111,74,11],"wind|z09_gulp":[-79,-137,74,11],"strike|z09_gulp":[-79,-137,74,11],"recover|z09_gulp":[-79,-110,74,11],"wind|z09_spill":[-80,-123,80,11],"strike|z09_spill":[-79,-137,80,11],"recover|z09_spill":[-80,-137,80,11]},
  "นกเงือกหน้ากากไม้": {"idle|":[-75,-110,74,14],"walk|":[-71,-111,77,12],"hurt|":[-69,-102,75,14],"die|":[-56,-110,75,14],"wind|bite":[-69,-102,76,14],"strike|bite":[-69,-102,76,14],"recover|bite":[-69,-102,73,14],"wind|z09_screech":[-75,-102,76,14],"strike|z09_screech":[-75,-120,76,14],"recover|z09_screech":[-75,-120,75,14]},
  "เสือดาวเถาวัลย์": {"idle|":[-103,-129,83,10],"walk|":[-103,-129,84,10],"hurt|":[-88,-131,82,10],"die|":[-88,-135,90,10],"wind|z09_claw":[-88,-131,83,10],"strike|z09_claw":[-88,-131,84,10],"recover|z09_claw":[-88,-131,84,10],"wind|jump":[-88,-129,84,10],"strike|jump":[-88,-130,86,10],"recover|jump":[-88,-130,86,10],"wind|hollow":[-88,-131,82,12],"strike|hollow":[-88,-131,86,12],"recover|hollow":[-88,-130,86,10]}
}); })((typeof self !== 'undefined' ? self : globalThis).AldriaMobs);
