// art_z08.js — โซน 8 หุบผาเครื่องจักร (ใบ 52)   v = 1 เห็นหน้า, -1 เห็นหลัง ทุกตัวหันขวา   วิธีวาดอยู่ใน game/mobs/README.md
(function (root) {
  const A = root.AldriaMobs, { human, eyes, dark, lite, mixHex } = A, S = Math.sin, C = Math.cos, TAU = 6.2832, HOT = '#fff3b0';
  const BRASS = '#e8bb52', COPPER = '#e58e52', RUST = '#5fa394', IRON = '#575364', IRON2 = '#3b3746', SMOKE = '#f5ecdd', FIRE = '#ff9a3c';
  const def = (name, o) => A.def(name, Object.assign(o, { name, rest: Object.assign({ hit: 0 }, o.rest) }));
  const style = (name, base, w, h, o) => { const b = A.STYLES[base]; A.STYLES[name] = Object.assign({}, b, o, { w: Object.assign({}, b.w, { hit: 0 }, w), h: Object.assign({}, b.h, { hit: 1 }, h) }); };
  const soft = (p, a, fn) => { if (p.halo || a <= 0.02) return; const g = p.g, o = g.globalAlpha; g.globalAlpha = o * Math.min(1, a); fn(); g.globalAlpha = o; };
  const hot = (c, P, k) => mixHex(c, HOT, Math.round(P.angry * (k || 0.7) * 10) / 10);
  const two = (p, d, w, c) => p.path(d, null, w + 4).path(d, null, w, c);
  const gear = (p, x, y, r, n, c, rot, lw, hole) => { const q = []; for (let i = 0; i < n * 4; i++) { const a = (i + 0.5) * TAU / n / 4 + (rot || 0), k = i % 4 < 2 ? r : r * 0.76; q.push([x + C(a) * k, y + S(a) * k]); } p.poly(q, c, lw === undefined ? 3 : lw); if (hole !== 0) p.dot(x, y, r * (hole || 0.32), dark(c, 0.45), 2); };
  // ควัน: ลอยขึ้นวนไม่รู้จบ  k = ความคืบหน้า
  const puffs = (p, x, y, t, n, c, r, dx, dy, a) => { for (let i = 0; i < n; i++) { const k = (t + i / n) % 1; soft(p, Math.min(1, (1 - k) * 1.7) * (a || 1), () => p.dot(x + dx * k + S(k * 7 + i * 2) * 3, y - dy * k, r * (0.55 + k), c, 2.6)); } };
  const spark = (p, x, y, r, rot, c) => { const q = []; for (let i = 0; i < 8; i++) { const a = i * 0.7854 + rot, k = i % 2 ? r * 0.36 : r; q.push([x + C(a) * k, y + S(a) * k]); } p.poly(q, c || '#ffe27a', 2.2); };
  const bomb = (p, x, y, r, P, len, step) => { p.ball(x, y, r, r, IRON2, 3.6); p.path(`M${x - r * 0.55} ${y - r * 0.3}Q${x - r * 0.4} ${y - r * 0.65} ${x - r * 0.05} ${y - r * 0.68}`, null, 3.2, '#9d98b4'); p.path(`M${x - 4} ${y - r + 1}l1 -5l7 0l1 5z`, '#8a8698', 2.8); const L = r * 0.75 * len + 2, d = `M${x} ${y - r - 4}Q${x + 2} ${y - r - 4 - L} ${x + 4 + L * 0.5} ${y - r - 3 - L * 0.9}`; two(p, d, 2.2, '#f0dcae'); spark(p, x + 5 + L * 0.5, y - r - 3 - L * 0.9, 6 + 3 * Math.abs(S(step * 12.57)) + 5 * P.angry, step * 6 + P.angry * 2); };

  // ------------------------------------------------------------ หนูเฟืองจิ๋ว: แบกระเบิดเท่าตัว ขาสั่นพั่บๆ พอชนวนใกล้หมดก็เหงื่อแตก
  def('หนูเฟืองจิ๋ว', { w: 28, h: 58, gait: 'step', walk: 0.32, melee: 'bite', die: 'crumble', bits: BRASS, colors: { bomb: '#ff6a3c' },
    draw(p, P, v) {
      const a = P.step * TAU, s = P.stride, B = BRASS, wob = S(a * 2) * (0.6 + s), up = P.style === 'bomb' ? P.angry * 5 : 0, spin = a * 2 + P.angry * 9, by = -42 - up + wob * 0.8;
      const w1 = S(a * 2) * 3; two(p, `M-15 -12q-5 -7 -8 0t-7 0t-6 ${-3 + w1}t-5 ${-6 + w1}`, 2.4, '#c9793f');                                       // หางลวดสปริง
      for (const e of [-1, 1]) { const ph = a + (e > 0 ? 0 : 3.14); p.ell(e * 8 + S(ph) * 7 * s + 2, -2 - Math.max(0, C(ph)) * 5 * s, 6.5, 4, '#a8713a', 3); }
      const key = () => p.at(-17, -20, 1, q => { q.path('M4 0L-5 0', null, 7).path('M4 0L-5 0', null, 3, '#8a8698'); const w = C(spin) * 10; for (const e of [-1, 1]) q.ell(-9, e * w * 0.62, 4.6, Math.max(2, Math.abs(w) * 0.6), '#c94a4a', 3); }, 0.35);
      const arms = () => { for (const e of [-1, 1]) p.limb(e * 8 + 2, -20, e * 15 + 2, -26, -1 + e * 10, by + 9, 4, e < 0 ? '#b98838' : B); };
      if (v > 0) { key(); arms(); }
      if (v > 0) bomb(p, -1, by, 14.5, P, 1 - 0.9 * (P.style === 'bomb' ? P.angry : 0), P.step);
      p.ball(-1, -14, 15.5, 12, B, 3.6); p.path('M-9 -5Q0 -1 11 -6', null, 2.6, '#a8713a').dot(-9, -14, 1.6, '#8f6a2c', 0).dot(-3, -9, 1.6, '#8f6a2c', 0);
      p.at(10, -20, 1, q => {
        for (const e of [-1, 1]) gear(q, e * 9 - 2, -11, 8.5, 7, e < 0 ? '#c9793f' : '#e08a4c', spin * 0.4 * e, 3);
        q.cel('M-13 2Q-13 -12 1 -12Q13 -11 18 1Q19 7 11 8L-6 9Q-13 8 -13 2Z', B, { x: -3, y: -3, lw: 3.4 }); q.ball(19, 2, 3.8, 3.4, '#ff7a6a', 2.6);
        if (v > 0) { for (const e of [-1, 1]) { const x = 3.5 + e * 5.6, r = 4.8 + 1.4 * P.angry; if (P.dead || P.hurt) q.dot(x, -3, r, '#6a6070', 2.4).path(`M${x - 2.4} -5.4l5 5M${x + 2.6} -5.4l-5 5`, null, 2, '#fff'); else { soft(q, 0.35 + 0.3 * P.angry, () => q.dot(x, -3, r + 4, '#ffe88a', 0)); q.dot(x, -3, r, P.eye < 0.5 ? '#b98f3c' : '#fff6b8', 2.4); if (P.eye > 0.5) q.path(`M${x - 1.8} -1.4l1.2 -2.6l1.2 2.6l1.2 -2.6`, null, 1.6, '#e8782a'); } } q.path('M12 7l0 4.5l3 0l0 -4.8', '#fff', 2); if (P.mouth > 0.4) q.ell(9, 8, 4, 3 * P.mouth, '#5a1f33', 2.4); q.path('M14 3l9 -3M14 5l9 1', null, 1.8); }
        q.mark('mouth', 20, 4).mark('tip', 24, 2);
      }, P.head * 0.6 - up * 0.06);
      if (v < 0) { arms(); bomb(p, -1, by, 14.5, P, 1 - 0.9 * (P.style === 'bomb' ? P.angry : 0), P.step); key(); }
      if (P.style === 'bomb' && P.angry > 0.3) for (let i = 0; i < 3; i++) p.path(`M${[22, 30, -20][i]} ${[-38, -28, -32][i] - P.angry * 4}q-4 6 0 7q4 -1 0 -7z`, '#8fd8ff', 2);
      p.mark('top', 4, by - 24);
    } });

  // ------------------------------------------------------------ กาน้ำชาบินได้: ป้ายถุงชาห้อยแกว่ง โกรธแล้วฝาเด้งไอน้ำพุ่ง
  style('z08_pour', 'spit', { rot: -0.36, dx: -7, z: 6, sx: 1.06, sy: 0.97, head: 0, lean: 0 }, { rot: 0.24, dx: 7, z: -3, sx: 0.96, sy: 1.03, head: 0, lean: 0 }, { atk: 0.55 });
  def('กาน้ำชาบินได้', { w: 40, h: 74, fly: 26, gait: 'float', idle: 1.2, walk: 0.8, melee: 'z08_pour', meleeColor: '#bfeaff', die: 'drop', bits: COPPER, moves: { fan: 'z08_pour' }, colors: { fan: '#ffb070' },
    draw(p, P, v) {
      const a = P.step * TAU, mad = P.angry, lid = mad * (3 + 2.5 * Math.abs(S(a * 3 + mad * 14))), PC = COPPER, body = 'M-24 -12Q-29 -36 -14 -45L14 -45Q29 -36 24 -12Q12 -3 0 -3Q-12 -3 -24 -12Z';
      if (mad > 0.05) { puffs(p, -8, -50 - lid, P.step + mad, 3, '#ffffff', 5.5, -20, 24, mad); puffs(p, 8, -50 - lid, P.step + mad + 0.4, 3, '#ffffff', 5.5, 16, 26, mad); }
      const spout = () => { p.cel('M17 -18Q30 -16 32 -34L29 -43L42 -48L45 -38Q44 -10 20 -8Z', PC, { x: -4, y: -2 }); p.at(36.5, -45, 1, q => { q.cel('M-9 -3L9 -3L11 3L-11 3Z', RUST, { x: -3, lw: 3.2 }); q.ell(0, -3, 9, 3.4, hot('#5a2f28', P, 0.9), 2.8); }, -0.34); puffs(p, 40, -52, P.step, 2, '#ffffff', 3.6, 6, 16, 0.7); };
      const handle = () => two(p, 'M-21 -38Q-46 -46 -44 -26Q-42 -8 -23 -13', 6, RUST);
      const tag = () => p.at(-10, -42, 1, q => { q.path('M0 0L0 28', null, 2, '#fff6e0'); q.path('M-7 28L7 28L7 42L-7 42Z', '#fff6e0', 2.8).path('M0 39Q-5 36 -3 32Q0 30 0 33Q0 30 3 32Q5 36 0 39Z', '#d9505a', 0); }, 0.16 * S(a) - P.rot * 0.8);
      if (v > 0) handle(); else spout();
      p.cel('M-14 -5L14 -5L17 1L-17 1Z', RUST, { x: -3, lw: 3.4 });
      p.cel(body, PC, { dark: '#b0582f', x: -6, y: -5, in: q => { q.path('M-30 -17Q0 -7 30 -17L30 -10Q0 0 -30 -10Z', RUST, 0).path('M-30 -17Q0 -7 30 -17M-30 -10Q0 0 30 -10', null, 2.4, '#3f7a6e'); q.path('M-19 -24Q-20 -34 -13 -40', null, 4.6, '#ffd9b0'); if (v < 0) q.path('M4 -44Q2 -34 9 -30Q18 -28 20 -36L16 -46Z', '#8fc4ae', 0); } });
      if (v > 0) { eyes(p, 4, -28, 9, 1.05, P); if (P.mouth > 0.3) p.ell(5, -16, 5, 1.5 + 4 * P.mouth, '#5a1f33', 2.6); else p.path('M1 -18q4 3.4 8 0', null, 2.8); p.ell(-10, -20, 3.4, 2.2, '#ff8a6a', 0).ell(18, -20, 3.4, 2.2, '#ff8a6a', 0); }
      if (v > 0) { tag(); spout(); } else { handle(); }
      // ฝากับใบพัด
      p.at(0, -45 - lid, 1, q => {
        q.cel('M-17 1Q-15 -10 0 -11Q15 -10 17 1Q0 6 -17 1Z', PC, { dark: '#b0582f', x: -4, y: -2 }); q.path('M-17 1Q0 6 17 1', null, 2.8, '#3f7a6e'); q.path('M0 -11L0 -19', null, 7).path('M0 -11L0 -19', null, 3, BRASS);
        soft(q, 0.3, () => q.ell(0, -21, 32, 7, '#fff6e0', 0)); const w = C(a * 3 + mad * 20), L = 9 + 23 * Math.abs(w); for (const e of [-1, 1]) q.path(`M0 -21Q${e * L * 0.5} ${-27 - e * S(a * 3) * 3} ${e * L} ${-23 - e * S(a * 3) * 5}Q${e * L * 0.9} ${-16 - e * S(a * 3) * 4} 0 -19Z`, e > 0 ? '#fff0c8' : '#e3c078', 3); q.ball(0, -21, 5, 4.6, '#c94a4a', 3);
      }, 0.1 * S(a * 3 + mad * 14) * mad);
      p.mark('tip', 42, -50).mark('mouth', 42, -50).mark('top', 0, -76);
    } });

  // ------------------------------------------------------------ หัวรถจักรหัวร้อน: ฟันล่างคือตะแกรงกวาดวัว หลังห้อยป้ายมือใหม่หัดขับ
  style('z08_ram', 'charge', { rot: -0.1, dx: -17, sy: 0.94, sx: 1.05, step: 1.5, stride: 1, lean: 0 }, { rot: 0.05, dx: 16, sx: 1.1, sy: 0.95, step: 2.5, lean: 0 });
  def('หัวรถจักรหัวร้อน', { w: 46, h: 84, gait: 'crawl', walk: 0.6, idle: 1.4, melee: 'bite', die: 'crumble', bits: RUST, moves: { charge: 'z08_ram' }, colors: { charge: FIRE },
    draw(p, P, v) {
      const a = P.step * TAU, mad = P.angry, G = '#3f8f86', G2 = '#2f6a68', hop = Math.abs(S(a * 2)) * 1.6, red = mixHex('#7d8398', '#ff6a4a', Math.round(mad * 7) / 10), sc = mad > 0.4 ? mixHex('#6a5a64', '#ff8a4a', 0.2) : SMOKE;
      const wheel = (x, y, r, far) => { p.dot(x, y, r, far ? IRON2 : '#c94a4a', 3.6); if (!far) { p.dot(x, y, r * 0.66, '#f0dcae', 0); for (let i = 0; i < 3; i++) { const b = a * 1.5 + i * 1.047; p.path(`M${(x - C(b) * r * 0.7).toFixed(1)} ${(y - S(b) * r * 0.7).toFixed(1)}L${(x + C(b) * r * 0.7).toFixed(1)} ${(y + S(b) * r * 0.7).toFixed(1)}`, null, 2.6, '#8f2f38'); } p.dot(x, y, 2.8, '#c94a4a', 2); } };
      puffs(p, v > 0 ? 6 : 16, -86 - hop, P.step * (1 + Math.round(mad)) , 3, sc, 7.5 + mad * 4, -26, 26 + mad * 12, 1);
      wheel(-24, -12, 9, 1); wheel(16, -12, 9, 1);
      const chimney = x => p.at(x, -hop, 1, q => { q.cel('M-6 -48L-8 -68L10 -68L8 -48Z', IRON, { x: -3, lw: 3.6 }); q.cel('M-12 -78L14 -78L10 -66L-8 -66Z', IRON, { x: -4, lw: 3.6 }).path('M-9 -70L11 -70', null, 3, BRASS); q.ell(1, -78, 13, 4, mad > 0.4 ? FIRE : IRON2, 3); });
      const cab = () => p.at(0, -hop, 1, q => { q.cel('M-44 -14L-44 -62L-12 -62L-12 -14Z', G, { x: -5, y: 0 }); q.path('M-37 -54L-19 -54L-19 -36L-37 -36Z', mad > 0.4 ? '#ffb04a' : '#ffe9b0', 3.2).path('M-35 -38L-25 -52', null, 3, '#ffffff'); q.path('M-43 -26L-13 -26', null, 3.4, BRASS); q.cel('M-50 -60Q-28 -76 -6 -60L-8 -55L-48 -55Z', '#c94a4a', { x: -4, y: -3 }); });
      const boiler = () => p.at(0, -hop, 1, q => { q.cel('M-14 -52L18 -54Q30 -34 18 -12L-14 -12Z', G, { dark: G2, x: 0, y: -10 }); for (const x of [-5, 6]) q.path(`M${x} -53Q${x + 5} -32 ${x} -12`, null, 3.2, BRASS); q.cel('M-10 -52Q-10 -63 -2 -63Q6 -63 6 -52Z', BRASS, { x: -3, lw: 3.4 }); });
      if (v > 0) {
        cab(); boiler(); chimney(12);
        p.at(20, -33 - hop, 1, q => {
          q.ball(0, 0, 22.5, 22.5, IRON, 4); q.ball(0, 0, 17.5, 17.5, red, 3); for (let i = 0; i < 8; i++) q.dot(C(i * 0.785 + 0.39) * 20, S(i * 0.785 + 0.39) * 20, 1.5, '#aaa6b8', 0);
          eyes(q, 3, -2, 7.6, 1.02, Object.assign({}, P, { angry: 0 })); const lift = mad * 3;                         // คิ้วแผ่นเหล็กขมวดตลอดเวลา
          if (!P.dead) for (const e of [-1, 1]) q.at(3 + e * 8, -10 - lift * 0.6, 1, r => r.cel('M-9.5 -4L9.5 -4L9.5 3.5L-9.5 3.5Z', IRON2, { dark: '#221f2b', x: 0, y: -3, lw: 2.8 }).dot(-6, 0, 1.2, '#aaa6b8', 0).dot(6, 0, 1.2, '#aaa6b8', 0), e * -(0.32 + 0.14 * mad)); if (P.eye < 0.5 && !P.dead && !P.hurt) q.path('M-9 -2l10 0M6 -2l10 0', null, 3);
          q.ball(3, 5, 3.6, 3, BRASS, 2.4);
        });
        // ตะแกรงหน้า = ฟันล่าง
        p.at(22, -9 - hop + P.mouth * 4, 1, q => { q.cel('M-22 -7Q0 -2 22 -7L26 6Q2 12 -24 6Z', IRON2, { x: -3, y: -2, lw: 3.6 }); for (const x of [-16, -8, 0, 8, 16]) q.path(`M${x - 4} ${5 - Math.abs(x) * 0.05}L${x} ${-9}L${x + 4} ${5 - Math.abs(x) * 0.05}Z`, hot('#fff3dc', P, 0.6), 2.4); });
        wheel(-32, -9, 11); wheel(-8, -9, 11); p.path(`M${-32 + C(a * 1.5) * 6} ${-9 + S(a * 1.5) * 6}L${-8 + C(a * 1.5) * 6} ${-9 + S(a * 1.5) * 6}`, null, 6.4).path(`M${-32 + C(a * 1.5) * 6} ${-9 + S(a * 1.5) * 6}L${-8 + C(a * 1.5) * 6} ${-9 + S(a * 1.5) * 6}`, null, 2.8, '#c9c5d6');
      } else {
        chimney(16); boiler(); p.at(0, -hop, 1, q => {
          q.cel('M-40 -12L-40 -64L2 -64L2 -12Z', G, { x: -6, y: 0 }); q.cel('M-47 -62Q-19 -80 9 -62L7 -56L-45 -56Z', '#c94a4a', { x: -4, y: -3 }); for (const x of [-34, -15]) q.path(`M${x} -52l13 0l0 14l-13 0z`, mad > 0.4 ? '#ffb04a' : '#ffe9b0', 3.2); q.path('M-39 -32L1 -32', null, 3.4, BRASS);
          q.at(-19, -30, 1, r => { r.path('M-8 0L0 -4L8 0', null, 2.4); r.cel('M-10 0L10 0L10 15L-10 15Z', '#ffd84a', { x: -2, lw: 3 }).path('M0 3L0 8M0 11.6l0 0.4', null, 3.2); }, 0.14 * S(a)); for (const x of [-36, -2]) q.dot(x, -20, 3.6, '#ff5a4a', 2.6);
        }); wheel(-32, -9, 11); wheel(-6, -9, 11); wheel(22, -10, 9);
      }
      p.mark('mouth', 42, -20).mark('tip', 46, -18).mark('top', 10, -90);
    } });

  // ------------------------------------------------------------ ช่างเชื่อมไร้หัว: กะพริบตาทีไรหน้ากากเปิดพรึ่บ ข้างในไม่มีใคร มีแค่ประกายไฟดวงเล็ก
  style('z08_weld', 'heal', { hF: [20, -36], hB: [-20, -20], wr: 0.1, lean: -0.08, head: -0.2, sy: 1.04 }, { hF: [30, 8], hB: [-14, 6], wr: 1.9, lean: 0.2, head: 0.1 });
  style('z08_jab', 'melee', { hF: [16, -26], hB: [-16, 4], wr: 0.15, lean: -0.16 }, { hF: [28, 5], hB: [-14, 10], wr: 1.7, lean: 0.24 });
  style('z08_trail', 'trail', { hF: [-8, 24], wr: -1.9, lean: 0.1 }, { hF: [-20, 30], hB: [18, 2], wr: -2.2, lean: 0.26 });
  const torch = (p, P) => { p.cel('M-5 14L5 14L6 -8L-6 -8Z', IRON2, { x: -3, y: 0, lw: 3.4 }); two(p, 'M0 -6L0 -24Q0 -32 9 -34', 5, BRASS); const f = Math.abs(S(P.step * 18.85)), r = 5 + 3 * f + 8 * P.angry; soft(p, 0.4, () => p.dot(13, -36, r * 1.8, '#8fe6ff', 0)); spark(p, 13, -36, r + 5, P.step * 9 + P.angry * 3, '#8fe6ff'); p.dot(13, -36, r * 0.42, '#ffffff', 0).mark('tip', 14, -37); };
  const welder = human({ hip: 27, neck: [0, -72], sh: [30, -62], aw: 14, lw: 16, gap: 14, legs: '#4d5c80', boot: IRON2, arm: '#6c80ab', hand: '#f2be4e', headH: 58, bend: 9, reach: 1.1, mx: 20, my: -16,
    back: (p, v, P) => { const y = v > 0 ? -8 : 0; for (const [x, c] of [[-12, '#d9505a'], [8, '#5fae9c']]) { p.cel(`M${x - 10} ${-26 + y}L${x - 10} ${-70 + y}Q${x} ${-80 + y} ${x + 10} ${-70 + y}L${x + 10} ${-26 + y}Q${x} ${-20 + y} ${x - 10} ${-26 + y}Z`, c, { x: -4 }).path(`M${x - 5} ${-66 + y}l0 28`, null, 3, lite(c, 0.5)); p.path(`M${x - 4} ${-76 + y}l0 -7l8 0l0 7z`, BRASS, 2.8); } if (v < 0) p.path('M-26 -58L22 -58M-26 -38L22 -38', null, 8).path('M-26 -58L22 -58M-26 -38L22 -38', null, 4, '#a5673a'); two(p, `M8 ${-82 + y}Q46 ${-92 + y} 40 -58`, 3.4, '#3b3746'); },
    torso: (p, v, P) => {
      p.cel('M-31 -66Q0 -76 31 -66Q39 -42 29 -20Q0 -8 -29 -20Q-39 -42 -31 -66Z', '#6c80ab', { x: -7, y: -5 }); p.ell(0, -69, 17, 6.5, '#1c1628', 4); p.ell(0, -67.5, 10, 3, '#8fe6ff', 0);
      if (v > 0) { p.cel('M-15 -56L19 -56L24 -14Q4 -5 -20 -14Z', '#b8743f', { x: -5, lw: 3.6 }).path('M-14 -55L-20 -66M18 -55L23 -66', null, 5, '#8a5230'); p.path('M-6 -38l18 0l-1 12l-16 0z', '#94572e', 2.8); p.path('M-1 -38l0 -8l5 0l0 8M7 -38l0 -6', null, 3, '#cfcbdc'); p.dot(12, -47, 1.8, '#5a3420', 0).dot(-9, -20, 2.2, '#5a3420', 0).dot(17, -22, 1.6, '#5a3420', 0); } else p.path('M0 -64L0 -16', null, 3, '#4d5c80');
    },
    head: (p, v, P) => {
      const f = S(P.step * TAU), y = -9 + f * 2 - P.angry * 5 + (P.dead ? 10 : 0), open = P.eye < 0.5 && !P.dead && !P.hurt, z = S(P.step * 25) > 0 ? 3 : -3; if (!P.dead) { two(p, `M-6 -1l${z} -5l${-z} -4l${z} -4M7 -1l${-z} -5l${z} -4l${-z} -4`, 1.6, '#8fe6ff'); }
      p.at(2, y, 1, q => {
        if (open) spark(q, 0, -16, 8, 0.4, '#ffe27a');
        q.at(0, open ? -17 : 0, 1, m => { m.cel('M-21 -18Q-22 -42 0 -43Q23 -42 23 -18L18 4Q3 13 -14 4Z', IRON, { x: -6, y: -4 }); m.path('M-20 -20l-6 2l0 8l7 0', '#c94a4a', 3.2);
          if (v > 0) { m.path('M-10 -29L21 -29L20 -11L-9 -11Z', '#17303c', 3.4); soft(m, 0.35, () => m.path('M-10 -29L21 -29L20 -11L-9 -11Z', '#8fe6ff', 0)); eyes(m, 6, -20, 7.5, 1.05, P, { glow: P.dead ? '#8a8698' : P.angry > 0.4 ? '#ffe27a' : '#c9f6ff' }); m.path('M-2 -3l12 0M-1 1.5l10 0', null, 2.6, '#2a2734'); m.path('M-14 -34Q-6 -40 4 -40', null, 3.4, '#8f8ba2'); } else m.path('M-19 -24Q0 -16 21 -24', null, 6, '#a5673a').path('M-6 -8L10 -8', null, 3, IRON2); }, open ? -0.5 : 0);
      }, 0.05 * f);
    }, wpn: torch });
  def('ช่างเชื่อมไร้หัว', { w: 50, h: 126, gait: 'heavy', walk: 0.95, idle: 2.4, melee: 'z08_jab', meleeColor: '#8fe6ff', die: 'crumble', glow: '#8fe6ff', bits: '#6c80ab', moves: { heal: 'z08_weld', fire_trail: 'z08_trail' }, colors: { heal: '#7df0c0' }, rest: { hF: [10, 18], wr: 0.7, hB: [-8, 22] }, draw: welder });

  // ------------------------------------------------------------ เจ้าถิ่น: คาบูส ปูกินเหล็ก มีหนูผู้โดยสารโบกมืออยู่ในตู้รถไฟบนหลัง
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
  style('z08_stomp', 'slam', { hF: [16, -34], hB: [-16, -34], sy: 1.08, sx: 0.97, z: 8, lean: 0, wr: -0.5 }, { hF: [18, 24], hB: [-18, 24], wr: 1.5, sy: 0.84, sx: 1.12, lean: 0 });
  style('z08_crabrun', 'charge', { hF: [-6, 12], hB: [6, 12], rot: -0.06, dx: -17, sy: 0.86, sx: 1.05, lean: 0, wr: 0.9 }, { hF: [24, -2], hB: [-14, -8], rot: 0.05, dx: 18, sx: 1.07, sy: 0.96, lean: 0, wr: 1.7 });
  style('z08_drop', 'place', { hB: [-6, -40], hF: [12, 8], wr: 0.4, lean: 0, rot: -0.04 }, { hB: [34, 20], hF: [14, 0], wr: 0.6, lean: 0, rot: 0.05 }, { fw: 'fuse' });
  style('z08_scoop', 'melee', { hF: [-2, -30], hB: [-10, 4], wr: -1.1, rot: -0.05, dx: -8, lean: 0 }, { hF: [28, 12], hB: [-14, 0], wr: 1.6, rot: 0.05, dx: 10, lean: 0 });
  def('คาบูส ปูกินเหล็ก', { w: 88, h: 130, gait: 'crawl', walk: 0.8, idle: 2.2, melee: 'z08_scoop', die: 'crumble', glow: FIRE, bits: '#4f9a8c', rest: { hF: [12, 4], hB: [-12, 4] }, moves: { slam: 'z08_stomp', charge: 'z08_crabrun', bomb: 'z08_drop' }, colors: { slam: '#f0cf8a', charge: '#ffc070', bomb: '#ff5a3c' },
    draw: live([-165, -225, 165, 30], (p, P, v) => {
      const t = clock(p), a = P.step * TAU, s = P.stride, low = Math.max(P.phase >= 2 ? 1 : 0, Math.min(1, Math.max(0, (0.55 - P.hp) * 10))), mad = Math.max(P.angry, low), rk = 0.5 + 0.5 * S(t * 7), T1 = '#4f9a8c', T2 = '#357267', carrying = P.style === 'z08_drop' && !(P.hit > 0.55), bobY = S(a * 2) * 2 * s;
      // ขาไฮดรอลิก 3 คู่
      const legs = far => { for (const e of [-1, 1]) for (let i = 0; i < 3; i++) { if ((i === 0) !== far) continue; const ph = a + i * 2.1 + (e > 0 ? 0 : 1.6), x0 = e * (30 + i * 12), kx = e * (56 + i * 16), ky = -58 + i * 9 - Math.max(0, C(ph)) * 6 * s, fx = e * (54 + i * 21) + S(ph) * 11 * s, fy = 4 - (far ? 14 : i === 1 ? 3 : -1) - Math.max(0, C(ph)) * 12 * s, c = far ? IRON2 : IRON; p.path(`M${x0} -36L${kx} ${ky}`, null, 17).path(`M${x0} -36L${kx} ${ky}`, null, 11, c); if (!far) p.path(`M${x0 + e * 4} -30L${kx - e * 4} ${ky + 10}`, null, 7).path(`M${x0 + e * 4} -30L${kx - e * 4} ${ky + 10}`, null, 3, '#d5d1e2'); p.poly([[kx - 7, ky], [kx + 7, ky], [fx + 3, fy], [fx - 3, fy]], c, 4); p.dot(kx, ky, 7.5, BRASS, 3.6).dot(kx, ky, 2.4, '#8f6a2c', 0); } };
      const hull = () => { p.cel('M-56 -44L56 -44L50 -22Q0 -8 -50 -22Z', IRON, { x: -6, y: -5, lw: 4.4, in: q => { for (let x = -60; x < 60; x += 18) q.path(`M${x} -47l9 0l-6 9l-9 0z`, '#ffcf4a', 0); } }); p.path('M-54 -37.5L54 -37.5', null, 3); };
      const carriage = () => p.at(low * 2 * S(t * 31) * 0.4, bobY, 1, q => {
        const lit = low > 0.5 ? mixHex('#ff5a3c', '#ffd24a', rk * 0.5) : '#ffe4a0'; q.path('M-60 -102L-72 -94L-72 -50L-60 -44Z', T2, 4.2);
        q.cel('M-60 -104L60 -104L60 -44L-60 -44Z', T1, { dark: T2, x: -7, y: -5, lw: 4.4 }); q.path('M-58 -60L58 -60L58 -53L-58 -53Z', '#f2e2b8', 0).path('M-59 -60L59 -60M-59 -53L59 -53', null, 2.4, T2); q.path('M-52 -46Q-46 -62 -36 -52Q-28 -60 -22 -46ZM40 -103Q44 -90 52 -95Q56 -86 59 -90L59 -103Z', '#b5683f', 0);
        const W = v > 0 ? [-48, -24, 24, 42] : [-46, -20, 6, 32]; W.forEach((x, i) => { const w = v > 0 && i === 3 ? 12 : 17; q.path(`M${x} -96L${x + w} -96L${x + w} -68L${x} -68Z`, lit, 3.6); if (v > 0 ? i === 2 : i % 2 === 0) q.path(`M${x + 1} -95L${x + 8} -95Q${x + 6} -84 ${x + 1} -80Z`, '#d9505a', 2.2); else q.path(`M${x + 4} -74L${x + 10} -92`, null, 3, '#fffbe6'); });
        // หนูผู้โดยสาร
        if (v > 0) q.at(-41, -69, 1.05, r => { const wv = S(t * (low > 0.5 ? 16 : 6)); r.dot(-5, -16, 4, '#b9b3c6', 2.4).dot(5, -16, 4, '#b9b3c6', 2.4); r.path('M-7 0Q-8 -14 0 -14Q8 -14 7 0Z', '#cfc9da', 2.8); if (low > 0.5) r.dot(-2.6, -8, 2.4, '#fff', 1.6).dot(3, -8, 2.4, '#fff', 1.6).dot(-2.6, -8, 0.9, A.LINE, 0).dot(3, -8, 0.9, A.LINE, 0).ell(0.5, -2.6, 2.2, 2.4, '#7a2538', 1.6); else r.dot(-2.5, -8, 1.2, A.LINE, 0).dot(3, -8, 1.2, A.LINE, 0).path('M-2 -4.4q2.4 2 4.8 0', null, 1.6); r.path(`M7 -3L${12 + wv * 3} ${-13 - Math.abs(wv) * 2}`, null, 5).path(`M7 -3L${12 + wv * 3} ${-13 - Math.abs(wv) * 2}`, null, 2.4, '#cfc9da'); });
        if (v < 0) { for (const x of [-52, 52]) q.dot(x, -56, 5, low > 0.5 && rk > 0.5 ? '#ffd0c0' : '#ff4a3c', 3); }
        // หลังคา ปล่องไฟ ตอนเลือดต่ำหลังคาเปิดมีไฟลุก
        if (low > 0.3) for (let i = 0; i < 4; i++) q.at(-26 + i * 15, -110, [low * 1.05, low * (1.1 + 0.3 * S(t * 15 + i * 2))], r => r.path('M-9 2Q-14 -14 -3 -24Q-2 -16 2 -17Q4 -28 1 -34Q15 -22 11 -6Q9 3 0 4Q-7 4 -9 2Z', '#ff6a2e', 3).path('M-4 2Q-6 -8 1 -15Q7 -7 4 1Z', '#ffe27a', 0));
        q.cel('M-72 -100Q-66 -122 0 -122Q66 -122 68 -103Q0 -96 -72 -100Z', '#6a4a5c', { x: -5, y: -4, lw: 4.4 }); q.path('M-66 -104Q0 -110 63 -106', null, 3, '#9a7486'); if (low > 0.3) q.path('M-30 -121L-20 -106L-6 -113L6 -104L18 -112L28 -121Q0 -124 -30 -121Z', '#2a1a22', 3.4).path('M-20 -119L-14 -112L-6 -117L6 -110L16 -118Z', FIRE, 0);
        q.at(44, -118, 1, r => { r.cel('M-7 4L-6 -14L8 -14L8 4Z', IRON, { x: -3, lw: 3.6 }).path('M-10 -14L12 -14', null, 6, BRASS); }); puffs(q, 45, -136, t * (0.5 + 0.5 * low), 3, low > 0.5 ? '#6a5a64' : SMOKE, 8, -28, 26, 0.95);
      });
      const face = () => {
        // ปากเตาหลอม ฟันเฟืองบดเหล็ก
        const m = Math.max(P.mouth, low * 0.5); p.at(8, -28 + bobY, 1, q => { q.path(`M-22 -8L22 -8L18 ${4 + 9 * m}Q0 ${9 + 12 * m} -18 ${4 + 9 * m}Z`, m > 0.12 || low ? FIRE : '#2a2734', 3.8); if (m > 0.12) q.path(`M-12 0L12 0L9 ${3 + 6 * m}Q0 ${6 + 8 * m} -9 ${3 + 6 * m}Z`, '#ffe27a', 0); for (const x of [-15, -5, 5, 15]) q.path(`M${x - 5} -8L${x + 5} -8L${x} ${1 + 2 * m}Z`, '#e6e2ee', 2.6); for (const x of [-10, 0, 10]) q.path(`M${x - 4.5} ${6.5 + 10 * m}L${x} ${-1 + 8 * m}L${x + 4.5} ${6.5 + 10 * m}Z`, '#e6e2ee', 2.6); });
        for (const e of [-1, 1]) { const sw = S(t * 1.8 + e) * 2.5, x = 8 + e * 17 + sw + P.rot * 20, y = -68 - P.angry * 9 + bobY; two(p, `M${8 + e * 14} -42Q${8 + e * 22} -54 ${x} ${y + 8}`, 5, '#8a8698'); p.ball(x, y, 14, 14, BRASS, 4); const c = P.dead ? '#6a6070' : low > 0.5 ? mixHex('#ff4a34', '#ffd24a', rk * 0.6) : P.angry > 0.4 ? '#fffbd0' : '#fff3c0'; if (!P.dead) soft(p, 0.25 + 0.2 * mad, () => p.dot(x + 2, y, 19, c, 0)); p.dot(x + 1.5, y, 9.6, c, 3); if (P.dead || P.hurt) p.path(`M${x - 4} ${y - 4}l10 9M${x + 6} ${y - 4}l-10 9`, null, 3.4); else if (P.eye < 0.5 && P.angry < 0.4) p.path(`M${x - 7} ${y}l17 0`, null, 4); else p.dot(x + 4, y + 1.5, 3.4 - P.angry, A.LINE, 0); if (!P.dead) p.at(x, y - 9 - P.angry, 1, q => q.cel('M-15 -4L15 -4L15 3L-15 3Z', low > 0.5 ? '#c93a34' : IRON, { x: 0, y: -2, lw: 3.4 }), e * -(0.16 + 0.32 * mad)); }
      };
      const HF = [62 + P.hF[0] * 1.75, -56 + P.hF[1] * 1.75], HB = [-64 + P.hB[0] * 1.75, -56 + P.hB[1] * 1.75];
      const boom = (x0, x1, y1, far) => { const mx = (x0 + x1) / 2 + (x0 > 0 ? 16 : -16), my = (y1 - 40) / 2 - 20, d = `M${x0} -44L${mx.toFixed(1)} ${my.toFixed(1)}L${x1.toFixed(1)} ${y1.toFixed(1)}`; p.path(d, null, 18).path(d, null, 11.5, far ? '#b98a34' : '#f0b83e'); p.path(`M${x0} -36L${((x0 + mx) / 2 + (x0 > 0 ? 6 : -6)).toFixed(1)} ${((my - 36) / 2 + 12).toFixed(1)}`, null, 6, '#d5d1e2'); p.dot(mx, my, 6, IRON, 3.4); };
      const bucket = () => { boom(50, HF[0], HF[1], v < 0); p.at(HF[0], HF[1], 1.12, q => { q.cel('M-16 -16L18 -16Q26 4 14 22Q-6 28 -20 12Z', hot('#f0b83e', P, P.style === 'z08_drop' ? 0.1 : 0.6), { dark: '#b9822a', x: -6, y: -5, lw: 4.2 }); q.path('M-15 -9L19 -9', null, 3, '#8f5f1c').path('M-10 -2L16 -2L12 14L-8 12Z', null, 2.6, '#b9822a'); for (const [x, y, r] of [[18, -14, 1.7], [23, -1, 1.9], [21, 13, 2.2]]) q.at(x, y, 1, g => g.path('M-5 0L0 -13L5 0Z', '#f1eef8', 3), r); q.path('M-14 10q4 4 9 5', null, 4, '#b5683f'); }, P.wr - 0.35); };
      const magnet = () => { boom(-52, HB[0], HB[1], v < 0); p.at(HB[0], HB[1], 1.12, q => {
        const arcs = 0.4 + 0.6 * mad; if (!P.dead) for (let i = 0; i < 2; i++) { const k = (t * 1.4 + i / 2) % 1; soft(q, (1 - k) * arcs, () => { q.g.beginPath(); q.g.arc(0, -26 - k * 14, 12 + k * 14, -2.5, -0.64); q.ink(null, null, 2.6, '#8fe6ff'); }); }
        q.cel('M-20 -24L-20 -2Q-20 18 0 18Q20 18 20 -2L20 -24L8 -24L8 -3Q8 6 0 6Q-8 6 -8 -3L-8 -24Z', '#e0454a', { dark: '#a52c3a', x: -5, y: -3, lw: 4.2 }).path('M-20 -24L-20 -13L-8 -13L-8 -24ZM8 -24L8 -13L20 -13L20 -24Z', hot('#e6e2ee', P, 0.7), 3.4).path('M-15 -4Q-14 10 -4 13', null, 3, '#ff9a94');
        if (carrying) bomb(q, 0, -40, 17, P, 1 - 0.85 * P.angry, t * 0.9 % 1); }, HB[0] < -20 ? -0.5 : 0.7 * Math.min(1, (HB[0] + 20) / 30)); };
      // เศษเหล็กลอยวนรอบก้ามแม่เหล็ก
      const scraps = front => { if (P.dead) return; const n = 6; for (let i = 0; i < n; i++) { const b = t * (0.9 + low * 1.2) + i * TAU / n, z = S(b); if ((z > 0) !== front) continue; const x = HB[0] * 0.92 + C(b) * (40 + 5 * (i % 3)), y = HB[1] - 14 + z * 15 + S(t * 2.4 + i) * 5 + (i % 2) * 10; p.at(x, y, 1, q => { if (i % 3 === 0) gear(q, 0, 0, 9, 7, i ? '#c9793f' : '#b9b5c8', 0, 3); else if (i % 3 === 1) { const h = []; for (let j = 0; j < 6; j++) h.push([C(j * 1.047) * 7.5, S(j * 1.047) * 7.5]); q.poly(h, '#b9b5c8', 3).dot(0, 0, 2.8, IRON2, 0); } else q.path('M0 14L0 -2', null, 6.4).path('M0 14L0 -2', null, 2.8, '#d5d1e2').ell(0, -8, 5, 7, '#d5d1e2', 3); }, t * 1.7 + i); } };
      legs(true); if (v < 0) { scraps(false); bucket(); magnet(); scraps(true); }
      hull(); legs(false); carriage(); if (v > 0) { face(); scraps(false); bucket(); magnet(); scraps(true); } else { p.path('M-30 -30L30 -30', null, 4, '#8a8698').dot(-20, -30, 3, IRON2, 0).dot(20, -30, 3, IRON2, 0); }
      const drop = P.style === 'z08_drop'; p.mark('tip', drop ? HB[0] : HF[0] + 14, drop ? HB[1] - 30 : HF[1] + 6).mark('hand', drop ? HB[0] : HF[0], drop ? HB[1] - 20 : HF[1]).mark('mouth', 10, -22).mark('top', drop ? HB[0] * 0.8 + 6 : 0, drop ? HB[1] - 72 : -134);
    }) });
})(typeof self !== 'undefined' ? self : globalThis);

