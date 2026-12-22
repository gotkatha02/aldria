// art_z03.js — มอนโซน 3 ชายฝั่งเปลือกหอย   ท่าเฉพาะตัวอยู่ใน STYLES ขึ้นต้น z3_   v = 1 เห็นหน้า, -1 เห็นหลัง  หันขวา เท้าอยู่ 0,0
(function (root) {
  const A = root.AldriaMobs, { def, eyes, mouth, dark, lite, LINE, STYLES } = A, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;
  const cl = (x, a, b) => Math.max(a === undefined ? 0 : a, Math.min(b === undefined ? 1 : b, x)), mix = (a, b, k) => a + (b - a) * k;
  const rope = (p, d, w, c) => p.path(d, null, w + 4.6).path(d, null, w, c);
  const hi = (p, d, w, c) => p.halo ? p : p.path(d, null, w, c);
  const fade = (p, a, fn) => { const g = p.g, o = g.globalAlpha; g.globalAlpha = o * Math.max(0, a); fn(p); g.globalAlpha = o; };
  const now = () => A.CLOCK !== undefined ? A.CLOCK : (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
  const GOLD = '#ffc93c', SHELL = '#fff4e4';
  // ปืนใหญ่ของกัปตันเต่า: ยิงพร้อมกันสามกระบอก และยิงโด่งหนึ่งนัด
  const puff = (p, x, y, r, c) => p.dot(x, y, r, c, 3);
  A.FX.HIT.z3_fire = (p, f, t, m, c) => { for (const [h, dx, dy] of [[m.tip, 1, 0.05], [m.hand, 0.5, 0.8], [m.tipB, -1, 0.1]]) if (h && f < 0.85) { const k = f / 0.85, [x, y] = h; fade(p, 1 - k, () => { for (let i = 0; i < 5; i++) puff(p, x + dx * (10 + 46 * k * (0.4 + i * 0.16)) + sin(i * 2.4) * 11 * k, y + dy * (10 + 40 * k) + cos(i * 2.4) * 13 * k, 7 + 9 * k + (i % 2) * 3, i % 2 ? '#ffffff' : '#e6dce8'); }); if (k < 0.35) { const s = 1 - k / 0.35, q = []; for (let i = 0; i < 12; i++) { const a = i * TAU / 12, r = (i % 2 ? 11 : 27) * (0.5 + s * 0.5); q.push([x + dx * 14 + cos(a) * r, y + dy * 14 + sin(a) * r]); } p.poly(q, c, 3.4).dot(x + dx * 14, y + dy * 14, 8 * s, '#ffffff', 0); } } };
  A.FX.HIT.z3_lob = (p, f, t, m, c) => { const [x, y] = m.tip || m.top, k = f; if (k < 0.8) p.at(x + 74 * k, y - 80 * Math.sin(k * 2.6), 1 - 0.25 * k, q => { q.ball(0, 0, 11, 11, '#4b4660', 3.6); hi(q, 'M-5 -4Q-3 -7 1 -7', 3, '#9d96b8'); rope(q, 'M4 -10Q8 -18 14 -15', 2.6, '#e8d3a0'); q.dot(15, -15, 4 + sin(t * 40), '#ffe27a', 2.2); }, k * 7); if (f < 0.6) fade(p, 1 - f / 0.6, () => { for (let i = 0; i < 5; i++) puff(p, x + sin(i * 2.4) * 22 * f + 4, y - 4 + cos(i * 2.4) * 18 * f, 7 + 14 * f, i % 2 ? '#ffffff' : '#e6dce8'); }); };

  // ============================================================ ปูหีบสมบัติ
  const CR = '#f0683f', CR2 = '#b03c30', WOOD = '#a8683a', WOOD2 = '#6f3f28', IRON = '#e9b43c';
  STYLES.z3_shut = { w: { lid: -0.88, tuck: 1, sy: 0.94, sx: 1.05 }, h: { lid: -0.4, tuck: 0.3, dx: 18, rot: 0.1, sy: 1.04, hF: [24, -6] }, fw: 'guard', fa: 'quake', atk: 0.65 };
  STYLES.z3_snip = { w: { hF: [-2, -34], grip: 1, dx: -8, lean: -0.1, lid: 0.12 }, h: { hF: [27, 0], grip: -0.2, dx: 13, lean: 0.14, sx: 1.04 }, fa: 'arc', atk: 0.45 };
  def('ปูหีบสมบัติ', { w: 46, h: 84, gait: 'crab', walk: 0.62, idle: 1.9, melee: 'z3_snip', die: 'crumble', bits: GOLD, rest: { lid: 0, tuck: 0, grip: 0.35, hF: [8, 4], hB: [-4, 8] }, moves: { shield: 'z3_shut' },
    draw(p, P, v) {
      const a = P.step * TAU, s = P.stride, L = cl(1 + P.lid + (P.stride < 0.5 ? 0.03 * P.flap : 0), 0, 1.2), T = P.tuck, bob = s > 0.5 ? Math.abs(sin(a)) * 3 : 0, sway = s > 0.5 ? 0.05 * sin(a) : 0;
      const legs = side => { for (const e of [-1, 1]) for (let i = 0; i < 2; i++) { const ph = a + i * 2.6 + (e > 0 ? 0 : 3.1) + side, x0 = e * (17 + i * 5), fx = e * mix(30 + i * 13, 22 + i * 8, T) + sin(ph) * 7 * s, fy = (side ? -6 : 1) - Math.max(0, cos(ph)) * 7 * s; p.limb(x0, -15, e * mix(34 + i * 13, 26 + i * 6, T), mix(-25 + i * 6, -16, T), fx, fy, 5, side ? CR2 : CR); } };
      const claw = (e) => { const h = e > 0 ? P.hF : P.hB, big = e > 0 ? 1.28 : 0.72, x0 = e * 26, y0 = -25, x1 = x0 + e * mix(17, 6, T) + h[0], y1 = y0 + mix(h[1], 12, T) + (e > 0 ? -2 : 4), g = 0.12 + 0.55 * cl(P.grip) + (P.stride < 0.5 && !P.angry ? 0.12 * Math.max(0, P.flap) : 0); p.limb(x0, y0, (x0 + x1) / 2 + e * 7, Math.max(y0, y1) + 4, x1, y1, 7, e > 0 ? CR : CR2); p.at(x1, y1, [e > 0 ? big : -big, big], q => { q.at(3, 0, 1, u => u.cel('M-2 3C-2 14 14 19 27 9C22 10 15 7 12 2Z', CR, { x: -2, y: -2, dark: CR2 }), g * 0.7); q.at(3, 0, 1, u => { u.cel('M-5 5C-13 -7 -4 -22 12 -20C25 -18 31 -8 31 1C25 -3 19 -4 13 2C8 8 0 9 -5 5Z', CR, { x: -3, y: -3, dark: CR2 }); hi(u, 'M-2 -8Q3 -16 12 -15', 3.6, '#ffb48f'); u.path('M17 -2l2 4l3 -5M23 -3l2 3l2 -3', '#fff4e4', 2.2); }, -g); q.mark(e > 0 ? 'tip' : 'tipB', 26, -2); }, e > 0 ? -0.35 - h[1] * -0.012 : -0.1); };
      legs(1); if (v < 0) { claw(1); claw(-1); }
      p.at(0, -11 - bob, 1, q => {
        const lidUp = () => { if (L < 0.4) return; const k = cl(L, 0, 1.15), H = 40 * k; q.cel(`M-33 -30L-33 ${-30 - H * 0.55}Q-32 ${-30 - H} 0 ${-31 - H}Q32 ${-30 - H} 33 ${-30 - H * 0.55}L33 -30Z`, WOOD, { x: -5, y: -3, dark: WOOD2 }); if (v > 0) q.path(`M-26 -28L-26 ${-30 - H * 0.52}Q-25 ${-30 - H * 0.84} 0 ${-30 - H * 0.85}Q25 ${-30 - H * 0.84} 26 ${-30 - H * 0.52}L26 -28Z`, '#8d2f4a', 3).path(`M-15 -28L-15 ${-28 - H * 0.76}M15 -28L15 ${-28 - H * 0.76}`, null, 2.4, '#b5506a'); else { for (const x of [-18, 18]) q.path(`M${x - 4} -30L${x - 4} ${-28 - H * 0.93}L${x + 4} ${-28 - H * 0.93}L${x + 4} -30Z`, IRON, 3); q.path(`M-32 ${-32 - H * 0.36}Q0 ${-26 - H * 0.36} 32 ${-32 - H * 0.36}`, null, 2.6, WOOD2); } };
        const stalks = () => { const pk = L < 0.4; if (v < 0 && pk) return; const y = pk ? -37 : (v < 0 ? -47 : -30) - 25 * cl(L) - (P.angry > 0.4 ? 5 : 0); for (const e of [-1, 1]) { const x = e * 9 + (pk ? -4 : 5) + (pk ? 0 : 1.6 * sin(a + e)); if (!pk) q.limb(e * 6 + 3, -28, e * 7 + 4, -40, x, y + 4, 5, CR); } if (v > 0) eyes(q, pk ? -4 : 5, y, 9, pk ? 1.02 : 1.34, P, { c: '#fff8e0' }); else for (const e of [-1, 1]) q.ball(e * 9 + 5, y, 8, 8.4, CR, 3.2); };
        if (v < 0 && L >= 0.4) stalks(); else lidUp(); if (v > 0 && L >= 0.4) { q.ell(0, -29, 33, 9, '#3c2030', 4); if (!q.halo) { for (const [x, y] of [[-20, -31], [-10, -34], [18, -33], [24, -29], [-24, -27], [0, -30], [10, -29], [-13, -27]]) q.ell(x, y, 7, 4.4, GOLD, 2.6).ell(x - 1, y - 0.8, 3.4, 1.8, '#fff0a8', 0); } q.at(-17, -37, 1, r => { r.dot(0, -2, 5.6, '#7fe0ff', 2.8); hi(r, 'M-2 -4l2 -1.4', 2.2, '#ffffff'); }); }
        if (v > 0 && L >= 0.4) stalks();
        q.cel('M-34 -29L34 -29L31 8Q0 15 -31 8Z', WOOD, { x: -6, y: -1, dark: WOOD2 }); if (!q.halo) q.path('M-32.6 -16Q0 -10 32.6 -16M-31.6 -3Q0 4 31.6 -3', null, 2.6, WOOD2); hi(q, 'M-28 -23Q-16 -21 -8 -20.6M-27 -10l9 1.4', 3, '#cf8d55');
        for (const x of [-22, 22]) q.path(`M${x - 4.5} -28.6L${x - 4.5} ${11}L${x + 4.5} ${11}L${x + 4.5} -28.6Z`, IRON, 3.2).dot(x, -21, 1.6, WOOD2, 0).dot(x, 4, 1.6, WOOD2, 0); q.path('M-34 -29Q0 -22 34 -29', null, 8.6).path('M-34 -29Q0 -22 34 -29', null, 4, IRON);
        if (v > 0) { q.cel('M-8 -27L8 -27L8 -14Q0 -7 -8 -14Z', IRON, { x: -2, y: -2, lw: 3.4, dark: '#b5782a' }); q.dot(0, -19.6, 2.6, LINE, 0).path('M0 -19L0 -13.6', null, 3.4); }
        q.at(-26, 6, 1, r => { r.cel('M-7 0Q-7 -10 0 -10Q7 -10 7 0Z', SHELL, { x: -2, y: -2, lw: 3, dark: '#e8b8a8' }); r.path('M-3 -1L-1.6 -8M3 -1L1.6 -8', null, 2, '#e8a090'); });
        if (v < 0) lidUp();
        if (L < 0.4) { q.path('M-32 -30Q0 -23 32 -30L32 -46Q0 -42 -32 -46Z', '#2c1626', 3); stalks(); const y = -43 - L * 12; q.at(0, y, 1, r => { r.cel('M-34 0Q-34 -22 0 -23Q34 -22 34 0Q0 7 -34 0Z', WOOD, { x: -5, y: -4, dark: WOOD2 }); hi(r, 'M-27 -7Q-22 -16 -8 -17.6', 3.4, '#cf8d55'); for (const x of [-22, 22]) r.path(`M${x - 4.5} 1.6L${x - 4.5} ${-18.6 + (x > 0 ? 1.4 : -0)}Q${x} -21 ${x + 4.5} ${-18.4}L${x + 4.5} 1.6Z`, IRON, 3.2); r.path('M-34 0Q0 7 34 0', null, 7.6).path('M-34 0Q0 7 34 0', null, 3.2, IRON); }, P.angry > 0.6 ? 0.02 * P.flap : 0); }
        if (P.angry > 0.3 && L > 0.9 && !q.halo) for (const [x, y] of [[-16, -52], [27, -46]]) q.ell(x, y, 5.6, 5, GOLD, 2.6).ell(x, y, 2.4, 2.4, '#fff0a8', 0);
        q.mark('mouth', 12, -36).mark('top', 0, -76);
      }, sway + P.lean * 0.5);
      if (v > 0) claw(-1); legs(0); if (v > 0) claw(1);
    } });

  // ============================================================ นางนวลโจรสลัด
  STYLES.z3_dive = { w: { rot: -0.42, z: 30, flap: 1, mouth: 0.4, dx: -14, loot: 0 }, h: { rot: 0.52, z: -18, dx: 26, flap: -0.6, mouth: 1, sx: 1.06, loot: 1 }, fw: 'dive', fa: 'arc', atk: 0.75 };
  STYLES.z3_stab = { w: { rot: -0.25, dx: -10, flap: 0.8, head: -0.3 }, h: { rot: 0.18, dx: 18, flap: -0.5, head: 0.35 }, fa: 'stab', atk: 0.42 };
  def('นางนวลโจรสลัด', { w: 38, h: 68, fly: 32, gait: 'float', idle: 0.9, walk: 0.62, melee: 'z3_stab', die: 'drop', bits: '#ffffff', rest: { loot: 0 }, moves: { swoop: 'z3_dive' },
    draw(p, P, v) {
      const f = P.flap, W = '#ffffff', W2 = '#c3cbe0', G = '#8fa0bd', a = P.step * TAU, bob = 1.5 * sin(a + 1);
      const wing = far => p.at(far ? 1 : -9, -38 + bob, 1, q => { q.cel('M8 4C-2 -10 -22 -22 -46 -20C-54 -18 -57 -12 -52 -9C-56 -5 -52 0 -46 0C-46 6 -38 9 -32 7C-22 16 0 16 8 4Z', far ? dark(G, 0.2) : G, { x: -2, y: -5, dark: '#5f6f90' }); if (!q.halo) q.path('M-46 -20C-54 -18 -57 -12 -52 -9C-56 -5 -52 0 -46 0C-42 -5 -41 -14 -46 -20Z', '#3f4560', 3); hi(q, 'M-34 -12Q-18 -12 -4 -1', 3, '#cdd8ee'); }, far ? 1.35 + f * 0.62 : 0.28 - f * 0.72);
      const foot = (x) => { rope(p, `M${x} -13l${-2 - f} 9`, 3.4, '#ff9a3c'); p.at(x - 2 - f, -3, 1, q => q.path('M-2 -2L-8 6L-2 4L2 7L4 3L9 3Z', '#ff9a3c', 3), P.loot > 0.3 ? 0.5 : 0.25); };
      wing(true);
      if (v > 0) p.cel('M-20 -30L-46 -36L-40 -28L-47 -22L-22 -20Z', W2, { x: -2, y: -3 });
      if (P.loot > 0.3) p.at(4, 5, 1, q => { q.cel('M-15 -5Q-15 -13 0 -13Q15 -13 15 -5Z', '#e8a34e', { x: -3, y: -2, lw: 3.4 }); q.path('M-16 -4Q-10 0 -5 -3Q0 1 6 -3Q11 0 16 -4', null, 5.4, '#7fc24a'); q.path('M-14 -1L14 -1L13 3L-13 3Z', '#ff7a5c', 2.6); q.cel('M-15 3L15 3Q14 10 0 10Q-14 10 -15 3Z', '#e8a34e', { x: -3, y: -2, lw: 3.4 }); if (!q.halo) for (const x of [-6, 1, 7]) q.dot(x, -9, 1.2, '#fff4d0', 0); }, 0.12 * f); foot(-6); foot(7);
      p.cel(`M-26 ${-28 + bob}C-26 -50 -8 -52 6 -50C22 -48 28 -36 26 ${-26 + bob}C24 -12 6 -8 -6 -10C-18 -11 -26 -18 -26 ${-28 + bob}Z`, W, { x: -5, y: -5, dark: W2 });
      if (v < 0) p.cel('M-14 -22L-40 -22L-33 -15L-39 -7L-10 -12Z', W2, { x: -2, y: -3 });
      p.at(15, -48 + bob, 1, q => {
        const beak = () => { const m = P.mouth * (P.style === 'z3_dive' ? 1 : 0.3);
          // มีดส้อมไขว้แทนดาบ
          if (P.loot < 0.6) { q.at(27, 4, 1, r => { r.at(0, 0, 1, u => { u.path('M0 14L0 -10', null, 6.4).path('M0 14L0 -10', null, 2.8, '#dfe5f2'); u.path('M-5 -23L-5 -13Q0 -7 5 -13L5 -23M0 -23L0 -11', null, 5.6).path('M-5 -23L-5 -13Q0 -7 5 -13L5 -23M0 -23L0 -11', null, 2.2, '#dfe5f2'); }, 0.85); r.at(0, 0, 1, u => { u.path('M0 14L0 -10', null, 6.4).path('M0 14L0 -10', null, 2.8, '#dfe5f2'); u.ell(0, -17, 5.6, 8, '#dfe5f2', 3); hi(u, 'M-2 -20l0 5', 2, '#ffffff'); u.mark('tip', 6, -22); }, 2.0); }); } else q.mark('tip', 30, 6);
          q.path(`M9 2L30 ${5 + 9 * m}L8 11Z`, '#e07a22', 3.4).cel(`M8 -7Q24 -8 33 ${2 - 4 * m}Q35 9 31 ${10 - 5 * m}Q28 5 9 5Z`, '#ffb52e', { x: -2, y: -2, lw: 3.6, dark: '#e07a22' }); q.path('M17 -2l4 0', null, 2.4, '#a5561a'); };
        if (v < 0) beak(); q.ball(0, 0, 17, 16.5, W);
        if (v > 0) {
          beak(); q.path('M-14 -10L2 -1', null, 3.4); q.path('M-8 -6Q1 -10 5 -3Q4 6 -3 5Q-10 3 -8 -6Z', '#3a2f45', 3); hi(q, 'M-5 -3Q-2 -5 1 -4', 2, '#7a6c8c');
          const ex = 10, ey = -4; if (P.dead || P.hurt) q.path(`M${ex - 4} ${ey - 4}l8 8M${ex + 4} ${ey - 4}l-8 8`, null, 3); else if (P.eye < 0.5) q.path(`M${ex - 5} ${ey}q5 4 10 0`, null, 3); else { q.ell(ex, ey, 6, 7, '#ffffff', 2.8).dot(ex + 2, ey + 0.6, 2.8, LINE, 0); if (P.angry > 0.4) q.path(`M${ex - 8} ${ey - 5}L${ex + 7} ${ey - 10}`, null, 4.4); else if (!q.halo) q.path(`M${ex - 6.4} ${ey - 2.6}L${ex + 6.4} ${ey - 4.4}`, null, 3.4); }
        }
        // ผ้าโพกหัว
        q.at(-13, -9, 1, r => { r.cel(`M2 0Q-10 -4 ${-20 - 3 * f} ${-1 + 4 * f}L${-16 - 3 * f} ${5 + 4 * f}Q-8 3 2 3Z`, '#e2483f', { x: -1, y: -2, lw: 3.4 }); r.cel(`M2 1Q-6 6 ${-14 - 2 * f} ${14 + 3 * f}L${-7 - 2 * f} ${16 + 2 * f}Q-1 9 4 4Z`, '#e2483f', { x: -1, y: -2, lw: 3.4 }); r.dot(1, 1, 4, '#b52f35', 3); });
        q.cel('M-17 -6C-17 -22 -5 -25 3 -23C13 -22 18 -15 17 -10Q0 -15 -17 -6Z', '#e2483f', { x: -3, y: -3, dark: '#a82c38' }); if (!q.halo) for (const [x, y] of [[-8, -14], [1, -18], [9, -16]]) q.dot(x, y, 2.1, '#fff1e0', 0);
        q.mark('mouth', 30, 4).mark('top', 0, -36);
      }, P.head * 0.7);
      wing(false);
    } });

  // ============================================================ เม่นทะเลกลิ้งชายหาด
  const spine = (n, r0, r1, wd, from, off) => { let d = ''; for (let i = 0; i < n; i++) { const a = (i + (off || 0)) / n * TAU, L = r1 * (i % 2 ? 0.9 : 1), k = (L - from) / (L - r0), b = wd * k, c = cos(a), s = sin(a), F = x => x.toFixed(1); d += `M${F(c * from - s * b)} ${F(s * from + c * b)}L${F(c * L)} ${F(s * L)}L${F(c * from + s * b)} ${F(s * from - c * b)}Z`; } return d; };
  const SP = spine(16, 12, 30, 4.6, 12), SPT = spine(16, 12, 30, 4.6, 22), SX = spine(16, 12, 37, 4.8, 12), SXT = spine(16, 12, 37, 4.8, 28), SF = spine(9, 5, 20, 3.4, 6, 0.4);
  STYLES.z3_roll = { w: { roll: -2, dx: -13, bris: 1, sy: 0.95, sx: 1.05, mouth: 0.5 }, h: { roll: -1, dx: 15, bris: 0.6, blur: 1, sx: 1.08, mouth: 1 }, fw: 'dust', fa: 'dash', atk: 0.7, run: 1 };
  STYLES.z3_prick = { w: { roll: -0.16, dx: -7, sx: 0.88, sy: 0.88 }, h: { roll: 0.14, dx: 14, z: 6, bris: 1.2, sx: 1.08, sy: 1.08, mouth: 1 }, fa: 'arc' };
  def('เม่นทะเลกลิ้งชายหาด', { w: 25, h: 54, gait: 'roll', walk: 0.86, idle: 1.4, melee: 'z3_prick', die: 'burst', bits: '#7a52b8', rest: { roll: 0, bris: 0, blur: 0 }, moves: { charge: 'z3_roll' },
    draw(p, P, v) {
      const C = '#5a3aa0', C2 = '#382266', C3 = '#8a66d6', mv = P.stride > 0.5 && !P.angry, r = (mv ? P.step : 0) * TAU + P.roll * TAU + (!mv && !P.angry ? 0.12 * P.flap : 0), bob = mv ? Math.abs(sin(P.step * TAU)) * 3 : 0, big = P.bris > 0.35;
      p.at(0, -27 - bob, 1, q => {
        q.at(0, 0, 1, w => {
          w.path(big ? SX : SP, C, 4); if (!w.halo) w.path(big ? SXT : SPT, SHELL, 0);
          // ลูกชิ้นที่ไหนไม่รู้เสียบติดหนามมาด้วย
          w.at(0, 0, 1, u => { const k = big ? 26 : 20; u.ball(k, 0, 5.6, 5.2, '#ffd9a0', 3).ball(k + 9, 0, 4.8, 4.6, '#ffd9a0', 3); hi(u, `M${k - 2} -2l3 0`, 2, '#ffffff'); }, -TAU / 16 * 3);
          w.ball(0, 0, 17, 16.5, C); if (!w.halo) w.path(SF, C2, 0);
        }, r);
        hi(q, 'M-11 -6Q-8 -12 -1 -13', 3.4, C3); if (P.blur > 0.3 && !q.halo) fade(q, 0.8 * P.blur, () => { for (const k of [0, 1, 2]) { q.g.beginPath(); q.g.arc(0, 0, 21 + k * 5, 2.2 + k * 0.9, 3.7 + k * 0.9); q.ink(null, null, 3.6, '#ffffff'); } });
        if (v > 0) q.at(0, 0, 1, w => {
          w.ell(2, 0, 14.6, 14, '#8b63d6', 0); eyes(w, 3.4, -4, 6.4, 1, P, { c: '#fff6d8', lid: '#8b63d6' }); const m = P.mouth; w.path(`M-7 4Q3 8 13 3.6Q${12} ${11 + 5 * m} 3 ${12 + 5 * m}Q-5 ${11 + 5 * m} -7 4Z`, '#7a2140', 3); w.path('M1.4 6.4l5.4 -.4l-.6 5.6l-4 .2z', '#ffffff', 2); if (!w.halo) w.ell(-8.6, 2, 2.8, 2, '#ff8fb0', 0);
        }, mv || P.roll < -0.4 ? r : r * 0.5);
        q.mark('mouth', 14, 6).mark('tip', 27, 0).mark('top', 0, -38);
      });
    } });

  // ============================================================ หมึกต้นหนเรือผี
  const SQ = '#d9669c', SQ2 = '#96396f', NAVY = '#36498a';
  STYLES.z3_ink = { w: { map: 1, puff: 1, lean: -0.1, sy: 1.04, spin: -0.4 }, h: { map: 1.05, puff: 0, lean: 0.14, dx: 6, mouth: 1, spin: 0.2, blot: 1 }, fw: 'orb', fa: 'spit', atk: 0.8 };
  STYLES.z3_reel = { w: { rch: -0.7, hF: [-8, -34], hB: [-20, -30], lean: -0.14, sy: 1.05, spin: -1 }, h: { rch: 1, lean: 0.18, dx: 8, mouth: 1, spin: 0.5 }, fw: 'strings', fa: 'threads', atk: 0.75 };
  STYLES.z3_squirt = { w: { puff: 1, lean: -0.12, dx: -6, spin: -0.4 }, h: { puff: 0, lean: 0.16, dx: 8, mouth: 1, spin: 0.3 }, fw: 'orb', fa: 'spit', atk: 0.5 };
  def('หมึกต้นหนเรือผี', { w: 56, h: 134, gait: 'tentacle', walk: 0.95, idle: 2.2, melee: 'z3_squirt', meleeColor: '#5b4bb0', die: 'splat', bits: SQ, rest: { map: 0, puff: 0, rch: 0, spin: 0, blot: 0 }, moves: { ink: 'z3_ink', thread: 'z3_reel' }, colors: { ink: '#5b4bb0', thread: '#ffb3d4' },
    draw(p, P, v) {
      const a = P.step * TAU, s = P.stride, R = P.rch, wa = (s > 0.5 ? a / 4 : 0.14 * P.flap) + P.spin * 3, wx = mix(37, 40, cl(R)), wy = -42 + P.lean * 8;
      // หนวดเดิน
      const tent = (i, side) => { const x0 = -20 + i * 13, ph = a + i * 1.9 + side * 3.1, sp = (i - 1.5) * 16 + side * 5, fx = x0 + sp * 0.8 + sin(ph) * 10 * s, up = Math.max(0, cos(ph)) * 8 * s, y = (side ? -7 : 1) - up, d = i < 2 ? -1 : 1; p.path(`M${x0} -40Q${x0 + sp * 0.2} ${-14 - up} ${fx} ${y}q${d * 8} ${4} ${d * 13} ${-4 + sin(ph) * 2}q${d * 2} -7 ${-d * 4} -6`, null, 14.4).path(`M${x0} -40Q${x0 + sp * 0.2} ${-14 - up} ${fx} ${y}q${d * 8} ${4} ${d * 13} ${-4 + sin(ph) * 2}q${d * 2} -7 ${-d * 4} -6`, null, 9, side ? SQ2 : SQ); if (!side && !p.halo) for (const k of [0.45, 0.68]) p.dot(x0 + sp * 0.4 * k + (fx - x0) * k * k * 0.7, -40 + (y + 40) * k, 2.1, '#ffd0e2', 0); };
      const wheel = () => p.at(wx, wy, 1, q => { if (v < 0) q.g.scale(0.86, 1); q.at(0, 0, 1, w => { for (let i = 0; i < 8; i++) w.at(0, 0, 1, u => { u.path('M0 0L0 -29', null, 8).path('M0 0L0 -29', null, 3.6, '#c78a4e').ell(0, -30, 3.6, 5.2, '#c78a4e', 3); }, i * TAU / 8); w.dot(0, 0, 20, null, 11.6).dot(0, 0, 20, null, 6, '#a5673a'); if (!w.halo) { w.g.beginPath(); w.g.arc(0, 0, 20.5, 3.4 - wa, 5.2 - wa); w.ink(null, null, 2.6, '#e0a868'); } w.dot(0, 0, 7, GOLD, 3.6).dot(-1.6, -1.6, 2.6, '#fff0b0', 0); }, wa); });
      // หนวดคู่หน้า จับพวงมาลัย หรือยืดออกไปดึงคน
      const grab = e => { const x0 = e > 0 ? 18 : 4, y0 = -56, t = wa * 1.0 + (e > 0 ? -0.35 : 2.4), gx = wx + cos(t) * 20, gy = wy + sin(t) * 20; let x1 = gx, y1 = gy; if (R > 0) { x1 = mix(gx, 76 + e * 5, R); y1 = mix(gy, -50 + e * -9, R); } else if (R < 0) { x1 = mix(gx, e > 0 ? 92 : -62, -R); y1 = mix(gy, -112, -R); } const cx = (x0 + x1) / 2 + e * (R < 0 ? 26 : 6), cy = Math.min(y0, y1) - 8 + (R > 0 ? 18 * R : 14 * (1 + R)); p.path(`M${x0} ${y0}Q${cx} ${cy + 16} ${x1} ${y1}`, null, 13.4).path(`M${x0} ${y0}Q${cx} ${cy + 16} ${x1} ${y1}`, null, 8, e > 0 ? SQ : SQ2); p.ell(x1, y1, 7.4, 6.2, e > 0 ? lite(SQ, 0.2) : SQ, 3.4, undefined, 0.4); if (!p.halo) p.dot(x1 - 1, y1 + 1, 2.2, '#ffd0e2', 0); if (e > 0) p.mark('hand', x1, y1); if (Math.abs(R) > 0.3) p.mark(e > 0 ? 'tip' : 'handB', x1, y1); };
      const chart = () => { const k = cl(P.map), x = mix(-46, 52, k), y = mix(-66 + 2 * P.flap, -78, k); p.path(`M-18 -52Q${mix(-40, 14, k)} ${mix(-38, -34, k)} ${x - 6} ${y + 14}`, null, 13).path(`M-18 -52Q${mix(-40, 14, k)} ${mix(-38, -34, k)} ${x - 6} ${y + 14}`, null, 7.8, SQ2); p.at(x, y, 1, q => { q.cel('M-20 -15Q-10 -20 0 -15Q10 -11 20 -16L18 14Q9 19 0 14Q-10 10 -18 15Z', '#f7e6b8', { x: -4, y: -3, dark: '#d3b480' }); if (!q.halo) { q.path('M-13 -7Q-6 -12 -1 -5Q3 2 -5 3Q-12 3 -9 9', null, 2.4, '#c9713a'); q.path('M7 1l7 7M14 1l-7 7', null, 3.6, '#e2483f'); q.path('M6 -9l7 2', null, 2.2, '#8fa0bd'); const bl = Math.max(P.blot, 0.35); q.ell(-7, 7, 8 * bl, 6 * bl, '#40337a', 0).dot(5, -4, 5.4 * P.blot, '#40337a', 0).dot(11, 6, 3.6 * P.blot, '#40337a', 0); } if (k < 0.5) { const d = (P.step * 2) % 1; q.path(`M-14 ${16 + d * 14}q3 4.6 0 6.6q-3 -2 0 -6.6z`, '#8fdcf5', 2); } q.ell(-6, 13, 6, 5, SQ, 3.2); }, mix(0.12 * P.flap - 0.12, 0.1, k)); };
      for (const i of [3, 2, 1, 0]) tent(i, 1); if (v > 0) { if (P.map < 0.5) chart(); grab(-1); } else { wheel(); grab(1); grab(-1); if (P.map > 0.5) chart(); }
      p.at(0, -46, 1, q => {
        const pf = 1 + 0.12 * P.puff, m = P.mouth;
        for (const e of [-1, 1]) q.at(e * 25, -48, [e, 1], r => r.cel('M-6 14C10 14 24 2 21 -13C10 -16 -4 -10 -8 0Z', SQ, { x: -2, y: -4, dark: SQ2 }), e * 0.14 * P.flap);
        q.at(0, 0, [pf, 1], r => { r.cel('M-29 -8C-36 -34 -30 -66 0 -72C30 -66 36 -34 31 -8C24 6 -20 7 -29 -8Z', SQ, { x: -7, y: -5, dark: SQ2 }); hi(r, 'M-24 -32Q-24 -50 -13 -59', 4.6, '#ffb3d0'); if (!r.halo) for (const [x, y, w] of v > 0 ? [[-20, -44, 4.6], [-12, -52, 3], [24, -44, 3.6]] : [[-14, -40, 5.6], [2, -50, 4.4], [14, -34, 5], [-4, -24, 3.6]]) r.ell(x, y, w, w * 0.8, SQ2, 0); });
        if (v > 0) {
          eyes(q, 7, -26, 13, 1.62, P, { c: '#fff7dc', lid: SQ }); if (P.puff > 0.2) { q.ball(-13, -9, 10 * P.puff, 8 * P.puff, lite(SQ, 0.25), 3.2); q.ball(27, -9, 9 * P.puff, 8 * P.puff, lite(SQ, 0.25), 3.2); } else if (!q.halo) q.ell(-14, -11, 5, 3.2, '#ff9fc0', 0).ell(28, -11, 4, 3, '#ff9fc0', 0);
          q.ell(8, -6, 6 + 1.4 * P.puff, 4.6 + 3.4 * m, lite(SQ, 0.3), 3.4).ell(8.6, -6, 3 + m, 2 + 2.4 * m, '#40264e', 0); if (P.map > 0.8 && P.blot > 0.3 && !q.halo) rope(q, 'M14 -6Q26 -12 34 -20', 5, '#40337a');
          // แว่นขยายข้างเดียว
          q.dot(20, -26, 12.4, null, 7.4).dot(20, -26, 12.4, null, 3.4, GOLD); q.path('M31 -21Q37 -10 31 2', null, 2.6, GOLD);
        }
        // หมวกต้นหน
        q.at(-1, -58, 1, h => { h.cel('M-31 1C-37 -18 -25 -30 0 -31C27 -31 39 -18 33 1Q0 -7 -31 1Z', '#fdf6ea', { x: -5, y: -4, dark: '#cfc3d6' }); h.cel('M-30 2Q0 -8 32 2L32 12Q0 2 -30 12Z', NAVY, { x: -4, y: -2, dark: '#232f63' }); h.path('M-30 9.4Q0 -0.6 32 9.4', null, 2.8, GOLD); if (v > 0) { h.cel('M-20 10Q8 0 37 11Q40 18 32 20Q8 8 -18 17Q-24 15 -20 10Z', '#2b2440', { x: -3, y: -2, lw: 3.8 }); hi(h, 'M-10 10.4Q6 6.6 20 9.6', 2.8, '#7c72a4'); h.at(3, -11, 1, r => { r.path('M0 -11L3 -3L11 0L3 3L0 11L-3 3L-11 0L-3 -3Z', GOLD, 3).dot(0, 0, 2.2, '#fff0b0', 0); }); } h.path('M-22 -14l5 6l-4 5', null, 2.6); h.at(24, -20, 1, r => r.cel('M-5 3Q-6 -6 0 -7Q6 -6 5 3Z', SHELL, { lw: 2.8, x: -1, y: -1 })); }, -0.08 + 0.02 * P.flap);
        if (v > 0) A.crack(q, 'M-24 -20l6 4l-2 6l7 4'); q.mark('mouth', 16, -6).mark('top', 0, -98); if (Math.abs(R) <= 0.3) q.mark('tip', P.map > 0.5 ? 50 : 18, P.map > 0.5 ? -34 : -6);
      }, P.lean + 0.03 * sin(a) * s);
      if (v > 0) { for (const i of [0, 3, 1, 2]) tent(i, 0); wheel(); grab(1); if (P.map >= 0.5) chart(); } else { for (const i of [0, 3, 1, 2]) tent(i, 0); if (P.map < 0.5) chart(); }
    } });

  // ============================================================ กัปตันเต่าเกาะปืนใหญ่ (เจ้าถิ่น วาดสด)
  const TU = '#7fb58a', TU2 = '#44785f', ROCK = '#8f7f9a', ROCK2 = '#5b4a6b', SAND = '#ffe7b0', GRASS = '#7cc24e', GUN = '#5a566e', GUN2 = '#35304a';
  STYLES.z3_broadside = { w: { aim: -0.12, fuse: 1, sy: 0.93, sx: 1.05, head: -0.2, mouth: 0.8 }, h: { aim: 0.06, kick: 1, fuse: 0, sy: 1.05, sx: 0.97, head: 0.1, mouth: 1, dx: -6 }, fw: 'aim', fa: 'z3_fire', atk: 0.8 };
  STYLES.z3_mortar = { w: { aim: -1, fuse: 1, sy: 0.92, sx: 1.05, head: -0.35, mouth: 0.4 }, h: { aim: -1, kick: 1, sy: 0.86, sx: 1.08, head: -0.2, mouth: 1 }, fw: 'fuse', fa: 'z3_lob', atk: 0.9 };
  STYLES.z3_hide = { w: { hide: 1, sy: 0.96, sx: 1.03 }, h: { hide: 0.75, dx: 20, sx: 1.06, rot: 0.05 }, fw: 'guard', fa: 'quake', atk: 0.8 };
  STYLES.z3_snap = { w: { ext: -0.7, dx: -9, rot: -0.05, mouth: 0.8, head: -0.25 }, h: { ext: 1, dx: 16, rot: 0.05, mouth: 1, head: 0.2 }, fa: 'bite', atk: 0.55 };
  def('กัปตันเต่าเกาะปืนใหญ่', { w: 84, h: 124, gait: 'heavy', walk: 1.5, idle: 2.8, melee: 'z3_snap', tele: 0.6, die: 'crumble', bits: ROCK, shade: 1, rest: { hide: 0, ext: 0, aim: 0, kick: 0, fuse: 0 }, moves: { bomb: 'z3_mortar', fan: 'z3_broadside', shield: 'z3_hide' }, colors: { bomb: '#ff6a3c', fan: '#ffc93c', shield: '#9fe8ff' },
    draw(p, P, v) {
      const T = now(), rage = (P.phase > 1 || P.hp < 0.5) && !P.dead ? 1 : 0, mad = (P.angry > 0.4 || rage) && !P.dead, a = P.step * TAU, s = P.stride, H = cl(P.hide), O = 1 - H, wind = sin(T * 1.6), hot = rage ? 0.5 + 0.5 * sin(T * 5) : 0, sit = 6 * H;
      const flip = (e, front) => { if (O < 0.15) return; const x = (front ? 40 : -46) + e * 4, ph = a + (front ? 0 : 3.14) + (e > 0 ? 0 : 1.6), sw = sin(ph) * 0.42 * s + (s < 0.5 ? 0.04 * wind : 0), y = -18 - Math.max(0, cos(ph)) * 6 * s; p.at(x * mix(0.7, 1, O), y, [O, O], q => { q.cel(front ? 'M-10 -8C8 -16 26 -6 38 14C40 21 33 22 25 19C10 18 -8 14 -14 4Z' : 'M12 -6C-2 -12 -18 -4 -26 12C-27 18 -20 20 -14 17C-2 18 10 12 14 4Z', e > 0 ? TU : dark(TU, 0.2), { x: -4, y: -4, dark: TU2 }); if (!q.halo) for (const [u, w] of front ? [[6, 0], [17, 5], [26, 12], [10, 9]] : [[-4, 1], [-13, 7], [2, 8]]) q.ell(u, w, 4.4, 3, TU2, 0); }, (front ? 0.25 : -0.12) + sw * (front ? 1 : -1) + (e > 0 ? 0.1 : -0.12)); };
      const gun = (x, y, r, k, name) => p.at(x, y, k, q => { const kick = 9 * P.kick; q.at(0, 0, 1, g => { g.g.translate(-kick, 0); g.cel('M-15 -11L22 -9L22 9L-15 11Q-23 0 -15 -11Z', GUN, { x: -2, y: -5, dark: GUN2 }); g.path('M-6 -11.4L-6 11.4M10 -10L10 10', null, 7).path('M-6 -11.4L-6 11.4M10 -10L10 10', null, 3, GOLD); g.cel('M20 -12L30 -12L30 12L20 12Z', GUN, { x: -2, y: -4, dark: GUN2 }); g.ell(30, 0, 4.6, 11.6, '#1d1626', 3.6); if (hot && !g.halo) fade(g, 0.4 + 0.5 * hot, () => g.ell(30, 0, 3.4, 9, '#ff7a2e', 0)); hi(g, 'M-12 -5L6 -5.4', 3, '#a7a2c0'); rope(g, `M-14 -9Q-18 -18 ${-24} -16`, 2.4, '#e8d3a0'); if ((P.fuse > 0.2 || rage) && !g.halo) { const z = 3 + 3 * P.fuse + 1.4 * sin(T * 34); g.dot(-24, -16, z + 2, '#ff8a2e', 2).dot(-24, -16, z * 0.6, '#ffe27a', 0); } g.mark(name, 34, 0); }, r); q.cel('M-14 4L14 4L18 17L-18 17Z', '#a8683a', { x: -3, y: -2, dark: '#6f3f28' }); q.dot(-10, 18, 5, '#6f3f28', 3.2).dot(10, 18, 5, '#6f3f28', 3.2); });
      const headX = 80 + P.ext * 20 - H * 52, headY = -41 - P.ext * 3 + H * 18 + 2 * wind * O * 0.5;
      const head = () => { if (O < 0.3) { if (v > 0 && !p.halo) p.at(58, -28, 1, q => { q.ell(0, 0, 15, 13, '#2c1c38', 4); eyes(q, 1, 0, 6, 0.8, P); }); return; }
        p.path(`M40 -26Q58 -22 ${headX - 8} ${headY + 10}`, null, 33 * O).path(`M40 -26Q58 -22 ${headX - 8} ${headY + 10}`, null, 27 * O, TU); hi(p, `M46 -36Q58 -34 ${headX - 14} ${headY + 4}`, 4, '#b8dcae');
        p.at(headX, headY, O, q => {
          if (v > 0) {
            const m = P.mouth;
            // หนวดสาหร่าย
            const bd = (d, c, w) => rope(q, d, w, c), sy = m * 9; q.at(4, 12 + sy, 1, b => { for (const [x, L, c] of [[-16, 19, '#4f9e78'], [15, 18, '#4f9e78'], [-8, 25, '#66b98a'], [8, 24, '#66b98a'], [0, 28, '#4f9e78']]) bd(`M${x} -4Q${x * 1.2 + 5 * sin(T * 2 + x)} ${L * 0.5} ${x * 0.8 + 6 * sin(T * 2 + x + 1)} ${L}`, c, 8); });
            q.cel('M-24 6C-30 -14 -16 -30 4 -29C22 -28 34 -14 34 -2C34 8 24 12 10 11C-4 14 -20 14 -24 6Z', TU, { x: -5, y: -5, dark: TU2 }); hi(q, 'M-18 -10Q-14 -21 -3 -23', 4, '#b8dcae');
            if (!q.halo) { q.path('M-21 -1q4 3 7 1M-20 5q4 2 7 0M29 -2q3 2 4 0', null, 2.6, TU2); q.path('M26 -7l2 1', null, 3.4); }
            q.path('M-10 8Q8 16 32 3', null, 3.6); q.cel('M-9 8Q-2 0 8 5Q18 -1 27 4Q22 15 8 11Q-4 17 -9 8Z', '#9adbb0', { x: -2, y: -2, lw: 3.6 }); if (m > 0.2) { q.path(`M-6 9Q8 14 25 6Q27 ${12 + 10 * m} 12 ${13 + 13 * m}Q-4 ${13 + 11 * m} -6 9Z`, '#7a2540', 3.8); q.ell(11, 11 + 9 * m, 7, 3 * m + 1, '#f08a94', 0); }
            eyes(q, 9, -11, 11.4, 1.42, P, { c: rage ? '#ffd8c0' : '#fff7dc', pupil: rage ? '#c5262e' : LINE, lid: TU }); for (const e of [-1, 1]) q.at(9 + e * 12, mad ? -21 : -23, 1, b => b.cel('M-9 2Q-8 -6 1 -5Q9 -6 10 2Q4 5 0 2Q-5 6 -9 2Z', '#eafbe8', { x: -2, y: -2, lw: 3.2, dark: '#a9d0ba' }), mad ? e * -0.4 : e * 0.22);
          } else { q.cel('M-24 6C-30 -14 -16 -30 4 -29C22 -28 34 -14 34 -2C30 10 -4 16 -24 6Z', TU, { x: -5, y: -5, dark: TU2 }); q.path('M-10 -4q8 5 16 0', null, 3, TU2); }
          // หมวกกัปตันสามมุม
          q.at(1, -27, 1, h => { h.cel('M-31 4Q-37 -10 -26 -15Q-14 -10 -10 -20Q2 -34 16 -19Q20 -10 32 -13Q41 -6 33 5Q2 -6 -31 4Z', '#3a4b8f', { x: -5, y: -4, dark: '#252f63' }); h.path('M-31 3Q2 -7 33 4', null, 3.6, GOLD); if (v > 0) h.at(3, -12, 1, r => { r.cel('M-8 5Q-10 -7 0 -8Q10 -7 8 5Q0 9 -8 5Z', SHELL, { x: -2, y: -2, lw: 3, dark: '#e8b8a8' }); r.path('M-3.4 5L-2 -5M3.4 5L2 -5', null, 2.2, '#e8a090'); }); }, -0.05 + P.head * 0.2);
          q.mark('mouth', 32, 8).mark('tip', 34, 6);
        }, P.head); };
      p.at(0, sit * 0.7 - (s > 0.5 ? Math.abs(sin(a)) * 2 : 0), 1, () => {
        flip(-1, false); flip(-1, true); if (v < 0) head();
        // กระดองหินเป็นเกาะ
        p.cel('M-66 -14Q0 6 62 -14L58 -26L-62 -26Z', '#f2d9a0', { x: -4, y: -4, dark: '#c79a6a' });
        const island = () => {
          p.cel('M-78 -24C-84 -40 -70 -48 -64 -60C-56 -76 -36 -82 -20 -84C2 -88 30 -86 44 -74C58 -66 62 -52 72 -42C80 -32 74 -20 62 -16Q0 -2 -66 -14Q-76 -16 -78 -24Z', ROCK, { x: -10, y: -7, dark: ROCK2, in: q => { if (q.halo) return; q.path('M-60 -20L-46 -48L-14 -54L-2 -30L-20 -6M-14 -54L-8 -78M-46 -48L-64 -58M-2 -30L34 -34L46 -58L70 -44M34 -34L42 -8M46 -58L40 -76', null, 5.4, ROCK2); q.path('M-59 -22L-46 -50M-14 -56L-2 -32M34 -36L46 -60', null, 2.6, '#b9a9c4'); if (rage) q.path('M-44 -46L-16 -52L-4 -31M36 -32L46 -55', null, 3.4 + hot * 1.6, '#ff8a3c'); } });
          // หาดทรายกับหญ้าบนยอด
          p.cel('M-66 -58C-60 -78 -34 -88 -8 -88C22 -90 44 -82 54 -64Q46 -56 38 -62Q30 -54 20 -61Q8 -52 -4 -61Q-16 -54 -26 -62Q-38 -53 -48 -60Q-58 -52 -66 -58Z', SAND, { x: -5, y: -5, dark: '#dfb878' }); p.cel('M-52 -72C-42 -84 -22 -90 -4 -90C16 -91 32 -86 42 -76Q34 -71 26 -75Q16 -69 6 -75Q-6 -69 -16 -75Q-28 -69 -36 -74Q-44 -68 -52 -72Z', GRASS, { x: -3, y: -4, dark: '#4c8f3f' });
          if (!p.halo) { for (const [x, y] of [[-70, -30], [60, -28], [-30, -18]]) p.at(x, y, 1, q => q.cel('M-6 3Q-7 -6 0 -7Q7 -6 6 3Z', SHELL, { x: -1, y: -1, lw: 2.8, dark: '#d8b0b0' }).ell(0, -4.6, 2.6, 1.6, LINE, 0)); p.at(28, -14, 0.9, q => { const k = []; for (let i = 0; i < 10; i++) { const b = i * TAU / 10 - TAU / 4, r = i % 2 ? 4.6 : 10; k.push([cos(b) * r, sin(b) * r]); } q.poly(k, '#ff8a6a', 3); }, 0.3); }
        };
        const mast = () => p.at(10, -82, 1.08, q => { rope(q, 'M0 4L-2 -44', 7.4, '#a8683a'); q.path('M-6 -43L-5 -53L-1.6 -46L1.4 -55L3.4 -43Z', '#d9a26a', 3); q.path('M-14 -30L13 -33', null, 7).path('M-14 -30L13 -33', null, 3.2, '#a8683a'); const f = 3 * sin(T * 3); q.cel(rage ? `M2 -40Q16 ${-46 + f} 24 ${-39 + f}L19 ${-33 + f}L27 ${-29 + f}Q14 ${-26 - f} 9 -21L7 -26L1 -20Z` : `M2 -41Q16 ${-47 + f} 34 ${-40 + f}L28 ${-32 + f}L36 ${-23 + f}Q18 ${-26 - f} 1 -17Z`, '#e2483f', { x: -2, y: -3, lw: 3.8 }); if (!q.halo) q.dot(13, -31 + f * 0.5, 4.2, SHELL, 0); rope(q, 'M-3 -28Q-22 -14 -28 4', 2, '#e8d3a0'); }, 0.09 + 0.015 * wind);
        const palm = () => p.at(-42, -78, 1, q => { const sh = P.style === 'z3_broadside' || P.style === 'z3_mortar' ? 0.12 * P.kick : 0, sway = 0.05 * wind + sh; q.at(0, 0, 1, t => { t.path('M4 4Q8 -26 -6 -52', null, 15).path('M4 4Q8 -26 -6 -52', null, 9.4, '#c08a52'); if (!t.halo) t.path('M0 -4l9 1M1 -14l9 0M0 -24l9 -1M-3 -34l8 -3M-6 -43l8 -4', null, 2.6, '#8a5a34'); t.at(-7, -54, 1, k => { for (const [r, l, c] of [[-2.7, 1, '#3f8a45'], [-0.5, 1, '#3f8a45'], [-2.05, 0.95, '#58aa4c'], [-1.05, 0.95, '#58aa4c'], [2.95, 0.92, '#6cc255'], [0.2, 0.92, '#6cc255']]) k.at(0, 0, l, u => { u.cel('M0 -3C14 -12 32 -8 42 8C36 6 34 8 31 5C27 9 23 6 20 4C16 7 12 4 9 4Q3 5 0 3Z', c, { x: -1, y: -3, lw: 3.6 }); hi(u, 'M4 -2Q20 -6 34 3', 2, '#b9e58a'); }, r + 0.06 * sin(T * 2 + r * 3) + (r < -1.6 || r > 2 ? 0 : 0)); for (const [x, y] of [[-5, 5], [5, 6], [0, 1]]) k.ball(x, y + (rage ? Math.abs(sin(T * 9 + x)) * 2 : 0), 5, 5, '#8a5a34', 3); if (rage && !k.halo) for (const [x, y, z] of [[-20, -8, 0.8], [14, -12, 0.95]]) k.at(x, y, [z, z * (1 + 0.16 * sin(T * 17 + x))], u => u.path('M-9 2Q-13 -10 -4 -18Q-3 -11 1 -12Q2 -22 0 -28Q13 -18 10 -4Q9 4 0 5Q-7 5 -9 2Z', '#ff7a2e', 3).path('M-4 2Q-6 -6 0 -12Q6 -5 4 2Q0 5 -4 2Z', '#ffe27a', 0)); }); }, sway); });
        // คนติดเกาะ: ปูเสฉวนจิ๋วนอนอาบแดด พอเต่าโกรธก็ลุกชูก้าม
        const camper = () => p.at(-14, -77, 1.3, q => { if (mad || P.dead) { const j = P.dead ? 0 : Math.abs(sin(T * 11)) * 5; q.at(0, -j, 1, c => { c.limb(-5, -6, -12, -12, -11 + sin(T * 16) * 2, -19, 3.4, CR).limb(5, -6, 12, -12, 11 - sin(T * 16) * 2, -19, 3.4, CR); c.ball(0, -4, 9, 7.4, CR, 3.4); c.dot(-3, -7, 3, '#fff', 2.2).dot(4, -7, 3, '#fff', 2.2).dot(-3, -7, 1.2, LINE, 0).dot(4, -7, 1.2, LINE, 0).ell(1, -1, 2.4, 2, '#5a1f33', 1.6); }); } else { q.path('M-14 4L10 4M-12 4L-9 -3L10 1', null, 3.6); q.cel('M-15 -10L-8 -12L-3 -2L14 -1L14 4L-6 3Z', '#6fc3ea', { x: -2, y: -1, lw: 3.2 }); q.ball(-4, -6, 7, 5.6, CR, 3.2); q.path('M-9 -9.6L2 -7.4', null, 5.4).dot(-5.6, -8.6, 2.6, '#2b2440', 0).dot(0, -7.6, 2.6, '#2b2440', 0); q.limb(2, -4, 8, -8, 9, -5 + wind, 3, CR); q.path('M9 -8l5 0l-1 6l-3 0z', '#ffe066', 2.2).path('M12 -8l3 -6', null, 2, '#e2483f'); } });
        if (v > 0) { palm(); mast(); gun(-52, -72, Math.PI + 0.12 - (P.aim < -0.5 ? 0 : P.aim), 0.86, 'tipB'); island(); camper(); gun(34, -88, P.aim < 0 ? P.aim * 1.15 : P.aim, 1.06, 'tip');
          // ปืนกลางหันหาคนดู
          p.at(0, -42, 1, q => { const k = 4 * P.kick; q.cel('M-17 6L17 6L20 20L-20 20Z', '#a8683a', { x: -3, y: -2, dark: '#6f3f28' }); q.ball(0, -2 - k, 19, 18, GUN).dot(1, 0 - k * 0.4, 15, GOLD, 3.6).dot(1.6, 0.6 - k * 0.4, 11.4, '#1d1626', 3); if (hot && !q.halo) fade(q, 0.35 + 0.5 * hot, () => q.dot(1.6, 0.6, 8.6, '#ff7a2e', 0)); hi(q, 'M-14 -8Q-10 -15 -3 -17', 3.4, '#a7a2c0'); q.mark('hand', 1, 2); }); const g = p.marks.tip; flip(1, false); flip(1, true); head(); if (P.style === 'z3_broadside' || P.style === 'z3_mortar') p.marks.tip = g;
        } else { gun(34, -88, P.aim < 0 ? P.aim * 1.15 : P.aim, 1.06, 'tip'); const g = p.marks.tip; island(); camper(); palm(); mast(); gun(-52, -72, Math.PI + 0.12, 0.86, 'tipB'); p.at(4, -44, 0.9, q => { q.ball(0, 0, 18, 17, GUN); q.dot(0, 0, 6, GOLD, 3.4); q.path('M-17 12L17 12L20 22L-20 22Z', '#a8683a', 3.6); q.mark('hand', 0, 0); }); p.path('M-72 -20Q-84 -14 -90 -6Q-78 -4 -66 -12Z', TU, 4); flip(1, false); flip(1, true); if (P.style === 'z3_broadside' || P.style === 'z3_mortar') p.marks.tip = g; }
        if (!p.marks.tip) p.mark('tip', 76, -34); if (!p.marks.mouth) p.mark('mouth', 72, -34); p.mark('top', -4, -134);
      });
    } });
  // กรอบภาพ สร้างโดย set1/tools/build_boxes.py ห้ามแก้มือ
  Object.assign(A.BOXES = A.BOXES || {}, {
    "ปูหีบสมบัติ": {"idle|":[-78,-99,100,13],"walk|":[-78,-103,100,13],"hurt|":[-88,-101,100,13],"die|":[-84,-100,109,30],"wind|z3_snip":[-78,-113,100,13],"strike|z3_snip":[-78,-113,120,13],"recover|z3_snip":[-78,-105,120,13],"wind|z3_shut":[-78,-99,100,13],"strike|z3_shut":[-75,-94,113,13],"recover|z3_shut":[-78,-99,113,13]},
    "นางนวลโจรสลัด": {"idle|":[-73,-104,74,12],"walk|":[-69,-103,77,13],"hurt|":[-68,-101,75,12],"die|":[-55,-99,73,12],"wind|z3_stab":[-73,-101,75,12],"strike|z3_stab":[-73,-100,75,12],"recover|z3_stab":[-68,-101,73,12],"wind|z3_dive":[-73,-101,73,12],"strike|z3_dive":[-73,-100,73,23],"recover|z3_dive":[-68,-101,73,23]},
    "เม่นทะเลกลิ้งชายหาด": {"idle|":[-38,-68,38,11],"walk|":[-40,-69,40,13],"hurt|":[-38,-67,38,11],"die|":[-38,-67,38,11],"wind|z3_prick":[-38,-69,38,11],"strike|z3_prick":[-45,-74,46,18],"recover|z3_prick":[-45,-72,46,18],"wind|z3_roll":[-45,-72,48,20],"strike|z3_roll":[-45,-72,45,21],"recover|z3_roll":[-45,-72,46,18]},
    "หมึกต้นหนเรือผี": {"idle|":[-77,-144,80,16],"walk|":[-77,-144,80,16],"hurt|":[-76,-144,80,16],"die|":[-76,-144,80,16],"wind|z3_squirt":[-76,-144,80,16],"strike|z3_squirt":[-76,-144,80,16],"recover|z3_squirt":[-76,-144,80,16],"wind|z3_ink":[-76,-144,82,16],"strike|z3_ink":[-66,-144,82,16],"recover|z3_ink":[-76,-144,82,16],"wind|z3_reel":[-76,-144,85,16],"strike|z3_reel":[-76,-144,96,16],"recover|z3_reel":[-76,-144,96,16]}
  });
})(typeof self !== 'undefined' ? self : globalThis);
