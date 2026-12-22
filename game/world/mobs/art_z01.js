// art_z01.js — มอนโซน 1 ทุ่งกังหันลม   ท่าเฉพาะตัวอยู่ใน STYLES ขึ้นต้น z1_   v = 1 เห็นหน้า, -1 เห็นหลัง  หันขวา เท้าอยู่ 0,0
(function (root) {
  const A = root.AldriaMobs, { def, eyes, mouth, dark, lite, LINE, STYLES } = A, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;
  const cl = (x, a, b) => Math.max(a === undefined ? 0 : a, Math.min(b === undefined ? 1 : b, x)), mix = (a, b, k) => a + (b - a) * k;
  const rope = (p, d, w, c) => p.path(d, null, w + 4.6).path(d, null, w, c);                                   // เส้นสีมีขอบ
  const hi = (p, d, w, c) => p.halo ? p : p.path(d, null, w, c);                                               // ไฮไลต์ ไม่มีขอบ
  const shade = (p, d, a) => { if (p.halo) return p; const g = p.g, o = g.globalAlpha; g.globalAlpha = o * (a || 0.2); p.path(d, '#2a1238', 0); g.globalAlpha = o; return p; };
  const fade = (p, a, fn) => { const g = p.g, o = g.globalAlpha; g.globalAlpha = o * a; fn(p); g.globalAlpha = o; };
  // ก้อนปุย: วงกลมหลายวงขอบเดียว มีเงาและไฮไลต์ต่อก้อน   L = [[x, y, r], …]
  const puffs = (p, L, c, k, o) => { o = o || {}; for (const [x, y, r] of L) p.dot(x, y, r * k, LINE, 4.2); if (p.halo) return; for (const [x, y, r] of L) p.dot(x, y, r * k + 0.4, o.dark || dark(c, 0.3), 0); for (const [x, y, r] of L) p.dot(x - r * 0.14, y - r * 0.17, r * k * 0.86, c, 0); for (const [x, y, r, h] of L) if (h) p.path(`M${x - r * 0.62} ${y - r * 0.18}Q${x - r * 0.5} ${y - r * 0.68} ${x + r * 0.02} ${y - r * 0.72}`, null, 4, o.lite || lite(c, 0.5)); };
  // เวลาจริงของเจ้าถิ่น (วาดสด): หมุนต่อเนื่องแม้ความเร็วเปลี่ยน   ตั้ง AldriaMobs.CLOCK เป็นวินาทีเพื่อหยุดเวลาตอนถ่ายภาพ
  const now = () => A.CLOCK !== undefined ? A.CLOCK : (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
  const wheel = () => { let t0 = now(), a = 0.35; return speed => { const t = now(), dt = cl(t - t0, 0, 0.1); t0 = t; return (a = (a + speed * dt) % TAU); }; };

  // ============================================================ กระต่ายหูทิวลิป
  const petal = 'M0 1C-10 -3 -10 -15 0 -23C10 -15 10 -3 0 1Z', PINK = '#f583ab', PINK2 = '#d9558a', LEAF = '#5f9e45';
  // o: 0 ตูม 1 บานเต็ม
  const tulip = (p, o, k) => p.at(0, 0, k || 1, q => {
    q.at(0, 0, [0.9, 0.94], r => r.path(petal, PINK2, 3.6)); if (o > 0.5) for (const e of [-1, 0, 1]) { q.path(`M0 -4L${e * 6 * o} ${-19 - 2 * o}`, null, 2.4, '#8a5a2a').dot(e * 6 * o, -19 - 2 * o, 2.6, '#ffd94a', 2); }
    for (const e of [-1, 1]) q.at(e * 2, 0, 1, r => r.cel(petal, PINK, { x: -3, y: -2, lw: 3.6, dark: PINK2 }), e * (0.12 + 0.8 * o)); q.at(0, 1, [0.95, 0.86 - 0.24 * o], r => { r.cel(petal, lite(PINK, 0.22), { x: -3, y: -2, lw: 3.6, dark: PINK }); hi(r, 'M-3.5 -6Q-5 -12 -1.5 -17', 2.6, '#ffe3ee'); });
    q.path('M-5 0Q0 5 5 0', null, 5, LEAF);
  });
  STYLES.z1_bound = { w: { z: 58, rot: -0.3, dx: -12, sy: 1.12, sx: 0.92, mouth: 0.6 }, h: { z: 0, rot: 0.22, dx: 26, sy: 0.82, sx: 1.18, mouth: 1 }, fw: 'dive', fa: 'arc', atk: 0.5 };
  STYLES.z1_bop = { w: { rot: -0.2, dx: -9, sy: 0.8, sx: 1.14, mouth: 0.3 }, h: { rot: 0.22, dx: 17, z: 10, sy: 1.08, sx: 1.02, mouth: 1 }, fa: 'arc' };
  def('กระต่ายหูทิวลิป', { w: 25, h: 54, gait: 'hop', walk: 0.66, idle: 1.5, melee: 'z1_bop', die: 'fall', bits: PINK, moves: { swoop: 'z1_bound' },
    draw(p, P, v) {
      const a = P.step * TAU, s = P.stride, up = s > 0.5 ? Math.max(0, sin(a)) : 0, air = Math.max(up, P.style === 'z1_bound' ? P.angry * cl((P.sy - 0.85) * 4) : 0), CR = '#fff1da', bud = P.hurt || P.dead, bloom = bud ? 0 : cl(0.38 + P.open * 0.5 + 0.7 * P.angry);
      p.at(0, -up * 17, 1, q => {
        const foot = (x, y, r) => q.at(x, y, 1, f => f.cel('M-9 2Q-10 -6 0 -6Q13 -7 13 -1Q13 3 5 3.5Q-6 4 -9 2Z', CR, { x: -2, y: -2, lw: 3.6 }), r), ear = (x, y, e) => { const t = e * 0.36 + (s > 0.5 ? -0.42 * cos(a) : 0.05 * P.flap * e) - 0.1 + (bud ? e * 0.5 - 0.5 : 0) - 0.12 * P.angry + (e < 0 && s < 0.5 && !P.angry ? -0.22 * (P.step > 0.5 && P.step < 0.8 ? 1 : 0) : 0); q.at(x, y, 1, r => { rope(r, `M0 4Q${-e * 4} -8 0 -18`, 5, LEAF); r.at(0, -17, 1, t2 => tulip(t2, bloom, 0.84), e * 0.1); }, t); };
        const body = () => q.ball(-8, -15, 17, 14.5, CR), head = () => q.ball(7, -24, 17.5, 15.5, CR);
        const tail = (x, y, k) => q.at(x, y, k, t => { for (const [r, c] of [[-0.75, dark(LEAF, 0.15)], [0.15, LEAF]]) t.at(0, 0, 1, u => { u.cel('M2 2C-8 5 -20 0 -24 -12C-12 -14 0 -10 2 2Z', c, { x: -1, y: -4, lw: 3.6 }); hi(u, 'M-3 -2Q-11 -5 -18 -10', 2.2, '#b9dd8a'); }, r + 0.12 * P.flap); });
        foot(-11 - air * 6, -3 + air * 3, air * 0.9); if (v > 0) { tail(-22, -17, 0.8); body(); ear(-1, -35, -1); ear(15, -35, 1); head(); }
        else { ear(-1, -35, -1); ear(15, -36, 1); head(); body(); tail(-9, -16, 1.05); }
        foot(-3 - air * 7, -2 + air * 4, air * 0.9);
        if (v > 0) {
          for (const x of [8, 16]) q.ball(x + air * 4, -5 - air * 5, 4.6, 4.4, CR, 3.4);
          eyes(q, 11, -26, 7, 0.86, P); if (!p.halo) for (const x of [0, 21.5]) q.ell(x, -19, 3.4, 2.4, '#ffb3bf', 0);
          q.path('M9 -21.5L14.5 -21.5L11.7 -18.8Z', '#e0607a', 2.2); if (P.mouth > 0.25) q.ell(11.7, -14, 4.6, 2 + 3.4 * P.mouth, '#5a1f33', 2.8); else q.path('M7.5 -16.6Q9.6 -14.6 11.7 -17Q13.8 -14.6 16 -16.6', null, 2.6); q.path(`M9.2 ${-15.6 - P.mouth}l5 0l-.3 ${4.8 + P.mouth}l-4.4 0z`, '#fff', 2);
        }
        q.mark('mouth', 15, -15).mark('tip', 22, -24).mark('top', 8, -72);
      });
    } });

  // ============================================================ ผึ้งแบกถังน้ำผึ้ง
  const HONEY = '#f5a81c', HON2 = '#ffd35c', WOOD = '#b9793f';
  STYLES.z1_pour = { w: { lift: 1, tilt: -0.55, tw: -0.22, z: 12, mouth: 0.6 }, h: { lift: 1, tilt: 2.35, tw: 0.3, z: 2, dx: 7, mouth: 1 }, fw: 'orb', fa: 'spit', atk: 0.7 };
  STYLES.z1_sting = { w: { tw: 0.55, dx: -9, z: 9, mouth: 0.3 }, h: { tw: -1.15, dx: 22, z: -4, mouth: 0.8 }, fa: 'stab', atk: 0.45 };
  def('ผึ้งแบกถังน้ำผึ้ง', { w: 33, h: 68, fly: 26, gait: 'float', idle: 1.1, walk: 0.8, melee: 'z1_sting', die: 'drop', bits: HONEY, rest: { lift: 0, tilt: 0, tw: 0 }, moves: { poison_pool: 'z1_pour' }, colors: { poison_pool: HONEY },
    draw(p, P, v) {
      const a = P.step * TAU, sway = 0.13 * sin(a) * (1 - P.angry), sag = 2.4 * sin(a + 1), Y = '#ffc936', B = '#5b3440', bx = mix(5 + sway * -20, P.tilt < 0 ? 37 : 29, P.lift), by = mix(5 + sag, P.tilt < 0 ? -40 : -30, P.lift);
      const wing = (far) => { const w = (Math.round(P.step * 8 + P.angry * 7) % 2 ? 1 : -1) * 0.34 - (far ? 0.12 : 0); p.at(far ? -4 : -14, -48, 1, q => fade(q, p.halo ? 1 : 0.86, r => { r.cel('M0 2C-22 0 -40 -14 -34 -27C-26 -36 -4 -22 2 0Z', '#dff3ff', { x: -2, y: -3, lw: 3.4, dark: '#a9d3ee' }).cel('M0 3C-16 6 -30 6 -32 -3C-24 -9 -8 -6 2 1Z', '#cdeaff', { x: -2, y: -2, lw: 3.2, dark: '#9cc8e6' }); hi(r, 'M-8 -7Q-20 -14 -28 -24', 2, '#ffffff'); }), (far ? 0.5 : 0) + w); };
      const bucket = () => {
        const t = P.tilt + sway * 1.6; p.at(bx, by, 1, q => {
          rope(q, 'M-12 -9Q0 -32 12 -9', 2.6, '#8a8494'); q.cel('M-14.5 -10L14.5 -10L11.5 13Q0 18 -11.5 13Z', WOOD, { x: -4, y: -1, dark: '#855026' }); q.path('M-5 -8L-4 15M5 -8L4 15', null, 2, '#855026'); q.path('M-13.4 -3Q0 1.5 13.4 -3M-12.2 8Q0 12.5 12.2 8', null, 4.6, '#6f6877');
          q.ell(0, -10, 14.5, 5, '#855026', 3.6).ell(0, -9.6, 11.5, 3.4, HONEY, 0); if (P.tilt < 1.2) q.path('M3 -8Q3 2 4.4 4Q7.5 7 9 3.4Q9.4 -2 11.6 -7.4Z', HONEY, 2.6); hi(q, 'M-6 -10.6L0 -11.4', 2.2, '#fff0b8'); q.mark('tip', 0, -13);
        }, t);
        if (P.tilt > 1.5) { const k = cl((P.tilt - 1.5) / 0.7), x = bx + 13, y = by + 8; p.path(`M${x - 5} ${y - 5}Q${x + 2} ${y - 9} ${x + 8} ${y - 3}Q${x + 11} ${y + 22 * k} ${x + 9} ${y + 47 * k}Q${x + 2} ${y + 54 * k} ${x - 4} ${y + 47 * k}Q${x - 4} ${y + 18 * k} ${x - 5} ${y - 5}Z`, HONEY, 3.4); hi(p, `M${x - 0.5} ${y}Q${x + 2} ${y + 16 * k} ${x + 0.5} ${y + 38 * k}`, 3, HON2); p.ell(x + 3, y + 50 * k, 15 * k + 3, 5 * k + 2, HONEY, 3.2); }
        else if (P.lift < 0.5) { const d = (P.step * 2) % 1; p.path(`M${bx + 7} ${by + 13 + d * 16}q3.4 5 0 7.4q-3.4 -2.4 0 -7.4z`, HONEY, 2.2); }
      };
      const legs = () => { const hx = bx, hy = by - 21 * cos(P.tilt * 0.5); for (const [x, y] of [[-9, -17], [6, -14]]) p.limb(x, y, (x + hx) / 2 + (x < 0 ? -4 : 5), (y + hy) / 2 + 1, hx + (x < 0 ? -4 : 3) + 14 * P.lift * (x > 0 ? 0.2 : -0.6), hy + 8 * P.lift, 3.6, B); };
      wing(true); if (v < 0) { legs(); bucket(); }
      p.at(0, -34, 1, q => {
        q.g.translate(0, 34); q.path('M-24 -31L-37 -27L-25 -24Z', B, 3.4); if (P.style === 'z1_sting') q.mark('tip', -38, -27);
        q.cel('M-29 -30C-29 -48 -12 -55 4 -54C22 -53 30 -42 29 -31C28 -18 14 -12 -2 -13C-18 -13 -29 -18 -29 -30Z', Y, { x: -5, y: -5, dark: '#e0941f', in: r => { r.path('M-20 -56Q-26 -34 -18 -10M-6 -58Q-12 -34 -4 -8', null, 8.6, B); if (v < 0) r.path('M10 -58Q5 -34 12 -8', null, 8.6, B); } }); hi(q, 'M-12 -47Q-4 -51 4 -50', 4, '#fff0ae');
        if (v > 0) { eyes(q, 14, -32, 8.7, 1.1, P); if (!p.halo) for (const x of [2.5, 26]) q.ell(x, -25, 3.2, 2.3, '#ff9a6a', 0); mouth(q, 14.5, -21, 4, P.mouth); if (P.angry < 0.2 && !P.dead && !p.halo) { const d = P.step; q.path(`M${-1 - d * 6} ${-49 - d * 7}q-4.5 4 -1.6 6.6q4 .6 1.6 -6.6z`, '#aee6ff', 2); } }
        // หมวกฟาง
        q.at(6, -52, 1, h => { h.path('M-6 -9Q-12 -22 -21 -20M9 -10Q14 -24 23 -21', null, 5.4).dot(-21, -20, 3.4, B, 2.6).dot(23, -21, 3.4, B, 2.6); h.cel('M-25 1Q-24 -6 0 -7Q25 -7 26 0Q14 8 0 7Q-16 8 -25 1Z', '#f0d08a', { x: -3, y: -3, dark: '#cfa050' }).cel('M-14 -2Q-14 -19 0 -19Q14 -19 14.5 -2Q0 3 -14 -2Z', '#f0d08a', { x: -4, y: -3, dark: '#cfa050' }); h.path('M-14 -4Q0 1 14.4 -4', null, 5, '#d94f45'); hi(h, 'M-19 0.4Q-12 4 -3 4.4M-8 -14Q-4 -16 0 -16', 2.2, '#fff0c4'); h.path('M20 4l6 3M17 5l3 5', null, 2.6, '#cfa050'); }, -0.1 + P.angry * -0.16 + 0.04 * P.flap);
        q.mark('mouth', 24, -22).mark('top', 9, -74);
      }, P.tw);
      wing(false); if (v > 0) { bucket(); legs(); }
    } });

  // ============================================================ ลูกหญ้าเจ้าชู้กลิ้ง
  // ชั้นหนามงอปลาย: วาดครั้งเดียวแล้วหมุนเอา
  const burr = (n, r0, r1, h, off) => { let d = ''; for (let i = 0; i < n; i++) { const a = (i + (off || 0)) / n * TAU, b = (i + 1 + (off || 0)) / n * TAU, m = (a + b) / 2, P = (r, t) => `${(cos(t) * r).toFixed(1)} ${(sin(t) * r).toFixed(1)}`; d += (i ? 'L' : 'M') + P(r0, a) + `Q${P(r1 * 0.88, m)} ${P(r1, m + h)}Q${P((r0 + r1) / 2, m + h * 0.7)} ${P(r0, b)}`; } return d + 'Z'; };
  const B1 = burr(13, 22, 34, 0.2), B1x = burr(13, 21, 42, 0.12), B2 = burr(11, 14, 25, 0.24, 0.4), B3 = burr(9, 8, 15.5, 0.25);
  STYLES.z1_roll = { w: { roll: -2, dx: -15, bris: 1, sx: 1.06, sy: 0.95, mouth: 0.4 }, h: { roll: -1, dx: 16, bris: 0.9, blur: 1, sx: 1.1, sy: 0.94, mouth: 1 }, fw: 'dust', fa: 'dash', atk: 0.7, run: 1 };
  STYLES.z1_burst = { w: { roll: -0.12, dx: -8, sx: 0.86, sy: 0.86, mouth: 0.2 }, h: { roll: 0.1, dx: 13, bris: 1.25, sx: 1.12, sy: 1.12, mouth: 1 }, fa: 'arc' };
  def('ลูกหญ้าเจ้าชู้กลิ้ง', { w: 31, h: 64, gait: 'roll', walk: 1.05, idle: 1.7, melee: 'z1_burst', die: 'crumble', bits: '#e0c24a', rest: { roll: 0, bris: 0, blur: 0 }, moves: { charge: 'z1_roll' },
    draw(p, P, v) {
      const r = (P.stride > 0.5 && !P.angry ? P.step : 0) * TAU + P.roll * TAU + (P.stride < 0.5 && !P.angry ? 0.09 * P.flap : 0), C1 = '#b3a63a', C2 = '#dcc748', C3 = '#f6e384', bob = P.stride > 0.5 ? Math.abs(sin(P.step * TAU * 1.5)) * 2.5 : 0;
      p.at(0, -31 - bob, 1, q => {
        q.at(0, 0, 1, w => { if (P.bris > 0.35) w.at(0, 0, 0.9 + 0.1 * P.bris, u => u.path(B1x, C1, 4)); else w.path(B1, C1, 4); w.path(B2, C2, 3, '#7d6f22'); w.path(B3, C3, 2.4, '#b89f34');
          // ของที่ติดมา: ใบเมเปิลเขียว ผ้าลายตาราง ถุงเท้าข้างเดียวที่ใครทำหาย ดอกเดซี่
          w.at(-19, -13, 1, u => { u.cel('M0 9C-11 4 -12 -8 -3 -15C8 -11 11 2 0 9Z', '#6fae4c', { x: -2, y: -2, lw: 3.2 }); hi(u, 'M-1 5L-2 -9', 2.2, '#c4e59a'); }, -0.7);
          w.at(17, 17, 1, u => { u.cel('M-9 -7L8 -9L10 7L3 5L0 9L-7 6Z', '#e05a4e', { x: -2, y: -2, lw: 3.2 }); hi(u, 'M-8 -1L9 -2M-1 -7L1 6', 2.4, '#ffd6c4'); }, 0.4);
          w.at(-14, 19, 1, u => { u.cel('M-5 -12L5 -12L6 0Q15 1 15 6Q14 10 6 9L-4 9Q-7 4 -5 -12Z', '#7ec3e6', { x: -2, y: -2, lw: 3.2 }); hi(u, 'M-4 -8L5 -8M-4.5 -4L5 -4', 2.6, '#ffffff'); }, 2.6);
          w.at(20, -15, 1, u => { for (let i = 0; i < 6; i++) u.ell(cos(i * TAU / 6) * 5.4, sin(i * TAU / 6) * 5.4, 3.6, 3.2, '#ffffff', 2.2); u.dot(0, 0, 3.4, '#ffc936', 2); });
        }, r);
        shade(q, 'M27 -12Q30 16 6 28Q-14 32 -24 18Q4 26 27 -12Z', 0.22);
        if (P.blur > 0.3 && !p.halo) fade(q, 0.75 * P.blur, () => { for (const k of [0, 1, 2]) { q.g.beginPath(); q.g.arc(0, 0, 25 + k * 5, 2.2 + k * 0.9, 3.7 + k * 0.9); q.ink(null, null, 4, '#fff2ac'); } });
        if (v > 0) { q.path('M-10 -4Q-9 -16 5 -16Q21 -17 22 -4Q22 9 6 9Q-9 9 -10 -4Z', '#3f2f16', 3); q.at(0, 0, 1, e => { eyes(e, 6.5, -4, 7.6, 1.2, P); if (P.mouth > 0.15) mouth(e, 7, 7.5, 5, P.mouth, { teeth: true }); }); for (const [x, e] of [[-1, 1], [14, -1]]) q.at(x, -15, 1, b => b.path('M-7 0Q-5 -6 0 -4Q5 -8 7 -1Q0 4 -7 0Z', C3, 2.8), e * (P.angry > 0.4 ? 0.5 : -0.25)); }
        q.mark('mouth', 18, 6).mark('tip', 32, -4).mark('top', 0, -44);
      });
    } });

  // ============================================================ แกะพายุ
  const bolt = (p, x, y, s, r) => p.at(x, y, s, q => q.path('M3 -14L-7 2L0 2L-5 14L9 -3L1 -3L6 -14Z', '#ffe95e', 3), r || 0);
  STYLES.z1_butt = { w: { lean: -0.3, dx: -12, rot: -0.07, sy: 1.04, mouth: 0.5, puff: 0.5 }, h: { lean: 0.36, dx: 20, rot: 0.06, sx: 1.05, mouth: 1, puff: 0.2 }, fa: 'arc', atk: 0.5 };
  STYLES.z1_ram = { w: { lean: 0.42, dx: -16, sy: 0.92, sx: 1.05, stride: 0.6, puff: 1, mouth: 0.2 }, h: { lean: 0.5, dx: 18, sx: 1.1, sy: 0.96, stride: 1.4, puff: 0.3, mouth: 1 }, fw: 'dust', fa: 'dash', atk: 0.7, run: 1 };
  const copper = '#d98646', copper2 = '#a5562c', FACE = '#57496e';
  const horn = (p, k) => p.at(0, 0, k, q => { q.path('M4 4C6 -14 -14 -23 -25 -12C-35 -1 -26 17 -12 14C-1 11 -3 -3 -13 -2', null, 15).path('M4 4C6 -14 -14 -23 -25 -12C-35 -1 -26 17 -12 14C-1 11 -3 -3 -13 -2', null, 9.4, copper); hi(q, 'M0 -7C-7 -16 -18 -16 -25 -8', 3, '#ffc98a'); q.path('M5 -4L-3 -2M-3 -14L-6 -7M-15 -18L-14 -10M-27 -11L-21 -6M-30 3L-22 1M-22 15L-19 8', null, 2.8, copper2); });
  def('แกะพายุ', { w: 58, h: 118, gait: 'heavy', walk: 0.86, idle: 2, melee: 'z1_butt', die: 'fall', bits: '#9d93bd', rest: { puff: 0 }, moves: { charge: 'z1_ram' }, colors: { charge: '#ffe95e', whirl: '#cfd6ff' },
    draw(p, P, v) {
      const a = P.step * TAU, s = P.stride, W = '#9a90bb', k = 1 + 0.05 * P.open + 0.13 * P.puff + (s > 0.5 ? 0.05 * Math.abs(sin(a)) : 0) + 0.04 * P.angry, f = Math.floor(P.step * 8), hx = 40 + P.lean * 20, hy = -66 + P.lean * 46 + P.head * 14;
      const leg = (x, ph, c) => { const fx = x + sin(a + ph) * 12 * s, up = Math.max(0, cos(a + ph)) * 9 * s; p.limb(x, -40, x + sin(a + ph) * 3 * s - 2, -22 - up * 0.4, fx, -7 - up, 9, c); p.at(fx + 1, -up, 1, q => q.cel('M-7.5 -9L7 -9L9.5 0Q0 3 -8.5 0Z', copper, { x: -2, y: -1, lw: 3.6 }).path('M1 -7L1.6 1', null, 2.4, copper2)); };
      const head = () => p.at(hx, hy, 1, q => {
        q.at(-9, -13, [0.82, 0.82], r => horn(r, 1)); 
        if (v > 0) {
          q.cel('M-17 -15C-14 -29 12 -31 18 -14C23 -2 24 12 15 20C8 26 -4 24 -9 15C-15 5 -20 -4 -17 -15Z', FACE, { x: -5, y: -4, dark: '#3f3354' }); q.path('M-3 9C2 3 17 4 19 11C18 21 4 24 -1 18C-4 15 -5 12 -3 9Z', '#7d6d99', 0); q.path('M6 12L8.5 14.5M15 11.5L13.6 14.4', null, 3);
          eyes(q, 5, -7, 9.6, 1.24, P, { c: '#fff3b8', lid: FACE }); if (P.mouth > 0.2) q.ell(10, 20, 6, 2 + 5 * P.mouth, '#5a1f33', 3).path('M7 17l6 0l0 3l-6 0z', '#fff', 1.6); else q.path('M6 19.5Q10 17.4 15 19', null, 3);
        } else { q.cel('M-17 -15C-14 -29 12 -31 18 -14C22 2 16 14 4 15C-10 14 -20 0 -17 -15Z', FACE, { x: -5, y: -4, dark: '#3f3354' }); }
        q.at(-20, -4, 1, r => r.cel('M4 -3C-6 -9 -18 -4 -20 4C-10 8 0 7 5 3Z', '#7d6d99', { x: -2, y: -2, lw: 3.4 }), 0.35 + 0.1 * P.flap - 0.4 * P.angry);
        puffs(q, [[-8, -26, 9], [4, -29, 10, 1], [14, -24, 7]], W, k * 0.98);
        q.at(-6, -11, 1, r => horn(r, 1)); if (v > 0) A.crack(q, 'M-26 -24l5 5l-2 5l6 3');
        q.mark('mouth', 18, 18).mark('tip', 24, 2);
      }, P.lean * 0.7 + P.head * 0.5);
      leg(-30, 3.1, '#3f3354'); leg(16, 0, '#3f3354'); if (v < 0) head();
      // ขนเมฆครึ้ม
      const B = [[-44, -52, 17], [-36, -70, 19, 1], [-14, -82, 22, 1], [12, -78, 20, 1], [26, -60, 18], [18, -42, 17], [-4, -38, 19], [-28, -40, 18], [-8, -60, 26]], C = B.map(([x, y, r, h], i) => [x + sin(a + i * 1.9) * 1.2, y + cos(a + i * 2.3) * 1.2, r, h]);
      // ไก่บอกทิศลมที่ปลิวมาติดขน หมุนติ้วตอนโกรธ
      p.at(-24, -92 - 8 * (k - 1) * 10, 1, q => { rope(q, 'M0 12L0 -16', 2.6, '#8a8494'); const c = cos(0.35 + 0.3 * P.flap + P.angry * 9); q.at(0, -16, [Math.abs(c) < 0.25 ? 0.25 * Math.sign(c || 1) : c, 1], r => { rope(r, 'M-15 0L16 0', 2.6, '#f0c04a'); r.path('M15 -5L24 0L15 5Z', '#f0c04a', 3); r.cel('M-13 -4Q-17 -15 -12 -20Q-8 -13 -2 -12Q3 -13 4 -20Q8 -25 12 -20L16 -17L11 -15Q12 -5 2 -2Q-8 -1 -13 -4Z', '#f0c04a', { x: -2, y: -2, lw: 3.2 }); r.path('M5 -23Q8 -29 11 -23', '#e05a4e', 2.4); }); });
      puffs(p, C, W, k, { dark: '#6c6292', lite: '#cdc6e6' });
      if (!p.halo) { hi(p, 'M-26 -54q5 -9 14 -5M4 -62q8 -6 14 2M-18 -36q8 6 16 0', 3.4, '#6c6292'); }
      const on = P.angry > 0.5 ? 3 : f === 2 || f === 3 ? 1 : f === 6 ? 2 : 0; if (on & 1) bolt(p, -30, -56, 1.05, 0.2); if (on & 2) bolt(p, 8, -52, 1.15, -0.25); if (P.angry > 0.5) { bolt(p, -10, -84, 0.95, 0.5); bolt(p, -48, -36, 0.8, -0.3); }
      if (v < 0) puffs(p, [[-46, -58, 11, 1]], '#b7aed4', k);
      leg(-20, 0.2, '#57496e'); leg(26, 3.3, '#57496e'); if (v > 0) { puffs(p, [[22, -46, 13], [24, -66, 12, 1]], W, k, { dark: '#6c6292', lite: '#cdc6e6' }); head(); }
      p.mark('top', hx, hy - 48);
    } });

  // ============================================================ โมลินโต ตุ่นแบกกังหัน (เจ้าถิ่น วาดสด)
  const FUR = '#846179', FUR2 = '#5f4059', SKIN = '#f2a9a0', STEEL = '#c3cbd9', STONE = '#f1dfbd', spinMill = wheel();
  STYLES.z1_gale = { w: { hF: [-6, 22], hB: [-16, 20], lean: 0.3, head: 0.25, sy: 0.9, sx: 1.05, mouth: 0.3 }, h: { hF: [30, 8], hB: [-30, 8], lean: 0.12, head: -0.1, mouth: 1, sy: 1.02 }, fw: 'coil', fa: 'spin', atk: 3, loop: 1, hits: [6, 0.5] };
  STYLES.z1_slam = { w: { hF: [36, -56], hB: [-24, -54], lean: -0.16, head: -0.12, sy: 1.1, sx: 0.95, z: 4, mouth: 0.7 }, h: { hF: [30, 18], hB: [6, 24], lean: 0.32, head: 0.08, sy: 0.82, sx: 1.16, mouth: 1 }, fw: 'ground', fa: 'quake', atk: 0.8 };
  STYLES.z1_dig = { w: { hF: [36, -56], hB: [10, 6], lean: -0.2, head: -0.1, sy: 1.04, mouth: 0.4 }, h: { hF: [38, 10], hB: [-16, 10], lean: 0.26, head: 0.1, dx: 10, sy: 0.95, sx: 1.05, mouth: 1 }, fa: 'arc', atk: 0.55 };
  const shovel = (p) => { p.cel('M-13 -4Q-15 -12 0 -13Q15 -12 13 -4L14 12Q8 27 0 31Q-8 27 -14 12Z', STEEL, { x: -4, y: -3, dark: '#8892a8' }); p.path('M0 -10L0 20', null, 3, '#8892a8'); hi(p, 'M-8 -5L-8 11', 3.4, '#f4f8ff'); p.path('M-12 13L-6 15M12 13L6 15', null, 2.6, '#8892a8'); };
  const sail = (p, torn) => { rope(p, 'M0 -4L0 -64', 4.6, '#9a6238'); p.cel(torn ? 'M3 -14L19 -13L18 -28L12 -31L19 -37L20 -48L10 -52L8 -60L3 -62Z' : 'M3 -13L19 -13L21 -62L3 -62Z', '#fff6e4', { x: -4, y: 0, lw: 3.4, dark: '#dcc6b8' }); if (!p.halo) { p.path(torn ? 'M3 -26L18 -26M3 -39L18 -39' : 'M3 -26L19.4 -26M3 -39L20 -39M3 -51L20.4 -51', null, 2.6, '#c9a07a'); if (!torn) p.path('M3 -62L21 -62L20.6 -51L3 -51Z', '#e05a4e', 3); } };
  const mill = (p, P, v, rage, ang, fast) => {
    p.cel('M-25 4L-18 -76L18 -76L25 4Q0 12 -25 4Z', STONE, { x: -8, y: 0, dark: '#cdb08c' });
    if (!p.halo) p.path('M-14 -60l9 0M4 -52l9 0M-19 -30l8 0M10 -24l9 0M-12 -12l10 0M-15 -44l7 0', null, 2.6, '#c9ab84');
    const lit = rage > 0.5 || P.angry > 0.6; p.path('M-9 -30Q-9 -44 1 -44Q11 -44 11 -30L11 -18L-9 -18Z', lit ? '#ff9a2e' : '#7a4a5a', 3.4);
    // ผู้เช่าในกังหัน: ลูกเจี๊ยบโผล่หน้าต่าง ตกใจทุกครั้งที่ตุ่นอาละวาด
    if (!p.halo && !P.dead) p.at(1, -19 + (P.angry > 0.5 ? 0 : 3 * Math.max(0, sin(now() * 1.3))), 1, q => { q.path('M-8 0Q-9 -17 0 -17Q9 -17 8 0Z', '#ffe06a', 2.6).path('M-1 -17q1 -4 4 -4', null, 2.4); const r = P.angry > 0.5 ? 1.9 : 1.3; q.dot(-3.4, -10, r, LINE, 0).dot(4.4, -10, r, LINE, 0).path('M-3 -7.5L4.4 -7.5L.7 -2.8Z', '#ff7a2e', 1.8); });
    rope(p, 'M-22 -8Q0 0 22 -8', 4.8, '#8a5630');
    p.cel('M-25 -73Q0 -84 25 -73Q17 -98 2 -116Q-2 -118 -5 -115Q-18 -98 -25 -73Z', '#e0604c', { x: -7, y: -3, dark: '#a83c40' }); if (!p.halo) p.path('M-16 -84Q0 -92 17 -84M-10 -96Q0 -102 11 -96', null, 3, '#a83c40'); hi(p, 'M-14 -88Q-10 -99 -4 -107', 3.4, '#ffa98a');
    p.dot(-1, -118, 4, '#f0c04a', 3);
    p.at(0, -80, 1, q => { if (fast > 0.35 && !p.halo) fade(q, 0.4 * fast, () => q.dot(0, 0, 63, '#fff6e4', 0)); fade(q, 1 - 0.45 * fast, () => { for (let i = 0; i < 4; i++) q.at(0, 0, 1, r => sail(r, rage > 0.5 && i !== 2), ang + i * TAU / 4); }); if (fast > 0.35 && !p.halo) for (let i = 0; i < 4; i++) { q.g.beginPath(); q.g.arc(0, 0, 60 - i * 9, ang * 1.3 + i * 1.6, ang * 1.3 + i * 1.6 + 1.1); q.ink(null, null, 3.4, i % 2 ? '#e05a4e' : '#ffffff'); } q.dot(0, 0, 8.5, '#c98a4a', 3.8).dot(-2, -2, 3, '#ffd9a0', 0); });
  };
  def('โมลินโต ตุ่นแบกกังหัน', { w: 68, h: 140, gait: 'heavy', walk: 1.15, idle: 2.4, melee: 'z1_dig', tele: 0.55, die: 'fall', bits: FUR, shade: 0.95, rest: { hF: [10, 28], hB: [-8, 28] }, moves: { whirl: 'z1_gale', slam: 'z1_slam' }, colors: { whirl: '#eaf6ff', slam: '#e3c793' },
    draw(p, P, v) {
      const rage = P.phase > 1 || P.hp < 0.5 ? 1 : 0, gale = P.style === 'z1_gale' ? P.angry : 0, mad = P.angry > 0.4 || rage, ang = spinMill(P.dead ? 0.4 : 0.9 + rage * 3.4 + P.angry * 4.5 + gale * 13), fast = cl((rage * 0.15 + P.angry * 0.3 + gale * 0.7) * (P.dead ? 0 : 1)), a = P.step * TAU, s = P.stride, T = now();
      const foot = (x, ph) => { const fx = x + sin(a + ph) * 11 * s, up = Math.max(0, cos(a + ph)) * 9 * s; p.at(fx, -2 - up, 1, q => { q.cel('M-17 2Q-19 -13 -2 -14Q16 -14 20 -3Q21 4 8 4.5Q-10 6 -17 2Z', SKIN, { x: -4, y: -3, dark: '#d07f80' }); q.path('M10 -4L11 4M2 -3L2.6 4.6', null, 3); }); };
      const arm = (e) => { const h = e > 0 ? P.hF : P.hB, x0 = e > 0 ? 34 : -28, y0 = -70, up = P.style === 'burrow' ? cl(-h[1] / 30) : 0, x1 = x0 + h[0] * 1.15 + e * (7 + 24 * up), y1 = y0 + h[1] * 1.25 + 4 - 26 * up, ax = x1 - x0, ay = y1 - y0, L = Math.hypot(ax, ay) || 1; p.limb(x0, y0, (x0 + x1) / 2 + e * 13 - ay / L * 4, (y0 + y1) / 2 - 2, x1, y1, 19, e > 0 ? FUR : dark(FUR, 0.18)); p.at(x1, y1, 1.06, q => { q.ball(0, 0, 11.5, 11, SKIN, 3.8); q.at(0, 6, 1, shovel); if (e > 0) q.mark('tip', 0, 36).mark('hand', 0, 6); else q.mark('handB', 0, 6); }, Math.atan2(ay, ax) - TAU / 4 - e * 0.12); };
      const back = () => p.at(-33, -58, 0.98, q => mill(q, P, v, rage, ang, fast), -0.17 - P.lean * 0.35 + 0.02 * P.flap);
      foot(-24, 3.14); foot(26, 0);
      p.at(0, -16, 1, b => {
        b.g.translate(0, 16); if (v > 0) { back(); arm(-1); } else { arm(1); }
        const head = () => p.at(20, -94, 1, q => {
          if (v > 0) {
            q.cel('M-34 12C-40 -14 -22 -33 2 -32C24 -31 36 -18 44 -8C52 -2 54 8 45 13C32 21 16 26 -4 25C-22 25 -31 21 -34 12Z', FUR, { x: -7, y: -6, dark: FUR2 });
            q.path('M10 8C16 -1 34 -8 46 -3C53 1 52 11 43 14C30 20 12 22 10 8Z', '#d9b0ab', 0); hi(q, 'M-22 -14Q-14 -26 2 -27', 4, '#b48aa6');
            if (P.mouth > 0.2) q.path(`M14 14Q28 19 42 12Q41 ${20 + 12 * P.mouth} 28 ${21 + 12 * P.mouth}Q16 ${22 + 10 * P.mouth} 14 14Z`, '#6a2438', 3.6).path('M20 16l5 1l0 6l-5 -1zM27 17l5 -1l0 6l-5 1z', '#fff', 2); else if (rage) q.path('M14 14Q28 18 42 11L40 20Q28 26 17 22Z', '#fff6dc', 3.4).path('M22 16l1 7M29 16l0 7M36 14l-1 7', null, 2.2); else q.path('M14 15Q27 20 41 13', null, 3.6);
            q.path('M16 10l-13 3M17 13l-11 7', null, 2.8); q.ball(50, -3 + 1.4 * sin(T * 5), 9.5, 8.2, '#f0768a', 3.8); hi(q, 'M45 -7Q48 -9.4 51 -8.6', 3, '#ffd0d8');
            // แว่นหนาเตอะ: ปกติตาเป็นเม็ดถั่ว โกรธแล้วเลนส์ขยายตาจนเต็มแว่น
            const slip = mad ? 0 : 1.6 + 1.4 * sin(T * 0.9); q.at(0, slip, 1, g => {
              g.path('M-8 -9L-30 -14', null, 6.6).path('M-8 -9L-30 -14', null, 3, '#f0c04a'); for (const [x, y, r] of [[3, -8, 13], [29, -10, 12]]) {
                g.dot(x, y, r + 1.6, null, 9).dot(x, y, r, mad ? '#ffffff' : '#d7f1f4', 0); if (!g.halo) {
                  if (P.dead || P.hurt) g.path(`M${x - 5} ${y - 5}l10 10M${x + 5} ${y - 5}l-10 10`, null, 3.6); else if (P.eye < 0.5) g.path(`M${x - 5} ${y + 1}q5 4 10 0`, null, 3.4); else if (mad) g.dot(x + 2.4, y + 1, 6.6, rage ? '#e0453f' : '#8a4a2a', 0).dot(x + 2.8, y + 1.2, 3.4, LINE, 0).dot(x, y - 2, 1.8, '#fff', 0); else g.dot(x + 2 + 2 * sin(T * 0.7), y + 1, 2.4, LINE, 0);
                  g.path(`M${x - 7} ${y - 3}L${x - 2} ${y - 9}`, null, 3.2, '#ffffff'); if (rage && x > 20) g.path(`M${x - 11} ${y - 3}L${x - 1} ${y + 1}L${x + 3} ${y - 7}M${x - 1} ${y + 1}L${x + 2} ${y + 11}`, null, 2.4, '#5a6a7a'); }
                g.dot(x, y, r, null, 4.2, '#f0c04a'); } g.path('M16 -10L18 -10', null, 6, '#f0c04a'); if (mad) g.path('M-12 -28L13 -21M43 -29L20 -22', null, 7.5, '#3f2a3c'); else g.path('M-7 -26Q3 -31 12 -26M22 -27Q31 -31 39 -26', null, 5.5, '#3f2a3c'); });
            if (rage && !P.dead && !p.halo) for (const i of [0, 1]) { const k = (T * 1.4 + i / 2) % 1; fade(q, 1 - k, r => r.dot(56 + k * 16, -4 - i * 3 - k * 6, 4 + 5 * k, '#ffffff', 2.4)); }
          } else { q.cel('M-34 12C-40 -14 -22 -33 2 -32C24 -31 40 -20 44 -6C40 16 16 24 -4 25C-22 25 -31 21 -34 12Z', FUR, { x: -7, y: -6, dark: FUR2 }); q.ball(47, -8, 7, 6, '#f0768a', 3.6); q.path('M34 -13L-30 -16', null, 7).path('M34 -13L-30 -16', null, 3, '#f0c04a'); }
          q.path('M-6 -30L-9 -40M1 -31L2 -42M8 -30L13 -38', null, 5.4, FUR2); q.mark('mouth', 46, 14).mark('top', 0, -58);
        }, P.head + P.lean * 0.35);
        if (v < 0) head();
        b.cel('M-46 -12C-58 -44 -48 -88 -8 -94C34 -98 56 -66 54 -34C53 -18 50 -10 44 -6C14 4 -26 4 -46 -12Z', FUR, { x: -9, y: -6, dark: FUR2 });
        if (v > 0) { b.path('M-8 -10C-18 -44 0 -66 22 -66C44 -64 50 -36 44 -9C28 -2 6 -2 -8 -10Z', '#c79aa0', 0); hi(b, 'M8 -44q8 5 16 0M10 -30q9 5 18 0', 3, '#a5788a'); rope(b, 'M-26 -86Q-8 -50 -34 -18', 6.6, '#9a6238'); rope(b, 'M26 -88Q46 -60 48 -26', 6.6, '#9a6238'); b.path('M-22 -58l11 -2l2 10l-11 2z', '#f0c04a', 3.2).path('M38 -58l10 2l-1 10l-10 -2z', '#f0c04a', 3.2); A.crack(b, 'M50 -48l-7 6l3 7l-8 6'); }
        // ผ้าพันคอเขียว
        if (v > 0) { b.cel('M-26 -82Q6 -58 48 -72L50 -62Q8 -44 -30 -72Z', '#6fae4c', { x: -3, y: -3, lw: 3.8 }); b.cel('M-22 -74L-34 -52L-22 -54L-17 -46L-8 -66Z', '#6fae4c', { x: -3, y: -2, lw: 3.8 }); head(); arm(1); } else { arm(-1); b.path('M-52 -34Q-62 -30 -66 -20', null, 11).path('M-52 -34Q-62 -30 -66 -20', null, 5, SKIN); back(); }
      }, P.lean * 0.6);
    } });
  // กรอบภาพ สร้างโดย set1/tools/build_boxes.py ห้ามแก้มือ
  Object.assign(A.BOXES = A.BOXES || {}, {
    "กระต่ายหูทิวลิป": {"idle|":[-50,-80,44,10],"walk|":[-51,-97,49,10],"hurt|":[-50,-79,39,10],"die|":[-50,-79,39,10],"wind|z1_bop":[-50,-80,44,10],"strike|z1_bop":[-50,-80,44,10],"recover|z1_bop":[-50,-80,45,10],"wind|z1_bound":[-50,-80,44,21],"strike|z1_bound":[-50,-80,44,21],"recover|z1_bound":[-50,-80,45,11]},
    "ผึ้งแบกถังน้ำผึ้ง": {"idle|":[-63,-99,41,46],"walk|":[-57,-100,46,47],"hurt|":[-63,-87,41,35],"die|":[-63,-87,41,35],"wind|z1_sting":[-63,-99,54,35],"strike|z1_sting":[-52,-99,54,35],"recover|z1_sting":[-63,-99,41,35],"wind|z1_pour":[-63,-99,62,35],"strike|z1_pour":[-52,-99,71,43],"recover|z1_pour":[-63,-99,71,43]},
    "ลูกหญ้าเจ้าชู้กลิ้ง": {"idle|":[-42,-73,42,11],"walk|":[-46,-80,46,14],"hurt|":[-42,-73,42,11],"die|":[-42,-73,42,11],"wind|z1_burst":[-47,-73,44,14],"strike|z1_burst":[-51,-82,51,20],"recover|z1_burst":[-51,-82,51,20],"wind|z1_roll":[-50,-81,50,18],"strike|z1_roll":[-50,-81,50,19],"recover|z1_roll":[-50,-81,50,18]},
    "แกะพายุ": {"idle|":[-71,-143,70,10],"walk|":[-74,-146,74,11],"hurt|":[-69,-142,70,10],"die|":[-69,-142,71,10],"wind|z1_butt":[-71,-150,70,10],"strike|z1_butt":[-71,-150,82,10],"recover|z1_butt":[-71,-147,82,10],"wind|z1_ram":[-72,-155,85,10],"strike|z1_ram":[-72,-155,87,10],"recover|z1_ram":[-71,-148,87,10],"wind|whirl":[-70,-145,70,10],"strike|whirl":[-70,-145,70,10],"recover|whirl":[-70,-145,70,10],"hold|whirl":[-71,-145,71,10]}
  });
})(typeof self !== 'undefined' ? self : globalThis);
