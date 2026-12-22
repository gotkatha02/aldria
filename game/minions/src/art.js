// art.js — ภาพมินเนียน 11 แบบ กับดัก 3 แบบ ใช้ปากกาและโครงคนเดียวกับมอน (game/mobs/src/pen.js)
// หันขวา จุด 0,0 คือเท้า y ติดลบคือขึ้น  v = 1 เห็นหน้า, -1 เห็นหลัง   P.sin = สีบาปของผู้เล่น ใช้กับผ้าและของตกแต่ง
// ตัวสีอ่อน ของตกแต่งสีบาป ส่วนขอบเรืองสองชั้นกับความโปร่งใส่ให้ตอนอบภาพ (minions.js)
(function (root) {
  const A = root.AldriaMobs, M = root.AldriaMinions = root.AldriaMinions || {}, { human, eyes, dark, lite, mixHex, LINE } = A, sin = Math.sin, cos = Math.cos, TAU = Math.PI * 2;
  const DEFS = M.DEFS = {}, def = (name, o) => { o.name = 'มินเนียน/' + name; o.gem = name; DEFS[name] = o; A.DEFS[o.name] = o; };
  const pale = (c, k) => mixHex(c, '#ffffff', k === undefined ? 0.55 : k);
  const flame = (p, x, y, s, w, c1, c2) => p.at(x, y, [s * (1 - 0.06 * w), s * (1 + 0.1 * w)], q => q.path('M-11 0Q-17 -14 -6 -25Q-5 -17 0 -18Q1 -31 -2 -40Q17 -27 13 -8Q11 4 0 5Q-9 4 -11 0Z', c1 || '#ff8a2e', 3.6).path('M-5 0Q-8 -10 0 -18Q8 -9 5 0Q0 4 -5 0Z', c2 || '#fff0a0', 0));

  // ------------------------------------------------------------ หมาป่า: ใช้สองแบบ ตัวจริงมีผ้าพันคอ ตัวเงาตาเรือง
  function wolf(p, P, v, c) {
    const a = P.step * TAU, s = P.stride, leg = (x, ph, far) => { const fx = x + sin(a + ph) * 13 * s, fy = -Math.max(0, cos(a + ph)) * 9 * s, k = far ? c.far : c.fur; p.limb(x * 0.86, -25, x + (fx - x) * 0.2 + (x < 0 ? -4 : 3), -13, fx, fy - 4, 8, k); p.ell(fx + 2, fy - 2, 6.5, 4.2, c.paw || k, 3.2); };
    leg(-17, 0.6, true); leg(18, 3.6, true);
    p.at(0, -24, 1, b => {
      const tail = () => b.at(-25, -9, 0.92, q => q.cel('M6 6Q-14 12 -30 -4Q-38 -18 -30 -32Q-26 -20 -12 -16Q4 -14 8 -4Z', c.fur, { dark: c.far }).path('M-34 -14Q-36 -24 -30 -32Q-27 -23 -20 -19Z', c.tip, 2.6), 0.22 * sin(a * 2) * (0.4 + s) - 0.25 * P.angry + 0.12 * P.flap);
      if (v > 0) tail();
      b.cel('M-29 -2Q-32 -18 -18 -21Q2 -26 22 -23Q32 -16 28 2Q18 12 2 6Q-10 10 -20 8Q-28 6 -29 -2Z', c.fur, { dark: c.far }); if (c.belly) b.path('M-14 6Q2 2 18 6Q8 11 -2 6Q-8 9 -14 6Z', c.belly, 0);
      if (v < 0) tail();
      const neck = () => { if (c.scarf) { b.cel('M12 -26Q24 -34 36 -24Q36 -14 26 -8Q14 -10 12 -26Z', c.scarf, { lw: 3.6 }); b.at(12, -20, 1, q => q.cel('M2 -5Q-14 -10 -26 0Q-17 2 -20 9Q-8 5 3 4Z', c.scarf, { lw: 3.4 }), 0.25 * sin(a + 1) + 0.1 * P.flap); } else b.cel('M10 -26Q24 -36 38 -22Q38 -8 26 -3L20 -8L15 -2L12 -12L6 -10Z', c.fur, { dark: c.far, lw: 3.4 }); };
      if (v > 0) neck();
      b.at(25, -27, 1.28, h => {
        const m = P.mouth, ear = (x, y, r, k) => h.at(x, y, 1, q => q.cel('M-7 4Q-6 -14 0 -22Q8 -12 8 4Z', k, { lw: 3.6 }).path('M-2 2Q-2 -8 1 -13Q4 -6 4 2Z', c.ear, 0), r - 0.25 * P.angry);
        ear(-8, -13, -0.35, v > 0 ? c.far : c.fur);
        if (v > 0) {
          if (m > 0.12) h.cel(`M6 4Q18 ${8 + 12 * m} ${25} ${6 + 9 * m}Q22 ${0} 10 -2Z`, '#7a3148', { lw: 3.2 }).path(`M9 ${6 + 6 * m}Q17 ${11 + 9 * m} 24 ${7 + 9 * m}`, null, 3.4, c.belly || c.fur);
          h.cel('M-18 -4Q-20 -20 -2 -21Q12 -21 17 -12Q31 -11 32 -4Q30 3 19 4Q8 8 -4 7Q-16 6 -18 -4Z', c.fur, { dark: c.far }); h.path('M12 -5Q22 -9 30 -5Q29 2 19 3Q12 3 12 -5Z', c.belly || c.far, 0).ell(31, -7, 4, 3.2, LINE, 0);
          if (m > 0.4) h.path('M16 4l2.5 5l3 -5M24 3l2 5l2.6 -5', '#fff', 2); ear(5, -16, 0.18, c.fur); eyes(h, 6, -10, 7, 0.95, P, c.glow ? { glow: c.glow } : { pupil: '#3a2a20' }); h.path('M-17 1l-7 5l8 1l-3 6l9 -4', c.fur, 3);
        } else { h.cel('M8 -10Q26 -14 29 -8Q28 -1 14 0Z', c.fur, { dark: c.far, lw: 3.4 }).ell(29, -8, 3, 2.6, LINE, 0); h.cel('M-18 -2Q-20 -20 -1 -21Q17 -20 16 -3Q14 8 -1 8Q-15 8 -18 -2Z', c.fur, { dark: c.far }); ear(7, -15, 0.25, c.fur); h.path('M-8 -8l4 7M1 -10l1 8M9 -7l-3 6', null, 2.6, c.far); }
        h.mark('mouth', 28, 0).mark('tip', 30, 0).mark('top', 0, -42);
      }, P.head * 0.8 + P.lean * 0.5);
      if (v < 0) neck();
    }, P.lean * 0.45);
    leg(-24, 3.7, false); leg(24, 0, false);
  }
  def('เรียกหมาป่า', { w: 40, h: 72, sizeK: 0.74, gait: 'crawl', walk: 0.46, idle: 1.3, melee: 'bite', die: 'fade', bits: '#dfe6f2',
    draw: (p, P, v) => wolf(p, P, v, { fur: '#dce3f0', far: '#aab4ca', belly: '#ffffff', tip: '#ffffff', ear: '#e6a9b4', scarf: P.sin }) });
  def('หมาป่าเงา', { w: 40, h: 72, sizeK: 0.7, gait: 'crawl', walk: 0.44, idle: 1.5, melee: 'bite', die: 'fade', alpha: 0.72, bits: '#5b6a8a',
    draw: (p, P, v) => { const c = mixHex(P.sin, '#2c3052', 0.62); wolf(p, P, v, { fur: c, far: dark(c, 0.35), tip: pale(P.sin, 0.3), ear: dark(c, 0.4), paw: pale(P.sin, 0.3), glow: '#f4fff0' }); } });

  // ------------------------------------------------------------ ไวเวิร์นคู่ใจ: มังกรน้อยตัวกลม ปีกสีบาป อานเล็กบนหลัง
  def('ไวเวิร์นคู่ใจ', { w: 40, h: 74, sizeK: 0.7, fly: 72, gait: 'float', idle: 0.9, walk: 0.62, melee: 'spit', meleeColor: '#ff8a2e', die: 'fade', bits: '#f3d9a4', shade: 0.6,
    draw(p, P, v) {
      const f = P.flap, W = P.sin, body = '#f4e4c1', far = '#d3b98c', wing = (back) => p.at(back ? 0 : -9, -42, 1, q => { const c = back ? dark(W, 0.25) : pale(W, 0.12); q.cel(back ? 'M0 2Q0 -28 22 -46Q31 -32 27 -24Q37 -20 31 -10Q30 -2 12 6Z' : 'M8 4Q-8 -24 -36 -44Q-46 -30 -40 -20Q-54 -14 -46 -3Q-54 6 -40 10Q-18 14 8 4Z', c, { x: -3, y: -4 }).path(back ? 'M4 0Q8 -22 22 -46M8 2Q18 -8 27 -24' : 'M4 1Q-14 -18 -36 -44M2 3Q-20 -8 -40 -20M0 5Q-22 4 -46 -3', null, 3, dark(c, 0.3)); }, back ? f * 0.55 : -f * 0.6);
      wing(true); const t = sin(P.step * TAU) * 0.18 + f * 0.06;
      p.at(-18, -22, 1, q => q.cel('M8 -8Q-12 -4 -25 9Q-34 18 -46 15Q-41 24 -31 24Q-8 23 10 8Z', body, { dark: far }).path('M-44 15L-56 7L-52 20L-57 28L-41 23Z', W, 3.4), t);
      p.path('M-6 -12l-4 10l-6 1M-10 -2l3 4M10 -12l1 11l-6 2M11 -1l5 3', null, 8).path('M-6 -12l-4 10l-6 1M-10 -2l3 4M10 -12l1 11l-6 2M11 -1l5 3', null, 4, far);
      p.cel('M-24 -26Q-24 -46 -2 -49Q22 -48 24 -28Q21 -9 0 -8Q-20 -9 -24 -26Z', body, { dark: far }); if (v > 0) p.path('M3 -11Q22 -14 22 -30Q18 -40 9 -42Q14 -26 3 -11Z', '#fffaf0', 0).path('M9 -18l11 -3M12 -26l10 -2', null, 2.4, far); else p.path('M-13 -45l-2 -9l8 6M-1 -48l2 -9l7 7', W, 3.2);
      p.cel('M-18 -44Q-10 -51 0 -49Q1 -40 -5 -35Q-15 -36 -18 -44Z', '#a8653f', { lw: 3.4 }); 
      p.at(18, -52, 1, h => {
        const m = P.mouth; for (const e of [-1, 1]) h.cel(`M${-3 + e * 8} -14Q${-10 + e * 13} -26 ${-15 + e * 12} -33Q${-1 + e * 14} -28 ${4 + e * 8} -12Z`, '#fff3d4', { lw: 3.4 });
        if (v > 0) { if (m > 0.12) h.cel(`M4 3Q18 ${8 + 14 * m} 28 ${3 + 11 * m}Q24 -4 10 -4Z`, '#8a3046', { lw: 3.2 }); h.cel('M-20 -4Q-22 -21 -2 -22Q14 -22 18 -12Q30 -12 31 -5Q29 3 17 4Q2 9 -10 6Q-19 4 -20 -4Z', body, { dark: far }); h.dot(27, -8, 1.8, LINE, 0); eyes(h, 5, -10, 8, 1.1, P, { pupil: '#3a2430' }); h.path('M-15 0q5 3 9 1', null, 3, '#f0a08a'); }
        else { h.cel('M9 -10Q26 -14 28 -7Q26 1 12 1Z', body, { dark: far, lw: 3.4 }); h.cel('M-20 -4Q-22 -22 -1 -22Q18 -21 17 -4Q14 7 -1 8Q-17 7 -20 -4Z', body, { dark: far }); h.path('M-9 -20l3 -8l6 6l6 -7l3 9', W, 3.2); }
        h.mark('mouth', 30, 1).mark('tip', 32, 1).mark('top', 0, -34);
      }, P.head * 0.8 + P.lean * 0.4);
      wing(false);
    } });

  // ------------------------------------------------------------ เหยี่ยวโฉบล่า: เหยี่ยวขาวแถบสีบาป ผ้าคาดขา
  def('เหยี่ยวโฉบล่า', { w: 34, h: 52, sizeK: 0.8, fly: 112, gait: 'float', idle: 0.8, walk: 0.42, melee: 'swoop', meleeColor: '#bfe9ff', die: 'fade', bits: '#ffffff', shade: 0.55,
    draw(p, P, v) {
      const f = P.flap, W = P.sin, b = '#f6f1ea', far = '#c3bccb', tuck = P.style === 'swoop' && P.rot > 0.05;
      const wing = back => p.at(back ? 3 : -3, -30, 1, q => { const c = back ? far : b; q.cel(back ? 'M0 3Q2 -16 26 -36L30 -28L36 -26L31 -18L35 -13L26 -8Q18 4 4 6Z' : 'M9 4Q-12 -16 -38 -34L-41 -25L-50 -22L-43 -15L-49 -8L-39 -4L-40 4Q-16 12 9 4Z', c, { x: -3, y: -3 }).path(back ? 'M30 -28L20 -18M31 -18L21 -9' : 'M-41 -25L-26 -14M-43 -15L-28 -7M-39 -4L-27 0', null, 3.4, W); }, (back ? 1 : -1) * (tuck ? -0.75 : f * 0.62));
      wing(true); p.cel('M-14 -22L-42 -17L-37 -11L-43 -5L-32 -4L-10 -11Z', b, { dark: far }).path('M-38 -14L-28 -15M-38 -6L-28 -8', null, 3.6, W);
      const c = tuck ? 8 : 0; p.path(`M-3 -9l${-1 + c} ${8 - c * 0.3}M7 -9l${2 + c} ${8 - c * 0.3}`, null, 7.5).path(`M-3 -9l${-1 + c} ${8 - c * 0.3}M7 -9l${2 + c} ${8 - c * 0.3}`, null, 3.6, '#f3b03c');
      p.cel('M-19 -20Q-17 -36 4 -37Q21 -36 20 -22Q12 -8 -4 -8Q-17 -10 -19 -20Z', b, { dark: far }); if (v > 0) p.path('M6 -15l5 0M12 -20l5 -1M7 -23l5 0', null, 3, W); else p.path('M-10 -27l6 5l7 -5l6 4', null, 3, W);
      p.at(16, -36, 1, h => {
        const m = P.mouth; if (v > 0) { h.path(`M9 -5Q21 -7 21 ${4 + 3 * m}Q15 0 9 1Z`, '#f3b03c', 3.2); if (m > 0.3) h.path('M9 2Q14 4 15 8Q10 8 7 5Z', '#d98a2a', 2.6); }
        else h.path('M8 -8Q18 -10 19 -3Q14 -4 9 -2Z', '#f3b03c', 3); h.ball(0, -4, 12.5, 12, b); h.path('M-12 -7Q-6 -18 5 -16Q12 -13 12 -8Q2 -12 -12 -7Z', W, 2.8);
        if (v > 0) { eyes(h, 4.5, -4, 4.6, 0.72, Object.assign({}, P, { angry: Math.max(0.5, P.angry) }), { c: '#ffe27a' }); } h.path('M-9 -12l-9 -4M-6 -15l-6 -8', null, 5).path('M-9 -12l-9 -4M-6 -15l-6 -8', null, 1.8, W);
        h.mark('mouth', 20, 2).mark('tip', 20, 2).mark('top', 0, -20);
      }, P.head);
      wing(false);
    } });

  // ------------------------------------------------------------ เรียกวิญญาณ: ดวงวิญญาณหางหยดน้ำ มือเล็ก หน้ากากยิ้ม
  def('เรียกวิญญาณ', { w: 22, h: 46, sizeK: 0.82, fly: 40, gait: 'float', idle: 1.4, walk: 0.9, melee: 'spit', meleeColor: '#c9a8ff', die: 'fade', alpha: 0.86, bits: '#eadfff', shade: 0.7,
    draw(p, P, v) {
      const a = P.step * TAU, w = sin(a) * 4, b = '#efe6ff', far = '#bda6ea';
      p.cel(`M-20 -26Q-20 -47 1 -48Q22 -46 20 -26Q19 -12 7 -8Q-4 -4 ${-12 + w} 4Q${-20 + w} 9 ${-28 + w * 1.6} 4Q-17 1 -16 -8Q-20 -14 -20 -26Z`, b, { dark: far });
      const hx = P.hF[0] * 0.5, hy = P.hF[1] * 0.5; if (v > 0) p.ball(-15, -20 + P.hB[1] * 0.2, 5, 5, b, 3);
      if (v > 0) { eyes(p, 7, -29, 6.5, 0.95, P, { glow: '#5a3a9c' }); p.ell(8, -20, 3 + P.mouth * 1.5, 2 + P.mouth * 5, '#5a3a9c', 0); p.path('M-12 -36Q-7 -43 1 -43', null, 4, '#ffffff'); } else p.path('M-9 -34Q0 -28 10 -35', null, 3, far);
      p.at(1, -47, 1, q => q.path('M0 2Q-9 -7 -3 -15Q-1 -9 3 -11Q5 -18 2 -22Q13 -14 8 -3Q6 3 0 2Z', P.sin, 3.2), 0.12 * sin(a + 1)); p.ball(14 + hx, -26 + hy, 5.4, 5.4, b, 3);
      p.mark('mouth', 16, -20).mark('tip', 20 + hx, -26 + hy).mark('top', 0, -66);
    } });

  // ------------------------------------------------------------ ภูตตะเกียง: ตะเกียงแก้วมีขา ไฟข้างในคือหน้า
  def('ภูตตะเกียง', { w: 26, h: 72, sizeK: 0.8, fly: 16, gait: 'float', idle: 1.3, walk: 0.8, melee: 'cast', meleeColor: '#ffb04a', die: 'fade', bits: '#ffe6a8', shade: 0.75,
    draw(p, P, v) {
      const w = sin(P.step * TAU), brass = '#e3b34e'; const arm = (e, h) => { const x = e * 20, y = -32; p.limb(x, y, x + e * 8, y + 6 + h[1] * 0.2, x + h[0] * 0.7, y + h[1] * 0.6, 6, '#f7e3b0'); p.ball(x + h[0] * 0.7, y + h[1] * 0.6, 5, 5, '#fff3d0', 3); };
      p.path(`M-7 -8q-2 7 ${-5 + w * 2} 11M7 -8q2 6 ${w * 2} 11`, null, 8).path(`M-7 -8q-2 7 ${-5 + w * 2} 11M7 -8q2 6 ${w * 2} 11`, null, 3.8, '#f7e3b0'); arm(v > 0 ? -1 : 1, v > 0 ? P.hB : P.hF);
      p.cel('M-20 -46Q-25 -28 -17 -13L17 -13Q25 -28 20 -46Z', '#fff6d6', { dark: '#ffe2a0' }); flame(p, v > 0 ? 3 : 0, -15, 0.78 + 0.1 * P.open, w, '#ffa640', '#fff6c0');
      if (v > 0) { eyes(p, 4, -26, 6, 0.85, P, { glow: '#6b2f12' }); p.ell(5, -18.5, 2.6 + P.mouth * 2, 1.4 + P.mouth * 4, '#6b2f12', 0); p.path('M-15 -41Q-18 -31 -15 -21', null, 3.6, '#ffffff'); } else p.path('M0 -46L0 -13', null, 4.5, brass);
      p.path('M-20 -46L-20 -44M20 -46L20 -44', null, 3); p.cel('M-21 -14Q0 -8 21 -14L18 -6Q0 -1 -18 -6Z', brass, { lw: 3.6 }).cel('M-24 -44Q0 -38 24 -44Q18 -58 6 -60L-6 -60Q-18 -58 -24 -44Z', P.sin, { lw: 3.8 }).path('M-20 -47Q0 -42 20 -47', null, 3, pale(P.sin, 0.4)); p.dot(0, -67, 6.5, null, 7).dot(0, -67, 6.5, null, 3, brass);
      arm(v > 0 ? 1 : -1, v > 0 ? P.hF : P.hB); const h = P.hF; p.mark('mouth', 14, -20).mark('tip', 24 + h[0] * 0.7, -32 + h[1] * 0.6).mark('top', 0, -80);
    } });

  // ------------------------------------------------------------ สร้างหุ่นรบ: หุ่นไม้เกราะถัง โล่ใหญ่สีบาป ยืนขวาง
  const shieldArt = (p, P, v) => { const W = P.sin; p.cel('M-4 -34Q18 -30 20 -26Q22 4 6 26Q-12 6 -14 -24Q-12 -32 -4 -34Z', v > 0 ? W : dark(W, 0.2), { lw: 4 }); if (v > 0) { p.path('M-2 -27Q12 -25 14 -22Q15 2 5 17Q-7 2 -8 -21Q-6 -26 -2 -27Z', null, 3, pale(W, 0.6)); p.at(4, -8, 1, q => { const s = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 4 : 9; s.push([cos(a) * r * 0.85, sin(a) * r]); } q.poly(s, '#fff3c0', 2.8); }); } else p.path('M-6 -14L12 -12M-4 4L10 6', null, 4, '#a8653f'); };
  def('สร้างหุ่นรบ', { w: 38, h: 100, sizeK: 0.84, gait: 'heavy', walk: 0.95, idle: 1.8, melee: 'punch', die: 'fade', bits: '#e6c390', rest: { hB: [15, 6], hF: [6, 18], wr: 0.4 },
    draw: human({ hip: 24, neck: [0, -54], sh: [21, -47], legs: '#e2bd88', boot: '#a8653f', arm: '#eccb98', hand: '#fff0d0', lw: 12, aw: 11, gap: 12, headH: 48, mx: 14, my: -10,
      back: (p, v, P) => { p.at(v > 0 ? -16 : -2, -40, 1, q => { q.path('M0 0L-15 -6', null, 8).path('M0 0L-15 -6', null, 4, '#c9a042'); q.at(-17, -7, [Math.max(0.3, Math.abs(cos(P.step * TAU))), 1], r => r.ell(0, -7, 6.5, 6.5, '#ffd866', 3.4).ell(0, 7, 6.5, 6.5, '#ffd866', 3.4)); }); },
      torso: (p, v, P) => { p.cel('M-23 -50Q0 -57 23 -50Q29 -34 22 -16Q0 -8 -22 -16Q-29 -34 -23 -50Z', '#f0d2a0'); p.path('M-25 -40Q0 -33 25 -40M-24 -24Q0 -16 24 -24', null, 8).path('M-25 -40Q0 -33 25 -40M-24 -24Q0 -16 24 -24', null, 4, P.sin); if (v > 0) p.dot(6, -31, 5.5, '#ffd866', 3).path('M3.5 -31l5 0', null, 2.2); for (const e of [-1, 1]) p.ball(e * 22, -47, 9, 8.5, '#c9d2e2', 3.6); },
      head: (p, v, P) => { p.cel('M-19 0Q-23 -30 0 -33Q23 -30 19 0Q0 8 -19 0Z', '#f6dfb6', { dark: '#d8b27c' }); if (v > 0) { eyes(p, 5, -16, 8, 1, P, {}); p.path(`M-3 -4L14 -4L14 ${-1 + 7 * P.mouth}Q6 ${3 + 7 * P.mouth} -3 ${-1 + 7 * P.mouth}Z`, P.mouth > 0.2 ? '#8a3046' : '#e2bd88', 3).dot(-10, -8, 3, '#f0a08a', 0); } else p.path('M-8 -22q8 5 16 0M-6 -12q6 4 12 0', null, 3, '#d8b27c'); p.cel('M-24 -20Q-22 -42 0 -43Q22 -42 24 -20Q0 -29 -24 -20Z', '#c9d2e2', { lw: 3.8 }).path('M-3 -42Q-13 -62 7 -64Q18 -58 5 -42Z', P.sin, 3.4); },
      off: shieldArt, offFront: false }) });

  // ------------------------------------------------------------ ปักคบเพลิง: คบไม้ปักดิน มีหน้าในกองไฟ
  def('ปักคบเพลิง', { w: 20, h: 84, sizeK: 0.84, gait: 'step', idle: 0.9, walk: 0.9, melee: 'cast', meleeColor: '#ff8a2e', die: 'fade', bits: '#ffb04a', shade: 0.9, still: true,
    draw(p, P, v) {
      const w = sin(P.step * TAU); p.ell(0, 0, 14, 6, '#c9a779', 3.6).path('M-9 1l5 -4l5 4l5 -4', null, 3, '#8d6c49'); p.path('M0 -2L0 -46', null, 13).path('M0 -2L0 -46', null, 6.5, '#d8a56c'); p.at(0, -30, 1, q => q.cel('M-6 -5Q0 -2 7 -5L7 3Q0 6 -6 3Z', P.sin, { lw: 3.2 }).cel(`M-4 1Q-14 8 ${-12 + 3 * w} 22Q-8 18 -3 20Q0 10 2 2Z`, P.sin, { lw: 3.2 }));
      p.cel('M-14 -54Q0 -49 14 -54L10 -40Q0 -36 -10 -40Z', '#c9a042', { lw: 3.8 }); const k = 1.02 + 0.26 * P.open + 0.1 * P.angry + (P.sy - 1); flame(p, 0, -52, k, w, '#ff8f34', '#fff0a0');
      if (v > 0) { eyes(p, 3, -66 * (0.94 + 0.06 * k), 5, 0.72, P, { glow: '#7a2a10' }); p.ell(4, -59, 2.4 + P.mouth * 1.8, 1.4 + P.mouth * 3.4, '#7a2a10', 0); }
      p.mark('mouth', 10, -66).mark('tip', 16, -70).mark('top', 0, -100);
    } });

  // ------------------------------------------------------------ ดาบลอย: ภาพชี้ขวา หมุนตามทิศที่พุ่งตอนวาด
  const sword = (g, blade) => ({ w: 34, h: 20, sizeK: 0.8, fly: 62, blade: true, melee: 'thrust', die: 'fade', idle: 1.2, walk: 0.8, bits: '#ffffff', shade: 0.45, draw: blade });
  def('จันทร์พันดาบ', sword(0, (p, P, v) => {      // คมโค้งสีจันทร์ โกร่งเสี้ยวพระจันทร์
    p.cel('M-20 -3.5Q10 -11 38 -3Q42 0 38 2Q10 -3 -20 5Z', v > 0 ? '#f3f0ff' : '#cfc8ec', { x: 0, y: -2, lw: 3.6 }).path(v > 0 ? 'M-15 0Q10 -7 33 -1' : 'M-14 2Q6 -4 20 -3', null, 2, v > 0 ? '#b3a6e6' : '#ffffff'); p.path('M-24 -11Q-14 0 -24 12Q-30 0 -24 -11Z', '#ffe58a', 3.4); p.path('M-27 0L-44 3', null, 9).path('M-27 0L-44 3', null, 4.6, P.sin).path('M-31 -2l3 5M-37 -1l3 5', null, 2, '#ffffff'); p.mark('tip', 38, 0).mark('top', 0, -20);
  }));
  def('ดาบเวทลอย', sword(0, (p, P, v) => {         // ดาบแก้วสองคม อัญมณีสีบาป ปีกเล็กที่โกร่ง
    p.cel('M-18 -7L28 -7L42 0L28 7L-18 7Z', v > 0 ? '#d9f6ff' : '#a9d6ea', { x: -2, y: -4, lw: 3.6 }).path('M-14 0L30 0', null, 2.6, '#ffffff'); for (const e of [-1, 1]) p.path(`M-19 ${e * 3}Q-15 ${e * 13} -27 ${e * 18}Q-27 ${e * 10} -26 ${e * 3}Z`, '#ffffff', 3.2); p.path('M-25 0L-41 0', null, 9).path('M-25 0L-41 0', null, 4.6, '#7f96c8').dot(-43, 0, 4.5, P.sin, 3); if (v > 0) p.path('M-22 -6L-15 0L-22 6L-29 0Z', P.sin, 3).dot(-23, -1.5, 1.6, '#ffffff', 0); else p.path('M-22 -5L-16 0L-22 5L-28 0Z', dark(P.sin), 3); p.mark('tip', 42, 0).mark('top', 0, -20);
  }));

  A.STYLES.spring = { w: {}, h: {}, fw: null, fa: null, atk: 0.55 };
  // ------------------------------------------------------------ กับดัก: P.open 0 = วางรอ 1 = ทำงาน
  const trap = o => Object.assign({ w: 28, h: 26, sizeK: 0.86, gait: 'step', idle: 1.4, walk: 1.4, melee: 'spring', die: 'fade', still: true, trap: true, shade: 0.9 }, o);
  def('กับดักเถาวัลย์', trap({ bits: '#8fce6a', draw(p, P, v) {
    const k = P.open, w = sin(P.step * TAU), c = '#9bd873', d = '#5d9a45'; p.ell(0, 0, 25, 11, '#c9a779', 3.6); for (const [x, r] of [[-15, -0.9], [-6, -0.4], [7, 0.4], [16, 0.9]]) p.at(x, -1 + Math.abs(x) * 0.05, 1, q => q.path(`M0 2Q${-7 - 4 * r} ${-12 - 16 * k} ${4 * r + r * 3} ${-19 - 30 * k}`, null, 9).path(`M0 2Q${-7 - 4 * r} ${-12 - 16 * k} ${4 * r + r * 3} ${-19 - 30 * k}`, null, 4.8, c).path(`M-4 ${-8 - 10 * k}l-6 -3M-1 ${-14 - 20 * k}l6 -3`, null, 3), r * (0.8 - 1.5 * k) + 0.05 * w);
    p.at(0, -3, 1, q => { q.cel('M-9 2Q-12 -12 0 -16Q12 -12 9 2Q0 7 -9 2Z', P.sin, { lw: 3.4 }); q.path('M-5 -4l3.5 4l3 -5l3.5 4', null, 2.6, '#fff'); }); p.path('M-20 5l5 -4M14 7l6 -4', null, 5, d); p.mark('tip', 0, -20).mark('top', 0, -34);
  } }));
  def('กับดักระเบิด', trap({ bits: '#ffb04a', draw(p, P, v) {
    const w = sin(P.step * TAU * 2), on = w > 0 || P.open > 0.3; p.ell(0, 1, 25, 11, '#8d95a8', 3.8); p.cel('M-19 -1Q-18 -18 0 -19Q18 -18 19 -1Q0 7 -19 -1Z', '#dfe4ee'); p.path('M-18 -5Q0 2 18 -5', null, 7).path('M-18 -5Q0 2 18 -5', null, 3.4, P.sin); for (const [x, y] of [[-21, 0], [21, 0], [-11, 7], [11, 7]]) p.ell(x, y, 4, 3.2, '#ffd866', 2.8); p.ell(0, -19, 7, 4.5, on ? '#ff5a3c' : '#a8443a', 3.2); if (on) p.ell(-2, -20.5, 2.4, 1.4, '#ffe0c0', 0); p.mark('tip', 0, -20).mark('top', 0, -34);
  } }));
  def('กับดักน้ำแข็ง', trap({ bits: '#bfeaff', draw(p, P, v) {
    const k = P.open; p.ell(0, 0, 25, 11, '#d6f2ff', 3.8).ell(0, 0, 17, 7.2, null, 3, P.sin); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3; p.path(`M0 0L${cos(a) * 21} ${sin(a) * 9}`, null, 2.4, '#8fcbe8'); }
    for (const [x, h, r] of [[-12, 13, -0.25], [12, 14, 0.25], [0, 22, 0.02]]) p.at(x, 1, 1, q => q.cel(`M-6 0L-6 ${-h * 0.6 - 18 * k}L0 ${-h - 30 * k}L6 ${-h * 0.6 - 18 * k}L6 0Q0 4 -6 0Z`, '#a8e2fb', { x: -4, y: 0, lw: 3.4 }).path(`M-2.5 -3L-2.5 ${-h * 0.55 - 14 * k}`, null, 2.4, '#ffffff'), r); p.mark('tip', 0, -20).mark('top', 0, -34);
  } }));
  Object.assign(M, { def, wolf, flame, pale });
})(typeof self !== 'undefined' ? self : globalThis);
