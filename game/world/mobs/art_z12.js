// art_z12.js — มอนโซน 12 เกาะลอยฟ้า   พื้นหญ้าสด หินครีม และเมฆขาว ตัวสีขาวจึงต้องมีหน้าหรือลายสีเข้มเป็นก้อนใหญ่
(function (root) {
  const A = root.AldriaMobs, { def, human, eyes, dark, lite, mixHex, LINE } = A, TAU = Math.PI * 2, { sin, cos, max, min } = Math;
  const clock = () => A.clock === undefined ? performance.now() / 1000 : A.clock;      // ของขยับบนตัวที่วาดสด ไม่หยุดตอนง้าง
  const mad = P => P.hp < 0.5 || P.phase > 1;
  const GOLD = '#ffcf4a', CLOUD = '#ffffff', CLOUD2 = '#b9d3ee', STORM = '#6b74a0', RAIN = ['#ff7a8a', '#ffb85a', '#fff08a', '#86e6a0', '#74bcff'];
  // ท่าของโซนนี้: อ้าปากคำรามเป็นวงเสียง
  A.STYLES.z12_roar = { w: { head: -0.3, lean: -0.22, mouth: 0.35, sx: 1.05, sy: 1.07, open: 0.6, dx: -7 }, h: { head: 0.2, lean: 0.16, mouth: 1, sx: 1.07, sy: 0.95, open: 1, dx: 8 }, fw: 'inhale', fa: 'song', atk: 1 };
  // ก้อนเมฆจากวงกลมต่อกัน L = [[x, y, r], …]  ขอบรอบนอกเส้นเดียว
  const puffs = (p, L, c, c2, lw) => { const w = lw === undefined ? 4.2 : lw, g = p.g; for (const [x, y, r] of L) p.dot(x, y, r, c2 || CLOUD2, w * 2); if (p.halo) return; for (const [x, y, r] of L) p.dot(x, y, r, c2 || CLOUD2, 0); g.save(); g.beginPath(); for (const [x, y, r] of L) { g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); } g.clip(); for (const [x, y, r] of L) p.dot(x - r * 0.2, y - r * 0.26, r * 0.98, c, 0); g.restore(); };
  const bolt = (p, x, y, L, c, k) => p.at(x, y, k || 1, q => q.path(`M-3 0L5 0L2 ${L * 0.36}L7 ${L * 0.36}L-2 ${L}L0 ${L * 0.56}L-5 ${L * 0.56}Z`, c || '#ffe04a', 3.2));

  // ------------------------------------------------------------ แกะเมฆฟ้าร้อง: มุก = หน้าซื่อ ร้องแบะทีฟ้าผ่าที ตัวดำตามอารมณ์
  def('แกะเมฆฟ้าร้อง', { w: 40, h: 84, gait: 'crawl', walk: 0.7, idle: 2, melee: 'bite', die: 'fade', bits: '#ffffff', colors: { slam: '#ffe04a' },
    draw(p, P, v) {
      const a = P.step * TAU, st = P.stride, k = min(1, P.angry * 1.1), c = mixHex(CLOUD, STORM, k), c2 = mixHex(CLOUD2, '#3f4570', k), FACE = '#4d5288', bob = 2 * sin(a);
      const leg = (x, i, far) => { const d = sin(a + i) * 7 * st, up = max(0, cos(a + i)) * 5 * st; p.path(`M${x - 5} -34L${x + 6} -34L${x + 3 + d * 0.4} -20L${x + 9 + d * 0.5} -20L${x + d} ${3 - up}L${x - 1 + d * 0.5} -13L${x - 7 + d * 0.4} -13Z`, far ? '#e0a52e' : '#ffe04a', 3.4); };
      const body = () => {
        puffs(p, [[-31, -34 + bob * 0.5, 13], [-20, -50 + bob, 15], [-2, -57 + bob, 17], [15, -50 + bob, 14], [22, -35 + bob * 0.5, 13], [8, -26, 14], [-10, -25, 15], [-24, -27, 12], [-4, -40, 20]], c, c2);
        if (p.halo) return; p.path(`M-24 ${-46 + bob}q3 -8 11 -6M-6 ${-60 + bob}q7 -5 12 1M-28 -30q5 5 11 1M-8 -36q5 6 12 1`, null, 2.8, mixHex('#a9c4e4', '#9aa4d8', k)); if (k > 0.45) { bolt(p, -14, -44, 20, '#fff08a', 0.8); bolt(p, 4, -48, 18, '#fff08a', 0.7); }
      };
      const head = () => p.at(27, -44 + bob, 1, h => {
        for (const e of [-1, 1]) h.at(e * 11 + 2, -8, 1, q => q.path('M0 -4Q10 -8 17 1Q10 7 0 4Z', e < 0 ? dark(FACE, 0.2) : FACE, 3.2), e < 0 ? Math.PI - 0.5 - 0.6 * k : 0.5 - 0.7 * k);
        h.cel('M-11 -10Q-13 -22 2 -22Q17 -22 17 -8Q18 10 7 14Q-4 15 -8 5Q-12 -2 -11 -10Z', FACE, { x: -4 });
        if (v > 0) {
          eyes(h, 4, -7, 6.5, 0.95, P, { glow: P.dead || P.hurt ? '#fff' : undefined }); if (P.mouth > 0.2) h.ell(6, 8, 5.4, 1.5 + 6 * P.mouth, '#ff8fa8', 2.8); else h.path('M1 6q2.5 3 5 0q2.5 3 5 0', null, 2.6, '#ffffff'); if (!h.halo) h.ell(-5, 0, 3, 2, '#ff8fb0', 0).ell(13, 0, 2.6, 2, '#ff8fb0', 0);
        }
        puffs(h, [[-6, -20, 7], [4, -24, 8], [12, -19, 6.5]], c, c2, 3.6);
        h.mark('mouth', 16, 8).mark('tip', 18, 8).mark('top', -4, -44);
      }, P.head * 0.7);
      const lift = fn => p.at(0, -8, 1, fn);
      leg(-17, 0, 1); leg(16, Math.PI, 1);
      if (v < 0) lift(head); leg(-27, Math.PI, 0); leg(6, 0, 0); lift(body);
      lift(() => { if (v > 0) { p.path('M14 -30Q24 -22 34 -31', null, 7).path('M14 -30Q24 -22 34 -31', null, 3.4, '#ee5a4a'); p.path('M19 -25Q19 -16 16 -14L32 -14Q29 -16 29 -25Q24 -28 19 -25Z', GOLD, 3).dot(24, -12.5, 2.4, LINE, 0); head(); }
      else puffs(p, [[-35, -40 + 2 * sin(a * 2), 7]], c, c2); });
    } });

  // ------------------------------------------------------------ ฝูงปลาบินเรือเหาะ: มุก = มีผู้โดยสารตาโตแอบดูจากตะกร้า
  const OR = '#ef6540', SAIL = '#fff3dc';
  def('ฝูงปลาบินเรือเหาะ', { w: 34, h: 58, fly: 24, gait: 'float', walk: 0.55, idle: 1.1, melee: 'bite', die: 'drop', bits: OR, shade: 0.75,
    draw(p, P, v) {
      const a = P.step * TAU, wag = sin(a) * 5, ang = P.angry > 0.4;
      p.at(0, 0, 0.92, z => {
        const tail = () => { z.cel(`M-26 -34L-44 ${-53 + wag}Q-37 ${-35 + wag * 0.6} -44 ${-16 + wag}L-25 -27Z`, SAIL, { x: -2, y: -3 }); if (!z.halo) z.path(`M-28 -31L-39 ${-43 + wag}M-28 -30L-40 ${-26 + wag}`, null, 2.4, '#d9a86a'); z.path(`M-42 ${-51 + wag}L-44 ${-66 + wag}`, null, 3.4).path(`M-44 ${-66 + wag}Q-52 ${-70 - wag * 0.6} -60 ${-63 + wag}L-54 ${-60 + wag}L-59 ${-55 + wag}Q-51 ${-60 - wag * 0.4} -43 ${-57 + wag}Z`, '#4f9fe8', 3); };
        if (v > 0) tail();
        const basket = () => { z.cel('M-14 -1L16 -1L12 11Q1 14 -10 11Z', '#d8a05a', { x: -3, y: -2, lw: 3.4 }); if (!z.halo) z.path('M-12 5L14 5', null, 2.2, '#9a6a3a'); }; z.path('M-11 -16L-10 0M13 -16L12 0', null, 2.8); 
        if (v > 0) { z.dot(1, -3, 7.5, '#8ade9a', 3); if (!z.halo) z.dot(-1.6, -5, 2.4, '#fff', 1.8).dot(4.4, -5, 2.4, '#fff', 1.8).dot(-1, -5, 1.2, LINE, 0).dot(5, -5, 1.2, LINE, 0); } basket();
        z.cel(`M-12 -47Q-10 ${-66 + wag * 0.4} 8 -62Q3 -54 11 -46Z`, SAIL, { x: -2, lw: 3.6 }); if (!z.halo) z.path('M-5 -49L1 -61M3 -48L5 -58', null, 2.2, '#d9a86a');
        z.cel('M-31 -31Q-22 -49 4 -49Q32 -48 37 -31Q34 -14 5 -13Q-20 -13 -31 -31Z', OR, { x: -4, y: -4, in: q => { q.path('M-22 -55Q-13 -31 -22 -8L-11 -8Q-3 -31 -11 -55ZM-1 -55Q8 -31 -1 -8L10 -8Q18 -31 10 -55Z', SAIL, 0); q.path('M-34 -24Q4 -10 40 -26L40 -6L-34 -6Z', 'rgba(42,18,56,.22)', 0); } });
        if (v < 0) tail();
        // ใบพัดผ้าเป็นครีบ
        z.at(-4, -27, [0.62, 1], q => { for (let i = 0; i < 3; i++) q.at(0, 0, 1, r => r.path('M0 0Q-9 -8 -7 -21Q1 -25 7 -19Q6 -8 0 0Z', '#4f9fe8', 3), a * (P.stride ? 2 : 1) + i * TAU / 3 + P.angry * 2); q.dot(0, 0, 4, GOLD, 2.8); });
        if (v > 0) {
          if (P.dead || P.hurt) z.path('M17 -39l9 9M26 -39l-9 9', null, 3.4); else z.ell(21, -34, 7, 7.6 + P.angry, '#fff', 3).dot(23, -33, ang ? 2.4 : 3.4, LINE, 0); if (ang && !P.dead) z.path('M12 -45L28 -40', null, 4);
          if (P.mouth > 0.2) z.path(`M37 -27L25 ${-25 + P.mouth}Q23 ${-16 + 4 * P.mouth} 34 ${-18 + 4 * P.mouth}Z`, '#8a2f3a', 3); else z.path('M36 -26Q30 -21 25 -24', null, 2.8); if (!z.halo) z.ell(14, -24, 3.4, 2.4, '#ff9fae', 0);
        }
      });
      p.mark('mouth', 34, -22).mark('tip', 36, -24).mark('top', 0, -64);
    } });

  // ------------------------------------------------------------ อัศวินว่าวกระดาษ: มุก = อัศวินขึงขังแต่ตัวเป็นกระดาษ มีเทปกาวแปะรอยขาด หน้าวาดด้วยสีเทียน
  const BL = '#3d84de', BL2 = '#8ec4ff', PW = '#ffffff', RE = '#ee5546';
  const ribbon = (p, d) => p.path(d, null, 3.4);
  const roll = (p, P) => { p.path('M-5 24L5 24L4.4 -46L-4.4 -46Z', '#fff6df', 3.6); if (!p.halo) p.path('M-4 16L4.6 8M-4 2L4.6 -6M-4 -12L4.4 -20M-4 -26L4.2 -34', null, 2.6, RE); p.path('M-6 -44L0 -70L6 -44Q0 -40 -6 -44Z', '#fff6df', 3.6).path('M-1 -44L0 -64', null, 2.2, '#c9b48a').ell(0, 24, 5, 2.6, '#e0cfa0', 2.8).path('M-9 -4L9 -4', null, 7).path('M-8 -4L8 -4', null, 3, RE).mark('tip', 0, -70); };
  def('อัศวินว่าวกระดาษ', { w: 38, h: 100, gait: 'hop', walk: 0.85, idle: 1.8, melee: 'spit', meleeColor: '#8ec4ff', die: 'crumble', bits: PW, shade: 0.7, rest: { hF: [14, 12], wr: 0.35, rot: 0.06 },
    draw: human({ hip: 24, neck: [2, -56], sh: [15, -50], aw: 6.5, lw: 6.5, gap: 9, legs: PW, arm: BL2, armB: BL, hand: PW, headH: 58, mx: 16, my: -8,
      foot: q => q.path('M-6 3L-3 -7L4 -6L13 3Z', RE, 3.2),
      under: (p, v, P) => {
        // เชือกว่าวเป็นผ้าคลุม ปลิวไปข้างหลังตามลม
        const a = P.step * TAU, L = [[-8, -52, 0], [-5, -38, 1.4]]; for (const [x, y, i] of L) { const w = sin(a + i) * 6, w2 = sin(a + i + 1.6) * 7, X = -40 - i * 3 - 6 * P.stride, Y = y + 22 + w; ribbon(p, `M${x} ${y}Q${-24} ${y - 8 + w2} ${X} ${Y}Q${X - 10} ${Y + 12 + w2} ${X - 14} ${Y + 20}`); for (const [bx, by, r] of [[X + 9, Y - 11 - w * 0.2, 0.7], [X - 9, Y + 11 + w2 * 0.5, 0.4]]) p.at(bx, by, 1.35, q => q.path('M0 0L-8 -6L-8 6ZM0 0L8 -6L8 6Z', i ? RE : '#ffd35c', 3), r); }
      },
      torso: (p, v, P) => {
        p.cel('M0 -66L27 -40L1 -10L-25 -40Z', PW, { x: -4, y: -3, in: q => {
          q.path('M0 -66L27 -40L0 -40ZM0 -40L0 -8L-26 -40Z', v > 0 ? BL : '#5a98e4', 0); q.path('M9 -57L18 -49L9 -49ZM9 -40L18 -40L18 -48L9 -48Z', BL2, 0).path('M-8 -57L0 -65L0 -49L-8 -49ZM-17 -48L-9 -48L-9 -40L-17 -40ZM9 -40L18 -40L9 -30ZM0 -30L9 -30L0 -20Z', '#cfe4fb', 0).path('M-9 -40L0 -40L0 -30L-9 -30Z', BL2, 0); q.path('M27 -40L1 -10L-8 -20L16 -44Z', 'rgba(42,18,56,.16)', 0);
        } });
        if (!p.halo) { p.path('M0 -64L0.6 -12M-23 -40L25 -40', null, 5).path('M0 -64L0.6 -12M-23 -40L25 -40', null, 2.2, '#e8b06a'); }
        if (v > 0) p.at(-12, -29, 1, q => { q.path('M-8 -3L8 -3L8 3L-8 3Z', '#ffe9a8', 2.4).path('M-3 -3L-3 3M3 -3L3 3', null, 1.6, '#d9b860'); }, 0.72); else p.at(10, -50, 1, q => q.path('M-8 -3L8 -3L8 3L-8 3Z', '#ffe9a8', 2.4), 0.7);
      },
      head: (p, v, P) => {
        p.cel('M-15 -2L-17 -24L17 -24L16 -2L1 5Z', '#fff6df', { x: -4 });
        if (v > 0) {
          const g = P.angry > 0.4; if (P.dead || P.hurt) eyes(p, 4, -13, 7, 0.9, P); else if (P.eye < 0.5) p.path('M-7 -12l7 0M7 -12l7 0', null, 3.4); else { for (const e of [-1, 1]) p.ell(4 + e * 7, -12, g ? 4.6 : 2.8, g ? 5.4 : 4.6, g ? '#fff' : LINE, g ? 2.6 : 0).dot(4 + e * 7 + (g ? 1 : 0), -12, 2, LINE, 0); if (g) p.path('M-10 -21L1 -16M7 -16L17 -21', null, 3.6); }
          if (!p.halo) p.path('M-9 -5l5 2M-8 -2l4 1M13 -3l3 -2', null, 2.2, '#ff8f8a'); if (P.mouth > 0.2) p.ell(5, -3, 4, 1 + 4 * P.mouth, RE, 2.4); else p.path('M1 -4L8 -4', null, 2.6);
        } else if (!p.halo) p.path('M0 -22L1 3M-15 -14L0 -6L15 -14', null, 2.4, '#d9c69a');
        // หมวกเกราะพับกระดาษ
        p.cel('M-25 -20L0 -48L26 -20L15 -14L1 -21L-14 -14Z', BL, { x: -5, y: -3 }); p.path('M0 -47L26 -20L15 -14L1 -21Z', dark(BL, 0.2), 0).path('M0 -47L1 -21M-25 -20L-14 -14L1 -21L15 -14L26 -20', null, 3); p.path('M-25 -20L0 -48L26 -20', null, 4.2);
        const w = 4 * sin(P.step * TAU); p.path(`M0 -46Q-6 -60 -20 ${-60 + w}Q-14 -54 -20 ${-49 + w}Q-8 -50 0 -46Z`, RE, 3.4);
      },
      wpn: roll }) });

  // ------------------------------------------------------------ กริฟฟินขนทอง: มุก = มาดผู้พิทักษ์ แต่นิสัยแมว ผมชี้ อุ้งเท้านวดอากาศ
  const GF = '#f2b53c', GF2 = '#fff6e4', TEAL = '#2fa9b8';
  def('กริฟฟินขนทอง', { w: 54, h: 122, fly: 16, gait: 'float', walk: 0.9, idle: 1.9, melee: 'bite', die: 'drop', bits: '#ffe08a', shade: 0.8, colors: { swoop: '#fff0b0', whirl: '#d8f0ff' }, 
    draw(p, P, v) {
      const a = P.step * TAU, st = P.stride, F = P.flap, kn = sin(a * 1) * 4;
      const wing = far => p.at(far ? 10 : -8, -64, far ? [0.86, 0.9] : 1, q => {
        const cols = far ? [dark(GF, 0.24), dark(GF, 0.36)] : [GF, dark(GF, 0.14)];
        for (let i = 4; i >= 0; i--) q.at(-3 - i * 1, -2, 1, r => { const L = 74 - i * 9; r.cel(`M-6 0Q-13 ${-L * 0.6} -4 ${-L}Q10 ${-L * 0.9} 9 ${-L * 0.4}L7 0Z`, cols[i % 2], { x: -3, y: 0, lw: 3.6 }); puffs(r, [[-5, -L + 3, 7.5], [4, -L - 3, 8.5], [9, -L + 7, 6.5]], far ? '#dbe8f6' : '#ffffff', '#b9d3ee', 3); }, -0.15 - i * 0.3);
        q.cel('M-12 4Q-16 -22 2 -32Q16 -20 11 4Q0 10 -12 4Z', cols[0], { lw: 3.6 }); if (!q.halo) q.path('M-6 -6q4 5 8 0M-3 -16q4 5 8 0', null, 2.6, dark(GF, 0.4));
      }, (far ? 0.42 : -0.12) - 0.42 * F);
      const tail = () => { p.path(`M-34 -40Q-58 -34 -56 ${-56 + kn}Q-54 ${-68 + kn} -62 ${-74 + kn}`, null, 11).path(`M-34 -40Q-58 -34 -56 ${-56 + kn}Q-54 ${-68 + kn} -62 ${-74 + kn}`, null, 6, GF); puffs(p, [[-66, -77 + kn, 7], [-60, -84 + kn, 7.5], [-54, -77 + kn, 6]], '#ffffff', CLOUD2, 3.4); };
      const hind = (x, far, k) => { const c = far ? dark(GF, 0.22) : GF; p.limb(x, -34, x - 14, -22 + k * 0.5, x - 4 + st * 3 * sin(a), -8 + k, 11, c); p.at(x + st * 3 * sin(a), -5 + k, 1, q => { q.ball(0, 0, 9.5, 7, c, 3.4); if (!q.halo) q.path('M2 -1l0 5M6 -2l0 5', null, 2.2); }); };
      const fore = (x, far, k) => { const c = far ? '#d9862e' : '#ff9f3c', X = x + 7 - k * 0.4, Y = -8 + k; p.limb(x, -40, x + 12, -28, X, Y, 9, far ? dark(GF2, 0.2) : GF2); p.path(`M${X} ${Y}l-6 7M${X} ${Y}l1 9M${X} ${Y}l8 6`, null, 8.4).path(`M${X} ${Y}l-6 7M${X} ${Y}l1 9M${X} ${Y}l8 6`, null, 4.2, c); };
      if (v > 0) tail(); wing(true); hind(-16, 1, -kn); fore(24, 1, kn);
      p.cel('M-40 -40Q-42 -62 -18 -62Q8 -60 24 -70Q44 -62 38 -40Q30 -24 6 -28Q-8 -24 -24 -26Q-38 -28 -40 -40Z', GF, { x: -6, y: -6 });
      hind(-24, 0, kn);
      // อกขนขาวเป็นเมฆ
      p.at(22, -48, 1, q => { puffs(q, [[8, 8, 10], [-3, 12, 9], [-9, 2, 9], [12, -6, 11], [0, -8, 13]], GF2, '#d9c8b8', 4); if (v > 0 && !q.halo) q.path('M-4 4q4 5 8 0M4 -4q4 5 8 0', null, 2.6, '#d9b98a'); });
      fore(14, 0, -kn);
      const head = () => p.at(28, -68, 1, h => {
        h.cel('M-14 8Q-22 -16 -8 -32Q8 -42 22 -28Q30 -14 18 4Q4 14 -14 8Z', GF2, { x: -5, y: -4 });
        h.path('M-13 -4L-25 -2L-17 -11L-27 -14L-16 -20L-24 -28L-9 -30Z', GF2, 3.8).path('M-13 -6L-14 -18L-8 -28L0 -20L-4 -4Z', GF2, 0);
        h.path('M0 -34Q-6 -46 -14 -47Q-7 -50 2 -45Q2 -54 -3 -59Q10 -54 11 -36Z', GF, 3.4);
        if (v > 0) {
          const m = P.mouth * 8; if (m > 1.4) h.path(`M14 -4L30 ${-3 + m * 0.4}Q26 ${4 + m} 12 ${3 + m * 0.6}Z`, '#e08a2a', 3.4).path(`M16 -5L28 -4L22 ${1 + m * 0.5}Z`, '#8a2f3a', 0);
          h.cel('M10 -16Q26 -20 34 -8Q36 2 30 6Q28 -2 22 -2Q14 0 10 -4Z', '#ffb23c', { x: -2, y: -3, lw: 3.6 }).dot(22, -11, 1.6, LINE, 0);
          if (P.dead || P.hurt) h.path('M-4 -22l10 9M6 -22l-10 9', null, 3.6); else if (P.eye < 0.5) h.path('M-6 -16q6 5 12 0', null, 3.4);
          else { const g = P.angry > 0.4; h.ell(1, -17, 7, 7.6 + P.angry, '#fff', 3).dot(3, -16, g ? 2.4 : 3.6, g ? '#e0384e' : LINE, 0); if (g) h.path('M-9 -29L11 -20', null, 5.4); else h.path('M-8 -19L10 -17', null, 5).path('M-6 -25L8 -25L9 -19L-7 -21Z', GF2, 0); }
          if (!h.halo) h.ell(-5, -7, 4, 2.6, '#ffb0a0', 0);
        } else if (!h.halo) h.path('M-2 -26q4 5 8 0M4 -16q4 5 8 0M-6 -14q4 5 8 0', null, 2.6, '#d9b98a');
        h.mark('mouth', 34, 2).mark('tip', 36, 0).mark('top', 0, -66);
      }, P.head * 0.7);
      if (v < 0) head();
      // ปลอกคอผู้พิทักษ์กับกระดิ่งลม
      p.path('M10 -66Q24 -52 43 -64', null, 13).path('M10 -66Q24 -52 43 -64', null, 7.5, TEAL); if (!p.halo) for (const [x, y] of [[16, -61], [36, -60]]) p.dot(x, y, 2, GOLD, 0);
      if (v > 0) { const s = 3 * sin(a) - P.lean * 14; p.path(`M26 -56L${26 + s * 0.4} -48`, null, 3).path(`M${18 + s * 0.4} -40Q${18 + s * 0.4} -51 ${26 + s * 0.4} -51Q${34 + s * 0.4} -51 ${34 + s * 0.4} -40Z`, '#9fe8f0', 3.2).path(`M${26 + s * 0.6} -40L${26 + s} -34`, null, 2.4).path(`M${22 + s} -35L${30 + s} -35L${29 + s * 1.4} -23L${23 + s * 1.4} -23Z`, '#fffaf0', 2.8); head(); }
      wing(false); A.crack(p, 'M-26 -54l8 5l-6 7l9 6'); if (v < 0) tail();
    } });

  // ------------------------------------------------------------ วาฬเมฆฟ้าคำราม (เจ้าถิ่น): มุก = มีนกนางนวลหลับอยู่บนประภาคารไม่รู้เรื่อง  เลือดต่ำ: พุงเป็นเมฆพายุ ไฟประภาคารแดง
  const WH = '#3f6fc4', WH2 = '#7fb2f0';
  def('วาฬเมฆฟ้าคำราม', { w: 84, h: 142, fly: 20, gait: 'float', walk: 1.8, idle: 3, melee: 'bite', meleeColor: '#dff4ff', die: 'drop', bits: '#ffffff', glow: '#bfe6ff', shade: 1, moves: { screech: 'z12_roar' }, colors: { screech: '#fff3b0', wave: '#6fd6ff', meteor: '#d8f2ff' },
    draw(p, P, v) {
      const t = clock(), m = mad(P), s = sin(t * 1.7), storm = m ? 1 : 0.55 * P.angry, C = mixHex('#ffffff', '#707aa8', storm), C2 = mixHex(CLOUD2, '#454c7a', storm), flap = sin(t * (m ? 4.6 : 2.4)) * 0.28 - P.open * 0.3 + P.hF[1] * -0.004;
      p.at(0, -54, 1, w => { w.g.translate(0, 54);
        // หาง
        const tail = () => { const y = 7 * s; w.cel(`M-30 -94Q-62 -92 -82 ${-104 + y}L-94 ${-88 + y}Q-80 -62 -44 -44Z`, WH, { x: -4, y: -5 }); w.at(-86, -92 + y, 1, q => { q.cel('M8 8Q-26 14 -42 -8Q-46 -22 -34 -30Q-20 -26 -8 -12Q-8 -34 8 -48Q26 -42 26 -20Q24 0 8 8Z', WH, { x: -5, y: -4 }); if (!q.halo) q.path('M2 0Q-16 2 -28 -10M6 -8Q14 -20 12 -30', null, 3, WH2); puffs(q, [[-40, -20, 8.5], [-33, -30, 7.5], [8, -48, 9], [19, -42, 7.5]], C, C2, 3.4); }, 0.1 * s); };
        const fin = far => w.at(far ? 34 : 4, far ? -52 : -46, far ? 0.8 : 1, q => { for (let i = 4; i >= 0; i--) q.at(-i * 5, i, 1, r => { const L = 58 - i * 7; r.cel(`M-8 -3Q-12 ${L * 0.6} -5 ${L}Q7 ${L * 0.96} 9 ${L * 0.4}L8 -3Z`, far ? dark(WH2, 0.25) : i % 2 ? '#a9cdfa' : WH2, { x: -3, y: 0, lw: 3.6 }); puffs(r, [[-3, L, 6.4], [5, L - 5, 5.6]], C, C2, 3); }, 0.15 + i * 0.24); q.ball(-6, -1, 18, 11, far ? dark(WH, 0.2) : WH, 3.8); }, 0.72 + (far ? -0.35 : 0) + flap * (far ? -1 : 1.2));
        tail(); fin(true);
        // เกาะบนหลัง
        w.at(-8, -93, 1, q => {
          // ลำแสง
          const L = [-16 + 6, -52], b = sin(t * 1.4), bl = 78 * b, on = 0.34 + 0.2 * P.angry; if (!q.halo && !P.dead) { const g = q.g, o = g.globalAlpha; g.globalAlpha = o * on; q.path(`M${L[0]} ${L[1]}L${L[0] + bl - 6} ${L[1] - 20}L${L[0] + bl + 6} ${L[1] + 14}Z`, m ? '#ff5a4a' : '#fff3a0', 0); g.globalAlpha = o; }
          q.cel('M-44 6Q-42 -10 -30 -10L30 -9Q42 -8 44 8Q20 18 -4 16Q-34 18 -44 6Z', '#cdb58c', { x: -5, y: -4 });
          // ประภาคารเอียง ยอดหัก
          q.at(-14, -8, 1, h => {
            h.cel('M-13 0L-9 -34L10 -34L14 0Z', '#fffaf0', { x: -5, y: 0, in: r => r.path('M-20 -8L20 -8L20 -16L-20 -16ZM-20 -24L20 -24L20 -31L-20 -31Z', '#e8503f', 0).path('M4 -40L16 -40L18 2L8 2Z', 'rgba(42,18,56,.2)', 0) }); h.path('M-4 0L-4 -7Q0 -11 4 -7L4 0Z', '#5a4a6a', 2.8); h.path('M-13 -34L14 -34', null, 7.5).path('M-12 -34L13 -34', null, 3.2, '#5f6a94');
            h.path('M-8 -36L-8 -50L9 -50L9 -36Z', m ? '#ff6a4a' : '#ffe98a', 3.4).path('M0.5 -36L0.5 -50', null, 2.4); h.dot(0.5, -43, 3.6 + P.angry * 2 + (m ? 1.4 : 0) + 0.8 * s, '#fffdf0', 0); h.path('M-12 -50L-6 -61L-1 -56L3 -64L7 -57L13 -50Z', '#e8503f', 3.6);
            if (!h.halo) h.path('M-9 -20l5 4l-3 5', null, 2.4, '#8a7a8a');
            h.at(15, -36, 0.9, r => { r.ball(0, -7, 8, 6, '#ffffff', 3).ball(6, -13, 5, 4.6, '#ffffff', 3); r.path('M10 -13l5 1.4l-5 2z', '#ffb23c', 2.2).path('M4.4 -13.4q2 1.6 4 0', null, 1.8).path('M-6 -8Q0 -3 4 -8', null, 2, '#9ab4d0'); });
          }, 0.1);
          const G = '#7cc45c'; q.cel('M-46 -2Q-38 -14 -24 -9Q-16 -15 -6 -9Q4 -16 14 -10Q28 -16 36 -8Q48 -6 44 4Q36 1 32 9Q24 1 18 6Q10 12 4 4Q-6 12 -14 5Q-24 12 -30 4Q-38 10 -46 -2Z', G, { x: -4, y: -4, lw: 3.8 });
          q.at(22, -10, 1, h => { h.path('M0 2L1 -14', null, 7).path('M0 2L1 -14', null, 3.2, '#9a6a3a'); h.at(1, -20, 1, r => puffs(r, [[-7, 0, 8], [6, 1, 8], [0, -8, 9]], '#9ade6a', '#5aa84a', 3.4), 0.05 * s); });
        });
        // ตัว
        w.cel('M-62 -76Q-36 -98 8 -98Q76 -98 90 -58Q94 -34 66 -22Q10 -6 -34 -34Q-56 -50 -62 -76Z', WH, { x: -8, y: -7, in: q => {
          q.path(`M96 -46Q60 -32 26 -36Q-10 -40 -30 -58L-50 0L100 0Z`, mixHex('#e6f2ff', '#a9b2d8', storm), 0); q.path('M96 -40Q60 -25 22 -29Q-6 -33 -26 -48M92 -31Q56 -17 18 -22Q-4 -26 -20 -38', null, 3, mixHex('#a9c6ea', '#6f7ab0', storm)); q.path('M-30 -76Q-14 -88 8 -90', null, 6, WH2); } });
        A.crack(w, v > 0 ? 'M76 -72l-9 5l5 8l-10 4' : 'M50 -80l-8 8l9 6l-8 9');
        let jaw = null; if (v > 0) {
          // หน้า
          jaw = () => { const o = P.mouth; if (o > 0.15) { w.cel(`M90 -50Q56 -42 34 -46Q34 ${-28 + 14 * o} 62 ${-24 + 15 * o}Q90 ${-26 + 13 * o} 90 -50Z`, '#5a2550', { lw: 4 }); w.path(`M38 -45Q60 -41 88 -49L85 ${-46 + 9 * o}Q60 ${-36 + 5 * o} 40 ${-42 + 6 * o}Z`, '#fffaf0', 3); if (!w.halo) w.path(`M48 -44l1 ${8 * o}M57 -43l1 ${9 * o}M66 -44l1 ${9 * o}M75 -46l1 ${9 * o}`, null, 2.2, '#b8a890'); w.ell(64, -27 + 11 * o, 14, 4.4, '#ff8fa8', 0); }
          else w.path(m ? 'M90 -46Q62 -40 40 -49Q34 -52 32 -47' : 'M91 -50Q66 -36 42 -46Q36 -50 35 -56', null, 4.2); };
          const E = (x, y, k) => { if (P.dead || P.hurt) w.path(`M${x - 6 * k} ${y - 6 * k}l${12 * k} ${12 * k}M${x + 6 * k} ${y - 6 * k}l${-12 * k} ${12 * k}`, null, 4.4); else if (P.eye < 0.5 && !m) w.path(`M${x - 8 * k} ${y}q${8 * k} ${7 * k} ${16 * k} 0`, null, 4); else { const g = m || P.angry > 0.4; w.ell(x, y, 9 * k, 10.5 * k, m ? '#ffe27a' : '#fff', 3.4).dot(x + 2 * k, y + k, (g ? 3.4 : 5.6) * k, m ? '#d9304a' : '#1f2a58', 0).dot(x - k, y - 3 * k, 2.2 * k, '#fff', 0); if (g) w.path(`M${x - 13 * k} ${y - 15 * k}L${x + 12 * k} ${y - 7 * k}`, null, 6.4); else w.path(`M${x - 9 * k} ${y - 4 * k}Q${x} ${y - 14 * k} ${x + 9 * k} ${y - 4 * k}Q${x} ${y - 8 * k} ${x - 9 * k} ${y - 4 * k}Z`, WH, 2.8); } };
          E(46, -64, 1.05); if (!w.halo) { w.ell(33, -52, 6, 3.6, '#ff9fb8', 0); for (const [x, y, r] of [[80, -66, 3], [73, -78, 3.6], [64, -86, 2.8]]) w.dot(x, y, r, '#cfe2fa', 2.2); }
        }
        // พุงเมฆ
        const B = []; for (let i = 0; i < 8; i++) B.push([-44 + i * 14, -23 + 8 * sin((i / 7) * Math.PI) + 2 * sin(t * 1.6 + i * 1.3) - (i > 5 ? (i - 5) * 3 : 0) - (i < 1 ? 7 : 0), 12.5 + 3 * sin(i * 2.1 + 1)]); puffs(w, B, C, C2);
        if (storm > 0.4 && !w.halo) for (const [x, i] of [[-24, 0], [14, 1], [46, 2]]) if (sin(t * 9 + i * 2.1) > -0.3) bolt(w, x, -14, 26, '#fff08a', 1);
        if (v > 0) jaw(); fin(false);
        // หายใจเป็นสายรุ้งจากรูจมูก
        w.at(44, -94, 1, q => { q.ell(0, 1, 7, 3, '#1f3a78', 3); if (q.halo || P.dead) return; const H = (22 + 5 * sin(t * 2.2) + 20 * P.angry), g = q.g, o = g.globalAlpha; for (let i = 0; i < 5; i++) for (const e of [-1, 1]) { g.beginPath(); g.moveTo(e * (5 - i) * 0.7, 0); g.quadraticCurveTo(e * (7 - i), -H * 1.3 + i * 5, e * (32 - i * 4.6), -H * 0.55 + i * 3.4); q.ink(null, null, i ? 4.4 : 9, i ? RAIN[i] : LINE); if (!i) { g.beginPath(); g.moveTo(e * 3.5, 0); g.quadraticCurveTo(e * 7, -H * 1.3, e * 32, -H * 0.55); q.ink(null, null, 4.4, RAIN[0]); } } puffs(q, [[-33, -H * 0.5, 6], [33, -H * 0.5, 6]], C, C2, 3); g.globalAlpha = o; });
        w.mark('mouth', 92, -36).mark('tip', 96, -38).mark('top', 0, -160).mark('hand', 90, -40).mark('handB', -30, -50);
      }, P.lean * 0.5 + P.head * 0.25);
    } });
})(typeof self !== 'undefined' ? self : globalThis);

