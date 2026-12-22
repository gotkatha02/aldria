// art_z06.js — มอนโซน 6 บึงหิ่งห้อย   กบโคมใบบัว ยุงหลอดกาแฟ ต้นโกงกางเดินได้ จระเข้บัวลอย ปู่ปลาบึกหลังวิหาร
// พื้นโซนเป็นน้ำค่ำสีฟ้าอมเขียวกับโคลนน้ำตาล จึงใช้เขียวสด ครีม ชมพูบัว และแสงโคมสีส้มเป็นจุดเด่น
(function (root) {
  const A = root.AldriaMobs, { eyes, mouth, dark, lite } = A, S = A.STYLES, F = A.FX, sin = Math.sin, cos = Math.cos, TAU = 6.2832, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k;
  const def = (name, o) => A.def(name, Object.assign({ name }, o));
  const LAMP = '#ffb84a', LAMP2 = '#fff0b0', PINK = '#f7a3c8', PINK2 = '#d9659a', PAD = '#7cba5e', PAD2 = '#4c8a4e', TEAK = '#a5673c', ROOF = '#c9603c', CREAM = '#fff0d4';
  const fade = (p, a, fn) => { if (p.halo) return; const g = p.g, o = g.globalAlpha; g.globalAlpha = o * clamp(a, 0, 1); fn(); g.globalAlpha = o; };
  const fly = (p, x, y, k) => { if (p.halo) return; fade(p, 0.35 * k, () => p.dot(x, y, 8, '#e8ff7a', 0)); p.dot(x, y, 2.6, k > 0.5 ? '#f6ffb0' : '#b8cc5a', 1.8); };       // หิ่งห้อย
  // ย่อทั้งตัวโดยเส้นขอบยังหนาเท่าตัวอื่น
  const sized = (z, draw) => (p, P, v) => { const k = p.k; p.k = k / z; p.at(0, 0, z, q => draw(q, P, v)); p.k = k; };
  // ดอกบัว จุดกลาง = โคนดอก
  const lotus = (p, x, y, s, open, rot) => p.at(x, y, s, q => { const o = 0.35 + 0.65 * open; for (const [a, c] of [[-1.15 * o, PINK2], [1.15 * o, PINK2], [-0.62 * o, PINK], [0.62 * o, PINK], [0, lite(PINK, 0.35)]]) q.at(0, 0, 1, r => r.cel('M0 2Q-11 -10 0 -25Q11 -10 0 2Z', c, { x: -2, y: -1, lw: 3 }), a); if (open > 0.6 && !p.halo) q.ell(0, -2, 5, 2.6, '#ffd34e', 2.2); }, rot || 0);
  const pad = (p, x, y, rx, ry, c, rot) => p.at(x, y, 1, q => { q.cel(`M${rx * 0.2} ${-ry * 0.1}L${rx * 0.98} ${-ry * 0.3}A${rx} ${ry} 0 1 1 ${rx * 0.6} ${-ry * 0.8}Z`, c || PAD, { x: -3, y: -2, lw: 3.2 }); if (!p.halo) q.path(`M0 0L${-rx * 0.7} ${-ry * 0.4}M0 0L${-rx * 0.5} ${ry * 0.6}M0 0L${rx * 0.35} ${ry * 0.7}`, null, 2, PAD2); }, rot || 0);

  // ท่าของโซนนี้: พ่นน้ำจากคาง · ดูดน้ำ · ซุ่มเหลือดอกบัวกับตา · หนวดฟาด · ทิ้งตัว
  S.z06_spout = { w: { lean: -0.2, head: -0.16, sy: 1.08, sx: 1.06, mouth: 0.05, open: 1, dx: -4, hF: [4, 16], hB: [-4, 16] }, h: { lean: 0.22, head: 0.16, sy: 0.94, sx: 1.07, mouth: 1, open: 0.1, dx: 7, hF: [12, 16], hB: [-10, 16] }, fw: 'inhale', fa: 'z06_jet', atk: 0.6 };
  S.z06_lurk = { w: { sink: 0.46, mouth: 0, open: 1 }, h: { sink: 0, sy: 1.12, sx: 0.96, z: 20, rot: -0.24, mouth: 1, open: 0.3, head: -0.2 }, fw: 'dig', fa: 'erupt', atk: 0.85 };
  S.z06_chomp = { w: { dx: -10, sx: 0.96, sy: 1.05, head: -0.2, mouth: 0.85, lean: -0.05 }, h: { dx: 18, sx: 1.08, sy: 0.95, head: 0.1, mouth: 0.1, lean: 0.06 }, fa: 'bite' };
  S.z06_whip = { w: { hF: [-26, -46], hB: [-14, -34], lean: -0.08, head: -0.1, sy: 1.04, sx: 0.98, mouth: 0.3, dx: -6 }, h: { hF: [52, 6], hB: [30, 12], lean: 0.08, head: 0.08, dx: 12, sx: 1.04, sy: 0.96, mouth: 1 }, fa: 'arc' };
  S.z06_flop = { w: { hF: [16, -30], hB: [-12, -30], lean: -0.16, head: -0.12, sy: 1.12, sx: 0.94, z: 22, mouth: 0.5, open: 1 }, h: { hF: [30, 22], hB: [20, 22], lean: 0.06, sy: 0.76, sx: 1.18, mouth: 1 }, fw: 'ground', fa: 'quake', atk: 0.75 };
  S.z06_call = { w: { hF: [14, -58], hB: [-20, -58], head: -0.16, lean: -0.06, mouth: 0.9, sy: 1.05, open: 1 }, h: { hF: [40, 0], hB: [-36, 0], head: 0.06, sy: 0.93, sx: 1.06, mouth: 0.7, open: 1 }, fw: 'z06_glow', fa: 'rings', atk: 0.8 };
  // ลำน้ำพุ่งตรงไปข้างหน้า
  F.HIT.z06_jet = (p, f, t, m, c, D, v) => { if (f > 0.85) return; const [x, y] = m.mouth || m.tip, k = Math.min(1, f * 5), L = Math.max(80, D.w * 1.9) * k, g = p.g, o = g.globalAlpha, d = v * 0.3; g.globalAlpha = o * (1 - Math.max(0, f - 0.35) * 2); const w = i => 3 * sin(t * 30 + i), q = `M${x} ${y}Q${x + L * 0.5} ${y - 6 + w(0)} ${x + L} ${y + L * d * 0.6 + w(1)}`, z = D.w > 60 ? 1.6 : 1; p.path(q, null, 21 * z).path(q, null, 14 * z, c).path(q, null, 5 * z, '#ffffff'); for (let i = 0; i < 5; i++) { const a = i * 1.3 + t * 9; p.dot(x + L + cos(a) * 12 * z, y + L * d * 0.6 + sin(a) * 12 * z, (4 + i % 3) * z, c, 2.6); } g.globalAlpha = o; };
  // หิ่งห้อยพุ่งขึ้นเป็นเกลียวเรียกพวก
  F.WIND.z06_glow = (p, f, t, m, c, D) => { for (let i = 0; i < 12; i++) { const k = (t * 0.7 + i / 12) % 1, a = i * 1.7 + t * 4, r = D.w * (1.1 - 0.7 * k); fly(p, cos(a) * r, -D.h * 1.25 * k + sin(a) * r * 0.3, 1); } F.WIND.rings(p, f, t, m, c); };

  // ------------------------------------------------------------ กบโคมใบบัว: คางเป็นโคม หิ่งห้อยหลงรักบินวนไม่ยอมไป
  const FROG = '#35b37a', FROG2 = '#1f7f5c';
  def('กบโคมใบบัว', { w: 38, h: 78, gait: 'hop', walk: 0.62, melee: 'bite', die: 'splat', glow: LAMP, bits: '#8fe0ff', moves: { wave: 'z06_spout' }, colors: { wave: '#7fdcff' },
    draw(p, P, v) {
      const a = P.step * TAU, w = sin(a), s = P.stride, wind = P.style === 'z06_spout' ? P.open : 0, puff = clamp(0.45 + 0.2 * sin(a) * (1 - P.angry) + 0.65 * wind - 0.35 * P.mouth, 0.1, 1.1), blink = wind > 0.3 ? (Math.floor(P.angry * 9 + wind * 4) % 2 ? 1 : 0.55) : 0.5 + 0.3 * sin(a), air = Math.max(0, w) * s;
      for (const e of [-1, 1]) { const x = e * 21; p.cel(`M${x - 13} -4Q${x - 15} -24 ${x + 2} -25Q${x + 16} -22 ${x + 13} -4Z`, e < 0 && v > 0 ? dark(FROG, 0.12) : FROG, { x: -4, lw: 3.6 }); p.cel(`M${x - 12} ${-3 + air * 9}L${x + 13 + e * 4} ${-4 + air * 9}L${x + 17 + e * 4} ${3 + air * 9}L${x + 9 + e * 3} ${1 + air * 9}L${x + 2 + e * 2} ${4 + air * 9}L${x - 5} ${1 + air * 9}L${x - 14} ${3 + air * 9}Z`, FROG2, { x: -2, lw: 3.2 }); }
      p.at(0, -8, 1, q => { q.g.translate(0, 8);
        q.cel('M-25 -10Q-31 -40 0 -44Q31 -40 26 -10Q0 2 -25 -10Z', FROG, { x: -6 });
        const hx = P.hF[0] * 0.35, sac = () => { const R = 13 + 9 * puff; fade(q, 0.2 + 0.25 * blink, () => q.dot(6, -22, R * 1.55, LAMP, 0)); q.ell(6, -21, R * 1.08, R * 0.95, q.halo ? LAMP : A.mixHex('#e8913a', LAMP2, clamp(blink, 0, 1)), 3.8); if (!q.halo) { q.ell(6, -20, R * 0.62, R * 0.58, A.mixHex(LAMP, '#ffffff', 0.35 + 0.4 * blink), 0); for (const k of [-0.45, 0, 0.45]) q.path(`M${6 + R * 1.02 * k * 1.7} ${-21 - R * 0.62}Q${6 + R * 2.5 * k} -21 ${6 + R * 1.02 * k * 1.7} ${-21 + R * 0.62}`, null, 2, '#c9702a'); q.path(`M${6 - 6} ${-21 - R * 0.95}l12 0M${6 - 6} ${-21 + R * 0.95}l12 0`, null, 5).path(`M${6 - 5} ${-21 - R * 0.95}l10 0M${6 - 5} ${-21 + R * 0.95}l10 0`, null, 2, '#7a3b2a').path(`M6 ${-21 + R}l0 6`, null, 3.4, '#d9482f'); } };
        if (v > 0) sac(); for (const e of [-1, 1]) q.limb(e * 20, -22, e * 25 + hx, -12, e * 17 + hx * 1.4, -3 - air * 4, 6.5, e > 0 ? FROG : dark(FROG, 0.14)).ell(e * 17 + hx * 1.4 + 2, -2 - air * 4, 6.5, 3.6, FROG2, 3);
        q.at(2, -40, 1, h => {
          h.cel('M-27 0Q-31 -20 -17 -22Q0 -17 19 -22Q33 -20 29 0Q14 11 1 10Q-14 10 -27 0Z', FROG, { x: -5 }); if (v > 0) {
            const m = P.mouth; if (m > 0.15) h.cel(`M-19 -3Q4 ${2 - 3 * m} 26 -4Q22 ${4 + 12 * m} 5 ${5 + 12 * m}Q-13 ${4 + 11 * m} -19 -3Z`, '#7a2538', { lw: 3.4 }).ell(6, 3 + 9 * m, 9, 1 + 4 * m, '#ff8fa8', 2.4); else h.path('M-20 -2Q4 9 26 -3', null, 3.4); if (!p.halo) h.ell(-19, -6, 4, 2.6, '#ff9f7a', 0).ell(25, -7, 3.4, 2.6, '#ff9f7a', 0).dot(3, -8, 1.3, A.LINE, 0).dot(8, -8, 1.3, A.LINE, 0);
          } else h.path('M-14 -5Q0 1 15 -5', null, 3, FROG2);
          h.cel('M-38 -17Q-20 -33 2 -40Q24 -33 41 -16Q30 -20 22 -13Q12 -20 2 -13Q-9 -20 -19 -12Q-28 -20 -38 -17Z', PAD, { x: -5, y: -3 }).path('M2 -39Q-13 -28 -20 -14M2 -39L2 -15M2 -39Q17 -28 23 -15', null, 2.4, PAD2); if (!p.halo) h.ell(-9 + 2 * w, -27, 4.6, 3.2, '#d9f6ff', 2).dot(-10 + 2 * w, -28, 1.2, '#fff', 0); h.path('M2 -39Q2 -47 -5 -49', null, 6.5).path('M2 -39Q2 -47 -5 -49', null, 2.8, PAD2);
          if (v > 0) for (const e of [-1, 1]) h.ball(4 + e * 13, -15, 9.4, 9.4, FROG, 3.4); if (v > 0) eyes(h, 4, -15, 13, 1.05, P, { c: '#fff6c9' });
          h.mark('mouth', 25, 1).mark('tip', 28, 2).mark('top', 0, -54);
        }, P.head * 0.7);
        const b = a * 1 + 1; fly(q, 6 + cos(b) * 34, -26 + sin(b * 2) * 12, 0.5 + 0.5 * sin(a * 2));
      }, P.lean * 0.7);
    } });

  // ------------------------------------------------------------ ยุงหลอดกาแฟ: พุงเป็นถุงน้ำแดงมัดหนังยาง มีน้ำแข็งลอย ปากเป็นหลอดงอ
  const INKB = '#4a3f66', STRIPE = '#f3ecff', TEA = '#e0453f';
  def('ยุงหลอดกาแฟ', { w: 34, h: 74, fly: 30, gait: 'float', walk: 0.7, melee: 'bite', die: 'drop', bits: TEA, colors: { swoop: '#ffb3c0' },
    draw(p, P, v) {
      const a = P.step * TAU, w = sin(a), buzz = Math.floor(P.step * 16) % 2 ? 1 : -1, full = clamp(0.42 + 0.06 * w + (P.mouth > 0.75 ? 0.4 : 0), 0, 0.9), k = 1 + 0.22 * (full - 0.4) * 2;
      // ขายาวใส่ถุงเท้าลาย
      for (const far of [1, 0]) for (let i = 0; i < 3; i++) { const x = -5 + i * 7, sw = sin(a + i * 1.3 + far * 2) * 3; p.limb(x, -34, x + (i - 1) * 13 - 2, -38 + far * 2, x + (i - 1) * 15 - 6 + sw, -8 - far * 4 - i * 2, 2.8, far ? dark(INKB, 0.2) : INKB, STRIPE); }
      const wing = (e, far) => p.at(-2, -48, 1, q => q.cel('M0 2Q-10 -26 -30 -32Q-44 -32 -40 -18Q-32 -2 0 2Z', far ? '#b9cdf0' : '#dff0ff', { x: -4, y: -2, dark: far ? '#94a8d0' : '#b0c8ec', lw: 3 }).path('M-4 -1Q-20 -10 -34 -26M-10 -5Q-24 -8 -34 -13', null, 1.8, '#7f93c4'), e + buzz * 0.16);
      wing(0.55, true); if (v > 0) wing(-0.1, false);
      // พุง = ถุงน้ำแดง ห้อยหลัง
      p.at(-9, -36, k, q => { q.path('M-3 -4L-9 -8', null, 9); q.cel('M-4 -5Q-24 -12 -32 4Q-36 24 -20 26Q-4 26 -2 8Q-1 0 -4 -5Z', '#e6f3f5', { x: -3, dark: '#b5ccd6', lw: 3.6, in: r => { const y = 24 - 34 * full; r.path(`M-40 ${y + 2 * w}Q-26 ${y - 3 * w} -18 ${y}T4 ${y - 2 * w}L4 32L-40 32Z`, TEA, 0).path(`M-40 ${y + 2 * w}Q-26 ${y - 3 * w} -18 ${y}T4 ${y - 2 * w}`, null, 3, '#ff8a7a'); r.at(-23, y + 5 + w, 1, u => u.path('M-4 -4l8 0l0 8l-8 0z', '#ffd9d4', 1.8), 0.4 + 0.2 * w).at(-11, y + 6 - w, 1, u => u.path('M-4 -4l8 0l0 8l-8 0z', '#ffd9d4', 1.8), -0.3); } }); if (!p.halo) q.path('M-28 5Q-31 13 -28 19', null, 3.2, '#ffffff'); q.path('M-6 -5l7 7', null, 8).path('M-6 -5l7 7', null, 4, '#ffd34e').path('M-9 -8q-5 -7 -10 -5M-7 -9q-1 -7 -6 -9', null, 3); }, 0.1 * w - P.rot * 0.4);
      p.ball(2, -41, 12.5, 11, INKB); p.path('M-5 -49Q0 -41 -4 -33M4 -51Q9 -42 5 -31', null, 3.6, STRIPE); if (v < 0) wing(-0.1, false);
      p.at(15, -47, 1, q => {
        // หลอดงอลายทาง
        const L = 20 + 9 * P.mouth, go = d => q.path(d, null, 9.5).path(d, null, 5.2, '#ffffff'); if (v > 0) { const d = `M6 4L20 5L${20 + L * 0.72} ${11 + L * 0.72}`; go(d); q.g.save(); q.g.setLineDash([3.6, 4.4]); q.g.lineCap = 'butt'; q.path(d, null, 5.2, TEA); q.g.restore(); q.path('M17 1.5l1.5 8M20.5 2l-1 8', null, 1.8); } else go(`M8 1L18 2L${18 + L * 0.6} ${6 + L * 0.6}`);
        q.path('M-3 -10Q-6 -22 -14 -22M4 -11Q6 -23 14 -24', null, 5).path('M-3 -10Q-6 -22 -14 -22M4 -11Q6 -23 14 -24', null, 2, INKB).dot(-14, -22, 2.4, INKB, 2.2).dot(14, -24, 2.4, INKB, 2.2);
        q.ball(0, 0, 12.5, 11.5, INKB); if (v > 0) { eyes(q, 3, -2, 5.8, 1, P, { lid: INKB, cool: true }); } else q.path('M-6 0q6 4 12 0', null, 2.8, STRIPE);
        q.mark('mouth', 20 + L * 0.72, 11 + L * 0.72).mark('tip', 22 + L * 0.72, 12 + L * 0.72).mark('top', 0, -32);
      }, P.head * 0.5 + P.lean * 0.4);
    } });

  // ------------------------------------------------------------ ต้นโกงกางเดินได้: รากเป็นขาแมงมุม ปูบนหัวทำท่าตามทุกอย่าง
  const BARK = '#96604e', BARK2 = '#6b4340', LEAFM = '#5fae5c', LEAFM2 = '#3c8050';
  def('ต้นโกงกางเดินได้', { w: 40, h: 94, gait: 'crawl', walk: 0.9, idle: 2.2, melee: 'melee', die: 'crumble', bits: LEAFM, colors: { thread: '#d9a06a' }, rest: { hF: [16, 12], hB: [-14, 14] },
    draw: sized(0.82, (p, P, v) => {
      const a = P.step * TAU, w = sin(a), s = P.stride;
      const root = (x, i, far) => { const ph = a + i * 2.2 + far, fx = x * 1.75 + sin(ph) * 7 * s, fy = (far ? -9 : 1) - Math.max(0, cos(ph)) * 8 * s, c = far ? dark(BARK2, 0.2) : i % 2 ? BARK : dark(BARK, 0.1); p.limb(x * 0.45, -40 + (far ? 4 : 0), x * 1.75, -39, fx, fy, far ? 6 : 7, c); if (!far) p.path(`M${fx - 5} ${fy + 1}Q${fx} ${fy - 4} ${fx + 5} ${fy + 1}`, null, 5.5).path(`M${fx - 4} ${fy + 1}Q${fx} ${fy - 3} ${fx + 4} ${fy + 1}`, null, 2, c); };
      root(-15, 1, 1); root(16, 2, 1); root(3, 3, 1); root(-23, 0, 0); root(24, 1, 0);
      const arm = e => { const h = e > 0 ? P.hF : P.hB, x0 = e * 16, y0 = e > 0 ? -44 : -54, x1 = x0 + h[0] * 1.3 + (e > 0 ? 4 : 0), y1 = y0 + h[1] * 1.1, c = e > 0 ? BARK : dark(BARK, 0.18); p.limb(x0, y0, (x0 + x1) / 2 + e * 3, (y0 + y1) / 2 + 12, x1, y1, 7.5, c); p.at(x1, y1, 1, q => { for (const r of [-0.6, 0.1, 0.8]) q.at(0, 0, 1, u => u.path('M0 0Q7 -3 13 2', null, 7.5).path('M0 0Q7 -3 13 2', null, 3.8, c), r + (e < 0 ? 2.4 : 0) - P.angry * 0.2); }, h[1] * 0.02); if (e > 0) p.mark('tip', x1 + 10, y1).mark('hand', x1, y1); else p.mark('handB', x1, y1); };
      p.at(0, -34, 1, q => { q.g.translate(0, 34);
        arm(v > 0 ? -1 : 1);
        q.cel('M-19 -30Q-15 -44 -18 -58Q-19 -74 -13 -84L14 -84Q20 -72 19 -58Q17 -44 21 -30Q12 -33 8 -24Q2 -34 -4 -24Q-10 -33 -19 -30Z', BARK, { x: -6 }); q.path('M-12 -36Q-9 -42 -11 -49M13 -38Q11 -44 13 -50M-13 -72Q-10 -76 -11 -80', null, 2.8, BARK2);
        if (v > 0) { eyes(q, 4, -61, 8.4, 1.1, P, { c: '#fff3c4' }); q.path('M0 -54Q6 -58 10 -53Q9 -48 4 -48Q-1 -49 0 -54Z', dark(BARK, 0.12), 3); const m = P.mouth; if (m > 0.2) q.ell(5, -42 + 2 * m, 7.5, 1.5 + 6 * m, '#3b2028', 3.2); else q.path('M-3 -42Q4 -39 11 -43', null, 3.2);
          // หอยแปะข้างแก้ม
          q.at(-13, -47, 1, r => r.cel('M-6 5Q-9 -6 0 -8Q9 -6 6 5Q0 8 -6 5Z', '#f0dcc0', { x: -2, lw: 2.8 }).path('M0 -7Q3 -2 0 2Q-3 0 -1 -3', null, 2, '#b08a78')); } else { q.path('M-6 -66Q0 -70 7 -66Q10 -58 4 -54Q-5 -54 -6 -66M0 -64Q4 -61 1 -58', null, 3, BARK2); q.at(9, -44, 1, r => r.cel('M-6 5Q-9 -6 0 -8Q9 -6 6 5Q0 8 -6 5Z', '#f0dcc0', { x: -2, lw: 2.8 })); }
        // พุ่มใบ
        const sh = 0.06 * w + P.lean * 0.4; q.at(0, -80, 1, r => {
          for (const [x, y] of [[-24, 4], [22, 6]]) r.path(`M${x} ${y}Q${x + 2 * w} ${y + 10} ${x - 1 + 3 * w} ${y + 20}`, null, 7.5).path(`M${x} ${y}Q${x + 2 * w} ${y + 10} ${x - 1 + 3 * w} ${y + 20}`, null, 3.8, '#b8c95a').dot(x, y, 4, '#a5503a', 2.6);
          r.cel('M-36 4Q-46 -8 -34 -17Q-34 -32 -17 -31Q-6 -43 8 -34Q25 -38 30 -24Q46 -20 39 -5Q38 7 24 5Q12 12 1 5Q-12 13 -22 6Q-30 9 -36 4Z', LEAFM, { x: -6, y: -6 }); for (const [x, y, t] of [[-24, -12, -0.5], [-9, -23, -0.2], [9, -23, 0.3], [25, -14, 0.6], [-6, -6, -0.3], [13, -5, 0.4]]) r.at(x, y, 1, u => u.path('M0 7Q-8 0 0 -9Q8 0 0 7Z', lite(LEAFM, 0.28), 2.4).path('M0 5L0 -5', null, 1.6, LEAFM2), t);
          // ปูเลียนแบบ ยกก้ามตาม
          const cl = P.angry, cx = 7, cy = -40 - 3 * cl; for (const e of [-1, 1]) { r.path(`M${cx + e * 8} ${cy + 3}l${e * 6} 5M${cx + e * 7} ${cy + 5}l${e * 4} 6`, null, 3); const x1 = cx + e * (15 + 2 * cl), y1 = cy - 3 - 11 * cl + 2 * sin(a * 2 + e) * (1 - cl); r.path(`M${cx + e * 8} ${cy}L${x1} ${y1}`, null, 6).path(`M${cx + e * 8} ${cy}L${x1} ${y1}`, null, 2.6, '#f0703f').at(x1, y1, 1, u => u.cel('M-5 3Q-8 -8 -1 -8L0 -2L3 -8Q8 -6 5 3Q0 6 -5 3Z', '#f0703f', { x: -1, lw: 2.8 }), e * 0.3); } r.ball(cx, cy + 1, 11, 7.5, '#f0703f', 3.2); if (v > 0) { r.path(`M${cx - 3} ${cy - 6}l0 -4M${cx + 4} ${cy - 6}l0 -4`, null, 3).dot(cx - 3, cy - 11, 3, '#fff', 2.2).dot(cx + 4, cy - 11, 3, '#fff', 2.2).dot(cx - 2.4, cy - 11, 1.2, A.LINE, 0).dot(cx + 4.8, cy - 11, 1.2, A.LINE, 0); if (cl > 0.4) r.ell(cx + 1, cy + 2, 3, 2.4, '#5a1f33', 0); else r.path(`M${cx - 2} ${cy + 2}q3 2 6 0`, null, 2); }
          r.mark('top', 4, -60);
        }, sh);
        q.mark('mouth', 16, -42); arm(v > 0 ? 1 : -1);
      }, P.lean * 0.8 + 0.03 * w * s);
      root(-9, 2, 0); root(10, 3, 0);
    }) });

  // ------------------------------------------------------------ จระเข้บัวลอย: คิดว่าตัวเองเป็นสระบัว มีแมลงปอเกาะดอกบัว ยิ้มทีเห็นฟันทอง
  const CROC = '#8fa04a', CROC2 = '#647a3c', BELLY = '#f2e2a8', TOOTH = '#ffd34e';
  def('จระเข้บัวลอย', { w: 76, h: 86, shade: 1, gait: 'crawl', walk: 0.8, idle: 2.4, melee: 'z06_chomp', die: 'crumble', glow: '#ffe27a', bits: PINK, moves: { burrow: 'z06_lurk' }, colors: { burrow: '#7a9ab0', charge: '#bfe8ff' },
    draw(p, P, v) {
      const a = P.step * TAU, w = sin(a), s = P.stride, m = P.mouth, bl = 0.75 + 0.15 * w + 0.2 * P.angry;
      const leg = (x, i, far) => { const ph = a + i * 1.9 + far * 3.1, fx = x + sin(ph) * 11 * s, fy = (far ? -11 : 1) - Math.max(0, cos(ph)) * 7 * s, c = far ? dark(CROC, 0.32) : CROC; p.limb(x - 2, -20 - far * 5, x - 9, -10 - far * 4, fx, fy - 4, 12, c); p.cel(`M${fx - 9} ${fy + 1}Q${fx - 8} ${fy - 8} ${fx + 2} ${fy - 8}L${fx + 14} ${fy - 3}L${fx + 11} ${fy + 2}Z`, c, { x: -2, lw: 3.4 }); if (!p.halo) p.path(`M${fx + 4} ${fy + 1}l0 -4M${fx + 9} ${fy + 1}l-1 -4`, null, 2.4); };
      const tail = () => { const t = 8 * sin(a + 0.6); p.cel(`M-34 -40Q-66 -42 ${-88} ${-24 + t * 0.4}Q${-104} ${-10 + t} ${-116} ${-30 + t * 1.5}Q${-112} ${-2 + t} ${-88} -4Q-60 2 -36 -8Z`, CROC, { x: -4, y: -5 }); p.path(`M-52 -40l-5 -9l-8 7M-70 -36l-6 -9l-7 9M-87 -25l-8 -8l-4 11`, CROC2, 3.2); };
      const jaw = () => p.at(44, -34 + (v < 0 ? -8 : 0), 1, q => {
        const up = -0.62 * m, dn = 0.24 * m, n = m > 0.5; if (v > 0) {
          q.at(0, 6, 1, r => { r.cel('M-14 -8Q20 -10 52 -4Q62 0 58 7Q30 15 -8 13Z', BELLY, { x: -3, y: -3, lw: 3.8 }); if (n) r.path('M-6 -7Q22 -9 50 -3L48 2Q20 0 -4 2Z', '#a83a4a', 0); for (let i = 0; i < 5; i++) r.path(`M${8 + i * 10} ${-6 + i * 0.6}l4 -9l4 9z`, i === 3 ? TOOTH : '#fff', 2.6); }, dn);
          q.at(-4, 0, 1, r => { r.cel('M-20 6Q-26 -22 -4 -25Q14 -25 24 -14Q44 -14 58 -13Q70 -8 64 3Q40 8 10 6Z', CROC, { x: -5, y: -5 }); if (!p.halo) r.path('M56 -10q3 -5 6 -1M20 -8q10 2 22 0', null, 2.8, CROC2); for (let i = 0; i < 6; i++) r.path(`M${12 + i * 9} 4l3.6 ${n ? 9 : 7}l3.8 ${n ? -9 : -7}z`, i === 1 || i === 4 ? TOOTH : '#fff', 2.6); if (n && !p.halo) r.path('M22 13l0 -6M19 10l6 0', null, 0).at(26, 12, 0.7, u => u.path('M0 -9L2 -2L9 0L2 2L0 9L-2 2L-9 0L-2 -2Z', '#ffffff', 2)); 
            r.ball(-6, -26, 10.5, 10, CROC, 3.6).ball(9, -27, 9.6, 9.4, CROC, 3.6); eyes(r, 2.5, -26, 7.6, 1.05, P, { c: '#fff3b0', lid: CROC, cool: true }); }, up);
          q.mark('mouth', 48, -4).mark('tip', 58, -8);
        } else { q.cel('M-22 8Q-28 -20 -4 -24Q14 -24 24 -13Q44 -13 58 -10Q68 -4 60 5Q30 12 -22 8Z', CROC, { x: -5, y: -5 }); for (const x of [-6, 9]) q.ball(x, -25, 10, 9.4, CROC, 3.6); q.path('M20 -7q12 3 26 1', null, 2.8, CROC2); q.mark('mouth', 50, -4).mark('tip', 58, -8); }
      }, P.head * 0.6);
      if (v < 0) jaw(); tail(); leg(-28, 0, 1); leg(30, 1, 1);
      p.cel('M-44 -10Q-54 -46 -14 -50Q28 -52 50 -34Q56 -16 40 -8Q0 2 -44 -10Z', CROC, { x: -7, y: -7 }).path('M-38 -12Q0 -2 40 -11', null, 3, CROC2); if (v > 0) p.path('M-36 -9Q0 3 40 -8L44 -14Q0 -4 -40 -14Z', BELLY, 3);
      for (const [x, y] of [[-30, -24], [-6, -19], [20, -22]]) if (!p.halo) p.path(`M${x} ${y}q4 -4 8 0M${x + 11} ${y + 3}q4 -4 8 0`, null, 2.8, CROC2);
      pad(p, -26, -42, 19, 10, PAD, 0.1); pad(p, 22, -44, 17, 9, '#6bab58', 2.6); pad(p, -2, -47, 21, 11, lite(PAD, 0.12), -0.2); pad(p, -12, -34, 12, 6.5, '#6bab58', 1.2);
      lotus(p, -20, -46, 1.05, bl, -0.14 + 0.05 * w); lotus(p, 9, -50, 1.28, bl, 0.08 + 0.05 * w); A.crack(p, 'M36 -30l6 5l-3 5l6 4');
      if (P.angry < 0.5 && !p.halo && !P.dead) p.at(10, -84 + 2 * w, 1, q => { for (const e of [-1, 1]) q.ell(0, -3, 9, 2.5, '#dff6ff', 2, undefined, e * (0.5 + 0.12 * (Math.floor(P.step * 16) % 2))); q.path('M-9 1L6 -1', null, 5).path('M-9 1L6 -1', null, 2.2, '#4fa8d8').dot(7, -1.5, 2.8, '#4fa8d8', 2); });
      leg(-34, 1, 0); leg(26, 0, 0); if (v > 0) jaw(); if (P.sink > 0.25) p.at(4, -P.sink * 106, 1, q => { q.cel('M-84 10Q-70 -5 -48 -3Q-26 -11 -4 -5Q22 -12 44 -4Q74 -7 90 10Z', '#5fb0bd', { x: -4, y: -3, lw: 3.6 }); if (!p.halo) q.path('M-56 3q9 -4 18 0M4 2q10 -4 20 0M50 4q8 -4 16 0', null, 3, '#d6f4f6'); });
      p.mark('top', 6, -96);
    } });

  // ------------------------------------------------------------ เจ้าถิ่น: ปู่ปลาบึกหลังวิหาร แบกศาลาไม้ที่จมน้ำ มีป้ายห้ามตกปลา โคมแกว่งและหิ่งห้อยวน
  const FISH = '#7f93b5', FISH2 = '#566a90', FBEL = '#e9e4ea', MOSS = '#7fae5a';
  // โคมกระดาษแขวน
  const lantern = (p, x, y, k, sw, mad) => p.at(x, y, k, q => { const c = mad ? '#ff6a4a' : LAMP; fade(q, 0.28, () => q.dot(0, 17, 19, c, 0)); q.path('M0 0L0 6', null, 3); q.ell(0, 17, 10, 11, c, 3.4); if (!q.halo) q.ell(0, 18, 5.5, 7, mad ? '#ffd0a0' : LAMP2, 0).path('M-8 12Q0 15 8 12M-8 22Q0 25 8 22', null, 1.8, mad ? '#a52a30' : '#c9702a'); q.path('M-5 6.5l10 0M-5 27.5l10 0', null, 5.5).path('M-4 6.5l8 0M-4 27.5l8 0', null, 2.2, '#7a3b2a').path('M0 29l0 8', null, 3.2, '#d9482f'); }, sw);
  const pavilion = (p, P, v, mad) => {
    const a = P.step * TAU, w = sin(a), sw = 0.16 * w + P.lean * 1.2 + 0.25 * P.stride * w; const T = TEAK, T2 = dark(TEAK, 0.3);
    p.cel('M-46 6L-40 -5L42 -5L48 6Q0 14 -46 6Z', T2, { x: 0, y: -4, lw: 3.8 }); for (const x of [-30, 32]) p.path(`M${x} -4L${x * 0.94} -42`, null, 9).path(`M${x} -4L${x * 0.94} -42`, null, 4.4, T2);
    if (!p.halo) fade(p, 0.9, () => p.path('M-32 -6L-30 -42L32 -42L34 -6Z', mad ? '#7a2f35' : '#4a3a52', 0)); lantern(p, 1, -41, 0.92, sw * 0.8, mad);
    for (const x of [-38, 40]) p.path(`M${x} 2L${x * 0.92} -42`, null, 10.5).path(`M${x} 2L${x * 0.92} -42`, null, 5.4, T); p.path('M-39 -10L-20 -9M22 -9L41 -10M-38 -19L-22 -18', null, 7).path('M-39 -10L-20 -9M22 -9L41 -10M-38 -19L-22 -18', null, 3, T); for (const x of [-31, 31]) p.path(`M${x} -10l0 9`, null, 3.4);
    // หลังคาซ้อนสองชั้น ปลายงอน กระเบื้องแหว่ง
    const tier = (y, W, H, c) => { p.cel(`M${-W} ${y}Q${-W - 9} ${y - 3} ${-W - 12} ${y - 12}Q${-W * 0.62} ${y - H * 0.35} ${-W * 0.34} ${y - H}L${W * 0.34} ${y - H}Q${W * 0.62} ${y - H * 0.35} ${W + 12} ${y - 12}Q${W + 9} ${y - 3} ${W} ${y}Q0 ${y + 8} ${-W} ${y}Z`, c, { x: -6, y: -4, in: q => { for (let i = 1; i < 3; i++) q.path(`M${-W - 8} ${y - H * i / 3 + 2}Q0 ${y - H * i / 3 + 9} ${W + 8} ${y - H * i / 3 + 2}`, null, 2.4, dark(c, 0.3)); for (let i = -4; i < 5; i++) q.path(`M${i * W * 0.24} ${y + 6}L${i * W * 0.15} ${y - H}`, null, 2, dark(c, 0.3)); } }).path(`M${-W - 2} ${y - 1}Q0 ${y + 8} ${W + 2} ${y - 1}`, null, 6).path(`M${-W - 1} ${y - 1}Q0 ${y + 8} ${W + 1} ${y - 1}`, null, 2.6, '#f0b060'); };
    tier(-40, 52, 25, ROOF); p.path('M-15 -64L16 -64L16 -72L-15 -72Z', T2, 3.4); tier(-69, 28, 24, lite(ROOF, 0.1)); p.path('M-10 -93Q0 -90 11 -93', null, 8).path('M-10 -93Q0 -90 11 -93', null, 3.8, '#f0b060').path('M-12 -93q-8 -3 -7 -11M13 -93q8 -3 7 -11', null, 6.5).path('M-12 -93q-8 -3 -7 -11M13 -93q8 -3 7 -11', null, 2.8, '#f0b060');
    if (!p.halo) p.path('M22 -53l12 3l-3 9l-11 -3z', '#3b2a35', 2.8).path('M-38 -44q6 -9 14 -4q6 -6 9 2z', MOSS, 2.6);
    for (const [x, k, o] of [[-61, 1, 0], [61, 1, 1.4]]) lantern(p, x, -51, k, sw + 0.1 * sin(a + o), mad);
    // ป้ายห้ามตกปลา
    p.at(v > 0 ? -24 : 22, v > 0 ? -21 : -12, 1, q => { q.path('M0 6L0 26', null, 6).path('M0 6L0 26', null, 2.6, T); q.cel('M-13 -12L13 -10L12 9L-12 8Z', CREAM, { x: -2, lw: 3.2 }); if (!p.halo) q.path('M3 -7L3 0Q3 5 -1.5 4Q-4 3 -4 0', null, 2.6).dot(0, -1, 8, null, 2.6, '#d9342f').path('M-5.6 -6.6L5.6 4.6', null, 2.6, '#d9342f'); }, 0.07 + 0.04 * w);
  };
  def('ปู่ปลาบึกหลังวิหาร', { w: 76, h: 136, shade: 1.05, gait: 'crawl', walk: 1.2, idle: 2.6, melee: 'z06_whip', meleeColor: '#d6ecff', die: 'crumble', glow: '#ffe27a', bits: FISH, moves: { wave: 'z06_spout', slam: 'z06_flop', summon: 'z06_call' }, colors: { wave: '#8fe0ff', slam: '#c9b08a', summon: '#e8ff7a' }, rest: { hF: [16, 14], hB: [-10, 14] },
    draw: sized(0.88, (p, P, v) => {
      const a = P.step * TAU, w = sin(a), s = P.stride, mad = P.hp < 0.5 || P.phase > 1, m = P.mouth, call = P.style === 'z06_call' ? P.open * P.angry : 0;
      const flies = front => { const n = mad ? 12 : 8; for (let i = 0; i < n; i++) { const b = a * (i % 2 ? 1 : -1) + i * TAU / n, d = sin(b); if ((d > 0) === front) fly(p, cos(b) * (96 + (i % 3) * 9), -80 + d * 26 - (i % 4) * 14 - 26 * call, 0.5 + 0.5 * sin(a * 2 + i * 1.7)); } };
      const tail = () => { const t = 7 * sin(a + 0.8); p.cel(`M-58 -46Q-84 -44 -98 ${-34 + t * 0.5}Q-122 ${-66 + t} -130 ${-54 + t}Q-120 ${-34 + t} -118 ${-24 + t}Q-124 ${-8 + t} -132 ${2 + t}Q-112 ${6 + t} -96 -14Q-78 -6 -56 -10Z`, FISH, { x: -5, y: -5 }).path(`M-102 ${-30 + t}L-122 ${-48 + t}M-104 ${-24 + t}L-116 ${-24 + t}M-102 ${-18 + t}L-120 ${-4 + t}`, null, 2.8, FISH2); };
      // ครีบอกใช้เดินบนโคลน
      const fin = (x, i, far) => { const ph = a + i * 3.14, fx = x + sin(ph) * 13 * s, lift = Math.max(0, cos(ph)) * 10 * s + (P.style === 'z06_flop' ? 18 * P.angry * clamp(P.z / 22, 0, 1) : 0), y = far ? -10 : 2, c = far ? dark(FISH2, 0.2) : FISH2; p.cel(`M${x - 13} ${-26 + (far ? -6 : 0)}Q${fx - 24} ${-12 - lift} ${fx - 22} ${y - lift}Q${fx - 12} ${y - 5 - lift} ${fx - 7} ${y + 3 - lift}Q${fx + 3} ${y - 5 - lift} ${fx + 9} ${y + 3 - lift}Q${fx + 16} ${y - 5 - lift} ${fx + 26} ${y - lift}Q${fx + 20} ${-18 - lift} ${x + 12} -28Z`, c, { x: -4 }).path(`M${x - 4} ${-20 - lift * 0.5}L${fx - 10} ${y - 5 - lift}M${x + 4} ${-20 - lift * 0.5}L${fx + 10} ${y - 5 - lift}`, null, 2.8, dark(c, 0.3)); };
      const body = () => {
        p.cel('M-66 -10Q-82 -52 -40 -66Q6 -80 48 -66Q82 -54 82 -28Q80 -6 46 -3Q-20 4 -66 -10Z', FISH, { x: -8, y: -9 }); p.path('M-60 -11Q-14 2 46 -4Q70 -6 78 -18Q40 -10 -10 -16Q-44 -20 -62 -17Z', FBEL, 3.2);
        if (!p.halo) { for (const [x, y, r] of [[-44, -40, 6], [-28, -52, 4.4], [-22, -32, 5], [-52, -26, 3.8], [-6, -44, 4]]) p.ell(x, y, r * 1.2, r, FISH2, 0); p.path('M-62 -46q8 -12 18 -6q8 -10 16 0q-6 8 -14 5q-10 8 -20 1z', MOSS, 3); A.crack(p, mad ? 'M-36 -24l8 6l-4 7l8 5M-12 -28l6 6l-3 6l7 5' : 'M-36 -24l8 6l-4 7l8 5', mad ? 3.4 : 2.6); }
      };
      const whisk = (x0, y0, h, c, w0, k) => { const x1 = x0 + 34 + h[0] * 1.25, y1 = y0 + 10 + h[1] * 1.15 + 3 * sin(a + k), cx = x0 + 26 + h[0] * 0.3, cy = Math.min(y0, y1) - 16 + (h[1] > 0 ? 12 : 0), d = `M${x0} ${y0}Q${cx} ${cy} ${x1} ${y1}q${6 + 2 * w} ${h[1] < 0 ? -9 : 7} ${15} ${h[1] < 0 ? -4 : 1}`; p.path(d, null, w0 + 6).path(d, null, w0, c); return [x1 + 13, y1]; };
      const head = () => p.at(46, -40 + (v < 0 ? -10 : 0), 1, q => {
        let t = [40, 0]; if (v > 0) {
          whisk(8, 6, [P.hB[0] - 18, P.hB[1]], dark(FISH2, 0.12), 5.5, 2);
          q.cel('M-34 14Q-42 -26 -6 -33Q30 -36 50 -12Q58 2 50 12Q26 26 -4 24Q-26 24 -34 14Z', FISH, { x: -6, y: -7 }); q.path('M-30 16Q0 30 34 21Q50 15 53 4Q24 14 -8 10Q-24 8 -33 8Z', FBEL, 3);
          if (m > 0.2) { q.cel(`M-2 4Q26 ${2 - 5 * m} 54 -2Q56 ${10 + 14 * m} 30 ${14 + 16 * m}Q6 ${14 + 15 * m} -2 4Z`, '#7a2540', { lw: 4 }).ell(28, 9 + 15 * m, 14, 2 + 6 * m, '#f08aa0', 2.8); q.path(`M10 ${3 - m}l4 8l5 -8zM38 ${1 - m}l4 8l5 -8z`, '#fff', 2.6); } else q.path('M-4 3Q26 14 54 0', null, 4.4).path('M-4 3q-5 -2 -6 -6', null, 3);
          q.dot(44, -10, 2, A.LINE, 0).dot(50, -7, 1.8, A.LINE, 0);
          eyes(q, 12, -15, 14, 1.35, P, mad ? { glow: '#ffd34e', lid: FISH } : { c: '#fff6dc', lid: FISH, cool: true });
          for (const e of [-1, 1]) { const x = 12 + e * 14, up = P.angry > 0.4 || mad, d = up ? (e < 0 ? 5 : -2) : 0; q.cel(`M${x - 14} ${-27 + (up ? (e < 0 ? -4 : 5) : 0)}Q${x - 12} ${-40 - d * 0.3} ${x} ${-38}Q${x + 13} ${-40} ${x + 15} ${-26 + (up ? (e < 0 ? 5 : -4) : 2)}Q${x + 7} ${-29 + d * 0.4} ${x + 3} ${-23 + d}Q${x - 3} ${-29} ${x - 14} ${-27 + (up ? (e < 0 ? -4 : 5) : 0)}Z`, mad ? '#ffe9c4' : '#ffffff', { x: -3, dark: '#b9c4d9', lw: 3.4 }); }
          // เคราขาวกับหนวดหน้า
          if (m < 0.35) q.cel(`M14 20Q16 40 ${27 + 2 * w} 46Q32 36 36 18Q25 24 14 20Z`, '#ffffff', { x: -3, dark: '#b9c4d9', lw: 3.4 }); t = whisk(46, 2, P.hF, FISH2, 6.5, 0);
        } else { t = whisk(40, -2, P.hF, FISH2, 6.5, 0); whisk(14, -14, P.hB, dark(FISH2, 0.12), 5.5, 2); q.cel('M-34 22Q-42 -24 -4 -31Q30 -32 46 -8Q52 8 40 22Z', FISH, { x: -6, y: -7 }); if (!p.halo) q.path('M-10 -18q10 6 24 2', null, 3, FISH2); }
        q.mark('tip', t[0], t[1]).mark('mouth', 56, 8); if (P.style === 'z06_spout') q.mark('tip', 56, 8);
      }, P.head * 0.5);
      flies(false); if (v < 0) head(); tail(); fin(-26, 0, 1); fin(38, 1, 1); if (v > 0) p.at(-10, -64, 0.94, q => pavilion(q, P, v, mad), -0.09 + P.lean * 0.5 + 0.02 * w); body(); if (v < 0) p.at(-10, -58, 0.94, q => pavilion(q, P, v, mad), -0.09 + P.lean * 0.5 + 0.02 * w); if (v > 0) head(); fin(-38, 1, 0); fin(22, 0, 0); flies(true); p.mark('top', -8, -172);
    }) });

  // กรอบภาพ: สร้างด้วย set2/tools/build_boxes.js ห้ามแก้มือ
  /*BOXES*/
  Object.assign(A.BOXES = A.BOXES || {}, {
    'กบโคมใบบัว': {"idle|":[-45,-99,52,12],"walk|":[-48,-99,55,21],"hurt|":[-53,-99,51,13],"die|":[-44,-99,51,12],"wind|bite":[-51,-99,51,12],"strike|bite":[-51,-99,60,14],"recover|bite":[-44,-99,60,14],"wind|z06_spout":[-52,-99,51,15],"strike|z06_spout":[-52,-98,59,15],"recover|z06_spout":[-44,-99,59,14]},
    'ยุงหลอดกาแฟ': {"idle|":[-56,-99,61,3],"walk|":[-50,-101,62,1],"hurt|":[-58,-99,73,3],"die|":[-56,-99,64,6],"wind|bite":[-56,-99,70,3],"strike|bite":[-57,-99,70,6],"recover|bite":[-57,-99,60,6],"wind|swoop":[-59,-99,66,3],"strike|swoop":[-59,-99,67,8],"recover|swoop":[-56,-99,67,8]},
    'ต้นโกงกางเดินได้': {"idle|":[-48,-118,53,12],"walk|":[-51,-119,53,12],"hurt|":[-50,-117,53,12],"die|":[-54,-117,54,16],"wind|melee":[-48,-129,53,12],"strike|melee":[-46,-129,62,12],"recover|melee":[-48,-126,62,12],"wind|thread":[-60,-129,60,12],"strike|thread":[-60,-129,69,12],"recover|thread":[-48,-126,69,12]},
    'จระเข้บัวลอย': {"idle|":[-124,-97,116,13],"walk|":[-124,-97,116,13],"hurt|":[-124,-95,116,13],"die|":[-124,-92,116,14],"wind|z06_chomp":[-124,-95,116,13],"strike|z06_chomp":[-124,-92,116,13],"recover|z06_chomp":[-124,-95,116,13],"wind|z06_lurk":[-124,-95,116,13],"strike|z06_lurk":[-124,-92,116,13],"recover|z06_lurk":[-124,-95,116,13],"wind|charge":[-124,-95,116,13],"strike|charge":[-124,-92,116,13],"recover|charge":[-124,-95,116,13]}
  });
})(typeof self !== 'undefined' ? self : globalThis);
