// art_z04.js — มอนโซน 4 ทะเลทรายนาฬิกาทราย   แมงป่องเข็มนาฬิกา จิ้งจอกทรายหูใบเรือ มัมมี่ม้วนตำรา ภูตทรายในขวดแก้ว สฟิงซ์แมวหลับเวลา
// วิธีวาดเหมือน game/mobs/src/art3.js: หันขวา เท้าที่ 0,0 v = 1 เห็นหน้า -1 เห็นหลัง   พื้นโซนเป็นทรายเหลือง จึงใช้ทองแดงเข้ม ฟ้าเทอร์ควอยซ์ ม่วง และครีมมีขอบ
(function (root) {
  const A = root.AldriaMobs, { human, eyes, mouth, dark, lite } = A, S = A.STYLES, sin = Math.sin, cos = Math.cos, TAU = 6.2832, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k;
  const def = (name, o) => A.def(name, Object.assign({ name }, o));
  const BRASS = '#e8b944', BRASS2 = '#b07a2a', TEAL = '#2f9aa5', CREAM = '#fff3d6';

  // ท่าของโซนนี้: ต่อยด้วยหางตอนเข็มชี้ 12 · มุดทรายเหลือหู · พลิกขวดเป็นพายุ
  S.z04_sting = { w: { wr: 0, lean: -0.1, dx: -5, sy: 1.05, sx: 0.96, hF: [12, 10], hB: [8, 10], mouth: 0.5 }, h: { wr: 2.05, lean: 0.16, dx: 9, sy: 0.94, sx: 1.06, hF: [-4, 14], hB: [-8, 14], mouth: 1 }, fa: 'stab' };
  S.z04_dig = { w: { sink: 0.55, mouth: 0.2, open: 1 }, h: { sink: 0, sy: 1.2, sx: 0.9, z: 26, mouth: 1, open: 0.2, head: -0.25, hF: [16, -10], hB: [10, -12] }, fw: 'dig', fa: 'erupt', atk: 0.8 };
  S.z04_storm = { w: { hF: [-14, -26], hB: [14, -30], open: 0.5, lean: -0.1, mouth: 0.4, z: 8 }, h: { hF: [30, -6], hB: [-28, -8], open: 1, mouth: 1, z: 6 }, fw: 'coil', fa: 'spin', atk: 3, loop: 1, hits: [6, 0.5] };

  S.z04_swat = { w: { hF: [20, -40], hB: [12, 2], wr: -0.9, lean: -0.2, sy: 1.05, sx: 0.96, mouth: 0.6 }, h: { hF: [30, 8], hB: [-12, 10], wr: 1.7, lean: 0.24, dx: 9, sx: 1.05, sy: 0.95, mouth: 1 }, fa: 'arc' };

  // ------------------------------------------------------------ แมงป่องเข็มนาฬิกา: นาฬิกาปลุกเดินได้ กระดิ่งคู่บนหัวสั่นก่อนต่อย
  const COP = '#b9573a', TICK = [0, 1, 2, 3, 3, 2, 1, 0];
  def('แมงป่องเข็มนาฬิกา', { w: 40, h: 82, gait: 'crawl', walk: 0.5, melee: 'z04_sting', die: 'crumble', bits: BRASS, rest: { wr: -0.95, hF: [2, 6], hB: [0, 6] },
    draw(p, P, v) {
      const a = P.step * TAU, s = P.stride, calm = 1 - P.angry, wr = P.wr + TICK[Math.floor(P.step * 8) % 8] * 0.16 * calm, ring = P.angry * (Math.floor(P.step * 97 + P.wr * 23) % 2 ? 1 : -1);
      const legs = far => { for (let i = 0; i < 3; i++) { const ph = a + i * 2.1 + far * 3.14, x = -20 + i * 13, fx = x + (i - 1) * 15 + sin(ph) * 6 * s, fy = (far ? -7 : 2) - Math.max(0, cos(ph)) * 6 * s; p.limb(x, -14 - far * 4, x + (i - 1) * 15, -27 - far * 3, fx, fy, 4, far ? dark(COP, 0.4) : COP); } };
      // หาง: ปล้องโค้งขึ้นจากท้าย ปลายเป็นเข็มนาที
      const f = clamp(wr / 2, -0.5, 1), jx = mix(-20, 12, Math.max(0, f)) + Math.min(0, f) * 10, jy = -66 + Math.max(0, f) * 9, bx = -34, by = -18, cx = -50 + Math.max(0, f) * 26, cy = -52 - Math.max(0, f) * 14;
      const tail = () => { for (let i = 0; i < 5; i++) { const t = i / 4.4, u = 1 - t; p.ball(u * u * bx + 2 * u * t * cx + t * t * jx, u * u * by + 2 * u * t * cy + t * t * jy, 8.6 - i * 0.75, 8.2 - i * 0.7, i % 2 ? '#d4794a' : COP, 3.4); } };
      const needle = () => p.at(jx, jy, 1, q => { q.cel('M-4 3L-5 -14Q-14 -19 -9 -27Q-3 -27 -2 -32L0 -46L2 -32Q3 -27 9 -27Q14 -19 5 -14L4 3Z', '#53d0c6', { x: -4, y: 0, dark: '#2b8d95', lw: 3.6 }).path('M0 -20l3.4 -4l-3.4 -5l-3.4 5z', '#effff8', 0).dot(0, 1, 5.4, BRASS, 3).mark('tip', 0, -42); }, wr);
      const claw = (e) => { const h = e > 0 ? P.hF : P.hB, x = (e > 0 ? 50 : 47) + h[0] * 0.45 + sin(a + e) * 3 * s, y = (v > 0 ? -10 : -18) + (e > 0 ? 3 : -13) + (h[1] - 6) * 0.5, c = e > 0 ? '#cf6a42' : dark(COP, 0.12), o = 0.16 + 0.42 * P.mouth; p.limb(e > 0 ? 17 : 20, e > 0 ? -9 : -20, 32, e > 0 ? -3 : -32, x - 9, y, 5.6, c); p.at(x - 6, y, 1.06, q => { q.at(0, 0, 1, r => r.cel('M-5 -4Q2 -19 22 -9Q12 -9 7 0Z', c, { x: -2, y: -2, lw: 3.4 }), -o); q.at(0, 0, 1, r => r.cel('M-5 3Q4 15 20 5Q11 4 7 -2Z', c, { x: -2, y: -2, lw: 3.4 }), o); q.ball(-3, 0, 7, 7, c, 3.2); }); };
      const head = () => p.at(24, -26 + (v < 0 ? -3 : 0), 1.12, q => {
        // กระดิ่งปลุกคู่กับค้อนเล็ก
        for (const e of [-1, 1]) q.at(e * 7.5, -9 - ring * e * 1.6, 1, r => r.cel('M-7.5 0Q-8 -11 0 -12Q8 -11 7.5 0Z', BRASS, { x: -2, y: -2, lw: 3 }).dot(0, -12.5, 2, BRASS2, 2.2), e * 0.42 + ring * 0.1); q.path(`M0 -8L${ring * 5} -21`, null, 5).path(`M0 -8L${ring * 5} -21`, null, 2, CREAM).dot(ring * 5, -22, 2.8, '#d9482f', 2.4);
        q.ball(0, 0, 15, 12, '#cf6a42'); if (v > 0) { eyes(q, 3.5, -2, 6.4, 0.86, P); mouth(q, 4, 5.5, 3.6, P.mouth * 0.7); } else q.path('M-8 -2q8 4 16 0', null, 2.6, dark(COP)); q.mark('mouth', 14, 4);
      }, P.head * 0.6);
      legs(1); if (v < 0) { claw(-1); claw(1); head(); } tail(); legs(0); p.ball(-6, -17, 31, 14, COP); p.path('M-30 -10Q-8 0 20 -9', null, 2.6, dark(COP, 0.4));
      // หน้าปัดบนหลัง: เข็มสั้นเดิน ตอนง้างหมุนไปชี้ 12
      p.at(-7, -30, 1, q => { q.ball(0, 3, 27, 18, BRASS2).ell(0, 0, 27, 18, BRASS, 3.8).ell(0, 0, 20.5, 12.8, CREAM, 2.8); if (p.halo) return; for (let i = 0; i < 12; i++) { const b = i * TAU / 12, k = i % 3 ? 0.9 : 0.78; q.path(`M${(cos(b) * 18.4).toFixed(1)} ${(sin(b) * 11.4).toFixed(1)}L${(cos(b) * 18.4 * k).toFixed(1)} ${(sin(b) * 11.4 * k).toFixed(1)}`, null, i % 3 ? 1.8 : 3); } const b = (P.step - 0.25) * TAU * calm - 1.571 * P.angry, m = -1.571 - wr * 0.6 * calm; q.path(`M0 0L${(cos(b) * 9).toFixed(1)} ${(sin(b) * 6).toFixed(1)}`, null, 4.4).path(`M0 0L${(cos(m) * 14).toFixed(1)} ${(sin(m) * 9).toFixed(1)}`, null, 2.6, P.angry > 0.4 ? '#d9482f' : A.LINE).dot(0, 0, 3, '#d9482f', 1.8); });
      if (v > 0) { claw(-1); claw(1); head(); } needle(); p.mark('top', 0, -96);
    } });

  // ------------------------------------------------------------ จิ้งจอกทรายหูใบเรือ: หูเป็นใบเรือ มีไม้ค้ำกับรอยปะ ร่อนตามลม
  const FUR = '#e8894a', SAIL = '#fff0cf', CAPE = '#3b4f86';
  const sailEar = (p, e, v, bil, c) => { p.cel(`M-5 3Q${-10 - bil * 6} -22 -3 -52Q${14 + bil * 9} -36 ${17 + bil * 7} -10Q12 0 5 3Z`, v > 0 ? c : FUR, { x: -4, y: -2, lw: 3.6 }); if (v > 0) { p.path(`M-3 -38Q${8 + bil * 5} -32 ${13 + bil * 7} -25M-6 -20Q${6 + bil * 4} -16 ${15 + bil * 6} -10`, null, 4.4, '#d9503f'); } else p.path(`M-2 -42Q${2 + bil * 2} -22 3 -2`, null, 2.6, dark(FUR)); if (e < 0) p.path('M2 -16l8 2l-2 8l-7 -2z', v > 0 ? '#53b3b0' : '#f3b27a', 2.2); p.path(`M-3 -53L-5 2`, null, 5).path('M-3 -53L-5 2', null, 2, '#a5673c'); };
  def('จิ้งจอกทรายหูใบเรือ', { w: 27, h: 64, gait: 'hop', walk: 0.46, melee: 'bite', die: 'fall', bits: FUR, moves: { burrow: 'z04_dig' }, colors: { burrow: '#dba85c' },
    draw(p, P, v) {
      const a = P.step * TAU, s = P.stride, w = sin(a), up = P.style === 'z04_dig' ? P.open : 0, bil = 0.5 + 0.3 * w + 0.5 * s + P.lean * 1.5;
      const tail = () => p.at(-14, -13, 1, q => q.cel('M2 4Q-14 10 -24 -4Q-31 -18 -21 -27Q-17 -13 -6 -11Q2 -9 2 4Z', FUR, { lw: 3.6 }).path('M-21 -27Q-31 -18 -24.5 -5Q-19 -10 -17.5 -16Q-20 -21 -21 -27Z', CREAM, 3), 0.16 * w + 0.12 * P.angry);
      const leg = (x, i, far) => { const ph = a + i * 1.6, fx = x + sin(ph) * 7 * s + (i > 1 ? (P.hF[0] - 7) * 0.4 : 0), fy = -(far ? 5 : 1) - Math.max(0, cos(ph)) * 4 * s + (i > 1 ? Math.min(0, P.hF[1] - 19) * 0.5 : 0); p.limb(x, -11, x, -7, fx, fy, 5, far ? dark(FUR, 0.3) : FUR); p.ell(fx + 1.5, fy, 4.4, 3, '#5d3a35', 2.6); };
      const head = () => p.at(9, -27, 1, q => {
        q.at(-6, -9, 1, r => sailEar(r, -1, v, bil, dark(SAIL, 0.12)), -0.62 + 0.1 * w - 0.2 * P.angry + up * 0.2); q.at(6, -10, 1, r => sailEar(r, 1, v, bil, SAIL), 0.16 + 0.1 * w + 0.12 * P.angry);
        q.ball(0, 0, 15, 12.5, FUR); if (v > 0) { q.path('M-6 0Q3 -5 14 1Q8 11 -1 10Q-6 6 -6 0Z', CREAM, 0); eyes(q, 4, -3, 6.4, 0.86, P); if (P.mouth > 0.55) { q.cel('M-3 5Q8 1 20 5Q12 17 3 15Q-3 12 -3 5Z', '#7a2538', { lw: 3 }).path('M2 5l2.5 5l2.5 -5M12 4.5l2.5 5l2 -4.5', '#fff', 1.8); } else q.cel('M-14 4Q2 0 17 3Q12 15 3 17Q-8 15 -14 4Z', CAPE, { x: -3, y: -3, lw: 3 }).path('M-5 9l3 2M4 10l3 0', null, 2.4, '#8fa3dd'); q.dot(17, 2, 2.8, A.LINE, 0); } else q.cel('M-14 3Q0 8 14 3L12 10Q0 14 -12 10Z', CAPE, { lw: 3 }).path('M-12 7l-10 5l3 -9z', CAPE, 3);
        q.mark('mouth', 17, 6).mark('tip', 20, 5).mark('top', 0, -58);
      }, P.head * 0.7 + P.lean * 0.4 - up * 0.1);
      if (v > 0) tail(); leg(-9, 0, 1); leg(8, 2, 1); if (v < 0) head();
      p.ball(-2, -14, 15.5, 10.5, FUR); p.cel(`M7 -25Q-9 -29 -18 -14L${-24 - 5 * s} ${-7 + 2 * w}L-15 -7L-13 -2L-6 -7L1 -3L5 -8Q11 -15 7 -25Z`, CAPE, { x: -4, y: -3, lw: 3.6 }).path('M-15 -11Q-4 -16 6 -11', null, 2.8, BRASS); leg(-7, 1, 0); leg(10, 3, 0); if (v < 0) tail(); if (v > 0) head();
      if (up && P.sink > 0.25) p.at(2, -P.sink * 84, 1, q => q.cel('M-32 8Q-28 -4 -17 -5Q-10 -13 0 -9Q10 -14 17 -5Q28 -4 32 8Z', '#e3b56a', { x: -3, y: -3, lw: 3.4 }));
    } });

  // ------------------------------------------------------------ มัมมี่ม้วนตำรา: พันด้วยคำสาปทั้งม้วน ตราครั่งรอยเท้าแมว ลากปลายม้วนติดส้นเท้า
  const PAPER = '#f8ebc8', PAPER2 = '#e2c98f', INKY = '#6a3f7a', VOID = '#3a2747';
  const script = (p, x, y, w, n, seed) => { if (p.halo) return; let d = ''; for (let i = 0; i < n; i++) { let u = x; const yy = y + i * 6; for (let k = 0; u < x + w - 3; k++) { const L = 2.5 + ((seed + i * 5 + k * 7) % 5) * 1.5; d += `M${u} ${yy}l${Math.min(L, x + w - u)} ${(k + i) % 2 ? 1 : -1}`; u += L + 3.6; } } p.path(d, null, 2, INKY); };
  const rodEnds = (p, x, y, w) => { for (const e of [-1, 1]) p.path(`M${x + e * w} ${y}l${e * 6} 0`, null, 8).path(`M${x + e * w} ${y}l${e * 5} 0`, null, 3.6, '#a5503a'); p.cel(`M${x - w} ${y - 5}L${x + w} ${y - 5}L${x + w} ${y + 5}L${x - w} ${y + 5}Z`, PAPER2, { x: 0, y: -3, lw: 3.2 }); };
  // ม้วนที่คลี่ค้างในมือ len = ความยาวที่คลี่
  const openScroll = (q, len, glow) => { q.cel(`M-15 0L15 0L${14 + 2} ${len}Q0 ${len + 5} -13 ${len - 1}Z`, glow ? '#fff8df' : PAPER, { x: -4, y: 0, lw: 3.4 }); const n = Math.floor((len - 9) / 6); if (n > 0) { script(q, -10, 11, 20, n, 3); if (glow && len > 30 && !q.halo) q.dot(0, len * 0.55, 6.5, null, 5, '#c07bff').dot(0, len * 0.55, 2.2, '#8a3fd0', 0); } rodEnds(q, 0, 0, 15); };
  def('มัมมี่ม้วนตำรา', { w: 40, h: 104, gait: 'step', walk: 0.95, idle: 2, melee: 'z04_swat', die: 'crumble', glow: '#c8a2ff', bits: PAPER, rest: { hF: [13, 6], hB: [10, 10], wr: 0.1 },
    draw: human({ hip: 24, neck: [2, -56], sh: [19, -50], aw: 10, lw: 12, gap: 10, legs: PAPER, boot: PAPER2, arm: PAPER, armB: PAPER2, band: '#a5895c', hand: PAPER, headH: 54, mx: 14,
      under: (p, v, P) => { const w = sin(P.step * TAU) * 4 * P.stride; p.path(`M-12 -4Q-26 2 ${-34 + w} -5Q-42 -9 ${-50 + w} -2`, null, 13).path(`M-12 -4Q-26 2 ${-34 + w} -5Q-42 -9 ${-50 + w} -2`, null, 6.5, PAPER); p.ball(-52 + w, -5, 6.5, 6.5, PAPER2, 3.2).path(`M${-54 + w} -5q2 -3 4 0`, null, 2); },
      torso: (p, v, P) => {
        p.cel('M-22 -54Q0 -60 22 -54L25 -20Q0 -8 -25 -20Z', PAPER, { x: -6 }); p.path('M-23 -44Q0 -35 23 -47M-24 -34Q2 -24 24 -36M-25 -24Q2 -14 25 -25', null, 3, '#a5895c'); script(p, -15, -50 + 1, 28, 1, 2); script(p, -17, -37, 32, 1, 5); script(p, -15, -26, 28, 1, 1);
        p.path('M-22 -40l8 3l-1 6l-8 -4z', VOID, 2.6);
        if (v > 0) p.at(3, -31, 1, q => { q.ball(0, 0, 9.5, 9, '#c9403a', 3.4); if (!p.halo) q.ell(0, 2, 3.4, 2.7, '#7d1f2a', 0).dot(-4, -2, 1.5, '#7d1f2a', 0).dot(0, -4, 1.6, '#7d1f2a', 0).dot(4, -2, 1.5, '#7d1f2a', 0); }); else { p.at(0, -40, 1, q => { q.cel('M-8 -13L8 -13L8 20L-8 20Z', PAPER2, { x: -4, y: 0, lw: 3.2 }).path('M-8 -4L8 -4M-8 10L8 10', null, 3.4, '#c9403a'); for (const y of [-15, 22]) q.path(`M-5 ${y}l10 0`, null, 8).path(`M-5 ${y}l10 0`, null, 3.6, '#a5503a'); }, 0.5); }
      },
      head: (p, v, P) => {
        p.ball(0, -18, 21, 20, PAPER); p.path(v > 0 ? 'M-19 -10Q2 -3 20 -12M-15 -3Q2 3 16 -5' : 'M-20 -24Q0 -14 20 -26M-20 -14Q2 -4 20 -16M-14 -4Q2 3 15 -6', null, 3, '#a5895c'); script(p, -13, -7, 26, 1, 4);
        // ม้วนบนหัวเหมือนม้วนผม
        p.at(0, -36, 1, q => { q.cel('M-22 -7L22 -7Q27 0 22 7L-22 7Z', PAPER2, { x: -3, y: -4, lw: 3.6 }).ell(22, 0, 4.6, 7, PAPER, 3.2).path('M22 -3q3 3 0 6', null, 2).path('M-8 -7l0 14M-2 -7l0 14', null, 3, '#c9403a'); }, -0.09);
        p.path('M-18 -30Q-28 -22 -25 -8', null, 9).path('M-18 -30Q-28 -22 -25 -8', null, 4.4, PAPER);
        if (v > 0) { p.path('M-9 -26Q6 -31 20 -25L19 -14Q6 -10 -8 -14Z', VOID, 3.4); if (P.dead || P.hurt) p.path('M2 -24l8 8M10 -24l-8 8', null, 3.4, '#c8a2ff'); else { const e = P.angry > 0.4; if (!p.halo) p.dot(6 + (e ? 1 : 0), -20, P.eye < 0.5 ? 3 : 6.2 + P.angry, e ? '#ff7ad0' : '#c8a2ff', 0).ell(7.5, -20, 1.8, P.eye < 0.5 ? 1 : 4, VOID, 0); if (e) p.path('M-4 -29L15 -25', null, 4.4); } if (P.mouth > 0.25) p.ell(6, -4, 5, 1.5 + 4 * P.mouth, VOID, 3); }
      },
      wpn: (q, P, v) => { const c = P.style === 'curse', len = c ? 12 + 44 * P.angry : 12 + 7 * P.angry + (P.angry < 0.1 ? 5 : 0); q.at(0, 2, 1, r => openScroll(r, len, c && P.angry > 0.5), -P.wr * (c ? 1 : 0.8) + (c ? 0 : 0.2)); q.mark('tip', c ? 6 : 12, c ? 14 : 4); } }) });

  // ------------------------------------------------------------ ภูตทรายในขวดแก้ว: กอดอกเชิดหน้า ตัวล่างติดอยู่ในนาฬิกาทราย พลิกขวดแล้วเป็นพายุ
  const SAND = '#d9803f', SAND2 = '#f0a95a', GLASS = '#a9e6e4', PLUM = '#6b3f94';
  // นาฬิกาทราย จุดกลาง = กลางขวด  fill = ทรายครึ่งล่าง 0..1  ph = จังหวะทรายไหล
  const hourglass = (p, k, fill, ph, o) => p.at(0, 0, k, q => {
    o = o || {}; const gl = o.glass || GLASS, sd = o.sand || SAND2; for (const e of [-1, 1]) q.path(`M${e * 23} -30L${e * 23} 30`, null, 8).path(`M${e * 23} -30L${e * 23} 30`, null, 3.6, BRASS2);
    q.cel('M-19 -29L19 -29Q20 -9 4 0Q20 9 19 29L-19 29Q-20 9 -4 0Q-20 -9 -19 -29Z', gl, { x: -5, y: -2, dark: '#6fbfc9', lw: 3.4, in: r => { const h = 22 * fill; r.path(`M-22 30L-22 ${29 - h * 0.7}Q0 ${29 - h * 1.5} 22 ${29 - h * 0.7}L22 30Z`, sd, 0); const t = 24 - 20 * (1 - fill); r.path(`M-22 ${-2 - t * 0.7}Q0 ${1 - t * 0.7} 22 ${-2 - t * 0.7}L4 0L-4 0Z`, sd, 0); r.path('M0 -4L0 26', null, 3, sd); r.dot(-6 + 4 * sin(ph * TAU), 20 - h * 0.6, 1.8, sd, 0).dot(6 - 4 * sin(ph * TAU), 17 - h * 0.6, 1.8, sd, 0); } });
    if (!p.halo) q.path('M-13 -24Q-14 -14 -8 -8M-13 24Q-13 17 -9 12', null, 3.6, '#ffffff');
    for (const e of [-1, 1]) q.cel(`M-28 ${e * 34 - 5}L28 ${e * 34 - 5}Q31 ${e * 34} 28 ${e * 34 + 5}L-28 ${e * 34 + 5}Q-31 ${e * 34} -28 ${e * 34 - 5}Z`, BRASS, { x: 0, y: -3, lw: 3.4 });
  });
  def('ภูตทรายในขวดแก้ว', { w: 44, h: 132, fly: 8, shade: 0.8, gait: 'float', walk: 1.2, idle: 2.2, melee: 'spit', meleeColor: '#ffb45e', die: 'crumble', glow: '#fff0a8', bits: SAND2, moves: { whirl: 'z04_storm' }, colors: { whirl: '#ffc978', hollow: '#ffcf8a' },
    draw(p, P, v) {
      const a = P.step * TAU, w = sin(a), st = P.style === 'z04_storm' ? P.open : 0, storm = st > 0.75, fold = clamp(1 - P.angry * 2.2 - (P.hurt || P.dead ? 1 : 0), 0, 1), fold1 = fold > 0.5;
      const turn = st * Math.PI;
      p.at(0, -36, 1, q => { hourglass(q, 0.96, storm ? 0.25 + 0.5 * P.step : 0.35 + 0.05 * w, P.step); A.crack(q, 'M8 14l6 -5l-1 -6M-13 -17l6 4'); }, turn + (st ? 0 : 0.05 * w));
      const arm = (e) => { const h = e > 0 ? P.hF : P.hB, x0 = e * 22, y0 = -101 + 6 * st, x1 = x0 + h[0] * 1.15, y1 = y0 + h[1] * 1.05; p.limb(x0, y0, (x0 + x1) / 2 + e * 4, (y0 + y1) / 2 + 9, x1, y1, 10, e > 0 ? SAND : dark(SAND, 0.16)); p.path(`M${mix(x0, x1, 0.72)} ${mix(y0, y1, 0.72) + 2}L${mix(x0, x1, 0.8)} ${mix(y0, y1, 0.8) + 2}`, null, 17).path(`M${mix(x0, x1, 0.71)} ${mix(y0, y1, 0.71) + 2}L${mix(x0, x1, 0.81)} ${mix(y0, y1, 0.81) + 2}`, null, 11, BRASS); p.ball(x1, y1, 8.5, 8, SAND2, 3.4); if (e > 0) p.mark('tip', x1 + 5, y1 - 2).mark('hand', x1, y1); else p.mark('handB', x1, y1); };
      const L = p.at.bind(p);
      L(0, -70, 1, q => {
        q.g.translate(0, 70); if (!fold1) arm(v > 0 ? -1 : 1);
        if (storm) { // ตัวเป็นพายุหมุน
          for (let i = 0; i < 5; i++) { const y = -76 - i * 9, r = 10 + i * 8, o = sin(a + i * 1.3) * 4; q.ball(o, y, r, 8.5, i % 2 ? SAND : SAND2, 3.6); } for (let i = 0; i < 3; i++) { const b = a * 1 + i * 2.1; q.path(`M${cos(b) * 30 - 9} ${-92 - i * 7 + sin(b) * 5}q9 5 18 0`, null, 3.4, CREAM); }
        } else { q.cel(`M-7 -68Q-19 -76 -25 -92Q-30 -112 -10 -113L12 -113Q30 -112 25 -92Q20 -76 ${7 + 2 * w} -68Q0 -64 -7 -68Z`, SAND, { x: -6 }); q.path(`M-14 -77Q0 -70 ${15} -79M-9 -71Q0 -67 9 -72`, null, 3, SAND2);
          if (v > 0) { q.cel('M-12 -114Q-30 -112 -26 -92L-20 -81L-9 -88Q-6 -100 -3 -113Z', PLUM, { lw: 3.4 }).cel('M14 -114Q30 -112 26 -92L20 -81L13 -88Q11 -100 8 -113Z', PLUM, { lw: 3.4 }).path('M-19 -82L-9 -89Q-6 -101 -3 -113M20 -82L13 -89Q11 -101 8 -113', null, 2.8, BRASS); } else q.cel('M-12 -114Q-30 -112 -26 -92L-19 -80L19 -80L26 -92Q30 -112 12 -114Z', PLUM, { lw: 3.4 }).path('M-18 -81L18 -81', null, 2.8, BRASS).path('M0 -104l5 7l-5 7l-5 -7z', BRASS, 2.4); }
        if (fold1 && v > 0) { q.limb(-24, -103, -32, -86, 6, -88, 9.5, dark(SAND, 0.12)).ball(12, -89, 7, 6.4, SAND2, 3.2).limb(24, -103, 34, -84, -6, -83, 9.5, SAND).path('M14 -90L20 -87', null, 16).path('M14 -90L20 -87', null, 10, BRASS).ball(-11, -84, 7.4, 6.6, SAND2, 3.2); q.mark('tip', 28, -90); } else if (fold1) { for (const e of [-1, 1]) q.limb(e * 23, -103, e * 34, -92, e * 24, -82, 9.5, SAND); q.mark('tip', 28, -90); }
        // หัว: หนวดม้วน ผ้าโพกม่วงอัญมณีฟ้า
        q.at(1, -113, 1, h => {
          h.ball(0, -14, 17, 16, SAND2); if (v > 0) {
            if (P.angry < 0.4 && !P.dead && !P.hurt) { h.path('M-6 -13q5 4 9 0M8 -13q5 4 9 0', null, 3.2).path('M-8 -21l11 1M20 -22l-12 2', null, 3.6); } else eyes(h, 5, -15, 7.4, 1, P);
            h.path('M5 -8Q-4 -11 -12 -3Q-15 2 -10 3M7 -8Q16 -11 23 -3Q26 2 21 3', null, 7.5).path('M5 -8Q-4 -11 -12 -3Q-15 2 -10 3M7 -8Q16 -11 23 -3Q26 2 21 3', null, 3.4, PLUM); if (P.mouth > 0.2) h.ell(6, -1, 5, 1.5 + 4.5 * P.mouth, '#5a1f33', 2.8); h.cel('M2 2L11 2L7 13Z', PLUM, { x: -2, lw: 3 });
          } else h.path('M-10 -8q10 5 20 0', null, 2.8, dark(SAND));
          h.cel('M-22 -20Q-27 -35 -8 -40Q2 -52 13 -39Q28 -34 23 -19Q0 -29 -22 -20Z', PLUM, { x: -4 }).path('M-19 -26Q0 -40 20 -29M-12 -36Q4 -39 14 -36', null, 2.8, lite(PLUM, 0.35)); if (v > 0) h.cel('M4 -36L10 -29L4 -21L-2 -29Z', '#53d0c6', { x: -2, lw: 3 }).path(`M4 -38Q2 -54 ${10 + 3 * w} -58Q15 -48 7 -38Z`, '#53d0c6', 3.2); else h.path('M-4 -22L-8 -6L0 -9L6 -4L5 -22Z', PLUM, 3.2);
          h.mark('mouth', 16, -2).mark('top', 0, -62);
        }, P.head + (fold1 ? -0.08 : 0));
        if (!fold1) arm(v > 0 ? 1 : -1);
      }, P.lean + 0.03 * w);
    } });

  // ------------------------------------------------------------ เจ้าถิ่น: สฟิงซ์แมวหลับเวลา หมอบไม่ยอมลุก ตบด้วยอุ้งเท้าหน้า หางสวมนาฬิกาทรายแตก
  const ST = '#c3aeb0', ST2 = '#a48d9a', NEM = '#2d7f9c';
  def('สฟิงซ์แมวหลับเวลา', { w: 74, h: 138, shade: 1.1, gait: 'crawl', walk: 1.3, idle: 3.2, melee: 'melee', meleeColor: '#ffe9a5', die: 'crumble', glow: '#ffe27a', bits: ST, colors: { curse: '#ffd34e', meteor: '#ffe27a', slam: '#f0d59a' }, rest: { hF: [7, 19], hB: [-6, 19] },
    draw(p, P, v) {
      const a = P.step * TAU, w = sin(a), s = P.stride, mad = P.hp < 0.5 || P.phase > 1, eyeSkill = P.style === 'curse' || P.style === 'sky', wake = clamp(P.angry * 1.6, 0, 1), paw = eyeSkill ? 0 : 1, glowC = mad ? '#ff8a5c' : '#ffe27a', sp = P.step;
      // หางสวมนาฬิกาทรายแตก แกว่งช้าๆ
      const tail = () => { const tx = -82 + 7 * w, ty = -66 + 3 * cos(a), k = 1 + (eyeSkill ? 0.1 * wake : 0); p.limb(-54, -14, -112, -8, tx - 2, ty + 24, 14, ST2); p.at(tx, ty, k, q => { hourglass(q, 0.86, 0.5, sp, { glass: eyeSkill && wake > 0.5 ? '#fff3b8' : GLASS }); if (!p.halo) q.path('M8 -25L22 -30L20 -10L12 -13L15 -19Z', '#5a4a66', 3).path('M8 -25l-5 6l4 4M12 -13l-6 1', null, 2.6); q.dot(20 + 3 * w, -2 + 10 * ((sp * 2) % 1), 2.2, SAND2, 2).dot(24, 14 + 14 * ((sp * 2 + 0.5) % 1), 2, SAND2, 2); }, -0.24 + 0.1 * w + 0.1 * wake); };
      const slabs = () => p.cel('M-72 4L-78 -9L70 -9L76 4Q0 13 -72 4Z', '#8a6a86', { x: 0, y: -5, lw: 3.8 }).path('M-70 -3L72 -3', null, 2.8, BRASS);
      const body = () => {
        p.cel('M-68 -5Q-84 -50 -52 -64Q-26 -76 6 -68L40 -42L44 -6Q-10 4 -68 -5Z', ST, { x: -9, y: -8 }); p.path('M-52 -60q9 5 8 13M-36 -67q9 5 8 14M-20 -70q8 5 7 13', null, 4.4, ST2);
        p.cel('M-66 -4Q-74 -44 -44 -44Q-20 -42 -18 -4Q-40 4 -66 -4Z', ST, { x: -7, y: -6, lw: 3.8 }).cel('M-46 -12Q-22 -16 -10 -8Q-8 2 -18 3L-44 3Q-52 -4 -46 -12Z', lite(ST, 0.25), { x: -4, lw: 3.6 }).path('M-22 -8l0 8M-15 -7l0 7', null, 2.8);
      };
      const cracks = () => { if (p.halo) return; const c = mad ? '#ffb35c' : '#c9b2ff', d = 'M-60 -30l8 6l-3 8l7 5M-8 -62l6 8l-5 6'; if (mad) p.path(d + 'M22 -36l-8 5l4 7l-6 6M-34 -40l6 6l-2 7', null, 6.5, '#7a3a3a'); p.path(d + (mad ? 'M22 -36l-8 5l4 7l-6 6M-34 -40l6 6l-2 7' : ''), null, mad ? 3 : 2.6, c); };
      const arm = (e) => { const h = e > 0 ? P.hF : P.hB, act = P.angry * paw * (e > 0 ? 1 : P.style === 'slam' ? 1 : 0.25), x0 = e > 0 ? 14 : 28, y0 = e > 0 ? -38 : -44, x1 = (e > 0 ? 54 : 66) + sin(a + (e > 0 ? 0 : 3.1)) * 7 * s + (h[0] - (e > 0 ? 7 : -6)) * 1.2 * act + clamp((8 - h[1]) / 28, 0, 1) * 26 * act * (e > 0 ? 1 : 0.4), y1 = (e > 0 ? -7 : -16) - Math.max(0, cos(a + (e > 0 ? 0 : 3.1))) * 6 * s + Math.min(0, h[1] - 19) * 1.75 * act + (e > 0 ? 0 : 2), c = e > 0 ? ST : ST2; p.limb(x0, y0 + 8, (x0 + x1) / 2 - 6, Math.min(y1, y0) + 14, x1 - 8, y1 - 3, 21, c); p.path(`M${mix(x0, x1, 0.5)} ${mix(y0 + 12, y1, 0.5) - 10}l4 20`, null, 11).path(`M${mix(x0, x1, 0.5)} ${mix(y0 + 12, y1, 0.5) - 9}l4 18`, null, 5.5, BRASS); p.ball(x1 + 2, y1, 18, 13, lite(c, 0.22), 4); p.path(`M${x1 + 5} ${y1 + 1}l1 8M${x1 + 12} ${y1}l1 7`, null, 3); if (P.angry > 0.5 && act > 0.5 && !p.halo) p.path(`M${x1 + 12} ${y1 - 8}l9 -4l-3 8zM${x1 + 17} ${y1}l9 0l-6 6z`, CREAM, 2.8); return [x1 + 10, y1 - 2]; };
      const head = () => p.at(20, -76, 1, q => {
        // เครื่องหัวผ้าแถบ
        const flap = e => { q.cel(`M${e * 16} -42Q${e * 44} -34 ${e * 42} 4L${e * 40} 24Q${e * 28} 30 ${e * 18} 24L${e * 20} -10Z`, e > 0 || v < 0 ? NEM : dark(NEM, 0.12), { x: -5, y: -2, lw: 4, in: r => { for (const y of [-24, -10, 4, 17]) r.path(`M${e * 16} ${y}Q${e * 32} ${y + 5} ${e * 46} ${y}`, null, 5, BRASS); } }); }; if (v > 0) { flap(-1); flap(1); }
        for (const e of [-1, 1]) q.cel(`M${e * 8} -40L${e * 25 + e * 3 * P.angry} -66L${e * 31} -32Z`, ST, { x: -4, lw: 4 }).path(`M${e * 15} -43L${e * 23.5} -57L${e * 26} -38Z`, '#8d5f78', 0);
        q.ball(1, -10, 31, 26, ST);
        if (v > 0) {
          q.cel('M-32 -14Q-34 -44 1 -46Q36 -44 34 -14Q26 -27 18 -29L2 -31L-15 -29Q-25 -27 -32 -14Z', NEM, { x: -5, lw: 3.8, in: r => r.path('M-28 -22Q-24 -36 -15 -46M-13 -28L-8 -48M31 -22Q27 -36 18 -46M17 -28L11 -48', null, 4.6, BRASS) }).path('M-30 -18Q-22 -30 2 -31Q26 -30 32 -18', null, 7).path('M-30 -18Q-22 -30 2 -31Q26 -30 32 -18', null, 3.2, BRASS);
          q.at(3, -36, 1 + 0.35 * (eyeSkill ? wake : 0), r => r.cel('M0 -9L8 0L0 9L-8 0Z', eyeSkill && wake > 0.5 ? '#fff0a8' : '#53d0c6', { x: -2, lw: 3.4 })); q.mark('gem', 3, -36);
          // ตา: หลับเป็นเส้นยาวมีหางตา โกรธแล้วลืมข้างเดียว เลือดต่ำกว่าครึ่งลืมสองข้าง
          for (const e of [-1, 1]) { const x = 6 + e * 13, open = P.dead || P.hurt ? -1 : e > 0 ? (mad ? 1 : wake) : mad ? (P.angry > 0.4 ? 1 : 0.55) : 0; if (open < 0) q.path(`M${x - 6} -17l11 9M${x + 5} -17l-11 9`, null, 4); else if (open < 0.25) q.path(`M${x - 9} -12Q${x} -4 ${x + 9} -12`, null, 4).path(`M${x + e * 9} -12l${e * 5} -3M${x + e * 5} -8.5l${e * 4} 4`, null, 3); else { q.ell(x, -12, 9.5, 2 + 6.5 * open, glowC, 3.6).ell(x + 1.5, -12, 2.2, 1 + 5.2 * open, A.LINE, 0).path(`M${x + e * 9} -14l${e * 6} -4`, null, 3.4); if (mad || P.angry > 0.6) q.path(`M${x - 11} ${e < 0 ? -26 : -20}L${x + 11} ${e < 0 ? -20 : -26}`, null, 5); } }
          q.ball(8, 3, 14, 8.5, lite(ST, 0.35), 3.4); const m = P.mouth; if (m > 0.2) { q.ell(9, 8 + 3 * m, 10, 2 + 8 * m, '#5a2440', 3.4); q.path(`M2 ${4 + m}l2.5 7l3 -7M12 ${4 + m}l2.5 7l3 -7`, '#fff', 2.2); } else q.path('M0 5Q4.5 10 8.5 5Q12.5 10 17 5', null, 3); q.path('M4 -3L13 -3L8.5 2Z', '#8d5f78', 2.8); if (!p.halo) q.path('M-8 0l-11 -2M-8 4l-10 3M24 0l10 -2M24 4l9 3', null, 2.4, '#7a6573');
          if (P.angry < 0.3 && !mad && !P.dead && !p.halo && !P.hurt) { const k = (sp * 1.0) % 1; q.at(38 + 9 * k, -30 - 20 * k, 0.6 + 0.45 * sin(k * 3.14), r => r.path('M-6 -7L6 -7L-6 7L6 7', null, 8.5).path('M-6 -7L6 -7L-6 7L6 7', null, 4, '#fff3d6')); }
        } else { q.cel('M-36 26Q-46 -36 1 -46Q48 -36 38 26Q22 34 14 26L10 46Q1 52 -8 46L-12 26Q-24 34 -36 26Z', NEM, { x: -6, in: r => { for (const y of [-34, -21, -8, 5, 18]) r.path(`M-42 ${y}Q1 ${y + 13} 44 ${y}`, null, 5, BRASS); r.path('M-14 30Q1 35 16 30M-13 39Q1 44 15 39', null, 4.4, BRASS); } }); q.mark('gem', 3, -36); }
        if (mad && !p.halo) q.path('M20 -46L14 -37L22 -32L17 -25', null, 3.6).path('M24 -43l8 6l-3 6l-7 -4z', '#5a4a66', 3);
        q.mark('mouth', 24, 8).mark('top', 0, -72);
      }, P.head * 0.7 + P.lean * 0.3 + (mad ? 0 : 0.04 * w));
      const collar = () => { p.path('M-14 -48Q18 -26 48 -50', null, 13).path('M-14 -48Q18 -26 48 -50', null, 7, '#c9463a'); }, bell = () => p.at(29, -43, 1, q => q.path('M0 -10L0 -4', null, 5).ball(0, 3, 9.5, 9, BRASS, 3.6).path('M-7 3Q0 6 7 3M0 6L0 10', null, 2.8), 0.22 * w * (0.5 + s) + P.lean), rubble = front => { if (mad) for (let i = 0; i < 5; i++) { const b = a + i * 1.257; if ((sin(b) > 0) === front) p.at(cos(b) * 92, -58 + sin(b) * 26 - (i % 2) * 12, 1 + 0.25 * sin(b), q => q.cel('M-9 2L-5 -8L5 -9L10 0L4 8L-5 7Z', ST2, { x: -3, lw: 3.4 }).path('M-2 -4l3 4l-2 4', null, 2.6, '#ffb35c'), b); } };
      rubble(false); slabs(); let t; if (v > 0) { tail(); body(); p.cel('M-10 -58Q18 -70 46 -54L44 -8Q20 0 -4 -6Z', lite(ST, 0.12), { x: -7, lw: 3.8 }); cracks(); arm(-1); collar(); if (P.angry * paw > 0.3 && P.hF[1] < 0) { head(); bell(); t = arm(1); } else { t = arm(1); head(); bell(); } } else { arm(-1); t = arm(1); head(); body(); cracks(); tail(); } rubble(true);
      const gem = p.marks.gem; if (eyeSkill && gem) p.marks.tip = gem; else p.mark('tip', t[0], t[1]);
    } });

  // กรอบภาพ: สร้างด้วย set2/tools/build_boxes.js ห้ามแก้มือ
  /*BOXES*/
  Object.assign(A.BOXES = A.BOXES || {}, {
    'แมงป่องเข็มนาฬิกา': {"idle|":[-71,-115,75,14],"walk|":[-71,-115,78,14],"hurt|":[-71,-101,75,17],"die|":[-71,-101,74,26],"wind|z04_sting":[-71,-120,76,17],"strike|z04_sting":[-55,-120,76,22],"recover|z04_sting":[-71,-120,75,22],"wind|cast":[-71,-120,79,14],"strike|cast":[-55,-120,81,14],"recover|cast":[-71,-118,81,14]},
    'จิ้งจอกทรายหูใบเรือ': {"idle|":[-52,-99,50,11],"walk|":[-52,-100,54,12],"hurt|":[-51,-99,46,11],"die|":[-49,-100,46,11],"wind|bite":[-56,-100,46,11],"strike|bite":[-56,-100,59,11],"recover|bite":[-49,-99,59,11],"wind|z04_dig":[-49,-99,46,11],"strike|z04_dig":[-53,-100,45,11],"recover|z04_dig":[-53,-100,46,11]},
    'มัมมี่ม้วนตำรา': {"idle|":[-67,-110,63,13],"walk|":[-71,-108,70,13],"hurt|":[-67,-114,62,13],"die|":[-67,-110,69,24],"wind|z04_swat":[-67,-118,64,13],"strike|z04_swat":[-67,-118,77,13],"recover|z04_swat":[-67,-109,77,13],"wind|curse":[-67,-109,75,13],"strike|curse":[-67,-109,88,30],"recover|curse":[-67,-109,88,30]},
    'ภูตทรายในขวดแก้ว': {"idle|":[-44,-180,44,11],"walk|":[-38,-179,53,13],"hurt|":[-60,-179,47,10],"die|":[-50,-179,73,10],"wind|spit":[-48,-180,48,10],"strike|spit":[-48,-180,75,10],"recover|spit":[-45,-180,75,10],"wind|z04_storm":[-54,-180,54,18],"strike|z04_storm":[-71,-180,73,17],"recover|z04_storm":[-71,-180,73,17],"hold|z04_storm":[-73,-179,75,10],"wind|hollow":[-46,-180,43,10],"strike|hollow":[-46,-178,74,10],"recover|hollow":[-44,-180,74,10]}
  });
})(typeof self !== 'undefined' ? self : globalThis);