// กรอบภาพ [ซ้าย บน ขวา ล่าง] สร้างโดย set4/tools/build_boxes.py ห้ามแก้มือ
(function (root) {
  const A = root.AldriaMobs; Object.assign(A.BOXES = A.BOXES || {}, {
    "แกะเมฆฟ้าร้อง": {"idle|":[-54,-96,62,11],"walk|":[-54,-95,62,11],"hurt|":[-54,-94,62,11],"die|":[-54,-93,62,11],"wind|bite":[-54,-94,64,11],"strike|bite":[-54,-94,67,11],"recover|bite":[-54,-93,67,11],"wind|slam":[-54,-94,65,11],"strike|slam":[-54,-94,66,11],"recover|slam":[-54,-93,66,11]},
    "ฝูงปลาบินเรือเหาะ": {"idle|":[-63,-73,42,19],"walk|":[-57,-77,45,20],"hurt|":[-63,-70,42,19],"die|":[-63,-70,42,19],"wind|bite":[-63,-70,42,19],"strike|bite":[-63,-70,42,19],"recover|bite":[-63,-70,42,19],"wind|swoop":[-63,-70,42,19],"strike|swoop":[-63,-70,42,19],"recover|swoop":[-63,-70,42,19]},
    "อัศวินว่าวกระดาษ": {"idle|":[-76,-127,61,23],"walk|":[-83,-128,69,20],"hurt|":[-76,-126,61,23],"die|":[-76,-127,85,23],"wind|spit":[-76,-151,61,23],"strike|spit":[-76,-151,118,23],"recover|spit":[-76,-126,118,23],"wind|thread":[-76,-147,70,23],"strike|thread":[-76,-147,131,23],"recover|thread":[-76,-126,131,23]},
    "กริฟฟินขนทอง": {"idle|":[-86,-161,72,15],"walk|":[-78,-161,84,18],"hurt|":[-82,-158,71,11],"die|":[-82,-160,72,11],"wind|bite":[-82,-158,71,11],"strike|bite":[-82,-158,71,11],"recover|bite":[-82,-158,71,11],"wind|swoop":[-86,-158,71,11],"strike|swoop":[-86,-158,71,11],"recover|swoop":[-82,-158,71,11],"wind|whirl":[-82,-158,71,11],"strike|whirl":[-82,-158,71,11],"recover|whirl":[-82,-158,71,11],"hold|whirl":[-85,-160,71,15]}
  });
})(typeof self !== 'undefined' ? self : globalThis);