// กรอบภาพ สร้างโดย set3/tools/boxes.js ห้ามแก้มือ
(function (A) { Object.assign(A.BOXES = A.BOXES || {}, {
  "หนูเฟืองจิ๋ว": {"idle|":[-50,-87,41,10],"walk|":[-50,-88,41,10],"hurt|":[-50,-85,41,10],"die|":[-50,-85,41,10],"wind|bite":[-50,-89,41,10],"strike|bite":[-50,-89,41,10],"recover|bite":[-50,-89,41,10],"wind|bomb":[-50,-86,41,10],"strike|bomb":[-50,-85,41,10],"recover|bomb":[-50,-86,41,10]},
  "กาน้ำชาบินได้": {"idle|":[-55,-81,56,9],"walk|":[-53,-82,63,11],"hurt|":[-55,-79,56,9],"die|":[-55,-79,56,9],"wind|z08_pour":[-55,-88,56,9],"strike|z08_pour":[-55,-85,56,9],"recover|z08_pour":[-55,-89,56,9]},
  "หัวรถจักรหัวร้อน": {"idle|":[-59,-127,56,10],"walk|":[-59,-127,56,10],"hurt|":[-59,-116,56,12],"die|":[-59,-116,56,11],"wind|bite":[-59,-129,56,11],"strike|bite":[-59,-129,56,12],"recover|bite":[-59,-129,56,12],"wind|z08_ram":[-59,-133,56,10],"strike|z08_ram":[-59,-141,56,10],"recover|z08_ram":[-59,-129,56,10]},
  "ช่างเชื่อมไร้หัว": {"idle|":[-59,-148,95,15],"walk|":[-64,-134,105,17],"hurt|":[-72,-132,89,15],"die|":[-62,-122,102,15],"wind|z08_jab":[-72,-163,90,15],"strike|z08_jab":[-72,-163,122,16],"recover|z08_jab":[-59,-135,122,16],"wind|z08_weld":[-76,-171,92,15],"strike|z08_weld":[-76,-171,122,21],"recover|z08_weld":[-60,-134,118,21],"wind|z08_trail":[-59,-137,89,15],"strike|z08_trail":[-57,-137,61,15],"recover|z08_trail":[-59,-134,89,15]}
}); })((typeof self !== 'undefined' ? self : globalThis).AldriaMobs);
